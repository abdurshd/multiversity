/* eslint-disable react-refresh/only-export-components */
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../../types';

const shapes = {
    box: new THREE.BoxGeometry(),
    canvasOpening: new THREE.ShapeGeometry(new THREE.Shape([
        new THREE.Vector2(-0.5, -0.5), new THREE.Vector2(0.5, -0.5), new THREE.Vector2(0, 0.5),
    ])),
    oval: new THREE.SphereGeometry(0.5, 12, 8),
    stone: new THREE.IcosahedronGeometry(0.5, 1),
    post: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
    cone: new THREE.ConeGeometry(0.5, 1, 10),
    arch: new THREE.TorusGeometry(0.4, 0.1, 6, 20, Math.PI),
    ring: new THREE.TorusGeometry(0.41, 0.09, 8, 32),
    wedge: new THREE.CylinderGeometry(0, Math.SQRT1_2, 1, 4, 1, false, Math.PI / 4),
};

type Shape = keyof typeof shapes;

export interface Piece {
    shape: Shape;
    at: Vec3;
    size: Vec3;
    color: string;
    rotate?: Vec3;
}
export const piece = (shape: Shape, at: Vec3, size: Vec3, color: string, rotate?: Vec3): Piece =>
    ({ shape, at, size, color, rotate });
export const box = (at: Vec3, size: Vec3, color: string, rotate?: Vec3) => piece('box', at, size, color, rotate);

export function beam(from: Vec3, to: Vec3, width: number, color: string, shape: 'box' | 'post' = 'post'): Piece {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const orient = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    const { x, y, z } = new THREE.Euler().setFromQuaternion(orient);
    return piece(shape, a.clone().lerp(b, 0.5).toArray(), [width, a.distanceTo(b), width], color, [x, y, z]);
}

function Batch({ shape, pieces, shadow }: { shape: Shape; pieces: Piece[]; shadow: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const dummy = new THREE.Object3D();
        const color = new THREE.Color();
        pieces.forEach(({ at, size, color: tint, rotate }, index) => {
            dummy.position.set(...at);
            dummy.scale.set(...size);
            dummy.rotation.set(...(rotate ?? [0, 0, 0]));
            dummy.updateMatrix();
            mesh.setMatrixAt(index, dummy.matrix);
            mesh.setColorAt(index, color.set(tint));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [pieces]);
    return (
        <instancedMesh ref={ref} args={[shapes[shape], undefined, pieces.length]} castShadow={shadow} receiveShadow={shadow}>
            <meshStandardMaterial roughness={0.86} />
        </instancedMesh>
    );
}

/** Combine repeatable scenery by geometry and tint each instance independently. */
export function Scenery({ pieces, shadow = false }: { pieces: Piece[]; shadow?: boolean }) {
    const batches = useMemo(() => {
        const grouped = new Map<Shape, Piece[]>();
        for (const item of pieces) {
            const batch = grouped.get(item.shape);
            if (batch) batch.push(item);
            else grouped.set(item.shape, [item]);
        }
        return [...grouped];
    }, [pieces]);
    return <>{batches.map(([shape, items]) => <Batch key={shape} shape={shape} pieces={items} shadow={shadow} />)}</>;
}

export function place(pieces: Piece[], position: Vec3, yaw: number, scale = 1): Piece[] {
    const transformation = new THREE.Matrix4().compose(
        new THREE.Vector3(...position),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
        new THREE.Vector3(scale, scale, scale),
    );
    return pieces.map(({ shape, at, size, color, rotate }) => {
        const point = new THREE.Vector3(...at).applyMatrix4(transformation);
        const orientation = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rotate ?? [0, 0, 0])));
        orientation.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
        const { x, y, z } = new THREE.Euler().setFromQuaternion(orientation);
        return piece(shape, point.toArray(), [size[0] * scale, size[1] * scale, size[2] * scale], color, [x, y, z]);
    });
}
