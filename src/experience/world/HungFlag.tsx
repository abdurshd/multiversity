import { useEffect, useMemo } from 'react';
import { DoubleSide, PlaneGeometry } from 'three';
import type { Vec3 } from '../types';
import { flagTexture, type FlagKind } from './civilwar';

/** A flag on a stand in a room, where no wind reaches it: the free end has dropped, and the cloth falls beside the pole in deep pleats. */
export function HungFlag({ at, turn = 0, kind, height, long = height * .52 }: { at: Vec3; turn?: number; kind: FlagKind; height: number; long?: number }) {
    const cloth = useMemo(() => {
        const g = new PlaneGeometry(1, 1, 60, 16), p = g.attributes.position, tall = long * .6;
        for (let i = 0; i < p.count; i++) {
            const u = p.getX(i) + .5, v = .5 - p.getY(i), out = u ** .8, pleat = Math.sin(u * 25 + v * .9) * (.35 + .65 * u);
            p.setXYZ(i, long * (.3 * out + .025 * Math.sin(u * 50)) * (1 - .22 * v), -v * tall - long * .66 * u ** 1.15, long * .055 * pleat * (.6 + .4 * v));
        }
        g.computeVertexNormals();
        return g;
    }, [long]);
    useEffect(() => () => cloth.dispose(), [cloth]);
    const thick = height * .007;
    return <group position={at} rotation-y={turn}>
        <mesh position={[0, height * .02, 0]} castShadow><cylinderGeometry args={[height * .055, height * .075, height * .04, 28]} /><meshStandardMaterial color="#8d6a34" roughness={.35} metalness={.7} /></mesh>
        <mesh position={[0, height / 2, 0]} castShadow><cylinderGeometry args={[thick, thick * 1.3, height, 14]} /><meshStandardMaterial color="#5a3a24" roughness={.45} /></mesh>
        <mesh position={[0, height * 1.025, 0]} castShadow><coneGeometry args={[thick * 2, height * .05, 12]} /><meshStandardMaterial color="#c79a45" roughness={.3} metalness={.8} /></mesh>
        <mesh geometry={cloth} position={[thick, height * .985, 0]} castShadow receiveShadow><meshStandardMaterial map={flagTexture(kind)} roughness={.7} side={DoubleSide} /></mesh>
    </group>;
}
