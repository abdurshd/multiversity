import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Crowd } from '../../people/Crowd';
import type { Vec3 } from '../../types';

import { photographed } from '../../look/photo';
import { seeded, type Model, type Part, type Shape } from './model';
import { refold } from '../../look/refold';

const shapes: Shape[] = ['box', 'taper', 'pole', 'head', 'rim', 'light'];

function Batch({ items, shape }: { items: Part[]; shape: Shape }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const part = new THREE.Object3D();
        const color = new THREE.Color();
        items.forEach(({ position, size, rotation, color: tint }, i) => {
            part.position.set(...position);
            part.scale.set(...size);
            part.rotation.set(...rotation);
            part.updateMatrix();
            mesh.setMatrixAt(i, part.matrix);
            mesh.setColorAt(i, color.set(tint));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [items]);

    return <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow={shape !== 'light'} receiveShadow>
        {shape === 'taper' ? <cylinderGeometry args={[.38, .5, 1, 8]} />
            : shape === 'pole' ? <cylinderGeometry args={[.5, .5, 1, 12]} />
            : shape === 'head' ? <sphereGeometry args={[.5, 10, 8]} />
            : shape === 'rim' ? <torusGeometry args={[.43, .065, 6, 16]} />
            : <boxGeometry />}
        {shape === 'light' ? <meshBasicMaterial toneMapped={false} /> : <meshStandardMaterial roughness={.78} />}
    </instancedMesh>;
}

export function Scenery({ model }: { model: Model }) {
    return <>
        {shapes.map((shape) => model[shape].length > 0 && <Batch key={shape} items={model[shape]} shape={shape} />)}
        {model.people.length > 0 && <Crowd members={model.people} metre={.97} />}
    </>;
}

type Finish = 'cobble' | 'brick' | 'wood' | 'plaster';

function surfaceMap(finish: Finish, repeat: [number, number]) {
    const photo = finish === 'cobble' && photographed('setts', '#5a5f60', repeat);
    if (photo) return photo;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    if (!ctx) return texture;
    const rand = seeded(1917);
    ctx.fillStyle = finish === 'wood' ? '#3b2822' : finish === 'brick' ? '#82756a' : finish === 'plaster' ? '#c8b28a' : '#373f42';
    ctx.fillRect(0, 0, 256, 256);
    if (finish === 'wood') {
        for (let y = 0; y < 256; y += 12) {
            const tone = Math.floor(rand() * 20);
            ctx.fillStyle = `rgb(${80 + tone},${53 + tone},${36 + tone})`;
            ctx.fillRect(0, y + 1, 256, 11);
            const x = rand() * 256;
            ctx.fillStyle = '#463125';
            ctx.fillRect(x, y, 1, 12);
            for (let i = 0; i < 13; i++) {
                ctx.fillStyle = rand() > .55 ? '#98735e31' : '#35251d28';
                ctx.fillRect(rand() * 250, y + rand() * 10, 5 + rand() * 60, 1);
            }
        }
    } else if (finish !== 'plaster') {
        const brick = finish === 'brick';
        const height = brick ? 16 : 20;
        const width = brick ? 32 : 26;
        for (let y = 0; y < 256; y += height) {
            for (let x = -(y / height % 2) * width / 2 - width; x < 256; x += width) {
                const tone = Math.floor(rand() * (brick ? 22 : 30));
                const top = y + (brick ? 1 : rand() * 3);
                const left = x + rand() * 2;
                const inset = brick ? 1.5 : 3;
                ctx.fillStyle = brick ? `rgb(${111 + tone},${60 + tone},${46 + tone})`
                    : `rgb(${73 + tone},${78 + tone},${80 + tone})`;
                ctx.beginPath();
                ctx.roundRect(left, top, width - inset, height - inset, brick ? 1 : 4);
                ctx.fill();
                ctx.fillStyle = brick ? '#f4c19421' : '#d0d6cc32';
                ctx.fillRect(left + 4, top + 1, width - 9, 1);
            }
        }
    }
    for (let i = 0; i < 9800; i++) {
        ctx.fillStyle = rand() > .52 ? '#f5e8cf18' : '#3f312c20';
        ctx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 3, 1 + rand() * 2);
    }
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat);
    texture.anisotropy = 4;
    return texture;
}

export function Surface({ position, size, rotation, finish, repeat, tint }: {
    position: Vec3; size: [number, number]; rotation?: Vec3; finish: Finish; repeat: [number, number]; tint?: string;
}) {
    const [u, v] = repeat;
    const map = useMemo(() => surfaceMap(finish, [u, v]), [finish, u, v]);
    useLayoutEffect(() => () => map.dispose(), [map]);
    return <mesh position={position} rotation={rotation} receiveShadow>
        <planeGeometry args={size} />
        <meshStandardMaterial map={map} color={tint} roughness={finish === 'cobble' ? .61 : .86} />
    </mesh>;
}

export function Banner({ position, width, length, outside, animate }: {
    position: Vec3; width: number; length: number; outside?: boolean; animate: boolean;
}) {
    const ref = useRef<THREE.Mesh<THREE.PlaneGeometry>>(null), hung = useRef<THREE.PlaneGeometry>(null);
    useFrame(({ clock }) => {
        if (!ref.current) return;
        const geometry = ref.current.geometry;
        // no wind moves it indoors: it is folded once
        if (hung.current === geometry && !(outside && animate)) return;
        hung.current = geometry;
        const positions = geometry.attributes.position;
        const uv = geometry.attributes.uv;
        const t = animate ? clock.elapsedTime : 0;
        for (let i = 0; i < positions.count; i++) {
            const u = uv.getX(i);
            const v = 1 - uv.getY(i);
            positions.setZ(i, .065 * Math.sin(u * 15 + v * 1.5) + (outside ? .18 * v * Math.sin(t * 1.8 + u * 6 + v * 2) : 0));
        }
        positions.needsUpdate = true;
        refold(geometry);
    });
    return <group position={position}>
        <mesh position={[0, .08, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[.045, .045, width + .35, 8]} />
            <meshStandardMaterial color="#664b39" />
        </mesh>
        <mesh ref={ref} position={[0, -length / 2, 0]} receiveShadow>
            <planeGeometry args={[width, length, 16, 8]} />
            <meshStandardMaterial color="#9b3033" roughness={.97} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -length + .09, .065]}>
            <boxGeometry args={[width, .045, .035]} />
            <meshStandardMaterial color="#c36f55" />
        </mesh>
    </group>;
}

interface ContactArea {
    position: Vec3;
    size: [number, number];
}

/** Baked contact shadow for props and characters on the renderer's light tier. */
export function ContactShadows({ areas }: { areas: ContactArea[] }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const mask = useMemo(() => {
        const data = new Uint8Array(32 * 32 * 4);
        for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
            const radius = Math.hypot((x - 15.5) / 15.5, (y - 15.5) / 15.5);
            data[(y * 32 + x) * 4 + 1] = 255 * (1 - THREE.MathUtils.smoothstep(radius, .12, .99));
        }
        const map = new THREE.DataTexture(data, 32, 32, THREE.RGBAFormat);
        map.minFilter = map.magFilter = THREE.LinearFilter;
        map.needsUpdate = true;
        return map;
    }, []);

    useLayoutEffect(() => () => mask.dispose(), [mask]);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const dummy = new THREE.Object3D();
        dummy.rotation.x = -Math.PI / 2;
        areas.forEach(({ position, size }, i) => {
            dummy.position.set(...position);
            dummy.scale.set(size[0], size[1], 1);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [areas]);

    return <instancedMesh ref={ref} args={[undefined, undefined, areas.length]}>
        <planeGeometry />
        <meshBasicMaterial color="#28211f" alphaMap={mask} opacity={.26} transparent depthWrite={false} />
    </instancedMesh>;
}
