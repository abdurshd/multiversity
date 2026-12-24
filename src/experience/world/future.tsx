import { Mood } from '../look/Mood';
import { Quarter, type Plot } from '../look/Quarter';
import { MushroomCloud } from './coldwar/Blast';
import { IceDistrict } from './places/IceDistrict';
import { Lagoon } from './places/Lagoon';
/* Future Earth worlds: the Lagos summit behind the seawall (2100), Olympus Station on Mars
   (2150), the Swarm's station beside the Sun (2200) and the Galactic Council (3000). */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Wood, type Planted } from '../look/Wood';
import type { Vec3 } from '../types';
import { Flag } from './civilwar';
import { Sea } from '../look/Sea';
import { groundNoise, softSprite } from './textures';
import { mulberry32 } from './parts';
import type { Placement } from './greatwar/scenery';
import { b, Crowd, InstancedBoxes, Lamps, SmokeColumn, useStage } from './modern/kit';

const citizens = ['#e8e2d6', '#2f6d8a', '#d9a441', '#7a3a52', '#3e7a5a', '#c45a3a', '#4a4e6a'];

/** Slowly spinning group (holograms, rings, collector swarms). */
function Spin({ speed, axis = 'y', children, position, rotation }: { speed: number; axis?: 'x' | 'y' | 'z'; children: ReactNode; position?: Vec3; rotation?: Vec3 }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => { if (ref.current) ref.current.rotation[axis] += dt * speed; });
    return <group position={position} rotation={rotation}><group ref={ref}>{children}</group></group>;
}

function Glow({ at, radius, color, intensity = 2, opacity = 1 }: { at: Vec3; radius: number; color: string; intensity?: number; opacity?: number }) {
    return (
        <mesh position={at}>
            <sphereGeometry args={[radius, 24, 16]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} transparent={opacity < 1} opacity={opacity} fog={false} />
        </mesh>
    );
}

/** Air taxis shuttling across the sky. */
function AirTraffic({ count, height, span, seed }: { count: number; height: number; span: number; seed: number }) {
    const group = useRef<THREE.Group>(null);
    const lanes = useMemo(() => {
        const random = mulberry32(seed);
        return Array.from({ length: count }, () => ({ z: -80 + random() * 100, y: height + random() * 20, speed: (random() > 0.5 ? 1 : -1) * (14 + random() * 10), phase: random() * span }));
    }, [count, height, span, seed]);
    useFrame(({ clock }) => {
        group.current?.children.forEach((c, i) => {
            const l = lanes[i];
            const x = ((clock.elapsedTime * l.speed + l.phase) % span + span) % span - span / 2;
            c.position.set(x, l.y, l.z);
            c.rotation.y = l.speed > 0 ? Math.PI / 2 : -Math.PI / 2;
        });
    });
    return (
        <group ref={group}>
            {lanes.map((_, i) => (
                <group key={i}>
                    <mesh scale={[1.2, 0.7, 3]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#f2f4f6" metalness={0.5} roughness={0.3} /></mesh>
                    <mesh position={[0, -0.2, -2.6]}><boxGeometry args={[0.6, 0.3, 0.3]} /><meshStandardMaterial color="#64c8ff" emissive="#64c8ff" emissiveIntensity={2} /></mesh>
                </group>
            ))}
        </group>
    );
}

// ─── Lagos, 2100 ───────────────────────────────────────────────────────────

const TOWERS: [number, number][] = [[-70, -30], [-92, 0], [-64, 30], [-110, -40], [-120, 20], [74, -34], [96, -4], [70, 34], [118, -30], [124, 16], [40, -110], [-40, -120], [0, -140]];

/** Glass towers with hanging gardens, or what a fire has left of them. */
function Towers({ silent }: { silent: boolean }) {
    const { plots, trim } = useMemo(() => {
        const random = mulberry32(101), plots: Plot[] = [], trim: Placement[] = [];
        for (const [x, z] of TOWERS) {
            const h = 40 + random() * 60, w = 12 + random() * 8;
            if (silent) {
                // each tower has broken into quarters of different heights, with bent steel above
                for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
                    const high = h * (.3 + random() * .62);
                    plots.push({ x: x + a * w / 4, z: z + c * w / 4, wide: w / 2, deep: w / 2, high });
                    for (let i = 0; i < 3; i++) trim.push(b(x + a * w / 4 + (random() - .5) * w * .4, high + 1.6, z + c * w / 4 + (random() - .5) * w * .4, .28, 5 + random() * 5, .28, '#2b2725', [(random() - .5) * .9, 0, (random() - .5) * .9]));
                }
                for (let i = 0; i < 9; i++) trim.push(b(x + (random() - .5) * w * 2, .6, z + (random() - .5) * w * 2, 1.5 + random() * 3, 1 + random() * 1.6, 1.5 + random() * 3, random() > .5 ? '#4a443f' : '#3a3634', [random(), random() * 3, random()]));
                continue;
            }
            plots.push({ x, z, wide: w, deep: w, high: h * .7 }, { x, z, wide: w * .74, deep: w * .74, high: h });
            for (let y = 8; y < h * .7; y += 8) {
                trim.push(b(x, y, z, w + 1.4, .5, w + 1.4, '#e8eef2'));
                for (const side of [-1, 1]) if (random() > .35) trim.push(b(x + (random() - .5) * w * .5, y + .8, z + side * (w / 2 + .3), w * (.3 + random() * .3), 1.1, .9, random() > .5 ? '#4f8a4a' : '#3f7440'));
            }
            trim.push(b(x, h + 1.5, z, w * .4, 3, w * .4, '#dfe8ec'));
        }
        return { plots, trim };
    }, [silent]);
    return <>
        <Quarter plots={plots} style="tower" soot={silent ? .8 : 0} />
        <InstancedBoxes shadow items={trim} />
        {silent && [[-92, 0], [74, -34], [-40, -120]].map(([x, z]) => <SmokeColumn key={x} at={[x, 30, z]} height={60} color="#2a2624" spread={2} />)}
    </>;
}

function Turbines() {
    const blades = useRef<THREE.Group>(null);
    useFrame((_, dt) => { blades.current?.children.forEach((c) => { c.rotation.z += dt * 0.9; }); });
    const xs = [-120, -70, 70, 120];
    return (
        <group>
            <InstancedBoxes items={xs.map((x) => b(x, 46, -66, 1.4, 44, 1.4, '#e8ecee'))} />
            <group ref={blades}>
                {xs.map((x) => (
                    <group key={x} position={[x, 68, -64.6]}>
                        {[0, 1, 2].map((k) => <mesh key={k} rotation={[0, 0, (k * Math.PI * 2) / 3]} position={[0, 0, 0]}><boxGeometry args={[1, 26, 0.3]} /><meshStandardMaterial color="#f4f6f8" /></mesh>)}
                    </group>
                ))}
            </group>
        </group>
    );
}

/** The council pavilion: a round glass hall with the planet turning at its back. */
function Pavilion({ dark }: { dark: boolean }) {
    // open towards the square, so the hall can be seen into and walked up to
    const columns = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2 + Math.PI / 12)
        .filter((a) => Math.sin(a) < 0.55)
        .map((a) => b(Math.cos(a) * 12, 6.6, Math.sin(a) * 12 - 32, 0.7, 13, 0.7, dark ? '#55524c' : '#f1f4f5')), [dark]);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.18, -32]}>
                <cylinderGeometry args={[13.4, 14, 0.36, 48]} />
                <meshStandardMaterial color={dark ? '#4b4843' : '#eef1f2'} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.4, -32]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[9.2, 9.6, 48]} />
                <meshStandardMaterial color="#64c8ff" emissive="#64c8ff" emissiveIntensity={dark ? 0 : 1.6} />
            </mesh>
            <InstancedBoxes shadow items={columns} />
            <mesh position={[0, 13.3, -32]}>
                <cylinderGeometry args={[14.2, 13.2, 0.5, 48]} />
                <meshStandardMaterial color={dark ? '#3d3a36' : '#dff1f8'} transparent opacity={dark ? 0.9 : 0.34} roughness={0.1} metalness={0.2} />
            </mesh>
            <mesh position={[0, 13.7, -32]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[13.8, 0.28, 8, 64]} />
                <meshStandardMaterial color={dark ? '#3d3a36' : '#f4f6f7'} roughness={0.4} metalness={0.3} />
            </mesh>
            {/* the planet model the three plans are argued over */}
            <mesh castShadow position={[0, 1.4, -40.5]}>
                <cylinderGeometry args={[1.5, 2.2, 2.4, 20]} />
                <meshStandardMaterial color="#2a3038" roughness={0.5} metalness={0.4} />
            </mesh>
            {!dark && <Spin speed={0.3} position={[0, 7.4, -40.5]}>
                <mesh><sphereGeometry args={[3.4, 24, 16]} /><meshStandardMaterial color="#8fdcff" emissive="#3aa0ff" emissiveIntensity={1.5} wireframe /></mesh>
                <mesh><sphereGeometry args={[3.1, 24, 16]} /><meshStandardMaterial color="#2a7ab8" emissive="#2a7ab8" emissiveIntensity={0.7} transparent opacity={0.4} /></mesh>
            </Spin>}
        </group>
    );
}

/** A glass stretch of the seawall: the ocean stands higher than the street. */
function SeaWindow({ silent }: { silent: boolean }) {
    const fish = useRef<THREE.Group>(null);
    const school = useMemo(() => {
        const random = mulberry32(57);
        return Array.from({ length: 18 }, () => ({ y: 3 + random() * 13, speed: 1.6 + random() * 2.4, phase: random() * 72, size: 0.5 + random() * 0.7 }));
    }, []);
    useFrame(({ clock }) => {
        fish.current?.children.forEach((child, i) => {
            const f = school[i];
            child.position.set(((clock.elapsedTime * f.speed + f.phase) % 72) - 36, f.y + Math.sin(clock.elapsedTime * 0.7 + f.phase) * 0.5, -63.4);
        });
    });
    const frame = useMemo(() => [
        b(0, 21.6, -64, 72, 4.8, 6, '#b8b4aa'), b(0, 0.6, -61.6, 72, 1.2, 1.6, '#8e8a80'),
        ...[-36, -24, -12, 0, 12, 24, 36].map((x) => b(x, 10, -61.2, 0.9, 19, 1.1, '#e8ecee')),
    ], []);
    return (
        <group>
            <InstancedBoxes shadow items={frame} />
            <mesh position={[0, 9.8, -65.4]}>
                <boxGeometry args={[72, 18.4, 3.4]} />
                <meshStandardMaterial color={silent ? '#28383a' : '#1b6f96'} emissive={silent ? '#0a1414' : '#0d4a6e'} emissiveIntensity={0.55} roughness={0.3} />
            </mesh>
            {!silent && <group ref={fish}>
                {school.map((f, i) => (
                    <mesh key={i} scale={[f.size * 2.2, f.size * 0.7, 0.2]}>
                        <sphereGeometry args={[0.6, 8, 6]} />
                        <meshStandardMaterial color="#bfe9f5" emissive="#7fd0ea" emissiveIntensity={0.5} />
                    </mesh>
                ))}
            </group>}
            <mesh position={[0, 10, -61.4]}>
                <boxGeometry args={[71, 19, 0.5]} />
                <meshStandardMaterial color="#bfe8f7" transparent opacity={0.2} roughness={0.03} metalness={0.3} />
            </mesh>
            {/* waterline mark: how high the sea stands outside */}
            {!silent && <mesh position={[0, 18.2, -61.05]}>
                <boxGeometry args={[71, 0.22, 0.2]} />
                <meshStandardMaterial color="#ffffff" emissive="#bfefff" emissiveIntensity={1.4} />
            </mesh>}
        </group>
    );
}

/** Raised beds with shade trees: the city grew green when it stopped burning fuel. */
function Planters({ spots, dead }: { spots: [number, number][]; dead: boolean }) {
    const trees = useMemo(() => spots.map(([x, z], i): Planted => ({ at: [x, 1.4, z], tall: 12 + i % 3 * 1.6, species: dead ? 'bare' : i % 4 === 0 ? 'palm' : 'oak' })), [spots, dead]);
    return (
        <group>
            <InstancedBoxes shadow items={spots.flatMap(([x, z]) => [
                b(x, 0.7, z, 5, 1.4, 5, dead ? '#5c5852' : '#eef1f2'), b(x, 1.42, z, 4.4, 0.1, 4.4, dead ? '#3b3530' : '#3f6b3a'),
            ])} />
            <Wood trees={trees} />
        </group>
    );
}

/** Four missiles climbing out of the silo field. */
function Launch() {
    const group = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        group.current?.children.forEach((child, i) => {
            const t = Math.max(0, clock.elapsedTime % 40 - 5 - i * 1.4);
            child.position.y = 2 + t * t * 1.8;
        });
    });
    return (
        <group ref={group}>
            {[-30, -10, 10, 30].map((x) => (
                <group key={x} position={[x, 2, -50]}>
                    <mesh castShadow><cylinderGeometry args={[1.3, 1.5, 12, 14]} /><meshStandardMaterial color="#d8dde2" metalness={0.5} roughness={0.35} /></mesh>
                    <mesh position={[0, 7.6, 0]}><coneGeometry args={[1.3, 3.4, 14]} /><meshStandardMaterial color="#c8432a" /></mesh>
                    <mesh position={[0, -8, 0]}><coneGeometry args={[1.6, 6, 12]} /><meshStandardMaterial color="#ffd27a" emissive="#ff8a2a" emissiveIntensity={3} transparent opacity={0.9} /></mesh>
                    <pointLight position={[0, -8, 0]} color="#ff9a4a" intensity={220} distance={70} />
                </group>
            ))}
        </group>
    );
}

const LAGOS_PLANTERS: [number, number][] = [[-16, 30], [16, 30], [-18, 6], [18, -2], [-50, -34], [50, -30], [-34, -44], [52, 34], [-56, 38]];

export function Earth2100() {
    const { id, ending } = useStage();
    const silent = id === 'great-silence' || (ending?.startsWith('silent-earth') ?? false);
    const federation = id === 'federation-born';
    const upload = id === 'upload';
    const battle = id === 'coup-battle';
    const coup = id === 'raskin-moves';
    const launching = id === 'launch';
    const tents = useMemo(() => {
        const out: Placement[] = [];
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out.push(b(-53 + c * 6, 0.8, 6 + r * 6, 3.2, 3.2, 4.6, (r + c) % 2 ? '#e8e4da' : '#d6d0c2', [0, 0, Math.PI / 4]));
        // the water point every family queues at
        out.push(b(-33, 3, 28, 3.4, 6, 3.4, '#3f8fb8'), b(-33, 6.3, 28, 3.8, 0.5, 3.8, '#e8ecee'), b(-33, 1.2, 25.8, 1.6, 0.3, 1, '#9aa0a8'));
        return out;
    }, []);
    const panels = useMemo(() => {
        const out: Placement[] = [];
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
            out.push(b(33 + c * 4.8, 1.5, 4 + r * 5.2, 4.2, 0.18, 3.2, '#1e3a66', [-0.5, 0, 0]));
            out.push(b(33 + c * 4.8, 0.6, 4.6 + r * 5.2, 0.3, 1.2, 0.3, '#aab2b8'));
        }
        return out;
    }, []);
    const lines = useMemo(() => {
        const out: Placement[] = [];
        for (let x = -144; x <= 144; x += 12) out.push(b(x, 0.07, -10, 0.16, 0.02, 118, '#aeb3b1'));
        for (let z = -64; z <= 44; z += 12) out.push(b(0, 0.07, z, 298, 0.02, 0.16, '#aeb3b1'));
        return out;
    }, []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.05, -10]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 120]} />
                <meshStandardMaterial color={silent ? '#5f5b55' : '#d5d8d4'} roughness={0.82} />
            </mesh>
            <InstancedBoxes items={lines} />
            {!silent && <InstancedBoxes glow={1.5} items={[b(-3.2, 0.1, 9, 0.28, 0.04, 56, '#64c8ff'), b(3.2, 0.1, 9, 0.28, 0.04, 56, '#64c8ff')]} />}
            {/* the seawall, with the raised sea behind it */}
            <InstancedBoxes shadow items={[
                b(-103, 12, -64, 134, 24, 6, silent ? '#5a5650' : '#b8b4aa'), b(103, 12, -64, 134, 24, 6, silent ? '#5a5650' : '#b8b4aa'),
                b(0, 24.6, -64, 340, 1.2, 7, silent ? '#4a4640' : '#8e8a80'),
                b(-103, 3, -59, 134, 6, 4, silent ? '#4f4b45' : '#a6a298', [0.5, 0, 0]), b(103, 3, -59, 134, 6, 4, silent ? '#4f4b45' : '#a6a298', [0.5, 0, 0]),
                ...[-150, -120, -90, -60, 60, 90, 120, 150].map((x) => b(x, 12, -60.4, 2.4, 24, 2.4, silent ? '#4f4b45' : '#a29e94')),
            ]} />
            <SeaWindow silent={silent} />
            {!silent && !battle && <Lagoon/>}
            <Sea color={silent ? '#3a4a4a' : '#2a6a8a'} y={18} z={-380} size={900} depth={620} rough={silent} />
            <Towers silent={silent} />
            {!silent && <Turbines />}
            {/* the silo field the general wants to use */}
            <InstancedBoxes shadow items={[-30, -10, 10, 30].flatMap((x) => [b(x, 0.3, -50, 9, 0.6, 9, '#8a8a84'), b(x + 3.4, 1.2, -50, 1, 1.8, 1, '#c8432a')])} />
            {!launching && [-30, -10, 10, 30].map((x) => (
                <mesh key={x} position={[x, 0.7, -50]}><cylinderGeometry args={[3.2, 3.2, 0.4, 24]} /><meshStandardMaterial color="#52565a" metalness={0.6} roughness={0.4} /></mesh>
            ))}
            {launching && <Launch />}
            <Pavilion dark={silent} />
            <Planters spots={LAGOS_PLANTERS} dead={silent} />
            {!battle && !silent && <>
                <InstancedBoxes shadow items={tents} />
                <InstancedBoxes items={panels} metal={0.5} />
                <Crowd spots={[{ at: [-42, 0, 32], count: 14, spread: 7, facing: 0.4 }, { at: [-40, 0, 2], count: 8, spread: 6, facing: 1.2 }, { at: [16, 0, 22], count: 5, spread: 4, facing: -1 }]} palette={citizens} seed={111} />
                <AirTraffic count={6} height={38} span={320} seed={7} />
                {[-17, 17].map((x) => <Flag key={x} position={[x, 0, -22]} kind="un" height={14} size={1.5} />)}
                <Lamps lit points={[[-9, 0, 18], [9, 0, 18], [-9, 0, -4], [9, 0, -4], [-30, 0, -14], [30, 0, -14]]} height={8} color="#e8ecee" />
            </>}
            {(coup || launching) && <Crowd spots={[{ at: [0, 0, -46], count: 26, spread: 26, facing: 0 }]} palette={['#3a3f46', '#2c3036', '#4a4f56']} seed={131} scale={4.4} />}
            {federation && <>
                {[-40, -28, 28, 40].map((x) => <Flag key={x} position={[x, 0, -18]} kind="earth" height={16} size={1.6} />)}
                <Crowd spots={[{ at: [0, 0, 14], count: 50, spread: 26, facing: Math.PI }]} palette={citizens} seed={113} />
                <Rocket at={[120, 0, -150]} />
            </>}
            {upload && <>
                {[-26, 26].map((x) => (
                    <group key={x}>
                        <InstancedBoxes glow={1.2} items={[b(x, 30, -40, 6, 60, 6, '#e8f6ff')]} />
                        <Glow at={[x, 64, -40]} radius={3} color="#64c8ff" intensity={3} />
                    </group>
                ))}
                <Crowd spots={[{ at: [-26, 0, -8], count: 30, spread: 6, facing: Math.PI }, { at: [26, 0, -8], count: 30, spread: 6, facing: Math.PI }]} palette={citizens} seed={117} march={1.6} />
            </>}
            {silent && <>
                <Mood top="#3b2f36" horizon="#a8704e" sun="#ffae78" cover={.78} />
                <MushroomCloud at={[-160, 0, -460]} size={1.3} />
                <MushroomCloud at={[140, 0, -560]} size={1.1} delay={3} />
                <SmokeColumn at={[-70, 60, -30]} height={50} color="#2e2a28" />
                <SmokeColumn at={[96, 50, -4]} height={50} color="#2e2a28" />
            </>}
            <hemisphereLight args={silent ? ['#b07a5a', '#2a201a', 0.35] : ['#eef4f6', '#6a7a6a', 0.45]} />
        </group>
    );
}

function Rocket({ at }: { at: Vec3 }) {
    const ref = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime % 18;
        if (ref.current) ref.current.position.set(at[0], at[1] + t * t * 1.4, at[2]);
    });
    return (
        <group ref={ref} position={at}>
            <mesh position={[0, 16, 0]}><cylinderGeometry args={[3, 3, 32, 16]} /><meshStandardMaterial color="#f2f4f6" metalness={0.3} roughness={0.4} /></mesh>
            <mesh position={[0, 35, 0]}><coneGeometry args={[3, 7, 16]} /><meshStandardMaterial color="#2f5d8a" /></mesh>
            <mesh position={[0, -6, 0]} scale={[1, 2.2, 1]}><coneGeometry args={[3.4, 10, 12]} /><meshStandardMaterial color="#ffb050" emissive="#ff8a2a" emissiveIntensity={3} transparent opacity={0.85} /></mesh>
        </group>
    );
}

// ─── Mars, 2150 ────────────────────────────────────────────────────────────

function Dome({ at, radius }: { at: Vec3; radius: number }) {
    const inside = useMemo(() => {
        const random = mulberry32(Math.round(at[0] * 7 + at[2]));
        const out: Placement[] = [];
        for (let i = 0; i < 9; i++) {
            const a = random() * Math.PI * 2, d = random() * radius * 0.6;
            const h = 2 + random() * radius * 0.5;
            out.push(b(at[0] + Math.cos(a) * d, h / 2, at[2] + Math.sin(a) * d, 2.4 + random() * 3, h, 2.4 + random() * 3, random() > 0.5 ? '#e8e2d6' : '#d6cdbd'));
        }
        for (let i = 0; i < 10; i++) {
            const a = random() * Math.PI * 2, d = random() * radius * 0.75;
            out.push(b(at[0] + Math.cos(a) * d, 1.4, at[2] + Math.sin(a) * d, 2.2, 2.8, 2.2, '#4f8a4a'));
        }
        return out;
    }, [at, radius]);
    return (
        <group>
            <InstancedBoxes shadow items={inside} />
            <mesh position={at}>
                <sphereGeometry args={[radius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#cfe8ff" transparent opacity={0.28} roughness={0.05} metalness={0.3} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={at} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[radius - 0.4, radius + 0.8, 40]} />
                <meshStandardMaterial color="#8a8e92" side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
}

/** The magnetic launch rail; `firing` sends glowing rocks up it. */
function MassDriver({ firing }: { firing: boolean }) {
    const rock = useRef<THREE.Mesh>(null);
    const start = new THREE.Vector3(34, 3, -4), end = new THREE.Vector3(42, 46, -130);
    const dir = end.clone().sub(start);
    const length = dir.length();
    const pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
    const yaw = Math.atan2(dir.x, dir.z);
    useFrame(({ clock }) => {
        if (!rock.current) return;
        const t = (clock.elapsedTime * 0.5) % 1.4;
        const p = start.clone().add(dir.clone().multiplyScalar(t));
        rock.current.position.copy(p);
        rock.current.visible = firing;
    });
    return (
        <group>
            <group position={start.clone().add(dir.clone().multiplyScalar(0.5)).toArray()} rotation={[0, yaw, 0]}>
                <group rotation={[-pitch, 0, 0]}>
                    <InstancedBoxes shadow items={[b(0, 0, 0, 5, 1.4, length, '#5a5e64'), b(-2, 1, 0, 0.6, 0.8, length, '#9aa0a8'), b(2, 1, 0, 0.6, 0.8, length, '#9aa0a8')]} />
                    {Array.from({ length: 14 }, (_, i) => (
                        <mesh key={i} position={[0, 1.6, -length / 2 + 6 + i * (length - 12) / 13]}>
                            <torusGeometry args={[3.4, 0.5, 8, 20]} />
                            <meshStandardMaterial color="#c8ccd2" emissive="#ff8a3a" emissiveIntensity={firing ? 2 : 0} metalness={0.6} />
                        </mesh>
                    ))}
                </group>
            </group>
            <InstancedBoxes shadow items={Array.from({ length: 7 }, (_, i) => {
                const p = start.clone().add(dir.clone().multiplyScalar((i + 1) / 8));
                return b(p.x, p.y / 2, p.z, 1.6, p.y, 1.6, '#6a6e74');
            })} />
            <mesh ref={rock}><dodecahedronGeometry args={[2.4]} /><meshStandardMaterial color="#ffb060" emissive="#ff7a2a" emissiveIntensity={3} /></mesh>
        </group>
    );
}

function Lander({ at, color = '#f2f4f6', heading = 0 }: { at: Vec3; color?: string; heading?: number }) {
    return (
        <group position={at} rotation={[0, heading, 0]}>
            <mesh position={[0, 9, 0]} castShadow><cylinderGeometry args={[3, 4.2, 14, 16]} /><meshStandardMaterial color={color} metalness={0.4} roughness={0.4} /></mesh>
            <mesh position={[0, 18, 0]} castShadow><coneGeometry args={[3, 5, 16]} /><meshStandardMaterial color={color} metalness={0.4} roughness={0.4} /></mesh>
            <InstancedBoxes shadow items={[0, 1, 2, 3].map((k) => {
                const a = (k * Math.PI) / 2;
                return b(Math.cos(a) * 4.4, 2, Math.sin(a) * 4.4, 0.6, 4.4, 0.6, '#6a6e74', [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4]);
            })} />
        </group>
    );
}

function Rover({ at, heading = 0, color = '#d8dde2' }: { at: Vec3; heading?: number; color?: string }) {
    return (
        <group position={at} rotation={[0, heading, 0]} scale={1.4}>
            <InstancedBoxes shadow metal={.24} items={[
                b(0,1.6,0,2.6,1.2,5.4,color), b(0,2.6,.8,2.2,1,2.4,'#293e52'),
                b(0,3.15,.8,2.44,.19,2.57,color), b(0,2.65,2.04,.12,.97,.11,color),
                b(0,2.33,-1.7,2.21,.23,1.55,'#263d5a'),
                ...Array.from({length:8},(_,i)=>b(-.98+i*.28,2.46,-1.7,.03,.028,1.55,'#8eacbf')),
                b(-.95,3.4,-.79,.11,2.4,.11,'#67757d'), b(-.95,4.59,-.79,1.02,.41,.38,color),
                ...[-1,1].flatMap(side=>[
                    b(side*.94,1.81,2.72,.47,.29,.12,'#fcdfa2'), b(side*.95,1.4,-2.72,.41,.26,.12,'#c75334'),
                    b(side*1.14,2.65,.32,.11,1,.13,color), b(side*1.32,1.39,0,.12,.27,5.27,'#c97c35'),
                    ...[-1.8,0,1.8].map(z=>b(side*1.41,.94,z,.36,.33,1.33,'#8b8d84',[.22,0,0])),
                ]),
            ]} />
            <InstancedBoxes items={[-1.5,1.5].flatMap(x=>Array.from({length:26},(_,j)=>
                b(x,.059,-2.7-j*.42,.63,.016,.15,'#89512f',[0,x*.1,0])))} />
            {[-1.8, 0, 1.8].flatMap((z) => [-1, 1].map((s) => (
                <mesh key={`${z}${s}`} position={[s * 1.5, 0.7, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.7, 0.7, 0.5, 12]} /><meshStandardMaterial color="#2a2b2c" /></mesh>
            )))}
        </group>
    );
}

function MarsHorizon() {
    const drift = useRef<THREE.Group>(null);
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => {
        if (drift.current && !still) drift.current.position.x = Math.sin(clock.elapsedTime * .13) * 19;
    });
    const mesas = useMemo(() => {
        const random = mulberry32(2150);
        return Array.from({ length: 38 }, (_, i) => {
            const x = i * 10 - 190;
            const height = 12 + 15 * Math.cos(i * .46) ** 2 + random() * 11;
            return [x, height, -130 - random() * 30, 11 + random() * 12];
        });
    }, []);
    return <>
        <instancedMesh args={[undefined, undefined, mesas.length]} ref={mesh => {
            if (!mesh) return;
            const pose = new THREE.Object3D();
            mesas.forEach(([x, h, z, width], i) => {
                pose.position.set(x, h * .45, z);
                pose.scale.set(width, h, width);
                pose.rotation.y = i * .7;
                pose.updateMatrix();
                mesh.setMatrixAt(i, pose.matrix);
                mesh.setColorAt(i, new THREE.Color(i % 2 ? '#9c5744' : '#8b4e3b'));
            });
            mesh.instanceMatrix.needsUpdate = true;
            if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
            mesh.computeBoundingSphere();
        }}>
            <cylinderGeometry args={[.48, 1, 1, 7]} />
            <meshStandardMaterial flatShading roughness={1} />
        </instancedMesh>
        <group ref={drift}>
            {mesas.filter((_, i) => i % 4 === 0).map(([x, h], i) =>
                <sprite key={i} position={[x, 3 + i % 3, -69 - i * 3]} scale={[114, h, 1]}>
                    <spriteMaterial map={softSprite()} color="#efac79" opacity={.46} depthWrite={false} transparent />
                </sprite>)}
        </group>
    </>;
}

function SolarYard({parked}:{parked:boolean}){
    const convoy=useRef<THREE.Group>(null);
    const dish=useRef<THREE.Group>(null);
    const still=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
    const yard=useMemo(()=>{
        const metal='#cab49d',blue='#273b60',parts:Placement[]=[];
        for(const s of [-1,1])for(let i=0;i<3;i++){
            const x=s*13+3,z=30-i*14;
            parts.push(b(x,1.51,z,.7,3,.72,metal),b(x,3.06,z,9.36,.41,5.78,'#868a8b',[.44,0,0]));
            for(let row=0;row<5;row++)for(let col=0;col<8;col++){
                const dz=(row-2)*1.11;
                parts.push(b(x+(col-3.5)*1.15,3.31-Math.sin(.44)*dz,z+Math.cos(.44)*dz,1.07,.14,1.04,
                    (row+col)%3?blue:'#375981',[.44,0,0]));
            }
        }
        for(const s of [-1,1])for(let i=0;i<17;i++){
            const z=34-i*3.1,x=4+s*5;
            parts.push(b(x,.16,z,.38,.16,2.38,i%3?'#ece7c4':'#f08d37'));
            if(i%4===0)parts.push(b(x,.84,z,.47,1.36,.56,'#5a5148'),b(x,1.73,z,.43,.45,.47,'#a8e8ed'));
        }
        for(let i=0;i<15;i++)parts.push(b(-5+(i%3)*1.65,.81+Math.floor(i/6)*1.48,24+Math.floor(i%6/3)*1.67,1.5,1.42,1.52,i%3?'#d78533':'#d9b894'));
        parts.push(b(-7,4.35,15,1.65,8.6,1.65,metal));
        return parts;
    },[]);
    useFrame(({clock})=>{
        if(still)return;
        if(convoy.current && !parked){
            const t=clock.elapsedTime*.23;
            convoy.current.position.x=2+Math.sin(t)*13;
            convoy.current.rotation.y=Math.atan(24*Math.cos(t));
        }
        if(dish.current)dish.current.rotation.y=.48*Math.sin(clock.elapsedTime*.43);
    });
    return <>
        <InstancedBoxes items={yard} shadow metal={.32}/>
        <group ref={dish} position={[-7,9,15]}>
            <group rotation-x={.83}>
                <mesh castShadow>
                    <sphereGeometry args={[5,20,10,0,Math.PI*2,2.24,.90]}/>
                    <meshStandardMaterial side={THREE.DoubleSide} color="#ffe9cc" metalness={.3}/>
                </mesh>
                <InstancedBoxes shadow items={[b(0,-2.36,0,.24,4.9,.24,'#666675'),b(0,0,0,.87,.72,.86,'#dd743e')]}/>
            </group>
        </group>
        <group ref={convoy} position={parked?[-18,0,-10]:[-7,0,-10]} rotation-y={1.57}><Rover at={[0,0,0]}/></group>
        <Crowd spots={[-1,1].map(s=>({at:[4+7*s,.05,17],count:4,spread:4,facing:Math.PI}))}
            palette={['#eee8df','#b86832','#d3c7b9']} scale={4.83} seed={49} stroll={8} suited/>
        <pointLight position={[6,5,28]} distance={19} intensity={117} color="#9fe7ff"/>
    </>;
}

export function Mars2150() {
    const { id, ending } = useStage();
    const conquered = id === 'mars-taken' || ending === 'sol-hegemony';
    const firing = id === 'rocks-fall' || ending === 'silent-earth-mars';
    const battle = id === 'mars-battle';
    const twin = id === 'twin-worlds';
    const regolith = useMemo(() => groundNoise('#c98f62', [16, 12]), []);
    const rig = useMemo<Placement[]>(() => [
        ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => b(-38 + x * 2.4, 9, 10 + z * 2.4, 0.5, 18, 0.5, '#8a8e92', [z * 0.08, 0, -x * 0.08])),
        b(-38, 18.4, 10, 3, 0.6, 3, '#8a8e92'), b(-38, 4, 10, 1, 8, 1, '#5a5e64'),
        b(-30, 2, 16, 8, 0.8, 1.4, '#5a5e64', [0, 0.6, 0.15]),
        b(-6, 2, -36, 14, 4, 8, '#e2ded4'), b(6, 2.5, -40, 10, 5, 10, '#d6d0c2'), b(0, 1.2, -36, 30, 0.6, 1.6, '#9aa0a8'),
    ], []);
    const rocks = useMemo<Placement[]>(() => Array.from({ length: 70 }, (_, i) => {
        const x = -120 + ((i * 53) % 240);
        const z = -80 + ((i * 97) % 150);
        const size = 0.5 + ((i * 31) % 10) * 0.16;
        return b(x, size * 0.3, z, size * 1.5, size * 0.7, size * 1.1, i % 3 ? '#8f5a3c' : '#a8724e', [0.2 * (i % 4), i * 1.3, 0.15 * (i % 3)]);
    }), []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.05, -10]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[260, 160]} />
                <meshStandardMaterial map={regolith} color="#e6bd98" roughness={1} />
            </mesh>
            <MarsHorizon />
            <IceDistrict twin={twin} occupied={conquered || battle}/>
            <Dome at={[-30, 0, -40]} radius={17} />
            <Dome at={[-56, 0, -18]} radius={12} />
            <Dome at={[-12, 0, -62]} radius={11} />
            <InstancedBoxes shadow items={[b(-43, 2, -29, 14, 3, 3, '#cfd2d6', [0, 0.7, 0]), b(-20, 2, -52, 3, 3, 12, '#cfd2d6', [0, -0.5, 0])]} />
            <MassDriver firing={firing || battle} />
            <InstancedBoxes shadow items={rig} />
            <InstancedBoxes shadow items={rocks} />
            {[0, 1, 2].map((i) => (
                <mesh key={i} position={[-46 + i * 4.4, 3, 18]} castShadow><cylinderGeometry args={[1.8, 1.8, 6, 14]} /><meshStandardMaterial color="#d8dde2" metalness={0.3} /></mesh>
            ))}
            {!battle && <>
                <SolarYard parked={id==='mars-choice'}/>
                <Rover at={[-14, 0, 22]} heading={0.9} color="#c8a080" />
            </>}
            <Lander at={[20, 0, -56]} color="#e8d8c8" />
            {(battle || conquered) && <>
                <Lander at={[-20, 0, 50]} />
                <Lander at={[24, 0, 56]} heading={0.4} />
            </>}
            {conquered
                ? [-6, 10].map((x) => <Flag key={x} position={[x, 0, -22]} kind="earth" height={13} size={1.4} />)
                : !battle && <Flag position={[10, 0, -20]} kind="mars" height={13} size={1.4} />}
            {twin && <Flag position={[-6, 0, -22]} kind="earth" height={13} size={1.4} />}
            {!battle && !firing && <Crowd spots={[{ at: [id==='mars-choice'?-15:-6, .05, -6], count: twin ? 30 : 14, spread: 14, facing: Math.PI }]} palette={['#a8563a', '#d8c0a0', '#6e3a28', '#e8e2d6']} seed={121} scale={4.95} suited />}
            {/* Phobos and the blockade fleet in the sky */}
            <Glow at={[-160, 150, -300]} radius={9} color="#8a7a6a" intensity={0.2} />
            {(battle || conquered || id === 'mars-choice') && [-60, 0, 60].map((x, i) => (
                <group key={x} position={[x, 90 + i * 8, -140]} rotation={[0, 0.3, 0]}>
                    <mesh scale={[1, 0.4, 3.4]}><sphereGeometry args={[5, 14, 10]} /><meshStandardMaterial color="#e8ecf0" metalness={0.5} roughness={0.3} fog={false} /></mesh>
                    <mesh position={[0, 0, -17]}><boxGeometry args={[3, 1.4, 1]} /><meshStandardMaterial color="#64c8ff" emissive="#64c8ff" emissiveIntensity={2} fog={false} /></mesh>
                </group>
            ))}
            <hemisphereLight args={['#f0c8a8', '#6a3a22', 0.45]} />
        </group>
    );
}

// ─── The Swarm, 2200 ───────────────────────────────────────────────────────

function DebrisStream({ from, to, count = 120 }: { from: Vec3; to: Vec3; count?: number }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const seeds = useMemo(() => {
        const random = mulberry32(9);
        return Array.from({ length: count }, () => ({ p: random(), off: [random() - 0.5, random() - 0.5, random() - 0.5], s: 0.4 + random() * 1.2 }));
    }, [count]);
    const tmp = useMemo(() => new THREE.Object3D(), []);
    useFrame(({ clock }) => {
        const mesh = ref.current;
        if (!mesh) return;
        seeds.forEach((s, i) => {
            const t = (s.p + clock.elapsedTime * 0.05) % 1;
            const arc = Math.sin(t * Math.PI) * 30;
            tmp.position.set(from[0] + (to[0] - from[0]) * t + s.off[0] * 10, from[1] + (to[1] - from[1]) * t + arc + s.off[1] * 10, from[2] + (to[2] - from[2]) * t + s.off[2] * 10);
            tmp.rotation.set(t * 9, t * 7, 0);
            tmp.scale.setScalar(s.s);
            tmp.updateMatrix();
            mesh.setMatrixAt(i, tmp.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, count]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#a8a29a" emissive="#ff9a4a" emissiveIntensity={0.6} metalness={0.6} fog={false} />
        </instancedMesh>
    );
}

function Collectors({ count = 160, radius = 260, center = [0, 60, -700] as Vec3 }) {
    const items = useMemo(() => {
        const random = mulberry32(17);
        return Array.from({ length: count }, (_, i): Placement => {
            const a = (i / count) * Math.PI * 2;
            const r = radius + (random() - 0.5) * 40;
            const tilt = (random() - 0.5) * 0.5;
            return b(Math.cos(a) * r, Math.sin(a) * r * 0.32 + tilt * 60, Math.sin(a) * r * 0.2, 9, 0.3, 9, random() > 0.5 ? '#e8c060' : '#c8a040', [Math.PI / 2, a, 0]);
        });
    }, [count, radius]);
    return <Spin speed={0.02} axis="z" position={center}><InstancedBoxes metal={0.9} glow={0.3} items={items} /></Spin>;
}

export function Space2200() {
    const { ending } = useStage();
    const devoured = ending === 'dyson-swarm';
    const garden = ending === 'garden-of-minds';
    const deck = useMemo<Placement[]>(() => [
        ...Array.from({ length: 36 }, (_, i) => {
            const a = (i / 36) * Math.PI * 2;
            return b(Math.cos(a) * 44, 1.6, Math.sin(a) * 44 - 10, 0.4, 3.2, 0.4, '#9aa4b0');
        }),
        ...Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return b(Math.cos(a) * 30, 0.42, Math.sin(a) * 30 - 10, 6, 0.06, 0.6, '#64c8ff', [0, -a, 0]);
        }),
    ], []);
    return (
        <group>
            <mesh receiveShadow position={[0, -0.6, -10]}>
                <cylinderGeometry args={[46, 40, 1.6, 64]} />
                <meshStandardMaterial color="#5a6270" metalness={0.3} roughness={0.6} />
            </mesh>
            <mesh position={[0, 3.2, -10]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[44, 0.25, 6, 72]} />
                <meshStandardMaterial color="#64c8ff" emissive="#64c8ff" emissiveIntensity={1.4} />
            </mesh>
            <InstancedBoxes glow={0.6} items={deck} />
            {/* the Sun, Mercury being taken apart, and the collector swarm */}
            <pointLight position={[40, 60, 40]} intensity={1600} distance={500} decay={1.2} color="#ffe2a8" />
            {!devoured && (
                <group position={[-90, 30, -190]} rotation={[0, 1.2, 0]}>
                    <mesh><sphereGeometry args={[40, 32, 24, 0, garden ? Math.PI * 2 : Math.PI * 1.6]} /><meshStandardMaterial color="#9a948c" emissive="#3a3430" emissiveIntensity={0.6} roughness={0.9} side={THREE.DoubleSide} fog={false} /></mesh>
                    {!garden && <Glow at={[0, 0, 0]} radius={30} color="#ff7a2a" intensity={1.6} />}
                </group>
            )}
            {!garden && <DebrisStream from={[-70, 40, -170]} to={[0, 110, -560]} />}
            <Collectors count={devoured ? 420 : 160} radius={devoured ? 170 : 240} center={[0, 120, -600]} />
            {/* the archive: a piece of living Earth under glass */}
            <group position={[-24, 0, 12]}>
                <InstancedBoxes shadow items={[b(0, 1.5, 0, 4, 3, 4, '#3a3f48'), b(0, 3.3, 0, 3.4, 0.6, 3.4, '#4a3a2a'), b(-0.6, 4.2, 0.4, 1.2, 1.4, 1.2, '#3f7a3a'), b(0.8, 4, -0.5, 0.9, 1, 0.9, '#5a9a4a')]} />
                <mesh position={[0, 5, 0]}><boxGeometry args={[3.6, 3.4, 3.6]} /><meshStandardMaterial color="#d8f0ff" transparent opacity={0.22} roughness={0.05} /></mesh>
            </group>
            {[[30, 6], [-34, -30], [34, -34]].map(([x, z]) => (
                <group key={x}>
                    <InstancedBoxes glow={0.8} items={[b(x, 7, z, 2, 14, 2, '#cfe8ff')]} />
                    <Glow at={[x, 15, z]} radius={1.6} color="#64c8ff" intensity={3} />
                </group>
            ))}
            {garden && <Glow at={[80, 40, -160]} radius={18} color="#3a8a5a" intensity={0.5} />}
            
            <hemisphereLight args={['#a8c0e0', '#1a1e28', 0.5]} />
        </group>
    );
}

// ─── The Galactic Council, 3000 ────────────────────────────────────────────

function Nebula() {
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 2048; canvas.height = 1024;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#05030f'; ctx.fillRect(0, 0, 2048, 1024);
        const random = mulberry32(31);
        for (let i = 0; i < 40; i++) {
            const x = random() * 2048, y = 200 + random() * 600;
            const g = ctx.createRadialGradient(x, y, 0, x, y, 160 + random() * 420);
            const hue = random() > 0.5 ? '120,60,200' : '40,120,220';
            g.addColorStop(0, `rgba(${hue},0.22)`); g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, 2048, 1024);
        }
        for (let i = 0; i < 2500; i++) { ctx.fillStyle = `rgba(255,255,255,${random()})`; ctx.beginPath(); ctx.arc(random() * 2048, random() * 1024, random() * 1.6, 0, Math.PI * 2); ctx.fill(); }
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }, []);
    useEffect(() => () => texture.dispose(), [texture]);
    return (
        <mesh position={[0, 80, -60]}>
            <sphereGeometry args={[600, 32, 16]} />
            <meshBasicMaterial map={texture} side={THREE.BackSide} fog={false} />
        </mesh>
    );
}

/** Delegates of many species on curved terraces behind the floor. */
function Delegates({ dim }: { dim: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const people = useMemo(() => {
        const random = mulberry32(41);
        const colors = ['#7fd0c0', '#d07fa8', '#c8b060', '#8a7fd0', '#60a0d8', '#d88a50', '#a0d070'];
        const out: { at: Vec3; color: string; kind: number; size: number }[] = [];
        for (const [r, y] of [[46, 6], [62, 14], [78, 24]] as const) {
            for (let i = 0; i < 26; i++) {
                const a = Math.PI + 0.25 + (i / 25) * (Math.PI - 0.5);
                out.push({ at: [Math.cos(a) * r, y, Math.sin(a) * r * 0.8 - 20], color: colors[Math.floor(random() * colors.length)], kind: Math.floor(random() * 3), size: 1.6 + random() * 1.6 });
            }
        }
        return out;
    }, []);
    useFrame(({ clock }) => {
        ref.current?.children.forEach((c, i) => { if (people[i].kind === 1) c.position.y = people[i].at[1] + 2 + Math.sin(clock.elapsedTime + i) * 0.8; });
    });
    if (dim) return null;
    return (
        <group ref={ref}>
            {people.map((p, i) => (
                <group key={i} position={p.at} scale={p.size}>
                    {p.kind === 0 && <>
                        <mesh position={[0, 1.4, 0]}><capsuleGeometry args={[0.6, 1.4, 4, 10]} /><meshStandardMaterial color={p.color} roughness={0.6} /></mesh>
                        <mesh position={[0, 2.8, 0.35]}><sphereGeometry args={[0.18, 8, 6]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.5} /></mesh>
                    </>}
                    {p.kind === 1 && <>
                        <mesh><sphereGeometry args={[0.9, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.6} transparent opacity={0.75} /></mesh>
                        {[0, 1, 2, 3].map((k) => <mesh key={k} position={[Math.cos(k * 1.57) * 0.5, -0.9, Math.sin(k * 1.57) * 0.5]}><cylinderGeometry args={[0.06, 0.02, 1.8, 5]} /><meshStandardMaterial color={p.color} /></mesh>)}
                    </>}
                    {p.kind === 2 && (
                        <mesh position={[0, 1.6, 0]} scale={[0.7, 1.4, 0.7]}><octahedronGeometry args={[1]} /><meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.4} metalness={0.5} roughness={0.2} /></mesh>
                    )}
                </group>
            ))}
        </group>
    );
}

function StarMap() {
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 512;
        const ctx = canvas.getContext('2d')!;
        const random = mulberry32(53);
        ctx.fillStyle = 'rgba(20,30,70,0.6)'; ctx.beginPath(); ctx.arc(256, 256, 250, 0, Math.PI * 2); ctx.fill();
        for (let arm = 0; arm < 4; arm++) {
            for (let i = 0; i < 140; i++) {
                const t = i / 140, a = arm * Math.PI / 2 + t * 4;
                const r = 20 + t * 220;
                const x = 256 + Math.cos(a) * r + (random() - 0.5) * 30, y = 256 + Math.sin(a) * r + (random() - 0.5) * 30;
                const lit = random() > 0.8;
                ctx.fillStyle = lit ? '#9fe0ff' : 'rgba(120,120,140,0.6)';
                ctx.beginPath(); ctx.arc(x, y, lit ? 3 : 2, 0, Math.PI * 2); ctx.fill();
            }
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }, []);
    useEffect(() => () => texture.dispose(), [texture]);
    return (
        <group position={[30, 0, -26]}>
            <InstancedBoxes items={[b(0, 1, 0, 4, 2, 4, '#2a2f45')]} />
            <Spin speed={0.08} axis="z" position={[0, 11, 0]} rotation={[0, -0.5, 0]}>
                <mesh><circleGeometry args={[8, 48]} /><meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} /></mesh>
            </Spin>
        </group>
    );
}

export function Council3000() {
    const { id, ending } = useStage();
    const dim = id === 'pariahs' || ending === 'lonely-guardians';
    const welcomed = ending === 'among-the-stars';
    const terraces = useMemo(() => {
        const out: Placement[] = [];
        for (const [r, y] of [[46, 6], [62, 14], [78, 24]] as const) {
            for (let i = 0; i < 30; i++) {
                const a = Math.PI + 0.2 + (i / 29) * (Math.PI - 0.4);
                out.push(b(Math.cos(a) * r, y - 0.5, Math.sin(a) * r * 0.8 - 20, 12, 1, 9, '#2c3150', [0, -a + Math.PI / 2, 0]));
            }
        }
        return out;
    }, []);
    return (
        <group>
            <Nebula />
            <mesh receiveShadow position={[0, -0.5, -10]}>
                <cylinderGeometry args={[32, 30, 1, 64]} />
                <meshStandardMaterial color="#2a2f45" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.05, -10]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[30.5, 32, 64]} />
                <meshStandardMaterial color="#c8a8ff" emissive="#a080ff" emissiveIntensity={dim ? 0.2 : 2} />
            </mesh>
            <InstancedBoxes items={terraces} glow={dim ? 0 : 0.15} />
            <Delegates dim={dim} />
            <Spin speed={0.06} axis="z" position={[0, 72, -70]} rotation={[Math.PI / 2, 0, 0]}>
                <mesh><torusGeometry args={[46, 1.4, 10, 96]} /><meshStandardMaterial color="#b8a0ff" emissive="#8a6aff" emissiveIntensity={dim ? 0.1 : 1.8} /></mesh>
            </Spin>
            <StarMap />
            {/* the weapons vault */}
            <group position={[-22, 0, 14]}>
                <InstancedBoxes shadow items={[b(0, 0.4, 0, 8, 0.8, 8, '#2a2f45'), ...[0, 1, 2].flatMap((k) => [b(-1.4, 1.6 + k * 1.4, 0, 2.2, 1.2, 4.6, '#5a6070'), b(1.4, 1.6 + k * 1.4, 0, 2.2, 1.2, 4.6, '#5a6070')])]} />
                <mesh position={[0, 4, 0]}><boxGeometry args={[7, 7, 7]} /><meshStandardMaterial color="#ff6a6a" emissive="#ff3a3a" emissiveIntensity={0.4} transparent opacity={0.16} /></mesh>
            </group>
            {welcomed && <Flag position={[-8, 0, -22]} kind="earth" height={13} size={1.4} />}
            <pointLight position={[0, 30, 0]} intensity={dim ? 20 : 140} distance={120} color="#d8c8ff" />
            <hemisphereLight args={['#8a7ac8', '#141028', dim ? 0.2 : 0.5]} />
        </group>
    );
}
