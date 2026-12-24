import { type Matrix4, Object3D } from 'three';
import type { Vec3 } from '../../types';

export interface Spot { at: Vec3; turn?: number; size?: number | Vec3; tint?: string }

/** Where each copy of a model stands, as matrices. */
export function poses(spots: Spot[]): Matrix4[] {
    const o = new Object3D();
    return spots.map(({ at, turn = 0, size = 1 }) => {
        o.position.set(...at);
        o.rotation.set(0, turn, 0);
        if (typeof size === 'number') o.scale.setScalar(size); else o.scale.set(...size);
        o.updateMatrix();
        return o.matrix.clone();
    });
}
