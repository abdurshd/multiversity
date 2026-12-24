import { useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Wood, type Planted } from '../../look/Wood';
import { SNOWED } from '../../look/foliage';
import { fractal } from '../../look/relief';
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
/** Ranges on the horizon: ridges run down from each summit, gullies between them, rock where it is steep. */
export function MountainChain({ centers, snow = false, seed = 31 }: { centers: [number, number, number, number, number][]; snow?: boolean; seed?: number }) {
    const geometry = useMemo(() => {
        const steps = 150, rings = 60;
        const position: number[] = [], colour: number[] = [], uv: number[] = [], index: number[] = [];
        const relief = fractal(256, 5, 6, seed, .52);
        const sample = (u: number, v: number) => {
            const x = ((u % 1 + 1) % 1) * 256, y = ((v % 1 + 1) % 1) * 256, i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j;
            const at = (a: number, b: number) => relief[(b & 255) * 256 + (a & 255)];
            return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t;
        };
        const ridged = (u: number, v: number) => 1 - Math.abs(sample(u, v) * 2 - 1) * 2.6;
        const grass = new THREE.Color(snow ? '#7d8a8c' : '#5c7043'), rock = new THREE.Color(snow ? '#5d666c' : '#7c7867'), cap = new THREE.Color(snow ? '#e8eef2' : '#8d9068'), tint = new THREE.Color();
        centers.forEach(([x, z, wide, long, peak], n) => {
            const first = position.length / 3, off = n * .37 + seed * .013;
            // big mountains have big ridges
            const broad = Math.max(150, peak * 2.6);
            const height = (px: number, pz: number) => {
                const u = px / (wide * 1.2), v = pz / (long * 1.2), r = Math.min(1, Math.hypot(u, v) * (1 + (sample(u * .3 + off, v * .3) - .5) * .7));
                const dome = (1 - r) ** 1.25 * (1 + .7 * r), edge = 1 - r ** 4;
                return -2 + peak * (dome * (.72 + .42 * ridged(px / broad + off, pz / broad + off)) + (sample(px / 46 + off, pz / 46) - .5) * .16 * edge * (1 - dome * .4));
            };
            for (let i = 0; i <= rings; i++) for (let k = 0; k <= steps; k++) {
                const angle = k / steps * Math.PI * 2, r = (i / rings) ** .9 * 1.2;
                const px = Math.cos(angle) * wide * 1.2 * r, pz = Math.sin(angle) * long * 1.2 * r, y = height(px, pz);
                const slope = Math.hypot(height(px + 1.2, pz) - y, height(px, pz + 1.2) - y) / 1.2;
                position.push(x + px, i === rings ? Math.min(y, -2) : y, z + pz);
                uv.push(px / 21, pz / 21);
                tint.copy(grass).lerp(cap, THREE.MathUtils.smoothstep(y / peak + (sample(px / 30, pz / 30) - .5) * .5, snow ? .12 : .55, snow ? .4 : 1))
                    .lerp(rock, THREE.MathUtils.smoothstep(slope, snow ? 1.5 : .75, snow ? 3 : 1.5) * .85).multiplyScalar(.82 + sample(px / 24 + .3, pz / 24) * .36);
                tint.toArray(colour, colour.length);
                if (i && k < steps) {
                    const p = first + i * (steps + 1) + k, q = p - steps - 1;
                    index.push(q, q + 1, p, q + 1, p + 1, p);
                }
            }
        });
        const mesh = new THREE.BufferGeometry();
        mesh.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
        mesh.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        mesh.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3));
        mesh.setIndex(index);
        mesh.computeVertexNormals();
        return mesh;
    }, [centers, seed, snow]);
    useLayoutEffect(() => () => geometry.dispose(), [geometry]);
    return <mesh geometry={geometry} receiveShadow><meshStandardMaterial vertexColors roughness={1} userData-grain="ground" /></mesh>;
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

export function Ribbon({ points, width, color, repeat, wet = false }: { points: Point[]; width: number; color: string; repeat?: [number, number]; wet?: boolean }) {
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
    const [across, along] = repeat ?? [width / 6, points.slice(1).reduce((sum, [x, , z], i) => sum + Math.hypot(x - points[i][0], z - points[i][2]), 0) / 6];
    const surface = useMemo(() => groundNoise(color, [across, along], 52), [color, across, along]);
    return <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial map={surface} roughness={wet ? 0.28 : 0.98} side={THREE.DoubleSide} />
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

export function People({ at, count, seed, winter = false, military = false, heading = 0, speed = 0.75, spread = 7, only, metre = 1.08 }: { at: Point; count: number; seed: number; winter?: boolean; military?: boolean; heading?: number; speed?: number; spread?: number; /** Who they are, when it is not the usual people. */ only?: string; metre?: number }) {
    const members = useMemo<Member[]>(() => {
        const rand = mulberry32(seed);
        const coats = winter ? ['#747e7b', '#a09b7a', '#59646a', '#77705c'] : military ? ['#7b8654', '#6c7753', '#827c57'] : ['#c0ad8c', '#7a6a7c', '#906a52', '#4b6070', '#d9cfb4'];
        const kinds = only ? [only] : military ? ['m1'] : winter ? ['coat-man', 'headscarf-woman', 'coat-woman'] : ['hanbok-woman', 'hanbok-man', 'coat-man', 'headscarf-woman'];
        return Array.from({ length: count }, (_, i) => ({
            kind: kinds[Math.floor(rand() * kinds.length)], position: [(rand() - .5) * spread, 0, -i * .92] as const, size: .95 + rand() * .1,
            facing: (rand() - .5) * .2, tint: coats[Math.floor(rand() * coats.length)], clip: gaitFor(speed * 1.2, military).clip, phase: rand() * 5,
        }));
    }, [count, military, seed, spread, winter, speed, only]);
    const drive = useCallback((live: Live[], time: number) => {
        const length = Math.max(members.length, 9) * .92;
        live.forEach((p, i) => { p.z = -length + (time * speed + length - i * .92) % length; });
    }, [members, speed]);
    return <group position={at} rotation={[0, heading, 0]}><Crowd members={members} metre={metre} drive={drive} /></group>;
}
