/* What makes the square a street: Wuhan in the week of the New Year, and an Italian town that has locked its doors. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, DoubleSide, PlaneGeometry, SRGBColorSpace, type Group } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd as People, type Member } from '../../people/Crowd';
import { Steam } from '../../walk/DeedScene';
import type { Vec3 } from '../../types';
import { Many, type Spot } from '../helix/Many';
import { Towers } from '../helix/Towers';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { b, Crowd, InstancedBoxes } from '../modern/kit';
import { facingSquare, FRONT, METRE, onFront, rowOf } from './rows';
import { buildCar, buildCityBus, buildGrate, buildLantern, buildRoller, buildScooter, buildSkyline, buildStall, hangSigns, type Board } from './street';

const SIDES = [-1, 1] as const;

/** Trees in iron grates along the houses, so that the middle of the square stays open. */
export function SquareTrees({ spots, winter }: { spots: [number, number][]; winter: boolean }) {
    const trees = useMemo(() => spots.map(([x, z], i): Planted => ({ at: [x, 0, z], tall: 14 + i % 3 * 2.4, species: winter ? 'bare' : i % 3 ? 'linden' : 'oak' })), [spots, winter]);
    const grates = useMemo(() => spots.map(([x, z]): Spot => ({ at: [x, .05, z], size: METRE * .8 })), [spots]);
    return <group><Many build={buildGrate} spots={grates} roughness={.6} metalness={.35} shadow={false} /><Wood trees={trees} /></group>;
}

// ─── Wuhan ─────────────────────────────────────────────────────────────────

const SHOPS: [string, string, string][] = [['热干面', '#b3261c', '#ffe9b0'], ['平价大药房', '#1d7a4c', '#f2fff4'], ['水果超市', '#d8761c', '#fff6dc'], ['江城宾馆', '#7c1f2a', '#f6d98a'], ['早点', '#c23a1e', '#fff1c4'], ['便利店', '#1f5f9c', '#ffffff'], ['理发', '#2b3240', '#f0f3f7'], ['副食', '#a92a22', '#ffeab6']];
const LONG: [string, string, string][] = [['武昌鱼馆', '#b3261c', '#ffe9b0'], ['药房', '#1d7a4c', '#f2fff4'], ['旅馆', '#26457a', '#fff3c9'], ['茶叶', '#2f6a42', '#f7ecc2']];

function wuhanBoards(): Board[] {
    const out: Board[] = [];
    for (const side of SIDES) rowOf(side, true).forEach((house, i) => {
        const k = i + (side > 0 ? 4 : 0), turn = facingSquare(side), [text, paper, ink] = SHOPS[k];
        out.push({ text, paper, ink, turn, at: onFront(house, side, 0, 3.95, .36), wide: (house.wide - 1.2) * METRE, high: 1.05 * METRE });
        // an upright sign stands out from the wall and is read from both ends of the street
        if (k % 2 === 0) for (const face of [0, Math.PI]) {
            const [word, back, letters] = LONG[k / 2], at = onFront(house, side, house.wide / 2 - .7, 8.2, .75);
            out.push({ text: word, paper: back, ink: letters, turn: face, at: [at[0], at[1], at[2] + (face ? -.24 : .24)], wide: 1.05 * METRE, high: 4.4 * METRE, upright: true });
        }
        // the character for good fortune on the shop doors, and red couplets beside them
        for (const [along, word, wide, high] of [[-1.5, '福', .62, .62], [1.4, '福', .62, .62], [house.wide / 2 - .55, '春满人间', .36, 2], [-house.wide / 2 + .55, '万事如意', .36, 2]] as const)
            out.push({ text: word, paper: '#c01f18', ink: '#f4cf6a', turn, at: onFront(house, side, along, high > 1 ? 1.75 : 2.1, .19), wide: wide * METRE, high: high * METRE, upright: high > 1 });
    });
    return out;
}

function Signs({ make }: { make: () => Board[] }) {
    const { shape, map } = useMemo(() => hangSigns(make()), [make]);
    useEffect(() => () => { shape.dispose(); map.dispose(); }, [shape, map]);
    return <mesh geometry={shape} receiveShadow>
        <meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={.28} roughness={.55} userData-grain="none" />
    </mesh>;
}

/** Lanterns on slack lines across the square; they stir in the wind. */
function LanternLines() {
    const { lamps, lines } = useMemo(() => {
        const lamps: Spot[] = [], lines = [];
        for (const [z, high] of [[-24, 17], [-9, 18.5], [6, 17.5], [22, 19]]) {
            const sag = (x: number) => high - 2.6 * (1 - (x / FRONT) ** 2);
            for (let i = 0; i < 16; i++) {
                const x = -45 + i * 6, x1 = x - 3, x2 = x + 3, y1 = sag(x1), y2 = sag(x2);
                lines.push(b(x, (y1 + y2) / 2, z, 6.05, .07, .07, '#33241f', [0, 0, Math.atan2(y2 - y1, 6)]));
                lamps.push({ at: [x, sag(x), z], size: METRE * (i % 3 ? 1.25 : 1.6), turn: i });
            }
        }
        return { lamps, lines };
    }, []);
    return <group>
        <InstancedBoxes items={lines} />
        <Many build={buildLantern} spots={lamps} roughness={.6} metalness={0} grain="none" />
        <Many build={buildLantern} spots={lamps} glow={.42} shadow={false} />
    </group>;
}

/** Buses, taxis and cars passing on the road in front. */
function Traffic({ busy }: { busy: boolean }) {
    const cars = useRef<Group>(null);
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const lanes = useMemo(() => [[53.4, 11, 0, 1], [53.4, 11, 78, 1], [53.4, 11, 136, 1], [46.8, 8.4, 20, -1], [46.8, 8.4, 92, -1], [46.8, 8.4, 150, -1]] as const, []);
    useFrame(({ clock }) => cars.current?.children.forEach((car, i) => {
        const [z, pace, from, way] = lanes[i], x = ((from + (still ? 0 : clock.elapsedTime * pace)) % 220) - 110;
        car.position.set(x * way, .28, z);
    }));
    const parts = [bus, taxi, silver, taxi, dark, blue];
    return <group ref={cars}>{lanes.map(([, , , way], i) => <group key={i} visible={busy || i % 3 === 0} rotation-y={way * Math.PI / 2} scale={METRE * .94}><Model build={parts[i]} roughness={.34} metalness={.2} grain="none" /></group>)}</group>;
}
const bus = () => buildCityBus(), taxi = () => buildCar('#d8a62c', true, '#2f7a56'), silver = () => buildCar('#b9bec2'), dark = () => buildCar('#2a3038'), blue = () => buildCar('#e7e5df');

const SCOOTERS: Spot[] = [...Array.from({ length: 7 }, (_, i): Spot => ({ at: [43.4, .05, -8 + i * 2.5], turn: -Math.PI / 2 + Math.sin(i * 3) * .1, size: METRE * .95, tint: ['#ffffff', '#b8c4d8', '#e6b8a8'][i % 3] })), ...Array.from({ length: 6 }, (_, i): Spot => ({ at: [-43.4, .05, 12 + i * 2.6], turn: Math.PI / 2 + Math.sin(i * 5) * .1, size: METRE * .95, tint: ['#ffffff', '#cdd8c0', '#d8b8b8'][i % 3] }))];
const BLOCKS = (() => { const random = mulberry32(27); return [[-96, -120], [-58, -150], [-18, -170], [24, -160], [64, -140], [104, -118], [-130, -70], [136, -66], [-150, 10], [150, 6]].map(([x, z]): [number, number, number, number] => [x, z, 13 + random() * 8, 70 + random() * 60]); })();
const KEEN: Member[] = [
    { kind: 'modern-woman-3', position: [-1.6, 0, -1.4], facing: 0, clip: 'desk', phase: 1, tint: '#e8e2d2' },
    { kind: 'modern-man-7', position: [-.5, 0, 1.5], facing: Math.PI, clip: 'wait', phase: 4, tint: '#3a4252' }, { kind: 'modern-woman-6', position: [.5, 0, 1.9], facing: Math.PI + .3, clip: 'talk', phase: 2, tint: '#7a3a36' }, { kind: 'modern-boy', position: [1, 0, 1.5], facing: Math.PI - .5, clip: 'look', phase: 6 },
];

/** `busy` is the holiday rush; otherwise the road is closed and the stall is gone. */
export function WuhanStreet({ busy }: { busy: boolean }) {
    return <group>
        <Signs make={wuhanBoards} />
        <LanternLines />
        <Traffic busy={busy} />
        <Many build={buildScooter} spots={SCOOTERS} roughness={.45} metalness={.15} grain="none" />
        <Towers spots={BLOCKS} seed={27} metre={2.4} frame="#cfd3d2" />
        {busy && <group position={[-27, .05, 14]} rotation-y={.7} scale={METRE}>
            <Model build={buildStall} roughness={.5} metalness={.1} grain="none" both />
            <Steam at={[-.6, 1.5, 0]} wide={.5} high={1.5} /><Steam at={[-.12, 1.4, 0]} wide={.45} high={1.3} /><Steam at={[.55, 1.05, 0]} wide={.4} high={1} />
            <People metre={1} members={KEEN} />
        </group>}
    </group>;
}

// ─── The Italian town ──────────────────────────────────────────────────────

const ARC = ['#d23b32', '#ee8a2f', '#f4d03f', '#5aa456', '#3f7fc4', '#7a4fa3'];

/** Bed sheets painted by children: a rainbow and the words that hung from every balcony that March. */
function sheetArt() {
    const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
    const c = canvas.getContext('2d')!, random = mulberry32(320);
    for (let i = 0; i < 2; i++) {
        c.save(); c.translate(i * 512, 0); c.fillStyle = i ? '#f1ece0' : '#f7f4ec'; c.fillRect(0, 0, 512, 512); c.lineCap = 'round';
        ARC.forEach((colour, k) => { c.strokeStyle = colour; c.lineWidth = 21; c.beginPath(); for (let a = 0; a <= 20; a++) { const t = Math.PI * (1 + a / 20), r = 196 - k * 21 + (random() - .5) * 4; c.lineTo(256 + Math.cos(t) * r, 292 + Math.sin(t) * r * .98); } c.stroke(); });
        c.fillStyle = ['#2f5fa8', '#b8352c'][i]; c.font = 'bold 72px "Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive'; c.textAlign = 'center';
        ['Andrà', 'tutto bene'].forEach((word, k) => { c.save(); c.translate(256, 376 + k * 82); c.rotate((random() - .5) * .07); c.fillText(word, 0, 0); c.restore(); });
        c.strokeStyle = 'rgba(80,70,60,.14)'; c.lineWidth = 9; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(40 + k * 88 + random() * 20, 0); c.lineTo(30 + k * 88 + random() * 40, 512); c.stroke(); }
        c.restore();
    }
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
    return map;
}

/** Balconies of the first floor: which house, which side, and how far along the front somebody stands. */
const BALCONIES = SIDES.flatMap(side => rowOf(side, false).flatMap((house, i) => house.balconies ? [{ side, house, i }] : []));

function Sheets() {
    const { cloth, art } = useMemo(() => {
        const parts = BALCONIES.flatMap(({ side, house, i }) => [-1, 1].map(k => {
            const g = new PlaneGeometry(2.3 * METRE, 1.35 * METRE, 12, 6), p = g.attributes.position, uv = g.attributes.uv, second = (i + (k > 0 ? 1 : 0)) % 2;
            for (let n = 0; n < p.count; n++) { const x = p.getX(n), low = .5 - p.getY(n) / (1.35 * METRE); p.setZ(n, Math.sin(x * 1.5 + i) * .16 * low); p.setY(n, p.getY(n) - Math.cos(x * .36) * .16 * (1 - low)); uv.setX(n, uv.getX(n) * .5 + second * .5); }
            g.computeVertexNormals();
            return g.rotateY(facingSquare(side)).translate(...onFront(house, side, k * house.wide * .24, 5.02, .86));
        }));
        const cloth = mergeGeometries(parts)!; parts.forEach(g => g.dispose());
        return { cloth, art: sheetArt() };
    }, []);
    useEffect(() => () => { cloth.dispose(); art.dispose(); }, [cloth, art]);
    return <mesh geometry={cloth} castShadow receiveShadow><meshStandardMaterial map={art} roughness={.92} side={DoubleSide} userData-grain="none" /></mesh>;
}

const NEIGHBOURS = ['modern-woman-1', 'modern-man-2', 'modern-man-8', 'modern-girl', 'modern-woman-4', 'modern-man-7', 'modern-boy', 'modern-woman-6', 'modern-man-3', 'modern-woman-2'];
/** The neighbours come out at the same hour, to clap for the hospital and to see each other. */
const AT_HOME: Member[] = BALCONIES.flatMap(({ side, house, i }) => [-.36, -.08, .06, .37].map((k, n): Member => {
    const at = onFront(house, side, k * house.wide, 4.69, .36), m = i * 4 + n + (side > 0 ? 3 : 0);
    return { kind: NEIGHBOURS[m % NEIGHBOURS.length], position: at, facing: facingSquare(side) + (n % 2 ? .3 : -.3), clip: (['clap', 'cheer', 'clap', 'talk'] as const)[m % 4], phase: m * 1.7 % 9, size: NEIGHBOURS[m % NEIGHBOURS.length].includes('girl') || NEIGHBOURS[m % NEIGHBOURS.length].includes('boy') ? .8 : 1 };
}));

/** Every shop front except the pharmacy's has its steel shutter down. */
const SHUT: Spot[] = SIDES.flatMap(side => rowOf(side, false).flatMap((house, i): Spot[] => {
    if (side > 0 && i === 2) return [];
    const bays = Math.max(2, Math.round(house.wide / 2.7)), step = (house.wide - 1) / bays;
    return Array.from({ length: bays }, (_, k): Spot => ({ at: onFront(house, side, (k - (bays - 1) / 2) * step, .16, .2), turn: facingSquare(side), size: [(step - .3) * METRE, 2.95 * METRE, METRE], tint: ['#ffffff', '#dfe6e4', '#efe3d2'][(i + k) % 3] }));
}));

/** A metre and a half apart: the queue at the one open door. */
const QUEUE: Member[] = ['modern-woman-3', 'modern-man-8', 'modern-man-4', 'modern-woman-2'].map((kind, i) => ({ kind, position: [40.6, 0, 6.5 + i * 6.2], facing: Math.PI + (i === 0 ? .5 : 0), clip: (['wait', 'look', 'idle', 'wait'] as const)[i], phase: i * 2.1 }));
const MARKS = QUEUE.map(({ position: [x, , z] }) => b(x, .07, z + .2, 2.2, .03, .34, '#d9b13a'));
const PARKED: Spot[] = [[-41, 30, 0], [-41, 47, .02], [41.4, 40, Math.PI]].map(([x, z, turn], i) => ({ at: [x, .05, z], turn, size: METRE * .94, tint: ['#ffffff', '#c8a6a0', '#a8b8cc'][i] }));
const PIGEONS = (() => { const random = mulberry32(5); return Array.from({ length: 34 }, () => { const a = random() * 6.3, r = Math.sqrt(random()) * 9; return [Math.sin(a) * r + 4, Math.cos(a) * r + 22, random() * 6.3] as const; }); })();

export function ItalianStreet({ closed, pharmacy }: { closed: boolean; pharmacy: boolean }) {
    const birds = useMemo(() => PIGEONS.flatMap(([x, z, a], i) => [
        b(x, .52, z, .42, .4, .86, i % 4 ? '#7b8288' : '#b9b4ab', [.22, a, 0]), b(x + Math.sin(a) * .42, .86, z + Math.cos(a) * .42, .22, .3, .26, i % 4 ? '#4b6a66' : '#8f8a86', [0, a, 0]), b(x, .18, z, .1, .36, .1, '#b0574a'),
    ]), []);
    return <group>
        <Model build={buildSkyline} position={[0, 0, -124]} scale={2.1} roughness={.9} metalness={0} grain="none" />
        {closed && <>
            <Many build={buildRoller} spots={SHUT} roughness={.55} metalness={.3} />
            <Sheets />
            <People metre={METRE} members={AT_HOME} />
            <InstancedBoxes items={birds} shadow />
            <Many build={silver} spots={PARKED} roughness={.34} metalness={.2} grain="none" />
        </>}
        {pharmacy && <>
            <People metre={METRE} members={QUEUE} />
            <InstancedBoxes items={MARKS} />
        </>}
    </group>;
}

const HURRY = ['modern-man-1', 'modern-woman-1', 'modern-woman-4', 'modern-man-2', 'modern-man-8', 'modern-woman-6', 'modern-man-3', 'modern-woman-2', 'modern-man-7', 'modern-boy'];
const COATS = ['#2f3a4c', '#5a4a44', '#2f4a44', '#8a3a30', '#44485a', '#c9b89a', '#26303a', '#6a2f3a'];
const LEAVING: { at: Vec3; count: number; spread: number; deep?: number; facing: number }[] = [{ at: [-30, 0, 38], count: 16, spread: 34, deep: .2, facing: Math.PI / 2 }, { at: [20, 0, 40], count: 14, spread: 34, deep: .18, facing: -Math.PI / 2 }];
const WAITING: typeof LEAVING = [{ at: [-10, 0, -25], count: 15, spread: 15, facing: Math.PI }, { at: [12, 0, -6], count: 11, spread: 14, facing: 2.2 }, { at: [30, 0, 10], count: 9, spread: 12, facing: 1.4 }];
/** Families on their way to the stations, and the line that forms at the hospital door. */
export function HolidayRush() {
    const cases = useMemo(() => { const random = mulberry32(88); return Array.from({ length: 13 }, (_, i) => { const x = i < 6 ? -14 + random() * 12 : 24 + random() * 12, z = i < 6 ? -27 + random() * 7 : 5 + random() * 10; return b(x, 1.05, z, 1.4, 2, .8, ['#a8362c', '#2f4f7a', '#3a3d42', '#c08a3a'][i % 4], [0, random() * 3, 0]); }); }, []);
    return <group>
        <Crowd spots={LEAVING} palette={COATS} seed={31} scale={6} march={3} kinds={HURRY} />
        <Crowd spots={WAITING} palette={COATS} seed={33} scale={6} kinds={HURRY} />
        <InstancedBoxes items={cases} shadow />
    </group>;
}
