/* Lamps that stay where they are. Only three of them are lights: they go to the lamps that are nearest. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, type Group, type PointLight } from 'three';
import { softSprite } from '../world/textures';
import { useStage } from './stage';

export interface Lamp { at: [number, number, number]; colour?: string; power?: number; /** Half the width of its pool on the ground, in metres. */ pool?: number; flicker?: boolean }

export function LampLight({ lamps, most = 3, reach = 13 }: { lamps: Lamp[]; most?: number; reach?: number }) {
    const { night } = useStage(), m = night.course.metre, lights = useRef<Group>(null), order = useMemo(() => lamps.map((_, i) => i), [lamps]);
    useFrame(({ clock }) => {
        const { x, z } = night.me, far = (i: number) => Math.hypot(lamps[i].at[0] - x, lamps[i].at[2] - z);
        order.sort((a, b) => far(a) - far(b));
        // a lamp far down the street gives way without being missed
        const edge = order.length > most ? far(order[most]) : Infinity;
        lights.current?.children.forEach((child, n) => {
            const light = child as PointLight, i = order[n];
            if (i === undefined) { light.intensity = 0; return; }
            const { at, colour = '#ffc47c', power = 26, flicker } = lamps[i], t = clock.elapsedTime * 9 + i;
            light.position.set(...at); light.color.set(colour);
            light.intensity = power * m ** 1.6 * MathUtils.clamp((edge - far(i)) / 4, 0, 1) * (flicker ? 1 + Math.sin(t) * .1 + Math.sin(t * 2.7) * .07 : 1);
        });
    });
    return <>
        <group ref={lights}>{Array.from({ length: most }, (_, i) => <pointLight key={i} distance={reach * m} decay={1.6} />)}</group>
        {lamps.map(({ at: [x, , z], pool, colour = '#ffc47c' }, i) => pool && <mesh key={i} position={[x, .035, z]} rotation-x={-Math.PI / 2}><planeGeometry args={[pool * 2.6, pool * 2.6]} /><meshBasicMaterial map={softSprite()} color={colour} transparent opacity={.2} depthWrite={false} toneMapped={false} /></mesh>)}
    </>;
}
