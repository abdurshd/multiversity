/* What the wide meadow above the Marne was full of in September 1914: stooks, a sunken lane, riflemen, guns, wounded, smoke. */
import { useCallback, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { buildFieldGun, buildQuickBarrel } from '../../battle/machines';
import { gaitFor } from '../../people/casting';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { Wood, type Planted } from '../../look/Wood';
import { SmokeColumn } from '../modern/kit';
import { mulberry32 } from '../parts';
import { Many, type Placed } from '../ww2/Many';
import { buildCart, buildFieldTourer } from './motors';
import { buildBankside, buildLimber1914, buildPits, buildRick, buildShellBaskets, buildStook, buildStretcher } from './marneKit';

const M = 1.5, GREY = '#6f7565';
const STOOKS: Placed[] = (() => {
    const random = mulberry32(114), out: Placed[] = [];
    for (let r = 0; r < 6; r++) for (let i = 0; i < 10; i++) out.push({ at: [-60 + i * 4.7 + random() * .8, .05, 4 + r * 6 + random() * .8], turn: .1 + random() * .3, size: M * (.92 + random() * .16) });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) out.push({ at: [37 + i * 5 + random(), .05, 20 + r * 6.4 + random()], turn: 1.4 + random() * .3, size: M * (.92 + random() * .16) });
    return out;
})();
const RICKS: Placed[] = [{ at: [-55, .05, 43], size: M }, { at: [-48.6, .05, 45.6], size: M * .86, turn: 1.1 }, { at: [58, .05, 47], size: M, turn: 2 }];
/** The lane runs from the village down to the headquarters, and the column marches in it. */
const BANKS: Placed[] = [{ at: [29.6, .02, 14], size: M }, { at: [21.2, .02, 14], turn: Math.PI, size: M }];
/** Hawthorn and bramble on the crest of both banks, with gaps where men have climbed through. */
const HEDGE: Planted[] = (() => {
    const random = mulberry32(141);
    return [31.2, 19.6].flatMap((x, side) => Array.from({ length: 15 }, (_, i): Planted => ({ at: [x + random() * .9 - .45, 1.45, -11 + i * 3.5 + random() * 1.6 + side], tall: 1.3 + random() * 1.3, species: 'bush', leaf: ['#5f7237', '#6f7a3c', '#7f7440'][Math.floor(random() * 3)] })));
})();
const PITS: Placed[] = [{ at: [1.5, .04, 9], size: M, turn: .08 }, { at: [-14.6, .04, 12], size: M, turn: .2 }];
const RIFLES: Member[] = PITS.flatMap(({ at: [x, , z], turn = 0 }, k) => Array.from({ length: 6 }, (_, i): Member => {
    const u = (i - 2.5) * 2.3 * M, v = (Math.abs(i - 2.5) * .32 + .55) * M;
    return { kind: 'pickelhaube', position: [x + u * Math.cos(turn) + v * Math.sin(turn), .02, z - u * Math.sin(turn) + v * Math.cos(turn)], facing: Math.PI + turn + (i % 3 - 1) * .14, clip: (['kneel', 'crouch', 'kneel', 'crouch', 'kneel', 'kneel'] as const)[(i + k) % 6], phase: i * 1.4 + k, tint: ['#747a68', '#6f7565', '#7d8170'][i % 3] };
}));
const BATTERY: [number, number][] = [[39, 9], [47, 8], [55, 9.4]];
const GUNS: Placed[] = BATTERY.map(([x, z], i) => ({ at: [x, .05, z], turn: Math.PI + (i - 1) * .06, size: M }));
const LIMBERS: Placed[] = BATTERY.map(([x, z], i) => ({ at: [x + 2.4, .05, z + 9.4], turn: .3 + i * .12, size: M }));
const SHELLS: Placed[] = BATTERY.map(([x, z], i) => ({ at: [x - 2.2, .05, z + 3], turn: i, size: M }));
const GUNNERS: Member[] = BATTERY.flatMap(([x, z], i): Member[] => [
    { kind: 'pickelhaube', position: [x - 1.1, .05, z + 1.8], facing: Math.PI, clip: 'crouch', phase: i, tint: GREY }, { kind: 'pickelhaube', position: [x + 1.2, .05, z + 2.2], facing: Math.PI - .2, clip: 'kneel', phase: i * 2, tint: '#747a68' },
    { kind: 'pickelhaube', position: [x - 1.6, .05, z + 4.4], facing: 2.6, clip: i % 2 ? 'wait' : 'talk', phase: i * 3, tint: '#7d8170' }, { kind: 'draught', position: [x + 3.2, .05, z + 13.6], facing: .3 + i * .12, clip: 'idle', phase: i }, { kind: 'draught', position: [x + 5, .05, z + 13.1], facing: .3 + i * .12, clip: 'idle', phase: i + 2 },
]).concat([{ kind: 'officer-1914', position: [43.2, .05, 14], facing: Math.PI, clip: 'look', tint: GREY }, { kind: 'officer-1914', position: [51.2, .05, 14.6], facing: 2.4, clip: 'urge', phase: 2, tint: '#6a7060' }]);
/** The dressing station behind the pits: a cart with straw, orderlies, men who wait their turn. */
const STATION: Vec3 = [-22, .05, 36];
const CARTS: Placed[] = [{ at: [STATION[0], .05, STATION[2]], turn: .5, size: M }, { at: [STATION[0] - 7, .05, STATION[2] + 3], turn: .9, size: M }];
const CARS: Placed[] = [{ at: [14.6, .05, 30], turn: -.4, size: M }];
const WOUNDED: Member[] = [
    { kind: 'pickelhaube', position: [-18.6, .05, 34.4], facing: .8, clip: 'sit', tint: GREY }, { kind: 'pickelhaube', position: [-17.6, .05, 36.6], facing: -.4, clip: 'sit', phase: 3, tint: '#747a68' }, { kind: 'pickelhaube', position: [-16.8, .05, 34.9], facing: -1.2, clip: 'crouch', phase: 1, tint: '#7d8170' },
    { kind: 'officer-1914', position: [-20, .05, 33], facing: 1.1, clip: 'talk', tint: GREY }, { kind: 'draught', position: [-19.8, .05, 40.2], facing: .5, clip: 'idle' }, { kind: 'officer-1914', position: [12.4, .05, 31.4], facing: 2.6, clip: 'talk2', phase: 1, tint: GREY }, { kind: 'officer-1914', position: [12, .05, 28.8], facing: .4, clip: 'nod', phase: 4, tint: '#6a7060' }, { kind: 'officer-1914', position: [14.6, .05, 27], facing: -.2, clip: 'look', phase: 2, tint: '#6a7060' },
];
const FARMERS: Member[] = [{ kind: 'headscarf-woman', position: [-38.5, .05, 12.6], facing: .7, clip: 'look', tint: '#8c5f52' }, { kind: 'elder-coat', position: [-36.6, .05, 13.2], facing: 1, clip: 'wait', phase: 2, tint: '#575048' }, { kind: 'girl', position: [-37.4, .05, 14.4], facing: 1, clip: 'look', phase: 4, tint: '#b7a48c' }];

const BEARERS: Member[] = [1, -1].map((s, i): Member => ({ kind: 'pickelhaube', position: [0, 0, s * 1.42], facing: 0, clip: 'walk', phase: i * .4, tint: i ? '#747a68' : GREY }));
/** Two bearers who come from the pits to the cart, set out again, and come again. */
function Stretcher({ from, to, seconds, late = 0 }: { from: Vec3; to: Vec3; seconds: number; late?: number }) {
    const root = useRef<Group>(null), long = Math.hypot(to[0] - from[0], to[2] - from[2]), pace = long / seconds / M;
    const drive = useCallback((live: Live[]) => live.forEach(p => { p.rate = gaitFor(pace).rate; p.clip = gaitFor(pace).clip; }), [pace]);
    useFrame(({ clock }) => {
        const t = ((clock.elapsedTime + late) % seconds) / seconds;
        root.current?.position.set(from[0] + (to[0] - from[0]) * t, .05, from[2] + (to[2] - from[2]) * t);
    });
    const shape = useMemo<Placed[]>(() => [{ at: [0, 0, 0], turn: Math.PI }], []);
    return <group ref={root} rotation-y={Math.atan2(to[0] - from[0], to[2] - from[2])} scale={M}><Crowd members={BEARERS} drive={drive} /><Many build={buildStretcher} items={shape} /></group>;
}

const bank = () => buildBankside(38), gun = () => buildFieldGun('#6d7565'), quick = () => buildQuickBarrel('#6d7565'), hay = () => buildCart(2);
const BARRELS: Placed[] = GUNS.map(g => ({ ...g, at: [g.at[0], g.at[1] + 1.02 * M, g.at[2]] }));
const FAR: { at: Vec3; high: number; tone: string }[] = [{ at: [92, 4, -150], high: 74, tone: '#4d4846' }, { at: [128, 5, -120], high: 60, tone: '#5c5552' }, { at: [40, 3, -190], high: 84, tone: '#58514e' }, { at: [-128, 5, -128], high: 52, tone: '#6a625c' }];

export function MarneFields() {
    return <>
        <Many build={buildStook} items={STOOKS} /><Many build={buildRick} items={RICKS} />
        <Many build={bank} items={BANKS} /><Wood trees={HEDGE} shadow /><Many build={buildPits} items={PITS} />
        <Many build={gun} items={GUNS} roughness={.6} /><Many build={quick} items={BARRELS} roughness={.5} metalness={.2} /><Many build={buildLimber1914} items={LIMBERS} roughness={.7} /><Many build={buildShellBaskets} items={SHELLS} />
        <Many build={hay} items={CARTS} /><Many build={buildFieldTourer} items={CARS} roughness={.6} />
        <Crowd metre={M} members={RIFLES} /><Crowd metre={M} members={GUNNERS} /><Crowd metre={M} members={WOUNDED} /><Crowd metre={M} members={FARMERS} />
        <Stretcher from={[-10, 0, 14]} to={[-19, 0, 33]} seconds={16} /><Stretcher from={[4, 0, 13]} to={[-17.4, 0, 32]} seconds={21} late={9} />
        {FAR.map(({ at, high, tone }) => <SmokeColumn key={at[0]} at={at} height={high} color={tone} spread={3.4} count={12} />)}
    </>;
}
