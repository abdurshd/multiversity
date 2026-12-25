/* What goes without a road: a landing craft in a swell and a loaded aircraft on its way down. The same rules as in `drive`: nobody fails, some arrive better. */
import { HALT, meet, wrap, type Going, type Hit, type Mount, type Reins, type Thing } from './drive';
import { swell } from './swell';
import { mix, smooth, type Track } from './track';

/** Metres behind the goal at which the water's edge lies. */
export const SHORE = 46;

/** The tide runs along the coast and carries every boat to the left. */
const tide = (z: number, long: number) => smooth(z, long * .2, long * .45) * (1 - smooth(z, long * .82, long * .95));

export function sail(go: Going, reins: Reins, dt: number, track: Track, mount: Mount, things: readonly Thing[]): Hit[] {
    const hits: Hit[] = [], follow = (rate: number) => 1 - Math.exp(-dt * rate), { long, half } = track, shore = long + SHORE, calm = mount.calm ?? 1;
    go.time += go.over ? 0 : dt;
    go.since += dt;
    go.off = track.off(go.x, go.z);
    go.idle = reins.steer ? 0 : go.idle + dt;
    const road = Math.atan(track.turn(go.z + 3)), aside = Math.abs(go.off), t = go.time + go.rest;
    go.wild = smooth(aside, half, half + 9);

    // the rudder answers slowly, and better with way on
    go.steer += ((go.over ? 0 : reins.steer) - go.steer) * follow(2.6);
    const slope = (dx: number, dz: number, reach: number) => { const at = (k: number) => swell(go.x + dx * reach * k, go.z + dz * reach * k, t, shore) * calm; return (at(1) - at(-1)) / (2 * reach); };
    const sin = Math.sin(go.head), cos = Math.cos(go.head), along = slope(sin, cos, mount.reach), across = slope(cos, -sin, 2);
    let spin = go.steer * mount.turn * (.35 + go.speed / mount.top * .65) - across * .34 * (go.over ? 0 : 1);
    const home = go.over ? 1.4 : reins.steer ? 0 : .12 + smooth(go.idle, .4, 1.8) * .5;
    const wish = road - Math.max(-.5, Math.min(.5, (go.off + 1.4) * (aside > half ? .04 : .022)));
    spin += Math.max(-1, Math.min(1, wrap(wish - go.head) * 1.5)) * home;
    if (aside > 34 && Math.sign(go.off) * Math.sin(go.head - road) > -.2) spin -= Math.sign(go.off) * smooth(aside, 34, 60) * .9;
    const about = wrap(go.head - road);
    if (Math.abs(about) > .95) spin -= Math.sign(about) * (Math.abs(about) - .95) * 4;
    go.head = wrap(go.head + spin * dt);
    go.way = wrap(go.way + wrap(go.head - go.way) * follow(mount.grip));

    const soft = meet(go, dt, track, mount, things, road, hits);
    // she runs down the face of a wave and labours up the back of the next
    const wanted = (reins.gas > 0 ? mix(mount.cruise, mount.top, reins.gas) : reins.gas < 0 ? mix(mount.cruise, mount.slow, -reins.gas) : mount.cruise) * soft * mix(1, mount.wild, go.wild) * (1 - Math.max(-.22, Math.min(.3, along * 1.15)));
    go.speed += (wanted - go.speed) * follow(wanted > go.speed ? mount.gain * (go.since < 1.6 ? .4 : 1) : mount.brake);
    if (go.over) { const left = long + HALT - go.z; go.speed = left < .1 ? 0 : Math.min(go.speed + dt * 2, left * .9 + .12); }
    go.x += (Math.sin(go.way) * go.speed + (go.over ? 0 : tide(go.z, long) * .95)) * dt;
    go.z += Math.cos(go.way) * go.speed * dt;
    go.gone += go.speed * dt;

    // afloat until the keel finds sand
    const bed = track.ground(go.x, go.z) + .55, level = (swell(go.x, go.z, t, shore) * 2 + swell(go.x + sin * mount.reach, go.z + cos * mount.reach, t, shore) + swell(go.x - sin * mount.reach, go.z - cos * mount.reach, t, shore)) / 4 * calm, before = go.y;
    const aground = smooth(bed - level, -.5, .1);
    go.y += (Math.max(level, bed) - go.y) * follow(5);
    const rise = (go.y - before) / Math.max(dt, .0001);
    // the flat bow comes down hard behind a steep one
    if (go.rise > .55 && rise < go.rise - .02 && along < -.07 && go.speed > 4.5 && go.since > .5 && !go.air && !go.over) { go.air = true; hits.push({ blow: 'wave', force: .22 + go.speed / mount.top * .16, x: go.x + sin * (mount.reach + .6), z: go.z + cos * (mount.reach + .6), id: '' }); }
    if (rise < 0 && along > .02) go.air = false;
    go.rise += (rise - go.rise) * follow(12);
    go.pitch += (Math.atan(along) * 1.15 * (1 - aground) + aground * .03 - go.pitch) * follow(4.2);
    go.lean += ((-Math.atan(across) * 1.1 - go.steer * go.speed / mount.top * .1) * (1 - aground * .9) - go.lean) * follow(3.2);
    go.done = Math.min(1, go.z / long);
    if (go.over) go.rest += dt;
    else if (go.z >= long) go.over = true;
    return hits;
}

// ─── In the air ────────────────────────────────────────────────────────────
/** The airfield, in metres along the way: its fence, the start of the runway, the last point to come down, the lower side of the cloud. */
export const FIELD = { fence: 2985, sill: 3040, last: 3235, ceiling: 158, again: 1790 };

/** Height that keeps the wheels off the roofs. */
const roofs = (z: number) => z < 1500 ? 40 : z < 2900 ? 27 : z < FIELD.sill ? mix(24, 4, smooth(z, 2900, FIELD.sill - 10)) : 0;

export function fly(go: Going, reins: Reins, dt: number, track: Track, mount: Mount, things: readonly Thing[]): Hit[] {
    const hits: Hit[] = [], follow = (rate: number) => 1 - Math.exp(-dt * rate), { long } = track;
    go.time += go.over ? 0 : dt;
    go.since += dt;
    go.off = track.off(go.x, go.z);
    const road = Math.atan(track.turn(go.z + 30)), aside = Math.abs(go.off), helped = go.rounds > 0;
    const steer = go.over || go.away ? 0 : reins.steer, gas = go.over || go.away ? 0 : reins.gas;
    go.idle = steer ? 0 : go.idle + dt;
    go.steer += (steer - go.steer) * follow(2.4);

    // left alone she holds the radio beam, though not closely; low down the crosswind is felt
    const low = go.air ? smooth(go.z, FIELD.fence - 900, FIELD.fence) : 1, home = go.away ? 1 : (steer ? (helped ? .5 : 0) : .2 + smooth(go.idle, .5, 2) * .8);
    const wish = road - Math.max(-.3, Math.min(.3, go.off * mix(.0036, .011, low)));
    let spin = go.steer * mount.turn * (go.air ? 1 : .32);
    spin += Math.max(-.2, Math.min(.2, wrap(wish - go.head) * 1.1)) * home;
    if (aside > 90) spin -= Math.sign(go.off) * smooth(aside, 90, 190) * .3 * (Math.sign(go.off) * Math.sin(go.head - road) > -.16 ? 1 : 0);
    const about = wrap(go.head - road);
    if (Math.abs(about) > .6) spin -= Math.sign(about) * (Math.abs(about) - .6) * 3;
    go.head = wrap(go.head + spin * dt);
    go.way = wrap(go.way + wrap(go.head - go.way) * follow(go.air ? mount.grip : 6));

    const inside = go.air ? smooth(go.y, FIELD.ceiling - 8, FIELD.ceiling + 20) * (1 - smooth(go.y, 226, 250)) : 0;
    const soft = go.air && go.y > FIELD.ceiling ? meet(go, dt, track, mount, things, road, hits) : 1;
    const rough = (.3 + inside * .9 + (soft < 1 ? 2.4 : 0)) * (go.air ? 1 : 0);

    if (go.air) {
        // nose down she gathers speed, nose up she loses it
        const wanted = mix(mount.cruise, gas > 0 ? mount.top : mount.slow, Math.abs(gas)) * soft * (go.away ? 1.02 : 1 - low * .06);
        go.speed += (wanted - go.speed) * follow(wanted > go.speed ? mount.gain : mount.brake);
        const slope = (track.y(go.z + 20) - track.y(go.z)) / 20, over = go.z > FIELD.sill - 25, path = track.y(go.z);
        let climb = slope * go.speed + Math.max(-7, Math.min(7, (path - go.y) * .32)) * (gas ? (helped ? .5 : .12) : .75);
        climb += gas > 0 ? -gas * 9.5 : -gas * 8;
        // over the runway: pull up and she floats, do nothing and she drops the last metres
        const drop = helped ? -3.9 : -5;
        if (over && !go.away) climb = gas < 0 ? mix(drop, -1.1 - Math.min(go.y, 20) * .28, Math.min(1, -gas * 1.6)) : gas > 0 ? -7.4 : drop;
        if (over && !go.away && go.z > FIELD.last - 60) climb = Math.min(climb, helped ? -9 : climb);
        if (go.away) climb = 21;
        go.rise += (climb - go.rise) * follow(go.away ? 1.2 : over ? 2.6 : 1.9);
        go.y += (go.rise + Math.sin(go.time * 2.7) * rough * .55 + Math.sin(go.time * 5.3 + 1) * rough * .35) * dt;
        const floor = go.away ? 0 : track.ground(go.x, go.z) + roofs(go.z);
        if (go.y < floor && go.z < FIELD.sill) {
            go.y += (floor - go.y) * follow(3);
            go.rise = Math.max(go.rise, 1.5);
            // an aerial or the top of a chimney
            if (go.since > 2.4) { go.since = 0; go.hits++; hits.push({ blow: 'cart', force: .5, x: go.x, z: go.z, id: '' }); }
        }
        go.y = Math.min(go.y, 268);
        // too high or too far to the side: up into the cloud and round again, once
        if (!go.away && !helped && (go.z > FIELD.last || (go.z > FIELD.sill - 15 && go.z < FIELD.sill + 60 && aside > 24))) { go.away = true; go.rounds++; }
        if (go.away && go.y > FIELD.ceiling + 14) {
            const z = FIELD.again;
            Object.assign(go, { away: false, z, x: track.x(z), y: FIELD.ceiling + 9, rise: -3, head: Math.atan(track.turn(z)), way: Math.atan(track.turn(z)), idle: 9 });
        }
        if (go.z >= FIELD.sill && !go.away && go.y <= 0) {
            const sink = -go.rise;
            go.y = 0;
            hits.push({ blow: 'tyres', force: Math.min(1, .25 + sink * .11), x: go.x, z: go.z, id: '' });
            if (!go.sink) { go.sink = Math.max(.01, sink); go.aside = aside; }
            // a hard one throws her up again
            if (sink > 4.4 && go.gone > 0 && go.rest === 0 && go.since > .8) { go.rise = 2.1; go.since = 0; } else { go.air = false; go.rise = 0; }
        }
    } else {
        const room = Math.max(0, long - go.z);
        go.speed = Math.min(go.speed, Math.sqrt(2 * (gas > 0 ? 2.75 : 2.6) * room + 64));
        if (go.over) { const left = long + HALT - go.z; go.speed = left < .1 ? 0 : Math.min(go.speed, left * .75 + .3); }
        go.y = 0;
    }
    const wind = go.air ? mix(1.6, 3, low) * Math.sin(go.z / 260 + 1) + Math.sin(go.time * 1.3) * rough : 0;
    go.x += (Math.sin(go.way) * go.speed + wind) * dt;
    go.z += Math.cos(go.way) * go.speed * dt;
    go.gone += go.speed * dt;
    go.wild = 0;
    go.pitch += ((go.air ? Math.atan2(go.rise, go.speed) * .8 + (go.z > FIELD.sill - 60 ? .07 : 0) + Math.sin(go.time * 2.1) * rough * .008 : .012) - go.pitch) * follow(3.2);
    // the wings show the way into the turn
    go.lean += ((go.air ? (go.steer * .52 + (spin - go.steer * mount.turn) * 1.4) * mount.lean + Math.sin(go.time * 1.9) * rough * .018 + Math.sin(go.time * 4.1 + 2) * rough * .011 : 0) - go.lean) * follow(go.air ? 2.4 : 5);
    go.done = Math.min(1, go.z / long);
    if (go.over) go.rest += dt;
    else if (go.z >= long && !go.air) go.over = true;
    return hits;
}

/** A landing the crew will not talk about: at the first attempt, near the middle and softly. */
export const smoothly = (go: Going) => go.rounds === 0 && go.sink > 0 && go.sink < 3.3 && go.aside < 11;
