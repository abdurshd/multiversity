import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mulberry32 } from '../parts';
import type { Vec3 } from '../../types';

export interface Placement {
    at: Vec3;
    size: Vec3;
    color: string;
    rotation?: Vec3;
}

export function Batch({ items, shape = 'box', shadow = false, glow = 0 }: {
    items: Placement[];
    shape?: 'box' | 'crown' | 'trunk' | 'bag';
    shadow?: boolean;
    glow?: number;
}) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const transform = new THREE.Object3D();
        const color = new THREE.Color();
        items.forEach(({ at, size, color: tint, rotation }, index) => {
            transform.position.set(...at);
            transform.scale.set(...size);
            transform.rotation.set(...(rotation ?? [0, 0, 0]));
            transform.updateMatrix();
            mesh.setMatrixAt(index, transform.matrix);
            mesh.setColorAt(index, color.set(tint));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [items]);
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow={shadow} receiveShadow>
            {shape === 'box' && <boxGeometry />}
            {shape === 'crown' && <icosahedronGeometry args={[1, 1]} />}
            {shape === 'trunk' && <cylinderGeometry args={[0.32, 0.5, 1, 7]} />}
            {shape === 'bag' && <capsuleGeometry args={[0.4, 0.6, 3, 6]} />}
            <meshStandardMaterial roughness={0.9} flatShading={shape !== 'bag'} emissive="#c48642" emissiveIntensity={glow} />
        </instancedMesh>
    );
}

type SurfaceKind = 'setts' | 'limestone' | 'gravel' | 'mud' | 'pasture' | 'stubble' | 'forest';

const surfaceColors: Record<SurfaceKind, [string, string, string]> = {
    setts: ['#82776b', '#897d6c', '#6b6257'],
    limestone: ['#b5a48d', '#a99b86', '#938571'],
    gravel: ['#aa9476', '#baaa88', '#82745f'],
    mud: ['#77624e', '#94785a', '#493d34'],
    pasture: ['#7a824e', '#93945e', '#596644'],
    stubble: ['#a58c5a', '#c3a571', '#786649'],
    forest: ['#63563d', '#847452', '#4a4638'],
};

export function Surface({ at, size, kind, tile = 8, softEdge = false }: {
    at: Vec3; size: [number, number]; kind: SurfaceKind; tile?: number; softEdge?: boolean;
}) {
    const [width, depth] = size;
    const texture = useMemo(() => {
        const side = 256;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = side;
        const ctx = canvas.getContext('2d')!;
        const random = mulberry32(51);
        const [base, light, dark] = surfaceColors[kind];
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, side, side);
        if (kind === 'setts' || kind === 'limestone') {
            const width = kind === 'setts' ? 24 : 40;
            const height = kind === 'setts' ? 16 : 32;
            ctx.fillStyle = dark;
            ctx.fillRect(0, 0, side, side);
            for (let y = 0; y < side; y += height) {
                for (let x = -width; x < side; x += width) {
                    const left = x + ((y / height) % 2) * width / 2;
                    ctx.globalAlpha = 0.56 + random() * 0.38;
                    ctx.fillStyle = light;
                    ctx.beginPath();
                    ctx.roundRect(left + 1, y + 1, width - 2, height - 2, 2);
                    ctx.fill();
                }
            }
        } else {
            for (let i = 0; i < 120; i++) {
                const x = random() * side;
                const y = random() * side;
                const radius = 4 + random() * 39;
                const tint = i % 2 ? light : dark;
                const xs = x < radius ? [x, x + side] : x > side - radius ? [x, x - side] : [x];
                const ys = y < radius ? [y, y + side] : y > side - radius ? [y, y - side] : [y];
                for (const xx of xs) for (const yy of ys) {
                    const gradient = ctx.createRadialGradient(xx, yy, 0, xx, yy, radius);
                    gradient.addColorStop(0, tint + '58');
                    gradient.addColorStop(1, tint + '00');
                    ctx.fillStyle = gradient;
                    ctx.fillRect(xx - radius, yy - radius, radius * 2, radius * 2);
                }
            }
        }
        for (let i = 0; i < 4200; i++) {
            ctx.globalAlpha = random() * 0.34;
            ctx.fillStyle = i % 2 ? dark : light;
            const x = random() * side;
            const y = random() * side;
            const width = kind === 'stubble' ? 1.2 : 0.5 + random() * 3.5;
            ctx.fillRect(x, y, width, kind === 'stubble' ? 2 + random() * 5 : 1 + random() * 2);
        }
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        map.repeat.set(width / tile, depth / tile);
        map.anisotropy = 4;
        return map;
    }, [kind, width, depth, tile]);

    const edge = useMemo(() => {
        if (!softEdge) return null;
        const side = 64;
        const data = new Uint8Array(side * side * 4).fill(255);
        for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
            const distance = Math.min(x, y, side - 1 - x, side - 1 - y) / 8;
            data[(y * side + x) * 4 + 1] = Math.round(Math.min(1, distance) * 255);
        }
        const map = new THREE.DataTexture(data, side, side);
        map.magFilter = THREE.LinearFilter;
        map.needsUpdate = true;
        return map;
    }, [softEdge]);
    useLayoutEffect(() => () => texture.dispose(), [texture]);
    useLayoutEffect(() => () => edge?.dispose(), [edge]);
    return (
        <mesh position={at} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={size} />
            <meshStandardMaterial map={texture} alphaMap={edge} transparent={softEdge} roughness={0.95} />
        </mesh>
    );
}

export function Grove({ positions, style = 'linden', seed = 13 }: {
    positions: Vec3[];
    style?: 'linden' | 'poplar' | 'forest';
    seed?: number;
}) {
    const { trunks, crowns } = useMemo(() => {
        const random = mulberry32(seed);
        const trunks: Placement[] = [];
        const crowns: Placement[] = [];
        const colors = style === 'poplar' ? ['#67764c', '#7f8850', '#4c623d', '#9b995c'] : ['#4b6448', '#63794c', '#7e8653', '#405740'];
        for (const [x, y, z] of positions) {
            const s = 0.7 + random() * 0.65;
            const narrow = style === 'poplar';
            const tall = style === 'forest';
            const stem = (narrow ? 5 : tall ? 11 : 6) * s;
            trunks.push({ at: [x, y + stem / 2, z], size: [0.68 * s, stem, 0.68 * s], color: '#5b4939' });
            for (let lobe = 0; lobe < 6; lobe++) {
                const angle = random() * Math.PI * 2;
                const offset = narrow ? random() * 0.9 : random() * 2.9;
                const crownY = stem * 0.69 + lobe * (narrow ? 1.14 : 0.66) * s;
                const radius = (narrow ? 1.34 : tall ? 2.7 : 2.55) * (0.64 + random() * 0.52) * s;
                crowns.push({
                    at: [x + Math.cos(angle) * offset * s, y + crownY, z + Math.sin(angle) * offset * s],
                    size: [radius, radius * (narrow ? 1.9 : 1.12), radius * 0.9],
                    color: colors[Math.floor(random() * colors.length)],
                    rotation: [0.12, angle, -0.17],
                });
                if (lobe < 3 && !narrow) {
                    trunks.push({ at: [x + offset * 0.25, y + stem * 0.76, z + offset * 0.18], size: [0.36 * s, 3.1 * s, 0.36 * s], rotation: [0.5, angle, -0.6], color: '#5b4939' });
                }
            }
        }
        return { trunks, crowns };
    }, [positions, seed, style]);
    return <><Batch items={trunks} shape="trunk" shadow /><Batch items={crowns} shape="crown" shadow /></>;
}

export function Box({ at, size, color, rotation, metalness = 0, shadow = false }: Placement & { metalness?: number; shadow?: boolean }) {
    return (
        <mesh position={at} rotation={rotation} castShadow={shadow} receiveShadow>
            <boxGeometry args={size} />
            <meshStandardMaterial color={color} metalness={metalness} roughness={0.74} />
        </mesh>
    );
}
