/* Drives the vehicles of a street along their lanes. They keep their distance, stop for the player, call out, and go round him if he stays. */
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { sound } from '../../audio/sound';
import type { Live, Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { walled } from '../../walk/clearance';
import { walker, type Mover } from '../../walk/walkState';
import { FLEET, type Craft } from './fleet';
import { along, layWay, type Lane, type Way } from './lanes';
import type { Setting, Troupe } from './troupe';

/** Metres a second, gained and lost in a second. */
const GAIN = 1.1, BRAKE = 2.6;

interface Rig {
    craft: Craft; way: Way; haste: number; halt?: readonly [number, number];
    s: number; v: number; turned: number;
    /** Which way it goes along the lane, and whether it turns back at the ends. */
    dir: number; shuttle: boolean;
    /** Sideways from the lane, in metres, and where it wants to be. */
    off: number; aim: number;
    waited: number; stuck: number; free: number; called: number; rest: number; rested: boolean;
    /** How high it reaches in the scene. */
    top: number;
    body: number; wheels: { copy: number; at: Vector3; radius: number; flat: boolean; spin: number }[];
    first: number; movers: Mover[];
    x: number; z: number; facing: number;
}

const a = { x: 0, z: 0 }, b = { x: 0, z: 0 }, q = { x: 0, z: 0 };
const matrix = new Matrix4(), part = new Matrix4(), spin = new Matrix4(), place = new Vector3(), size = new Vector3(), turn = new Quaternion(), euler = new Euler(0, 0, 0, 'YXZ');

export function traffic(lanes: readonly Lane[], set: Setting): Troupe {
    const { metre, floor, stock, puffs, ground } = set, members: Member[] = [], rigs: Rig[] = [];
    let seen = 0;
    for (const lane of lanes) {
        const way = layWay(lane, metre);
        lane.craft.forEach((id, i) => {
            const craft: Craft = FLEET[id], n = seen++, long = way.loop ? way.long : way.long + (craft.front + craft.back) * metre;
            const rig: Rig = {
                craft, way, haste: (lane.haste ?? 1) * (.94 + (n * 7 % 5) * .03), halt: lane.halt, s: ((lane.from ?? .3) - i / lane.craft.length) * long, v: craft.pace, turned: n, dir: 1, shuttle: !!lane.shuttle, off: 0, aim: 0, waited: 0, stuck: 0, free: 0, called: -9, rest: 0, rested: false,
                top: floor, body: craft.body ? stock.add(craft.body) : -1, wheels: [], first: members.length, movers: [], x: 0, z: 0, facing: 0,
            };
            if (rig.s < -craft.front * metre) rig.s += long;
            if (rig.body >= 0) rig.top = floor + stock.top(rig.body) * metre;
            for (const w of craft.wheels ?? []) for (const at of w.at) rig.wheels.push({ copy: stock.add(w.build), at: new Vector3(...at), radius: w.radius, flat: !!w.flat, spin: n * 1.3 });
            for (const t of craft.team ?? []) members.push({ kind: t.kind, position: [0, floor, 0], clip: 'walk', size: t.size, phase: n * 1.7 + t.at[0] });
            for (const c of craft.crew ?? []) members.push({ kind: c.kinds[n % c.kinds.length], position: [0, floor, 0], clip: c.clip, phase: n * 2.3, tint: c.tint?.[n % c.tint.length] });
            if (!craft.high) for (let k = 0; k < Math.max(1, Math.round((craft.front + craft.back) / (craft.half * 1.7))); k++) rig.movers.push({ x: 1e6, z: 1e6, r: (craft.half + .12) * metre, top: rig.top });
            rigs.push(rig);
        });
    }
    const clips: ClipName[] = [];
    if (rigs.some(r => r.craft.team || r.craft.crew?.some(c => c.foot))) clips.push('idle', 'walk');
    if (rigs.some(r => r.craft.team && r.craft.pace * r.haste > 1.5)) clips.push('trot');

    /** The rig's own line `d` metres ahead of its middle. */
    const ahead = (r: Rig, d: number, out: { x: number; z: number }) => {
        along(r.way, r.s + d * metre, out);
        if (r.off) { const c = Math.cos(r.facing), s = Math.sin(r.facing); out.x += c * r.off * metre; out.z -= s * r.off * metre; }
        return out;
    };
    /** Metres of open road before the front, and whether it is the player who stands there. What is higher than the lens waits for the lens as well. */
    const look = (r: Rig, reach: number) => {
        const wide = (r.craft.half + .5) * metre, { lens } = walker, over = walker.active && r.top > lens.y - metre * .3;
        for (let d = r.craft.front + .2; d < r.craft.front + reach; d += .7) {
            ahead(r, d * r.dir, q);
            if (walker.active && Math.hypot(walker.position.x - q.x, walker.position.z - q.z) < wide + metre * .15) return { room: d - r.craft.front, player: true };
            if (over && Math.hypot(lens.x - q.x, lens.z - q.z) < wide + metre * .3) return { room: d - r.craft.front, player: false };
            if (r.free > 0) continue;
            for (const o of rigs) {
                if (o === r || o.craft.high) continue;
                for (const m of o.movers) if (Math.hypot(m.x - q.x, m.z - q.z) < wide - metre * .2 + m.r * .8) return { room: d - r.craft.front, player: false };
            }
        }
        return CLEAR;
    };
    const CLEAR = { room: 99, player: false };
    const passable = (r: Rig, off: number) => {
        if (!walker.plan) return false;
        const c = Math.cos(r.facing), s = Math.sin(r.facing);
        for (let d = 0; d < r.craft.front + 7; d += 1.1) for (const edge of [-r.craft.half, 0, r.craft.half]) {
            along(r.way, r.s + d * metre, q);
            if (walled(walker.plan, q.x + c * (off + edge) * metre, q.z - s * (off + edge) * metre)) return false;
        }
        return true;
    };

    const run = (live: Live[], from: number, now: number, dt: number) => {
        let loud = 0, noise: Craft['noise'];
        for (const r of rigs) {
            const { craft, way } = r, cruise = craft.pace * r.haste, tail = craft.back * metre, nose = craft.front * metre;
            // look, then drive
            let wish = cruise;
            if (!craft.high) {
                const seen = look(r, 1.6 + r.v * r.v / (2 * BRAKE) + 1.2);
                if (seen.room < 90) {
                    wish = Math.min(wish, Math.sqrt(Math.max(0, 2 * BRAKE * .7 * (seen.room - 1.1))));
                    if (seen.player && r.v < cruise * .6) {
                        r.waited += dt;
                        if (now - r.called > 5) { r.called = now; sound.makeWay(craft.call); }
                        if (r.waited > 2.2 && !craft.rails && r.aim === r.off) {
                            // round him, on the side where there is more room
                            ahead(r, craft.front + seen.room, q);
                            const side = (walker.position.x - q.x) * Math.cos(r.facing) - (walker.position.z - q.z) * Math.sin(r.facing) > 0 ? -1 : 1, by = craft.half * 1.2 + 1.1;
                            for (const s of [side, -side]) if (passable(r, r.off + s * by)) { r.aim = r.off + s * by; r.waited = -4; break; }
                        }
                    } else if (!seen.player) { r.stuck += dt; if (r.stuck > 7) { r.free = 5; r.stuck = 0; } }
                } else { r.waited = Math.max(0, r.waited - dt); r.stuck = 0; if (r.aim && r.off === r.aim) r.aim = 0; }
                if (r.free > 0) r.free -= dt;
            }
            if (r.halt) {
                const stop = r.halt[0] * way.long, left = (stop - r.s) / metre;
                if (left > 0 && left < 12 && !r.rested) wish = Math.min(wish, Math.sqrt(2 * 1.1 * Math.max(0, left - .1)));
                if (left < .4 && left > -1 && !r.rested) { r.rest += dt; wish = 0; if (r.rest > r.halt[1]) { r.rested = true; r.rest = 0; } }
                if (left < -3) r.rested = false;
            }
            r.v += Math.max(-BRAKE * 1.6 * dt, Math.min(GAIN * dt, wish - r.v));
            if (r.v < .02 && wish < .1) r.v = 0;
            const went = r.v * dt;
            r.s += went * metre * r.dir;
            if (r.shuttle) {
                const left = (r.dir > 0 ? way.long - nose - r.s : r.s - tail) / metre;
                if (left < 9) r.v = Math.min(r.v, Math.sqrt(2 * .9 * Math.max(0, left)) + .02);
                if (left < .1) { r.v = 0; r.rest += dt; if (r.rest > 11) { r.rest = 0; r.dir *= -1; sound.makeWay(craft.call); } }
            }
            // to go round somebody he has to roll while he turns out
            const shift = Math.min(Math.abs(r.aim - r.off), (went * .55 + (r.waited < 0 ? .5 * dt : 0)));
            r.off += Math.sign(r.aim - r.off) * shift;
            if (Math.abs(r.aim - r.off) < .01) r.off = r.aim;
            if (r.waited < 0 && r.off === r.aim) r.waited = 0;
            if (r.shuttle) { /* turned back above */ } else if (way.loop) { if (r.s > way.long) r.s -= way.long; } else if (r.s > way.long + tail) { r.s = -nose; r.off = r.aim = 0; r.rested = false; }
            r.turned += went * r.dir;

            // two points of its own line carry it, as axles do
            const wheelbase = Math.min(1.3, craft.back * .7);
            along(way, r.s - wheelbase * metre, a); along(way, r.s + wheelbase * metre, b);
            r.facing = Math.atan2(b.x - a.x, b.z - a.z) + (r.aim - r.off) * .16;
            const c = Math.cos(r.facing), s = Math.sin(r.facing);
            const x = r.x = (a.x + b.x) / 2 + c * r.off * metre, z = r.z = (a.z + b.z) / 2 - s * r.off * metre;
            // iron tyres on cobbles
            const shake = craft.noise === 'cart' ? Math.sin(r.turned * 9.1) * .006 * Math.min(1, r.v) : 0;
            const y = floor + (craft.high ?? 0) * metre + (craft.high ? Math.sin(now * 1.3 + r.first) * .16 * metre : 0);
            matrix.compose(place.set(x, y, z), turn.setFromEuler(euler.set(craft.high ? r.v * .05 : shake, r.facing, shake * .7)), size.setScalar(metre));
            if (r.body >= 0) stock.set(r.body, matrix);
            for (const w of r.wheels) {
                const angle = w.spin + (w.flat ? now * 41 : r.turned / w.radius);
                part.multiplyMatrices(matrix, spin.makeRotationFromEuler(euler.set(w.flat ? 0 : angle, w.flat ? angle : 0, 0)).setPosition(w.at));
                stock.set(w.copy, part);
            }

            let n = from + r.first;
            for (const t of craft.team ?? []) {
                const l = live[n++];
                if (!l) continue;
                ahead(r, t.at[1], q);
                along(way, r.s + (t.at[1] + 1) * metre, b); along(way, r.s + (t.at[1] - 1) * metre, a);
                l.facing = Math.atan2(b.x - a.x, b.z - a.z) + (r.aim - r.off) * .2;
                l.x = q.x + Math.cos(l.facing) * t.at[0] * metre; l.z = q.z - Math.sin(l.facing) * t.at[0] * metre; l.y = floor;
                gait(l, r.v < .06 ? 'idle' : r.v < 1.6 ? 'walk' : 'trot', r.v < .06 ? 1 : r.v < 1.6 ? r.v / .96 : r.v / 2.74, now);
                l.fixed = true;
            }
            for (const w of craft.crew ?? []) {
                const l = live[n++];
                if (!l) continue;
                if (w.foot && w.at[2] > 0) ahead(r, w.at[2], q); else { q.x = x + s * w.at[2] * metre; q.z = z + c * w.at[2] * metre; }
                l.x = q.x + c * w.at[0] * metre; l.z = q.z - s * w.at[0] * metre; l.y = y + w.at[1] * metre;
                l.facing = r.facing; l.pitch = w.pitch ?? 0; l.fixed = true;
                if (w.foot) gait(l, r.v < .06 ? 'idle' : 'walk', r.v < .06 ? 1 : Math.max(.5, r.v / 1.1), now);
            }
            for (let k = 0; k < r.movers.length; k++) {
                const m = r.movers[k], d = r.movers.length === 1 ? 0 : (craft.front - craft.half - (craft.front + craft.back - craft.half * 2) * k / (r.movers.length - 1));
                ahead(r, d, q); m.x = q.x; m.z = q.z;
            }

            if (craft.stir && r.v > .5 && Math.random() < dt * 5.5 * craft.stir) {
                const wet = ground === 'stone' ? WET : ground === 'snow' ? SNOW : DUST, side = Math.random() < .5 ? -1 : 1, bx = x - s * craft.back * .7 * metre + c * side * craft.half * .7 * metre, bz = z - c * craft.back * .7 * metre - s * side * craft.half * .7 * metre;
                puffs.puff(bx, floor + .08 * metre, bz, -s * r.v * .15 * metre, .3 * metre, -c * r.v * .15 * metre, .3 * metre, (1 + craft.stir * .5) * metre, 1.6, wet.thick, wet.colour, .05 * metre);
            }
            if (craft.noise && walker.active && r.v > .3) {
                const near = 1 - Math.hypot(x - walker.position.x, z - walker.position.z) / (metre * 11);
                if (near > loud) { loud = near; noise = craft.noise; }
                if (near > .1 && craft.team) {
                    const beat = r.v < 1.6 ? .5 : .3;
                    if (Math.floor(now / beat) !== Math.floor((now - dt) / beat)) sound.hoof(ground, near * .35);
                }
            }
        }
        if (noise) sound.passing(noise, loud);
    };
    const movers = rigs.flatMap(r => r.movers);
    return { members, clips, run, movers };
}
const WET = { colour: '#b9b4aa', thick: .1 }, SNOW = { colour: '#f1f3f6', thick: .34 }, DUST = { colour: '#c2a988', thick: .26 };

/** Changes the motion of one of the crowd, without starting it again when it goes on. */
export function gait(l: Live, clip: ClipName, rate: number, now: number) {
    if (l.clip !== clip) { l.clip = clip; l.since = now - (l.x * 1.7 + l.z) % 1; }
    if (Math.abs(l.rate - rate) > .04) {
        // the picture in the motion must not jump when its speed changes
        l.since = now - (now - l.since) * l.rate / rate;
        l.rate = rate;
    }
}
