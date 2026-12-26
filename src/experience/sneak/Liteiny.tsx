/* Petrograd on the last night of the old government: the Liteiny bridge, the street along the river, and the lit windows of Smolny at the end of it. In metres. */
import { AdditiveBlending, BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../battle/machines';
import { Sea } from '../look/Sea';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { SADDLE } from '../people/casting';
import { Building } from '../world/Building';
import { buildCart, buildTram } from '../world/greatwar/motors';
import { Many } from '../world/helix/Many';
import { Houses } from '../world/Houses';
import type { House } from '../world/houseKit';
import { Model } from '../world/Model';
import { Lamps } from '../world/modern/kit';
import { Fire } from '../world/parts';
import { buildSmolny } from '../world/petrograd/buildings';
import { buildLorry, buildMaxim } from '../world/petrograd/octoberMachines';
import { Surface } from '../world/petrograd/scenery';
import { Puddles } from '../world/Puddles';
import { softSprite } from '../world/textures';
import { halo } from './halo';
import { BALES, BRAZIER, BRIDGE_END, BURNING, KERB, LORRY, PILLAR, STACKS, STREET_END, TRAM, WAGON, YARDS } from './courses';
import { LampLight, type Lamp } from './lights';
import { useStage } from './stage';

const M = 2, GRANITE = '#6d6a66', IRON = '#2c3433', WET = '#8d8f92';
const flat = { roughness: .9, metalness: 0, grain: 'none' } as const;
const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

/** One bay of the railing: a cast panel with a crest between two mermaids, as it has stood there since 1879. */
function buildRailing() {
    const out: BufferGeometry[] = [box([.16, .16, 2.2], [0, 1.12, 0], IRON), box([.14, .1, 2.2], [0, .16, 0], IRON), box([.24, 1.24, .24], [0, .62, 1.05], IRON), piece(new SphereGeometry(.13, 12, 9), IRON, [0, 1.32, 1.05])];
    out.push(piece(new TorusGeometry(.24, .035, 7, 20), IRON, [0, .64, 0], [0, Math.PI / 2, 0]), box([.05, .3, .2], [0, .64, 0], IRON));
    for (const s of [-1, 1]) {
        out.push(piece(new SphereGeometry(.075, 9, 7), IRON, [0, .93, s * .42]), piece(pipe(.07, .3, .1, 8), IRON, [0, .72, s * .42], [s * .2, 0, 0]));
        for (let i = 0; i < 4; i++) out.push(piece(new TorusGeometry(.1 + i * .03, .028, 6, 14, 3.6), IRON, [0, .42 - i * .03, s * (.46 + i * .13)], [0, Math.PI / 2, i]));
    }
    return join(out);
}
/** The body of the bridge from the railing down: granite kerbs, the steel arches and two piers. */
function buildSpan() {
    const out: BufferGeometry[] = [], long = 58, mid = 8 - long / 2 + 2;
    for (const s of [-1, 1]) {
        out.push(box([.6, .26, long], [s * 7.5, .02, mid], GRANITE), box([.3, 1.5, long], [s * 7.7, -.9, mid], '#39413f'), box([.22, .17, long], [s * 5.45, .085, mid], '#5d5a57'));
        // granite slabs with open joints
        for (let i = 0; i < 29; i++) for (const k of [0, 1]) out.push(box([.76, .15, 1.96], [s * (5.95 + k * .78), .08 + (i * 7 + k * 3) % 5 * .003, mid + long / 2 - 1 - i * 2 - k * .9], ['#63605d', '#5a5855', '#6a6764'][(i * 2 + k) % 3]));
        for (let i = 0; i < 26; i++) out.push(box([.36, 1.3, .16], [s * 7.72, -.95, 10 - i * 2.2], '#2e3534'));
    }
    for (const z of [-2, -26]) out.push(box([19, 9, 3.4], [0, -5.4, z], '#5d5a57'));
    // rails of the tramway
    for (const x of [.98, 2.42]) out.push(box([.09, .03, long + 60], [x, .03, mid - 30], '#565b60'));
    return join(out);
}
/** The wall of the embankment on both sides of the bridge, and the pavements of the street. */
function buildQuay() {
    const out: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
        out.push(box([70, 8, 2], [s * 42.6, -4, BRIDGE_END - .9], '#6a6662'), box([70, .9, .7], [s * 42.6, .5, BRIDGE_END - .4], GRANITE), box([1.4, 1.5, 1.4], [s * 7.9, .7, BRIDGE_END - .5], GRANITE));
        const cuts = YARDS.filter(y => y[0] === s); let from = BRIDGE_END - 3.4;
        for (const [, a, b] of [...cuts, [0, STREET_END - 3, 0] as const]) { out.push(box([1.8, .15, from - a], [s * (KERB - .9), .075, (from + a) / 2], '#5f5c59')); from = b; }
        // the backs of the yards: a wall, a shed, a cart that has lost its horse
        for (const [, a, b] of cuts) out.push(box([.3, 3.4, a - b + .2], [s * 10.1, 1.7, (a + b) / 2], '#5a4a40'), box([1.1, 1.9, 1.2], [s * 9.3, .95, b + .7], '#54422f'), box([1.3, .1, 1.4], [s * 9.3, 1.95, b + .7], '#3c342c', [0, 0, s * .12]));
    }
    return join(out);
}
/** Split birch, stacked chest-high in the street for a winter without coal. */
function buildPiles() {
    const out: BufferGeometry[] = [];
    for (const [x, z, long, turn] of STACKS) for (let row = 0; row < 8; row++) for (let i = 0, n = Math.round(long / .17); i < n - row % 2; i++) {
        const u = (i - (n - 1) / 2 + row % 2 * .5) * .17, k = (i * 5 + row * 3) % 4;
        for (const g of [piece(new CylinderGeometry(.083, .087, 1.06 + k * .03, 7), ['#c9c2b2', '#b5aa96', '#8d7a62', '#d6d0c2'][k], [0, .09 + row * .152, 0], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.07, .07, 1.17 + k * .03, 7), '#caa873', [0, .09 + row * .152, 0], [Math.PI / 2, 0, 0])]) out.push(g.translate(u, 0, 0).rotateY(turn).translate(x, 0, z));
    }
    return join(out);
}
/** Bales for the paper mill, a barrier of planks, and the round pillar for posters. */
function buildOdds() {
    const out: BufferGeometry[] = [], [bx, bz, turn] = BALES;
    for (let i = 0; i < 7; i++) out.push(box([1.02, .58, .92], [(i < 4 ? i - 1.35 : i - 4.9) * .98, i < 4 ? .29 : .87, 0], ['#a89a7a', '#97886a', '#b3a686'][i % 3], [0, (i % 3 - 1) * .07, 0]).rotateY(turn).translate(bx, 0, bz));
    for (const s of [-1, 1]) out.push(box([.12, 1.15, .7], [-3.6 + s * 1.2, .56, -41.6], '#5b4630', [.0, 0, s * .1]));
    out.push(box([2.8, .2, .08], [-3.6, 1.05, -41.3], '#d8d2c4'), box([2.8, .2, .08], [-3.6, .62, -41.3], '#7c3a30'), box([2.8, .2, .08], [-3.6, .62, -41.9], '#d8d2c4'));
    const [x, z] = PILLAR;
    out.push(piece(new CylinderGeometry(.62, .66, 2.7, 24), '#8b8577', [x, 1.45, z]), piece(new CylinderGeometry(.74, .74, .16, 24), '#4c5550', [x, 2.86, z]), piece(new SphereGeometry(.6, 20, 8, 0, 6.3, 0, 1.57), '#4c5550', [x, 2.9, z], undefined, [1, .7, 1]), piece(new CylinderGeometry(.74, .78, .2, 24), GRANITE, [x, .1, z]));
    for (let i = 0; i < 11; i++) { const a = i * .62; out.push(box([.36, .52, .02], [x + Math.sin(a) * .645, 1.05 + i % 3 * .56, z + Math.cos(a) * .645], ['#d9cfb8', '#c9b890', '#e3dccb', '#b7a27e'][i % 4], [0, a, 0])); }
    return join(out);
}
/** An iron basket of coals on three legs. */
function buildBrazier() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; out.push(box([.03, .5, .03], [Math.sin(a) * .3, .58, Math.cos(a) * .3], '#2a2624', [Math.cos(a) * .12, 0, -Math.sin(a) * .12])); }
    for (const [y, r] of [[.36, .27], [.6, .3], [.82, .34]]) out.push(piece(new TorusGeometry(r, .022, 6, 20), '#2a2624', [0, y, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 3; i++) out.push(piece(pipe(.022, .5, .022, 6), '#2a2624', [Math.sin(i * 2.09) * .3, .2, Math.cos(i * 2.09) * .3], [Math.cos(i * 2.09) * -.3, 0, Math.sin(i * 2.09) * .3]));
    return join(out);
}

const WALLS = ['#b89a63', '#93a08a', '#c2ab84', '#a9876b', '#9c9a8c', '#b58f78'];
/** The fronts of the street, with the yards between them, and roofs over the river behind. */
const HOUSES: House[] = [-1, 1].flatMap(s => {
    const out: House[] = [], cuts = YARDS.filter(y => y[0] === s); let from = BRIDGE_END - 3.4, n = 0;
    for (const [, a, b] of [...cuts, [0, STREET_END - 1, 0] as const]) {
        const long = from - a, parts = Math.max(1, Math.round(long / 12));
        for (let i = 0; i < parts; i++, n++) out.push({ at: [s * (KERB + 5.2), 0, from - (i + .5) * long / parts], turn: -s * Math.PI / 2, wide: long / parts, deep: 10.4, floors: 2 + (n * 2 + (s > 0 ? 1 : 0)) % 3, wall: WALLS[(n * 2 + (s > 0 ? 3 : 0)) % 6], trim: '#d8cdb2', roof: '#4e5659', balconies: n % 3 === 1, shop: n % 3 === 0 ? '#4a3a2e' : undefined, seed: 7 + n * 3 + (s > 0 ? 40 : 0) });
        from = b;
    }
    return [...out, ...[0, 1, 2, 3].map((i): House => ({ at: [s * (24 + i * 14.6), 0, BRIDGE_END - 12.5], wide: 14.4, deep: 11, floors: 2 + i % 3, wall: WALLS[(i + (s > 0 ? 2 : 0)) % 6], trim: '#d8cdb2', roof: '#4e5659', seed: 90 + i + (s > 0 ? 7 : 0) }))];
});
const POOLS = [[-2.4, -48.5, 2.6, 1.6], [3.4, -53, 2, 1.4], [-1, -62.4, 3, 1.8], [2.6, -75.5, 2.4, 1.6], [-2.8, -80.5, 2, 1.3], [1.4, -92, 3, 1.7], [-3.6, -11, 1.8, 1.1], [-3.9, -31, 1.8, 1.2], [4.4, -16.4, 1.4, 2.2]] as const;
const ALL: Triple[] = [...BURNING.map(([x, z]): Triple => [x, 0, z]), [6.7, 0, 4.2], [-6.7, 0, -21.4], [6.7, 0, -8.6], [6.7, 0, -34.2], [-5.5, 0, -64.4], [5.5, 0, -78.4], [-5.5, 0, -94]];
const LAMPS: Lamp[] = [...BURNING.map(([x, z]): Lamp => ({ at: [x * .93, 4, z], power: 30, pool: 2.9 })), { at: [BRAZIER[0], 1.15, BRAZIER[1]], colour: '#ff8a3c', power: 26, pool: 3.6, flicker: true }];
/** Lamps along the embankment, and what the river makes of them. */
const QUAY: Triple[] = [-1, 1].flatMap(s => Array.from({ length: 6 }, (_, i): Triple => [s * (13.5 + i * 10.4), 4.1, BRIDGE_END - 1.6]));
const railings = Array.from({ length: 25 }, (_, i) => i).flatMap(i => [-1, 1].map(s => ({ at: [s * 7.3, .12, 6.6 - i * 2.2] as Triple, turn: 0 })));

/** Those who hold the gate are friends. */
const GATE: Member[] = [[-3.4, -103.6, .3, 'breathe', 'greatcoat-1917'], [3.3, -103.9, -.3, 'look', 'sailor'], [-5.2, -106.2, 1.2, 'talk', 'cap-worker'], [-4, -107, -.8, 'listen', 'worker'], [4.6, -106.8, -1.2, 'talk2', 'greatcoat-1917'], [5.8, -106, -2, 'nod', 'cap-man'], [1.2, -108.4, 2.8, 'wait', 'coat-man'], [-1.4, -109.6, 3, 'walk', 'cap-worker'], [2.4, -111.4, 3.1, 'walk', 'sailor']]
    .map(([x, z, facing, clip, kind], i) => ({ kind, position: [x, 0, z], facing, clip, phase: i * 1.3, tint: ['#6d6656', '#4b4a48', '#5a4a3c', '#6b5a48', '#3f4650'][i % 5] }) as Member);

/** Two cadets on horseback, side by side, down the whole street and back. */
function Riders() {
    const stage = useStage(), side = [-.82, .82];
    const place = (raise: number, moving: 'walk' | 'ride', still: 'idle' | 'ride') => (live: Live[], time: number) => {
        const g = stage.night.guards.find(x => x.round.light === 'rider');
        if (!g) return;
        live.forEach((l, i) => {
            const cos = Math.cos(g.face), sin = Math.sin(g.face), clip = g.speed > .15 ? moving : still, behind = i * .5;
            l.x = g.x + cos * side[i] - sin * behind; l.z = g.z - sin * side[i] - cos * behind; l.y = raise; l.facing = g.face + (raise ? g.head * .5 : 0);
            l.rate = clip === 'walk' ? g.speed / .96 : 1; l.fixed = true;
            if (l.clip !== clip) { l.clip = clip; l.since = time; }
        });
    };
    return <>
        <Crowd members={[{ kind: 'horse-dark', position: [-.8, 0, -95] }, { kind: 'horse', position: [.8, 0, -95], phase: 2 }]} clips={['walk', 'idle']} drive={place(0, 'walk', 'idle')} />
        <Crowd members={[{ kind: 'police-armed', position: [-.8, .64, -95], clip: 'ride', tint: '#77716a' }, { kind: 'police-armed', position: [.8, .64, -95], clip: 'ride', phase: 1, tint: '#77716a' }]} drive={place(SADDLE.horse, 'ride', 'ride')} />
    </>;
}

const cart = () => buildCart(1);

export function Liteiny() {
    return <>
        <Sea y={-13} z={-20} size={520} depth={136} color="#1c2a33" calm />
        <group scale={M}>
            <Surface finish="cobble" position={[0, 0, -18]} size={[15, 54]} rotation={[-Math.PI / 2, 0, 0]} repeat={[5, 18]} tint={WET} />
            <Surface finish="cobble" position={[0, 0, -96]} size={[150, 104]} rotation={[-Math.PI / 2, 0, 0]} repeat={[50, 35]} tint={WET} />
            <Surface finish="cobble" position={[0, 0, 44]} size={[150, 74]} rotation={[-Math.PI / 2, 0, 0]} repeat={[50, 25]} tint={WET} />
            <Model build={buildSpan} {...flat} /><Model build={buildQuay} {...flat} /><Many build={buildRailing} spots={railings} roughness={.5} metalness={.5} />
            <Model build={buildTram} position={[TRAM.at[0], 0, TRAM.at[1]]} roughness={.5} metalness={.15} />
            <Model build={cart} position={[WAGON[0], 0, WAGON[1]]} rotation={[0, WAGON[2], 0]} {...flat} />
            <Model build={buildLorry} position={[LORRY[0], 0, LORRY[1]]} rotation={[0, LORRY[2], 0]} metalness={.08} roughness={.78} />
            <Model build={buildOdds} {...flat} /><Model build={buildPiles} {...flat} /><Model build={buildBrazier} position={[BRAZIER[0], 0, BRAZIER[1]]} roughness={.7} metalness={.4} />
            <Houses list={HOUSES} lit={.09} />
            <group position={[0, 0, -126]}><Building build={buildSmolny} lit={.82} /></group>
            {[-1, 1].map(s => <Model key={s} build={buildMaxim} position={[s * 2, 0, -103]} rotation={[0, 0, 0]} metalness={.1} />)}
            <Lamps points={ALL} height={4} />
            {BURNING.map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 4.48, z]}><sphereGeometry args={[.17, 14, 10]} /><meshBasicMaterial color="#ffdf9e" toneMapped={false} /></mesh>)}
            <Puddles pools={POOLS} height={.012} color="#20262c" opacity={.7} />
            <Fire position={[BRAZIER[0], .45, BRAZIER[1]]} scale={.26} /><Fire position={[-6, 0, -108]} scale={.6} /><Fire position={[6.4, 0, -107.4]} scale={.55} />
            <Crowd members={GATE} /><Riders />
            <LampLight lamps={LAMPS} reach={15} />
            <pointLight position={[0, 6.5, -116]} color="#ffc98a" intensity={900} distance={76} decay={1.6} />
            {QUAY.map(([x, y, z]) => <group key={x} position={[x, 0, z]}>
                <mesh position-y={y / 2}><cylinderGeometry args={[.05, .09, y, 8]} /><meshStandardMaterial color={IRON} roughness={.6} /></mesh><mesh position-y={y}><sphereGeometry args={[.17, 12, 9]} /><meshBasicMaterial color="#ffdf9e" toneMapped={false} /></mesh>
                <sprite position={[0, y, .2]} scale={[2.6, 2.6, 1]}><spriteMaterial map={halo()} color="#ff9d45" transparent opacity={.4} blending={AdditiveBlending} depthWrite={false} /></sprite>
                {/* the streak on the water runs towards whoever looks at it */}
                <group position={[0, -6.4, 2]} rotation-y={Math.atan2(-x, 40)}><mesh position-z={11} rotation-x={-Math.PI / 2}><planeGeometry args={[2.6, 26]} /><meshBasicMaterial map={softSprite()} color="#ff9d45" transparent opacity={.22} blending={AdditiveBlending} depthWrite={false} /></mesh></group>
            </group>)}
        </group>
    </>;
}
