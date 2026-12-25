/* Where a figure's hands are at every moment of a motion, so that a broom or a ladder can lie in them. */
import { Matrix4, SkinnedMesh, Vector3 } from 'three';
import type { ClipName } from '../../people/clips';
import { bakeFigure, boneName, type Figure } from './figureBake';

export interface Hands { /** Left and right hand, six numbers a frame, in metres for a figure of natural height. */ at: Float32Array; frames: number; fps: number; loop: boolean }

export function handsOf(figure: Figure, clip: ClipName): Hands | null {
    const bake = bakeFigure(figure, [clip]), row = bake.clips[clip];
    let mesh: SkinnedMesh | undefined;
    figure.scene.traverse(node => { if (node instanceof SkinnedMesh && (!mesh || node.geometry.attributes.position.count > mesh.geometry.attributes.position.count)) mesh = node; });
    if (!row || !mesh) return null;
    const { bones, boneInverses } = mesh.skeleton, data = bake.texture.image.data as unknown as Float32Array, wide = bones.length * 3;
    const at = new Float32Array(row[1] * 6), home = new Vector3(), undo = new Matrix4().copy(mesh.bindMatrix).invert(), m = new Matrix4();
    ['Bip01 L Hand', 'Bip01 R Hand'].forEach((name, side) => {
        const b = bones.findIndex(bone => bone.name === boneName(name) || bone.name === name);
        if (b < 0) return;
        home.setFromMatrixPosition(m.copy(boneInverses[b]).invert()).applyMatrix4(undo);
        for (let f = 0; f < row[1]; f++) {
            const o = ((row[0] + f) * wide + b * 3) * 4;
            for (let r = 0; r < 3; r++) at[f * 6 + side * 3 + r] = data[o + r * 4] * home.x + data[o + r * 4 + 1] * home.y + data[o + r * 4 + 2] * home.z + data[o + r * 4 + 3];
        }
    });
    return { at, frames: row[1], fps: Math.abs(row[2]), loop: row[2] > 0 };
}
