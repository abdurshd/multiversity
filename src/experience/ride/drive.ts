/* How a mount moves: speed, weight, grip and what happens when it runs into something. Metres and seconds, no drawing. */
import { fly, sail } from './craft';
import { mix, smooth, type Track } from './track';

export interface Mount {
    /** Metres a second: flat out, when nobody presses anything, and held back. */
    top: number;
    cruise: number;
    slow: number;
    /** How briskly it gathers speed and how hard it brakes. */
    gain: number;
    brake: number;
    /** Turn at full lock, in radians a second. */
    turn: number;
    /** How closely the way it goes follows the way it points. */
    grip: number;
    /** Half its width. */
    half: number;
    /** Distance from the middle to the front feet or wheels. */
    reach: number;
    /** Share of the speed that is left off the road. */
    wild: number;
    gravity: number;
    /** Lean into a turn, in radians. */
    lean: number;
    /** What it goes on when it has neither feet nor wheels on the road; see `craft`. */
    craft?: 'boat' | 'plane';
    /** Share of the swell of the open sea that a boat meets; a river has little. */
    calm?: number;
}

export type Blow = 'cart' | 'stone' | 'ice' | 'reeds' | 'drift' | 'shy' | 'gust' | 'wave' | 'mine' | 'tyres';

/** Something on or beside the road. */
export interface Thing {
    id: string;
    z: number;
    /** Metres from the middle of the road; + is the left-hand side as one rides. */
    off: number;
    radius: number;
    /** Half its length along the road. */
    long?: number;
    /** Metres a second along the road; below zero it comes towards the rider. */
    pace?: number;
    /** Goes no further than this. */
    until?: number;
    /** Swerves on the way: at this point of the road, by this much. */
    weave?: readonly (readonly [number, number])[];
    /** Metres a second to the left with the current. What has gone by comes back on the right. */
    drift?: number;
    blow: Blow;
    /** Share of the speed lost in the collision. */
    loss: number;
    /** Ridden through, not into. */
    soft?: boolean;
}

export interface Hit { blow: Blow; force: number; x: number; z: number; id: string }

export interface Going {
    x: number;
    z: number;
    y: number;
    /** Climb in metres a second while in the air or on the springs. */
    rise: number;
    air: boolean;
    /** Where it points and where it goes. */
    head: number;
    way: number;
    speed: number;
    steer: number;
    lean: number;
    pitch: number;
    time: number;
    /** Metres ridden, for strides and wheels. */
    gone: number;
    off: number;
    /** 0 on the road, 1 in open country. */
    wild: number;
    /** Share of the road behind. */
    done: number;
    /** Seconds since the last collision. */
    since: number;
    hits: number;
    idle: number;
    over: boolean;
    /** Seconds since the goal was reached. */
    rest: number;
    /** Things pushed aside for good. */
    struck: Set<string>;
    /** Of an aircraft: approaches broken off, how hard and how far from the middle it came down, and whether it is climbing away. */
    rounds: number;
    sink: number;
    aside: number;
    away: boolean;
}

const START_SPEED = .62;
/** Where everybody comes to a halt, in metres behind the goal. */
export const HALT = 11;

export function setOff(track: Track, mount: Mount, from = 0): Going {
    const z = from * track.long, x = track.x(z) , head = Math.atan(track.turn(z)), flies = mount.craft === 'plane' && track.y(z) > 3;
    return {
        x, z, y: flies ? track.y(z) : mount.craft ? 0 : track.ground(x, z), rise: 0, air: flies, head, way: head, speed: mount.cruise * (flies ? 1 : START_SPEED), steer: 0, lean: 0, pitch: 0, time: 0, gone: 0, off: 0, wild: 0, done: from,
        since: 9, hits: 0, idle: 0, over: false, rest: 0, struck: new Set(), rounds: 0, sink: mount.craft === 'plane' && !flies ? 1 : 0, aside: 0, away: false,
    };
}

export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

const DRIFTS = 36;
/** Where a thing is now. */
export function place(thing: Thing, time: number, track: Track): [x: number, z: number] {
    let z = thing.z + (thing.pace ?? 0) * time, off = thing.off;
    if (thing.until !== undefined) z = Math.min(z, thing.until);
    for (const [at, by] of thing.weave ?? []) off += by * Math.max(0, 1 - ((z - at) / 26) ** 2);
    if (thing.drift) off = ((off + thing.drift * time + DRIFTS) % (DRIFTS * 2) + DRIFTS * 2) % (DRIFTS * 2) - DRIFTS;
    const slope = track.turn(z), k = Math.sqrt(1 + slope * slope);
    return [track.x(z) + off / k, z - off * slope / k];
}

export interface Reins { steer: number; gas: number }

/** Soft things that still cost something. */
const HEAVY = new Set<Blow>(['ice', 'gust', 'wave', 'mine']);

/** Runs into what is in the way, or through it. Returns the share of the speed that is left while inside something soft. */
export function meet(go: Going, dt: number, track: Track, mount: Mount, things: readonly Thing[], road: number, hits: Hit[]) {
    const fast = go.speed / mount.top, follow = (rate: number) => 1 - Math.exp(-dt * rate);
    let soft = 1;
    for (const thing of things) {
        if (go.struck.has(thing.id) && !thing.soft) continue;
        const long = (thing.long ?? 0), [tx, tz] = place(thing, go.time, track);
        if (Math.abs(tz - go.z) > long + thing.radius + mount.reach + 3) continue;
        const slope = Math.atan(track.turn(tz)), sin = Math.sin(slope), cos = Math.cos(slope);
        // the nearest point of its long middle line to the front and to the back of the mount
        let near = 9, nx = 0, nz = 1;
        for (const end of thing.soft ? [.4] : [1, 0, -.8]) {
            const px = go.x + Math.sin(go.head) * mount.reach * end - tx, pz = go.z + Math.cos(go.head) * mount.reach * end - tz;
            const along = Math.max(-long, Math.min(long, px * sin + pz * cos)), dx = px - sin * along, dz = pz - cos * along, d = Math.hypot(dx, dz) - thing.radius - mount.half;
            if (d < near) { near = d; const l = Math.hypot(dx, dz) || 1; nx = dx / l; nz = dz / l; }
        }
        if (near >= 0 || go.over) continue;
        if (thing.soft) {
            soft = Math.min(soft, 1 - thing.loss);
            if (!go.struck.has(thing.id)) {
                go.struck.add(thing.id);
                if (HEAVY.has(thing.blow)) { go.hits++; go.since = 0; go.speed *= 1 - thing.loss; }
                hits.push({ blow: thing.blow, force: fast * (HEAVY.has(thing.blow) ? 1 : .35), x: tx, z: tz, id: thing.id });
            }
            continue;
        }
        go.x -= nx * near;
        go.z -= nz * near;
        const into = -(Math.sin(go.way) * nx + Math.cos(go.way) * nz);
        // it slides off instead of standing against it
        if (into > 0) go.way = wrap(go.way + wrap(Math.atan2(nx, nz) - go.way) * .2 * into);
        go.head = wrap(go.head + wrap(road + Math.sign(nx * Math.cos(road) - nz * Math.sin(road) || 1) * .5 - go.head) * follow(3));
        if (go.since > 1 && into > .12) {
            const force = Math.min(1, fast * (.35 + into));
            go.speed *= 1 - thing.loss * Math.min(1, .35 + into);
            go.since = 0;
            go.hits++;
            hits.push({ blow: thing.blow, force, x: go.x - nx * mount.half, z: go.z - nz * mount.half, id: thing.id });
        }
    }
    return soft;
}

/** Advances the ride by a short step and tells what was hit. */
export function drive(go: Going, reins: Reins, dt: number, track: Track, mount: Mount, things: readonly Thing[]): Hit[] {
    if (mount.craft) return (mount.craft === 'boat' ? sail : fly)(go, reins, dt, track, mount, things);
    const hits: Hit[] = [], follow = (rate: number) => 1 - Math.exp(-dt * rate);
    go.time += go.over ? 0 : dt;
    go.since += dt;
    go.off = track.off(go.x, go.z);
    const aside = Math.abs(go.off), ice = track.bed(go.x, go.z), road = Math.atan(track.turn(go.z + 3));
    go.wild = smooth(aside, track.half * .92, track.half + 1.6) * (1 - ice * .7);
    go.idle = reins.steer ? 0 : go.idle + dt;

    // the hands
    go.steer += ((go.over ? 0 : reins.steer) - go.steer) * follow(reins.steer ? 5.5 : 8);
    const fast = go.speed / mount.top;
    let spin = go.steer * mount.turn * go.speed / (go.speed + 3.2) * (1.12 - fast * .3);
    // left alone, the mount finds the road by itself, and keeps to its side of it
    // at full speed it needs a hand in the bends
    const home = go.over ? 1 : Math.abs(reins.steer) > .1 ? 0 : .15 + smooth(go.idle, .25, 1.3) * (reins.gas > .2 ? .4 : .85);
    const lane = -Math.min(1.1, track.half * .3);
    const wish = road - Math.max(-.62, Math.min(.62, (go.off - lane) * (aside > track.half ? .055 : .032)));
    spin += Math.max(-1, Math.min(1, wrap(wish - go.head) * 1.9)) * home;
    // nobody rides back, and nobody gets lost
    const lost = smooth(aside, 34, 60);
    if (lost && Math.sign(go.off) * Math.sin(go.head - road) > -.2) spin -= Math.sign(go.off) * lost * 1.5;
    const about = wrap(go.head - road);
    if (Math.abs(about) > 1.15) spin -= Math.sign(about) * (Math.abs(about) - 1.15) * 6;
    go.head = wrap(go.head + spin * dt);
    go.way = wrap(go.way + wrap(go.head - go.way) * follow(mount.grip * mix(1, .26, ice) * (go.air ? .1 : 1)));

    // the pace
    let wanted = go.over ? 0 : reins.gas > 0 ? mix(mount.cruise, mount.top, reins.gas) : reins.gas < 0 ? mix(mount.cruise, mount.slow, -reins.gas) : mount.cruise;
    const soft = meet(go, dt, track, mount, things, road, hits);
    wanted *= mix(1, mount.wild, go.wild) * soft * (1 - Math.min(.35, Math.max(-.12, go.pitch * .9)));
    go.speed += (wanted - go.speed) * follow(wanted > go.speed ? mount.gain * (go.since < 1.2 ? .55 : 1) : go.over ? .95 : reins.gas < 0 ? mount.brake : mount.brake * .55);
    if (go.over) {
        // it rolls out and stops at the same place, however fast it came
        const left = track.long + HALT - go.z;
        go.speed = left < .15 ? 0 : Math.min(go.speed + dt * 4, left * Math.max(.75, go.speed / (left + 2)));
        if (go.speed < .12) go.speed = 0;
    }
    go.x += Math.sin(go.way) * go.speed * dt;
    go.z += Math.cos(go.way) * go.speed * dt;
    go.gone += go.speed * dt;

    // over humps it leaves the ground
    const here = track.ground(go.x, go.z), climb = (track.ground(go.x + Math.sin(go.way) * 1.4, go.z + Math.cos(go.way) * 1.4) - here) / 1.4 * go.speed;
    if (go.air) {
        go.rise -= mount.gravity * dt;
        go.y += go.rise * dt;
        if (go.y <= here) {
            const thud = climb - go.rise;
            go.y = here;
            go.air = false;
            if (thud > 2.2) hits.push({ blow: 'drift', force: Math.min(.8, thud * .12), x: go.x, z: go.z, id: '' });
            go.rise = climb;
        }
    } else {
        const fall = go.rise - mount.gravity * dt;
        if (climb < fall - .35 && go.speed > 4) { go.air = true; go.rise = fall; go.y += fall * dt; }
        else { go.rise = climb; go.y = here; }
    }
    const nose = Math.sin(go.head) * mount.reach, front = Math.cos(go.head) * mount.reach;
    const slope = Math.atan2(track.ground(go.x + nose, go.z + front) - track.ground(go.x - nose, go.z - front), mount.reach * 2);
    go.pitch += ((go.air ? go.pitch * .4 + Math.atan2(go.rise, go.speed + 2) * .5 : slope) - go.pitch) * follow(go.air ? 3 : 9);
    const side = Math.atan2(track.ground(go.x + front / mount.reach * mount.half, go.z - nose / mount.reach * mount.half) - track.ground(go.x - front / mount.reach * mount.half, go.z + nose / mount.reach * mount.half), mount.half * 2);
    go.lean += (spin * go.speed / mount.top * mount.lean + side * .55 - go.lean) * follow(6);

    go.done = Math.min(1, go.z / track.long);
    if (go.over) go.rest += dt;
    else if (go.z >= track.long) go.over = true;
    return hits;
}
