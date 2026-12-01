/* Great War sets and the scenery helpers also used by the WWII worlds. */
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mulberry32 } from './parts';
import { WindowGrid, gableGeometry } from './colonial';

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

/** Habsburg-era city blocks: pastel stucco, red tile roofs, rows of windows. */
export function CityBlocks({ seed, count, inner, outer, clear, palette }: { seed: number; count: number; inner: number; outer: number; clear?: (x: number, z: number) => boolean; palette: string[] }) {
    const bodyRef = useRef<THREE.InstancedMesh>(null);
    const roofRef = useRef<THREE.InstancedMesh>(null);
    const blocks = useMemo(() => {
        const rand = mulberry32(seed);
        const out: { x: number; z: number; w: number; h: number; d: number; rot: number; c: number }[] = [];
        let guard = 0;
        while (out.length < count && guard++ < count * 30) {
            const a = rand() * Math.PI * 2;
            const r = inner + rand() * (outer - inner);
            const x = Math.cos(a) * r;
            const z = Math.sin(a) * r;
            if (clear?.(x, z)) continue;
            if (out.some((b) => Math.hypot(b.x - x, b.z - z) < 13)) continue;
            out.push({ x, z, w: 10 + rand() * 6, h: 7 + rand() * 7, d: 9 + rand() * 4, rot: Math.round(rand() * 4) * (Math.PI / 2), c: rand() });
        }
        return out;
    }, [seed, count, inner, outer, clear]);
    const colors = useMemo(() => palette.map((c) => new THREE.Color(c)), [palette]);
    const roofGeom = useMemo(() => gableGeometry(1, 0.38, 1), []);
    const fill = () => {
        const d = new THREE.Object3D();
        blocks.forEach((b, i) => {
            d.position.set(b.x, b.h / 2, b.z);
            d.rotation.set(0, b.rot, 0);
            d.scale.set(b.w, b.h, b.d);
            d.updateMatrix();
            bodyRef.current?.setMatrixAt(i, d.matrix);
            bodyRef.current?.setColorAt(i, colors[Math.floor(b.c * colors.length)]);
            d.position.set(b.x, b.h, b.z);
            d.scale.set(b.w * 1.04, b.d * 1.0, b.d * 1.04);
            d.updateMatrix();
            roofRef.current?.setMatrixAt(i, d.matrix);
        });
        if (bodyRef.current) { bodyRef.current.instanceMatrix.needsUpdate = true; if (bodyRef.current.instanceColor) bodyRef.current.instanceColor.needsUpdate = true; }
        if (roofRef.current) roofRef.current.instanceMatrix.needsUpdate = true;
    };
    return (
        <group>
            <instancedMesh ref={(m) => { bodyRef.current = m; fill(); }} args={[undefined, undefined, blocks.length]} castShadow receiveShadow>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial roughness={0.85} />
            </instancedMesh>
            <instancedMesh ref={(m) => { roofRef.current = m; fill(); }} args={[roofGeom, undefined, blocks.length]} castShadow>
                <meshStandardMaterial color="#9a4a32" roughness={0.9} />
            </instancedMesh>
        </group>
    );
}

/** A facade with windows, used for buildings the camera sees up close. */
export function Facade({ position, rotation = 0, width, height, depth = 10, color, roof = '#9a4a32', rows, cols }: { position: [number, number, number]; rotation?: number; width: number; height: number; depth?: number; color: string; roof?: string; rows: number; cols: number }) {
    const roofGeom = useMemo(() => gableGeometry(width + 0.6, 3, depth + 0.6), [width, depth]);
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            <mesh castShadow receiveShadow position={[0, height / 2, 0]}>
                <boxGeometry args={[width, height, depth]} />
                <meshStandardMaterial color={color} roughness={0.85} />
            </mesh>
            <mesh castShadow geometry={roofGeom} position={[0, height, 0]}>
                <meshStandardMaterial color={roof} roughness={0.9} />
            </mesh>
            <mesh position={[0, 4, depth / 2 + 0.05]}>
                <boxGeometry args={[width + 0.2, 0.4, 0.3]} />
                <meshStandardMaterial color="#efe9da" roughness={0.7} />
            </mesh>
            <WindowGrid width={width - 2} rows={rows} cols={cols} y0={2.2} rowGap={3.4} z={depth / 2 + 0.02} />
        </group>
    );
}

// ─── Sarajevo, 28 June 1914 ─────────────────────────────────────────────────
export { SarajevoStreet as Sarajevo1914 } from './greatwar/sarajevo';
export { BerlinSet as Berlin1914 } from './greatwar/berlin';

export { MarneSet as Marne1914 } from './greatwar/marne';

export { FrontSet as WesternFront } from './greatwar/front';

export { CompiegneSet as Compiegne } from './greatwar/compiegne';
