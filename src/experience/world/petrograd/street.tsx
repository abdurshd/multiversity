import { useMemo, useRef } from 'react';
import { Sea } from '../../look/Sea';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { Building } from '../Building';
import { Houses } from '../Houses';
import type { Built } from '../mason';
import { buildMill, buildSmolny, buildStack, DISTRICT, RED_BRICK, TERRACE } from './buildings';
import { Actor } from './figures';
import { figure } from './people';
import { Banner, ContactShadows, Scenery, Surface } from './scenery';
import { build, makeModel, type Builder } from './model';
import { Model } from '../Model';
import { buildGoodsEngine, buildGoodsWagon } from '../vehicles';
import { document, lantern } from './props';

const flat: Vec3 = [-Math.PI / 2, 0, 0];
const MILLS: Vec3[] = [[28.6, 0, -23], [28.6, 0, -43]];
const STACKS: { at: Vec3; build: () => Built }[] = [{ at: [36.6, 0, -23.2], build: () => buildStack(21) }, { at: [36.9, 0, -43.2], build: () => buildStack(24) }];
const sideWall: Vec3 = [0, Math.PI / 2, 0];
const mortar = '#9b8d77';
const trim = '#d3c2a0';
const iron = '#343c3d';
const pavement = '#686968';

function windowFrame(b: Builder, x: number, y: number, z: number, side: boolean, width: number, height: number, glass: string, glow?: string) {
    const place = (u: number, v: number, d: number): Vec3 => side ? [x + d, y + v, z - u] : [x + u, y + v, z + d];
    const sized = (w: number, h: number, d: number): Vec3 => side ? [d, h, w] : [w, h, d];
    b.box(place(0, 0, .035), sized(width + .21, height + .18, .09), '#574b40');
    b.box(place(0, .025, .092), sized(width, height, .085), glass);
    if (glow) {
        b.light(place(0, .015, .141), sized(width - .12, height - .12, .015), glow);
    }
    for (const u of [-width / 2, 0, width / 2]) b.box(place(u, 0, .163), sized(.068, height + .06, .11), '#777b72');
    for (const v of [-height / 2, height / 8, height / 2]) b.box(place(0, v, .163), sized(width + .08, .071, .12), '#868174');
    b.box(place(0, -height / 2 - .055, .16), sized(width + .29, .125, .31), trim);
    b.box(place(0, height / 2 + .12, .16), sized(width + .24, .17, .24), mortar);
}

function guardedSteps(b: Builder) {
    for (const x of [-2.2, 2.2]) figure(b, [x, 1.47, -35.72], .05 * x, 'guard', 2);
    for (const x of [-1.2, 0, 1.2]) b.box([x, 1.85, -35.62], [.12, .78, .14], '#76523d');
    b.box([0, 2.17, -35.62], [3.1, .19, .14], '#815540');
}

function shopfronts(b: Builder) {
    // Bakery frontage, shallow mullioned display, wall-mounted loaf and fabric awning.
    b.box([-10.02, 1.62, 3.35], [.35, 3.08, 5.68], '#394740');
    windowFrame(b, -9.8, 1.86, 4.85, true, 2.34, 1.78, '#57473a', '#b78154');
    b.box([-9.75, 1.32, 1.90], [.13, 2.61, 1.02], '#483e34');
    b.box([-9.65, .4, 1.9], [.65, .17, 1.16], '#7c7c71');
    for (let i = 0; i < 8; i++) {
        b.box([-9.05, 3.0, 1 + i * .65], [1.58, .073, .65], i % 2 ? '#b38a66' : '#6e4a43', [0, 0, -.23]);
        b.box([-8.28, 2.73, 1 + i * .65], [.052, .21, .65], i % 2 ? '#b38a66' : '#6e4a43');
    }
    b.box([-9.88, 3.57, 3.36], [.18, .57, 3.5], '#384943');
    b.head([-9.756, 3.56, 3.4], [.14, .26, .69], '#c39760', [0, -.12, 0]);
    for (const z of [3.20, 3.35, 3.50]) b.box([-9.676, 3.6, z], [.019, .10, .017], '#7c593c', [.35, 0, 0]);
    b.box([-9.16, .49, 3.68], [1.12, .94, 2.34], '#604737');
    b.box([-9.14, .986, 3.67], [1.25, .105, 2.45], '#836044');
    for (const z of [2.97, 4.34]) {
        b.pole([-9.18, 1.07, z], [.66, .11, .76], '#8c6a44');
        b.rim([-9.18, 1.15, z], [.79, .87, .55], '#c09864', flat);
    }
    // Print shop: open frontage with press wheel, ink bed and drying broadsheets.
    b.box([-10.05, 1.46, -15.6], [.27, 2.87, 4.66], '#33393a');
    b.box([-9.91, 2.75, -15.6], [.47, .29, 4.81], '#614136');
    for (const z of [-17.99, -13.19]) b.box([-9.88, 1.43, z], [.43, 2.65, .22], '#614136');
    b.box([-9.17, .79, -15.84], [1.71, 1.49, 1.48], '#3f5756');
    b.box([-8.97, 1.4, -15.84], [1.90, .27, 1.59], '#637472');
    b.rim([-8.04, 1.17, -15.6], [1.26, 1.26, .24], '#695040', sideWall);
    for (const angle of [0, Math.PI / 3, -Math.PI / 3]) b.box([-8.03, 1.17, -15.6], [.05, .99, .063], iron, [angle, 0, 0]);
    b.box([-9.16, 1.63, -15.77], [1.48, .09, 1.39], '#3c3632');
    document(b, [-8.88, 1.684, -15.93], .64, .93, -.19, true);
    for (let i = 0; i < 3; i++) {
        b.box([-9.71, 2.24, -16.4 + i * .76], [.032, .67, .44], '#d8c8a4', [.04 * i, 0, 0]);
        for (let j = 0; j < 4; j++) b.box([-9.687, 2.32 - j * .094, -16.4 + i * .76], [.014, .018, .27], '#69594a');
    }
}

function canal(b: Builder) {
    const waterline = '#535e5f';
    for (const x of [-36.4, -21.8]) {
        b.box([x, .15, -14], [1.25, 1.03, 111], '#777b75');
        b.box([x, -.26, -14], [1.28, .22, 111], waterline);
        b.box([x, 1.43, -14], [.12, .11, 111], iron);
        for (let z = -68; z < 42; z += 2.6) {
            if (z > 12 && z < 20) continue;
            b.box([x, .75, z], [1.41, .22, 2.56], z % 5.2 < 1 ? '#a6a497' : '#918e80');
            b.pole([x, 1.105, z], [.115, .62, .115], iron);
            b.head([x, 1.46, z], [.19, .18, .19], '#353d40');
            for (const dz of [.57, 1.18, 1.76]) b.pole([x, 1.1, z + dz], [.049, .55, .049], '#454b49');
        }
    }
    for (const x of [-36.5, -21.6]) b.box([x, .23, 16], [1.65, 1.8, 7.85], '#82867e');
    for (let i = -5; i <= 5; i++) {
        const y = .58 + .37 * (1 - (i / 6) ** 2);
        b.box([-29 + i * 1.26, y, 16], [1.31, .46, 7.23], i % 2 ? '#9d9a8c' : '#878a82', [0, 0, -i * .037]);
        for (const z of [12.35, 19.65]) {
            b.box([-29 + i * 1.26, y + .25, z], [1.30, .21, .21], '#b1ad9d');
            b.pole([-29 + i * 1.26, y + .69, z], [.10, .74, .10], iron);
        }
    }
    for (const z of [12.35, 19.65]) {
        b.box([-29, 1.99, z], [15.10, .12, .11], iron);
        for (const x of [-36.67, -21.36]) {
            b.box([x, 1.48, z], [.43, 1.12, .43], '#a49c8e');
            b.box([x, 2.05, z], [.53, .19, .53], '#bdb29f');
        }
    }
    for (const x of [-38.45, -19.63]) b.box([x, .38, 16], [4.36, .23, 7.4], pavement, [0, 0, x < -30 ? .17 : -.17]);
}

function dispatchedSacks(b: Builder, arrive: boolean) {
    // Dispatched sacks stack beside the portable clerk's table only after delivery.
    const sacks = arrive ? 6 : 2;
    for (let i = 0; i < sacks; i++) {
        const p: Vec3 = [14.9 + i % 2 * .67, .23 + .32 * Math.floor(i / 4), -6.46 - Math.floor(i / 2) * .55];
        b.head(p, [.94, .49, .66], i % 2 ? '#a58e6b' : '#baa17b', [0, .2 * i, 0]);
        b.box([p[0] + .39, p[1] + .013, p[2]], [.22, .11, .12], '#978265', [0, .2 * i, 0]);
    }
}

function cityModel(beat: string, ending?: string) {
    const model = makeModel();
    const b = build(model);
    const late = beat === 'defer-result' || ending === 'brittle';
    const guarded = beat === 'guards-result';
    const occupied = beat === 'party-bridge' || ending === 'consolidation';
    const pressure = beat === 'election-pressure';
    b.box([41, -.42, -16], [123, .64, 135], '#565d5a');
    b.box([-58, -.42, -16], [44, .64, 135], '#58605b');
    b.box([0, -.55, -113], [165, .48, 59], '#626864');
    for (const x of [-10, 11.25]) {
        b.box([x, .07, -8], [1.37, .22, 66], '#74776e');
        for (let z = -40; z < 24; z += 1.68) b.box([x, .166, z], [1.39, .048, 1.64], z % 3.36 > 1 ? '#898a80' : '#7b7e73');
    }
    for (const center of [1.45, 18.4]) {
        for (let z = -39.8; z < 38; z += .71) b.box([center, .074, z], [2.29, .085, .20], '#544d45');
        for (const side of [-1, 1]) {
            const x = center + side * .84;
            b.box([x, .103, -.55], [.145, .14, 79.5], '#4a4e4c');
            b.box([x, .185, -.55], [.074, .036, 79.5], '#a4a6a0');
        }
    }
    if (occupied) guardedSteps(b);
    shopfronts(b);
    canal(b);
    dispatchedSacks(b, guarded || beat === 'ledger-result');
    for (let i = 0; i < 6; i++) {
        const z = -12.8 + i * 4.7;
        b.box([24.65, .47, z], [1.46, .89, 1.09], '#765445');
        for (const dz of [-.46, .46]) b.box([24.65, .48, z + dz], [1.51, .94, .084], '#936e50');
        b.box([24.65, .92, z], [1.45, .07, 1.1], '#8c654a');
    }
    if (occupied) {
        figure(b, [11.78, .12, -12.14], -.36, 'guard', 1);
        figure(b, [9.09, .12, -12.79], .27, 'guard', 3);
        b.box([9.9, .64, -13.14], [3.0, .19, .32], '#8a5d42');
        for (const dx of [-1.16, 1.16]) b.box([9.9 + dx, .32, -13.14], [.153, .65, .21], '#6a4c3a');
    }
    if (pressure) {
        for (const z of [-18.8, -20.05, -21.3]) {
            b.box([-10.02, 2.13, z], [.028, .80, .61], '#d9c29b', [.025 * (z + 20), 0, 0]);
            for (let i = 0; i < 5; i++) b.box([-10.0, 2.38 - i * .112, z], [.012, .026, .35 - (i % 2) * .06], '#836951');
        }
        for (const [x, z, angle, variant] of [[-8.88, -18.45, 1.15, 3], [-7.42, -20.11, .18, 2], [-9.48, -21.35, .29, 1]]) {
            figure(b, [x, .145, z], angle, 'guard', variant);
            b.head([x - .04, 1.15, z - .23], [.47, .65, .265], '#90816a');
            b.box([x - .035, 1.29, z - .36], [.43, .19, .089], '#9a896c');
        }
        b.box([-9.33, .32, -19.65], [1.01, .61, .55], '#604939');
        b.rim([-9.08, .643, -19.65], [.22, .22, .2], '#66523c');
    }
    for (const [x, z] of [[-7.2, 15.8], [-7.2, -4.4], [-7.3, -24.4], [9.8, 11.9], [10.5, -5.7], [8.7, -26.7], [-24.2, 16.5], [-38.4, 16.5]]) lantern(b, [x, .12, z], 3.9);
    const queue = late ? 12 : 6;
    for (let i = 0; i < queue; i++) {
        if (i === 1) continue;
        figure(b, [-10.15 + Math.sin(i * 1.91) * .65, .14, 5.4 + i * .79], 3.02 + .48 * Math.sin(i * 1.2), i % 3 === 1 ? 'worker' : 'civilian', i + 1);
    }
    if (!late) for (let i = 0; i < 6; i++) {
        b.head([-9.16 + (i % 2) * .29, 1.16, 2.97 + Math.floor(i / 2) * .19], [.29, .22, .31], i % 2 ? '#be8847' : '#a8703b', [0, .28 * i, 0]);
    }
    for (const x of [12.78, 14.29]) for (const z of [-5.19, -4.29]) b.taper([x, .52, z], [.19, .83, .21], '#5e4a3c');
    b.box([13.52, .96, -4.72], [2.03, .15, 1.18], '#70503a');
    b.box([13.51, .99, -4.12], [2.1, .097, .08], '#aa805b');
    document(b, [13.55, 1.047, -4.61], .58, .46, -.19);
    if (!guarded) {
        figure(b, [12.88, .12, -5.65], .27, 'worker', 0);
        figure(b, [14.11, .12, -5.56], -.42, 'delegate', 5);
    } else {
        figure(b, [15.45, .12, -6.97], .09, 'guard', 2);
        figure(b, [13.22, .12, -7.5], .35, 'guard', 0);
    }
    return model;
}

function Exhaust({ animate, steam }: { animate: boolean; steam: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const sources: Vec3[] = steam ? [[36.6, 21.2, -23.2], [36.9, 24.2, -43.2], [18.4, 4.3, -6.55]] : [[36.6, 21.2, -23.2], [36.9, 24.2, -43.2]];
    useFrame(({ clock }) => {
        if (!ref.current) return;
        for (const [i, puff] of ref.current.children.entries()) {
            const [x, y, z] = sources[Math.floor(i / 4)];
            const t = ((animate ? clock.elapsedTime * .21 : .19) + i % 4 * .25) % 1;
            const small = i >= 8;
            puff.position.set(x - t * (small ? 1.7 : 6), y + t * (small ? 2.8 : 4.1), z - t * 1.19);
            const size = (small ? .31 : .66) + t * (small ? .65 : 2);
            puff.scale.set(size * 1.29, size * .73, size);
            if (puff instanceof THREE.Mesh && puff.material instanceof THREE.MeshBasicMaterial) puff.material.opacity = (1 - t) * .23;
        }
    });
    return <group ref={ref}>
        {sources.flatMap((point, i) => Array.from({ length: 4 }, (_, j) => <mesh key={i * 4 + j} position={point}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color={i === 2 ? '#c4c1ae' : '#939d9f'} opacity={.18} transparent depthWrite={false} />
        </mesh>))}
    </group>;
}

const streetShadows: { position: Vec3; size: [number, number] }[] = [
    { position: [-9.4, .115, 3.87], size: [2.4, 3.25] },
    { position: [-10.3, .204, 8.69], size: [1.83, 7.2] },
    { position: [13.53, .066, -4.78], size: [3.77, 2.71] },
    { position: [18.43, .065, -20], size: [4.35, 31] },
];

export function PetrogradStreet({ beat, ending, animate }: { beat: string; ending?: string; animate: boolean }) {
    const setBeat = ['ledger-result', 'guards-result', 'defer-result', 'party-bridge', 'election-pressure'].includes(beat) ? beat : '';
    const model = useMemo(() => cityModel(setBeat, ending), [setBeat, ending]);
    const late = setBeat === 'defer-result' || ending === 'brittle';
    return <group>
        <Scenery model={model} />
        <Building build={buildSmolny} at={[0, 0, -39.2]} lit={.35} />
        <Houses list={TERRACE} lit={.3} />
        <Houses list={DISTRICT} lit={.14} />
        {MILLS.map((at) => <Building key={at[2]} build={buildMill} at={at} turn={-Math.PI / 2} courses={RED_BRICK} lit={.55} />)}
        {STACKS.map(({ at, build: stack }) => <Building key={at[2]} build={stack} at={at} courses={RED_BRICK} />)}
        <Model build={buildGoodsEngine} position={[18.4, .19, -5.4]} roughness={.5} metalness={.3} />
        {[-24.5, -31.4].map((z) => <Model key={z} build={buildGoodsWagon} position={[18.4, .19, z]} />)}
        <ContactShadows areas={streetShadows} />
        <Surface finish="cobble" position={[0, .105, -7]} size={[19, 70]} repeat={[4.8, 18]} rotation={flat} />
        <Surface finish="cobble" position={[16, .053, -11]} size={[9, 62]} repeat={[2.2, 16]} rotation={flat} tint="#989489" />
        <Sea x={-29} y={-.29} z={-15} size={14.1} depth={111} color="#1f3a42" calm />
        <Banner position={[-3.75, 11.6, -35.6]} width={1.2} length={3.1} outside animate={animate} />
        <Banner position={[3.75, 11.6, -35.6]} width={1.2} length={3.1} outside animate={animate} />
        <Actor key={late ? 'late' : 'bread'} position={[-9.64, .14, 6.18]} facing={-2.46} role="worker" variation={4} animate={animate} action={late ? 'wait' : 'exchange'} />
        <Actor position={[-9.78, .14, 2.68]} facing={.98} role="civilian" variation={3} animate={animate} action="watch" />
        <Actor position={[-8.1, .14, -14.3]} facing={-1.75} role="worker" variation={2} animate={animate} action="exchange" />
        {setBeat === 'guards-result' ? <Actor key="withdraw" position={[13.3, .14, -4.54]} facing={-.50} role="delegate" variation={0} animate={animate} action="walk" />
            : <Actor key="dispatch" position={[13.58, .14, -3.70]} facing={2.94} role="worker" variation={4} animate={animate} action={setBeat === 'ledger-result' ? 'exchange' : 'watch'} />}
        {setBeat === 'election-pressure' && <Actor position={[-8.72, .13, -18.01]} facing={.62} role="civilian" variation={6} animate={animate} action="exchange" />}
        <Exhaust animate={animate} steam={!late} />
        <pointLight position={[-8.7, 3.1, 3.82]} color="#ffac67" intensity={58.1} distance={14} decay={2} />
        <pointLight position={[12.1, 3.4, -5.3]} color="#ffc290" intensity={55.1} distance={15.8} decay={2} />
    </group>;
}
