"""Packs the Rocketbox motion clips the game uses, and adds the soldiers' ones it does not have.

  python3 scripts/people/clips.py <rocketbox checkout> <an exported person.glb> <output folder>

The result is one file per sex: a JSON header followed by 16 bit rotations. src/experience/people/clips.ts reads it.
"""
import json
import math
import os
import struct
import sys
import tempfile

import numpy as np

M = {
    'idle': ('m_idle_neutral_01', 10), 'breathe': ('m_idle_breathe_01', 10), 'look': ('m_idle_look_around_01', 10), 'wait': ('m_idle_waiting_01', 10),
    'walk': ('m_walk_neutral_01', 20), 'stroll': ('m_walk_stroll_01', 20), 'run': ('m_run_neutral_01', 24),
    'talk': ('m_gestic_talk_neutral_01', 12), 'talk2': ('m_gestic_talk_relaxed_01', 12), 'argue': ('m_gestic_talk_angry_01', 12), 'urge': ('m_gestic_talk_excited_01', 12),
    'listen': ('m_gestic_listen_neutral_01', 10), 'nod': ('m_gestic_listen_accept_01', 12), 'think': ('m_gestic_thoughtful_01', 10), 'present': ('m_gestic_presentation_left_01', 12),
    'cheer': ('m_cheer_01', 14), 'clap': ('m_claphands_01', 14), 'crouch': ('m_crouch_idle', 10),
    'sit': ('m_sit_chair_idle_neutral_01', 10), 'desk': ('m_sit_table_idle_neutral_01', 10),
}
F = {k: ('f' + v[0][1:], v[1]) for k, v in M.items()}
LONGEST = 9.0   # seconds kept of the long idle takes
SKIP = ('Nub', 'Eye', 'Mouth', 'Lip', 'lip', 'Cheek', 'Nose', 'Masseter', 'Caninus', 'brow', 'Tongue', 'Finger02', 'Finger12', 'Finger22', 'Finger32', 'Finger42', 'Footsteps')


# ─── quaternions, (x, y, z, w) ─────────────────────────────────────────────
def mul(a, b):
    ax, ay, az, aw = np.moveaxis(np.asarray(a, float), -1, 0)
    bx, by, bz, bw = np.moveaxis(np.asarray(b, float), -1, 0)
    return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx,
                     aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)


def inv(q):
    return np.asarray(q) * np.array([-1, -1, -1, 1])


def turn(q, v):
    v4 = np.append(np.asarray(v, float), 0)
    return mul(mul(q, v4), inv(q))[:3]


def unit(v):
    v = np.asarray(v, float)
    return v / max(np.linalg.norm(v), 1e-9)


def axis(v, a):
    return np.append(unit(v) * math.sin(a / 2), math.cos(a / 2))


def between(a, b):
    a, b = unit(a), unit(b)
    c = float(a @ b)
    if c < -.99999:
        o = unit(np.cross(a, [1, 0, 0]) if abs(a[0]) < .9 else np.cross(a, [0, 1, 0]))
        return np.append(o, 0)
    q = np.append(np.cross(a, b), 1 + c)
    return q / np.linalg.norm(q)


def frame(a, b):
    """Rotation matrix whose columns are a, b made square to a, and their cross product."""
    a = unit(a)
    b = unit(np.asarray(b, float) - a * (np.asarray(b, float) @ a))
    return np.stack([a, b, np.cross(a, b)], 1)


def from_matrix(m):
    t = np.trace(m)
    if t > 0:
        s = math.sqrt(t + 1) * 2
        return np.array([(m[2, 1] - m[1, 2]) / s, (m[0, 2] - m[2, 0]) / s, (m[1, 0] - m[0, 1]) / s, s / 4])
    i = int(np.argmax(np.diag(m)))
    j, k = (i + 1) % 3, (i + 2) % 3
    s = math.sqrt(max(1 + m[i, i] - m[j, j] - m[k, k], 1e-9)) * 2
    q = np.zeros(4)
    q[i], q[3], q[j], q[k] = s / 4, (m[k, j] - m[j, k]) / s, (m[j, i] + m[i, j]) / s, (m[k, i] + m[i, k]) / s
    return q


# ─── glTF ──────────────────────────────────────────────────────────────────
class File:
    def __init__(self, path):
        b = open(path, 'rb').read()
        n = struct.unpack('<I', b[12:16])[0]
        self.g, self.b, self.o = json.loads(b[20:20 + n]), b, 20 + n + 8
        self.nodes = {x['name']: x for x in self.g['nodes']}
        self.parent = {self.g['nodes'][c]['name']: x['name'] for x in self.g['nodes'] for c in x.get('children', [])}

    def read(self, i):
        a = self.g['accessors'][i]
        v = self.g['bufferViews'][a['bufferView']]
        k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        return np.frombuffer(self.b, '<f4', a['count'] * k, self.o + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)

    def tracks(self):
        a = self.g['animations'][0]
        out = {}
        for c in a['channels']:
            out[self.g['nodes'][c['target']['node']]['name'], c['target']['path']] = self.read(a['samplers'][c['sampler']]['output']).astype(float)
        return out


def export(files, out):
    import bpy
    for name, f in files.items():
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.fbx(filepath=f)
        for o in list(bpy.data.objects):
            if o.type != 'ARMATURE':
                bpy.data.objects.remove(o)
        s = bpy.context.scene
        s.frame_start, s.frame_end = 1, int(max(a.frame_range[1] for a in bpy.data.actions))
        bpy.ops.export_scene.gltf(filepath=f'{out}/{name}.glb', export_format='GLB', export_animations=True, export_animation_mode='SCENE',
                                  export_force_sampling=True, export_frame_step=1, export_optimize_animation_size=False, export_yup=True)


class Pose:
    """One frame of the skeleton that can be bent with targets given in metres: x left, y up, z forward."""

    def __init__(self, rig, rot, root):
        self.rig, self.rot, self.root = rig, {k: v.copy() for k, v in rot.items()}, np.array(root, float)

    def world(self, name):
        if name == 'Bip01':
            return self.root, self.rot['Bip01']
        p, q = self.world(self.rig.parent[name])
        return p + turn(q, self.rig.offset[name]) * .01, mul(q, self.rot[name])

    def aim(self, name, q):
        """Set a bone's rotation in figure space."""
        self.rot[name] = mul(inv(self.world(self.rig.parent[name])[1]), q)

    def lean(self, name, ax, a):
        self.aim(name, mul(axis(ax, a), self.world(name)[1]))

    def reach(self, bones, target, hint):
        """Two bone reach: bones = (upper, lower, end)."""
        a, b, c = bones
        s = self.world(a)[0]
        e, h = self.world(b)[0], self.world(c)[0]
        l1, l2 = np.linalg.norm(e - s), np.linalg.norm(h - e)
        d = np.asarray(target, float) - s
        n = min(max(np.linalg.norm(d), abs(l1 - l2) + .01), (l1 + l2) * .995)
        d = unit(d)
        x = (l1 ** 2 - l2 ** 2 + n * n) / (2 * n)
        side = unit(np.asarray(hint, float) - d * (np.asarray(hint, float) @ d))
        elbow = s + d * x + side * math.sqrt(max(l1 ** 2 - x * x, 0))
        self.aim(a, mul(between(e - s, elbow - s), self.world(a)[1]))
        e, h = self.world(b)[0], self.world(c)[0]
        self.aim(b, mul(between(h - e, s + d * n - e), self.world(b)[1]))

    def point(self, side, along, up):
        """Turn the hand so that the thing it carries points along, with its upper edge up."""
        a, u = self.rig.carry[side]
        self.aim(f'Bip01 {side} Hand', from_matrix(frame(along, up) @ frame(a, u).T))


class Rig:
    def __init__(self, clip, person):
        f, p = File(clip), File(person)
        self.offset = {k: np.array(v.get('translation', (0, 0, 0))) for k, v in p.nodes.items()}
        self.parent = {k: v for k, v in p.parent.items()}
        rest = Pose(self, {k: np.array(v.get('rotation', (0, 0, 0, 1)), float) for k, v in p.nodes.items()}, p.nodes['Bip01'].get('translation', (0, 0, 0)))
        self.carry = {}
        for s in 'LR':
            e, (h, q) = rest.world(f'Bip01 {s} Forearm')[0], rest.world(f'Bip01 {s} Hand')
            self.carry[s] = turn(inv(q), unit(e - h)), turn(inv(q), np.array([0, 0, 1.0]))


def soldiers(rig, clips):
    """Drill and fighting, posed on top of the walking, running and standing clips."""
    fps = 14
    out = {}
    arm = lambda s: (f'Bip01 {s} UpperArm', f'Bip01 {s} Forearm', f'Bip01 {s} Hand')
    leg = lambda s: (f'Bip01 {s} Thigh', f'Bip01 {s} Calf', f'Bip01 {s} Foot')

    def at(name, t, still=False):
        c = clips[name]
        n = len(c['root'])
        x = (t * c['fps']) % max(n - 1, 1)
        i = int(x)
        k = x - i
        rot = {}
        for b, q in c['rot'].items():
            a, z = q[min(i, len(q) - 1)], q[min(i + 1, len(q) - 1)]
            if a @ z < 0:
                z = -z
            r = a * (1 - k) + z * k
            rot[b] = r / np.linalg.norm(r)
        root = c['root'][i] * (1 - k) + c['root'][min(i + 1, n - 1)] * k
        return Pose(rig, rot, root)

    def make(name, seconds, fn, loop=True, rate=fps):
        n = max(2, int(round(seconds * rate)))
        poses = [fn(i / n * seconds if loop else i / (n - 1) * seconds, i / n if loop else i / (n - 1)) for i in range(n)]
        if loop:
            poses.append(poses[0])
        out[name] = dict(fps=rate, root=np.array([p.root for p in poses]), rot={b: np.array([p.rot[b] for p in poses]) for b in poses[0].rot}, loop=loop, speed=0)

    def level(p, drop=0.0, kick=0.0, yaw=-.5):
        """Bring the weapon to the shoulder."""
        p.rot['Bip01'] = mul(axis([0, 1, 0], yaw), p.rot['Bip01'])
        p.lean('Bip01 Spine1', [1, 0, 0], .1 - kick * .22)
        muzzle = unit([.02, .015 + kick * .16, 1])
        grip = np.array([-.115, 1.405 - drop, .27 - kick * .07])
        p.reach(arm('R'), grip, [-1, -.45, -.1])
        p.point('R', muzzle, [0, 1, 0])
        grip = p.world('Bip01 R Hand')[0]
        p.reach(arm('L'), grip + muzzle * .24 + np.array([.045, -.055, 0]), [.5, -1, 0])
        p.point('L', [.35, -.25, -.9], [-.5, .8, 0])
        p.aim('Bip01 Head', mul(axis([0, 1, 0], -yaw * .85), mul(axis([0, 0, 1], .12), p.world('Bip01 Head')[1])))
        return p

    make('aim', 3, lambda t, u: level(at('idle', .4), .004 * math.sin(u * 6.28)))
    make('fire', .75, lambda t, u: level(at('idle', .4), 0, max(0, 1 - abs(u - .1) / .1) if u < .1 else math.exp(-(u - .1) * 6)), loop=False, rate=20)

    def reload(t, u):
        p = at('idle', .4)
        p.lean('Bip01 Neck', [1, 0, 0], .3)
        p.reach(arm('R'), [-.02, .93, .27], [-1, -.3, -.2])
        p.point('R', [.06, 1, .1], [0, 0, 1])
        push = .5 - .5 * math.cos(u * 6.28 * 3)
        p.reach(arm('L'), [.02, 1.26 + .27 * push, .31], [1, -.4, 0])
        p.point('L', [-.3, .8, .4], [0, 0, 1])
        return p
    make('reload', 3.4, reload)

    def march(t, u):
        p = at('walk', t)
        p.reach(arm('R'), [-.185, .97, .2], [-1, -.4, -.5])
        p.point('R', [-.03, .93, -.36], [0, .36, .93])
        return p
    w = clips['walk']
    span = (len(w['root']) - 1) / w['fps']
    make('march', span, march, rate=20)
    out['march']['speed'] = w['speed']

    def charge(t, u):
        p = at('run', t)
        z = p.world('Bip01 Pelvis')[0]
        g = np.array([-.2, z[1] + .16, .1 + .02 * math.sin(u * 12.56)])
        muzzle = unit([.1, .1, 1])
        p.reach(arm('R'), g, [-1, -.2, -.6])
        p.point('R', muzzle, [0, 1, 0])
        p.reach(arm('L'), p.world('Bip01 R Hand')[0] + muzzle * .3 + np.array([.05, -.05, 0]), [1, -.6, 0])
        p.point('L', [.4, -.2, -.9], [-.5, .8, 0])
        return p
    r = clips['run']
    span = (len(r['root']) - 1) / r['fps']
    make('charge', span, charge, rate=24)
    out['charge']['speed'] = r['speed']

    def thrust(t, u):
        p = at('idle', .4)
        k = max(0, math.sin(u * 6.28)) ** 2
        p.rot['Bip01'] = mul(axis([0, 1, 0], -.5), p.rot['Bip01'])
        p.root = p.root + [0, -.06 - .05 * k, .14 * k]
        for s, x, zz in (('L', .16, .34), ('R', -.18, -.26)):
            p.reach(leg(s), [x, .1, zz], [0, 0, 1])
        p.lean('Bip01 Spine', [1, 0, 0], .12 + .2 * k)
        muzzle = unit([.06, .08, 1])
        p.reach(arm('R'), [-.17, 1.02 + .08 * k, .02 + .42 * k], [-1, -.3, -.6])
        p.point('R', muzzle, [0, 1, 0])
        p.reach(arm('L'), p.world('Bip01 R Hand')[0] + muzzle * .3 + np.array([.05, -.05, 0]), [1, -.6, 0])
        p.point('L', [.4, -.2, -.9], [-.5, .8, 0])
        return p
    make('thrust', 1.3, thrust)

    def slash(t, u):
        p = at('idle', .4)
        k = .5 - .5 * math.cos(u * 6.28)              # 0 raised, 1 down
        k = k ** 1.6
        p.rot['Bip01'] = mul(axis([0, 1, 0], -.3 + .5 * k), p.rot['Bip01'])
        p.root = p.root + [0, -.05, 0]
        for s, x, zz in (('L', .18, .3), ('R', -.2, -.24)):
            p.reach(leg(s), [x, .1, zz], [0, 0, 1])
        p.lean('Bip01 Spine1', [1, 0, 0], .05 + .3 * k)
        hand = np.array([-.36, 1.78, .02]) * (1 - k) + np.array([.06, 1.08, .5]) * k
        p.reach(arm('R'), hand, [-1, 0, -.3])
        p.point('R', -unit([-.1 + .5 * k, 1 - 1.15 * k, -.5 + 1.5 * k]), [0, .3 + .7 * k, 1 - k])
        p.reach(arm('L'), [.3, 1.18, .3], [1, -.5, -.3])
        return p
    make('slash', 1.25, slash)

    def draw(t, u):
        p = at('idle', .4)
        pull = float(np.clip(u / .45, 0, 1)) if u < .8 else 0
        pull = pull * pull * (3 - 2 * pull)
        p.rot['Bip01'] = mul(axis([0, 1, 0], -1.1), p.rot['Bip01'])
        up = .12
        p.reach(arm('L'), [.1, 1.5 + up, .6], [.4, -1, 0])
        p.point('L', [.06, .97, -.16], [0, .2, 1])
        p.reach(arm('R'), np.array([.03, 1.47 + up * .8, .5]) * (1 - pull) + np.array([-.12, 1.47, .06]) * pull, [-1, .1, -.6])
        p.aim('Bip01 Head', mul(axis([0, 1, 0], 1.0), p.world('Bip01 Head')[1]))
        return p
    make('draw', 2.6, draw)

    def ride(gait, sword):
        def f(t, u):
            p = at('idle', .4)
            b = math.sin(u * 6.28) * gait
            p.root = np.array([0, p.root[1], 0]) + [0, .03 * b, 0]
            p.lean('Bip01 Spine', [1, 0, 0], .1 * gait + .05 * b * gait)
            h = p.world('Bip01 Pelvis')[0]
            for s, x in (('L', 1), ('R', -1)):
                p.reach(leg(s), h + [x * .37, -.66, .1], [x * .55, .1, 1])
                p.aim(f'Bip01 {s} Foot', mul(axis([1, 0, 0], -.5), p.world(f'Bip01 {s} Foot')[1]))
            p.reach(arm('L'), h + [.05, .24 + .02 * b, .34], [1, -.4, -.5])
            if sword:
                hand = h + np.array([-.34, .82 + .05 * b, .16])
                p.reach(arm('R'), hand, [-1, -.2, -.5])
                p.point('R', [-.1, -.75, -.66], [0, -.66, .75])
            else:
                p.reach(arm('R'), h + [-.1, .23 + .02 * b, .32], [-1, -.4, -.5])
                p.point('R', [.12, -.97, -.1], [0, 0, 1])
            return p
        return f
    make('ride', 1.1, ride(.35, False))
    make('ride-charge', .62, ride(1.0, True), rate=20)

    def fall(back):
        def f(t, u):
            p = at('idle', .4)
            k = float(np.clip(u / .75, 0, 1)) ** 2
            a = k * (1.5 if not back else -1.48)
            y = p.root[1]
            for s in 'LR':
                bend = math.sin(math.pi * min(u / .7, 1)) * .7
                p.lean(f'Bip01 {s} Thigh', [1, 0, 0], -bend * .8)
                p.lean(f'Bip01 {s} Calf', [1, 0, 0], bend)
                p.lean(f'Bip01 {s} UpperArm', [0, 0, 1], (1 if s == 'L' else -1) * k * .9)
            p.rot['Bip01'] = mul(axis([1, 0, 0], a), p.rot['Bip01'])
            p.root = np.array([0, y * math.cos(a) * (1 - k * .0) + .13 * k, y * math.sin(a) * .55])
            return p
        return f
    make('fall', 1.15, fall(True), loop=False, rate=16)
    make('fall2', 1.05, fall(False), loop=False, rate=16)

    def kneel(t, u):
        p = at('idle', .4)
        p.root = p.root - [0, .43, 0]
        p.reach(leg('L'), [.12, .1, .3], [.1, .2, 1])
        p.reach(leg('R'), [-.14, .12, -.38], [0, -1, .6])
        q = level(p, .43, 0, -.25)
        q.reach(leg('L'), [.12, .1, .3], [.1, .2, 1])
        q.reach(leg('R'), [-.14, .12, -.38], [0, -1, .6])
        return q
    make('kneel', 3, kneel)
    return out


def pack(clips, path):
    head, blob = {}, bytearray()

    def put(a, kind):
        a = np.ascontiguousarray(a.astype(kind))
        while len(blob) % a.itemsize:
            blob.append(0)
        o = len(blob)
        blob.extend(a.tobytes())
        return o
    for name, c in clips.items():
        bones = []
        for b, q in c['rot'].items():
            q = q / np.linalg.norm(q, axis=1, keepdims=True)
            for i in range(1, len(q)):
                if q[i] @ q[i - 1] < 0:
                    q[i] = -q[i]
            still = np.abs(q - q[0]).max() < .004
            if still:
                q = q[:1]
            bones.append([b, len(q), put(np.round(q * 32767), '<i2')])
        head[name] = dict(fps=c['fps'], frames=len(c['root']), loop=c.get('loop', True), speed=round(float(c['speed']), 3), root=put(c['root'], '<f4'), bones=bones)
    j = json.dumps(head, separators=(',', ':')).encode()
    j += b' ' * (-len(j) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<I', len(j)) + j + bytes(blob))
    print(path, len(clips), 'clips', os.path.getsize(path) // 1024, 'KB')


def main():
    rb, person, out = sys.argv[1:4]
    os.makedirs(out, exist_ok=True)
    root = f'{rb}/Assets/Animations'
    cache = os.environ.get('CLIP_CACHE') or tempfile.mkdtemp()
    os.makedirs(cache, exist_ok=True)
    wanted = {}
    for t in (M, F):
        for name, _ in t.values():
            for d in ('all_animations_max_motextr_static', 'all_animations_max_motextr_xy', 'all_animations_max_motextr_xyz'):
                if os.path.exists(f'{root}/{d}/{name}.max.fbx') and not os.path.exists(f'{cache}/{name}.glb'):
                    wanted.setdefault(name, f'{root}/{d}/{name}.max.fbx')
    export(wanted, cache)
    for sex, table in (('male', M), ('female', F)):
        clips = {}
        for key, (name, fps) in table.items():
            f = File(f'{cache}/{name}.glb')
            t = f.tracks()
            pos = t['Bip01', 'translation']
            n = len(pos)
            travel = pos[-1] - pos[0]
            speed = math.hypot(travel[0], travel[2]) / max((n - 1) / 30, .1)
            moving = key in ('walk', 'stroll', 'run')
            n = min(n, int(LONGEST * 30) + 1)
            count = max(2, int(round((n - 1) / 30 * fps)) + 1)
            at = np.linspace(0, n - 1, count)
            lo = np.floor(at).astype(int)
            hi = np.minimum(lo + 1, n - 1)
            k = (at - lo)[:, None]
            root_ = pos[lo] * (1 - k) + pos[hi] * k
            steady = np.linspace(0, 1, count)[:, None] * (travel if moving else 0)
            root_ = root_ - steady
            root_[:, [0, 2]] -= root_[:1, [0, 2]] if moving else pos[0][[0, 2]]
            rot = {}
            for (b, path), v in t.items():
                if path != 'rotation' or any(s in b for s in SKIP) or 'Bip01' not in b:
                    continue
                a, z = v[lo], v[hi].copy()
                z[(a * z).sum(1) < 0] *= -1
                q = a * (1 - k) + z * k
                rot[b] = q / np.linalg.norm(q, axis=1, keepdims=True)
            if n < len(pos) or not moving:  # ease the end back into the start so the loop does not jump
                m = min(int(fps * 1.0), count // 3)
                for i in range(m):
                    w = (i + 1) / m
                    w = w * w * (3 - 2 * w)
                    j = count - m + i
                    for q in rot.values():
                        e = q[0] if q[j] @ q[0] >= 0 else -q[0]
                        q[j] = q[j] * (1 - w) + e * w
                        q[j] /= np.linalg.norm(q[j])
                    root_[j] = root_[j] * (1 - w) + root_[0] * w
            clips[key] = dict(fps=fps, root=root_, rot=rot, speed=speed if moving else 0)
        if sex == 'male':
            rig = Rig(f'{cache}/{table["idle"][0]}.glb', person)
            clips.update(soldiers(rig, clips))
        pack(clips, f'{out}/{sex}.clips')


if __name__ == '__main__':
    main()
