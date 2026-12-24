import { Canteen, KitchenAtTheDoor } from './pandemic/Canteen';
import { Houses } from './Houses';
import type { House } from './houseKit';
import { Model } from './Model';
import { buildAmbulance } from './vehicles';
import { buildParasolTable, buildPlainTable, buildStackedChairs } from './cafe';
import { buildBoardFrame, buildChair, buildTent, buildTriageDesk } from './pandemic/clinic';
import { buildBed } from './pandemic/ward';
import { Extra } from '../people/Figures';
/* The square outside the hospital: Wuhan in January 2020, then a European capital from March on. The wards and the vaccine plant are in ./pandemic/. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import { mulberry32 } from './parts';
import { pavingTexture } from './textures';
import type { Placement } from './greatwar/scenery';
import { b, Crowd, InstancedBoxes, Lamps, useStage, type CrowdSpot } from './modern/kit';
import { CityTrees, GlowBoxes, Sign, TODAY_PEOPLE } from './helix';

const WINTER_COATS = ['#3a4252', '#5a4a44', '#2f4a44', '#6a5a4a', '#44485a', '#7a3a36', '#c9c4b8', '#26303a'];
const WARD_STAFF = ['#e9efee', '#8fc7c2', '#e9efee', '#7fb0d0'];
const row = (xs: number[], z: number, facing: number): CrowdSpot[] => xs.map((x) => ({ at: [x, 0, z], count: 1, spread: 0.5, facing }));

// ─── The street outside the hospital ───────────────────────────────────────

/** Scene units in a metre on this square. */
const METRE = 3.4;

function Ambulance({ at, heading = 0 }: { at: Vec3; heading?: number }) {
    const lights = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        const on = Math.floor(clock.elapsedTime * 3) % 2 === 0;
        lights.current?.children.forEach((child, i) => { child.visible = i % 2 === 0 ? on : !on; });
    });
    return (
        <group position={at} rotation={[0, heading, 0]} scale={METRE * .92}>
            <Model build={buildAmbulance} roughness={.34} metalness={.12} />
            <group ref={lights}>
                {[-.48, .48].map(x => <group key={x} position={[x, 2.97, .8]}>
                    <mesh><boxGeometry args={[.46, .13, .26]} /><meshBasicMaterial color="#4f9bff" toneMapped={false} /></mesh>
                    <pointLight color="#3f8fff" intensity={26} distance={22} decay={1.7} />
                </group>)}
            </group>
        </group>
    );
}

const AWNINGS = ['#a8342a', '#2f5d4a', undefined, '#8a6a2a'], WOODWORK = ['#2f4a44', '#6b2f2a', '#2c3a4e', '#4a3a2c'];

/** One side of the square: tall old houses in Europe, plain concrete ones in Wuhan. */
function StreetRow({ side, wuhan, lit }: { side: 1 | -1; wuhan: boolean; lit: boolean }) {
    const list = useMemo(() => {
        const random = mulberry32((wuhan ? 21 : 23) + side), tones = wuhan ? WUHAN_TONES : EUROPE_TONES, shutters = ['#5a6e5c', '#6a7a86', '#8a5a40'];
        let z = -46;
        return Array.from({ length: 4 }, (_, i): House => {
            const wide = 8.4 + random() * 2.4, front = side * 48, deep = 9;
            z += wide * METRE / 2;
            const at: Vec3 = [front + side * deep * METRE / 2, 0, z];
            z += wide * METRE / 2 + .1;
            return {
                at, turn: side > 0 ? -Math.PI / 2 : Math.PI / 2, wide, deep, floors: wuhan ? 4 + i % 3 : 3 + (i * 3 + (side > 0 ? 1 : 0)) % 2, seed: i + 7 + side,
                wall: tones[(i + (side > 0 ? 2 : 0)) % tones.length], shutters: wuhan ? undefined : shutters[(i + side + 3) % 3], balconies: !wuhan && i % 2 === (side > 0 ? 0 : 1) || wuhan && i % 2 === 0,
                shop: wuhan ? ['#7a2f28', '#3a4a52'][i % 2] : WOODWORK[(i + side + 4) % 4], awning: wuhan ? undefined : side > 0 && i === 1 ? '#a8342a' : AWNINGS[(i + side + 4) % 4], flat: wuhan,
            };
        });
    }, [side, wuhan]);
    return <Houses list={list} metre={METRE} lit={lit ? .62 : .14} />;
}

/** The city hospital fills the end of the square. */
function Hospital({ wuhan, lit }: { wuhan: boolean; lit: boolean }) {
    const list = useMemo((): House[] => [
        { at: [0, 0, -61], wide: 21, deep: 11, floors: wuhan ? 6 : 4, wall: wuhan ? '#c4c9ca' : '#dcd2bd', trim: wuhan ? '#aeb6b8' : '#efe8d9', flat: wuhan, seed: 3 },
        ...[-1, 1].map((s): House => ({ at: [s * 53, 0, -66], wide: 10, deep: 10, floors: wuhan ? 4 : 3, wall: wuhan ? '#b3babb' : '#cfc3aa', trim: wuhan ? '#a2aaac' : '#e6dfcf', flat: wuhan, seed: 5 + s })),
    ], [wuhan]);
    return <Houses list={list} metre={METRE} lit={lit ? .7 : .4} />;
}

const TABLES: [number, number][] = [[36, 4], [36, 12.5], [36, 21], [42.5, 8.5], [42.5, 17]];
function Terrace({ closed }: { closed: boolean }) {
    return <group>
        {closed ? [[42, 2], [42, 22], [42, 12]].map(([x, z]) => <Model key={z} build={buildStackedChairs} position={[x, 0, z]} rotation={[0, -1.4, 0]} scale={METRE} roughness={.7} metalness={0} grain="none" />)
            : TABLES.map(([x, z], i) => <Model key={z} build={i % 2 ? buildPlainTable : buildParasolTable} position={[x, 0, z]} rotation={[0, i * 1.3, 0]} scale={METRE} roughness={.7} metalness={0} grain="none" both />)}
    </group>;
}

const CASES = [3, 5, 8, 13, 21, 34, 50, 68, 90, 116, 138, 160];
/** The city's screen: a curve that will not lie down, on a truss that was put up overnight. */
function CaseBoard() {
    const map = useMemo(() => {
        const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 614;
        const c = canvas.getContext('2d')!;
        c.fillStyle = '#0d161d'; c.fillRect(0, 0, 1024, 614);
        c.strokeStyle = '#22333f'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(50, 90 + i * 88); c.lineTo(974, 90 + i * 88); c.stroke(); }
        CASES.forEach((n, i) => { const h = n * 2.7, x = 66 + i * 76, g = c.createLinearGradient(0, 530 - h, 0, 530); g.addColorStop(0, '#ff6a4a'); g.addColorStop(1, '#8f2a2a'); c.fillStyle = g; c.beginPath(); c.roundRect(x, 530 - h, 52, h, [8, 8, 0, 0]); c.fill(); c.fillStyle = '#41545f'; c.fillRect(x + 8, 552, 36, 8); });
        c.strokeStyle = '#ffd9a0'; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); CASES.forEach((n, i) => c.lineTo(92 + i * 76, 512 - n * 2.7)); c.stroke();
        c.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < 614; y += 6) c.fillRect(0, y, 1024, 2);
        const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return map;
    }, []);
    useEffect(() => () => map.dispose(), [map]);
    return <group position={[30, 0, -14]} rotation={[0, -.7, 0]}>
        <group scale={3.4}>
            <Model build={buildBoardFrame} roughness={.45} metalness={.5} grain="none" />
            <mesh position={[0, 2.7, .085]}><planeGeometry args={[4, 2.4]} /><meshBasicMaterial map={map} color="#d8d8d8" toneMapped={false} /></mesh>
        </group>
        <pointLight position={[0, 8, 6]} color="#ff9a7a" intensity={26} distance={18} decay={1.6} />
    </group>;
}

const tent = () => buildTent(4.4, 3.4), chair = () => buildChair();
/** The triage post beside the entrance: an open tent with a table, a lamp and people waiting to be seen. */
function Triage() {
    return <group position={[22, 0, -25]} rotation-y={-.12} scale={4.3}>
        <Model build={tent} roughness={.86} metalness={0} grain="none" both />
        <Model build={buildTriageDesk} position={[0, 0, .3]} roughness={.5} grain="none" />
        <Model build={buildBed} position={[-1.4, 0, -.5]} roughness={.4} grain="none" />
        <Model build={chair} position={[.1, 0, -.3]} roughness={.5} grain="none" />
        <Extra kind="suited" at={[.1, 0, -.35]} facing={0} clip="desk" />
        <Extra kind="nurse" at={[-.7, 0, 2.3]} facing={1.2} clip="listen" tint="#8fc7c2" />
        <Extra kind="modern-man-4" at={[.05, 0, 2.5]} facing={-1.5} clip="wait" tint="#4a5262" />
        <Extra kind="modern-woman-2" at={[.9, 0, 2.8]} facing={-1.9} clip="wait" tint="#7a3a36" />
        <pointLight position={[0, 2.5, .2]} color="#fff0d2" intensity={42} distance={14} decay={1.6} />
    </group>;
}

function Lanterns() {
    const { lamps, strings } = useMemo(() => {
        const lamps: Placement[] = [];
        const strings: Placement[] = [];
        for (const z of [-20, 0, 20]) {
            strings.push(b(0, 15, z, 98, 0.08, 0.08, '#3a2a26'));
            for (let i = 0; i < 15; i++) {
                const x = -42 + i * 6;
                const drop = 0.6 + (i % 3) * 0.5;
                strings.push(b(x, 15 - drop / 2, z, 0.05, drop, 0.05, '#3a2a26'));
                lamps.push(b(x, 14.2 - drop, z, 1.1, 1.5, 1.1, '#d8301f'), b(x, 15 - drop, z, 0.7, 0.2, 0.7, '#e8b83a'), b(x, 13.2 - drop, z, 0.2, 0.7, 0.2, '#e8b83a'));
            }
        }
        return { lamps, strings };
    }, []);
    return (
        <group>
            <InstancedBoxes items={strings} />
            <GlowBoxes items={lamps} boost={1} />
        </group>
    );
}

const EUROPE_TONES = ['#d9c7a4', '#c9a98a', '#e3d6bd', '#b9a08a', '#d2b79a'];
const WUHAN_TONES = ['#a9aeb0', '#c2c0b8', '#8f989c', '#b8b2a6', '#9fa6a4'];

export function CovidCity() {
    const { id } = useStage();
    const wuhan = id === 'silence-outcome' || id === 'warn-outcome';
    const sealed = id === 'warn-outcome';
    const empty = id === 'lockdown-outcome' || id === 'brake-outcome';
    // October: the tables are out again, and the square has come to be asked
    const autumn = id.startsWith('autumn') || id === 'wave-choice';
    const tracing = id === 'trace-outcome';
    const open = id === 'open-outcome';
    const crisis = !wuhan && !empty && !tracing && !autumn;
    const paving = useMemo(() => pavingTexture([12, 12]), []);
    const hospital = useMemo(() => {
        const items: Placement[] = [
            // glazed entrance and its canopy
            b(0, 9.8, -36.5, 30, .9, 12, '#7f8a8e'), b(0, 9.2, -36.5, 29, .3, 11.4, '#e9ecec'),
            b(-13.4, 4.7, -31.8, .8, 9.4, .8, '#9aa4a8'), b(13.4, 4.7, -31.8, .8, 9.4, .8, '#9aa4a8'),
            ...[-9.6, -4.8, 0, 4.8, 9.6].map(x => b(x, 4.4, -41.8, .4, 8.8, .5, '#5f6a70')), b(0, 8.8, -41.8, 19.6, .5, .5, '#5f6a70'),
            b(0, 0.14, 50, 220, 0.28, 16, '#3a3d42'),
            ...Array.from({ length: 16 }, (_, i) => b(-104 + i * 14, .3, 50, 6, .03, .5, '#d8d6cc')),
        ];
        return items;
    }, []);
    const glow = useMemo(() => [
        b(0, 4.4, -42.1, 19, 8.6, 0.2, '#e9dfc6'),
        b(-10.6, 9.8, -30.3, .8, 2.6, 0.2, '#e03a2a'), b(-10.6, 9.8, -30.3, 2.6, .8, 0.2, '#e03a2a'),
    ], []);
    const booths = useMemo(() => [-18, -6, 6].flatMap((x) => [
        b(x, 2.6, -10, 6, 5.2, 5, '#f4f6f6'), b(x, 5.6, -10, 6.6, 0.8, 5.6, '#4f9a8f'), b(x, 2.4, -7.4, 3.4, 2.4, 0.2, '#bfe0f2'),
        ...[0, 1, 2, 3].map((k) => b(x, 0.1, -3 + k * 4, 1.6, 0.06, 1.6, '#4f9a8f')),
    ]), []);
    const barriers = useMemo(() => [-30, -18, -6, 6, 18, 30].flatMap((x) => [
        b(x, 1.6, 40, 10, 0.5, 0.4, '#e8b923'), b(x, 0.9, 40, 10, 0.4, 0.4, '#2b3238'), b(x - 4.6, 1, 40, 0.4, 2, 1.4, '#2b3238'), b(x + 4.6, 1, 40, 0.4, 2, 1.4, '#2b3238'),
    ]), []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[240, 200]} />
                <meshStandardMaterial map={paving} color={wuhan ? '#8f9496' : '#b5ad9c'} roughness={0.92} />
            </mesh>
            <InstancedBoxes shadow items={hospital} />
            <GlowBoxes items={glow} boost={1.05} />
            <Sign lit={false} text={wuhan ? '武汉市中心医院' : 'OSPEDALE · HOSPITAL'} at={[2.4, 11.9, -31.2]} width={21} height={2.6} color={wuhan ? '#a8342a' : '#25323b'} />
            <Hospital wuhan={wuhan} lit={empty} />
            <StreetRow side={-1} wuhan={wuhan} lit={empty} />
            <StreetRow side={1} wuhan={wuhan} lit={empty} />
            {!wuhan && <Terrace closed={!open && !tracing && !autumn} />}
            <CityTrees spots={[[-40, 22], [-40, -18], [40, -28], [-26, 34], [26, 34]]} night={false} />
            <Lamps lit={empty} points={[[-12, 0, 30], [12, 0, 30], [-12, 0, 4], [12, 0, 4], [-34, 0, -2], [34, 0, 0]]} height={8} color="#3a4048" />
            {wuhan && <Lanterns />}
            {wuhan && !sealed && <>
                {/* the holiday rush: families with luggage streaming to the stations */}
                <Crowd spots={[{ at: [-30, 0, 44], count: 22, spread: 34, facing: Math.PI / 2 }, { at: [20, 0, 47], count: 22, spread: 34, facing: Math.PI / 2 }]} palette={WINTER_COATS} seed={31} scale={6} march={3.2} />
                <Crowd spots={[{ at: [-8, 0, -24], count: 16, spread: 16, facing: Math.PI }, { at: [10, 0, -8], count: 10, spread: 12, facing: Math.PI }, { at: [-22, 0, 10], count: 10, spread: 12, facing: 1.2 }]} palette={WINTER_COATS} seed={33} scale={6} />
                <Ambulance at={[-22, 0, -24]} heading={Math.PI} />
            </>}
            {sealed && <>
                <InstancedBoxes shadow items={barriers} />
                <Crowd spots={[...row([-24, -12, 12, 24], 37, 0), { at: [-6, 0, -26], count: 3, spread: 6, facing: Math.PI }]} palette={['#e9efee', '#3d5a80', '#e9efee']} seed={35} scale={6} />
            </>}
            {crisis && <>
                {[-24, -1, 22].map((z, i) => <Ambulance key={z} at={[-20 + (i % 2) * 0.8, 0, z]} heading={Math.PI} />)}
                {open && <Ambulance at={[-20, 0, 45]} heading={Math.PI} />}
                <Triage />
                <CaseBoard />
                {(id === 'explore-city' || id === 'lockdown-choice') && <Canteen />}
                <Crowd spots={[{ at: [-8, 0, -30], count: 2, spread: 4, facing: 0.2 }]} palette={WARD_STAFF} seed={37} scale={6} />
                {open && <Crowd spots={[{ at: [40, 0, 12], count: 16, spread: 12, facing: -1.4 }, { at: [8, 0, 22], count: 14, spread: 20, facing: 2 }, { at: [-30, 0, 24], count: 10, spread: 12, facing: 1 }]} palette={TODAY_PEOPLE} seed={39} scale={6} />}
            </>}
            {autumn && <>
                <Crowd spots={[{ at: [16, 0, 1], count: 24, spread: 26, deep: .34, facing: -.5 }, { at: [-20, 0, -2], count: 16, spread: 20, deep: .4, facing: .7 }, { at: [40, 0, 14], count: 8, spread: 10, facing: -1.5 }]} palette={WINTER_COATS} seed={47} scale={6} />
                <Ambulance at={[-24, 0, -27]} heading={Math.PI} />
                <CaseBoard />
            </>}
            {empty && <>
                <KitchenAtTheDoor />
                <Ambulance at={[-17, 0, -28]} heading={Math.PI} />
                <Crowd spots={[{ at: [6, 0, -30], count: 2, spread: 3, facing: 0.3 }]} palette={WARD_STAFF} seed={41} scale={6} />
            </>}
            {tracing && <>
                <InstancedBoxes shadow items={booths} />
                <Crowd spots={[-18, -6, 6].flatMap((x) => [0, 1, 2, 3].map((k) => ({ at: [x, 0, -3 + k * 4] as Vec3, count: 1, spread: 0.3, facing: Math.PI })))} palette={TODAY_PEOPLE} seed={43} scale={6} />
                <Crowd spots={[{ at: [40, 0, 12], count: 6, spread: 10, facing: -1.4 }]} palette={TODAY_PEOPLE} seed={45} scale={6} />
                <Ambulance at={[-30, 0, -26]} heading={Math.PI} />
            </>}
            <hemisphereLight args={wuhan ? ['#cfd6dc', '#5a5f62', 0.5] : ['#eef2f4', '#77706a', 0.45]} />
        </group>
    );
}
