"""Horses, camels, donkeys, sheep and dogs for the crowds, from Microsoft Rocketbox (MIT).

The library has skeletons for them but no motions, so the gaits are written here: every hoof follows a
swing and a stance, and the body rides on whichever feet are down.

    python3 animals.py <rocketbox> <models out> <clips out> [id ...]
"""
import math
import os
import sys
import tempfile

import bpy
import numpy as np
from PIL import Image

from clips import File, axis, inv, mul, pack, turn

ANIMALS = {
    'c-horse': dict(file='Horse_Brown_Saddle_01', rig='horse'),
    'c-horse-light': dict(file='Horse_LightBrown_Saddle_01', rig='horse'),
    'c-horse-dark': dict(file='Horse_Brown_Saddle_01', rig='horse', coat=(.62, .56, .52)),
    'c-horse-grey': dict(file='Horse_LightBrown_Saddle_01', rig='horse', coat=(1.0, .98, .94), pale=True),
    'c-draught': dict(file='Horse_Brown_01', rig='horse'),
    'c-camel': dict(file='Camel_TwoHump_01', rig='camel'),
    'c-donkey': dict(file='Donkey_Grey_01', rig='donkey'),
    'c-sheep': dict(file='Sheep_White_01', rig='sheep'),
    'c-dog': dict(file='Dog_GermanShepard_01', rig='dog'),
}


def build(rb, name, spec, out, tmp):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    folder = f"{rb}/Assets/Animals/{spec['file']}"
    bpy.ops.import_scene.fbx(filepath=f"{folder}/Export/{spec['file']}.fbx")
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    obj = next(o for o in bpy.data.objects if o.type == 'MESH')
    for o in list(bpy.data.objects):
        if o not in (arm, obj):
            bpy.data.objects.remove(o)
    pre = next(b.name for b in arm.data.bones if b.name.endswith('Pelvis')).split()[0]
    for b in arm.data.bones:  # vertex groups follow
        b.name = 'Bip01' if b.name == f'{pre} Pelvis' else b.name[len(pre) + 1:]
    arm.name = 'rig'
    me = obj.data
    # one picture: hide top left, reins top right
    size = 512
    atlas = np.full((size, size * 2, 3), 90, np.uint8)
    files = sorted(f for f in os.listdir(f'{folder}/Textures') if 'color' in f)
    coat = next(f for f in files if 'reins' not in f)
    t = np.asarray(Image.open(f'{folder}/Textures/{coat}').convert('RGB').resize((size, size), Image.LANCZOS)).astype(np.float32)
    if spec.get('coat'):
        grey = t.mean(2, keepdims=True)
        leather = np.zeros_like(grey)
        if spec.get('pale'):
            t = np.clip(grey * 1.25 + 50, 0, 235) * (1 - leather) + t * leather
        t = t * np.array(spec['coat'])
    atlas[:, :size] = np.clip(t, 0, 255)
    if len(files) > 1:
        reins = next(f for f in files if 'reins' in f)
        atlas[:, size:] = np.asarray(Image.open(f'{folder}/Textures/{reins}').convert('RGB').resize((size, size), Image.LANCZOS))
    Image.fromarray(atlas).save(f'{tmp}/hide.png')
    uv = me.uv_layers[0].data
    for p in me.polygons:
        strap = 'reins' in me.materials[p.material_index].name if me.materials[p.material_index] else False
        for li in p.loop_indices:
            u, v = uv[li].uv
            uv[li].uv = ((min(max(u % 1.0000001, .003), .997) + (1 if strap else 0)) / 2, v)
        p.material_index = 0
        p.use_smooth = True
    while len(me.uv_layers) > 1:
        me.uv_layers.remove(me.uv_layers[1])
    me.uv_layers[0].name = 'UVMap'
    me.uv_layers.new(name='Tint').data.foreach_set('uv', np.zeros(len(me.loops) * 2, np.float32))
    for a in list(me.color_attributes):
        me.color_attributes.remove(a)
    white = me.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='CORNER')
    white.data.foreach_set('color', np.ones(len(me.loops) * 4, np.float32))
    me.color_attributes.active_color = white
    me.materials.clear()
    mat = bpy.data.materials.new('crowd')
    mat.use_nodes = True
    nt = mat.node_tree
    tx = nt.nodes.new('ShaderNodeTexImage')
    tx.image = bpy.data.images.load(f'{tmp}/hide.png', check_existing=False)
    bsdf = nt.nodes.get('Principled BSDF')
    nt.links.new(tx.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = .72
    mat.use_backface_culling = False
    me.materials.append(mat)
    obj.modifiers.clear()
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    for k, goal in enumerate((3400, 900)):
        o = obj.copy()
        o.data = me.copy()
        o.name = o.data.name = f'level{k}'
        bpy.context.scene.collection.objects.link(o)
        d = o.modifiers.new('Decimate', 'DECIMATE')
        d.ratio = min(1, goal / tris)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.select_all(action='DESELECT')
        o.select_set(True)
        bpy.ops.object.modifier_apply(modifier='Decimate')
        m = o.modifiers.new('Armature', 'ARMATURE')
        m.object = arm
    bpy.data.objects.remove(obj)
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    path = f'{out}/{name}.glb'
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_animations=False, export_yup=True, export_skins=True,
                              export_morph=False, export_tangents=False, export_vertex_color='ACTIVE', export_all_influences=False)
    return path


# ─── Gaits ─────────────────────────────────────────────────────────────────
FORE = ('UpperArm', 'Forearm', 'Hand', 'Finger0')
HIND = ('Thigh', 'Calf', 'Foot', 'Toe0')


class Skeleton:
    def __init__(self, path):
        f = File(path)
        self.parent = f.parent
        self.rot = {n: np.array(x.get('rotation', [0, 0, 0, 1]), float) for n, x in f.nodes.items()}
        self.at = {n: np.array(x.get('translation', [0, 0, 0]), float) for n, x in f.nodes.items()}
        self.size = {n: np.array(x.get('scale', [1, 1, 1]), float)[0] for n, x in f.nodes.items()}
        self.bones = [n for n in f.nodes if n == 'Bip01' or self.descends(n)]
        self.order = sorted(self.bones, key=self.depth)
        self.rest = {n: self.world(n) for n in f.nodes}

    def descends(self, n):
        while n in self.parent:
            n = self.parent[n]
            if n == 'Bip01':
                return True
        return False

    def depth(self, n):
        return 0 if n not in self.parent else 1 + self.depth(self.parent[n])

    def world(self, n, rot=None, root=None):
        r = (rot or self.rot)[n] if n in self.bones or not rot else self.rot[n]
        t = root if root is not None and n == 'Bip01' else self.at[n]
        if n not in self.parent:
            return t, r, self.size[n]
        p, q, s = self.world(self.parent[n], rot, root)
        return p + turn(q, t * s), mul(q, r), s * self.size[n]

    def pose(self, swing, body, lift, floor=True):
        """swing: bone name to its bend about the left-right axis, added to all it inherits. body: whole-body pitch."""
        spin, rot = {}, {}
        for n in self.order:
            up = self.parent.get(n)
            a = (spin.get(up, 0.0) if n != 'Bip01' else body) + swing.get(n, 0.0)
            spin[n] = a
            want = mul(axis([1, 0, 0], a), self.rest[n][1])
            above = mul(axis([1, 0, 0], spin.get(up, 0.0) if n != 'Bip01' else 0.0), self.rest[up][1]) if up else np.array([0, 0, 0, 1.0])
            rot[n] = mul(inv(above), want)
        toes = [f'{s} {n}' for s in 'LR' for n in (FORE[3], HIND[3])]
        toes = [t for t in toes if t in self.rest]
        drop = min(self.world(t, rot)[0][1] - self.rest[t][0][1] for t in toes) if floor else 0
        p, q, s = self.world(self.parent['Bip01']) if 'Bip01' in self.parent else (np.zeros(3), np.array([0, 0, 0, 1.0]), 1)
        root = self.rest['Bip01'][0] + np.array([0, lift - drop, 0])
        return rot, turn(inv(q), root - p) / s


def leg(names, side, u, reach, duty, fold):
    """u: place in the stride. The foot is on the ground for `duty` of it, moving steadily back, then folds and swings forward."""
    u %= 1
    if u < duty:
        k = u / duty
        a, bend = -reach + 2 * reach * k, 0.0
    else:
        k = (u - duty) / (1 - duty)
        s = k * k * (3 - 2 * k)
        a, bend = reach - 2 * reach * s, math.sin(math.pi * min(k * 1.12, 1)) ** 1.2
    top, mid, low, foot = (f'{side} {n}' for n in names)
    if names is FORE:  # the knee folds the cannon back under the body
        return {top: a * .75, mid: a * .25 - bend * fold * .45, low: bend * fold * 1.25, foot: bend * fold * .7 + max(0, a) * .35}
    # stifle forward, hock back
    return {top: a * .85 - bend * fold * .55, mid: bend * fold * .75, low: a * .15 - bend * fold * .35, foot: bend * fold * .75 + max(0, a) * .35}


def motion(sk, seconds, frames, footfall, reach, duty, fold, rock=0.0, bob=0.0, neck=0.0, tail=0.0, hang=0.0, spring=0.0):
    rots, roots = [], []
    for i in range(frames):
        u = i / (frames - 1)
        w = 2 * math.pi * u
        swing = {}
        for (names, side), at in zip(((HIND, 'L'), (FORE, 'L'), (HIND, 'R'), (FORE, 'R')), footfall):
            for k, v in leg(names, side, u - at, reach * (1.0 if names is HIND else 1.06), duty, fold).items():
                swing[k] = swing.get(k, 0) + v
        beat = 1 if rock else 2
        pitch = rock * math.sin(w + 1.0)
        swing['Neck1'] = neck * math.sin(w * beat + .4) - pitch * .5 + hang
        swing['Head'] = -neck * .6 * math.sin(w * beat + .1) - hang * .4
        if 'Tail' in sk.rest:
            swing['Tail'] = -tail + .08 * math.sin(w * beat)
        for side in 'LR':  # legs hang from the body, not from its rocking
            for names in (FORE, HIND):
                swing[f'{side} {names[0]}'] -= pitch * .8
        # a trot springs from one diagonal pair of legs to the other, clear of the ground in between
        float_ = spring * max(0, math.cos(2 * w - 4 * math.pi * (duty + .5) / 2)) ** 3
        r, t = sk.pose(swing, pitch, bob * max(0, math.sin(w + 2.2)) if rock else float_)
        rots.append(r)
        roots.append(t)
    rot = {b: np.array([r[b] for r in rots]) for b in sk.bones}
    # the hoof on the ground sets the speed
    toe = f'L {FORE[3]}' if f'L {FORE[3]}' in sk.rest else 'L Hand'
    z = np.array([sk.world(toe, r, t)[0][2] for r, t in zip(rots, roots)])
    down = np.array([((i / (frames - 1)) - footfall[1]) % 1 < duty * .9 for i in range(frames)])
    steps = np.diff(z)
    speed = -np.median(steps[down[:-1] & down[1:]]) * (frames - 1) / seconds
    return dict(fps=(frames - 1) / seconds, root=np.array(roots), rot=rot, speed=max(speed, 0))


def standing(sk, graze=False, droop=.95):
    rots, roots = [], []
    n = 61
    for i in range(n):
        w = 2 * math.pi * i / (n - 1)
        dip = (1.2 + .06 * math.sin(w * 3)) if graze else .06 * math.sin(w) + .05 * math.sin(2 * w + 1)
        swing = {'Neck1': dip * .75, 'Neck': dip * .35 if graze else 0, 'Head': dip * .2 + .05 * math.sin(2 * w), 'Tail': -droop + .12 * math.sin(w * 4) * (math.sin(w) > 0), 'Spine1': .006 * math.sin(3 * w)}
        r, t = sk.pose({k: v for k, v in swing.items() if k in sk.rest}, 0, 0, False)
        rots.append(r)
        roots.append(t)
    return dict(fps=10, root=np.array(roots), rot={b: np.array([r[b] for r in rots]) for b in sk.bones}, speed=0)


def once(sk, seconds, frames, fn):
    """A motion that plays through one time. fn(k) gives the bends, the pitch and the roll of the body."""
    rots, roots = [], []
    for i in range(frames):
        swing, pitch, roll, sink = fn(i / (frames - 1))
        r, t = sk.pose({k: v for k, v in swing.items() if k in sk.rest}, pitch, 0, roll == 0)
        if roll:
            up = sk.parent['Bip01']
            above = sk.rest[up][1]
            r['Bip01'] = mul(inv(above), mul(axis([0, 0, 1], roll), mul(above, r['Bip01'])))
            p, q, s = sk.world(up)
            t = t + turn(inv(q), np.array([roll * .35, -sink, 0])) / s
        rots.append(r)
        roots.append(t)
    return dict(fps=(frames - 1) / seconds, root=np.array(roots), rot={b: np.array([r[b] for r in rots]) for b in sk.bones}, speed=0, loop=False)


def rearing(k):
    """Up on the hind legs with the forelegs pawing, and down again."""
    up = math.sin(math.pi * k) ** .8 if 0 < k < 1 else 0.0
    pitch = -.72 * up
    paw = .35 * math.sin(k * 26) * up
    swing = {'Neck1': .42 * up, 'Head': .3 * up, 'Tail': -.3 - .5 * up}
    for side, s in (('L', 1), ('R', -1)):
        swing[f'{side} Thigh'] = -pitch * .72
        swing[f'{side} Calf'] = -.18 * up
        swing[f'{side} Foot'] = pitch * -.42
        swing[f'{side} UpperArm'] = -(.35 + s * paw) * up
        swing[f'{side} Forearm'] = -.55 * up
        swing[f'{side} Hand'] = (1.25 + s * paw) * up
        swing[f'{side} Finger0'] = .7 * up
    return swing, pitch, 0, 0


def tumbling(k):
    """The forelegs give way, then the horse rolls onto its side and stays there."""
    kneel = min(1, k / .4)
    roll = max(0, min(1, (k - .3) / .6))
    roll = roll * roll * (3 - 2 * roll)
    swing = {'Neck1': .25 * kneel + .25 * roll, 'Head': -.2 * roll, 'Tail': -.4}
    for side in 'LR':
        near = 1 if side == 'L' else .7
        swing.update({f'{side} UpperArm': -.5 * kneel * near, f'{side} Forearm': -.4 * kneel, f'{side} Hand': 1.3 * kneel * (1 - .45 * roll), f'{side} Finger0': .6 * kneel,
                      f'{side} Thigh': -.35 * roll * near, f'{side} Calf': .5 * roll, f'{side} Foot': -.2 * roll})
    return swing, .28 * math.sin(math.pi * min(1, k * 1.2)), 1.45 * roll + (1e-6 if k > .3 else 0), .98 * roll


def gaits(path, rig):
    sk = Skeleton(path)
    small = rig in ('sheep', 'dog')
    walk = (0, .25, .5, .75) if rig != 'camel' else (0, .08, .5, .58)  # a camel moves both legs of a side together
    out = {
        'idle': standing(sk, droop=.2 if rig == 'dog' else .95), 'crouch': standing(sk, True),
        'walk': motion(sk, .8 if small else 1.1, 25, walk, .36 if rig != 'camel' else .4, .62, .8, neck=.045, tail=.2 if rig == 'dog' else .9),
    }
    if rig != 'sheep':
        out['run'] = motion(sk, .45 if small else .62, 19, (0, .5, .14, .64), .62, .3, 1.25, rock=.1, bob=.12, neck=.1, tail=.35)
        out['charge'] = out['run']
    if rig == 'horse':
        out['trot'] = motion(sk, .72, 23, (0, .5, .5, 0), .46, .42, 1.0, neck=.03, tail=.6, spring=.07)
        out['rear'] = once(sk, 1.7, 29, rearing)
        out['tumble'] = once(sk, 1.1, 21, tumbling)
    return out


def main():
    rb, out, clips, *only = sys.argv[1:]
    os.makedirs(out, exist_ok=True)
    rigs = {}
    with tempfile.TemporaryDirectory() as tmp:
        for name, spec in ANIMALS.items():
            if only and name not in only:
                continue
            path = build(rb, name, spec, out, tmp)
            rigs.setdefault(spec['rig'], path)
            print(name)
    for rig, path in rigs.items():
        g = gaits(path, rig)
        print(rig, {k: round(float(v['speed']), 2) for k, v in g.items()})
        pack(g, f'{clips}/{rig}.clips')


if __name__ == '__main__':
    main()
