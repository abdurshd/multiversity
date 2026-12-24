import { useEffect, useMemo } from 'react';
import { DoubleSide, FrontSide, MeshStandardMaterial, type BufferGeometry } from 'three';
import type { Vec3 } from '../types';

/** A finished model, painted by its own vertices. */
export function Model({ build, position, rotation, scale = 1, roughness = .62, metalness = .22, grain = 'metal', both = false }: {
    build: () => BufferGeometry; position?: Vec3; rotation?: Vec3; scale?: number; roughness?: number; metalness?: number; grain?: 'metal' | 'none';
    /** Draws the back of thin cloth too. */
    both?: boolean;
}) {
    const [shape, paint] = useMemo(() => {
        const material = new MeshStandardMaterial({ vertexColors: true, roughness, metalness, side: both ? DoubleSide : FrontSide });
        material.userData.grain = grain;
        return [build(), material] as const;
    }, [build, roughness, metalness, grain, both]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    return <mesh geometry={shape} material={paint} position={position} rotation={rotation} scale={scale} castShadow receiveShadow />;
}
