import { Houses } from './Houses';
import type { House } from './houseKit';
import { Model } from './Model';
import { buildAmbulance } from './vehicles';
import { buildParasolTable, buildPlainTable, buildStackedChairs } from './cafe';
import { FreightBays } from './places/FreightBays';
import { Ward } from './places/Ward';
import { useVisit } from '../story/visit';
import { WardMonitor } from './LivingSets';
/* COVID-19 worlds: the emergency ward of Wuhan Central Hospital (December 2019), a city street
   outside a hospital (Wuhan in January 2020, then a European capital in March) and a vaccine
   plant (December 2020). */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import { mulberry32 } from './parts';
import { pavingTexture } from './textures';
import type { Placement } from './greatwar/scenery';
import { b, Crowd, InstancedBoxes, Lamps, RoomShell, useStage, type CrowdSpot } from './modern/kit';
import { CityTrees, GlowBoxes, Sign, TODAY_PEOPLE } from './helix';

const WINTER_COATS = ['#3a4252', '#5a4a44', '#2f4a44', '#6a5a4a', '#44485a', '#7a3a36', '#c9c4b8', '#26303a'];
const WARD_STAFF = ['#e9efee', '#8fc7c2', '#e9efee', '#7fb0d0'];
const row = (xs: number[], z: number, facing: number): CrowdSpot[] => xs.map((x) => ({ at: [x, 0, z], count: 1, spread: 0.5, facing }));

// ─── Wuhan Central Hospital, 30 December 2019 ──────────────────────────────

const BEDS = [-21, -13, -5, 3];

function IsolationBeds() {
    const scanner = useRef<THREE.Group>(null);
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => {
        if (scanner.current && !still) scanner.current.position.x = (clock.elapsedTime * .85 % 1.8) - .9;
    });
    const sweep = useMemo(() => BEDS.map(x => b(x - 2.5, 6.25, -13.53, .048, 1.13, .04, '#bbffed')), []);
    const items = useMemo(() => BEDS.flatMap((x, i) => [
        b(x, 1.3, -11, 3.6, 0.5, 7.6, '#eef2f1'), b(x, 0.55, -11, 3.2, 1, 7, '#9aa6a8'),
        b(x, 2.2, -14.6, 3.6, 2.4, 0.3, '#cfd8d8'),
        b(x, 1.95, -10.2, 3.2, 0.8, 5.2, i % 2 ? '#9fc7d6' : '#a9d0c4'),
        b(x, 1.85, -13.6, 2.2, 0.5, 1.3, '#ffffff'),
        b(x, 2.45, -13.5, 1, 0.9, 1, ['#d9a583', '#c99272', '#e0b08e', '#cf9c7c'][i]),
        b(x, 2.9, -13.8, 1.06, 0.3, 0.7, i % 2 ? '#2b2624' : '#8a8580'),
        b(x, 2.45, -13.05, 0.8, 0.5, 0.12, '#e8f2f4'),
        ...[-1, 1].flatMap(sign => [
            b(x + sign * 1.76, 2.42, -10.6, .11, .13, 5.6, '#d6e5ec'),
            ...[-13, -11, -9].map(z => b(x + sign * 1.76, 1.98, z, .1, .9, .1, '#adc2c6')),
        ]),
        b(x, 2.12, -7.22, 3.4, .94, .18, i % 2 ? '#277384' : '#287561'),
        b(x, 2.1, -7.1, 1.55, .5, .08, '#eef4e2'),
        ...Array.from({ length: i + 1 }, (_, j) => b(x + (j - i / 2) * .31, 2.1, -7.04, .16, .33, .05, '#28404e')),
        // drip stand and monitor
        b(x + 2.4, 4.2, -13.6, 0.14, 8.4, 0.14, '#b8c2c4'), b(x + 2.4, 0.2, -13.6, 1.4, 0.2, 1.4, '#9aa6a8'), b(x + 2.4, 7.6, -13.6, 0.9, 1.3, 0.3, '#dff0f2'),
        b(x - 2.5, 3.2, -14, 0.2, 6.4, 0.2, '#9aa6a8'), b(x - 2.5, 6.2, -13.8, 2.2, 1.6, 0.3, '#20282c'),
    ]), []);
    const traces = useMemo(() => BEDS.flatMap((x) => [
        ...[0, 0, .04, 0, -.09, .31, -.15, 0, 0, .08, 0, 0].map((y, i) =>
            b(x - 3.34 + i * .15, 6.42 + y / 2, -13.6, .15, .06 + Math.abs(y), .045, '#4fe08a')),
        b(x - 2.5, 5.9, -13.62, 1.2, 0.1, 0.05, '#ffd24a'),
    ]), []);
    return (
        <group>
            <InstancedBoxes shadow items={items} />
            <group ref={scanner}><GlowBoxes items={sweep} /></group>
            <GlowBoxes items={traces} boost={1.2} />
        </group>
    );
}

function TriageLane(){
    const visit=useVisit();
    const still=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
    const screens=useMemo(()=>{
        const items=[];
        for(const x of [-16,-8,0,8]){
            items.push(b(x,10.48,-12,.14,.18,12,'#637785'));
            for(let i=0;i<17;i++){
                const hue=i%2?'#73b7b3':'#50938d';
                items.push(b(x+i%2*.18,5.25,-17+i*.45,.27,8.52,.47,hue),
                    b(x+i%2*.18,9.91,-17+i*.45,.27,.87,.47,'#d4e5e5'));
            }
        }
        for(const x of [-15,15])for(let i=0;i<14;i++){
            items.push(b(x, .247,-3+i*1.7,.34,.036,1.3,'#267578'),
                b(x,14.4,-3+i*1.7,.32,.12,1.6,'#ddeaea'));
        }
        return items;
    },[]);
    const trolley=useMemo(()=>{
        const steel='#526575',rails='#e5edf1';
        const pieces=[b(0,1.88,0,7.4,.51,3.38,steel),b(0,2.38,0,7.1,.54,3.21,'#e6e9de'),
            b(1.02,2.67,0,5.12,.31,3.28,'#539aa7'),b(-2.51,2.88,0,1.59,.47,2.78,rails,[0,0,-.18]),
            b(-3.41,3.79,-1.34,.1,6.6,.1,steel),b(-3.4,7.02,-1.34,1.61,.14,.13,steel),
            b(-2.78,6.27,-1.34,.58,1.48,.5,'#c7e4ea'),b(-2.78,6.5,-1.06,.53,.27,.08,rails),
            b(-2.78,4.37,-1.34,.045,2.44,.05,'#90ccde')];
        for(const s of [-1,1]){
            pieces.push(b(0,3.23,s*1.65,6,.16,.13,rails));
            for(let i=-2;i<=2;i++)pieces.push(b(i*1.38,2.65,s*1.65,.14,1.25,.13,rails));
            for(const end of [-1,1])pieces.push(b(end*2.88,1.25,s*1.38,.29,1.52,.28,steel),
                b(end*2.88,.41,s*1.38,.66,.68,.39,'#202938'));
        }
        return pieces;
    },[]);
    return <>
        <InstancedBoxes items={screens} shadow/>
        <pointLight position={[-6,8,-9]} distance={19} intensity={105} color="#7abffa"/>
        {!visit && <>
            <group position={[-6.85,.24,7.66]} rotation-y={-.44}>
                <InstancedBoxes items={trolley} metal={.24} shadow/>
                <pointLight position={[-2,5,0]} distance={9} intensity={19} color="#c2faff"/>
            </group>
            <Crowd spots={[{at:[-7,.21,4.4],count:1,spread:0,facing:0},{at:[14,.22,0],count:2,spread:3,facing:-1.5}]}
                scale={5.54} palette={WARD_STAFF} seed={42} stroll={still?0:1.55}/>
            <Crowd spots={[{at:[-2,.21,1],count:2,spread:2,facing:1.57}]} scale={5.8} palette={WARD_STAFF} seed={21} stroll={still?0:18}/>
        </>}
    </>;
}

export function WuhanHospital({visiting=false}:{visiting?:boolean}) {
    const structure = useMemo(() => {
        const items: Placement[] = [
            // glass partition of the isolation ward, with its door, and the solid wall beside it
            b(-7, 1.2, -5, 38, 2.4, 0.5, '#dfe6e4'), b(-7, 11.2, -5, 38, 0.6, 0.6, '#b9c6c6'),
            ...[-26, -19.6, -13.2, -6.8, -0.4, 6, 12].map((x) => b(x, 6.2, -5, 0.4, 10, 0.5, '#b9c6c6')),
            b(21, 7.5, -5, 14, 15, 0.6, '#e4eae8'), b(13, 5, -5, 2, 10, 0.5, '#c8554a'),
            b(-7, 13.2, -5, 38, 3.6, 0.5, '#e4eae8'),
            // nurse station
            b(-19, 2, 6, 10, 4, 2.4, '#edf1f0'), b(-19, 4.1, 6, 10.6, 0.3, 3, '#7fb0ad'), b(-23, 2, 9.6, 2.4, 4, 5, '#edf1f0'), b(-23, 4.1, 9.6, 3, 0.3, 5.6, '#7fb0ad'),
            b(-20, 5.5, 6.2, 2.8, 2, 0.3, '#262d31'), b(-20, 4.5, 6.2, 0.4, 0.6, 0.4, '#262d31'),
            // Supply trolley and stacked, colour-coded trays beside the station.
            ...[.68,1.69,2.7].map(y=>b(-12.15,y,6,3,.18,2.26,'#9bafb4')),
            ...[-1,1].flatMap(side=>[-1,1].flatMap(end=>[
                b(-12.15+side*1.35,1.76,6+end,.12,3,.12,'#63787e'),
                b(-12.15+side*1.35,.41,6+end,.38,.4,.3,'#334856'),
            ])),
            ...Array.from({length:12},(_,i)=>b(-13+(i%3)*.84,1+(i%2)*1.02,5.55+Math.floor(i/6)*.91,.73,.46,.74,i%2?'#3e928e':'#e6c46c')),
            ...Array.from({length:10},(_,i)=>b(-13+i%5*.42,3.14,5.6+Math.floor(i/5)*.8,.29,.7,.33,i%2?'#daebe6':'#5898b6')),
            // Dr Lin's desk
            b(21, 3.2, 5, 4.4, 0.35, 9, '#c9b89a'), b(22.4, 1.6, 1.4, 1.6, 3.2, 1.6, '#b9a888'), b(22.4, 1.6, 8.6, 1.6, 3.2, 1.6, '#b9a888'),
            b(22.2, 4.7, 3.6, 0.3, 2, 2.8, '#262d31'), b(22.2, 3.6, 3.6, 0.4, 0.6, 0.4, '#262d31'),
            b(20.4, 3.5, 6.6, 1.2, 0.3, 0.9, '#33393d'), b(20.6, 3.44, 5, 1.6, 0.06, 2.2, '#f7f5ee'),
            b(17.6, 1.5, 5, 2, 0.4, 2, '#5f7f8a'), b(16.7, 3, 5, 0.3, 3, 2, '#5f7f8a'),
            // light box with scans
            b(21, 7.6, -4.6, 10, 5.4, 0.3, '#39434a'),
            // waiting benches at the front
            ...[-16, -6, 8, 18].map((x) => b(x, 1.2, 19, 8, 0.4, 2, '#7f9aa0')),
            ...[-16, -6, 8, 18].map((x) => b(x, 2.4, 20, 8, 2, 0.3, '#7f9aa0')),
            // floor guide lines
            b(0, 0.22, 6, 0.5, 0.03, 38, '#c8554a'), b(-10, 0.22, 1.5, 20, 0.03, 0.5, '#4f9a8f'),
        ];
        return items;
    }, []);
    const lit = useMemo(() => [
        b(18.2, 7.6, -4.4, 3.2, 4.2, 0.1, '#cfe6f2'), b(21.8, 7.6, -4.4, 3.2, 4.2, 0.1, '#cfe6f2'),
        b(-20, 5.5, 6.38, 2.5, 1.7, 0.05, '#a9e0d0'), b(22.02, 4.7, 3.6, 0.05, 1.7, 2.5, '#bfe0f2'),
        ...[-16, 0, 16].flatMap((x) => [b(x, 17.6, 6, 8, 0.2, 1.4, '#ffffff'), b(x, 17.6, -11, 8, 0.2, 1.4, '#ffffff')]),
        b(13, 9.4, -4.7, 1.6, 0.9, 0.1, '#ff5a4a'),
    ], []);
    const scans = useMemo(() => [
        // two chest scans: dark film, pale lungs with cloudy patches
        ...[18.2, 21.8].flatMap((x) => [
            b(x, 7.6, -4.33, 2.8, 3.8, 0.05, '#1a2226'), b(x - 0.62, 7.5, -4.3, 0.9, 2.5, 0.05, '#6f8791'), b(x + 0.62, 7.5, -4.3, 0.9, 2.5, 0.05, '#6f8791'),
            b(x - 0.6, 6.9, -4.27, 0.7, 0.9, 0.05, '#c9d6da'), b(x + 0.55, 7.7, -4.27, 0.6, 0.8, 0.05, '#c9d6da'),
        ]),
        // the laboratory report
        b(25, 7.6, -4.33, 1.9, 2.7, 0.05, '#f7f5ee'),
        ...[0, 1, 2, 3, 4, 5].map((i) => b(25, 8.6 - i * 0.36, -4.29, 1.4, 0.07, 0.03, i === 3 ? '#b53a2e' : '#59626a')),
    ], []);
    return (
        <group>
            <RoomShell width={56} depth={34} height={18} floor="#8ea3a5" wall="#c3d0ce" ceiling="#dfe6e4" trim="#5f8f8c" />
            <InstancedBoxes shadow items={structure} />
            <GlowBoxes items={lit} boost={1.05} />
            <InstancedBoxes items={scans} />
            <mesh position={[25, 7.52, -4.24]}>
                <torusGeometry args={[0.95, 0.07, 8, 32]} />
                <meshBasicMaterial color="#d8281c" toneMapped={false} />
            </mesh>
            <mesh position={[-7, 6.6, -5]}>
                <boxGeometry args={[38, 8.6, 0.16]} />
                <meshStandardMaterial color="#cfe8ee" transparent opacity={0.22} roughness={0.05} metalness={0.2} />
            </mesh>
            <IsolationBeds />
            <Ward/>
            {!visiting&&<TriageLane/>}
            <WardMonitor/>
            <Sign lit={false} text="EMERGENCY · 急诊" at={[-7, 13.2, -4.62]} width={15} height={1.9} color="#b5332a" />
            <Sign lit={false} text="ISOLATION" at={[13, 11.3, -4.6]} width={5.4} height={1} color="#b5332a" />
            <Crowd spots={[
                { at: [-14, 0, -8], count: 1, spread: 0.4, facing: Math.PI }, { at: [0, 0, -9], count: 1, spread: 0.4, facing: -2.4 },
                { at: [-24, 0, 12], count: 1, spread: 0.4, facing: 1.2 },
            ]} palette={WARD_STAFF} seed={11} scale={6} />

            <pointLight position={[0, 15, 6]} intensity={39} distance={70} decay={1.4} color="#fff8ee" />
            <pointLight position={[-7, 12, -11]} intensity={50} distance={40} decay={1.4} color="#e6f4ff" />
            <hemisphereLight args={['#f4f8f8', '#8a9698', 0.42]} />
        </group>
    );
}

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

function CaseBoard() {
    const bars = useMemo(() => Array.from({ length: 8 }, (_, i) => {
        const h = 0.3 * Math.pow(1.6, i);
        return b(-4.2 + i * 1.2, 2.6 + h / 2, 0.42, 0.8, h, 0.1, '#e04a3a');
    }), []);
    return (
        <group position={[30, 0, -14]} rotation={[0, -0.7, 0]}>
            <InstancedBoxes shadow items={[b(0, 8, 0, 12, 13, 0.6, '#161b20'), b(-4.6, 1, 0, 0.6, 2, 0.6, '#2b3238'), b(4.6, 1, 0, 0.6, 2, 0.6, '#2b3238')]} />
            <GlowBoxes items={[b(0, 2.4, 0.4, 10.4, 0.08, 0.08, '#8a949c'), ...bars]} boost={1.1} />
        </group>
    );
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
    const tent = useMemo(() => [
        b(22, 3, -26, 12, 6, 9, '#f4f6f6'), b(22, 6.6, -26, 12.6, 1.4, 9.6, '#e3e9ea', [0, 0, 0]), b(22, 3, -21.4, 4, 4.6, 0.2, '#39434a'),
        b(22, 5.4, -21.3, 0.7, 2, 0.1, '#c8382e'), b(22, 5.4, -21.3, 2, 0.7, 0.1, '#c8382e'),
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
                <InstancedBoxes shadow items={tent} />
                <CaseBoard />
                <Crowd spots={[{ at: [20, 0, -18], count: 3, spread: 5, facing: 0.4 }, { at: [-8, 0, -30], count: 2, spread: 4, facing: 0.2 }]} palette={WARD_STAFF} seed={37} scale={6} />
                {open && <Crowd spots={[{ at: [40, 0, 12], count: 16, spread: 12, facing: -1.4 }, { at: [8, 0, 22], count: 14, spread: 20, facing: 2 }, { at: [-30, 0, 24], count: 10, spread: 12, facing: 1 }]} palette={TODAY_PEOPLE} seed={39} scale={6} />}
            </>}
            {autumn && <>
                <Crowd spots={[{ at: [16, 0, 1], count: 24, spread: 26, deep: .34, facing: -.5 }, { at: [-20, 0, -2], count: 16, spread: 20, deep: .4, facing: .7 }, { at: [40, 0, 14], count: 8, spread: 10, facing: -1.5 }]} palette={WINTER_COATS} seed={47} scale={6} />
                <Ambulance at={[-24, 0, -27]} heading={Math.PI} />
                <CaseBoard />
            </>}
            {empty && <>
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

// ─── The vaccine plant, December 2020 ──────────────────────────────────────

function Vials() {
    const mesh = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const count = 60;
    useFrame(({ clock }) => {
        const m = mesh.current;
        if (!m) return;
        const shift = (clock.elapsedTime * 1.4) % 1.9;
        for (let i = 0; i < count; i++) {
            const rowIndex = Math.floor(i / 2);
            dummy.position.set(-25.4 + (i % 2) * 0.9, 3.2, -11 + rowIndex * 0.95 + shift * 0.5);
            dummy.scale.set(0.34, 0.7, 0.34);
            dummy.updateMatrix();
            m.setMatrixAt(i, dummy.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
            <boxGeometry />
            <meshStandardMaterial color="#d6ecf6" emissive="#7fc8e8" emissiveIntensity={0.5} roughness={0.15} />
        </instancedMesh>
    );
}

export function VaccinePlant() {
    const { id } = useStage();
    const shipped = id === 'protect-outcome' || id === 'waive-outcome';
    const plant = useMemo(() => {
        const items: Placement[] = [
            // filling line along the left wall
            b(-25, 1.3, 3, 3.4, 2.6, 30, '#cfd6d8'), b(-25, 2.74, 3, 3, 0.3, 30, '#59646a'),
            ...[-8, 0, 8, 16].flatMap((z) => [b(-27.6, 5.2, z, 0.8, 5, 0.8, '#e8b923'), b(-26.4, 7.4, z, 3, 0.6, 0.6, '#e8b923'), b(-25.2, 6.2, z, 0.5, 2.2, 0.5, '#59646a')]),
            // gantry in front of the bioreactors
            b(0, 5.2, -9.6, 34, 0.4, 3, '#8a949a'), ...[-16, -5.4, 5.4, 16].map((x) => b(x, 2.6, -8.4, 0.4, 5.2, 0.4, '#8a949a')),
            b(0, 6.8, -8.2, 34, 0.2, 0.2, '#e8b923'),
            // deep freezers along the right wall
            ...[-12, -6, 0, 6].flatMap((z) => [b(29.6, 5, z, 4, 10, 5.4, '#f2f5f6'), b(27.56, 5, z, 0.1, 9.2, 0.16, '#9aa6ac'), b(27.5, 4, z + 1.8, 0.3, 2.4, 0.3, '#59646a')]),
            // forklift and floor markings by the dock
            b(9, 1.4, 15.6, 3.6, 2, 5.4, '#e8b923'), b(9, 3.4, 14.6, 3.2, 2.4, 2.6, '#39434a'), b(9, 4.2, 18.6, 0.3, 8, 0.3, '#39434a'), b(9, 0.8, 19.6, 2.6, 0.2, 2.6, '#59646a'),
            b(0, 0.22, 9, 0.4, 0.03, 26, '#3f7fb0'), b(10, 0.22, 10.6, 20, 0.03, 0.4, '#e8b923'),
        ];
        return items;
    }, []);
    const pallets = useMemo(() => {
        const items: Placement[] = [];
        const spots: [number, number][] = shipped ? [[17, 11]] : [[17, 11], [17, 16.4], [22.4, 13.6]];
        for (const [x, z] of spots) {
            items.push(b(x, 0.4, z, 4.6, 0.5, 4.6, '#b08a5a'));
            for (let y = 0; y < 3; y++) for (let k = 0; k < 4; k++) {
                items.push(b(x - 1.1 + (k % 2) * 2.2, 1.6 + y * 1.9, z - 1.1 + Math.floor(k / 2) * 2.2, 2.1, 1.8, 2.1, '#f4f6f6'));
                items.push(b(x - 1.1 + (k % 2) * 2.2, 1.6 + y * 1.9, z - 1.1 + Math.floor(k / 2) * 2.2, 2.14, 0.4, 2.14, '#3f7fb0'));
            }
        }
        return items;
    }, [shipped]);
    const lit = useMemo(() => [
        ...[-12, -6, 0, 6].map((z) => b(27.54, 8, z, 0.08, 0.9, 2.2, '#7fd0ff')),
        ...[-16, 0, 16].flatMap((x) => [b(x, 21.6, 8, 9, 0.2, 1.4, '#ffffff'), b(x, 21.6, -8, 9, 0.2, 1.4, '#ffffff')]),
    ], []);
    return (
        <group>
            <RoomShell width={64} depth={40} height={22} floor="#7f9199" wall="#bfcbcd" ceiling="#dfe6e4" trim="#2f6f9c" />
            <InstancedBoxes shadow metal={0.15} items={plant} />
            <FreightBays shipped={shipped} shared={id==="waive-outcome"}/>
            <InstancedBoxes key={pallets.length} shadow items={pallets} />
            <GlowBoxes items={lit} boost={1.05} />
            <Vials />
            <mesh position={[-25, 4.3, 3]}>
                <boxGeometry args={[3.2, 2.8, 30]} />
                <meshStandardMaterial color="#cfe8ee" transparent opacity={0.2} roughness={0.05} metalness={0.2} />
            </mesh>
            {[-11, 0, 11].map((x) => (
                <group key={x} position={[x, 0, -15]}>
                    <mesh castShadow position={[0, 8, 0]}><cylinderGeometry args={[3.6, 3.6, 11, 28]} /><meshStandardMaterial color="#aab4ba" metalness={0.6} roughness={0.42} /></mesh>
                    <mesh position={[0, 14.2, 0]}><sphereGeometry args={[3.6, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#aab4ba" metalness={0.6} roughness={0.42} /></mesh>
                    <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[1.2, 3.6, 2.2, 28]} /><meshStandardMaterial color="#aab4b8" metalness={0.7} roughness={0.3} /></mesh>
                    <mesh position={[0, 8, 3.62]}><boxGeometry args={[1.4, 2, 0.12]} /><meshBasicMaterial color="#59c8a0" toneMapped={false} /></mesh>
                </group>
            ))}
            <Sign lit={false} text="−70 °C" at={[27.5, 11.2, -3]} rotation={[0, -Math.PI / 2, 0]} width={8} height={1.6} color="#2f6f9c" />
            <Crowd spots={[{ at: [-21, 0, -4], count: 1, spread: 0.3, facing: -Math.PI / 2 }, { at: [-21, 0, 12], count: 1, spread: 0.3, facing: -Math.PI / 2 }, { at: [-6, 0, -5], count: 1, spread: 0.3, facing: Math.PI }, { at: [24, 0, 4], count: 1, spread: 0.3, facing: Math.PI / 2 }]} palette={['#f4f6f6', '#e9efee']} seed={51} scale={6} />
            <pointLight position={[0, 18, 8]} intensity={80} distance={80} decay={1.4} color="#fff8ee" />
            <hemisphereLight args={['#f4f8f8', '#8a9698', 0.42]} />
        </group>
    );
}
