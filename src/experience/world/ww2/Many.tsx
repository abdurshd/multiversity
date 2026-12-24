import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../../types';

export interface Placed { at: Vec3; size?: number; turn?: number; lean?: Vec3; tint?: string }

/** Many copies of one painted model in a single draw. */
export function Many({ build, items, shadow = true, grain = 'none', roughness = .92, metalness = 0, both = false }: {
    build: () => THREE.BufferGeometry; items: Placed[]; shadow?: boolean; grain?: 'none' | 'metal'; roughness?: number; metalness?: number; both?: boolean;
}) {
    const mesh = useMemo(() => {
        const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness, side: both ? THREE.DoubleSide : THREE.FrontSide });
        material.userData.grain = grain;
        const out = new THREE.InstancedMesh(build(), material, items.length), spot = new THREE.Object3D(), colour = new THREE.Color();
        spot.rotation.order = 'YXZ';
        items.forEach(({ at, size = 1, turn = 0, lean, tint = '#ffffff' }, i) => {
            spot.position.set(...at);
            spot.rotation.set(lean?.[0] ?? 0, turn, lean?.[2] ?? 0);
            spot.scale.setScalar(size);
            spot.updateMatrix();
            out.setMatrixAt(i, spot.matrix);
            out.setColorAt(i, colour.set(tint));
        });
        out.castShadow = shadow;
        out.receiveShadow = true;
        out.computeBoundingSphere();
        return out;
    }, [build, items, shadow, grain, roughness, metalness, both]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); mesh.dispose(); }, [mesh]);
    return <primitive object={mesh} />;
}
