/* Eyes, lids, brows and lips of a figure seen from near by: it blinks, looks at people, speaks and has a mood.
   Works on whatever face bones a model still carries (scripts/people/build.py, LIVELY). Older files only have a jaw. */
import { MathUtils, Matrix4, Quaternion, Vector3, type Bone, type Object3D } from 'three';
import { boneName, type ClipName } from './clips';
import { speech } from '../audio/speech';
import { COMPANY, company } from './company';
import { walker } from '../walk/walkState';

export type Mood = 'calm' | 'stern' | 'worried' | 'glad' | 'grieving';

/** Brows, corners and lips in millimetres, lids in degrees. */
interface Look { inner: number; pinch: number; outer: number; corner: number; smile: number; lid: number; under: number; press: number; gaze: number }

const LOOKS: Record<Mood, Look> = {
    calm: { inner: 0, pinch: 0, outer: 0, corner: 0, smile: 0, lid: 3, under: 0, press: 0, gaze: 0 },
    stern: { inner: -4.2, pinch: 2.4, outer: 0, corner: -1.2, smile: -.4, lid: 6, under: 2.5, press: .8, gaze: 0 },
    worried: { inner: 4.6, pinch: 1.8, outer: -1.2, corner: -1.6, smile: 0, lid: 0, under: 1, press: .4, gaze: 0 },
    glad: { inner: .8, pinch: 0, outer: 1.6, corner: 3.6, smile: 3.4, lid: 5, under: 6, press: 0, gaze: 0 },
    grieving: { inner: 5.4, pinch: 2.2, outer: -2.4, corner: -3.2, smile: -.4, lid: 11, under: 2, press: 1, gaze: .16 },
};

/** The mood that goes with a motion, when the scene does not name one. */
const MOODS: Partial<Record<ClipName, Mood>> = {
    argue: 'stern', urge: 'stern', aim: 'stern', charge: 'stern', thrust: 'stern', slash: 'stern', draw: 'stern', fire: 'stern', 'ride-charge': 'stern',
    cheer: 'glad', clap: 'glad', think: 'worried', crouch: 'worried', kneel: 'grieving',
};
/** What some faces show when nothing else is going on. */
const NATURE: Record<string, Mood> = {
    kaiser: 'stern', timur: 'stern', robespierre: 'stern', macarthur: 'stern', goebbels: 'stern', schleicher: 'stern', raskin: 'stern', whitlock: 'stern', nicholas: 'stern', hindenburg: 'stern',
    'marco-abed': 'worried', anna: 'worried', 'anna-gown': 'grieving', pensioner: 'worried', chen: 'worried', rossi: 'worried', tanaka: 'worried', 'timur-abed': 'grieving',
};
/** Motions that carry the head with them: the figure looks where it is going. */
const BUSY = new Set<ClipName>(['run', 'fire', 'aim', 'reload', 'charge', 'thrust', 'slash', 'draw', 'fall', 'fall2', 'ride-charge']);

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0);
const a = new Vector3(), b = new Vector3(), aim = new Vector3(), eye = new Vector3(), front = new Vector3();
const q = new Quaternion(), r = new Quaternion(), own = new Quaternion(), figure = new Quaternion(), parent = new Quaternion();
const matrix = new Matrix4(), scale = new Vector3();
const ease = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);

/** A bone with its place in the resting face, moved by a turn about a point and a shift, both in the figure's own axes (x to its left, y up, z ahead). */
class Joint {
    private readonly at = new Vector3();
    private readonly q = new Quaternion();
    private readonly up = new Quaternion();
    private readonly origin = new Vector3();
    private readonly unit: number;
    constructor(private readonly bone: Bone, root: Matrix4) {
        matrix.multiplyMatrices(root, bone.matrixWorld).decompose(this.at, this.q, scale);
        matrix.multiplyMatrices(root, bone.parent!.matrixWorld).decompose(this.origin, this.up, scale);
        this.up.invert();
        this.unit = 1 / scale.x;
    }
    get place() { return this.at; }
    /** Turns about `pivot` (default: itself) and shifts by millimetres. */
    pose(turn: Quaternion | null, x = 0, y = 0, z = 0, pivot: Vector3 = this.at) {
        a.copy(this.at).sub(pivot);
        if (turn) a.applyQuaternion(turn);
        a.add(pivot).add(b.set(x, y, z).multiplyScalar(.001));
        this.bone.position.copy(a.sub(this.origin).applyQuaternion(this.up).multiplyScalar(this.unit));
        own.copy(this.q);
        if (turn) own.premultiply(turn);
        this.bone.quaternion.copy(this.up).multiply(own);
    }
}

interface Gaze { target: Vector3; seen: boolean }

/** Everyone whose face is alive now, so that people can find each other's eyes. */
const present = new Set<Face>();

/** The people on the stage whose faces were alive a moment ago. */
export function faces(): Face[] {
    let now = 0;
    for (const face of present) now = Math.max(now, face.seen);
    return [...present].filter(face => face.head && now - face.seen < .5);
}

/** Eyelids on a schedule of their own: how far shut, 0 to 1. */
class Blink {
    private next: number;
    private since = 9;
    private depth = 1;
    private again = false;
    constructor(private readonly random: () => number) { this.next = random() * 4; }
    now(depth = 1) { if (this.since > .3) { this.since = 0; this.depth = depth; } }
    step(dt: number) {
        this.since += dt;
        this.next -= dt;
        if (this.next <= 0) {
            const chance = this.random();
            this.now(chance < .16 ? .45 + this.random() * .2 : 1);
            // mostly every three to six seconds, now and then twice at once
            this.next = this.again || chance > .1 && chance < .9 ? 1.6 + Math.pow(this.random(), .8) * 5 : .34;
            this.again = this.next < .5;
        }
        const t = this.since;
        return this.depth * (t < .075 ? t / .075 : t < .11 ? 1 : t < .27 ? 1 - MathUtils.smoothstep(t, .11, .27) : 0);
    }
}

export interface Moment {
    dt: number;
    time: number;
    clip: ClipName;
    talking: boolean;
    /** The scene lets the head turn freely. */
    watch: boolean;
    mood?: Mood;
    camera: Object3D;
    /** The camera stands for the player's own eyes, rather than for a film. */
    eyes: boolean;
}

export class Face {
    readonly head: Bone | undefined;
    private readonly jaw?: Joint;
    private readonly eyes: Joint[] = [];
    private readonly lids: { top?: Joint; low?: Joint }[] = [];
    private readonly brows: { inner?: Joint; outer?: Joint; side: number }[] = [];
    private readonly corners: { joint: Joint; side: number }[] = [];
    private readonly upper?: Joint;
    private readonly lower?: Joint;
    /** Turns the resting head's axes into the figure's. */
    private readonly rest = new Quaternion();
    private readonly random: () => number;
    private readonly blink: Blink;
    /** Where the eyes are, in the scene. */
    readonly place = new Vector3();
    /** Which way the body is turned, in the scene. */
    readonly ahead = new Vector3(0, 0, 1);
    /** Scene units in a metre for this figure, with the scale of the set he stands in. */
    metre = 1;
    seen = 0;
    private yaw = 0;
    private pitch = 0;
    private eyeYaw = 0;
    private eyePitch = 0;
    private stray = { yaw: 0, pitch: 0, until: 0 };
    private plan = { until: 0, whom: null as Face | null, viewer: false, yaw: 0, pitch: 0 };
    private readonly gaze: Gaze = { target: new Vector3(), seen: false };
    private readonly look: Look = { ...LOOKS.calm };
    private stress = 0;
    private open = 0;
    private wide = 0;
    private posed: Quaternion | null = null;
    private asleep = false;

    constructor(private readonly scene: Object3D, bones: Map<string, Bone>, seed: number, readonly who: string) {
        const find = (name: string) => bones.get(boneName(`Bip01 ${name}`));
        this.head = find('Head');
        let s = (seed * 7919 + [...who].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7)) >>> 0 || 1;
        this.random = () => { s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6d2b79f5 >>> 0; return ((s ^ s >>> 14) >>> 0) / 4294967296; };
        this.blink = new Blink(this.random);
        if (!this.head) return;
        scene.updateMatrixWorld(true);
        const root = new Matrix4().copy(scene.matrixWorld).invert();
        const joint = (name: string) => { const bone = find(name); return bone && new Joint(bone, root); };
        matrix.multiplyMatrices(root, this.head.matrixWorld).decompose(a, this.rest, scale);
        this.rest.invert();
        this.jaw = joint('MJaw');
        for (const side of ['L', 'R'] as const) {
            const sign = side === 'L' ? 1 : -1;
            const ball = joint(`${side}Eye`);
            if (!ball) continue;
            this.eyes.push(ball);
            this.lids.push({ top: joint(`${side}EyeBlinkTop`), low: joint(`${side}EyeBlinkBottom`) });
            this.brows.push({ inner: joint(`${side}InnerEyebrow`), outer: joint(`${side}OuterEyebrow`), side: sign });
            const corner = joint(`${side}MouthCorner`);
            if (corner) this.corners.push({ joint: corner, side: sign });
        }
        this.upper = joint('MUpperLip');
        this.lower = joint('MBottomLip');
    }

    enter() { present.add(this); }
    leave() { present.delete(this); }

    /** The mixer leaves a bone alone while its track stands still, so the turn added last frame has to come off first. */
    relax() { if (this.posed && this.head) { this.head.quaternion.copy(this.posed); this.posed = null; } }

    /** Looks away from everybody for a while, as people do who have just made up their minds. */
    glance(yaw: number, pitch: number, seconds: number) {
        Object.assign(this.plan, { whom: null, viewer: false, yaw, pitch, until: this.seen + seconds });
        this.gaze.seen = false;
    }

    /** Whether the line on screen is his. */
    speaks() { return speech.isBy(this.who) || speech.by === COMPANY && company.face === this; }

    private feels(clip: ClipName, mood?: Mood): Mood { return mood ?? MOODS[clip] ?? NATURE[this.who] ?? 'calm'; }

    /** After the mixer has posed the body. */
    update(now: Moment) {
        const { head } = this;
        if (!head) return;
        const { time } = now;
        head.updateWorldMatrix(true, false);
        head.matrixWorld.decompose(this.place, r, scale);
        this.scene.getWorldQuaternion(figure);
        this.ahead.set(0, 0, 1).applyQuaternion(figure).setY(0).normalize();
        const metre = this.metre = this.scene.getWorldScale(scale).y;
        // the eyes sit a little above and before the root of the head
        front.set(0, .1, .1).multiplyScalar(metre).applyQuaternion(q.copy(r).multiply(this.rest));
        this.place.add(front);
        this.seen = time;
        eye.setFromMatrixPosition(now.camera.matrixWorld);
        const away = eye.distanceTo(this.place) / metre;
        const speaking = this.speaks();
        const near = away < 13;

        this.choose(now, speaking);
        this.turnHead(now, head);
        if (!near && !this.asleep) this.sleep();
        if (!near) return;
        this.asleep = false;
        this.moveEyes(now, head);
        this.moveLips(now, speaking);
        this.moveBrows(now);
    }

    /** Back to the resting face, once, when it is too far off to be seen. */
    private sleep() {
        this.asleep = true;
        for (const e of this.eyes) e.pose(null);
        for (const { top, low } of this.lids) { top?.pose(null); low?.pose(null); }
        for (const { inner, outer } of this.brows) { inner?.pose(null); outer?.pose(null); }
        for (const { joint } of this.corners) joint.pose(null);
        this.upper?.pose(null); this.lower?.pose(null); this.jaw?.pose(null);
    }

    /** The person nearest to this one's line of sight. */
    private neighbour(metre: number, time: number, wanted?: (face: Face) => boolean): Face | null {
        let best: Face | null = null, least = 7 * metre;
        for (const other of present) {
            if (other === this || time - other.seen > 1 || wanted && !wanted(other)) continue;
            const far = other.place.distanceTo(this.place) * (wanted ? .5 : 1);
            if (far < least && this.angle(other.place) < 1.2) { least = far; best = other; }
        }
        return best;
    }

    private angle(point: Vector3) {
        a.copy(point).sub(this.place).applyQuaternion(q.copy(figure).invert());
        return Math.abs(Math.atan2(a.x, a.z));
    }

    /** Whom to look at for the next few seconds. */
    private choose(now: Moment, speaking: boolean) {
        const { time } = now, { metre } = this, plan = this.plan, gaze = this.gaze;
        const player = walker.active && Math.hypot(walker.position.x - this.place.x, walker.position.z - this.place.z) < 9 * metre;
        const speaker = !speaking && speech.by ? this.neighbour(metre * 1.6, time, face => face.speaks()) : null;
        if (time > plan.until || speaker && plan.whom !== speaker && this.random() < now.dt * 3) {
            const chance = this.random();
            const before = plan.whom;
            plan.whom = null;
            plan.viewer = false;
            plan.yaw = (this.random() - .5) * .7;
            plan.pitch = (this.random() - .42) * .16;
            plan.until = time + 1.6 + this.random() * 3.4;
            if (player && chance < .82) plan.viewer = true;
            else if (speaker && chance < .86) { plan.whom = speaker; plan.until += 2; }
            else if (now.eyes && now.watch && chance < .8) plan.viewer = true;
            else if (chance < (speaking ? .8 : .6)) plan.whom = this.neighbour(metre, time);
            // a glance aside is short, and nobody stares at the same face for ever
            if (!plan.whom && !plan.viewer) plan.until = time + .9 + this.random() * 1.6;
            if (before !== plan.whom && this.random() < .4) this.blink.now();
        }
        if (plan.viewer) {
            if (player) gaze.target.set(walker.position.x, this.place.y, walker.position.z);
            else gaze.target.copy(eye);
        } else if (plan.whom) gaze.target.copy(plan.whom.place);
        gaze.seen = plan.viewer || !!plan.whom;
        if (gaze.seen && this.angle(gaze.target) > 1.45) gaze.seen = false;
    }

    private turnHead({ dt, watch, clip, mood }: Moment, head: Bone) {
        const { gaze, plan } = this;
        let yaw = 0, pitch = 0;
        const free = watch && !BUSY.has(clip);
        if (gaze.seen) {
            aim.copy(gaze.target).sub(this.place).applyQuaternion(q.copy(figure).invert());
            const share = free ? .75 : BUSY.has(clip) ? 0 : .22;
            yaw = MathUtils.clamp(Math.atan2(aim.x, aim.z), -.8, .8) * share;
            pitch = MathUtils.clamp(-Math.atan2(aim.y, Math.hypot(aim.x, aim.z)), -.3, .35) * share * .8;
        } else if (free) { yaw = plan.yaw * .4; pitch = plan.pitch * .4; }
        pitch += LOOKS[this.feels(clip, mood)].gaze;
        this.yaw += (yaw - this.yaw) * ease(dt, 3.2);
        this.pitch += (pitch - this.pitch) * ease(dt, 3.2);
        // a little life while speaking: the head marks the stressed words
        const nod = this.stress * .05;
        if (Math.abs(this.yaw) + Math.abs(this.pitch) + nod < 1e-4) return;
        this.posed = (this.posed ?? new Quaternion()).copy(head.quaternion);
        // apply in the figure's own space, then back into the neck's
        head.parent!.getWorldQuaternion(parent).premultiply(q.copy(figure).invert());
        own.setFromAxisAngle(Y, this.yaw).multiply(q.setFromAxisAngle(X, this.pitch + nod));
        head.quaternion.premultiply(parent).premultiply(own).premultiply(parent.invert());
        head.updateWorldMatrix(false, false);
    }

    private moveEyes({ dt, time, clip }: Moment, head: Bone) {
        if (!this.eyes.length) return;
        const { gaze, plan, stray, look } = this;
        // the face's own axes, wherever the motion has carried the head
        head.getWorldQuaternion(r).multiply(this.rest);
        let yaw = plan.yaw * .6, pitch = plan.pitch;
        if (gaze.seen) {
            aim.copy(gaze.target).sub(this.place).applyQuaternion(r.invert());
            yaw = Math.atan2(aim.x, aim.z);
            pitch = -Math.atan2(aim.y, Math.hypot(aim.x, aim.z));
            if (Math.abs(yaw) > .95) { yaw = plan.yaw * .6; pitch = plan.pitch; }
        } else if (BUSY.has(clip)) { yaw = 0; pitch = 0; }
        if (time > stray.until) {
            stray.yaw = (this.random() - .5) * .075;
            stray.pitch = (this.random() - .5) * .05;
            stray.until = time + .35 + this.random() * 1.5;
        }
        yaw = MathUtils.clamp(yaw, -.5, .5) + stray.yaw;
        pitch = MathUtils.clamp(pitch, -.28, .34) + stray.pitch;
        const k = ease(dt, 26);
        this.eyeYaw += (yaw - this.eyeYaw) * k;
        this.eyePitch += (pitch - this.eyePitch) * k;
        q.setFromAxisAngle(Y, this.eyeYaw).multiply(own.setFromAxisAngle(X, this.eyePitch));
        r.copy(q);
        for (const e of this.eyes) e.pose(r);
        const shut = this.blink.step(dt);
        for (const [i, { top, low }] of this.lids.entries()) {
            const centre = this.eyes[i].place;
            // the upper lid rides on the eyeball: it sinks as the eye looks down
            const follow = this.eyePitch * (this.eyePitch > 0 ? .75 : .4);
            const rest = follow + look.lid * MathUtils.DEG2RAD;
            top?.pose(r.setFromAxisAngle(X, rest + (LID - rest) * shut), 0, 0, shut * 1.4, centre);
            low?.pose(r.setFromAxisAngle(X, follow * .4 - (look.under * .7 + shut * 9) * MathUtils.DEG2RAD), 0, 0, shut * .6, centre);
        }
    }

    private moveLips({ dt, time, talking }: Moment, speaking: boolean) {
        // the narrator moves nobody's lips
        const lips = speaking ? speech.lips() : talking && !speech.busy ? speech.murmur(time * .92 + this.who.length * 3) : null;
        const k = ease(dt, 30);
        this.open += ((lips?.open ?? 0) - this.open) * k;
        this.wide += ((lips?.wide ?? 0) - this.wide) * ease(dt, 16);
        this.stress += (Math.max(0, this.open - .62) * 2.2 - this.stress) * ease(dt, 5);
        const { open, wide, look } = this, round = Math.max(0, -wide) * Math.min(1, open * 2.4), spread = Math.max(0, wide) * Math.min(1, open * 2);
        this.jaw?.pose(r.setFromAxisAngle(X, open * .155));
        for (const { joint, side } of this.corners)
            joint.pose(null, side * (look.smile + spread * 2.6 - round * 5.5), look.corner - open * 2.6 + spread * .6, round * 2.6 - look.smile * .5);
        this.upper?.pose(null, 0, open * 1.7 - look.press - round * .4, round * 3.4);
        this.lower?.pose(null, 0, look.press - open * 1.6, round * 3 + open * .5);
    }

    private moveBrows({ dt, clip, mood }: Moment) {
        const goal = LOOKS[this.feels(clip, mood)], look = this.look;
        const k = ease(dt, 1.4);
        for (const key of Object.keys(goal) as (keyof Look)[]) look[key] += (goal[key] - look[key]) * k;
        const lift = this.stress * 3.4 + Math.max(0, -this.eyePitch) * 5;
        for (const { inner, outer, side } of this.brows) {
            inner?.pose(null, -side * look.pinch, look.inner + lift, 0);
            outer?.pose(null, 0, look.outer + lift * .8, 0);
        }
    }
}

/** How far the upper lid turns about the eye to close it, in radians. The skin only follows two thirds of the way. */
const LID = 41 * MathUtils.DEG2RAD;

// ─── Crowds ─────────────────────────────────────────────────────────────────
const SPEAKING = new Set<ClipName>(['talk', 'talk2', 'argue', 'urge', 'present', 'chat']);

/** Blinks and moving lips written into a crowd's baked motions. Call `pose` after each frame of a clip has been set. */
export function crowdFace(scene: Object3D, bones: readonly Bone[]) {
    const byName = new Map(bones.map(bone => [bone.name, bone]));
    const find = (name: string) => byName.get(boneName(`Bip01 ${name}`));
    scene.updateMatrixWorld(true);
    const root = new Matrix4().copy(scene.matrixWorld).invert();
    const lids = (['L', 'R'] as const).flatMap(side => { const bone = find(`${side}EyeBlinkTop`); return bone ? [new Joint(bone, root)] : []; });
    const bone = find('MJaw'), jaw = bone && new Joint(bone, root);
    // the eyeball itself was given to the head: its centre lies behind the lid
    const centres = lids.map(lid => lid.place.clone().add(new Vector3(0, -.0056, -.0155)));
    return {
        pose(clip: ClipName, time: number, length: number) {
            // evenly spread over the loop, but not in step from one motion to the next
            const every = length / Math.max(1, Math.round(length / 3.4)), off = every * (.35 + .1 * Math.sin(clip.length * 2.1));
            const t = ((time - off + Math.sin(Math.floor(time / every) * 2.7) * .5) % every + every) % every;
            const shut = t < .09 ? t / .09 : t < .3 ? 1 - (t - .09) / .21 : 0;
            for (const [i, lid] of lids.entries()) lid.pose(r.setFromAxisAngle(X, LID * shut), 0, 0, shut * 1.4, centres[i]);
            if (jaw && SPEAKING.has(clip)) jaw.pose(r.setFromAxisAngle(X, speech.murmur(time + clip.length).open * .12 * Math.min(1, (length - time) * 4)));
        },
    };
}

