import { useMemo } from 'react';
import * as THREE from 'three';
import { Wood, type Planted } from '../../look/Wood';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { groundNoise } from '../textures';

const grass = new Map<boolean, THREE.Texture>();

function fieldGrain(antietam: boolean) {
    const cached = grass.get(antietam);
    if (cached) return cached;
    const map = groundNoise('#e8eadc', [52, 52], antietam ? 1862 : 1863, 'grass');
    grass.set(antietam, map);
    return map;
}
import { Blocks, type Block } from './details';
import { civilTexture } from './textures';

export function FieldSurface({ antietam = false }: { antietam?: boolean }) {
    const geometry = useMemo(() => {
        const g = new THREE.PlaneGeometry(420, 416, 65, 64).rotateX(-Math.PI / 2);
        const p = g.attributes.position;
        const colors = new Float32Array(p.count * 3);
        const base = new THREE.Color(antietam ? '#838a55' : '#8a9466');
        const dry = new THREE.Color(antietam ? '#a89968' : '#a79a70');
        const c = new THREE.Color();
        const random = mulberry32(42);
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), z = p.getZ(i);
            const weave = Math.sin(x * 0.050 + z * 0.024) * Math.sin(z * 0.037);
            const field = Math.max(0, 1 - Math.abs(z + x * 0.22 + 12) / 55);
            c.copy(base).lerp(dry, Math.min(1, 0.30 + weave * 0.30 + field * 0.22 + random() * 0.11));
            c.multiplyScalar(0.87 + random() * 0.15).toArray(colors, i * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return g;
    }, [antietam]);
    return <mesh geometry={geometry} position-y={0.024} receiveShadow>
        <meshStandardMaterial vertexColors map={fieldGrain(antietam)} roughness={0.99} />
    </mesh>;
}

export function Orchard({ trees, seed = 38 }: { trees: Vec3[]; seed?: number }) {
    const planted = useMemo(() => {
        const random = mulberry32(seed);
        return trees.map((at): Planted => ({ at, tall: 7 + random() * 5, species: random() < .75 ? 'oak' : 'linden', girth: 1.1 }));
    }, [trees, seed]);
    return <Wood trees={planted} far={trees.length > 60} shadow />;
}

function creekX(z: number) {
    return 91 + Math.sin((z - 18) * 0.025) * 10 + Math.sin((z - 18) * 0.048) * 3.8;
}

export function AntietamCreek() {
    const ribbon = useMemo(() => {
        const g = new THREE.PlaneGeometry(2, 490, 2, 92).rotateX(-Math.PI / 2);
        const p = g.attributes.position;
        const colors = new Float32Array(p.count * 3);
        const edge = new THREE.Color('#88a096');
        const deep = new THREE.Color('#547780');
        for (let i = 0; i < p.count; i++) {
            const z = p.getZ(i);
            const side = p.getX(i);
            p.setX(i, creekX(z) + side * (9 + Math.sin(z * 0.13) * 0.7));
            (side === 0 ? deep : edge).toArray(colors, i * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        g.computeVertexNormals();
        return g;
    }, []);
    const stones = useMemo(() => {
        const random = mulberry32(1862);
        return Array.from({ length: 95 }, (_, i): Block => {
            const z = -180 + i * 3.8 + random() * 6;
            return { position: [creekX(z) + (i % 2 ? -1 : 1) * (8.2 + random() * 2.9), 0.10, z],
                size: [0.38 + random() * 1.5, 0.14 + random() * 0.23, 0.51 + random()], color: i % 2 ? '#a0987e' : '#706d56', yaw: random() * 3 };
        });
    }, []);
    return <group>
        <mesh geometry={ribbon} position-y={0.048}>
            <meshStandardMaterial vertexColors roughness={0.67} bumpMap={civilTexture('water')} bumpScale={0.24} envMapIntensity={0.40} />
        </mesh>
        <Blocks pieces={stones} shadows={false} />
    </group>;
}
