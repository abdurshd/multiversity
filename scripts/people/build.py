"""Builds the game's people from the MIT licensed Microsoft Rocketbox avatars.

  python3 scripts/people/build.py <rocketbox checkout> <output folder> [id ...]

For every entry in cast.py it loads the rigged avatar, repaints and re-dresses it for the period
(garments.py), blends the chapter portrait onto the head where there is one, and writes a GLB.
Needs: pip install bpy numpy pillow opencv-python-headless
"""
import functools
import json
import math
import os
import sys
import tempfile

import bpy
import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import garments as G
from cast import CAST

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TORSO = ('Spine', 'Clavicle', 'Neck', 'Pelvis')
ARM = ('UpperArm', 'Forearm')
FACE = ('Eye', 'Mouth', 'Lip', 'Cheek', 'Nose', 'Masseter', 'Caninus', 'brow', 'Tongue')
# what src/experience/people/face.ts moves. A crowd only blinks and speaks.
LIVELY = tuple(f'Bip01 {s}{b}' for b in ('Eye', 'EyeBlinkTop', 'EyeBlinkBottom', 'InnerEyebrow', 'OuterEyebrow', 'MouthCorner') for s in 'LR') + ('Bip01 MUpperLip', 'Bip01 MBottomLip')
BLINKS = ('Bip01 LEyeBlinkTop', 'Bip01 REyeBlinkTop')


def rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255


def lin(c):
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def find(rb, name):
    for group in ('Adults', 'Professions', 'Children'):
        p = f'{rb}/Assets/Avatars/{group}/{name}'
        if os.path.isdir(f'{p}/Export'):
            return p
    raise SystemExit(f'avatar {name} is not in the checkout')


def clip(faces, value):
    """Cut polygons along value = 0 and keep the positive side. Returns faces, and new vertices as (a, b, t)."""
    out, cuts, made = [], {}, []
    n = len(value)
    for f in faces:
        v = [value[i] for i in f]
        if min(v) >= 0:
            out.append(tuple(f))
        elif max(v) > 0:
            poly = []
            for a, b in zip(f, f[1:] + f[:1]):
                if value[a] >= 0:
                    poly.append(a)
                if (value[a] >= 0) != (value[b] >= 0):
                    k = (min(a, b), max(a, b))
                    if k not in cuts:
                        cuts[k] = n + len(made)
                        made.append((k[0], k[1], value[k[0]] / (value[k[0]] - value[k[1]])))
                    poly.append(cuts[k])
            if len(poly) > 2:
                out.append(tuple(poly))
    return out, made


def mix(a, b, t):
    w = {k: x * (1 - t) for k, x in a.items()}
    for k, x in b.items():
        w[k] = w.get(k, 0) + x * t
    return w


def _sum(many):
    out = {}
    for w in many:
        for k, x in w.items():
            out[k] = out.get(k, 0) + x
    return out


class Person:
    def __init__(self, rb, spec, size=1024):
        self.spec, self.size = spec, size
        folder = find(rb, spec['avatar'])
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.fbx(filepath=f"{folder}/Export/{spec['avatar']}.fbx")
        for o in list(bpy.data.objects):
            if o.type == 'EMPTY':
                bpy.data.objects.remove(o)
        self.arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
        for b in self.arm.data.bones:  # the children's skeleton goes by another number
            b.name = b.name.replace('Bip02', 'Bip01')
        meshes = sorted((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: -len(o.data.polygons))
        self.obj = meshes[0]
        for o in meshes[1:]:
            bpy.data.objects.remove(o)
        for a in list(bpy.data.actions):
            bpy.data.actions.remove(a)
        self.arm.animation_data_clear()
        me = self.obj.data
        self.mw = np.array(self.obj.matrix_world)
        self.inv = np.linalg.inv(self.mw)
        co = np.array([v.co for v in me.vertices])
        self.co = co @ self.mw[:3, :3].T + self.mw[:3, 3]
        nrm = np.array([v.normal for v in me.vertices]) @ self.mw[:3, :3].T
        self.nrm = nrm / np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-9)
        for g in self.obj.vertex_groups:
            g.name = g.name.replace('Bip02', 'Bip01')
        names = {g.index: g.name for g in self.obj.vertex_groups}
        self.weights = [{names[g.group]: g.weight for g in v.groups if g.weight > .01} for v in me.vertices]
        self.dom = [max(w, key=w.get) if w else 'Bip01 Pelvis' for w in self.weights]
        aw = np.array(self.arm.matrix_world)
        self.joints = {b.name: (aw @ np.r_[np.array(b.head_local), 1])[:3] for b in self.arm.data.bones}
        self.body = G.Body(self.co, self.dom, self.joints)
        if self.body.skull[0] > .084 or self.body.skull[1] > .108:  # the avatar wears a hat
            self.body.skull = (.079, .1)
        self.faces = [tuple(p.vertices) for p in me.polygons]
        self.fmat = [me.materials[p.material_index].name for p in me.polygons]
        uvl = me.uv_layers[0].data
        self.fuv = [np.array([uvl[i].uv for i in p.loop_indices]) for p in me.polygons]
        self.tex = {}
        for f in os.listdir(f'{folder}/Textures'):
            for part in ('body', 'head', 'opacity'):
                for kind in ('color', 'normal'):
                    if f.lower().endswith('.tga') and f'_{part}_{kind}' in f.lower():
                        im = Image.open(f'{folder}/Textures/{f}')
                        im = im.convert('RGBA' if part == 'opacity' and kind == 'color' else 'RGB')
                        self.tex[part, kind] = np.asarray(im.resize((size, size), Image.LANCZOS), np.uint8).copy()
        self.drop = np.zeros(len(self.faces), bool)
        self.pieces = []
        self.maps = {part: self.bake(part) for part in ('body', 'head')}

    def bake(self, part):
        """Rest position and normal of every texel, so paint can be placed by where it lands on the figure."""
        n = self.size
        pos, nor, hit = np.zeros((n, n, 3), np.float32), np.zeros((n, n, 3), np.float32), np.zeros((n, n), np.uint8)
        for i, f in enumerate(self.faces):
            if self.part(i) != part:
                continue
            uv = np.stack([self.fuv[i][:, 0] % 1.0000001, 1 - self.fuv[i][:, 1] % 1.0000001], 1) * n
            P, N = self.co[list(f)], self.nrm[list(f)]
            for k in range(1, len(f) - 1):
                t = [0, k, k + 1]
                u = uv[t]
                x0, y0 = np.maximum(np.floor(u.min(0)).astype(int) - 1, 0)
                x1, y1 = np.minimum(np.ceil(u.max(0)).astype(int) + 2, n)
                d = (u[1, 1] - u[2, 1]) * (u[0, 0] - u[2, 0]) + (u[2, 0] - u[1, 0]) * (u[0, 1] - u[2, 1])
                if x1 <= x0 or y1 <= y0 or abs(d) < 1e-6:
                    continue
                X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
                a = ((u[1, 1] - u[2, 1]) * (X - u[2, 0]) + (u[2, 0] - u[1, 0]) * (Y - u[2, 1])) / d
                b = ((u[2, 1] - u[0, 1]) * (X - u[2, 0]) + (u[0, 0] - u[2, 0]) * (Y - u[2, 1])) / d
                e = .75 / max(math.sqrt(abs(d)), 1)
                ins = (a > -e) & (b > -e) & (1 - a - b > -e)
                if not ins.any():
                    continue
                w = np.stack([a, b, 1 - a - b], -1)[ins]
                sl = (slice(y0, y1), slice(x0, x1))
                pos[sl][ins] = w @ P[t]
                nor[sl][ins] = w @ N[t]
                hit[sl][ins] = 1
        # bleed two texels so mipmaps do not pick up the background
        for _ in range(2):
            grow = cv2.dilate(hit, np.ones((3, 3), np.uint8)) & ~hit & 1
            k = cv2.blur(hit.astype(np.float32), (3, 3))
            for m in (pos, nor):
                m[grow > 0] = (cv2.blur(m, (3, 3)) / np.maximum(k, 1e-6)[..., None])[grow > 0]
            hit |= grow
        nor /= np.maximum(np.linalg.norm(nor, axis=2, keepdims=True), 1e-6)
        return pos, nor, hit > 0

    def paint(self, part, alpha, color, detail=.0):
        """Soft paint. detail keeps that much of the light and shade underneath."""
        t = self.tex[part, 'color'].astype(np.float32)
        a = (np.clip(alpha, 0, 1) * self.maps[part][2])[..., None]
        c = (rgb(color) if isinstance(color, str) else color) * 255
        if detail:
            lum = t.mean(2, keepdims=True)
            inside = a[..., 0] > .5
            ref = np.median(lum[inside]) if inside.any() else 128
            c = c * np.clip(1 + (lum / max(ref, 1) - 1) * detail, .45, 1.6)
        self.tex[part, 'color'] = np.clip(t * (1 - a) + c * a, 0, 255).astype(np.uint8)

    def hairline(self, seed=3):
        """Fine strands used to break up painted hair."""
        pos = self.maps['head'][0]
        rng = np.random.default_rng(seed)
        noise = cv2.resize(rng.random((self.size // 2, self.size // 2), np.float32), (self.size, self.size), interpolation=cv2.INTER_LINEAR)
        k = np.zeros((17, 17), np.float32)
        cv2.line(k, (9, 0), (7, 16), 1, 1)
        s_ = cv2.filter2D(noise, -1, k / k.sum())
        s_ = (s_ - s_.mean()) / max(s_.std(), 1e-6)
        return s_ + pos[..., 2] * 0

    # ── regions ──
    def part(self, i):
        n = self.fmat[i].lower()
        return 'head' if 'head' in n else 'opacity' if 'opac' in n else 'body'

    def region(self, i):
        d = [self.dom[v] for v in self.faces[i]]
        c = self.co[list(self.faces[i])].mean(0)
        k = max(set(d), key=d.count)
        if 'Hand' in k or 'Finger' in k:
            return 'hand'
        if 'Foot' in k or 'Toe' in k:
            return 'foot'
        if 'Calf' in k:
            return 'calf'
        if 'Thigh' in k or 'Pelvis' in k and c[2] < self.joints['Bip01 Pelvis'][2] + .03:
            return 'thigh'
        if any(a in k for a in ARM):
            return 'arm'
        if any(a in k for a in TORSO):
            return 'torso'
        return 'head'

    def texel(self, i):
        u, v = self.fuv[i].mean(0) % 1.0000001
        n = self.size - 1
        return self.lab[int((1 - v) * n), int(u * n)]

    @functools.cached_property
    def dominant(self):
        out = []
        for f in self.faces:
            d = [self.dom[v] for v in f]
            out.append(max(set(d), key=d.count))
        return out

    def cloth(self, i, waist=False):
        """The region a garment belongs to: a cuff hangs over the hand, a trouser leg over the shoe."""
        r = self.region(i)
        if r == 'foot' and self.co[list(self.faces[i])][:, 2].mean() > .085 * self.co[:, 2].max() / 1.8:
            return 'calf'
        if r == 'hand' and self.part(i) == 'body':
            if not hasattr(self, 'palm'):  # what the fingers look like tells skin or glove from sleeve
                self.lab = cv2.cvtColor(self.tex['body', 'color'], cv2.COLOR_RGB2LAB).astype(np.float32)
                self.palm = np.median([self.texel(k) for k, d in enumerate(self.dominant) if 'Finger' in d and self.part(k) == 'body'], axis=0)
            if np.abs(self.texel(i) - self.palm).max() > 34 and 'Finger' not in self.dominant[i]:
                return 'arm'
        if waist and r == 'thigh' and self.part(i) == 'body' and self.co[list(self.faces[i])][:, 2].mean() > self.joints['Bip01 Pelvis'][2] - .16:
            # a shirt or jacket hangs below the waist: whichever cloth it looks like decides
            if not hasattr(self, 'cloths'):
                self.lab = cv2.cvtColor(self.tex['body', 'color'], cv2.COLOR_RGB2LAB).astype(np.float32)
                low, high = self.joints['Bip01 Pelvis'][2], self.joints['Bip01 Spine2'][2]
                inside = lambda k: self.part(k) == 'body' and low < self.co[self.faces[k][0]][2] < high
                self.cloths = [np.median([self.texel(k) for k in range(len(self.faces)) if test(k)], axis=0) for test in (
                    lambda k: self.region(k) == 'torso' and inside(k), lambda k: 'Thigh' in self.dominant[k] and self.part(k) == 'body' and self.co[self.faces[k][0]][2] < low - .2)]
            top, legs = (np.abs(self.texel(i) - c).sum() for c in self.cloths)
            if top < legs * .6:
                return 'torso'
        return r

    def mask(self, regions, part='body', test=None):
        m = np.zeros((self.size, self.size), np.uint8)
        for i, uv in enumerate(self.fuv):
            if self.part(i) == part and self.cloth(i) in regions and (test is None or test(self.co[list(self.faces[i])].mean(0))):
                p = np.round(np.stack([uv[:, 0] % 1.0000001, 1 - uv[:, 1] % 1.0000001], 1) * self.size * 8).astype(np.int32)
                cv2.fillPoly(m, [p], 255, shift=3)
        return cv2.dilate(m, np.ones((5, 5), np.uint8)) > 0

    def skin(self, t):
        """Skin coloured pixels, so sleeves can be repainted without dyeing necks and hands."""
        hsv = cv2.cvtColor(t, cv2.COLOR_RGB2HSV)
        return (hsv[..., 0] < 19) & (hsv[..., 1] > 45) & (hsv[..., 1] < 190) & (hsv[..., 2] > 70)

    def dye(self, regions, color, keep=None, contrast=.75, soft=0, part='body', test=None):
        """Give a region a new cloth colour. The folds and seams of the original stay."""
        t = self.tex[part, 'color']
        m = self.mask(regions, part, test)
        lum = t.astype(np.float32).mean(2) / 255
        if keep == 'light':
            m &= ~((lum > .62) & (cv2.cvtColor(t, cv2.COLOR_RGB2HSV)[..., 1] < 60))
        if keep == 'skin':
            m &= ~self.skin(t)
        if not m.any():
            return
        if soft:
            lum = cv2.GaussianBlur(lum, (0, 0), soft) * .55 + np.median(lum[m]) * .45
        d = lum / max(float(np.median(lum[m])), .02)
        d = np.clip(1 + (d - 1) * contrast, .35, 1.7)[..., None]
        a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.1)[..., None]
        self.tex[part, 'color'] = np.clip(t * (1 - a) + np.clip(rgb(color) * d, 0, 1) * 255 * a, 0, 255).astype(np.uint8)

    def hide(self, regions, test=None):
        for i in range(len(self.faces)):
            if self.part(i) == 'body' and self.region(i) in regions and (test is None or test(self.co[list(self.faces[i])].mean(0))):
                self.drop[i] = True

    # ── clothes grown from the body surface ──
    def shell(self, material, regions, offset=.014, cut=None, relax=6, sleeve=0.0, part='body', folds=0.0, hem=None, soft=0):
        """cut(points) returns a signed value per vertex. Cloth is kept where it is positive."""
        if 'arm' in regions and cut is not None:  # the cut line decides where a sleeve ends, not the bone weights
            regions = (*regions, 'hand')
        ids = [i for i in range(len(self.faces)) if self.part(i) == part and self.region(i) in regions]
        # weld by position so the seams of the original texture do not split the cloth
        key = {}
        remap = {}
        cell = lambda v: np.floor(self.co[v] / .0012).astype(int)
        for i in ids:
            for v in self.faces[i]:
                if v in remap:
                    continue
                c = cell(v)
                near = [key[q] for q in ((c[0] + x, c[1] + y, c[2] + z) for x in (0, -1, 1) for y in (0, -1, 1) for z in (0, -1, 1)) if q in key]
                remap[v] = near[0] if near else key.setdefault(tuple(c), len(key))
        n = len(key)
        co, nr, src = np.zeros((n, 3)), np.zeros((n, 3)), [0] * n
        for v, k in remap.items():
            co[k] = self.co[v]
            nr[k] += self.nrm[v]
            src[k] = v
        nr /= np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-9)
        w = [self.weights[v] for v in src]
        dom = [self.dom[v] for v in src]
        faces = [tuple(remap[v] for v in self.faces[i]) for i in ids]
        faces = [f for f in faces if len(set(f)) == len(f)]
        if cut is not None:
            faces, made = clip(faces, cut(co))
            if made:
                co = np.r_[co, [co[a] * (1 - t) + co[b] * t for a, b, t in made]]
                nr = np.r_[nr, [nr[a] * (1 - t) + nr[b] * t for a, b, t in made]]
                w += [mix(w[a], w[b], t) for a, b, t in made]
                dom += [dom[a] for a, b, t in made]
            live = sorted({v for f in faces for v in f})
            renum = {v: i for i, v in enumerate(live)}
            faces = [tuple(renum[v] for v in f) for f in faces]
            co, nr, w, dom = co[live], nr[live], [w[v] for v in live], [dom[v] for v in live]
            n = len(live)
        nb = [set() for _ in range(n)]
        edges = {}
        for f in faces:
            for a, b in zip(f, f[1:] + f[:1]):
                nb[a].add(b)
                nb[b].add(a)
                edges[frozenset((a, b))] = edges.get(frozenset((a, b)), 0) + 1
        rim = {v for e, c in edges.items() if c == 1 for v in e}
        p = co + nr * offset
        for _ in range(relax):
            q = p.copy()
            for v in range(n):
                if v in rim or not nb[v]:
                    continue
                q[v] = p[v] * .5 + p[list(nb[v])].mean(0) * .5
            # stay outside the body
            inside = ((q - co) * nr).sum(1)
            q += nr * np.maximum(offset * .75 - inside, 0)[:, None]
            p = q
        if sleeve:
            for side in 'LR':
                a, b = self.joints[f'Bip01 {side} Forearm'], self.joints[f'Bip01 {side} Hand']
                L = np.linalg.norm(b - a)
                d = (b - a) / L
                t = (p - a) @ d / L
                on = (np.sign(p[:, 0]) == np.sign(b[0])) & (t > 0) & (np.linalg.norm(p - a - np.clip(t, 0, 1.2)[:, None] * d * L, axis=1) < .16)
                r = p - a - (t[:, None] * d * L)
                r /= np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-6)
                down = np.array([0, 0, -1.0]) - d * -d[2]
                down /= np.linalg.norm(down)
                p += np.where(on[:, None], (r + down * .45) * (sleeve * np.clip(t, 0, 1.1) ** 1.4)[:, None], 0)
        if hem is not None:  # the lower edge tucks in under the skirt or belt
            p -= nr * (offset * .8 * np.clip((hem - p[:, 2]) / .05, 0, 1) * (np.abs(p[:, 0]) < .24))[:, None]
        if soft:
            for _ in range(soft):  # let the cloth hang between arm and body instead of following one of them
                w = [mix(w[v], {k: x / len(nb[v]) for k, x in _sum(w[u] for u in nb[v]).items()}, .5) if nb[v] else w[v] for v in range(n)]
        if folds:
            limb = np.array(['arm' in d for d in dom], float)
            p += nr * (folds * (np.sin(p[:, 2] * 74 + p[:, 0] * 31) * limb + .6 * np.sin(np.arctan2(p[:, 0], -p[:, 1]) * 11 + p[:, 2] * 14) * (1 - limb)))[:, None]
        # cylindrical mapping about the nearest limb gives the weave an even scale
        uv = []
        for f in faces:
            c = p[list(f)]
            limb = abs(c[:, 0].mean()) > .2
            if limb:
                s = np.sign(c[:, 0].mean())
                along = (c[:, 0] * s - c[:, 2]) * .707
                a = np.arctan2(c[:, 1] - .02, (c[:, 0] * s + c[:, 2]) * .707 - 1.16) / (2 * math.pi)
                k = 1.2
            else:
                along = -c[:, 2]
                a = np.arctan2(c[:, 0], -c[:, 1]) / (2 * math.pi)
                k = 3
            a = np.where(a - a[0] > .5, a - 1, np.where(a - a[0] < -.5, a + 1, a))
            uv.append([(x * k, y * 2.4) for x, y in zip(a, along)])
        self.pieces.append(G.Piece(material).add(p, faces, uv, w))

    def placket(self, material, width=.018, z0=None, z1=None, offset=.02, x=0.0):
        """A strip of braid or a coat edge down the front of the chest."""
        z0 = z0 or self.joints['Bip01 Neck'][2] - .05
        z1 = z1 or self.body.waist
        rows, w = [], []
        chest = self.co[[('Spine' in d or 'Neck' in d or 'Pelvis' in d) for d in self.dom]]
        for z in np.linspace(z0, z1, 16):
            for_z = chest[(np.abs(chest[:, 2] - z) < .035) & (np.abs(chest[:, 0] - x) < .05)]
            y = for_z[:, 1].min() - offset if len(for_z) else -.12
            rows.append(np.array([(x - width, y + .004, z), (x, y - .003, z), (x + width, y + .004, z)]))
            t = float(np.clip((z - self.joints['Bip01 Spine1'][2]) / .16, 0, 1))
            w += [{'Bip01 Spine1': 1 - t, 'Bip01 Spine2': t}] * 3
        self.pieces.append(G.grid(G.Piece(material), rows, w, closed=False, uvscale=(1, 4)))

    def crossbelts(self, kind='cross', offset=.026):
        """White cartridge belts of the musket age, or the straps of a pack."""
        pts = self.co[[('Spine' in d or 'Clavicle' in d or 'Pelvis' in d) for d in self.dom]]
        lo, hi = self.body.waist - .02, self.joints['Bip01 Neck'][2] - .015
        runs = [(-.12, .1), (.12, -.1)] if kind == 'cross' else [(.1, .09), (-.1, -.09)] if kind == 'pack' else [(.13, -.12)]
        for x0, x1 in runs:
            for back in (False, True):
                rows, w = [], []
                for t in np.linspace(0, 1, 14):
                    x, z = x0 + (x1 - x0) * t, lo + (hi - lo) * t
                    near = pts[(np.abs(pts[:, 2] - z) < .035) & (np.abs(pts[:, 0] - x) < .04)]
                    if not len(near):
                        continue
                    y = near[:, 1].max() + offset if back else near[:, 1].min() - offset
                    s = 1 if back else -1
                    rows.append(np.array([(x - .02 * s, y, z), (x + .02 * s, y, z)]))
                    k = float(np.clip((z - self.joints['Bip01 Spine1'][2]) / .16, 0, 1))
                    w += [{'Bip01 Spine1': 1 - k, 'Bip01 Spine2': k}] * 2
                if len(rows) > 2:
                    self.pieces.append(G.grid(G.Piece('strap'), rows, w, closed=False, uvscale=(1, 1)))

    def buttons(self, material, xs, n=5, z0=None, z1=None, offset=.018, r=.0085):
        z0 = z0 or self.joints['Bip01 Neck'][2] - .09
        z1 = z1 or self.body.waist + .03
        chest = self.co[[('Spine' in d or 'Neck' in d) for d in self.dom]]
        for x in xs:
            for z in np.linspace(z0, z1, n):
                near = chest[(np.abs(chest[:, 2] - z) < .03) & (np.abs(chest[:, 0] - x) < .04)]
                if not len(near):
                    continue
                y = near[:, 1].min() - offset
                a = np.linspace(0, 2 * math.pi, 8, endpoint=False)
                rows = [np.stack([x + np.cos(a) * r * k, np.full(8, y - d), z + np.sin(a) * r * k], 1) for k, d in ((1, 0), (.8, .005), (.05, .006))]
                bone = 'Bip01 Spine2' if z > self.joints['Bip01 Spine2'][2] - .05 else 'Bip01 Spine1'
                self.pieces.append(G.grid(G.Piece(material), rows, [{bone: 1.0}] * 24, uvscale=(1, 1)))

    def epaulettes(self, material='gold', fringe=True):
        for s in ('L', 'R'):
            c = self.joints[f'Bip01 {s} UpperArm']
            sx = 1 if s == 'L' else -1
            a = np.linspace(0, 2 * math.pi, 20, endpoint=False)
            top = c + np.array([sx * -.01, .0, .062])
            rows = []
            for k, dz in ((.02, .012), (.75, .01), (1, 0), (1.04, -.012)) + (((1.08, -.05),) if fringe else ()):
                x = top[0] + np.cos(a) * .058 * k + sx * .012
                rows.append(np.stack([x, top[1] + np.sin(a) * .05 * k, top[2] + dz - np.abs(x - top[0] + .0) * .25 * 1], 1))
            self.pieces.append(G.grid(G.Piece(material), rows, [{f'Bip01 {s} UpperArm': .45, f'Bip01 {s} Clavicle': .55}] * (20 * len(rows)), uvscale=(6, 1)))

    def neck_ring(self, z):
        head = np.array(sorted({v for i, f in enumerate(self.faces) if self.part(i) == 'head' for v in f}))
        p = self.co[head]
        p = p[(np.abs(p[:, 2] - z) < .014) & (np.abs(p[:, 0]) < .08)]
        if len(p) < 6:
            return 0.0, self.joints['Bip01 Neck'][1], .058, .062
        return 0.0, (p[:, 1].min() + p[:, 1].max()) / 2, min(np.abs(p[:, 0]).max(), .068), min((p[:, 1].max() - p[:, 1].min()) / 2, .07)

    def collar(self, material, height=.045, clear=.004, open_=.0, flare=.004, lift=.0, thick=.004):
        """Standing collar or neckcloth that follows the neck."""
        z0 = self.joints['Bip01 Neck'][2] + .012 + lift
        a = np.linspace(open_, 2 * math.pi - open_, 32, endpoint=not not open_)
        rows, w = [], []
        steps = [(0, .012), (.35, .003), (.7, 0), (1, 0), (1.02, -thick), (.75, -thick)]
        for t, extra in steps:
            _, cy, rx, ry = self.neck_ring(z0 + height * min(t, .9))
            k = clear + thick + extra + flare * t
            tilt = -.022 * np.cos(a) + .006
            rows.append(np.stack([np.sin(a) * (rx + k), cy - np.cos(a) * (ry + k), z0 + height * t + tilt], 1))
            w += [{'Bip01 Neck': .6, 'Bip01 Spine2': .4}] * 32
        self.pieces.append(G.grid(G.Piece(material), rows[::-1], w, closed=not open_, uvscale=(3, 1)))

    def bow(self, material='linen', size=.03, fall=.1):
        """A knotted cravat with two falling ends, or a small bow tie."""
        z0 = self.joints['Bip01 Neck'][2] + .012
        _, cy, _, ry = self.neck_ring(z0 + .01)
        y = cy - ry - .02
        a = np.linspace(0, 2 * math.pi, 12, endpoint=False)
        for s in (-1, 1):
            rows = [np.stack([np.full(12, s * t * size), y - .006 + np.cos(a) * .008 * k, z0 - .008 + np.sin(a) * .02 * k], 1) for t, k in ((0, .35), (.5, .8), (1, .95), (1.05, .1))]
            self.pieces.append(G.grid(G.Piece(material), rows, [{'Bip01 Neck': .5, 'Bip01 Spine2': .5}] * 48))
        if fall:
            rows, w = [], []
            for t in np.linspace(0, 1, 6):
                r = np.linspace(-1, 1, 7)
                rows.append(np.stack([r * (.012 + .018 * t), y - .012 - .012 * t + .004 * np.cos(r * 9), np.full(7, z0 - .02 - fall * t)], 1))
                w += [{'Bip01 Spine2': 1.0}] * 7
            self.pieces.append(G.grid(G.Piece(material), rows, w, closed=False))

    def necktie(self, material='tie', offset=.007):
        """A knotted tie that lies on the shirt."""
        z0, z1 = self.joints['Bip01 Neck'][2] + .006, self.body.waist + .02
        chest = self.co[[('Spine' in d or 'Neck' in d) for d in self.dom]]
        rows, w = [], []
        for t in np.r_[0, .035, .07, .09, np.linspace(.16, .93, 9), 1]:
            z = z0 + (z1 - z0) * t
            half = .0125 if t < .05 else .0085 if t < .1 else .009 + .027 * t if t < .95 else .002
            near = chest[(np.abs(chest[:, 2] - z) < .025) & (np.abs(chest[:, 0]) < .04)]
            y = (near[:, 1].min() if len(near) else -.1) - offset - (.007 if t < .05 else .002)
            rows.append(np.array([(-half, y + .003, z), (0, y - .002, z), (half, y + .003, z)]))
            k = float(np.clip((z - self.joints['Bip01 Spine1'][2]) / .16, 0, 1))
            w += [{'Bip01 Spine1': 1 - k, 'Bip01 Spine2': k}] * 3
        self.pieces.append(G.grid(G.Piece(material), rows, w, closed=False, uvscale=(1, 4)))

    def fur(self, material='fur', r=.035):
        """A thick collar lying over the shoulders."""
        a = np.linspace(0, 2 * math.pi, 36, endpoint=False)
        n = self.joints['Bip01 Neck']
        path = np.stack([np.sin(a) * .105, n[1] + .012 - np.cos(a) * .098, n[2] - .012 - .05 * np.clip(np.cos(a), 0, 1)], 1)
        rows = []
        for b in np.linspace(0, 2 * math.pi, 9):
            out = np.stack([np.sin(a), -np.cos(a), np.zeros(36)], 1)
            rows.append(path + out * r * 1.25 * math.cos(b) + np.array([0, 0, 1]) * r * math.sin(b))
        self.pieces.append(G.grid(G.Piece(material), rows, [{'Bip01 Spine2': .8, 'Bip01 Neck': .2}] * (36 * 9), uvscale=(8, 2)))

    # ── hair ──
    def scalp(self, material, offset=.012, low=.0, face=.055, wave=.0, length=.0, part=None):
        """A layer of hair or a powdered wig grown from the skull, cut along a hairline.
        Hair is combed back from the forehead, thins towards its edge and is drawn in strands on the skin there.
        part puts a side parting that far from the middle."""
        b = self.body
        rng = np.random.default_rng(11)
        bumps = rng.random((3, 6)) * 2 * math.pi
        wig = offset > .0105

        def line(c):
            back = np.clip((c[..., 1] - (b.skull_y - b.skull[1] * .55)) / .05, 0, 1)
            x = np.abs(c[..., 0])
            side = np.clip((x - .045) / .03, 0, 1)
            temple = 0 if wig else .007 * np.clip((x - .012) / .034, 0, 1) - .006 * np.clip((x - .05) / .02, 0, 1) + .0015 * np.sin(c[..., 0] * 310 + 1)
            return c[..., 2] - (b.eye + face + side * .012 + temple - back * (face - low) - .05 * np.clip((c[..., 1] - b.skull_y) / .06, 0, 1))
        before = len(self.pieces)
        self.shell(material, ('head',), offset, lambda c: line(c) + (0 if wig else .003), relax=3, part='head')
        p = self.pieces[before]
        v = np.array(p.v)
        brow = np.array([0, -.995, .1])          # combed back: strands fan out from the forehead and meet at the nape
        right = np.array([1.0, 0, 0])
        up = np.cross(right, brow)
        d = v - np.array([0, b.skull_y, b.eye + .02])
        d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6)
        turn, fall_ = np.arctan2(d @ right, d @ up), np.arccos(np.clip(d @ brow, -1, 1))
        if len(v) and not wig:
            edge = np.clip((line(v)) / .022, 0, 1)
            locks = sum(np.sin(turn * n + fall_ * 3 + q) for n, q in zip((7, 11, 17, 23), bumps[0])) / 4
            v += d * ((offset * .55 * locks + offset * .5) * edge - offset * 1.05 * (1 - edge) ** 1.5)[:, None]
            if part is not None:
                v -= d * (np.exp(-((v[:, 0] - part) / .0035) ** 2) * (v[:, 1] < b.skull_y + .03) * (v[:, 2] > b.eye + .05) * offset * .8)[:, None]
                v += d * (np.exp(-((v[:, 0] - part + .02) / .016) ** 2) * (v[:, 1] < b.skull_y) * offset * .7 * edge)[:, None]
        if len(v) and wave:
            v += d * (wave * np.sin(v[:, 2:3] * 150 + np.abs(v[:, :1]) * 60))
        if len(v) and length:  # hair that falls to the collar at the back and sides
            fall = np.clip((b.eye - .0 - v[:, 2]) / .04, 0, 1) * np.clip((v[:, 1] - b.skull_y + .02) / .04, 0, 1)
            v[:, 2] -= length * fall
            v[:, :2] *= (1 + .12 * fall)[:, None]
        p.v = [tuple(x) for x in v]
        p.uv = []
        for f in p.f:
            a = turn[list(f)] / (2 * math.pi)
            a = np.where(a - a[0] > .5, a - 1, np.where(a - a[0] < -.5, a + 1, a))
            p.uv.append([(x * 4, y * .5) for x, y in zip(a, fall_[list(f)])])
        if not wig:  # the first strands on the skin
            pos, nor, hit = self.maps['head']
            s_ = self.hairline(5)
            near = G.smooth(-.012, .006, line(pos) + .004 * s_) * (pos[..., 2] > b.eye - .05)
            shade = rgb(self.colour(material))
            self.paint('head', np.clip(near * (1.1 + .3 * s_) - .1, 0, 1) * .85, shade * np.clip(1 + .18 * s_, .5, 1.5)[..., None])

    def curls(self, material):
        """Side rolls and a tied queue for a powdered wig."""
        b = self.body
        a = np.linspace(0, 2 * math.pi, 12, endpoint=False)
        for s in (-1, 1):
            for z, r in ((.02, .017), (-.012, .015)):
                c = np.array([s * (b.skull[0] + .006), b.skull_y + .012, b.eye + z])
                rows = [np.stack([np.full(12, c[0]) + np.cos(a) * r * .8 * k, np.full(12, c[1] + t), c[2] + np.sin(a) * r * k], 1) for t, k in ((-.034, .02), (-.034, 1), (0, 1.08), (.034, 1), (.034, .02))]
                self.pieces.append(G.grid(G.Piece(material), rows, [{'Bip01 Head': 1.0}] * 60, uvscale=(2, 2)))
        rows, w = [], []
        y = b.skull_y + b.skull[1] + .004
        for t, k in ((0, .5), (.03, 1), (.07, .55), (.075, .7), (.14, .75), (.2, .55), (.23, .05)):
            rows.append(np.stack([np.cos(a) * .02 * k, y + .008 + t * .12 + np.sin(a) * .015 * k, np.full(12, b.eye - .045 - t)], 1))
            w += [{'Bip01 Head': 1 - t * 3, 'Bip01 Spine2': t * 3}] * 12
        self.pieces.append(G.grid(G.Piece(material), rows, w, uvscale=(2, 2)))

    def beard(self, color, length=.0, style='full', density=1.0):
        """Painted with strands and a soft edge. A longer beard also gets a body of hair below the chin.
        style: full, chin (no moustache), goatee, moustache, handlebar, walrus, whiskers, stubble"""
        j = self.joints
        pos, nor, hit = self.maps['head']
        x, y, z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]
        mz, half = j['Bip01 LMouthCorner'][2], abs(j['Bip01 LMouthCorner'][0])
        nose = j['Bip01 MNose'][2] - .016
        eye = self.body.eye
        S = G.smooth
        lips = np.sqrt((x / (half + .003)) ** 2 + ((z - mz) / .0085) ** 2)
        skin = S(.95, 1.35, lips)
        front = S(self.body.skull_y + .022, self.body.skull_y + .004, y)
        neck = S(j['Bip01 Head'][2] - .02, j['Bip01 Head'][2] + .008, z)
        cheek = mz + .012 + .055 * np.clip((x - half) / .045, 0, 1) ** 1.4   # upper edge rises to the ears
        jaw = S(.006, -.006, z - cheek) * neck * front
        chin = S(half + .012, half - .006, x) * S(.0, -.012, z - mz) * neck
        tash = S(nose + .003, nose - .004, z) * S(mz + .002, mz + .007, z) * S(half + .012, half + .002, x + np.clip(mz + .01 - z, 0, 1) * .5) * front
        droop = S(half + .016, half + .006, x) * S(half - .012, half - .004, x) * S(mz - .022, mz - .01, z) * S(mz + .012, mz + .004, z)
        m = {
            'full': np.maximum(jaw, tash), 'chin': np.maximum(jaw * S(half - .002, half + .008, x), chin * S(mz - .012, mz - .02, z)),
            'goatee': np.maximum(chin, tash), 'moustache': tash, 'handlebar': tash, 'walrus': np.maximum(tash, droop),
            'whiskers': np.maximum(jaw * S(half + .004, half + .016, x), tash), 'stubble': np.maximum(jaw, tash) * .45,
        }[style] * skin
        s = self.hairline()
        a = np.clip(m * (1.25 + .28 * s) - .16, 0, 1) * density
        base = rgb(color)
        self.paint('head', a, base * np.clip(1 + .16 * s, .55, 1.5)[..., None])
        if style in ('walrus', 'handlebar', 'moustache', 'whiskers', 'full', 'goatee'):
            def cut(c):
                ax = np.abs(c[:, 0])
                wide = half + (.016 if style in ('walrus', 'handlebar') else .008)
                lowest = mz + (.001 if style == 'walrus' else .004) - (.012 if style == 'walrus' else .004) * np.clip(ax / wide, 0, 1) ** 2
                return np.minimum.reduce([(nose + .001 - c[:, 2]), (c[:, 2] - lowest), wide - ax, self.body.skull_y - .03 - c[:, 1]])
            self.shell('beard', ('head',), .005 if style in ('walrus', 'handlebar') else .0035, cut, relax=1, part='head')
            p = self.pieces[-1]
            self.taper(p)
            # it hangs from the upper lip and never follows the jaw
            p.w = [_sum([{(k if k != 'Bip01 MJaw' and 'Bottom' not in k and 'Tongue' not in k else 'Bip01 MUpperLip'): x} for k, x in w.items()]) for w in p.w]
            v = np.array(p.v)
            if len(v):
                out = np.clip(np.abs(v[:, 0]) / (half + .012), 0, 1.2)
                v[:, 1] -= (.003 if style in ('walrus', 'handlebar') else .0015) * np.clip(1 - out ** 2, 0, 1) * np.clip(np.abs(v[:, 0]) / .006, .35, 1)
                if style == 'handlebar':  # the ends sweep up over the cheeks
                    v[:, 2] += .005 * np.clip(out, 0, 1) ** 2.4 - .003 * np.exp(-((out - .45) / .25) ** 2)
                p.v = [tuple(q) for q in v]
        if length:
            def cut(c):
                ax = np.abs(c[:, 0])
                top = mz - .013 + .03 * np.clip((ax - half) / .04, 0, 1)
                return np.minimum.reduce([top - c[:, 2], c[:, 2] - j['Bip01 Head'][2] + .012, self.body.skull_y - .006 - c[:, 1], .064 - ax + (0 if style != 'goatee' else -.036)])
            self.shell('beard', ('head',), .007, cut, relax=2, part='head')
            p = self.pieces[-1]
            self.taper(p)
            v = np.array(p.v)
            if len(v):
                low = np.clip((mz - .012 - v[:, 2]) / .032, 0, 1)
                c = np.exp(-(v[:, 0] / .034) ** 2)
                f = np.clip((self.body.skull_y - .01 - v[:, 1]) / .05, 0, 1)
                v[:, 2] -= length * low * (.3 + .7 * c) * f * (1 + .08 * np.sin(v[:, 0] * 420))
                v[:, 1] -= length * .12 * low * c
                v[:, 0] *= 1 - .3 * low * np.clip(length / .08, 0, 1)
                p.v = [tuple(q) for q in v]
                p.uv = [[(v[i][0] * 22, v[i][2] * 9) for i in f_] for f_ in p.f]

    def taper(self, piece):
        """Sink the open rim of a grown layer into the skin so no edge shows."""
        edges = {}
        for f in piece.f:
            for a, b in zip(f, f[1:] + f[:1]):
                e = frozenset((a, b))
                edges[e] = edges.get(e, 0) + 1
        rim = {v for e, c in edges.items() if c == 1 for v in e}
        b = self.body
        for v in rim:
            q = np.array(piece.v[v])
            d = q - np.array([0, b.skull_y, q[2]])
            piece.v[v] = tuple(q - d / max(np.linalg.norm(d), 1e-6) * .009)
        piece.uv = [[(piece.v[i][0] * 26, piece.v[i][2] * 12) for i in f] for f in piece.f]

    # ── likeness ──
    def likeness(self, portrait, marks, strength=.92, warm=None):
        """Blend a painted portrait onto the head texture using the eyes, nose and mouth as anchors."""
        im = np.asarray(Image.open(portrait).convert('RGB'), np.float32)
        S = im.shape[0]
        j = self.joints
        pts3 = [j['Bip01 REye'], j['Bip01 LEye'], (j['Bip01 RMouthCorner'] + j['Bip01 LMouthCorner']) / 2, j['Bip01 MNose']]
        m3 = np.array([[p[0], p[2]] for p in pts3])
        m2 = np.array(marks[:4], np.float32) * S
        # smooth warp: affine from the anchors plus a small radial correction at each one
        A = np.c_[m3, np.ones(4)]
        aff = np.linalg.lstsq(A, m2, rcond=None)[0]
        res = m2 - A @ aff

        def project(p):
            q = np.c_[p[:, 0], p[:, 2]]
            base = np.c_[q, np.ones(len(q))] @ aff
            w = np.exp(-((q[:, None] - m3[None]) ** 2).sum(2) / (2 * .022 ** 2))
            return base + w @ res
        t = self.tex['head', 'color'].astype(np.float32)
        n = self.size
        pos, nor, hit = self.maps['head']
        centre = np.array([0, (self.body.eye + j['Bip01 LMouthCorner'][2]) / 2 - .004])
        e = np.sqrt(((pos[..., 0] - centre[0]) / .067) ** 2 + ((pos[..., 2] - centre[1]) / .097) ** 2)
        alpha = np.clip((1.02 - e) / .34, 0, 1) * np.clip((-nor[..., 1] - .1) / .35, 0, 1) * hit * (pos[..., 1] < self.body.skull_y - .02)
        # eyeballs share the head texture but keep their own paint
        for i, f in enumerate(self.faces):
            if self.part(i) == 'head' and all(self.dom[v] in ('Bip01 LEye', 'Bip01 REye') for v in f):
                uv = np.stack([self.fuv[i][:, 0], 1 - self.fuv[i][:, 1]], 1) * n
                eye = np.zeros((n, n), np.uint8)
                cv2.fillPoly(eye, [np.round(uv * 8).astype(np.int32)], 1, shift=3)
                alpha[eye > 0] = 0
        q = project(pos.reshape(-1, 3)[alpha.ravel() > 0])
        mx, my = np.zeros((n, n), np.float32), np.zeros((n, n), np.float32)
        mx[alpha > 0], my[alpha > 0] = q[:, 0], q[:, 1]
        out = cv2.remap(im, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        alpha = alpha.astype(np.float32)
        core = alpha > .6
        # match the portrait's light and tone to the avatar so neck and face agree, then shift both to the wanted skin
        tone = warm if warm is not None else None
        mean_t = np.median(t[core], 0)
        gray = np.ptp(np.median(out[core], 0)) < 22
        if gray:  # black and white painting: keep its light, take the colour from the skin
            L = out.mean(2, keepdims=True)
            out = L / max(float(np.median(L[core])), 1) * mean_t
        else:
            out = out * (mean_t / np.maximum(np.median(out[core], 0), 1))
        low = cv2.GaussianBlur(out, (0, 0), n / 9)
        light = np.maximum(low.mean(2, keepdims=True), 1)
        out = out * (light * .42 + float(mean_t.mean()) * .58) / light  # lift painted studio shadows, keep the colour of cheeks and nose
        base = float(mean_t.mean())
        L = out.mean(2, keepdims=True)
        soft = np.where(L > base, base + (L - base) * .5, L)  # a studio lamp's shine is not white skin
        out = out * (soft / np.maximum(L, 1)) * .45 + soft * mean_t / base * .55
        # hair and shadow beside the painted cheek stay out of the face
        beside = np.clip((np.abs(pos[..., 0]) - .036) / .014, 0, 1) * np.clip((.8 - cv2.GaussianBlur(L[..., 0], (0, 0), n / 160) / base) / .2, 0, 1)
        a = cv2.GaussianBlur(alpha * (1 - beside), (0, 0), 3)[..., None] * strength
        t = t * (1 - a) + np.clip(out, 0, 255) * a
        if tone:
            goal = rgb(tone) * 255
            gain = goal / np.maximum(mean_t, 1)
            sk = cv2.GaussianBlur(self.skin(np.clip(t, 0, 255).astype(np.uint8)).astype(np.float32), (0, 0), 6)[..., None]
            t = t * (1 + (gain - 1) * np.maximum(sk, a))
            b = self.tex['body', 'color'].astype(np.float32)
            s2 = cv2.GaussianBlur(self.skin(self.tex['body', 'color']).astype(np.float32), (0, 0), 2)[..., None] * self.mask(('hand', 'torso', 'arm'))[..., None]
            self.tex['body', 'color'] = np.clip(b * (1 + (gain - 1) * s2), 0, 255).astype(np.uint8)
        self.tex['head', 'color'] = np.clip(t, 0, 255).astype(np.uint8)

    def lids(self):
        """Skin in the fold above the eyes, which only shows when the lids close. Painted there is deep shadow."""
        pos, nor, hit = self.maps['head']
        n = self.size
        balls = np.zeros((n, n), np.uint8)
        for i, f in enumerate(self.faces):
            if self.part(i) == 'head' and all(self.dom[v] in ('Bip01 LEye', 'Bip01 REye') for v in f):
                uv = np.stack([self.fuv[i][:, 0], 1 - self.fuv[i][:, 1]], 1) * n
                cv2.fillPoly(balls, [np.round(uv * 8).astype(np.int32)], 1, shift=3)
        t = self.tex['head', 'color'].astype(np.float32)
        for side in 'LR':
            e, cheek = self.joints[f'Bip01 {side}Eye'], self.joints[f'Bip01 {side}Cheek']
            near = hit & (np.linalg.norm(pos - cheek, axis=2) < .014)
            if not near.any():
                continue
            tone = np.median(t[near], 0) * (.8, .74, .72)
            a = 1 - np.sqrt(((pos[..., 0] - e[0]) / .021) ** 2 + ((pos[..., 2] - e[2] - .0062) / .0068) ** 2)
            a = np.clip(a / .45, 0, 1) * hit * (pos[..., 1] < e[1]) * (balls == 0)
            a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.2) * (balls == 0) * .72
            a = a * np.clip((tone.mean() - t.mean(2)) / 26, 0, 1)
            t = t * (1 - a[..., None]) + tone * a[..., None]
        self.tex['head', 'color'] = np.clip(t, 0, 255).astype(np.uint8)

    def reshape(self, width=1.0, jaw=1.0, length=1.0):
        b = self.body
        for i, d in enumerate(self.dom):
            if d == 'Bip01 Head' or any(k in d for k in ('Eye', 'Mouth', 'Cheek', 'Nose', 'Jaw', 'Lip', 'Masseter', 'Caninus', 'brow', 'Tongue')):
                p = self.co[i]
                lower = float(np.clip((b.eye - p[2]) / .09, 0, 1))
                p[0] *= width * (1 + (jaw - 1) * lower)
                p[2] = b.head[2] + (p[2] - b.head[2]) * length

    # ── output ──
    def colour(self, name):
        beard = self.spec.get('beard', {}).get('color', '#3a2a20')
        default = {'metal': '#9aa0a6', 'gold': '#c79a4a', 'leather': '#2b211b', 'mail': '#6c7178', 'fur': '#4a382a', 'hair': '#3a2a20', 'beard': beard,
                   'wood': '#5a3a24', 'linen': '#ece5d6', 'strap': '#e6dfd0', 'pack': '#4a3b2c', 'pack2': '#6a6353', 'plume': '#e9e2d4'}
        return self.spec.get('materials', {}).get(name, default.get(name, '#8a8378'))

    def crowd(self, path, levels=(9000, 3000, 950)):
        """One mesh, one material, three levels of detail: for people drawn by the hundred.
        Colours of the clothes sit in the vertices, and the second UV says how far a figure's own tint may recolour them."""
        s = self.spec
        half, fine = 768, 512
        atlas = np.full((half * 2, half * 2, 4), 255, np.uint8)
        relief = np.full((fine * 2, fine * 2, 3), (128, 128, 255), np.uint8)
        place = {'body': (0, 0), 'head': (1, 0), 'opacity': (0, 1)}
        for part, (cx, cy) in place.items():
            if (part, 'color') in self.tex:
                t = np.asarray(Image.fromarray(self.tex[part, 'color']).resize((half, half), Image.LANCZOS))
                atlas[cy * half:(cy + 1) * half, cx * half:(cx + 1) * half, :t.shape[2]] = t
            if part != 'opacity' and (part, 'normal') in self.tex:
                relief[cy * fine:(cy + 1) * fine, cx * fine:(cx + 1) * fine] = np.asarray(Image.fromarray(self.tex[part, 'normal']).resize((fine, fine), Image.LANCZOS))
        Image.fromarray(atlas).save(os.path.join(TMP, 'crowd.png'))
        Image.fromarray(relief).save(os.path.join(TMP, 'crowd_n.png'))
        verts, faces, uvs, tints, colors, weights, used = [], [], [], [], [], [], {}
        soft = float(s.get('tint', 0))
        for i, f in enumerate(self.faces):
            if self.drop[i]:
                continue
            ids = []
            for v in f:
                if v not in used:
                    used[v] = len(verts)
                    verts.append(self.co[v])
                    weights.append(self.weights[v])
                ids.append(used[v])
            faces.append(ids)
            part = self.part(i)
            cx, cy = place[part]
            uv = np.clip(self.fuv[i] % 1.0000001, .002, .998) * .5
            uvs.append(uv + np.array([cx * .5, .5 - cy * .5]))
            colors += [(1, 1, 1, 1)] * len(f)
            tints += [soft if part == 'body' and self.cloth(i, True) in s.get('tinted', ('torso', 'arm')) else 0] * len(f)
        for p in self.pieces:
            o = len(verts)
            verts += p.v
            weights += p.w
            faces += [[a + o for a in f] for f in p.f]
            n = sum(len(f) for f in p.f)
            uvs += [np.full((len(f), 2), (.75, .25)) for f in p.f]
            colors += [(*lin(rgb(self.colour(p.material))), 1)] * n
            tints += [1.0 if p.material in s.get('dyed', ('cloth',)) else 0] * n
        local = np.array(verts) @ self.inv[:3, :3].T + self.inv[:3, 3]
        me = bpy.data.meshes.new('lod0')
        me.from_pydata([tuple(v) for v in local], [], faces)
        mat = bpy.data.materials.new('crowd')
        mat.use_nodes = True
        nt = mat.node_tree
        tx = nt.nodes.new('ShaderNodeTexImage')
        tx.image = bpy.data.images.load(os.path.join(TMP, 'crowd.png'), check_existing=False)
        bsdf = nt.nodes.get('Principled BSDF')
        nt.links.new(tx.outputs['Color'], bsdf.inputs['Base Color'])
        nt.links.new(tx.outputs['Alpha'], bsdf.inputs['Alpha'])
        tn = nt.nodes.new('ShaderNodeTexImage')
        tn.image = bpy.data.images.load(os.path.join(TMP, 'crowd_n.png'), check_existing=False)
        tn.image.colorspace_settings.name = 'Non-Color'
        bump = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(tn.outputs['Color'], bump.inputs['Color'])
        nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
        bsdf.inputs['Roughness'].default_value = .82
        mat.use_backface_culling = False
        me.materials.append(mat)
        me.polygons.foreach_set('use_smooth', [True] * len(faces))
        me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.concatenate([np.asarray(u, np.float32) for u in uvs]).ravel())
        two = np.zeros((len(tints), 2), np.float32)
        two[:, 0] = tints
        me.uv_layers.new(name='Tint').data.foreach_set('uv', two.ravel())
        ca = me.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='CORNER')
        ca.data.foreach_set('color', np.asarray(colors, np.float32).ravel())
        me.color_attributes.active_color = ca
        me.update()
        base = bpy.data.objects.new('lod0', me)
        bpy.context.scene.collection.objects.link(base)
        self.attach(base, weights)
        tris = sum(len(f) - 2 for f in faces)
        for k, goal in enumerate(levels):
            obj = base.copy()
            obj.data = base.data.copy()
            obj.name = obj.data.name = f'level{k}'
            bpy.context.scene.collection.objects.link(obj)
            obj.modifiers.clear()
            d = obj.modifiers.new('Decimate', 'DECIMATE')
            d.ratio = min(1, goal / tris)
            bpy.context.view_layer.objects.active = obj
            bpy.ops.object.select_all(action='DESELECT')
            obj.select_set(True)
            bpy.ops.object.modifier_apply(modifier='Decimate')
            obj.data.validate()
            m = obj.modifiers.new('Armature', 'ARMATURE')
            m.object = self.arm
        bpy.data.objects.remove(base)
        self.trim()
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_animations=False, export_yup=True, export_skins=True,
                                  export_morph=False, export_tangents=False, export_vertex_color='ACTIVE', export_all_influences=False)
        return tris, len(verts)

    def attach(self, obj, weights):
        obj.parent = self.arm
        obj.matrix_parent_inverse = self.obj.matrix_parent_inverse.copy()
        obj.matrix_basis = self.obj.matrix_basis.copy()
        kept = BLINKS if self.spec.get('crowd') else LIVELY
        groups = {}
        for i, w in enumerate(weights):
            acc = {}
            for b, x in w.items():
                if b != 'Bip01 MJaw' and b not in kept and any(k in b for k in FACE):
                    b = 'Bip01 MJaw' if any(k in b for k in ('MouthBottom', 'MBottomLip', 'Tongue')) else 'Bip01 Head'
                if any(b.endswith(k) for k in ('Finger02', 'Finger12', 'Finger22', 'Finger32', 'Finger42')):
                    b = b[:-1] + '1'
                acc[b] = acc.get(b, 0) + x
            for b, x in acc.items():
                if x > .01:
                    groups.setdefault(b, []).append((i, x))
        for b, items in groups.items():
            g = obj.vertex_groups.new(name=b)
            for i, x in items:
                g.add([i], x, 'REPLACE')
        self.groups = groups
        mod = obj.modifiers.new('Armature', 'ARMATURE')
        mod.object = self.arm

    def trim(self):
        """Bones that move nothing can go: finger tips, and the parts of the face that attach() gave to head and jaw."""
        bpy.data.objects.remove(self.obj)
        bpy.context.view_layer.objects.active = self.arm
        bpy.ops.object.mode_set(mode='EDIT')
        for b in list(self.arm.data.edit_bones):
            if b.name.endswith('Nub') or b.name not in self.groups and (any(k in b.name for k in FACE) or b.name[-2:] in ('02', '12', '22', '32', '42') and 'Finger' in b.name):
                self.arm.data.edit_bones.remove(b)
        bpy.ops.object.mode_set(mode='OBJECT')

    def write(self, path):
        s = self.spec
        me = self.obj.data
        colors = s.get('materials', {})
        mats = {}

        def material(name, image=None, normal=None, alpha=False):
            if name in mats:
                return mats[name]
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            nt = m.node_tree
            bsdf = nt.nodes.get('Principled BSDF')
            rough, metal = {'metal': (.38, .85), 'gold': (.34, .8), 'leather': (.45, 0), 'mail': (.5, .7), 'helmet': (.55, .15),
                            'fur': (1, 0), 'plume': (1, 0), 'hair': (.62, 0), 'head': (.52, 0), 'body': (.76, 0)}.get(name.split('.')[0], (.86, 0))
            bsdf.inputs['Roughness'].default_value = rough
            bsdf.inputs['Metallic'].default_value = metal
            if image is not None:
                fd = os.path.join(TMP, f'{name}.png')
                Image.fromarray(image).save(fd)
                tx = nt.nodes.new('ShaderNodeTexImage')
                tx.image = bpy.data.images.load(fd, check_existing=False)
                nt.links.new(tx.outputs['Color'], bsdf.inputs['Base Color'])
                if alpha:
                    nt.links.new(tx.outputs['Alpha'], bsdf.inputs['Alpha'])
                if normal is not None:
                    fn = os.path.join(TMP, f'{name}_n.png')
                    Image.fromarray(normal).save(fn)
                    tn = nt.nodes.new('ShaderNodeTexImage')
                    tn.image = bpy.data.images.load(fn, check_existing=False)
                    tn.image.colorspace_settings.name = 'Non-Color'
                    nm = nt.nodes.new('ShaderNodeNormalMap')
                    nt.links.new(tn.outputs['Color'], nm.inputs['Color'])
                    nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
            else:
                c = lin(rgb(self.colour(name)))
                bsdf.inputs['Base Color'].default_value = (*c, 1)
            m.use_backface_culling = image is not None and not alpha
            mats[name] = m
            return m

        verts, faces, uvs, weights, mat = [], [], [], [], []
        used = {}
        for i, f in enumerate(self.faces):
            if self.drop[i]:
                continue
            ids = []
            for v in f:
                if v not in used:
                    used[v] = len(verts)
                    verts.append(self.co[v])
                    weights.append(self.weights[v])
                ids.append(used[v])
            faces.append(ids)
            uvs.append(self.fuv[i])
            mat.append(self.part(i))
        for p in self.pieces:
            o = len(verts)
            verts += p.v
            weights += p.w
            faces += [[a + o for a in f] for f in p.f]
            uvs += p.uv
            mat += [p.material] * len(p.f)
        local = np.array(verts) @ self.inv[:3, :3].T + self.inv[:3, 3]
        new = bpy.data.meshes.new('person')
        new.from_pydata([tuple(v) for v in local], [], faces)
        order = []
        for name in mat:
            if name not in order:
                order.append(name)
        for name in order:
            if name in ('body', 'head', 'opacity'):
                small = lambda k, n: None if k not in self.tex else np.asarray(Image.fromarray(self.tex[k]).resize((n, n), Image.LANCZOS))
                n = self.size if name != 'opacity' else self.size // 2
                nn = 512
                new.materials.append(material(name, small((name, 'color'), n), small((name, 'normal'), nn) if name != 'opacity' else None, name == 'opacity'))
            else:
                new.materials.append(material(name))
        new.polygons.foreach_set('material_index', [order.index(m) for m in mat])
        new.polygons.foreach_set('use_smooth', [True] * len(faces))
        layer = new.uv_layers.new(name='UVMap')
        flat = np.concatenate([np.asarray(u, np.float32) for u in uvs])
        layer.data.foreach_set('uv', flat.ravel())
        new.update()
        obj = bpy.data.objects.new(s['id'], new)
        bpy.context.scene.collection.objects.link(obj)
        self.attach(obj, weights)
        self.trim()
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_animations=False, export_yup=True,
                                  export_skins=True, export_image_format='AUTO', export_morph=False, export_tangents=False)
        return len(faces), len(verts)


def dress(p):
    s = p.spec
    g = s.get('garment')
    j = p.joints
    top = p.body.waist
    foot = j['Bip01 L Foot'][2]
    knee = j['Bip01 L Calf'][2]
    neck = j['Bip01 Neck'][2]
    colour = s.get('materials', {})
    if s.get('cap'):  # take off the avatar's own hat
        b = p.body
        for i, f in enumerate(p.faces):
            if p.part(i) in ('head', 'opacity'):
                c = p.co[list(f)]
                m = c.mean(0)
                out = math.hypot(m[0] / b.skull[0], (m[1] - b.skull_y) / b.skull[1]) > 1.04 and m[1] > b.skull_y + .012
                if c[:, 2].max() > b.eye + s['cap'] or out and m[2] > b.eye + .012:
                    p.drop[i] = True
    if s.get('bald'):
        for i in range(len(p.faces)):
            if p.part(i) == 'opacity':
                p.drop[i] = True
    shirt = None
    if s.get('shirt'):  # a coloured shirt shows in the opening of the jacket
        hsv = cv2.cvtColor(p.tex['body', 'color'], cv2.COLOR_RGB2HSV).astype(np.float32)
        red = (hsv[..., 1] > 105) & ((hsv[..., 0] > 165) | (hsv[..., 0] < 14)) & p.mask(('torso',))
        at = p.maps['body'][0]
        red &= (np.abs(at[..., 0]) < .085) & (at[..., 1] < j['Bip01 Spine2'][1]) & (at[..., 2] > top)
        shirt = cv2.GaussianBlur(cv2.morphologyEx(red.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 1)
        light = p.tex['body', 'color'].astype(np.float32).mean(2)
        light = np.clip(1 + (light / max(float(np.median(light[red])) if red.any() else 1, 1) - 1) * .22, .72, 1.12)
    for region, color in s.get('dye', {}).items():
        opts = {}
        if isinstance(color, (list, tuple)):
            color, opts = color
        p.dye(region.split('+'), color, **opts)
    if shirt is not None:
        p.paint('body', shirt, rgb(s['shirt']) * light[..., None])
    pos, nor, _ = p.maps['body']
    z = pos[..., 2]
    legs = p.mask(('calf', 'foot', 'thigh')).astype(np.float32)
    if s.get('stockings'):
        p.paint('body', G.smooth(knee + .03, knee + .02, z) * legs, s['stockings'], .5)
        p.paint('body', G.smooth(foot + .02, foot + .01, z) * legs, s.get('shoes', '#221c18'), .7)
    if s.get('boots'):
        high = {'low': foot + .06, 'mid': knee - .15, 'high': knee - .03}[s.get('boot', 'high')]
        p.paint('body', G.smooth(high + .004, high - .004, z) * legs, s['boots'], .8)
    if s.get('puttees'):
        band = G.smooth(knee - .05, knee - .06, z) * G.smooth(foot + .05, foot + .06, z) * legs
        wrap = .86 + .14 * np.sin((z + pos[..., 0] * .35) * 2 * math.pi / .036)
        p.paint('body', band, rgb(s['puttees']) * wrap[..., None])
        p.paint('body', G.smooth(foot + .06, foot + .05, z) * legs, s.get('shoes', '#3a2a1e'), .7)

    def cuff(c):  # stop the sleeve at the wrist
        out = np.full(len(c), 9.0)
        for side in 'LR':
            a, b = j[f'Bip01 {side} Forearm'], j[f'Bip01 {side} Hand']
            d = (b - a) / np.linalg.norm(b - a)
            same = np.sign(c[:, 0]) == np.sign(b[0])
            out = np.where(same, np.minimum(out, (b - c) @ d - s.get('cuff', .012)), out)
        return np.minimum(out, neck + .022 + .05 * np.clip(np.abs(c[:, 0]) - .04, 0, 1) - c[:, 2])

    def opening(width, bottom=.0):
        """A coat front that spreads from the waist to the collar."""
        def f(c):
            t = np.clip((c[:, 2] - top) / (neck - top), 0, 1)
            half = width * (bottom + (1 - bottom) * t)
            front = np.where(c[:, 1] < j['Bip01 Spine1'][1] - .01, np.abs(c[:, 0]) - half, 9.0)
            return np.minimum(front, cuff(c))
        return f
    folds = s.get('folds', 9)
    if g == 'robe':
        p.shell('cloth', ('torso', 'arm', 'thigh'), .018, lambda c: np.minimum(cuff(c), c[:, 2] - top + .06), relax=7, sleeve=s.get('sleeve', .045), folds=.003, hem=top + .03, soft=3)
        p.pieces += G.skirt(p.body, 'cloth', top + .03, foot + s.get('hem', .05), s.get('flare', .1), .024, folds, .014, hem=(.05, 'trim'))
        if s.get('sash', True):
            p.pieces.append(G.ring(p.body, 'sash', top + .015, .085, .03, bulge=.012))
        p.placket('trim', .016, offset=.026)
        p.collar('trim', .03, .01)
        p.hide(('torso', 'arm', 'thigh', 'calf') if s.get('hem', .05) < .14 else ('torso', 'arm'))
    elif g == 'open-robe':
        p.shell('cloth2', ('torso', 'thigh'), .01, lambda c: np.minimum(cuff(c), c[:, 2] - top + .06), relax=6)
        p.pieces += G.skirt(p.body, 'cloth2', top + .03, foot + .08, .06, .016, 7, .01, hem=(.03, 'trim'))
        p.pieces.append(G.ring(p.body, 'sash', top + .015, .085, .02, bulge=.012))
        p.placket('trim', .013, offset=.018)
        p.shell('cloth', ('torso', 'arm', 'thigh'), .034, lambda c: np.minimum(opening(.085, .75)(c), c[:, 2] - top + .06), relax=7, sleeve=s.get('sleeve', .06), folds=.003, hem=top + .03, soft=4)
        p.pieces += G.skirt(p.body, 'cloth', top + .03, foot + .04, .14, .042, folds, .014, gap=.36, seed=3, hem=(.05, 'trim'))
        p.collar('trim', .03, .012)
        p.hide(('torso', 'arm', 'thigh', 'calf'))
    elif g == 'dress':
        if s.get('shell', True):
            p.shell('cloth', ('torso', 'arm', 'thigh'), .008, lambda c: np.minimum(cuff(c), c[:, 2] - top + .05), relax=5, sleeve=s.get('sleeve', .01), folds=.0015)
            p.hide(('torso', 'arm'))
        gown = G.skirt(p.body, 'cloth', top + .03, foot + s.get('hem', .02), s.get('flare', .16), .016, folds, .02, hem=(.04, 'trim') if colour.get('trim') else None)
        p.pieces += gown
        p.pieces.append(G.ring(p.body, 'sash', top + .015, .045, .02, bulge=.004))
        p.hide(('thigh', 'calf') if s.get('hem', .02) < .14 else ('thigh',))
        if s.get('stand'):
            p.collar('trim' if colour.get('trim') else 'cloth', .035, .004)
    elif g in ('frock', 'tailcoat', 'greatcoat', 'tunic', 'labcoat', 'waistcoat'):
        spec = {
            'frock': dict(bottom=knee + .04, flare=.05, gap=.2, clear=.012),
            'tailcoat': dict(bottom=knee - .0, flare=.1, gap=.95, clear=.014),
            'greatcoat': dict(bottom=knee - .13, flare=.075, gap=.03, clear=.016),
            'tunic': dict(bottom=j['Bip01 L Thigh'][2] - .15, flare=.035, gap=.03, clear=.012),
            'labcoat': dict(bottom=knee + .02, flare=.03, gap=.3, clear=.012),
            'waistcoat': dict(bottom=j['Bip01 L Thigh'][2] - .03, flare=.01, gap=.1, clear=.008),
        }[g]
        if s.get('bottom'):
            spec['bottom'] = j['Bip01 L Thigh'][2] - s['bottom']
        if s.get('shell'):
            worn = ('torso', 'arm', 'thigh')

            def front(c):
                keep = np.minimum(opening(s['vest'], .55)(c) if s.get('vest') else cuff(c), c[:, 2] - top + .05)
                if g == 'waistcoat':  # an armhole at the shoulder joint
                    joint = np.array(j['Bip01 L UpperArm'])
                    along = (np.array(j['Bip01 L Forearm']) - joint) / np.linalg.norm(np.array(j['Bip01 L Forearm']) - joint)
                    side = np.stack([np.abs(c[:, 0]), c[:, 1], c[:, 2]], 1)
                    keep = np.minimum(keep, np.maximum(abs(joint[0]) - .012 - side[:, 0], (joint + along * .012 - side) @ along))
                return keep
            p.shell('cloth', worn, .012, front,
                    relax=4, sleeve=s.get('sleeve', .006), folds=.002, hem=top + .02, soft=1)
            if g != 'waistcoat':
                p.hide(('arm', 'torso') if s.get('crowd') and not s.get('vest') else ('arm',))
            if s.get('cuffs'):
                for side in 'LR':
                    a, b = j[f'Bip01 {side} Forearm'], j[f'Bip01 {side} Hand']
                    d = (b - a) / np.linalg.norm(b - a)
                    p.shell('trim', ('arm',), .02, lambda c, b=b, d=d: np.where(np.sign(c[:, 0]) == np.sign(b[0]), np.minimum((b - c) @ d - .005, .085 - (b - c) @ d), -1), relax=3, sleeve=.012)
        p.pieces += G.skirt(p.body, 'cloth', top + s.get('join', .03), spec['bottom'], spec['flare'], spec['clear'], folds, .006, gap=spec['gap'], seed=5)
        if s.get('belt', g in ('greatcoat', 'tunic')):
            p.pieces.append(G.ring(p.body, 'leather', top + .015, .045, spec['clear'] + .006, bulge=.003))
            p.buttons('gold', [0], 1, top + .015, top + .015, offset=.034, r=.018)
        if s.get('buttons'):
            p.buttons('gold', s['buttons'], s.get('rows', 5), offset=.018 if s.get('shell') else .006)
    if s.get('apron'):
        if g == 'dress':
            p.pieces.append(G.apron(gown[0], 'cloth2', p.body, knee - .18))
        else:
            ap = G.skirt(p.body, 'cloth2', top + .02, knee - .02, .03, .026, folds, .005, gap=2.05)
            cy = p.body.radius(top)[3][1]
            for q in ap:  # the open side of the skirt faces back
                q.v = [(-x, 2 * cy - y, zz) for x, y, zz in q.v]
            p.pieces += ap
            p.pieces.append(G.ring(p.body, 'cloth2', top + .02, .03, .03, bulge=.002))
    elif s.get('buttons'):  # a double-breasted jacket
        p.buttons('gold', s['buttons'], s.get('rows', 3), top + .13, top - .0, offset=.002, r=.0085)
    if g not in ('robe', 'open-robe', 'dress') and s.get('stand'):
        p.collar('trim' if colour.get('trim') else 'cloth', .04, .006)
    if s.get('cravat'):
        if s['cravat'] != 'bowtie':  # that one closes the shirt's own collar
            p.collar('linen', *(.034, .001) if s['cravat'] == 'tie' else (.05, .003))
        if s['cravat'] == 'tie':
            p.necktie()
        else:
            p.bow('tie' if 'tie' in colour else 'linen', .024 if s['cravat'] != True else .03, 0 if s['cravat'] != True else .1)
    if s.get('sashover'):
        p.pieces.append(G.ring(p.body, 'sash', top + .03, .075, .02, bulge=.01))
    if s.get('fur'):
        p.fur()
    if s.get('epaulettes'):
        p.epaulettes(fringe=s['epaulettes'] != 'flat')
    if s.get('hair') == 'wig':
        p.scalp('hair', .013, low=-.03, face=.056, wave=.002)
        p.curls('hair')
    elif s.get('hair'):
        p.scalp('hair', **{**dict(offset=.007, low=-.03, face=.056), **{k: v for k, v in s['hair'].items() if k != 'material'}})
    if s.get('beard'):
        p.beard(**s['beard'])
    if s.get('hat'):
        p.pieces += G.headwear(s['hat'], p.body)
    if s.get('glasses'):
        p.pieces.append(G.glasses(p.body, s['glasses'], 'rim' if 'rim' in colour else None))
    if s.get('eyepatch'):
        p.pieces.append(G.eyepatch(p.body))
    if s.get('birthmark'):
        q = p.maps['head'][0]
        blot = np.exp(-(((q[..., 0] + .018) / .02) ** 2 + ((q[..., 2] - p.body.eye - .075) / .022) ** 2) * 1.2) * (q[..., 1] < p.body.skull_y)
        rng = np.random.default_rng(4)
        n = cv2.GaussianBlur(rng.random(blot.shape, np.float32), (0, 0), 7)
        p.paint('head', np.clip((blot * (.6 + (n - n.mean()) / n.std() * .3) - .28) * 4, 0, .55), '#8d3f3a')
    if s.get('straps'):
        p.crossbelts(s['straps'])
    if s.get('pack'):
        back = p.co[[('Spine2' in d or 'Clavicle' in d) for d in p.dom]][:, 1].max()
        c = p.joints['Bip01 Spine2']
        w = {'Bip01 Spine2': 1.0}
        p.pieces.append(G.box(G.Piece('pack'), (0, back + .075, c[2] + .0), (.15, .075, .165), w))
        p.pieces.append(G.tube(G.Piece('pack2'), [(-.19, back + .07, c[2] + .2), (.19, back + .07, c[2] + .2)], .055, w, 10))
    for thing in s.get('held', ()):
        p.pieces += G.held(thing, p.body)


def main():
    global TMP
    rb, out = sys.argv[1:3]
    wanted = sys.argv[3:]
    os.makedirs(out, exist_ok=True)
    for spec in CAST:
        if wanted and spec['id'] not in wanted:
            continue
        with tempfile.TemporaryDirectory() as TMP:
            p = Person(rb, spec, spec.get('size', 1024))
            if spec.get('face'):
                p.likeness(os.path.join(ROOT, 'public/images/chapters', spec['face']['image']), spec['face']['marks'],
                           spec['face'].get('strength', .8), spec['face'].get('tone'))
            p.lids()
            if spec.get('head'):
                p.reshape(**spec['head'])
            dress(p)
            write = p.crowd if spec.get('crowd') else p.write
            print(spec['id'], *write(os.path.join(out, spec['id'] + '.glb')), flush=True)


if __name__ == '__main__':
    main()
