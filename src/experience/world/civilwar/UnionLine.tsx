import { Camp } from '../Camp';
import { Model } from '../Model';
import { Crowd, type Member } from '../../people/Crowd';
import { resting, SADDLE } from '../../people/casting';
import { AMBULANCES, DRUMMERS, SEATS, buildTrain } from './train';

const FRONT = Math.PI, BLUE = ['#3d5373', '#445b7c', '#394d6b'], OFFICER = '#2c3a58';
const foot = (x: number, z: number, facing: number, clip: Member['clip'], i: number, tint = BLUE[i % 3]): Member => ({ kind: 'civilwar', position: [x, 0, z], facing, clip, phase: i * 1.37, size: .96 + i * 7 % 5 * .018, tint });

/** Gun crews, drummers, staff, men at their fires and the wounded, in metres from the middle of the field. */
const MEN: Member[] = [
    ...[-30, -20, -10, 15, 25, 35].flatMap((x, g) => [[-1.15, 29.1, 3.1], [1.2, 29.3, 3.2], [-1.35, 31.1, 2.4], [1.25, 31.7, -2.6], [.1, 33, FRONT]].map(([dx, z, turn], i) => foot(x + dx, z, turn, i === 4 ? 'present' : resting(g * 5 + i, true), g * 5 + i, i === 4 ? OFFICER : undefined))),
    ...DRUMMERS.map(([x, z], i) => foot(x, z, FRONT, 'breathe', i + 3)),
    ...SEATS.map(([x, z, turn], i) => foot(x, z, turn, 'sit', i + 11)),
    foot(-9, 33.6, .3, 'listen', 40, OFFICER), foot(-10.3, 34, 1.4, 'talk', 41), foot(11.2, 34.3, .7, 'talk2', 42), foot(-36.9, 36.8, .2, 'listen', 43),
    foot(28.9, 39.6, 1.5, 'think', 44, '#6b5f50'), foot(27.6, 41.8, -.9, 'crouch', 45), foot(29.6, 42.4, -2.5, 'talk', 46, '#6b5f50'), foot(33, 40.4, 1.2, 'wait', 47), foot(-25, 33.4, FRONT, 'present', 48, OFFICER),
];
const RIDERS: [number, number, number, keyof typeof SADDLE][] = [[-9.4, 36.6, 2.7, 'horse'], [-7.5, 35.6, -2.9, 'horse-dark'], [-8, 38.2, 2.9, 'horse-grey'], [-23.5, 35, 2.2, 'horse-light']];
const HORSES: Member[] = [
    ...RIDERS.map(([x, z, facing, kind], i): Member => ({ kind, position: [x, 0, z], facing, clip: 'idle', phase: i * 2.3 })),
    ...AMBULANCES.flatMap(([x, z, turn], i) => [-.5, .5].map((s): Member => ({ kind: s > 0 ? 'horse-dark' : 'horse', position: [x + Math.sin(turn) * 3.2 + Math.cos(turn) * s, 0, z + Math.cos(turn) * 3.2 - Math.sin(turn) * s], facing: turn, clip: 'idle', phase: i * 1.7 + s }))),
];
const SADDLED: Member[] = RIDERS.map(([x, z, facing, kind], i) => ({ kind: 'civilwar-rider', position: [x, SADDLE[kind], z], facing, clip: 'ride', phase: i * 1.9, tint: OFFICER }));

/** Life behind the stone wall before the third day's attack. */
export function UnionLine() {
    return <>
        <group scale={2}>
            <Model build={buildTrain} roughness={.86} metalness={.03} grain="none" />
            <Crowd members={MEN} />
            <Crowd members={HORSES} />
            <Crowd members={SADDLED} />
        </group>
        <Camp at={[-81, 0, 60]} turn={.5} rows={2} long={4} seed={63} bells={false} />
        <Camp at={[88, 0, 84]} turn={-.5} rows={2} long={3} seed={7} bells={false} />
    </>;
}
