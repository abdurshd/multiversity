/* The central telegraph office of Petrograd in the night of the uprising. Furniture and people are in metres. */
import { useMemo } from 'react';
import { BoxGeometry, CanvasTexture, CylinderGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { useCurrentBeat } from '../../store';
import type { Vec3 } from '../../types';
import { Chairs, type Place } from '../Furniture';
import { buildPapers, buildTelephone } from '../deskware';
import { planks } from '../floors';
import { Many } from '../helix/Many';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { Room, Sash, type Opening, type RoomLook } from '../Rooms';

const M = 1.75;
/** The operators' tables: three rows of four instruments each. */
const ROWS = [-1.2, -4.2, -7.2], PLACES = [-5.1, -2.5, 2.5, 5.1];

/** A Morse receiver: brass clockwork, its reel of paper, and the key beside it. */
function buildReceiver() {
    const brass = '#b88f45', wood = '#4b2f1f', steel = '#8d9294', out: BufferGeometry[] = [
        piece(new BoxGeometry(.62, .05, .34), wood, [0, .025, 0]), piece(new BoxGeometry(.22, .17, .13), brass, [-.1, .14, .02]), piece(new BoxGeometry(.24, .012, .15), '#d8b467', [-.1, .23, .02]),
        piece(new CylinderGeometry(.03, .03, .1, 16), '#3a2c22', [.07, .1, .02]), piece(new CylinderGeometry(.03, .03, .1, 16), '#3a2c22', [.13, .1, .02]), piece(new BoxGeometry(.13, .012, .03), steel, [.1, .165, .02]),
        piece(new CylinderGeometry(.13, .13, .014, 32), '#efe6cf', [-.12, .37, .02], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.034, .034, .024, 16), brass, [-.12, .37, .02], [Math.PI / 2, 0, 0]), piece(new BoxGeometry(.016, .15, .016), brass, [-.12, .3, 0]),
        piece(new BoxGeometry(.15, .02, .07), wood, [.22, .055, .1]), piece(new BoxGeometry(.15, .012, .016), brass, [.22, .09, .1]), piece(new CylinderGeometry(.022, .022, .018, 14), '#1c1a19', [.285, .108, .1]),
    ];
    // the tape runs over the table and falls to the floor
    for (let i = 0; i < 15; i++) out.push(piece(new BoxGeometry(.04, .0025, .016), '#f2ead5', [-.04 + i * .036, .066 + Math.sin(i * .8) * .012 - (i > 11 ? (i - 11) * .02 : 0), .19 + Math.sin(i * .5) * .03], [0, Math.sin(i * .7) * .3, i > 11 ? -.6 : Math.cos(i * .8) * .25]));
    for (let i = 0; i < 6; i++) out.push(piece(new TorusGeometry(.028 + i % 3 * .008, .0018, 4, 14), '#efe6cf', [.36 + (i % 2) * .04, .035 + i * .006, .23 + (i % 3) * .02], [1.2 + i * .2, i, 0]));
    return join(out);
}

function buildTables() {
    const out: BufferGeometry[] = [], wood = '#6d4a30', top = '#855c3c';
    for (const z of ROWS) for (const s of [-1, 1]) {
        const x = s * 3.8;
        out.push(piece(new BoxGeometry(5.5, .05, .86), top, [x, .76, z]), piece(new BoxGeometry(5.4, .12, .05), wood, [x, .68, z + .38]), piece(new BoxGeometry(5.5, .2, .04), wood, [x, .88, z - .42]));
        for (const d of [-2.6, -.87, .87, 2.6]) for (const e of [-.36, .36]) out.push(piece(new BoxGeometry(.075, .74, .075), wood, [x + d, .37, z + e]));
    }
    // lamps on long cords with green shades
    for (const z of ROWS) for (const x of PLACES) out.push(piece(new CylinderGeometry(.007, .007, 3.8, 5), '#2a2523', [x, 3.8, z]), piece(new CylinderGeometry(.045, .2, .13, 24, 1, true), '#2f6a4c', [x, 1.86, z]), piece(new CylinderGeometry(.043, .196, .128, 24, 1, true).scale(-1, 1, 1), '#f4ecd2', [x, 1.858, z]));
    return join(out);
}
const buildBulbs = () => join(ROWS.flatMap(z => PLACES.map(x => piece(new SphereGeometry(.042, 12, 9), '#ffffff', [x, 1.83, z]))));

/** The switchboard on the end wall: three oak cabinets with rows of brass sockets and cords. */
function buildBoard() {
    const out: BufferGeometry[] = [], rand = mulberry32(17), wood = '#50321f';
    for (let k = -1; k <= 1; k++) {
        const x = k * 1.72;
        out.push(piece(new BoxGeometry(1.66, 2.3, .4), wood, [x, 1.15, 0]), piece(new BoxGeometry(1.74, .1, .5), '#6d4a30', [x, 2.34, 0]), piece(new BoxGeometry(1.6, .06, .42), '#6d4a30', [x, .86, .36]), piece(new BoxGeometry(1.46, 1.12, .03), '#201a17', [x, 1.58, .2]));
        for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) out.push(piece(new CylinderGeometry(.013, .013, .02, 8), j % 4 ? '#b88f45' : '#e9e2cf', [x - .62 + i * .113, 1.12 + j * .13, .222], [Math.PI / 2, 0, 0]));
        for (let i = 0; i < 9; i++) { const from = x - .56 + rand() * 1.1, high = 1.15 + Math.floor(rand() * 7) * .13; for (let s = 0; s < 7; s++) { const u = s / 6; out.push(piece(new SphereGeometry(.0105, 6, 5), i % 2 ? '#7c2f28' : '#31544a', [from + Math.sin(u * 3) * .05, .9 + (high - .9) * u, .5 - .27 * u ** .5], [0, 0, 0], [1, (high - .9) * 8.6, 1])); } }
    }
    return join(out);
}

/** The lines out of the capital, drawn on the wall. */
function wires() {
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d')!;
    canvas.width = 1024; canvas.height = 720;
    g.fillStyle = '#d9cba4'; g.fillRect(0, 0, 1024, 720); g.fillStyle = '#a9bcb6'; g.beginPath(); g.moveTo(0, 0); g.lineTo(390, 0); g.bezierCurveTo(300, 90, 330, 150, 250, 190); g.bezierCurveTo(150, 230, 90, 210, 0, 330); g.fill();
    const hub = [336, 190], ends = [[120, 120], [210, 330], [150, 470], [330, 560], [430, 420], [520, 560], [470, 250], [640, 330], [830, 300], [960, 380], [720, 520], [560, 120], [880, 120]];
    g.strokeStyle = '#8b2f28'; g.lineWidth = 3;
    ends.forEach(([x, y], i) => { g.beginPath(); g.moveTo(hub[0], hub[1]); g.quadraticCurveTo((hub[0] + x) / 2 + 24 * Math.sin(i * 2), (hub[1] + y) / 2 - 24, x, y); g.stroke(); g.fillStyle = '#2f2a26'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); });
    g.fillStyle = '#8b2f28'; g.beginPath(); g.arc(hub[0], hub[1], 13, 0, 7); g.fill(); g.strokeStyle = '#5b4632'; g.lineWidth = 16; g.strokeRect(8, 8, 1008, 704);
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
    return map;
}

function buildClock() {
    const out: BufferGeometry[] = [piece(new CylinderGeometry(.36, .36, .09, 40), '#4b2f1f', [0, 0, 0], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.31, .31, .02, 40), '#f1ead8', [0, 0, .045], [Math.PI / 2, 0, 0])];
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; out.push(piece(new BoxGeometry(.014, i % 3 ? .035 : .06, .006), '#25211e', [Math.sin(a) * .265, Math.cos(a) * .265, .058], [0, 0, -a])); }
    // twenty-five to two
    out.push(piece(new BoxGeometry(.018, .17, .006), '#25211e', [Math.sin(.83) * .07, Math.cos(.83) * .07, .062], [0, 0, -.83]), piece(new BoxGeometry(.012, .25, .006), '#25211e', [Math.sin(3.67) * .1, Math.cos(3.67) * .1, .067], [0, 0, -3.67]));
    return join(out);
}

const receivers = ROWS.flatMap(z => PLACES.map(x => ({ at: [x, .785, z + .08] as Vec3, turn: 0 })));
const SEATS: Place[] = ROWS.flatMap(z => PLACES.map((x): Place => ({ at: [x, 0, z + .82], turn: Math.PI })));
const CLERKS: Member[] = ROWS.flatMap((z, r) => PLACES.map((x, i): Member | null => r === 0 && i === 1 || r === 1 && i === 2 ? null : ({
    kind: ['blouse-woman', 'suit-man', 'victorian-woman-3', 'cap-man'][(i + r) % 4], position: [x, 0, z + .78], facing: Math.PI, clip: (['desk', 'sit', 'desk'] as const)[(i + r) % 3], phase: i * 1.7 + r, tint: ['#6d6a62', '#4d5560', '#7a6455', '#575049'][(i * 2 + r) % 4],
}))).filter(m => m !== null);
/** Men of the Keksholm regiment at the doors and the switchboard; the clerks who have stopped working stand together. */
const GUARD: Member[] = [[-7.6, 1.6, 1.9, 'breathe'], [7.7, .2, -1.7, 'breathe'], [-3.4, -9.3, .5, 'look'], [3.5, -9.2, -.4, 'wait'], [-7.8, -6, 1.5, 'wait']].map(([x, z, facing, clip], i) => ({ kind: i === 3 ? 'sailor' : 'greatcoat-1917', position: [x as number, 0, z as number], facing: facing as number, clip: clip as Member['clip'], phase: i * 2.1, tint: '#6d6656' }));
const STRIKE: Member[] = [[6.3, 2.3, -2.4, 'argue', 'suit-man'], [7.1, 2.9, -2.1, 'listen', 'blouse-woman'], [5.7, 3.2, -2.7, 'talk2', 'victorian-elder'], [6.6, 3.7, -2.5, 'wait', 'victorian-woman-3']].map(([x, z, facing, clip, kind], i) => ({ kind: kind as string, position: [x as number, 0, z as number], facing: facing as number, clip: clip as Member['clip'], phase: i * 1.3, tint: ['#4d5560', '#7a6455', '#575049', '#6d6a62'][i] }));
const RAIL: Member[] = [[1.3, .5, -2.5, 'argue', 'cap-worker'], [2.2, .1, -2.1, 'wait', 'worker'], [.3, .9, 1.9, 'listen', 'coat-man']].map(([x, z, facing, clip, kind], i) => ({ kind: kind as string, position: [x as number, 0, z as number], facing: facing as number, clip: clip as Member['clip'], phase: i * 1.6, tint: ['#4a4b4c', '#5a4a3c', '#57503f'][i] }));

/** The man from the committee who has come with you. */
const envoy = (facing: number, clip: Member['clip']): Member[] => [{ kind: 'suit-elder', position: [-1.5, 0, 1.15], facing, clip, phase: 2.2, tint: '#4a4742' }];
const ENVOY = envoy(2.4, 'think'), ENVOY_TALKING = envoy(1.3, 'talk');

const HIGH = 10.6, BACK: Opening[] = [], SIDE: Opening[] = [-6, 1.5].map(at => ({ at, y: 3.2, w: 3.5, h: 5.6 }));

export function Telegraph1917() {
    const id = useCurrentBeat()?.id ?? '', rail = id.startsWith('vikzhel');
    const look = useMemo<RoomLook>(() => ({ wall: '#8f9c86', ceiling: '#d9d6c6', trim: '#d8cfb8', floor: planks('#6d4d34'), polish: .5, panels: 'low', dado: '#5e6b5c' }), []);
    const map = useMemo(wires, []);
    return <>
        <group position={[0, -.19, -4]}><Room width={31} depth={27} height={HIGH} look={look} back={BACK} left={SIDE} right={SIDE} /></group>
        {SIDE.flatMap(({ at, y, w, h }) => [-1, 1].map(s => <Sash key={`${s}${at}`} at={[s * 15.5, y - .2, at - 4]} turn={-s * Math.PI / 2} w={w} h={h} cols={2} rows={5} />))}
        <group scale={M}>
            <Model build={buildTables} roughness={.6} metalness={0} grain="none" both />
            <Model build={buildBulbs} roughness={.4} metalness={0} grain="none" paint="#ffe9b8" />
            <Many build={buildReceiver} spots={receivers} roughness={.38} metalness={.35} grain="none" />
            <Chairs style="plain" cloth="#5b4536" frame="#4a3222" scale={1} places={SEATS} />
            <group position={[0, 0, -9.65]}><Model build={buildBoard} roughness={.5} metalness={.1} grain="none" /></group>
            <group position={[0, 3.1, -9.86]}><Model build={buildClock} roughness={.5} metalness={0} grain="none" /></group>
            <mesh position={[-5.6, 2.5, -9.88]}><planeGeometry args={[3.1, 2.15]} /><meshStandardMaterial map={map} roughness={.9} userData-grain="none" /></mesh>
            {[[-2.1, -1.35], [2, -4.35], [-5.7, -7.4]].map(([x, z]) => <Model key={x} build={buildPapers} position={[x, .785, z]} roughness={.9} metalness={0} grain="none" />)}
            <Model build={buildTelephone} position={[1.2, .785, -1.3]} roughness={.4} metalness={.1} grain="none" />
            <Crowd members={CLERKS} metre={1} />
            <Crowd members={GUARD} metre={1} />
            <Crowd members={rail ? RAIL : STRIKE} metre={1} />
            <Crowd members={rail ? ENVOY_TALKING : ENVOY} metre={1} />
            {ROWS.map((z, i) => <group key={z}>{[-3.8, 3.8].map(x => <pointLight key={x} position={[x, 1.75, z + .2]} color="#ffd38c" intensity={i ? 34 : 42} distance={13} decay={2} />)}</group>)}
            <pointLight position={[0, 4.4, 2.5]} color="#ffe0b0" intensity={46} distance={24} decay={2} />
        </group>
    </>;
}
