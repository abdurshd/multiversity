/* The composing room of the Münchener Post at Altheimer Eck, the Social Democratic newspaper that Hitler called the poison kitchen: whole,
   and as the raiders left it, in November 1923 and again on 9 March 1933. In metres; the press at -z, the windows to the yard at -x. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Group, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { buildForme } from '../../walk/things';
import { buildPapers, buildShadeLamp, buildTelephone, buildTypewriter } from '../deskware';
import { planks } from '../floors';
import { Chairs, Table } from '../Furniture';
import type { Placement } from '../greatwar/scenery';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { b, InstancedBoxes, TextPlate, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';

const M = 4.5, HALF = Math.PI / 2, W = 8.2, D = 6.6, HIGH = 4.3;
const IRON = '#2c2f31', STEEL = '#7d8488', BRASS = '#b08d4a', OAK = '#6d4f33';
const WINDOWS = [-3.9, -.3, 3.3];

function shell(): Placement[] {
    const out: Placement[] = [], wall = '#a9a48f', low = '#5e6a58', trim = '#4a3a2a';
    out.push(b(0, HIGH / 2, -D - .2, W * 2 + .8, HIGH, .4, wall), b(0, HIGH / 2, D + .2, W * 2 + .8, HIGH, .4, wall), b(W + .2, HIGH / 2, 0, .4, HIGH, D * 2, wall));
    for (const [x, z, w, d] of [[0, -D + .03, W * 2, .07], [0, D - .03, W * 2, .07], [W - .03, 0, .07, D * 2], [-W + .03, 0, .07, D * 2]]) out.push(b(x, .7, z, w, 1.4, d, low), b(x, 1.42, z, w + .02, .06, d + .03, trim));
    const cuts = [-D, ...WINDOWS.flatMap(z => [z - .95, z + .95]), D]; for (let i = 0; i < cuts.length; i += 2) out.push(b(-W - .2, HIGH / 2, (cuts[i] + cuts[i + 1]) / 2, .4, HIGH, cuts[i + 1] - cuts[i], wall));
    for (const z of WINDOWS) { out.push(b(-W - .2, .55, z, .4, 1.1, 1.9, wall), b(-W - .2, 4.05, z, .4, .5, 1.9, wall), b(-W + .02, 1.12, z, .34, .08, 2.1, '#cfc8b4')); for (const s of [-1, 0, 1]) out.push(b(-W - .14, 2.45, z + s * .92, .09, 2.7, .08, '#d6d0bd')); for (let k = 0; k < 5; k++) out.push(b(-W - .14, 1.12 + k * .67, z, .07, .05, 1.86, '#d6d0bd')); }
    out.push(b(0, HIGH + .1, 0, W * 2, .2, D * 2, '#8f8a78')); for (let i = 0; i < 5; i++) out.push(b(0, HIGH - .16, -5.2 + i * 2.6, W * 2, .34, .26, '#5a4a38')); for (const x of [-3.9, 3.9]) for (const z of [-2.6, 2.6]) out.push(b(x, HIGH / 2, z, .2, HIGH, .2, '#4b5148'), b(x, HIGH - .4, z, .4, .12, .4, '#4b5148'));
    // the line shaft that once drove everything, and the wires that do it now
    out.push(b(0, HIGH - .52, -3.6, W * 2 - .4, .07, .07, STEEL)); for (let i = 0; i < 4; i++) out.push(b(W - .1, 2.6, -3.7 + i * 2.35, .06, 2.4, .05, '#2a2826'));
    // the door to the yard and the street door
    out.push(b(3.4, 1.12, D - .1, 1.24, 2.24, .1, '#4d5a4c'), b(3.4, 2.3, D - .12, 1.5, .14, .14, trim), b(3.86, 1.08, D - .18, .05, .14, .06, BRASS), b(5.4, 1.12, -D + .1, 1.24, 2.24, .1, '#4d5a4c'), b(5.4, 2.3, -D + .12, 1.5, .14, .14, trim));
    return out;
}

/** A Linotype: ninety keys, a slanting magazine of brass, an arm that swings down, and a pot of molten lead. */
function buildLinotype() {
    const out: BufferGeometry[] = [piece(box(1.0, .16, 1.3, .03), IRON, [0, .1, 0]), piece(box(.5, 1.05, .7, .05), IRON, [.06, .68, -.16]), piece(box(.86, .1, .5, .03), '#3a3e40', [-.04, .78, .42], [.22, 0, 0])];
    for (let r = 0; r < 6; r++) for (let i = 0; i < 15; i++) out.push(piece(box(.036, .02, .036, .006), i < 5 ? '#1c1e1f' : i < 10 ? '#5a7a92' : '#e8e4d6', [-.36 + i * .046, .87 - r * .011, .28 + r * .052], [.22, 0, 0]));
    out.push(piece(slab([[-.62, 1.5], [.36, 1.28], [.42, 1.38], [-.56, 1.66]], .82, .02), BRASS, [-.02, .16, 0])); for (let i = 0; i < 16; i++) out.push(piece(box(.012, .01, .98), '#8a6c36', [-.4 + i * .051, 1.62, -.08], [.22, 0, 0]));
    out.push(piece(box(.96, .07, .14), IRON, [-.02, 1.92, -.6]), piece(box(.08, 1.0, .1, .02), '#3a3e40', [.5, 1.5, -.3], [.35, 0, .1]), piece(pipe(.05, .3, .05, 12), STEEL, [.44, 1.96, -.5], [0, 0, HALF]), piece(new TorusGeometry(.3, .035, 9, 30), '#3a3e40', [.56, 1.0, -.42], [0, HALF, 0]), piece(new TorusGeometry(.18, .025, 8, 24), STEEL, [.6, 1.0, -.42], [0, HALF, 0]));
    for (let i = 0; i < 5; i++) out.push(piece(box(.02, .56, .03), STEEL, [.56, 1.0, -.42], [i * .63, 0, 0])); out.push(piece(pipe(.19, .34, .2, 18), '#4a4d4e', [-.36, .86, -.42]), piece(pipe(.16, .02, .16, 18), '#aeb6ba', [-.36, 1.035, -.42]), piece(box(.5, .03, .3), '#5a5e60', [-.2, 1.05, .2], [.5, 0, 0]));
    for (let i = 0; i < 9; i++) out.push(piece(box(.24, .012, .05), i % 2 ? '#c3c9cc' : '#a9b0b4', [-.3, .98 + i * .003, .3 + i * .012])); out.push(piece(box(.3, .4, .02), '#efe8d2', [-.2, 1.42, .34], [-.3, 0, .02]), piece(pipe(.012, .46, .012, 6), STEEL, [-.2, 1.28, .3], [.3, 0, 0]), piece(pipe(.18, .05, .18, 18), '#5d4630', [-.1, .5, .98]), piece(pipe(.03, .48, .03, 8), IRON, [-.1, .25, .98]), piece(pipe(.16, .03, .18, 18), IRON, [-.1, .02, .98])); return join(out);
}
const LINOS: Spot[] = [-3.7, -1.35, 1, 3.35].map(z => ({ at: [6.7, 0, z], turn: -HALF })), LINOS_LEFT: Spot[] = [{ at: [6.7, 0, -1.35], turn: -HALF }, { at: [6.7, 0, 3.35], turn: -HALF + .2 }];
/** A cabinet of type: twenty drawers and two open cases on the slope. */
function buildCase() {
    const out: BufferGeometry[] = [piece(box(1.9, .95, .62, .02), OAK, [0, .52, 0])]; for (const s of [-1, 1]) for (let r = 0; r < 9; r++) out.push(piece(box(.88, .088, .02), r % 2 ? '#7c5b3b' : '#745436', [s * .46, .13 + r * .1, .315]), piece(box(.13, .035, .02), BRASS, [s * .46, .13 + r * .1, .33]));
    for (const s of [-1, 1]) { const at = (u: number, v: number, h: number): Vec3 => [s * .47 + u, 1.12 + v * .44 + h, -.02 - v * .9]; out.push(piece(box(.9, .03, .56), '#8a6642', [s * .47, 1.12, -.02], [.45, 0, 0])); for (let i = 0; i <= 7; i++) out.push(piece(box(.014, .05, .56), '#5d4229', [s * .47 - .44 + i * .126, 1.15, -.02], [.45, 0, 0])); for (let k = 0; k <= 5; k++) out.push(piece(box(.9, .05, .014), '#5d4229', at(0, -.29 + k * .116, .025), [.45, 0, 0])); for (let i = 0; i < 7; i++) for (let k = 0; k < 5; k++) if ((i * 5 + k * 3) % 7) out.push(piece(box(.08, .02, .07), (i + k) % 3 ? '#8d959a' : '#6f777c', at(-.38 + i * .126, -.23 + k * .116, .02), [.45, (i * k) % 3 * .2, 0])); } return join(out);
}
const CASES: Spot[] = [{ at: [-2.9, 0, .1] }, { at: [-2.9, 0, 2.6] }, { at: [-.9, 0, .1] }, { at: [-.9, 0, 2.6] }], CASES_LEFT: Spot[] = [{ at: [-2.9, 0, .1], turn: .06 }, { at: [-.8, 0, 2.7], turn: -.3 }];
/** The stone, on which a page is put together and locked. */
function buildStone() { const out: BufferGeometry[] = [piece(box(2.5, .09, 1.2, .02), '#b9bcb8', [0, .92, 0]), piece(box(2.4, .5, 1.05, .02), '#5a432d', [0, .6, 0])]; for (const s of [-1, 1]) for (const z of [-.42, .42]) out.push(piece(box(.14, .9, .14), '#4a3725', [s * 1.08, .44, z])); for (let i = 0; i < 6; i++) out.push(piece(box(.36, .3, .02), '#6d5237', [-.95 + i * .38, .6, .53]), piece(box(.1, .025, .02), BRASS, [-.95 + i * .38, .64, .545])); out.push(piece(pipe(.04, .16, .06, 10), '#7d5b38', [1, 1.04, .3], [0, 0, 1.4]), piece(box(.4, .05, .1), '#8d6a42', [.9, .99, -.4], [0, .3, 0])); return join(out); }
/** A flatbed cylinder press, four metres of it, with its flywheel. */
function buildPress() {
    const out: BufferGeometry[] = []; for (const s of [-1, 1]) out.push(piece(slab([[-.4, 0], [4, 0], [4, .8], [2.6, .95], [2.3, 1.75], [1.2, 1.8], [.8, 1.0], [-.4, .8]], .13, .02), IRON, [s * .92, 0, -1.8]));
    out.push(piece(box(1.7, .12, 3.6), STEEL, [0, .82, -.1]), piece(box(1.72, .1, .1), IRON, [0, .3, -1.6]), piece(box(1.72, .1, .1), IRON, [0, .3, 1.9]), piece(slab([[-.9, 1.95], [.4, 1.62], [.42, 1.68], [-.88, 2.02]], 1.6, .01), '#8a6642', [0, 0, -.7]), piece(box(1.5, .09, .9), '#ece5d0', [0, 1.98, -1.2], [.25, 0, 0]));
    for (let i = 0; i < 9; i++) out.push(piece(box(.03, .03, 1.1), '#a98a5a', [-.7 + i * .175, 1.3, 1.5], [-.32, 0, 0])); out.push(piece(box(1.5, .3, .72), '#ece5d0', [0, .98, 1.86]), piece(box(1.6, .06, .8), '#8a6642', [0, .82, 1.86])); for (let i = 0; i < 4; i++) out.push(piece(pipe(.05, 1.72, .05, 14), i % 2 ? '#1c1d1e' : '#3a2a26', [0, 1.02 + i * .1, .72 + i * .06], [0, 0, HALF])); return join(out);
}
const buildDrum = () => { const out = [piece(pipe(.52, 1.66, .52, 44), '#9aa1a4', [0, 0, 0], [0, 0, HALF]), piece(box(1.6, .5, .02), '#ece5d0', [0, 0, .52])]; for (const s of [-1, 1]) out.push(piece(new TorusGeometry(.52, .035, 8, 44), STEEL, [s * .83, 0, 0], [0, HALF, 0])); return join(out); };
const buildWheel = () => { const out = [piece(new TorusGeometry(.62, .06, 10, 44), '#7a2f28', [0, 0, 0], [0, HALF, 0]), piece(pipe(.09, .24, .09, 14), STEEL, [0, 0, 0], [0, 0, HALF])]; for (let i = 0; i < 6; i++) out.push(piece(box(.05, .58, .07), '#7a2f28', [0, Math.cos(i * 1.047) * .3, Math.sin(i * 1.047) * .3], [i * 1.047, 0, 0])); return join(out); };
function Press({ running }: { running: boolean }) {
    const drum = useRef<Group>(null), wheel = useRef<Group>(null), speed = useRef(0);
    useFrame((_, dt) => { speed.current += ((running ? 1 : 0) - speed.current) * (1 - Math.exp(-Math.min(dt, .1) * .9)); const a = Math.min(dt, .1) * speed.current; if (drum.current) drum.current.rotation.x += a * 2.1; if (wheel.current) wheel.current.rotation.x += a * 4.6; });
    return <group position={[-.6, 0, -4.7]} rotation-y={HALF}><Model build={buildPress} roughness={.45} metalness={.35} grain="none" /><group ref={drum} position={[0, 1.28, -.12]}><Model build={buildDrum} roughness={.35} metalness={.4} grain="none" /></group><group ref={wheel} position={[1.18, .82, .5]}><Model build={buildWheel} roughness={.4} metalness={.3} grain="none" /></group></group>;
}
/** The little hand press for proofs. The raiders took it for scrap. */
function buildProof() { const out: BufferGeometry[] = [piece(box(.8, .72, 1.1, .02), '#4a3725', [0, .37, 0]), piece(box(.86, .07, 1.5), STEEL, [0, .79, 0]), piece(pipe(.13, .72, .13, 22), '#2a2422', [0, .98, .18], [0, 0, HALF]), piece(new TorusGeometry(.24, .022, 8, 26), IRON, [.46, .98, .18], [0, HALF, 0]), piece(pipe(.022, .16, .022, 8), OAK, [.53, 1.2, .18], [0, 0, HALF])]; for (const s of [-1, 1]) out.push(piece(box(.05, .34, .2), IRON, [s * .4, .96, .18])); return join(out); }
/** Bundles, tied and ready for the boys with the carts. */
const BUNDLES: Placement[] = Array.from({ length: 34 }, (_, i) => { const c = i % 12, x = -6.9 + (c % 4) * .56 + Math.sin(i * 5) * .02, y = .11 + Math.floor(i / 12) * .21, z = 5.6 - Math.floor(c / 4) * .44; return b(x, y, z, .5, .2, .38, ['#e6dfca', '#ded6bf', '#ece5d2'][i % 3], [0, Math.sin(i * 3) * .05, 0]); });
const TWINE: Placement[] = BUNDLES.filter((_, i) => i > 21).map(({ at: [x, y, z] }) => b(x, y + .102, z, .02, .006, .385, '#8a6a42'));
const FORMES: Spot[] = [{ at: [1.5, .97, 1.2], turn: .04 }, { at: [2.15, .97, 1.22], turn: -.03 }];
const LAMPS: Vec3[] = [[-2, 2.9, 1.3], [2.1, 2.9, 1.2], [6.1, 2.9, -2.4], [6.1, 2.9, 2.3], [-.8, 3.1, -4.2], [-5.7, 2.9, -4]], HUNG: Spot[] = LAMPS.map(at => ({ at }));
const buildShade = () => join([piece(pipe(.27, .15, .07, 26), '#2f4f43', [0, .06, 0]), piece(pipe(.255, .02, .255, 26), '#e9e2cc', [0, -.01, 0]), piece(pipe(.008, 1.3, .008, 5), '#1f1f1f', [0, .75, 0])]), buildGlow = () => piece(new SphereGeometry(.07, 14, 10), '#ffe0a6', [0, -.03, 0]);

/** Letters all over the floor, five hundredweight of them: a whole newspaper without a single word. */
const SPILL: Placement[] = (() => { const r = mulberry32(309), out: Placement[] = []; const hubs = [[-1.4, 1.2, 1.7], [-3.6, 2.6, 1.3], [3.3, -.4, 1.3], [5.2, .8, 1.1]]; for (let i = 0; i < 1500; i++) { const [x, z, s] = hubs[i % 4], a = r() * 6.28, d = Math.sqrt(r()) * s * 1.35; out.push(b(x + Math.cos(a) * d, .012 + r() * .02, z + Math.sin(a) * d * .8, .012 + r() * .02, .02, .05 + r() * .02, ['#9aa2a6', '#7c848a', '#b2b8bb', '#666e74'][i % 4], [r() * .4, r() * 3, r() * .4])); } return out; })();
const SHEETS: Placement[] = (() => { const r = mulberry32(1923), out: Placement[] = []; for (let i = 0; i < 130; i++) out.push(b((r() * 2 - 1) * 7.4, .012 + i * .0004, (r() * 2 - 1) * 5.8, .34 + r() * .2, .004, .46 + r() * .16, ['#e6dfca', '#dcd3bb', '#efe9d8'][i % 3], [(r() - .5) * .08, r() * 6, (r() - .5) * .08])); for (let i = 0; i < 26; i++) out.push(b(-7.2 + r() * 1.6, .02, -4.4 + r() * 8.6, .05 + r() * .2, .008, .05 + r() * .22, '#a9bcc0', [0, r() * 6, 0])); return out; })();
/** What was thrown over: cabinets, drawers, a chair, the stool of the man at the machine. */
function buildWreck() {
    const out: BufferGeometry[] = []; const drawer = (x: number, z: number, turn: number, lean: number) => { out.push(piece(box(.88, .03, .56), '#8a6642', [x, .06 + lean * .2, z], [lean, turn, 0])); for (let i = 0; i <= 7; i++) out.push(piece(box(.012, .06, .56), '#5d4229', [x + Math.cos(turn) * (-.42 + i * .12), .1 + lean * .2, z - Math.sin(turn) * (-.42 + i * .12)], [lean, turn, 0])); };
    drawer(-1.6, 1.3, .5, 0); drawer(-3.1, 1.6, 2.2, .3); drawer(-.2, .9, 1.1, 0); drawer(-4.4, 3.3, .2, .5); drawer(3.1, -.9, 2.7, 0); drawer(.7, 3.3, 1.9, .25);
    for (const [x, z, t] of [[-1.05, .2, .2], [-3.2, 3, -.35]]) out.push(piece(box(1.9, .62, .95, .02), OAK, [x, .32, z], [0, t, 0]), ...Array.from({ length: 5 }, (_, r) => piece(box(.86, .02, .09), '#3f2c1c', [x - .4 * Math.cos(t), .64, z + .4 * Math.sin(t) - .3 + r * .14], [0, t, 0])));
    return join(out);
}
const LYING: Spot[] = [{ at: [4.6, .52, -3.9], turn: .7 }];
const fallen = () => buildLinotype().rotateZ(HALF - .1);

const say = (kind: string, x: number, z: number, facing: number, clip: ClipName, phase: number, tint: string): Member => ({ kind, position: [x, 0, z], facing, clip, phase, tint });
const AT_WORK: Member[] = [say('cap-worker', 5.45, -3.6, HALF, 'desk', 1, '#6a6f74'), say('suit-man-b', 5.45, 1.1, HALF, 'desk', 4, '#77736a'), say('cap-worker', -2.9, -.75, 0, 'nod', 2, '#5f6660'), say('suit-man', -.8, 3.6, Math.PI, 'think', 5, '#7d776a'), say('cap-worker', 1.2, -5.2, -1.2, 'look', 3, '#59605c'), say('boy', -5.2, 4.9, -1.1, 'wait', 2, '#6a6458')].map(m => m.kind === 'boy' ? { ...m, size: .78 } : m);
const AFTER: Member[] = [say('cap-worker', -4.6, 1.2, .9, 'crouch', 1, '#6a6f74'), say('suit-man-b', 3.9, 1.9, -2.2, 'look', 4, '#77736a'), say('blouse-woman', -1.9, 4, 2.8, 'think', 2, '#8a8478'), say('cap-worker', 1.4, -2.4, .6, 'wait', 5, '#5f6660')];
/** The men at the door: plain shirts, plain caps, clubs. */
const RAIDERS: Member[] = [say('cap-worker', 3.1, 5.5, Math.PI + .1, 'urge', 1, '#6b5236'), say('cap-man', 4.2, 5.2, Math.PI - .4, 'argue', 3, '#705638'), say('cap-worker', 2.2, 4.8, Math.PI + .5, 'look', 6, '#644c33'), say('cap-man', 5.1, 4.6, -2, 'wait', 2, '#6b5236')];

export function PrintShop() {
    const { id, line } = useStage(), raid = /raid/.test(id), wrecked = /wreck|1923|after|answer/.test(id) || raid && line > 0, printed = useDone('locked-the-last-page'), proofed = useDone('saved-a-page');
    const items = useMemo(shell, []), floor = useMemo(() => { const { map, bump, span } = planks('#5d4a36'), m = map.clone(), n = bump.clone(); for (const t of [m, n]) t.repeat.set(W * 2 * M / span, D * 2 * M / span); return { m, n }; }, []);
    useEffect(() => () => { floor.m.dispose(); floor.n.dispose(); }, [floor]);
    return <group>
        <group scale={M}>
            <mesh rotation-x={-HALF} position={[0, .01, 0]} receiveShadow><planeGeometry args={[W * 2, D * 2]} /><meshStandardMaterial map={floor.m} bumpMap={floor.n} bumpScale={.5} roughness={.7} userData-grain="none" /></mesh>
            <InstancedBoxes items={items} shadow clean />
            {WINDOWS.map((z, i) => <mesh key={z} position={[-W - .2, 2.45, z]} rotation-y={HALF}><planeGeometry args={[1.86, 2.7]} /><meshBasicMaterial color={!wrecked ? '#8fa0ae' : i === 1 ? '#4c6484' : '#33465f'} toneMapped={false} /></mesh>)}
            <Press running={!wrecked && !raid} />
            <Many build={buildLinotype} spots={wrecked ? LINOS_LEFT : LINOS} roughness={.45} metalness={.35} grain="none" />{wrecked && <Many build={fallen} spots={LYING} roughness={.45} metalness={.35} grain="none" />}
            <Many build={buildCase} spots={wrecked ? CASES_LEFT : CASES} roughness={.6} metalness={.05} grain="none" />
            <Model build={buildStone} position={[2, 0, 1.2]} roughness={.5} metalness={.05} grain="none" />{!wrecked && <Many build={buildForme} spots={FORMES} roughness={.4} metalness={.5} grain="none" />}
            <Model build={buildProof} position={[-7.1, 0, 1.5]} rotation={[0, HALF, 0]} roughness={.5} metalness={.25} grain="none" />{proofed && <Many build={buildForme} spots={ON_PROOF} roughness={.4} metalness={.5} grain="none" />}{printed && <Many build={buildForme} spots={ON_BED} roughness={.4} metalness={.5} grain="none" />}
            {!wrecked && <><InstancedBoxes items={BUNDLES} shadow /><InstancedBoxes items={TWINE} /></>}
            {wrecked && <><InstancedBoxes items={SPILL} /><InstancedBoxes items={SHEETS} /><Model build={buildWreck} roughness={.65} metalness={.02} grain="none" /></>}
            {/* the editor's corner */}
            <Table at={[-6, 0, -4.4]} long={1.9} deep={.95} high={.77} legs="turned" wood="#5a3f28" scale={1} turn={.08} /><Chairs style="plain" cloth="#4a3a2a" frame="#4b3022" scale={1} places={EDITOR} />
            <Model build={buildTypewriter} position={[-6.25, .78, -4.35]} rotation={[0, .15, 0]} roughness={.4} metalness={.3} grain="none" /><Model build={buildTelephone} position={[-5.35, .78, -4.6]} rotation={[0, -.4, 0]} roughness={.3} metalness={.1} grain="none" /><Model build={buildPapers} position={[-5.7, .78, -4.2]} rotation={[0, .3, 0]} roughness={.95} metalness={0} grain="none" /><Model build={shade} position={[-6.75, .78, -4.55]} roughness={.4} metalness={.2} grain="none" />
            <Many build={buildShade} spots={HUNG} roughness={.5} metalness={.1} grain="none" shadow={false} /><Many build={buildGlow} spots={HUNG} glow={wrecked ? .8 : 1.8} shadow={false} />{LAMPS.map(at => <sprite key={at.join()} position={at} scale={[1.2, 1, 1]}><spriteMaterial map={softSprite()} color="#ffd89a" transparent opacity={wrecked ? .22 : .42} depthWrite={false} /></sprite>)}
            <Crowd key={raid ? 'raid' : wrecked ? 'after' : 'work'} members={raid ? RAIDERS : wrecked ? AFTER : AT_WORK} />
            <TextPlate text="Münchener Post" at={[-.6, 3.1, -D + .06]} width={5.4} height={.86} color="#2a2622" background="#d9d0b6" font="bold 84px 'UnifrakturCook', 'Old English Text MT', Georgia, serif" />
        </group>
        {LAMPS.map(([x, y, z], i) => <pointLight key={i} position={[x * M, (y - .3) * M, z * M]} color="#ffd29a" intensity={wrecked ? 118 : 135} distance={54} decay={1.4} />)}
        {WINDOWS.map(z => <pointLight key={z} position={[(-W + .7) * M, 2.6 * M, z * M]} color={wrecked ? '#7d9cc8' : '#b9cbdc'} intensity={wrecked ? 48 : 105} distance={52} decay={1.4} />)}
    </group>;
}
const ON_PROOF: Spot[] = [{ at: [-7.1, .83, 1.7], turn: HALF, size: .9 }], ON_BED: Spot[] = [{ at: [1.35, .9, -4.7], turn: HALF }];
const EDITOR = [{ at: [-6.1, 0, -5.35] as Vec3, turn: 0 }];
const shade = () => buildShadeLamp();
