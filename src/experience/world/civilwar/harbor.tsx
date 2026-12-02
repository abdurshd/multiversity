import { useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { Blocks, type Block } from './details';

function Sail({ position, width, height }: { position: Vec3; width: number; height: number }) {
    const geometry = useMemo(() => {
        const mesh = new THREE.PlaneGeometry(width, height, 12, 8);
        const vertex = mesh.attributes.position;
        for (let i = 0; i < vertex.count; i++) {
            const x = vertex.getX(i) / width;
            const y = vertex.getY(i) / height;
            vertex.setZ(i, (1 - 4 * x * x) * (0.55 - y * 0.52) - Math.cos(x * 25) * 0.037);
            vertex.setX(i, vertex.getX(i) * (0.93 + y * 0.14));
        }
        mesh.computeVertexNormals();
        return mesh;
    }, [width, height]);
    return <mesh geometry={geometry} position={position}>
        <meshStandardMaterial color="#d5bea0" roughness={1} side={THREE.DoubleSide} />
    </mesh>;
}

export function ReliefVessel({ position, yaw, flag }: { position: Vec3; yaw: number; flag: THREE.Texture }) {
    const hull = useMemo(() => {
        const g = new THREE.BoxGeometry(1, 2.25, 1, 4, 3, 28);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const y = p.getY(i);
            const z = p.getZ(i);
            const beam = Math.sqrt(Math.max(0.036, 1 - (Math.abs(z) * 2) ** 3.1));
            p.setXYZ(i, p.getX(i) * (4.7 + y * 0.73) * beam, y + 1.08 + Math.abs(z) ** 3 * 3.2, 24.3 * z);
        }
        g.computeVertexNormals();
        return g;
    }, []);
    return <group position={position} rotation={[0, yaw, 0]}>
        <mesh geometry={hull} castShadow>
            <meshStandardMaterial color="#342d2c" roughness={0.81} />
        </mesh>
        <Blocks pieces={[
            { position: [0, 2.35, 1.1], size: [3.6, 0.34, 16.6], color: '#987b5e' },
            { position: [0, 3.03, 3.3], size: [3.26, 1.43, 5.2], color: '#a5947b' },
            { position: [0, 3.80, 3.3], size: [3.5, 0.21, 5.55], color: '#614c40' },
            { position: [0, 0.33, 12.1], size: [0.13, 1.1, 1.63], color: '#453835' },
            ...[-1, 1].flatMap(side => Array.from({ length: 9 }, (_, i): Block => ({
                position: [side * (2.18 - ((i - 4) / 4) ** 2 * 0.42), 2.29, -8 + i * 2],
                size: [0.13, 0.48, 1.9], color: '#ac8d6a',
            }))),
            ...[-5.4, 5.9].map((z): Block => ({position: [0, 7.40, z], size: [0.22, 11.3, 0.22], color: '#6c5447'})),
            ...[-5.4, 5.9].map((z): Block => ({position: [0, 10.66, z], size: [6.35, 0.15, 0.15], color: '#665448'})),
        ]} />
        <mesh position={[0, 4.35, -0.5]}>
            <cylinderGeometry args={[0.35, 0.49, 3.6, 12]} />
            <meshStandardMaterial color="#3d3433" roughness={0.72} metalness={0.23} />
        </mesh>
        <mesh position={[0, 6.17, -0.5]}>
            <cylinderGeometry args={[0.43, 0.4, 0.15, 12]} />
            <meshStandardMaterial color="#a48968" roughness={0.68} />
        </mesh>
        {[-1, 1].map(side => <mesh key={side} position={[side * 2.4, 1.34, 0.35]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[2.04, 2.04, 0.73, 24, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#785b49" roughness={0.9} />
        </mesh>)}
        <Sail position={[0, 8.95, -5.45]} width={6.22} height={3.25} />
        <Sail position={[0, 8.97, 5.85]} width={5.6} height={3.15} />
        <mesh position={[0.8, 12.7, -5.4]}>
            <planeGeometry args={[1.8, 0.93]} />
            <meshStandardMaterial map={flag} roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
    </group>;
}
