/* Trenton, eight in the morning after Christmas 1776: two streets that meet at the top of the town, guns where they meet, and a garrison that runs out of its houses into the sleet.
   In metres, inside a scene 1.75 times as large; the streets run down to the north. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, type BufferGeometry, type Group, type PointLight, type Sprite } from 'three';
import { join, piece } from '../../battle/machines';
import { Wood, type Planted } from '../../look/Wood';
import { SADDLE } from '../../people/casting';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { buildSixPounder } from '../../ride/riverKit';
import type { Vec3 } from '../../types';
import { Building } from '../Building';
import { Model } from '../Model';
import { mason } from '../mason';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { ChimneySmoke, GroundPatch, Snowfall } from './field';
import { FERRY_METRE } from './Ferry';
import { buildFence } from './market';
import { Breath, Spindrift } from './winter';

const SNOW = '#dfe7ee', SHINGLE = '#5a5148', WHITE = '#dcd5c4';
/** King Street and Queen Street, seen from the guns: where each begins, and how it bears away from due north. */
const STREETS = [{ x: -3.6, turn: .13 }, { x: 5.2, turn: -.3 }];
/** A place `along` metres down a street and `aside` to the right of its middle. */
const down = (street: number, along: number, aside: number): [number, number] => {
    const { x, turn } = STREETS[street], c = Math.cos(turn), s = Math.sin(turn);
    return [x - s * along + c * aside, -c * along - s * aside];
};

// ─── Houses ────────────────────────────────────────────────────────────────

/** A village house with a snowed-up roof: clapboard, brick or fieldstone. */
const townHouse = (seed: number) => () => {
    const m = mason(seed * 31 + 7), random = mulberry32(seed * 17 + 3), stone = seed % 3 === 2, brick = seed % 3 === 1;
    const W = 7.6 + random() * 2.6, D = 6.6 + random(), H = seed % 4 === 3 ? 3.4 : 5.4, up = 2.7 + random() * .5;
    const wall = stone ? '#8b8273' : brick ? '#87493a' : ['#c9c2ae', '#8f9a96', '#a98d5c', '#7d4436'][seed % 4], blinds = ['#3c4a40', '#36424e', '#54402f', '#ddd6c4'][(seed * 3) % 4];
    if (stone || brick) { m.wall([W, H, D], [0, H / 2, 0], wall); m.box([W + .08, .4, D + .08], [0, .2, 0], '#7d766a'); }
    else {
        m.box([W, H, D], [0, H / 2, 0], wall); m.box([W + .1, .5, D + .1], [0, .25, 0], '#7d766a');
        for (let y = .6; y < H; y += .2) { m.box([W + .04, .022, .04], [0, y, D / 2], '#4d4a44'); for (const s of [-1, 1]) m.box([.04, .022, D + .04], [s * W / 2, y, 0], '#4d4a44'); }
        for (const s of [-1, 1]) m.box([.18, H, .12], [s * (W / 2 - .06), H / 2, D / 2 + .02], WHITE);
    }
    for (const s of [-1, 1]) m.gable(D, up - .1, .3, [s * (W / 2 - .15), H, 0], wall, Math.PI / 2, stone || brick);
    m.roof(W, D, up, [0, H, 0], SHINGLE, 0, .3); m.roof(W - .14, D, up, [0, H + .13, 0], SNOW, 0, .22);
    m.box([W + .3, .16, .24], [0, H - .06, D / 2 + .12], WHITE);
    m.chimney([-W / 2 + .8, H + 1.2, 0], 3, stone ? wall : '#83483a', .8, 1.3, 0); if (W > 9) m.chimney([W / 2 - .8, H + 1.2, 0], 3, stone ? wall : '#83483a', .8, 1.3, 0);
    const front = m.face([0, 0, D / 2]), n = W > 9 ? 2 : 1, side = random() < .5 ? -1 : 1, open = n === 1 ? side * W * .24 : 0;
    front.door(open, 1.05, 2.05, { paint: ['#4d3a2c', '#33473f', '#5b2a22', '#2f3d49'][seed % 4], trim: WHITE, arched: false, pediment: seed % 2 === 0, steps: 1 });
    const spots = n === 1 ? [-side * W * .06, -side * W * .33] : [-W * .37, -W * .2, W * .2, W * .37];
    for (const x of spots) front.sash(x, 1.75, .9, 1.4, { cols: 3, rows: 4, shutters: W > 9 ? undefined : blinds, trim: WHITE });
    if (H > 5) for (const x of n === 1 ? [-W * .32, 0, W * .32] : [-W * .37, -W * .2, 0, W * .2, W * .37]) front.sash(x, 4.2, .85, 1.2, { cols: 3, rows: 4, trim: WHITE });
    for (const s of [-1, 1]) { const end = m.face([s * W / 2, 0, 0], s * Math.PI / 2); end.sash(-1.5, 1.75, .85, 1.35, { trim: WHITE }); if (H > 5) end.sash(1.3, 4.2, .85, 1.2, { trim: WHITE }); end.sash(0, H + .9, .6, .8, { cols: 2, rows: 2, trim: WHITE }); }
    // a drift against the wall, and the woodpile
    for (let i = 0; i < 6; i++) m.box([W / 5, .3 + random() * .2, .7], [-W / 2 + (i + .5) * W / 6, .08, D / 2 + .3], SNOW, [.3, 0, (random() - .5) * .1]);
    for (let i = 0; i < 12; i++) m.box([.2, .2, .9], [W / 2 + .5 + (i % 4) * .22, .12 + Math.floor(i / 4) * .21, D / 2 - 1], ['#6b5038', '#7d6147', '#5b442f'][i % 3]);
    return m.done();
};
const HOUSES = Array.from({ length: 8 }, (_, i) => townHouse(i));

/** The stone barracks at the foot of the town. */
function buildBarracks() {
    const m = mason(58), W = 36, D = 7, H = 5.8;
    m.wall([W, H, D], [0, H / 2, 0], '#8d8474'); m.quoins(W, D, .2, H - .2, [0, 0], '#a79e8b');
    for (const s of [-1, 1]) m.gable(D, 3, .4, [s * (W / 2 - .2), H, 0], '#8d8474', Math.PI / 2, true);
    m.roof(W, D, 3.1, [0, H, 0], SHINGLE, 0, .3); m.roof(W - .2, D, 3.1, [0, H + .13, 0], SNOW, 0, .22);
    for (let i = 0; i < 6; i++) m.chimney([-15 + i * 6, H + 1.8, 0], 2.7, '#8d8474', .8, 1.4, 0);
    const f = m.face([0, 0, D / 2]);
    for (let i = 0; i < 12; i++) { const x = -16.4 + i * 2.98; if (i % 4 === 1) f.door(x, 1.1, 2.1, { paint: '#4a3a2c', trim: WHITE, arched: false, pediment: false, steps: 1 }); else f.sash(x, 1.8, .95, 1.4, { trim: WHITE }); f.sash(x, 4.4, .9, 1.25, { trim: WHITE }); }
    m.box([W - 2, .14, 1.9], [0, 3.05, D / 2 + .9], '#6a5a47'); for (let i = 0; i < 13; i++) m.box([.13, 3, .13], [-W / 2 + 1.4 + i * 2.77, 1.5, D / 2 + 1.7], WHITE);
    return m.done();
}

/** Which house stands where: down both sides of both streets. */
const PLOTS = (() => {
    const out: { at: Vec3; turn: number; kind: number }[] = [];
    let kind = 0;
    const put = (street: number, side: number, from: number, to: number, step: number, off = 8.8) => { for (let z = from; z < to; z += step) { const [x, d] = down(street, z, side * off); out.push({ at: [x, 0, d], turn: STREETS[street].turn - side * Math.PI / 2, kind: kind++ % 8 }); } };
    put(0, -1, 7, 74, 10.6); put(1, 1, 5, 72, 10.8); put(0, 1, 40, 76, 10.6, 8.4); put(1, -1, 42, 76, 11, 8.4);
    return out;
})();
const SMOKE: Vec3[] = PLOTS.filter((_, i) => i % 3 === 0).map(({ at }) => [at[0] * FERRY_METRE, 9.6 * FERRY_METRE, at[2] * FERRY_METRE]);

// ─── People ────────────────────────────────────────────────────────────────

const COATS = ['#46628a', '#6b5842', '#4e5a4a', '#7a6a52', '#54596a'];
const GUNS = [{ at: [-2.6, 0, -1.2] as Vec3, turn: Math.PI + .13, beat: 0 }, { at: [3.4, 0, -1.5] as Vec3, turn: Math.PI - .3, beat: 3.4 }];
const EVERY = 7.2;
const CREWS: Member[] = GUNS.flatMap(({ at: [x, , z], turn }, g) => ([[-1.25, -.3, 'crouch', 1.3], [1.3, -.5, 'wait', -1.2], [-1.5, 1.5, 'urge', .3], [1.6, 1.4, 'look', -.2], [.1, 2.7, 'present', 0]] as const).map(([a, b, clip, face], i): Member => ({
    kind: i % 2 ? 'colonial-worker' : 'musketeer', position: [x - a, 0, z + b], facing: turn + face, clip, tint: i % 2 ? COATS[(g + i) % 5] : '#3a4d70', phase: g * 2 + i * 1.3 })));
/** The first brigade, down King Street with the bayonet. */
const LINE = 30;
const CHARGE: Member[] = Array.from({ length: LINE }, (_, i) => ({ kind: i % 6 === 5 ? 'colonial-worker' : 'musketeer', position: [0, 0, 0], clip: 'charge', tint: COATS[i % 5], phase: (i * .37) % 1.1 }));
const RANK = Array.from({ length: LINE }, (_, i) => ({ aside: (i % 6 - 2.5) * 1.15 + Math.sin(i * 7.1) * .3, back: Math.floor(i / 6) * 1.9 + Math.sin(i * 3.7) * .5, pace: 1 + Math.sin(i * 5.3) * .03 }));
function rush(live: Live[], time: number) {
    const run = 7 + Math.min(33, time * 2.1);
    live.forEach((l, i) => { const r = RANK[i], [x, z] = down(0, run * r.pace - r.back, r.aside); l.x = x; l.z = z; l.facing = Math.PI + STREETS[0].turn; });
}
/** Hessian grenadiers in blue and fusiliers in black, those who had time to dress and those who had not. */
const GARRISON: Member[] = (() => {
    const random = mulberry32(1500), out: Member[] = [], coat = ['#2c3f66', '#26262b', '#2c3f66', '#7c2e2a'];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const [x, z] = down(0, 52 + r * 1.7 + random() * .5, (i - 4) * 1.15 + random() * .3); out.push({ kind: 'hessian', position: [x, 0, z], facing: STREETS[0].turn + (random() - .5) * .3, clip: r ? 'reload' : (['aim', 'fire', 'reload'] as const)[i % 3], tint: coat[i % 4 === 3 ? 1 : 0], phase: random() * 5 }); }
    for (let i = 0; i < 12; i++) { const [x, z] = down(1, 34 + i * 2.7, (i % 2 ? 1 : -1) * (1 + random() * 3.4)); out.push({ kind: i % 3 ? 'hessian' : 'colonial-man-2', position: [x, 0, z], facing: STREETS[1].turn + (random() - .5) * 2, clip: (['run', 'look', 'captive', 'urge'] as const)[i % 4 === 0 ? 1 : i % 4], tint: i % 3 ? coat[i % 4] : '#c9c2b0', phase: random() * 4 }); }
    for (const [s, a, b, clip] of [[0, 45, -2, 'fall2'], [0, 47.5, 2.6, 'lie'], [1, 27, 1.4, 'lie']] as const) { const [x, z] = down(s, a, b); out.push({ kind: 'hessian', position: [x, 0, z], facing: 1 + a, clip, tint: coat[0], phase: 9 }); }
    return out;
})();
const RALL = down(0, 49, .4);
const HORSE: Member[] = [{ kind: 'horse-dark', position: [0, 0, 0], clip: 'idle' }], COLONEL: Member[] = [{ kind: 'colonial-gent', position: [0, SADDLE['horse-dark'], 0], clip: 'ride', tint: '#27365c' }];
/** Washington's men who wait their turn behind the guns, and the horses that brought them. */
const RESERVE: Member[] = (() => {
    const random = mulberry32(26), out: Member[] = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) out.push({ kind: (r + i) % 5 ? 'musketeer' : 'colonial-worker', position: [8.6 + i * 1.1 + random() * .3, 0, 3 + r * 1.6 + random() * .3], facing: Math.PI + .5 + (random() - .5) * .4, clip: (['wait', 'look', 'warm'] as const)[(r + i) % 3], tint: COATS[(r * 2 + i) % 5], phase: random() * 8 });
    out.push({ kind: 'draught', position: [-8.6, 0, 4.4], facing: 2.6, clip: 'idle' }, { kind: 'horse', position: [-10.2, 0, 3.6], facing: 2.4, clip: 'idle', phase: 2 }, { kind: 'colonial-worker', position: [-7.4, 0, 3.4], facing: -2.4, clip: 'wait', tint: '#6b5842' });
    return out;
})();
const BREATHS = [...CREWS, ...RESERVE.slice(0, 8)].filter((_, i) => i % 2 === 0).map(m => ({ at: [m.position[0], 1.55, m.position[2]] as Vec3, facing: m.facing ?? 0 }));

/** A six-pounder that fires, runs back in its ruts and is pushed up again, under its own bank of smoke. */
function Gun({ at, turn, beat }: { at: Vec3; turn: number; beat: number }) {
    const gun = useRef<Group>(null), smoke = useRef<Group>(null), flash = useRef<PointLight>(null), glare = useRef<Sprite>(null);
    const puffs = useMemo(() => { const random = mulberry32(6 + beat * 10); return Array.from({ length: 11 }, (_, i) => ({ out: .6 + random() * 5.4, wide: (random() - .5) * 2.6, up: random() * 1.5, size: 1.6 + random() * 2.4, lag: i * .035 })); }, [beat]);
    useFrame(({ clock }) => {
        const t = (clock.elapsedTime + beat) % EVERY, kick = t < .16 ? t / .16 : Math.max(0, 1 - (t - 1.2) / 2.6);
        if (gun.current) gun.current.position.z = -.85 * Math.min(1, kick);
        if (flash.current) flash.current.intensity = t < .14 ? 520 * (1 - t / .14) : 0;
        if (glare.current) glare.current.material.opacity = t < .12 ? 1 - t / .12 : 0;
        smoke.current?.children.forEach((c, i) => {
            const p = puffs[i], age = Math.max(0, t - p.lag), out = 1 - Math.exp(-age * 3.2);
            c.position.set(p.wide * out + age * .55, 1.1 + p.up * out + age * .22, 1.3 + p.out * out);
            c.scale.setScalar(.3 + p.size * out + age * .42);
            (c as Sprite).material.opacity = .62 * Math.min(1, age * 14) * Math.exp(-age * .52);
        });
    });
    return <group position={at} rotation-y={turn}>
        <group ref={gun}><Model build={buildSixPounder} roughness={.55} metalness={.2} grain="none" /></group>
        <group ref={smoke}>{puffs.map((_, i) => <sprite key={i}><spriteMaterial map={softSprite()} color={i % 3 ? '#cfd3d6' : '#b9bfc4'} transparent opacity={0} depthWrite={false} /></sprite>)}</group>
        <sprite ref={glare} position={[0, 1.05, 1.7]} scale={2.6}><spriteMaterial map={softSprite()} color="#ffca7a" transparent opacity={0} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
        <pointLight ref={flash} position={[0, 1.3, 2]} color="#ffb867" intensity={0} distance={40} decay={1.5} />
    </group>;
}

/** Wheel ruts, spilt cartridges and the ammunition chests behind the guns. */
function buildBattery() {
    const out: BufferGeometry[] = [], box = (size: Vec3, at: Vec3, colour: string, turn = 0) => out.push(piece(new BoxGeometry(...size), colour, at, [0, turn, 0]));
    for (const [x, z, turn] of [[-4.6, 2.6, .3], [-5.2, 3.3, -.2], [1.6, 2.5, .1], [6.1, 1.9, -.5]]) { box([.95, .5, .55], [x, .27, z], '#5a4a37', turn); box([.99, .06, .59], [x, .53, z], '#8c7a5e', turn); box([.9, .04, .5], [x, .58, z], SNOW, turn); }
    for (const { at: [x, , z] } of GUNS) for (const s of [-1, 1]) box([.12, .02, 7], [x + s * .72, .03, z + 3.6], '#8b8578');
    return join(out);
}
const buildPalings = () => buildFence(9);

export function Trenton() {
    const began = useRef<number | null>(null);
    const trees = useMemo((): Planted[] => {
        const random = mulberry32(1776), out: Planted[] = [];
        for (let i = 0; i < 70; i++) { const a = random() * 6.28, r = 64 + random() * 50, x = Math.cos(a) * r, z = Math.sin(a) * r - 34; if (Math.hypot(x, z) > 16) out.push({ at: [x, 0, z], tall: 9 + random() * 8, species: random() < .7 ? 'bare' : 'spruce', leaf: undefined }); }
        for (let i = 0; i < 9; i++) { const [x, z] = down(i % 2, 14 + i * 7, i % 2 ? 4.7 : -4.7); out.push({ at: [x, 0, z], tall: 7 + random() * 3, species: 'bare' }); }
        return out;
    }, []);
    return <group scale={FERRY_METRE}>
        {STREETS.map((s, i) => { const [x, z] = down(i, 40, 0); return <group key={i} position={[x, .02, z]} rotation-y={s.turn}><GroundPatch at={[0, 0, 0]} size={[8.4, 92]} color="#9a958b" seed={4 + i} snow /></group>; })}
        <GroundPatch at={[0, .03, 2]} size={[22, 15]} color="#8f897d" seed={9} snow />
        <Wood trees={trees} />
        {PLOTS.map(({ at, turn, kind }, i) => <Building key={i} build={HOUSES[kind]} at={at} turn={turn} lit={.45} day={.25} />)}
        {(() => { const [x, z] = down(0, 92, -4); return <Building build={buildBarracks} at={[x, 0, z]} turn={.13} lit={.5} day={.25} />; })()}
        {[[0, 24, 6.4], [0, 34, 6], [1, 26, -6.2], [1, 36, -5.8]].map(([s, along, aside], i) => { const [x, z] = down(s, along, aside); return <Model key={i} build={buildPalings} position={[x, 0, z]} rotation={[0, STREETS[s].turn + Math.PI / 2, 0]} roughness={.95} metalness={0} grain="none" />; })}
        <Model build={buildBattery} roughness={.9} metalness={0} grain="none" />
        {GUNS.map(g => <Gun key={g.beat} {...g} />)}
        <Crowd members={CREWS} /><Crowd members={CHARGE} drive={(live, time) => rush(live, time - (began.current ??= time))} /><Crowd members={GARRISON} /><Crowd members={RESERVE} />
        <group position={[RALL[0], 0, RALL[1]]} rotation-y={STREETS[0].turn + .25}><Crowd members={HORSE} /><Crowd members={COLONEL} /></group>
        <group scale={1 / FERRY_METRE}><ChimneySmoke sources={SMOKE} /><Snowfall center={-30} count={2600} /><Spindrift count={90} centre={[0, 0, -30]} /></group>
        <Breath from={BREATHS} />
    </group>;
}
