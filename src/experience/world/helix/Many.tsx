import { useCallback, useEffect, useMemo } from 'react';
import { Color, DoubleSide, FrontSide, MeshBasicMaterial, MeshStandardMaterial, type BufferGeometry, type InstancedMesh } from 'three';
import { poses, type Spot } from './poses';

export type { Spot };

/** The same finished model in many places, as one draw call. `build` and `spots` must not change between renders. */
export function Many({ build, spots, roughness = .55, metalness = .25, grain = 'metal', both = false, shadow = true, glow }: {
    build: () => BufferGeometry; spots: Spot[]; roughness?: number; metalness?: number; grain?: 'metal' | 'none'; both?: boolean; shadow?: boolean;
    /** Shines by itself, this many times as bright as its paint. */
    glow?: number;
}) {
    const [shape, paint] = useMemo(() => {
        const side = both ? DoubleSide : FrontSide;
        const material = glow ? new MeshBasicMaterial({ vertexColors: true, color: new Color().setScalar(glow), toneMapped: false, side }) : new MeshStandardMaterial({ vertexColors: true, roughness, metalness, side });
        material.userData.grain = grain;
        return [build(), material] as const;
    }, [build, roughness, metalness, grain, both, glow]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    const place = useCallback((mesh: InstancedMesh | null) => {
        if (!mesh) return;
        poses(spots).forEach((m, i) => mesh.setMatrixAt(i, m));
        if (spots[0]?.tint) spots.forEach(({ tint = '#ffffff' }, i) => mesh.setColorAt(i, new Color(tint)));
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [spots]);
    return <instancedMesh key={spots.length} ref={place} args={[shape, paint, spots.length]} castShadow={shadow} receiveShadow />;
}
