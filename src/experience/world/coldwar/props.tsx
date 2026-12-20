/* Props for the Cold War worlds: the C-54 Skymaster, army trucks, Soviet freighters, the
   B-59 submarine, palms, R-12 missiles, sedans, mushroom clouds and briefing boards. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { b, InstancedBoxes } from '../modern/kit';
import type { Placement } from '../greatwar/scenery';

const aluminium = '#b9bec2';

/** Douglas C-54 Skymaster, the workhorse of the Berlin Airlift (static when `fly` is unset). */
function SkymasterBody({ paint = aluminium }: { paint?: string }) {
    const props = useRef<THREE.Group>(null);
    useFrame((_, dt) => { props.current?.children.forEach((p) => { p.rotation.z += dt * 40; }); });
    return (
        <group>
            <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[1.7, 1.5, 26, 14]} />
                <meshStandardMaterial color={paint} roughness={0.35} metalness={0.7} />
            </mesh>
            <mesh castShadow position={[13.6, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[1.5, 3, 14]} />
                <meshStandardMaterial color={paint} roughness={0.35} metalness={0.7} />
            </mesh>
            <mesh castShadow position={[-14.8, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
                <coneGeometry args={[1.5, 5, 14]} />
                <meshStandardMaterial color={paint} roughness={0.35} metalness={0.7} />
            </mesh>
            {/* cockpit glazing */}
            <mesh position={[12.6, 0.9, 0]} scale={[1.4, 0.6, 1.3]}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshStandardMaterial color="#2d3a44" roughness={0.15} metalness={0.5} />
            </mesh>
            <InstancedBoxes metal={0.6} shadow items={[
                b(2, -0.6, 0, 5.6, 0.36, 35, paint),
                b(-15.5, 0.6, 0, 3, 0.25, 11, paint),
                b(-16, 3.2, 0, 3.4, 5.4, 0.3, paint),
                ...[-1, 1].flatMap((s) => [b(1.2, -1.4, s * 6, 1, 3, 0.5, '#454b50')]),
                ...Array.from({ length: 9 }, (_, i) => b(8 - i * 2.4, 0.7, 1.68, 0.8, 0.6, 0.05, '#2d3a44')),
                ...Array.from({ length: 9 }, (_, i) => b(8 - i * 2.4, 0.7, -1.68, 0.8, 0.6, 0.05, '#2d3a44')),
                b(-6, 0, 1.6, 8, 0.3, 0.12, '#2c4a7a'), b(-6, 0, -1.6, 8, 0.3, 0.12, '#2c4a7a'),
            ]} />
            {/* four radial engines */}
            {[-11, -5.2, 5.2, 11].map((z) => (
                <group key={z} position={[4.2, -0.5, z]}>
                    <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.9, 0.8, 5, 12]} />
                        <meshStandardMaterial color={paint} roughness={0.4} metalness={0.6} />
                    </mesh>
                    <mesh position={[2.55, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.92, 0.92, 0.3, 12]} />
                        <meshStandardMaterial color="#2b2d2f" roughness={0.6} />
                    </mesh>
                </group>
            ))}
            <group ref={props}>
                {[-11, -5.2, 5.2, 11].map((z) => (
                    <group key={z} position={[6.9, -0.5, z]} rotation={[0, Math.PI / 2, 0]}>
                        <mesh><boxGeometry args={[0.3, 4.4, 0.1]} /><meshStandardMaterial color="#25272a" /></mesh>
                        <mesh rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[0.3, 4.4, 0.1]} /><meshStandardMaterial color="#25272a" /></mesh>
                    </group>
                ))}
            </group>
        </group>
    );
}

/** A parked or landing Skymaster. `fly` loops a landing approach along +x → -x. */
export function Skymaster({ at, heading = 0, fly, scale = 1 }: {
    at: Vec3; heading?: number; scale?: number;
    fly?: { period: number; phase: number; from: number; to: number; high: number };
}) {
    const ref = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (!fly || !ref.current) return;
        const t = ((clock.elapsedTime / fly.period + fly.phase) % 1 + 1) % 1;
        const x = fly.from + (fly.to - fly.from) * t;
        const glide = Math.max(0, 1 - t * 1.6);
        ref.current.position.set(x, at[1] + fly.high * glide * glide, at[2]);
        ref.current.rotation.set(0, Math.PI, glide > 0 ? -0.06 : 0);
    });
    return (
        <group ref={ref} position={at} rotation={[0, heading, 0]} scale={scale}>
            <group position={[0, 3.2, 0]}><SkymasterBody /></group>
            {!fly && <InstancedBoxes items={[
                b(4.2, 1.2, -5.2, 0.4, 2.4, 0.4, '#3a3d40'), b(4.2, 1.2, 5.2, 0.4, 2.4, 0.4, '#3a3d40'),
                b(-14, 1.2, 0, 0.3, 2, 0.3, '#3a3d40'),
            ]} />}
        </group>
    );
}

/** Two-and-a-half-ton army truck with a canvas tilt. */
export function Truck({ at, heading = 0, color = '#4f5b3a', canvas = '#6b6d4f', drive }: {
    at: Vec3; heading?: number; color?: string; canvas?: string; drive?: { speed: number; span: number };
}) {
    const ref = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (!drive || !ref.current) return;
        const d = (clock.elapsedTime * drive.speed) % drive.span;
        ref.current.position.set(at[0] + Math.sin(heading) * d, at[1], at[2] + Math.cos(heading) * d);
    });
    return (
        <group ref={ref} position={at} rotation={[0, heading, 0]} scale={1.5}>
            <InstancedBoxes shadow items={[
                b(0, 1.25, 2.6, 2.4, 1.6, 2, color), b(0, 2.3, 2.3, 2.3, 0.9, 1.3, color),
                b(0, 2.4, 2.95, 2, 0.6, 0.05, '#2a3238'),
                b(0, 1, -1, 2.5, 0.3, 5, '#3c3f33'), b(0, 2.3, -1, 2.6, 2.4, 5, canvas),
                b(0, 3.5, -1, 2.4, 0.2, 4.8, canvas),
                ...[-1,1].flatMap(side=>[
                    b(1.16*side,2.4,2.29,.061,.55,.99,'#263738'),
                    b(side*.84,1.43,3.62,.39,.39,.13,'#f1deb2'),
                    b(side*1.22,1.28,2.48,.29,.16,2.21,'#303729'),
                    b(side*1.31,1.46,-1,.081,.56,4.92,color),
                    ...[-3,-2,-1,0,1].map(z=>b(side*1.312,2.55,z,.082,1.98,.058,'#474a38')),
                ]),
                ...Array.from({length:7},(_,i)=>b(-.48+i*.16,1.36,3.63,.085,.97,.08,'#282e2d')),
            ]} />
            {[2.6, -0.4, -2.4].flatMap((z) => [-1, 1].map((s) => (
                <mesh key={`${z}${s}`} castShadow position={[s * 1.15, 0.55, z]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.55, 0.55, 0.4, 12]} />
                    <meshStandardMaterial color="#1f2021" roughness={0.9} />
                </mesh>
            )))}
        </group>
    );
}

/** A 1960s black sedan (Reykjavik motorcade, Washington). */
export function Sedan({ at, heading = 0, color = '#151719' }: { at: Vec3; heading?: number; color?: string }) {
    return (
        <group position={at} rotation={[0, heading, 0]} scale={1.6}>
            <InstancedBoxes metal={0.5} shadow items={[
                b(0, 0.85, 0, 2.2, 0.8, 5.4, color), b(0, 1.55, -0.3, 2, 0.7, 2.8, color),
                b(0, 1.55, 1.12, 1.9, 0.55, 0.05, '#3c4d58'), b(0, 1.55, -1.72, 1.9, 0.55, 0.05, '#3c4d58'),
                b(1.01, 1.55, -0.3, 0.05, 0.5, 2.5, '#3c4d58'), b(-1.01, 1.55, -0.3, 0.05, 0.5, 2.5, '#3c4d58'),
                b(0, 0.7, 2.72, 2, 0.25, 0.08, '#c9ccce'),
            ]} />
            {[1.7, -1.7].flatMap((z) => [-1, 1].map((s) => (
                <mesh key={`${z}${s}`} position={[s * 1.05, 0.42, z]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.42, 0.42, 0.3, 12]} />
                    <meshStandardMaterial color="#1b1b1c" />
                </mesh>
            )))}
        </group>
    );
}

/** Soviet freighter with covered deck cargo, as photographed off Cuba. */
export function Freighter({ crates = true }: { crates?: boolean }) {
    return (
        <group>
            <InstancedBoxes shadow items={[
                b(0, 1.6, 0, 11, 5.2, 70, '#262729'), b(0, -0.4, 0, 11.2, 1.2, 70.2, '#7a2a24'),
                b(0, 4.3, 30, 10, 1, 10, '#262729'),
                b(0, 6.4, -24, 10.4, 4.6, 12, '#e7e3d8'), b(0, 9.4, -24, 8, 1.6, 9, '#e7e3d8'),
                b(0, 10.4, -21, 7.8, 0.8, 1, '#30373d'),
                b(0, 12.4, -28, 2.6, 4, 2.6, '#7a2a24'), b(0, 14.5, -28, 2.7, 0.6, 2.7, '#1d1e20'),
                ...(crates ? [-1, 1].flatMap((s) => [2, 16].map((z) => b(s * 2.6, 5.2, z, 4.4, 2.4, 11, '#5c6448'))) : []),
                b(0, 10, 8, 0.4, 12, 0.4, '#5a5a56'), b(0, 13, 8, 7, 0.3, 0.3, '#5a5a56'),
            ]} />
        </group>
    );
}

/** Foxtrot-class submarine B-59 breaking the surface. */
export function Submarine() {
    return (
        <group>
            <mesh castShadow rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.75]}>
                <capsuleGeometry args={[2.4, 40, 6, 14]} />
                <meshStandardMaterial color="#2a2c2e" roughness={0.6} metalness={0.3} />
            </mesh>
            <InstancedBoxes shadow items={[
                b(0, 3.6, 4, 2.6, 4.2, 9, '#2c2e30'), b(0, 5.9, 4.4, 2.3, 0.4, 7, '#1d1e20'),
                b(0, 7.2, 6, 0.3, 2.6, 0.3, '#3c3f42'), b(0, 7.6, 3.4, 0.4, 3.4, 0.4, '#3c3f42'),
                b(0, 1.9, -6, 3.6, 0.4, 18, '#3a3b3c'),
            ]} />
        </group>
    );
}

/** Coconut palm with drooping fronds. */
export function Palms({ spots, seed = 5 }: { spots: Vec3[]; seed?: number }) {
    const items = useMemo(() => {
        const random = mulberry32(seed);
        const trunk: Placement[] = [];
        const fronds: Placement[] = [];
        for (const [x, y, z] of spots) {
            const h = 12 + random() * 8;
            const lean = (random() - 0.5) * 0.3;
            const yaw = random() * Math.PI * 2;
            for (let i = 0; i < 6; i++) {
                const k = i / 6;
                trunk.push({ at: [x + Math.cos(yaw) * lean * h * k * k, y + h * (k + 1 / 12), z + Math.sin(yaw) * lean * h * k * k], size: [0.7 - k * 0.2, h / 6 + 0.2, 0.7 - k * 0.2], color: i % 2 ? '#8a7356' : '#7a644a' });
            }
            const top: Vec3 = [x + Math.cos(yaw) * lean * h, y + h, z + Math.sin(yaw) * lean * h];
            for (let f = 0; f < 9; f++) {
                const a = (f / 9) * Math.PI * 2 + random() * 0.3;
                fronds.push({ at: [top[0] + Math.cos(a) * 3, top[1] - 0.8, top[2] + Math.sin(a) * 3], size: [6.4, 0.12, 1.3], color: f % 2 ? '#3f6a2e' : '#4d7a34', rotation: [0, -a, -0.45] });
            }
        }
        return { trunk, fronds };
    }, [spots, seed]);
    return (
        <group>
            <InstancedBoxes shadow items={items.trunk} />
            <InstancedBoxes shadow items={items.fronds} />
        </group>
    );
}

/** R-12 medium-range missile on its trailer; `raised` stands it on the launch pad. */
export function MissileLauncher({ at, heading = 0, raised = false }: { at: Vec3; heading?: number; raised?: boolean }) {
    return (
        <group position={at} rotation={[0, heading, 0]}>
            <InstancedBoxes shadow items={[
                b(0, 0.9, 0, 4, 0.8, 26, '#59603f'), b(0, 0.4, 13, 3.6, 0.8, 3, '#4c5236'),
                ...(raised ? [b(0, 0.6, -10, 7, 1.2, 7, '#8b8a7c'), b(-2.6, 11, -10, 0.6, 22, 0.6, '#59603f')] : []),
            ]} />
            <group position={raised ? [0, 13, -10] : [0, 2.6, -1]} rotation={raised ? [0, 0, 0] : [Math.PI / 2, 0, 0]}>
                <mesh castShadow>
                    <cylinderGeometry args={[0.9, 0.9, 20, 14]} />
                    <meshStandardMaterial color="#d8d8cf" roughness={0.5} metalness={0.2} />
                </mesh>
                <mesh castShadow position={[0, 11.6, 0]}>
                    <coneGeometry args={[0.9, 3.2, 14]} />
                    <meshStandardMaterial color="#c9c7bb" roughness={0.5} />
                </mesh>
                {[0, 1, 2, 3].map((i) => (
                    <mesh key={i} position={[Math.cos(i * Math.PI / 2) * 1.2, -9, Math.sin(i * Math.PI / 2) * 1.2]} rotation={[0, -i * Math.PI / 2, 0]}>
                        <boxGeometry args={[1.4, 2.4, 0.12]} />
                        <meshStandardMaterial color="#6f725f" />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

/** A nuclear detonation on the horizon that blooms when the scene opens. */
export function MushroomCloud({ at, size = 1, delay = 0 }: { at: Vec3; size?: number; delay?: number }) {
    const group = useRef<THREE.Group>(null);
    const flash = useRef<THREE.MeshStandardMaterial>(null);
    const start = useRef<number | null>(null);
    useFrame(({ clock }) => {
        if (start.current === null) start.current = clock.elapsedTime;
        const t = Math.max(0, clock.elapsedTime - start.current - delay);
        const grow = 1 - Math.exp(-t * 0.35);
        if (group.current) group.current.scale.setScalar(size * Math.max(0.001, grow));
        if (flash.current) flash.current.emissiveIntensity = 3 * Math.exp(-t * 0.5) + 0.3;
    });
    return (
        <group ref={group} position={at}>
            <mesh position={[0, 40, 0]}>
                <cylinderGeometry args={[7, 12, 80, 14]} />
                <meshStandardMaterial color="#8a7a6e" emissive="#c2602c" emissiveIntensity={0.4} roughness={1} />
            </mesh>
            <mesh position={[0, 92, 0]} scale={[1.6, 0.85, 1.6]}>
                <sphereGeometry args={[26, 18, 12]} />
                <meshStandardMaterial ref={flash} color="#b6998a" emissive="#ff8a3a" emissiveIntensity={2} roughness={1} />
            </mesh>
            <mesh position={[0, 4, 0]} scale={[1, 0.25, 1]}>
                <sphereGeometry args={[34, 16, 8]} />
                <meshStandardMaterial color="#7d6c60" emissive="#a24a24" emissiveIntensity={0.5} roughness={1} />
            </mesh>
        </group>
    );
}

/** Easel board with a canvas-drawn picture: U-2 reconnaissance photos or the missile-range map. */
export function BriefingBoard({ at, heading = 0, kind }: { at: Vec3; heading?: number; kind: 'photos' | 'range' | 'sdi' }) {
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 384;
        const ctx = canvas.getContext('2d')!;
        const random = mulberry32(kind.length * 17);
        if (kind === 'photos') {
            ctx.fillStyle = '#f2efe6'; ctx.fillRect(0, 0, 512, 384);
            for (const [x, y] of [[20, 20], [266, 20], [20, 200], [266, 200]]) {
                ctx.fillStyle = '#6e7366'; ctx.fillRect(x, y, 226, 164);
                for (let i = 0; i < 160; i++) {
                    ctx.fillStyle = `rgba(${40 + random() * 60},${50 + random() * 60},${40 + random() * 40},0.5)`;
                    ctx.fillRect(x + random() * 220, y + random() * 158, 4 + random() * 14, 3 + random() * 9);
                }
                ctx.strokeStyle = '#e6e2d6'; ctx.lineWidth = 3;
                for (let i = 0; i < 3; i++) { ctx.strokeRect(x + 30 + i * 60, y + 60 + (i % 2) * 30, 26, 12); }
                ctx.strokeStyle = '#d23a2a'; ctx.lineWidth = 4;
                ctx.beginPath(); ctx.arc(x + 110, y + 82, 46, 0, Math.PI * 2); ctx.stroke();
            }
        } else if (kind === 'range') {
            ctx.fillStyle = '#9fc2d6'; ctx.fillRect(0, 0, 512, 384);
            ctx.fillStyle = '#d9cfa8';
            ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(470, 0); ctx.lineTo(430, 120); ctx.lineTo(330, 170); ctx.lineTo(300, 210);
            ctx.lineTo(240, 190); ctx.lineTo(170, 230); ctx.lineTo(120, 300); ctx.lineTo(90, 260); ctx.lineTo(40, 120); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.ellipse(310, 262, 44, 9, -0.25, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#c42a22'; ctx.lineWidth = 4;
            for (const r of [80, 190, 330]) { ctx.beginPath(); ctx.arc(300, 265, r, 0, Math.PI * 2); ctx.stroke(); }
            ctx.fillStyle = '#c42a22'; ctx.beginPath(); ctx.arc(300, 265, 7, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.fillStyle = '#0b1530'; ctx.fillRect(0, 0, 512, 384);
            ctx.fillStyle = '#2f6db0'; ctx.beginPath(); ctx.arc(256, 400, 210, Math.PI, 0); ctx.fill();
            ctx.strokeStyle = '#ffd36a'; ctx.lineWidth = 3;
            for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(80 + i * 90, 60 + (i % 2) * 30); ctx.lineTo(160 + i * 50, 300); ctx.stroke(); }
            ctx.fillStyle = '#e8eef8';
            for (let i = 0; i < 5; i++) ctx.fillRect(72 + i * 90, 52 + (i % 2) * 30, 18, 12);
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }, [kind]);
    useEffect(() => () => texture.dispose(), [texture]);
    return (
        <group position={at} rotation={[0, heading, 0]}>
            <InstancedBoxes shadow items={[
                b(-2.6, 4, -0.4, 0.3, 8, 0.3, '#4a3626', [0.12, 0, 0]), b(2.6, 4, -0.4, 0.3, 8, 0.3, '#4a3626', [0.12, 0, 0]),
                b(0, 4, -1.2, 0.3, 8, 0.3, '#4a3626', [-0.25, 0, 0]), b(0, 4.6, 0.1, 6.6, 0.3, 0.5, '#4a3626'),
            ]} />
            <mesh position={[0, 6.8, 0]} rotation={[-0.1, 0, 0]}>
                <boxGeometry args={[6.4, 4.8, 0.15]} />
                <meshStandardMaterial map={texture} roughness={0.8} />
            </mesh>
        </group>
    );
}
