import { AnimationClip, FileLoader, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three';

/** Motions packed by scripts/people/clips.py. Soldiers' drill exists for men only. */
export type ClipName =
    | 'idle' | 'breathe' | 'look' | 'wait' | 'walk' | 'stroll' | 'run'
    | 'talk' | 'talk2' | 'argue' | 'urge' | 'listen' | 'nod' | 'think' | 'present'
    | 'cheer' | 'clap' | 'crouch' | 'sit' | 'desk'
    | 'aim' | 'fire' | 'reload' | 'march' | 'charge' | 'thrust' | 'slash' | 'draw'
    | 'ride' | 'ride-charge' | 'fall' | 'fall2' | 'kneel'
    /** On the battlefield and on the road after it: packed by scripts/people/field_clips.py. */
    | 'prone' | 'prone-fire' | 'blast' | 'carry' | 'trudge' | 'captive' | 'rest' | 'lie' | 'heels' | 'cross'
    /** Habits of people who stand about or walk along: see habits.ts. The last one is a dog's. */
    | 'warm' | 'smoke' | 'read' | 'folded' | 'nape' | 'phone' | 'errand' | 'chat' | 'sniff'
    /** Horses only. */
    | 'trot' | 'rear' | 'tumble';

export interface Motion {
    clip: AnimationClip;
    loop: boolean;
    /** Metres walked per second for a figure of natural height. */
    speed: number;
    fps: number;
    frames: number;
}

export type Motions = Partial<Record<ClipName, Motion>>;

interface Header {
    fps: number;
    frames: number;
    loop: boolean;
    speed: number;
    root: number;
    bones: [string, number, number][];
}

/** Bone names as three.js writes them after loading: spaces become underscores. */
export const boneName = (name: string) => name.replace(/\s/g, '_');

function unpack(data: ArrayBuffer): Motions {
    const size = new DataView(data).getUint32(0, true);
    const head = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, size))) as Record<ClipName, Header>;
    const start = 4 + size;
    const out: Motions = {};
    for (const [name, h] of Object.entries(head) as [ClipName, Header][]) {
        const times = Float32Array.from({ length: h.frames }, (_, i) => i / h.fps);
        const root = new Float32Array(data.slice(start + h.root, start + h.root + h.frames * 12));
        const tracks: (QuaternionKeyframeTrack | VectorKeyframeTrack)[] = [new VectorKeyframeTrack('Bip01.position', times, root)];
        for (const [bone, count, at] of h.bones) {
            const packed = new Int16Array(data, start + at, count * 4);
            const q = new Float32Array(count * 4);
            for (let i = 0; i < q.length; i++) q[i] = packed[i] / 32767;
            tracks.push(new QuaternionKeyframeTrack(`${boneName(bone)}.quaternion`, count === 1 ? new Float32Array([0]) : times, q));
        }
        out[name] = { clip: new AnimationClip(name, (h.frames - 1) / h.fps, tracks), loop: h.loop, speed: h.speed, fps: h.fps, frames: h.frames };
    }
    return out;
}

const cache = new Map<string, Promise<Motions>>();

export type MotionSet = 'male' | 'female' | 'horse' | 'camel' | 'donkey' | 'sheep' | 'dog';

export function loadMotions(set: MotionSet) {
    let motions = cache.get(set);
    if (!motions) {
        const read = (file: string) => new FileLoader().setResponseType('arraybuffer').loadAsync(`/people/${file}.clips`).then(data => unpack(data as ArrayBuffer));
        motions = set === 'male' || set === 'female' ? Promise.all([read(set), read('field')]).then(([a, b]) => ({ ...b, ...a })) : read(set);
        cache.set(set, motions);
        motions.catch(() => cache.delete(set));
    }
    return motions;
}

const HIP = .895, small = new WeakMap<Motions, Map<number, Motions>>();

/** The same motions for a child: the hips ride lower and the stride is shorter. `hip` is the height of the hips in metres. */
export function fitMotions(motions: Motions, hip: number) {
    const share = Math.round(hip / HIP * 50) / 50;
    if (share > .94) return motions;
    const sizes = small.get(motions) ?? small.set(motions, new Map()).get(motions)!, known = sizes.get(share);
    if (known) return known;
    const out: Motions = {};
    for (const [name, motion] of Object.entries(motions) as [ClipName, Motion][]) {
        const [root, ...limbs] = motion.clip.tracks, lower = root.clone();
        for (let i = 0; i < lower.values.length; i++) lower.values[i] *= share;
        out[name] = { ...motion, speed: motion.speed * share, clip: new AnimationClip(name, motion.clip.duration, [lower, ...limbs]) };
    }
    sizes.set(share, out);
    return out;
}
