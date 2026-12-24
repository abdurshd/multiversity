import { useMemo } from 'react';
import type { ClipName } from '../people/clips';
import { Person } from '../people/Person';
import { softSprite } from './textures';

const wardrobe = {
    emir: 'timur',
    prince: 'shahrukh',
    scholar: 'local-samarkand-day',
    boy: 'ulugh-boy',
    rider: 'pir-muhammad',
} as const;
const gestures: Record<Gesture, ClipName> = { command: 'present', listen: 'listen', read: 'think', rest: 'breathe' };
type Outfit = keyof typeof wardrobe;
type Gesture = 'command' | 'listen' | 'read' | 'rest';
type V3 = [number, number, number];

/** Timur, his heirs and the scribe, in the emir's own scenes. About 1.8 units tall at scale 1. */
export function TimurFigure({
    outfit,
    gesture,
    position,
    facing = 0,
    scale = 1,
    recline = false,
}: {
    outfit: Outfit;
    gesture: Gesture;
    position: V3;
    facing?: number;
    scale?: number;
    recline?: boolean;
}) {
    const phase = useMemo(() => Math.abs(position[0] * 3.7 + position[2] * 1.9) % 8, [position]);
    return (
        <group position={position} rotation-y={facing} scale={scale}>
            {!recline && (
                <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} renderOrder={1}>
                    <planeGeometry args={[1.4, 1.2]} />
                    <meshBasicMaterial map={softSprite()} color="#1d1419" transparent opacity={0.55} depthWrite={false} />
                </mesh>
            )}
            <group rotation-x={recline ? -Math.PI * 0.45 : 0}>
                <Person model={recline ? 'timur-abed' : wardrobe[outfit]} metre={1.03} clip={recline ? 'breathe' : gestures[gesture]} phase={phase} watch={!recline} />
            </group>
        </group>
    );
}
