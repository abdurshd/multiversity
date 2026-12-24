import { MushroomCloud } from './coldwar/Blast';
import { Chairs, Table, type Place } from './Furniture';
import { Bookcase, Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from './Rooms';
import { herringbone, rug } from './floors';
import { buildDoors, buildFireplace } from './joinery';
import { Model } from './Model';
import { Wood, type Planted } from '../look/Wood';
import { BriefingFiles } from './places/BriefingFiles';
import { Apron } from './places/Apron';
/* Cold War worlds: Berlin (Tempelhof airlift 1948, the autobahn checkpoint, the Wall in 1989),
   the Cabinet Room in October 1962 (and a Kremlin study for the détente), the quarantine line
   in the Caribbean, the Cuban missile coast, and Höfði House in Reykjavik (1986). */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import { Flag } from './civilwar';
import { Grove, Surface } from './greatwar/scenery';
import { PeriodFigure } from './greatwar/people';
import { TankProp } from './ww2';
import { Mood } from '../look/Mood';
import { Sea } from '../look/Sea';
import { ShipMotion, Wake } from './ww2/naval';
import { FleetShip, RampBoat } from './korea/harbor';
import { MountainChain } from './korea/scenery';
import { groundNoise, pavingTexture, softSprite } from './textures';
import { mulberry32 } from './parts';
import { townsfolk } from '../people/casting';
import { Painting } from './modern/Painting';
import { b, Column, Crowd, InstancedBoxes, Lamps, SmokeColumn, TextPlate, useStage, windowGrid } from './modern/kit';
import { BriefingBoard, Freighter, MissileLauncher, Palms, Sedan, Skymaster, Submarine, Truck } from './coldwar/props';

const civilians = ['#3d3a36', '#58504a', '#6b5d4c', '#2f3338', '#7a6f5f', '#4a4e44'];
const sovietGreen = '#56603e';

function SovietTank({ at, heading = 0 }: { at: Vec3; heading?: number }) {
    return <group position={at} rotation={[0, heading, 0]} scale={2.6}><TankProp position={[0, 0, 0]} color={sovietGreen} helmet="kepi" /></group>;
}

// ─── Berlin ────────────────────────────────────────────────────────────────

/** Tempelhof's curved terminal with its cantilevered hangar roof. */
function Tempelhof({ soviet }: { soviet: boolean }) {
    const items = useMemo(() => {
        const out = [];
        const cx = 0, cz = 70, r = 120;
        for (let i = -6; i <= 6; i++) {
            const a = i * 0.085;
            const x = cx + Math.sin(a) * r, z = cz - Math.cos(a) * r;
            out.push(b(x, 8, z, 10.4, 16, 14, '#cfc6b2', [0, -a, 0]));
            out.push(b(x + Math.sin(a) * 9, 15.4, z + Math.cos(a) * 9, 10.6, 0.8, 8, '#9e9686', [0, -a, 0]));
            out.push(b(x + Math.sin(a) * 7.1, 6.5, z + Math.cos(a) * 7.1, 9.6, 9, 0.2, '#3f4a50', [0, -a, 0]));
            out.push(b(x + Math.sin(a) * 12.5 + Math.cos(a) * 5.2, 7.7, z + Math.cos(a) * 12.5 - Math.sin(a) * 5.2, 0.5, 15.4, 0.5, '#8c8576', [0, -a, 0]));
            for (let row = 0; row < 3; row++) out.push(b(x + Math.sin(a) * 7.05, 11.2 + row * 1.4 - 4.2, z + Math.cos(a) * 7.05, 9.6, 0.3, 0.1, '#a8a191', [0, -a, 0]));
        }
        out.push(b(0, 12, -58, 34, 24, 18, '#d8cfba'), b(0, 24.6, -58, 35, 1.2, 19, '#a69e8c'));
        return out;
    }, []);
    const facade = useMemo(() => windowGrid({ axis: 'z', plane: -48.9, facing: 1, from: -14, to: 14, cols: 7, rows: 3, y0: 12, rowGap: 4, w: 2.4, h: 2.6, glass: '#3c4850', frame: '#aea590' }), []);
    return (
        <group>
            <InstancedBoxes shadow items={[...items, ...facade]} />
            <TextPlate text="BERLIN-TEMPELHOF" at={[0, 22, -48.8]} width={26} height={2.2} color="#2b2a27" />
            {soviet
                ? [-12, 0, 12].map((x) => <Flag key={x} position={[x, 25.2, -54]} kind="ussr" height={8} size={1.4} />)
                : [-10, 10].map((x, i) => <Flag key={x} position={[x, 25.2, -54]} kind={i ? 'uk' : 'us'} height={8} size={1.3} />)}
        </group>
    );
}

function Rubble({ at, seed }: { at: Vec3; seed: number }) {
    const items = useMemo(() => {
        const random = mulberry32(seed);
        const out = [];
        for (let i = 0; i < 40; i++) {
            const a = random() * Math.PI * 2, d = random() * 9;
            out.push(b(at[0] + Math.cos(a) * d, 0.4 + random() * 1.4 * (1 - d / 10), at[2] + Math.sin(a) * d, 1 + random() * 2.6, 0.8 + random() * 1.2, 1 + random() * 2, random() > 0.5 ? '#8e6f5a' : '#a19480', [random(), random() * 3, random()]));
        }
        // a burnt-out facade with empty windows
        out.push(b(at[0] - 2, 9, at[2] - 9, 18, 18, 1.6, '#8a7d6c'));
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out.push(b(at[0] - 8 + c * 4, 4 + r * 5, at[2] - 8.1, 2, 2.8, 0.2, '#1f1d1b'));
        out.push(b(at[0] + 6, 21, at[2] - 9, 6, 6, 1.6, '#8a7d6c'), b(at[0] - 9, 20, at[2] - 9, 4, 4, 1.6, '#8a7d6c'));
        return out;
    }, [at, seed]);
    return <InstancedBoxes shadow items={items} />;
}

/** Little candy parachutes dropping towards the children by the fence. */
function CandyDrop({ center }: { center: Vec3 }) {
    const group = useRef<THREE.Group>(null);
    const seeds = useMemo(() => Array.from({ length: 12 }, (_, i) => ({ x: (i % 4 - 1.5) * 4, z: (Math.floor(i / 4) - 1) * 3, p: i * 0.37 })), []);
    useFrame(({ clock }) => {
        group.current?.children.forEach((c, i) => {
            const s = seeds[i];
            const t = ((clock.elapsedTime * 0.12 + s.p) % 1);
            c.position.set(center[0] + s.x + Math.sin(clock.elapsedTime + i) * 0.8, center[1] + 30 - t * 28, center[2] + s.z);
            c.rotation.y = clock.elapsedTime * 0.6 + i;
        });
    });
    return (
        <group ref={group}>
            {seeds.map((_, i) => (
                <group key={i} scale={0.6}>
                    <mesh position={[0, 1.2, 0]} scale={[1, 0.5, 1]}>
                        <sphereGeometry args={[1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
                        <meshStandardMaterial color={i % 3 ? '#f4f1ea' : '#e8d9b0'} side={THREE.DoubleSide} />
                    </mesh>
                    <mesh><boxGeometry args={[0.4, 0.4, 0.4]} /><meshStandardMaterial color="#9a5a3a" /></mesh>
                </group>
            ))}
        </group>
    );
}

function Airfield({ soviet, busy }: { soviet: boolean; busy: boolean }) {
    const fence = useMemo(() => [
        ...Array.from({ length: 16 }, (_, i) => b(12 + i * 2.2, 1.6, 14, 0.15, 3.2, 0.15, '#5a5c58')),
        b(28.5, 3, 14, 33, 0.1, 0.1, '#6a6c68'), b(28.5, 1.6, 14, 33, 0.1, 0.1, '#6a6c68'),
        b(28.5, 1.6, 14, 33, 3, 0.04, '#7c7e7a'),
    ], []);
    const sacks = useMemo(() => Array.from({ length: 30 }, (_, i) => b(-8 + (i % 6) * 1.5, 0.5 + Math.floor(i / 18) * 0.9, -4 + Math.floor((i % 18) / 6) * 1.4, 1.3, 0.8, 1.1, '#e3dccb')), []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.05, -10]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[240, 150]} />
                <meshStandardMaterial map={pavingTexture([20, 14])} color="#a29d90" roughness={0.95} />
            </mesh>
            <Surface at={[0, 0.08, 34]} size={[240, 18]} kind="gravel" tile={8} />
            <Tempelhof soviet={soviet} />
            {!soviet && <Apron/>}
            {!soviet && <>
                <Skymaster at={[-24, 0, -18]} heading={0.15} />
                <Skymaster at={[-70, 0, -24]} heading={0.35} />
                <Skymaster at={[46, 0, -28]} heading={Math.PI - 0.3} />
                <Truck at={[-6, 0, -10]} heading={Math.PI / 2} />
                <Truck at={[-12, 0, 6]} heading={0.4} />
                <InstancedBoxes shadow items={sacks} />
                <InstancedBoxes items={fence} />

                <CandyDrop center={[26, 2, 10]} />
                <Skymaster at={[0, 22, -18]} fly={{ period: 16, phase: 0, from: 240, to: -260, high: 46 }} />
                {busy && <>
                    <Skymaster at={[0, 27, -34]} fly={{ period: 16, phase: 0.45, from: 240, to: -260, high: 46 }} />
                    <Skymaster at={[0, 70, 40]} fly={{ period: 22, phase: 0.2, from: 260, to: -260, high: 0 }} />
                </>}
            </>}
            {soviet && <>
                <SovietTank at={[-20, 0, -18]} heading={0.3} />
                <SovietTank at={[22, 0, -14]} heading={-0.4} />
                <Crowd spots={[{ at: [0, 0, -28], count: 26, spread: 10, facing: 0 }]} palette={[sovietGreen, '#5f6745']} seed={31} />
                <Flag position={[0, 0, -10]} kind="ussr" height={14} size={1.8} />
            </>}
            <Rubble at={[-47, 0, 18]} seed={4} />
            <Rubble at={[-62, 0, 26]} seed={9} />
            <Crowd spots={[{ at: [-32, 0, 22], count: 10, spread: 6, facing: 0.6 }]} palette={['#5d5248', '#6b6255', '#4d4840']} scale={2.6} seed={27} />
            {/* the operations table behind the president */}
            <InstancedBoxes shadow items={[
                b(0, 1.7, -40, 14, 0.4, 6, '#5a4634'), ...[-6, 6].flatMap((x) => [b(x, 0.8, -42.4, 0.4, 1.6, 0.4, '#3b2e22'), b(x, 0.8, -37.6, 0.4, 1.6, 0.4, '#3b2e22')]),
                b(-2, 2, -40, 4, 0.05, 3, '#e8e2d2'), b(3, 2, -39.5, 3, 0.05, 2, '#d7cfb8'),
                b(0, 6, -44, 16, 8, 0.4, '#2e3a36'),
                ...Array.from({ length: 6 }, (_, i) => b(-6.5 + i * 2.6, 6, -43.7, 0.12, 7, 0.05, '#e6e2d6')),
            ]} />
            <Lamps points={[[-40, 0, 0], [40, 0, 0], [-40, 0, 30], [40, 0, 30]]} height={9} />
        </group>
    );
}

function Autobahn({ through }: { through: boolean }) {
    const grass = useMemo(() => groundNoise('#6f7c50', [30, 30]), []);
    const dashes = useMemo(() => Array.from({ length: 30 }, (_, i) => b(0, 0.12, 110 - i * 8, 0.5, 0.05, 3.6, '#e8e4d8')), []);
    const pines = useMemo<Vec3[]>(() => {
        const random = mulberry32(48);
        return Array.from({ length: 60 }, () => [(random() > 0.5 ? 1 : -1) * (34 + random() * 60), 0, -120 + random() * 240]);
    }, []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[400, 400]} />
                <meshStandardMaterial map={grass} color="#7c8a5a" roughness={1} />
            </mesh>
            <mesh receiveShadow position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[24, 260]} />
                <meshStandardMaterial color="#4e4f4c" roughness={0.95} />
            </mesh>
            <InstancedBoxes items={dashes} />
            <Grove positions={pines} style="forest" seed={52} />
            {/* the Soviet control point */}
            <InstancedBoxes shadow items={[
                b(-16, 3, -64, 6, 6, 6, '#c9c2a6'), b(-16, 6.3, -64, 7, 0.6, 7, '#7a2a24'),
                b(16, 3, -64, 6, 6, 6, '#c9c2a6'), b(16, 6.3, -64, 7, 0.6, 7, '#7a2a24'),
                b(-13, 0.8, -60, 1, 1.6, 1, '#d8d4c8'), b(13, 0.8, -60, 1, 1.6, 1, '#d8d4c8'),
                ...(through ? [b(-13, 4, -60, 0.4, 7, 0.4, '#d8d4c8', [0, 0, 0])] : [b(0, 1.5, -60, 26, 0.5, 0.5, '#c63a2c')]),
            ]} />
            {!through && Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-10 + i * 4, 1.51, -59.7]}><boxGeometry args={[2, 0.52, 0.06]} /><meshStandardMaterial color="#f0ece2" /></mesh>)}
            <Flag position={[-22, 0, -66]} kind="ussr" height={12} size={1.4} />
            <TextPlate text="KONTROLLPUNKT · КПП" at={[0, 8, -66]} width={20} height={2.2} color="#f0ece2" background="#2f3a2e" />
            <InstancedBoxes items={[b(-9, 4, -66, 0.4, 8, 0.4, '#3a3d3a'), b(9, 4, -66, 0.4, 8, 0.4, '#3a3d3a')]} />
            {through ? <>
                <SovietTank at={[-34, 0, -56]} heading={0.8} />
                <SovietTank at={[36, 0, -50]} heading={-0.8} />
                {Array.from({ length: 5 }, (_, i) => <Truck key={i} at={[i % 2 ? 4 : -4, 0, 50 - i * 18]} heading={Math.PI} drive={{ speed: 7, span: 110 }} />)}
            </> : <>
                <SovietTank at={[-22, 0, -76]} heading={0.2} />
                <SovietTank at={[22, 0, -78]} heading={-0.2} />
                {Array.from({ length: 4 }, (_, i) => <Truck key={i} at={[i % 2 ? 4 : -4, 0, 74 + i * 12]} heading={Math.PI} />)}
            </>}
        </group>
    );
}

function BrandenburgGate() {
    const parts = useMemo(() => {
        const out = [b(0, 1, -82, 74, 2, 16, '#c9bc9c')];
        out.push(b(0, 31, -82, 74, 6, 15, '#d6c9a8'), b(0, 34.6, -82, 76, 1.2, 16, '#c0b393'), b(0, 37.5, -82, 40, 5, 12, '#d6c9a8'));
        out.push(b(0, 41.8, -82, 10, 3.6, 5, '#4e6e5a'));
        for (const x of [-34, 34]) out.push(b(x, 14, -82, 10, 28, 18, '#cfc2a1'));
        return out;
    }, []);
    return (
        <group>
            <InstancedBoxes shadow items={parts} />
            {[-25, -15, -5, 5, 15, 25].flatMap((x) => [-86, -78].map((z) => (
                <mesh key={`${x}${z}`} castShadow position={[x, 15, z]}>
                    <cylinderGeometry args={[1.6, 1.8, 26, 14]} />
                    <meshStandardMaterial color="#ddd1b2" roughness={0.8} />
                </mesh>
            )))}
            {/* quadriga: four horses and the chariot, in weathered copper */}
            <InstancedBoxes items={[-3.6, -1.2, 1.2, 3.6].flatMap((x) => [b(x, 45.2, -80, 1.2, 2.4, 4.4, '#4e6e5a'), b(x, 47, -78, 0.9, 2, 1, '#4e6e5a')])} />
        </group>
    );
}

/** The Berlin Wall on 9 November 1989, with people climbing on it. */
function WallNight() {
    const wall = useMemo(() => {
        const random = mulberry32(19);
        const graffiti = ['#d9433a', '#3a7bd9', '#f2c84a', '#4ab06a', '#e07ad0', '#ffffff'];
        const out = [];
        for (let i = 0; i < 34; i++) {
            const x = -132 + i * 8;
            const broken = Math.abs(x + 4) < 9;
            if (broken) continue;
            out.push(b(x, 4, -46, 7.8, 8, 1.2, '#cfcbc0'));
            for (let g = 0; g < 3; g++) out.push(b(x - 3 + random() * 6, 1.5 + random() * 5, -45.35, 1 + random() * 3, 0.6 + random() * 2, 0.06, graffiti[Math.floor(random() * graffiti.length)]));
        }
        return out;
    }, []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.05, -20]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[260, 180]} />
                <meshStandardMaterial map={pavingTexture([22, 16])} color="#8f8a80" roughness={0.95} />
            </mesh>
            <InstancedBoxes shadow items={wall} />
            {Array.from({ length: 33 }, (_, i) => -132 + i * 8).filter((x) => Math.abs(x + 4) >= 9).map((x) => (
                <mesh key={x} position={[x, 8.2, -46]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.8, 0.8, 8, 10]} />
                    <meshStandardMaterial color="#d6d2c8" />
                </mesh>
            ))}
            <BrandenburgGate />
            <Crowd spots={[{ at: [-40, 8.9, -46], count: 22, spread: 26, facing: 0 }, { at: [40, 8.9, -46], count: 22, spread: 26, facing: 0 }]} palette={civilians} scale={3.4} seed={41} />
            <Crowd spots={[{ at: [-30, 0, -26], count: 40, spread: 26, facing: Math.PI }, { at: [30, 0, -24], count: 40, spread: 26, facing: Math.PI }, { at: [0, 0, -36], count: 24, spread: 10, facing: 0 }]} palette={civilians} seed={43} />
            <Lamps points={[[-50, 0, -10], [50, 0, -10], [-20, 0, 10], [20, 0, 10]]} height={10} lit />
            <Flag position={[-14, 8.6, -46]} kind="weimar" height={6} size={1.1} />
        </group>
    );
}

export function Berlin1948() {
    const { id, ending } = useStage();
    if (id === 'wall-falls' || ending === 'wall-falls') return <WallNight />;
    if (id === 'convoy-battle' || id === 'convoy-through') return <Autobahn through={id === 'convoy-through'} />;
    const soviet = id === 'berlin-lost' || (ending?.startsWith('soviet-victory') ?? false);
    return (
        <group>
            <Airfield soviet={soviet} busy={id === 'airlift' || id === 'intro'} />
            <hemisphereLight args={['#e2e6ea', '#5e5c52', 0.45]} />
        </group>
    );
}

// ─── Washington: the Cabinet Room (and a Kremlin study) ───────────────────

const PAPERS = [
    ...[-10, -2, 6].map((x, i) => b(x + i, 3.36, -1 + (i % 2 ? 1.6 : -1.6), 1.6, 0.05, 2.2, '#efe9db')),
    b(4, 3.36, -0.6, 2.2, 0.05, 1.4, '#d8c7a2'), b(-5, 3.42, 0.8, 1.2, 0.16, 0.9, '#3a4e6a'),
];
const COUNCIL: Place[] = [-12, -8, -4, 0, 6, 10].flatMap(x => [{ at: [x, 0, 3.5], turn: Math.PI }, { at: [x, 0, -5.5] }] as Place[]);

function ConferenceTable({ cloth }: { cloth?: string }) {
    return (
        <group>
            <Table at={[0, 0, -1]} long={28} deep={8.4} high={3.3} legs="pedestal" wood="#4e2f20" inset={cloth} scale={4.3} />
            <Chairs style="leather" cloth="#3a2a22" frame="#2c1d15" scale={4} places={COUNCIL} />
            <InstancedBoxes items={PAPERS} />
        </group>
    );
}

const CABINET_WINDOWS: Opening[] = [-14, 0, 14].map(at => ({ at, y: 2, w: 6, h: 11.4 }));
const usCabinet = (): RoomLook => ({ wall: '#e8e0cb', ceiling: '#f1ecdf', trim: '#f5f1e6', floor: herringbone('#8a6240'), polish: .34, panels: 'full' });
const kremlinStudy = (): RoomLook => ({ wall: '#dccf9f', ceiling: '#efe8d3', trim: '#f0e9d6', floor: herringbone('#74492c'), polish: .26, panels: 'full', dado: '#55704f' });
const GARDEN: Planted[] = [[-34, -58, 17], [-17, -74, 21], [4, -66, 18], [19, -52, 14], [33, -70, 22], [-52, -80, 24], [52, -84, 24], [-3, -96, 25]].map(([x, z, tall], i) => ({ at: [x, 0, z], tall, species: i % 3 ? 'oak' : 'linden', leaf: i % 2 ? '#a8803a' : undefined }));

/** What can be seen from the windows: the colonnade and Rose Garden, or the Kremlin's own wall. */
function Outlook({ kremlin }: { kremlin: boolean }) {
    const items = useMemo(() => kremlin ? [
        b(0, 7, -96, 220, 14, 4, '#8a3f30'), b(0, 14.4, -95.6, 220, .8, 5, '#d9cbb0'),
        ...Array.from({ length: 44 }, (_, i) => b(-107 + i * 5, 16.4, -96, 2.6, 4, 2.4, '#93463a')),
    ] : [
        b(0, .3, -23, 90, .5, 8, '#c9bfae'), b(0, 16.4, -26.4, 90, 2.2, 2, '#efece3'), b(0, 17.6, -23, 90, .6, 9, '#e5e0d4'),
        ...[-40, -20, 0, 20, 40].flatMap(x => [b(x + x * .3, 1.2, -44, 17, 2.4, 2.2, '#3f5a34'), b(x, .8, -36, 14, 1.6, 1.2, '#4a663b')]),
    ], [kremlin]);
    return <>
        <InstancedBoxes shadow items={items} />
        {!kremlin && [-35, -21, -7, 7, 21, 35].map(x => <Column key={x} at={[x, .5, -26.4]} height={15} radius={.95} color="#f3f0e8" />)}
        <Wood trees={GARDEN} shadow />
    </>;
}

function CabinetRoom({ kremlin }: { kremlin: boolean }) {
    const look = useMemo(() => kremlin ? kremlinStudy() : usCabinet(), [kremlin]);
    return (
        <group>
            <Room width={48} depth={36} height={17} look={look} back={CABINET_WINDOWS} />
            <Outlook kremlin={kremlin} />
            {CABINET_WINDOWS.map(({ at, y, w, h }) => <group key={at}>
                <Sash at={[at, y, -18]} w={w} h={h} cols={3} rows={kremlin ? 4 : 6} />
                <Drapes at={[at, y - 1, -17.7]} w={w} h={h + 1} cloth={kremlin ? '#7d2822' : '#4c6b4b'} />
            </group>)}
            <Rug at={[0, .18, -1]} w={38} d={22} pattern={kremlin ? rug('#7a2a24', '#2f3b34', '#d6b878') : rug('#4b5f4c', '#c9b582', '#e0d3a8', true)} />
            <Model build={buildFireplace} position={[-24, .2, 6]} rotation={[0, Math.PI / 2, 0]} scale={4.8} roughness={.4} metalness={.05} grain="none" />
            <Model build={whiteDoors} position={[24, .2, 8]} rotation={[0, -Math.PI / 2, 0]} scale={4.6} roughness={.5} metalness={.05} grain="none" />
            <Painting at={[-23.6, 11.6, 6]} size={[7.6, 4.8]} turn={Math.PI / 2} seed={3} />
            {!kremlin && <Painting at={[23.6, 9.4, -5]} size={[8, 5]} turn={-Math.PI / 2} seed={8} />}
            <ConferenceTable cloth={kremlin ? '#3e6248' : undefined} />
            {kremlin
                ? <>
                    <Flag position={[-7, 0, -16]} kind="ussr" height={10} size={1.1} />
                    <Chandelier at={[0, 17, -3]} scale={4.4} />
                    <Bookcase at={[23, .2, -9]} turn={-Math.PI / 2} w={9} h={11.5} wood="#5b3a26" seed={5} />
                </>
                : <>
                    <Flag position={[-7, 0, -16]} kind="us-1960" height={10} size={1.1} />
                    <BriefingBoard at={[-14, 0, -12]} heading={0.45} kind="photos" />
                    <BriefingFiles />
                    <BriefingBoard at={[14, 0, -12]} heading={-0.45} kind="range" />
                    <PeriodFigure at={[-8, 0, 3]} wardrobe="soldier" coat="#4a5a3a" facing={Math.PI} scale={4.5} pose="seated" />
                    <PeriodFigure at={[-12, 0, 3]} wardrobe="soldier" coat="#2c3a52" facing={Math.PI} scale={4.5} pose="seated" />
                    <PeriodFigure at={[6, 0, 3]} wardrobe="diplomat" coat="#2f3338" facing={Math.PI} scale={4.5} pose="seated" />
                    <PeriodFigure at={[10, 0, -5]} wardrobe="diplomat" coat="#3a3d42" facing={0} scale={4.5} pose="seated" />
                </>}
            <pointLight position={[0, 13, 4]} intensity={90} distance={46} color="#ffe6c0" />
            <hemisphereLight args={['#fff4e2', '#6a553f', 0.6]} />
        </group>
    );
}
const whiteDoors = () => buildDoors('#f1ece0');

export function WhiteHouse1962() {
    const { id } = useStage();
    return <CabinetRoom kremlin={id === 'detente'} />;
}

// ─── The quarantine line ───────────────────────────────────────────────────

/** Columns of white water where the depth charges go off, one after another. */
function DepthCharges({ at }: { at: Vec3 }) {
    const group = useRef<THREE.Group>(null);
    const drops = useMemo(() => {
        const random = mulberry32(27);
        return Array.from({ length: 66 }, (_, i) => ({
            burst: i % 3, side: (random() - .5) * 2, deep: (random() - .5) * 2, tall: .35 + random() * .65, wide: 1.6 + random() * 2.6,
            material: new THREE.SpriteMaterial({ map: softSprite(), color: '#eef5f6', transparent: true, depthWrite: false, opacity: 0, rotation: random() * 6 }),
        }));
    }, []);
    useEffect(() => () => drops.forEach(({ material }) => material.dispose()), [drops]);
    useFrame(({ clock }) => {
        group.current?.children.forEach((sprite, i) => {
            const { burst, side, deep, tall, wide, material } = drops[i];
            const t = ((clock.elapsedTime * .22 + burst / 3) % 1) * 2.6, rise = Math.min(1, t);
            const height = Math.max(0, 4 * t * (1.25 - t)) * 9 * tall;
            sprite.position.set((burst - 1) * 14 + side * (1.2 + t * 3), height, (burst % 2) * 9 + deep * (1.2 + t * 3));
            sprite.scale.setScalar(wide * (.7 + t * 1.5));
            material.opacity = rise * Math.max(0, 1 - t / 1.5) * .85;
        });
    });
    return <group ref={group} position={at}>{drops.map(({ material }) => <sprite key={material.uuid} material={material} />)}</group>;
}

export function Caribbean1962() {
    const { id, ending } = useStage();
    const showdown = id === 'quarantine';
    return (
        <group>
            <Sea color="#1f5a78" y={0.2} z={-200} size={1400} depth={900} />
            <ShipMotion position={[-34, 0, -24]} rotation={0.9}><FleetShip at={[0, 0, 0]} size={0.8} /></ShipMotion>
            <ShipMotion position={[44, 0, -64]} rotation={-0.6}><FleetShip at={[0, 0, 0]} size={0.8} /></ShipMotion>
            <ShipMotion position={[-90, 0, -110]} rotation={1.3}><FleetShip at={[0, 0, 0]} size={0.8} /></ShipMotion>
            <ShipMotion position={[16, 0, -130]} rotation={Math.PI} speed={showdown ? 3 : 0} turn={showdown ? 2.4 : 0} travel={60}>
                <group scale={0.8}><Freighter /></group>
            </ShipMotion>
            <ShipMotion position={[90, 0, -190]} rotation={Math.PI + 0.3} speed={showdown ? 2.4 : 0} turn={showdown ? 2.6 : 0} travel={60}>
                <group scale={0.8}><Freighter /></group>
            </ShipMotion>
            <Wake position={[-34, 0.3, -24]} length={60} width={8} angle={0.9} />
            {(showdown || ending === 'scarred-peace') && <>
                <ShipMotion position={[8, -0.6, -24]} rotation={-0.4}><Submarine /></ShipMotion>
                <DepthCharges at={[8, 0.3, -48]} />
            </>}
            <hemisphereLight args={['#e6f0f6', '#1e4a60', 0.5]} />
        </group>
    );
}

// ─── Cuba ──────────────────────────────────────────────────────────────────

export function Cuba1962() {
    const { id, ending } = useStage();
    const exchange = id === 'exchange' || ending === 'nuclear-war';
    const battle = id === 'cuba-battle';
    const beaten = id === 'invasion-fails' || ending === 'soviet-victory-cuba';
    const palms = useMemo<Vec3[]>(() => {
        const random = mulberry32(61);
        return [
            ...Array.from({ length: 22 }, (): Vec3 => [-120 + random() * 240, 0, 22 + random() * 10]).filter(([x]) => x < -24 || x > 60),
            ...Array.from({ length: 16 }, (): Vec3 => [(random() > 0.5 ? 1 : -1) * (50 + random() * 60), 0, -80 + random() * 90]),
        ];
    }, []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.06, 58]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[320, 66]} />
                <meshStandardMaterial color="#e2cf9c" roughness={1} />
            </mesh>
            <Sea color="#2a7a9a" y={0.15} z={240} size={900} depth={400} shore />
            <MountainChain centers={[[-140, -200, 70, 40, 34], [-30, -230, 90, 50, 44], [110, -210, 80, 45, 38], [200, -170, 60, 40, 26]]} seed={67} />
            <Palms spots={palms} />
            {battle && <>
                {[-57,-36,-13,14,39,62].map((x,i) =>
                    <RampBoat key={x} at={[x,.27,84+i%2*4]} turn={i % 2 ? .13 : -.09} phase={i} run={4}/>)}
                <FleetShip at={[-102,.32,137]} turn={1.21} size={.89}/>
                <SmokeColumn at={[-34,.1,33]} height={21}/>
                <SmokeColumn at={[40,.1,-38]} height={28}/>
            </>}
            {/* the missile site */}
            {[-36, -12, 12, 36].map((x, i) => <MissileLauncher key={x} at={[x, 0, -72]} raised={i === 1 || i === 2} />)}
            <InstancedBoxes shadow items={[
                ...[-54, 54].map((x) => b(x, 2.4, -66, 12, 4.8, 8, '#6a7050')),
                ...[-54, 54].map((x) => b(x, 5, -66, 12.4, 0.4, 8.4, '#5a6044', [0, 0, x > 0 ? 0.3 : -0.3])),
                b(0, 7.5, -86, 70, 0.3, 26, '#4f5a3a'),
                ...[-34, 0, 34].flatMap((x) => [b(x, 3.7, -74, 0.4, 7.4, 0.4, '#5a4a36'), b(x, 3.7, -98, 0.4, 7.4, 0.4, '#5a4a36')]),
            ]} />
            <Truck at={[-24, 0, -50]} heading={0.5} color="#5c6448" />
            <Truck at={[24, 0, -48]} heading={-0.4} color="#5c6448" />
            {!battle && <Flag position={[14, 0, -16]} kind="cuba" height={13} size={1.4} />}
            {!battle && !exchange && <Crowd spots={[{ at: [-6, 0, -30], count: 16, spread: 12, facing: 0 }]} palette={['#6c7148', '#5f6745', '#7a7a54']} seed={71} />}
            {beaten && <>
                <TankProp position={[-18, 0, 44]} rotation={0.4} wrecked />
                <TankProp position={[22, 0, 50]} rotation={-0.8} wrecked />
                <SmokeColumn at={[-18, 0, 44]} height={30} />
                <SmokeColumn at={[22, 0, 50]} height={26} />
                <Flag position={[0, 0, 30]} kind="cuba" height={12} size={1.3} />
            </>}
            {exchange && <>
                <Mood top="#3a2f3c" horizon="#b8764c" sun="#ffb27a" cover={.62} />
                <MushroomCloud at={[-120, 0, -520]} size={1.4} />
                <MushroomCloud at={[160, 0, -620]} size={1.1} delay={3} />
                <MushroomCloud at={[30, 0, -760]} size={1.6} delay={6} />
                <MushroomCloud at={[-300, 0, -700]} size={1.2} delay={8} />
            </>}
            <hemisphereLight args={exchange ? ['#d9a07a', '#3a2a20', 0.45] : ['#eef4e6', '#5a6a3a', 0.45]} />
        </group>
    );
}

// ─── Reykjavik, Höfði House ───────────────────────────────────────────────

const OFFICIALS = ['suit-man', 'suit-broad', 'suit-elder'];

function Hofdi() {
    const parts = useMemo(() => {
        const out = [b(0, 5, 0, 24, 10, 13, '#f4f2ec'), b(0, 0.4, 0, 25, 0.8, 14, '#7c7a74')];
        out.push(b(0, 10.3, 0, 25, 0.6, 14, '#dad7cf'));
        out.push(b(-14, 4, 2, 6, 8, 8, '#f4f2ec'), b(0, 2.2, 7.8, 5, 4.4, 3, '#f4f2ec'), b(0, 4.6, 8, 5.6, 0.4, 3.6, '#4c5258'));
        out.push(b(0, 2, 9.35, 1.9, 3.6, 0.12, '#4d3a2c'), b(-1.15, 2, 9.34, 0.2, 3.9, 0.2, '#ffffff'), b(1.15, 2, 9.34, 0.2, 3.9, 0.2, '#ffffff'), b(0, 4, 9.34, 2.5, 0.2, 0.2, '#ffffff'));
        for (const x of [-11.9, 11.9]) out.push(b(x, 5, 6.55, 0.4, 10, 0.3, '#ffffff'));
        out.push(b(0, 5.35, 6.55, 24, 0.3, 0.3, '#ffffff'));
        out.push(...windowGrid({ axis: 'z', plane: 6.5, facing: 1, from: -10, to: 10, cols: 6, rows: 2, y0: 3.4, rowGap: 4, w: 1.8, h: 2.6, glass: '#3e4a52', frame: '#ffffff' }).filter((w) => Math.abs(w.at[0]) > 2.6 || w.at[1] > 5));
        return out;
    }, []);
    return (
        <group position={[-14, 0, -30]}>
            <InstancedBoxes shadow items={parts} />
            {[-1, 1].map((s) => (
                <mesh key={s} castShadow position={[0, 13.2, s * 3.4]} rotation={[s * 0.62, 0, 0]}>
                    <boxGeometry args={[25.4, 0.5, 8.6]} />
                    <meshStandardMaterial color="#3e464e" roughness={0.7} />
                </mesh>
            ))}
            <InstancedBoxes shadow items={[b(6, 17, 0, 1.4, 4, 1.4, '#f4f2ec'), b(-6, 17, 0, 1.4, 4, 1.4, '#f4f2ec')]} />
        </group>
    );
}

export function Reykjavik1986() {
    const { id, ending } = useStage();
    const triumph = id === 'new-dawn' || ending === 'coexistence';
    const grass = useMemo(() => groundNoise('#a3a77f', [12, 10]), []);
    const rocks = useMemo(() => {
        const random = mulberry32(83);
        return Array.from({ length: 50 }, () => b(-130 + random() * 260, 0.6, -62 + random() * 6, 2 + random() * 4, 1 + random() * 2, 2 + random() * 3, random() > 0.5 ? '#3c3d3c' : '#4c4a46', [0, random() * 3, 0]));
    }, []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[280, 130]} />
                <meshStandardMaterial map={grass} color="#ffffff" roughness={1} userData={{ grain: 'ground' }} />
            </mesh>
            <Surface at={[-4, 0.07, -6]} size={[7, 46]} kind="setts" tile={6} />
            <InstancedBoxes shadow items={rocks} />
            <Sea color="#3a5566" y={0.1} z={-370} size={900} depth={620} />
            <MountainChain centers={[[-120, -420, 120, 40, 46], [40, -440, 140, 46, 56], [200, -410, 90, 36, 38]]} snow seed={89} />
            <Hofdi />
            {[{ x: 2, k: 'us-1960' as const }, { x: 8, k: 'iceland' as const }, { x: 14, k: 'ussr' as const }].map(({ x, k }) => (
                <Flag key={x} position={[x, 0, -34]} kind={k} height={13} size={1.3} />
            ))}
            <Sedan at={[-34, 0, -4]} heading={0.2} />
            <Sedan at={[-36, 0, 8]} heading={0.2} />
            <Sedan at={[-24, 0, 22]} heading={1.4} />
            {/* the press pen */}
            <InstancedBoxes shadow items={[
                ...Array.from({ length: 8 }, (_, i) => b(18 + i * 2.4, 1.2, 0, 0.2, 2.4, 0.2, '#c9c6bc')),
                b(26.4, 2.2, 0, 17, 0.2, 0.2, '#e9e5da'),
                ...[20, 25, 30].flatMap((x) => [b(x, 3.2, 4, 1.4, 1, 2, '#2a2b2c'), b(x, 1.5, 4, 0.2, 3, 0.2, '#3c3d3e')]),
                b(40, 3, 14, 6, 6, 12, '#e8e6e0'), b(40, 7, 18, 0.3, 4, 0.3, '#9a9c9e'),
            ]} />
            <Crowd spots={[{ at: [26, 0, 8], count: triumph ? 30 : 22, spread: 10, facing: -2.3 }]} palette={['#5a626c', '#767b82', '#9a8566', '#a34f42', '#46618a']} kinds={townsfolk.modern} seed={91} />
            <BriefingBoard at={[-28, 0, 8]} heading={0.6} kind="sdi" />
            <Crowd spots={[{ at: [-50, 0, 30], count: 10, spread: 10, facing: -2 }]} palette={['#5a5c60', '#4c4f55']} kinds={OFFICIALS} seed={93} />
            {triumph && <Crowd spots={[{ at: [0, 0, 22], count: 40, spread: 30, facing: Math.PI }]} palette={['#a34f42', '#46618a', '#d8c8a8', '#5f86aa', '#55805a']} kinds={townsfolk.modern} seed={95} />}
            <Lamps points={[[-10, 0, -14], [6, 0, -14], [-10, 0, 10], [6, 0, 10]]} height={7} />
            <hemisphereLight args={['#dfe6ec', '#4a5040', 0.5]} />
        </group>
    );
}
