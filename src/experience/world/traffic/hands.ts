/* Where a figure's hands are at every moment of a motion, so that a broom or a ladder can lie in them. */
import { Matrix4, SkinnedMesh, Vector3 } from 'three';
import type { ClipName } from '../../people/clips';
import { bakeFigure, boneName, type Figure } from './figureBake';

export interface Hands { /** Left and right hand, six numbers a frame, in metres for a figure of natural height. */ at: Float32Array; frames: number; fps: number; loop: boolean;
    /** The right hand itself, sixteen numbers a frame: x out of the palm, y along the fingers, z away from the thumb. */
    palm: Float32Array }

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
    const palm = new Float32Array(row[1] * 16), place = (name: string) => { const b = bones.findIndex(bone => bone.name === boneName(name)); return b < 0 ? null : { b, home: new Vector3().setFromMatrixPosition(m.copy(boneInverses[b]).invert()).applyMatrix4(undo) }; };
    const hand = place('Bip01 R Hand'), fore = place('Bip01 R Forearm');
    if (hand && fore) {
        const y = hand.home.clone().sub(fore.home).normalize(), z = new Vector3(0, 0, -1), x = new Vector3().crossVectors(y, z).normalize(), pose = new Matrix4(), rest = new Matrix4();
        z.crossVectors(x, y);
        for (let f = 0; f < row[1]; f++) {
            const o = ((row[0] + f) * wide + hand.b * 3) * 4;
            pose.set(data[o], data[o + 1], data[o + 2], data[o + 3], data[o + 4], data[o + 5], data[o + 6], data[o + 7], data[o + 8], data[o + 9], data[o + 10], data[o + 11], 0, 0, 0, 1);
            rest.makeBasis(x, y, z).setPosition(hand.home).premultiply(pose);
            // figures are packed into a box of their own size: only the directions are wanted
            for (let c = 0; c < 3; c++) { const e = rest.elements, long = Math.hypot(e[c * 4], e[c * 4 + 1], e[c * 4 + 2]) || 1; for (let r = 0; r < 3; r++) e[c * 4 + r] /= long; }
            rest.toArray(palm, f * 16);
        }
    }
    return { at, palm, frames: row[1], fps: Math.abs(row[2]), loop: row[2] > 0 };
}
