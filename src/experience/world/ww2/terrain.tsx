import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Wood, type Planted } from '../../look/Wood';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../parts';
import { groundNoise } from '../textures';
import { coastHeight } from './coast';
import type { Vec3 } from '../../types';

export type Detail = [position: Vec3, size: Vec3, color: string, yaw?: number, pitch?: number];

/** Merge scenery trim and debris into a single vertex-colored draw. */
export function DetailMesh({ parts, shadows = false, map, grain }: { parts: Detail[]; shadows?: boolean; map?: THREE.Texture; grain?: 'none' | 'metal' }) {
    const geometry = useMemo(() => {
        const chunks = parts.map(([position, size, color, yaw = 0, pitch = 0]) => {
            const geometry = new THREE.BoxGeometry(...size);
            geometry.rotateX(pitch);
            geometry.rotateY(yaw);
            geometry.translate(...position);
            const tint = new THREE.Color(color);
            const colors = new Float32Array(geometry.attributes.position.count * 3);
            for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i);
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            return geometry;
        });
        const combined = mergeGeometries(chunks);
        chunks.forEach(chunk => chunk.dispose());
        return combined;
    }, [parts]);
    useEffect(() => () => { geometry.dispose(); }, [geometry]);
    return <mesh geometry={geometry} castShadow={shadows} receiveShadow><meshStandardMaterial vertexColors map={map} roughness={.86} userData={{ grain }} /></mesh>;
}

export function OmahaTerrain() {
    const geometry = useMemo(() => {
        const geometry = new THREE.PlaneGeometry(740, 406, 196, 128);
        geometry.rotateX(-Math.PI / 2);
        geometry.translate(0, 0, -101);
        const points = geometry.attributes.position;
        const colors = new Float32Array(points.count * 3);
        const sand = new THREE.Color('#d7ba84');
        const wet = new THREE.Color('#866147');
        const chalk = new THREE.Color('#8b8b70');
        const scrub = new THREE.Color('#486732');
        const color = new THREE.Color();
        for (let i = 0; i < points.count; i++) {
            const x = points.getX(i), z = points.getZ(i);
            const y = coastHeight(x, z);
            const bank = 76 + 4 * Math.sin(x * .035) + 2 * Math.sin(x * .087);
            points.setY(i, y);
            color.copy(sand).lerp(wet, THREE.MathUtils.smoothstep(z, bank - 27, bank - 7));
            // The dark contour runs directly under the loose shingle bank.
            const bankDistance = Math.abs(z + 13.5 - 4 * Math.sin(x * .08));
            color.lerp(wet, (1 - THREE.MathUtils.smoothstep(bankDistance, 1, 6)) * .81);
            color.lerp(chalk, THREE.MathUtils.smoothstep(y, .45, 7));
            color.lerp(scrub, THREE.MathUtils.smoothstep(y, 6, 17));
            color.multiplyScalar(.86 + .16 * Math.sin(x * .19 + z * .48) + .09 * Math.sin(x * .67 - z * .54));
            color.toArray(colors, i * 3);
        }
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.computeVertexNormals();
        return geometry;
    }, []);
    useEffect(() => () => { geometry.dispose(); }, [geometry]);
    const surface = useMemo(() => groundNoise('#ece7da', [38, 18], 413), []);
    return <mesh geometry={geometry} receiveShadow><meshStandardMaterial map={surface} vertexColors roughness={.91} /></mesh>;
}

/** A shell hole: scorched bowl, thrown-up rim, then a skirt that runs into the ground. */
function buildCrater() {
    const rings: [number, number, string][] = [[0, .03, '#4a4036'], [.45, .05, '#54483c'], [.78, .22, '#6e604f'], [.98, .4, '#8a7a63'], [1.12, .37, '#93836a'], [1.5, .1, '#a3937a'], [1.95, -.12, '#a89a80']];
    const sides = 30, at: number[] = [], paint: number[] = [], index: number[] = [], tint = new THREE.Color();
    rings.forEach(([r, y, colour], k) => {
        for (let i = 0; i <= sides; i++) {
            const a = i / sides * Math.PI * 2, rag = k > 1 ? 1 + Math.sin(a * 3 + 1) * .07 + Math.sin(a * 7 + k) * .05 : 1;
            at.push(Math.cos(a) * r * rag, y * (k > 1 && k < 6 ? .82 + Math.sin(a * 5 + k * 2) * .2 : 1), Math.sin(a) * r * rag);
            tint.set(colour).multiplyScalar(.94 + Math.sin(a * 11 + k * 5) * .07).toArray(paint, paint.length);
            if (k && i < sides) { const n = k * (sides + 1) + i, m = n - sides - 1; index.push(m, m + 1, n, m + 1, n + 1, n); }
        }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(paint, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
}

/** Shell holes stay low so they keep clear of formations. */
export function ImpactScars({ coast = false, seed }: { coast?: boolean; seed: number }) {
    const holes = useMemo(() => {
        const random = mulberry32(seed), spot = new THREE.Object3D(), tint = new THREE.Color();
        const mesh = new THREE.InstancedMesh(buildCrater(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 44);
        mesh.material.userData.grain = 'ground';
        const up = new THREE.Vector3(0, 1, 0), lean = new THREE.Vector3(), spin = new THREE.Quaternion();
        for (let i = 0; i < mesh.count; i++) {
            const x = (random() - .5) * 190, z = coast ? -36 + random() * 84 : (random() - .5) * 112, size = .9 + random() ** 2 * 2.6;
            const y = coast ? coastHeight(x, z) : 0;
            if (coast) lean.set(coastHeight(x - 1, z) - coastHeight(x + 1, z), 2, coastHeight(x, z - 1) - coastHeight(x, z + 1)).normalize();
            else lean.copy(up);
            spot.position.set(x, y + .02, z);
            spot.quaternion.setFromUnitVectors(up, lean).multiply(spin.setFromAxisAngle(up, random() * 6.3));
            spot.scale.set(size, .7 + size * .22, size * (.85 + random() * .3));
            spot.updateMatrix();
            mesh.setMatrixAt(i, spot.matrix);
            mesh.setColorAt(i, tint.set(coast ? '#ffffff' : '#fff2da').multiplyScalar(.9 + random() * .25));
        }
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        return mesh;
    }, [coast, seed]);
    useEffect(() => () => { holes.geometry.dispose(); holes.material.dispose(); holes.dispose(); }, [holes]);
    return <primitive object={holes} />;
}

export function Woodland({ spots, seed = 831, summer = false }: { spots: [number, number, number][]; seed?: number; summer?: boolean }) {
    const trees = useMemo(() => {
        const random = mulberry32(seed);
        return spots.map((at): Planted => {
            const kind = random();
            if (summer) return { at, tall: 6 + random() * 9, species: kind < .62 ? 'oak' : 'linden' };
            return { at, tall: 9 + random() * 11, species: kind < .55 ? 'spruce' : kind < .7 ? 'pine' : 'oak', leaf: kind > .86 ? '#94793f' : undefined };
        });
    }, [spots, seed, summer]);
    return <Wood trees={trees} far={spots.length > 60} shadow />;
}

export function DesertGround({ night }: { night: boolean }) {
    const geometry = useMemo(() => {
        const plane = new THREE.PlaneGeometry(1100, 1100, 90, 90);
        plane.rotateX(-Math.PI / 2);
        const points = plane.attributes.position;
        // Align both scales of the inherited relief so the underlying sand stays covered.
        const rollingHeight = (x: number, z: number) =>
            Math.sin(x * .021) * Math.cos(z * .017)
            + Math.sin(x * .043 + 1.7) * Math.cos(z * .037 + .6) * .5;
        for (let i = 0; i < points.count; i++) {
            const x = points.getX(i), z = points.getZ(i);
            const rim = Math.max(0, Math.hypot(x, z) - 140);
            const relief = rim > 0 ? rollingHeight(x * 2.3, z * 2.3) * 1.6 : 0;
            points.setY(i, .09 + rim * .085 * (1 + rollingHeight(x, z) * .55) + relief);
        }
        plane.computeVertexNormals();
        return plane;
    }, []);
    useEffect(() => () => { geometry.dispose(); }, [geometry]);
    const ripple = useMemo(() => groundNoise(night ? '#c4ad86' : '#b49a6f', [58, 58], 163), [night]);
    return (
        <mesh geometry={geometry} receiveShadow>
            <meshStandardMaterial map={ripple} color={night ? "#e2d6c0" : "#e0cfab"} roughness={.97} />
        </mesh>
    );
}
