import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flag } from '../civilwar';
import { Particles, mulberry32 } from '../parts';
import { groundNoise } from '../textures';
import { TankProp } from '../ww2';
import { Flyover } from './aircraft';
import { FieldCar, MapBoard } from './civic';
import { PeriodFigure } from './figures';
import { FleetShip, HarborFront, HarborWater, RampBoat } from './harbor';
import { Batch, Block, DriftingSmoke, Grove, MountainChain, People, Ribbon, type Point } from './scenery';

const river: Point[] = [[-225, 0.19, -6], [-110, 0.2, -15], [-42, 0.25, -10], [17, 0.21, -15], [61, 0.24, -12], [124, 0.22, -2], [236, 0.23, -9]];
const coldRoad: Point[] = [[-14, 0.14, -126], [-1, 0.15, -64], [6.4, 0.15, -24], [-0.7, 0.14, 14], [6.5, 0.16, 62], [4, 0.17, 108], [24, 0.17, 173]];
const riverRoad: Point[] = [[8, 0.13, -119], [-8, 0.15, -64], [-4, 0.16, -36], [-4, 0.16, 16], [-1, 0.14, 65], [16, 0.17, 124]];

function Paddies() {
    const { plots, edges, blades } = useMemo(() => {
        const rand = mulberry32(81);
        const plots: { at: Point; size: Point; color: string }[] = [];
        const edges: typeof plots = [];
        const blades: typeof plots = [];
        for (let x = -119; x <= 125; x += 14) for (let z = -82; z <= 38; z += 11) {
            if (Math.abs(x) < 15 || z > -31 && z < 11 || z > 11 && Math.abs(x) < 48) continue;
            const pz = z + Math.sin(x * 0.08) * 3;
            plots.push({ at: [x, 0.1, pz], size: [13.3, 0.17, 9.8], color: ['#758471', '#87976a', '#8b9872', '#71896d'][Math.floor(rand() * 4)] });
            for (const s of [-1, 1]) {
                edges.push({ at: [x, 0.22, pz + s * 4.95], size: [13.7, 0.27, 0.39], color: '#686f48' });
                edges.push({ at: [x + s * 6.7, 0.22, pz], size: [0.38, 0.28, 10.4], color: '#7c7c51' });
            }
            if (rand() < 0.45) continue;
            for (let j = 0; j < 11; j++) {
                blades.push({ at: [x + (rand() - 0.5) * 11, 0.29, pz + (rand() - 0.5) * 7.9], size: [0.32, 0.42, 0.28], color: j % 2 ? '#8c995b' : '#6e823f' });
            }
        }
        return { plots, edges, blades };
    }, []);
    return <>
        <Batch items={plots} />
        <Batch items={edges} />
        <Batch items={blades} form="reeds" />
    </>;
}

function Lines({ snow = false, z = 42 }: { snow?: boolean; z?: number }) {
    const sandbags = useMemo(() => {
        const rand = mulberry32(snow ? 33 : 23);
        return [-1, 1].flatMap(side => Array.from({ length: 19 }, (_, i) => {
            const x = side * (12 + i * 1.49);
            const dz = z + i * (snow ? 0.3 : 0.08) + Math.sin(i * 0.43) * 1.8;
            return [0, 1, 2].map(row => ({
                at: [x + 0.62 * (row % 2), 0.24 + row * 0.34, dz - row * 0.1] as Point,
                size: [0.99 + rand() * 0.21, 0.33 + rand() * 0.09, 0.62 + rand() * 0.15] as Point,
                turn: (rand() - 0.5) * 0.32, color: snow && row === 2 && i % 3 === 1 ? '#c6ceca' : ['#928572', '#aa9b7f', '#897d69'][i % 3],
            }));
        }).flat());
    }, [snow, z]);
    return <Batch items={sandbags} form="leaf" shadow />;
}

function CraterField() {
    const { rims, pits } = useMemo(() => {
        const rand = mulberry32(28);
        const rims: { at: Point; size: Point; color: string; turn: number }[] = [];
        const pits: { at: Point; size: Point; color: string }[] = [];
        for (let i = 0; i < 21; i++) {
            const x = (i % 2 ? -1 : 1) * (18 + rand() * 73);
            const z = (i % 4 ? -1 : 1) * (26 + rand() * 48);
            const radius = 1.15 + rand() * 2.2;
            pits.push({ at: [x, 0.12, z], size: [radius * 1.32, 0.14, radius * 1.29], color: '#675944' });
            for (let j = 0; j < 7; j++) {
                const angle = j * Math.PI * 2 / 7;
                rims.push({
                    at: [x + Math.sin(angle) * radius * 0.83, 0.25, z + Math.cos(angle) * radius * 0.78],
                    size: [0.49 + rand() * 0.6, 0.17 + rand() * 0.4, 0.37 + rand() * 0.64],
                    turn: angle, color: ['#7d7258', '#938368', '#665d49'][j % 3],
                });
            }
        }
        return { pits, rims };
    }, []);
    return <><Batch items={pits} form="leaf" /><Batch items={rims} form="stone" /></>;
}

function Bridge() {
    return <group position={[-4, 0, -12]}>
        <Block at={[0, 0.57, 0]} size={[8.1, 0.49, 26.1]} color="#87745d" texture={groundNoise('#93836c', [2, 9])} />
        <Batch items={Array.from({ length: 26 }, (_, i) => ({
            at: [0, 0.82, i - 12.5], size: [7.9, 0.08, 0.084], color: '#6b5947',
        }))} />
        <Batch shadow items={[-1, 1].flatMap(side => [-12, -8, -4, 0, 4, 8, 12].map(z => ({
            at: [side * 3.7, 1.26, z], size: [0.23, 1.54, 0.19], color: '#655747',
        })))} />
        <Block at={[-3.71, 1.95, 0]} size={[0.22, 0.14, 26]} color="#a18c68" />
        <Block at={[3.71, 1.95, 0]} size={[0.22, 0.14, 26]} color="#a18c68" />
        <Block at={[-3.3, 0.18, -1.6]} size={[1.3, 1.3, 3.6]} color="#8b8370" />
        <Block at={[3.3, 0.18, -1.6]} size={[1.3, 1.3, 3.6]} color="#8b8370" />
    </group>;
}

function MovingConvoy({ at, heading = 0, phase, children }: { at: Point; heading?: number; phase: number; children: ReactNode }) {
    const ref = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (!ref.current) return;
        const t = clock.elapsedTime;
        ref.current.position.z = Math.sin(t * 0.27 + phase) * 5;
        ref.current.position.x = Math.sin(t * 0.31 + phase) * 0.12;
    });
    return <group position={at} rotation={[0, heading, 0]}><group ref={ref}>{children}</group></group>;
}

export function DivisionCrossing() {
    return <>
        <Ribbon points={[[3, 0.12, -88], [-2, 0.12, -33], [0, 0.12, -9], [0, 0.12, 19]]} width={8.6} color="#96816a" />
        <Ribbon points={[[-62, 0.14, -3], [-9, 0.14, -3], [-4.9, 0.14, -3]]} width={1.3} color="#afa08a" />
        <Ribbon points={[[4.9, 0.14, -3], [19, 0.14, -3], [63, 0.14, -3]]} width={1.3} color="#afa08a" />
        <Batch shadow items={[-1, 1].flatMap(side => Array.from({ length: 18 }, (_, i) => ({
            at: [side * (4.9 + i * 2.3), 0.68, -3], size: [0.24, 1.42, 0.22], color: '#72654f',
        })))} />
        <Block at={[-4.5, 1.24, -2.95]} size={[0.23, 2.48, 0.18]} color="#6a5947" />
        <mesh position={[-2.84, 1.65, -2.95]} rotation={[0, 0.05, 0.4]} castShadow>
            <boxGeometry args={[3.7, 0.18, 0.19]} />
            <meshStandardMaterial color="#8a6647" roughness={0.92} />
        </mesh>
        <MovingConvoy at={[0.2, 0.18, -9.2]} phase={0.6}>
            <TankProp position={[0, 0, 0]} rotation={0.07} helmet="kepi" color="#656b4c" />
        </MovingConvoy>
        <MovingConvoy at={[1.12, 0.19, -25]} phase={0.04}>
            <TankProp position={[0, 0, 0]} rotation={0.03} helmet="kepi" color="#777052" />
        </MovingConvoy>
        <People at={[-7.5, 0.15, -5.4]} count={17} military seed={51} speed={0.65} spread={3.5} />
        <People at={[7.4, 0.15, -10.5]} count={14} military seed={23} speed={0.59} spread={3.4} />
        <DriftingSmoke at={[-16, 0.17, -17]} height={10} phase={0.2} color="#605c4d" />
        <MountainChain centers={[[-83, -121, 88, 77, 43], [51, -138, 106, 93, 58], [141, -111, 104, 66, 39]]} />
        <Grove count={105} seed={55} strips={[[-31, -43, 39, 45], [44, -39, 48, 70], [-64, -19, 23, 44]]} />
    </>;
}

export function Evacuation({ winter = false }: { winter?: boolean }) {
    return <>
        <HarborWater at={[0, 0.28, -41]} width={570} length={157} cold={winter} />
        <HarborFront at={[0, 0, 21]} cold={winter} />
        <MountainChain centers={[[-110, -193, 110, 102, 70], [30, -190, 124, 104, 63], [162, -155, 113, 72, 32]]} snow={winter} />
        <FleetShip at={[-26, 0.3, -23]} turn={1.17} size={0.8} />
        <FleetShip at={[48, 0.25, -34]} turn={1.35} size={0.59} />
        <Block at={[0, 0.75, -25.4]} size={[11, 1.05, 52.6]} color="#736654" texture={groundNoise('#98866a', [2, 12])} />
        <Block at={[0, 1.26, -44.3]} size={[17, 0.36, 14.2]} color="#877a61" />
        <Batch items={[-1, 1].flatMap(side => [-44, -36, -28, -20, -12, -4].map(z => ({
            at: [side * 5.1, 1.45, z], size: [0.46, 1.02, 0.46], color: '#4b4841',
        })))} />
        <RampBoat at={[-9, 0.35, -24]} turn={-0.23} run={3} phase={0.43} />
        <RampBoat at={[9, 0.35, -10]} turn={-0.21} run={4} phase={1.9} />
        <RampBoat at={[27, 0.35, -19]} turn={1.1} run={8} phase={0.61} />
        <People at={[0.55, 1.3, -7.2]} count={33} seed={winter ? 39 : 52} winter={winter} spread={5.8} speed={0.62} />
        <People at={[-6.54, 5.2, -56]} count={19} seed={24} winter={winter} spread={3.65} speed={0.4} heading={Math.PI / 2} />
        {winter && <MovingConvoy at={[4.6, 1.29, -29]} phase={1.7}><FieldCar at={[0, 0, 0]} truck turn={Math.PI} /></MovingConvoy>}
        <DriftingSmoke at={[-42, 5, -65]} height={27} phase={0.16} color="#505756" />
        <DriftingSmoke at={[47, 5, -82]} height={18} phase={0.46} color="#555958" />
        {winter && <Particles count={280} area={130} height={25} color="#e3e5df" size={0.31} speed={0.7} snow />}
    </>;
}

export function RiverFront({ beat }: { beat: string }) {
    const hold = beat === 'pusan-holds';
    const arrival = beat === 'pusan-intro';
    const slow = beat === 'slow-march';
    return <>
        <Ribbon points={river} width={23} color="#827558" />
        <Ribbon points={river.map(([x, y, z]) => [x, y + 0.045, z])} width={17.4} color="#6a827d" wet />
        <Ribbon points={river.map(([x, y, z]) => [x, y + 0.063, z - 3.2])} width={1.1} color="#a5aa8d" wet />
        <Ribbon points={riverRoad} width={8} color="#9b8c68" />
        <Bridge />
        <Paddies />
        <Lines z={37} />
        <CraterField />
        <MountainChain centers={[[-121, -108, 107, 63, 52], [88, -119, 106, 72, 55], [34, -184, 120, 70, 61], [-173, 59, 101, 102, 53], [173, 43, 93, 111, 45]]} />
        <Grove count={126} seed={11} strips={[[-91, -83, 43, 17], [88, -74, 69, 19], [-83, 65, 31, 85], [105, 52, 48, 67], [0, -101, 26, 19]]} />
        <Flag position={[-10, 0.2, 42]} kind="un" height={8.8} size={1.26} />
        <Flag position={[10, 0.2, 54]} kind="korea" height={8.3} size={1.08} />
        <TankProp position={[-42, 0.13, 53]} rotation={Math.PI} helmet="m1" color="#5b746d" />
        <TankProp position={[28, 0.11, -42]} rotation={-0.74} helmet="kepi" color="#7c6548" wrecked />
        <Batch shadow items={Array.from({ length: 9 }, (_, i) => ({
            at: [25.3 - i * 0.45, 0.17, -40.2 + i * 0.26], size: [0.39, 0.17, 0.73], color: i % 2 ? '#594f42' : '#72624f', turn: 0.38 + i * 0.08,
        }))} />
        <DriftingSmoke at={[28, 1.3, -42]} height={24} phase={0.31} />
        {!arrival && <DriftingSmoke at={[-55, 1, -86]} height={slow ? 18 : 32} phase={0.17} />}
        {!slow && <Flyover center={[3, 0, -17]} radius={73} height={25} phase={1.64} />}
        {arrival && <>
            <PeriodFigure id="rhee" at={[2.7, 0.16, 46.8]} facing={0.54} gesture="read" />
            <People at={[-3.4, 0.16, 25]} count={24} seed={71} spread={4.4} heading={3.1} speed={0.54} />
        </>}
        {hold && <>
            <People at={[-4.5, 0.6, 9]} count={13} seed={33} spread={4.3} military speed={0.6} />
            <MovingConvoy at={[-2.6, 0.18, 19]} heading={Math.PI} phase={0.2}><FieldCar at={[0, 0, 0]} truck /></MovingConvoy>
            <Flag position={[1.08, 0.13, -23]} kind="un" height={7.7} />
        </>}
        {slow && <>
            <Lines z={-39} />
            <People at={[3, 0.1, -39]} count={24} military seed={24} spread={5} speed={0.61} />
            <MovingConvoy at={[-5.7, 0.18, -58]} heading={Math.PI} phase={0.2}><FieldCar at={[0, 0, 0]} truck /></MovingConvoy>
            <DriftingSmoke at={[43, 1, -88]} height={27} phase={0.22} />
        </>}
    </>;
}

function Ice() {
    const splits = useMemo(() => {
        const rand = mulberry32(611);
        return Array.from({ length: 140 }, (_, i) => {
            const angle = rand() * Math.PI * 2;
            const radius = rand() * 0.82;
            return {
                at: [31 + Math.sin(angle) * radius * 65, 0.24 + (i % 2) * 0.015, -118 + Math.cos(angle) * radius * 43] as Point,
                size: [2.1 + rand() * 12, 0.02, 0.055 + rand() * 0.17] as Point, turn: angle + rand(),
                color: ['#a2b9bd', '#d4dad7', '#8ca8af', '#bfcdd0'][i % 4],
            };
        });
    }, []);
    return <>
        <Ribbon points={[[-20, 0.17, -138], [5, 0.19, -139], [45, 0.19, -122], [83, 0.18, -102]]} width={66} color="#809799" />
        <Ribbon points={[[-17, 0.21, -138], [5, 0.22, -139], [45, 0.22, -122], [82, 0.22, -101]]} width={58} color="#a3b6b8" wet />
        <Batch items={splits} />
    </>;
}

export function Reservoir({ beat }: { beat: string }) {
    const march = beat === 'china-enters';
    const map = beat === 'yalu-choice' || beat === 'narrow-neck';
    const north = beat === 'christmas';
    return <>
        <Ice />
        <Ribbon points={coldRoad} width={8.9} color="#92999a" />
        {[-1.54, 1.54].map(x => <Ribbon key={x} points={coldRoad.map(([px, y, z]) => [px + x, y + 0.024, z])} width={0.84} color="#777f81" />)}
        <Lines snow z={43} />
        <MountainChain centers={[[-104, -109, 84, 88, 67], [-151, 18, 87, 112, 55], [128, -93, 89, 94, 61], [150, 20, 90, 107, 71], [-31, -191, 147, 88, 67], [101, -222, 131, 105, 83]]} snow />
        <Grove count={180} seed={37} snow strips={[[-62, -58, 72, 66], [68, -19, 74, 107], [-72, 24, 52, 99], [-42, -121, 30, 56], [93, -113, 35, 43]]} />
        <TankProp position={[-44, 0.13, 62]} rotation={Math.PI} helmet="m1" color="#5b746d" />
        <FieldCar at={[9.5, 0.18, 59]} turn={0.71} />
        {[-1, 1].map(side => <group key={side} position={[side * 22, 0.17, 71 - side * 3]} rotation={[0, side * 0.24, 0]}>
            <Block at={[0, 0.16, 0]} size={[7.5, 0.32, 5.6]} color="#81857c" />
            <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} scale={[1, 1, 0.78]} castShadow>
                <cylinderGeometry args={[2.4, 2.4, 6.5, 4, 1, false, Math.PI / 4, Math.PI]} />
                <meshStandardMaterial color="#737d71" roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
            <Block at={[0.76, 0.85, 3.27]} size={[2.45, 1.6, 0.2]} color="#555e57" />
            <Block at={[1.5, 1.12, 3.29]} size={[0.68, 0.52, 0.19]} color="#afa58b" />
        </group>)}
        <Flag position={[-9.8, 0.19, 47.6]} kind="un" height={7.35} size={1.15} />
        <Flag position={[15.4, 0.19, 48.6]} kind="us-1917" height={7.05} />
        <Particles count={385} area={165} height={41} color="#e7ece8" size={0.32} speed={0.72} snow />
        {map && <>
            <PeriodFigure id="macarthur" at={[-3.25, 0.18, 25]} facing={0.4} gesture="read" />
            <group position={[2.75, 3.3, 24.2]} rotation={[0, 0.2, 0]}>
                <MapBoard mode={beat === 'narrow-neck' ? 'halt' : 'yalu'} w={7.4} h={5.75} />
            </group>
            <Batch items={[-1, 1].map(s => ({ at: [2.75 + s * 2.8, 1.64, 24.2], size: [0.2, 3.15, 0.24], color: '#756959' }))} />
        </>}
        {march && <>
            <PeriodFigure id="peng" at={[-0.4, 0.19, -47.4]} facing={0.19} gesture="signal" />
            <People at={[-8, 0.18, -51]} count={27} seed={22} winter military spread={7} speed={0.49} />
            <People at={[9.7, 0.18, -56]} count={29} seed={29} winter military spread={9} speed={0.66} />
        </>}
        {north && <>
            <Flag position={[-1.2, 0.19, -79]} kind="un" height={10.8} size={1.5} />
            <People at={[6, 0.2, -83]} count={23} seed={37} winter military spread={5.8} speed={0.59} />
            <MovingConvoy at={[-1.35, 0.19, -64]} heading={Math.PI} phase={0.52}><FieldCar at={[0, 0, 0]} truck /></MovingConvoy>
            <DriftingSmoke at={[-23, 0.33, -103]} color="#647374" height={16} phase={0.35} />
        </>}
    </>;
}
