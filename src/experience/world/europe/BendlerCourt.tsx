/* The edges of the Bendlerblock court on the night of 20 July 1944: what the guard battalion dragged together, the cars
   that burned, and the staff who watch from the windows. The middle stays free for the fight. */
import { Crowd, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { buildSandbags } from '../coldwar/machines';
import { SmokeColumn } from '../Flames';
import { Model } from '../Model';
import { Fire } from '../parts';
import { Many, type Placed } from '../ww2/Many';
import { buildApron, buildBurntTank, buildHedgehog, buildLorry, buildStores } from '../ww2/army';

const M = 2.2;
const wrecked = () => buildLorry('#4a4038', '#3c342d'), stores = () => buildStores(5), bags = () => buildSandbags(2.4), burnt = () => buildBurntTank('stahlhelm');
const put = (x: number, z: number, turn = 0, lean?: Vec3): Placed => ({ at: [x, .06, z], turn, size: M, lean });

const LORRIES = [put(-39, 8, 1.35), put(38, 20, -1.75, [0, 0, .06]), put(-26, -40, .5)];
const HEDGEHOGS = [-36, -31.5, 31.5, 36].flatMap((x, i) => [put(x, 30 - i * 3, i), put(x + 1.6, -4 + i * 2.4, i * 1.7)]);
const WIRE = [put(-37, 18, 1.5), put(37, 6, 1.6), put(36, -13, 1.5), put(-36, -15, 1.62)];
const BAGS = [put(-31, 24, Math.PI - .4), put(31, 12, Math.PI + .5), put(-32, -22, .5), put(32, -26, -.5), put(-9, -58), put(9, -58)];
const STORES = [put(-34, 13, .4), put(34, 25, 1.7), put(35, -18, .8), put(-28, -34, 2.2)];
/** On the balcony over the portal. */
const BALCONY: Member[] = ([[-3.4, .3, 'officer', 'present'], [-1.2, .1, 'general', 'look'], [1.6, -.1, 'officer', 'think'], [3.9, -.4, 'tailored-woman', 'look']] as const)
    .map(([x, facing, kind, clip], i) => ({ kind, position: [x, 14.4, -67.6], facing, clip, phase: i * 1.7, tint: i === 3 ? '#6b6257' : '#6d7466' }));
/** Officers and clerks who took no side and wait to see who wins. */
const WATCHERS: Member[] = ([
    [-41, 14, 1.4, 'officer', 'look'], [-42, 11, 1.5, 'general', 'talk'], [41, 27, -1.7, 'officer', 'listen'], [42.5, 25, -1.6, 'tailored-woman', 'think'], [42, 15, -1.6, 'general', 'crouch'], [-40, -8, 1.5, 'general', 'crouch'], [-41, -11, 1.4, 'officer', 'look'],
    [40, -8, -1.5, 'general', 'crouch'],
] as const).map(([x, z, facing, kind, clip], i) => ({ kind, position: [x, .05, z], facing, clip, phase: i * 1.3 % 6, tint: kind === 'tailored-woman' ? '#6b6257' : ['#6d7466', '#5f675c', '#777a69'][i % 3] }));

export function BendlerCourt() {
    return <>
        <Many build={wrecked} items={LORRIES} />
        <Many build={buildHedgehog} items={HEDGEHOGS} />
        <Many build={buildApron} items={WIRE} />
        <Many build={bags} items={BAGS} />
        <Many build={stores} items={STORES} />
        <Model build={burnt} position={[34, .05, -4]} rotation={[0, -2.3, 0]} scale={1.9} roughness={.9} metalness={.05} grain="none" />
        <Crowd members={WATCHERS} metre={1.85} />
        <Crowd members={BALCONY} metre={1.85} />
        <Fire position={[-38, 1.6, 7]} scale={1.5} /><Fire position={[34, 1.4, -4]} scale={1.2} />
        <SmokeColumn at={[-38, 1, 6]} height={26} color="#3a3634" spread={1.5} count={12} /><SmokeColumn at={[34, 1, -5]} height={30} color="#3f3a37" spread={1.6} count={12} />
    </>;
}
