/* What people do with their hands while nothing happens: smoke, read a paper, warm themselves, fold their arms, talk as they walk.
   No recordings exist for this, so each habit is a recorded motion whose arms, back and head are bent to it, once for every figure that needs it. */
import { AnimationClip, AnimationMixer, LoopOnce, Quaternion, QuaternionKeyframeTrack, Vector3, type Bone, type Object3D } from 'three';
import { boneName, type ClipName, type Motion, type Motions } from './clips';

type Triple = readonly [x: number, y: number, z: number];
interface Hand {
    /** Where the wrist goes, in metres from the breastbone or from the root of the head: to the figure's left, up, ahead. */
    at: Triple;
    from?: 'head';
    /** Which way the elbow points. */
    elbow?: Triple;
    /** 0 leaves the arm to the recording. */
    weight?: number;
    /** Turns the palm: positive to the ground or the body, negative up to the face. */
    twist?: number;
}
interface Bend { left?: Hand; right?: Hand; back?: number; nod?: number; turn?: number }
interface Habit { base: ClipName; /** How often the base is played before the habit begins again. */ times?: number; bend: (seconds: number, whole: number) => Bend }

const TAU = Math.PI * 2;
const ease = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Rises at a, falls at b. */
const during = (a: number, b: number, x: number, soft = .7) => ease(a - soft, a, x) * (1 - ease(b, b + soft, x));
const mix = (a: Triple, b: Triple, k: number): Triple => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const wave = (t: number, whole: number, turns: number, shift = 0) => Math.sin(t / whole * TAU * turns + shift);

const HABITS: Partial<Record<ClipName, Habit>> = {
    // hands out over the embers, and now and then rubbed together
    warm: {
        base: 'idle',
        bend: (t, d) => {
            const rub = during(d * .52, d * .74, t), slide = Math.sin(t * TAU * 2.4) * .035 * rub, half = .15 - rub * .115, y = -.13 + wave(t, d, 2) * .015 + rub * .02, z = .4 - rub * .08;
            return { left: { at: [half, y, z + slide], twist: 1.1 - rub }, right: { at: [-half, y - .01, z - slide], twist: 1.1 - rub }, back: .13, nod: .2 };
        },
    },
    // the free arm across the belly, the elbow of the other on it; two pulls in nine seconds
    smoke: {
        base: 'idle',
        bend: (t, d) => {
            const pull = Math.max(during(d * .16, d * .3, t, .8), during(d * .66, d * .76, t, .8)), flick = during(d * .46, d * .5, t, .25) * Math.sin(t * 40) * .008;
            return {
                left: { at: [-.05, -.24, .19], elbow: [.7, -1, -.1], twist: .7 },
                right: pull > .001 ? { at: mix([-.2, -.07 + flick, .24], [-.1, .115, .19], pull), elbow: [-.5, -1, .1], twist: -.35 } : { at: [-.2, -.07 + flick, .24], elbow: [-.5, -1, .1], twist: -.35 },
                nod: .06 - pull * .05, turn: wave(t, d, 1, 2) * .16 * (1 - pull),
            };
        },
    },
    read: {
        base: 'idle',
        bend: (t, d) => { const y = -.08 + wave(t, d, 1) * .012; return { left: { at: [.235, y, .33], elbow: [.6, -1, 0], twist: -.2 }, right: { at: [-.235, y, .33], elbow: [-.6, -1, 0], twist: -.2 }, nod: .2 + wave(t, d, 1, 1) * .05, turn: wave(t, d, 5) * .055, back: .02 }; },
    },
    folded: {
        base: 'idle',
        bend: () => ({ left: { at: [-.055, -.1, .2], elbow: [1, -.75, .1], twist: .75 }, right: { at: [.06, -.135, .165], elbow: [-1, -.75, .1], twist: .75 }, back: -.03 }),
    },
    // a hand to the back of the neck, the head goes with it
    nape: {
        base: 'idle',
        bend: (t, d) => { const up = during(d * .3, d * .66, t, 1), knead = Math.sin(t * TAU * 1.3) * .014; return { left: { at: [.085, .1 + knead, -.03], elbow: [1, .2, .55], weight: up }, nod: .24 * up, turn: -.2 * up * wave(t, d, 2) }; },
    },
    phone: {
        base: 'idle',
        bend: (t, d) => ({ right: { at: [-.1, -.04 + wave(t, d, 1) * .01, .26], elbow: [-.5, -1, 0], twist: -.9 }, left: { at: [.02, -.12, .24], elbow: [.6, -1, 0], weight: during(d * .4, d * .8, t), twist: -.5 }, nod: .3 + wave(t, d, 2) * .03 }),
    },
    errand: {
        base: 'walk',
        bend: (t, d) => ({ left: { at: [.2, -.2 + wave(t, d, 2) * .008, .2], elbow: [.35, -1, -.25], twist: -.6 } }),
    },
    // one hand talks along
    chat: {
        base: 'walk', times: 5,
        bend: (t, d) => { const says = .5 + .5 * wave(t, d, 2), beat = wave(t, d, 7); return { right: { at: [-.17 - .05 * wave(t, d, 3), -.13 + beat * .05, .27 + .04 * wave(t, d, 5)], elbow: [-.4, -1, -.1], weight: .25 + .75 * says, twist: -.6 + beat * .3 }, nod: .03 * beat }; },
    },
    sniff: { base: 'idle', bend: t => ({ nod: 1.05 + Math.sin(t * TAU / 6.1 * 3) * .12 + Math.sin(t * TAU / 6.1 * 21) * .025, turn: Math.sin(t * TAU / 6.1 * 2) * .3 }) },
};

const S = new Vector3(), E = new Vector3(), H = new Vector3(), T = new Vector3(), way = new Vector3(), hint = new Vector3(), elbow = new Vector3(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0);
const swing = new Quaternion(), parent = new Quaternion(), own = new Quaternion();

/** Turns a bone about an axis of the room. */
function turnBy(bone: Bone, q: Quaternion) {
    bone.parent!.getWorldQuaternion(parent);
    bone.getWorldQuaternion(own).premultiply(q);
    bone.quaternion.copy(parent.invert().multiply(own));
    bone.updateMatrixWorld(true);
}
const aim = (bone: Bone, from: Vector3, to: Vector3) => turnBy(bone, swing.setFromUnitVectors(from.normalize(), to.normalize()));

function make(habit: Habit, base: Motion, name: ClipName, scene: Object3D): Motion {
    const bones: Bone[] = [];
    scene.traverse(node => { if ((node as Bone).isBone) bones.push(node as Bone); });
    const find = (n: string) => bones.find(b => b.name === boneName(`Bip01 ${n}`) || b.name === boneName(n));
    const back = find('Spine'), chest = find('Spine2'), necks = ['Neck', 'Neck1', 'Neck2', 'Head'].flatMap(n => find(n) ?? []), head = find('Head');
    const arms = (['L', 'R'] as const).map(s => ({ out: s === 'L' ? 1 : -1, upper: find(`${s} UpperArm`), fore: find(`${s} Forearm`), hand: find(`${s} Hand`) }));
    const bent = [...new Set([back, ...necks, ...arms.flatMap(a => [a.upper, a.fore, a.hand])])].filter(b => !!b);
    const rest = bones.map(b => [b.position.clone(), b.quaternion.clone()] as const);
    const loop = base.frames - 1, frames = loop * (habit.times ?? 1) + 1, whole = (frames - 1) / base.fps;
    const turns = bent.map(() => new Float32Array(frames * 4)), before = bent.map(() => new Quaternion());
    const mixer = new AnimationMixer(scene), action = mixer.clipAction(base.clip);
    action.setLoop(LoopOnce, 1); action.clampWhenFinished = true; action.play();
    for (let f = 0; f < frames; f++) {
        // the mixer only writes what has changed: last frame's bends must be off first
        if (f) bent.forEach((b, i) => b.quaternion.copy(before[i]));
        mixer.setTime(Math.min((f % loop) / base.fps, base.clip.duration - 1e-4));
        bent.forEach((b, i) => before[i].copy(b.quaternion));
        scene.updateMatrixWorld(true);
        const bend = habit.bend(f / base.fps, whole);
        if (back && bend.back) turnBy(back, swing.setFromAxisAngle(X, bend.back));
        for (const neck of necks) {
            if (bend.nod) turnBy(neck, swing.setFromAxisAngle(X, bend.nod / necks.length));
            if (bend.turn) turnBy(neck, swing.setFromAxisAngle(Y, bend.turn / necks.length));
        }
        for (const [i, { out, upper, fore, hand }] of arms.entries()) {
            const to = i ? bend.right : bend.left, weight = to?.weight ?? 1;
            if (!to || !upper || !fore || !hand || !chest || !head || weight < .01) continue;
            S.setFromMatrixPosition(upper.matrixWorld); E.setFromMatrixPosition(fore.matrixWorld); H.setFromMatrixPosition(hand.matrixWorld);
            const a = S.distanceTo(E), b = E.distanceTo(H), tall = (a + b) / .52;
            T.setFromMatrixPosition((to.from ? head : chest).matrixWorld);
            T.x += to.at[0] * tall; T.y += to.at[1] * tall; T.z += to.at[2] * tall;
            T.lerp(H, 1 - weight);
            way.subVectors(T, S);
            const d = Math.min(way.length(), (a + b) * .985);
            way.normalize();
            // a hand that is lifted takes the elbow along little by little
            const [hx, hy, hz] = to.elbow ?? [out * .35, -1, -.15];
            hint.subVectors(E, S).normalize().multiplyScalar(1 - weight).add(elbow.set(hx, hy, hz).normalize().multiplyScalar(weight));
            hint.addScaledVector(way, -hint.dot(way)).normalize();
            const along = (a * a - b * b + d * d) / (2 * Math.max(d, .001)), off = Math.sqrt(Math.max(0, a * a - along * along));
            elbow.copy(S).addScaledVector(way, along).addScaledVector(hint, off);
            T.copy(S).addScaledVector(way, d);
            aim(upper, E.sub(S), elbow.sub(S));
            E.setFromMatrixPosition(fore.matrixWorld); H.setFromMatrixPosition(hand.matrixWorld);
            aim(fore, H.sub(E), T.sub(E));
            if (!to.twist) continue;
            E.setFromMatrixPosition(fore.matrixWorld); H.setFromMatrixPosition(hand.matrixWorld);
            way.subVectors(H, E).normalize();
            // half of the turn happens in the lower arm
            for (const bone of [fore, hand]) turnBy(bone, swing.setFromAxisAngle(way, out * to.twist * weight * .5));
        }
        bent.forEach((b, i) => b.quaternion.toArray(turns[i], f * 4));
    }
    mixer.stopAllAction();
    mixer.uncacheRoot(scene);
    bones.forEach((b, i) => { b.position.copy(rest[i][0]); b.quaternion.copy(rest[i][1]); });
    scene.updateMatrixWorld(true);
    const times = Float32Array.from({ length: frames }, (_, i) => i / base.fps), mine = new Set(bent.map(b => `${b.name}.quaternion`));
    const others = base.clip.tracks.filter(t => !mine.has(t.name)).map(track => {
        const wide = track.getValueSize(), count = track.times.length;
        if (count < 2 || !habit.times) return track;
        const values = new Float32Array(frames * wide);
        for (let f = 0; f < frames; f++) values.set(track.values.subarray((f % loop) * wide, (f % loop + 1) * wide), f * wide);
        return new (track.constructor as new (name: string, times: Float32Array, values: Float32Array) => typeof track)(track.name, times, values);
    });
    return { ...base, frames, clip: new AnimationClip(name, whole, [...others, ...bent.map((b, i) => new QuaternionKeyframeTrack(`${b.name}.quaternion`, times, turns[i]))]) };
}

/** Adds the habits to the motions of one figure. Each is made when it is first asked for. */
export function withHabits(motions: Motions, scene: Object3D, beast: boolean): Motions {
    const own: Motions = { ...motions }, made: Motions = {};
    for (const [name, habit] of Object.entries(HABITS) as [ClipName, Habit][]) {
        const base = motions[habit.base];
        if (base && (name === 'sniff') === beast) Object.defineProperty(own, name, { enumerable: false, get: () => made[name] ??= make(habit, base, name, scene) });
    }
    return own;
}
