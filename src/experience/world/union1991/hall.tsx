import { useMemo } from 'react';
import { softSprite } from '../textures';
import { box, brass, cream, cup, desk, folder, ink, metalLine, oxblood, page, paper, piece, teal, wood, type Set } from './kit';
import { Batch } from './Batch';
import { Citizens, type Citizen } from './people';
import { FloorContacts, ParquetFloor } from './surfaces';

const plaster = '#a9a991';
const trim = '#76634c';
const carpet = '#674942';
const tableHeight = 1.04;

function windowBay(b: Set, x: number, i: number) {
    const z = -12.24;
    box(b, '#414e4c', [x, 4.05, z - .08], [3.28, 3.15, .19]);
    for (const col of [-1, 1]) for (let row = 0; row < 3; row++) {
        const color = ['#9faea6', '#aab9b0', '#839a97', '#a0b0ac'][(row * 2 + i + col + 1) % 4];
        box(b, color, [x + col * .755, 3.01 + row * 1.025, z + .025], [1.46, .962, .074]);
    }
    box(b, cream, [x, 4.06, z + .104], [.095, 3.11, .15]);
    for (const y of [2.52, 3.52, 4.55, 5.59]) box(b, '#bfb19a', [x, y, z + .145], [3.3, .115, .24]);
    for (const side of [-1, 1]) {
        box(b, trim, [x + side * 1.586, 4.05, z + .12], [.15, 3.21, .28]);
        box(b, '#9b8b6e', [x + side * 1.752, 4.09, z + .25], [.31, 3.34, .42]);
    }
    box(b, '#c5ba9b', [x, 2.37, z + .22], [3.72, .115, .61]);
    box(b, '#797b68', [x, 1.28, z + .29], [2.61, 1.13, .29]);
    for (let f = 0; f < 16; f++) {
        piece(b, '#a2a28a', [x - 1.17 + f * .156, 1.28, z + .47], [.123, 1.07, .23], 'cylinder');
    }
    for (const y of [.78, 1.8]) metalLine(b, '#b2ab8d', [x - 1.36, y, z + .47], [x + 1.34, y, z + .47], .088);
    metalLine(b, brass, [x + 1.31, 1.76, z + .47], [x + 1.52, 1.76, z + .47], .079);
    metalLine(b, '#727969', [x + 1.52, .25, z + .47], [x + 1.52, 1.75, z + .47], .071);
}

function room(b: Set) {
    box(b, plaster, [0, 3.2, -12.62], [24.7, 6.4, .57]);
    box(b, '#b7ae8f', [0, 6.4, -.94], [25, .29, 23.65]);
    for (const side of [-1, 1]) {
        box(b, side < 0 ? '#afac90' : '#9a9f8a', [side * 12.12, 3.2, -.96], [.3, 6.4, 23.1]);
        box(b, wood, [side * 11.92, .9, -.96], [.135, 1.8, 23.1]);
        box(b, trim, [side * 11.8, 1.81, -.96], [.15, .09, 23.1]);
        for (const z of [-10.5, -5.3, .83, 6.9]) {
            box(b, '#908973', [side * 11.73, 4.04, z], [.56, 4.48, .42]);
            box(b, '#a39a7a', [side * 11.43, 3.7, z + .98], [.09, 1.6, 1.21]);
            box(b, '#4d6259', [side * 11.375, 3.7, z + .98], [.043, 1.35, 1.01]);
        }
        box(b, '#573e31', [side * 11.8, .105, -1], [.21, .19, 23]);
    }
    box(b, '#969784', [0, 3.2, 10.7], [24.3, 6.4, .25]);
    box(b, wood, [0, .9, -12.27], [24.1, 1.8, .16]);
    box(b, trim, [0, 1.84, -12.15], [24.08, .10, .16]);
    box(b, '#5e4c3c', [0, .12, -12.13], [24.13, .20, .17]);
    for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 4.69;
        windowBay(b, x, i);
        box(b, '#aaa189', [x + 2.29, 4.1, -12.08], [.40, 4.5, .61]);
        box(b, trim, [x + 2.29, 1.15, -12.0], [.4, 2.33, .43]);
    }
    for (const z of [-8, -.6, 6.7]) {
        box(b, '#99917a', [0, 6.06, z], [24, .34, .41]);
        for (const x of [-5.8, 5.8]) {
            box(b, '#645749', [x, 5.92, z], [3.1, .22, .46]);
            box(b, '#e4d5a8', [x, 5.79, z], [2.96, .065, .34]);
        }
    }
    box(b, carpet, [0, .024, -1.87], [15.1, .024, 5.35]);
    for (const edge of [-4.42, .68]) box(b, '#9b7550', [0, .038, edge], [14.9, .007, .052]);
    for (const edge of [-7.45, 7.45]) box(b, '#9b7550', [edge, .038, -1.88], [.052, .007, 5.1]);
}

function chair(b: Set, x: number, z: number, side: number) {
    const y = .5;
    box(b, '#734f37', [x, y - .045, z], [.62, .09, .59]);
    piece(b, '#734941', [x, y + .019, z], [.595, .10, .577], 'round');
    piece(b, '#825248', [x, .914, z + side * .24], [.56, .465, .13], 'round');
    box(b, '#4a382b', [x, 1.15, z + side * .26], [.569, .072, .075]);
    for (const dx of [-.25, .25]) {
        metalLine(b, '#5d4330', [x + dx, .04, z - side * .24], [x + dx, .53, z - side * .22], .064);
        metalLine(b, '#593d2f', [x + dx, .045, z + side * .28], [x + dx, 1.19, z + side * .276], .065);
        box(b, brass, [x + dx * .97, .73, z + side * .275], [.04, .03, .032]);
    }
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
        const x = (i - 2) * 2.59, z = -1.9 + side * 1.86;
        chair(b, x, z, side);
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
    room(set);
    table(set);
    memoBoard(set);
    telex(set, -8.15, -7.55);
    telex(set, 8.15, -7.55);
    cabinet(set, -10.55, -8.65);
    cabinet(set, 10.7, -8.65);
    for (let i = 0; i < 10; i++) {
        const z = -10.55 + i * .81;
        box(set, '#806047', [10.84, .03, z], [.104, .035, .74]);
    }
    return set;
}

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
];

const contacts: Parameters<typeof FloorContacts>[0]['contacts'] = [
    { center: [0, .041, -1.89], width: 14, length: 4.2 },
    { center: [-8.15, .021, -7.55], width: 3.8, length: 2.05 },
    { center: [8.15, .021, -7.55], width: 3.8, length: 2.05 },
    ...delegates.map(({ position }): Parameters<typeof FloorContacts>[0]['contacts'][number] => ({
        center: [position[0], position[1] + .018, position[2]], width: .86, length: .81,
    })),
];

export function Hall({ record }: { record: boolean }) {
    const set = useMemo(buildHall, []);
    const archive = useMemo(() => {
        const detail: Set = [];
        folder(detail, 1.7, 1.072, -1.88, 1.95, 1.6, .09, '#785045');
        page(detail, 1.68, 1.142, -1.891, 1.67, 1.4, -.08, oxblood, true);
        box(detail, '#ab7d44', [2.45, 1.163, -1.37], [.46, .027, .04], -.46);
        return detail;
    }, []);
    return <>
        <ParquetFloor />
        <FloorContacts contacts={contacts} opacity={.53} />
        <Batch set={set} />
        <Citizens people={delegates} />
        {record && <Batch set={archive} />}
        <mesh position={[.4, .017, -9.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[19, 11]} />
            <meshBasicMaterial color="#eadaad" map={softSprite()} transparent opacity={.22} depthWrite={false} />
        </mesh>
    </>;
}
