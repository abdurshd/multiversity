import { Quaternion, Vector3, type Bone, type Object3D } from 'three';
import { boneName } from './clips';

/** Where both hands go, in metres before the chest of the figure. */
export interface Grip {
    /** 0 leaves the arms to the motion, 1 holds them at the grip. */
    weight: number;
    /** Half the distance between the hands. */
    half: number;
    up: number;
    ahead: number;
    /** A hand with work of its own: how far it is from its place in the grip (towards the figure's left, up, ahead), and how firmly it is held there. */
    left?: Reach;
    right?: Reach;
}
export interface Reach { x: number; y: number; z: number; weight: number }

const S = new Vector3(), E = new Vector3(), H = new Vector3(), T = new Vector3(), way = new Vector3(), bend = new Vector3(), elbow = new Vector3(), chest = new Vector3(), side = new Vector3();
const swing = new Quaternion(), parent = new Quaternion(), own = new Quaternion();

function turnTo(bone: Bone, from: Vector3, to: Vector3) {
    swing.setFromUnitVectors(from.normalize(), to.normalize());
    bone.parent!.getWorldQuaternion(parent);
    bone.getWorldQuaternion(own).premultiply(swing);
    bone.quaternion.copy(parent.invert().multiply(own));
    bone.updateWorldMatrix(false, true);
}

/** Bends both arms of a figure so that its hands close on a thing it carries or works on. */
export function armsOf(scene: Object3D, bones: Map<string, Bone>) {
    const find = (name: string) => bones.get(boneName(`Bip01 ${name}`));
    const back = find('Spine2');
    const arms = (['L', 'R'] as const).map(s => ({ upper: find(`${s} UpperArm`), fore: find(`${s} Forearm`), hand: find(`${s} Hand`) }));
    const bent = arms.flatMap(a => [a.upper, a.fore]).filter(bone => !!bone).map(bone => ({ bone, posed: new Quaternion(), set: false }));
    return {
        /** The mixer leaves still bones alone, so last frame's bend has to come off first. */
        relax() { for (const b of bent) if (b.set) { b.bone.quaternion.copy(b.posed); b.set = false; } },
        /** Returns the middle of the grip in the figure's own space. */
        reach(grip: Grip, middle: Vector3) {
            scene.updateWorldMatrix(true, true);
            if (!back) return;
            for (const b of bent) { b.posed.copy(b.bone.quaternion); b.set = true; }
            scene.worldToLocal(chest.setFromMatrixPosition(back.matrixWorld));
            middle.set(chest.x, chest.y + grip.up, chest.z + grip.ahead);
            for (const { upper, fore, hand } of arms) {
                if (!upper || !fore || !hand) continue;
                S.setFromMatrixPosition(upper.matrixWorld); E.setFromMatrixPosition(fore.matrixWorld); H.setFromMatrixPosition(hand.matrixWorld);
                const out = Math.sign(scene.worldToLocal(side.copy(S)).x) || 1;
                const own = out > 0 ? grip.left : grip.right;
                T.set(middle.x + out * grip.half + (own?.x ?? 0), middle.y + (own?.y ?? 0), middle.z + (own?.z ?? 0));
                scene.localToWorld(T).lerp(H, 1 - grip.weight * (own?.weight ?? 1));
                const a = S.distanceTo(E), b = E.distanceTo(H);
                way.subVectors(T, S);
                const d = Math.min(way.length(), (a + b) * .985);
                way.normalize();
                // the elbows hang down and a little outwards
                scene.localToWorld(bend.set(side.x + out * .35, side.y - 1, side.z - .15)).sub(S);
                bend.addScaledVector(way, -bend.dot(way)).normalize();
                const along = (a * a - b * b + d * d) / (2 * Math.max(d, .001)), off = Math.sqrt(Math.max(0, a * a - along * along));
                elbow.copy(S).addScaledVector(way, along).addScaledVector(bend, off);
                T.copy(S).addScaledVector(way, d);
                turnTo(upper, E.sub(S), elbow.sub(S));
                E.setFromMatrixPosition(fore.matrixWorld); H.setFromMatrixPosition(hand.matrixWorld);
                turnTo(fore, H.sub(E), T.sub(E));
            }
        },
    };
}
