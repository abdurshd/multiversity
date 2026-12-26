import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { AnimationMixer, BufferGeometry, Color, Float32BufferAttribute, LoopOnce, LoopRepeat, MathUtils, Matrix4, Mesh, SkinnedMesh, Sphere, Vector3, type AnimationAction, type Bone, type Group, type MeshStandardMaterial, type Object3D, type Vector2 } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useFigure } from './models';
import { shareBones } from './tailor';
import { boneName, type ClipName } from './clips';
import { armsOf, type Grip } from './arms';
import { Face, type Mood } from './face';
import { acting, AT_EASE } from './acting';
import { company } from './company';
import { speech } from '../audio/speech';
import { picture } from '../look/pace';
import { walker } from '../walk/walkState';
import { useExperience } from '../store';
import { idling } from './restless';
import { blow } from '../director/shake';

export interface Gait {
    /** Scene units a second. */
    speed: number;
}

const middle = new Vector3(), hip = new Vector3(), knee = new Vector3(), there = new Vector3();
/** Gestures of someone who is telling the player something. */
const TALKS: readonly ClipName[] = ['talk', 'talk2'];

/** Coat tails and skirts trail behind the thighs that push them. The cloth of one model hangs on one number for each leg. */
function trail(scene: Group, bones: Map<string, Bone>, swing: Vector2 | undefined) {
    const legs = (['L', 'R'] as const).map(s => ({ thigh: bones.get(boneName(`Bip01 ${s} Thigh`)), calf: bones.get(boneName(`Bip01 ${s} Calf`)), late: 0 }));
    return (dt: number) => {
        if (!swing) return;
        for (const [i, leg] of legs.entries()) {
            if (!leg.thigh || !leg.calf) continue;
            scene.worldToLocal(hip.setFromMatrixPosition(leg.thigh.matrixWorld)); scene.worldToLocal(knee.setFromMatrixPosition(leg.calf.matrixWorld));
            const ahead = knee.z - hip.z;
            leg.late += (ahead - leg.late) * (1 - Math.exp(-dt / .1));
            swing.setComponent(i, MathUtils.clamp((leg.late - ahead) * .8, -.09, .09));
        }
    };
}
/** Whoever is out of the picture, and whose shadow is too, need not be drawn. The bones may reach this far, with whatever they hold. */
const REACH = new Sphere(new Vector3(0, .85, 0), 2.1), inward = new Matrix4();
function bound(scene: Group) {
    scene.updateMatrixWorld(true);
    scene.traverse(node => {
        if (!(node instanceof SkinnedMesh)) return;
        node.boundingSphere = REACH.clone().applyMatrix4(inward.copy(node.matrixWorld).invert().multiply(scene.matrixWorld));
        node.frustumCulled = true;
    });
}

/** Below this height in the picture, in pixels, hair is drawn as one shape instead of strand by strand. */
const COMBED = 96;
function comb(scene: Group) {
    const strands: SkinnedMesh[] = [], below: SkinnedMesh[] = [];
    scene.traverse(node => { if (node instanceof SkinnedMesh) { if (node.userData.strands) strands.push(node); if (node.userData.below) below.push(node); } });
    let near = true;
    return (pixels: number) => {
        const now = pixels > COMBED * (near ? .92 : 1.08);
        if (now === near) return;
        near = now;
        for (const hair of strands) hair.visible = near;
        for (const cap of below) cap.visible = !near;
    };
}
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** In a film the camera is nobody. In a street or a room to look round in, it is the player. */
const facingPlayer = () => {
    const { script, beatId } = useExperience.getState();
    return script?.beats[beatId]?.kind !== 'cinematic';
};

/** Crowd figures come in undyed cloth, marked in their second picture coordinates; one person's own copy gets its colour here. */
function dye(scene: Group, tint: string) {
    const made: { dispose: () => void }[] = [], colour = new Color(tint);
    scene.traverse(node => {
        const mark = node instanceof Mesh && (node.geometry as BufferGeometry).attributes.uv1;
        if (!mark) return;
        if (/level[12]/.test(node.name)) return;
        const mesh = node as Mesh<BufferGeometry, MeshStandardMaterial>, shape = new BufferGeometry(), cloth = mesh.material.clone(), tone = new Float32Array(mark.count * 3), own = mesh.geometry.attributes.color;
        for (let i = 0; i < mark.count; i++) for (const [k, c] of [colour.r, colour.g, colour.b].entries()) tone[i * 3 + k] = MathUtils.lerp(1, c, mark.getX(i)) * (own ? own.getComponent(i, k) : 1);
        for (const [name, attribute] of Object.entries(mesh.geometry.attributes)) shape.setAttribute(name, attribute);
        shape.setIndex(mesh.geometry.index);
        shape.setAttribute('color', new Float32BufferAttribute(tone, 3));
        shape.boundingSphere = mesh.geometry.boundingSphere; shape.boundingBox = mesh.geometry.boundingBox;
        cloth.vertexColors = true;
        cloth.onBeforeCompile = mesh.material.onBeforeCompile;
        cloth.customProgramCacheKey = mesh.material.customProgramCacheKey;
        mesh.geometry = shape; mesh.material = cloth;
        made.push(cloth);
    });
    return () => made.forEach(m => m.dispose());
}

/** A named character: full detail model with crossfaded motions and a living face. */
export function Person({ model, who = model, metre = 1, size = 1, clip = 'idle', phase = 0, gait, talking = false, watch = false, mood, position, rotation = 0, rootRef, grip, load, tint, children }: {
    model: string;
    /** Colour of the cloth, for crowd figures only. */
    tint?: string;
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
    /** Turns with the body when he speaks to the player. */
    const stand = useRef<Group>(null);
    const toward = useRef(0);
    const figure = useFigure(model);
    const body = useMemo(() => {
        if (!figure) return null;
        const scene = clone(figure.scene) as Group, parts = (of: Object3D) => { const all: SkinnedMesh[] = []; of.traverse(node => { if (node instanceof SkinnedMesh) all.push(node); }); return all; };
        shareBones(parts(scene), parts(figure.scene));
        const undye = tint ? dye(scene, tint) : null;
        // the two coarser shapes are for far crowds
        scene.traverse(node => { if (/level[12]/.test(node.name)) node.visible = false; });
        bound(scene);
        const bones = new Map<string, Bone>();
        scene.traverse(node => { if ((node as Bone).isBone) bones.set(node.name, node as Bone); });
        return { scene, undye, comb: comb(scene), mixer: new AnimationMixer(scene), face: new Face(scene, bones, phase, who), arms: armsOf(scene, bones), trail: trail(scene, bones, (figure.scene.userData.swing as { value: Vector2 } | undefined)?.value) };
        // the phase only seeds the blinking
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [figure, who, tint]);
    const playing = useRef<{ name: ClipName; action: AnimationAction } | null>(null);
    useEffect(() => { body?.face.enter(); return () => { body?.face.leave(); body?.mixer.stopAllAction(); body?.undye?.(); playing.current = null; }; }, [body]);

    useFrame(({ camera, clock, size: view }, delta) => {
        if (!body || !figure) return;
        there.setFromMatrixPosition(body.scene.matrixWorld);
        body.comb(1.75 * body.scene.matrixWorld.getMaxScaleOnAxis() * camera.projectionMatrix.elements[5] * view.height * picture.share / 2 / Math.max(.01, there.distanceTo(camera.position)));
        const dt = Math.min(delta, .1);
        const pace = gait?.current ? gait.current.speed / (metre * size) : 0;
        const full = (grip?.current?.weight ?? 0) > .5;
        const quiet = idling(clip, clock.elapsedTime, phase + model.length), since = performance.now() / 1000 - blow.at - phase * .02;
        // something bursts nearby: down first, look later
        const down = blow.force > .5 && since > .08 && since < 1.5 + phase * .12 && AT_EASE.has(quiet) && !still();
        const part = acting.face === body.face ? acting : null;
        const met = company.face === body.face && !gait && AT_EASE.has(clip);
        if (company.face === body.face) company.turns = met;
        if (stand.current && (met || toward.current)) {
            let off = 0;
            if (met) {
                const parent = stand.current.parent!;
                there.copy(walker.position);
                parent.worldToLocal(there);
                off = Math.atan2(there.x, there.z);
            }
            // he comes round at once, and goes back to his own thoughts slowly
            toward.current += (off - toward.current) * (1 - Math.exp(-dt * (still() ? 60 : met ? 4.5 : .9)));
            if (!met && Math.abs(toward.current) < .004) toward.current = 0;
            stand.current.rotation.y = toward.current;
        }
        const says = met && speech.busy ? speech.aloud && body.face.speaks() ? TALKS[model.length % TALKS.length] : 'listen' : null;
        const wanted: ClipName = pace > .1 ? pace > 2.6 && !full ? 'run' : 'walk' : grip?.current ? clip : down ? 'crouch' : part?.clip && AT_EASE.has(clip) ? part.clip : says && figure.motions[says] ? says : quiet;
        const motion = figure.motions[wanted] ?? figure.motions.idle!;
        if (playing.current?.name !== wanted) {
            const next = body.mixer.clipAction(motion.clip);
            next.reset().setLoop(motion.loop ? LoopRepeat : LoopOnce, Infinity);
            next.clampWhenFinished = true;
            if (playing.current) next.crossFadeFrom(playing.current.action, pace > .1 || down ? .18 : says ? .5 : clip === 'idle' && playing.current.name !== 'walk' ? 1.1 : .4, false);
            else next.time = phase % motion.clip.duration;
            next.play();
            playing.current = { name: wanted, action: next };
        }
        // feet keep up with the ground, within what still looks like a person walking
        playing.current.action.timeScale = pace > .1 && motion.speed ? MathUtils.clamp(pace / motion.speed, .7, full ? 2.3 : 1.9) : 1;
        body.face.relax();
        body.arms.relax();
        body.mixer.update(dt);
        body.trail(dt);
        if (grip?.current && grip.current.weight > .01) {
            body.arms.reach(grip.current, middle);
            held.current?.position.copy(middle).multiplyScalar(metre);
        }
        body.face.update({ dt, time: clock.elapsedTime, clip: wanted, talking, watch, mood: part?.mood ?? mood, camera, eyes: !part && facingPlayer() });
    });

    return <group ref={rootRef} position={position as [number, number, number] | undefined} rotation-y={rotation}>
        <group ref={stand}>
            {body && <primitive object={body.scene} scale={metre} />}
            {load && <group ref={held} scale={metre}>{load}</group>}
        </group>
        {children}
    </group>;
}
