import { BurningCity, MissilesAway } from './coldwar/Exchange';
import { Chairs, Table, type Place } from './Furniture';
import { Bookcase, Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from './Rooms';
import { herringbone, rug, tarmac } from './floors';
import { buildDoors, buildFireplace } from './joinery';
import { Model } from './Model';
import { Building } from './Building';
import { buildBrandenburg } from './europe/palaces';
import { buildTempelhof, LIMESTONE_SLABS } from './landmarks';
import { Wood, type Planted } from '../look/Wood';
import { BriefingFiles } from './places/BriefingFiles';
import { ExComm } from './coldwar/ExComm';
import { Graffiti } from './coldwar/Graffiti';
import { buildHofdi } from './coldwar/hofdi';
import { buildBarrier, buildBoulders, buildBroadcastVan, buildCrowdRail, buildMissileTent, buildNet, buildSandbags, buildTanker, buildTvCamera, buildWatchtower, buildWire } from './coldwar/machines';
import { mason } from './mason';
import { Apron } from './places/Apron';
/* Cold War worlds: Berlin (Tempelhof airlift 1948, the autobahn checkpoint, the Wall in 1989),
   the Cabinet Room in October 1962 (and a Kremlin study for the détente), the quarantine line
   in the Caribbean, the Cuban missile coast, and Höfði House in Reykjavik (1986). */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import { Flag } from './civilwar';
import { HungFlag } from './HungFlag';
import { Grove, Surface } from './greatwar/scenery';
import { TankProp } from './ww2';
import { Mood } from '../look/Mood';
import { Sea } from '../look/Sea';
import { ShipMotion, Wake } from './ww2/naval';
import { FleetShip, RampBoat } from './korea/harbor';
import { MountainChain } from './korea/scenery';
import { groundNoise, pavingTexture, softSprite } from './textures';
import { mulberry32 } from './parts';
import { townsfolk } from '../people/casting';
import { Notable } from '../people/Figures';
import { Painting } from './modern/Painting';
import { b, Column, Crowd, InstancedBoxes, Lamps, SmokeColumn, TextPlate, useStage } from './modern/kit';
import { BriefingBoard, Freighter, MissileLauncher, Palms, Sedan, Skymaster, Submarine, Truck } from './coldwar/props';
import { Aftermath } from './aftermath/Aftermath';

const sovietGreen = '#56603e';

function SovietTank({ at, heading = 0 }: { at: Vec3; heading?: number }) {
    return <group position={at} rotation={[0, heading, 0]} scale={2.6}><TankProp position={[0, 0, 0]} color={sovietGreen} helmet="kepi" /></group>;
}

// ─── Berlin ────────────────────────────────────────────────────────────────

/** Tempelhof's curved terminal with its cantilevered hangar roof. */
function Tempelhof({ soviet }: { soviet: boolean }) {
    return (
        <group>
            <Building build={buildTempelhof} at={[0, 0, -56]} lit={.12} courses={LIMESTONE_SLABS} clean />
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

function Airfield({ soviet, busy, leaving }: { soviet: boolean; busy: boolean; leaving: boolean }) {
    const apron = useMemo(() => {
        const { map, bump, span } = tarmac('#8f8d86'), sheets = { map: map.clone(), bump: bump.clone() };
        for (const t of [sheets.map, sheets.bump]) t.repeat.set(240 / span, 150 / span);
        return sheets;
    }, []);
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
                <meshStandardMaterial map={apron.map} bumpMap={apron.bump} bumpScale={1.6} roughness={.86} userData-grain="none" />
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

                {!leaving && <CandyDrop center={[26, 2, 10]} />}
                {leaving && <>
                    <Notable model="c-officer" tint="#6d5a40" at={[-13.5, .1, -15.5]} facing={.5} metre={1.76} clip="wait" />
                    <Notable model="c-scarf-woman" tint="#7a6a58" at={[25, .1, 7]} facing={-1.1} metre={1.76} clip="listen" /><Notable model="c-elder-coat" tint="#5d5248" at={[26.6, .1, 8.6]} facing={-1.4} metre={1.76} clip="look" />
                    <Notable model="c-suit-hat" tint="#6b6255" at={[-1.5, .1, -35.6]} facing={.1} metre={1.76} clip="read" />
                </>}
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
            <Crowd spots={[{ at: [-32, 0, 22], count: 10, spread: 6, facing: 0.6 }]} palette={['#5d5248', '#6b6255', '#4d4840']} scale={3.08} seed={27} />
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

const guardHut = () => {
    const m = mason(48);
    for (let i = 0; i < 13; i++) m.box([3.4, .19, 3], [0, .22 + i * .2, 0], ['#7c6a4a', '#86724f', '#75643f'][i % 3]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.box([.16, 2.7, .16], [x * 1.7, 1.4, z * 1.5], '#d8d2bf');
    m.box([3.7, .16, 3.3], [0, .1, 0], '#6f6c62');
    m.roof(3.5, 3.1, 1.05, [0, 2.78, 0], '#5a4038', 0, .4);
    for (const s of [-1, 1]) m.gable(3, 1, .1, [s * 1.68, 2.76, 0], '#86724f', Math.PI / 2);
    const front = m.face([0, 0, 1.5]), sides = [m.face([1.7, 0, 0], Math.PI / 2), m.face([-1.7, 0, 0], -Math.PI / 2)];
    front.sash(-.7, 1.7, 1, .95, { cols: 2, rows: 2, frame: '#ded8c4', trim: '#ded8c4' });
    front.bar(.86, 2, .08, .85, 1.2, .04, '#3f4a37'); front.bar(.06, .1, .06, .55, 1.2, .1, '#c9c4b4');
    for (const side of sides) side.sash(0, 1.7, 1.3, .95, { cols: 3, rows: 2, frame: '#ded8c4', trim: '#ded8c4' });
    m.add(new THREE.CylinderGeometry(.09, .09, 1.5, 8), '#34352f', [1, 3.9, -.7]); m.add(new THREE.ConeGeometry(.17, .16, 8), '#34352f', [1, 4.7, -.7]);
    return m.done(2.3);
};
const barrierDown = () => buildBarrier(5.6, 0), barrierUp = () => buildBarrier(5.6, 1.22), longWire = () => buildWire(30);
const LANES = [-10.5, 10.5];

/** The Soviet control point at Helmstedt, where the road to Berlin was cut. */
function Autobahn({ through }: { through: boolean }) {
    const grass = useMemo(() => groundNoise('#7c8a5a', [30, 30]), []);
    const slabs = useMemo(() => {
        const { map, bump, span } = tarmac('#a09c90'), sheets = { map: map.clone(), bump: bump.clone() };
        for (const t of [sheets.map, sheets.bump]) t.repeat.set(16 / span, 300 / span);
        return sheets;
    }, []);
    useEffect(() => () => { slabs.map.dispose(); slabs.bump.dispose(); }, [slabs]);
    // joints between the slabs, dark kerb strips and the broken line of each carriageway
    const marks = useMemo(() => LANES.flatMap(x => [
        b(x - 7.6, .1, 0, .7, .05, 300, '#54534d'), b(x + 7.6, .1, 0, .7, .05, 300, '#54534d'),
        ...Array.from({ length: 34 }, (_, i) => b(x, .09, 140 - i * 9, 15, .03, .12, '#5d5b54')), ...Array.from({ length: 28 }, (_, i) => b(x, .11, 134 - i * 10, .32, .04, 4, '#e8e4d8')),
    ]), []);
    const pines = useMemo<Vec3[]>(() => {
        const random = mulberry32(48);
        const trees = Array.from({ length: 70 }, (): Vec3 => [(random() > .5 ? 1 : -1) * (46 + random() ** 1.6 * 60), 0, -150 + random() * 270]);
        // the fight is watched from beyond the right-hand verge
        return through ? trees : trees.filter(([x, , z]) => x < 0 || z < -24);
    }, [through]);
    return (
        <group>
            <mesh receiveShadow position={[0, .03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[400, 400]} />
                <meshStandardMaterial map={grass} roughness={1} userData={{ grain: 'ground' }} />
            </mesh>
            {LANES.map(x => <mesh key={x} receiveShadow position={[x, .06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[16, 300]} />
                <meshStandardMaterial map={slabs.map} bumpMap={slabs.bump} bumpScale={1.4} roughness={.9} userData={{ grain: 'none' }} />
            </mesh>)}
            <InstancedBoxes items={marks} />
            <Grove positions={pines} style="forest" seed={52} />
            <Surface at={[0, .075, -62]} size={[5, 22]} kind="gravel" tile={6} />
            <Surface at={[25, .055, -66]} size={[14, 30]} kind="gravel" tile={8} softEdge />
            <Surface at={[-25, .055, -66]} size={[14, 30]} kind="gravel" tile={8} softEdge />
            <Building build={guardHut} at={[0, 0, -64]} lit={.6} clean />
            <Building build={guardHut} at={[25, 0, -66]} turn={-.5} lit={.6} clean />
            {[2.6, -18.4].map(x => <Model key={x} build={through ? barrierUp : barrierDown} position={[x, 0, -54]} scale={2.5} roughness={.7} metalness={.05} grain="none" />)}
            <Model build={buildWatchtower} position={[-27, 0, -76]} rotation={[0, .3, 0]} scale={2.2} roughness={.85} metalness={0} grain="none" />
            {[-58, 58].map(x => <Model key={x} build={longWire} position={[x + Math.sign(x) * 8, 0, -58]} scale={2} roughness={.8} metalness={.1} grain="none" />)}
            {[-22, 22].map(x => <Model key={x} build={buildSandbags} position={[x, .05, -50]} scale={2.1} roughness={.95} metalness={0} grain="none" />)}
            <Flag position={[21, 0, -58]} kind="ussr" height={14} size={1.4} />
            {/* the board across both carriageways */}
            <InstancedBoxes shadow items={[b(-19.6, 6, -70, .5, 12, .5, '#4a4d45'), b(19.6, 6, -70, .5, 12, .5, '#4a4d45'), b(0, 11.4, -70, 40, .35, .35, '#4a4d45'), b(0, 9, -70, 40, .35, .35, '#4a4d45'), b(0, 10.2, -69.9, 25, 3, .2, '#2f3a2e'), b(0, 11.6, -69.8, 25, .16, .1, '#ded8c4'), b(0, 8.8, -69.8, 25, .16, .1, '#ded8c4')]} />
            <TextPlate text="KONTROLLPUNKT · КПП" at={[0, 10.2, -69.7]} width={22} height={2.4} color="#f0ece2" />
            <TextPlate text="HELMSTEDT · MARIENBORN" at={[0, 10.2, -70.1]} width={22} height={2.4} color="#f0ece2" rotation={[0, Math.PI, 0]} />
            <TextPlate text="BERLIN" at={[-23, 5.4, -20]} width={8} height={1.8} color="#f0ece2" background="#2b4a7a" />
            <InstancedBoxes shadow items={[b(-26.4, 2.8, -20.1, .3, 5.6, .3, '#8b8d87'), b(-19.6, 2.8, -20.1, .3, 5.6, .3, '#8b8d87')]} />
            <SovietTank at={[through ? -36 : -13, 0, through ? -52 : -78]} heading={through ? .9 : .1} />
            <SovietTank at={[through ? 39 : 13, 0, through ? -48 : -80]} heading={through ? -.9 : -.1} />
            {through && <SovietTank at={[44, 0, -68]} heading={-1.2} />}
            {through ? <>
                {Array.from({ length: 6 }, (_, i) => <Truck key={i} at={[i % 2 ? 7 : 14, 0, 62 - i * 14]} heading={Math.PI} drive={{ speed: 9, span: 130 }} />)}
                <Crowd spots={[{ at: [-6, 0, -34], count: 9, spread: 9, facing: 1.4 }, { at: [31, 0, -40], count: 7, spread: 6, facing: -1.3 }]} palette={['#5b6040', '#646746']} seed={14} troops />
            </> : <>
                {Array.from({ length: 6 }, (_, i) => <Truck key={i} at={[i % 2 ? 7 : 14, 0, 56 + i * 9]} heading={Math.PI} />)}
            </>}
        </group>
    );
}

const GATE = buildBrandenburg();
const BrandenburgGate = () => <group position={[0, 0, -82]} scale={2.05}><Building build={GATE} /></group>;

const EIGHTIES = ['#4a6d94', '#8f3b3a', '#5b6b58', '#c9a14e', '#6d6f78', '#a8b0b6', '#7a4f6b'];

// the top of the Wall is wide enough for two rows; the square below fills up towards the gap
const ON_THE_WALL = [-62, -46, -30, 24, 40, 56].map((x) => ({ at: [x, 8.9, -46] as [number, number, number], count: 13, spread: 15, deep: .06, facing: 0 }));
const BELOW_THE_WALL = [
    ...[-78, -56, -36, 30, 50, 72].map((x, i) => ({ at: [x, 0, -32 + i % 2 * 3] as [number, number, number], count: 34, spread: 22, facing: Math.PI })),
    { at: [-46, 0, -14] as [number, number, number], count: 16, spread: 34, facing: Math.PI }, { at: [48, 0, -12] as [number, number, number], count: 16, spread: 34, facing: Math.PI },
];
const THROUGH_THE_GAP = [{ at: [-4, 0, -40] as [number, number, number], count: 26, spread: 12, facing: 0 }, { at: [-2, 0, -20] as [number, number, number], count: 22, spread: 24, facing: 0 }];

/** The Berlin Wall on 9 November 1989, with people climbing on it. */
function WallNight() {
    // L-shaped concrete pieces side by side, two of them already lifted out
    const wall = useMemo(() => Array.from({ length: 34 }, (_, i) => -132 + i * 8).filter((x) => Math.abs(x + 4) >= 9).flatMap((x, i) => [
        b(x, 4, -46, 7.94, 8, 1, ['#c9c6bb', '#d0ccc1', '#c3c0b5'][i % 3]), b(x, 0.35, -44.9, 7.94, 0.7, 1.6, '#b9b5a9'),
    ]), []);
    return (
        <group>
            <Mood top="#0d1a33" horizon="#4c4038" cover={.4} night />
            {/* floodlights on the gate, television lamps on the crowd at the gap */}
            {[-30, 0, 30].map((x) => <pointLight key={x} position={[x, 5, -64]} color="#ffe2b0" intensity={900} distance={70} />)}
            <pointLight position={[-16, 11, -30]} color="#eef2ff" intensity={420} distance={48} />
            <pointLight position={[18, 11, -28]} color="#fff0d8" intensity={420} distance={48} />
            <mesh receiveShadow position={[0, 0.05, -20]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[260, 180]} />
                <meshStandardMaterial map={pavingTexture([22, 16])} color="#8f8a80" roughness={0.95} />
            </mesh>
            <InstancedBoxes shadow items={wall} />
            <Graffiti at={[-75.5, 4.1, -45.47]} long={121} high={6.8} />
            <Graffiti at={[71.5, 4.1, -45.47]} long={129} high={6.8} shift={0.37} />
            {Array.from({ length: 33 }, (_, i) => -132 + i * 8).filter((x) => Math.abs(x + 4) >= 9).map((x) => (
                <mesh key={x} position={[x, 8.2, -46]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.8, 0.8, 8, 10]} />
                    <meshStandardMaterial color="#d6d2c8" />
                </mesh>
            ))}
            <BrandenburgGate />
            <Crowd spots={ON_THE_WALL} palette={EIGHTIES} kinds={townsfolk.eighties} scale={3.4} seed={41} festive />
            <Crowd spots={BELOW_THE_WALL} palette={EIGHTIES} kinds={townsfolk.eighties} seed={43} festive />
            <Crowd spots={THROUGH_THE_GAP} palette={EIGHTIES} kinds={townsfolk.eighties} seed={47} stroll={16} />
            <Lamps points={[[-50, 0, -10], [50, 0, -10], [-20, 0, 10], [20, 0, 10]]} height={10} lit />
            <Flag position={[-14, 8.6, -46]} kind="weimar" height={6} size={1.1} />
        </group>
    );
}

export function Berlin1948() {
    const { id, ending } = useStage();
    if (id === 'wall-falls' || ending === 'wall-falls') return <WallNight />;
    if (id === 'convoy-battle' || id === 'convoy-through') return <><Autobahn through={id === 'convoy-through'} />{id === 'convoy-through' && <Aftermath />}</>;
    const soviet = id === 'berlin-lost' || (ending?.startsWith('soviet-victory') ?? false);
    return (
        <group>
            <Airfield soviet={soviet} busy={id === 'airlift' || id === 'intro'} leaving={id === 'explore-last-planes' || id === 'seats-choice'} />
            {id === 'berlin-lost' && <Aftermath />}
            <hemisphereLight args={['#e2e6ea', '#5e5c52', 0.22]} />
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
            {cloth && <InstancedBoxes items={PAPERS} />}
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
                    <HungFlag at={[-7, .2, -16]} kind="ussr" height={10} />
                    <Chandelier at={[0, 17, -3]} scale={4.4} />
                    <Bookcase at={[23, .2, -9]} turn={-Math.PI / 2} w={9} h={11.5} wood="#5b3a26" seed={5} />
                </>
                : <>
                    <HungFlag at={[-7, .2, -16]} kind="us-1960" height={10} />
                    <BriefingBoard at={[-14, 0, -12]} heading={0.45} kind="photos" />
                    <BriefingFiles />
                    <BriefingBoard at={[14, 0, -12]} heading={-0.45} kind="range" />
                    <ExComm />
                    <Painting at={[-7, 10.6, -17.7]} size={[4.2, 5.4]} seed={5} /><Painting at={[7, 10.6, -17.7]} size={[4.2, 5.4]} seed={9} />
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
            <hemisphereLight args={['#e6f0f6', '#1e4a60', 0.2]} />
        </group>
    );
}

// ─── Cuba ──────────────────────────────────────────────────────────────────

/** Soviet rocket troops came to Cuba in plain shirts and caps. */
const LAUNCH_CREW = ['cap-worker', 'worker', 'cap-man'];
const CASES = [[-26, -44, .3], [-23.4, -45.6, .2], [-25, -44.8, .3], [14, -52, -.2], [16.6, -51, -.4], [47, -30, .5]].map(([x, z, turn], i) => b(x, i === 2 ? 2.7 : .95, z, 4.2, 1.7, 1.6, i % 2 ? '#626a45' : '#59603c', [0, turn, 0]));

/** Sand that runs out into the grass in tongues, and darkens where the waves reach it. */
function buildShore() {
    const plane = new THREE.PlaneGeometry(360, 72, 180, 36).rotateX(-Math.PI / 2).translate(0, 0, 58), at = plane.attributes.position, paint = new Float32Array(at.count * 4);
    for (let i = 0; i < at.count; i++) {
        const x = at.getX(i), z = at.getZ(i), edge = 27 + 2.6 * Math.sin(x * .061) + 1.7 * Math.sin(x * .173 + 1) + 1.1 * Math.sin(x * .43 + 2), wet = THREE.MathUtils.smoothstep(z, 64, 80);
        paint.set([1 - wet * .3, 1 - wet * .32, 1 - wet * .34, THREE.MathUtils.smoothstep(z, edge, edge + 9)], i * 4);
    }
    plane.setAttribute('color', new THREE.BufferAttribute(paint, 4));
    return plane;
}

export function Cuba1962() {
    const shore = useMemo(buildShore, []);
    useEffect(() => () => shore.dispose(), [shore]);
    const { id, line, ending } = useStage();
    const exchange = id === 'exchange' || ending === 'nuclear-war' || ending === 'nuclear-war-b59';
    const battle = id === 'cuba-battle';
    const beaten = id === 'invasion-fails' || ending === 'soviet-victory-cuba';
    const palms = useMemo<Vec3[]>(() => {
        const random = mulberry32(61);
        return [
            ...Array.from({ length: 22 }, (): Vec3 => [-120 + random() * 240, 0, 22 + random() * 10]).filter(([x]) => x < -24 || x > 60),
            ...Array.from({ length: 16 }, (): Vec3 => [(random() > 0.5 ? 1 : -1) * (50 + random() * 60), 0, -80 + random() * 90]),
        ];
    }, []);
    if (exchange && (line > 0 || ending)) return <BurningCity />;
    return (
        <group>
            <mesh receiveShadow geometry={shore} position={[0, .06, 0]}>
                <meshStandardMaterial color="#e2cf9c" roughness={1} vertexColors transparent depthWrite={false} />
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
            {/* the missile site: scraped earth, two missiles up, two on the road, the long tents and the tankers */}
            <Surface at={[2, .075, -64]} size={[150, 74]} kind="mud" tile={11} softEdge />
            <Surface at={[2, .07, -18]} size={[13, 74]} kind="mud" tile={9} softEdge />
            {!exchange && <MissileLauncher at={[-17, 0, -60]} heading={.22} raised />}
            {!exchange && <MissileLauncher at={[24, 0, -74]} heading={-.3} raised />}
            <MissileLauncher at={[-48, 0, -40]} heading={.85} />
            <MissileLauncher at={[56, 0, -46]} heading={-.95} />
            <Model build={buildMissileTent} position={[-54, 0, -74]} rotation={[0, .5, 0]} scale={1.8} roughness={.95} metalness={0} grain="none" />
            <Model build={buildMissileTent} position={[60, 0, -82]} rotation={[0, -.55, 0]} scale={1.8} roughness={.95} metalness={0} grain="none" />
            <Model build={buildNet} position={[2, 0, -92]} scale={1.9} roughness={1} metalness={0} grain="none" both />
            <Model build={buildTanker} position={[-3, 0, -84]} rotation={[0, .35, 0]} scale={1.9} roughness={.7} metalness={.1} grain="none" />
            <Model build={buildTanker} position={[9, 0, -88]} rotation={[0, .2, 0]} scale={1.9} roughness={.7} metalness={.1} grain="none" />
            <Truck at={[-30, 0, -32]} heading={.6} color="#5c6448" />
            <Truck at={[31, 0, -44]} heading={-.5} color="#5c6448" />
            <Model build={buildSandbags} position={[-7, 0, -40]} scale={2.1} roughness={.95} metalness={0} grain="none" />
            <Model build={buildSandbags} position={[40, 0, -34]} rotation={[0, -.4, 0]} scale={2.1} roughness={.95} metalness={0} grain="none" />
            <InstancedBoxes shadow items={CASES} />
            {!battle && !exchange && <Crowd spots={[{ at: [-15, 0, -47], count: 7, spread: 9, facing: Math.PI }, { at: [23, 0, -61], count: 7, spread: 9, facing: Math.PI }, { at: [-38, 0, -34], count: 4, spread: 6, facing: 2 }]} palette={['#8c7a58', '#6f7a63', '#a08a6a', '#5f6745']} kinds={LAUNCH_CREW} seed={72} />}
            {!battle && <Flag position={[14, 0, -16]} kind="cuba" height={13} size={1.4} />}
            {!battle && !exchange && <Crowd spots={[{ at: [-6, 0, -30], count: 16, spread: 12, facing: 0 }]} palette={['#6c7148', '#5f6745', '#7a7a54']} seed={71} />}
            {id === 'invasion-fails' && <Aftermath />}
            {beaten && <>
                <TankProp position={[-18, 0, 44]} rotation={0.4} wrecked />
                <TankProp position={[22, 0, 50]} rotation={-0.8} wrecked />
                <SmokeColumn at={[-18, 0, 44]} height={30} />
                <SmokeColumn at={[22, 0, 50]} height={26} />
                <Flag position={[0, 0, 30]} kind="cuba" height={12} size={1.3} />
            </>}
            {exchange && <MissilesAway />}
            <hemisphereLight args={exchange ? ['#3a3f55', '#3a2418', 0.3] : ['#eef4e6', '#5a6a3a', 0.18]} />
        </group>
    );
}

// ─── Reykjavik, Höfði House ───────────────────────────────────────────────

const OFFICIALS = ['suit-man', 'suit-broad', 'suit-elder'];

const seaWall = () => buildBoulders(118, 5), headland = () => buildBoulders(26, 9), pressRail = () => buildCrowdRail(7);

export function Reykjavik1986() {
    const { id, ending } = useStage();
    const triumph = id === 'new-dawn' || ending === 'coexistence';
    const grass = useMemo(() => groundNoise('#8b9560', [44, 21]), []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[280, 130]} />
                <meshStandardMaterial map={grass} color="#ffffff" roughness={1} userData={{ grain: 'ground' }} />
            </mesh>
            {/* the drive and the forecourt in front of the steps */}
            <Surface at={[-14, .075, -14]} size={[34, 13]} kind="gravel" tile={8} softEdge />
            <Surface at={[-29, .07, 16]} size={[19, 66]} kind="gravel" tile={8} softEdge />
            <Surface at={[-1, .08, 13]} size={[7, 60]} kind="setts" tile={6} />
            <Model build={seaWall} position={[0, 0, -56]} scale={2.3} roughness={.92} metalness={0} grain="none" />
            <Model build={headland} position={[58, 0, -48]} rotation={[0, .5, 0]} scale={2.1} roughness={.92} metalness={0} grain="none" />
            <Model build={headland} position={[-70, 0, -47]} rotation={[0, -.4, 0]} scale={2.1} roughness={.92} metalness={0} grain="none" />
            <Sea color="#3a5566" y={0.1} z={-370} size={900} depth={620} />
            <MountainChain centers={[[-120, -420, 120, 40, 46], [40, -440, 140, 46, 56], [200, -410, 90, 36, 38]]} snow seed={89} />
            <Building build={buildHofdi} at={[-14, 0, -31]} lit={.45} clean />
            {[{ x: 2, k: 'us-1960' as const }, { x: 8, k: 'iceland' as const }, { x: 14, k: 'ussr' as const }].map(({ x, k }) => (
                <Flag key={x} position={[x, 0, -34]} kind={k} height={13} size={1.3} />
            ))}
            <Sedan at={[-34, 0, -4]} heading={0.2} />
            <Sedan at={[-36, 0, 8]} heading={0.2} />
            <Sedan at={[-24, 0, 22]} heading={1.4} />
            {/* the press pen */}
            <Model build={pressRail} position={[27, 0, -1]} scale={2.1} roughness={.5} metalness={.4} />
            {[[20, 3.4, -2.5], [25, 3, -2.3], [30.5, 3.6, -2.2]].map(([x, z, turn]) => <Model key={x} build={buildTvCamera} position={[x, 0, z]} rotation={[0, turn, 0]} scale={2.3} roughness={.5} metalness={.2} grain="none" />)}
            <Model build={buildBroadcastVan} position={[43, 0, 12]} rotation={[0, -2.2, 0]} scale={2.1} roughness={.45} metalness={.15} grain="none" />
            <Crowd spots={[{ at: [26, 0, 8], count: triumph ? 30 : 22, spread: 10, facing: -2.3 }]} palette={['#5a626c', '#767b82', '#9a8566', '#a34f42', '#46618a']} kinds={townsfolk.eighties} seed={91} />
            <BriefingBoard at={[-28, 0, 8]} heading={0.6} kind="sdi" />
            <Crowd spots={[{ at: [-50, 0, 30], count: 10, spread: 10, facing: -2 }]} palette={['#5a5c60', '#4c4f55']} kinds={OFFICIALS} seed={93} />
            {triumph && <Crowd spots={[{ at: [0, 0, 22], count: 40, spread: 30, facing: Math.PI }]} palette={['#a34f42', '#46618a', '#d8c8a8', '#5f86aa', '#55805a']} kinds={townsfolk.eighties} seed={95} />}
            <Lamps points={[[-10, 0, -14], [6, 0, -14], [-10, 0, 10], [6, 0, 10]]} height={7} />
            <hemisphereLight args={['#dfe6ec', '#4a5040', 0.26]} />
        </group>
    );
}
