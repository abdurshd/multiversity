import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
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
    const { trunks, branches, caps } = useMemo(() => {
        const rand = mulberry32(seed);
        const trunks: Instance[] = [];
        const branches: Instance[] = [];
        const caps: Instance[] = [];
        for (let i = 0; i < count; i++) {
            const [x, z, w, d] = strips[i % strips.length];
            const dx = x + (rand() - 0.5) * w;
            const dz = z + (rand() - 0.5) * d;
            const height = (snow ? 3.5 : 4.2) + rand() * 7;
            const turn = rand() * 6.28;
            trunks.push({ at: [dx, height * 0.35, dz], size: [height * 0.05, height * 0.7, height * 0.055], turn, color: '#504639' });
            for (let level = 0; level < 3; level++) {
                const radius = height * (0.4 - level * 0.077);
                const y = height * (0.43 + level * 0.21);
                const offset = (rand() - 0.5) * height * (snow ? 0.075 : 0.26);
                branches.push({ at: [dx + offset, y, dz], size: [radius, height * 0.5, radius * (0.72 + rand() * 0.35)], turn, color: ['#3c544b', '#53694c', '#657656', '#394c40'][Math.floor(rand() * 4)] });
                if (snow && rand() > 0.18) caps.push({ at: [dx + offset, y + height * 0.095, dz], size: [radius * 0.86, height * 0.37, radius * 0.79], turn, color: ['#bdcbd0', '#e5e8e4', '#9faeb6'][level] });
            }
        }
        return { trunks, branches, caps };
    }, [count, seed, snow, strips]);
    return <>
        <Batch items={trunks} />
        <Batch items={branches} form={snow ? 'conifer' : 'leaf'} shadow />
        {snow && <Batch items={caps} form="conifer" />}
    </>;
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
    const body = useRef<THREE.InstancedMesh>(null);
    const figures = useMemo(() => {
        const rand = mulberry32(seed);
        return Array.from({ length: count }, (_, i) => ({
            x: (rand() - 0.5) * spread, z: -i * 0.92, height: 1.55 + rand() * 0.55,
            coat: (winter ? ['#747e7b', '#a09b7a', '#495250', '#77705c'] : military ? ['#626d43', '#555e42', '#827c57'] : ['#c0ad8c', '#5e5260', '#806352', '#394b55', '#a48962'])[i % (winter ? 4 : military ? 3 : 5)],
            turn: (rand() - 0.5) * 0.5, bag: i % 3 === 1,
        }));
    }, [count, military, seed, spread, winter]);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    useLayoutEffect(() => {
        const mesh = body.current;
        if (!mesh) return;
        const tint = new THREE.Color();
        figures.forEach((person, i) => {
            const colors = [person.coat, '#58483c', '#343632', '#343632', person.bag ? '#a38456' : person.coat, person.coat];
            colors.forEach((color, j) => mesh.setColorAt(i * 6 + j, tint.set(color)));
        });
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }, [figures]);
    useFrame(({ clock }) => {
        const mesh = body.current;
        if (!mesh) return;
        figures.forEach((person, i) => {
            const t = clock.elapsedTime;
            const spacing = figures.length * 0.92;
            const z = figures.length > 9 ? -((Math.abs(person.z) + spacing - (t * speed) % spacing) % spacing) : person.z + Math.sin(t * 0.26) * speed * 7;
            const gait = Math.sin(t * 5.2 + i * 1.7) * speed;
            const h = person.height;
            const pieces: [Point, Point, number][] = [
                [[person.x, h * 0.62, z], [0.48, h * 0.48, 0.29], 0],
                [[person.x, h * 0.96, z + 0.04], [0.26, 0.31, 0.28], 0],
                [[person.x - 0.13, h * 0.23, z + gait * 0.21], [0.17, h * 0.49, 0.17], gait * 0.45],
                [[person.x + 0.13, h * 0.23, z - gait * 0.21], [0.17, h * 0.49, 0.17], -gait * 0.45],
                [[person.x - 0.33, h * 0.64, z - 0.08], [0.19, h * 0.39, 0.26], -gait * 0.32],
                [[person.x + 0.33, h * 0.65, z + 0.06], [0.19, h * 0.39, 0.22], gait * 0.32],
            ];
            pieces.forEach(([position, size, pitch], j) => {
                dummy.position.set(...position);
                dummy.scale.set(...size);
                dummy.rotation.set(pitch, person.turn, 0);
                dummy.updateMatrix();
                mesh.setMatrixAt(i * 6 + j, dummy.matrix);
            });
        });
        mesh.instanceMatrix.needsUpdate = true;
    });
    return <group position={at} rotation={[0, heading, 0]}>
        <instancedMesh ref={body} args={[undefined, undefined, count * 6]} frustumCulled={false} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial roughness={1} />
        </instancedMesh>
    </group>;
}
