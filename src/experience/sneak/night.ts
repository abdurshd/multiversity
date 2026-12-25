/* One crossing by night: the walker, his errands, the corners he can fall back on, and the guards. No picture in here. */
import type { FieldPoint } from '../types';
import { attend, muster, slide, solid, type Alarm, type Ground, type Guard, type Prey, type Round } from './watch';

export interface Goal {
    id: string; at: FieldPoint;
    /** How near he has to come. */
    reach?: number;
    /** Seconds of work with the hands. What is done stays done when he has to stop. */
    work?: number;
    /** Metres at which the work is heard. */
    noise?: number;
    /** Someone must be out of sight before this counts as reached: he waits here with his back to the wall. */
    calm?: boolean;
}
export interface Course {
    /** Scene units in a metre. */
    metre: number;
    start: FieldPoint; face: number;
    ground: Ground; rounds: Round[]; goals: Goal[];
    /** Safe places on the way, in their order: here he is put back when he had to run. */
    corners: [x: number, z: number, r: number][];
}

/** Metres a second, and how far off the steps are heard. */
export const GAIT = { open: { pace: 2.45, noise: 3.9 }, hush: { pace: 1.5, noise: 1 }, low: { pace: 1.12, noise: .6 } } as const;
const REACH = 1.25, GRACE = 12;

/** What the player wants: a direction (length 0 to 1), to tread softly, to crouch, and to use his hands. */
export interface Hands { x: number; z: number; hush: boolean; low: boolean; work: boolean }
export interface Night {
    course: Course; guards: Guard[];
    me: Prey & { speed: number; face: number };
    goal: number; /** Seconds of work done on it. */ done: number; working: boolean;
    corner: number; /** The guard who has him. */ caught: Guard | null; times: number; ease: number;
    /** Seconds in which nobody minds him. */
    free: number; /** He has set off; until then he may stand and read. */ begun: boolean; clock: number; over: boolean;
}
export type Event = { what: Alarm; guard: Guard } | { what: 'goal'; id: string } | { what: 'over' };

export function nightfall(course: Course): Night {
    const [x, z] = course.start;
    return { course, guards: muster(course.rounds), me: { x, z, low: false, noise: 0, speed: 0, face: course.face }, goal: 0, done: 0, working: false, corner: 0, caught: null, times: 0, ease: 0, free: 2, begun: false, clock: 0, over: false };
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function pass(night: Night, hands: Hands, dt: number): Event[] {
    const { me, course, guards } = night, out: Event[] = [];
    if (night.caught || night.over) { me.speed = 0; return out; }
    night.clock += dt;
    night.free = Math.max(0, night.free - dt);
    const goal = course.goals[night.goal], beside = goal && Math.hypot(goal.at[0] - me.x, goal.at[1] - me.z) < (goal.reach ?? REACH);
    const wish = Math.min(1, Math.hypot(hands.x, hands.z));
    night.working = !!(goal?.work && beside && hands.work && wish < .1);
    me.low = hands.low;
    const gait = hands.low ? GAIT.low : hands.hush ? GAIT.hush : GAIT.open, top = night.working ? 0 : gait.pace * wish;
    me.speed += Math.max(-9 * dt, Math.min(7 * dt, top - me.speed));
    if (me.speed > .02) {
        if (wish > .05) me.face += wrap(Math.atan2(hands.x, hands.z) - me.face) * (1 - Math.exp(-dt * 11));
        const way = wish > .05 ? Math.atan2(hands.x, hands.z) : me.face, fromX = me.x, fromZ = me.z;
        [me.x, me.z] = slide(course.ground, me.x + Math.sin(way) * me.speed * dt, me.z + Math.cos(way) * me.speed * dt);
        const went = Math.hypot(me.x - fromX, me.z - fromZ) / Math.max(dt, .001);
        if (went < me.speed * .6) me.speed = Math.max(went, me.speed - 14 * dt);
    }
    me.noise = night.working ? goal!.noise ?? 0 : me.speed < .25 ? 0 : gait.noise * Math.min(1, me.speed / gait.pace);
    if (!night.begun) { night.free = Math.max(night.free, 2); night.begun = me.speed > .5 || night.working; }
    me.free = night.free > 0;
    if (night.working) me.face += wrap(Math.atan2(goal!.at[0] - me.x, goal!.at[1] - me.z) - me.face) * (Math.hypot(goal!.at[0] - me.x, goal!.at[1] - me.z) > .35 ? 1 - Math.exp(-dt * 6) : 0);
    for (const guard of guards) {
        const what = attend(course.ground, guard, me, dt, night.ease);
        if (!what) continue;
        out.push({ what, guard });
        if (what === 'caught') { night.caught = guard; night.times++; me.speed = 0; return out; }
    }
    const stirred = guards.some(g => g.mode === 'heed' || g.mode === 'seek');
    course.corners.forEach(([x, z, r], i) => { if (i > night.corner && !stirred && Math.hypot(me.x - x, me.z - z) < r) night.corner = i; });
    if (goal && beside && !(goal.calm && stirred)) {
        if (night.working) night.done += dt;
        if (!goal.work || night.done >= goal.work) {
            out.push({ what: 'goal', id: goal.id });
            night.goal++; night.done = 0;
            if (night.goal >= course.goals.length) { night.over = true; out.push({ what: 'over' }); }
        }
    }
    return out;
}

/** After two failures the patrols grow slacker, a little more with each one that follows. */
const slacken = (night: Night) => { night.ease = Math.min(2, Math.max(0, night.times - 1)); night.caught = null; };

/** He has got away, and is back at the last corner that was safe. The rounds begin again. */
export function fallBack(night: Night) {
    slacken(night);
    const [x, z] = night.course.corners[night.corner];
    Object.assign(night.me, { x, z, speed: 0 });
    night.guards = muster(night.course.rounds);
    night.free = 2.5;
}

/** They let him go, and for a while nobody looks at him twice. */
export function letGo(night: Night) {
    slacken(night);
    for (const g of night.guards) if (g.mode !== 'round') { g.mode = 'back'; g.clock = 0; g.path = []; g.heed = 0; } else g.heed = 0;
    night.free = GRACE;
}

export const barred = (night: Night, x: number, z: number) => solid(night.course.ground, x, z, .36);
