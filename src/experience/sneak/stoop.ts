/* Bends a walking figure into a crouch, and turns the head of one that looks about. Runs after the motion, and comes off before the next one. */
import { MathUtils, Quaternion, Vector3, type Object3D } from 'three';
import { boneName } from '../people/clips';

const X = new Vector3(), UP = new Vector3(0, 1, 0), AHEAD = new Vector3();
const H = new Vector3(), K = new Vector3(), F = new Vector3(), T = new Vector3(), way = new Vector3(), bend = new Vector3(), knee = new Vector3();
const swing = new Quaternion(), parent = new Quaternion(), own = new Quaternion(), facing = new Quaternion();

/** Turns a bone in the world and leaves everything above it alone. */
function twist(bone: Object3D, by: Quaternion) {
    bone.parent!.getWorldQuaternion(parent);
    bone.getWorldQuaternion(own).premultiply(by);
    bone.quaternion.copy(parent.invert().multiply(own));
    bone.updateWorldMatrix(false, true);
}
const aimed = (bone: Object3D, from: Vector3, to: Vector3) => twist(bone, swing.setFromUnitVectors(from.normalize(), to.normalize()));

export function bodyOf(root: Object3D) {
    // the uppermost are no joints of the skin, only places
    const bones = new Map<string, Object3D>();
    root.traverse(node => { if (node.name.startsWith('Bip01')) bones.set(node.name, node); });
    const find = (name: string) => bones.get(boneName(name));
    const hips = find('Bip01'), spine = find('Bip01 Spine'), chest = find('Bip01 Spine1'), neck = find('Bip01 Neck'), head = find('Bip01 Head');
    const legs = ['L', 'R'].map(s => ({ thigh: find(`Bip01 ${s} Thigh`), calf: find(`Bip01 ${s} Calf`), foot: find(`Bip01 ${s} Foot`), at: new Vector3(), turn: new Quaternion() }));
    if (!hips || !spine || !chest || !neck || !head) return null;
    const bent = [hips, spine, chest, neck, head, ...legs.flatMap(l => [l.thigh, l.calf, l.foot])].filter(b => !!b).map(bone => ({ bone, turn: new Quaternion(), at: new Vector3(), set: false }));
    return {
        /** The mixer leaves still bones alone, so last frame's bend has to come off first. */
        relax() { for (const b of bent) if (b.set) { b.bone.quaternion.copy(b.turn); b.bone.position.copy(b.at); b.set = false; } },
        /** `low` is how deep he crouches, `look` the turn of his head, `metre` the size of a metre in the world. */
        bend(low: number, look: number, metre: number, nod = 0) {
            if (low < .01 && Math.abs(look) < .01 && Math.abs(nod) < .01) return;
            root.updateWorldMatrix(true, true);
            for (const b of bent) { b.turn.copy(b.bone.quaternion); b.at.copy(b.bone.position); b.set = true; }
            root.getWorldQuaternion(facing);
            AHEAD.set(0, 0, 1).applyQuaternion(facing); X.set(1, 0, 0).applyQuaternion(facing);
            if (low > .01) {
                for (const l of legs) if (l.foot) { l.at.setFromMatrixPosition(l.foot.matrixWorld); l.foot.getWorldQuaternion(l.turn); }
                // the hips go down and a little back, over the feet
                H.setFromMatrixPosition(hips.matrixWorld).addScaledVector(UP, -.4 * low * metre).addScaledVector(AHEAD, -.1 * low * metre);
                hips.position.copy(hips.parent!.worldToLocal(H));
                hips.updateWorldMatrix(false, true);
                for (const { thigh, calf, foot, at, turn } of legs) {
                    if (!thigh || !calf || !foot) continue;
                    H.setFromMatrixPosition(thigh.matrixWorld); K.setFromMatrixPosition(calf.matrixWorld); F.setFromMatrixPosition(foot.matrixWorld);
                    T.copy(at).addScaledVector(AHEAD, .06 * low * metre);
                    const a = H.distanceTo(K), c = K.distanceTo(F);
                    way.subVectors(T, H);
                    const d = MathUtils.clamp(way.length(), Math.abs(a - c) + .01, (a + c) * .985);
                    way.normalize();
                    bend.copy(AHEAD).addScaledVector(UP, .25); bend.addScaledVector(way, -bend.dot(way)).normalize();
                    const along = (a * a - c * c + d * d) / (2 * d), off = Math.sqrt(Math.max(0, a * a - along * along));
                    knee.copy(H).addScaledVector(way, along).addScaledVector(bend, off);
                    T.copy(H).addScaledVector(way, d);
                    aimed(thigh, K.sub(H), knee.sub(H));
                    K.setFromMatrixPosition(calf.matrixWorld); F.setFromMatrixPosition(foot.matrixWorld);
                    aimed(calf, F.sub(K), T.sub(K));
                    foot.parent!.getWorldQuaternion(parent);
                    foot.quaternion.copy(parent.invert().multiply(turn));
                    foot.updateWorldMatrix(false, true);
                }
                twist(spine, swing.setFromAxisAngle(X, .42 * low));
                twist(chest, swing.setFromAxisAngle(X, .3 * low));
                twist(neck, swing.setFromAxisAngle(X, -.34 * low));
                twist(head, swing.setFromAxisAngle(X, -.22 * low));
            }
            if (Math.abs(look) > .01) {
                const turned = MathUtils.clamp(look, -1.25, 1.25);
                twist(chest, swing.setFromAxisAngle(UP, turned * .22));
                twist(neck, swing.setFromAxisAngle(UP, turned * .3));
                twist(head, swing.setFromAxisAngle(UP, turned * .48));
            }
            if (Math.abs(nod) > .01) twist(head, swing.setFromAxisAngle(X, nod));
        },
    };
}
