import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { AnimationMixer, LoopOnce, LoopRepeat, MathUtils, Quaternion, Vector3, type AnimationAction, type Bone, type Group } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useFigure } from './models';
import { boneName, type ClipName } from './clips';
import { armsOf, type Grip } from './arms';
import { walker } from '../walk/walkState';

export interface Gait {
    /** Scene units a second. */
    speed: number;
}

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0);
const turn = new Quaternion(), inverse = new Quaternion(), aim = new Vector3(), from = new Vector3(), middle = new Vector3();

/** A named character: full detail model with crossfaded motions, a moving jaw and eyes on the viewer. */
export function Person({ model, metre = 1, size = 1, clip = 'idle', phase = 0, gait, talking = false, watch = false, position, rotation = 0, rootRef, grip, load, children }: {
    model: string;
    /** Scene units in one metre. */
    metre?: number;
    /** Scale of the group around this figure, so that the stride matches the ground it covers. */
    size?: number;
    clip?: ClipName;
    phase?: number;
    gait?: RefObject<Gait>;
    talking?: boolean;
    /** Turn the head towards the camera when it is in front. */
    watch?: boolean;
    position?: readonly [number, number, number];
    rotation?: number;
    rootRef?: RefObject<Group | null>;
    /** Both hands on something held before the chest, and the thing itself. */
    grip?: RefObject<Grip | null>;
    load?: ReactNode;
    children?: ReactNode;
}) {
    const held = useRef<Group>(null);
    const figure = useFigure(model);
    const body = useMemo(() => {
        if (!figure) return null;
        const scene = clone(figure.scene);
        const bones = new Map<string, Bone>();
        scene.traverse(node => { if ((node as Bone).isBone) bones.set(node.name, node as Bone); });
        return { scene, mixer: new AnimationMixer(scene), jaw: bones.get(boneName('Bip01 MJaw')), head: bones.get(boneName('Bip01 Head')), arms: armsOf(scene, bones) };
    }, [figure]);
    const playing = useRef<{ name: ClipName; action: AnimationAction } | null>(null);
    const look = useRef({ yaw: 0, pitch: 0 });
    useEffect(() => () => { body?.mixer.stopAllAction(); playing.current = null; }, [body]);

    useFrame(({ camera, clock }, delta) => {
        if (!body || !figure) return;
        const dt = Math.min(delta, .1);
        const pace = gait?.current ? gait.current.speed / (metre * size) : 0;
        const full = (grip?.current?.weight ?? 0) > .5;
        const wanted: ClipName = pace > .1 ? pace > 2.6 && !full ? 'run' : 'walk' : clip;
        const motion = figure.motions[wanted] ?? figure.motions.idle!;
        if (playing.current?.name !== wanted) {
            const next = body.mixer.clipAction(motion.clip);
            next.reset().setLoop(motion.loop ? LoopRepeat : LoopOnce, Infinity);
            next.clampWhenFinished = true;
            if (playing.current) next.crossFadeFrom(playing.current.action, pace > .1 ? .18 : .4, false);
            else next.time = phase % motion.clip.duration;
            next.play();
            playing.current = { name: wanted, action: next };
        }
        // feet keep up with the ground, within what still looks like a person walking
        playing.current.action.timeScale = pace > .1 && motion.speed ? MathUtils.clamp(pace / motion.speed, .7, full ? 2.3 : 1.9) : 1;
        // the mixer leaves a bone alone while its track stands still, so the turn added last frame has to come off first
        const posed = body.head && (body.head.userData.posed as Quaternion | undefined);
        if (posed) body.head!.quaternion.copy(posed);
        body.arms.relax();
        body.mixer.update(dt);
        if (grip?.current && grip.current.weight > .01) {
            body.arms.reach(grip.current, middle);
            held.current?.position.copy(middle).multiplyScalar(metre);
        }
        if (watch && body.head) {
            const head = body.head;
            (head.userData.posed ??= new Quaternion()).copy(head.quaternion);
            head.updateWorldMatrix(true, false);
            body.scene.getWorldQuaternion(inverse).invert();
            from.setFromMatrixPosition(head.matrixWorld);
            // on a street they look at the player who comes up to them, elsewhere at the viewer
            if (walker.active && Math.hypot(walker.position.x - from.x, walker.position.z - from.z) < 16) aim.set(walker.position.x, from.y, walker.position.z);
            else aim.setFromMatrixPosition(camera.matrixWorld);
            aim.sub(from).applyQuaternion(inverse);
            const yaw = Math.atan2(aim.x, aim.z), pitch = -Math.atan2(aim.y, Math.hypot(aim.x, aim.z));
            const seen = Math.abs(yaw) < 1.25;
            const k = 1 - Math.exp(-dt * 3);
            look.current.yaw += ((seen ? MathUtils.clamp(yaw, -.75, .75) * .75 : 0) - look.current.yaw) * k;
            look.current.pitch += ((seen ? MathUtils.clamp(pitch, -.3, .35) * .6 : 0) - look.current.pitch) * k;
            // apply in the figure's own space, then back into the neck's
            head.parent!.getWorldQuaternion(turn).premultiply(inverse);
            const parent = turn.clone(), back = parent.clone().invert();
            const add = new Quaternion().setFromAxisAngle(Y, look.current.yaw).multiply(new Quaternion().setFromAxisAngle(X, look.current.pitch));
            head.quaternion.premultiply(parent).premultiply(add).premultiply(back);
        }
        if (body.jaw) {
            const t = clock.elapsedTime + phase;
            const open = talking ? Math.max(0, Math.sin(t * 13) * .5 + Math.sin(t * 7.3 + 1) * .4 + Math.sin(t * 3.1) * .25) : 0;
            body.jaw.rotation.z = MathUtils.lerp(body.jaw.rotation.z, (body.jaw.userData.rest ??= body.jaw.rotation.z) - open * .13, 1 - Math.exp(-dt * 24));
        }
    });

    return <group ref={rootRef} position={position as [number, number, number] | undefined} rotation-y={rotation}>
        {body && <primitive object={body.scene} scale={metre} />}
        {load && <group ref={held} scale={metre}>{load}</group>}
        {children}
    </group>;
}
