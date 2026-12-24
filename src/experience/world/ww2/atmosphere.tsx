import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import type { Vec3 } from '../../types';

export function Plume({ position, height, color = '#413c3b', width = 1, delay = 0 }: {
    position: Vec3; height: number; color?: string; width?: number; delay?: number;
}) {
    const ref = useRef<THREE.Group>(null);
    const puffs = useMemo(() => {
        const rand = mulberry32(38);
        return Array.from({ length: 12 }, (_, index) => ({
            material: new THREE.SpriteMaterial({
                color, map: softSprite(), transparent: true, depthWrite: false, opacity: 0,
                rotation: rand() * Math.PI,
            }),
            spread: rand() - .5, phase: index / 12,
        }));
    }, [color]);
    useEffect(() => () => { puffs.forEach(({ material }) => material.dispose()); }, [puffs]);
    const age = useRef(0);
    useFrame((_, delta) => {
        age.current += Math.min(delta, 0.1);
        if (!ref.current) return;
        for (const [index, sprite] of ref.current.children.entries()) {
            const { material, spread, phase } = puffs[index];
            const life = (phase + age.current * .16) % 1;
            const scale = height * (.11 + life * .42) * width;
            sprite.position.set(height * (life * life * .7 + spread * life * .27), life * height, spread * life * height * .46);
            sprite.scale.set(scale, scale * .85, 1);
            material.opacity = age.current < delay ? 0 : Math.min(1, life * 9) * Math.pow(1 - life, .8) * .66;
        }
    });
    return <group ref={ref} position={position}>{puffs.map(({ material, phase }) => <sprite key={phase} material={material} />)}</group>;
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
