/* The rooms where others decided about Korea: Stalin's study, the Oval Office, the floor of Congress and the war room. */
import { useMemo } from 'react';
import { CylinderGeometry, DoubleSide, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { ClipName } from '../../people/clips';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import { buildTvCamera } from '../coldwar/machines';
import { buildFiles, buildNewsreel, buildPapers, buildTelephone, buildTypewriter } from '../deskware';
import { herringbone, planks, rug } from '../floors';
import { Chairs, Table, type Place } from '../Furniture';
import type { Placement } from '../greatwar/scenery';
import { Sign } from '../helix';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { buildBankerLamp, buildDoors } from '../joinery';
import { Model } from '../Model';
import { b, InstancedBoxes, useStage } from '../modern/kit';
import { Bookcase, Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { MapBoard } from './civic';

const M = 4.5;
const TAU = Math.PI * 2;

// ─── The Kremlin, spring 1950 ──────────────────────────────────────────────

const PANES: Opening[] = [-12.5, 12.5].map(at => ({ at, y: 4.4, w: 5.6, h: 13.4 }));
const COUNCIL: Place[] = [[-1.35, -.9], [-1.35, .3], [-1.35, 1.5], [1.35, -.9], [1.35, .3], [1.35, 1.5]].map(([x, z]) => ({ at: [x, 0, z], turn: x < 0 ? Math.PI / 2 : -Math.PI / 2 }));
const oak = () => buildDoors('#8a6238');

export function KremlinStudy() {
    const { line } = useStage();
    const look = useMemo((): RoomLook => ({ wall: '#d9d0ba', ceiling: '#efe9da', trim: '#a97c4c', floor: herringbone('#96683c'), polish: .32, panels: 'low', dado: '#9a6d40' }), []);
    return <group>
        <Room width={46} depth={34} height={22} look={look} back={PANES} />
        {PANES.map(({ at, y, w, h }) => <group key={at}><Sash at={[at, y, -17]} w={w} h={h} cols={2} rows={5} /><Drapes at={[at, 3.4, -16.6]} w={w} h={16} cloth="#e9e3d2" /></group>)}
        <Chandelier at={[0, 22, 3]} scale={5} />
        <Rug at={[0, .1, 2]} w={17} d={26} pattern={rug('#7d3029', '#2c3436', '#cfae78')} />
        <Bookcase at={[-21.9, .1, -4]} turn={Math.PI / 2} w={14} h={15} wood="#7a5432" seed={7} />
        <Model build={oak} position={[23, .1, 5]} rotation={[0, -Math.PI / 2, 0]} scale={4.6} roughness={.45} metalness={.05} grain="none" />
        <group position={[0, 9.4, -16.4]}><MapBoard mode="partition" w={10.4} h={9} /></group>
        <group scale={M}>
            <Table at={[0, 0, .3]} long={4.3} deep={1.35} high={.77} turn={Math.PI / 2} legs="turned" wood="#7a5030" inset="#3c5a3f" scale={1} />
            <Chairs style="leather" cloth="#4b2c1e" frame="#6b4526" scale={1} places={COUNCIL} />
            <Table at={[-3.6, 0, -2.5]} long={2.1} deep={1} high={.77} turn={.5} legs="drawers" wood="#6e4529" inset="#3c5a3f" scale={1} />
            <Model build={buildBankerLamp} position={[-4.1, .78, -2.35]} rotation={[0, .6, 0]} scale={1.05} roughness={.35} metalness={.2} grain="none" />
            <Model build={buildTelephone} position={[-3.0, .78, -2.7]} rotation={[0, .7, 0]} roughness={.35} metalness={.05} grain="none" />
            <Model build={buildFiles} position={[-3.6, .78, -2.6]} rotation={[0, .4, 0]} roughness={.9} metalness={0} grain="none" />
            {[-.8, .5, 1.6].map(z => <Model key={z} build={buildPapers} position={[z % 1 > 0 ? .3 : -.3, .785, z]} rotation={[0, z * 2, 0]} roughness={.9} metalness={0} grain="none" />)}
        </group>
        <Notable model="stalin" at={[-4.6, .12, -9.6]} facing={.62} metre={M} clip={line ? 'nod' : 'breathe'} talking={false} />
        <Notable model="kim" at={[4.8, .12, -9]} facing={-.75} metre={M} clip={line ? 'talk' : 'wait'} talking={line === 1} />
        <group scale={M}><Crowd members={COURT} /></group>
        <pointLight position={[0, 17, 5]} intensity={520} distance={60} decay={1.6} color="#ffe6bd" />
        <pointLight position={[-17, 6.4, -10]} intensity={60} distance={18} decay={1.6} color="#ffd9a0" />
        <hemisphereLight args={['#e6e3d6', '#6a4f38', .55]} />
    </group>;
}
/** An interpreter and two men of the Politburo, who know when to be silent. */
const COURT: Member[] = [
    { kind: 'suit-man', position: [2.05, 0, -1.7], facing: -1.2, clip: 'listen', phase: 2, tint: '#4b5058' }, { kind: 'suit-elder', position: [-1.42, 0, .32], facing: Math.PI / 2, clip: 'desk', phase: 4, tint: '#3d4046' },
    { kind: 'suit-broad', position: [-1.42, 0, 1.52], facing: Math.PI / 2, clip: 'desk', phase: 1, tint: '#57524a' }, { kind: 'officer', position: [4.3, 0, .2], facing: -1.5, clip: 'breathe', phase: 3, tint: '#6a6b4c' },
];

// ─── The Oval Office ───────────────────────────────────────────────────────

const RX = 4.45, RZ = 5.45, TALL = 5.4, STEPS = 60;
const WINDOWS = [-.5, 0, .5];
/** The oval wall, open towards the camera; three tall windows stand behind the desk. */
function oval() {
    const out: Placement[] = [], wall = '#a9b5a4', white = '#eeebdf', gone = 1.02;
    for (let i = 0; i < STEPS; i++) {
        const a = (i + .5) / STEPS * TAU, side = Math.atan2(Math.sin(a), Math.cos(a));
        if (Math.abs(Math.abs(side) - Math.PI) < gone) continue;
        const x = Math.sin(a) * RX, z = -Math.cos(a) * RZ, wide = Math.hypot(Math.cos(a) * RX, Math.sin(a) * RZ) * TAU / STEPS + .03, turn = Math.atan2(-Math.sin(a) / RX, Math.cos(a) / RZ);
        const window = WINDOWS.some(w => Math.abs(side - w) < .15);
        if (window) out.push(b(x, .2, z, wide, .4, .16, white, [0, turn, 0]), b(x, 4.55, z, wide, 1.7, .16, wall, [0, turn, 0]));
        else out.push(b(x, TALL / 2, z, wide, TALL, .16, wall, [0, turn, 0]), b(x, .5, z, wide, 1, .2, white, [0, turn, 0]), b(x, 1.02, z, wide, .07, .27, white, [0, turn, 0]));
        out.push(b(x, TALL - .12, z, wide, .24, .5, white, [0, turn, 0]), b(x, TALL - .32, z, wide, .14, .34, white, [0, turn, 0]), b(x, .09, z, wide, .18, .26, white, [0, turn, 0]));
    }
    for (const w of WINDOWS) {
        const x = Math.sin(w) * RX, z = -Math.cos(w) * RZ, turn = Math.atan2(-Math.sin(w) / RX, Math.cos(w) / RZ), c = Math.cos(turn), s = Math.sin(turn), at = (u: number, y: number, ww: number, h: number, d = .1): Placement => b(x + c * u, y, z - s * u, ww, h, d, white, [0, turn, 0]);
        out.push(at(-.72, 2.05, .13, 3.4, .28), at(.72, 2.05, .13, 3.4, .28), at(0, 3.74, 1.6, .16, .34), at(0, .42, 1.6, .1, .4));
        for (const u of [-.24, .24]) out.push(at(u, 2.05, .04, 3.3, .05)); for (let r = 1; r < 6; r++) out.push(at(0, .42 + r * .55, 1.36, r === 3 ? .09 : .035, .05));
    }
    return out;
}
const CURTAINS = WINDOWS.map(w => ({ at: [Math.sin(w) * (RX - .2) * M, .4 * M, -Math.cos(w) * (RZ - .2) * M] as Vec3, turn: Math.atan2(-Math.sin(w) / RX, Math.cos(w) / RZ) }));

/** A globe in its stand, as tall as a desk. */
function buildGlobe() {
    const out: BufferGeometry[] = [piece(new SphereGeometry(.36, 32, 22), '#7f9aa0', [0, .82, 0]), piece(new CylinderGeometry(.43, .43, .05, 36, 1, false), '#5a3a26', [0, .8, 0])];
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; out.push(piece(pipe(.022, .82, .034, 10), '#5a3a26', [Math.sin(a) * .38, .4, Math.cos(a) * .38])); }
    for (const [y, a, r] of [[.98, .4, .16], [.86, 1.3, .2], [.7, .9, .13], [.95, 3.2, .19], [.74, 4.1, .16], [.9, 5.2, .14]]) { const patch = new SphereGeometry(.364, 14, 10, 0, r * 6, 0, r * 5); patch.rotateX(1.2).rotateY(a); out.push(piece(patch, '#b9a878', [0, .82, 0], [(.82 - y) * 2, 0, 0])); }
    return join(out);
}
/** An easel for a map on a board. */
const buildEasel = () => join([[-.62, .06, .1], [.62, .06, -.1], [0, -.5, 0]].map(([x, z, lean]) => piece(box(.05, 2.1, .05), '#7a5636', [x * .8, 1.04, z], [z < 0 ? .24 : -.06, 0, lean])).concat(piece(box(1.5, .05, .1), '#7a5636', [0, .86, .1])));
const buildPlate = () => join([piece(box(.34, .085, .04), '#6e4526', [0, .05, 0]), piece(box(.31, .055, .01), '#e9dfc2', [0, .052, .022]), piece(box(.36, .02, .08), '#6e4526', [0, .01, 0])]);
const EAST: Place[] = [{ at: [-1.75, 0, -.5], turn: 1.15 }, { at: [1.75, 0, -.5], turn: -1.15 }, { at: [0, 0, -3.75], turn: 0 }];

const CABINET: Member[] = [
    { kind: 'suit-elder', position: [-1.7, 0, -1.5], facing: 1.95, clip: 'talk', phase: 1, tint: '#474c57' }, { kind: 'officer', position: [-2.55, 0, -2.5], facing: 1.55, clip: 'listen', phase: 4, tint: '#2c3549' },
    { kind: 'officer', position: [1.75, 0, -1.65], facing: -2.0, clip: 'listen', phase: 2, tint: '#66603f' }, { kind: 'suit-man', position: [2.6, 0, -2.6], facing: -1.5, clip: 'listen', phase: 6, tint: '#5d584e' },
];
export function OvalOffice({ quiet = false, map = 'un' }: { quiet?: boolean; map?: 'un' | 'fire' }) {
    const walls = useMemo(oval, []), floor = useMemo(() => planks('#7c5638'), []);
    return <group>
        <mesh rotation-x={-Math.PI / 2} position-y={.05} receiveShadow><planeGeometry args={[70, 80]} /><meshStandardMaterial map={floor.map} roughness={.4} userData-grain="none" /></mesh>
        <mesh rotation-x={Math.PI / 2} position-y={TALL * M}><planeGeometry args={[70, 80]} /><meshStandardMaterial color="#f1eee4" userData-grain="none" /></mesh>
        <group scale={M}>
            <InstancedBoxes items={walls} shadow clean />
            {/* the carpet is an oval too, with a paler edge */}
            {[[3.72, 4.62, '#c8c3ac', .02], [3.6, 4.5, '#6b7d78', .026], [.86, .86, '#c8c3ac', .031], [.8, .8, '#4d615f', .035]].map(([x, z, colour, y]) => <mesh key={String(y)} rotation-x={-Math.PI / 2} position={[0, Number(y), .1]} scale={[Number(x), Number(z), 1]} receiveShadow><circleGeometry args={[1, 64]} /><meshStandardMaterial color={String(colour)} roughness={.98} /></mesh>)}
            <mesh position={[0, 2.4, -RZ - 1.6]}><planeGeometry args={[14, 6]} /><meshBasicMaterial color="#dfeaf0" toneMapped={false} /></mesh>
            <InstancedBoxes items={LAWN} />
            <Table at={[0, 0, -2.75]} long={2.2} deep={1.15} high={.77} legs="drawers" wood="#6d4228" inset="#4a2f22" scale={1} turn={Math.PI} />
            <Chairs style="leather" cloth="#5b3a2b" frame="#3d271a" scale={1.05} places={EAST} />
            <Model build={buildTelephone} position={[-.8, .785, -2.85]} rotation={[0, Math.PI - .3, 0]} roughness={.35} metalness={.05} grain="none" />
            <Model build={buildPapers} position={[.1, .785, -2.7]} rotation={[0, Math.PI, 0]} roughness={.9} metalness={0} grain="none" />
            <Model build={buildFiles} position={[.75, .785, -2.75]} rotation={[0, .3, 0]} roughness={.9} metalness={0} grain="none" />
            <Model build={buildPlate} position={[-.3, .785, -2.32]} roughness={.5} metalness={0} grain="none" />
            <Model build={buildBankerLamp} position={[.98, .785, -3]} rotation={[0, Math.PI, 0]} scale={1.05} roughness={.35} metalness={.2} grain="none" />
            <Model build={buildGlobe} position={[-3.05, 0, -.9]} roughness={.45} metalness={0} grain="none" />
            <Model build={buildEasel} position={[2.9, 0, -.35]} rotation={[0, -1.0, 0]} roughness={.7} metalness={0} grain="none" />
            <group position={[2.86, 1.52, -.38]} rotation={[-.05, -1.0, 0]} scale={.17}><MapBoard mode={map} w={8} h={6.9} /></group>
            {!quiet && <Crowd members={CABINET} />}
        </group>
        {CURTAINS.map(({ at, turn }, i) => <Drapes key={i} at={at} turn={turn} w={6.2} h={15.6} cloth="#5d7268" />)}
        <Flag position={[-1.75 * M, .1, -4.35 * M]} kind="us-1917" height={10.6} size={1.1} /><Flag position={[1.3 * M, .1, -4.6 * M]} kind="us-1917" height={10.6} size={1.1} />
        <Notable model="truman" at={quiet ? [-.4 * M, .12, -3.55 * M] : [0, .12, -3.55 * M]} facing={quiet ? .25 : 0} metre={M} clip={quiet ? 'breathe' : 'talk'} talking={!quiet} />
        <pointLight position={[0, 19, 4]} intensity={430} distance={64} decay={1.6} color="#fff0d6" />
        <pointLight position={[0, 13, -17]} intensity={260} distance={44} decay={1.6} color="#eef5ff" />
        <hemisphereLight args={['#eef2ec', '#7a6248', .72]} />
    </group>;
}
/** What the tall windows show: a lawn and the tops of the trees. */
const LAWN: Placement[] = [b(0, .5, -RZ - 1.4, 14, .7, .1, '#7f9a62'), ...Array.from({ length: 15 }, (_, i) => b(-6 + i * .86, 1.05 + (i * 7 % 5) * .13, -RZ - 1.45, .9, .9 + (i * 5 % 4) * .2, .06, ['#6d8a58', '#7c9764', '#62804f'][i % 3], [0, 0, i * .7]))];

// ─── The House of Representatives, 19 April 1951 ───────────────────────────

/** Rows of benches bend round the rostrum, each a little higher than the one before it. */
const BENCH: { x: number; z: number; y: number; turn: number; seat: number }[] = Array.from({ length: 7 }, (_, r) => {
    const reach = 5.4 + r * 1.12, n = 13 + r * 3;
    return Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - .5) * 1.9; return { x: Math.sin(a) * reach, z: -5.2 + Math.cos(a) * reach, y: r * .13, turn: Math.PI + a, seat: i }; }).filter(s => Math.abs(s.x) > .55 + r * .02);
}).flat();
const HOUSE: Member[] = [
    ...BENCH.map(({ x, z, y, turn }, i): Member => ({ kind: ['suit-man', 'suit-elder', 'suit-broad', 'suit-man', 'suit-elder', 'suit-broad', 'officer'][(i * 5 + (i >> 3)) % 7], position: [x, y, z], facing: turn, clip: (i * 7) % 5 === 0 ? 'clap' : 'sit', phase: i * 1.31 % 9, tint: ['#454952', '#5a554c', '#3b3f48', '#6a6256', '#50565e', '#4a4038'][(i * 3) % 6] })),
    { kind: 'suit-elder', position: [-.75, 1.62, -6.7], facing: 0, clip: 'sit', phase: 2, tint: '#3d4048' }, { kind: 'suit-broad', position: [.75, 1.62, -6.7], facing: 0, clip: 'sit', phase: 5, tint: '#4a4640' },
    ...Array.from({ length: 22 }, (_, i): Member => ({ kind: ['suit-man', 'tailored-woman', 'suit-elder', 'tailored-woman'][i % 4], position: [-10.4 + i * .99, 4.55, -8.6], facing: 0, clip: i % 4 ? 'sit' : 'clap', phase: i * 1.7 % 9, tint: ['#5a5f68', '#7a5a5c', '#4d4f55', '#66707a'][(i * 3) % 4] })),
    ...[[-2.7, -5.1], [-1.5, -4.7], [1.5, -4.7], [2.7, -5.1]].map(([x, z], i): Member => ({ kind: 'suit-man', position: [x, .3, z], facing: 0, clip: 'desk', phase: i * 2, tint: '#4a4f58' })),
];
function chamber() {
    const out: Placement[] = [], walnut = '#5b3a26', pale = '#cfc6b0', gilt = '#b99a5a', marble = '#b9ad98';
    for (const s of [-1, 1]) out.push(b(s * 12.7, 5.2, 0, .4, 10.4, 21, '#6d7b84'), b(s * 12.45, 1.9, 0, .2, 3.8, 21, walnut), b(s * 12.42, 3.95, 0, .3, .34, 21, pale), ...Array.from({ length: 9 }, (_, i) => b(s * 12.33, 2.1, -7 + i * 1.9, .06, 2.7, .1, gilt)));
    out.push(b(0, 5.2, -9.9, 25, 10.4, .4, '#6d7b84'), b(0, 1.9, -7.7, 25, 3.8, .3, walnut), b(0, 3.95, -7.9, 25, .34, .8, pale), b(0, 4.35, -7.62, 25, .75, .16, '#7a5236'), b(0, 4.76, -7.62, 25, .08, .24, gilt), b(0, 4.05, -8.8, 25, .3, 1.8, '#5a4a40'), b(0, 10.3, 0, 26, .3, 21, '#d9d2c0'));
    for (let i = 0; i < 13; i++) out.push(b(-12 + i * 2, 2.1, -7.52, .1, 2.7, .06, gilt), b(-11 + i * 2, 2.1, -7.53, 1.5, 2.3, .05, i % 2 ? '#6a4630' : '#634029'));
    for (const x of [-3.5, -2.55, 2.55, 3.5]) out.push(b(x, 2.45, -7.35, .44, 4.6, .44, marble), b(x, 4.85, -7.35, .62, .24, .62, gilt), b(x, .22, -7.35, .6, .44, .6, marble));
    for (let i = 0; i < 9; i++) out.push(b(-8 + i * 2, 7.6, -9.66, 1.3, 3.2, .06, i % 2 ? '#8b9aa2' : '#80909a'));
    // three tiers: the Speaker above, the guest before him, the clerks below
    out.push(b(0, .81, -6.5, 4.6, 1.62, 1.9, walnut), b(0, 2.0, -5.72, 4.2, .76, .14, '#6d452c'), b(0, 2.41, -5.76, 4.4, .07, .5, '#8a5c3b'), b(0, .5, -4.95, 6.6, 1, 1.3, '#65402a'), b(0, 1.5, -4.5, 2.3, 1.02, .16, '#754b30'), b(0, 2.03, -4.56, 2.46, .07, .52, '#94653f'), b(0, .15, -4, 8.4, .3, 1.9, '#5b3a26'), b(0, .7, -3.5, 7.4, .8, .12, '#754b30'), b(0, 1.12, -3.56, 7.6, .06, .5, '#94653f'));
    for (let i = 0; i < 11; i++) out.push(b(-1 + i * .2, 1.48, -4.41, .03, .78, .03, gilt), b(-3.4 + i * .68, .7, -3.43, .4, .56, .03, '#65402a'));
    for (let r = 0; r < 7; r++) out.push(b(0, r * .13 - .06, 2.2 + r * 1.12, 26, .12, 1.14, r % 2 ? '#4a5a56' : '#46554f'));
    return out;
}
function buildBench() { return join([piece(box(.62, .07, .5), '#6d3f2a', [0, .45, -.02]), piece(box(.62, .5, .07), '#7a4a30', [0, .72, -.27], [-.12, 0, 0]), piece(box(.05, .24, .5), '#5b3a26', [.32, .57, 0]), piece(box(.5, .42, .4), '#4a2f20', [0, .22, -.02])]); }
const PEWS: Spot[] = BENCH.map(({ x, z, y, turn }) => ({ at: [x, y, z], turn }));
const CAMERAS: Spot[] = [{ at: [-4.9, .02, -1.6], turn: 2.45 }, { at: [5, .02, -1.7], turn: -2.45 }], REELS: Spot[] = [{ at: [-5.8, .02, -2.5], turn: 2.2 }, { at: [5.9, .02, -2.6], turn: -2.2 }];
/** A bouquet of microphones on the desk. */
const buildMicrophones = () => join([-.42, -.22, 0, .22, .42].flatMap((x, i) => [piece(pipe(.008, .26, .012, 6), '#55595c', [x, .13, 0], [.2, 0, 0]), piece(i % 2 ? box(.085, .11, .06, .02) : pipe(.034, .1, .034, 14), i % 2 ? '#2d3236' : '#9da3a4', [x, .3, .035], [.25, 0, 0])]));

export function HouseChamber() {
    const walls = useMemo(chamber, []);
    return <group>
        <mesh rotation-x={-Math.PI / 2} position-y={.02} receiveShadow><planeGeometry args={[130, 110]} /><meshStandardMaterial color="#43524d" roughness={.97} /></mesh>
        <group scale={M}>
            <InstancedBoxes items={walls} shadow />
            <Stripes />
            <Many build={buildBench} spots={PEWS} roughness={.5} metalness={0} grain="none" />
            <Many build={buildTvCamera} spots={CAMERAS} roughness={.4} metalness={.3} grain="none" /><Many build={buildNewsreel} spots={REELS} roughness={.4} metalness={.3} grain="none" />
            <Model build={buildMicrophones} position={[0, 2.06, -4.42]} roughness={.4} metalness={.5} grain="none" />
            <Model build={buildPapers} position={[0, 2.07, -4.62]} roughness={.9} metalness={0} grain="none" />
            <mesh position={[0, 4.35, -7.5]} rotation-x={Math.PI / 2}><cylinderGeometry args={[.34, .34, .08, 36]} /><meshStandardMaterial color="#e9e2cd" /></mesh>
            {[[.1, .19, .5], [.0, .26, -1.1]].map(([x, l, t]) => <mesh key={t} position={[x * .6, 4.38, -7.45]} rotation-z={t}><boxGeometry args={[.022, l, .01]} /><meshStandardMaterial color="#1d1d1c" /></mesh>)}
            <Crowd members={HOUSE} />
        </group>
        <Notable model="macarthur" at={[0, 1.0 * M, -5.05 * M]} facing={0} metre={M} clip="present" talking />
        <pointLight position={[0, 27, 4]} intensity={900} distance={72} decay={1.5} color="#fff3da" />
        {[-1, 1].map(s => <pointLight key={s} position={[s * 24, 24, -4]} intensity={430} distance={64} decay={1.6} color="#fff0d2" />)}
        <hemisphereLight args={['#e6e8e4', '#5a4838', .6]} />
    </group>;
}
/** The great flag behind the Speaker's chair, hung lengthwise. */
function Stripes() {
    const items = useMemo(() => { const out: Placement[] = []; for (let i = 0; i < 13; i++) out.push(b(-1.5 + (i + .5) * 3 / 13, 5.3, -7.36, 3 / 13, 4.4, .03, i % 2 ? '#cfc8b6' : '#8e2c28')); out.push(b(-1.5 + 3.5 * 3 / 13, 6.62, -7.33, 7 * 3 / 13, 1.76, .03, '#2b3b63')); for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) out.push(b(-1.35 + c * .265, 5.9 + r * .205, -7.31, .075, .075, .01, '#f3eee0', [0, 0, .78])); return out; }, []);
    return <InstancedBoxes items={items} clean />;
}

// ─── The war room, spring 1951 ─────────────────────────────────────────────

const STAFF: Member[] = [
    [-2.5, -.4, 1.75, 'officer', 'present'], [-2.3, .9, 1.9, 'officer', 'think'], [2.5, -.5, -1.8, 'officer', 'listen'], [2.4, .8, -2, 'officer', 'talk2'], [.9, 1.75, Math.PI - .3, 'officer', 'look'], [-.8, 1.8, Math.PI + .2, 'suit-elder', 'think'],
    [-3.7, -3.9, .9, 'officer', 'look'], [4.1, -3.8, -.9, 'officer', 'wait'], [-5.72, -1.1, -Math.PI / 2, 'officer', 'desk'], [-5.72, .9, -Math.PI / 2, 'officer', 'desk'], [5.72, -1.1, Math.PI / 2, 'officer', 'desk'], [5.72, .9, Math.PI / 2, 'suit-man', 'desk'],
].map(([x, z, facing, kind, clip], i) => ({ kind: String(kind), position: [Number(x), 0, Number(z)] as const, facing: Number(facing), clip: clip as ClipName, phase: i * 1.7 % 9, tint: kind === 'officer' ? ['#66603f', '#2c3549', '#5d5a3d'][i % 3] : '#4a4f58' }));
const TELEPRINTERS: Place[] = STAFF.slice(8).map(m => ({ at: [m.position[0], 0, m.position[2]], turn: m.facing! }));
function bunker() {
    const out: Placement[] = [], wall = '#59635f', rib = '#444d4a';
    out.push(b(0, 2.2, -5.2, 15, 4.6, .3, wall), b(0, 4.35, 0, 15, .2, 16, '#4a5250'), b(0, .5, -5.02, 15, 1, .08, '#3f4845'));
    for (const s of [-1, 1]) { out.push(b(s * 7.3, 2.2, 0, .3, 4.6, 16, wall), b(s * 7.12, .5, 0, .08, 1, 16, '#3f4845'), b(s * 6.45, .74, -.1, .85, .06, 4.4, '#7d7260'), b(s * 6.75, .37, -.1, .06, .74, 4.3, '#5d5648')); for (let i = 0; i < 5; i++) out.push(b(s * 7.08, 2.2, -4 + i * 2.4, .2, 4.6, .24, rib)); }
    for (let i = 0; i < 6; i++) out.push(b(0, 4.18, -4.4 + i * 2, 15, .2, .16, rib));
    for (const x of [-4.6, 4.6]) out.push(b(x, 2.75, -5, 2.5, 2.4, .08, '#2b3532'), ...Array.from({ length: 7 }, (_, i) => b(x, 1.85 + i * .3, -4.94, 2.2 - (i * 5 % 3) * .35, .05, .02, i % 3 ? '#c9d0b6' : '#e0b56a')));
    // four clocks for four cities
    for (let i = 0; i < 4; i++) out.push(b(-1.65 + i * 1.1, 4.02, -4.96, .8, .22, .08, '#1f2624'), b(-1.65 + i * 1.1, 4.02, -4.91, .5, .1, .02, '#ffb466'));
    out.push(b(0, .42, 0, 3.5, .84, 2.3, '#59503f'), b(0, .9, 0, 3.9, .1, 2.7, '#6b5f49'));
    for (let i = 0; i < 9; i++) out.push(b(-1.3 + i * .33, .985, Math.sin(i * 2.1) * .7, .07, .05, .07, i % 3 ? '#b23b2d' : '#2e5a86'), b(-1.3 + i * .33, 1.06, Math.sin(i * 2.1) * .7, .01, .12, .01, '#e9e2cd'));
    return out;
}
const LAMPS: Vec3[] = [[-1.1, 3.1, 0], [1.1, 3.1, 0], [-6.3, 2.8, 0], [6.3, 2.8, 0]];
const buildShade = () => join([piece(new CylinderGeometry(.09, .42, .24, 28, 1, true), '#2e4a3e', [0, 0, 0]), piece(pipe(.01, 1.3, .01, 6), '#1d2022', [0, .72, 0])]);
export function WarRoom() {
    const { line, ending } = useStage(), response = line > 0 || !!ending;
    const walls = useMemo(bunker, []);
    return <group>
        <mesh rotation-x={-Math.PI / 2} position-y={.02} receiveShadow><planeGeometry args={[68, 72]} /><meshStandardMaterial color="#4c5250" roughness={.6} /></mesh>
        <group scale={M}>
            <InstancedBoxes items={walls} shadow />
            <group position={[0, .956, 0]} rotation-x={-Math.PI / 2} scale={.3}><MapBoard mode="atomic" response={response} w={11.4} h={7.6} /></group>
            <group position={[0, 2.42, -4.92]} scale={.33}><MapBoard mode="atomic" response={response} w={15.6} h={8.4} /></group>
            <Chairs style="plain" cloth="#4a4436" frame="#5d5648" scale={1} places={TELEPRINTERS} />
            {TELEPRINTERS.map(({ at }, i) => <group key={i}><Model build={i % 2 ? buildTypewriter : buildTelephone} position={[Math.sign(at[0]) * 6.42, .775, at[2]]} rotation={[0, at[0] < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} roughness={.4} metalness={.2} grain="none" /><Model build={buildPapers} position={[Math.sign(at[0]) * 6.36, .775, at[2] + .5]} rotation={[0, i, 0]} roughness={.9} metalness={0} grain="none" /></group>)}
            {LAMPS.map(at => <group key={at.join()} position={at}><Model build={buildShade} roughness={.5} metalness={.2} grain="none" both /><mesh position-y={-.08} rotation-x={Math.PI / 2}><circleGeometry args={[.36, 28]} /><meshBasicMaterial color="#fff0c8" side={DoubleSide} toneMapped={false} /></mesh></group>)}
            <Crowd members={STAFF} />
        </group>
        <Sign text="TOP SECRET" at={[4.6 * M, 4.05 * M, -4.9 * M]} width={2.1 * M} height={.3 * M} color="#e0b56a" lit={false} />
        <pointLight position={[0, 13, 1]} intensity={520} distance={46} decay={1.6} color="#ffe5b4" castShadow={false} />
        <pointLight position={[0, 13, -15]} intensity={response ? 260 : 190} distance={34} decay={1.6} color={response ? '#ff9a78' : '#fff0d0'} />
        {[-1, 1].map(s => <pointLight key={s} position={[s * 27, 11, 0]} intensity={120} distance={26} decay={1.6} color="#ffe0ac" />)}
        <hemisphereLight args={['#8fa09a', '#3a3128', .42]} />
    </group>;
}

/** Which of Washington's rooms the story is in. */
export function Washington() {
    const { id, line, ending } = useStage();
    if (id === 'atomic' || ending === 'atomic-war') return <WarRoom />;
    // the chamber stands ready behind the first line, so that its people do not appear one by one
    if (id === 'macarthur-fired') return <><group visible={line > 0}><HouseChamber /></group>{line > 0 ? null : <OvalOffice quiet map="fire" />}</>;
    return <OvalOffice quiet={id === 'nuke-choice'} map={id === 'nuke-choice' ? 'fire' : 'un'} />;
}
