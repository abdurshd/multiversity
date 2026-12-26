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
import bmesh  # comes with bpy, so after it
import cv2
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import garments as G
import tailor
from cast import CAST

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TORSO = ('Spine', 'Clavicle', 'Neck', 'Pelvis')
ARM = ('UpperArm', 'Forearm')
FACE = ('Eye', 'Mouth', 'Lip', 'Cheek', 'Nose', 'Masseter', 'Caninus', 'brow', 'Tongue')
# what src/experience/people/face.ts moves. A crowd only blinks and speaks.
WORN = ('torso', 'arm', 'thigh')
SPLIT = lambda c: c[:, 0] + 1e-5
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
        self.drop = ['protect' in m.lower() for m in self.fmat]  # a surgeon's own cap and mask have a picture to themselves: ours are used
        self.pieces = []
        self.layers = []
        self.made = {}
        self.maps = {part: self.bake(part) for part in ('body', 'head')}

    def bake(self, part, only=None):
        """Rest position and normal of every texel, so paint can be placed by where it lands on the figure."""
        n = self.size
        pos, nor, hit = np.zeros((n, n, 3), np.float32), np.zeros((n, n, 3), np.float32), np.zeros((n, n), np.uint8)
        for i, f in enumerate(self.faces):
            if self.part(i) != part or only and not only(i):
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

    @functools.cached_property
    def islands(self):
        """Which piece of the avatar's picture a face lies on: a shoe, a trouser leg and a jacket are pieces of their own."""
        key = {}
        ids = [[key.setdefault((v, *np.round(uv, 4)), len(key)) for v, uv in zip(f, self.fuv[i])] for i, f in enumerate(self.faces)]
        up = list(range(len(key)))

        def root(x):
            while up[x] != x:
                up[x] = up[up[x]]
                x = up[x]
            return x
        for q in ids:
            for x in q[1:]:
                up[root(x)] = root(q[0])
        return [root(q[0]) for q in ids]

    @functools.cached_property
    def pieces_worn(self):
        """The islands that reach the shin, and those that reach the chest without going down to the knee."""
        shin, knee, chest = self.joints['Bip01 L Foot'][2] + .1, self.joints['Bip01 L Calf'][2], self.body.waist + .12
        legs, tops, low = set(), set(), set()
        for i, f in enumerate(self.faces):
            z = self.co[list(f)][:, 2].mean()
            if self.part(i) != 'body':
                continue
            if shin < z < knee:
                legs.add(self.islands[i])
            if z < knee + .06:
                low.add(self.islands[i])
            if z > chest and self.region(i) == 'torso':
                tops.add(self.islands[i])
        return legs, tops - low

    def cloth(self, i, waist=False):
        """The region a garment belongs to: a cuff hangs over the hand, a trouser leg over the shoe."""
        r = self.region(i)
        if r in ('foot', 'calf') and self.part(i) == 'body' and self.co[list(self.faces[i])][:, 2].max() < self.joints['Bip01 L Calf'][2]:
            return 'calf' if self.islands[i] in self.pieces_worn[0] else 'foot'
        if r == 'thigh' and self.part(i) == 'body' and self.islands[i] in self.pieces_worn[1]:
            return 'torso'  # the hem of a jacket or shirt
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

    def dye(self, regions, color, keep=None, contrast=None, soft=0, wool=0, part='body', test=None):
        """Give a region a new cloth colour. The folds and seams of the original stay."""
        if contrast is None:  # one suit was photographed in glossy cloth: in full strength its shine reads as stains
            contrast = .3 if self.spec['avatar'] == 'Business_Male_01' else .75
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
        if wool and (part, 'normal') in self.tex:  # folds stay, the rivets, pockets and grain of denim go
            n = self.tex[part, 'normal'].astype(np.float32)
            size = n.shape[1::-1]
            b = cv2.resize(a, size, interpolation=cv2.INTER_LINEAR)[..., None]
            flat = cv2.GaussianBlur(n, (0, 0), wool * n.shape[0] / t.shape[0])
            self.tex[part, 'normal'] = np.clip(n * (1 - b) + flat * b, 0, 255).astype(np.uint8)

    def hide(self, regions, test=None):
        for i in range(len(self.faces)):
            if self.part(i) == 'body' and (self.region(i) in regions or self.cloth(i) in regions) and (test is None or test(self.co[list(self.faces[i])].mean(0))):
                self.drop[i] = True

    # ── clothes grown from the body surface ──
    def shell(self, material, regions, offset=.014, cut=None, relax=6, sleeve=0.0, part='body', folds=0.0, hem=None, soft=0):
        """cut(points) returns a signed value per vertex. Cloth is kept where it is positive."""
        if part == 'body':
            v, faces, n_, w = self.wrapped
            return self.sew(material, v, n_, list(w), faces, offset, cut, 0, sleeve, folds, hem, soft)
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
        self.sew(material, co, nr, w, faces, offset, cut, relax, sleeve, folds, hem, soft)

    @functools.cached_property
    def wrapped(self):
        """The clothed trunk and arms under one smooth cloth: points, triangles, normals, bone weights."""
        keep = [f for i, f in enumerate(self.faces) if self.part(i) != 'opacity']
        v, f, n = tailor.wrap(self.co, keep, getattr(self, 'low', self.body.waist - .14), self.joints['Bip01 Neck'][2] + .075)
        near = [i for i, d in enumerate(self.dom) if not any(k in d for k in ('Finger', 'Calf', 'Foot', 'Toe', *FACE))]
        return v, f, n, tailor.borrow(v, self.co[near], [self.weights[i] for i in near], 4, f)

    def layer(self, piece):
        self.layers.append(BVHTree.FromPolygons([tuple(p) for p in piece.v], [tuple(int(i) for i in f) for f in piece.f]))

    @functools.cached_property
    def dummy(self):
        v, f, _, _ = self.wrapped
        return BVHTree.FromPolygons([tuple(p) for p in v], [tuple(int(i) for i in t) for t in f])

    def touch(self, x, z, back=False):
        """How far forward (or back) the outermost cloth stands at one spot of the chest."""
        s = -1 if not back else 1
        hits = [h[0].y for t in (*self.layers, self.dummy) if (h := t.ray_cast((x, s, z), (0, -s, 0)))[0] is not None]
        return (max(hits) if back else min(hits)) if hits else s * .11

    def lies(self, x, y, reach=.0):
        """Height of the cloth on the shoulders at one spot, and which way it faces."""
        top = self.joints['Bip01 Neck'][2] + .06
        best = None
        for t in (*self.layers, self.dummy):
            h = t.ray_cast((x, y, top + .2), (0, 0, -1))
            if h[0] is not None and h[0].z < top and (best is None or h[0].z > best):
                best = h[0].z
        return best if best is not None else self.joints['Bip01 Neck'][2] - .02

    def cover(self, cut, margin=.022, low=None):
        """Whatever lies under a garment is taken away, so that nothing can come through it."""
        at = cut(self.co)
        for i, f in enumerate(self.faces):
            if self.part(i) != 'opacity' and self.region(i) not in ('hand', 'foot') and self.co[list(f)][:, 2].min() > (low or self.body.waist - .02) and at[list(f)].min() > margin:
                if low and self.islands[i] in self.pieces_worn[0]:
                    continue  # trousers show below an open waistcoat
                if self.part(i) == 'body' or self.co[list(f)][:, 2].max() < self.joints['Bip01 Neck'][2] + .01:
                    self.drop[i] = True

    def tuck(self, bottom):
        """Hems and knots of the avatar's own clothes that stick out of the skirt of a coat are cut away."""
        c = self.body.radius(self.body.waist)[3]
        for i, f in enumerate(self.faces):
            if self.drop[i] or self.part(i) == 'head' or self.region(i) == 'hand':
                continue
            for m in self.co[list(f)]:
                if not bottom + .01 < m[2] < self.body.waist + .04 or abs(m[0]) > .26:
                    continue
                to = np.array([c[0] - m[0], c[1] - m[1]])
                to /= np.linalg.norm(to) + 1e-9
                if any(t.ray_cast(tuple(m), (to[0], to[1], 0), .05)[0] is not None for t in self.layers):
                    self.drop[i] = True
                    break

    def sew(self, material, co, nr, w, faces, offset, cut, relax, sleeve, folds, hem, soft):
        n = len(co)
        dom = [max(x, key=x.get) for x in w]
        smooth_base = relax == 0
        if cut is not None:
            cuts = cut if isinstance(cut, (list, tuple)) else (cut,)
            for k, field in enumerate((SPLIT, *cuts) if smooth_base else cuts):
                value = field(co)
                if field is SPLIT:  # one edge down the middle, so that a front can open there
                    left, made = clip(faces, value)
                    right, more = clip(faces, -value)
                    # both halves meet in the same points
                    n0, same = len(co), {q[:2]: i for i, q in enumerate(made)}
                    faces = left + [tuple(v if v < n0 else n0 + same[more[v - n0][:2]] for v in f) for f in right]
                else:
                    faces, made = clip(faces, value)
                if made:
                    co = np.r_[co, [co[a] * (1 - t) + co[b] * t for a, b, t in made]]
                    nr = np.r_[nr, [nr[a] * (1 - t) + nr[b] * t for a, b, t in made]]
                    w += [mix(w[a], w[b], t) for a, b, t in made]
                    dom += [dom[a] for a, b, t in made]
            if not faces:  # nothing of the body lies inside the cut
                return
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
        nr = nr / np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-9)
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
        for _ in range(4):  # a fold of the dummy that turned over would show as a pucker in the cloth
            flat = np.array([np.cross(p[f[1]] - p[f[0]], p[f[2]] - p[f[0]]) for f in faces])
            flat /= np.maximum(np.linalg.norm(flat, axis=1, keepdims=True), 1e-12)
            over = {v for f, t in zip(faces, flat) if t @ nr[list(f)].sum(0) < 1.2 for v in f} - rim
            if not over:
                break
            q = p.copy()
            for v in over:
                q[v] = p[list(nb[v])].mean(0)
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
        piece = G.Piece(material).add(p, faces, uv, w)
        if smooth_base and rim:  # the cloth has an edge: it turns in towards the body
            o, turned = len(piece.v), {v: i for i, v in enumerate(sorted(rim))}
            seam = lambda v: abs(p[v][2] - getattr(self, 'joined', self.body.waist)) < .012  # the lower half goes on from here
            piece.v += [tuple(p[v] - (nr[v] * min(.006, offset * .6) if not seam(v) else 0)) for v in sorted(rim)]
            piece.w += [w[v] for v in sorted(rim)]
            for f in faces:
                for a, b in zip(f, f[1:] + f[:1]):
                    if edges[frozenset((a, b))] == 1:
                        piece.f.append((b, a, o + turned[a], o + turned[b]))
                        piece.uv.append([(0, 0), (.02, 0), (.02, .02), (0, .02)])
        self.pieces.append(piece)
        if smooth_base:
            self.layer(piece)
        return piece

    def chest_bones(self, z):
        k = float(np.clip((z - self.joints['Bip01 Spine1'][2]) / .16, 0, 1))
        return {'Bip01 Spine1': 1 - k, 'Bip01 Spine2': k}

    def laid(self, points):
        """Weights for things that lie on the cloth: they move exactly as the cloth below them does."""
        v, f, _, w = self.wrapped
        near = [int(np.argmin(np.linalg.norm(v - q, axis=1))) for q in points]
        return [w[i] for i in near]

    def strip(self, material, edges, lift=.004, thick=.003, uvscale=(1, 4), back=False):
        """A flat band laid on the front of the clothes. edges: (x left, x right, z left, z right) from top to bottom."""
        rows, s = [], 1 if back else -1
        for x0, x1, z0, z1 in edges:
            t = np.linspace(0, 1, 4)
            x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t
            y = np.array([self.touch(a, b, back) for a, b in zip(x, z)]) + s * lift
            row = [(x[0], y[0] - s * (lift + .002), z[0]), *zip(x, y, z), (x[-1], y[-1] - s * (lift + .002), z[-1])]
            rows.append(np.array(row))
        w = self.laid(np.concatenate(rows))
        piece = G.grid(G.Piece(material), rows, w, closed=False, uvscale=uvscale)
        a, b, c = (np.array(piece.v)[[q[k] for q in piece.f]] for k in (0, 1, 3))
        if np.cross(b - a, c - a)[:, 1].sum() * s < 0:  # it faces away from the body
            piece.f, piece.uv = [q[::-1] for q in piece.f], [q[::-1] for q in piece.uv]
        self.pieces.append(piece)
        return piece

    def fall(self, material, bottom, flare, clear, folds, depth, gap=0.0, seed=1, hem=None, offset=.01, top=None, over=False):
        """The lower half of a coat or dress. It leaves the waist exactly where the upper half ends."""
        top = top or self.body.waist + .012
        c = self.body.radius(self.body.waist)[3]
        ang = np.linspace(0, 2 * math.pi, G.SEG, endpoint=False)

        def far(a):
            ray = (math.sin(a), -math.cos(a), 0)
            at, n, _, d = self.dummy.ray_cast((c[0], c[1], top), ray)
            d = .14 + offset if d is None else d + (offset - .0015) / max(.5, math.hypot(n[0], n[1]))
            if over:  # clear of what is worn beneath, which is wider here than the body
                d = max(d, *(.4 - h[3] + .007 for z in (.0, -.05) for t in self.layers if (h := t.ray_cast((c[0] + ray[0] * .4, c[1] + ray[1] * .4, top + z), (-ray[0], -ray[1], 0)))[0] is not None), 0)
            return d
        start = np.array([far(a) for a in ang])
        if over:  # the upper half widens to meet it
            for q in self.pieces:
                if q.material == material:
                    v = np.array(q.v)
                    x, y = v[:, 0] - c[0], v[:, 1] - c[1]
                    r = np.maximum(np.hypot(x, y), 1e-6)
                    to = np.interp(np.arctan2(x, -y) % (2 * math.pi), np.r_[ang, 2 * math.pi], np.r_[start, start[0]])
                    k = G.smooth(top + .2, top, v[:, 2]) * (v[:, 2] > top - .02) * (np.abs(v[:, 0]) < .27) * G.smooth(.8, .3, -y / r)
                    v[:, :2] = np.array(c)[:2] + np.stack([x, y], 1) * (1 + np.maximum(to - r, 0) * k / r)[:, None]
                    q.v = [tuple(a) for a in v]
        out = G.skirt(self.body, material, top, bottom, flare, clear, folds, depth, gap=gap, seed=seed, hem=hem, start=start, hold=self.laid, stiff=.5 if flare >= .14 else .0)
        self.pieces += out
        self.layer(out[0])

    def belt(self, material, z, height, lift=.004):
        """A belt that lies on whatever is worn beneath it."""
        c = self.body.radius(z)[3]
        ang = np.linspace(0, 2 * math.pi, G.SEG, endpoint=False)
        d = np.zeros(len(ang))
        for q in np.linspace(-.6, .6, 5) * height:
            for i, a in enumerate(ang):  # from outside, so that the belt lies on the outermost cloth
                hits = [h[3] for t in (*self.layers, self.dummy) if (h := t.ray_cast((c[0] + math.sin(a) * .28, c[1] - math.cos(a) * .28, z + q), (-math.sin(a), math.cos(a), 0)))[0] is not None]
                d[i] = max(d[i], .28 - min(hits) if hits else 0)
        d = (np.roll(d, 1) + d * 2 + np.roll(d, -1)) / 4 + lift
        rows = []
        for t, k in ((-1.0, -.004), (-1, .0), (0, .003), (1, .0), (1, -.004)):
            rows.append(np.stack([c[0] + np.sin(ang) * (d + k), c[1] - np.cos(ang) * (d + k), np.full(len(ang), z - height / 2 * t)], 1))
        self.pieces.append(G.grid(G.Piece(material), rows, self.laid(np.concatenate(rows)), uvscale=(6, 1)))

    def placket(self, material, width=.018, z0=None, z1=None, offset=.003, x=0.0):
        """A strip of braid or a coat edge down the front of the chest."""
        z0 = z0 or self.joints['Bip01 Neck'][2] - .012
        z1 = z1 or self.body.waist
        self.strip(material, [(x - width, x + width, z, z) for z in np.linspace(z0, z1, 14)], offset)

    def round_neck(self, c):
        """How far a point lies outside the neck, and its direction: 1 in front, -1 behind."""
        z = self.joints['Bip01 Neck'][2] + .014
        a = np.linspace(0, 2 * math.pi, 48, endpoint=False)
        cy, r = self.throat(z, a)
        q = np.arctan2(c[:, 0], cy - c[:, 1]) % (2 * math.pi)
        return np.hypot(c[:, 0], c[:, 1] - cy) - np.interp(q, np.r_[a, 2 * math.pi], np.r_[r, r[0]]), np.cos(q)

    def beside(self, c, gap):
        """Positive where cloth keeps clear of the neck. Up the throat the distance hardly changes, so height decides there; without that the edge would be torn."""
        n = self.joints['Bip01 Neck'][2]
        return self.round_neck(c)[0] - gap - 1.6 * np.clip(c[:, 2] - n + .004, 0, None)

    def front(self, c):
        return c[:, 1] < self.joints['Bip01 Spine1'][1] - .01

    def edge(self, c, side, end, z1, neck=.06):
        """How far a point of the chest lies outside one edge of a crossed front."""
        top = self.joints['Bip01 Neck'][2] + .02
        line = side * neck + (end - side * neck) * np.clip((top - c[:, 2]) / (top - z1), -.2, 1.2)
        return (c[:, 0] - line) * math.cos(math.atan2(end - side * neck, top - z1)) * side

    def crossing(self, material, width=.034, z1=None, neck=.06, linen=None, offset=.018, ends=(.03, -.05)):
        """The crossed collar of a robe: it comes round the neck, and the wearer's left side runs over the right one."""
        n, z1 = self.joints['Bip01 Neck'][2], z1 or self.body.waist + .03
        throat = lambda c: n + .012 - c[:, 2]  # not up along the neck, where its ends would stand out like wings
        for side, end, lift in ((-1, ends[0], .003), (1, ends[1], .006)):  # the wearer's left side is +x and lies on top
            off = lambda c: self.edge(c, side, end, z1, neck)  # outwards from the middle of the band
            if linen:
                self.shell(linen, WORN, offset + lift - .0015, [lambda c: np.where(self.front(c), off(c) + width / 2 + .011, -1), lambda c: width / 2 - .004 - off(c), lambda c: c[:, 2] - z1 + .01, throat])
            self.shell(material, WORN, offset + lift, [lambda c: np.where(self.front(c), off(c) + width / 2, -1), lambda c: width / 2 - off(c), lambda c: c[:, 2] - z1 + .01, throat])
        self.shell(material, WORN, offset + .004, [lambda c: max(width * .8, .03) - self.round_neck(c)[0], lambda c: .45 - self.round_neck(c)[1], lambda c: n + .03 - c[:, 2], lambda c: c[:, 2] - n + width * 1.4])
        self.collar(material, .02, .003, .8)

    def yoke(self, material, reach, point, offset, open_=None, rise=.02, stand=True, tips=0.0, sides=None):
        """A turned-down collar. It lies on the shoulders all round the neck; point: how much further it reaches in front; tips: the two points of a shirt collar."""
        n = self.joints['Bip01 Neck'][2]
        far = lambda c: reach + point * np.clip(self.round_neck(c)[1], 0, 1) ** 4 + tips * self.front(c) * np.clip(1 - np.abs(np.abs(c[:, 0]) - .03) / .026, 0, 1)
        cuts = [lambda c: far(c) - self.round_neck(c)[0], lambda c: n + rise + .008 - .016 * self.round_neck(c)[1] - c[:, 2]]
        cuts.append(lambda c: c[:, 2] - n + np.where(self.front(c), reach + .022 + point + tips if tips else .4, reach * 1.25 + .012))
        if open_ is not None:
            cuts.insert(0, lambda c: np.where(self.front(c), np.abs(c[:, 0]) - open_(c[:, 2]), 9.0))
        if sides:  # beside the throat it would come through the waistcoat
            cuts.append(lambda c: self.beside(c, .014) + .5 * np.clip(.1 - self.round_neck(c)[1], 0, None))
        self.shell(material, WORN, offset, cuts)
        if stand:
            self.collar(material, rise, .003, sides or (.02 if open_ is None else min(1.1, float(np.arcsin(np.clip(open_(np.array(n)) / .062, 0, .9))))), lift=-.002)

    def crossbelts(self, kind='cross', offset=.004):
        """White cartridge belts of the musket age, or the straps of a pack."""
        lo, hi = self.body.waist - .02, self.joints['Bip01 Neck'][2] + .008
        runs = [(-.12, .1), (.12, -.1)] if kind == 'cross' else [(.105, .095), (-.105, -.095)] if kind == 'pack' else [(.13, -.12)]
        for n, (x0, x1) in enumerate(runs):
            self.sling('strap', x0, x1, lo, hi, offset + n * .003)

    def sling(self, material, low, high, lo, hi, lift, half=.019):
        """A belt from the waist in front, over the shoulder and down to the waist behind. low, high: where it lies at the waist and on the shoulder."""
        mid, turn = self.joints['Bip01 L UpperArm'][1], hi - .07
        way = [(z, 0.0) for z in np.linspace(lo, turn, 12, endpoint=False)] + [(turn, a) for a in np.linspace(0, math.pi, 17)] + [(z, math.pi) for z in np.linspace(turn, lo, 13)[1:]]
        rows, out = [], []
        for z, a in way:
            at = min(1, (z + .07 * math.sin(a) - lo) / (hi - lo)) if a in (0, math.pi) else 1 - .07 / (hi - lo) * (1 - math.sin(a))
            x, d = low + (high - low) * at, np.array([0, -math.cos(a), math.sin(a)])
            row = []
            for u in (-1, -.34, .34, 1):
                c = np.array([x + u * half, mid, z])
                hits = [h[0] for t in (*self.layers, self.dummy) if (h := t.ray_cast(tuple(c + d * .22), tuple(-d)))[0] is not None]
                far = max([float(np.dot(np.array(h) - c, d)) for h in hits] or [.08])
                row.append(c + d * (far + lift))
            row = [row[0] - d * (lift + .002), *row, row[-1] - d * (lift + .002)]
            rows.append(np.array(row))
            out += [d] * len(row)
        piece = G.grid(G.Piece(material), rows, self.laid(np.concatenate(rows)), closed=False, uvscale=(1, 1))
        a, b, c = (np.array(piece.v)[[q[k] for q in piece.f]] for k in (0, 1, 3))
        if (np.cross(b - a, c - a) * np.array(out)[[q[0] for q in piece.f]]).sum() < 0:
            piece.f, piece.uv = [q[::-1] for q in piece.f], [q[::-1] for q in piece.uv]
        self.pieces.append(piece)

    def buttons(self, material, xs, n=5, z0=None, z1=None, offset=.003, r=.0085):
        z0 = z0 or self.joints['Bip01 Neck'][2] - .05
        z1 = z1 or self.body.waist + .03
        for x in xs:
            for z in np.linspace(z0, z1, n):
                y = self.touch(x, z) - offset
                a = np.linspace(0, 2 * math.pi, 8, endpoint=False)
                rows = [np.stack([x + np.cos(a) * r * k, np.full(8, y - d), z + np.sin(a) * r * k], 1) for k, d in ((1, 0), (.8, .004), (.05, .005))]
                self.pieces.append(G.grid(G.Piece(material), rows, self.laid([(x, y, z)]) * 24, uvscale=(1, 1)))

    def pockets(self, material='cloth', z=None, x=.088, size=(.105, .12)):
        """Patch pockets with a flap on the breast of a uniform."""
        z = z or self.joints['Bip01 Neck'][2] - .15
        for s in (-1, 1):
            a, b = s * x - size[0] / 2, s * x + size[0] / 2
            self.strip(material, [(a, b, q, q) for q in np.linspace(z, z - size[1], 5)], .0025)
            self.strip(material, [(a - .003, b + .003, q, q) for q in np.linspace(z + .004, z - .04, 3)], .006)

    def lapels(self, half, z0, z1, width=.05, material='cloth', offset=.019):
        """The turned front of an open coat, from its first button up to the side of the neck. half(z): where the edge of the coat runs."""
        wide = lambda z: width * np.clip((z - z0) / (z1 - z0) / .75, 0, 1) ** .8
        self.shell(material, WORN, offset, [lambda c: np.where(self.front(c), np.abs(c[:, 0]) - half(c[:, 2]) + .003, -1), lambda c: half(c[:, 2]) + wide(c[:, 2]) - np.abs(c[:, 0]),
                                            lambda c: c[:, 2] - z0, lambda c: z1 + .012 - c[:, 2] + .5 * (np.abs(c[:, 0]) - .06), lambda c: self.beside(c, .016)])

    def facings(self, half, z0, z1, width=.042, material='trim', offset=.018):
        """Coloured strips down both edges of an old uniform coat."""
        self.shell(material, WORN, offset, [lambda c: np.where(self.front(c), np.abs(c[:, 0]) - half(c[:, 2]) + .002, -1), lambda c: half(c[:, 2]) + width - np.abs(c[:, 0]),
                                            lambda c: c[:, 2] - z0, lambda c: z1 + .02 - c[:, 2]])

    def kerchief(self, material, offset, deep=.17):
        """A cloth over the shoulders, its ends crossed on the breast."""
        n = self.joints['Bip01 Neck'][2]
        self.shell(material, WORN, offset, [lambda c: np.where(self.front(c), np.abs(c[:, 0]) - .05 * np.clip((c[:, 2] - n + .1) / .11, 0, 1), 9.0),
                                            lambda c: c[:, 2] - n + deep - .62 * np.abs(c[:, 0]), lambda c: .175 - np.abs(c[:, 0]), lambda c: n + .04 - c[:, 2]], folds=.0025)

    def epaulettes(self, material='gold', fringe=True):
        """A strap from the collar to the point of the shoulder. Fringed ones end in a gilded crescent."""
        for s in ('L', 'R'):
            j = self.joints[f'Bip01 {s} UpperArm']
            sx = 1 if s == 'L' else -1
            y = j[1] - .004
            xs = np.linspace(.082, abs(j[0]) + (.012 if fringe else .004), 8)
            rows = []
            for x in xs:
                rows.append(np.array([(sx * x, y + d, self.lies(sx * x, y + d) + (.0055 if abs(d) < .024 else -.001)) for d in (-.025, -.022, -.008, .008, .022, .025)]))
            w = self.laid(np.concatenate(rows))
            piece = G.grid(G.Piece(material), rows, w, closed=False, uvscale=(1, 2))
            a, b, c = (np.array(piece.v)[[q[k] for q in piece.f]] for k in (0, 1, 3))
            if np.cross(b - a, c - a)[:, 2].sum() < 0:
                piece.f, piece.uv = [q[::-1] for q in piece.f], [q[::-1] for q in piece.uv]
            self.pieces.append(piece)
            if fringe:
                a = np.linspace(-math.pi / 2, math.pi / 2, 13)
                c = np.array([sx * (abs(j[0]) + .006), y, 0])
                z = self.lies(c[0], y) + .008
                rows = []
                for k, dz, out in ((.45, .004, 0), (.9, .002, 0), (1.05, -.004, .002), (1.1, -.016, .004), (1.1, -.05, .006)):
                    rows.append(np.stack([c[0] + sx * (np.cos(a) * .034 * k + out), y + np.sin(a) * .04 * k, z + dz - np.cos(a) * .012 * k + (np.arange(13) % 2) * (.003 if dz < -.03 else 0)], 1))
                self.pieces.append(G.grid(G.Piece(material), rows, self.laid(np.concatenate(rows)), closed=False, uvscale=(5, 1)))

    def throat(self, z, a):
        """Distance of the skin from the middle of the neck, all round. a = 0 is the front."""
        if not hasattr(self, 'nape'):
            ids = np.array(sorted({v for i, f in enumerate(self.faces) if self.part(i) == 'head' for v in f}))
            q = self.co[ids]
            self.nape = q[(np.abs(q[:, 0]) < .085) & (np.abs(q[:, 2] - self.joints['Bip01 Neck'][2]) < .14)]
        p = self.nape[np.abs(self.nape[:, 2] - z) < .013]
        if len(p) < 8:
            p = self.nape
        cy = (p[:, 1].min() + p[:, 1].max()) / 2
        d = np.stack([np.sin(a), -np.cos(a)], 1)
        s = ((p[:, None, :2] - (0, cy)) * d[None]).sum(2).max(0)
        r = np.min([s[k] / np.maximum(np.cos(a - a[k]), 1e-3) + (np.cos(a - a[k]) < .2) * 9 for k in range(len(a))], axis=0)
        return cy, np.clip(r, .045, .085)

    def neck_ring(self, z):
        a = np.linspace(0, 2 * math.pi, 24, endpoint=False)
        cy, r = self.throat(z, a)
        return 0.0, cy, r[6], r[0]

    def collar(self, material, height=.036, clear=.0015, open_=.0, flare=.001, lift=-.006, thick=.003, stands=False):
        """A standing collar or neckcloth that follows the neck. It sits low in front, where the chin is."""
        base = self.joints['Bip01 Neck'][2] + lift
        a = np.linspace(open_, 2 * math.pi - open_, 32, endpoint=not not open_)
        tilt = -.014 * np.cos(a) + .006
        rows = []
        for t, extra in ((-.35, .012), (0, .006), (.4, .001), (.8, 0), (1, .001), (1.03, -thick * .6), (.7, -thick)):
            h = base + height * t + tilt * (.6 + .4 * t)
            if stands:  # in front its foot ends at the edge of the coat, and it closes under the chin
                h = h + G.smooth(-1.0, .2, np.cos(a)) * (.024 if t < 0 else .016 if t == 0 else .010)
            cy, r = self.throat(float(base + height * min(max(t, .0), .9)), a)
            # in front its lower edge goes under the coat; outside it would lie on the chest like a bib
            front = np.clip(np.cos(a), 0, 1) ** 2
            k = r + clear + thick + extra * (1 - front) + (-.02 if t < 0 else -.007 if t == 0 else extra * .35) * front + flare * max(t, 0)
            rows.append(np.stack([np.sin(a) * k, cy - np.cos(a) * k, h], 1))
        w = []
        for i, (t, _) in enumerate(((-.35, 0), (0, 0), (.4, 0), (.8, 0), (1, 0), (1.03, 0), (.7, 0))):
            w += [{'Bip01 Neck': .35 + .3 * max(t, 0), 'Bip01 Spine2': .65 - .3 * max(t, 0)}] * 32
        self.pieces.append(G.grid(G.Piece(material), rows[::-1], w[::-1], closed=not open_, uvscale=(3, 1)))

    def bow(self, material='linen', size=.026, fall=.1):
        """A knotted cravat with two falling ends, or a small bow tie."""
        z0 = self.joints['Bip01 Neck'][2] - .004
        cy, r = self.throat(z0 + .008, np.array([0.0, .2, -.2, 1, -1, 2, -2, 3]))
        y = min(cy - r[0] - .012, self.touch(0, z0 - .012) - .002)
        a = np.linspace(0, 2 * math.pi, 12, endpoint=False)
        hold = {'Bip01 Neck': .3, 'Bip01 Spine2': .7}
        for s in (-1, 1):
            rows = [np.stack([np.full(12, s * t * size), y + .004 * t * t + np.cos(a) * .006 * k, z0 - .004 - .003 * t + np.sin(a) * .0135 * k], 1) for t, k in ((0, .34), (.3, .62), (.7, 1), (1, 1.05), (1.04, .1))]
            self.pieces.append(G.grid(G.Piece(material), rows, [hold] * 60))
        rows = [np.stack([np.cos(a) * .0065 * k, np.full(12, y - .005 - d), z0 - .004 + np.sin(a) * .0085 * k], 1) for k, d in ((1, -.006), (1, .001), (.6, .004), (.02, .0045))]
        self.pieces.append(G.grid(G.Piece(material), rows, [hold] * 48))
        if fall:
            for s, turn in ((-1, .1), (1, -.05)):
                self.strip(material, [(s * .003 + s * t * .02 + s * turn * t * .1 - .009 - .011 * t, s * .003 + s * t * .02 + s * turn * t * .1 + .009 + .011 * t, z0 - .008 - fall * t, z0 - .008 - fall * t) for t in np.linspace(0, 1 if s < 0 else .86, 6)], .009 + (.003 if s > 0 else 0))

    def necktie(self, material='tie', offset=.003):
        """A knotted tie that lies on the shirt."""
        z0, z1 = self.joints['Bip01 Neck'][2] + .002, self.body.waist + .02
        rows = []
        for t in np.r_[0, .045, .075, .1, np.linspace(.18, .93, 8), 1]:
            half = .0135 if t < .05 else .0085 if t < .11 else .010 + .026 * t if t < .95 else .003
            rows.append((-half, half, z0 + (z1 - z0) * t, z0 + (z1 - z0) * t))
        self.strip(material, rows[:4], offset + .007)
        self.strip(material, rows[3:], offset)

    def tone(self, color):
        """Another skin for the same face."""
        t = self.tex['head', 'color'].astype(np.float32)
        pos, nor, hit = self.maps['head']
        cheek = hit & (np.abs(pos[..., 0]) < .05) & (np.abs(pos[..., 2] - self.body.eye + .035) < .02) & (pos[..., 1] < self.body.skull_y - .04)
        gain = rgb(color) * 255 / np.maximum(np.median(t[cheek], 0), 1)
        flesh = cv2.GaussianBlur(np.clip((t.mean(2) / max(float(np.median(t[cheek].mean(1))), 1) - .42) / .3, 0, 1) * (cv2.cvtColor(t.astype(np.uint8), cv2.COLOR_RGB2HSV)[..., 0] < 24), (0, 0), 2)[..., None]
        balls = np.zeros(hit.shape, np.uint8)
        for i, f in enumerate(self.faces):
            if self.part(i) == 'head' and all(self.dom[v] in ('Bip01 LEye', 'Bip01 REye') for v in f):
                cv2.fillPoly(balls, [np.round(np.stack([self.fuv[i][:, 0], 1 - self.fuv[i][:, 1]], 1) * self.size * 8).astype(np.int32)], 1, shift=3)
        self.tex['head', 'color'] = np.clip(t * (1 + (gain - 1) * flesh * (balls == 0)[..., None]), 0, 255).astype(np.uint8)
        b = self.tex['body', 'color'].astype(np.float32)
        bare = cv2.GaussianBlur((self.skin(self.tex['body', 'color']) & self.mask(('hand', 'torso', 'arm'))).astype(np.float32), (0, 0), 2)[..., None]
        self.tex['body', 'color'] = np.clip(b * (1 + (gain - 1) * bare), 0, 255).astype(np.uint8)

    def irises(self, color):
        """Eyes of another colour. The pupil stays black and the white stays white."""
        balls = np.zeros((self.size, self.size), np.uint8)
        for i, f in enumerate(self.faces):
            if self.part(i) == 'head' and all(self.dom[v] in ('Bip01 LEye', 'Bip01 REye') for v in f):
                cv2.fillPoly(balls, [np.round(np.stack([self.fuv[i][:, 0], 1 - self.fuv[i][:, 1]], 1) * self.size * 8).astype(np.int32)], 1, shift=3)
        t = self.tex['head', 'color'].astype(np.float32)
        lum, ball = t.mean(2), balls > 0
        if not ball.any():
            return
        white = np.percentile(lum[ball], 90)
        a = cv2.GaussianBlur((ball * (1 - G.smooth(white * .62, white * .8, lum))).astype(np.float32), (0, 0), .8)[..., None]
        ring = ball & (lum > white * .22) & (lum < white * .7)
        k = np.clip(lum / max(float(np.median(lum[ring])) if ring.any() else 60, 1), .1, 1.7)[..., None]
        self.tex['head', 'color'] = np.clip(t * (1 - a) + rgb(color) * 255 * k * a, 0, 255).astype(np.uint8)

    def turn_hair(self, color, amount=1.0, brows=.4, loose=False):
        """The hair the avatar already has, in another colour: grey with age, powdered, or hidden under a wig of that colour."""
        b, (pos, nor, hit) = self.body, self.maps['head']
        t = self.tex['head', 'color'].astype(np.float32)
        lum, x = t.mean(2), np.abs(pos[..., 0])
        dark = 1 - G.smooth(52, 100, cv2.GaussianBlur(lum, (0, 0), 1.2))
        hair = np.maximum.reduce([G.smooth(.030, .046, pos[..., 2] - b.eye), G.smooth(.054, .064, x) * (pos[..., 2] > b.eye - .05), G.smooth(b.skull_y, b.skull_y + .02, pos[..., 1])])
        if self.spec['avatar'] == 'Male_Adult_03':  # his hair is half grey already: as light as the skin beside it, but with less colour
            t_ = cv2.GaussianBlur(t, (0, 0), 1.6)
            dark = np.maximum(dark, 1 - G.smooth(.30, .44, 1 - t_.min(2) / np.maximum(t_.max(2), 1)))
            # where it is thin on top the scalp shows red between the grey
            thin = np.maximum(G.smooth(b.skull_y - .012, b.skull_y + .008, pos[..., 1]) * G.smooth(.05, .07, pos[..., 2] - b.eye), G.smooth(b.skull_y + .03, b.skull_y + .05, pos[..., 1]) * G.smooth(-.03, -.01, pos[..., 2] - b.eye))
            dark = np.maximum(dark, .92 * thin)
        if loose:  # long hair that is painted on the temples, the cheeks and the neck as well
            ex = abs(self.joints['Bip01 LEye'][0])
            hair = np.maximum(hair, G.smooth(.032, .040, x) * (np.hypot(x - ex, (pos[..., 2] - b.eye) * 1.3) > .021))
        brow = brows * (np.abs(pos[..., 2] - b.eye - .02) < .014) * (x < .055) * (pos[..., 1] < b.skull_y - .04)
        a = cv2.GaussianBlur((np.maximum(hair, brow) * dark * hit).astype(np.float32), (0, 0), 1)
        s_ = self.hairline(9)
        a = np.clip(a * amount * (1 + .12 * s_), 0, 1)[..., None]
        inside = a[..., 0] > .4
        if inside.any():
            ref = max(float(np.median(lum[inside])), 6)
            k = np.clip(.86 + .22 * (lum / ref - 1) + .1 * s_, .45, 1.25)[..., None]
            self.tex['head', 'color'] = np.clip(t * (1 - a) + rgb(color) * 255 * k * a, 0, 255).astype(np.uint8)
        if ('opacity', 'color') in self.tex:
            o = self.tex['opacity', 'color']
            q = o[..., :3].astype(np.float32)
            l = q.mean(2, keepdims=True)
            live = o[..., 3] > 90
            if live.any():
                k = np.clip(.8 + .3 * (l / max(float(np.median(l[live])), 6) - 1), .4, 1.25)
                self.tex['opacity', 'color'][..., :3] = np.clip(q * (1 - amount) + rgb(color) * 255 * k * amount, 0, 255).astype(np.uint8)

    def age(self, k=.6):
        """The lines of sixty or seventy years: brow, corners of the eyes, cheeks and under the eyes."""
        j, (pos, nor, hit) = self.joints, self.maps['head']
        x, z = np.abs(pos[..., 0]), pos[..., 2]
        eye, mz, half = self.body.eye, j['Bip01 LMouthCorner'][2], abs(j['Bip01 LMouthCorner'][0])
        ex = abs(j['Bip01 LEye'][0])
        front = G.smooth(self.body.skull_y - .02, self.body.skull_y - .05, pos[..., 1]) * hit
        line = lambda d, w: np.exp(-(d / w) ** 2)
        d = np.zeros(x.shape)
        for i, h in enumerate((.036, .044, .052)):  # brow
            d += .55 * line(z - eye - h + .006 * (x / .045) ** 2 + .0008 * np.sin(x * 210 + i), .0011) * G.smooth(.05, .034, x)
        nose = j['Bip01 MNose'][2] - .004
        t = np.clip((nose - z) / (nose - mz + .008), 0, 1.15)
        d += 1.05 * line(x - (.017 + (half + .009 - .017) * t ** .8), .0022) * G.smooth(nose + .003, nose - .008, z) * G.smooth(mz - .02, mz - .004, z)
        d += .5 * line(x - half - .006 - (mz - z) * .12, .0018) * G.smooth(mz + .001, mz - .006, z) * G.smooth(mz - .03, mz - .018, z)
        for r, a in ((.0165, .8), (.021, .45)):  # under the eyes
            q = np.hypot((x - ex) * .85, z - eye - .004)
            d += a * line(q - r, .0016) * G.smooth(eye - .003, eye - .009, z) * (np.abs(x - ex) < .019)
        for i in range(4):  # crow's feet
            d += .5 * line(z - eye - (x - ex - .016) * (.75 - .5 * i) - .001, .0009) * G.smooth(ex + .017, ex + .021, x) * G.smooth(ex + .035, ex + .026, x)
        d = cv2.GaussianBlur((d * front).astype(np.float32), (0, 0), 1.1)
        t = self.tex['head', 'color'].astype(np.float32)
        light = cv2.GaussianBlur(np.roll(d, -4, 0), (0, 0), 1.6)
        self.tex['head', 'color'] = np.clip(t * (1 - k * np.clip(d, 0, 1)[..., None] * (.34, .42, .44) + k * .1 * light[..., None]), 0, 255).astype(np.uint8)
        height = cv2.GaussianBlur(d, (0, 0), 1)
        n = self.tex['head', 'normal'].astype(np.float32)
        n[..., 0] += np.gradient(height, axis=1) * 260 * k
        n[..., 1] -= np.gradient(height, axis=0) * 260 * k
        self.tex['head', 'normal'] = np.clip(n, 0, 255).astype(np.uint8)

    def shave(self, k=1.0):
        """Takes the stubble off a jaw: its shade goes back to that of the cheek, and only the pores stay."""
        j, (pos, nor, hit), S = self.joints, self.maps['head'], G.smooth
        x, z = np.abs(pos[..., 0]), pos[..., 2]
        mz, half, nose = j['Bip01 LMouthCorner'][2], abs(j['Bip01 LMouthCorner'][0]), j['Bip01 MNose'][2] - .014
        lips = S(.98, 1.3, np.sqrt((x / (half + .002)) ** 2 + ((z - mz) / .0078) ** 2))
        zone = lips * S(nose + .004 + .02 * np.clip(x / .05, 0, 1), nose - .004, z) * S(self.body.skull_y + .01, self.body.skull_y - .02, pos[..., 1]) * S(j['Bip01 Head'][2] - .035, j['Bip01 Head'][2] - .005, z) * hit
        a = cv2.GaussianBlur(zone.astype(np.float32), (0, 0), 3)[..., None] * k
        t = self.tex['head', 'color'].astype(np.float32)
        cheek = hit & (np.abs(x - .038) < .012) & (np.abs(z - self.body.eye + .04) < .008) & (pos[..., 1] < self.body.skull_y - .04)
        tone = np.median(t[cheek], 0)
        m = hit.astype(np.float32)
        low = cv2.GaussianBlur(t * m[..., None], (0, 0), 9) / np.maximum(cv2.GaussianBlur(m, (0, 0), 9), .05)[..., None]
        shade = np.clip(low.mean(2, keepdims=True) / tone.mean(), .5, 1.1) ** .35
        new = tone * shade * (1, .985, .985) + (cv2.GaussianBlur(t, (0, 0), 1) - low) * .22
        self.tex['head', 'color'] = np.clip(t * (1 - a) + new * a, 0, 255).astype(np.uint8)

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
    def scalp(self, material, offset=.012, low=.0, face=.055, wave=.0, length=.0, part=None, crimp=.0):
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
        if len(v) and crimp:  # tight curls: a rough round mass instead of combed strands
            edge = np.clip(line(v) / .02, 0, 1)
            v += d * (edge * crimp * (np.sin(v[:, 0] * 330) * np.sin(v[:, 1] * 300 + 1) * np.sin(v[:, 2] * 320 + 2) * 2 + np.sin(v[:, 0] * 120 + v[:, 2] * 90) * .8))[:, None]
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
        chin = S(1.25, .7, np.sqrt((x / (half * .92)) ** 2 + ((z - mz + .031) / .027) ** 2)) * neck * front
        # thick beside the middle of the lip, thinning out towards the corners of the mouth
        crest = mz + .005 + (nose - mz - .004) * (1 - np.clip(x / (half + .011), 0, 1) ** 2.4)
        tash = S(crest + .003, crest - .004, z) * S(mz + .000, mz + .007, z) * S(half + .012, half + .001, x) * front * (1 - .3 * np.exp(-(x / .0035) ** 2))
        droop = S(half + .016, half + .006, x) * S(half - .012, half - .004, x) * S(mz - .022, mz - .01, z) * S(mz + .012, mz + .004, z)
        # the long ends of a handlebar run out over the cheeks and turn up
        run = lambda ax: np.clip((ax - half + .004) / .032, 0, 1)
        lower, upper = lambda ax: mz + .003 - .004 * np.clip(ax / half, 0, 1) ** 2 + .017 * run(ax) ** 1.5, lambda ax: np.minimum(nose + .001, mz + .0155 + .007 * run(ax))
        ends = S(lower(x) - .001, lower(x) + .003, z) * S(upper(x) + .001, upper(x) - .003, z) * S(half + .028, half + .022, x) * S(half - .012, half - .004, x) * front
        m = {
            'full': np.maximum(jaw, tash), 'chin': np.maximum(jaw * S(half - .002, half + .008, x), chin * S(mz - .012, mz - .02, z)),
            'goatee': np.maximum(chin, tash), 'moustache': tash, 'handlebar': np.maximum(tash, ends), 'walrus': np.maximum(tash, droop),
            'whiskers': np.maximum(jaw * S(half + .004, half + .016, x), tash), 'stubble': np.maximum(jaw, tash) * .45,
        }[style] * skin
        s = self.hairline()
        a = np.clip(m * (1.24 + .3 * s) - .2, 0, .92) * density
        base = rgb(color)
        self.paint('head', a, base * np.clip(1 + .16 * s, .55, 1.5)[..., None])
        if style in ('walrus', 'handlebar'):
            def cut(c):
                ax = np.abs(c[:, 0])
                if style == 'handlebar':
                    return np.minimum.reduce([upper(ax) - c[:, 2], c[:, 2] - lower(ax), half + .028 - ax, self.body.skull_y - .03 - c[:, 1]])
                wide = half + .016
                lowest = mz + .001 - .012 * np.clip(ax / wide, 0, 1) ** 2
                return np.minimum.reduce([(nose + .001 - c[:, 2]), (c[:, 2] - lowest), wide - ax, self.body.skull_y - .03 - c[:, 1]])
            self.shell('beard', ('head',), .0032, cut, relax=1, part='head')
            p = self.pieces[-1]
            self.taper(p)
            # it hangs from the upper lip and never follows the jaw
            p.w = [_sum([{(k if k != 'Bip01 MJaw' and 'Bottom' not in k and 'Tongue' not in k else 'Bip01 MUpperLip'): x} for k, x in w.items()]) for w in p.w]
            v = np.array(p.v)
            if len(v):
                out = np.clip(np.abs(v[:, 0]) / (half + .012), 0, 1.2)
                v[:, 1] -= .003 * np.clip(1 - out ** 2, 0, 1) * np.clip(np.abs(v[:, 0]) / .006, .35, 1)
                if style == 'handlebar':  # brushed out to the sides, the ends stand off from the cheeks
                    v[:, 1] -= .004 * run(np.abs(v[:, 0]))
                    v[:, 2] += .004 * run(np.abs(v[:, 0])) ** 2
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

    def cover_mouth(self, color):
        """A surgical mask: three pleats from the bridge of the nose to under the chin, with loops round the ears."""
        j, b = self.joints, self.body
        mz, bridge = j['Bip01 LMouthCorner'][2], j['Bip01 MNose'][2] + .012
        chin = mz - .046

        def cut(c):
            side = np.clip((np.abs(c[:, 0]) - .012) / .05, 0, 1)
            return np.minimum.reduce([bridge - .02 * side ** .8 - c[:, 2], c[:, 2] - chin - .018 * side, b.skull_y - .018 - c[:, 1]])
        self.shell('mask', ('head', 'torso'), .004, cut, relax=14, part='head')
        p = self.pieces[-1]
        v = np.array(p.v)
        if len(v):
            # stretched from nose to chin it does not follow the lips, and it does not move with the jaw
            hull = bmesh.new()
            for q in v:
                hull.verts.new(q)
            bmesh.ops.convex_hull(hull, input=hull.verts)
            tree = BVHTree.FromBMesh(hull)
            hull.free()
            t = np.clip((v[:, 2] - chin) / (bridge - chin), 0, 1)
            inner = np.clip(cut(v) / .012, 0, 1)
            heart = np.array([0, v[:, 1].max() - .03, mz])
            for i, q in enumerate(v):
                out = Vector(q - heart).normalized()
                hit = tree.ray_cast(Vector(q) - out * .002, out)[0]
                if hit is not None:
                    v[i] += (np.array(hit) - q) * (.3 + .7 * inner[i])
            # the insides of the lips now lie on top of each other: away with them
            def faces_out(f):
                a, b_, c = v[list(f)[:3]]
                n = np.cross(b_ - a, c - a)
                size = np.linalg.norm(n)
                return size > 1e-7 and n @ ((a + b_ + c) / 3 - heart) / size > .02
            keep = [i for i, f in enumerate(p.f) if faces_out(f)]
            p.f, p.uv = [p.f[i] for i in keep], [p.uv[i] for i in keep]
            v[:, 1] -= .0011 * inner * np.sin(t * math.pi * 7)
            p.v = [tuple(q) for q in v]
        p.w = [{'Bip01 Head': 1.0}] * len(p.w)
        pos, _, _ = self.maps['head']
        x, y, z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]
        edge, ear = b.skull_y - .018, b.skull_y + .006
        k = np.clip((y - edge) / (ear - edge), 0, 1)
        for z0, z1 in ((bridge - .022, b.eye + .004), (chin + .02, b.eye - .05)):
            line = np.exp(-((z - z0 - (z1 - z0) * k) / .0011) ** 2) * (y > edge - .004) * (y < ear + .004) * (x > .04)
            self.paint('head', np.clip(line * 1.4, 0, 1), rgb('#eef0ee'))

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
        e = np.sqrt(((pos[..., 0] - centre[0]) / .054) ** 2 + ((pos[..., 2] - centre[1]) / .092) ** 2)
        alpha = np.clip((1.02 - e) / .5, 0, 1) * np.clip((-nor[..., 1] - .1) / .35, 0, 1) * hit * (pos[..., 1] < self.body.skull_y - .02)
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
        # towards its border the painting takes its broad light and colour from the head below, so that no edge shows on the cheek
        m = (alpha > 0).astype(np.float32)
        broad = lambda q, w: cv2.GaussianBlur(q * w[..., None], (0, 0), n / 34) / np.maximum(cv2.GaussianBlur(w, (0, 0), n / 34), .02)[..., None]
        ratio = np.clip(broad(t, hit.astype(np.float32)) / np.maximum(broad(out, m), 4), .5, 1.8)
        out = out * ratio ** (1 - .55 * G.smooth(.55, 1, cv2.GaussianBlur(alpha, (0, 0), n / 60)))[..., None]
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

    def crown(self):
        """What a hat covers, where the avatar's own cap left the head open: hair behind, brow in front. It lies just inside the skull and shows only through the gap."""
        b, turns = self.body, 40
        used = sorted({v for i, f in enumerate(self.faces) if not self.drop[i] and self.part(i) == 'head' for v in f})
        c = self.co[used]
        c = c[(c[:, 2] > b.eye - .005) & (c[:, 2] < b.eye + .07)]
        a = np.arange(turns) * 2 * math.pi / turns  # 0 is behind
        ring = np.array([[math.sin(t) * b.skull[0], math.cos(t) * b.skull[1]] for t in a])
        full = np.hypot(*ring.T)
        far = full.copy()
        thick = 1.04 + .1 * np.clip(np.cos(a) * 1.6, 0, 1) * bool(self.spec.get('strip'))  # torn hair stands off the nape: the gaps in it are filled
        if len(c):
            spot = np.round(np.arctan2(c[:, 0], c[:, 1] - b.skull_y) / (2 * math.pi) * turns).astype(int) % turns
            for k in range(turns):
                near = np.hypot(c[spot == k, 0], c[spot == k, 1] - b.skull_y)
                if len(near):
                    far[k] = min(full[k] * thick[k], near.max())
        low = .038 * G.smooth(.1, -.35, np.cos(a))  # above the brow in front, or it would hang over the eyes
        nape = .04 * G.smooth(.1, .5, np.cos(a)) * (self.spec['avatar'] == 'Male_Adult_17')  # his own cap sat low behind
        rows, turned = [], np.round(np.arctan2(c[:, 0], c[:, 1] - b.skull_y) / (2 * math.pi) * turns).astype(int) % turns
        def narrow(far, z):
            """The temples lie further in than the head is wide below them."""
            out = far.copy()
            for t in range(turns):
                near = c[(turned == t) & (np.abs(c[:, 2] - b.eye - z) < .014)]
                if len(near) and np.cos(a[t]) < .35:
                    out[t] = min(out[t], np.hypot(near[:, 0], near[:, 1] - b.skull_y).min())
            return out
        for z, k in ((-.004, .93), (.02, .975), (.045, .98), (.07, .96), (.095, .86), (.115, .66), (.128, .34), (.133, .02)):
            out = far + (np.minimum(far, full * 1.02) - far) * min(1, max(0, (z - .02) / .04))
            if z < .06:
                out = narrow(out, np.median(np.maximum(z, low + z * .1)[np.cos(a) < 0]))
            at = ring * (out / full * k)[:, None]
            rows.append(np.column_stack([at[:, 0], b.skull_y + at[:, 1], b.eye + np.maximum(z, low + z * .1) - nape * (not rows)]))
        pos, _, hit = self.maps['head']
        t = self.tex['head', 'color'].astype(np.float32)
        rim = .025 if self.spec['avatar'].startswith('Pilot_') else 0 if self.spec['avatar'].startswith('Security_') else -.045 if nape.any() else self.spec.get('cap') or .025
        beside = (pos[..., 1] > b.skull_y + .02) & (np.abs(pos[..., 2] - b.eye - rim + .012) < .016) & (hit > .5)
        brow = (pos[..., 1] < b.skull_y - .05) & (np.abs(pos[..., 2] - b.eye - .032) < .006) & (np.abs(pos[..., 0]) < .025) & (hit > .5)
        hair = np.median(t[beside], 0) if beside.any() else np.array([58, 42, 32])
        skin = np.median(t[brow], 0) if brow.any() else np.array([176, 128, 104])
        if hair.mean() > 120 and not self.spec.get('cap'):  # skin: a shaven neck says nothing about the hair
            hair = np.array([58, 42, 32])
        self.made.update(crown='#%02x%02x%02x' % tuple(int(x) for x in hair), brow='#%02x%02x%02x' % tuple(int(x) for x in skin))
        whole = G.grid(G.Piece('crown'), rows, [{'Bip01 Head': 1.0}] * (len(rows) * turns), uvscale=(6, 2))
        front = G.Piece('brow')
        front.v, front.w = whole.v, whole.w
        ahead = [np.mean([whole.v[k][1] for k in f]) < b.skull_y - .035 for f in whole.f]
        front.f, front.uv = [f for f, x in zip(whole.f, ahead) if x], [u for u, x in zip(whole.uv, ahead) if x]
        whole.f, whole.uv = [f for f, x in zip(whole.f, ahead) if not x], [u for u, x in zip(whole.uv, ahead) if not x]
        self.pieces += [whole, front]

    def knot(self):
        """A small bun where the avatar's hair ribbon left a hole at the back of the head."""
        b, edges = self.body, {}
        for i, f in enumerate(self.faces):
            if self.part(i) == 'head' and not self.drop[i]:
                at = [tuple(np.round(self.co[v], 4)) for v in f]
                for q, r in zip(at, at[1:] + at[:1]):
                    k = (min(q, r), max(q, r))
                    edges[k] = edges.get(k, 0) + 1
        rim = np.array([q for k, n in edges.items() if n == 1 for q in k if q[1] > b.skull_y + .03 and b.eye - .1 < q[2] < b.eye + .05])
        if len(rim) < 6:
            return
        c, r = rim.mean(0), float(np.hypot(np.ptp(rim[:, 0]), np.ptp(rim[:, 2])) / 2.83) * 1.12
        pos, _, hit = self.maps['head']
        t = self.tex['head', 'color'].astype(np.float32)
        beside = (np.linalg.norm(pos - c, axis=2) < r * 2.2) & (hit > .5)
        self.made['crown'] = '#%02x%02x%02x' % tuple(int(x) for x in np.median(t[beside], 0))
        a = np.arange(18) * 2 * math.pi / 18
        rows = [np.column_stack([c[0] + np.cos(a) * r * k, np.full(18, c[1] + y), c[2] + np.sin(a) * r * k + y * .15 + .0025 * np.sin(a * 3 + y * 160)]) for y, k in ((-.012, .8), (.004, 1.0), (.016, 1.08), (.028, .98), (.036, .7), (.04, .35), (.041, .02))]
        self.pieces.append(G.grid(G.Piece('crown'), rows, [{'Bip01 Head': 1.0}] * (len(rows) * 18), uvscale=(3, 1)))

    def press(self, top):
        """Hair under a hat: it lies close to the skull there, and ends in a straight line inside the hat instead of in torn corners."""
        b = self.body
        kept = [i for i in range(len(self.faces)) if not self.drop[i] and self.part(i) in ('head', 'opacity')]
        pull = {}
        for i in kept:
            f = self.faces[i]
            for a, c in zip(f, f[1:] + f[:1]):
                for hi, lo in ((a, c), (c, a)):
                    if self.co[hi][2] > top + .004 and self.co[lo][2] <= top + .004:
                        k = (top + .004 - self.co[lo][2]) / (self.co[hi][2] - self.co[lo][2])
                        pull.setdefault(hi, []).append(self.co[lo] + (self.co[hi] - self.co[lo]) * k)
        for v, spots in pull.items():
            self.co[v] = np.mean(spots, 0)
        for v in {v for i in kept for v in self.faces[i]}:
            x, y, z = self.co[v]
            r = math.hypot(x / b.skull[0], (y - b.skull_y) / b.skull[1])
            limit = 1.16 - .13 * float(np.clip((z - top + .03) / .03, 0, 1))  # full at the nape, flat at the rim
            if r > limit and y > b.skull_y - .02 and z > top - .03:
                self.co[v] = np.array([x * limit / r, b.skull_y + (y - b.skull_y) * limit / r, z])

    def under_scarf(self):
        """Takes away what a headscarf hides behind, the knot of hair above all, and gives the places over which the cloth is drawn."""
        b, face = self.body, self.joints['Bip01 LEye'][1]
        for i, f in enumerate(self.faces):
            at = self.co[list(f)].mean(0)
            if self.part(i) == 'head' and (at[1] > face + .125 and at[2] > b.eye - .05 or at[1] > face + .15):
                self.drop[i] = True
        used = sorted({v for i, f in enumerate(self.faces) if self.part(i) == 'head' for v in f})
        c = self.co[used]
        # a plait down the back would show as a hump under the dress
        plait = (c[:, 1] > face + .14) & (c[:, 2] < b.eye - .05)
        c[plait, 1] = face + .13
        self.co[used] = c
        c = c[(c[:, 2] > b.eye - .118) & ((c[:, 1] < face + .08) | (c[:, 2] > b.eye + .03))]
        # hair piled up on top or at the back gives way to the cloth, which lies round a skull
        heart, half = np.array([0, face + .086, b.eye + .018]), np.array([.079, .098, .110])
        d = (c - heart) / half
        far = np.linalg.norm(d, axis=1)
        high = (far > 1) & (d[:, 1] > -.5) & (d[:, 2] > -.2)
        c[high] = heart + d[high] / far[high, None] * half
        u, v = np.meshgrid(np.linspace(0, math.pi, 25), np.linspace(-.5, math.pi / 2, 14))
        skull = heart + half * .97 * np.stack([np.cos(u) * np.cos(v), np.sin(u) * np.cos(v), np.sin(v)], -1).reshape(-1, 3)
        nape = np.array([[x, face + .134 - .3 * abs(x), b.eye - z] for x in (-.05, -.025, 0, .025, .05) for z in (.07, .112)])
        return np.concatenate([c, skull, nape])

    def tuck_hair(self, hat, gap=.004, locks=False):
        """Hair that would come through a bonnet or a cap of cloth is pressed inside it. What hangs below its edge stays. locks: only the loose hair, also over the brow."""
        b, n = self.body, 48
        c0 = np.array([0, b.skull_y, b.eye + .025])
        def way(v):
            d = v - c0
            r = np.linalg.norm(d, axis=1)
            return np.floor((np.arctan2(d[:, 0], -d[:, 1]) + math.pi) / (2 * math.pi) * n).astype(int) % n, np.clip(((np.arcsin(np.clip(d[:, 2] / np.maximum(r, 1e-6), -1, 1)) / math.pi + .5) * n / 2).astype(int), 0, n // 2 - 1), r
        near, t = np.full((n, n // 2), np.inf), np.array([(i / 16, j / 16, 1 - i / 16 - j / 16) for i in range(17) for j in range(17 - i)])
        for q in hat:
            if q.material == 'hat':
                v = np.array(q.v)
                for f in q.f:
                    for k in range(1, len(f) - 1):
                        i, j, r = way(t @ v[[f[0], f[k], f[k + 1]]])
                        np.minimum.at(near, (i, j), r)
        used = np.array(sorted({v for i, f in enumerate(self.faces) if not self.drop[i] and self.part(i) in (('opacity',) if locks else ('head', 'opacity')) for v in f}), dtype=int)
        if not len(used):
            return
        c = self.co[used]
        i, j, r = way(c)
        press = (r > near[i, j] - gap) & (locks | (c[:, 1] > b.skull_y - .055)) & ((c[:, 1] > b.skull_y - .01) | (c[:, 2] > b.eye + .045))
        k = np.where(press, np.maximum((near[i, j] - gap) / np.maximum(r, 1e-6), .6), 1)
        self.co[used] = c0 + (c - c0) * k[:, None]

    def fit(self, hat, clear=.0035):
        """Widens a hat wherever the brow or the hair would come through it."""
        b, turns, tall = self.body, 40, .008
        low = b.eye - .02  # behind, a bell hat and a helmet reach down to there; in front the face begins
        near = lambda q, brow: q[:, 2] > np.where(q[:, 1] > b.skull_y + .01, low, b.eye + brow)
        used = sorted({v for i, f in enumerate(self.faces) if not self.drop[i] and self.part(i) == 'head' for v in f})
        c = self.co[used]
        c = c[near(c, .02)]
        spot = lambda q: (np.floor((np.arctan2(q[:, 0], b.skull_y - q[:, 1]) + math.pi) / (2 * math.pi) * turns).astype(int) % turns, np.clip(((q[:, 2] - low) / tall).astype(int), 0, 28))
        far = lambda q: np.hypot(q[:, 0], q[:, 1] - b.skull_y)
        reach = np.zeros((turns, 29))
        np.maximum.at(reach, spot(c), far(c))
        reach = np.maximum.reduce([np.roll(np.roll(np.pad(reach, ((0, 0), (1, 1))), i, 0), k, 1)[:, 1:-1] for i in (-1, 0, 1) for k in (-1, 0, 1)])
        def surface(pieces, wide=0):
            """How far out the crown of the hat reaches in every direction, at every height."""
            r, t = np.zeros((turns * 3, 58)), np.array([(i / 16, j / 16, 1 - i / 16 - j / 16) for i in range(17) for j in range(17 - i)])
            for q in pieces:
                v = np.array(q.v)
                for f in q.f:
                    for k in range(1, len(f) - 1):
                        at = t @ v[[f[0], f[k], f[k + 1]]]
                        i = np.floor((np.arctan2(at[:, 0], b.skull_y - at[:, 1]) + math.pi) / (2 * math.pi) * turns * 3).astype(int) % (turns * 3)
                        np.maximum.at(r, (i, np.clip(((at[:, 2] - low) / tall * 2).astype(int), 0, 57)), far(at))
            r = np.maximum.reduce([np.roll(r, i, 0) for i in range(-wide, wide + 1)])
            return lambda v: r[np.floor((np.arctan2(v[:, 0], b.skull_y - v[:, 1]) + math.pi) / (2 * math.pi) * turns * 3).astype(int) % (turns * 3), np.clip(((v[:, 2] - low) / tall * 2).astype(int), 0, 57)]
        crown = [q for q in hat if q.material == 'hat' and max(v[2] for v in q.v) > b.eye + .1]  # without the brim, which would carry the band outwards
        before, after = surface(crown), None
        for piece in sorted(hat, key=lambda q: q.material != 'hat'):
            if piece.material != 'hat' and after is None:
                after = surface(crown, 2)
            v = np.array(piece.v)
            on = near(v, .024) & (v[:, 2] < b.eye + .115)
            if not on.any():
                continue
            r, need = far(v), reach[spot(v)] + clear + (.0015 if piece.material != 'hat' else 0)
            if piece.material != 'hat' and crown:  # a band that lay on the hat still lies on it
                over = r - before(v)
                need = np.where(over > -.004, np.maximum(need, after(v) + np.maximum(over, .0012)), need)
            grow = on & (r > .045) & (r < need)
            k = np.where(grow, need / np.maximum(r, 1e-6), 1)
            v[:, 0] *= k
            v[:, 1] = b.skull_y + (v[:, 1] - b.skull_y) * k
            piece.v = [tuple(q) for q in v]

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
        beard = (self.spec.get('beard') or {}).get('color', '#3a2a20')
        default = {'metal': '#9aa0a6', 'gold': '#c79a4a', 'leather': '#2b211b', 'mail': '#6c7178', 'fur': '#4a382a', 'hair': '#3a2a20', 'curls': '#1d1a19', 'beard': beard,
                   'shirt': '#e9e3d6', 'vest': '#8b7f6a', 'dark': '#1d1b1a', 'wood': '#5a3a24', 'linen': '#ece5d6', 'strap': '#e6dfd0', 'pack': '#4a3b2c', 'pack2': '#6a6353', 'plume': '#e9e2d4', **self.made}
        return self.spec.get('materials', {}).get(name, default.get(name, '#8a8378'))

    def tidy(self):
        """What new clothes cover up is wiped from the pictures: a plain patch costs nothing to load."""
        seen = {}
        for i, f in enumerate(self.faces):
            if not self.drop[i]:
                m = seen.setdefault(self.part(i), np.zeros((self.size, self.size), np.uint8))
                uv = self.fuv[i] - np.floor(self.fuv[i].min(0) + 1e-6)
                cv2.fillPoly(m, [np.round(np.stack([uv[:, 0], 1 - uv[:, 1]], 1) * self.size * 8).astype(np.int32)], 1, shift=3)
        for part in ('body', 'head'):
            if part not in seen or seen[part].mean() > .9:
                continue
            keep = cv2.dilate(seen[part], np.ones((17, 17), np.uint8)) > 0
            for kind in ('color', 'normal'):
                t = self.tex.get((part, kind))
                if t is not None and t.shape[:2] == keep.shape:
                    t = t.copy()
                    t[~keep] = np.median(t[keep], 0) if kind == 'color' else (128, 128, 255)
                    self.tex[part, kind] = t

    def margins(self, reach=14):
        """The colour at the edge of every patch runs on past it, so that no pale line shows where two patches meet."""
        for part in ('body', 'head'):
            if (part, 'color') not in self.tex:
                continue
            hit = np.zeros((self.size, self.size), np.uint8)
            for i, uv in enumerate(self.fuv):
                if self.part(i) == part and not self.drop[i]:
                    cv2.fillPoly(hit, [np.round(np.stack([uv[:, 0] % 1.0000001, 1 - uv[:, 1] % 1.0000001], 1) * self.size * 8 - 4).astype(np.int32)], 255, shift=3)
            if not hit.any():
                continue
            far, label = cv2.distanceTransformWithLabels(255 - hit, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
            y, x = np.nonzero(hit)
            at = np.zeros((label.max() + 1, 2), int)
            at[label[y, x]] = np.stack([y, x], 1)
            rim = (hit == 0) & (far < reach)
            y, x = at[label[rim]].T
            t = self.tex[part, 'color']
            t[rim] = t[y, x]
            self.tex[part, 'color'] = t

    @staticmethod
    def strands(paint, relief):
        """Locks of hair, from top to bottom, for beards and fur: they darken the colour of the piece and give it a grain."""
        rng = np.random.default_rng(11)
        h, w = paint.shape[:2]
        lines = sum(k * cv2.resize(rng.random((max(2, h // tall), max(2, w // wide)), np.float32), (w, h), interpolation=cv2.INTER_CUBIC) for k, wide, tall in ((.42, 5, 60), (.34, 11, 90), (.24, 24, 40)))
        lines = (lines - lines.min()) / (lines.max() - lines.min())
        paint[..., :3] = np.clip(255 * (.42 + .72 * lines[..., None]), 0, 255).astype(np.uint8)
        low = cv2.resize(lines, relief.shape[1::-1], interpolation=cv2.INTER_AREA)
        n = np.dstack([-np.gradient(low, axis=1) * 5, np.gradient(low, axis=0) * 5, np.ones_like(low)])
        relief[:] = ((n / np.linalg.norm(n, axis=2, keepdims=True) * .5 + .5) * 255).astype(np.uint8)

    def combed(self, p):
        """Lays the locks round the head, folded back and forth inside their corner of the picture."""
        v = np.array(p.v)
        turn = np.arctan2(v[:, 0], self.body.skull_y - v[:, 1])
        fold = lambda t: np.abs(np.mod(t, 2) - 1)
        at = np.stack([.508 + .196 * fold(turn * 1.55 + .5), .012 + .47 * fold(v[:, 2] * 5.2 + .1 * np.sin(turn * 5))], 1)
        return [at[list(f)] for f in p.f]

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
        self.strands(atlas[half:, half:half + 330], relief[fine:, fine:fine + 220])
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
            uvs += self.combed(p) if p.material in ('beard', 'fur', 'hair') else [np.full((len(f), 2), (.89, .25)) for f in p.f]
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
                            'fur': (1, 0), 'curls': (.9, 0), 'plume': (1, 0), 'hair': (.62, 0), 'head': (.52, 0), 'body': (.76, 0)}.get(name.split('.')[0], (.86, 0))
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


LEGS = {}


def skirted(s):
    """Women in a dress get stockings and court shoes: most of the avatars wear trousers, and those show at the hem."""
    return s.get('legs', s.get('garment') in ('dress', 'hanbok') and 'Female' in s['avatar'] and 'Child' not in s['avatar'] and not s.get('boots'))


def lend(rb, avatar='Female_Adult_02'):
    """Calves and court shoes of the one avatar that wears a skirt, for others who have trousers under theirs."""
    if LEGS:
        return
    q = Person(rb, dict(id='legs', avatar=avatar), 256)
    skin = q.tex['body', 'color'].astype(np.float32).mean(2)
    for i, f in enumerate(q.faces):
        if q.part(i) == 'body' and q.region(i) in ('calf', 'foot'):
            u, v = (q.fuv[i].mean(0) % 1.0000001) * 255
            LEGS.setdefault('faces', []).append(([tuple(q.co[k]) for k in f], [q.weights[k] for k in f], f, q.region(i) == 'foot' and skin[int(255 - v), int(u)] < 80))
    LEGS['joints'] = q.joints


def chignon(p):
    """A pony-tail pinned up: whatever hangs from the back of the head is gathered into a knot."""
    back = {}
    for i, f in enumerate(p.faces):
        if p.part(i) in ('head', 'opacity') and not p.drop[i]:
            back.setdefault(p.islands[i], set()).update(f)
    ids = np.array(sorted({v for q in back.values() if p.co[list(q)][:, 1].min() > p.body.skull_y + .035 for v in q}), int)
    if not len(ids):
        return
    hair = set(ids.tolist())
    c = p.co[ids]
    # low at the back of the head, touching it
    z = p.body.eye - .022
    skull = np.array([q for i, f in enumerate(p.faces) if p.part(i) == 'head' for v in f if v not in hair for q in [p.co[v]] if abs(q[0]) < .035 and abs(q[2] - z) < .03])
    knot = np.array([0, skull[:, 1].max() + .014, z])
    size = np.array([.05, .031, .045])
    d = (c - knot) / size
    length = np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6)
    p.co[ids] = knot + d * np.tanh(length) / length * size


def draw_in(p, top, thick):
    """Stockings, gaiters and boots follow the leg: from `top` down the wide trousers are taken in to the calf."""
    loose = {v for i, f in enumerate(p.faces) if p.part(i) == 'body' and p.cloth(i) in ('calf', 'thigh') for v in f if p.co[v][2] < top + .03}
    if not loose:
        return
    ids = np.array(sorted(loose))
    for side in 'LR':
        a, b = np.array(p.joints[f'Bip01 {side} Calf']), np.array(p.joints[f'Bip01 {side} Foot'])
        mine = ids[np.sign(p.co[ids][:, 0]) == np.sign(b[0])]
        c = p.co[mine]
        t = (a[2] - c[:, 2]) / (a[2] - b[2])
        size = np.interp(t, [-.1, .1, .28, .5, .72, .9, 1.05, 1.3], [.066, .058, .060, .053, .042, .037, .040, .043]) * (a[2] - b[2]) / .4 + thick
        axis = a + (b - a) * np.clip(t, -.1, 1.02)[:, None]
        axis[:, 1] += np.interp(t, [0, .28, .7, 1], [.0, .012, .004, .0])  # the calf is behind the shin
        off = c[:, :2] - axis[:, :2]
        r = np.linalg.norm(off, axis=1)
        near = G.smooth(top + .03, top - .005, c[:, 2])
        c[:, :2] = axis[:, :2] + off * (1 + (np.minimum(1, size / np.maximum(r, 1e-6)) - 1) * near)[:, None]
        c[:, 2] = np.where(t > 1, b[2] - (b[2] - c[:, 2]) * .35, c[:, 2])
        p.co[mine] = c


def lent_legs(p, stockings, shoes):
    knee, ankle = 'Bip01 {} Calf', 'Bip01 {} Foot'
    p.hide(('thigh', 'calf', 'foot'))
    p.made.update(stockings=stockings, shoes=shoes)
    parts, seen = {name: G.Piece(name) for name in ('stockings', 'shoes')}, {}
    for points, weights, ids, shoe in LEGS['faces']:
        piece, corner = parts['shoes' if shoe else 'stockings'], []
        for at, w, k in zip(points, weights, ids):
            if (shoe, k) not in seen:
                side = 'L' if at[0] > 0 else 'R'
                a, b, c, d = (np.array(j[name.format(side)]) for j in (LEGS['joints'], p.joints) for name in (knee, ankle))
                t = np.clip((a[2] - at[2]) / (a[2] - b[2]), -.6, 1.6)
                to = np.array(at) + (c - a) * (1 - t) + (d - b) * t if t < 1 else np.array(at) + d - b
                to[2] = max(to[2], .002)
                seen[shoe, k] = len(piece.v)
                piece.v.append(tuple(to))
                piece.w.append(w)
            corner.append(seen[shoe, k])
        piece.f.append(tuple(corner))
        piece.uv.append([(piece.v[k][0] * 6, piece.v[k][2] * 6) for k in corner])
    p.pieces += parts.values()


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
                ahead = math.hypot(m[0] / b.skull[0], (m[1] - b.skull_y) / b.skull[1])
                brim = m[1] < b.skull_y and m[2] > b.eye + .022 and ahead > (1.13 if m[2] > b.eye + .038 else 1.3)  # the bones over the eyes stand out as well
                u, v = p.fuv[i].mean(0) % 1.0000001
                own = s['avatar'].startswith('Pilot_') and p.part(i) == 'head' and v < .27 and u > .3
                if s['avatar'].startswith('Pilot_') and p.part(i) == 'head':  # below it the head is whole
                    p.drop[i] = own
                    continue
                if c[:, 2].min() > b.eye + s['cap'] or brim:
                    p.drop[i] = True
                elif out and m[2] > b.eye + .012 and s.get('strip'):
                    if not s['avatar'].startswith('Military_'):
                        p.drop[i] = True
                        continue
                    for v in f:  # hair that stood off under the avatar's own cap lies down
                        d = p.co[v, :2] - (0, b.skull_y)
                        p.co[v, :2] = (0, b.skull_y) + d * min(1, 1.05 / max(math.hypot(d[0] / b.skull[0], d[1] / b.skull[1]), 1e-6))
    if s.get('strip'):  # the avatar's own cap, scarf and collar: painted in the lower part of the head's picture, or part of the clothes
        for i, f in enumerate(p.faces):
            u, v = p.fuv[i].mean(0) % 1.0000001
            c = p.co[list(f)].mean(0)
            if p.part(i) == 'head' and v < .27 and (u > .3 or s['avatar'] == 'Male_Adult_17' and c[1] > p.body.skull_y) or p.part(i) == 'body' and c[2] > p.body.eye - .03 or s['strip'] != 'cap' and p.part(i) == 'body' and c[2] > neck - .012 and (abs(c[0]) < .16 or c[2] > neck + .02):
                p.drop[i] = True
        # what the cap left on the hair beside it
        t, at = p.tex['head', 'color'].astype(np.float32), p.maps['head'][0]
        green = (t[..., 0] < t[..., 1] * 1.1 + 4) & (at[..., 2] > p.body.eye + .012)
        if s['avatar'].startswith('Business_'):  # these had no cap: that is grey hair
            green[:] = False
        p.paint('head', cv2.GaussianBlur(cv2.dilate(green.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.5), rgb('#33271e') * np.clip(1 + .2 * p.hairline(4), .5, 1.5)[..., None])
    if s.get('cap') and not s['avatar'].startswith('Pilot_'):
        p.press(p.body.eye + s['cap'])
    if s.get('bald'):
        for i in range(len(p.faces)):
            if p.part(i) == 'opacity':
                p.drop[i] = True
    if s.get('cropped'):  # no tail of hair behind the neck
        b = p.body
        for i, f in enumerate(p.faces):
            c = p.co[list(f)].mean(0)
            if p.part(i) == 'head' and c[1] > b.skull_y + b.skull[1] * (1.12 if c[2] < b.eye - .02 else 1.35):
                p.drop[i] = True
    if s.get('hat') in ('shawl', 'platok'):  # hair would come through the cloth
        p.scarfed = p.under_scarf()
    if s.get('pinned'):
        chignon(p)
    if s.get('strip') and s['avatar'] == 'Medical_Female_03':
        p.knot()
    shirt = None
    if s.get('shirt'):  # a coloured shirt shows in the opening of the jacket
        hsv = cv2.cvtColor(p.tex['body', 'color'], cv2.COLOR_RGB2HSV).astype(np.float32)
        red = (hsv[..., 1] > 105) & ((hsv[..., 0] > 165) | (hsv[..., 0] < 14)) & p.mask(('torso',))
        at = p.maps['body'][0]
        red &= (np.abs(at[..., 0]) < .085) & (at[..., 1] < j['Bip01 Spine2'][1]) & (at[..., 2] > top)
        shirt = cv2.GaussianBlur(cv2.morphologyEx(red.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 1)
        light = p.tex['body', 'color'].astype(np.float32).mean(2)
        light = np.clip(1 + (light / max(float(np.median(light[red])) if red.any() else 1, 1) - 1) * .22, .72, 1.12)
    if g == 'dress' and s['avatar'] == 'Business_Female_01':  # the collar of her blouse would show above the neckline
        t, at = p.tex['body', 'color'], p.maps['body'][0]
        high = (at[..., 2] > neck - .045) & (np.abs(at[..., 0]) < .1) & (p.maps['body'][2] > .5)
        bare = p.skin(t)
        if (high & bare).any():
            p.paint('body', cv2.GaussianBlur((high & ~bare).astype(np.float32), (0, 0), 1), np.median(t[high & bare], 0) / 255)
        t, at = p.tex['head', 'color'], p.maps['head'][0]
        low = (at[..., 2] < p.body.eye - .07) & (at[..., 1] > p.body.skull_y - .02) & (p.maps['head'][2] > .5)
        white = low & (t[..., 2].astype(int) > t[..., 0].astype(int) - 12) & (t.mean(2) > 95)
        bare = low & p.skin(t)
        if white.any() and bare.any():
            p.paint('head', cv2.GaussianBlur(cv2.dilate(white.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 1.5), np.median(t[bare], 0) / 255)
    cut_off = not skirted(s) and any(s.get(k) for k in ('stockings', 'boots', 'puttees'))
    even = p.tex['body', 'color'].shape[0]
    for region, color in s.get('dye', {}).items():
        opts = {}
        if cut_off and 'thigh' in region and not any('calf' in k for k in s['dye']):
            region += '+calf'
        if isinstance(color, (list, tuple)):
            color, opts = color
        elif s.get('shell') and ('thigh' in region or 'calf' in region):  # smooth cloth trousers in place of the avatar's jeans
            opts = dict(soft=even / 170, contrast=.6, wool=even / 200)
        p.dye(region.split('+'), color, **opts)
    if shirt is not None:
        p.paint('body', shirt, rgb(s['shirt']) * light[..., None])
    pos, nor, _ = p.maps['body']
    if cut_off:  # on some avatars the lining of a coat shares its place on the picture with the trousers
        leg, _, on = p.bake('body', lambda i: p.cloth(i) in ('calf', 'foot', 'thigh'))
        pos = np.where(on[..., None], leg, pos)
    z = pos[..., 2]
    legs = p.mask(('calf', 'foot', 'thigh')).astype(np.float32)
    if s.get('stockings') and not skirted(s):
        p.dye(('calf',), s['stockings'], soft=even / 90, contrast=.3, wool=even / 90, test=lambda c: c[2] < knee - .03)
        p.paint('body', G.smooth(knee + .03, knee + .02, z) * p.mask(('calf', 'thigh')), s['stockings'], .3)
        p.dye(('foot',), s.get('shoes', '#221c18'), contrast=.6)
    if s.get('boots'):
        high = {'low': foot + .06, 'mid': knee - .15, 'high': knee - .03}[s.get('boot', 'high')]
        if s.get('boot') != 'low':
            p.dye(('calf',), s['boots'], soft=even / 120, contrast=.45, wool=even / 120, test=lambda c: c[2] < high - .045)
        p.paint('body', G.smooth(high + .004, high - .004, z) * legs, s['boots'], .8 if s.get('boot') == 'low' else .4)
    if s.get('puttees'):
        band = G.smooth(knee - .05, knee - .06, z) * G.smooth(foot + .05, foot + .06, z) * legs
        wrap = .86 + .14 * np.sin((z + pos[..., 0] * .35) * 2 * math.pi / .036)
        p.paint('body', band, rgb(s['puttees']) * wrap[..., None])
        p.paint('body', G.smooth(foot + .06, foot + .05, z) * legs, s.get('shoes', '#3a2a1e'), .7)
    if cut_off and s.get('boot') != 'low':
        draw_in(p, {'mid': knee - .15}.get(s.get('boot'), knee - .03) if s.get('boots') else knee - .05 if s.get('puttees') else knee + .02, .009 if s.get('boots') else .004)

    def cuff(c):  # stop the sleeve at the wrist
        out = np.full(len(c), 9.0)
        for side in 'LR':
            a, b = j[f'Bip01 {side} Forearm'], j[f'Bip01 {side} Hand']
            d = (b - a) / np.linalg.norm(b - a)
            same = (np.sign(c[:, 0]) == np.sign(b[0])) & (np.abs(c[:, 0]) > .24)
            out = np.where(same, np.minimum(out, (b - c) @ d - s.get('cuff', .012)), out)
        if s.get('stand') and g not in ('robe', 'open-robe'):  # it ends where the standing collar is sewn on, which then shows all round
            away, ahead = p.round_neck(c)
            return np.minimum(out, neck + .024 - .020 * np.maximum(ahead, 0) + .4 * np.clip(away - .03, 0, 1) - c[:, 2])
        return np.minimum(out, neck + .022 + .05 * np.clip(np.abs(c[:, 0]) - .04, 0, 1) - c[:, 2])

    def slit(half):
        """A front that is open by half(z) on each side of the middle."""
        return [lambda c: np.where(p.front(c), np.abs(c[:, 0]) - half(c[:, 2]), 9.0), cuff]

    def vee(z0, width, closed=.003, bend=.8):
        """Closed below z0, then opening to the side of the neck."""
        return lambda z: closed + (width - closed) * np.clip((z - z0) / (neck + .01 - z0), 0, 1.15) ** bend

    def armholes(cut):
        joint = np.array(j['Bip01 L UpperArm'])
        along = (np.array(j['Bip01 L Forearm']) - joint) / np.linalg.norm(np.array(j['Bip01 L Forearm']) - joint)

        def f(c):
            side = np.stack([np.abs(c[:, 0]), c[:, 1], c[:, 2]], 1)
            return np.maximum(abs(joint[0]) - .016 - side[:, 0], (joint - along * .004 - side) @ along)
        return [*cut, f]
    if s.get('stand') and s.get('shell') and g not in ('robe', 'open-robe'):  # the collar of whatever the avatar wore would look out between the new one and the coat
        for i, f in enumerate(p.faces):
            c = p.co[list(f)].mean(0)
            if p.part(i) == 'body' and c[2] > neck - .03 and abs(c[0]) < .15:
                p.drop[i] = True
    if g in ('robe', 'open-robe'):  # the tips of a shirt collar that stood higher than the robe does
        for i, f in enumerate(p.faces):
            c = p.co[list(f)].mean(0)
            if p.part(i) == 'body' and c[2] > p.body.eye - .115 and c[1] > p.body.skull_y and abs(c[0]) < .1:
                p.drop[i] = True
    up = lambda cut, low=.0: [*(cut if isinstance(cut, list) else [cut]), lambda c: c[:, 2] - top + low]
    least = lambda cuts: cuts if callable(cuts) else lambda c: np.min([f(c) for f in cuts], axis=0)
    folds = s.get('folds', 9)
    cy = p.body.radius(top)[3]
    waist_angle = lambda x: math.atan2(x, abs(p.touch(0, top) - cy[1]))
    white = next((c if isinstance(c, str) else c[0] for k, c in s.get('dye', {}).items() if 'torso' in k), None)
    if g and g not in ('robe', 'open-robe') and s.get('shell', g == 'dress') and not any('arm' in k for k in s.get('dye', {})):
        p.dye(('arm',), '#e4decf', keep='skin', contrast=.3)  # what shows below the new sleeve is a shirt cuff
    if white:  # the colour the body's own clothes were dyed goes to the shirt or waistcoat sewn in their place
        p.made['shirt' if g in ('waistcoat', 'labcoat') or s.get('cravat') in ('tie', 'bowtie') else 'vest'] = white
    legs_dye = None
    if white and g in ('frock', 'tailcoat', 'greatcoat', 'tunic', 'labcoat', 'waistcoat'):  # below the waist that body wears trousers, not a shirt
        legs_dye = next((c if isinstance(c, str) else c[0] for k, c in s.get('dye', {}).items() if 'thigh' in k), None)
        if legs_dye:
            p.paint('body', G.smooth(top + .012, top + .002, z) * (p.mask(('torso',)) & ~p.mask(('thigh', 'calf'))), legs_dye, .4)
    if s.get('shell') and g not in ('robe', 'open-robe') and not s.get('boots') and not s.get('stockings') and not any('foot' in k for k in s.get('dye', {})):
        p.dye(('foot',), s.get('shoes', '#2b221c'), contrast=.5)  # leather shoes instead of the avatar's trainers
    if g == 'robe':
        p.shell('cloth', WORN, .014, up(cuff), sleeve=s.get('sleeve', .045), folds=.002)
        p.fall('cloth', foot + s.get('hem', .05), s.get('flare', .1), .024, folds, .014, hem=(.05, 'trim'), offset=.014)
        if s.get('front') == 'placket':
            p.placket('trim', .016, neck - .02)
            p.collar('trim', .028)
        else:
            p.crossing('trim', .032, linen='linen', offset=.014)
        if s.get('sash', True):
            p.belt('sash', top + .015, .075, .008)
        p.cover(cuff)
        p.hide(('torso', 'arm', 'thigh', 'calf') if s.get('hem', .05) < .14 else ('torso', 'arm'))
    elif g == 'open-robe':
        hip = j['Bip01 L Thigh'][2] + .015
        p.low = hip - .1
        p.shell('cloth2', WORN, .005, up(cuff))
        p.fall('cloth2', foot + .08, .06, .016, 7, .01, hem=(.03, 'trim'), offset=.005)
        p.crossing('trim', .026, linen='linen', offset=.005)
        p.belt('sash', top + .015, .075, .005)
        half = lambda z: .06 + .022 * np.clip((z - top) / (neck - top), 0, 1)
        p.joined = hip
        p.shell('cloth', WORN, .024, up(slit(half), top - hip), sleeve=s.get('sleeve', .06), folds=.002)
        p.fall('cloth', foot + .04, .14, .042, folds, .014, gap=(math.atan2(.06, abs(p.touch(0, hip + .015) - cy[1])), .36), seed=3, hem=(.05, 'trim'), offset=.024, top=hip + .001, over=True)
        p.facings(half, hip + .004, neck + .012, .03, offset=.027)
        p.cover(cuff)
        p.hide(('torso', 'arm', 'thigh', 'calf'))
    elif g == 'dress':
        p.shell('blouse' if 'blouse' in colour else 'cloth', WORN, .006, up(cuff), sleeve=s.get('sleeve', .01), folds=.0012)
        p.fall('cloth', foot + s.get('hem', .02), s.get('flare', .16), .016, folds, .014, hem=(.04, 'trim') if colour.get('trim') else None, offset=.006)
        gown = p.pieces[-2 if colour.get('trim') else -1]
        p.belt('sash', top + .015, .045, .006)
        style = s.get('neck', 'kerchief' if s.get('apron') else 'collar')
        if style == 'kerchief':  # a white cloth over the shoulders, its ends tucked in at the waist
            p.kerchief('cloth2' if 'cloth2' in colour else 'linen', .013)
        elif style == 'collar':
            p.yoke('linen', .022, .0, .011, lambda z: .002 + .8 * np.clip(neck - .004 - z, 0, 1), rise=.018, tips=.012)
            p.buttons('sash', [0], 6, top + .07, neck - .05, r=.0055)
        p.cover(cuff)
        if s.get('tucked'):  # the ends and the fringe of the avatar's own scarf go under the dress
            for i, f in enumerate(p.faces):
                if p.part(i) != 'body' and p.co[list(f)][:, 2].mean() < neck - s['tucked']:
                    p.drop[i] = True
        p.hide(('torso', 'arm', 'thigh', 'calf') if s.get('hem', .02) < .06 else ('torso', 'arm', 'thigh',))
        p.tuck(foot + s.get('hem', .02) + .1)
        if s.get('stand'):
            p.collar('trim' if colour.get('trim') else 'cloth', .03, stands=True)
    elif g == 'hanbok':  # a short jacket, crossed and tied on the breast, over a skirt that hangs from under the arms
        bust, lapel = j['Bip01 Spine2'][2] - .045, (.004, -.036)
        p.shell('cloth', WORN, .006, [*up(cuff), lambda c: bust + .05 - c[:, 2]])
        p.made['shirt'] = colour.get('linen', '#ece6d8')
        p.shell('shirt', WORN, .004, [cuff, lambda c: c[:, 2] - bust - .02, lambda c: .2 - np.abs(c[:, 0])])
        p.fall('cloth', foot + s.get('hem', .015), s.get('flare', .3), .02, folds, .02, offset=.006)
        joint, elbow = np.array(j['Bip01 L UpperArm']), np.array(j['Bip01 L Forearm'])
        inner = lambda z: joint[0] - .08 + (joint[2] - z) * (elbow[0] - joint[0]) / (joint[2] - elbow[2])  # where the arm begins, beside the body
        p.shell('cloth2', WORN, .013, [cuff, lambda c: np.maximum(c[:, 2] - bust + .02 * np.cos(np.clip(c[:, 0] / .16, -1, 1) * 1.5), np.abs(c[:, 0]) - inner(c[:, 2])), lambda c: np.where(p.front(c) | (p.round_neck(c)[1] > .3), np.maximum(*(p.edge(c, side, end, bust + .02, .088) for side, end in zip((-1, 1), lapel))), 9.0)], sleeve=s.get('sleeve', .035), folds=.0012)
        p.crossing('cloth2', .034, bust + .02, .088, linen='linen', offset=.013, ends=lapel)
        for side, long in ((1, .34), (-1, .28)):  # the ribbon
            p.strip('sash', [(-.03 + side * (.012 + .02 * t) - .013, -.03 + side * (.012 + .02 * t) + .013, bust + .035 - long * t, bust + .035 - long * t) for t in np.linspace(0, 1, 8)], .011)
        p.strip('sash', [(-.075, .012, bust + .052, bust + .046), (-.075, .012, bust + .024, bust + .028)], .014)
        p.cover(cuff)
        p.hide(('torso', 'arm', 'thigh', 'calf'))
    elif g in ('frock', 'tailcoat', 'greatcoat', 'tunic', 'labcoat', 'waistcoat'):
        spec = {
            'frock': dict(bottom=knee + .04, flare=.05, gap=.13, clear=.018),
            'tailcoat': dict(bottom=knee - .0, flare=.1, gap=.95, clear=.018),
            'greatcoat': dict(bottom=knee - .13, flare=.075, gap=.05, clear=.02),
            'tunic': dict(bottom=j['Bip01 L Thigh'][2] - .15, flare=.035, gap=.03, clear=.016),
            'labcoat': dict(bottom=knee + .02, flare=.03, gap=.16, clear=.018),
            'waistcoat': dict(bottom=j['Bip01 L Thigh'][2] - .03, flare=.01, gap=.1, clear=.012),
        }[g]
        if s.get('bottom'):
            spec['bottom'] = j['Bip01 L Thigh'][2] - s['bottom']
        sack = s.get('shell') and spec['bottom'] > j['Bip01 L Thigh'][2] - .17 and not s.get('belt', g in ('greatcoat', 'tunic'))
        hip = j['Bip01 L Thigh'][2] + (.015 if not sack else -.095 if s.get('vest') else -.075)
        if s.get('skirt'):  # worn below a short jacket
            p.fall('cloth', foot + s['skirt'], s.get('flare', .04), .008, 5, .005, offset=.003)
            p.hide(('thigh',))
        smooth_ = s.get('shell') and not s.get('belt', g in ('greatcoat', 'tunic'))
        if smooth_:  # a coat without a belt is cut in one piece from the shoulders to the hips, without a seam at the waist
            if sack:
                spec['bottom'] = max(spec['bottom'], hip)
            p.low, p.joined = hip - .1, 0 if sack else hip
            full, away = top - (spec['bottom'] if sack else hip), lambda half: lambda z: half(z) + (.2 if sack else .05) * np.clip(top - .08 - z, 0, 1)
        if s.get('shell'):
            open_ = bool(s.get('vest'))
            if g == 'tunic' and not open_:  # the avatar's own coat may be longer than the tunic: its hem would show below, where trousers belong
                worn = [p.co[list(f)][:, 2].max() for i, f in enumerate(p.faces) if p.part(i) == 'body' and p.islands[i] in p.pieces_worn[0]]
                if worn and max(worn) > spec['bottom'] + .07:
                    for i, f in enumerate(p.faces):
                        if p.part(i) == 'body' and p.region(i) in ('thigh', 'torso') and p.islands[i] not in p.pieces_worn[0] and p.co[list(f)][:, 2].mean() < spec['bottom'] + .055:
                            p.drop[i] = True
            if legs_dye and (open_ or g == 'waistcoat'):  # the top of the trousers, which the avatar's own jacket took the place of
                p.made['trousers'] = legs_dye
                worn = [p.co[v] for i, f in enumerate(p.faces) if p.part(i) == 'body' and p.islands[i] in p.pieces_worn[0] for v in f]
                waistband = max([c[2] for c in worn if abs(c[0]) < .05 and c[1] < cy[1]], default=hip) - .015
                p.shell('trousers', WORN, .0015, [lambda c: top + .012 - c[:, 2], lambda c: c[:, 2] - waistband, *([lambda c: .26 - np.abs(c[:, 0])] if g == 'waistcoat' else [lambda c: .1 - np.abs(c[:, 0]), lambda c: j['Bip01 Spine1'][1] - c[:, 1]])])
                for i, f in enumerate(p.faces):  # and the hem and lining of that jacket
                    if p.part(i) == 'body' and p.region(i) in ('thigh', 'torso') and p.islands[i] not in p.pieces_worn[0] and p.co[list(f)][:, 2].mean() < top:
                        p.drop[i] = True
            width = min(max(s.get('vest') or 0, .058), .074)
            if g == 'waistcoat':
                p.shell('shirt', WORN, .003, up(cuff, .04) + ([lambda c: neck + .004 - c[:, 2]] if s.get('neckline') == 'band' else []), sleeve=.014, folds=.002)
                half = vee(neck - .19, width * .85, -.012)
                p.shell('cloth', WORN, .009, up(armholes(slit(lambda z: half(z) + .5 * np.clip(top - .03 - z, 0, 1))), full))
                p.buttons('gold' if 'gold' in colour else 'dark', [0], 5, neck - .2, top + .02, r=.0065)
                if s.get('neckline') == 'band':  # a summer shirt without a collar, its band open at the throat
                    p.collar('shirt', .022, .003, .3, thick=.002)
                elif s.get('cravat') not in (True, 'bow'):
                    p.yoke('shirt', .014, .0, .011, lambda z: .004 + .8 * np.clip(neck + .012 - z, 0, 1), rise=.018, tips=.04)
                p.cover(cuff)
            else:
                under = open_ and (white or s.get('cravat'))
                bound = [lambda c: neck - .012 + .3 * np.clip(p.round_neck(c)[0] - .012, 0, 1) - c[:, 2]] if s.get('cravat') in (True, 'bow') else []
                if under:
                    modern = g == 'labcoat' or s.get('cravat') in ('tie', 'bowtie')
                    p.shell('shirt', WORN, .002, [*up(cuff), *bound, lambda c: .12 - np.abs(c[:, 0]), lambda c: j['Bip01 Spine1'][1] - c[:, 1]])
                    if s.get('waist'):
                        p.made['vest'] = s['waist']
                    if not modern or s.get('waist'):
                        deep = vee(neck - (.17 if g != 'tailcoat' else .1), .05, -.012)
                        p.shell('vest', WORN, .006, [*up(slit(deep), top - j['Bip01 L Thigh'][2] if smooth_ else .0), lambda c: neck + .002 - c[:, 2], lambda c: .14 - np.abs(c[:, 0]), lambda c: j['Bip01 Spine1'][1] - c[:, 1]])
                        if not smooth_:
                            p.fall('vest', j['Bip01 L Thigh'][2] - .0, .006, .013, folds, .001, gap=(.004, .16), seed=5, offset=.006)
                        p.buttons('gold' if g == 'tailcoat' and s.get('epaulettes') else 'dark', [0], 6, neck - (.18 if g != 'tailcoat' else .11), top - .0, r=.0058)
                    elif not s.get('cravat'):
                        p.buttons('shirt', [0], 5, neck - .07, top + .03, offset=.002, r=.005)
                if not open_:
                    half = lambda z: np.full(np.shape(z), -9.0)
                elif g == 'tailcoat':
                    half = lambda z: .042 + (width - .042) * np.clip((z - top) / (neck - top), 0, 1.1)
                else:
                    half = vee({'greatcoat': neck - .2, 'labcoat': top + .05, 'frock': top + .07, 'tunic': neck - .16}[g], width, .012 if g == 'labcoat' else .0012)
                # beside the throat an open coat keeps off the shirt collar
                off = [lambda c: p.beside(c, .016) + .5 * np.clip(-.2 - p.round_neck(c)[1], 0, None)] if open_ else []
                if smooth_:
                    p.shell('cloth', WORN, .014, up([*slit(away(half)), *off] if open_ else cuff, full), sleeve=s.get('sleeve', .006), folds=.0016)
                else:
                    p.shell('cloth', WORN, .014, up([*slit(half), *off] if open_ else cuff), sleeve=s.get('sleeve', .006), folds=.0016)
                gap = (waist_angle(float(half(np.array(top)))), spec['gap']) if open_ else (.004, spec['gap'])
                if smooth_ and not sack:
                    edge = float(away(half)(np.array(hip))) if open_ else .0
                    p.fall('cloth', spec['bottom'], spec['flare'], spec['clear'], folds, .006, gap=(math.atan2(edge, abs(p.touch(0, hip + .015) - cy[1])) if open_ else .004, spec['gap']), seed=5, offset=.014, top=hip + .001)
                elif not sack:
                    p.fall('cloth', spec['bottom'], spec['flare'], spec['clear'], folds, .006, gap=gap, seed=5, offset=.014)
                uniformed = s.get('stand') or s.get('epaulettes')
                if open_ and g == 'tailcoat' and uniformed:
                    p.facings(half, top + .004, neck + .004)
                elif open_:
                    start = {'greatcoat': neck - .2, 'labcoat': top + .05, 'frock': top + .07, 'tailcoat': neck - .16, 'tunic': neck - .16}[g]
                    p.lapels(half, start, neck + .006, {'greatcoat': .06, 'tailcoat': .034, 'frock': .052}.get(g, .046), 'lapel' if 'lapel' in colour else 'cloth')
                else:
                    p.strip('cloth', [(-.004, .018, z, z) for z in np.linspace(neck + .004, top, 10)], .0025)
                    if s.get('pockets'):
                        p.pockets()
                if s.get('neckline') == 'plain':  # no turned-down collar: a narrow band behind the neck
                    p.collar('cloth', .016 if open_ else .014, .004, .9 if open_ else .25, thick=.002)
                elif not s.get('stand'):
                    cape = 'trim' if not open_ and 'trim' in colour or uniformed and 'trim' in colour else 'lapel' if 'lapel' in colour else 'cloth'
                    wide = .05 if g == 'greatcoat' else .038
                    p.yoke(cape, wide, .0 if open_ else .012, .022, (lambda z: half(z) - .003) if open_ else (lambda z: .002 + .75 * np.clip(neck - .008 - z, 0, 1)), rise=.02, tips=.0 if open_ else .012, sides=1.45 if open_ else None)
                if under and s.get('cravat') not in (True, 'bow') and not s.get('stand'):
                    p.yoke('shirt', .014, .0, .0085, lambda z: .004 + .8 * np.clip(neck + .012 - z, 0, 1), rise=.018, tips=.04)
                p.cover(cuff if under or not open_ else least(slit(half)), low=(spec['bottom'] if sack else hip) + .03 if smooth_ else None)
                p.tuck(foot + s['skirt'] if s.get('skirt') else spec['bottom'])
                if s.get('cuffs'):
                    for side in 'LR':
                        a, b = j[f'Bip01 {side} Forearm'], j[f'Bip01 {side} Hand']
                        d = (b - a) / np.linalg.norm(b - a)
                        p.shell('trim' if uniformed else 'cloth', WORN, .021, [lambda c, b=b: np.sign(b[0]) * c[:, 0] - .2, lambda c, b=b, d=d: (b - c) @ d - .005, lambda c, b=b, d=d: .085 - (b - c) @ d], sleeve=.01)
                if s.get('buttons') is None and open_:
                    z = {'greatcoat': neck - .24, 'labcoat': top + .035, 'frock': top + .055}.get(g)
                    if z:
                        p.buttons('dark', [.012], 2 if g != 'greatcoat' else 3, z, top - .02 if g != 'greatcoat' else top + .05, r=.009)
        else:
            p.pieces += G.skirt(p.body, 'cloth', top + s.get('join', .03), spec['bottom'], spec['flare'], spec['clear'] - .006, folds, .006, gap=spec['gap'], seed=5)
        if s.get('belt', g in ('greatcoat', 'tunic')):
            if s.get('shell'):
                p.belt('leather', top + .015, .045)
            else:
                p.pieces.append(G.ring(p.body, 'leather', top + .015, .045, spec['clear'] + .009, bulge=.003))
            p.buttons('gold', [0], 1, top + .015, top + .015, offset=.012 if s.get('shell') else .016, r=.018)
        if s.get('buttons'):
            p.buttons('gold', s['buttons'], s.get('rows', 5), offset=.0045)
    if skirted(s):
        lent_legs(p, s.get('stockings', '#d9d0c0'), s.get('shoes', '#e6e0d2' if g == 'hanbok' else '#2b221c'))
    if s.get('apron'):
        if g == 'dress':
            p.pieces.append(G.apron(gown, 'cloth2', p.body, knee - .18))
        else:
            ap = G.skirt(p.body, 'cloth2', top + .02, knee - .02, .03, .026, folds, .005, gap=2.05)
            for q in ap:  # the open side of the skirt faces back
                q.v = [(-x, 2 * cy[1] - y, zz) for x, y, zz in q.v]
            p.pieces += ap
            p.pieces.append(G.ring(p.body, 'cloth2', top + .02, .03, .03, bulge=.002))
    elif s.get('buttons'):  # a double-breasted jacket
        p.buttons('gold', s['buttons'], s.get('rows', 3), top + .13, top - .0, offset=.002, r=.0085)
    if g not in ('robe', 'open-robe', 'dress') and s.get('stand'):
        p.collar('trim' if colour.get('trim') else 'cloth', .034, .004, stands=bool(s.get('shell') and not s.get('vest')))
    if s.get('cravat'):
        if s['cravat'] in (True, 'bow'):  # a neckcloth wound round a low collar. A tie or bow tie closes the shirt's own
            p.collar('linen', .03)
        if s['cravat'] == 'tie':
            p.necktie()
        else:
            p.bow('tie' if 'tie' in colour else 'linen', .024 if s['cravat'] != True else .026, 0 if s['cravat'] != True else .1)
    if s.get('sashover'):
        p.belt('sash', top + .02, .07, .012)
    if s.get('fur'):
        if g in ('open-robe', 'tailcoat', 'greatcoat') and (g == 'open-robe' or s.get('shell')):  # it lies on the shoulders; for a coronation it is a cape
            reach, base = s['fur'] if isinstance(s['fur'], (int, float)) and s['fur'] is not True else .062, .034 if g == 'open-robe' else .026
            p.yoke('fur', reach, .02, base, lambda z: .064 + .0 * z)
        else:
            p.fur()
    if s.get('epaulettes'):
        p.epaulettes(fringe=s['epaulettes'] != 'flat')
    if s.get('hair') == 'wig':
        p.turn_hair(p.colour('hair'), brows=.0)
        p.scalp('hair', .013, low=-.03, face=.056, wave=.002)
        p.curls('hair')
    elif s.get('hair'):
        p.scalp(s['hair'].get('material', 'hair'), **{**dict(offset=.007, low=-.03, face=.056), **{k: v for k, v in s['hair'].items() if k != 'material'}})
    if s.get('beard'):
        p.beard(**s['beard'])
    if s.get('mask'):
        p.made['mask'] = s['mask']
        p.cover_mouth(s['mask'])
    if s.get('hat') and (s.get('cap') or s.get('strip')):
        p.crown()
    if s.get('hat'):
        if s['hat'] in ('platok', 'shawl'):
            hat, inside = G.headscarf(p.body, p.scarfed, p.joints['Bip01 LEye'][1])
            used = sorted({v for i, f in enumerate(p.faces) if p.part(i) == 'head' for v in f})
            p.co[used] = inside(p.co[used])
        else:
            hat = G.headwear(s['hat'], p.body)
        if s['hat'] == 'plumed' and s['avatar'].startswith('Pilot_'):  # the forehead of these two ends lower than others
            for q in hat:
                q.v = [(x, y, zz - .013) for x, y, zz in q.v]
        if s['hat'] in ('bonnet', 'mobcap', 'headwrap'):
            p.tuck_hair(hat)
        elif s['hat'] not in ('platok', 'shawl'):
            p.fit(hat)
            p.tuck_hair(hat, locks=True)
        p.pieces += hat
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
        p.crossbelts(s['straps'], .0095 if s.get('pockets') else .0055)  # over the flaps of the pockets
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
            if skirted(spec):
                lend(rb)
            p = Person(rb, spec, spec.get('size', 1024))
            if spec.get('face'):
                p.likeness(os.path.join(ROOT, 'public/images/chapters', spec['face']['image']), spec['face']['marks'],
                           spec['face'].get('strength', .8), spec['face'].get('tone'))
            p.lids()
            if spec.get('shave'):
                p.shave(float(spec['shave']))
            if spec.get('tone') and not spec.get('face'):
                p.tone(spec['tone'])
            if spec.get('eyes'):
                p.irises(spec['eyes'])
            if spec.get('age'):
                p.age(spec['age'])
            if spec.get('grey'):
                p.turn_hair(**({'color': spec['grey']} if isinstance(spec['grey'], str) else spec['grey']))
            if spec.get('head'):
                p.reshape(**spec['head'])
            dress(p)
            p.tidy()
            p.margins()
            write = p.crowd if spec.get('crowd') else p.write
            print(spec['id'], *write(os.path.join(out, spec['id'] + '.glb')), flush=True)


if __name__ == '__main__':
    main()
