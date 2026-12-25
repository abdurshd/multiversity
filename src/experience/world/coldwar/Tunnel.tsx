/* Tunnel 57, Berlin, October 1964: the cellar of an empty bakery in Bernauer Strasse, from which students dug for half a year, and the yard
   in the east where the tunnel came up inside a shed. In metres. The floor of the cellar lies DOWN above the bottom of the shaft. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CylinderGeometry, DodecahedronGeometry, type Group, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { buildClay } from '../../walk/things';
import { Building } from '../Building';
import { buildPapers, buildTelephone } from '../deskware';
import { Surface, type Placement } from '../greatwar/scenery';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { mason } from '../mason';
import type { Courses } from '../masonry';
import { Model } from '../Model';
import { b, InstancedBoxes, TextPlate, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';

const M = 4.5, HALF = Math.PI / 2;
/** Height of the cellar floor, in metres. */
const DOWN = 3.2, HIGH = 2.75, SHAFT = { x: .6, z: -2.2, half: .85 };
const OLD_BRICK: Courses = { mortar: '#8f8576', course: .085, long: 2.9, flemish: false, vary: .55, joint: .013 };

/** A shell that is looked at from inside: its faces and normals turned round. */
function within(shell: BufferGeometry) {
    const index = shell.index!, normal = shell.attributes.normal;
    for (let i = 0; i < index.count; i += 3) { const a = index.getX(i); index.setX(i, index.getX(i + 1)); index.setX(i + 1, a); }
    for (let i = 0; i < normal.count; i++) normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i));
    return shell;
}
function buildCellar() {
    const m = mason(1964), brick = '#8d5b47', y = DOWN + HIGH / 2;
    m.wall([11.4, HIGH, .4], [0, y, -5.2], brick); m.wall([11.4, HIGH, .4], [0, y, 8.2], brick); m.wall([.4, HIGH, 13.4], [5.7, y, 1.5], brick);
    // the west wall has the arch to the coal room and the stairs
    m.wall([.4, HIGH, 6.4], [-5.7, y, -2], brick); m.wall([.4, HIGH, 4.6], [-5.7, y, 5.9], brick); m.wall([.4, .7, 2.4], [-5.7, DOWN + HIGH - .35, 2.4], brick); m.wall([.4, HIGH, 3.4], [-8.3, y, 2.4], '#77503f'); m.wall([2.6, HIGH, .3], [-7, y, .9], '#77503f'); m.wall([2.6, HIGH, .3], [-7, y, 3.9], '#77503f');
    for (let i = 0; i < 8; i++) m.box([.62, .18 * (i + 1), 2.5], [-6.2 - i * .28, DOWN + .09 * (i + 1), 2.4], i % 2 ? '#8b8577' : '#7d786c');
    // iron beams with shallow brick vaults between them
    for (let i = 0; i < 9; i++) m.box([11.2, .22, .14], [0, DOWN + HIGH - .1, -4.9 + i * 1.6], '#4a3d35');
    for (let i = 0; i < 8; i++) m.walls(within(new CylinderGeometry(1.1, 1.1, 11.2, 22, 1, true, -.82, 1.64)), '#9a6a52', [0, DOWN + HIGH - .74, -4.1 + i * 1.6], [-HALF, 0, HALF]);
    m.box([12.2, .2, 14.2], [0, DOWN + HIGH + .5, 1.5], '#3a302a');
    for (const z of [-1, 4.4]) { m.wall([.62, HIGH, .62], [-2.4, y, z], brick); m.wall([.62, HIGH, .62], [3.6, y, z], brick); }
    return m.done();
}
/** The stone floor with the hole in it, boards along the edge, and the shaft below. */
const FLOOR: Placement[] = (() => {
    const { x, z, half } = SHAFT, d = .4, out: Placement[] = [];
    for (const [x0, x1, z0, z1] of [[-5.6, x - half, -5.1, 8.1], [x + half, 5.6, -5.1, 8.1], [x - half, x + half, -5.1, z - half], [x - half, x + half, z + half, 8.1]]) { const nx = Math.ceil((x1 - x0) / 1.05), nz = Math.ceil((z1 - z0) / 1.05), w = (x1 - x0) / nx, l = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) out.push(b(x0 + (i + .5) * w, DOWN - d / 2 + Math.sin(i * 5 + k * 3) * .008, z0 + (k + .5) * l, w - .008, d, l - .008, ['#5d5a54', '#55524c', '#63605a', '#5a5751'][(i * 3 + k * 5) % 4])); }
    out.push(b(-7, DOWN - .2, 2.4, 2.6, .4, 3, '#6a6256'));
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = .2 + i * .36; out.push(b(x + s * (half + .05), y, z, .1, .33, 1.8, i % 2 ? '#8a6d49' : '#775d3e'), b(x, y, z - half - .05, 1.8, .33, .1, i % 2 ? '#7f6443' : '#8f724d')); if (i > 3) out.push(b(x, y, z + half + .05, 1.8, .33, .1, '#7f6443')); }
    for (const [u, v, w, l] of [[0, half + .14, 2.1, .24], [0, -half - .14, 2.1, .24], [half + .14, 0, .24, 1.5], [-half - .14, 0, .24, 1.5]]) out.push(b(x + u, DOWN + .06, z + v, w, .14, l, '#9a7b50'));
    return out;
})();
function buildLadder() { const out: BufferGeometry[] = []; for (const s of [-1, 1]) out.push(piece(box(.07, 4.4, .06), '#a07f52', [s * .22, 2.2, 0])); for (let i = 0; i < 14; i++) out.push(piece(pipe(.018, .44, .018, 7), '#8a6a42', [0, .25 + i * .31, 0], [0, 0, HALF])); return join(out); }
/** Three poles, a wheel and a rope: every bucket of Berlin clay came up on it. */
function buildTripod() {
    const out: BufferGeometry[] = []; for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; out.push(piece(pipe(.045, 2.62, .04, 9), '#96774c', [Math.sin(a) * .56, 1.24, Math.cos(a) * .56], [Math.cos(a) * -.44, 0, Math.sin(a) * .44])); }
    out.push(piece(new TorusGeometry(.17, .03, 9, 24), '#3a3c3e', [0, 2.16, 0]), piece(pipe(.16, .025, .16, 20), '#5a5d5f', [0, 2.16, 0], [HALF, 0, 0]), piece(pipe(.02, .5, .02, 6), '#3a3c3e', [0, 2.38, 0])); return join(out);
}
const buildBucket = () => join([piece(pipe(.15, .32, .19, 18), '#6d7478', [0, .16, 0]), piece(new TorusGeometry(.19, .012, 6, 22), '#8d9498', [0, .32, 0], [HALF, 0, 0]), piece(new TorusGeometry(.18, .008, 6, 18, Math.PI), '#3a3c3e', [0, .32, 0]), ...[0, 1, 2, 3, 4].map(i => piece(new SphereGeometry(.09, 9, 7), i % 2 ? '#8a6a44' : '#7a5c3a', [Math.sin(i * 1.3) * .07, .32, Math.cos(i * 1.3) * .07], [i, 0, i]))]);
function Winch() {
    const load = useRef<Group>(null);
    useFrame(({ clock }) => { if (!load.current) return; const t = clock.elapsedTime * .16 % 2, k = t < 1 ? t : 2 - t; load.current.position.y = .3 + k * (DOWN + .5); load.current.rotation.y = Math.sin(clock.elapsedTime * .7) * .5; });
    return <group position={[SHAFT.x, 0, SHAFT.z]}><group position-y={DOWN}><Model build={buildTripod} roughness={.7} metalness={.15} grain="none" /></group><group ref={load}><Model build={buildBucket} roughness={.5} metalness={.3} grain="none" /><mesh position-y={2.4}><cylinderGeometry args={[.012, .012, 3.8, 5]} /><meshStandardMaterial color="#b39d70" /></mesh></group></group>;
}
/** Two hundred tons of clay had to stay in the house, or the neighbours would have asked. */
function buildHeap() {
    const out: BufferGeometry[] = [piece(new SphereGeometry(1, 30, 16, 0, Math.PI * 2, 0, HALF), '#5f4b38', [0, 0, 0], [0, 0, 0], [1.05, .82, 1.05])], r = mulberry32(57);
    for (let i = 0; i < 420; i++) { const a = r() * 6.28, u = r() * 1.35, s = .018 + r() ** 2.4 * .075; out.push(piece(new DodecahedronGeometry(s, 0), ['#6d5740', '#5d4a37', '#776049', '#544332'][i % 4], [Math.sin(a) * Math.sin(u) * 1.03, Math.cos(u) * 1.0, Math.cos(a) * Math.sin(u) * 1.03], [r() * 3, r() * 3, 0], [1.2, .8, 1])); }
    return join(out);
}
const HEAPS: Spot[] = [{ at: [4.3, DOWN - .1, -3.2], turn: 1, size: 1.75 }, { at: [4.6, DOWN - .1, .6], turn: 2, size: 1.6 }, { at: [4.5, DOWN - .1, 2.9], turn: .3, size: 1.35 }, { at: [-4.4, DOWN - .1, -4.3], turn: 2.6, size: 1.5 }, { at: [-2.4, DOWN - .1, -4.9], turn: 4, size: 1.2 }, { at: [4.7, DOWN - .1, 7.2], turn: 5, size: 1.5 }, { at: [2.9, DOWN - .1, -4.8], turn: 5, size: 1.4 }];
const BOXES: Spot[] = [{ at: [-1.3, DOWN, -2.7], turn: .3 }, { at: [-1.35, DOWN, -3.4], turn: .1 }], EMPTIED: Spot[] = [{ at: [2.75, DOWN + .05, 1.2], turn: 1.3 }];
/** What the bakery left, what the students brought. */
function buildStores() {
    const out: BufferGeometry[] = [];
    out.push(piece(box(1.5, .06, .7), '#8d7354', [-3.9, .74, 5.8]), ...[[-4.55, 5.55], [-3.25, 5.55], [-4.55, 6.05], [-3.25, 6.05]].map(([x, z]) => piece(box(.06, .74, .06), '#6d573f', [x, .37, z])));
    for (let i = 0; i < 7; i++) out.push(piece(box(.22, .035, 2.3), i % 2 ? '#b08d5c' : '#9f7d50', [-1 + i * .1, .05 + i % 4 * .04, 6.9], [0, .03 * i, 0]));
    for (let i = 0; i < 5; i++) { out.push(piece(pipe(.018, 1.25, .018, 7), '#a98a5a', [-5.35, .72, -.6 + i * .28], [0, 0, .12]), piece(box(.025, .3, .22), '#6d7478', [-5.27, .14, -.6 + i * .28], [0, 0, .12])); }
    for (const [x, z, t] of [[-4.6, 7.3, .1], [-2.6, 7.35, -.05]]) out.push(piece(box(1.9, .18, .8, .06), '#7f8791', [x, .14, z], [0, t, 0]), piece(box(1.2, .1, .82, .04), '#7a4f42', [x + .3, .26, z], [0, t, 0]), piece(box(.42, .13, .5, .05), '#d9d4c6', [x - .7, .29, z], [0, t, .1]));
    for (let i = 0; i < 6; i++) out.push(piece(box(.5, .24, .74, .09), '#c9bfa6', [2.6 + i % 2 * .54, .14 + Math.floor(i / 2) * .22, 7.4], [0, i * .2, 0]));
    // stove pipe for the air, elbow after elbow, out of an old fan
    for (let i = 0; i < 6; i++) out.push(piece(pipe(.08, .98, .08, 14), '#8b9296', [-1.9 + 0, 2.38, -1 + i * 1.0], [HALF, 0, 0]), piece(pipe(.088, .06, .088, 14), '#6b7276', [-1.9, 2.38, -.5 + i * 1.0], [HALF, 0, 0]));
    out.push(piece(pipe(.08, 2.2, .08, 14), '#8b9296', [-.85, 2.38, -1.5], [0, 0, HALF]), piece(pipe(.08, 2.3, .08, 14), '#8b9296', [.16, 1.3, -1.52]), piece(box(.5, .5, .4), '#4e5a52', [-1.9, 2.3, 4.7])); return join(out);
}
const LAMPS: Vec3[] = [[-1, DOWN + 2.12, 1.4], [-3.8, DOWN + 2.12, 5.4], [2.4, DOWN + 2.12, 4.6], [.6, DOWN + 2.3, -3.6]], BULB: Spot[] = LAMPS.map(at => ({ at }));
const bulb = () => piece(new SphereGeometry(.05, 14, 10), '#ffe2ad');
const CORDS: Placement[] = LAMPS.map(([x, y, z]) => b(x, y + .3, z, .015, .55, .015, '#1f1f1f'));

const say = (kind: string, x: number, z: number, facing: number, clip: ClipName, phase: number, tint: string): Member => ({ kind, position: [x, DOWN, z], facing, clip, phase, tint });
const DIGGERS: Member[] = [say('cap-worker', -.62, -1.7, 1.9, 'urge', 1, '#6d6a5c'), say('suit-man-b', -4.1, 5, .2, 'talk', 3, '#5f6a70'), say('cap-worker', 2.1, 3.6, .9, 'look', 5, '#7a6c56'), say('utility-woman', -2.9, 4.9, -.5, 'listen', 2, '#7f8791'), say('cap-man', 1.9, 6, 2.8, 'rest', 4, '#665e50')];
/** The second night: they come up out of the ground one by one, in their good shoes. */
const ARRIVED: Member[] = [say('cap-worker', -.62, -1.7, 1.9, 'urge', 1, '#6d6a5c'), say('dress-woman', .3, .3, .5, 'cheer', 2, '#8a5f55'), say('cap-man', 1, .5, -1.2, 'talk2', 4, '#5c6470'), say('scarf-woman', -2, 1.6, 1.4, 'clap', 1, '#8f8570'), say('girl', -1.4, 1.9, 1.6, 'look', 3, '#a35a50'), say('elder-coat', 1.9, 2.2, -.8, 'think', 5, '#5b5850'), say('utility-woman', 2.6, 1.9, -1.1, 'nod', 6, '#6c7a86'), say('boy', .4, 2.6, .2, 'wait', 2, '#5f6f5a'), say('coat-man', -.4, 3.2, 1, 'breathe', 7, '#4f4b45'), say('dress-woman', -3, 3, 1.2, 'talk', 3, '#7f6a55'), say('suit-man-b', -4.1, 5, .2, 'look', 3, '#5f6a70'), say('winter-man', 1.3, 4.4, -2.4, 'talk', 1, '#6a6458'), say('scarf-woman', .3, 4.6, 2.6, 'listen', 8, '#7a5a66')].map(m => m.kind === 'girl' || m.kind === 'boy' ? { ...m, size: .76 } : m);

// ─── The yard at Strelitzer Strasse 55 ─────────────────────────────────────

const PLASTER: Courses = { mortar: '#7d766a', course: .085, long: 2.9, flemish: false, vary: .4, joint: .01 };
/** Where the plaster has come off, course by course, the bricks show. */
function bare(f: ReturnType<ReturnType<typeof mason>['face']>, x: number, y: number, seed: number) {
    const r = mulberry32(seed + 7), rows = 9 + Math.floor(r() * 7);
    for (let k = 0; k < rows; k++) {
        const u = k / (rows - 1) * 2 - 1, half = (.36 + r() * .3) * Math.sqrt(Math.max(.12, 1 - u * u)) + .1, n = Math.max(1, Math.round(half * 2 / .24)), shift = k % 2 * .12 + (r() - .5) * .1;
        for (let i = 0; i < n; i++) f.bar(.228, .068, .014, x + shift + (i - (n - 1) / 2) * .24, y + (k - rows / 2) * .08, .012, ['#6e4a3d', '#7a5344', '#634338', '#75594c'][Math.floor(r() * 4)]);
    }
}
function buildYard() {
    const m = mason(55), grey = '#7f786b', tones = ['#8a8172', '#7b7467', '#857c6e'];
    const side = (origin: Vec3, turn: number, wide: number, tone: number) => {
        const f = m.face(origin, turn); f.bar(wide, 15.4, .5, 0, 7.7, -.26, tones[tone]); f.bar(wide, 1.1, .08, 0, .55, .02, '#5f594e'); f.bar(wide + .3, .3, .5, 0, 15.3, .1, '#6d675b');
        const n = Math.floor(wide / 2.5); for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 2.5; if (k === 0 && tone === 0 && Math.abs(x) < 1.7) continue; f.sash(x, 2.5 + k * 3.5, 1.15, 1.75, { cols: 2, rows: 3, frame: '#b8b09e', trim: '#8d8576', head: 'none' }); if ((i * 7 + k * 5 + tone) % 6 === 0) bare(f, x + .9, 1.5 + k * 3.5, i + k * 3); }
        f.bar(.12, 15, .12, wide / 2 - .4, 7.5, .1, '#4f554f');
    };
    side([0, 0, 9], Math.PI, 19, 0); side([-9.5, 0, 0], HALF, 18, 1); side([9.5, 0, 0], -HALF, 18, 2); side([0, 0, -9], 0, 19, 1);
    // the passage to the street
    const gate = m.face([0, 0, 8.98], Math.PI); gate.bar(3.1, 3.7, .1, 0, 1.85, .02, '#15130f'); for (const s of [-1, 1]) gate.bar(.26, 3.9, .3, s * 1.6, 1.9, .1, '#9a9282'); gate.bar(3.6, .34, .34, 0, 3.86, .1, '#9a9282'); gate.bar(1.42, 3.4, .08, 1.5, 1.72, .75, '#4b3b2b'); gate.bar(1.1, .9, .05, 1.5, 2.6, .8, '#3a2e22');
    m.box([19, .02, 18], [0, -.03, 0], grey); return m.done();
}
/** The privy in the corner. For two nights its floor was a way out. */
function buildShed() {
    const out: BufferGeometry[] = []; const wood = ['#6d5a42', '#5f4e39', '#77634a'];
    for (let i = 0; i < 11; i++) out.push(piece(box(.21, 2.35, .05), wood[i % 3], [-1.1 + i * .22, 1.18, -1.1]), piece(box(.05, 2.35, .21), wood[(i + 1) % 3], [-1.2, 1.18, -1.05 + i * .21]), piece(box(.05, 2.35, .21), wood[(i + 2) % 3], [1.2, 1.18, -1.05 + i * .21]));
    for (const x of [-1.02, -.8, .72, .94, 1.12]) out.push(piece(box(.21, 2.35, .05), wood[Math.abs(Math.round(x * 10)) % 3], [x, 1.18, 1.15])); out.push(piece(box(1.4, .3, .05), wood[0], [-.03, 2.2, 1.15]));
    for (let i = 0; i < 6; i++) out.push(piece(box(.2, 2.02, .045), wood[i % 3], [-.72 - .1, 1.03, 1.25 + i * .21])); out.push(piece(box(2.8, .08, 2.9), '#3f4442', [0, 2.52, 0], [.1, 0, 0]));
    // the hole, its boards lifted, a ladder in it
    out.push(piece(box(1.5, .05, 1.4), '#0c0a08', [.1, .03, -.2]), piece(box(1.7, .1, .16), '#8a6d49', [.1, .07, .58]), piece(box(1.7, .1, .16), '#8a6d49', [.1, .07, -.98]), piece(box(.16, .1, 1.7), '#775d3e', [-.72, .07, -.2]), piece(box(.16, .1, 1.7), '#775d3e', [.92, .07, -.2]));
    for (const s of [-1, 1]) out.push(piece(box(.06, 1.2, .06), '#a07f52', [.1 + s * .2, .5, -.7], [.18, 0, 0])); for (let i = 0; i < 4; i++) out.push(piece(pipe(.016, .4, .016, 6), '#8a6a42', [.1, .2 + i * .28, -.76 + i * .05], [0, 0, HALF])); return join(out);
}
/** Dustbins, the bar for beating carpets, a bicycle that nobody locks. */
function buildClutter() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) out.push(piece(pipe(.26, .82, .29, 18), '#7b8286', [6.2 + i * .68, .41, -8.1]), piece(pipe(.3, .06, .3, 18), '#8d9498', [6.2 + i * .68, .85, -8.1]), piece(box(.2, .03, .05), '#565c60', [6.2 + i * .68, .9, -8.1]));
    for (const x of [3.2, 5.8]) out.push(piece(pipe(.045, 2.1, .045, 10), '#59605c', [x, 1.05, -2.6])); out.push(piece(pipe(.04, 2.7, .04, 10), '#59605c', [4.5, 2.08, -2.6], [0, 0, HALF]), piece(pipe(.04, 2.7, .04, 10), '#59605c', [4.5, 1.35, -2.6], [0, 0, HALF]));
    for (let i = 0; i < 14; i++) out.push(piece(box(.36, .2, .22), ['#2b2a29', '#363432'][i % 2], [-8.7 + i % 4 * .3, .1 + Math.floor(i / 5) * .16, 4.8 + i % 3 * .24], [i, i * 2, 0])); for (const z of [.32, 1.38]) out.push(piece(new TorusGeometry(.33, .02, 8, 28), '#1b1b1a', [8.9, .35, z], [0, HALF, .1])); out.push(piece(pipe(.018, .75, .018, 7), '#5a2f2b', [8.88, .72, .85], [HALF, 0, 0]), piece(pipe(.018, .7, .018, 7), '#5a2f2b', [8.88, .52, .7], [HALF - .7, 0, 0]), piece(box(.12, .05, .24), '#2a211c', [8.86, .92, .5]), piece(pipe(.012, .5, .012, 7), '#a9adab', [8.85, .98, 1.26], [0, 0, HALF])); return join(out);
}
const out = (kind: string, x: number, z: number, facing: number, clip: ClipName, phase: number, tint: string, size = 1): Member => ({ kind, position: [x, 0, z], facing, clip, phase, tint, size });
/** Those who are still on their way to the shed, and two who gave no password. */
const YARD: Member[] = [out('utility-woman', -3.7, -3.8, -2.3, 'wait', 1, '#7f6a55'), out('boy', -3.1, -3.4, -2.2, 'look', 3, '#5f6a70', .76), out('elder-coat', -6.8, -2.2, 2.9, 'think', 2, '#5b5850'), out('cap-worker', -4.2, -5.4, .6, 'urge', 5, '#6d6a5c')];
const STRANGERS: Member[] = [out('suit-hat', -.62, 5.5, Math.PI + .1, 'wait', 2, '#5a5750'), out('coat-man', .55, 5.8, Math.PI - .15, 'talk', 4, '#4c4f52')];

export function Tunnel() {
    const { id } = useStage(), yard = /tokio/.test(id), through = /^tunnel-(57|51)/.test(id), emptied = useDone('carried-clay');
    const people = useMemo(() => through ? id === 'tunnel-51' ? ARRIVED.slice(0, 9) : ARRIVED : DIGGERS, [through, id]);
    if (yard) return <group>
        <Surface at={[0, .06, 0]} size={[19 * M, 18 * M]} kind="setts" tile={8} />
        <group scale={M}>
            <Building build={buildYard} courses={PLASTER} lit={.16} />
            <Model build={buildShed} position={[-6.4, 0, -6.2]} rotation={[0, .62, 0]} roughness={.9} metalness={0} grain="none" /><Model build={buildClutter} roughness={.7} metalness={.15} grain="none" />
            <Crowd members={id === 'tokio-yard' ? YARD : [...YARD, ...STRANGERS]} />
            <sprite position={[-6.2, .9, -6]} scale={[2.6, 2.4, 1]}><spriteMaterial map={softSprite()} color="#ffcf8a" transparent opacity={.28} depthWrite={false} /></sprite>
        </group>
        <pointLight position={[-6.3 * M, 1.5 * M, -6.1 * M]} color="#ffc27a" intensity={420} distance={60} decay={1.5} />
        <pointLight position={[0, 3.2 * M, 7.6 * M]} color="#e7d6a8" intensity={520} distance={70} decay={1.4} />
        <pointLight position={[7 * M, 11 * M, -4 * M]} color="#8fa8d8" intensity={620} distance={130} decay={1.3} /><pointLight position={[-7 * M, 12 * M, 5 * M]} color="#7f98cc" intensity={430} distance={130} decay={1.3} />
    </group>;
    return <group>
        <group scale={M}>
            <Building build={buildCellar} courses={OLD_BRICK} clean /><InstancedBoxes items={FLOOR} shadow clean /><InstancedBoxes items={CORDS} />
            <Model build={buildLadder} position={[SHAFT.x - .48, .05, SHAFT.z - .5]} rotation={[-.09, .3, 0]} roughness={.8} metalness={0} grain="none" /><Winch />
            <Many build={buildHeap} spots={HEAPS} roughness={.98} metalness={0} grain="none" /><Many build={buildClay} spots={BOXES} roughness={.92} metalness={0} grain="none" />{emptied && <Many build={buildClay} spots={EMPTIED} roughness={.92} metalness={0} grain="none" />}
            <group position-y={DOWN}><Model build={buildStores} roughness={.75} metalness={.08} grain="none" /><Model build={buildTelephone} position={[-3.6, .77, 5.7]} rotation={[0, .5, 0]} roughness={.3} metalness={.1} grain="none" /><Model build={buildPapers} position={[-4.2, .77, 5.8]} rotation={[0, .2, 0]} roughness={.95} metalness={0} grain="none" /></group>
            <Many build={bulb} spots={BULB} glow={1.9} shadow={false} />{LAMPS.map(at => <sprite key={at.join()} position={at} scale={[.9, .9, 1]}><spriteMaterial map={softSprite()} color="#ffd79a" transparent opacity={.5} depthWrite={false} /></sprite>)}
            <Crowd key={through ? 'through' : 'dig'} members={people} />
        </group>
        <group scale={M}><TextPlate text="Bäckerei" at={[5.46, DOWN + 1.9, 5.1]} width={2} height={.42} color="#6a5a3e" rotation={[0, -HALF, 0]} font="italic bold 76px Georgia, serif" /></group>
        {LAMPS.map(([x, y, z], i) => <pointLight key={i} position={[x * M, (y - .25) * M, z * M]} color="#ffddb0" intensity={i === 0 ? 210 : 175} distance={48} decay={1.35} />)}
        <pointLight position={[SHAFT.x * M, 1.1 * M, SHAFT.z * M]} color="#ffb45e" intensity={190} distance={26} decay={1.5} />
    </group>;
}
