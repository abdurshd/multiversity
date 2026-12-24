import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { photographed, type Photo } from '../../look/photo';
import { Wood, type Planted } from '../../look/Wood';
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

const PHOTO: Record<SurfaceKind, Photo> = { setts: 'setts', limestone: 'paving', gravel: 'gravel', mud: 'mud', pasture: 'grass', stubble: 'dirt', forest: 'dirt' };

/** The photos show less ground than the drawn patterns. */
const CLOSE: Record<SurfaceKind, number> = { setts: .42, limestone: .6, gravel: .6, mud: .9, pasture: .8, stubble: .8, forest: .8 };

export function Surface({ at, size, kind, tile = 8, softEdge = false }: {
    at: Vec3; size: [number, number]; kind: SurfaceKind; tile?: number; softEdge?: boolean;
}) {
    const [width, depth] = size;
    const texture = useMemo(() => {
        const photo = photographed(PHOTO[kind], surfaceColors[kind][0], [width / tile / CLOSE[kind], depth / tile / CLOSE[kind]], { flat: softEdge });
        if (photo) return photo;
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
    }, [kind, width, depth, tile, softEdge]);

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
    const trees = useMemo(() => {
        const random = mulberry32(seed);
        return positions.map((at): Planted => style === 'poplar' ? { at, tall: 15 + random() * 7, species: 'poplar' }
            : style === 'forest' ? { at, tall: 15 + random() * 11, species: random() < .3 ? 'pine' : 'oak', leaf: random() < .3 ? '#8a7440' : undefined }
            : { at, tall: 10 + random() * 6, species: 'linden' });
    }, [positions, seed, style]);
    // a large wood keeps its full leaves only where the camera stands
    const [near, far] = useMemo(() => {
        if (trees.length <= 70) return [trees, []];
        const ranked = [...trees].sort((one, two) => Math.hypot(one.at[0], one.at[2]) - Math.hypot(two.at[0], two.at[2]));
        return [ranked.slice(0, 26), ranked.slice(26)];
    }, [trees]);
    return <><Wood trees={near} shadow />{far.length > 0 && <Wood trees={far} far />}</>;
}

export function Box({ at, size, color, rotation, metalness = 0, shadow = false }: Placement & { metalness?: number; shadow?: boolean }) {
    return (
        <mesh position={at} rotation={rotation} castShadow={shadow} receiveShadow>
            <boxGeometry args={size} />
            <meshStandardMaterial color={color} metalness={metalness} roughness={0.74} />
        </mesh>
    );
}
