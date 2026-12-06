import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { civilTexture, signTexture } from './textures';

export interface Block {
    position: Vec3;
    size: Vec3;
    color: string;
    yaw?: number;
    pitch?: number;
}

/** Small repeated trim, boards, masonry and props share a draw call. */
export function Blocks({ pieces, roughness = 0.9, shadows = true }: {
    pieces: Block[]; roughness?: number; shadows?: boolean;
}) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const dummy = new THREE.Object3D();
        const color = new THREE.Color();
        pieces.forEach(({ position, size, color: tint, yaw, pitch }, i) => {
            dummy.position.set(...position);
            dummy.scale.set(...size);
            dummy.rotation.set(pitch ?? 0, yaw ?? 0, 0);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
            mesh.setColorAt(i, color.set(tint));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [pieces]);
    return <instancedMesh key={pieces.length} ref={ref} args={[undefined, undefined, pieces.length]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={roughness} />
    </instancedMesh>;
}

export function WindowBay({ glow = false, shutters = false }: { glow?: boolean; shutters?: boolean }) {
    const frame = '#d6c6a8';
    return <group>
        <mesh position={[0, 0, -0.03]}>
            <boxGeometry args={[1.25, 2.1, 0.14]} />
            <meshStandardMaterial color={glow ? '#ffd08b' : '#253139'} emissive={glow ? '#c16625' : '#000000'} emissiveIntensity={0.78} roughness={0.62} />
        </mesh>
        <Blocks pieces={[
            { position: [0, 1.10, 0.1], size: [1.49, 0.15, 0.18], color: frame },
            { position: [0, -1.10, 0.14], size: [1.65, 0.17, 0.29], color: frame },
            ...[-0.64, 0, 0.64].map((x): Block => ({ position: [x, 0, 0.1], size: [x ? 0.13 : 0.06, 2.18, 0.14], color: frame })),
            ...[-0.36, 0.35].map((y): Block => ({ position: [0, y, 0.1], size: [1.28, 0.08, 0.14], color: frame })),
            ...(shutters ? [-0.94, 0.94].map((x): Block => ({ position: [x, 0.02, 0.08], size: [0.37, 2.1, 0.13], color: '#3c5551' })) : []),
        ]} shadows={false} />
    </group>;
}

export function GroundDetail({ width, length, position, yaw = 0, tone = '#a5957b' }: {
    width: number; length: number; position: Vec3; yaw?: number; tone?: string;
}) {
    const texture = useMemo(() => {
        const map = civilTexture('road').clone();
        map.repeat.set(Math.max(1, width / 8), Math.max(1, length / 8));
        return map;
    }, [width, length]);
    useEffect(() => () => texture.dispose(), [texture]);
    return <mesh rotation={[-Math.PI / 2, 0, yaw]} position={position} receiveShadow>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial map={texture} color={tone} roughness={0.98} />
    </mesh>;
}

export function LandmarkSign({ label, position, width, height, reverse = false }: {
    label: string; position: Vec3; width: number; height: number; reverse?: boolean;
}) {
    const texture = useMemo(() => signTexture(label), [label]);
    useEffect(() => () => texture.dispose(), [texture]);
    return <mesh position={position} rotation={[0, reverse ? Math.PI : 0, 0]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.91} />
    </mesh>;
}
