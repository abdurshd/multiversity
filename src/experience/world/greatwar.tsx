/* Great War sets and the scenery helpers also used by the WWII worlds. */
import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { mulberry32 } from './parts';
import { Building } from './Building';
import { buildBlocks, type Block } from './europe/houses';
import type { House } from './houseKit';
import { Houses } from './Houses';

/** Instanced shell craters: dark mud bowls with raised rims. */
export function Craters({ count, area, clear, seed = 7 }: { count: number; area: number; clear?: (x: number, z: number) => boolean; seed?: number }) {
    const pts = useMemo(() => {
        const rand = mulberry32(seed);
        const out: [number, number, number][] = [];
        let guard = 0;
        while (out.length < count && guard++ < count * 10) {
            const x = (rand() - 0.5) * area;
            const z = (rand() - 0.5) * area;
            if (clear?.(x, z)) continue;
            out.push([x, z, 1.5 + rand() * 3.5]);
        }
        return out;
    }, [count, area, clear, seed]);
    const fill = (mesh: THREE.InstancedMesh | null, rim: boolean) => {
        if (!mesh) return;
        const d = new THREE.Object3D();
        pts.forEach(([x, z, r], i) => {
            d.position.set(x, rim ? 0.15 : 0.06, z);
            d.rotation.set(-Math.PI / 2, 0, 0);
            d.scale.setScalar(r);
            d.updateMatrix();
            mesh.setMatrixAt(i, d.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
    };
    return (
        <group>
            <instancedMesh ref={(m) => fill(m, false)} args={[undefined, undefined, pts.length]} receiveShadow>
                <circleGeometry args={[1, 14]} />
                <meshStandardMaterial color="#3b3024" roughness={1} />
            </instancedMesh>
            <instancedMesh ref={(m) => fill(m, true)} args={[undefined, undefined, pts.length]} castShadow receiveShadow>
                <torusGeometry args={[1, 0.22, 5, 14]} />
                <meshStandardMaterial color="#6a5a44" roughness={1} />
            </instancedMesh>
        </group>
    );
}

/** Barbed-wire entanglement: stakes with criss-crossing wire. */
export function BarbedWire({ z, length = 200 }: { z: number; length?: number }) {
    const line = useMemo(() => {
        const v: THREE.Vector3[] = [];
        for (let x = -length / 2; x < length / 2; x += 3) {
            v.push(new THREE.Vector3(x, 1.2, z), new THREE.Vector3(x + 3, 0.3, z + 1));
            v.push(new THREE.Vector3(x, 0.3, z + 1), new THREE.Vector3(x + 3, 1.2, z));
        }
        return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(v), new THREE.LineBasicMaterial({ color: '#4a4440' }));
    }, [z, length]);
    const stakes = useMemo(() => Array.from({ length: Math.floor(length / 6) }, (_, i) => -length / 2 + i * 6), [length]);
    return (
        <group>
            <primitive object={line} />
            {stakes.map((x) => (
                <mesh key={x} position={[x, 0.7, z + 0.5]} rotation={[0, 0, (x % 2) * 0.1]}>
                    <cylinderGeometry args={[0.07, 0.09, 1.4, 5]} />
                    <meshStandardMaterial color="#3e3226" roughness={1} />
                </mesh>
            ))}
        </group>
    );
}

/** City blocks all round, near enough to show windows, roofs and chimneys. */
export function CityBlocks({ seed, count, inner, outer, clear, palette }: { seed: number; count: number; inner: number; outer: number; clear?: (x: number, z: number) => boolean; palette: string[] }) {
    const [build] = useState(() => {
        const rand = mulberry32(seed), out: Block[] = [];
        let guard = 0;
        while (out.length < count && guard++ < count * 30) {
            const a = rand() * Math.PI * 2, r = inner + rand() * (outer - inner), x = Math.cos(a) * r, z = Math.sin(a) * r;
            if (clear?.(x, z) || out.some((b) => Math.hypot(b.x - x, b.z - z) < 21)) continue;
            out.push({ x, z, w: 15 + rand() * 8, h: 13 + rand() * 9, d: 11 + rand() * 4, turn: Math.round(rand() * 4) * (Math.PI / 2), wall: palette[Math.floor(rand() * palette.length)], roof: ['#565c62', '#5f5a57', '#4f565c'][out.length % 3] });
        }
        return buildBlocks(out, 1.35, seed);
    });
    return <Building build={build} lit={.03} />;
}

const FACADE_METRE = 1.35;

/** A terrace of street houses filling a front of this size; `cols` counts the windows across. */
export function Facade({ position, rotation = 0, width, height, depth = 10, color, roof = '#9a4a32', cols, tiled = false }: { position: [number, number, number]; rotation?: number; width: number; height: number; depth?: number; color: string; roof?: string; cols: number; tiled?: boolean }) {
    const list = useMemo(() => {
        const count = Math.max(1, Math.round(width / 17)), each = width / count;
        return Array.from({ length: count }, (_, i): House => ({
            at: [(i - (count - 1) / 2) * each, 0, 0], wide: each / FACADE_METRE, deep: depth / FACADE_METRE, floors: Math.max(1, Math.round((height / FACADE_METRE - 4.1) / 3.35)), wall: color, roof, pitched: tiled, balconies: i % 2 === 0, shutters: tiled ? '#5d6b58' : undefined, seed: i * 5 + cols,
        }));
    }, [width, height, depth, color, roof, cols, tiled]);
    return <group position={position} rotation={[0, rotation, 0]}><Houses list={list} metre={FACADE_METRE} lit={.08} /></group>;
}

// ─── Sarajevo, 28 June 1914 ─────────────────────────────────────────────────
export { SarajevoStreet as Sarajevo1914 } from './greatwar/sarajevo';
export { Konopiste } from './greatwar/Konopiste';
export { BerlinSet as Berlin1914 } from './greatwar/berlin';

export { MarneSet as Marne1914 } from './greatwar/marne';
export { WashingtonGoesToWar } from './greatwar/washington';

export { FrontSet as WesternFront } from './greatwar/front';

export { CompiegneSet as Compiegne } from './greatwar/compiegne';
