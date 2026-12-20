import { Delegates } from '../places/Delegates';
import { Suspense, useMemo } from 'react';
import type { Vec3 } from '../../types';
import { Actor, LeninSpeaker } from './figures';
import { figure } from './people';
import { ballotBox, document, lantern } from './props';
import { Banner, ContactShadows, Scenery, Surface } from './scenery';
import { build, makeModel, type Builder } from './model';

const flat: Vec3 = [-Math.PI / 2, 0, 0];
const pale = '#c7ae8b';
const trim = '#d9c6a0';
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

    b.box([0, -.16, -4.5], [23.5, .28, 28], '#5f432f');
    b.box([0, 8.73, -4.7], [23.5, .29, 28], '#887456');
    for (const z of [-17.15, 8.5]) {
        b.box([0, 4.37, z], [23.5, 8.78, .5], '#a69272');
        b.box([0, .34, z + .27], [23.5, .55, .12], '#826a50');
        b.box([0, 2.15, z + .3], [23.5, .16, .18], trim);
        b.box([0, 7.83, z + .27], [23.5, .39, .18], pale);
        b.box([0, 8.02, z + .36], [23.5, .17, .19], trim);
    }
    for (const x of [-11.65, 11.65]) {
        b.box([x, 4.38, -4.45], [.48, 8.8, 25.42], '#a99373');
        for (const y of [.4, 2.15, 7.84, 8.05]) b.box([x * .974, y, -4.45], [.27, y === .4 ? .55 : .19, 25.1], y > 2 ? trim : '#91795f');
    }
    for (let i = -4; i <= 4; i++) joinery(b, [i * 2.5, 1.24, -16.85], 2.28, 1.53);
    for (const x of [-10, -5.3, 0, 5.3, 10]) {
        b.box([x, .48, -15.75], [.95, .81, 1], '#b3a48b');
        b.box([x, .86, -15.75], [1.01, .13, 1.01], trim);
        b.taper([x, 4.25, -15.75], [.65, 6.75, .65], '#cdbb97');
        b.pole([x, 7.56, -15.75], [.84, .16, .84], '#d6c49f');
        b.box([x, 7.77, -15.75], [1.04, .26, 1.04], trim);
    }
    for (const x of [-7.65, -2.62, 2.62, 7.65]) {
        b.box([x, 5.2, -16.84], [2.94, 4.2, .205], '#776b5c');
        b.box([x, 5.22, -16.706], [2.65, 3.91, .057], '#688285');
        b.light([x, 5.26, -16.671], [2.51, 3.79, .017], '#a0b5b0');
        b.box([x, 3.84, -16.645], [2.55, .91, .044], '#7c9391');
        for (const dx of [-1.015, -.97, -.54, .54, .97, 1.015]) {
            const height = dx < 0 ? .39 + (dx + 1.06) * .4 : .35 + dx * .48;
            b.box([x + dx, 3.45 + height / 2, -16.61], [.26, height, .025], '#627673');
        }
        for (const dx of [-1.28, -.64, 0, .64, 1.28]) b.box([x + dx, 5.22, -16.56], [.071, 3.96, .203], '#978a73');
        for (const dy of [-1.92, -.74, .59, 1.92]) b.box([x, 5.22 + dy, -16.55], [2.65, .072, .21], '#aa997e');
        b.box([x, 3.22, -16.41], [3.04, .19, .59], trim);
        b.box([x, 7.24, -16.5], [3.02, .25, .37], trim);
    }
    for (const x of [-5.25, 5.25]) lantern(b, [x, 1.8, -16.57], 3.23, false);
    for (const z of [-14.2, -8.1, -1.8, 4.6]) b.box([0, 8.48, z], [23.2, .29, .29], '#735f4a');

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

    // Negotiating table, individual chairs and the objects each camera returns to.
    b.box([0, .987, -4.48], [6.71, .14, 1.73], '#8d6749');
    b.box([0, .872, -3.67], [6.7, .16, .099], '#74533a');
    b.box([0, .506, -4.56], [6.21, .105, .17], '#674a36');
    for (const x of [-2.98, 2.98]) for (const z of [-5.14, -3.84]) {
        b.taper([x, .464, z], [.23, .89, .225], dark, [Math.PI, 0, 0]);
        b.pole([x, .174, z], [.262, .13, .26], '#876447');
    }
    for (const x of [-2.15, 0, 2.08]) {
        b.box([x, .48, -5.91], [.75, .12, .69], teak);
        b.box([x, 1.02, -6.22], [.73, .57, .115], '#795b41');
        for (const dx of [-.27, .27]) for (const z of [-6.16, -5.66]) b.box([x + dx, .26, z], [.092, .50, .094], dark);
        if (busy && (!ballot || x !== 0)) figure(b, [x, .08, -5.68], (x === 0 ? -.18 : -x * .12), 'delegate', x < 0 ? 1 : x > 0 ? 4 : 3, true);
    }
    if (beat === 'plural-rights' || beat === 'plural-bridge' || ending === 'coalition') {
        document(b, [-2.20, 1.08, -4.46], 1.36, 1.32, -.08, true);
        document(b, [-1.67, 1.054, -4.77], .98, 1.07, .30, true);
        for (const x of [-1, .42, 2.66]) document(b, [x, 1.061, -4.4], .54, .47, x * .26);
    } else if (ballot) {
        ballotBox(b, 1.81, 1.067, -4.64);
        for (const x of [-.5, .42, 2.65]) document(b, [x, 1.06, -4.19], .48, .40, x * .21);
    } else {
        b.box([0, 1.079, -4.43], [1.46, .057, .95], '#634a38');
        document(b, [-.353, 1.115, -4.43], .69, .88);
        document(b, [.353, 1.115, -4.43], .69, .88);
        b.box([0, 1.13, -4.43], [.038, .018, .91], '#9e865f');
        for (const x of [-1.56, 1.58]) document(b, [x, 1.058, -4.4], .67, .61, x * .27, true);
    }
    lantern(b, [-2.92, 1.06, -4.99], .73);
    b.pole([.96, 1.15, -4.86], [.134, .17, .12], '#3e4846');
    b.box([.84, 1.12, -4.84], [.034, .044, .31], '#614339', [0, .71, -.08]);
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

export function SmolnyHall({ beat, ending, animate }: { beat: string; ending?: string; animate: boolean }) {
    const model = useMemo(() => hallSet(beat, ending), [beat, ending]);
    const election = beat === 'election-bridge' || beat === 'election-rights' || ending === 'assembly';
    return <group>
        <Scenery model={model} />
        <ContactShadows areas={floorShadows} />
            {(beat==='plural-bridge'||beat==='plural-rights')&&<Delegates/>}
        <Surface finish="wood" size={[23.4, 27.2]} repeat={[4, 7]} position={[0, .006, -4.65]} rotation={flat} />
        <Surface finish="plaster" size={[22.7, 8.3]} repeat={[7, 3]} position={[0, 4.4, -16.893]} tint="#e7dbbf" />
        <Surface finish="wood" size={[6.67, 1.69]} repeat={[1.5, .5]} position={[0, 1.058, -4.48]} rotation={flat} tint="#ddba99" />
        <Banner position={[0, 7.45, -16.5]} width={1.73} length={3.16} animate={false} />
        {beat === 'mandate' && <Suspense fallback={null}><LeninSpeaker animate={animate} /></Suspense>}
        {beat === 'plural-bridge' && <Actor position={[-1.07, .022, -3.15]} facing={-2.87} role="delegate" variation={0} animate={animate} action="exchange" />}
        {election && <Actor position={[2.83, .022, -4.50]} facing={-1.09} role="delegate" variation={0} animate={animate} action="exchange" />}
        <pointLight position={[-2.86, 2.69, -4.57]} color="#ffb469" intensity={31} distance={9.5} decay={2} />
        <pointLight position={[.9, 3.55, -9.79]} color="#ffcb84" intensity={44} distance={10} decay={2} />
        <pointLight position={[7.96, 3.65, -12.43]} color="#ffd393" intensity={31} distance={8.2} decay={2} />
    </group>;
}
