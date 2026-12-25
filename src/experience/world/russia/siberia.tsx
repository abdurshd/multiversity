/* Chita, beyond Lake Baikal, in the winter of 1828: a log prison behind its stockade, a street of log houses,
   the wives at the fence, a sledge for the post. Built in metres and drawn at 1.72 units to the metre. */
import { useMemo } from 'react';
import { BoxGeometry, SphereGeometry, TorusGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { Model } from '../Model';
import { snowbank } from '../snow';
import { SmokeColumn, useStage } from '../modern/kit';
import { Fire } from '../parts';
import { Candles } from './candles';
import { METRE as M } from './drill';
import { seeded } from './geometry';

const LOGS = ['#6f5038', '#7b5a3e', '#644732', '#84634a'], SNOW = '#eaf1f7', GLOW = '#ffc46e';
type Bits = ReturnType<typeof piece>[];
const log = (out: Bits, length: number, r: number, at: Vec3, along: 'x' | 'z', i: number) => out.push(piece(pipe(r, length, r * .95, 9), LOGS[i % 4], at, along === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]));

/** A house of round logs with crossed corners, a steep roof under deep snow, carved shutters and a porch. */
function house(w: number, d: number, courses: number, seed: number, lit: boolean) {
    const out: Bits = [], r = .15, high = courses * r * 1.86, rise = d * .52;
    for (let i = 0; i < courses; i++) {
        const y = r + i * r * 1.86;
        for (const s of [-1, 1]) { log(out, w + .62, r, [0, y, s * d / 2], 'x', i + seed); log(out, d + .62, r, [s * w / 2, y + r * .93, 0], 'z', i * 3 + seed); }
    }
    // gables of logs, the roof boards and the snow on them
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = high + .1 + i * .27, l = d * (1 - (y - high) / rise) - .1; if (l > .3) log(out, l, r * .92, [s * w / 2, y, 0], 'z', i + seed); }
    const slope = Math.atan2(rise, d / 2), run = Math.hypot(rise, d / 2) + .7;
    for (const s of [-1, 1]) {
        const mid: Vec3 = [0, high + rise / 2 - .16, s * (d / 4 + .16)];
        out.push(piece(new BoxGeometry(w + 1.3, .09, run), '#4b3728', mid, [s * slope, 0, 0]));
        out.push(piece(new BoxGeometry(w + 1.24, .3, run * .97, 14, 1, 6), SNOW, [mid[0], mid[1] + .2, mid[2] + s * .02], [s * slope, 0, 0]));
        out.push(piece(pipe(.15, w + 1.2, .15, 8), SNOW, [0, high - .36 + .24, s * (d / 2 + .52)], [0, 0, Math.PI / 2]));
        for (let i = 0; i < 9; i++) out.push(piece(pipe(.026, .14 + (i * 7 + seed) % 5 * .07, .003, 5), '#cfe2ee', [(i - 4) * (w + .8) / 9, high - .3, s * (d / 2 + .6)], [0, 0, 0]));
    }
    out.push(piece(pipe(.2, w + 1.26, .2, 9), SNOW, [0, high + rise + .16, 0], [0, 0, Math.PI / 2]));
    // chimney
    out.push(piece(new BoxGeometry(.62, 1.5, .62), '#8d5a45', [w * .2, high + rise + .1, -.4]), piece(new BoxGeometry(.78, .14, .78), '#6d4637', [w * .2, high + rise + .8, -.4]), piece(new BoxGeometry(.74, .13, .74), SNOW, [w * .2, high + rise + .93, -.4]));
    // windows with white carved surrounds and blue shutters
    const win = (x: number, z: number, turn: number, on: boolean) => {
        const c = Math.cos(turn), s = Math.sin(turn), put = (g: BoxGeometry, tone: string, dx: number, dy: number, dz: number, roll = 0) => out.push(piece(g, tone, [x + c * dx + s * dz, 1.55 + dy, z - s * dx + c * dz], [0, turn, roll]));
        put(new BoxGeometry(.86, 1.06, .1), '#e3dccb', 0, 0, .14); put(new BoxGeometry(.64, .84, .12), on ? GLOW : '#2c3a48', 0, 0, .15);
        put(new BoxGeometry(.05, .84, .15), '#e3dccb', 0, 0, .15); put(new BoxGeometry(.64, .05, .15), '#e3dccb', 0, .14, .15);
        for (const k of [-1, 1]) put(new BoxGeometry(.4, 1.02, .06), '#4c7084', k * .68, 0, .16);
        put(new BoxGeometry(1.1, .1, .24), '#e3dccb', 0, .62, .18); put(new BoxGeometry(.9, .09, .2), SNOW, 0, .7, .2); put(new BoxGeometry(.94, .08, .2), SNOW, 0, -.52, .2);
    };
    for (const x of w > 6 ? [-w * .32, -w * .1, w * .34] : [-w * .28]) win(x, d / 2, 0, lit && (x < 0 || seed % 2 === 0));
    win(w / 2, 0, Math.PI / 2, lit); win(-w / 2, 0, -Math.PI / 2, false);
    // door and porch
    const px = w > 6 ? w * .12 : w * .22;
    out.push(piece(new BoxGeometry(1.12, 2.1, .16), '#3c2c20', [px, 1.1, d / 2 + .12]), piece(new BoxGeometry(.94, 1.92, .2), '#5a4130', [px, 1.04, d / 2 + .13]), piece(new BoxGeometry(1.7, .16, 1.1), '#6a4e38', [px, .1, d / 2 + .7]), piece(new BoxGeometry(1.9, .12, .5), SNOW, [px, .05, d / 2 + 1.4]));
    for (const k of [-.8, .8]) out.push(piece(pipe(.07, 2.3, .07, 8), LOGS[1], [px + k, 1.2, d / 2 + 1.16]));
    out.push(piece(new BoxGeometry(2, .08, 1.4), '#4b3728', [px, 2.44, d / 2 + .72], [.24, 0, 0]), piece(new BoxGeometry(1.96, .24, 1.36), SNOW, [px, 2.6, d / 2 + .74], [.24, 0, 0]));
    // a bank of earth and snow against the wall
    out.push(piece(new BoxGeometry(w + .9, .5, .5, 10, 1, 1), SNOW, [0, .1, -d / 2 - .2], [-.4, 0, 0]));
    return out;
}
const prison = () => join(house(15, 6.4, 12, 1, true)), cottage = () => join(house(5.6, 5, 9, 2, true)), izba = () => join(house(7.4, 5.4, 10, 3, true)), barn = () => join(house(5, 4.6, 8, 5, false));

/** The stockade: sharpened trunks, a gate that stands open, a sentry box in stripes. */
function buildStockade() {
    const out: Bits = [], random = seeded(1828);
    const wall = (x0: number, z0: number, x1: number, z1: number) => {
        const n = Math.floor(Math.hypot(x1 - x0, z1 - z0) / .31);
        for (let i = 0; i <= n; i++) {
            const t = i / n, h = 2.8 + random() * .24, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, tone = LOGS[Math.floor(random() * 4)];
            out.push(piece(pipe(.155, h, .148, 8), tone, [x, h / 2, z]), piece(pipe(.148, .34, .004, 8), '#8d6c4e', [x, h + .17, z]));
            if (random() > .3) out.push(piece(pipe(.13, .12, .02, 7), SNOW, [x, h + .2, z]));
        }
        const mid = [(x0 + x1) / 2, (z0 + z1) / 2], turn = Math.atan2(-(z1 - z0), x1 - x0), long = Math.hypot(x1 - x0, z1 - z0);
        for (const y of [.8, 2.2]) out.push(piece(new BoxGeometry(long, .13, .1), '#4b3728', [mid[0], y, mid[1]], [0, turn, 0]));
        out.push(piece(new BoxGeometry(long, .5, 1.1), SNOW, [mid[0], .02, mid[1]], [.12, turn, 0]));
    };
    wall(-13, -3.4, -2.6, -3.4); wall(2.6, -3.4, 13, -3.4); wall(-13, -3.4, -13, -16); wall(13, -3.4, 13, -16);
    for (const s of [-1, 1]) {
        out.push(piece(pipe(.24, 4.1, .22, 10), LOGS[0], [s * 2.4, 2.05, -3.4]));
        for (let i = 0; i < 7; i++) out.push(piece(new BoxGeometry(.3, 2.7, .08), LOGS[(i + 1) % 4], [s * (2.35 + i * .06), 1.45, -3.2 + i * .31], [0, s * 1.38, 0]));
    }
    out.push(piece(pipe(.2, 5.6, .2, 10), LOGS[2], [0, 4.05, -3.4], [0, 0, Math.PI / 2]), piece(new BoxGeometry(5.5, .22, .42), SNOW, [0, 4.28, -3.4]));
    // sentry box, black, white and orange
    for (let i = 0; i < 8; i++) out.push(piece(new BoxGeometry(1.16, .28, 1.02), ['#22242a', '#e7e2d4', '#c96f33', '#e7e2d4'][i % 4], [4.4, .16 + i * .28, -2.1]));
    out.push(piece(new BoxGeometry(.78, 1.9, .2), '#141519', [4.4, 1.05, -1.62]), piece(pipe(.92, .6, .06, 4), '#22242a', [4.4, 2.6, -2.1], [0, Math.PI / 4, 0]), piece(pipe(.84, .5, .04, 4), SNOW, [4.4, 2.74, -2.1], [0, Math.PI / 4, 0]));
    return join(out);
}

/** A post sledge: two runners turned up in front, a basket body, straw and a chest. */
function buildSledge() {
    const out: Bits = [], wood = '#7a5638';
    for (const s of [-1, 1]) {
        out.push(piece(new BoxGeometry(.08, .1, 2.7), wood, [s * .46, .08, -.1]), piece(new TorusGeometry(.42, .045, 7, 16, Math.PI * .62), wood, [s * .46, .46, 1.26], [0, -Math.PI / 2, 0]).rotateX(0));
        for (const z of [-1.1, -.3, .5]) out.push(piece(new BoxGeometry(.06, .4, .06), wood, [s * .44, .3, z]));
        out.push(piece(new BoxGeometry(.06, .5, 2), '#8c5b36', [s * .52, .74, -.3], [0, 0, -s * .2]), piece(new BoxGeometry(.08, .06, 2.1), '#a53f32', [s * .58, 1, -.3]), piece(pipe(.03, 2.9, .03, 7), wood, [s * .5, .66, 2.4], [Math.PI / 2 - .08, 0, 0]));
    }
    out.push(piece(new BoxGeometry(1, .06, 2.1), wood, [0, .52, -.3]), piece(new BoxGeometry(1.1, .72, .07), '#8c5b36', [0, .86, -1.32], [-.24, 0, 0]), piece(new BoxGeometry(.92, .26, 1.5), '#c9a862', [0, .64, -.5]));
    out.push(piece(new BoxGeometry(.8, .4, .5), '#5a3b28', [0, .9, -.9]), piece(new BoxGeometry(.84, .05, .54), '#2c2620', [0, 1.02, -.9]), piece(new BoxGeometry(.9, .16, .8), '#5d4a55', [0, .82, .06]), piece(new BoxGeometry(.34, .06, .24), '#efe6cf', [.12, 1.13, -.9], [0, .3, 0]));
    out.push(piece(new TorusGeometry(.4, .045, 8, 18, Math.PI), '#a53f32', [0, 1.32, 3.1]), piece(new SphereGeometry(.07, 10, 8), '#d0a648', [0, 1.6, 3.1]));
    return join(out);
}
/** A stack of split logs, a well with its beam, benches by the wall for the lesson. */
function buildYard() {
    const out: Bits = [];
    for (let row = 0; row < 5; row++) for (let i = 0; i < 13 - row; i++) out.push(piece(pipe(.13, .9, .13, 7), LOGS[(i + row) % 4], [-9.6 + (i + row / 2) * .27, .14 + row * .23, 1.2], [Math.PI / 2, 0, 0]), piece(pipe(.115, .02, .115, 7), '#c79f72', [-9.6 + (i + row / 2) * .27, .14 + row * .23, 1.66], [Math.PI / 2, 0, 0]));
    out.push(piece(new BoxGeometry(3.1, .2, 1), SNOW, [-7.95, 1.36, 1.2]));
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { log(out, 1.4, .09, [-3.4, .1 + i * .17, 5.8 + s * .6], 'x', i); log(out, 1.4, .09, [-3.4 + s * .6, .18 + i * .17, 5.8], 'z', i + 1); }
    out.push(piece(pipe(.11, 3.2, .1, 8), LOGS[0], [-5, 1.6, 5.8]), piece(pipe(.07, 5.2, .05, 8), LOGS[1], [-4.2, 3.3, 5.8], [0, 0, -1.25]), piece(pipe(.012, 2.2, .012, 5), '#8d7a5c', [-1.8, 3, 5.8]), piece(pipe(.16, .3, .19, 12), '#6a4e38', [-1.8, 1.8, 5.8]));
    return join(out);
}
/** Benches and a board for the lesson, with the first letters of the alphabet on it. */
function buildSchool() {
    const out: Bits = [];
    for (const z of [1.1, 2.3]) out.push(piece(new BoxGeometry(2.6, .08, .32), '#8a6746', [4, .46, z]), piece(new BoxGeometry(.1, .44, .28), LOGS[0], [3, .22, z]), piece(new BoxGeometry(.1, .44, .28), LOGS[0], [5, .22, z]));
    out.push(piece(new BoxGeometry(1.3, .9, .06), '#23302c', [4.2, 1.4, -.5], [0, -.5, 0]), piece(new BoxGeometry(1.42, 1.02, .04), '#6a4e38', [4.21, 1.4, -.53], [0, -.5, 0]), ...[-.5, .5].map(k => piece(new BoxGeometry(.07, 1.9, .07), '#6a4e38', [4.2 + k * .9, .95, -.56 + k * .5])));
    // А Б В, in chalk
    const chalk = (x: number, y: number, w: number, h: number, roll = 0) => out.push(piece(new BoxGeometry(w, h, .012), '#efeadc', [4.2 + x * .878, 1.42 + y, -.5 + .035 + x * .479], [0, -.5, roll]));
    chalk(-.42, 0, .03, .34, -.28); chalk(-.32, 0, .03, .34, .28); chalk(-.37, -.04, .11, .03);
    chalk(-.06, 0, .03, .34); chalk(.02, .16, .17, .03); chalk(.02, -.01, .15, .03); chalk(.02, -.16, .15, .03); chalk(.09, -.085, .03, .17);
    chalk(.3, 0, .03, .34); chalk(.37, .16, .13, .03); chalk(.37, .01, .13, .03); chalk(.37, -.16, .13, .03); chalk(.43, .085, .03, .15); chalk(.44, -.075, .03, .17);
    return join(out);
}
/** Trodden paths and sledge ruts in the snow, and banks beside them. */
function buildPaths() {
    const out: Bits = [], random = seeded(77);
    for (const s of [-.46, .46]) for (let i = 0; i < 40; i++) out.push(piece(new BoxGeometry(1.1, .015, .1), '#b7c8d8', [-24 + i * 1.2, .035, 4.1 + s + Math.sin(i * .3) * .5], [0, -Math.cos(i * .3) * .13, 0]));
    for (let i = 0; i < 260; i++) { const t = random(), way = i % 2 ? [t * 1.6 + (random() - .5) * 1.4, 6 - t * 12] : [-7 + t * 14, 2.4 + (random() - .5) * 2.6]; out.push(piece(new SphereGeometry(.1, 6, 4), i % 3 ? '#b4c5d5' : '#c5d3df', [way[0], .03, way[1]], [0, random() * 3, 0], [.8, .18, 1.5])); }
    for (const [x, z, long, wide, high, turn, seed] of [[-15, 8.6, 24, 3.6, .75, .05, 2], [12, 9.4, 30, 4.2, .8, -.06, 5], [-15.6, .4, 21, 2.2, .5, .03, 8], [9.5, -.9, 19, 2.4, .5, -.04, 12]]) out.push(piece(snowbank(long, wide, high, seed), SNOW, [x, .02, z], [0, turn, 0]));
    return join(out);
}

const at = (x: number, z: number, y = 0): Vec3 => [x * M, .16 + y * M, z * M];
const HOUSES: { build: () => ReturnType<typeof join>; at: Vec3; turn: number; smoke: [number, number, number] }[] = [
    { build: prison, at: at(0, -10.6), turn: 0, smoke: [3, 6.9, -11] }, { build: izba, at: at(-13.6, -1.2), turn: .7, smoke: [-12.6, 5.9, -2.5] }, { build: cottage, at: at(9.4, .8), turn: -.62, smoke: [10, 5.2, .3] },
    { build: barn, at: at(-22.5, 1.5), turn: .5, smoke: [0, 0, 0] }, { build: izba, at: at(18.6, 5.2), turn: -1.1, smoke: [19.6, 5.9, 6.4] }, { build: cottage, at: at(-20.4, -11), turn: .9, smoke: [-19.6, 5.2, -12] },
];
const wool = ['#5d5148', '#6b5846', '#4b5868', '#74503f', '#54604f'];

export function Siberia1828() {
    const { id, line, ending } = useStage();
    const lesson = id === 'lesson' || ending === 'school', leaving = id === 'post';
    const people = useMemo((): Member[] => [
        // the other wives, beside Ekaterina Trubetskaya at the open gate
        { kind: 'winter-woman', position: [1.1, .16, 5.2], facing: 3.0, clip: 'look', tint: '#3f5a66', phase: 3 }, { kind: 'winter-woman', position: [-.9, .16, 4.8], facing: 2.9, clip: 'talk', tint: '#6d4a3c', phase: 5 },
        { kind: 'headscarf-woman', position: [-3.4, .16, 6.8], facing: 2.4, clip: 'wait', tint: '#7a4038', phase: 2 },
        // the husbands, in grey, on the prison side
        ...Array.from({ length: 11 }, (_, i): Member => ({ kind: ['muzhik-2', 'winter-man', 'muzhik', 'winter-man-2'][i % 4], position: [-2.6 + (i % 6) * 1.5 + (i > 5 ? .7 : 0), .16, -7.8 - Math.floor(i / 6) * 2.4], facing: (i % 3 - 1) * .3, clip: (['look', 'wait', 'listen', 'talk', 'breathe', 'nod'] as const)[i % 6], phase: i * 1.7, tint: i % 2 ? '#6f7073' : '#5f6264' })),
        ...([[-4.9, -4.6, .3], [6.3, -4.4, -.2]] as const).map(([x, z, f], i): Member => ({ kind: 'guard-1825', position: [x, .16, z], facing: f, clip: 'breathe', tint: '#59626a', phase: i * 4 })),
        // villagers
        { kind: 'muzhik', position: [-15.4, .16, 9.6], facing: 1.2, clip: 'stroll', tint: wool[1], phase: 2 }, { kind: 'headscarf-woman', position: [-7.4, .16, 12.4], facing: 2.2, clip: 'look', tint: wool[3], phase: 4 },
        ...(leaving ? [{ kind: 'yamshchik', position: [-13.6, .16 + .5 * M, 7.3], facing: -Math.PI / 2, clip: 'sit', tint: '#6b5846' } as Member] : [{ kind: 'yamshchik', position: [-6.6, .16, 9.1], facing: -2.4, clip: 'wait', tint: '#6b5846', phase: 1 } as Member]),
        // the lesson: a teacher at the board and children on the benches
        ...(lesson || id === 'letters-choice' ? [
            { kind: 'winter-man', position: [5.5, .16, -.3], facing: .35, clip: lesson ? 'present' : 'wait', tint: '#4e5964', phase: 2 } as Member, { kind: 'winter-woman', position: [3.2, .16, 1.7], facing: 1.4, clip: 'nod', tint: '#5a3f56', phase: 6 } as Member,
            ...Array.from({ length: 8 }, (_, i): Member => ({ kind: i % 2 ? 'muzhik-girl' : 'muzhik-boy', position: [5.6 + (i % 4) * 1.04, .16, (i > 3 ? 3.95 : 1.9)], facing: 3.2, clip: 'sit', phase: i * 1.3, tint: wool[i % 5], size: .96 + i % 3 * .05 })),
        ] : []),
    ], [id, lesson, leaving]);
    const horses = useMemo((): Member[] => [0, 1].map((k): Member => ({ kind: k ? 'horse-dark' : 'horse', position: [leaving ? -18.8 : -13, .16, 7.05 + (k ? 1.15 : -.9)], facing: -Math.PI / 2, clip: leaving ? 'walk' : 'idle', phase: k * 2 })), [leaving]);
    const trees = useMemo((): Planted[] => {
        const random = seeded(1861);
        return Array.from({ length: 190 }, (_, i) => {
            const a = -Math.PI * (.02 + random() * .96), r = 42 + random() * 74, x = Math.cos(a) * r * 1.25, z = Math.sin(a) * r * .8 - 8;
            return { species: i % 6 ? 'spruce' : 'pine', at: [x, .1, z], tall: 9 + random() * 11, leaf: ['#74857f', '#5b6f66', '#8c9a98'][i % 3] };
        });
    }, []);
    return <>
        {HOUSES.map((h, i) => <Model key={i} build={h.build} position={h.at} rotation={[0, h.turn, 0]} scale={M} roughness={.9} metalness={0} grain="none" />)}
        {HOUSES.map((h, i) => h.smoke[1] > 0 && <SmokeColumn key={i} at={[h.smoke[0] * M, h.smoke[1] * M, h.smoke[2] * M]} height={16} color="#b9c0c8" spread={.42} count={9} />)}
        <Model build={buildStockade} position={[0, .16, 0]} scale={M} roughness={.92} metalness={0} grain="none" />
        <Model build={buildYard} position={[0, .16, 0]} scale={M} roughness={.9} metalness={0} grain="none" />
        {(lesson || id === 'letters-choice') && <Model build={buildSchool} position={[0, .16, 0]} scale={M} roughness={.9} metalness={0} grain="none" />}
        <Notable model="trubetskaya" at={[2.9, .16, 7]} facing={id === 'road' && line === 1 ? -.7 : -2.9} metre={M} clip={id === 'road' && line === 1 ? 'talk' : 'listen'} />
        <Model build={buildPaths} position={[0, .14, 0]} scale={M} roughness={.96} metalness={0} grain="none" />
        <Model build={buildSledge} position={[leaving ? -14.2 : -8.4, .16, 7.2]} rotation={[0, -Math.PI / 2, 0]} scale={M} roughness={.8} metalness={0} grain="none" />
        <Wood trees={trees} />
        <Crowd metre={M} members={people} />
        <Crowd key={leaving ? 'go' : 'stay'} metre={M} members={horses} />
        <Fire position={[-1.4, .16, 1.6]} scale={.6} />
        <Candles at={[]} light={[3, 4, -3]} power={26} reach={13} />
        <pointLight position={[14, 3.4, 5]} color="#ffb765" intensity={26} distance={12} decay={1.8} />
        <pointLight position={[-19, 3.4, 3.4]} color="#ffb765" intensity={24} distance={12} decay={1.8} />
    </>;
}
