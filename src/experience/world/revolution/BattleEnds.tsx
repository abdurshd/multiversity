/* Two fields when the firing has stopped: the ridge at Valmy lost, and the farm at Marengo won at dusk. */
import { Column } from '../../people/Column';
import { SADDLE } from '../../people/casting';
import { Crowd, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { SmokeColumn } from '../modern/kit';
import { Model } from '../Model';
import { Fire } from '../parts';
import { buildAftermath, FIELD_METRE as M } from './fieldKit';

const rough = { roughness: .92, metalness: 0, grain: 'none' } as const;
const FLIGHT: [number, number][] = [[-3, 6], [-1.6, 3.8], [.4, 6.8], [2.2, 4.4], [4, 7], [-5, 3], [5.6, 4.2], [-6.6, 6.4], [1.2, 1.6], [-2.8, .6], [3.6, .2], [7.4, 7.6]];
const TIRED: Member[] = [
    ...FLIGHT.map(([x, z], i): Member => ({ kind: i % 3 ? 'musketeer' : 'sansculotte', position: [x, 0, z], facing: .3 + Math.sin(i * 2.1) * .7, clip: (['crouch', 'look', 'sit', 'think', 'wait', 'sit'] as const)[i % 6], phase: i * 1.3, tint: ['#3d5076', '#4c5776', '#6a5a48'][i % 3] })),
    ...[[-1.5, -5], [.8, -5.6], [3, -5.2], [5, -4.4], [-4, -4.6]].map(([x, z], i): Member => ({ kind: 'grenadier', position: [x, 0, z], facing: .15 - x * .05, clip: i % 2 ? 'breathe' : 'aim', phase: i, tint: '#2b3247' })),
];
const HUSSARS: [number, number, number][] = [[-8.5, -9, .5], [-6, -10.4, .4], [-3.6, -9.2, .2], [7, -8.6, -.5], [9.4, -7.4, -.7], [10.6, -10, -.5]];
const HORSES: Member[] = HUSSARS.map(([x, z, a], i) => ({ kind: i % 2 ? 'horse-dark' : 'horse', position: [x, 0, z], facing: a, clip: i % 3 ? 'idle' : 'walk', phase: i * 1.1 }));
const RIDERS: Member[] = HUSSARS.map(([x, z, a], i) => ({ kind: 'hussar', position: [x, SADDLE[i % 2 ? 'horse-dark' : 'horse'], z], facing: a, clip: 'ride', phase: i * .7, tint: '#2b3247' }));
const VALMY_SMOKE: Vec3[] = [[-24, 0, -40], [30, 0, -60], [-60, 0, -70]];

/** The volunteers have broken, and the Prussian line comes over the crest behind them. */
export function Routed() {
    return <>
        <group scale={M}>
            <Model build={buildAftermath} position={[0, .02, 0]} {...rough} />
            <Crowd members={TIRED} /><Crowd members={HORSES} /><Crowd members={RIDERS} />
            <Column kind="grenadier" from={[-26, -30]} to={[-6, 24]} files={4} ranks={9} tint="#2b3247" /><Column kind="grenadier" from={[24, -34]} to={[14, 24]} files={4} ranks={9} tint="#2b3247" />
        </group>
        {VALMY_SMOKE.map((at, i) => <SmokeColumn key={at[0]} at={at} height={26 + i * 9} color="#8b8a86" spread={2.4} count={10} />)}
    </>;
}

const COURT: Member[] = [
    { kind: 'hussar', position: [1.5, 0, -.5], facing: -.9, clip: 'listen', tint: '#394d70' }, { kind: 'grenadier', position: [2.6, 0, .4], facing: -1.4, clip: 'nod', phase: 2, tint: '#394d70' }, { kind: 'hussar', position: [-1.7, 0, -.7], facing: .8, clip: 'talk', phase: 1, tint: '#5a2f35' },
    { kind: 'grenadier', position: [3.7, 0, -1.8], facing: -.6, clip: 'cheer', phase: 3, tint: '#394d70' }, { kind: 'grenadier', position: [4.5, 0, -1.2], facing: -.7, clip: 'cheer', phase: 1, tint: '#394d70' }, { kind: 'musketeer', position: [5.2, 0, -2.4], facing: -.6, clip: 'wait', phase: 4, tint: '#394d70' },
    { kind: 'musketeer', position: [-3.8, 0, -1.8], facing: 1.9, clip: 'sit', tint: '#394d70' }, { kind: 'musketeer', position: [-4.6, 0, -.4], facing: 1.4, clip: 'sit', phase: 2, tint: '#4c5776' }, { kind: 'musketeer', position: [-3.4, 0, .5], facing: 2.4, clip: 'crouch', phase: 3, tint: '#394d70' },
    { kind: 'horse-grey', position: [-2.6, 0, -2.6], facing: 1.3, clip: 'idle' }, { kind: 'horse-dark', position: [6.4, 0, .9], facing: -1.4, clip: 'idle', phase: 2 },
];

export function DuskAtMarengo() {
    return <>
        <Crowd members={COURT} metre={M} />
        <Column kind="grenadier" from={[2, -48]} to={[8, 30]} files={3} ranks={12} metre={M} tint="#394d70" />
        <Fire position={[-8.4, 0, -.9]} scale={.7} />
        <SmokeColumn at={DUSK_SMOKE} height={44} color="#5b5350" spread={2.6} count={11} />
    </>;
}
const DUSK_SMOKE: Vec3 = [34, 0, -66];
