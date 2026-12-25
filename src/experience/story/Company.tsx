/* The people already at the place of a decision, so that the witness does not stand alone in a field. */
import { useMemo } from 'react';
import type { EnvironmentId } from '../types';
import { Crowd, type Member } from '../people/Crowd';
import type { ClipName } from '../people/clips';
import { Model } from '../world/Model';
import { buildStack } from '../world/shelters';
import { buildCrate, buildFire } from '../world/bivouac';

/** Height of a metre on the inspection stage. */
const METRE = 2.9;

interface Party { kinds: string[]; tints: string[]; camp?: 'fire' | 'crates'; stacks?: boolean }
const PARTIES: Partial<Record<EnvironmentId, Party>> = {
    gettysburg: { kinds: ['civilwar'], tints: ['#3d4a66', '#44506a', '#39445c'], camp: 'fire', stacks: true },
    antietam: { kinds: ['civilwar'], tints: ['#3d4a66', '#44506a', '#39445c'], camp: 'fire', stacks: true },
    'chosin-1950': { kinds: ['m1'], tints: ['#6b6f4e', '#5d6248', '#747657'], camp: 'crates' },
    'busan-1950': { kinds: ['m1', 'hanbok-man'], tints: ['#6b6f4e', '#d8d2c2', '#747657'], camp: 'crates' },
    'western-front': { kinds: ['brodie', 'adrian'], tints: ['#77704f', '#6d7d8a', '#6f6a4c'], camp: 'crates' },
    'marne-1914': { kinds: ['pickelhaube'], tints: ['#7d8170', '#757968'], camp: 'crates' },
    'mars-2150': { kinds: ['future-woman', 'future-man', 'modern-woman-2'], tints: ['#d9d3c8', '#b86a48', '#6f8894'] },
    'el-alamein': { kinds: ['brodie'], tints: ['#b3a078', '#a8966e'], camp: 'crates' },
    valmy: { kinds: ['musketeer', 'grenadier'], tints: ['#39466b', '#e2ddd0'], camp: 'fire' },
    yorktown: { kinds: ['musketeer'], tints: ['#35466a', '#6a5238'], camp: 'fire' },
    'valley-forge': { kinds: ['musketeer'], tints: ['#5a4b3c', '#35466a'], camp: 'fire' },
};

/** Two loose groups behind the witness: one round a fire or stores, one watching the horizon. */
const PLACES: [number, number, number, ClipName][] = [
    [3.6, -5.2, 1.2, 'crouch'], [6.7, -5.6, -1.4, 'talk'], [5.4, -7.4, .1, 'listen'], [7.6, -7.2, -.9, 'wait'],
    [-7.2, -7.6, 2.6, 'look'], [-5.6, -8.4, 3.4, 'talk2'], [-8.6, -9.4, 2.9, 'wait'], [9.8, -11, 3.1, 'breathe'], [1.4, -12, 3.3, 'look'],
];

export function Company({ world }: { world: EnvironmentId }) {
    const party = PARTIES[world];
    const members = useMemo(() => party ? PLACES.map(([x, z, facing, clip], i): Member => ({
        kind: party.kinds[i % party.kinds.length], position: [x, 0, z], facing, clip, tint: party.tints[i % party.tints.length], phase: i * 1.7 % 9, size: .96 + i % 4 * .025,
    })) : [], [party]);
    if (!party) return null;
    return <group>
        <Crowd members={members} metre={METRE} />
        {party.camp === 'fire' && <group position={[5.1, 0, -5.3]}>
            <Model build={buildFire} scale={METRE} roughness={1} metalness={0} grain="none" />
            <pointLight position={[0, 1.6, 0]} color="#ff9a4a" intensity={40} distance={16} />
        </group>}
        {party.camp && <Model build={buildCrate} position={party.camp === 'fire' ? [8.9, 0, -4.4] : [5.2, 0, -5.5]} rotation={[0, .5, 0]} scale={METRE} roughness={.85} metalness={0} />}
        {party.stacks && <Model build={buildStack} position={[-3.9, 0, -6.4]} scale={METRE} />}
    </group>;
}
