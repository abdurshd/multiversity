import { useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Wood, type Planted } from '../../look/Wood';
import { SNOWED } from '../../look/foliage';
import { gaitFor } from '../../people/casting';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { mulberry32 } from '../parts';
import { groundNoise, softSprite } from '../textures';

export type Point = [number, number, number];
export type Instance = { at: Point; size: Point; color: string; turn?: number; tilt?: number };
type Form = 'box' | 'leaf' | 'conifer' | 'stone' | 'reeds';

export function Batch({ items, form = 'box', shadow = false }: { items: Instance[]; form?: Form; shadow?: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const geometry = useMemo(() => {
        if (form === 'leaf') return new THREE.DodecahedronGeometry(0.65, 0);
        if (form === 'stone') return new THREE.IcosahedronGeometry(0.64, 0);
        if (form === 'conifer') return new THREE.ConeGeometry(0.74, 1, 7);
        if (form === 'reeds') return new THREE.CylinderGeometry(0.09, 0.48, 1, 4);
        return new THREE.BoxGeometry(1, 1, 1);
    }, [form]);
    useLayoutEffect(() => () => geometry.dispose(), [geometry]);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const object = new THREE.Object3D();
        const tint = new THREE.Color();
        items.forEach(({ at, size, color, turn = 0, tilt = 0 }, i) => {
            object.position.set(...at);
            object.scale.set(...size);
            object.rotation.set(0, turn, tilt);
            object.updateMatrix();
            mesh.setMatrixAt(i, object.matrix);
            mesh.setColorAt(i, tint.set(color));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [items]);
    return <instancedMesh ref={ref} args={[geometry, undefined, items.length]} castShadow={shadow} receiveShadow>
        <meshStandardMaterial roughness={0.94} />
    </instancedMesh>;
}

export function Block({ at, size, color, turn = 0, texture, shadow = true }: { at: Point; size: Point; color: string; turn?: number; texture?: THREE.Texture; shadow?: boolean }) {
    return <mesh position={at} rotation={[0, turn, 0]} castShadow={shadow} receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} map={texture} roughness={0.89} />
    </mesh>;
}

/** Uneven overlapping massifs. Both the ridge profile and the snow line follow the slope. */
export function MountainChain({ centers, snow = false, seed = 31 }: { centers: [number, number, number, number, number][]; snow?: boolean; seed?: number }) {
    const geometry = useMemo(() => {
        const rand = mulberry32(seed);
        const vertices: number[] = [];
        const colors: number[] = [];
        const tint = new THREE.Color();
        const steps = 24;
        const rings = 12;
        for (const [x, z, width, length, peak] of centers) {
            const phase = rand() * 7;
            const sample = (radial: number, index: number): Point => {
                const angle = index * 2 * Math.PI / steps;
                const radius = radial / rings;
                const rim = 1 + 0.14 * Math.sin(5 * angle + phase) + 0.15 * Math.cos(3 * angle - phase);
                const ridge = 1 + radius * (0.29 * Math.cos(5 * angle + radius * 2 + phase) + 0.44 * Math.sin(2 * angle + phase));
                const shoulder = radius * (1 - radius) * 0.19 * Math.cos(angle - phase);
                const rise = (1 - radius ** 1.48) ** 1.63 * ridge + shoulder;
                return [x + Math.cos(angle) * width * radius * rim, -2 + peak * rise, z + Math.sin(angle) * length * radius * rim];
            };
            const triangle = (a: Point, b: Point, c: Point) => {
                const height = ((a[1] + b[1] + c[1]) / 3) / peak;
                const exposure = Math.sin((a[0] + a[2]) * 0.18) * 0.1;
                tint.set(snow ? height + exposure > 0.23 ? '#c6d0d5' : '#74858b' : height + exposure > 0.59 ? '#717a60' : '#4c654e');
                tint.multiplyScalar(0.9 + rand() * 0.16 + height * 0.09);
                vertices.push(...a, ...b, ...c);
                for (let j = 0; j < 3; j++) colors.push(tint.r, tint.g, tint.b);
            };
            for (let r = 0; r < rings; r++) for (let a = 0; a < steps; a++) {
                triangle(sample(r, a), sample(r + 1, a + 1), sample(r + 1, a));
                if (r > 0) triangle(sample(r, a), sample(r, a + 1), sample(r + 1, a + 1));
            }
        }
        const mesh = new THREE.BufferGeometry();
        mesh.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        mesh.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        mesh.computeVertexNormals();
        return mesh;
    }, [centers, seed, snow]);
    useLayoutEffect(() => () => geometry.dispose(), [geometry]);
    return <mesh geometry={geometry} receiveShadow><meshStandardMaterial vertexColors roughness={1} flatShading /></mesh>;
}

export function Grove({ strips, count, seed, snow = false }: { strips: [number, number, number, number][]; count: number; seed: number; snow?: boolean }) {
    const trees = useMemo(() => {
        const rand = mulberry32(seed);
        return Array.from({ length: count }, (_, i): Planted => {
            const [x, z, w, d] = strips[i % strips.length];
            return {
                at: [x + (rand() - 0.5) * w, 0, z + (rand() - 0.5) * d], tall: 7 + rand() * 9,
                species: snow ? (rand() < .8 ? 'spruce' : 'bare') : rand() < .65 ? 'pine' : 'oak',
                leaf: snow ? SNOWED[i % 3] : undefined,
            };
        });
    }, [count, seed, snow, strips]);
    return <Wood trees={trees} far={count > 60} shadow />;
}

export function Ribbon({ points, width, color, repeat = [3, 13], wet = false }: { points: Point[]; width: number; color: string; repeat?: [number, number]; wet?: boolean }) {
    const geometry = useMemo(() => {
        const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
        const vertices: number[] = [];
        const uv: number[] = [];
        const indices: number[] = [];
        const samples = 80;
        for (let i = 0; i <= samples; i++) {
            const t = i / samples;
            const p = curve.getPoint(t);
            const tangent = curve.getTangent(t);
            const half = width * (0.5 + Math.sin(i * 0.23) * 0.048);
            for (const side of [-1, 1]) {
                vertices.push(p.x + tangent.z * half * side, p.y, p.z - tangent.x * half * side);
                uv.push((side + 1) / 2, t);
            }
            if (i < samples) {
                const a = i * 2;
                indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
            }
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geometry.setIndex(indices);
        geometry.computeVertexNormals();
        return geometry;
    }, [points, width]);
    useLayoutEffect(() => () => geometry.dispose(), [geometry]);
    return <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial map={groundNoise(color, repeat, 52)} roughness={wet ? 0.28 : 0.98} side={THREE.DoubleSide} />
    </mesh>;
}

export function DriftingSmoke({ at, height = 28, color = '#41424a', phase = 0 }: { at: Point; height?: number; color?: string; phase?: number }) {
    const group = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (!group.current) return;
        group.current.children.forEach((child, index) => {
            if (!(child instanceof THREE.Sprite)) return;
            const age = (index / 11 + clock.elapsedTime * 0.12 + phase) % 1;
            child.position.set(height * (age ** 1.65 * 0.42 + Math.sin(age * 9 + index) * 0.025), height * age, age * 7);
            const scale = height * (0.17 + age * 0.55);
            child.scale.set(scale, scale * 0.77, 1);
            child.material.opacity = Math.sin(Math.PI * age) * 0.3;
        });
    });
    return <group position={at} ref={group}>
        {Array.from({ length: 11 }, (_, i) => <sprite key={i}>
            <spriteMaterial map={softSprite()} color={color} transparent opacity={0} depthWrite={false} />
        </sprite>)}
    </group>;
}

export function People({ at, count, seed, winter = false, military = false, heading = 0, speed = 0.75, spread = 7 }: { at: Point; count: number; seed: number; winter?: boolean; military?: boolean; heading?: number; speed?: number; spread?: number }) {
    const members = useMemo<Member[]>(() => {
        const rand = mulberry32(seed);
        const coats = winter ? ['#747e7b', '#a09b7a', '#59646a', '#77705c'] : military ? ['#7b8654', '#6c7753', '#827c57'] : ['#c0ad8c', '#7a6a7c', '#906a52', '#4b6070', '#d9cfb4'];
        const kinds = military ? ['m1'] : winter ? ['coat-man', 'headscarf-woman', 'coat-woman'] : ['hanbok-woman', 'hanbok-man', 'coat-man', 'headscarf-woman'];
        return Array.from({ length: count }, (_, i) => ({
            kind: kinds[Math.floor(rand() * kinds.length)], position: [(rand() - .5) * spread, 0, -i * .92] as const, size: .95 + rand() * .1,
            facing: (rand() - .5) * .2, tint: coats[Math.floor(rand() * coats.length)], clip: gaitFor(speed * 1.2, military).clip, phase: rand() * 5,
        }));
    }, [count, military, seed, spread, winter, speed]);
    const drive = useCallback((live: Live[], time: number) => {
        const length = Math.max(members.length, 9) * .92;
        live.forEach((p, i) => { p.z = -length + (time * speed + length - i * .92) % length; });
    }, [members, speed]);
    return <group position={at} rotation={[0, heading, 0]}><Crowd members={members} metre={1.08} drive={drive} /></group>;
}
