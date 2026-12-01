import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Batch, type Point } from './scenery';

export function Flyover({ center, radius, height, phase }: { center: Point; radius: number; height: number; phase: number }) {
    const fuselage = useRef<THREE.Group>(null);
    const propeller = useRef<THREE.Group>(null);
    const wing = useMemo(() => {
        const geometry = new THREE.BufferGeometry();
        const root = new THREE.Vector3(0, 0, 0.3);
        const points = [-1, 1].flatMap(side => {
            const crookFront = new THREE.Vector3(side * 2.1, -0.46, 0.31);
            const crookBack = new THREE.Vector3(side * 2.1, -0.43, -1.5);
            const tipFront = new THREE.Vector3(side * 5.5, 0.33, -0.45);
            const tipBack = new THREE.Vector3(side * 5.92, 0.34, -1.46);
            const tail = new THREE.Vector3(0, -0.026, -2.17);
            return [root, crookFront, crookBack, root, crookBack, tail, crookFront, tipFront, tipBack, crookFront, tipBack, crookBack];
        });
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flatMap(p => p.toArray()), 3));
        geometry.computeVertexNormals();
        return geometry;
    }, []);
    useEffect(() => () => wing.dispose(), [wing]);
    useFrame(({ clock }) => {
        const craft = fuselage.current;
        if (!craft) return;
        const t = clock.elapsedTime;
        const a = t * 0.22 + phase;
        craft.position.set(center[0] + Math.cos(a) * radius, center[1] + height + Math.sin(a * 1.37) * 2.3, center[2] + Math.sin(a) * radius * 0.59);
        craft.rotation.set(0.023 * Math.sin(a), Math.atan2(-Math.sin(a), Math.cos(a) * 0.59), -0.23);
        if (propeller.current) propeller.current.rotation.z = t * 22;
    });
    return <group ref={fuselage}>
        <mesh scale={[0.62, 0.62, 3.06]} castShadow>
            <sphereGeometry args={[1, 12, 9]} />
            <meshStandardMaterial color="#566973" roughness={0.7} metalness={0.1} />
        </mesh>
        <mesh geometry={wing} castShadow>
            <meshStandardMaterial color="#526976" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.7, -2.35]} scale={[0.11, 1.06, 0.75]} rotation={[0.24, 0, 0]} castShadow>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color="#64757c" roughness={0.77} />
        </mesh>
        <mesh position={[0, 0.52, 0.19]} scale={[0.32, 0.31, 0.68]}>
            <sphereGeometry args={[1, 10, 7]} />
            <meshStandardMaterial color="#819294" metalness={0.4} roughness={0.35} />
        </mesh>
        <Batch items={[
            { at: [0, 0, -2.52], size: [3.24, 0.13, 0.92], color: '#60717b' },
            { at: [-4.4, 0.12, -0.99], size: [0.71, 0.055, 0.58], color: '#b9bbb0' },
            { at: [4.4, 0.12, -0.99], size: [0.71, 0.055, 0.58], color: '#b9bbb0' },
        ]} />
        <group ref={propeller} position={[0, 0, 2.84]}>
            <Batch items={[
                { at: [0, 0, 0], size: [3.15, 0.125, 0.079], color: '#3e4445' },
                { at: [0, 0, 0], size: [0.125, 3.15, 0.079], color: '#3e4445' },
            ]} />
        </group>
    </group>;
}
