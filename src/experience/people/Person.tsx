import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { AnimationMixer, LoopOnce, LoopRepeat, MathUtils, Vector3, type AnimationAction, type Bone, type Group } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useFigure } from './models';
import type { ClipName } from './clips';
import { armsOf, type Grip } from './arms';
import { Face, type Mood } from './face';
import { useExperience } from '../store';
import { idling } from './restless';

export interface Gait {
    /** Scene units a second. */
    speed: number;
}

const middle = new Vector3();

/** In a film the camera is nobody. In a street or a room to look round in, it is the player. */
const facingPlayer = () => {
    const { script, beatId } = useExperience.getState();
    return script?.beats[beatId]?.kind !== 'cinematic';
};

/** A named character: full detail model with crossfaded motions and a living face. */
export function Person({ model, who = model, metre = 1, size = 1, clip = 'idle', phase = 0, gait, talking = false, watch = false, mood, position, rotation = 0, rootRef, grip, load, children }: {
    model: string;
    /** Id of the character in the script, when the body goes by another name. Lines spoken by that id move the lips. */
    who?: string;
    /** Scene units in one metre. */
    metre?: number;
    /** Scale of the group around this figure, so that the stride matches the ground it covers. */
    size?: number;
    clip?: ClipName;
    phase?: number;
    gait?: RefObject<Gait>;
    /** Speaks while nobody else does: a murmur without words. */
    talking?: boolean;
    /** The head may turn to whoever speaks, to other people and to the player. Without it only the eyes do. */
    watch?: boolean;
    /** What the face shows. Left out, the motion decides. */
    mood?: Mood;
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
        return { scene, mixer: new AnimationMixer(scene), face: new Face(scene, bones, phase, who), arms: armsOf(scene, bones) };
        // the phase only seeds the blinking
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [figure, who]);
    const playing = useRef<{ name: ClipName; action: AnimationAction } | null>(null);
    useEffect(() => { body?.face.enter(); return () => { body?.face.leave(); body?.mixer.stopAllAction(); playing.current = null; }; }, [body]);

    useFrame(({ camera, clock }, delta) => {
        if (!body || !figure) return;
        const dt = Math.min(delta, .1);
        const pace = gait?.current ? gait.current.speed / (metre * size) : 0;
        const full = (grip?.current?.weight ?? 0) > .5;
        const wanted: ClipName = pace > .1 ? pace > 2.6 && !full ? 'run' : 'walk' : grip?.current ? clip : idling(clip, clock.elapsedTime, phase + model.length);
        const motion = figure.motions[wanted] ?? figure.motions.idle!;
        if (playing.current?.name !== wanted) {
            const next = body.mixer.clipAction(motion.clip);
            next.reset().setLoop(motion.loop ? LoopRepeat : LoopOnce, Infinity);
            next.clampWhenFinished = true;
            if (playing.current) next.crossFadeFrom(playing.current.action, pace > .1 ? .18 : clip === 'idle' && playing.current.name !== 'walk' ? 1.1 : .4, false);
            else next.time = phase % motion.clip.duration;
            next.play();
            playing.current = { name: wanted, action: next };
        }
        // feet keep up with the ground, within what still looks like a person walking
        playing.current.action.timeScale = pace > .1 && motion.speed ? MathUtils.clamp(pace / motion.speed, .7, full ? 2.3 : 1.9) : 1;
        body.face.relax();
        body.arms.relax();
        body.mixer.update(dt);
        if (grip?.current && grip.current.weight > .01) {
            body.arms.reach(grip.current, middle);
            held.current?.position.copy(middle).multiplyScalar(metre);
        }
        body.face.update({ dt, time: clock.elapsedTime, clip: wanted, talking, watch, mood, camera, metre: metre * size, eyes: facingPlayer() });
    });

    return <group ref={rootRef} position={position as [number, number, number] | undefined} rotation-y={rotation}>
        {body && <primitive object={body.scene} scale={metre} />}
        {load && <group ref={held} scale={metre}>{load}</group>}
        {children}
    </group>;
}
