import { Mood } from '../../look/Mood';
import { Crowd } from '../../people/Crowd';
import { gather } from '../gather';
import { Chairs, type Place } from '../Furniture';
import { useMemo } from 'react';
import { box, brass, cream, cup, desk, folder, ink, metalLine, oxblood, page, paper, piece, teal, wood, type Piece, type Set } from './kit';
import { Batch } from './Batch';
import { Citizens, type Citizen } from './people';
import { FloorContacts } from './surfaces';
import { herringbone, rug } from '../floors';
import { FarWall, SnowOutside } from './night';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { buildDoors } from '../joinery';
import { Model } from '../Model';
import { Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';

const tableHeight = 1.04;
/** Middles of the five windows. */
const BAYS = [-2, -1, 0, 1, 2].map((i) => i * 4.69);

/** The table was laid out for people standing; this brings it down to those sitting at it. */
function lowered(part: Piece): Piece {
    const [x, y, z] = part.center, [w, h, d] = part.size;
    return y > .85 ? { ...part, center: [x, y - .27, z] } : { ...part, center: [x, y * .72, z], size: [w, h * .72, d] };
}

/** An iron radiator under a window. */
function radiator(b: Set, x: number) {
    const z = -12.06;
    for (let f = 0; f < 16; f++) piece(b, '#c9c5b2', [x - 1.17 + f * .156, .72, z + .1], [.123, .92, .2], 'cylinder');
    for (const y of [.32, 1.1]) metalLine(b, '#bdb8a2', [x - 1.36, y, z + .1], [x + 1.34, y, z + .1], .088);
    metalLine(b, '#a9a591', [x + 1.45, .05, z + .1], [x + 1.45, 1.1, z + .1], .06);
}

function microphone(b: Set, x: number, z: number, facing: number) {
    box(b, ink, [x, 1.082, z], [.23, .077, .16]);
    box(b, oxblood, [x + .073, 1.123, z + .031], [.025, .006, .022]);
    metalLine(b, '#4c5652', [x, 1.11, z], [x + facing * .05, 1.338, z - .025], .023);
    metalLine(b, '#4c5652', [x + facing * .05, 1.338, z - .025], [x + facing * .15, 1.411, z - .022], .023);
    piece(b, '#282e2b', [x + facing * .165, 1.42, z - .022], [.091, .053, .05], 'round');
}

function table(b: Set) {
    desk(b, 0, -1.9, 13.35, 2.9, tableHeight);
    for (const x of [-4.75, 0, 4.75]) {
        box(b, '#44332c', [x, .59, -1.9], [.32, .75, 1.86]);
        box(b, '#65513a', [x, .09, -1.9], [.83, .11, 1.96]);
    }
    for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
        const x = (i - 2) * 2.59;
        page(b, x - .21, 1.067, -1.9 + side * 1.02, .68, .52, (i % 3 - 1) * .13, i % 2 ? teal : oxblood);
        cup(b, x + .55, tableHeight, -1.9 + side * .83);
        if (i % 2) microphone(b, x - .63, -1.9 + side * .63, side);
    }
    folder(b, -4.25, 1.063, -1.9, 1.43, .97, .08, teal);
    page(b, -4.35, 1.128, -1.85, 1.17, .82, -.09, teal, true);
    folder(b, -.07, 1.063, -1.90, 1.52, 1.03, -.09, oxblood);
    page(b, -.26, 1.129, -1.89, 1.15, .86, .07, oxblood);
    folder(b, 3.9, 1.064, -1.81, 1.37, .99, .08, '#87704e');
    page(b, 3.96, 1.127, -1.88, 1.15, .78, -.08, brass, true);
}

function memoBoard(b: Set) {
    const x = .4, z = -7.22;
    for (const side of [-1, 1]) {
        box(b, wood, [x + side * 2.64, 1.62, z], [.16, 3.28, .18]);
        box(b, wood, [x + side * 2.64, .14, z + .13], [.26, .20, .98]);
    }
    box(b, '#524338', [x, 2.97, z], [5.63, 2.54, .25]);
    box(b, '#52706a', [x, 2.97, z + .138], [5.33, 2.29, .038]);
    box(b, '#bb9f6a', [x, 3.88, z + .169], [4.93, .145, .041]);
    for (let i = 0; i < 7; i++) {
        const px = x - 2 + i % 4 * 1.28, y = 3.41 - Math.floor(i / 4) * .91;
        const w = .81 + i % 3 * .08, h = .64 + i % 3 * .05;
        piece(b, i % 3 === 0 ? '#cab083' : cream, [px, y, z + .179], [w, h, .018], 'box', [0, 0, (i % 4 - 1.5) * .035]);
        box(b, i % 2 === 0 ? oxblood : teal, [px - .07, y + .22, z + .193], [w * .55, .045, .018]);
        for (let ln = 0; ln < 4; ln++) box(b, '#797360', [px - .04, y + .11 - ln * .1, z + .194], [w * (.72 - ln % 3 * .11), .013, .01]);
        piece(b, brass, [px, y + h * .44, z + .209], [.038, .028, .025], 'round');
    }
}

function telex(b: Set, x: number, z: number) {
    desk(b, x, z, 3.12, 1.46, .96);
    box(b, '#8f927f', [x - .62, 1.16, z - .18], [1.24, .39, .65]);
    piece(b, '#555e54', [x - .62, 1.108, z + .35], [1.20, .155, .43], 'box', [.16, 0, 0]);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 11; col++) {
        box(b, (row + col) % 6 === 0 ? '#75755c' : '#333b36', [x - 1.116 + col * .095, 1.216 - row * .014, z + .216 + row * .083],
            [.078, .026, .068]);
    }
    box(b, '#414a42', [x - .62, 1.161, z + .533], [.41, .028, .057]);
    box(b, '#414a42', [x - .62, 1.365, z - .25], [1.02, .119, .22]);
    metalLine(b, '#4e5044', [x - 1.15, 1.48, z - .34], [x - .1, 1.48, z - .34], .092);
    metalLine(b, paper, [x - 1.05, 1.49, z - .34], [x - .19, 1.49, z - .34], .12);
    piece(b, paper, [x - .62, 1.621, z - .336], [.863, .28, .021], 'box', [-.18, 0, 0]);
    for (let ln = 0; ln < 4; ln++) box(b, '#7d715c', [x - .65, 1.685 - ln * .046, z - .31 + ln * .008], [.65 - ln * .065, .01, .011]);
    box(b, teal, [x + .78, .99, z -.03], [.73, .066, .83]);
    for (const dx of [.414, 1.146]) box(b, '#6f7864', [x + dx, 1.042, z - .03], [.032, .135, .83]);
    page(b, x + .8, 1.044, z + .02, .63, .69, .07, teal);
    metalLine(b, ink, [x - 1.13, 1.07, z - .52], [x - 1.4, .57, z - .64], .024);
    metalLine(b, ink, [x - 1.4, .57, z - .64], [x - 1.86, .065, z - .9], .024);
}

function cabinet(b: Set, x: number, z: number) {
    const green = '#64766b';
    box(b, green, [x, 1.02, z], [1.81, 2.03, .79]);
    box(b, '#586d60', [x, .1, z], [1.85, .17, .84]);
    for (let row = 0; row < 5; row++) {
        const y = .32 + row * .374;
        box(b, '#444e48', [x, y, z + .405], [1.68, .36, .05]);
        box(b, '#859081', [x, y, z + .443], [1.637, .32, .052]);
        box(b, '#bac3a9', [x + .31, y + .047, z + .478], [.267, .12, .024]);
        box(b, cream, [x + .31, y + .047, z + .493], [.218, .077, .01]);
        metalLine(b, '#4b5652', [x - .24, y + .055, z + .52], [x + .17, y + .055, z + .52], .055);
    }
}

function buildHall() {
    const set: Set = [];
    for (const x of BAYS) radiator(set, x);
    const top: Set = [];
    table(top);
    for (const part of top) set.push(lowered(part));
    memoBoard(set);
    telex(set, -8.15, -7.55);
    telex(set, 8.15, -7.55);
    cabinet(set, -10.55, -8.65);
    cabinet(set, 10.7, -8.65);
    return set;
}

/** Observers and the press along both side walls. */
const OBSERVERS: Place[] = [-1, 1].flatMap((s) => Array.from({ length: 7 }, (_, i): Place => ({ at: [s * 10.7, 0, -5.2 + i * 1.12], turn: -s * Math.PI / 2 })));

const delegates: Citizen[] = [
    ...Array.from({ length: 5 }, (_, i): Citizen => ({
        position: [(i - 2) * 2.59, .025, -3.78], facing: (i % 3 - 1) * .44,
        variant: i + 2, pose: i % 2 === 0 ? 'talk' : 'write', seated: true,
    })),
    ...Array.from({ length: 4 }, (_, i): Citizen => ({
        position: [(i - 1) * 2.59, .025, -.04], facing: Math.PI + (i % 3 - 1) * .44,
        variant: i + 8, pose: i % 2 === 0 ? 'read' : 'listen', seated: true,
    })),
    { position: [5.75, 0, -4.65], facing: -.57, variant: 19, pose: 'read' },
    { position: [-8.94, 0, -8.44], facing: .13, variant: 4, pose: 'write' },
    { position: [7.64, 0, -8.48], facing: -.16, variant: 15, pose: 'write' },
    { position: [8.82, 0, -6.31], facing: 2.6, variant: 6, pose: 'read' },
    ...OBSERVERS.flatMap(({ at: [x, , z], turn = 0 }, i): Citizen[] => i % 4 === 2 ? [] : [{ position: [x, .02, z], facing: turn, variant: i * 3 + 1, pose: i % 3 === 0 ? 'write' : 'listen', seated: true }]),
    { position: [-6.4, 0, 4.1], facing: 2.7, variant: 9, pose: 'talk' },
    { position: [-5.4, 0, 3.3], facing: -.9, variant: 14, pose: 'listen' },
];

const contacts: Parameters<typeof FloorContacts>[0]['contacts'] = [
    { center: [0, .041, -1.89], width: 14, length: 4.2 },
    { center: [-8.15, .021, -7.55], width: 3.8, length: 2.05 },
    { center: [8.15, .021, -7.55], width: 3.8, length: 2.05 },
    ...delegates.map(({ position }): Parameters<typeof FloorContacts>[0]['contacts'][number] => ({
        center: [position[0], position[1] + .018, position[2]], width: .86, length: .81,
    })),
];

const SEATS: Place[] = Array.from({ length: 10 }, (_, i) => ({ at: [(i % 5 - 2) * 2.59, 0, i < 5 ? -3.76 : -.04], turn: i < 5 ? 0 : Math.PI }));

/** Aides, reporters and lawyers stand behind the delegates, waiting to be called. */
const AIDES = gather([
    { at: [-5.6, -9.3], count: 13, wide: 7, deep: 2.6, facing: .3 }, { at: [2.6, -10.2], count: 6, wide: 5, deep: 1.4, facing: -.1 }, { at: [4.4, 8.2], count: 8, wide: 8, deep: 1.4, facing: Math.PI }, { at: [-9.2, 3.2], count: 4, wide: 2, deep: 2, facing: 0, mood: 'round' },
], 91, ['suit-man', 'suit-woman', 'suit-broad', 'modern-man-2', 'suit-man', 'modern-woman-1', 'modern-man-7', 'suit-woman'], ['#3b414a', '#4a4540', '#2f3640', '#565049', '#3f3a3a'], [[-8.94, -8.44, 1.3]]);

export function Hall({ record, empty = false }: { record: boolean; /** After hours: the table is laid, the chairs are not taken. */ empty?: boolean }) {
    const set = useMemo(buildHall, []);
    const archive = useMemo(() => {
        const detail: Set = [];
        folder(detail, 1.7, 1.072, -1.88, 1.95, 1.6, .09, '#785045');
        page(detail, 1.68, 1.142, -1.891, 1.67, 1.4, -.08, oxblood, true);
        box(detail, '#ab7d44', [2.45, 1.163, -1.37], [.46, .027, .04], -.46);
        return detail.map(lowered);
    }, []);
    return <>
        <FloorContacts contacts={contacts} opacity={.53} />
        <Batch set={set} />
        <Chairs style="leather" cloth="#7a3f3a" frame="#4a3226" scale={.98} places={SEATS} />
        <Chairs style="plain" cloth="#5b4636" frame="#5a3f2b" scale={1} places={OBSERVERS} />
        {!empty && <><Citizens people={delegates} /><Crowd members={AIDES} /></>}
        {record && <Batch set={archive} />}
    </>;
}

const METRE = 1.75;
const doors = () => buildDoors('#6b4a31');
const OUTSIDE: House[] = [-30, -10, 10, 30].map((x, i) => ({ at: [x, -5, -44], wide: 18, deep: 11, floors: 4 + i % 2, wall: ['#a5a294', '#b0a68f', '#9aa09b', '#aaa18a'][i], trim: '#c6c2b2', flat: true, seed: i + 7 }));
const WINDOWS: Opening[] = BAYS.map((x) => ({ at: x * METRE, y: 3.3, w: 5.2, h: 8.2 }));

/** The delegates' meeting hall, in scene units: oak below, plaster above, tall windows on the square. */
export function HallRoom({ late = false, snow = false }: { late?: boolean; snow?: boolean }) {
    const look = useMemo<RoomLook>(() => ({ wall: '#cdc6ae', ceiling: '#eeeadc', trim: '#7a5a3e', floor: herringbone('#8a6242', 8), polish: .34, panels: 'low', dado: '#664730' }), []);
    return <>
        <group position={[0, -.19, -2]}>
            <Room width={42} depth={39} height={14} look={look} back={WINDOWS} /><FarWall z={26} width={42} height={14} wall="#cdc6ae" wood="#664730" />
        </group>
        {WINDOWS.map(({ at, y, w, h }) => <group key={at}>
            <Sash at={[at, y - .2, -21.5]} w={w} h={h} cols={3} rows={4} frame="#d9d2bd" />
            <Drapes at={[at, y - .9, -21.2]} w={w} h={h + .7} cloth="#b9a27a" />
        </group>)}
        <Rug at={[0, .02, -3.3]} w={28} d={10.4} pattern={rug('#6b2f2c', '#26373a', '#cdb078')} />
        <Model build={doors} position={[21, 0, 8]} rotation={[0, -Math.PI / 2, 0]} scale={3.4} roughness={.45} metalness={.05} grain="none" />
        <Model build={doors} position={[-21, 0, 8]} rotation={[0, Math.PI / 2, 0]} scale={3.4} roughness={.45} metalness={.05} grain="none" />
        {[-10.5, 10.5].map((x) => <Chandelier key={x} at={[x, 13.7, -3.3]} scale={3.6} />)}
        {[-10.5, 10.5].map((x) => <pointLight key={x} position={[x, 9.6, -2.4]} color="#ffe2b0" intensity={late ? 62 : 330} distance={38} decay={2} />)}
        <Houses list={OUTSIDE} metre={METRE} lit={late ? .5 : .3} />
        {late && <Mood top="#16223a" horizon="#3c4c66" sun="#c9d6ec" cover={.9} night />}
        {snow && <group scale={METRE}><SnowOutside z={-12.6} /></group>}
    </>;
}
