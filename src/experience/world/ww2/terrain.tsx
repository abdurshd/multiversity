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

/** Shell scars sit nearly flush with the field so they stay clear of formations. */
export function ImpactScars({ coast = false, seed }: { coast?: boolean; seed: number }) {
    const spots = useMemo(() => {
        const random = mulberry32(seed);
        return Array.from({ length: 28 }, () => {
            const x = (random() - .5) * 176;
            const z = coast ? -32 + random() * 82 : (random() - .5) * 107;
            return [x, z, .9 + random() * 2.1, random() * Math.PI] as const;
        });
    }, [coast, seed]);
    return (
        <group>
            <instancedMesh args={[undefined, undefined, spots.length]} ref={(mesh) => {
                if (!mesh) return;
                const dummy = new THREE.Object3D();
                const color = new THREE.Color();
                for (const [index, [x, z, size, angle]] of spots.entries()) {
                    dummy.position.set(x, coast ? coastHeight(x, z) + .12 : .12, z);
                    dummy.rotation.set(-Math.PI / 2, 0, angle);
                    dummy.scale.set(size, size * (.6 + index % 5 * .1), 1);
                    dummy.updateMatrix();
                    mesh.setMatrixAt(index, dummy.matrix);
                    color.set(index % 2 ? '#5f554a' : '#756551');
                    mesh.setColorAt(index, color);
                }
                mesh.instanceMatrix.needsUpdate = true;
            }}>
                <circleGeometry args={[1, 12]} />
                <meshStandardMaterial color="#ffffff" roughness={1} />
            </instancedMesh>
        </group>
    );
}

export function Woodland({ spots, seed = 831 }: { spots: [number, number, number][]; seed?: number }) {
    const trees = useMemo(() => {
        const random = mulberry32(seed);
        return spots.map((at): Planted => {
            const kind = random();
            return { at, tall: 9 + random() * 11, species: kind < .55 ? 'spruce' : kind < .7 ? 'pine' : 'oak', leaf: kind > .86 ? '#94793f' : undefined };
        });
    }, [spots, seed]);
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
    const ripple = useMemo(() => groundNoise(night ? '#a08b70' : '#b49a6f', [58, 58], 163), [night]);
    return (
        <mesh geometry={geometry} receiveShadow>
            <meshStandardMaterial map={ripple} color={night ? "#cfc4b4" : "#e0cfab"} roughness={.97} />
        </mesh>
    );
}
