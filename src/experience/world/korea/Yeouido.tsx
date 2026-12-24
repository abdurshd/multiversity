/* The square before the KBS building on Yeouido in the summer of 1983, when Korea looked for its lost families. In metres. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, CylinderGeometry, DoubleSide, type BufferGeometry, type MeshBasicMaterial } from 'three';
import { join, piece, pipe, slab } from '../../battle/machines';
import { Wood } from '../../look/Wood';
import { Mood } from '../../look/Mood';
import { Crowd, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { useDone } from '../../walk/deeds';
import { buildBroadcastVan, buildCrowdRail, buildTvCamera } from '../coldwar/machines';
import { buildPapers, buildTelephone } from '../deskware';
import { Chairs, Table, type Place } from '../Furniture';
import { Surface, type Placement } from '../greatwar/scenery';
import { GlowBoxes, Sign } from '../helix';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { b, InstancedBoxes, Lamps, useStage } from '../modern/kit';
import { softSprite } from '../textures';
import type { Vec3 } from '../../types';
import { buildSheets, POSTERS, SPLIT, type Sheet } from './posters';

const M = 4.5, FRONT = -18;
const KOREAN = 'bold 150px "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

function building() {
    const out: Placement[] = [], tile = '#cfc9ba', shade = '#b4ad9d', glass = '#33434d', dark = '#454a4c';
    for (const s of [-1, 1]) out.push(b(s * 16, 2.3, FRONT - 6, 16, 4.6, 12, '#bdb6a6'), b(s * 16, .25, FRONT + .06, 16, .5, .16, '#8f897b'), b(s * 7.8, 2.6, FRONT - 6, .5, 5.2, 12, shade));
    out.push(b(0, 13.6, FRONT - 7, 50, 17, 14, tile), b(0, 22.4, FRONT - 7, 51, .7, 15, shade), b(0, 24.4, FRONT - 9, 18, 3.4, 8, '#c2bbab'), b(0, 5.0, FRONT + .5, 50.6, .5, 1.6, shade));
    for (let f = 0; f < 5; f++) {
        out.push(b(0, 6.9 + f * 3.1, FRONT + .02, 48.6, 1.75, .1, glass), b(0, 5.86 + f * 3.1, FRONT + .12, 49.4, .16, .4, shade));
        for (let i = 0; i < 28; i++) if ((i * 7 + f * 5) % 6 < 2) out.push(b(-23.4 + i * 1.73, 6.9 + f * 3.1, FRONT + .075, 1.5, 1.6, .02, ['#ffdf9e', '#f7d28a', '#ffeec4'][(i + f) % 3]));
    }
    for (let i = 0; i < 29; i++) out.push(b(-24.2 + i * 1.73, 13.6, FRONT + .3, .22, 16.6, .56, i % 4 ? '#d8d2c4' : '#c6bfaf'));
    // the hall behind the open doors: floor, ceiling and three walls
    out.push(b(0, .03, FRONT - 6, 15.2, .1, 12.2, '#5f6a70'), b(0, 5.06, FRONT - 6, 15.4, .12, 12, '#30363a'), b(0, 2.6, FRONT - 11.9, 15.2, 5.2, .2, '#86a7bb'));
    for (const s of [-1, 1]) out.push(b(s * 7.5, 2.6, FRONT - 6, .1, 5.2, 12, '#6e8796'), b(s * 5.4, 2.6, FRONT + .1, .62, 5.2, .62, tile), b(s * 1.9, 2.6, FRONT + .1, .62, 5.2, .62, tile));
    for (let i = 0; i < 9; i++) out.push(b(-6.4 + i * 1.6, 2.6, FRONT - 11.77, .5, 5, .06, i % 2 ? '#9dbccd' : '#7796aa'));
    // steps, the low walls that carry the boards, and the beds of the trees
    for (let i = 0; i < 2; i++) out.push(b(0, .05 - i * .04, FRONT + 1.4 + i * .5, 17 + i * 1.2, .1, 1.4, '#a9a294'));
    out.push(b(-2.2, .32, FRONT - 9, 4.4, .4, 3, '#8d6a4a'), b(-2.2, .54, FRONT - 9, 4.5, .05, 3.1, '#a98058'));
    for (const [x, z, turn] of BOARDS) { const c = Math.cos(turn), k = Math.sin(turn); for (const s of [-1, 1]) out.push(b(x + c * s * 1.35, 1.05, z - k * s * 1.35, .09, 2.1, .09, '#6e5a42')); out.push(b(x, 1.32, z, 2.8, 1.55, .04, '#b59b72', [0, turn, 0])); }
    for (let i = 0; i < 7; i++) out.push(b(-6 + i * 2, 4.86, FRONT - 7.6, .06, .3, .06, dark)); out.push(b(0, 4.7, FRONT - 7.6, 14, .07, .07, dark), b(0, 4.7, FRONT - 4.6, 14, .07, .07, dark));
    return out;
}
const BOARDS: [number, number, number][] = [[-15, -8, .35], [-11.4, -9.2, .1], [-16.5, -1.5, 1.1], [12.4, -9.4, -.15], [16.2, -7.6, -.5], [17.6, -1, -1.2]];
const TREES: [number, number][] = [[-10.5, -3.2], [-12.5, 5.5], [11.2, -3.6], [13.4, 5.2], [-19.5, 11], [20, 11.5], [-20.5, -11], [21, -12]];
const WOOD = TREES.map(([x, z], i) => ({ at: [x * M, .2, z * M] as Vec3, tall: (7.2 + i % 3 * .8) * M, species: 'linden' as const }));
/** Where Min-su's own poster goes: on the wall to the left of the doors. */
export const HIS = [-9.4, 1.5, FRONT + .03] as const;

function sheets() {
    const out: Sheet[] = []; let n = 0; const page = () => (n++ * 7 + (n >> 3)) % 16, wobble = (k: number) => Math.sin(n * 12.9 + k * 4.1) * .035;
    for (const s of [-1, 1]) for (let i = 0; i < 31; i++) for (let r = 0; r < 7; r++) {
        const x = s * (8.35 + i * .485), y = .42 + r * .54;
        if ((r === 6 && (i * 5) % 3) || Math.hypot(x - HIS[0], y - HIS[1]) < .42) continue;
        out.push({ at: [x + wobble(1), y + wobble(2), FRONT + .025 + (i + r) % 3 * .006], tilt: wobble(3) * 1.6, size: .4 + n % 4 * .035, page: page() });
    }
    for (const [x, z, turn] of BOARDS) for (const f of [0, Math.PI]) for (let i = 0; i < 6; i++) for (let r = 0; r < 3; r++) {
        const u = -1.12 + i * .45, a = turn + f; out.push({ at: [x + Math.cos(a) * u + Math.sin(a) * .035, .78 + r * .52 + wobble(1), z - Math.sin(a) * u + Math.cos(a) * .035], turn: a, tilt: wobble(2), size: .42, page: page() });
    }
    TREES.slice(0, 4).forEach(([x, z]) => { for (let i = 0; i < 6; i++) for (let r = 0; r < 3; r++) { const a = i / 6 * Math.PI * 2 + r * .4; out.push({ at: [x + Math.sin(a) * .4, .85 + r * .56, z + Math.cos(a) * .4], turn: a, tilt: wobble(1) * 2, size: .4, page: page() }); } });
    for (const s of [-1, 1]) for (const x of [1.9, 5.4]) for (let r = 0; r < 5; r++) for (const [dx, dz, t] of [[0, .33, 0], [.33, 0, Math.PI / 2], [-.33, 0, -Math.PI / 2]]) out.push({ at: [s * x + dx, .5 + r * .5, FRONT + .1 + dz], turn: t, tilt: wobble(2), size: .44, page: page() });
    // and when the walls were full, the ground
    for (const s of [-1, 1]) for (let i = 0; i < 15; i++) for (let r = 0; r < 4; r++) if ((i * 3 + r * 5) % 7) out.push({ at: [s * (5.6 + r * .56) + wobble(1) * 2, .062 + (i + r) % 4 * .003, -13.6 + i * .72 + wobble(2) * 2], flat: true, turn: wobble(3) * 5, size: .46, page: page() });
    return out;
}

/** Those who hold their sheet before them and wait to be recognised. */
const HOLDERS: [number, number, number, string][] = [[-4.4, -11.6, .5, 'seoul-elder'], [-3.1, -9.6, .2, 'seoul-woman'], [3.3, -13.4, -.3, 'seoul-mother'], [4.7, -10.4, -.4, 'seoul-man'], [-7.7, -4.8, .8, 'seoul-mother'], [8.4, -5.6, -.8, 'seoul-man-2'], [-5.6, 1.5, 1.2, 'seoul-woman-2'], [6.7, 2.4, -1.1, 'seoul-elder'], [2.2, -5.4, .1, 'seoul-woman'], [-2.4, -4.2, -.2, 'seoul-man-2']];
const TINTS = ['#e8e2d2', '#c9d3d8', '#e3cfae', '#d8dcc6', '#d9c3bb', '#f0ece0', '#b9c6c4'];

function people(stage: string): Member[] {
    const out: Member[] = HOLDERS.map(([x, z, facing, kind], i): Member => ({ kind, position: [x, 0, z], facing, clip: (['wait', 'breathe', 'look', 'idle'] as ClipName[])[i % 4], phase: i * 1.7, tint: TINTS[i % 7] }));
    const kinds = ['seoul-man', 'seoul-woman', 'seoul-elder', 'seoul-woman-2', 'seoul-man-2', 'seoul-mother', 'modern-boy'];
    const read = (x: number, z: number, facing: number, i: number, clip: ClipName) => out.push({ kind: kinds[i % 7], position: [x, 0, z], facing, clip, phase: i * 2.3 % 9, tint: TINTS[(i * 3) % 7], size: i % 7 === 6 ? .72 : 1 });
    [-19.4, -18.3, -15.6, -14.7, -12.2, 10.2, 11.3, 13.8, 16.4, 17.5, 20].forEach((x, i) => read(x, FRONT + 1.15 + i % 3 * .35, Math.PI + (i % 3 - 1) * .25, i, (['look', 'think', 'wait', 'talk'] as ClipName[])[i % 4]));
    BOARDS.forEach(([x, z, turn], i) => { for (const s of [-.6, .55]) read(x + Math.cos(turn) * s + Math.sin(turn) * 1.1, z - Math.sin(turn) * s + Math.cos(turn) * 1.1, turn + Math.PI, i * 2 + (s > 0 ? 1 : 0), s > 0 ? 'look' : 'think'); });
    // before the television sets
    [[14.6, 8.4, 2.2], [13.5, 9.4, 1.9], [15.2, 10.2, 2.5], [12.6, 8.1, 1.7], [13.9, 11, 2.2], [16.2, 11.2, 2.8]].forEach(([x, z], i) => read(x, z, Math.atan2(17.4 - x, 6.4 - z), i + 2, (['listen', 'think', 'look'] as ClipName[])[i % 3]));
    // two who have found one another
    out.push({ kind: 'seoul-woman-2', position: [-8.3, 0, 7.6], facing: 1.5, clip: 'talk', phase: 2, tint: '#e3cfae' }, { kind: 'seoul-elder', position: [-7.62, 0, 7.66], facing: -1.6, clip: 'nod', phase: 5, tint: '#f0ece0' }, { kind: 'seoul-woman', position: [-7.9, 0, 6.9], facing: 0, clip: 'clap', phase: 1, tint: '#c9d3d8' });
    // the hall: telephones, cameras, the man with the microphone
    [[3.3, -21.7], [3.3, -23.4], [3.3, -25.1], [5.7, -21.7], [5.7, -23.4], [5.7, -25.1]].forEach(([x, z], i) => out.push({ kind: i % 3 === 2 ? 'seoul-host' : i % 2 ? 'seoul-woman' : 'seoul-woman-2', position: [x, .08, z], facing: Math.PI / 2, clip: 'desk', phase: i * 1.9, tint: TINTS[i] }));
    out.push({ kind: 'seoul-man-2', position: [-1, .08, -22.3], facing: Math.PI + .25, clip: 'breathe', phase: 2, tint: '#b9c6c4' }, { kind: 'seoul-man', position: [-4.6, .08, -22.7], facing: Math.PI - .4, clip: 'breathe', phase: 4, tint: '#c9d3d8' });
    out.push({ kind: 'seoul-host', position: [-3.1, .56, -27.2], facing: .5, clip: 'talk', phase: 1 });
    if (stage === 'given') out.push({ kind: 'seoul-mother', position: [-2.1, .56, -27], facing: 0, clip: 'talk2', phase: 3, tint: '#f0ece0' });
    if (stage === 'letter') out.push({ kind: 'seoul-woman-2', position: [-4.72, 0, 3.5], facing: -.3, clip: 'listen', phase: 1, tint: '#dcd3c4' });
    out.push({ kind: 'seoul-woman', position: [3.6, 0, -16.7], facing: -.2, clip: 'talk', phase: 4, tint: '#5f7d8c' });
    return stage === 'given' || stage === 'unclaimed' ? out.filter(m => !(m.position[0] === 3.3 && m.position[2] === -13.4)) : out;
}

/** A wooden stand with six sets, all on the same channel. */
function buildSets() {
    const out: BufferGeometry[] = [piece(box(3.3, .9, .7), '#7b6a54', [0, .45, 0])];
    for (let i = 0; i < 3; i++) for (let r = 0; r < 2; r++) out.push(piece(slab([[-.3, 0], [.3, 0], [.3, .78], [-.18, .74], [-.3, .5]], .98, .03), r ? '#4a3a2c' : '#2b2d2f', [-1.06 + i * 1.06, .92 + r * .82, 0]), piece(box(.14, .56, .01), '#8f8a7e', [-.69 + i * 1.06, 1.31 + r * .82, .325]), piece(pipe(.03, .02, .03, 12), '#1d1e20', [-.69 + i * 1.06, 1.46 + r * .82, .335], [Math.PI / 2, 0, 0]));
    return join(out);
}
const SCREENS: Vec3[] = Array.from({ length: 6 }, (_, i): Vec3 => [-1.14 + i % 3 * 1.06, 1.31 + Math.floor(i / 3) * .82, .334]);
/** A square floodlight on a stand. */
function buildFlood() {
    const out: BufferGeometry[] = [piece(pipe(.025, 2.9, .025, 8), '#8d9092', [0, 1.45, 0]), piece(box(.62, .46, .2, .02), '#2b2d2f', [0, 3, 0], [.3, 0, 0])];
    for (let i = 0; i < 3; i++) { const a = i * 2.1; out.push(piece(pipe(.018, .9, .018, 6), '#8d9092', [Math.sin(a) * .3, .22, Math.cos(a) * .3], [Math.cos(a) * -1.1, 0, Math.sin(a) * 1.1])); }
    return join(out);
}
const FLOODS: Spot[] = [{ at: [-6.4, .08, -22], turn: 2.6 }, { at: [.6, .08, -22.4], turn: -2.7 }];
const CAMERAS: Spot[] = [{ at: [-1.1, .08, -23.1], turn: Math.PI + .3 }, { at: [-4.5, .08, -23.5], turn: Math.PI - .35 }];
const DESKS: { at: Vec3 }[] = [-21.7, -23.4, -25.1].flatMap(z => [{ at: [4.05, .08, z] as Vec3 }, { at: [6.45, .08, z] as Vec3 }]);
const TELEPHONES: Spot[] = DESKS.flatMap(({ at }) => [{ at: [at[0] - .1, .86, at[2] - .35], turn: -Math.PI / 2 }, { at: [at[0] - .1, .86, at[2] + .4], turn: -Math.PI / 2 }]);
const SEATS: Place[] = DESKS.map(({ at }) => ({ at: [at[0] - .75, .08, at[2]], turn: Math.PI / 2 }));
const SPOTLIGHTS: Placement[] = [-6, -4, -2, 0, 2, 4, 6].flatMap(x => [b(x, 4.55, FRONT - 7.5, .34, .1, .3, '#fff1cf'), b(x + .6, 4.55, FRONT - 4.5, .34, .1, .3, '#ffe6b0')]);
const LAMP_SPOTS: Vec3[] = [[-9.4, 9.5], [9.4, 9.5], [-16.8, 3], [16.9, 3.2], [-9.2, -13.4], [9.2, -13.4]].map(([x, z]) => [x * M, 0, z * M]);
const BULBS: Placement[] = Array.from({ length: 44 }, (_, i) => { const t = i % 22 / 21, s = i < 22 ? -1 : 1; return b(s * (10.5 + t * 2.4), 4.1 - Math.sin(t * Math.PI) * .7, -3.2 + t * 8.6, .09, .11, .09, '#ffd58a'); });

function buildDesk() { return join([piece(new BoxGeometry(.8, .05, 1.5), '#d9d4c6', [0, .75, 0]), piece(new BoxGeometry(.06, .7, 1.46), '#8fa0a8', [.34, .4, 0]), ...[-.7, .7].map(z => piece(new BoxGeometry(.76, .72, .05), '#8fa0a8', [0, .37, z]))]); }
/** The awning of the volunteers, who give out water and paper. */
function buildTent() {
    const out: BufferGeometry[] = []; for (const x of [-1.6, 1.6]) for (const z of [-1.1, 1.1]) out.push(piece(pipe(.03, 2.3, .03, 8), '#c9ccc9', [x, 1.15, z]));
    out.push(piece(new CylinderGeometry(.05, 2.45, .8, 4).rotateY(Math.PI / 4).scale(1, 1, .72), '#f1efe8', [0, 2.7, 0]));
    for (const z of [-1.22, 1.22]) out.push(piece(box(3.5, .3, .02), '#f1efe8', [0, 2.2, z]));
    out.push(piece(box(.3, .1, .03), '#c22a22', [0, 2.2, 1.235]), piece(box(.1, .3, .03), '#c22a22', [0, 2.2, 1.235]), piece(box(2.6, .05, .8), '#cfc6b2', [0, .76, .4]), piece(box(2.56, .5, .02), '#f1efe8', [0, .5, .8]));
    return join(out);
}

function Television({ wide, at }: { wide: number; at: Vec3 }) {
    const face = useRef<MeshBasicMaterial>(null), given = useStage().id === 'given';
    useFrame(({ clock }) => { face.current?.color.setScalar(.92 + .06 * Math.sin(clock.elapsedTime * 11) * Math.sin(clock.elapsedTime * 3.1)); });
    return <mesh position={at}><planeGeometry args={[wide, wide * .76]} /><meshBasicMaterial ref={face} map={SPLIT(given)} toneMapped={false} /></mesh>;
}

export function Yeouido() {
    const { id, ending } = useStage();
    const night = !!ending || id === 'letter' || id === 'unclaimed';
    const done = useDone('poster-up');
    const hung = done || id === 'unclaimed';
    const items = useMemo(building, []), members = useMemo(() => people(id), [id]);
    const paper = useMemo(() => buildSheets([...sheets(), ...HOLDERS.map(([x, z, turn], i): Sheet => ({ at: [x + Math.sin(turn) * .27, 1.14, z + Math.cos(turn) * .27], turn, size: .5, page: (i * 5 + 2) % 16 }))]), []);
    const own = useMemo(() => buildSheets([{ at: HIS, page: 4, size: .58 }]), []);
    useEffect(() => () => { paper.dispose(); own.dispose(); }, [paper, own]);
    return <group>
        {night && <Mood top="#101a33" horizon="#3b3a52" sun="#8fa3cf" cover={.3} night />}
        <Surface at={[0, .03, 2 * M]} size={[54 * M, 44 * M]} kind="limestone" tile={9} />
        <group scale={M}>
            <InstancedBoxes items={items} shadow />
            <mesh geometry={paper} receiveShadow><meshStandardMaterial map={POSTERS()} vertexColors side={DoubleSide} roughness={.92} userData-grain="none" /></mesh>
            {hung && <mesh geometry={own}><meshStandardMaterial map={POSTERS()} emissiveMap={POSTERS()} emissive="#ffffff" emissiveIntensity={.32} roughness={.92} userData-grain="none" /></mesh>}
            {hung && <sprite position={[HIS[0], HIS[1], HIS[2] + .02]} scale={[1.5, 1.6, 1]}><spriteMaterial map={softSprite()} color="#ffd58a" transparent opacity={.3} depthWrite={false} /></sprite>}
            <Crowd members={members} />
            <Many build={buildDesk} spots={DESKS} roughness={.6} metalness={.05} grain="none" />
            <Many build={buildTelephone} spots={TELEPHONES} roughness={.3} metalness={.05} grain="none" />
            <Chairs style="plain" cloth="#3d4a52" frame="#6a7075" scale={1} places={SEATS} />
            <Many build={buildTvCamera} spots={CAMERAS} roughness={.4} metalness={.3} grain="none" />
            <Many build={buildFlood} spots={FLOODS} roughness={.5} metalness={.3} grain="none" />
            <GlowBoxes items={SPOTLIGHTS} boost={1.5} /><GlowBoxes items={BULBS} boost={night ? 1.8 : 1.3} />
            <mesh position={[4.6, 2.9, FRONT - 11.72]}><boxGeometry args={[3.7, 2.86, .1]} /><meshStandardMaterial color="#1d2022" /></mesh>
            <Television wide={3.5} at={[4.6, 2.9, FRONT - 11.66]} />
            <group position={[17.4, 0, 6.4]} rotation-y={-2.3 + Math.PI / 2 - .1}>
                <Model build={buildSets} roughness={.45} metalness={.1} grain="none" />
                {SCREENS.map(at => <Television key={at.join()} wide={.7} at={at} />)}
            </group>
            <Model build={buildBroadcastVan} position={[-21, 0, -5.4]} rotation={[0, .5, 0]} roughness={.4} metalness={.2} grain="none" />
            <Many build={rails} spots={RAILS} roughness={.4} metalness={.5} />
            <Model build={buildTent} position={[-15.6, 0, 9]} rotation={[0, .9, 0]} roughness={.85} metalness={0} grain="none" />
            {/* where the posters are written */}
            <Table at={[-5.2, 0, 5.4]} long={2} deep={.85} high={.76} legs="turned" wood="#9a7b56" scale={1} turn={.3} />
            <Model build={buildPapers} position={[-5.75, .775, 5.55]} rotation={[0, .5, 0]} roughness={.95} metalness={0} grain="none" />
        </group>
        <Wood trees={WOOD} />
        <Lamps points={LAMP_SPOTS} height={15} lit color="#5a605e" />
        <Sign text="이산가족을 찾습니다" at={[0, 4.12 * M, (FRONT - 11.68) * M]} width={8.4 * M} height={1.15 * M} color="#c4231c" background="#f6f3e8" lit font={KOREAN} />
        <Sign text="이산가족을 찾습니다" at={[0, 5.95 * M, (FRONT + 1.36) * M]} width={14.5 * M} height={1.55 * M} color="#1c3f8f" background="#f4f1e6" lit={false} font={KOREAN} />
        <Sign text="KBS 특별생방송" at={[0, 8.1 * M, (FRONT + .66) * M]} width={9 * M} height={1.1 * M} color="#c4231c" background="#f4f1e6" lit={false} font={KOREAN} />
        <Sign text="한국방송공사" at={[0, 24.6 * M, (FRONT - 4.94) * M]} width={12 * M} height={1.7 * M} color="#2a4a8a" lit={false} font={KOREAN} />
        <pointLight position={[-2 * M, 4.1 * M, (FRONT - 7) * M]} intensity={400} distance={62} decay={1.6} color="#fff0d2" />
        <pointLight position={[4.6 * M, 3.8 * M, (FRONT - 4) * M]} intensity={330} distance={48} decay={1.6} color="#ffeccb" />
        {[-1, 1].map(s => <pointLight key={s} position={[s * 9.2 * M, 3.4 * M, -14 * M]} intensity={night ? 420 : 250} distance={62} decay={1.6} color="#ffcf8a" />)}
        {[-1, 1].map(s => <pointLight key={`b${s}`} position={[s * 9.8 * M, 3.1 * M, 6 * M]} intensity={night ? 330 : 170} distance={56} decay={1.6} color="#ffc27a" />)}
        <pointLight position={[16.2 * M, 1.9 * M, 7.4 * M]} intensity={70} distance={26} decay={1.6} color="#9fc4e8" />
    </group>;
}
const rails = () => buildCrowdRail(3);
const RAILS: Spot[] = [{ at: [-11.4, 0, 14.2] }, { at: [11.4, 0, 14.2] }];
