import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { groundNoise } from '../textures';

const grass = new Map<boolean, THREE.Texture>();

function fieldGrain(antietam: boolean) {
    const cached = grass.get(antietam);
    if (cached) return cached;
    const map = groundNoise('#f4efd9', [26, 26], antietam ? 1862 : 1863);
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
    const trunk = useRef<THREE.InstancedMesh>(null);
    const crowns = useRef<THREE.InstancedMesh>(null);
    const { trunks, leaves } = useMemo(() => {
        const random = mulberry32(seed);
        return {
            trunks: trees.map(([x, y, z]) => {
                const h = 3.8 + random() * 3.8;
                return { x, y, z, h, tw: 0.23 + random() * 0.26, lean: (random() - 0.5) * 0.23 };
            }),
            leaves: Array.from({ length: trees.length * 5 }, () => [random(), random(), random(), random()]),
        };
    }, [trees, seed]);
    const fill = () => {
        const d = new THREE.Object3D();
        const colors = ['#566646', '#526845', '#657653', '#6e7858', '#485d42'].map(c => new THREE.Color(c));
        trunks.forEach(({ x, y, z, h, tw, lean }, i) => {
            d.position.set(x, y + h * 0.48, z);
            d.scale.set(tw, h, tw);
            d.rotation.set(0, 0, lean);
            d.updateMatrix();
            trunk.current?.setMatrixAt(i, d.matrix);
            for (let n = 0; n < 5; n++) {
                const index = i * 5 + n;
                const [a, b, c, r] = leaves[index];
                d.position.set(x + (a - 0.55) * h * 0.8, y + h * (0.78 + b * 0.42), z + (c - 0.5) * h * 0.78);
                d.scale.set((0.22 + r * 0.21) * h, (0.20 + a * 0.30) * h, (0.28 + c * 0.15) * h);
                d.rotation.set(a, r * Math.PI, b * 0.5);
                d.updateMatrix();
                crowns.current?.setMatrixAt(index, d.matrix);
                crowns.current?.setColorAt(index, colors[(i + n) % colors.length]);
            }
        });
        if (trunk.current) {
            trunk.current.instanceMatrix.needsUpdate = true;
            trunk.current.computeBoundingSphere();
        }
        if (crowns.current) {
            crowns.current.instanceMatrix.needsUpdate = true;
            if (crowns.current.instanceColor) crowns.current.instanceColor.needsUpdate = true;
            crowns.current.computeBoundingSphere();
        }
    };
    return <group>
        <instancedMesh ref={m => { trunk.current = m; fill(); }} args={[undefined, undefined, trunks.length]} castShadow>
            <cylinderGeometry args={[0.68, 1.18, 1, 6]} />
            <meshStandardMaterial color="#635041" roughness={1} />
        </instancedMesh>
        <instancedMesh ref={m => { crowns.current = m; fill(); }} args={[undefined, undefined, leaves.length]} castShadow>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial flatShading roughness={1} />
        </instancedMesh>
    </group>;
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

/** Sets the opening pose once, leaving the shared orbit controls in charge afterwards. */
export function FieldOpeningCamera({ id }: { id: string }) {
    const initialized = useRef(false);
    const portrait = useThree(s => s.size.width < s.size.height);
    const attack = id.includes('attack');
    const antietam = id === 'antietam-battle';
    useFrame(({ camera }) => {
        if (initialized.current) return;
        initialized.current = true;
        if (antietam) camera.position.set(portrait ? 18 : -31, portrait ? 84 : 58, portrait ? 89 : 96);
        else if (attack) camera.position.set(portrait ? 12 : -52, portrait ? 87 : 57, portrait ? 87 : 87);
        else camera.position.set(portrait ? 24 : 43, portrait ? 91 : 58, portrait ? 97 : 106);
        camera.lookAt(0, 1.5, 0);
    });
    return null;
}
