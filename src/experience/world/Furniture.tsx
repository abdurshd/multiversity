import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { InstancedMesh, MeshStandardMaterial, Object3D } from 'three';
import type { Vec3 } from '../types';
import { buildChair, buildTable, type Legs, type Seat } from './joinery';
import { Model } from './Model';

export interface Place { at: Vec3; turn?: number }

/** A set of matching chairs. `scale` is the scene's units per metre. */
export function Chairs({ style, cloth, frame = '#4b3022', scale, places }: { style: Seat; cloth: string; frame?: string; scale: number; places: Place[] }) {
    const ref = useRef<InstancedMesh>(null);
    const [shape, paint] = useMemo(() => {
        const material = new MeshStandardMaterial({ vertexColors: true, roughness: style === 'leather' ? .48 : .72 });
        material.userData.grain = 'none';
        return [buildChair(style, cloth, frame), material] as const;
    }, [style, cloth, frame]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const spot = new Object3D();
        places.forEach(({ at, turn = 0 }, i) => {
            spot.position.set(...at); spot.rotation.set(0, turn, 0); spot.scale.setScalar(scale); spot.updateMatrix();
            mesh.setMatrixAt(i, spot.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [places, scale, shape]);
    return <instancedMesh key={places.length} ref={ref} args={[shape, paint, places.length]} castShadow receiveShadow />;
}

/** A table given in scene units; the legs and mouldings keep their real proportions. */
export function Table({ at, turn = 0, long, deep, high, legs = 'turned', wood = '#5a3a28', inset, scale }: {
    at: Vec3; turn?: number; long: number; deep: number; high: number; legs?: Legs; wood?: string; inset?: string; scale: number;
}) {
    const build = useCallback(() => buildTable(long / scale, deep / scale, legs, wood, inset, high / scale), [long, deep, high, legs, wood, inset, scale]);
    return <Model build={build} position={at} rotation={[0, turn, 0]} scale={scale} roughness={.42} metalness={0} grain="none" />;
}
