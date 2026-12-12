import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flag } from '../civilwar';
import { mulberry32 } from '../parts';
import { brickTexture, groundNoise } from '../textures';
import { Flyover } from './aircraft';
import { PeriodFigure } from './figures';
import { Batch, Block, DriftingSmoke, Grove, MountainChain, People, Ribbon, type Point } from './scenery';
import { MapBoard } from './civic';

export function HarborWater({ at, width, length, cold = false }: { at: Point; width: number; length: number; cold?: boolean }) {
    const group = useRef<THREE.Group>(null);
    const flecks = useMemo(() => {
        const rand = mulberry32(482);
        return Array.from({ length: 220 }, () => ({
            at: [(rand() - 0.5) * (width - 7), 0.024 + rand() * 0.033, (rand() - 0.5) * (length - 7)] as Point,
            size: [1.4 + rand() * 6.8, 0.009, 0.055 + rand() * 0.16] as Point,
            color: ['#a0aa9c', '#728c8b', '#8ea49a', '#56797c'][Math.floor(rand() * 4)],
            turn: (rand() - 0.5) * 0.17,
        }));
    }, [length, width]);
    useFrame(({ clock }) => {
        if (!group.current) return;
        group.current.position.x = Math.sin(clock.elapsedTime * 0.5) * 2;
        group.current.position.z = Math.cos(clock.elapsedTime * 0.34) * 1.8;
    });
    return <group position={at}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[width, length]} />
            <meshStandardMaterial map={groundNoise(cold ? '#62848d' : '#54787d', [11, 14], 163)} color={cold ? '#b6bfb7' : '#c5c8aa'} roughness={0.27} metalness={0.27} />
        </mesh>
        <group ref={group}><Batch items={flecks} /></group>
    </group>;
}

function Ladder({ at, height = 6.7 }: { at: Point; height?: number }) {
    return <group position={at} rotation={[-0.18, 0, 0]}>
        <Batch shadow items={[
            ...[-0.47, 0.47].map(x => ({ at: [x, height * 0.5, 0] as Point, size: [0.135, height, 0.16] as Point, color: '#735a3d' })),
            ...Array.from({ length: Math.floor(height / 0.46) }, (_, i) => ({
                at: [0, 0.28 + i * 0.46, 0.04] as Point, size: [1.05, 0.097, 0.12] as Point, color: '#9d8157',
            })),
        ]} />
    </group>;
}

function LadderCrew({ at, phase }: { at: Point; phase: number }) {
    const ref = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (!ref.current) return;
        const height = 0.6 + (clock.elapsedTime * 0.46 + phase) % 4.6;
        ref.current.position.y = height;
        ref.current.position.z = -height * 0.17 + 0.37;
        ref.current.rotation.z = Math.sin(height * 11) * 0.07;
    });
    return <group position={at}>
        <group ref={ref}>
            <Batch items={[
                { at: [0, 0.91, 0], size: [0.56, 0.7, 0.41], color: '#677758' },
                { at: [0, 1.42, 0], size: [0.37, 0.27, 0.37], color: '#565d47' },
                { at: [0, 0.92, 0.29], size: [0.44, 0.6, 0.19], color: '#968360' },
                { at: [-0.28, 1.05, -0.15], size: [0.19, 0.57, 0.31], color: '#677758', tilt: 0.48 },
                { at: [0.27, 1.18, -0.17], size: [0.19, 0.51, 0.25], color: '#677758', tilt: -0.58 },
                { at: [-0.13, 0.36, 0], size: [0.18, 0.49, 0.21], color: '#4b5144', tilt: -0.33 },
                { at: [0.14, 0.46, -0.1], size: [0.18, 0.47, 0.21], color: '#4b5144', tilt: 0.44 },
            ]} />
        </group>
    </group>;
}

export function HarborFront({ landing = false, cold = false, at = [0, 0, 0] }: { landing?: boolean; cold?: boolean; at?: Point }) {
    const brick = brickTexture('#b3aa90', '#746f61', [24, 3], 25);
    const quay = cold ? '#858b85' : '#a29a85';
    return <group position={at}>
        <Block at={[0, 2.5, -100]} size={[252, 5, 58]} color={quay} />
        <Block at={[0, 2.55, -72]} size={[251, 5.2, 2.6]} color="#b0a792" texture={brick} />
        <Block at={[0, 1.32, -70.64]} size={[252, 1.5, 0.21]} color="#77766a" texture={brick} />
        <Block at={[0, 5.16, -70.52]} size={[253, 0.42, 1.51]} color={cold ? '#b0b6b3' : '#aaa18d'} />
        <Batch items={Array.from({ length: 36 }, (_, i) => ({
            at: [(i - 17.5) * 6.7, 2.95, -70.47], size: [0.52, 4.3, 0.53], color: i % 2 ? '#9b917b' : '#908572',
        }))} />
        <Batch items={Array.from({ length: 22 }, (_, i) => ({
            at: [(i - 10.5) * 10, 5.55, -70.83], size: [0.49, 0.63, 0.49], color: '#4b4740',
        }))} />
        {landing && [-11, -2.5, 6.5, 14].map((x, i) => <group key={x}>
            <Ladder at={[x, 0.1, -68.65]} />
            <LadderCrew at={[x, 0.1, -68.64]} phase={i * 1.23} />
        </group>)}
        <Town />
    </group>;
}

function Town() {
    const walls = ['#aa8970', '#bfad92', '#9c8c74', '#a77e66', '#909589'];
    return <group position={[0, 5.1, -87]}>
        {Array.from({ length: 19 }, (_, i) => {
            const x = (i - 9) * 12;
            const h = 4.55 + i % 4 * 0.92;
            const w = 8.5 + (i * 3) % 4;
            return <group key={i} position={[x, 0, (i * 5 % 4 - 2) * 2.3]}>
                <Block at={[0, h / 2, -0.3]} size={[w, h, 9.5]} color={walls[i % walls.length]} texture={groundNoise('#e0d2ae', [2, 2], 79)} />
                <mesh position={[0, h + 0.73, -0.3]} rotation={[0, Math.PI / 4, 0]} scale={[w * 0.77, 1.65, 7.65]} castShadow>
                    <cylinderGeometry args={[0.31, 1, 1, 4]} />
                    <meshStandardMaterial color={i % 3 === 1 ? '#66594b' : '#505853'} roughness={0.87} />
                </mesh>
                <Block at={[0, 1.64, 4.5]} size={[w * 0.53, 3.28, 0.31]} color="#5e5749" />
                <Batch items={[-1, 1].flatMap(side => [
                    { at: [side * w * 0.37, h - 1.3, 4.53], size: [1.03, 1.52, 0.19], color: '#404742' },
                    { at: [side * w * 0.32, 0.7, 5.41], size: [0.64, 1.37, 0.57], color: '#8b765a' },
                    { at: [side * w * 0.15, 1.53, 4.68], size: [0.075, 2.78, 0.07], color: '#8b7e65' },
                ])} />
            </group>;
        })}
        <group position={[24, 0, -16]}>
            <Block at={[0, 4.3, 0]} size={[6.4, 8.6, 8.1]} color="#98806d" />
            <Block at={[0, 9.6, 1.25]} size={[3.44, 5.1, 3.48]} color="#ab9076" />
            <Block at={[0, 9.8, 3.03]} size={[0.77, 1.7, 0.15]} color="#4d4844" />
            <Block at={[0, 11.8, 1.25]} size={[4, 0.37, 4]} color="#978371" />
            <mesh position={[0, 15.3, 1.25]} rotation={[0, Math.PI / 4, 0]} castShadow>
                <coneGeometry args={[2.78, 6.8, 4]} /><meshStandardMaterial color="#785342" roughness={0.84} />
            </mesh>
            <Block at={[0, 19.2, 1.25]} size={[0.13, 1.2, 0.13]} color="#524942" />
            <Block at={[0, 19.29, 1.25]} size={[0.71, 0.15, 0.15]} color="#524942" />
        </group>
        <Crane at={[-29, 0, 10]} />
        <Crane at={[51, 0, 10]} />
    </group>;
}

function Crane({ at }: { at: Point }) {
    return <group position={at} rotation={[0, -0.28, 0]}>
        <Block at={[0, 0.61, 0]} size={[5.6, 1.2, 5.7]} color="#767364" />
        <Batch shadow items={[
            ...[-1, 1].flatMap(x => [-1, 1].map(z => ({ at: [x * 1.36, 6.8, z * 1.24] as Point, size: [0.32, 12.3, 0.37] as Point, color: '#585e53' }))),
            ...Array.from({ length: 4 }, (_, i) => [-1, 1].map(side => ({ at: [0, 2.8 + i * 2.7, side * 1.24] as Point, size: [3.8, 0.22, 0.28] as Point, tilt: (i % 2 ? -1 : 1) * 0.77, color: '#6b6453' }))).flat(),
            ...Array.from({ length: 6 }, (_, i) => ({ at: [-3 + i * 2.3, 13.5, 0] as Point, size: [3.3, 0.16, 0.23] as Point, tilt: i % 2 ? -0.77 : 0.77, color: '#585e53' })),
        ]} />
        <Block at={[3, 14.56, 0]} size={[16, 0.36, 0.65]} color="#595e51" />
        <Block at={[3, 12.44, 0]} size={[16, 0.33, 0.53]} color="#575a4b" />
        <Block at={[9.4, 9.63, 0]} size={[0.077, 5.69, 0.077]} color="#383d38" />
        <Block at={[9.4, 6.79, 0.13]} size={[0.23, 0.36, 0.26]} color="#55574c" />
    </group>;
}

export function RampBoat({ at, turn = 0, run = 0, phase = 0 }: { at: Point; turn?: number; run?: number; phase?: number }) {
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const boat = useRef<THREE.Group>(null);
    const wake = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (still || !boat.current || !wake.current) return;
        const t = clock.elapsedTime;
        const cycle = (Math.sin(t * 0.29 + phase) + 1) / 2;
        boat.current.position.y = Math.sin(t * 1.45 + phase) * 0.13;
        boat.current.position.z = -run * cycle;
        boat.current.rotation.z = Math.sin(t * 1.15 + phase) * 0.026;
        wake.current.scale.x = 0.85 + cycle * 0.35;
    });
    return <group position={at} rotation={[0, turn, 0]}>
        <group ref={boat}>
            <Block at={[0, 0.55, 0.45]} size={[4.85, 1.35, 11.4]} color="#546261" />
            <Block at={[0, 0.81, 0.7]} size={[4.27, 0.18, 10.7]} color="#829088" />
            <Block at={[0, 0.42, -5.53]} size={[4.2, 0.21, 4.3]} color="#6c7973" />
            <Batch items={Array.from({ length: 8 }, (_, i) => ({
                at: [0, 0.56, -7.4 + i * 0.48], size: [3.95, 0.055, 0.14], color: '#909990',
            }))} />
            <Batch shadow items={[-1, 1].flatMap(side => [
                { at: [2.38 * side, 1.45, 0.3], size: [0.43, 1.5, 10.8], color: '#697874' },
                { at: [2.38 * side, 2.18, 0.3], size: [0.54, 0.16, 11], color: '#98a096' },
                { at: [1.83 * side, 1.03, -3.9], size: [0.14, 0.33, 2.99], color: '#514f44' },
            ])} />
            <Block at={[1.06, 2.36, 3.71]} size={[1.69, 1.54, 2.17]} color="#66746f" />
            <Block at={[1.06, 2.7, 2.6]} size={[1.35, 0.54, 0.08]} color="#3d4d4d" />
            <Block at={[1.06, 3.16, 3.71]} size={[1.84, 0.17, 2.31]} color="#919b8d" />
            <Block at={[1.73, 3.85, 4.2]} size={[0.11, 1.6, 0.12]} color="#5d695e" />
            {run > 0 && <group ref={wake} position={[0, 0, 0]}>
                <Batch items={[-1, 1].flatMap(side => Array.from({ length: 9 }, (_, i) => ({
                    at: [side * (1.85 + i * 0.35), 0.035, 3.05 + i * 1.91], size: [1.14 + i * 0.13, 0.026, 1.85], turn: side * 0.32, color: ['#849e95', '#9fb1a5', '#748f87'][i % 3],
                })))} />
            </group>}
            {run === 0 && <group ref={wake} />}
        </group>
    </group>;
}

export function FleetShip({ at, turn = 0, size = 1 }: { at: Point; turn?: number; size?: number }) {
    const hull = useMemo(() => {
        const shape = new THREE.Shape().moveTo(0, -38).quadraticCurveTo(4.8, -34, 5.15, -18)
            .lineTo(5.25, 26).quadraticCurveTo(4.85, 32.5, 3.5, 34).lineTo(-3.5, 34)
            .quadraticCurveTo(-4.85, 32.5, -5.25, 26).lineTo(-5.15, -18).quadraticCurveTo(-4.8, -34, 0, -38);
        return new THREE.ExtrudeGeometry(shape, { depth: 1.85, bevelThickness: 0.42, bevelSize: 0.27, bevelSegments: 1, steps: 1, curveSegments: 6 }).rotateX(-Math.PI / 2);
    }, []);
    useEffect(() => () => hull.dispose(), [hull]);
    return <group position={at} scale={size} rotation={[0, turn + Math.PI, 0]}>
        <mesh geometry={hull} position={[0, 0.22, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#58696b" roughness={0.7} metalness={0.14} />
        </mesh>
        <mesh geometry={hull} position={[0, 2.14, 0]} scale={[0.98, 0.17, 0.975]} receiveShadow>
            <meshStandardMaterial color="#83918a" roughness={0.75} />
        </mesh>
        <Block at={[0, 3.6, -8.7]} size={[7.4, 2.57, 22]} color="#768681" />
        <Block at={[0, 5.17, 0.08]} size={[6.6, 2.3, 7.2]} color="#87958f" />
        <Block at={[0, 6.41, 0]} size={[7.12, 0.37, 7.8]} color="#8c9990" />
        <Batch items={Array.from({ length: 7 }, (_, i) => ({
            at: [(i - 3) * 0.84, 5.67, 3.7], size: [0.6, 0.62, 0.1], color: '#465b5b',
        }))} />
        <Batch items={[-1, 1].flatMap(side => Array.from({ length: 13 }, (_, i) => ({
            at: [side * 4.98, 2.84, -23 + i * 3.9], size: [0.1, 0.85, 0.11], color: '#a7af9f',
        })))} />
        {[-1, 1].map(side => <Block key={side} at={[side * 4.99, 3.22, 0]} size={[0.095, 0.097, 49]} color="#a2aa9b" />)}
        {[-20, 25].map(z => <group key={z} position={[0, 2.51, z]} rotation={[0, z > 0 ? Math.PI : 0, 0]}>
            <Block at={[0, 0.72, 0]} size={[4.5, 1.44, 3.65]} color="#697a75" />
            <Block at={[0, 1.47, -0.17]} size={[4.05, 0.28, 3.2]} color="#818f87" />
            {[-1, 1].map(side => <group key={side} position={[side * 0.59, 1, -3.6]} rotation={[Math.PI / 2, 0, 0]}>
                <mesh castShadow>
                    <cylinderGeometry args={[0.127, 0.18, 4.3, 8]} />
                    <meshStandardMaterial color="#4f605b" roughness={0.65} />
                </mesh>
            </group>)}
        </group>)}
        <Block at={[0, 8.41, -1.7]} size={[0.27, 4.85, 0.24]} color="#53615b" />
        <Block at={[0, 9.15, -1.7]} size={[4.64, 0.15, 0.16]} color="#53615b" />
        <Block at={[0, 6.18, -8.2]} size={[2.1, 3.6, 1.71]} color="#66716b" />
        <Block at={[0, 8.04, -8.2]} size={[2.3, 0.39, 1.94]} color="#464e4c" />
        <Batch items={[-1, 1].flatMap(side => [-15, -12.7, 12, 15, 18].map(z => ({
            at: [side * 3.67, 2.62, z], size: [1.01, 0.27, 1.37], color: '#9b9f8d',
        })))} />
    </group>;
}

export function IncheonPort({ beat }: { beat: string }) {
    const landing = beat === 'landing';
    const chart = beat === 'incheon-choice';
    return <>
        <HarborWater at={[0, 0.3, 93]} width={800} length={376} />
        <Ribbon points={[[-120, 0.38, -55], [-64, 0.39, -55], [0, 0.4, -53], [56, 0.39, -58], [121, 0.38, -56]]} color="#7d6b53" width={landing ? 14 : 31} wet />
        <Ribbon points={[[-120, 0.42, -51], [-64, 0.43, -47], [0, 0.45, -45], [56, 0.42, -47], [121, 0.43, -53]]} color="#96846a" width={3.6} wet />
        <HarborFront landing={landing} />
        <MountainChain centers={[[-90, -18, 31, 25, 14], [-110, -22, 34, 20, 10], [-77, -25, 27, 19, 9], [61, -176, 63, 38, 21], [-72, -177, 109, 65, 39]]} />
        <Block at={[-87, 2.2, -12]} size={[10, 4.4, 5.6]} color="#837e67" turn={0.12} />
        <Block at={[-87, 3.42, -9.16]} size={[5.9, 0.49, 0.15]} color="#454840" turn={0.12} />
        <Block at={[-87, 4.47, -12]} size={[10.7, 0.52, 6.03]} color="#938b72" turn={0.12} />
        <Grove count={26} seed={29} strips={[[0, -136, 140, 24], [-107, -16, 20, 12]]} />
        <FleetShip at={[-80, 0.27, 141]} />
        <FleetShip at={[66, 0.31, 158]} turn={0.1} size={0.93} />
        <FleetShip at={[128, 0.31, 111]} turn={-0.15} size={0.72} />
        {[[-20, -38], [2.7, -48], [18, -35], [43, -24], [-35, 0]].map(([x, z], i) => (
            <RampBoat key={i} at={[x, 0.32, z]} turn={i % 2 ? 0.03 : -0.09} run={landing ? 10 : 3} phase={i * 0.4} />
        ))}
        {landing && <>
            <RampBoat at={[-7.4, 0.35, -58.6]} />
            <RampBoat at={[8.8, 0.35, -57.6]} />
            {[-44,-23,-3,19,44].map((x,i) => <group key={x}>
                <RampBoat at={[x, .35, -42]} run={12} phase={i * 1.2} />
                <People at={[x, .44, -65]} count={44} seed={52+i} spread={15} military />
            </group>)}
        </>}
        {!landing && <>
            <Block at={[-80, 2.76, 167.4]} size={[9.4, 0.21, 11.3]} color="#78857b" texture={groundNoise('#acb0a0', [3, 2])} />
            <PeriodFigure id="macarthur" at={[-82.1, 2.88, 167.6]} facing={0.45} gesture={chart ? 'read' : 'wait'} />
            <Flag position={[-83.5, 2.85, 163.9]} kind="un" height={7.3} size={0.92} />
        </>}
        {chart && <group position={[-77.9, 5.24, 168.4]} rotation={[0, 0.4, 0]}><MapBoard mode="incheon" w={4.7} h={4.2} /></group>}
        <DriftingSmoke at={[-20, 5, -101]} height={landing ? 21 : 14} />
        <DriftingSmoke at={[31, 5, -99]} height={24} phase={0.27} />
        <Flyover center={[2, 0, -62]} radius={68} height={22} phase={1.49} />
    </>;
}
