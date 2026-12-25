/* A road near Kaesong where the 38th parallel crosses it. Letters were handed over a table here once a week, until June 1950.
   In the other world the barrier has been lifted for good and people have put up market stalls in its place. In metres, the north at -z. */
import { useMemo } from 'react';
import { ConeGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Wood } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { buildMailbag } from '../../walk/things';
import { Building } from '../Building';
import { buildPapers } from '../deskware';
import { Surface, type Placement } from '../greatwar/scenery';
import { GlowBoxes, Sign } from '../helix';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { mason } from '../mason';
import type { Courses } from '../masonry';
import { Model } from '../Model';
import { InstancedBoxes, b, useStage } from '../modern/kit';
import { buildHandcart } from '../traffic/carts';
import { hanok } from './port';
import { MountainChain } from './scenery';

const M = 4.5, HALF = Math.PI / 2;
const KOREAN = 'bold 170px "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
const EARTH: Courses = { mortar: '#b9a988', course: .3, long: 1.2, flemish: false, vary: .4, joint: .03 };

const house = (tone: number, wide: number) => () => { const m = mason(tone); hanok(m, 0, .1, 0, wide, 5.2, tone); return m.done(); };
const houseA = house(0, 8.4), houseB = house(1, 10.4), houseC = house(2, 7.4), houseD = house(5, 9.4);
/** Farmhouses along both sides of the road; thatch stood beside tile in every village here. */
const HOMES: { build: () => ReturnType<typeof houseA>; at: Vec3; turn: number }[] = [
    { build: houseA, at: [-13.5, 0, 10], turn: HALF - .06 }, { build: houseB, at: [-14.6, 0, 24], turn: HALF + .1 }, { build: houseC, at: [13.2, 0, 17.5], turn: -HALF + .08 },
    { build: houseD, at: [13.6, 0, -16], turn: -HALF - .05 }, { build: houseC, at: [-12.8, 0, -19.5], turn: HALF + .06 }, { build: houseA, at: [-15.4, 0, -33], turn: HALF - .1 }, { build: houseB, at: [15.8, 0, -31], turn: -HALF + .1 },
];

/** A cottage of clay with a thick straw roof, tied down with ropes. */
function buildThatch() {
    const out: BufferGeometry[] = [piece(box(6.4, .5, 4.4), '#8f8775', [0, .2, 0]), piece(box(5.8, 2.1, 3.8, .12), '#c2a87c', [0, 1.4, 0])];
    for (const x of [-2.8, -.9, 1, 2.8]) out.push(piece(pipe(.09, 2.2, .09, 8), '#5f4632', [x, 1.45, 1.92]));
    for (const [x, w] of [[-1.85, 1.2], [1.9, 1.1]]) { out.push(piece(box(w, 1.6, .06), '#e6dcc2', [x, 1.35, 1.93])); for (let k = -2; k <= 2; k++) out.push(piece(box(.035, 1.6, .05), '#6e543c', [x + k * w / 5, 1.35, 1.98])); }
    out.push(piece(box(1.2, 1.75, .05), '#3a2c20', [.05, 1.35, 1.93]));
    out.push(piece(new SphereGeometry(1, 34, 16, 0, Math.PI * 2, 0, HALF), '#b79a5e', [0, 2.2, 0], [0, 0, 0], [3.9, 1.75, 2.85]), piece(new CylinderGeometry(1, .96, .3, 34), '#9c7f49', [0, 2.12, 0], [0, 0, 0], [3.92, 1, 2.88]));
    for (let i = -4; i <= 4; i++) { const x = i * .78, h = Math.sqrt(Math.max(.02, 1 - (x / 3.9) ** 2)); for (let k = 0; k < 9; k++) { const a = (k - 4) / 4 * 1.35; out.push(piece(box(.045, .045, .92), '#7f6636', [x, 2.23 + Math.cos(a) * 1.76 * h, Math.sin(a) * 2.88 * h], [a, 0, 0])); } }
    return join(out);
}
const COTTAGES: Spot[] = [{ at: [-22, 0, 2], turn: HALF + .3 }, { at: [21.5, 0, 6], turn: -HALF - .2 }, { at: [22.6, 0, -8], turn: -HALF + .2 }, { at: [-23, 0, 15], turn: HALF - .2 }, { at: [-22, 0, -12], turn: HALF }];

/** Sauce jars on their stone terrace. */
function buildJars() {
    const out: BufferGeometry[] = [piece(box(3.6, .24, 1.8, .05), '#a09a8a', [0, .1, 0])];
    [[-1.3, -.4, 1.1], [-.5, -.45, .95], [.4, -.4, 1.15], [1.3, -.45, .85], [-1.35, .4, .7], [-.75, .42, .55], [-.1, .4, .75], [.6, .42, .6], [1.25, .4, .72]].forEach(([x, z, s], i) => {
        out.push(piece(new LatheGeometry([[0, 0], [.2, 0], [.33, .28], [.35, .46], [.27, .68], [.22, .72], [.25, .76], [0, .76]].map(([r, y]) => new Vector2(r, y)), 22), ['#5d3d2a', '#4b3426', '#6a4630'][i % 3], [x, .22, z], [0, 0, 0], [s, s, s]), piece(new CylinderGeometry(.2, .29, .07, 22), '#3f2c20', [x, .22 + .79 * s, z], [0, 0, 0], [s, s, s]));
    });
    return join(out);
}

/** The barrier: a striped pole on its post, with a stone for a counterweight. */
function buildArm() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 11; i++) out.push(piece(pipe(.062, .52, .062, 12), i % 2 ? '#b3352a' : '#efe9da', [-.9 + i * .52 + .26, 0, 0], [0, 0, HALF]));
    out.push(piece(box(.42, .42, .32, .04), '#6f6a60', [-1.05, -.06, 0]));
    return join(out);
}
function buildPosts() {
    const out: BufferGeometry[] = [];
    for (const [x, h] of [[-3.75, 1.18], [1.42, 1.0]]) out.push(piece(pipe(.09, h, .08, 10), '#6d553b', [x, h / 2, .02]), piece(box(.34, .1, .3), '#4a3a2a', [x, h, 0]));
    return join(out);
}
/** A guard's box of boards with a sloping roof. */
const guardBox = (paint: string, stripe: string) => () => {
    const out: BufferGeometry[] = [piece(box(1.5, .14, 1.5), '#5a4a38', [0, .07, 0]), piece(box(1.7, .08, 1.8), '#4a4f4c', [0, 2.52, .05], [.12, 0, 0])];
    for (const s of [-1, 1]) out.push(piece(box(.07, 2.35, 1.36), paint, [s * .68, 1.28, 0]), piece(box(.08, .3, 1.38), stripe, [s * .685, 1.5, 0]));
    out.push(piece(box(1.36, 2.35, .07), paint, [0, 1.28, -.66]), piece(box(1.36, .42, .07), paint, [0, 2.24, .66])); for (const s of [-1, 1]) out.push(piece(box(.24, 2, .07), paint, [s * .56, 1.1, .66]));
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) out.push(piece(box(.075, 2.32, .02), '#3a352c', [s * .69, 1.28, -.55 + i * .22]));
    return join(out);
};
const southBox = guardBox('#8b8a72', '#e9e4d4'), northBox = guardBox('#7d6f58', '#a33a2e');

/** The table on the line, with a cloth on it and the list to sign. */
function buildExchange() {
    const out: BufferGeometry[] = [piece(box(1.9, .05, .86, .01), '#a5835a', [0, .77, 0]), piece(box(1.5, .012, .88), '#ddd5c0', [0, .802, 0])];
    for (const x of [-.86, .86]) for (const z of [-.34, .34]) out.push(piece(box(.07, .76, .07), '#6d543d', [x, .38, z]));
    out.push(piece(box(1.72, .1, .03), '#7d6145', [0, .69, .36]), piece(box(1.72, .1, .03), '#7d6145', [0, .69, -.36]), piece(box(.26, .02, .36), '#efe8d2', [-.45, .82, .1], [0, .2, 0]), piece(box(.2, .05, .13), '#7a2f28', [.05, .835, .18]), piece(pipe(.03, .06, .03, 12), '#23252a', [.2, .84, -.12]));
    return join(out);
}
const PILE: Spot[] = [{ at: [-1.2, 0, 9.2], turn: .4 }, { at: [-.66, 0, 9.55], turn: 1.4, size: .94 }], ACROSS_PILE: Spot[] = [{ at: [3.9, 0, -2.2], turn: .8 }, { at: [4.4, 0, -1.8], turn: 2, size: .95 }], GIVEN: Spot[] = [{ at: [2.75, .82, -.06], turn: .5, size: .86 }];

/** A flooded field with its rows of young rice. */
const FIELDS: [number, number, number, number, number][] = [[33, 24, 17, 21, .02], [33, 1, 17, 21, .1], [33, -22, 17, 21, .2], [51.5, 13, 17, 23, -.02], [51.5, -12, 17, 23, .06], [-34, 30, 17, 19, .02], [-34, 9, 17, 19, .1], [-34, -12, 17, 19, .2], [-34, -33, 17, 19, .28], [-52.5, 20, 17, 24, 0], [-52.5, -7, 17, 24, .1], [51.5, -37, 17, 22, .16], [33, -44, 17, 19, .26]];
function buildTuft() {
    const out: BufferGeometry[] = []; for (let i = 0; i < 5; i++) { const a = i * 1.26; out.push(piece(new ConeGeometry(.035, .5, 3), ['#7fae45', '#93bd55', '#6c9c3c'][i % 3], [Math.sin(a) * .05, .22, Math.cos(a) * .05], [Math.cos(a) * .32, 0, -Math.sin(a) * .32])); }
    return join(out);
}
const TUFTS: Spot[] = FIELDS.slice(0, 9).flatMap(([x, z, w, d, y]) => { const out: Spot[] = []; for (let i = 0; i < 15; i++) for (let k = 0; k < 20; k++) out.push({ at: [x - w / 2 + .9 + i * (w - 1.6) / 14 + Math.sin(k * 2.3 + i) * .07, y + .02, z - d / 2 + .9 + k * (d - 1.6) / 19], turn: i + k * 1.3, size: .85 + (i * 3 + k) % 4 * .11 }); return out; });
const BANKS: Placement[] = FIELDS.flatMap(([x, z, w, d, y], i) => { const c = i % 2 ? '#7d8a4b' : '#8a8f52'; return [b(x, y + .1, z - d / 2, w + .8, .42, .7, c), b(x, y + .1, z + d / 2, w + .8, .42, .7, c), b(x - w / 2, y + .1, z, .7, .42, d + .7, c), b(x + w / 2, y + .1, z, .7, .42, d + .7, c)]; });
/** Low stone walls before the houses, the ditch stones, the wire that runs off along the line, and the planks over the ditch. */
const YARD: Placement[] = (() => {
    const out: Placement[] = [];
    for (const [x, z, long] of [[-8.6, 17, 10], [-8.7, 28.5, 7], [8.5, 24, 8], [8.7, -22, 9], [-8.4, -27, 11], [8.6, 11.4, 5]]) for (let i = 0; i < long * 3.6; i++) for (let r = 0; r < 4; r++) { const k = Math.sin(i * 12.9 + r * 7.7) * .5 + .5; out.push(b(x + Math.sin(i * 5 + r) * .07, .1 + r * .19 + k * .03, z - long / 2 + i * .278 + r % 2 * .13, .4 - r * .05 + k * .08, .17 + k * .07, .23 + k * .1, ['#9a9280', '#867e6d', '#a39a87', '#7a7364', '#8f8a7c'][(i * 3 + r * 2) % 5], [(k - .5) * .4, k * .9, (.5 - k) * .3])); }
    return out;
})();
const WIRE: Placement[] = Array.from({ length: 34 }, (_, i) => { const x = (i < 17 ? -4.8 - i * 2.6 : 5.2 + (i - 17) * 2.6); return [b(x, .62, 0, .1, 1.24, .1, '#5f4c38'), b(x + (i < 17 ? -1.3 : 1.3), 1.02, 0, 2.6, .018, .018, '#6a6d6c'), b(x + (i < 17 ? -1.3 : 1.3), .62, 0, 2.6, .018, .018, '#6a6d6c'), b(x + (i < 17 ? -1.3 : 1.3), .3, 0, 2.6, .018, .018, '#6a6d6c')]; }).flat();
const TREES: { at: Vec3; tall: number; species: 'oak' | 'pine' | 'poplar' | 'linden'; leaf?: string }[] = [
    { at: [-9.4 * M, 0, 4.2 * M], tall: 6.2 * M, species: 'oak' }, { at: [9.6 * M, 0, -8 * M], tall: 7 * M, species: 'linden' }, { at: [-19 * M, 0, 22 * M], tall: 6 * M, species: 'pine' }, { at: [18.5 * M, 0, 22 * M], tall: 7.5 * M, species: 'pine' }, { at: [-18 * M, 0, -25 * M], tall: 8 * M, species: 'pine' }, { at: [20 * M, 0, -24 * M], tall: 7 * M, species: 'pine' },
    ...Array.from({ length: 12 }, (_, i) => ({ at: [(i % 2 ? 1 : -1) * (6.2 + i % 3 * .4) * M, 0, (-38 - i * 7) * M] as Vec3, tall: 9 * M, species: 'poplar' as const })), ...Array.from({ length: 8 }, (_, i) => ({ at: [(i % 2 ? 1 : -1) * 6.8 * M, 0, (36 + i * 6) * M] as Vec3, tall: 9 * M, species: 'poplar' as const })),
];

/** A stall under a striped cloth, for the market that grew where the barrier stood. */
const stall = (cloth: string, goods: string[]) => () => {
    const out: BufferGeometry[] = [piece(box(2.2, .07, 1), '#a5835a', [0, .8, 0]), piece(box(2.1, .72, .05), '#8a6b48', [0, .42, .42])];
    for (const x of [-1.05, 1.05]) for (const z of [-.45, .5]) out.push(piece(pipe(.03, 2.3, .03, 8), '#6d543d', [x, 1.15, z]));
    for (let i = 0; i < 8; i++) out.push(piece(box(.32, .03, 1.6), i % 2 ? cloth : '#efe8d8', [-1.12 + i * .32, 2.32, .1], [.2, 0, 0]), piece(box(.32, .24, .02), i % 2 ? cloth : '#efe8d8', [-1.12 + i * .32, 2.05, .88]));
    for (let i = 0; i < 26; i++) out.push(piece(new SphereGeometry(.085, 10, 8), goods[i % goods.length], [-.92 + i % 9 * .23, .9 + Math.floor(i / 9) * .06, -.28 + Math.floor(i / 9) * .26], [i, i, 0], [1, .85, 1]));
    return join(out);
};
const melons = stall('#3f6f8c', ['#e8c54a', '#dcb53c', '#8fae4a']), peppers = stall('#a8433a', ['#a8322a', '#c8543a', '#e6dcc0']), cloths = stall('#5d7a4a', ['#d86f7e', '#4f7fb0', '#efe6cf', '#e0b64a']);
const STALLS: [() => BufferGeometry, Vec3, number][] = [[melons, [-4.9, 0, 3.4], HALF], [peppers, [5, 0, 1.4], -HALF], [cloths, [-4.9, 0, -2.6], HALF], [melons, [5, 0, -5.4], -HALF], [peppers, [-4.9, 0, -8.4], HALF], [cloths, [5, 0, 8], -HALF]];
/** Red and blue silk lanterns on a line over the road. */
const lantern = (top: string, low: string) => () => join([piece(pipe(.13, .2, .13, 14), top, [0, .1, 0]), piece(pipe(.13, .2, .13, 14), low, [0, -.1, 0]), piece(pipe(.09, .03, .11, 14), '#c9a24a', [0, .21, 0]), piece(pipe(.11, .03, .09, 14), '#c9a24a', [0, -.21, 0]), piece(box(.02, .22, .02), low, [0, -.33, 0])]);
const red = lantern('#c8352d', '#2b57a0'), blue = lantern('#2b57a0', '#c8352d');
const HANG = [6, 0, -6].flatMap(z => Array.from({ length: 11 }, (_, i) => ({ at: [-5 + i, 3.5 - Math.sin(i / 10 * Math.PI) * .7, z] as Vec3 })));
const REDS: Spot[] = HANG.filter((_, i) => i % 2 === 0), BLUES: Spot[] = HANG.filter((_, i) => i % 2 === 1);
const LINES: Placement[] = [6, 0, -6].flatMap(z => [b(-5.3, 1.9, z, .1, 3.8, .1, '#6d553b'), b(5.3, 1.9, z, .1, 3.8, .1, '#6d553b')]);

const COATS = ['#efe9db', '#dcd4c2', '#e8dcc6', '#cfc8b8', '#d9c9ae'];
const guard = (x: number, z: number, facing: number, tint: string, clip: ClipName, phase: number): Member => ({ kind: 'east-officer', position: [x, 0, z], facing, clip, phase, tint });
/** The two posts, the postmen on both sides, and those who have come to see whether there is a letter. */
const CLOSED: Member[] = [
    guard(-5.1, 4.3, 2.4, '#8a805f', 'wait', 1), guard(-3.2, 2.2, 1.6, '#8a805f', 'look', 4), guard(5.6, -4.3, -.7, '#6f6846', 'wait', 2), guard(-1.6, -1.7, .3, '#6f6846', 'breathe', 6), guard(-2.6, -2.1, .2, '#746c4a', 'look', 3),
    { kind: 'korea-man', position: [2.4, 0, -1.25], facing: 0, clip: 'wait', phase: 2, tint: '#5f6a72' }, { kind: 'korea-man-b', position: [3.3, 0, -1.5], facing: -.5, clip: 'nod', phase: 5, tint: '#6d6a58' },
    { kind: 'hanbok-woman-b', position: [-7.2, 0, 7.6], facing: 2.6, clip: 'wait', phase: 1, tint: COATS[0] }, { kind: 'korea-boy', position: [-6.5, 0, 7.9], facing: 2.7, clip: 'look', phase: 3, tint: '#9a8a68', size: .74 }, { kind: 'hanbok-elder', position: [6.7, 0, 6.1], facing: -2.6, clip: 'think', phase: 2, tint: COATS[1] },
    { kind: 'hanbok-woman', position: [6.1, 0, 7.4], facing: -2.8, clip: 'talk', phase: 6, tint: COATS[2] }, { kind: 'hanbok-man-b', position: [-7.1, 0, 12.5], facing: 1.2, clip: 'idle', phase: 4, tint: COATS[3] },
];
const NORTH_SIDE: Member[] = [
    { kind: 'hanbok-woman', position: [5.9, 0, -9.2], facing: -.3, clip: 'wait', phase: 2, tint: COATS[1] }, { kind: 'korea-woman', position: [6.7, 0, -8.8], facing: -.5, clip: 'look', phase: 4, tint: '#a59a82' }, { kind: 'hanbok-man', position: [-5.6, 0, -11.4], facing: .5, clip: 'think', phase: 1, tint: COATS[0] }, { kind: 'korea-boy', position: [-5, 0, -11], facing: .4, clip: 'wait', phase: 5, tint: '#8b7f66', size: .74 },
];
/** Father, on the last Thursday: forty steps beyond the pole, and no nearer. */
const FATHER: Member = { kind: 'hanbok-elder', position: [.9, 0, -13.5], facing: -.02, clip: 'wait', phase: 0, tint: '#f2ecdf' };
const MARKET: Member[] = (() => {
    const kinds = ['hanbok-woman', 'hanbok-man', 'korea-man', 'hanbok-woman-b', 'hanbok-elder', 'korea-woman', 'hanbok-man-b', 'korea-man-b'], clips: ClipName[] = ['talk', 'nod', 'look', 'listen', 'talk2', 'think'];
    const out: Member[] = STALLS.flatMap(([, [x, , z]], i) => { const s = Math.sign(x); return [{ kind: kinds[(i * 3 + 1) % 8], position: [x + s * .95, 0, z] as [number, number, number], facing: -s * HALF, clip: clips[i % 6], phase: i, tint: COATS[i % 5] }, { kind: kinds[(i * 5) % 8], position: [x - s * 1.25, 0, z + .35] as [number, number, number], facing: s * HALF + .2, clip: clips[(i + 2) % 6], phase: i * 2, tint: COATS[(i + 2) % 5] }, ...i % 2 ? [{ kind: kinds[(i * 5 + 2) % 8], position: [x - s * 1.35, 0, z - .5] as [number, number, number], facing: s * HALF - .3, clip: clips[(i + 4) % 6], phase: i * 3, tint: COATS[(i + 1) % 5] }] : []]; });
    for (let i = 0; i < 9; i++) out.push({ kind: kinds[(i * 3) % 8], position: [(i % 2 ? 1 : -1) * (.9 + i % 3 * .7), 0, -14 - i * 3.6], facing: i % 2 ? 0 : Math.PI, clip: 'stroll', phase: i * .8, tint: COATS[i % 5] });
    out.push({ kind: 'seoul-woman', position: [.9, 0, -12.9], facing: 0, clip: 'read', phase: 2, tint: '#7d8a92' });
    out.push({ kind: 'korea-boy', position: [-1.5, 0, -3.2], facing: .7, clip: 'cheer', phase: 1, tint: '#a08a60', size: .74 }, { kind: 'korea-boy', position: [-.8, 0, -2.6], facing: -2.2, clip: 'clap', phase: 3, tint: '#7d8a92', size: .7 });
    return out;
})();
const GLOWS: Placement[] = [b(-5.66, 1.7, 5.02, .02, .3, .2, '#ffd58a')];

export function Kaesong() {
    const { id } = useStage();
    const open = /open|bloc/.test(id), last = /last|father/.test(id), carried = useDone(last ? 'carried-last-mail' : 'carried-mail');
    const people = useMemo(() => open ? MARKET : [...CLOSED, ...NORTH_SIDE, ...last ? [FATHER] : []], [open, last]);
    return <group>
        <Surface at={[0, .03, -10 * M]} size={[8.6 * M, 150 * M]} kind="gravel" tile={9} softEdge />
        <Surface at={[-13 * M, .02, 0]} size={[15 * M, 90 * M]} kind="stubble" tile={14} softEdge /><Surface at={[13 * M, .02, 0]} size={[15 * M, 90 * M]} kind="stubble" tile={14} softEdge />
        <MountainChain centers={[[-330, -330, 190, 110, 92], [-60, -420, 230, 120, 120], [250, -350, 200, 110, 86], [420, -120, 120, 190, 70], [-430, -60, 120, 190, 64], [120, -300, 120, 60, 44], [330, 210, 150, 110, 50], [-340, 230, 150, 110, 46]]} />
        <Wood trees={TREES} />
        <group scale={M}>
            {HOMES.map(({ build, at, turn }) => <Building key={at.join()} build={build} at={at} turn={turn} courses={EARTH} lit={.02} />)}
            <Many build={buildThatch} spots={COTTAGES} roughness={.95} metalness={0} grain="none" />
            <Many build={buildJars} spots={JARS} roughness={.4} metalness={.05} grain="none" />
            {FIELDS.map(([x, z, w, d, y]) => <mesh key={`${x}${z}`} rotation-x={-HALF} position={[x, y + .12, z]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial color="#8fa6a4" roughness={.09} metalness={.35} userData-grain="none" /></mesh>)}
            <Many build={buildTuft} spots={TUFTS} roughness={.8} metalness={0} grain="none" shadow={false} both />
            <InstancedBoxes items={BANKS} /><InstancedBoxes items={YARD} shadow />
            <Model build={buildPosts} roughness={.85} metalness={0} grain="none" />
            <Model build={buildArm} position={[-3.75, 1.26, 0]} rotation={[0, 0, open ? 1.32 : 0]} roughness={.6} metalness={0} grain="none" />
            {!open && <><InstancedBoxes items={WIRE} shadow />
                <Model build={southBox} position={[-6.4, 0, 4.4]} rotation={[0, HALF, 0]} roughness={.85} metalness={0} grain="none" /><Model build={northBox} position={[6.4, 0, -5.2]} rotation={[0, -HALF, 0]} roughness={.85} metalness={0} grain="none" />
                <Model build={buildExchange} position={[2.5, 0, 0]} roughness={.75} metalness={0} grain="none" /><Model build={buildPapers} position={[3.1, .81, .1]} rotation={[0, .4, 0]} roughness={.95} metalness={0} grain="none" />
                <Many build={buildMailbag} spots={ACROSS_PILE} roughness={.95} metalness={0} grain="none" /><Many build={buildMailbag} spots={PILE} roughness={.95} metalness={0} grain="none" />
                {carried && <Many build={buildMailbag} spots={GIVEN} roughness={.95} metalness={0} grain="none" />}
                <Model build={mailCart} position={[-2.4, 0, 9.6]} rotation={[0, 2.7, 0]} roughness={.8} metalness={.05} grain="none" /><GlowBoxes items={GLOWS} boost={1.1} />
            </>}
            {open && <><InstancedBoxes items={LINES} shadow /><Many build={red} spots={REDS} roughness={.6} metalness={0} grain="none" /><Many build={blue} spots={BLUES} roughness={.6} metalness={0} grain="none" />
                {STALLS.map(([build, at, turn]) => <Model key={at.join()} build={build} position={at} rotation={[0, turn, 0]} roughness={.8} metalness={0} grain="none" />)}
                <Model build={greenCart} position={[2.4, 0, -11]} rotation={[0, .3, 0]} roughness={.8} metalness={.05} grain="none" /></>}
            <Crowd key={open ? 'open' : last ? 'last' : 'first'} members={people} />
        </group>
        <Sign text={open ? '개성 → 서울 60km' : '38선'} at={[(open ? -5.7 : 5.5) * M, 2.25 * M, (open ? 11.06 : 5.36) * M]} width={(open ? 2.4 : 1.7) * M} height={.72 * M} color="#22262a" background="#ece5d2" lit={false} font={KOREAN} />
        {!open && <Sign text="38TH PARALLEL" at={[5.5 * M, 1.66 * M, 5.36 * M]} width={1.7 * M} height={.3 * M} color="#22262a" background="#ece5d2" lit={false} />}
        <group scale={M}><Model build={buildSignPost} position={[open ? -5.7 : 5.5, 0, open ? 11 : 5.3]} roughness={.85} metalness={0} grain="none" /></group>
    </group>;
}
const JARS: Spot[] = [{ at: [-9.6, 0, 11.8], turn: HALF }, { at: [10, 0, -12.4], turn: -HALF }];
const mailCart = buildHandcart('boxes'), greenCart = buildHandcart('greens');
const buildSignPost = () => join([piece(pipe(.06, 2.7, .05, 9), '#5f4c38', [-.7, 1.35, 0]), piece(pipe(.06, 2.7, .05, 9), '#5f4c38', [.7, 1.35, 0])]);
