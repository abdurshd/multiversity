/* Candlelight for the rooms of 1825 and 1826. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, PointLight } from 'three';
import type { Vec3 } from '../../types';
import { softSprite } from '../textures';

/** Live flames at these points, and one flickering light for the whole cluster. */
export function Candles({ at, light, power = 40, reach = 22, size = 1 }: { at: Vec3[]; light?: Vec3; power?: number; reach?: number; size?: number }) {
    const lamp = useRef<PointLight>(null), flames = useRef<Group>(null);
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => {
        if (still) return;
        const t = clock.elapsedTime * 7.4, f = Math.sin(t) * .56 + Math.sin(t * 2.3) * .24;
        if (lamp.current) lamp.current.intensity = power * (1 + f * .07);
        flames.current?.children.forEach((flame, i) => { const g = Math.sin(t * 1.1 + i * 2.1); flame.scale.set(size * (1 - g * .07), size * (1 + g * .13), size * (1 - g * .07)); });
    });
    return <>
        <group ref={flames}>{at.map((spot, i) => <group key={i} position={spot} scale={size}>
            <mesh scale={[.05, .14, .05]}><sphereGeometry args={[1, 9, 7]} /><meshBasicMaterial color="#ffe9b4" toneMapped={false} /></mesh>
            <sprite scale={[.9, .9, 1]}><spriteMaterial map={softSprite()} color="#ff9a3e" transparent opacity={.34} depthWrite={false} toneMapped={false} /></sprite>
        </group>)}</group>
        {light && <pointLight ref={lamp} position={light} color="#ffb067" intensity={power} distance={reach} decay={1.8} />}
    </>;
}
