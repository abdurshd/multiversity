/* What the lens does on a battlefield beside watching: a low flight past the own front rank as the battle opens, and short cuts into the
   thick of it when something great happens. Any touch of the mouse or a key ends them; they never start while the player is busy. */
import { Vector3 } from 'three';
import { beastOf, escorts, guideOf, hasElephants } from '../battle/beasts';
import { isModernEra, type BattleState, type Unit } from '../battle/battleSim';
import { FIELD_METRE } from '../battle/scale';
import type { BattleDeployment } from '../types';
import { clearWay, type Clearance } from '../walk/clearance';

export interface Frame { position: Vector3; target: Vector3; fov: number }

/** Seconds along the front rank, and seconds up to the usual view. */
const ALONG = 3.1, RISE = 2.3;
/** Seconds one cut lasts, and the least time between two. */
const HOLD = { volley: 2.2, contact: 2.6, breach: 2.8 } as const;
type Moment = keyof typeof HOLD;
const REST = 9;

const head = 1.55 * FIELD_METRE;
const upright = (u: Unit) => u.state !== 'dead' && u.state !== 'rout';
const a = new Vector3(), b = new Vector3();

/** Read by the pointer: the first click during a cut only ends it. */
export const inset = { on: false, skip: () => { inset.on = false; } };

interface Plan { sim: BattleState | null; flight: number; heading: number; x: number; z: number; way: 1 | -1; off: number; settled: number; closed: boolean; done: Set<Moment>; moment: Moment | null; age: number; quiet: number; rest: number; frame: Frame; drift: Vector3; seen: number; moved: number }
const plan: Plan = { sim: null, flight: 0, heading: 0, x: 0, z: 0, way: 1, off: 0, settled: -1, closed: false, done: new Set(), moment: null, age: 0, quiet: 9, rest: 0, frame: { position: new Vector3(), target: new Vector3(), fov: 40 }, drift: new Vector3(), seen: 0, moved: 0 };

/** The player has clicked, typed or turned the wheel, or moved the mouse by so many pixels: no cut for a while, and what runs is over.
    A small movement of the mouse does not end anything. */
export function touched(pixels = Infinity) {
    plan.quiet = 0;
    plan.moved += pixels;
    if (plan.moved < 60) return;
    if (pixels === Infinity && plan.flight > .3 && plan.flight < ALONG + RISE) plan.flight = 99;
    inset.on = false;
}

const height = (field: BattleDeployment, x: number, z: number) => field.elevation?.(x, z) ?? 0;

/** The middle of the front rank that the flight passes. */
function muster(sim: BattleState) {
    const men = sim.units.filter(u => u.side === 'player' && upright(u) && u.type === 'infantry');
    if (!men.length) return false;
    const h = men[0].heading, sin = Math.sin(h), cos = Math.cos(h), front = Math.max(...men.map(u => u.x * sin + u.z * cos));
    const rank = men.filter(u => u.x * sin + u.z * cos > front - (isModernEra(sim.config) ? 9 : 2.4));
    plan.heading = h;
    plan.x = rank.reduce((n, u) => n + u.x, 0) / rank.length;
    plan.z = rank.reduce((n, u) => n + u.z, 0) / rank.length;
    return true;
}

/** Low before the faces of the first rank, moving along it. `t` runs from 0 to 1. */
function pass(sim: BattleState, field: BattleDeployment, t: number, out: Frame) {
    const sin = Math.sin(plan.heading), cos = Math.cos(plan.heading), { way } = plan, near = (isModernEra(sim.config) ? 6.5 : 6) + plan.off;
    const side = (-15 + t * 13) * way, fore = near + 1.5 - t * 1.6;
    out.position.set(plan.x + cos * side + sin * fore, 0, plan.z - sin * side + cos * fore);
    out.position.y = height(field, out.position.x, out.position.z) + head * (.86 + t * .34);
    const on = side + 11 * way;
    out.target.set(plan.x + cos * on + sin * 1.2, 0, plan.z - sin * on + cos * 1.2);
    out.target.y = height(field, out.target.x, out.target.z) + head * .84;
    out.fov = 36;
    return out;
}

/** How much farther out the flight may go to pass outside whatever walks before the ranks. */
const OUTER = [0, 9, 15];

/** An elephant fills the picture from close by, or hides the men behind it. */
function beastly(sim: BattleState, { position, target }: Frame) {
    return hasElephants(sim) && escorts(sim, 'player').map(guideOf).some(u => {
        if (!u) return false;
        const [x, z] = beastOf(u), dx = target.x - position.x, dz = target.z - position.z, long = Math.hypot(dx, dz), ox = x - position.x, oz = z - position.z, along = (ox * dx + oz * dz) / long;
        return Math.hypot(ox, oz) < 8 || along > 0 && along < 11 && Math.abs(ox * dz - oz * dx) / long < 4;
    });
}

function open(map: Clearance, frame: Frame) {
    return clearWay(map, a.copy(frame.target), b.copy(frame.position)) === 1;
}

/** A house close behind the men would be all there is to see. */
function walled(map: Clearance, { position, target }: Frame) {
    return clearWay(map, a.copy(target), b.copy(target).sub(position).setY(0).setLength(15).add(target)) < 1;
}

/** Where the lens is while the order of battle is read and for the first seconds after it, or null once the usual view takes over. */
export function overture(sim: BattleState, field: BattleDeployment, map: Clearance, usual: Frame, reading: boolean, dt: number): Frame | null {
    if (plan.sim !== sim) {
        Object.assign(plan, { sim, flight: 0, way: 1, off: 0, settled: -1, closed: false, moment: null, quiet: 9, rest: 0, seen: 0 });
        plan.done.clear();
        inset.on = false;
    }
    if (plan.flight > ALONG + RISE) return null;
    // the men march on while the lens passes them
    if (plan.closed || !muster(sim)) return null;
    const { frame } = plan;
    if (reading) {
        plan.seen += dt;
        // a wall or a wagon in the way: from the other end, farther out, or not at all; and rather where the sky stands behind the men than a house
        const { way, off } = plan, rate = () => {
            let shut = 0;
            for (const t of [0, .2, .4, .6, .8, 1]) {
                if (!open(map, pass(sim, field, t, frame)) || beastly(sim, frame)) return 9;
                if (walled(map, frame)) shut++;
            }
            return shut;
        };
        if (plan.settled < 0 || rate() > plan.settled) {
            let least = 9, best: [1 | -1, number] = [way, off];
            for (const far of OUTER) for (const from of [1, -1] as const) {
                Object.assign(plan, { way: from, off: far });
                const shut = rate();
                if (shut < least) { least = shut; best = [from, far]; }
            }
            Object.assign(plan, { way: best[0], off: best[1], settled: least });
            if (least === 9) { plan.closed = true; return null; }
        }
        return pass(sim, field, .06 * (1 - Math.exp(-plan.seen / 7)), frame);
    }
    plan.flight += dt;
    const t = Math.min(1, plan.flight / ALONG), eased = t * (1.25 - .25 * t);
    pass(sim, field, .06 + .94 * eased, frame);
    if (plan.flight <= ALONG) return frame;
    // up over the ranks to where the field is seen whole
    const u = Math.min(1, (plan.flight - ALONG) / RISE), k = u * u * u * (u * (u * 6 - 15) + 10);
    // it swings round the men like a crane; in a straight line it would stare at the grass on its way
    a.copy(frame.position).sub(frame.target);
    b.copy(usual.position).sub(usual.target);
    const flatA = Math.hypot(a.x, a.z), flatB = Math.hypot(b.x, b.z), from = Math.atan2(a.x, a.z), turn = Math.atan2(Math.sin(Math.atan2(b.x, b.z) - from), Math.cos(Math.atan2(b.x, b.z) - from));
    const far = Math.exp(Math.log(a.length()) * (1 - k) + Math.log(b.length()) * k), way = from + turn * k, lift = Math.atan2(a.y, flatA) * (1 - k) + Math.atan2(b.y, flatB) * k + Math.sin(k * Math.PI) * .1;
    frame.target.lerp(usual.target, k * k * (3 - 2 * k));
    frame.position.set(Math.sin(way) * Math.cos(lift), Math.sin(lift), Math.cos(way) * Math.cos(lift)).multiplyScalar(far).add(frame.target);
    frame.position.y = Math.max(frame.position.y, height(field, frame.position.x, frame.position.z) + head * 1.2);
    frame.fov += (usual.fov - frame.fov) * k;
    return frame;
}

/** Picks the file round which most is happening. */
function crowded(sim: BattleState, wanted: (u: Unit) => boolean) {
    const men = sim.units.filter(wanted);
    let best: Unit | null = null, most = 0;
    for (const u of men) {
        const n = men.filter(v => Math.abs(v.x - u.x) < 9 && Math.abs(v.z - u.z) < 9).length;
        if (n > most) { most = n; best = u; }
    }
    return best && most > 3 ? best : null;
}

function happening(sim: BattleState): [Moment, Unit, number] | null {
    const { done } = plan, foeOf = (u: Unit) => sim.units[u.target] as Unit | undefined;
    if (!done.has('breach') && sim.routTimer > .1 && !sim.outcome) {
        const u = crowded(sim, v => v.state === 'rout');
        if (u) return ['breach', u, u.heading];
    }
    if (!done.has('contact')) {
        const u = crowded(sim, v => { const foe = foeOf(v); return v.side === 'player' && v.state === 'fight' && !!foe && Math.hypot(foe.x - v.x, foe.z - v.z) < 4.6; });
        if (u) return ['contact', u, u.heading];
    }
    if (!done.has('volley') && (sim.config.era === 'musket' || isModernEra(sim.config))) {
        const u = crowded(sim, v => v.side === 'player' && v.state === 'fight' && v.type === 'infantry' && sim.time - v.lastAttack < 1.2);
        if (u) return ['volley', u, u.heading];
    }
    return null;
}

/** A horse is long, and rears. */
const room = (u: Unit) => u.type === 'cavalry' ? 6.5 : 3.2;

/** How many men stand in the lens's face on its way to the target. */
function backs(sim: BattleState, x: number, z: number, u: number, v: number) {
    const long = Math.hypot(u - x, v - z) || 1, dx = (u - x) / long, dz = (v - z) / long;
    let n = 0;
    for (const man of sim.units) {
        if (man.state === 'dead') continue;
        const ox = man.x - x, oz = man.z - z, along = ox * dx + oz * dz, across = Math.abs(ox * dz - oz * dx);
        if (Math.hypot(ox, oz) < room(man)) n += 9;
        else if (along > 0 && along < 9 && across < .8 + along * .45) n += man.type === 'cavalry' ? 2 : 1;
    }
    return n;
}

/** A place low beside the men from which nothing stands in the way, or a little above their heads where the press is thick. */
function find(sim: BattleState, field: BattleDeployment, map: Clearance, moment: Moment, at: Unit, heading: number) {
    const { frame, drift } = plan;
    const ways: [aside: number, ahead: number][] = moment === 'volley' ? [[9, 6.5], [-9, 6.5], [11, 3], [-11, 3]]
        : moment === 'contact' ? [[12, 1.5], [-12, 1.5], [15, 1], [-15, 1], [13, -4], [-13, -4], [10, -9], [-10, -9]] : [[5, 15], [-5, 15], [10, 11], [-10, 11]];
    // riders need more room than men on foot, or their horses fill the picture
    const sin = Math.sin(heading), cos = Math.cos(heading), away = at.type === 'cavalry' ? 1.55 : 1;
    for (const over of [1, 2.5]) for (const [side, before] of ways) {
        const aside = side * away, ahead = before * away, x = at.x + cos * aside + sin * ahead, z = at.z - sin * aside + cos * ahead;
        frame.position.set(x, height(field, x, z) + head * (moment === 'breach' ? .8 : .98) * over, z);
        frame.target.set(at.x + sin * .6, height(field, at.x, at.z) + head * .84, at.z + cos * .6);
        frame.fov = moment === 'breach' ? 40 : 38;
        const crowd = backs(sim, x, z, at.x, at.z);
        if (!open(map, frame) || walled(map, frame) || over === 1 && crowd > 1 || crowd > 9) continue;
        // along the line, or before those who run
        drift.set(-cos * Math.sign(aside) * .9, .12, sin * Math.sign(aside) * .9);
        if (moment === 'breach') drift.set(sin * 5.4, .1, cos * 5.4);
        return true;
    }
    return false;
}

/** The cut that runs, if one does. A new one begins only when the player has let the mouse rest. */
export function cutIn(sim: BattleState, field: BattleDeployment, map: Clearance, free: boolean, dt: number): { frame: Frame; fresh: boolean } | null {
    plan.quiet += dt;
    plan.rest -= dt;
    if (inset.on && plan.moment) {
        plan.age += dt;
        const { x, z } = plan.frame.position;
        // whoever runs into the lens ends the cut
        if (!free || plan.age > HOLD[plan.moment] || sim.outcome || sim.units.some(u => u.state !== 'dead' && Math.hypot(u.x - x, u.z - z) < room(u) * .62)) inset.on = false;
        else {
            plan.frame.position.addScaledVector(plan.drift, dt);
            plan.frame.target.addScaledVector(plan.drift, dt * .8);
            const least = height(field, plan.frame.position.x, plan.frame.position.z) + 1.7;
            if (plan.frame.position.y < least) plan.frame.position.y = least;
            return { frame: plan.frame, fresh: false };
        }
    }
    if (!free || sim.outcome || plan.quiet < 1.6 || plan.rest > 0 || plan.flight < ALONG + RISE && !plan.closed) return null;
    const event = happening(sim);
    if (!event) return null;
    const [moment, at, heading] = event;
    plan.rest = .4;
    if (!find(sim, field, map, moment, at, heading)) return null;
    plan.done.add(moment);
    plan.moment = moment;
    plan.age = plan.moved = 0;
    plan.rest = REST;
    inset.on = true;
    return { frame: plan.frame, fresh: true };
}

/** When the day is won: down among the men who cheer, turning slowly round their colours. */
export function triumph(sim: BattleState, field: BattleDeployment, map: Clearance, since: number): Frame | null {
    if (sim.outcome === 'defeat' || since < 1.2) return null;
    const { frame } = plan;
    if (plan.seen >= 0) {
        const u = crowded(sim, v => v.side === 'player' && upright(v) && v.type !== 'cavalry');
        if (!u) return null;
        plan.x = u.x; plan.z = u.z; plan.heading = u.heading;
        plan.seen = -1;
    }
    for (const over of [1.5, 3]) for (const base of [.5, -.5, 1.2, -1.2, 2.4]) {
        const turn = plan.heading + base + since * .035, far = 13 + over * 2.4 - Math.min(3, since * .3);
        frame.position.set(plan.x + Math.sin(turn) * far, 0, plan.z + Math.cos(turn) * far);
        frame.position.y = height(field, frame.position.x, frame.position.z) + head * over;
        frame.target.set(plan.x, height(field, plan.x, plan.z) + head * 1.02, plan.z);
        frame.fov = 40;
        if (open(map, frame)) return frame;
    }
    return null;
}
