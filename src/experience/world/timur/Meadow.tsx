/* The council in tents outside Samarkand, where the answer to the khans of the steppe is decided. */
import { useMemo } from 'react';
import { Crowd, type Member } from '../../people/Crowd';
import { Wood, type Planted } from '../../look/Wood';
import { Many, type Spot } from '../helix/Many';
import { Fire, mulberry32 } from '../parts';
import { carpet } from '../samarkand/glaze';
import { TimurCourt } from '../samarkandDetails';
import { TimurSet } from '../TimurSet';
import { buildAwning, buildFarCity, buildScreen, buildTether, buildYurt } from './camp';

/** Scene units in a metre: the size of the cast. */
const M = 1.32;

/** Tents over the whole meadow, kept apart from each other and from the view towards the city. */
const yurts = (() => {
    const random = mulberry32(77), spots: Spot[] = [], tints = ['#ffffff', '#efe2cf', '#d9cdbd', '#f6ead6', '#cdbfae', '#e8c9b4'];
    for (let tries = 0; spots.length < 46 && tries < 900; tries++) {
        const a = (random() - .5) * 3.4, r = 17 + random() ** .8 * 52, x = Math.sin(a) * r, z = -6 - Math.cos(a) * r;
        if (Math.abs(x) < 8 && z > -24 || Math.abs(x - 14) < 6 && z > -17 || z > 6 && Math.abs(x) < 20) continue;
        if (spots.some(({ at }) => Math.hypot(at[0] - x, at[2] - z) < 7.4)) continue;
        spots.push({ at: [x, 0, z], turn: Math.atan2(-x, 14 - z) + (random() - .5) * .8, size: .86 + random() * .42, tint: tints[spots.length % tints.length] });
    }
    return spots;
})();

const poplars = (() => {
    const random = mulberry32(5), row = (n: number, x: number, z: number, dx: number, dz: number): Planted[] => Array.from({ length: n }, (_, i) => (
        { at: [x + i * dx + random() * 1.4, 0, z + i * dz + random() * 1.4], tall: 12 + random() * 5, species: 'poplar', leaf: '#7f9450' }));
    return [...row(9, -62, 12, -4.4, -9), ...row(8, 58, 8, 5, -9.5), ...row(5, -31, -52, -5.5, -2), ...row(4, 50, -56, 6, 1)];
})();

function people(): Member[] {
    const out: Member[] = [], silk = ['#7c3a34', '#355a66', '#8d7446', '#46506e', '#5e4a60'];
    // emirs on the left, the envoys of the khans on the right, in the felt and fur of the steppe
    [[-5.5, -1.7], [-5.9, -.4], [-5.6, 1], [-6.6, .3]].forEach(([x, z], i) => out.push({ kind: ['timurid-elder', 'timurid-man'][i % 2], position: [x, 0, z], facing: 1.4 - i * .1, clip: (['heels', 'nod', 'heels', 'wait'] as const)[i], phase: i * 2.3, tint: silk[i] }));
    [[5.5, -2], [5.9, -.8], [6.6, -1.6]].forEach(([x, z], i) => out.push({ kind: 'timurid-man', position: [x, 0, z], facing: -1.3 + i * .1, clip: (['heels', 'argue', 'listen'] as const)[i], phase: i * 1.9 + 1, tint: ['#6b5a44', '#8a6f4c', '#58503f'][i] }));
    for (const [x, z] of [[-5.9, -3.2], [5.9, -3.2], [-3.1, -8.4], [3.1, -8.4]]) out.push({ kind: 'timurid-spear', position: [x, 0, z], facing: x < 0 ? .25 : -.25, clip: 'wait', phase: x + z });
    // the camp goes on with its day
    [[9.6, -13, 2.6, 'talk'], [10.7, -13.5, -1.2, 'listen'], [-10.6, -15, .5, 'talk2'], [-9.4, -14.4, -2.2, 'nod'], [-15, -16, 1, 'crouch'], [17.6, -9.3, -2.6, 'wait'], [21, -15, .4, 'look'], [-20, -21, 2, 'talk'], [-19, -20, -1.4, 'listen'], [6.6, -19, .2, 'look'], [15, -22, -2, 'talk2'], [14, -22.7, .9, 'listen']]
        .forEach(([x, z, facing, clip], i) => out.push({ kind: ['timurid-man', 'timurid-woman', 'timurid-elder', 'timurid-archer'][i % 4], position: [x as number, 0, z as number], facing: facing as number, clip: clip as Member['clip'], phase: i * 1.3, tint: silk[i % 5] }));
    // horses at the rope
    for (let i = 0; i < 6; i++) out.push({ kind: ['horse', 'horse-dark', 'horse-light'][i % 3], position: [10.6 + i * 1.7, 0, -8.6 + (i % 2) * .3], facing: Math.PI + (i % 3 - 1) * .14, clip: 'idle', phase: i * 1.7 });
    return out;
}

export function Meadow() {
    const members = useMemo(() => people().map((m): Member => ({ ...m, position: [m.position[0] * M, m.position[1], m.position[2] * M] })), []);
    return <>
        <TimurCourt position={[0, .07, 47]} />
        <group position={[0, 0, 47]}>
            <Crowd members={members} metre={M} />
            <group scale={M}>
                <TimurSet build={buildAwning} shadows />
                <TimurSet build={buildScreen} shadows />
                <group position={[10, 0, -9.6]}><TimurSet build={buildTether} shadows /></group>
                <group position={[0, 0, -84]}><TimurSet build={buildFarCity} /></group>
                <Many build={buildYurt} spots={yurts} roughness={.93} metalness={0} grain="none" />
                {[-3.1, 0, 3.1].map(x => <mesh key={x} position={[x, 2, -9.2]}><planeGeometry args={[2.3, 3.1]} /><meshStandardMaterial map={carpet()} roughness={.95} /></mesh>)}
                <mesh position={[0, .03, -6.3]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[10.6, 6]} /><meshStandardMaterial map={carpet()} roughness={.95} color="#e8d8cc" /></mesh>
            </group>
            <pointLight position={[0, 3.6, -7.6]} color="#ffbd7c" intensity={52} distance={16} decay={2} />
            <Fire position={[-13.6, 0, -18.4]} scale={.6} />
        </group>
        <Wood trees={poplars} />
    </>;
}
