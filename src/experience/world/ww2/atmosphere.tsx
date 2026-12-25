import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SmokeColumn } from '../Flames';
import { mulberry32 } from '../parts';
import type { Vec3 } from '../../types';

export function Plume({ position, height, color = '#413c3b', width = 1, delay = 0 }: {
    position: Vec3; height: number; color?: string; width?: number; delay?: number;
}) {
    const ref = useRef<THREE.Group>(null), age = useRef(0);
    useFrame((_, delta) => {
        age.current += Math.min(delta, .1);
        if (ref.current) ref.current.visible = age.current >= delay;
    });
    return <group ref={ref}><SmokeColumn at={position} height={height} color={color} spread={width * 1.05} count={12} /></group>;
}

export function Rain({ center, span = 95 }: { center: Vec3; span?: number }) {
    const ref = useRef<THREE.LineSegments>(null);
    const { offsets, positions } = useMemo(() => {
        const rand = mulberry32(948);
        return {
            offsets: Array.from({ length: 540 }, () => [rand(), rand(), rand()]),
            positions: new Float32Array(540 * 6),
        };
    }, []);
    useFrame(({ clock }) => {
        const attr = ref.current?.geometry.getAttribute('position');
        if (!attr) return;
        const t = clock.elapsedTime;
        for (const [index, [px, py, pz]] of offsets.entries()) {
            const x = ((px + t * .19) % 1 - .5) * span;
            const y = ((py + t * .55) % 1) * 46;
            const z = (pz - .5) * span;
            attr.setXYZ(index * 2, x, 46 - y, z);
            attr.setXYZ(index * 2 + 1, x + .52, 45 - y, z + .16);
        }
        attr.needsUpdate = true;
    });
    return (
        <lineSegments ref={ref} position={center} frustumCulled={false}>
            <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
            <lineBasicMaterial color="#b3c5d7" transparent opacity={.28} depthWrite={false} />
        </lineSegments>
    );
}
