import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { simRef } from '../../battle/BattleView';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { groundNoise, softSprite } from '../textures';
import { beam, box, piece, place, Scenery, type Piece } from './geometry';
import { Actor, Formation } from './people';

type Colors = 'british' | 'french' | 'continental';

let patchAlpha: THREE.CanvasTexture | null = null;
function patchEdges() {
    if (patchAlpha) return patchAlpha;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        const pixels = ctx.createImageData(canvas.width, canvas.height);
        for (let y = 0; y < canvas.height; y++) {
            for (let x = 0; x < canvas.width; x++) {
                const edge = Math.min(x, y, 95 - x, 95 - y);
                const meander = 2 + Math.sin(x * 0.3 + y * 0.17) + Math.sin(x * 0.49 - y * 0.26) * 0.77;
                const value = 255 * THREE.MathUtils.smoothstep(edge - meander, 0, 12);
                const index = (y * canvas.width + x) * 4;
                pixels.data[index] = pixels.data[index + 1] = pixels.data[index + 2] = value;
                pixels.data[index + 3] = 255;
            }
        }
        ctx.putImageData(pixels, 0, 0);
    }
    patchAlpha = new THREE.CanvasTexture(canvas);
    return patchAlpha;
}

export function GroundPatch({ at, size, color, seed = 4 }: { at: Vec3; size: [number, number]; color: string; seed?: number }) {
    const [width, depth] = size;
    const texture = useMemo(() => groundNoise(color, [Math.max(1, width / 8), Math.max(1, depth / 8)], seed), [color, depth, seed, width]);
    return (
        <mesh position={at} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={size} />
            <meshStandardMaterial map={texture} alphaMap={patchEdges()} roughness={1} transparent depthWrite={false} />
        </mesh>
    );
}

function standardTexture(side: Colors) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 80;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.CanvasTexture(canvas);
    const stripe = (color: string, width: number) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
    };
    if (side === 'british') {
        ctx.fillStyle = '#263b67';
        ctx.fillRect(0, 0, 128, 80);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(128, 80);
        ctx.moveTo(0, 80);
        ctx.lineTo(128, 0);
        stripe('#eadfc8', 13);
        ctx.beginPath();
        ctx.moveTo(64, 0);
        ctx.lineTo(64, 80);
        ctx.moveTo(0, 40);
        ctx.lineTo(128, 40);
        stripe('#eadfc8', 20);
        stripe('#a12337', 12);
    } else if (side === 'continental') {
        for (let i = 0; i < 13; i++) {
            ctx.fillStyle = i % 2 ? '#e6dfca' : '#a33b43';
            ctx.fillRect(0, i * 80 / 13, 128, 80 / 13 + 0.3);
        }
        ctx.fillStyle = '#30476f';
        ctx.fillRect(0, 0, 51, 43);
        ctx.fillStyle = '#f2e8d1';
        for (let i = 0; i < 13; i++) {
            const angle = i * Math.PI * 2 / 13;
            ctx.beginPath();
            ctx.arc(25 + Math.cos(angle) * 16, 21 + Math.sin(angle) * 14, 1.45, 0, Math.PI * 2);
            ctx.fill();
        }
    } else {
        ctx.fillStyle = '#f2ead8';
        ctx.fillRect(0, 0, 128, 80);
        ctx.fillStyle = '#ba954b';
        for (const [x, y] of [[38, 28], [85, 28], [61, 53]]) {
            ctx.beginPath();
            ctx.moveTo(x, y - 11);
            ctx.quadraticCurveTo(x + 7, y - 3, x + 2, y + 5);
            ctx.bezierCurveTo(x + 11, y - 4, x + 14, y + 4, x + 9, y + 8);
            ctx.lineTo(x - 9, y + 8);
            ctx.bezierCurveTo(x - 14, y + 4, x - 11, y - 4, x - 2, y + 5);
            ctx.quadraticCurveTo(x - 7, y - 3, x, y - 11);
            ctx.fill();
        }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

const flags = new Map<Colors, THREE.Texture>();
function flagMap(side: Colors) {
    const cached = flags.get(side);
    if (cached) return cached;
    const texture = standardTexture(side);
    flags.set(side, texture);
    return texture;
}

function Flag({ side, at, width, height }: { side: Colors; at: Vec3; width: number; height: number }) {
    const ref = useRef<THREE.Mesh<THREE.PlaneGeometry>>(null);
    useFrame(({ clock }) => {
        if (!ref.current) return;
        const position = ref.current.geometry.attributes.position;
        for (let i = 0; i < position.count; i++) {
            const x = position.getX(i);
            const spread = x / width + 0.5;
            position.setZ(i, Math.sin(clock.elapsedTime * 4 - spread * 7 + at[0]) * spread * width * 0.12);
        }
        position.needsUpdate = true;
    });
    return (
        <mesh ref={ref} position={[at[0] + width * 0.5, at[1], at[2]]}>
            <planeGeometry args={[width, height, 10, 2]} />
            <meshStandardMaterial map={flagMap(side)} side={THREE.DoubleSide} roughness={0.91} />
        </mesh>
    );
}

export function Standard({ side, at, height = 7 }: { side: Colors; at: Vec3; height?: number }) {
    return (
        <group position={at}>
            <Scenery pieces={[
                piece('post', [0, height * 0.5, 0], [0.14, height, 0.14], '#6d4d35'),
                piece('oval', [0, height + 0.11, 0], [0.29, 0.28, 0.29], '#d5ac5d'),
            ]} />
            <Flag side={side} at={[0.05, height * 0.83, 0]} width={height * 0.59} height={height * 0.34} />
        </group>
    );
}

export function Snowfall({ center = 0, count = 280 }: { center?: number; count?: number }) {
    const ref = useRef<THREE.Points>(null);
    const { initial, positions } = useMemo(() => {
        const rand = mulberry32(217);
        const points = new Float32Array(count * 3);
        for (let i = 0; i < points.length; i += 3) {
            points[i] = rand() * 145;
            points[i + 1] = rand() * 27;
            points[i + 2] = rand() * 125;
        }
        return { initial: points, positions: new Float32Array(points) };
    }, [count]);
    useFrame(({ clock }) => {
        const mesh = ref.current;
        if (!mesh) return;
        const time = clock.elapsedTime;
        for (let i = 0; i < positions.length; i += 3) {
            const speed = 1.5 + (i % 11) * 0.11;
            positions[i] = (initial[i] + time * speed) % 145 - 72.5;
            positions[i + 1] = ((initial[i + 1] - time * (0.8 + (i % 7) * 0.13)) % 27 + 27) % 27;
            positions[i + 2] = center + initial[i + 2] - 62.5 + Math.sin(time * 0.9 + i) * 0.8;
        }
        mesh.geometry.attributes.position.needsUpdate = true;
    });
    return (
        <points ref={ref} frustumCulled={false}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial map={softSprite()} color="#dce6eb" transparent opacity={0.72} size={0.21} depthWrite={false} />
        </points>
    );
}

export function ChimneySmoke({ sources, embers = false }: { sources: Vec3[]; embers?: boolean }) {
    const ref = useRef<THREE.Points>(null);
    const positions = useMemo(() => new Float32Array(sources.length * 8 * 3), [sources.length]);
    useFrame(({ clock }) => {
        if (!ref.current) return;
        sources.forEach(([x, y, z], i) => {
            for (let p = 0; p < 8; p++) {
                const t = (clock.elapsedTime * (embers ? 0.62 : 0.21) + p / 8 + i * 0.23) % 1;
                const offset = (i * 8 + p) * 3;
                positions[offset] = x + t * (embers ? 1.7 : 9.8) + Math.sin(p * 2.7) * t;
                positions[offset + 1] = y + t * (embers ? 3.7 : 8);
                positions[offset + 2] = z + Math.cos(p * 1.2) * t;
            }
        });
        ref.current.geometry.attributes.position.needsUpdate = true;
    });
    return (
        <points ref={ref} frustumCulled={false}>
            <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
            <pointsMaterial map={softSprite()} color={embers ? '#ffac57' : '#c3ced3'} size={embers ? 0.16 : 3.1}
                transparent opacity={embers ? 0.75 : 0.2} depthWrite={false} />
        </points>
    );
}

export function Grove({ at, count, span, snowy = false, seed = 7 }: {
    at: Vec3; count: number; span: [number, number]; snowy?: boolean; seed?: number;
}) {
    const [width, depth] = span;
    const model = useMemo(() => {
        const rand = mulberry32(seed);
        return Array.from({ length: count }, (_, i) => {
            const size = 0.69 + rand() * 0.78;
            const offset = (i % 3 - 1) * 0.52;
            const foliage = snowy ? ['#3a5552', '#43615b', '#4f6860'] : ['#3b513b', '#4e6343', '#596e47'];
            const trunk: Piece[] = [
                beam([0, -0.5, 0], [offset, 5.8, 0.13], 0.61, '#5e4738'),
                beam([0, 1.4, 0], [1.45, 4, 0.31], 0.26, '#654e3b'),
            ];
            for (let b = 0; b < 4; b++) {
                const y = 3.3 + b * 1.17;
                const x = Math.sin(i * 9 + b) * (1.24 - b * 0.19);
                const w = 4.8 - 0.67 * b;
                if (snowy) {
                    trunk.push(
                        piece('cone', [x, y, b % 2 ? -0.36 : 0.24], [w, 3.17, w * 0.88], foliage[b % 3], [0.09, i, -0.1 + b * 0.05]),
                        piece('cone', [x - 0.35, y + 0.55, -0.13], [w * 0.77, 2.42, w * 0.75], '#d7e1e2', [0.07, i, 0.15]),
                    );
                } else {
                    trunk.push(piece('stone', [x * 1.38, y, Math.sin(i + b * 2) * 1.32], [w, w * 0.81, w * 0.91], foliage[b % 3], [0, i, b]));
                }
            }
            return place(trunk, [(rand() - 0.5) * width, 0, (rand() - 0.5) * depth], rand() * Math.PI, size);
        }).flat();
    }, [count, depth, seed, snowy, width]);
    return <group position={at}><Scenery pieces={model} shadow /></group>;
}

/** A ribbon follows the near shoreline and rises gently into the distant terrain. */
export function River({ at, width, depth }: { at: Vec3; width: number; depth: number }) {
    const geometry = useMemo(() => {
        const g = new THREE.PlaneGeometry(width, depth, 64, 14);
        g.rotateX(-Math.PI / 2);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i);
            const bend = Math.sin(x * 0.026) * 4.1 + Math.sin(x * 0.057) * 1.2;
            const z = p.getZ(i) + bend;
            const radius = Math.hypot(at[0] + x, at[2] + z);
            const rim = Math.max(0, radius - 136);
            p.setXYZ(i, x, rim * 0.15, z);
        }
        g.computeVertexNormals();
        return g;
    }, [at, depth, width]);
    const water = useMemo(() => groundNoise('#668c91', [width / 33, depth / 3.2], 44), [depth, width]);
    useFrame(({ clock }) => {
        water.offset.set((clock.elapsedTime * 0.032) % 1, (clock.elapsedTime * 0.008) % 1);
    });
    const bank = useMemo(() => {
        const rand = mulberry32(770);
        return Array.from({ length: 94 }, (_, i) => {
            const x = (rand() - 0.5) * width;
            const bend = Math.sin(x * 0.026) * 4.1 + Math.sin(x * 0.057) * 1.2;
            const z = (i % 2 ? -1 : 1) * depth / 2 + bend;
            const rim = Math.max(0, Math.hypot(at[0] + x, at[2] + z) - 136);
            return piece('stone', [x, rim * 0.15 - 0.11, z], [2.5 + rand() * 6, 0.45 + rand() * 0.65, 1.3 + rand() * 1.55], i % 3 ? '#9c9676' : '#b5ac8d', [0, rand(), 0]);
        });
    }, [at, depth, width]);
    return (
        <group position={at}>
            <mesh geometry={geometry} position={[0, -0.04, 0]} scale={[1, 1, 1.09]}>
                <meshStandardMaterial color="#a39978" roughness={1} />
            </mesh>
            <mesh geometry={geometry}>
                <meshStandardMaterial map={water} roughness={0.47} metalness={0.07} />
            </mesh>
            <Scenery pieces={bank} />
        </group>
    );
}

function Ship({ at, yaw, side, relief = false }: { at: Vec3; yaw: number; side: Colors; relief?: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const model = useMemo(() => {
        const hull: Piece[] = [
            piece('oval', [0, 1.25, 0], [5.43, 3.08, 19.2], '#4b3227'),
            piece('oval', [0, 1.85, 0], [5.34, 1.05, 19.2], side === 'french' ? '#3d4d5f' : '#493631'),
            piece('oval', [0, 2.15, 0], [5.2, 0.25, 18.5], '#b28448'),
            box([0, 2.7, -4.87], [3.94, 1.31, 5.2], '#5b4030'),
            beam([0, 2.1, 7], [0, 4.5, 13], 0.23, '#896445'),
        ];
        for (const x of [-2.42, 2.42]) {
            for (let z = -5; z <= 5; z += 1.45) {
                hull.push(box([x, 1.76, z], [0.18, 0.52, 0.54], '#2e2b2c'));
            }
        }
        for (const [i, z] of [-5.1, 0.7, 5.35].entries()) {
            const mast = i === 1 ? 16.8 : 13.3;
            const wide = i === 1 ? 7.35 : 5.74;
            hull.push(
                beam([0, 1.96, z], [0, mast, z], 0.37, '#705135'),
                beam([0, mast - 1.9, z], [2.52, 2.48, z - 2.15], 0.07, '#776955'),
                beam([0, mast - 1.9, z], [-2.52, 2.48, z - 2.15], 0.07, '#776955'),
                beam([0, mast - 0.8, z], [0, 2.22, z + 6.7], 0.065, '#746653'),
            );
            for (const y of [mast * 0.57, mast * 0.85]) {
                hull.push(beam([-wide * 0.52, y + 1.75, z], [wide * 0.52, y + 1.75, z], 0.16, '#76583d'));
            }
        }
        return hull;
    }, [side]);
    const sail = useMemo(() => {
        const g = new THREE.PlaneGeometry(1, 1, 12, 8);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i);
            const y = p.getY(i);
            const bow = Math.max(0, 1 - 4 * x * x);
            p.setXYZ(i, x * (1 + 0.08 * (0.5 - y)), y + bow * (0.5 - y) * 0.1, 0.19 * bow * (0.55 - y));
        }
        g.computeVertexNormals();
        return g;
    }, []);
    useFrame(({ clock }, delta) => {
        const ship = ref.current;
        if (!ship) return;
        const arrived = relief && simRef.state?.firedEvents.includes('relief-fleet');
        ship.visible = !relief || Boolean(arrived);
        if (arrived) ship.position.x = THREE.MathUtils.damp(ship.position.x, 0, 0.85, Math.min(delta, 0.1));
        ship.position.y = Math.sin(clock.elapsedTime * 1.17 + at[0]) * 0.15;
        ship.rotation.z = Math.sin(clock.elapsedTime * 0.6 + at[0]) * 0.024;
    });
    return (
        <group position={at} rotation={[0, yaw, 0]}>
            <group ref={ref} visible={!relief} position={[relief ? 52 : 0, 0, 0]}>
                <Scenery pieces={model} />
                {[-5.1, 0.7, 5.35].map((z, i) => {
                    const mast = i === 1 ? 16.8 : 13.3;
                    return [mast * 0.57, mast * 0.85].map((y, tier) => (
                        <mesh key={`${z}-${y}`} position={[0, y - 0.15, z + 0.14]} geometry={sail}
                            scale={[(i === 1 ? 6.8 : 5.4) * (tier ? 0.79 : 1), 3.55, 6.25]}>
                            <meshStandardMaterial color={tier ? '#ecdfc4' : '#dacbae'} roughness={0.98} side={THREE.DoubleSide} />
                        </mesh>
                    ));
                })}
                <Flag side={side} at={[0, 16.6, 0.7]} width={3.3} height={1.86} />
                <Scenery pieces={[-1, 1].flatMap(s => [0, 1, 2].map(i =>
                    piece('oval', [s * (1.8 + i * 0.42), 0.1, -8.8 - i * 2.7], [0.59, 0.045, 3.6], '#a1b8af', [0, s * -0.16, 0])
                ))} />
            </group>
        </group>
    );
}

export function Fleet({ mode }: { mode: 'allied' | 'french' | 'alone' | 'defeat' }) {
    return (
        <>
            {mode === 'allied' || mode === 'french' ? (
                <>
                    <Ship at={[-36, 0.68, -105]} yaw={-0.91} side="french" />
                    <Ship at={[4, 0.7, -120]} yaw={-0.65} side="french" />
                    <Ship at={[37, 0.92, -105]} yaw={0.71} side={mode === 'french' ? 'french' : 'british'} />
                </>
            ) : (
                <>
                    <Ship at={[-20, 0.69, -116]} yaw={0.61} side="british" />
                    {mode === 'alone' ? (
                        <>
                            <Ship at={[40, 0.85, -108]} yaw={-1.01} side="british" relief />
                            <Ship at={[59, 1.22, -125]} yaw={-1.03} side="british" relief />
                        </>
                    ) : <>
                        <Ship at={[21, 0.8, -111]} yaw={0.67} side="british" />
                        <Ship at={[44, 1.1, -123]} yaw={0.65} side="british" />
                    </>}
                </>
            )}
        </>
    );
}

const timber = '#68513c';
function revetment(x: number, z: number, length: number, yaw: number) {
    const wall = [
        box([0, 0.68, 0], [length, 1.35, 2.67], '#785d3d'),
        box([0, 1.46, -0.18], [length, 0.41, 1.58], '#ae8a59'),
        box([0, 0.53, 1.43], [length, 0.92, 0.57], '#a18154', [-0.45, 0, 0]),
        ...Array.from({ length: Math.floor(length * 1.67) }, (_, i) => {
            const x = -length / 2 + 0.24 + i * 0.6;
            return [
                box([x, 0.76 + (i % 3) * 0.035, 1.09], [0.49, 1.56, 0.24], i % 2 ? timber : '#826548', [0.11, 0, i % 4 * 0.021]),
                beam([x, 0.76, 1.9], [x, 1.22, 2.71], 0.13, '#775a44'),
            ];
        }).flat(),
    ];
    return place(wall, [x, 0, z], yaw);
}

function cannon(x: number, z: number, yaw: number): Piece[] {
    const wheel = [-0.6, 0.6].flatMap(t => [
        piece('ring', [t, 0.57, 0.41], [1.04, 1.04, 0.94], '#392f2b', [0, Math.PI / 2, 0]),
        ...[0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4].map(turn =>
            box([t, 0.57, 0.41], [0.085, 1.04, 0.09], '#946a48', [turn, 0, 0])),
    ]);
    return place([
        ...wheel,
        box([0, 0.46, -0.4], [0.72, 0.35, 2.32], timber, [0.24, 0, 0]),
        beam([0, 0.72, -0.64], [0, 1.22, 1.54], 0.43, '#343639'),
        piece('ring', [0, 1.21, 1.52], [0.56, 0.54, 0.75], '#585951'),
    ], [x, 0, z], yaw);
}

export function SiegeWorks() {
    const works = useMemo(() => [
        ...[-17.3, 17.3].flatMap((x, i) => [
            ...revetment(x, -52 + i * -3, 12, 0),
            ...revetment(x - 7, -57 + i * -3, 10, -Math.PI / 2),
            ...revetment(x + 7, -57 + i * -3, 10, Math.PI / 2),
            ...revetment(x - 3, -63 + i * -3, 5, Math.PI),
            ...revetment(x + 4.4, -64 + i * -3, 4, Math.PI),
            ...cannon(x - 2, -55 + i * -3, 0.12),
            ...cannon(x + 2, -55 + i * -3, -0.17),
            box([x, 0.04, -57 + i * -3], [11.8, 0.074, 10.9], '#917650'),
        ]),
        ...[-49, -25, 0, 26, 51].flatMap((x, i) => revetment(x, -78 - (i % 2) * 4, 26, i % 2 ? 0.23 : -0.15)),
        ...[-42, -19, 20, 43].flatMap((x, i) => [
            ...cannon(x, 26 - (i % 2) * 4.1, Math.PI),
            ...revetment(x, 31 - (i % 2) * 4.1, 8, (i % 3 - 1) * 0.28),
        ]),
    ], []);
    return (
        <>
            <Scenery pieces={works} shadow />
            <Standard side="british" at={[-17.3, 0.04, -56]} height={8.2} />
            <Standard side="british" at={[17.3, 0.04, -59]} height={8.2} />
        </>
    );
}

export function CampDetails() {
    const supplies = useMemo(() => {
        const rand = mulberry32(522);
        return [
            ...Array.from({ length: 24 }, (_, i) => {
                const x = (rand() - 0.5) * 66;
                const z = 18 - rand() * 47;
                return i % 3 === 0
                    ? piece('post', [x, 0.68, z], [1.04, 1.34, 1.04], '#80654f')
                    : box([x, 0.39, z], [1.24, 0.79, 0.94], i % 2 ? '#776451' : '#8b7359', [0, rand() * 3, 0]);
            }),
            ...[-2.9, 1.6].map((x, i) => beam([x - 0.7, 0.32, 10.4 + i * 3], [x + 0.73, 0.36, 10.4 + i * 3], 0.53, '#6d5340')),
            ...Array.from({ length: 12 }, (_, i) => {
                const a = i * Math.PI / 6;
                return piece('stone', [-2.5 + Math.sin(a) * 0.85, 0.17, 12 + Math.cos(a) * 0.85], [0.48, 0.34, 0.42], i % 3 ? '#74675d' : '#8f8b81');
            }),
            ...[-1, 1].flatMap(s => [
                beam([-3.13, 0.22, 12 + s * 0.32], [-1.86, 0.18, 12 - s * 0.21], 0.26, '#493b32'),
                piece('oval', [-2.5 + s * 0.24, 0.16, 12], [0.48, 0.18, 0.56], '#b8693c'),
            ]),
        ];
    }, []);
    return (
        <>
            <Scenery pieces={supplies} shadow />
            <Actor role="washington" at={[0.45, 0.02, 10.15]} yaw={0.05} gesture="offer" />
            <Actor role="continental" at={[-4.15, 0.04, 10.6]} yaw={0.64} gesture="warm" />
            <Formation role="continental" at={[2.5, 0, 2.4]} yaw={-0.22} count={4} columns={2} march />
            <ChimneySmoke sources={[[5.4, 5, -2], [-11.4, 5.2, -15], [13.5, 5.1, -26], [-24.3, 5.3, -11]]} />
            <ChimneySmoke sources={[[-2.5, 0.35, 12]]} embers />
        </>
    );
}

export function Capture() {
    return (
        <>
            <Actor role="washington" at={[-0.43, 0.1, -46.1]} yaw={-0.12} gesture="listen" />
            <Actor role="british" at={[2.28, 0.1, -46.65]} yaw={-0.62} gesture="guard" />
            <Actor role="british" at={[-3.15, 0.1, -46.7]} yaw={0.7} gesture="guard" />
            <Formation role="british" at={[5.5, 0, -51.6]} count={3} columns={3} />
            <Formation role="british" at={[-6.3, 0, -53.3]} count={3} columns={3} />
            <Standard side="british" at={[6, 0.08, -54.3]} />
        </>
    );
}

export function Aftermath({ mode }: { mode: 'allied' | 'alone' | 'french' | 'defeat' }) {
    const loss = mode === 'defeat';
    const french = mode === 'french';
    const allied = mode === 'allied';
    const debris = useMemo(() => {
        const rand = mulberry32(272);
        return Array.from({ length: loss ? 21 : 9 }, (_, i) => {
            const x = (rand() - 0.5) * 8;
            const z = (rand() - 0.5) * 11 - 14;
            return box([x, 0.17, z], [i % 3 ? 0.16 : 1.06, 0.24, i % 3 ? 2.47 : 0.74], i % 2 ? '#5e4939' : '#7c6248', [0, rand() * 5, 0]);
        });
    }, [loss]);
    return (
        <>
            <Scenery pieces={debris} />
            <Formation role="british" at={[6.5, 0, -23]} yaw={-0.31} count={14} columns={4} march />
            <Formation role={french || allied ? 'french' : 'continental'} at={[-6.7, 0, -19.1]} yaw={0.43} count={12} columns={4} march={loss} />
            {allied && <Formation role="continental" at={[-6.65, 0, -13]} yaw={0.4} count={6} columns={3} />}
            {loss ? (
                <>
                    <Actor role="continental" at={[-1.5, 0.07, -10.7]} yaw={-0.21} gesture="guard" />
                    <Actor role="washington" at={[0.9, 0.05, -12.7]} yaw={0.7} gesture="offer" />
                    <ChimneySmoke sources={[[-3.9, 1.4, -16], [5.1, 0.7, -24], [10, 0.52, -30]]} />
                </>
            ) : (
                <>
                    <Actor role={french ? 'french' : 'washington'} at={[-1.52, 0.07, -13.8]} yaw={0.81} gesture="offer" />
                    <Actor role={french ? 'cornwallis' : 'british'} at={[1.55, 0.07, -14.2]} yaw={-0.91} gesture="yield" />
                </>
            )}
            <Standard side={french ? 'french' : 'continental'} at={[-5.4, 0, -21.6]} height={8.5} />
            <Standard side="british" at={[5.6, 0, -23.1]} height={loss ? 9.8 : 6.5} />
        </>
    );
}
