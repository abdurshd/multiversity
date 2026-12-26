import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SmokeColumn } from '../Flames';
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
