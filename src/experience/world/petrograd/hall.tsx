import { Chairs, Table, type Place } from '../Furniture';
import { Delegates } from '../places/Delegates';
import { Crowd } from '../../people/Crowd';
import { gather } from '../gather';
import { Suspense, useMemo } from 'react';
import { Building } from '../Building';
import { herringbone } from '../floors';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { mason } from '../mason';
import { Chandelier, Room, Sash, type Opening, type RoomLook } from '../Rooms';
import type { Vec3 } from '../../types';
import { Actor, LeninSpeaker } from './figures';
import { figure } from './people';
import { ballotBox, document, lantern } from './props';
import { Banner, ContactShadows, Scenery, Surface } from './scenery';
import { build, makeModel, type Builder } from './model';

/** How far the things on the table come down to suit people sitting at it. */
const LOWER = .27;
const flat: Vec3 = [-Math.PI / 2, 0, 0];
const dark = '#624832';
const teak = '#825e41';
const desk = '#a47c56';

function joinery(b: Builder, [x, y, z]: Vec3, width: number, height: number) {
    b.box([x, y, z], [width, height, .05], '#9e8d6d');
    b.box([x, y, z + .033], [width - .15, height - .16, .04], '#b3a083');
    b.box([x, y, z + .062], [width - .32, height - .31, .044], '#ad9979');
}

function hallSet(beat: string, ending?: string) {
    const model = makeModel();
    const b = build(model);
    const busy = beat !== 'reflection';
    const ballot = beat.startsWith('election-') || ending === 'assembly';
    const viewsAssembly = beat === 'party-rights' || ending === 'limited';

    // Speaker's dais, paneled lectern, narrow carafe shelf.
    b.box([0, .18, -12.6], [8.1, .41, 5.12], teak);
    b.box([0, .398, -12.6], [8.28, .065, 5.27], '#a27c57');
    b.box([0, .085, -9.85], [4.8, .19, .59], desk);
    b.box([0, 1.01, -10.56], [.79, 1.16, .42], '#735239');
    b.box([0, .52, -10.55], [.93, .15, .61], '#674732');
    joinery(b, [0, 1.02, -10.331], .59, .85);
    b.box([0, 1.61, -10.54], [.95, .09, .65], '#a67b54', [.085, 0, 0]);
    document(b, [.04, 1.669, -10.56], .43, .38, .14);
    b.box([-.21, 1.676, -10.49], [.025, .023, .25], '#403a35', [0, -.16, 0]);

    // Assembly chamber across the aisle: rail, independent chair and galleries.
    for (const x of [5.0, 9.0]) {
        b.box([x, .48, -12.8], [.22, .91, .22], dark);
        b.head([x, .96, -12.8], [.2, .17, .18], teak);
    }
    b.box([7, .76, -12.8], [4.18, .105, .20], '#a37854');
    for (let i = 0; i < 8; i++) b.pole([5.24 + i * .50, .43, -12.8], [.08, .65, .08], teak);
    b.box([7.15, .61, -13.93], [3.3, 1.15, .82], '#705139');
    b.box([7.15, 1.215, -13.93], [3.52, .089, .99], '#a6805a');
    joinery(b, [7.15, .65, -13.486], 2.58, .68);
    b.box([7.15, 1.27, -14.82], [.75, 1.43, .19], '#7a523f');
    b.box([7.15, 1.82, -14.811], [.69, .14, .23], '#b09066');
    document(b, [7.12, 1.273, -13.83], .52, .36);
    if (viewsAssembly) {
        figure(b, [7.22, .359, -14.47], .065, 'delegate', 2, true);
        figure(b, [5.72, .025, -11.55], .68, 'delegate', 3);
        figure(b, [8.85, .025, -11.56], -.72, 'delegate', 4);
    }
    for (const x of [-4.8, 4.8]) for (let row = 0; row < 3; row++) {
        const z = .9 + row * 2.24;
        const seat = x * 1.16;
        const width = 4.78;
        b.box([seat, .51, z], [width, .14, .67], teak);
        b.box([seat, .91, z + .37], [width, .45, .075], '#856548', [-.15, 0, 0]);
        for (const dx of [-2.17, 0, 2.17]) {
            b.box([seat + dx, .3, z], [.17, .57, .62], dark);
            b.box([seat + dx, .745, z + .37], [.157, .59, .17], '#70543f');
        }
        for (let i = 0; i < 4; i++) {
            if ((row + i) % 5 === 4) continue;
            figure(b, [seat - 1.69 + i * 1.08, .02, z + .045], Math.PI + ((row + i) % 3 - 1) * .22, 'delegate', row + i + (x > 0 ? 2 : 0), true);
        }
    }

    // The negotiating table and the objects each camera returns to, first laid out for a counter a little higher than a table.
    const top = makeModel(), t = build(top);
    for (const x of [-2.15, 0, 2.08]) {
        if (busy && (!ballot || x !== 0)) figure(b, [x, .08, -5.68], (x === 0 ? -.18 : -x * .12), 'delegate', x < 0 ? 1 : x > 0 ? 4 : 3, true);
    }
    if (beat === 'plural-rights' || beat === 'plural-bridge' || ending === 'coalition') {
        document(t, [-2.20, 1.08, -4.46], 1.36, 1.32, -.08, true);
        document(t, [-1.67, 1.054, -4.77], .98, 1.07, .30, true);
        for (const x of [-1, .42, 2.66]) document(t, [x, 1.061, -4.4], .54, .47, x * .26);
    } else if (ballot) {
        ballotBox(t, 1.81, 1.067, -4.64);
        for (const x of [-.5, .42, 2.65]) document(t, [x, 1.06, -4.19], .48, .40, x * .21);
    } else {
        t.box([0, 1.079, -4.43], [1.46, .057, .95], '#634a38');
        document(t, [-.353, 1.115, -4.43], .69, .88);
        document(t, [.353, 1.115, -4.43], .69, .88);
        t.box([0, 1.13, -4.43], [.038, .018, .91], '#9e865f');
        for (const x of [-1.56, 1.58]) document(t, [x, 1.058, -4.4], .67, .61, x * .27, true);
    }
    if (beat !== 'mandate') lantern(t, [-2.92, 1.06, -4.99], .73);
    t.pole([.96, 1.15, -4.86], [.134, .17, .12], '#3e4846');
    t.box([.84, 1.12, -4.84], [.034, .044, .31], '#614339', [0, .71, -.08]);
    for (const shape of ['box', 'taper', 'pole', 'head', 'rim', 'light'] as const) for (const part of top[shape]) model[shape].push({ ...part, position: [part.position[0], part.position[1] - LOWER, part.position[2]] });
    return model;
}

const floorShadows: { position: Vec3; size: [number, number] }[] = [
    { position: [0, .018, -4.39], size: [8.2, 3.5] },
    { position: [0, .021, -5.9], size: [6.3, 1.42] },
    { position: [7.05, .023, -13.67], size: [4.58, 2.09] },
    { position: [0, .435, -10.62], size: [1.8, 1.6] },
];
for (const x of [-5.58, 5.58]) for (const z of [.9, 3.14, 5.38]) {
    floorShadows.push({ position: [x, .018, z], size: [5.22, 1.64] });
}

const SEATS: Place[] = [-2.15, 0, 2.08].map(x => ({ at: [x, 0, -5.85] }));

/** Soldiers, sailors and workers crowd the back and the sides of the hall, as they did in those weeks. */
const LISTENERS = gather([
    { at: [-7.4, -12.6], count: 24, wide: 5, deep: 6.4, facing: .75 }, { at: [10.1, -9.4], count: 9, wide: 1.4, deep: 8, facing: -1.35 }, { at: [7.2, -16], count: 9, wide: 6, deep: .9, facing: 0 },
    { at: [-9.9, 1], count: 8, wide: 1.6, deep: 8, facing: 1.5 }, { at: [0, 7.6], count: 11, wide: 15, deep: 1.2, facing: Math.PI },
], 71, ['greatcoat-1917', 'sailor', 'cap-worker', 'worker', 'greatcoat-1917', 'coat-man', 'headscarf-woman', 'cap-man'], ['#6d6656', '#4b4a48', '#5a4a3c', '#6b5a48', '#3f4650'], [[-10.2, -8.9, 1], [10.2, -8.9, 1], [-10.2, -3.7, 1], [10.2, -3.7, 1], [-10.2, 1.4, 1], [-10.2, 6.6, 1], [-5.1, -15.4, 1], [-10.2, -15.4, 1], [5.1, -15.4, 1], [10.2, -15.4, 1]]);

export function SmolnyHall({ beat, ending, animate }: { beat: string; ending?: string; animate: boolean }) {
    const model = useMemo(() => hallSet(beat, ending), [beat, ending]);
    const election = beat === 'election-bridge' || beat === 'election-rights' || ending === 'assembly';
    return <group>
        <Scenery model={model} />
        <Table at={[0, 0, -4.48]} long={6.71} deep={1.73} high={1.057 - LOWER} scale={1.3} wood="#6f4d36" />
        <Chairs style="plain" cloth="#6b4536" frame="#5b3e2b" scale={1.12} places={SEATS} />
        <ContactShadows areas={floorShadows} />
        {beat !== 'reflection' && <Crowd members={LISTENERS} />}
            {(beat==='plural-bridge'||beat==='plural-rights')&&<Delegates/>}
        <Surface finish="wood" size={[6.67, 1.69]} repeat={[1.5, .5]} position={[0, 1.058 - LOWER, -4.48]} rotation={flat} tint="#ddba99" />
        <Banner position={[0, 7.45, -16.5]} width={1.73} length={3.16} animate={false} />
        {beat === 'mandate' && <Suspense fallback={null}><LeninSpeaker animate={animate} /></Suspense>}
        {beat === 'plural-bridge' && <Actor position={[-1.07, .022, -3.15]} facing={-2.87} role="delegate" variation={0} animate={animate} action="exchange" />}
        {election && <Actor position={[2.35, .022, -3.05]} facing={-2.8} role="delegate" variation={0} animate={animate} action="exchange" />}
        <pointLight position={[-2.86, 2.69, -4.57]} color="#ffb469" intensity={94.9} distance={16.6} decay={2} />
        <pointLight position={[.9, 3.55, -9.79]} color="#ffcb84" intensity={134.6} distance={17.5} decay={2} />
        <pointLight position={[7.96, 3.65, -12.43]} color="#ffd393" intensity={94.9} distance={14.3} decay={2} />
    </group>;
}

const OUTSIDE: House[] = [-22, -6, 9, 24].map((x, i) => ({ at: [x, -7, -48], wide: 14.6, deep: 10, floors: 3, wall: ['#b89a63', '#93a08a', '#c2ab84', '#a9876b'][i], trim: '#d8cdb2', roof: '#55605c', seed: i + 4 }));
const WINDOWS: Opening[] = [-13.3, -4.55, 4.55, 13.3].map((at) => ({ at, y: 5.4, w: 4.3, h: 9.2 }));
const SIDES: Opening[] = [-20, -11, -2, 7].map((z) => ({ at: z + 6.6, y: 5.4, w: 4.3, h: 9.2 }));

/** The white columns of the assembly hall, two rows along its sides and one across the far end. */
function buildColonnade() {
    const m = mason(31), white = '#e9e4d6', high = 14.2;
    const spots: [number, number][] = [...[-17.9, -8.9, 0, 8.9, 17.9].map((x): [number, number] => [x, -26.9]), ...[-15.5, -6.5, 2.5, 11.5].flatMap((z): [number, number][] => [[-17.9, z], [17.9, z]])];
    for (const [x, z] of spots) {
        m.box([1.9, 1.5, 1.9], [x, .75, z], '#d8d0bc'); m.box([2.1, .22, 2.1], [x, 1.5, z], white);
        m.column([x, 1.6, z], high - 1.6, .66, white, 'ionic', Math.abs(x) > 10 && z > -20 ? Math.PI / 2 : 0);
    }
    for (const s of [-1, 1]) { m.box([1.9, .8, 40], [s * 17.9, high + .4, -8], white); m.box([2.3, .24, 40], [s * 17.9, high + .9, -8], '#d9c18a'); }
    m.box([37.7, .8, 1.9], [0, high + .4, -26.9], white); m.box([38, .24, 2.3], [0, high + .9, -26.9], '#d9c18a');
    return m.done();
}

/** The assembly hall of Smolny, in scene units. */
export function SmolnyRoom() {
    const look = useMemo<RoomLook>(() => ({ wall: '#d9d2bd', ceiling: '#efeadb', trim: '#eee8d8', floor: herringbone('#7a5638', 8), polish: .38, panels: 'low' }), []);
    return <>
        <group position={[0, -.19, -6.6]}>
            <Room width={41} depth={46} height={17.4} look={look} back={WINDOWS} left={SIDES} right={SIDES} />
        </group>
        {WINDOWS.map(({ at, y, w, h }) => <Sash key={at} at={[at, y - .2, -29.6]} w={w} h={h} cols={3} rows={6} />)}
        {SIDES.flatMap(({ at, y, w, h }) => [-1, 1].map((s) => <Sash key={`${s}${at}`} at={[s * 20.5, y - .2, at - 6.6]} turn={-s * Math.PI / 2} w={w} h={h} cols={3} rows={6} />))}
        <Building build={buildColonnade} clean />
        {[-17, -3].map((z) => <Chandelier key={z} at={[0, 17, z]} scale={4.6} />)}
        {[-17, -3].map((z) => <pointLight key={z} position={[0, 12.4, z]} color="#ffe3b4" intensity={330} distance={40} decay={2} />)}
        <Houses list={OUTSIDE} metre={1.75} lit={.55} />
    </>;
}
