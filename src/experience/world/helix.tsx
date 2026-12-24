import { Quarter, type Plot } from '../look/Quarter';
import { Lattice } from './places/Lattice';
/* AI Revolution worlds: the Helix Labs campus before dawn, Juno's control room, the capital
   three years later and the Northgate data centre. Every place and person here is invented. */
/* eslint-disable react-refresh/only-export-components */
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Wood, type Planted } from '../look/Wood';
import type { Vec3 } from '../types';
import { Fire, mulberry32 } from './parts';
import { pavingTexture } from './textures';
import type { Placement } from './greatwar/scenery';
import { b, Column, Crowd, InstancedBoxes, Lamps, SmokeColumn, useStage, type CrowdSpot } from './modern/kit';
import { Sedan, Truck } from './coldwar/props';

export const TODAY_PEOPLE = ['#3d5a80', '#8a4b3a', '#4f6d4a', '#c9a24a', '#5a5f6b', '#a3566b', '#d8d2c4', '#2f3b4a'];

/** Boxes that shine in their own colour (screens, LEDs, light strips). */
export function GlowBoxes({ items, boost = 1.5 }: { items: Placement[]; boost?: number }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const t = new THREE.Object3D();
        const c = new THREE.Color();
        items.forEach(({ at, size, color, rotation }, i) => {
            t.position.set(...at);
            t.scale.set(...size);
            t.rotation.set(...(rotation ?? [0, 0, 0]));
            t.updateMatrix();
            mesh.setMatrixAt(i, t.matrix);
            mesh.setColorAt(i, c.set(color).multiplyScalar(boost));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [items, boost]);
    return (
        <instancedMesh key={items.length} ref={ref} args={[undefined, undefined, items.length]}>
            <boxGeometry />
            <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
    );
}

/** Lettering that glows (building signs, screens, placards). */
export function Sign({ text, at, width, height, color = '#e6f6ff', background = 'transparent', rotation = [0, 0, 0], lit = true, font = 'bold 150px "Helvetica Neue", Arial, sans-serif' }: {
    text: string; at: Vec3; width: number; height: number; color?: string; background?: string; rotation?: Vec3; lit?: boolean; font?: string;
}) {
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = Math.max(64, Math.round(1024 * height / width));
        const ctx = canvas.getContext('2d')!;
        if (background !== 'transparent') {
            ctx.fillStyle = background;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.fillStyle = color;
        ctx.font = font;
        const fit = Math.min((canvas.width * 0.92) / ctx.measureText(text).width, (canvas.height * 0.74) / 150);
        ctx.font = font.replace('150px', `${Math.floor(150 * fit)}px`);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2 + canvas.height * 0.04);
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 4;
        return map;
    }, [text, width, height, color, background, font]);
    useLayoutEffect(() => () => texture.dispose(), [texture]);
    return (
        <mesh position={at} rotation={rotation}>
            <planeGeometry args={[width, height]} />
            {lit
                ? <meshBasicMaterial map={texture} transparent={background === 'transparent'} toneMapped={false} />
                : <meshStandardMaterial map={texture} transparent={background === 'transparent'} roughness={0.85} />}
        </mesh>
    );
}

export type OrbMood = 'calm' | 'dark' | 'alarm' | 'warm';
const ORB_COLOR: Record<OrbMood, string> = { calm: '#1f8fdc', dark: '#39424d', alarm: '#e0452a', warm: '#f0a830' };
const ORB_LINE: Record<OrbMood, string> = { calm: '#8fd8ff', dark: '#59626e', alarm: '#ff9a7a', warm: '#ffe0a0' };

/** Juno: a core of light inside a turning lattice. */
/** Points gathered into bands, like weather on a small planet. */
const THOUGHTS = (() => {
    const at = new Float32Array(3600 * 3);
    for (let i = 0; i < 3600; i++) {
        const y = 1 - 2 * (i + .5) / 3600, a = i * 2.39996 + Math.sin(y * 9) * .8, band = 2.45 + Math.sin(y * 17 + Math.sin(a * 2) * 1.4) * .16 + (i % 7 === 0 ? -.7 : 0), r = Math.sqrt(1 - y * y) * band;
        at.set([Math.cos(a) * r, y * band, Math.sin(a) * r], i * 3);
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3));
})();

export function JunoOrb({ at, size = 1, mood = 'calm' }: { at: Vec3; size?: number; mood?: OrbMood }) {
    const shell = useRef<THREE.Group>(null);
    const core = useRef<THREE.Mesh>(null);
    const alive = mood !== 'dark';
    useFrame(({ clock }, dt) => {
        if (!alive) return;
        if (shell.current) {
            shell.current.rotation.y += dt * 0.35;
            shell.current.rotation.x += dt * 0.11;
        }
        core.current?.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.1) * 0.07);
    });
    const color = ORB_COLOR[mood];
    const trace = ORB_LINE[mood];
    const power = alive ? 0.9 : 0;
    return (
        <group position={at} scale={size}>
            <mesh ref={core}>
                <sphereGeometry args={[1.5, 32, 20]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={power} roughness={0.25} metalness={0.2} />
            </mesh>
            <mesh>
                <sphereGeometry args={[2.75, 48, 32]} />
                <meshPhysicalMaterial color="#dcecff" transparent opacity={alive ? .16 : .22} roughness={.05} metalness={0} clearcoat={1} depthWrite={false} />
            </mesh>
            <group ref={shell}>
                <points geometry={THOUGHTS}>
                    <pointsMaterial color={trace} size={.085} transparent opacity={alive ? .95 : .3} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
                </points>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[3.3, 0.07, 8, 64]} />
                    <meshBasicMaterial color={trace} toneMapped={false} />
                </mesh>
                <mesh rotation={[0.5, 0, 0.9]}>
                    <torusGeometry args={[3.8, 0.05, 8, 64]} />
                    <meshBasicMaterial color={trace} toneMapped={false} />
                </mesh>
            </group>
            {alive && <pointLight color={trace} intensity={110 * size} distance={70} decay={1.6} />}
        </group>
    );
}

/** Round-crowned trees in low planters. */
export function CityTrees({ spots, night = false }: { spots: [number, number][]; night?: boolean }) {
    const trees = useMemo(() => spots.map(([x, z], i): Planted => ({ at: [x, 1, z], tall: 11 + i % 3 * 1.5, species: i % 3 ? 'linden' : 'oak' })), [spots]);
    return (
        <group>
            <InstancedBoxes shadow items={spots.flatMap(([x, z]) => [
                b(x, 0.5, z, 4.6, 1, 4.6, night ? '#3a4048' : '#cfd3cf'),
            ])} />
            <Wood trees={trees} />
        </group>
    );
}

/** Protest signs held above a crowd. */
function Placards({ spots, board, text, ink = '#1c1d20' }: { spots: [number, number][]; board: string; text: string; ink?: string }) {
    return (
        <group>
            <InstancedBoxes items={spots.flatMap(([x, z]) => [b(x, 6.2, z, 0.16, 5.4, 0.16, '#8a7350'), b(x, 9.6, z - 0.06, 4.4, 2.3, 0.1, board)])} />
            {spots.map(([x, z], i) => <Sign key={i} lit={false} text={text} at={[x, 9.6, z + 0.02]} width={4.2} height={1.5} color={ink} font={'bold 150px Arial, sans-serif'} />)}
        </group>
    );
}

/** Towers of a modern skyline, with lit or dead windows. */
function Skyline({ spots, lit, tone, seed }: { spots: [number, number, number, number][]; lit: boolean; tone: string; seed: number }) {
    const { plots, roofs } = useMemo(() => {
        const random = mulberry32(seed), plots: Plot[] = [], roofs: Placement[] = [];
        for (const [x, z, w, h] of spots) {
            const turn = (random() - .5) * .16, step = random() > .4;
            plots.push({ x, z, wide: w, deep: w, high: step ? h * .72 : h, turn });
            if (step) plots.push({ x: x + (random() - .5) * 2, z, wide: w * .72, deep: w * .72, high: h * 1.08, turn });
            roofs.push(b(x, h * (step ? 1.08 : 1) + 1.4, z, w * .34, 2.8, w * .34, tone, [0, turn, 0]), b(x + w * .1, h * 1.08 + 5, z, .3, 8, .3, '#8f999f'));
        }
        return { plots, roofs };
    }, [spots, tone, seed]);
    return <group>
        <Quarter plots={plots} style="tower" lamps={lit ? .5 : .04} />
        <InstancedBoxes shadow metal={.3} items={roofs} />
    </group>;
}

/** Delivery drones crossing the sky on fixed loops. */
function Couriers({ count, seed, height = 26 }: { count: number; seed: number; height?: number }) {
    const group = useRef<THREE.Group>(null);
    const loops = useMemo(() => {
        const random = mulberry32(seed);
        return Array.from({ length: count }, () => ({ r: 24 + random() * 50, y: height + random() * 16, speed: (random() > 0.5 ? 1 : -1) * (0.12 + random() * 0.14), phase: random() * 6.28, cz: -10 - random() * 30 }));
    }, [count, seed, height]);
    useFrame(({ clock }) => {
        group.current?.children.forEach((child, i) => {
            const l = loops[i];
            const a = clock.elapsedTime * l.speed + l.phase;
            child.position.set(Math.cos(a) * l.r, l.y + Math.sin(a * 3) * 0.6, l.cz + Math.sin(a) * l.r * 0.55);
            child.rotation.y = -a;
        });
    });
    return (
        <group ref={group}>
            {loops.map((_, i) => (
                <group key={i}>
                    <mesh><boxGeometry args={[1.5, 0.35, 1.5]} /><meshStandardMaterial color="#eef1f3" roughness={0.4} /></mesh>
                    <mesh position={[0, -0.55, 0]}><boxGeometry args={[0.9, 0.7, 0.9]} /><meshStandardMaterial color="#c98a3a" /></mesh>
                    <mesh position={[0, 0.25, 0.8]}><boxGeometry args={[0.25, 0.14, 0.14]} /><meshBasicMaterial color="#7fe0ff" toneMapped={false} /></mesh>
                </group>
            ))}
        </group>
    );
}

const line = (xs: number[], z: number, facing: number): CrowdSpot[] => xs.map((x) => ({ at: [x, 0, z], count: 1, spread: 0.6, facing }));

// ─── Helix Labs, a night in 2031 ───────────────────────────────────────────

function GrowthBoard() {
    const bars = useMemo(() => Array.from({ length: 9 }, (_, i) => {
        const h = 0.35 * Math.pow(1.52, i);
        return b(-5.2 + i * 1.3, 2.4 + h / 2, 0.45, 0.8, h, 0.12, i === 8 ? '#ff7a4a' : '#6fd0ff');
    }), []);
    return (
        <group position={[36, 0, -8]} rotation={[0, -0.9, 0]}>
            <InstancedBoxes shadow metal={0.4} items={[b(0, 7.2, 0, 14.6, 11, 0.7, '#11161c'), b(-5.6, 1, 0, 0.7, 2, 0.7, '#20262e'), b(5.6, 1, 0, 0.7, 2, 0.7, '#20262e')]} />
            <GlowBoxes items={[b(0, 2.2, 0.42, 12.6, 0.08, 0.1, '#5f7388'), ...bars]} />
            <Sign text="JUNO · COMPUTE" at={[0, 11.6, 0.42]} width={9} height={0.9} color="#9fdcff" />
        </group>
    );
}

export function HelixCampus() {
    const paving = useMemo(() => pavingTexture([14, 14]), []);
    const lamps = useMemo<Vec3[]>(() => [[-8, 0, 40], [8, 0, 40], [-8, 0, 16], [8, 0, 16], [-8, 0, -30], [8, 0, -30], [-30, 0, -6]], []);
    const building = useMemo(() => [
        b(0, 11, -53, 86, 22, 26, '#1a222c'),
        b(-55, 7, -48, 24, 14, 16, '#161d26'), b(55, 7, -48, 24, 14, 16, '#161d26'),
        b(0, 22.6, -53, 88, 1.2, 27, '#2b3541'),
        b(0, 9.4, -37, 16, 0.6, 6.4, '#2b3541'), b(-7.4, 4.6, -34.4, 0.6, 9.2, 0.6, '#3a4654'), b(7.4, 4.6, -34.4, 0.6, 9.2, 0.6, '#3a4654'),
        b(34, 30, -84, 12, 60, 12, '#131a22'),
        // gate and fence on the road side
        b(-11, 3.4, 58, 1.6, 6.8, 1.6, '#2b3541'), b(11, 3.4, 58, 1.6, 6.8, 1.6, '#2b3541'),
        b(-42, 2.2, 58, 60, 0.3, 0.3, '#2b3541'), b(42, 2.2, 58, 60, 0.3, 0.3, '#2b3541'),
        b(-42, 3.6, 58, 60, 0.3, 0.3, '#2b3541'), b(42, 3.6, 58, 60, 0.3, 0.3, '#2b3541'),
        ...Array.from({ length: 22 }, (_, i) => b((i < 11 ? -14 - i * 5.6 : 14 + (i - 11) * 5.6), 2, 58, 0.3, 4, 0.3, '#2b3541')),
        // plinths of the two memorials
        b(-20, 0.6, 6, 5.4, 1.2, 5.4, '#39424d'), b(20, 0.6, 6, 5.4, 1.2, 5.4, '#39424d'),
        // pools beside the path
        b(-13, 0.12, -16, 12, 0.24, 24, '#2f3945'), b(13, 0.12, -16, 12, 0.24, 24, '#2f3945'),
    ], []);
    const lights = useMemo(() => {
        const random = mulberry32(31);
        const items: Placement[] = [];
        for (let c = 0; c < 15; c++) for (let r = 0; r < 3; r++) {
            const x = -39 + c * 5.57;
            if (Math.abs(x) < 9 && r < 2) continue;
            items.push(b(x, 3.6 + r * 4.9, -39.9, 4.5, 3.3, 0.2, random() > 0.5 ? '#7fb4cf' : random() > 0.45 ? '#d9b27a' : '#1d2732'));
        }
        // the lit doorway and the path strips
        items.push(b(0, 4.3, -39.9, 13.6, 8.6, 0.2, '#f2d3a2'));
        items.push(b(-3.6, 0.12, 6, 0.24, 0.06, 86, '#6fd0ff'), b(3.6, 0.12, 6, 0.24, 0.06, 86, '#6fd0ff'));
        items.push(b(-20, 1.26, 6, 5.6, 0.08, 5.6, '#6fd0ff'), b(20, 1.26, 6, 5.6, 0.08, 5.6, '#6fd0ff'));
        items.push(b(34, 61, -84, 1, 1.6, 1, '#ff4a3a'));
        return items;
    }, []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[220, 220]} />
                <meshStandardMaterial map={paving} color="#5b6470" roughness={0.9} />
            </mesh>
            <InstancedBoxes shadow items={building} />
            <GlowBoxes items={lights} boost={1} />
            {[-13, 13].map((x) => (
                <mesh key={x} position={[x, 0.26, -16]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[11.2, 23.2]} />
                    <meshStandardMaterial color="#0d2a3c" roughness={0.08} metalness={0.7} />
                </mesh>
            ))}
            <Sign text="HELIX LABS" at={[0, 18.6, -39.7]} width={30} height={3.4} color="#eaf8ff" />
            <GrowthBoard />
            <Lattice/>
            <Lamps lit points={lamps} height={7.5} color="#39424d" />
            <CityTrees night spots={[[-34, -14], [40, 18], [-36, 22], [36, 36], [-30, -30], [28, -30], [-40, 2]]} />
            {/* the night picket by the gate */}
            <Crowd spots={[{ at: [-24, 0, 42], count: 9, spread: 11, facing: 1.3 }, { at: [-30, 0, 33], count: 4, spread: 5, facing: 1.5 }]} palette={TODAY_PEOPLE} seed={61} scale={6} />
            <Placards spots={[[-27, 43], [-21, 39], [-31, 36]]} board="#f1ede2" text="WHO DECIDES?" />
            <Sedan at={[30, 0, 46]} heading={Math.PI / 2} color="#2a313a" />
            <Sedan at={[38, 0, 40]} heading={Math.PI / 2} color="#4a3a36" />
            <SmokeColumn at={[-56, 14, -50]} height={26} color="#7b8794" spread={0.8} count={8} />
            <pointLight position={[0, 7, -33]} intensity={160} distance={46} color="#ffdcae" />
            <pointLight position={[-20, 9, 9]} intensity={50} distance={22} color="#9fdcff" />
            <pointLight position={[20, 9, 9]} intensity={50} distance={22} color="#9fdcff" />
            <hemisphereLight args={['#8fa2c8', '#1a1d24', 0.5]} />
        </group>
    );
}

// ─── The capital, three years later ────────────────────────────────────────

function Parliament() {
    const stone = '#d9d3c4';
    const items = useMemo(() => [
        ...Array.from({ length: 7 }, (_, i) => b(0, 0.3 + i * 0.6, -38.6 - i * 1.5, 66 - i * 1.2, 0.6, 1.5, i % 2 ? '#cfc9ba' : stone)),
        b(0, 2.1, -58, 74, 4.2, 20, stone),
        b(0, 14, -64, 70, 20, 14, '#cfc8b8'),
        b(0, 23.4, -53, 62, 2.2, 10, stone), b(0, 25.6, -53, 50, 2.2, 9, stone), b(0, 27.6, -53, 34, 1.8, 8, stone), b(0, 29.2, -53, 16, 1.4, 7, stone),
        b(0, 8.6, -56.9, 8, 9, 0.4, '#3d2f25'),
        b(-22, 12, -56.9, 6, 7, 0.3, '#56636e'), b(22, 12, -56.9, 6, 7, 0.3, '#56636e'),
        b(-11, 12, -56.9, 5, 7, 0.3, '#56636e'), b(11, 12, -56.9, 5, 7, 0.3, '#56636e'),
    ], []);
    return (
        <group>
            <InstancedBoxes shadow items={items} />
            {[-27, -19, -11, -4, 4, 11, 19, 27].map((x) => <Column key={x} at={[x, 4.2, -50.5]} height={18} radius={1.25} color="#e6e0d2" />)}
            <mesh castShadow position={[0, 30, -64]}>
                <sphereGeometry args={[11, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#7fa596" roughness={0.6} metalness={0.25} />
            </mesh>
            <mesh position={[0, 42.6, -64]}><cylinderGeometry args={[0.25, 0.25, 4, 8]} /><meshStandardMaterial color="#c9b26a" metalness={0.6} roughness={0.4} /></mesh>
        </group>
    );
}

const CAPITAL_TOWERS: [number, number, number, number][] = [
    [-78, -30, 20, 64], [-104, 6, 22, 82], [-74, 40, 18, 48], [84, 26, 20, 58], [110, -18, 24, 90],
    [-60, -96, 22, 70], [58, -100, 20, 56], [96, -70, 18, 44], [-112, -60, 20, 52],
];

export function Capital() {
    const { id, ending } = useStage();
    const burning = id === 'ban-outcome';
    const dividend = id === 'ubi-outcome';
    const tents = id === 'market-outcome' || ending === 'gilded';
    const charter = id === 'treaty-outcome';
    const divided = !burning && !dividend && !charter;
    const paving = useMemo(() => pavingTexture([12, 12]), []);
    const square = useMemo(() => [
        // the free clinic
        b(-26, 3.6, -12, 9, 7.2, 6.4, '#f2f5f4'), b(-26, 7.5, -11, 10.4, 0.5, 8.6, '#3f9b78'), b(-26, 1.6, -8.4, 6.4, 0.3, 1.4, '#dfe5e3'),
        // the empty tower's ground floor and its boarded door
        b(55, 31, -22, 18, 62, 20, '#55606b'), b(45.9, 4, -22, 0.3, 8, 7, '#8a6f4c'), b(45.8, 4, -22, 0.2, 0.5, 7.6, '#5c4a33', [0.6, 0, 0]), b(45.8, 4, -22, 0.2, 0.5, 7.6, '#5c4a33', [-0.6, 0, 0]),
        // benches and kerbs
        ...[[-10, 30], [12, 30], [-34, 12], [34, 14]].map(([x, z]) => b(x, 0.8, z, 6, 0.4, 1.6, '#7a6a55')),
        b(0, 0.14, 64, 200, 0.28, 16, '#3a3d42'),
    ], []);
    const clinicGlow = useMemo(() => [
        b(-26, 5.4, -8.74, 0.9, 2.6, 0.1, burning ? '#39424d' : '#59e0a0'), b(-26, 5.4, -8.73, 2.6, 0.9, 0.1, burning ? '#39424d' : '#59e0a0'),
        b(-26, 2.9, -8.75, 5.4, 1.7, 0.08, burning ? '#1f262d' : '#bfe9ff'),
    ], [burning]);
    const camp = useMemo(() => {
        const out: Placement[] = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) out.push(b(18 + c * 5.6, 1.3, 16 + r * 6.4, 3.4, 3.4, 4.8, ['#5f7f9a', '#b06a48', '#7a8a5a', '#c7b38a'][(r * 2 + c) % 4], [0, 0, Math.PI / 4]));
        return out;
    }, []);
    const pyre = useMemo(() => {
        const random = mulberry32(83);
        return Array.from({ length: 26 }, (_, i) => b((random() - 0.5) * 9, 0.7 + (i % 4) * 1.1, 8 + (random() - 0.5) * 7, 2.2, 1.1, 3, random() > 0.5 ? '#20262d' : '#39424d', [0, random() * 3, (random() - 0.5) * 0.5]));
    }, []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[240, 220]} />
                <meshStandardMaterial map={paving} color="#b9b4a8" roughness={0.92} />
            </mesh>
            <Parliament />
            <InstancedBoxes shadow items={square} />
            <GlowBoxes items={clinicGlow} boost={1.2} />
            <Sign lit={false} text="FOR LEASE" at={[45.6, 10.4, -22]} rotation={[0, -Math.PI / 2, 0]} width={9} height={2} color="#f4efe2" background="#a8342a" />
            <Skyline spots={CAPITAL_TOWERS} lit={false} tone={tents ? '#6f7f8f' : '#66727e'} seed={87} />
            <CityTrees spots={[[-40, 34], [40, 36], [-42, -26], [30, -30], [-18, -28], [18, -28]]} />
            <Lamps points={[[-12, 0, 44], [12, 0, 44], [-12, 0, 6], [12, 0, 6], [-36, 0, -2], [36, 0, -2]]} height={8} color="#3a4048" />
            {!burning && <Couriers count={7} seed={91} />}
            {!burning && <JunoOrb at={[-26, 9.6, -11]} size={0.34} />}
            <Truck at={[-58, 0, 62]} heading={Math.PI / 2} color="#e6eaed" canvas="#cfd6dc" drive={{ speed: 9, span: 150 }} />
            <Truck at={[40, 0, 67]} heading={-Math.PI / 2} color="#e6eaed" canvas="#3f9b78" drive={{ speed: 7, span: 150 }} />
            {/* the queue at the clinic */}
            {!burning && <Crowd spots={line([-21, -18.4, -15.8, -13.2, -10.6, -8], -5.4, -Math.PI / 2)} palette={TODAY_PEOPLE} seed={93} scale={6} />}
            {divided && <>
                <Crowd spots={[{ at: [-24, 0, 26], count: 16, spread: 13, facing: 1.2 }, { at: [26, 0, 28], count: 16, spread: 13, facing: -1.2 }]} palette={TODAY_PEOPLE} seed={95} scale={6} />
                <Placards spots={[[-28, 27], [-22, 23], [-19, 30]]} board="#e9f1f6" text="SHARE THE MACHINES" ink="#1f4f7a" />
                <Placards spots={[[30, 29], [24, 25], [21, 32]]} board="#f6e7e2" text="SWITCH THEM OFF" ink="#8a2a20" />
            </>}
            {tents && <InstancedBoxes shadow items={camp} />}
            {dividend && <Crowd spots={[{ at: [0, 0, 4], count: 34, spread: 30, facing: Math.PI }]} palette={TODAY_PEOPLE} seed={97} scale={6} />}
            {charter && <>
                <Crowd spots={[{ at: [0, 0, 0], count: 44, spread: 36, facing: Math.PI }]} palette={TODAY_PEOPLE} seed={99} scale={6} />
                <JunoOrb at={[0, 15, -34]} size={1.5} mood={ending === 'partnership' ? 'warm' : 'calm'} />
            </>}
            {burning && <>
                <InstancedBoxes shadow items={pyre} />
                <Fire position={[0, 1.4, 8]} scale={3.2} />
                <SmokeColumn at={[0, 5, 8]} height={46} color="#2e2a28" spread={1.5} />
                <pointLight position={[0, 6, 8]} intensity={420} distance={70} color="#ff8a3a" />
                <Crowd spots={[{ at: [-16, 0, 14], count: 16, spread: 10, facing: 1.4 }, { at: [16, 0, 14], count: 16, spread: 10, facing: -1.4 }, { at: [0, 0, 26], count: 14, spread: 14, facing: Math.PI }]} palette={TODAY_PEOPLE} seed={101} scale={6} />
            </>}
            <hemisphereLight args={['#eef2f4', '#77706a', 0.45]} />
        </group>
    );
}
