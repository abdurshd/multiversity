import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { photographed } from '../../look/photo';
import type { Vec3 } from '../../types';
import { resting } from '../../people/casting';
import { Crowd, type Member } from '../../people/Crowd';
import { mulberry32 } from '../parts';
import { gold, iron, oak, piece, trim, type Person, type Piece } from './sceneData';
import { refold } from '../../look/refold';

type Shape = 'block' | 'round' | 'oval' | 'roof' | 'gable' | 'disk';

const gable = new THREE.Shape()
    .moveTo(-0.5, -0.5)
    .lineTo(0.5, -0.5)
    .lineTo(0, 0.5)
    .closePath();

const geometries = {
    block: new THREE.BoxGeometry(1, 1, 1),
    round: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
    oval: new THREE.IcosahedronGeometry(0.5, 1),
    roof: new THREE.CylinderGeometry(0, Math.SQRT1_2, 1, 4, 1, false, Math.PI / 4),
    gable: new THREE.ExtrudeGeometry(gable, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5),
    disk: new THREE.TorusGeometry(0.44, 0.055, 5, 20),
};

export function Batch({ pieces, shape = 'block', shadows = false }: { pieces: Piece[]; shape?: Shape; shadows?: boolean }) {
    const mesh = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const batch = mesh.current;
        if (!batch) return;
        const transform = new THREE.Object3D();
        const color = new THREE.Color();
        pieces.forEach(({ at, size, rotate, color: shade }, i) => {
            transform.position.set(...at);
            transform.scale.set(...size);
            transform.rotation.set(...(rotate ?? [0, 0, 0]));
            transform.updateMatrix();
            batch.setMatrixAt(i, transform.matrix);
            batch.setColorAt(i, color.set(shade));
        });
        batch.instanceMatrix.needsUpdate = true;
        if (batch.instanceColor) batch.instanceColor.needsUpdate = true;
        batch.computeBoundingSphere();
    }, [pieces]);
    if (!pieces.length) return null;
    return (
        <instancedMesh ref={mesh} args={[geometries[shape], undefined, pieces.length]} castShadow={shadows} receiveShadow>
            <meshStandardMaterial roughness={0.85} flatShading={shape === 'oval'} />
        </instancedMesh>
    );
}

export function Block({ at, size, color, rotate }: Piece) {
    return (
        <mesh position={at} scale={size} rotation={rotate} geometry={geometries.block} castShadow receiveShadow>
            <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
    );
}

export function Beam({ from, to, width, color }: { from: Vec3; to: Vec3; width: number; color: string }) {
    const start = new THREE.Vector3(...from);
    const delta = new THREE.Vector3(...to).sub(start);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.clone().normalize());
    return (
        <mesh position={start.addScaledVector(delta, 0.5)} quaternion={quaternion} scale={[width, delta.length(), width]} geometry={geometries.block}>
            <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
    );
}

type SurfaceStyle = 'cobbles' | 'limestone' | 'dirt';
const surfaces = new Map<string, THREE.Texture>();
const PRINT = { cobbles: ['setts', '#85796a'], limestone: ['blocks', '#978b7b'], dirt: ['dirt', '#7f7466'] } as const;

function surfaceTexture(style: SurfaceStyle, repeat: [number, number]) {
    const key = [style, ...repeat].join('/');
    const cached = surfaces.get(key);
    if (cached) return cached;
    const photo = photographed(PRINT[style][0], PRINT[style][1], repeat);
    if (photo) {
        surfaces.set(key, photo);
        return photo;
    }
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const random = mulberry32(112);
    ctx.fillStyle = '#7a7063';
    ctx.fillRect(0, 0, 256, 256);
    if (style === 'cobbles' || style === 'limestone') {
        const mortar = style === 'limestone' ? 2 : 3;
        const width = style === 'limestone' ? 64 : 32;
        for (let row = 0; row < 16; row++) {
            for (let x = -width; x < 256; x += width) {
                const shade = (style === 'limestone' ? 55 : 47) + random() * 14;
                ctx.fillStyle = `hsl(32 14% ${shade}%)`;
                const left = x + (row % 2) * width / 2;
                ctx.beginPath();
                ctx.roundRect(left, row * 16, width - mortar, 16 - mortar, mortar);
                ctx.fill();
            }
        }
    }
    for (let i = 0; i < 4200; i++) {
        const x = random() * 256;
        const y = random() * 256;
        const long = 1 + random() * 2;
        ctx.fillStyle = random() < 0.56 ? '#1e211f24' : '#efe4ca29';
        ctx.fillRect(x, y, long, 1.3);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat);
    texture.anisotropy = 4;
    surfaces.set(key, texture);
    return texture;
}

export function Surface({ at, size, color, style, repeat, wet = false }: {
    at: Vec3; size: [number, number]; color: string; style: SurfaceStyle; repeat: [number, number]; wet?: boolean;
}) {
    return (
        <mesh position={at} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={size} />
            <meshStandardMaterial map={surfaceTexture(style, repeat)} color={color} roughness={wet ? 0.42 : 0.98} metalness={wet ? 0.12 : 0} />
        </mesh>
    );
}

export function Wall({ at, size, color, courses = [2, 2] }: { at: Vec3; size: Vec3; color: string; courses?: [number, number] }) {
    return (
        <mesh position={at} castShadow receiveShadow>
            <boxGeometry args={size} />
            <meshStandardMaterial map={surfaceTexture('limestone', courses)} color={color} roughness={0.95} />
        </mesh>
    );
}

export function Arch({ radius, spring, width, depth, color = trim, count = 15 }: {
    radius: number; spring: number; width: number; depth: number; color?: string; count?: number;
}) {
    const blocks = Array.from({ length: count }, (_, i) => {
        const a = (i + 0.5) * Math.PI / count;
        const r = radius + width * 0.5;
        return piece([Math.cos(a) * r, spring + Math.sin(a) * r, 0], [width, Math.PI * r / count * 0.97, depth], i === (count - 1) / 2 ? '#e0c5a3' : color, [0, 0, a]);
    });
    return <Batch pieces={blocks} shadows />;
}

export function Standard({ at, colors, height = 8, turned = 0, royal = false }: {
    at: Vec3; colors: string[]; height?: number; turned?: number; royal?: boolean;
}) {
    const colorsKey = colors.join(',');
    const cloth = useMemo(() => {
        const palette = colorsKey.split(',');
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 96;
        const ctx = canvas.getContext('2d')!;
        palette.forEach((color, i) => {
            ctx.fillStyle = color;
            ctx.fillRect(i * 128 / palette.length, 0, 128 / palette.length + 1, 96);
        });
        ctx.strokeStyle = royal ? '#a47129' : '#dbb37a';
        ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, 120, 88);
        if (royal) {
            ctx.fillStyle = '#b38138';
            for (const [x, y] of [[34, 32], [94, 32], [64, 64]]) {
                ctx.beginPath();
                ctx.moveTo(x, y - 11);
                ctx.bezierCurveTo(x + 8, y - 3, x + 2, y + 1, x + 2, y + 4);
                ctx.bezierCurveTo(x + 9, y - 7, x + 16, y + 1, x + 6, y + 4);
                ctx.lineTo(x + 2, y + 7);
                ctx.lineTo(x, y + 11);
                ctx.lineTo(x - 2, y + 7);
                ctx.lineTo(x - 6, y + 4);
                ctx.bezierCurveTo(x - 16, y + 1, x - 9, y - 7, x - 2, y + 4);
                ctx.bezierCurveTo(x - 2, y + 1, x - 8, y - 3, x, y - 11);
                ctx.fill();
            }
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }, [colorsKey, royal]);
    useEffect(() => () => cloth.dispose(), [cloth]);
    const flag = useRef<THREE.PlaneGeometry>(null);
    // The outer edge leads the wave and the cloth stays fixed to its pole.
    useFrame(({ clock }) => {
        const position = flag.current?.attributes.position;
        if (!position) return;
        const width = height * 0.55;
        for (let i = 0; i < position.count; i++) {
            const x = position.getX(i);
            const u = x / width + 0.5;
            position.setZ(i, u * width * 0.11 * Math.sin(u * 8 - clock.elapsedTime * 3 + at[0] * 0.1));
        }
        position.needsUpdate = true;
        if (flag.current) refold(flag.current);
    });
    return (
        <group position={at} rotation={[0, turned, 0]}>
            <Batch shape="round" pieces={[piece([0, height / 2, 0], [0.18, height, 0.18], oak)]} />
            <Batch shape="oval" pieces={[piece([0, height, 0], [0.38, 0.48, 0.38], gold)]} />
            <mesh position={[height * 0.275, height * 0.8, 0]}>
                <planeGeometry ref={flag} args={[height * 0.55, height * 0.34, 8, 3]} />
                <meshStandardMaterial map={cloth} side={THREE.DoubleSide} roughness={0.91} />
            </mesh>
        </group>
    );
}


/** Units to the metre for everyone out of doors: close to the named figures, so that nobody is a giant. */
const TOWN_METRE = 1.72;

export function People({ people, walking = false }: { people: Person[]; walking?: boolean }) {
    const members = people.map(({ at, angle, coat, scale = 1, hat = 'bicorne', gesture }, i): Member => {
        const kind = gesture === 'guard' ? 'guard-1793' : hat === 'bonnet' ? 'colonial-woman' : hat === 'cap' ? (i % 2 ? 'sansculotte' : 'colonial-worker') : 'colonial-man';
        return {
            kind, position: at, facing: angle, size: scale, tint: coat, phase: (i * 2.7) % 9,
            clip: walking ? 'walk' : gesture === 'raise' && kind !== 'colonial-woman' ? 'cheer' : gesture === 'point' ? 'present' : resting(i + people.length, gesture === 'guard'),
        };
    });
    return <Crowd members={members} metre={TOWN_METRE} />;
}

export function Torch({ at, height = 3, power = 0 }: { at: Vec3; height?: number; power?: number }) {
    const flame = useRef<THREE.Mesh>(null);
    const light = useRef<THREE.PointLight>(null);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime * 8 + at[0];
        if (light.current) light.current.intensity = power * (1 + Math.sin(t) * 0.14 + Math.sin(t * 1.58) * 0.09);
        if (flame.current) flame.current.scale.y = 0.7 + Math.sin(t) * 0.13;
    });
    return (
        <group position={at}>
            <Batch shape="round" pieces={[
                piece([0, height / 2, 0], [0.13, height, 0.13], oak),
                piece([0, height, 0], [0.37, 0.27, 0.37], iron),
            ]} />
            <mesh ref={flame} position={[0, height + 0.32, 0]}>
                <coneGeometry args={[0.21, 0.85, 7]} />
                <meshBasicMaterial color="#ffd196" />
            </mesh>
            {!!power && <pointLight ref={light} position={[0, height + 0.7, 0]} color="#ffac64" intensity={power} distance={22} decay={2} />}
        </group>
    );
}
