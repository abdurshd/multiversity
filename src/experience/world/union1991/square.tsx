import { PavementMarket } from '../StreetLife';
import { Wood, type Planted } from '../../look/Wood';
import { useVisit } from '../../story/visit';
import { Trolleybus } from '../LivingSets';
import { useMemo } from 'react';
import { groundNoise, pavingTexture, softSprite } from '../textures';
import { box, brass, cream, desk, ink, metalLine, oxblood, page, piece, teal, wood, type Set } from './kit';
import { Building } from '../Building';
import { Houses } from '../Houses';
import { Model } from '../Model';
import { buildDeliveryVan } from '../vehicles';
import { BLOCKS, buildCouncil } from './buildings';
import { Batch } from './Batch';
import { Citizens, type Citizen } from './people';
import { FloorContacts } from './surfaces';
import { December, Kremlin } from './December';

const van = () => buildDeliveryVan();

function lamp(b: Set, x: number, z: number) {
    piece(b, '#495f59', [x, .28, z], [.3, .55, .3], 'cylinder');
    piece(b, '#455955', [x, 2.42, z], [.1, 4.6, .1], 'cylinder');
    metalLine(b, '#455955', [x, 4.55, z], [x + .27, 4.88, z], .09);
    metalLine(b, '#455955', [x + .27, 4.88, z], [x + .72, 4.88, z], .09);
    box(b, ink, [x + .72, 4.87, z], [.48, .13, .32]);
    box(b, '#e3c994', [x + .72, 4.77, z], [.39, .071, .26]);
}

function bench(b: Set, x: number, z: number) {
    for (const dz of [-.18, -.055, .07, .195]) box(b, '#8d6645', [x, .54, z + dz], [2.32, .067, .105]);
    for (const dy of [.72, .86, 1]) box(b, '#876343', [x, dy, z - .235], [2.32, .09, .065]);
    for (const dx of [-.83, .83]) {
        metalLine(b, ink, [x + dx, .04, z - .21], [x + dx, 1.01, z - .25], .073);
        metalLine(b, ink, [x + dx, .06, z + .21], [x + dx, .53, z + .13], .087);
    }
}

function tree(x: number, z: number, h: number, late: boolean): Planted {
    return { at: [x, 0, z], tall: h * 1.35, species: late ? 'bare' : 'linden' };
}

/** The lindens of the square and the park behind it. */
function plant(late: boolean) {
    return [
        ...Array.from({ length: 12 }, (_, i) => tree((i < 6 ? i - 10 : i - 1) * 6.4 + 1.9, 24 + i % 2 * 5, 3.5 + i % 4 * .57, late)),
        ...[-14.6, 14.6].flatMap(x => [-8, 2, 10].map(z => tree(x, z - 2.13, 3.45 + Math.abs(z) * .08, late))),
        ...Array.from({ length: 24 }, (_, i) => tree(i * 4.8 - 55, -33 - i % 3 * 3, 3.7 + i % 5 * .65, late)),
    ];
}

function noticeboard(b: Set) {
    for (const x of [-10, -6.7]) box(b, '#384b49', [x, 1.42, -7.25], [.125, 2.84, .15]);
    box(b, wood, [-8.35, 2.1, -7.25], [3.66, 1.8, .18]);
    box(b, '#435c54', [-8.35, 2.18, -7.145], [3.43, 1.34, .043]);
    box(b, brass, [-8.35, 2.93, -7.12], [3.69, .115, .34]);
    for (let i = 0; i < 5; i++) {
        const x = -9.54 + i * .59, y = 2.21 + i % 2 * .19;
        const angle = (i % 3 - 1) * .095;
        const w = i % 2 ? .52 : .43, h = i % 2 ? .65 : .83;
        piece(b, i === 3 ? '#d8bb81' : cream, [x, y, -7.108], [w, h, .018], 'box', [0, 0, angle]);
        box(b, oxblood, [x, y + h * .32, -7.094], [w * .73, .035, .013]);
        for (let ln = 0; ln < 5; ln++) box(b, '#867d64', [x, y + h * .17 - ln * h * .1, -7.092], [w * (.78 - ln % 2 * .21), .009, .01]);
        piece(b, brass, [x, y + h * .46, -7.08], [.028, .024, .021], 'round');
    }
}

function radioDesk(b: Set) {
    const x = 4.65, z = -8.15;
    desk(b, x, z, 2.48, 1.22, 1.05);
    box(b, '#453930', [x + .33, 1.275, z], [1.03, .437, .37]);
    box(b, '#82744f', [x + .33, 1.27, z + .194], [.975, .375, .045]);
    box(b, '#2a4140', [x + .57, 1.397, z + .224], [.39, .06, .02]);
    for (let i = 0; i < 5; i++) {
        box(b, ink, [x + .15, 1.188 + .034 * i, z + .23], [.30, .013, .017]);
        box(b, cream, [x + .433 + i * .066, 1.397, z + .237], [.007, .035 - i % 2 * .013, .004]);
    }
    for (const dx of [.47, .7]) piece(b, '#342e2a', [x + dx, 1.22, z + .24], [.095, .08, .095], 'cylinder', [Math.PI / 2, 0, 0]);
    metalLine(b, brass, [x + .62, 1.49, z - .07], [x + .38, 2.42, z - .24], .022);
    metalLine(b, ink, [x + .86, 1.11, z - .06], [x + 1.0, .76, z + .15], .02);
    metalLine(b, ink, [x + 1.0, .76, z + .15], [x + 1.05, .17, z + .22], .02);
    page(b, x - .64, 1.061, z - .08, .59, .62, .12, oxblood, true);
    box(b, '#554739', [x - .54, 1.073, z + .27], [.46, .019, .036], -.32);
}

function kiosk(b: Set, shortage: boolean) {
    const x = 8.2, z = 3.75;
    box(b, '#869788', [x, .16, z], [4.45, .29, 3.19]);
    box(b, teal, [x, 1.53, z], [4.26, 2.62, 2.96]);
    box(b, '#d0c8a9', [x, 2.91, z], [4.56, .23, 3.25]);
    box(b, '#476d65', [x, .58, z + 1.54], [4.31, .8, .16]);
    for (let i = 0; i < 15; i++) box(b, '#4b7470', [x - 1.99 + .277 * i, .57, z + 1.626], [.027, .77, .018]);
    box(b, ink, [x, 1.82, z + 1.535], [3.75, 1.55, .18]);
    for (const dx of [-1.86, -.62, .62, 1.86]) box(b, cream, [x + dx, 1.82, z + 1.69], [.085, 1.55, .12]);
    for (const y of [1.06, 1.61, 2.57]) box(b, wood, [x, y, z + 1.71], [3.74, .076, .44]);
    for (let i = 0; i < (shortage ? 3 : 13); i++) {
        const px = x - 1.64 + i % 7 * .47, py = i < 7 ? 1.19 : 1.79;
        piece(b, ['#c89f67', '#ba8754', '#a78357'][i % 3], [px, py, z + 1.69], [.38, .21, .27], 'round');
    }
    for (let i = 0; i < 14; i++) piece(b, i % 2 ? '#b79e79' : oxblood, [x - 2.12 + i * .325, 2.61, z + 1.90],
        [.325, .077, .94], 'box', [-.21, 0, 0]);
    box(b, brass, [x, 2.52, z + 2.37], [4.55, .045, .066]);
    for (let i = 0; i < 3; i++) {
        const cx = x + 2.6, cz = z + 1.28 + .52 * i;
        box(b, '#89704b', [cx, .24, cz], [.78, .48, .55]);
        for (let j = 0; j < 3; j++) box(b, '#a28555', [cx, .12 + j * .135, cz + .28], [.8, .093, .045]);
    }
}

function buildSquare(late: boolean, shortage: boolean) {
    const set: Set = [];
    kiosk(set, shortage);
    noticeboard(set);
    radioDesk(set);
    for (const x of [-14.6, 14.6]) for (const z of [-8, 2, 10]) {
        lamp(set, x, z);
        if (z !== 10) bench(set, x * .86, z);
        box(set, '#aaa28c', [x, .26, z - 2.14], [1.88, .56, 1.91]);
        box(set, '#645a49', [x, .55, z - 2.14], [1.64, .064, 1.69]);
        if (late) {
            box(set, '#c5c9bc', [x, .557, z - 1.3], [1.88, .029, .19]);
            box(set, '#b9c0b3', [x, .557, z - 3.01], [1.88, .025, .18]);
        }
    }
    for (let i = -22; i < 22; i++) {
        const x = i * 2.38;
        box(set, '#a49d85', [x, .074, 9.1], [2.32, .147, .31]);
        box(set, '#817e6d', [x, .047, 15.28], [2.32, .1, .24]);
        if (i % 2 === 0) {
            box(set, '#c4bca2', [x, .019, 12.24], [1.82, .012, .085]);
            box(set, '#858a7e', [x + .28, .024, 12.24], [.16 + Math.abs(i % 5) * .06, .009, .035]);
        }
    }
    if (late && !shortage) for (let i = 0; i < 4; i++) {
        const x = -6.81 + i % 2 * .55, z = 10.38 - Math.floor(i / 2) * .48;
        box(set, '#9a7954', [x, .184, z], [.5, .34, .441]);
        box(set, '#715944', [x, .363, z], [.05, .027, .436]);
    }
    return set;
}

const residents: Citizen[] = [
    { position: [-3.1, .05, -6.9], facing: .89, variant: 0, pose: 'talk' },
    { position: [-2.0, .05, -6.6], facing: -1.65, variant: 10, pose: 'listen' },
    { position: [-2.5, .05, -5.84], facing: 3.06, variant: 13, pose: 'listen' },
    { position: [-1.16, .05, -7.15], facing: -.93, variant: 4, pose: 'read' },
    { position: [-7.66, .05, -6.08], facing: -.86, variant: 2, pose: 'read' },
    { position: [-9.46, .05, -6.03], facing: 2.91, variant: 5, pose: 'listen' },
    { position: [-5.1, .05, -4.8], facing: 1.6, variant: 3, pose: 'talk' },
    { position: [-4.06, .05, -4.7], facing: -1.75, variant: 11, pose: 'listen' },
    { position: [5.48, .05, -8.9], facing: -.25, variant: 4, pose: 'write' },
    { position: [3.38, .05, -7.1], facing: 2.6, variant: 6, pose: 'talk' },
    { position: [6.14, .05, -6.76], facing: -2.4, variant: 7, pose: 'listen' },
    { position: [6.92, .05, 5.06], facing: .18, variant: 2, pose: 'serve' },
    { position: [6.94, .05, 6.24], facing: 3.07, variant: 3, pose: 'read' },
    { position: [7.38, .05, 7.06], facing: -2.96, variant: 9, pose: 'queue' },
    { position: [6.79, .05, 7.85], facing: 2.58, variant: 1, pose: 'queue' },
    { position: [7.46, .05, 8.58], facing: -2.85, variant: 12, pose: 'listen' },
    { position: [-7.9, .0, 10.02], facing: 1.12, variant: 15, pose: 'serve' },
    { position: [-8.87, .05, 9.06], facing: .57, variant: 17, pose: 'queue' },
];

// The line at the counter extends into the square after local supplies run low.
const waiting: Citizen[] = Array.from({length:8},(_,i)=>({
    position:[8.31+.78*i,.05,8.48-i*.27+(i%2)*.24], facing:-1.6+(i%3)*.24,
    variant:21+i, pose:i%3===0?'read':'queue',
}));

const contacts: Parameters<typeof FloorContacts>[0]['contacts'] = [
    { center: [0, .018, -11], width: 28, length: 4 },
    { center: [8.2, .018, 3.75], width: 5.5, length: 4.25 },
    { center: [-4.9, .017, 11.8], width: 5.6, length: 3.25 },
    { center: [4.65, .019, -8.15], width: 3.2, length: 1.9 },
    ...residents.map(({ position }): Parameters<typeof FloorContacts>[0]['contacts'][number] => ({
        center: [position[0], .02, position[2] + .05], width: 1.06, length: .73,
    })),
];

export function Square({ late, shortage, falling = false }: { late: boolean; shortage: boolean; falling?: boolean }) {
    const visit=useVisit();
    const line = useMemo(() => shortage ? residents.concat(waiting) : residents, [shortage]);
    const set = useMemo(() => buildSquare(late, shortage), [late, shortage]);
    const trees = useMemo(() => plant(late), [late]);
    return <>
        <mesh position={[0, .015, -3.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[55, 33]} />
            <meshStandardMaterial map={pavingTexture([12, 8])} color={late ? "#a1a9ac" : "#9a9e92"} roughness={late ? .64 : .83} />
        </mesh>
        <mesh position={[0, .011, 12.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[122, 6]} />
            <meshStandardMaterial map={groundNoise('#4f5756', [18, 2])} roughness={.83} />
        </mesh>
        <FloorContacts contacts={contacts} />
        <Building build={buildCouncil} at={[0, 0, -12.8]} lit={late ? .7 : .18} />
        <Houses list={BLOCKS} lit={late ? .55 : .12} />
        <Batch set={set} />
        <Model build={van} position={[-4.9, .02, 11.9]} rotation={[0, Math.PI / 2, 0]} roughness={.5} grain="none" />
        <Wood trees={trees} />
        {!visit && <Trolleybus late={late}/>}
        <PavementMarket shortage={shortage} late={late}/>
        <Citizens key={`${line.length}${late}`} people={line} winter={late} />
        <Kremlin dusk={late} falling={falling} />
        {late && <December falling={falling} />}
        {late && <mesh position={[-5, .017, 10.05]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[9, 3]} />
            <meshBasicMaterial color="#c7b580" map={softSprite()} transparent opacity={.16} depthWrite={false} />
        </mesh>}
    </>;
}
