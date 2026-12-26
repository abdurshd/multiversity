"""Poses of the battlefield and of the road after it, built on the packed clips the game already has.

  python3 scripts/people/field_clips.py public/people

Reads male.clips and the skeleton of c-m1.glb and writes field.clips, which src/experience/people/clips.ts adds to the men's motions.
"""
import json
import math
import os
import struct
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clips import Pose, Rig, axis, between, mul, pack, unit  # noqa: E402


def unpack(path):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[:4])[0]
    out = {}
    for name, h in json.loads(b[4:4 + n]).items():
        root = np.frombuffer(b, '<f4', h['frames'] * 3, 4 + n + h['root']).reshape(-1, 3).astype(float)
        rot = {bone: np.frombuffer(b, '<i2', count * 4, 4 + n + at).reshape(-1, 4) / 32767 for bone, count, at in h['bones']}
        out[name] = dict(fps=h['fps'], root=root, rot=rot, speed=h['speed'])
    return out


def main(folder):
    clips = unpack(f'{folder}/male.clips')
    rig = Rig(f'{folder}/c-m1.glb', f'{folder}/c-m1.glb')
    arm = lambda s: (f'Bip01 {s} UpperArm', f'Bip01 {s} Forearm', f'Bip01 {s} Hand')
    leg = lambda s: (f'Bip01 {s} Thigh', f'Bip01 {s} Calf', f'Bip01 {s} Foot')
    out = {}

    def at(name, t):
        c = clips[name]
        n = len(c['root'])
        x = (t * c['fps']) % max(n - 1, 1)
        i, k = int(x), x - int(x)
        rot = {}
        for b, q in c['rot'].items():
            a, z = q[min(i, len(q) - 1)], q[min(i + 1, len(q) - 1)]
            r = a * (1 - k) + (z if a @ z >= 0 else -z) * k
            rot[b] = r / np.linalg.norm(r)
        return Pose(rig, rot, c['root'][i] * (1 - k) + c['root'][min(i + 1, n - 1)] * k)

    def make(name, seconds, fn, loop=True, rate=12, speed=0.0):
        n = max(2, int(round(seconds * rate)))
        poses = [fn(i / n if loop else i / (n - 1)) for i in range(n)]
        if loop:
            poses.append(poses[0])
        out[name] = dict(fps=rate, root=np.array([p.root for p in poses]), rot={b: np.array([p.rot[b] for p in poses]) for b in poses[0].rot}, loop=loop, speed=speed)

    X, Y, Z = [1, 0, 0], [0, 1, 0], [0, 0, 1]
    ease = lambda u: u * u * (3 - 2 * u)
    clamp = lambda u: min(1.0, max(0.0, u))

    def prone(kick=0.0, sway=0.0):
        """Flat on the belly behind the rifle, chest raised on the elbows, legs apart."""
        p = at('idle', .4)
        face = p.world('Bip01 Head')[1]
        p.rot['Bip01'] = mul(axis(X, math.pi / 2), p.rot['Bip01'])
        p.root = np.array([0, .16, -.42 - kick * .03])
        p.lean('Bip01 Spine', X, -.2)
        p.lean('Bip01 Spine1', X, -.24)
        p.lean('Bip01 Spine2', X, -.16)
        p.lean('Bip01 Neck', X, -.34)
        for s, x in (('L', .3), ('R', -.34)):
            p.reach(leg(s), [x, .1, -1.24], [x * 2, -.2, .4])
        chest = p.world('Bip01 Neck')[0]
        muzzle = unit([.01 + sway * .02, .03 + kick * .05, 1])
        p.reach(arm('R'), [-.1, chest[1] - .02, chest[2] + .2 - kick * .06], [-1, -.75, .1])
        p.point('R', muzzle, Y)
        grip = p.world('Bip01 R Hand')[0]
        p.reach(arm('L'), grip + muzzle * .27 + np.array([.05, -.05, 0]), [.7, -1, 0])
        p.point('L', [.35, -.25, -.9], [-.5, .8, 0])
        p.aim('Bip01 Head', mul(axis(X, .06), mul(axis(Z, .12), face)))
        return p
    make('prone', 3, lambda u: prone(0, math.sin(u * math.tau)))
    make('prone-fire', .75, lambda u: prone(clamp(u / .1) if u < .1 else math.exp(-(u - .1) * 6)), loop=False, rate=20)

    def blast(u):
        """Lifted off the feet by a shell and thrown on the back."""
        p = at('idle', .4)
        k = ease(clamp(u * 1.35))
        p.rot['Bip01'] = mul(axis(Z, .35 * k), mul(axis(X, -math.pi / 2 * (k + .22 * math.sin(k * math.pi))), p.rot['Bip01']))
        fly = clamp(u / .72)
        p.root = np.array([.25 * u, .93 * (1 - fly) + .13 * fly + 1.15 * math.sin(fly * math.pi) * (1 - .25 * fly), -1.5 * ease(clamp(u * 1.1))])
        limp = math.sin(clamp(u) * math.pi)
        for s, x in (('L', 1), ('R', -1)):
            p.lean(f'Bip01 {s} Thigh', X, -.75 * limp - .12)
            p.lean(f'Bip01 {s} Thigh', Z, x * .2 * k)
            p.lean(f'Bip01 {s} Calf', X, .9 * limp + .16 * (1 if s == 'L' else 2.4) * k)
            p.lean(f'Bip01 {s} UpperArm', Z, x * (1.25 * k + .3 * limp))
        p.lean('Bip01 Neck', X, .35 * limp - .1 * k)
        return p
    make('blast', 1.15, blast, loop=False, rate=20)

    walk = clips['walk']
    span = (len(walk['root']) - 1) / walk['fps']

    def carry(u):
        """Between the poles of a stretcher: arms straight down and steady."""
        p = at('walk', u * span)
        p.root = p.root * np.array([.4, 1, .4]) - [0, .02, 0]
        p.lean('Bip01 Spine1', X, .1)
        for s, x in (('L', .29), ('R', -.29)):
            p.reach(arm(s), [x, .73, .06], [x, 0, -1])
        return p
    make('carry', span * 1.12, carry, rate=18, speed=walk['speed'] * .9)

    def trudge(u):
        """Too tired to lift the head; the rifle hangs from the hand."""
        p = at('walk', u * span)
        head = p.world('Bip01 Head')[1]
        p.lean('Bip01 Spine', X, .16)
        p.lean('Bip01 Spine1', X, .14)
        p.lean('Bip01 Neck', X, .2)
        p.aim('Bip01 Head', mul(axis(X, .42), head))
        p.reach(arm('R'), [-.27, .7, .08 + .05 * math.sin(u * math.tau)], [-1, 0, -.6])
        p.point('R', [.02, -.12, 1], Y)
        return p
    make('trudge', span * 1.35, trudge, rate=16, speed=walk['speed'] / 1.35)

    def captive(u):
        """Hands on the head."""
        p = at('walk', u * span)
        p.lean('Bip01 Neck', X, .16)
        top = p.world('Bip01 Head')[0]
        for s, x in (('L', 1), ('R', -1)):
            p.reach(arm(s), top + [x * .1, .15, -.03], [x, .1, -.35])
        return p
    make('captive', span * 1.25, captive, rate=16, speed=walk['speed'] / 1.25)

    def rest(u):
        """On the ground with the arms on the knees."""
        p = at('idle', .4)
        breath = math.sin(u * math.tau)
        p.root = np.array([0, .13, -.16])
        p.lean('Bip01 Pelvis', X, -.18)
        p.lean('Bip01 Spine', X, .3 + .015 * breath)
        p.lean('Bip01 Spine1', X, .3)
        for s, x, z in (('L', .19, .5), ('R', -.2, .56)):
            p.reach(leg(s), [x, .1, z], [x * .6, 1, .35])
            knee = p.world(f'Bip01 {s} Calf')[0]
            p.reach(arm(s), knee + [-x * .55, -.06, .13], [x * 3, -.5, -.4])
        p.lean('Bip01 Neck', X, .22 + .02 * breath)
        return p
    make('rest', 3.4, rest, rate=8)

    def heels(u):
        """On the heels, as pupils and guests sit on a carpet: shins on the ground, hands on the thighs."""
        p = at('idle', .4)
        breath = math.sin(u * math.tau)
        feet = {s: p.world(f'Bip01 {s} Foot')[1] for s in 'LR'}
        p.root = np.array([0, .27, -.1])
        p.lean('Bip01 Spine', X, .04 + .012 * breath)
        for s, x in (('L', 1), ('R', -1)):
            p.reach(leg(s), [x * .085, .07, -.25], [x * .24, -.32, 1])
            p.aim(f'Bip01 {s} Foot', mul(axis(X, 2.75), feet[s]))
            knee, hip = p.world(f'Bip01 {s} Calf')[0], p.world(f'Bip01 {s} Thigh')[0]
            p.reach(arm(s), hip * .42 + knee * .58 + np.array([0, .1, 0]), [x * 1.3, -.2, -.9])
            p.point(s, unit(knee - hip + np.array([-x * .12, -.03, 0])), Y)
        p.lean('Bip01 Neck', X, .1 + .03 * breath)
        return p
    make('heels', 3.4, heels, rate=8)

    def cross(u):
        """Cross-legged, with the hands on the knees."""
        p = at('idle', .4)
        breath = math.sin(u * math.tau)
        feet = {s: p.world(f'Bip01 {s} Foot')[1] for s in 'LR'}
        p.root = np.array([0, .13, -.1])
        p.lean('Bip01 Pelvis', X, -.1)
        p.lean('Bip01 Spine', X, .13 + .014 * breath)
        p.lean('Bip01 Spine1', X, .1)
        for s, x, z in (('L', 1, .25), ('R', -1, .13)):
            p.reach(leg(s), [-x * .17, .07, z], [x * 1, .12, .12])
            p.aim(f'Bip01 {s} Foot', mul(axis(Z, -x * 1.15), mul(axis(Y, -x * .9), feet[s])))
            knee = p.world(f'Bip01 {s} Calf')[0]
            p.reach(arm(s), knee + [-x * .05, .09, -.02], [x * 1.2, -.6, -.8])
            p.point(s, unit([x * .35, -.32, .9]), Y)
        p.lean('Bip01 Neck', X, .06 + .02 * breath)
        return p
    make('cross', 3.8, cross, rate=8)

    def lie(u):
        """On the back, one knee drawn up, a hand on the wound."""
        p = at('idle', .4)
        breath = math.sin(u * math.tau)
        p.rot['Bip01'] = mul(axis(X, -math.pi / 2), p.rot['Bip01'])
        p.root = np.array([0, .13, .0])
        p.lean('Bip01 Neck', X, .22)
        p.lean('Bip01 Head', Y, .3 + .05 * breath)
        p.reach(leg('L'), [.13, .09, .84], [.2, 1, 0])
        p.reach(leg('R'), [-.17, .1, .5], [-.35, 1, 0])
        chest = p.world('Bip01 Spine1')[0]
        p.reach(arm('L'), chest + [.02, .2 + .012 * breath, .05], [1, -.2, 0])
        p.reach(arm('R'), chest + [-.42, -.02, .24], [-1, .3, 0])
        return p
    make('lie', 2.6, lie, rate=8)

    # a wrong quaternion sign or a broken reach would throw a limb through the ground
    for name, c in out.items():
        low = min(Pose(rig, {b: q[i] for b, q in c['rot'].items()}, c['root'][i]).world(b)[0][1] for i in range(0, len(c['root']), 3) for b in ('Bip01 Head', 'Bip01 L Foot', 'Bip01 R Foot', 'Bip01 L Hand', 'Bip01 R Hand', 'Bip01 L Calf', 'Bip01 R Calf'))
        print(f'{name:11s} lowest joint {low:.2f} m')
    pack(out, f'{folder}/field.clips')


if __name__ == '__main__':
    main(sys.argv[1])
