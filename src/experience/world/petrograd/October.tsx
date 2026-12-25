/* The court of Smolny on the night of the uprising, in metres: fires, lorries, armoured cars and hundreds of armed people. */
import { useMemo } from 'react';
import { buildFieldGun, buildQuickBarrel, join } from '../../battle/machines';
import { Mood } from '../../look/Mood';
import { Crowd, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { gather, type Knot } from '../gather';
import { Model } from '../Model';
import { Fire } from '../parts';
import { buildAustin, buildLorry, buildMaxim, buildWoodpiles } from './octoberMachines';

/** Soldiers of the garrison, sailors from the fleet and armed workers from the mills. */
const ARMED = ['greatcoat-1917', 'sailor', 'cap-worker', 'greatcoat-1917', 'coat-man', 'worker', 'greatcoat-1917', 'cap-man'], TROOPS = ['greatcoat-1917', 'greatcoat-1917', 'sailor'];
const CLOTH = ['#6d6656', '#4b4a48', '#5a4a3c', '#6b5a48', '#3f4650', '#57503f'];
const FIRES: Vec3[] = [[-4.4, .12, -26.6], [5.2, .12, -21.2], [-6.6, .12, -16.4]];
const CLEAR: [number, number, number][] = [[7.4, -27.4, 2.7], [6.8, -28.6, 2.4], [-8.2, -22.2, 2.6], [-8.2, -20.4, 2.4], [-8.2, -24, 2], [-4.4, -26.6, 1.25], [5.2, -21.2, 1.25], [-6.6, -16.4, 1.25], [-5.6, -31.4, 1.6], [5.6, -31.4, 1.6], [.4, -17.5, 1.6]];
const ring = ([x, , z]: Vec3, count: number): Knot => ({ at: [x, z], count, wide: 4.6, deep: 4.6, facing: 0, mood: 'round' });
const night = (knots: Knot[], seed: number) => gather(knots.map(k => ({ floor: .12, ...k })), seed, ARMED, CLOTH, CLEAR);
const COURT = night([
    ...FIRES.map((f, i) => ring(f, 10 - i)),
    { at: [0, -29.4], count: 13, wide: 5, deep: 4.6, facing: Math.PI, clip: 'walk' }, { at: [1, -24.6], count: 9, wide: 5, deep: 4, facing: Math.PI * .96 },
    { at: [8.6, -23.4], count: 6, wide: 2.6, deep: 3, facing: -1.9, kinds: TROOPS }, { at: [-9.6, -29.6], count: 6, wide: 2, deep: 3, facing: 1.2 }, { at: [1.6, -13.5], count: 9, wide: 9, deep: 3, facing: 2.9 }, { at: [8.6, -14.6], count: 6, wide: 3, deep: 4, facing: -2.3 },
], 17);
/** For the walk through the court the way to the steps stays open. */
const ON_FOOT = night([
    ...FIRES.map((f, i) => ring(f, 9 - i)), { at: [8.8, -23.8], count: 6, wide: 1.8, deep: 3, facing: -1.9, kinds: TROOPS }, { at: [-9.4, -29.6], count: 6, wide: 1.8, deep: 3, facing: 1.2 }, { at: [8.4, -14.8], count: 7, wide: 2, deep: 4, facing: -2.3 }, { at: [-8.6, -11.4], count: 6, wide: 1.8, deep: 3, facing: 1.6 },
], 29);
/** In January there are fewer people and more guards. */
const WINTER_GUARD = night([ring(FIRES[0], 6), ring(FIRES[1], 5), { at: [0, -31.9], count: 5, wide: 9, deep: .3, facing: 0, kinds: TROOPS, clip: 'breathe' }], 23);
const STEPS: Member[] = [[-2.6, -34.9, 1.32, 0], [2.6, -34.9, 1.32, 0], [-5.2, -34.4, 1.15, .3], [5.1, -34.4, 1.15, -.3], [-.7, -33.9, .82, Math.PI], [.8, -34.5, 1.15, Math.PI], [1.7, -33.4, .5, Math.PI], [-1.6, -33.2, .5, 2.9]]
    .map(([x, z, y, facing], i) => ({ kind: i < 4 ? TROOPS[i % 3] : ARMED[(i * 3) % 8], position: [x, y + .16, z], facing, size: 1, phase: i * 1.3, clip: i > 3 ? 'walk' : 'breathe', tint: CLOTH[i % 6] }));
const RIDERS: Member[] = Array.from({ length: 9 }, (_, i) => ({ kind: ARMED[(i * 3 + 1) % 8], position: [(i % 3 - 1) * .6, 1.03, -2.3 + Math.floor(i / 3) * 1.05 + i % 2 * .16], facing: [0, 1.2, -1.3, 2.8][i % 4], size: .96 + i % 3 * .03, phase: i * .9, clip: (['talk', 'breathe', 'look'] as const)[i % 3], tint: CLOTH[(i * 2) % 6] }));

const GUN = '#5a604b';
const gun = () => join([buildFieldGun(GUN), buildQuickBarrel(GUN).rotateX(-.08).translate(0, 1.02, .1)]);

export function October({ settled, onFoot = false }: { settled: boolean; onFoot?: boolean }) {
    const court = useMemo(() => settled ? WINTER_GUARD : onFoot ? ON_FOOT : COURT, [settled, onFoot]);
    return <>
        <Mood top="#0b121d" horizon="#39414d" sun="#8ea3c6" cover={.86} night />
        <hemisphereLight args={['#51648a', '#38302a', .85]} />
        <Model build={buildAustin} position={[7.1, .11, -28]} rotation={[0, -.5, 0]} metalness={.12} roughness={.7} />
        {!settled && <group position={[-8.2, .11, -22.2]}><Model build={buildLorry} rotation={[0, 0, 0]} metalness={.08} roughness={.78} /><Crowd members={RIDERS} metre={1} /></group>}
        {[-5.6, 5.6].map(x => <Model key={x} build={gun} position={[x, .11, -31.4]} rotation={[0, -x * .03, 0]} metalness={.12} roughness={.7} />)}
        <Model build={buildMaxim} position={[.4, .11, -17.5]} metalness={.1} />
        {[-1.35, 1.35].map(x => <Model key={x} build={buildMaxim} position={[x, 1.48, -35.1]} metalness={.1} />)}
        <Model build={buildWoodpiles} grain="none" metalness={0} roughness={.95} />
        {(settled ? FIRES.slice(0, 2) : FIRES).map(at => <group key={at[0]}><Fire position={at} scale={.62} /><pointLight position={[at[0], 1.7, at[2]]} color="#ff9a4a" intensity={150} distance={21} decay={2} /></group>)}
        <pointLight position={[0, 4.2, -34.2]} color="#ffd08a" intensity={190} distance={24} decay={2} />
        <pointLight position={[0, 9.4, -30]} color="#ffbe7a" intensity={260} distance={34} decay={2} />
        <Crowd metre={1} members={court} />
        <Crowd metre={1} members={onFoot ? STEPS.slice(0, 4) : STEPS} />
    </>;
}
