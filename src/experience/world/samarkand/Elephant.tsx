/* The elephants brought back from Delhi, which hauled the marble of the great mosque. */
import { useCallback, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { Vec3 } from '../../types';
import { Model } from '../Model';
import { buildElephant, buildLeg, buildSaddleCloth } from './beast';

const LEGS: [number, number, number][] = [[-.4, .86, 0], [.4, .86, Math.PI], [-.42, -1.02, Math.PI * .5], [.42, -1.02, Math.PI * 1.5]];

/** In metres. `pace` is its speed: a standing animal only shifts its weight. */
export function Elephant({ at = [0, 0, 0], facing = 0, pace = 0, size = 1, cloth = '#8c2f2b', children }: { at?: Vec3; facing?: number; pace?: number; size?: number; cloth?: string; children?: ReactNode }) {
    const body = useRef<Group>(null), legs = useRef<(Group | null)[]>([]);
    const cover = useCallback(() => buildSaddleCloth(cloth), [cloth]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime + at[0] * 1.7, step = t * (pace ? 1.9 * pace / size : .55);
        if (body.current) {
            body.current.position.y = pace ? Math.abs(Math.sin(step)) * .035 : Math.sin(t * .8) * .012;
            body.current.rotation.z = Math.sin(step) * (pace ? .022 : .012);
        }
        legs.current.forEach((leg, i) => { if (leg) leg.rotation.x = pace ? Math.sin(step + LEGS[i][2]) * .3 : i === 1 ? Math.max(0, Math.sin(step)) * .05 : 0; });
    });
    return <group position={at} rotation-y={facing} scale={size}>
        <group ref={body}>
            <Model build={buildElephant} roughness={.94} metalness={0} grain="none" />
            <Model build={cover} roughness={.86} metalness={0} grain="none" both />
            {children}
        </group>
        {LEGS.map(([x, z], i) => <group key={i} ref={g => { legs.current[i] = g; }} position={[x, 1.62, z]}><Model build={buildLeg} roughness={.94} metalness={0} grain="none" /></group>)}
    </group>;
}
