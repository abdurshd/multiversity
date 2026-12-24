import { useCallback, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { Vec3 } from '../../types';
import type { ClipName } from '../../people/clips';
import { gaitFor, resting, SADDLE } from '../../people/casting';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { Extra, Notable } from '../../people/Figures';

export type Person = 'franklin' | 'jefferson' | 'washington' | 'king' | 'louis' | 'british' | 'continental' | 'french' | 'delegate';
type Gesture = 'listen' | 'offer' | 'read' | 'sign' | 'warm' | 'yield' | 'guard';

const METRE = 2.28;
const named: Partial<Record<Person, string>> = { franklin: 'franklin', jefferson: 'jefferson', washington: 'washington', king: 'king-george', louis: 'louis' };
const troops: Partial<Record<Person, string>> = { british: '#b8343c', continental: '#46628a', french: '#e2dcc6' };
const motions: Record<Gesture, ClipName> = { listen: 'listen', offer: 'present', read: 'think', sign: 'desk', warm: 'wait', yield: 'present', guard: 'breathe' };

export function Actor({ role, at, yaw = 0, gesture = 'listen', seated = false }: {
    role: Person; at: Vec3; yaw?: number; gesture?: Gesture; seated?: boolean;
}) {
    const clip = seated ? gesture === 'sign' || gesture === 'read' ? 'desk' : 'sit' : gesture === 'sign' ? 'think' : motions[gesture];
    const model = named[role];
    if (model) return <Notable model={model} at={at} facing={yaw} metre={METRE} clip={clip} talking={gesture === 'offer'} />;
    return <Extra kind={troops[role] ? 'musketeer' : 'colonial-gent'} at={at} facing={yaw} metre={METRE} clip={clip} tint={troops[role] ?? '#5c7060'} />;
}

export function Formation({ role, at, yaw = 0, march = false, count = 8, columns = 4, seated = false }: {
    role: Person; at: Vec3; yaw?: number; march?: boolean; count?: number; columns?: number; seated?: boolean;
}) {
    const members = useMemo(() => Array.from({ length: count }, (_, i): Member => ({
        kind: troops[role] ? 'musketeer' : 'colonial-gent', facing: (i % 3 - 1) * .07, size: .97 + (i % 4) * .02,
        position: [(i % columns - (columns - 1) / 2) * 2.4, 0, Math.floor(i / columns) * -2.5],
        tint: troops[role] ?? ['#5c7060', '#8a6650', '#5d6780'][i % 3],
        clip: seated ? 'sit' : march ? 'march' : resting(i, Boolean(troops[role])), phase: march ? 0 : i * 2.1 % 9,
    })), [columns, count, march, role, seated]);
    const step = useCallback((live: Live[], time: number) => {
        // the column keeps coming: each file covers one interval, then the next rank takes its place
        const speed = METRE * .95, gone = time * speed % 2.5;
        live.forEach((p, i) => {
            p.z = Math.floor(i / columns) * -2.5 + gone - 1.25;
            p.rate = gaitFor(speed / METRE, true).rate;
        });
    }, [columns]);
    return <group position={at} rotation={[0, yaw, 0]}><Crowd members={members} metre={METRE} drive={march ? step : undefined} /></group>;
}

const MOUNT: Member[] = [{ kind: 'horse-dark', position: [0, 0, 0], clip: 'run' }];
const MESSENGER: Member[] = [{ kind: 'colonial-man', position: [0, SADDLE['horse-dark'], 0], clip: 'ride', tint: '#3d4a63' }];

/** A messenger who gallops along a road again and again. */
export function Courier({ from, to, seconds }: { from: Vec3; to: Vec3; seconds: number }) {
    const group = useRef<Group>(null);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime % seconds / seconds;
        group.current?.position.set(from[0] + (to[0] - from[0]) * t, from[1], from[2] + (to[2] - from[2]) * t);
    });
    return <group ref={group} rotation-y={Math.atan2(to[0] - from[0], to[2] - from[2])} scale={METRE}><Crowd members={MOUNT} metre={1} /><Crowd members={MESSENGER} metre={1} /></group>;
}
