/* The American Civil War, 1860–1865: Springfield on election night, Washington
   under its unfinished dome, Fort Sumter in Charleston harbour, the cornfield
   and bridge at Antietam, Cemetery Ridge at Gettysburg and the inside of
   Ford's Theatre. Same stylized-procedural approach as the other worlds:
   deterministic layouts, shared materials, instancing for repeats. */
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Citizens, Fire, Particles, Tents, Trees, mulberry32 } from './parts';
import { Blocks, GroundDetail, LandmarkSign, WindowBay, type Block } from './civilwar/details';
import { civilTexture } from './civilwar/textures';
import { useLincolnScene, whiteHouseScenes } from './civilwar/useLincolnScene';
import { AntietamCreek, FieldSurface, Orchard } from './civilwar/fields';
import { Farmland } from './civilwar/Farmland';
import { cemeteryRidge } from './civilwar/ridge';
import { CivilAtmosphere } from './civilwar/atmosphere';
import { ReliefVessel } from './civilwar/harbor';
import { PeriodFigure } from './civilwar/figures';
import { LincolnEndingCamera, MarchingRanks, TelegraphOffice, WashingtonAction } from './civilwar/staging';
import { PeriodTheatre } from './civilwar/theatre';
import { useExperience } from '../store';
import { RailFence, WindowGrid, colonialMats, gableGeometry } from './colonial';

const MARBLE = '#ece8df';
const SANDSTONE = '#d9cfb8';
const CLAPBOARD = '#c9b48c';
const UNION_BLUE = '#2b3f73';
const CSA_GREY = '#8c8f92';

// ─── Flags: canvas textures, gently waving cloth ────────────────────────────
export type FlagKind = 'us' | 'us-1917' | 'us-1960' | 'csa-battle' | 'csa-national' | 'german-empire' | 'habsburg' | 'france' | 'uk' | 'czechoslovakia' | 'korea' | 'un'
    | 'weimar' | 'bavaria' | 'ussr' | 'cuba' | 'iceland' | 'earth' | 'mars';
const flagTextures: Partial<Record<FlagKind, THREE.CanvasTexture>> = {};

export function flagTexture(kind: FlagKind) {
    const cached = flagTextures[kind];
    if (cached) return cached;
    const c = document.createElement('canvas');
    c.width = 380;
    c.height = 200;
    const g = c.getContext('2d')!;
    const star = (x: number, y: number, r: number) => {
        g.beginPath();
        for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 5;
            const rr = i % 2 ? r * 0.42 : r;
            g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        g.closePath();
        g.fill();
    };
    const bands = (colors: string[], vertical = false) => {
        colors.forEach((col, i) => {
            g.fillStyle = col;
            if (vertical) g.fillRect((i * 380) / colors.length, 0, 380 / colors.length + 1, 200);
            else g.fillRect(0, (i * 200) / colors.length, 380, 200 / colors.length + 1);
        });
    };
    if (kind === 'german-empire') {
        bands(['#111111', '#f4f1ea', '#c8202c']);
    } else if (kind === 'weimar') {
        bands(['#111111', '#c8202c', '#f2c12e']);
    } else if (kind === 'bavaria') {
        // white and blue lozenges
        g.fillStyle = '#f4f1ea';
        g.fillRect(0, 0, 380, 200);
        g.fillStyle = '#2f77c3';
        for (let row = -1; row < 9; row++) for (let col = -1; col < 14; col++) {
            if ((row + col) % 2) continue;
            const x = col * 30 + row * 12;
            const y = row * 26;
            g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y - 6); g.lineTo(x + 42, y + 20); g.lineTo(x + 12, y + 26); g.closePath(); g.fill();
        }
    } else if (kind === 'ussr') {
        g.fillStyle = '#c4161c';
        g.fillRect(0, 0, 380, 200);
        g.fillStyle = '#f2c12e';
        star(64, 34, 11);
        g.strokeStyle = '#f2c12e';
        g.lineWidth = 7;
        g.beginPath(); g.arc(62, 82, 24, Math.PI * 1.05, Math.PI * 0.35, false); g.stroke();
        g.lineWidth = 8;
        g.beginPath(); g.moveTo(46, 112); g.lineTo(82, 70); g.stroke();
        g.fillRect(72, 60, 22, 9);
    } else if (kind === 'cuba') {
        bands(['#1f4fa3', '#f4f1ea', '#1f4fa3', '#f4f1ea', '#1f4fa3']);
        g.fillStyle = '#cf2027';
        g.beginPath(); g.moveTo(0, 0); g.lineTo(170, 100); g.lineTo(0, 200); g.closePath(); g.fill();
        g.fillStyle = '#f4f1ea';
        star(56, 100, 26);
    } else if (kind === 'iceland') {
        g.fillStyle = '#1d4c9c';
        g.fillRect(0, 0, 380, 200);
        g.fillStyle = '#f4f1ea';
        g.fillRect(100, 0, 56, 200); g.fillRect(0, 72, 380, 56);
        g.fillStyle = '#d72a32';
        g.fillRect(114, 0, 28, 200); g.fillRect(0, 86, 380, 28);
    } else if (kind === 'earth') {
        g.fillStyle = '#16407a';
        g.fillRect(0, 0, 380, 200);
        g.strokeStyle = '#f4f1ea';
        g.lineWidth = 6;
        for (const [dx, dy] of [[0, -22], [-20, 12], [20, 12], [0, 0]]) { g.beginPath(); g.arc(190 + dx, 100 + dy, 34, 0, Math.PI * 2); g.stroke(); }
    } else if (kind === 'mars') {
        bands(['#c1272d', '#1f8f4e', '#2a5db0'], true);
    } else if (kind === 'habsburg') {
        bands(['#111111', '#f2c12e']);
    } else if (kind === 'france') {
        bands(['#22408f', '#f4f1ea', '#c4232f'], true);
    } else if (kind === 'korea') {
        // Taegukgi: red-over-blue taeguk circle and the four black trigrams
        g.fillStyle = '#f7f5ef';
        g.fillRect(0, 0, 380, 200);
        const cx = 190, cy = 100, r = 50;
        g.save();
        g.translate(cx, cy);
        g.rotate(Math.atan2(2, 3));
        g.fillStyle = '#cd2e3a';
        g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.fill();
        g.fillStyle = '#0047a0';
        g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.fill();
        g.fillStyle = '#cd2e3a';
        g.beginPath(); g.arc(-r / 2, 0, r / 2, 0, Math.PI); g.fill();
        g.fillStyle = '#0047a0';
        g.beginPath(); g.arc(r / 2, 0, r / 2, Math.PI, Math.PI * 2); g.fill();
        g.restore();
        g.fillStyle = '#111111';
        // trigrams: [corner angle, pattern of solid (1) or broken (0) bars]
        const tri: [number, number, number[]][] = [[-1, -1, [1, 1, 1]], [1, 1, [0, 0, 0]], [1, -1, [0, 1, 0]], [-1, 1, [1, 0, 1]]];
        for (const [sx, sy, bars] of tri) {
            g.save();
            g.translate(cx + sx * 112, cy + sy * 62);
            g.rotate(Math.atan2(sy * 2, sx * 3) + Math.PI / 2);
            bars.forEach((solid, i) => {
                const y = (i - 1) * 11;
                if (solid) g.fillRect(-22, y - 4, 44, 8);
                else { g.fillRect(-22, y - 4, 19, 8); g.fillRect(3, y - 4, 19, 8); }
            });
            g.restore();
        }
    } else if (kind === 'un') {
        g.fillStyle = '#4b92db';
        g.fillRect(0, 0, 380, 200);
        g.strokeStyle = '#f7f5ef';
        g.fillStyle = '#f7f5ef';
        g.lineWidth = 4;
        for (const rr of [18, 34, 50]) { g.beginPath(); g.arc(190, 96, rr, 0, Math.PI * 2); g.stroke(); }
        for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.beginPath(); g.moveTo(190, 96); g.lineTo(190 + Math.cos(a) * 50, 96 + Math.sin(a) * 50); g.stroke(); }
        // olive branches
        for (const sgn of [-1, 1]) for (let k = 0; k < 7; k++) {
            const a = Math.PI / 2 + sgn * (0.5 + k * 0.33);
            g.beginPath(); g.ellipse(190 + Math.cos(a) * 66, 96 + Math.sin(a) * 66, 8, 4, a, 0, Math.PI * 2); g.fill();
        }
    } else if (kind === 'czechoslovakia') {
        bands(['#f4f1ea', '#d7141a']);
        g.fillStyle = '#11457e';
        g.beginPath(); g.moveTo(0, 0); g.lineTo(190, 100); g.lineTo(0, 200); g.closePath(); g.fill();
    } else if (kind === 'uk') {
        g.fillStyle = '#1f2f6e';
        g.fillRect(0, 0, 380, 200);
        g.lineCap = 'butt';
        g.strokeStyle = '#f4f1ea';
        g.lineWidth = 40;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(380, 200); g.moveTo(380, 0); g.lineTo(0, 200); g.stroke();
        g.strokeStyle = '#c8202c';
        g.lineWidth = 13;
        g.stroke();
        g.strokeStyle = '#f4f1ea';
        g.lineWidth = 64;
        g.beginPath(); g.moveTo(190, 0); g.lineTo(190, 200); g.moveTo(0, 100); g.lineTo(380, 100); g.stroke();
        g.strokeStyle = '#c8202c';
        g.lineWidth = 38;
        g.stroke();
    } else if (kind === 'us' || kind === 'us-1917' || kind === 'us-1960') {
        for (let i = 0; i < 13; i++) {
            g.fillStyle = i % 2 ? '#f4f1ea' : '#b22234';
            g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1);
        }
        g.fillStyle = '#3c3b6e';
        g.fillRect(0, 0, 152, 108);
        g.fillStyle = '#f4f1ea';
        if (kind === 'us') {
            // 34 stars in 1861
            for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) if (r * 7 + k < 34) star(12 + k * 21, 13 + r * 20, 6);
        } else if (kind === 'us-1960') {
            // 50 stars from 1960: rows of six and five
            for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) star((r % 2 ? 24 : 12) + k * 25, 7 + r * 11.5, 4.4);
        } else {
            // 48 stars from 1912
            for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) star(10 + k * 18.5, 9 + r * 18, 5);
        }
    } else if (kind === 'csa-battle') {
        g.fillStyle = '#b8202c';
        g.fillRect(0, 0, 380, 200);
        g.strokeStyle = '#f4f1ea';
        g.lineWidth = 46;
        g.beginPath();
        g.moveTo(0, 0); g.lineTo(380, 200); g.moveTo(380, 0); g.lineTo(0, 200);
        g.stroke();
        g.strokeStyle = '#26356b';
        g.lineWidth = 34;
        g.stroke();
        g.fillStyle = '#f4f1ea';
        for (let i = 1; i <= 6; i++) {
            star(190 + (i * 190) / 7.4, 100 + (i * 100) / 7.4, 7);
            star(190 - (i * 190) / 7.4, 100 - (i * 100) / 7.4, 7);
            if (i <= 3) {
                star(190 + (i * 190) / 7.4 * 2.2, 100 - (i * 100) / 7.4 * 2.2, 7);
                star(190 - (i * 190) / 7.4 * 2.2, 100 + (i * 100) / 7.4 * 2.2, 7);
            }
        }
        star(190, 100, 7);
    } else {
        // the first national flag, the "Stars and Bars", 7 stars in April 1861
        g.fillStyle = '#b8202c';
        g.fillRect(0, 0, 380, 200);
        g.fillStyle = '#f4f1ea';
        g.fillRect(0, 67, 380, 66);
        g.fillStyle = '#26356b';
        g.fillRect(0, 0, 150, 133);
        g.fillStyle = '#f4f1ea';
        for (let i = 0; i < 7; i++) {
            const a = -Math.PI / 2 + (i * Math.PI * 2) / 7;
            star(75 + Math.cos(a) * 40, 66 + Math.sin(a) * 40, 10);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    flagTextures[kind] = tex;
    return tex;
}

export function Flag({ position, kind, height = 10, size = 1, lower = false }: { position: [number, number, number]; kind: FlagKind; height?: number; size?: number; lower?: boolean }) {
    const cloth = useRef<THREE.Mesh>(null);
    const civil = kind === 'us' || kind === 'csa-battle' || kind === 'csa-national';
    const geom = useMemo(() => {
        const g = new THREE.PlaneGeometry(3.8 * size, 2 * size, 16, 4);
        g.translate(1.9 * size, 0, 0);
        return g;
    }, [size]);
    const base = useMemo(() => Float32Array.from(geom.attributes.position.array as Float32Array), [geom]);
    useFrame(({ clock }, delta) => {
        if (!cloth.current) return;
        const y = lower ? 1.65 * size : height - 1.1 * size;
        cloth.current.position.y = THREE.MathUtils.lerp(cloth.current.position.y, y, 1 - Math.exp(-delta * 0.68));
        const pos = geom.attributes.position as THREE.BufferAttribute;
        const t = clock.elapsedTime;
        for (let i = 0; i < pos.count; i++) {
            const x = base[i * 3];
            const edge = x / (3.8 * size);
            const flutter = civil
                ? (Math.sin(x * 1.4 - t * 3 + position[0]) * 0.26 + Math.sin(x * 3.3 - t * 5) * 0.1) * size
                : Math.sin(x * 1.3 - t * 3 + position[0]) * 0.18;
            pos.setZ(i, flutter * edge);
        }
        pos.needsUpdate = true;
        geom.computeVertexNormals();
    });
    return (
        <group position={position}>
            <mesh castShadow position={[0, height / 2, 0]}>
                <cylinderGeometry args={[0.08, 0.1, height, 8]} />
                <meshStandardMaterial color="#4a3b2b" roughness={0.9} />
            </mesh>
            {civil && <mesh position={[0, height + 0.03, 0]}>
                <sphereGeometry args={[0.15, 8, 6]} />
                <meshStandardMaterial color="#ab8b5d" roughness={0.62} />
            </mesh>}
            <mesh ref={cloth} geometry={geom} position={[0.06, height - 1.1 * size, 0]} castShadow>
                <meshStandardMaterial map={flagTexture(kind)} roughness={0.85} side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
}

// ─── Small shared props ─────────────────────────────────────────────────────

/** A 12-pounder Napoleon field gun. */
export function FieldGun({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            {[-0.7, 0.7].map((x) => (
                <mesh key={x} castShadow position={[x, 0.75, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <torusGeometry args={[0.7, 0.07, 6, 16]} />
                    <meshStandardMaterial color="#3a2c1e" roughness={0.9} />
                </mesh>
            ))}
            <Blocks pieces={[-0.7, 0.7].flatMap(x => Array.from({ length: 8 }, (_, i): Block => {
                const a = i * Math.PI / 4;
                return { position: [x, 0.75 + Math.cos(a) * 0.32, Math.sin(a) * 0.32],
                    size: [0.08, 0.66, 0.07], pitch: a, color: '#715942' };
            }))} />
            <mesh position={[0, 0.75, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.07, 0.07, 1.5, 6]} />
                <meshStandardMaterial color="#3a2c1e" roughness={0.9} />
            </mesh>
            <mesh castShadow position={[0, 0.5, -1.3]} rotation={[0.3, 0, 0]}>
                <boxGeometry args={[0.3, 0.2, 2.6]} />
                <meshStandardMaterial color="#56663c" roughness={0.85} />
            </mesh>
            <mesh castShadow position={[0, 1.0, 0.5]} rotation={[Math.PI / 2 - 0.05, 0, 0]}>
                <cylinderGeometry args={[0.16, 0.24, 2.0, 12]} />
                <meshStandardMaterial color="#8a6a3a" metalness={0.75} roughness={0.35} />
            </mesh>
        </group>
    );
}

/** Low rounded hill. */
function Hill({ position, radius, height, color = '#6f8a4c' }: { position: [number, number, number]; radius: number; height: number; color?: string }) {
    const geometry = useMemo(() => {
        const g = new THREE.PlaneGeometry(2, 2, 27, 27).rotateX(-Math.PI / 2);
        const p = g.attributes.position;
        const colors = new Float32Array(p.count * 3);
        const base = new THREE.Color(color);
        const tint = new THREE.Color();
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), z = p.getZ(i);
            const r = Math.hypot(x, z);
            const shape = Math.max(0, 1 - r * r);
            const detail = Math.sin(x * 13 + z * 2) * Math.sin(z * 10) * 0.085;
            p.setY(i, shape * shape * (1 + detail) - 0.018);
            tint.copy(base).multiplyScalar(0.88 + (1 + Math.sin(x * 11 + z * 9)) * 0.083).toArray(colors, i * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        g.computeVertexNormals();
        return g;
    }, [color]);
    return <mesh position={position} scale={[radius, height, radius]} geometry={geometry} receiveShadow>
        <meshStandardMaterial vertexColors roughness={1} />
    </mesh>;
}

/** Instanced clapboard frame houses with gable roofs. */
function FrameHouses({ seed, count, inner, outer, clear }: { seed: number; count: number; inner: number; outer: number; clear?: (x: number, z: number) => boolean }) {
    const bodyRef = useRef<THREE.InstancedMesh>(null);
    const roofRef = useRef<THREE.InstancedMesh>(null);
    const houses = useMemo(() => {
        const rand = mulberry32(seed);
        const out: { x: number; z: number; w: number; h: number; rot: number; tint: number }[] = [];
        let guard = 0;
        while (out.length < count && guard++ < count * 30) {
            const a = rand() * Math.PI * 2;
            const r = inner + rand() * (outer - inner);
            const x = Math.cos(a) * r;
            const z = Math.sin(a) * r;
            if (clear?.(x, z)) continue;
            if (out.some((h) => Math.hypot(h.x - x, h.z - z) < 11)) continue;
            out.push({ x, z, w: 6 + rand() * 3, h: 4 + rand() * 3, rot: Math.round(rand() * 4) * (Math.PI / 2) + (rand() - 0.5) * 0.1, tint: rand() });
        }
        return out;
    }, [seed, count, inner, outer, clear]);
    const roofGeom = useMemo(() => gableGeometry(1, 0.5, 1), []);
    const palette = useMemo(() => ['#e8e2d2', CLAPBOARD, '#b8a07a', '#d7cdb6', '#a65a3f'].map((c) => new THREE.Color(c)), []);
    const details = useMemo(() => houses.flatMap((h): Block[] => {
        const at = (x: number, y: number, z: number): [number, number, number] => [
            h.x + x * Math.cos(h.rot) + z * Math.sin(h.rot), y, h.z - x * Math.sin(h.rot) + z * Math.cos(h.rot),
        ];
        const z = h.w * 0.655;
        return [
            { position: at(0, h.h - 0.18, z), size: [h.w, 0.28, 0.18], yaw: h.rot, color: '#d2b98c' },
            { position: at(0, 1.20, z), size: [1.13, 2.4, 0.15], yaw: h.rot, color: '#4a3d34' },
            ...[-0.3, 0.3].flatMap(side => [
                { position: at(h.w * side, h.h * 0.61, z), size: [1.2, 1.58, 0.14] as const, yaw: h.rot, color: '#cdb283' },
                { position: at(h.w * side, h.h * 0.61, z + 0.09), size: [0.88, 1.25, 0.11] as const, yaw: h.rot, color: h.tint > 0.6 ? '#b28350' : '#3b4443' },
            ]).map(({ size, ...other }): Block => ({ ...other, size: [...size] })),
            { position: at(h.w * -0.26, h.h + 0.79, -h.w * 0.2), size: [0.76, 2.8, 0.74], yaw: h.rot, color: '#814f3e' },
        ];
    }), [houses]);
    const fill = () => {
        const d = new THREE.Object3D();
        houses.forEach((h, i) => {
            d.position.set(h.x, h.h / 2, h.z);
            d.rotation.set(0, h.rot, 0);
            d.scale.set(h.w, h.h, h.w * 1.3);
            d.updateMatrix();
            bodyRef.current?.setMatrixAt(i, d.matrix);
            bodyRef.current?.setColorAt(i, palette[Math.floor(h.tint * palette.length)]);
            d.position.set(h.x, h.h, h.z);
            d.scale.set(h.w * 1.08, h.w * (0.64 + h.tint * 0.55), h.w * 1.36);
            d.updateMatrix();
            roofRef.current?.setMatrixAt(i, d.matrix);
        });
        if (bodyRef.current) { bodyRef.current.instanceMatrix.needsUpdate = true; if (bodyRef.current.instanceColor) bodyRef.current.instanceColor.needsUpdate = true; }
        if (roofRef.current) roofRef.current.instanceMatrix.needsUpdate = true;
    };
    return (
        <group>
            <Blocks pieces={details} shadows={false} />
            <instancedMesh ref={(m) => { bodyRef.current = m; fill(); }} args={[undefined, undefined, houses.length]} castShadow receiveShadow>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial roughness={0.9} />
            </instancedMesh>
            <instancedMesh ref={(m) => { roofRef.current = m; fill(); }} args={[roofGeom, undefined, houses.length]} castShadow>
                <meshStandardMaterial color="#4b3d33" roughness={0.95} />
            </instancedMesh>
        </group>
    );
}

/** Telegraph line: poles and sagging wires between two points. */
function TelegraphLine({ from, to, poles = 8 }: { from: [number, number]; to: [number, number]; poles?: number }) {
    const pts = useMemo(() => Array.from({ length: poles }, (_, i) => {
        const t = i / (poles - 1);
        return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t] as [number, number];
    }), [from, to, poles]);
    const wire = useMemo(() => {
        const v: THREE.Vector3[] = [];
        for (let i = 0; i < pts.length - 1; i++) {
            for (let k = 0; k <= 8; k++) {
                const t = k / 8;
                v.push(new THREE.Vector3(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, 7.4 - Math.sin(t * Math.PI) * 0.6, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t));
            }
        }
        return new THREE.Line(new THREE.BufferGeometry().setFromPoints(v), new THREE.LineBasicMaterial({ color: '#222222' }));
    }, [pts]);
    return (
        <group>
            {pts.map(([x, z], i) => (
                <group key={i} position={[x, 0, z]}>
                    <mesh castShadow position={[0, 4, 0]}>
                        <cylinderGeometry args={[0.12, 0.16, 8, 6]} />
                        <meshStandardMaterial color="#5a4632" roughness={1} />
                    </mesh>
                    <mesh position={[0, 7.5, 0]}>
                        <boxGeometry args={[1.6, 0.12, 0.12]} />
                        <meshStandardMaterial color="#5a4632" roughness={1} />
                    </mesh>
                </group>
            ))}
            <primitive object={wire} />
        </group>
    );
}

/** An American 4-4-0 steam locomotive with balloon stack and tender. */
function Locomotive({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            <mesh castShadow position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[1.0, 1.0, 6, 16]} />
                <meshStandardMaterial color="#1f3a2a" metalness={0.4} roughness={0.5} />
            </mesh>
            {[-1.6, 0, 1.6].map((x) => (
                <mesh key={x} position={[x, 2.2, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <torusGeometry args={[1.02, 0.06, 6, 20]} />
                    <meshStandardMaterial color="#b08a3a" metalness={0.8} roughness={0.3} />
                </mesh>
            ))}
            {/* balloon stack */}
            <mesh castShadow position={[2.2, 3.6, 0]}>
                <cylinderGeometry args={[0.3, 0.3, 1.4, 10]} />
                <meshStandardMaterial color="#222" roughness={0.6} />
            </mesh>
            <mesh castShadow position={[2.2, 4.6, 0]}>
                <cylinderGeometry args={[0.85, 0.35, 1.0, 14]} />
                <meshStandardMaterial color="#222" roughness={0.6} />
            </mesh>
            {/* cab */}
            <mesh castShadow position={[-3.6, 2.8, 0]}>
                <boxGeometry args={[2.2, 2.8, 2.4]} />
                <meshStandardMaterial color="#7a2a22" roughness={0.7} />
            </mesh>
            <mesh castShadow position={[-3.6, 4.35, 0]}>
                <boxGeometry args={[2.6, 0.3, 2.8]} />
                <meshStandardMaterial color="#2b2b2b" roughness={0.7} />
            </mesh>
            {/* cowcatcher */}
            <mesh castShadow position={[3.7, 0.8, 0]} rotation={[0, 0, -0.7]}>
                <boxGeometry args={[1.4, 0.2, 2.2]} />
                <meshStandardMaterial color="#7a2a22" roughness={0.7} />
            </mesh>
            {/* wheels */}
            {[[2.4, 0.6, 0.5], [1.2, 0.6, 0.5], [-0.6, 1.0, 0.95], [-2.4, 1.0, 0.95]].map(([x, y, r], i) =>
                [-1.1, 1.1].map((z) => (
                    <mesh key={`${i}${z}`} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[r, r, 0.15, 16]} />
                        <meshStandardMaterial color="#7a2a22" roughness={0.6} />
                    </mesh>
                )),
            )}
            <Blocks pieces={[
                { position: [0.24, 0.99, 1.25], size: [4.77, 0.16, 0.13], color: '#a6977f', pitch: 0.0 },
                { position: [0.24, 0.99, -1.25], size: [4.77, 0.16, 0.13], color: '#a6977f', pitch: 0.0 },
                { position: [-3.6, 3.26, 1.22], size: [1.17, 1.0, 0.07], color: '#322d2c' },
                { position: [-3.6, 3.26, -1.22], size: [1.17, 1.0, 0.07], color: '#322d2c' },
                { position: [3.23, 2.78, 0], size: [0.32, 0.71, 0.68], color: '#a98552' },
            ]} />
            {/* tender with wood */}
            <mesh castShadow position={[-6.6, 1.8, 0]}>
                <boxGeometry args={[3.4, 1.8, 2.4]} />
                <meshStandardMaterial color="#1f3a2a" roughness={0.6} />
            </mesh>
            <mesh position={[-6.6, 2.9, 0]}>
                <boxGeometry args={[3.0, 0.5, 2.0]} />
                <meshStandardMaterial color="#6b4d2e" roughness={1} />
            </mesh>
                        <group position={[2.2, 4.4, 0]}>
                <Particles count={24} area={3.2} height={8} color="#b8a79d" size={0.48} speed={0.43} />
            </group>
        </group>
    );
}

function Rails({ z, length = 360 }: { z: number; length?: number }) {
    const sleepers = useMemo(() => Array.from({ length: Math.floor(length / 1.35) }, (_, i): Block => ({
        position: [-length / 2 + i * 1.35, 0.16, 0],
        size: [0.23, 0.22, 2.83 + i % 3 * 0.09],
        color: ['#6e5541', '#745a45', '#5d4a3e'][i % 3],
        yaw: Math.sin(i * 2.1) * 0.034,
    })), [length]);
    return (
        <group position={[0, 0, z]}>
            <Blocks pieces={sleepers} shadows={false} />
            <mesh receiveShadow position={[0, 0.06, 0]}>
                <boxGeometry args={[length, 0.12, 4]} />
                <meshStandardMaterial color="#807160" roughness={1} />
            </mesh>
            {[-0.75, 0.75].map((dz) => (
                <mesh key={dz} position={[0, 0.29, dz]}>
                    <boxGeometry args={[length, 0.14, 0.12]} />
                    <meshStandardMaterial color="#898a84" metalness={0.3} roughness={0.46} />
                </mesh>
            ))}
        </group>
    );
}

/** A Greek Revival portico: columns, entablature and pediment. */
function Portico({ width, height, columns, position, color = MARBLE }: { width: number; height: number; columns: number; position: [number, number, number]; color?: string }) {
    const pediment = useMemo(() => gableGeometry(width + 1, height * 0.28, 2.4), [width, height]);
    return (
        <group position={position}>
            {Array.from({ length: columns }, (_, i) => (
                <mesh key={i} castShadow position={[-width / 2 + (width / (columns - 1)) * i, height / 2, 0]}>
                    <cylinderGeometry args={[0.55, 0.62, height, 14]} />
                    <meshStandardMaterial color={color} roughness={0.6} />
                </mesh>
            ))}
            <mesh castShadow position={[0, height + 0.6, 0]}>
                <boxGeometry args={[width + 1.6, 1.2, 2.6]} />
                <meshStandardMaterial color={color} roughness={0.6} />
            </mesh>
            <mesh castShadow geometry={pediment} position={[0, height + 1.2, 0]} rotation={[0, Math.PI / 2, 0]}>
                <meshStandardMaterial color={color} roughness={0.6} />
            </mesh>
        </group>
    );
}

// ─── Springfield, Illinois: election night, 6 November 1860 ────────────────
function LincolnHome({ position }: { position: [number, number, number] }) {
    const m = colonialMats();
    const roof = useMemo(() => gableGeometry(13, 3.2, 10), []);
    return (
        <group position={position}>
            <mesh castShadow receiveShadow position={[0, 4.4, 0]}>
                <boxGeometry args={[12, 8.8, 9]} />
                <meshStandardMaterial color={CLAPBOARD} roughness={0.85} />
            </mesh>
            <mesh castShadow geometry={roof} position={[0, 8.8, 0]}>
                <meshStandardMaterial color="#4a3b30" roughness={0.95} />
            </mesh>
            {[2.65, 6.4].flatMap((y, row) => [-4, -2, 0, 2, 4].filter(x => row || x).map(x => (
                <group key={`${y}-${x}`} position={[x, y, 4.58]}><WindowBay glow={row === 0 && x === -2} shutters /></group>
            )))}
            <Blocks pieces={[
                { position: [0, 5.14, 4.66], size: [5.1, 0.19, 2.65], color: '#433d38' },
                ...[-2.3, 2.3].map((x): Block => ({ position: [x, 2.66, 5.83], size: [0.27, 4.70, 0.28], color: '#d8c7a9' })),
                ...Array.from({length: 18}, (_, i): Block => ({ position: [0, 0.27 + i * 0.46, 4.505], size: [12, 0.06, 0.036], color: '#b8a785' })),
            ]} />
            <mesh position={[0, 1.4, 4.6]}>
                <boxGeometry args={[1.6, 2.8, 0.2]} />
                <meshStandardMaterial color="#3b2a1c" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.25, 6]} receiveShadow>
                <boxGeometry args={[14, 0.5, 2.6]} />
                <primitive object={m.trim} attach="material" />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} castShadow position={[s * 2.5, 10.4, -1]}>
                    <boxGeometry args={[0.9, 2.6, 0.9]} />
                    <primitive object={m.brick} attach="material" />
                </mesh>
            ))}
            {/* white picket fence */}
            <Blocks pieces={[
                ...Array.from({ length: 30 }, (_, i): Block => ({
                    position: [-8 + i * 0.55, 0.66, 9], size: [0.135, 1.29 + (i % 3) * 0.03, 0.10], color: '#d6c9b3',
                })).filter((_, i) => i < 13 || i > 16),
                ...[-4.4, 4.4].flatMap(x => [0.34, 0.94].map((y): Block => ({
                    position: [x, y, 8.91], size: [7.2, 0.12, 0.12], color: '#bfb49e',
                }))),
            ]}/>

        </group>
    );
}

function OldStateCapitol({ position }: { position: [number, number, number] }) {
    return (
        <group position={position}>
            <mesh castShadow receiveShadow position={[0, 6, 0]}>
                <boxGeometry args={[36, 12, 24]} />
                <meshStandardMaterial color={SANDSTONE} roughness={0.85} />
            </mesh>
            <WindowGrid width={30} rows={2} cols={8} y0={3} rowGap={5} z={12} />
            <Blocks pieces={[0.9, 6.5, 11.8, 12.2].map((y, i): Block => ({
                position: [0, y, 0], size: [36.45 + i * 0.18, 0.32, 24.5 + i * 0.18], color: i % 2 ? '#beb09a' : '#d5c6aa',
            }))}/>
            <Portico width={12} height={9} columns={4} position={[0, 0, 13.6]} color={SANDSTONE} />
            <mesh castShadow position={[0, 14, 0]}>
                <cylinderGeometry args={[5, 5, 4, 20]} />
                <meshStandardMaterial color={SANDSTONE} roughness={0.85} />
            </mesh>
            <mesh castShadow position={[0, 16, 0]}>
                <sphereGeometry args={[5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#9aa3a8" metalness={0.4} roughness={0.5} />
            </mesh>
            <Flag position={[0, 21, 0]} kind="us" height={5} size={0.8} />
        </group>
    );
}

export function Springfield() {
    const clear = useMemo(() => (x: number, z: number) => (Math.abs(x) < 36 && z > -86 && z < 58) || Math.abs(z - 62) < 12, []);
    const id = useLincolnScene();
    const springfield = useExperience(s => s.script?.beats['explore-springfield']);
    const labels = springfield?.kind === 'explore' ? springfield.hotspots : [];
    const telegraphLabel = labels.find(hotspot => hotspot.id === 'telegraph')?.label ?? 'Telegraph Office';
    const depotLabel = labels.find(hotspot => hotspot.id === 'train')?.label ?? 'Great Western Depot';
    return (
        <group>
            <CivilAtmosphere place="town" />
            <GroundDetail width={20} length={160} position={[0, 0.04, -20]} tone="#a6967e" />
            <GroundDetail width={220} length={15} position={[0, 0.046, 18]} tone="#a08d76" />
            <Blocks shadows={false} pieces={[-1, 1].flatMap(side =>
                Array.from({ length: 210 }, (_, i): Block => ({
                    position: [side * 11.5, 0.11, -94 + i * 0.71], size: [2.65, 0.17, 0.68], color: ['#8d6d51', '#937357', '#9b7959'][i % 3],
                })))} />
            <TelegraphOffice label={telegraphLabel} />
            {(id === 'intro' || id === 'explore-springfield' || id === 'election-choice') &&
                <PeriodFigure person="lincoln" position={id === 'intro' ? [14.2, 0.29, -11.2] : [13.6, 0, -5.5]} facing={0.52} />}
            <OldStateCapitol position={[0, 0, -78]} />
            <LincolnHome position={[-26, 0, -8]} />
            <FrameHouses seed={60} count={46} inner={34} outer={130} clear={clear} />
            <TelegraphLine from={[14, 40]} to={[14, -70]} poles={9} />
            <Rails z={62} />
            <Locomotive position={[30, 0.3, 62]} rotation={Math.PI} />
            {/* the Great Western depot */}
            <group position={[28, 0, 72]}>
                <mesh castShadow receiveShadow position={[0, 2.9, 0]}>
                    <boxGeometry args={[21, 5.8, 8]} />
                    <primitive object={colonialMats().brick} attach="material" />
                </mesh>
                <Blocks pieces={[
                    { position: [0, 6.0, -1.4], size: [23, 0.26, 11.4], color: '#504540', pitch: -0.11 },
                    { position: [0, 4.55, -4.22], size: [13.7, 0.61, 0.16], color: '#bd9660' },
                    { position: [0, 0.33, -7.25], size: [25.3, 0.62, 7.2], color: '#8a6b51' },
                    ...[-10, -4, 4, 10].map((x): Block => ({ position: [x, 2.62, -6.55], size: [0.27, 4.87, 0.24], color: '#c1a477' })),
                ]} />
                <LandmarkSign label={depotLabel} position={[0, 4.55, -4.32]} width={9.1} height={0.75} reverse />
                {[-7, -2, 3, 8].map(x => <group key={x} position={[x, 3, -4.1]} rotation={[0, Math.PI, 0]}><WindowBay glow /></group>)}
            </group>
            <Flag position={[8, 0, 8]} kind="us" height={11} />
            <Fire position={[-6, 0, 30]} scale={1.1} />
            <Fire position={[10, 0, -36]} scale={0.9} />
            <group position={[-13, 0, 8]}><Citizens count={21} radius={8} seed={61} style="colonial" /></group>
            <group position={[26, 0, -2]}><Citizens count={20} radius={6} seed={65} style="colonial" /></group>
            <pointLight position={[16, 7, -3]} color="#ffc49f" intensity={55} distance={30} decay={1.8} />
            <Trees count={50} innerRadius={90} outerRadius={190} seed={62} />
        </group>
    );
}

// ─── Washington, 1861: the unfinished Capitol dome ─────────────────────────
function Capitol({ position, finished = false }: { position: [number, number, number]; finished?: boolean }) {
    const ribs = useMemo(() => Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2), []);
    return (
        <group position={position}>
            {/* central block and the new Senate and House wings */}
            <mesh castShadow receiveShadow position={[0, 9, 0]}>
                <boxGeometry args={[60, 18, 30]} />
                <meshStandardMaterial color={MARBLE} roughness={0.7} />
            </mesh>
            {[-1, 1].map((s) => (
                <group key={s} position={[s * 58, 0, 2]}>
                    <mesh castShadow receiveShadow position={[0, 8, 0]}>
                        <boxGeometry args={[46, 16, 40]} />
                        <meshStandardMaterial color={MARBLE} roughness={0.7} />
                    </mesh>
                    <WindowGrid width={40} rows={2} cols={10} y0={4} rowGap={6} z={20.02} />
                    <Portico width={18} height={12} columns={6} position={[0, 2, 22]} />
                    {/* scaffolding: the wings were still being finished */}
                    {s > 0 && !finished && Array.from({ length: 5 }, (_, i) => (
                        <mesh key={i} position={[16 + i * 0.2, 9, 20.5 - i * 0.1]}>
                            <boxGeometry args={[0.2, 18, 0.2]} />
                            <meshStandardMaterial color="#6b5034" roughness={1} />
                        </mesh>
                    ))}
                </group>
            ))}
            {!finished && <Blocks pieces={[
                { position: [0, 17.75, 0], size: [61, 0.48, 31.2], color: '#b7aa96' },
                { position: [0, 10.4, 15.21], size: [60, 0.39, 0.34], color: '#c9bdab' },
                { position: [10.5, 44.7, 0], size: [0.055, 20, 0.055], color: '#514a43' },
                { position: [10.5, 34.7, 0], size: [2.5, 0.45, 1.44], color: '#6c5742' },
                ...[35.2, 37.2, 39.2].map((y, i): Block => ({
                    position: [12.5 - i * 1.7, y, 0], size: [4.1, 0.22, 0.24], color: '#5e5143',
                })),
            ]} />}
            <WindowGrid width={54} rows={2} cols={14} y0={4} rowGap={7} z={15.02} />
            <Portico width={22} height={14} columns={8} position={[0, 2, 18]} />
            {[0, 1, 2, 3].map((i) => (
                <mesh key={i} receiveShadow position={[0, 0.5 + i * 0.5, 22 + 6 - i * 1.5]}>
                    <boxGeometry args={[28, 1, 4]} />
                    <meshStandardMaterial color={MARBLE} roughness={0.7} />
                </mesh>
            ))}
            {/* the drum and peristyle are up; the iron dome is half built */}
            <mesh castShadow position={[0, 22, 0]}>
                <cylinderGeometry args={[15, 15, 8, 32]} />
                <meshStandardMaterial color={MARBLE} roughness={0.7} />
            </mesh>
            {ribs.map((a) => (
                <mesh key={a} castShadow position={[Math.cos(a) * 16, 30, Math.sin(a) * 16]}>
                    <cylinderGeometry args={[0.6, 0.6, 8, 8]} />
                    <meshStandardMaterial color={MARBLE} roughness={0.6} />
                </mesh>
            ))}
            <mesh position={[0, 34.5, 0]}>
                <cylinderGeometry args={[17, 17, 1.2, 32]} />
                <meshStandardMaterial color={MARBLE} roughness={0.7} />
            </mesh>
            {finished ? (
                <group position={[0, 35, 0]}>
                    {/* the finished cast-iron dome, lantern and Statue of Freedom */}
                    <mesh castShadow position={[0, 0, 0]}>
                        <cylinderGeometry args={[14, 15.5, 6, 32]} />
                        <meshStandardMaterial color={MARBLE} roughness={0.6} />
                    </mesh>
                    <mesh castShadow position={[0, 3, 0]} scale={[1, 1.15, 1]}>
                        <sphereGeometry args={[14, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                        <meshStandardMaterial color="#f1eee7" roughness={0.55} />
                    </mesh>
                    <mesh castShadow position={[0, 20, 0]}>
                        <cylinderGeometry args={[2.4, 2.6, 5, 16]} />
                        <meshStandardMaterial color="#f1eee7" roughness={0.55} />
                    </mesh>
                    <mesh position={[0, 23.2, 0]}>
                        <sphereGeometry args={[2.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                        <meshStandardMaterial color="#f1eee7" roughness={0.55} />
                    </mesh>
                    <mesh castShadow position={[0, 27, 0]}>
                        <cylinderGeometry args={[0.5, 0.9, 4.4, 10]} />
                        <meshStandardMaterial color="#3d4a44" metalness={0.6} roughness={0.4} />
                    </mesh>
                </group>
            ) : (
                <>
            {ribs.map((a, i) => (
                    <group key={`r${a}`} rotation={[0, a, 0]} position={[0, 35, 0]}>
                        <mesh castShadow position={[11, i % 2 ? 3.5 : 5.5, 0]} rotation={[0, 0, i % 2 ? 0.5 : 0.75]}>
                            <boxGeometry args={[0.5, i % 2 ? 7 : 11, 0.5]} />
                            <meshStandardMaterial color="#3e4246" metalness={0.6} roughness={0.5} />
                        </mesh>
                    </group>
                ))}
                {/* the construction crane on top */}
                <mesh castShadow position={[0, 46, 0]}>
                    <boxGeometry args={[0.8, 22, 0.8]} />
                    <meshStandardMaterial color="#5a4632" roughness={1} />
                </mesh>
                <mesh castShadow position={[6, 56, 0]} rotation={[0, 0, -0.15]}>
                    <boxGeometry args={[18, 0.6, 0.6]} />
                    <meshStandardMaterial color="#5a4632" roughness={1} />
                </mesh>
                </>
            )}
            <Flag position={[-58, 16, 2]} kind={finished ? 'us-1917' : 'us'} height={6} size={0.9} />
            <Flag position={[58, 16, 2]} kind={finished ? 'us-1917' : 'us'} height={6} size={0.9} />
        </group>
    );
}

function WhiteHouse({ position, rotation = 0, flag = 'us' }: { position: [number, number, number]; rotation?: number; flag?: FlagKind }) {
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            <mesh castShadow receiveShadow position={[0, 6.5, 0]}>
                <boxGeometry args={[46, 13, 22]} />
                <meshStandardMaterial color="#f5f3ee" roughness={0.65} />
            </mesh>
            <WindowGrid width={42} rows={2} cols={11} y0={3.4} rowGap={5} z={11.02} />
            <Blocks pieces={[
                { position: [0, 8.2, 11.18], size: [46.3, 0.32, 0.41], color: '#c9c5b6' },
                { position: [0, 0.65, 13.13], size: [22.5, 1.26, 6.1], color: '#d4c9b8' },
                { position: [0, 1.07, 13.83], size: [20.2, 0.34, 5.2], color: '#d6cabc' },
            ]}/>
            <Portico width={14} height={11} columns={4} position={[0, 0, 13.4]} color="#f5f3ee" />
            <mesh position={[0, 13.4, 0]}>
                <boxGeometry args={[47, 0.8, 23]} />
                <meshStandardMaterial color="#e6e2d8" roughness={0.6} />
            </mesh>
            <Flag position={[0, 13.8, 0]} kind={flag} height={6} size={0.9} />
        </group>
    );
}

export function Washington1861({ year = 1861 }: { year?: 1861 | 1917 }) {
    const id = useLincolnScene();
    const modern = year === 1917;
    const usFlag: FlagKind = modern ? 'us-1917' : 'us';
    if (!modern && whiteHouseScenes.has(id)) {
        return <group>
            <WashingtonAction id={id} />
            {id === 'lincoln-survives' && <LincolnEndingCamera position={[-46, 7.8, 105]} target={[-55, 4.6, 92]} />}
        </group>;
    }
    return (
        <group>
            {/* Pennsylvania Avenue, mud and cobbles */}
            {modern ? <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 20]} receiveShadow>
                <planeGeometry args={[24, 200]} />
                <meshStandardMaterial color="#8a7a62" roughness={1} />
            </mesh> : <>
                <CivilAtmosphere place="city" />
                <GroundDetail width={25} length={200} position={[0, 0.044, 20]} tone="#b3a58c" />
                <WashingtonAction id={id} />
                {id === 'war-begins' && <>
                    <MarchingRanks position={[30, 0, -24]} angle={0.95} retreat columns={6} rows={4} />
                    <MarchingRanks position={[5, 0, -28]} angle={Math.PI} retreat columns={5} rows={4} />
                </>}
                {id === 'peaceful-abolition' && <LincolnEndingCamera position={[11, 7, -32]} target={[0, 4.6, -49]} />}
            </>}
            <Capitol position={[0, 0, -100]} finished={modern} />
            <WhiteHouse position={[-70, 0, 70]} rotation={0.9} flag={usFlag} />
            {/* the Washington Monument stands a third finished, as it would until 1877 */}
            <group position={[95, 0, 40]}>
                <mesh castShadow position={[0, modern ? 30 : 14, 0]} scale={modern ? [0.86, 1, 0.86] : [1, 1, 1]}>
                    <boxGeometry args={[7, modern ? 60 : 28, 7]} />
                    <meshStandardMaterial color="#e6e0d2" roughness={0.8} />
                </mesh>
                {modern ? (
                    <mesh castShadow position={[0, 62.5, 0]} rotation={[0, Math.PI / 4, 0]}>
                        <coneGeometry args={[4.2, 5, 4]} />
                        <meshStandardMaterial color="#e6e0d2" roughness={0.8} />
                    </mesh>
                ) : (
                    <mesh position={[0, 28.4, 0]}>
                        <boxGeometry args={[6.2, 0.8, 6.2]} />
                        <meshStandardMaterial color="#cfc6b2" roughness={0.9} />
                    </mesh>
                )}
            </group>
            {/* Union volunteers camped on the Mall */}
            {!modern && <Tents position={[60, 0, -20]} count={18} color="#efeadc" seed={7} />}
            {!modern && <Tents position={[-60, 0, -24]} count={14} color="#efeadc" seed={8} />}
            {[[-16, 10], [16, 10], [-16, 40], [16, 40]].map(([x, z]) => (
                <Flag key={`${x}${z}`} position={[x, 0, z]} kind={usFlag} height={9} />
            ))}
            <FrameHouses seed={81} count={34} inner={110} outer={190} />
            <Citizens count={60} radius={30} seed={82} style="colonial" />
            <Trees count={60} innerRadius={70} outerRadius={180} seed={83} />
        </group>
    );
}

// ─── Charleston harbour, 12 April 1861, 4:30 in the morning ────────────────
function casemates(length: number): Block[] {
    const trim: Block[] = [
        { position: [0, 11.84, 0], size: [length + 1.6, 0.47, 3.55], color: '#886758' },
        { position: [0, 1.04, 0], size: [length + 1.6, 0.43, 3.38], color: '#6e6259' },
    ];
    for (const side of [-1, 1]) {
        for (const y of [3.5, 7.5]) {
            for (let i = 0; i < 6; i++) {
                const x = -length / 2 + length / 6 * (i + 0.5);
                trim.push(
                    { position: [x, y, 1.631 * side], size: [1.3, 1.92, 0.12], color: '#77554b' },
                    { position: [x, y - 0.08, 1.704 * side], size: [0.88, 1.34, 0.07], color: '#2b2728' },
                    { position: [x, y - 0.78, 1.78 * side], size: [1.38, 0.14, 0.38], color: '#9a7d6a' },
                );
            }
        }
    }
    return trim;
}

function FortSumter({ evacuating, shelling }: { evacuating: boolean; shelling: boolean }) {
    const m = colonialMats();
    const R = 22;
    const sides = useMemo(() => Array.from({ length: 5 }, (_, i) => {
        const a0 = (i / 5) * Math.PI * 2 + Math.PI / 10;
        const a1 = ((i + 1) / 5) * Math.PI * 2 + Math.PI / 10;
        const p0 = new THREE.Vector2(Math.cos(a0) * R, Math.sin(a0) * R);
        const p1 = new THREE.Vector2(Math.cos(a1) * R, Math.sin(a1) * R);
        const mid = p0.clone().add(p1).multiplyScalar(0.5);
        return { mid, len: p0.distanceTo(p1), rot: -Math.atan2(p1.y - p0.y, p1.x - p0.x) };
    }), []);
    return (
        <group>
            <mesh position={[0, 0.08, 0]} rotation={[0, Math.PI / 10, 0]} receiveShadow>
                <cylinderGeometry args={[23.3, 26, 0.8, 5]} />
                <meshStandardMaterial color="#807864" roughness={0.97} />
            </mesh>
            <Blocks shadows={false} pieces={sides.flatMap(({ mid, len, rot }, j) => Array.from({ length: 15 }, (_, i): Block => {
                const offset = (-0.49 + i / 14) * len;
                return { position: [mid.x + Math.cos(rot) * offset - Math.sin(rot) * 3.7, 0.34, mid.y - Math.sin(rot) * offset - Math.cos(rot) * 3.7],
                    size: [1.1 + (i % 3) * 0.68, 0.69 + ((i + j) % 4) * 0.2, 1.62 + (i % 4) * 0.3],
                    yaw: rot + i * 0.64, color: ['#666459', '#877f6d', '#746e62'][i % 3] };
            }))} />
            {sides.map((s, i) => (
                <group key={i} position={[s.mid.x, 0, s.mid.y]} rotation={[0, s.rot, 0]}>
                    <mesh castShadow receiveShadow position={[0, 6, 0]}>
                        <boxGeometry args={[s.len + 1.5, 12, 3.2]} />
                        <primitive object={m.brick} attach="material" />
                    </mesh>
                    <Blocks pieces={casemates(s.len)} />

                </group>
            ))}
            {/* barracks inside the parade ground */}
            <mesh castShadow position={[0, 4, -6]}>
                <boxGeometry args={[18, 8, 5]} />
                <primitive object={m.brickDark} attach="material" />
            </mesh>
            <Flag position={[0, 8, 4]} kind="us" height={15} size={1.7} lower={evacuating} />
            {shelling && <Fire position={[-8, 8, -6]} scale={0.75} />}
        </group>
    );
}

/** Mortar shells arcing from the shore batteries onto the fort. */
function Bombardment({ batteries }: { batteries: [number, number, number][] }) {
    const shells = useRef<THREE.Group>(null);
    const flashes = useRef<THREE.Group>(null);
    const plan = useMemo(() => {
        const rand = mulberry32(19);
        return Array.from({ length: 4 }, (_, i) => ({ from: batteries[i % batteries.length], phase: rand() * 6, period: 4.5 + rand() * 2.5, tx: (rand() - 0.5) * 30, tz: (rand() - 0.5) * 30 }));
    }, [batteries]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        plan.forEach((p, i) => {
            const k = ((t + p.phase) % p.period) / p.period;
            const shell = shells.current?.children[i];
            const flash = flashes.current?.children[i] as THREE.Mesh | undefined;
            if (shell) {
                shell.position.set(p.from[0] + (p.tx - p.from[0]) * k, 4 + Math.sin(k * Math.PI) * 36, p.from[2] + (p.tz - p.from[2]) * k);
                shell.visible = k < 0.97;
            }
            if (flash) {
                const burst = k > 0.95 ? (k - 0.95) / 0.05 : 0;
                flash.position.set(p.tx, 6, p.tz);
                flash.scale.setScalar(burst > 0 ? 0.6 + burst * 4 : 0.001);
                (flash.material as THREE.MeshBasicMaterial).opacity = burst > 0 ? (1 - burst) * 0.72 : 0;
            }
        });
    });
    return (
        <group>
            <group ref={shells}>
                {plan.map((_, i) => (
                    <mesh key={i}>
                        <sphereGeometry args={[0.22, 8, 6]} />
                        <meshBasicMaterial color="#c2a580" />
                    </mesh>
                ))}
            </group>
            <group ref={flashes}>
                {plan.map((_, i) => (
                    <mesh key={i}>
                        <sphereGeometry args={[1, 12, 8]} />
                        <meshBasicMaterial color="#ccaa88" transparent opacity={0} depthWrite={false} />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

export function CharlestonHarbor() {
    const id = useLincolnScene();
    const line = useExperience(s => s.narrationIndex);
    const evacuation = id === 'sumter-abandoned' || id === 'confederacy-peaceful';
    const shelling = id === 'sumter-choice' || id === 'sumter-intro' && line > 0;
    const departure = useRef<THREE.Group>(null);
    const water = useMemo(() => civilTexture('water').clone(), []);
    const batteries = useMemo<[number, number, number][]>(() => [[-79, 0, -53], [-88, 0, -69], [91, 0, -82], [100, 0, -61]], []);
    const foam = useMemo<Block[]>(() => {
        const random = mulberry32(1861);
        return Array.from({ length: 100 }, () => {
            const angle = random() * Math.PI * 2;
            const radius = 24.8 + random() * 8;
            return { position: [Math.cos(angle) * radius, 0.19, Math.sin(angle) * radius],
                size: [0.18 + random() * 0.13, 0.025, 0.9 + random() * 2.3], yaw: -angle, color: random() > 0.35 ? '#8a9e97' : '#546c69' };
        });
    }, []);
    useFrame(({ clock }, delta) => {
        const t = clock.elapsedTime;
        water.offset.set(t * 0.019, t * 0.034);
        if (!departure.current) return;
        departure.current.position.y = Math.sin(t * 1.35) * 0.16;
        departure.current.rotation.z = Math.sin(t * 0.82) * 0.018;
        departure.current.position.z = evacuation ? Math.min(94, departure.current.position.z + delta * 2.3) : 0;
    });
    useEffect(() => () => water.dispose(), [water]);
    return (
        <group>
            <CivilAtmosphere place="harbor" />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.17, 0]} receiveShadow>
                <planeGeometry args={[900, 900]} />
                <meshStandardMaterial color="#37545f" roughness={0.82} metalness={0.04} bumpMap={water} bumpScale={0.21} envMapIntensity={0.31} />
            </mesh>
            <Blocks pieces={foam} shadows={false} />
            <FortSumter evacuating={evacuation} shelling={shelling} />
            {[[-91, -60, 46], [103, -70, 49]].map(([x, z, width]) => <group key={x}>
                <Hill position={[x, 0.12, z]} radius={width} height={3.6} color="#a28b69" />
                <Hill position={[x + (x < 0 ? -19 : 19), 0.12, z - 25]} radius={width * 1.22} height={5.3} color="#756b50" />
            </group>)}
            {batteries.map((b, i) => (
                <group key={i}>
                    <FieldGun position={[b[0], 2.9, b[2]]} rotation={Math.atan2(-b[0], -b[2])} />
                    <Blocks pieces={Array.from({ length: 8 }, (_, j): Block => ({
                        position: [b[0] - 4.2 + j * 1.2, 3.08, b[2] - 1.7], size: [1.32, 0.64 + (j % 3) * 0.32, 1.36],
                        color: j % 2 ? '#8f7557' : '#a28a6d',
                    }))} />
                    {shelling && <Fire position={[b[0] + 3, 3.1, b[2]]} scale={0.4} />}
                </group>
            ))}
            <Flag position={[-92, 3, -70]} kind="csa-national" height={10} size={1.2} />
            <Flag position={[100, 3, -87]} kind="csa-national" height={10} size={1.2} />
            {shelling && <Bombardment batteries={batteries} />}
            <group ref={departure}>
                <ReliefVessel position={evacuation ? [20, 0.15, 25] : [5, 0.15, 52]} yaw={evacuation ? Math.PI + 0.72 : -0.79} flag={flagTexture('us')} />
            </group>
            {!evacuation && <ReliefVessel position={[31, 0.18, 60]} yaw={-0.68} flag={flagTexture('us')} />}
            <group position={[0, 0, -250]}>
                <FrameHouses seed={91} count={40} inner={0} outer={120} />
            </group>
            <Particles count={42} area={100} height={13} color="#cab49e" size={0.32} speed={0.23} />
            {id === 'confederacy-peaceful' && <LincolnEndingCamera position={[24, 30, 92]} target={[0, 7, 15]} />}
        </group>
    );
}

// ─── Antietam, 17 September 1862: the cornfield, the church and the bridge ──
function Cornfield({ x0, x1, z0, z1, seed = 3 }: { x0: number; x1: number; z0: number; z1: number; seed?: number }) {
    const plants = useMemo(() => {
        const rand = mulberry32(seed);
        const batch: Block[] = [];
        for (let x = x0; x < x1; x += 2.1) for (let z = z0; z < z1; z += 2.7) {
            const density = 0.32 + Math.min(0.63, Math.min(x - x0, x1 - x, z - z0, z1 - z) * 0.1);
            if (rand() > density) continue;
            const px = x + (rand() - 0.5) * 1.5;
            const pz = z + (rand() - 0.5) * 2.0;
            const h = 1.45 + rand() * 1.27;
            const a = rand() * 6;
            batch.push(
                { position: [px, h / 2, pz], size: [0.15, h, 0.12], yaw: a, color: '#a3975d' },
                { position: [px + 0.20, h * 0.61, pz + 0.18], size: [0.22, 0.95, 0.10], pitch: 0.61, yaw: a, color: '#8b8b55' },
                { position: [px - 0.28, h * 0.83, pz + 0.03], size: [0.15, 0.73, 0.10], pitch: -0.38, yaw: a, color: '#b3a161' },
            );
        }
        return batch;
    }, [x0, x1, z0, z1, seed]);
    return <Blocks pieces={plants} shadows={false} />;
}

function StoneBridge({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            {[-6, 0, 6].map((x) => (
                <mesh key={x} castShadow position={[x, 1.12, 0]} scale={[1, 0.86, 2.32]}>
                    <torusGeometry args={[2.52, 0.86, 8, 20, Math.PI]} />
                    <meshStandardMaterial color="#9a958a" roughness={1} />
                </mesh>
            ))}
            <mesh castShadow receiveShadow position={[0, 3.72, 0]}>
                <boxGeometry args={[22, 1, 5]} />
                <meshStandardMaterial color="#a39d90" roughness={1} />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[0, 4.52, s * 2.3]}>
                    <boxGeometry args={[22, 0.8, 0.5]} />
                    <meshStandardMaterial color="#8f8a7e" roughness={1} />
                </mesh>
            ))}
        </group>
    );
}

export function AntietamField() {
    const id = useLincolnScene();
    const lost = id === 'antietam-lost' || id === 'confederacy-antietam';
    const roof = useMemo(() => gableGeometry(11, 3, 15), []);
    return (
        <group>
            <CivilAtmosphere place="battle" />
            <FieldSurface antietam />
            {lost && <>
                <PeriodFigure person="lee" position={[-28, 0, -8]} facing={0.58} />
                <MarchingRanks position={[-16, 0, -24]} angle={0.75} retreat columns={8} rows={3} />
                <MarchingRanks position={[-42, 0, -32]} angle={-0.71} retreat columns={6} rows={4} />
            </>}
            {id === 'confederacy-antietam' && <LincolnEndingCamera position={[-2, 10, 28]} target={[-26, 4, -26]} />}
            <Hill position={[-40, 0, -240]} radius={90} height={14} color="#6f8a4c" />
            <Hill position={[110, 0, 120]} radius={70} height={10} color="#6f8a4c" />
            <Cornfield x0={-99} x1={-42} z0={-68} z1={5} />
            {/* the Dunker Church, whitewashed brick */}
            <group position={[-49, 0, -77]}>
                <mesh castShadow receiveShadow position={[0, 3.5, 0]}>
                    <boxGeometry args={[10, 7, 14]} />
                    <meshStandardMaterial color="#f1eee6" roughness={0.9} />
                </mesh>
                <mesh castShadow geometry={roof} position={[0, 7, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <meshStandardMaterial color="#4a3b30" roughness={0.95} />
                </mesh>
                {[-3.2, 3.2].map(x => <group key={x} position={[x, 4.1, 7.1]}><WindowBay shutters /></group>)}
                <Blocks pieces={[
                    { position: [0, 1.74, 7.18], size: [1.69, 3.5, 0.25], color: '#3d463e' },
                    { position: [0, 3.54, 7.14], size: [2.15, 0.19, 0.48], color: '#cfc3ac' },
                    { position: [0, 0.13, 7.56], size: [2.56, 0.23, 1.2], color: '#a9a18f' },
                ]}/>
            </group>
            {/* the Sunken Road, worn below the fields */}
            <GroundDetail width={151} length={6.6} position={[-10, 0.051, -64]} yaw={0.11} tone="#7b654c" />
            <Blocks pieces={[-1, 1].flatMap(side => Array.from({ length: 42 }, (_, i): Block => ({
                position: [-84 + i * 3.57, 0.23, -56 - i * 0.39 + side * 3.5],
                size: [3.86, 0.43 + (i % 4) * 0.12, 1.30], yaw: 0.11, color: ['#898064', '#8c7961', '#786d52'][i % 3],
            })))} shadows={false} />
            <RailFence from={[-85, -53]} to={[-24, -60]} />
            <RailFence from={[-17, -60]} to={[65, -69]} />
            <RailFence from={[-85, -63]} to={[25, -76]} />
            <AntietamCreek />
            <StoneBridge position={[91, 0, 18]} rotation={0.27} />
            <RailFence from={[-120, 40]} to={[-70, 90]} />
            <RailFence from={[60, 70]} to={[70, 120]} />
            <Flag position={[-30, 0, 76]} kind="us" height={10} />
            <Flag position={[30, 0, 76]} kind="us" height={10} />
            <Flag position={[1, 0, -68]} kind="csa-battle" height={11.5} size={1.45} />
            <Trees count={50} innerRadius={110} outerRadius={200} seed={33} />
            <Particles count={45} height={10} color="#d4c8b2" size={0.30} speed={0.3} />
        </group>
    );
}

// ─── Gettysburg, 3 July 1863: Cemetery Ridge ───────────────────────────────
function StoneWall({ from, to }: { from: [number, number]; to: [number, number] }) {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const rot = -Math.atan2(to[1] - from[1], to[0] - from[0]);
    const pieces = useMemo(() => {
        const rand = mulberry32(Math.round(len * 13));
        const rocks: Block[] = [];
        const colors = ['#9b9382', '#77776a', '#a7a08c', '#867d70'];
        for (let row = 0; row < 3; row++) {
            const start = -len / 2 + (row % 2) * 0.46;
            for (let x = start; x < len / 2;) {
                const width = Math.min(len / 2 - x, 0.55 + rand() * 1.03);
                rocks.push({ position: [x + width * 0.5, 0.18 + row * 0.37, (rand() - 0.5) * 0.26],
                    size: [width * 0.94, 0.34 + rand() * 0.09, 1.02 - row * 0.12 + rand() * 0.18],
                    color: colors[Math.floor(rand() * colors.length)], yaw: (rand() - 0.5) * 0.19, pitch: (rand() - 0.5) * 0.14 });
                x += width;
            }
        }
        return rocks;
    }, [len]);
    return <group position={[(from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2]} rotation={[0, rot, 0]}>
        <Blocks pieces={pieces} />
    </group>;
}

export function GettysburgField() {
    const id = useLincolnScene();
    const m = colonialMats();
    const lost = id === 'gettysburg-lost' || id === 'confederacy-wins';
    const delayed = id.endsWith('-delayed');
    const briefing = id.includes('gettysburg-choice') || id.startsWith('explore-gettysburg');
    const defending = id.startsWith('gettysburg-hold');
    const attacking = id.startsWith('gettysburg-attack');
    const field = defending || attacking;
    const height = field ? cemeteryRidge : () => 0;
    const angle = field ? 34 : 44;
    const orchard = useMemo<[number, number, number][]>(() => {
        const random = mulberry32(34);
        return Array.from({ length: 34 }, (_, i) => [-137 + i * 7.9 + random() * 6, 0, -107 - random() * 29]);
    }, []);
    const copse = useMemo<[number, number, number][]>(() => [[6, 0, 58], [12, 0, 63], [13, 0, 69], [2, 0, 66], [17, 0, 58]], []);
    return (
        <group>
            <CivilAtmosphere place="battle" />
            {field ? <Farmland /> : <FieldSurface />}
            {briefing && <>
                <MarchingRanks position={[-18, 0, 59]} columns={delayed ? 6 : 10} rows={3} />
                {!delayed && <MarchingRanks position={[-62, 0, 69]} columns={8} rows={4} />}
                {delayed && <group position={[-48, 0, 68]}>
                    <Blocks pieces={[
                        { position: [0, 1.71, 0], size: [2.7, 0.18, 1.7], color: '#82573c' },
                        { position: [0, 0.80, 0], size: [2.4, 1.63, 1.28], color: '#694935' },
                        { position: [0.13, 1.83, 0.2], size: [1.05, 0.07, 0.65], color: '#e5c797', yaw: 0.35 },
                    ]}/>
                    <PeriodFigure person="escort" position={[-1.6, 0, -0.69]} facing={0.28} scale={0.73} />
                </group>}
                <MarchingRanks position={[0, 0, -78]} columns={12} rows={4} angle={Math.PI} confederate />
            </>}
            {lost && <>
                <PeriodFigure person="lee" position={[-21, 0, 39]} facing={0.47} />
                <MarchingRanks position={[-12, 0, 28]} columns={9} rows={4} angle={0.88} retreat />
                <MarchingRanks position={[-36, 0, 24]} columns={6} rows={3} angle={-0.65} retreat />
            </>}
            {id === 'confederacy-wins' && <LincolnEndingCamera position={[-4, 16, 85]} target={[-33, 3, 37]} />}
            {/* Cemetery Ridge, the Union line, and the Round Tops to the south */}
            <Hill position={[0, 0, 160]} radius={90} height={9} color="#6c8549" />
            <Hill position={[120, 0, 50]} radius={30} height={22} color="#5f7a42" />
            <Hill position={[160, 0, 70]} radius={40} height={34} color="#567038" />
            <Hill position={[-130, 0, 70]} radius={36} height={14} color="#6c8549" />
            {/* the stone wall and the Angle */}
            <group position-y={field ? 7.4 : 0}>
            <StoneWall from={[-70, angle + 8]} to={[-6, angle + 8]} />
            <StoneWall from={[-6, angle + 8]} to={[-6, angle]} />
            <StoneWall from={[-6, angle]} to={[70, angle]} />
            </group>
            {defending && <>
                <Flag position={[-7, height(-7, 46), 46]} kind="us" height={7.6} size={1.35} />
                <FieldGun position={[12, height(12, 44), 44]} rotation={Math.PI} />
            </>}
            {attacking && <>
                <Flag position={[-28, height(-28, 30), 30]} kind="us" height={7.5} size={1.3} />
                <Flag position={[9, height(9, -40), -40]} kind="csa-battle" height={8.0} size={1.4} />
                {[-14, 0, 13].map(x => <FieldGun key={x} position={[x + 8, height(x+8,-48), -48]} />)}
            </>}
            {/* the copse of trees, the "High Water Mark" */}
            <Orchard trees={field ? copse.map(([x,,z]) => [x, height(x,z), z]) : copse} seed={39} />
            {/* Union batteries along the crest */}
            {[-60, -40, -20, 30, 50, 70].map((x) => (
                <FieldGun key={x} position={[x, height(x,60), 60]} rotation={Math.PI} />
            ))}
            {/* the Emmitsburg Road and its fences crossing the field */}
            {!field && <>
            <GroundDetail width={9.8} length={320} position={[30, 0.059, 0]} yaw={0.68} tone="#c6b499" />
            <RailFence from={[-30, -67]} to={[19, -6]} />
            <RailFence from={[29, 6]} to={[80, 69]} />
            <RailFence from={[-22, -72]} to={[24, -16]} />
            <RailFence from={[34, -3]} to={[92, 69]} />
            </>}
            <Trees count={27} innerRadius={148} outerRadius={188} seed={44} />
            <Orchard trees={orchard} seed={46} />
            {/* the Lutheran Seminary cupola and the town beyond */}
            <group position={[-46, 0, -121]}>
                <mesh castShadow position={[0, 6, 0]}>
                    <boxGeometry args={[22, 12, 12]} />
                    <primitive object={m.brick} attach="material" />
                </mesh>
                <WindowGrid width={17} rows={2} cols={6} y0={3.7} rowGap={4.7} z={6.02} />
                <Blocks pieces={[
                    { position: [0, 12.35, 0], size: [22.9, 0.66, 12.9], color: '#52453b' },
                    { position: [0, 11.87, 6.15], size: [22.3, 0.42, 0.38], color: '#b49a76' },
                ]}/>
                <mesh castShadow position={[0, 14, 0]}>
                    <cylinderGeometry args={[2, 2, 4, 8]} />
                    <meshStandardMaterial color="#f2efe6" roughness={0.7} />
                </mesh>
                <mesh castShadow position={[0, 17, 0]}>
                    <sphereGeometry args={[2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#f2efe6" roughness={0.7} />
                </mesh>
            </group>
            <group position={[-200, 0, -40]}>
                <FrameHouses seed={45} count={22} inner={0} outer={50} />
            </group>
            {/* the Evergreen Cemetery gatehouse on Cemetery Hill */}
            <group position={[-130, 14, 70]}>
                {[-1, 1].map((s) => (
                    <mesh key={s} castShadow position={[s * 4, 3, 0]}>
                        <boxGeometry args={[3, 6, 3]} />
                        <primitive object={m.brick} attach="material" />
                    </mesh>
                ))}
                <mesh castShadow position={[0, 6.5, 0]}>
                    <boxGeometry args={[11, 1.4, 3]} />
                    <primitive object={m.brick} attach="material" />
                </mesh>
            </group>
            <Flag position={[-10, height(-10, 62), 62]} kind="us" height={10} />
            <Flag position={[40, height(40, 58), 58]} kind="us" height={10} />
            <Flag position={[-30, height(-30, -100), -100]} kind="csa-battle" height={10} />
            <Flag position={[30, height(30, -104), -104]} kind="csa-battle" height={10} />
            {/* smoke of the great cannonade */}
            <Particles count={54} height={11} color="#d1c8b8" size={0.28} speed={0.25} />
        </group>
    );
}

// ─── Ford's Theatre, 14 April 1865: "Our American Cousin" ───────────────────
export function FordsTheatre() {
    return <PeriodTheatre drape={flagTexture('us')} />;
}

export { CSA_GREY, UNION_BLUE };
