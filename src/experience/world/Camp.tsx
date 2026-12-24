import { useEffect, useMemo } from 'react';
import { DoubleSide, InstancedMesh, MeshStandardMaterial, Object3D, type BufferGeometry } from 'three';
import type { Vec3 } from '../types';
import { buildSibley, buildStack, buildWedge } from './shelters';
import { mulberry32 } from './parts';

/** An army camp laid out in company streets: round tents behind, wedge tents along the way, muskets stacked between. */
export function Camp({ at, turn = 0, rows = 3, long = 6, scale = 2, seed = 5, bells = true }: { at: Vec3; turn?: number; rows?: number; long?: number; scale?: number; seed?: number;
    /** The round tents, which came in the 1850s. */
    bells?: boolean;
}) {
    const meshes = useMemo(() => {
        const random = mulberry32(seed), spot = new Object3D();
        const paint = new MeshStandardMaterial({ vertexColors: true, roughness: .96, side: DoubleSide });
        paint.userData.grain = 'none';
        const lay = (shape: BufferGeometry, places: [number, number, number][]) => {
            const mesh = new InstancedMesh(shape, paint, places.length);
            places.forEach(([x, z, facing], i) => {
                spot.position.set(x + (random() - .5) * .35, 0, z + (random() - .5) * .35);
                spot.rotation.set(0, facing + (random() - .5) * .12, 0);
                spot.scale.setScalar(.94 + random() * .1);
                spot.updateMatrix();
                mesh.setMatrixAt(i, spot.matrix);
            });
            mesh.castShadow = mesh.receiveShadow = true;
            mesh.computeBoundingSphere();
            return mesh;
        };
        const line = Array.from({ length: long }, (_, i) => i - (long - 1) / 2), street = Array.from({ length: rows }, (_, r) => r);
        return [
            ...(bells ? [lay(buildSibley(), line.map(i => [i * 8.2, -7, 0]))] : []),
            lay(buildWedge(), street.flatMap(r => line.flatMap((i): [number, number, number][] => [[i * 5.4 - 1.35, r * 8, 0], [i * 5.4 + 1.35, r * 8, 0]]))),
            lay(buildStack(), street.flatMap(r => line.map((i): [number, number, number] => [i * 5.4, r * 8 + 3.6, i]))),
        ];
    }, [rows, long, seed, bells]);
    useEffect(() => () => meshes.forEach(mesh => { mesh.geometry.dispose(); mesh.dispose(); }), [meshes]);
    return <group position={at} rotation={[0, turn, 0]} scale={scale}>{meshes.map(mesh => <primitive key={mesh.uuid} object={mesh} />)}</group>;
}
