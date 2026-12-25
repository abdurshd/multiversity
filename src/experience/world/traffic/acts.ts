/* What people of a street are busy with: short rounds of ten to forty seconds, each with its own beginning. */
import { gustAt, windWay } from '../../look/gust';
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { sound } from '../../audio/sound';
import type { ClipName } from '../../people/clips';
import type { Live, Member } from '../../people/Crowd';
import type { FieldPoint } from '../../types';
import { walker, type Mover } from '../../walk/walkState';
import type { Triple } from '../../battle/machines';
import { along, layWay } from './lanes';
import {
    buildBall, buildBay, buildBroom, buildCat, buildCatLeg, buildCatTail, buildChest, buildDoorLeaf, buildDoorway, buildHeadBasket, buildHeadBox, buildHeadBundle, buildHeadJar, buildHeadSack, buildHoop, buildLadder, buildLine, buildLitterBox, buildShutter, buildStand,
    LEAVES, PAPERS, PETALS, WASHING,
} from './tools';
import { gait } from './traffic';
import type { Setting, Troupe } from './troupe';

/** A place on somebody's round: how long he stays, what he does there and which way he looks. */
export type Stop = readonly [x: number, z: number, wait?: number, clip?: ClipName, face?: number];
export interface Who { kind: string; tint?: string; size?: number }

export type Act =
    | { act: 'sweep'; at: FieldPoint; facing: number } & Who
    | { act: 'pair'; path: FieldPoint[]; load: 'ladder' | 'chest' | 'case'; kinds: readonly [string, string]; tint?: string }
    | { act: 'bearer'; path: Stop[]; load: 'basket' | 'sack' | 'bundle' | 'jar' | 'box' } & Who
    | { act: 'round'; path: Stop[]; pace?: number; phase?: number } & Who
    | { act: 'queue'; from: FieldPoint; to: FieldPoint; back: FieldPoint[]; kinds: readonly string[]; count: number; tints?: readonly string[] }
    | { act: 'play'; path: FieldPoint[]; toy: 'hoop' | 'ball'; kinds: readonly string[]; tints?: readonly string[] }
    | { act: 'load'; pile: FieldPoint; cart: FieldPoint; kinds: readonly [string, string]; load: 'sack' | 'box'; tint?: string }
    | { act: 'stand'; at: FieldPoint; facing: number; goods: Parameters<typeof buildStand>[0]; stripe?: string; buyers: readonly string[]; street: readonly [FieldPoint, FieldPoint] } & Who
    | { act: 'post'; at: FieldPoint; facing: number; clips: readonly ClipName[]; every?: number } & Who
    | { act: 'bay'; at: FieldPoint; facing: number; up: number; paint: string } & Who
    | { act: 'door'; at: FieldPoint; facing: number; paint: string; stone?: string; up?: number }
    | { act: 'cat'; at: FieldPoint; to: FieldPoint; coat?: string }
    | { act: 'washing'; from: Triple; to: Triple }
    | { act: 'smoke'; at: Triple[]; colour?: string }
    | { act: 'drift'; what: 'leaves' | 'papers' | 'petals'; wind: FieldPoint; count?: number };

const m = new Matrix4(), n = new Matrix4(), at = new Vector3(), size = new Vector3(), turn = new Quaternion(), euler = new Euler(0, 0, 0, 'YXZ'), up = new Vector3(0, 1, 0), way = new Vector3();
const spot = { x: 0, z: 0 }, next = { x: 0, z: 0 };
export const pose = (x: number, y: number, z: number, yaw: number, scale: number, pitch = 0, roll = 0) => m.compose(at.set(x, y, z), turn.setFromEuler(euler.set(pitch, yaw, roll)), size.setScalar(scale));
export const swing = (l: Live, to: number, dt: number, quick = 7) => { const off = to - l.facing; l.facing += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * quick)); };
export const apart = (x: number, z: number) => walker.active ? Math.hypot(walker.position.x - x, walker.position.z - z) : 1e6;
export const seed = (x: number, z: number) => { const s = Math.sin(x * 12.9 + z * 78.2) * 43758.5; return s - Math.floor(s); };

const LOADS = { basket: buildHeadBasket, sack: buildHeadSack, bundle: buildHeadBundle, jar: buildHeadJar, box: buildHeadBox };
const PAIRS = { ladder: buildLadder, chest: buildChest, case: buildLitterBox };

/** The round of one person: where he is after `t` seconds. Returns the stop he is at, or -1 while he walks. */
export function round(path: readonly Stop[], pace: number, metre: number) {
    const legs = path.map(([x, z, wait = 0], i) => { const [u, v] = path[(i + 1) % path.length]; return { wait, long: Math.hypot(u - x, v - z), time: Math.hypot(u - x, v - z) / (pace * metre) }; });
    const lap = legs.reduce((s, l) => s + l.wait + l.time, 0);
    return (l: Live, time: number, dt: number) => {
        let t = time % lap;
        for (let i = 0; i < legs.length; i++) {
            const { wait, time: walk } = legs[i], [x, z, , , face] = path[i], [u, v] = path[(i + 1) % path.length];
            if (t < wait) { l.x = x; l.z = z; if (face !== undefined) swing(l, face, dt, 4); return i; }
            t -= wait;
            if (t < walk) {
                const k = t / walk;
                l.x = x + (u - x) * k; l.z = z + (v - z) * k;
                if (walk > .2) swing(l, Math.atan2(u - x, v - z), dt);
                return -1;
            }
            t -= walk;
        }
        return -1;
    };
}

function play(act: Act, set: Setting): Troupe {
    const { metre, floor, stock, puffs, hands } = set;
    const person = (who: Who, [x, z]: FieldPoint, facing: number, clip: ClipName, y = floor): Member => ({ kind: who.kind, tint: who.tint, size: who.size, position: [x, y, z], facing, clip, phase: seed(x, z) * 9 });
    switch (act.act) {
        case 'sweep': {
            const broom = stock.add(buildBroom), grip = new Vector3(), phase = seed(...act.at) * 20;
            return {
                members: [person(act, act.at, act.facing, 'thrust')], holds: [[act.kind, 'thrust']],
                run: (live, i, now) => {
                    const l = live[i], h = hands(act.kind, 'thrust');
                    if (!l) return;
                    // a few strokes, a step to the side, and back again
                    const walk = Math.sin((now + phase) * .13) * 1.5 * metre, sway = Math.sin(now * .7 + phase) * .32;
                    l.x = act.at[0] + Math.cos(act.facing) * walk; l.z = act.at[1] - Math.sin(act.facing) * walk; l.facing = act.facing + sway; l.rate = .8;
                    if (!h) return stock.hide(broom);
                    const f = Math.max(0, now - l.since) * h.fps * l.rate % (h.frames - 1), a = Math.floor(f) * 6, k = f % 1, g = (c: number) => (h.at[a + c] * (1 - k) + h.at[a + 6 + c] * k) * l.size;
                    const c = Math.cos(l.facing), s = Math.sin(l.facing), hx = g(0), hy = g(1), hz = g(2), gx = hx - .06, gz = hz + 1.15;
                    grip.set((c * hx + s * hz) * metre + l.x, floor + hy * metre, (c * hz - s * hx) * metre + l.z);
                    at.set((c * gx + s * gz) * metre + l.x, floor, (c * gz - s * gx) * metre + l.z);
                    way.subVectors(grip, at).normalize();
                    stock.set(broom, m.compose(at, turn.setFromUnitVectors(up, way), size.setScalar(metre)));
                    if (hz > .62 && Math.random() < .12) puffs.puff(at.x, floor + .05 * metre, at.z, s * .5 * metre, .2 * metre, c * .5 * metre, .15 * metre, .8 * metre, 1.4, .2, '#c2b299', .05 * metre);
                },
            };
        }
        case 'pair': {
            const line = layWay({ path: act.path, loop: true, craft: [] }, metre), thing = stock.add(PAIRS[act.load]), gap = act.load === 'ladder' ? 1.55 : 1.2;
            let s = seed(...act.path[0]) * line.long, v = 1;
            return {
                members: act.kinds.map(kind => person({ kind, tint: act.tint }, act.path[0], 0, 'carry')), clips: ['idle'],
                run: (live, i, now, dt) => {
                    const a = live[i], b = live[i + 1];
                    if (!a || !b) return;
                    along(line, s + (gap + 1) * metre, spot);
                    v += Math.max(-dt * 3, Math.min(dt * 1.4, (apart(spot.x, spot.z) < metre * 1.25 ? 0 : 1) - v));
                    s = (s + v * 1.02 * metre * dt) % line.long;
                    along(line, s + gap * metre, spot); along(line, s - gap * metre, next);
                    const facing = Math.atan2(spot.x - next.x, spot.z - next.z);
                    for (const [l, p] of [[a, spot], [b, next]] as const) { l.x = p.x; l.z = p.z; swing(l, facing, dt); gait(l, v < .08 ? 'idle' : 'carry', v < .08 ? 1 : Math.max(.5, v), now); l.fixed = true; }
                    stock.set(thing, pose((spot.x + next.x) / 2, floor + (.85 + Math.sin(now * 8.6) * .008 * v) * metre, (spot.z + next.z) / 2, facing, metre));
                },
            };
        }
        case 'bearer': case 'round': {
            const load = act.act === 'bearer' ? stock.add(LOADS[act.load]) : -1, pace = act.act === 'round' ? act.pace ?? 1.1 : .95, go = round(act.path, pace, metre), phase = (act.act === 'round' && act.phase || seed(act.path[0][0], act.path[0][1])) * 40;
            const going: ClipName = load >= 0 ? 'captive' : pace > 2 ? 'run' : 'walk';
            return {
                members: [person(act, [act.path[0][0], act.path[0][1]], 0, going)], clips: ['idle', 'captive', ...act.path.flatMap(p => p[3] ? [p[3]] : [])].filter(c => load >= 0 || c !== 'captive') as ClipName[], holds: load >= 0 ? [[act.kind, 'captive']] : [],
                run: (live, i, now, dt) => {
                    const l = live[i];
                    if (!l) return;
                    const stop = go(l, now + phase, dt);
                    // with a load on the head he keeps his hands up when he stands, too
                    if (load >= 0) gait(l, 'captive', stop < 0 ? 1 : .12, now); else gait(l, stop < 0 ? going : act.path[stop][3] ?? 'idle', stop < 0 ? pace / (pace > 2 ? 2.85 : 1.1) : 1, now);
                    if (load >= 0) stock.set(load, pose(l.x, floor + (1.77 + Math.sin(now * 7.8 + phase) * .012) * metre * l.size, l.z, l.facing, metre));
                },
            };
        }
        case 'queue': {
            // slots along the line, then the way out and round to its end again
            const { from, to, back, count } = act, dx = to[0] - from[0], dz = to[1] - from[1], facing = Math.atan2(dx, dz), beat = 8.5;
            const out: FieldPoint[] = [to, ...back, from], legs = out.slice(1).map((p, i) => Math.hypot(p[0] - out[i][0], p[1] - out[i][1])), long = legs.reduce((a, b) => a + b, 0);
            const steps = Math.max(1, Math.ceil(long / (metre * 1.05 * beat))), all = count + steps;
            return {
                members: Array.from({ length: all }, (_, i) => person({ kind: act.kinds[i % act.kinds.length], tint: act.tints?.[i % act.tints.length] }, [from[0] + dx * i / all, from[1] + dz * i / all], facing, i % 3 ? 'idle' : 'wait')), clips: ['walk', 'idle', 'wait', 'talk', 'present'],
                run: (live, first, now, dt) => {
                    const turnOf = Math.floor(now / beat), k = now % beat;
                    for (let i = 0; i < all; i++) {
                        const l = live[first + i], slot = (i + turnOf) % all;
                        if (!l) continue;
                        if (slot < count) {
                            const step = slot ? Math.min(1, Math.max(0, k - (count - slot) * .16) / .9) : 1, here = (slot - 1 + step) / Math.max(1, count - 1), jog = (seed(i, 3) - .5) * .3 * metre;
                            l.x = from[0] + dx * Math.max(0, here) + Math.cos(facing) * jog; l.z = from[1] + dz * Math.max(0, here) - Math.sin(facing) * jog;
                            swing(l, facing + (seed(i, slot) - .5) * .7 * (step === 1 ? 1 : 0), dt, 5);
                            gait(l, step > 0 && step < 1 ? 'walk' : slot === count - 1 ? (k > 5 ? 'present' : 'talk') : i % 3 ? 'idle' : 'wait', step > 0 && step < 1 ? .8 : 1, now);
                        } else {
                            let left = (slot - count + k / beat) / steps * long, j = 0;
                            while (j < legs.length - 1 && left > legs[j]) left -= legs[j++];
                            const [x, z] = out[j], [u, v] = out[j + 1], q = Math.min(1, left / Math.max(.01, legs[j]));
                            l.x = x + (u - x) * q; l.z = z + (v - z) * q;
                            swing(l, Math.atan2(u - x, v - z), dt); gait(l, 'walk', long / (steps * beat * metre) / 1.1, now);
                        }
                    }
                },
            };
        }
        case 'play': {
            const line = layWay({ path: act.path, loop: true, craft: [] }, metre), toy = stock.add(act.toy === 'hoop' ? buildHoop : buildBall), radius = act.toy === 'hoop' ? .43 : .13, start = seed(...act.path[0]) * line.long;
            return {
                members: act.kinds.map((kind, i) => person({ kind, tint: act.tints?.[i] }, act.path[i % act.path.length], 0, 'run')), clips: ['run', 'cheer', 'walk'],
                run: (live, first, now, dt) => {
                    // a run of twenty seconds, then they stop, laugh and get their breath back
                    const t = (now + start) % 27, laps = Math.floor((now + start) / 27), ran = Math.min(t, 20), rest = t > 20, s = start + (laps * 20 + ran) * 2.35 * metre;
                    for (let i = 0; i < act.kinds.length; i++) {
                        const l = live[first + i];
                        if (!l) continue;
                        along(line, s - (i * 1.5 + (i ? Math.sin(now * .6 + i) * .4 : 0)) * metre, spot); along(line, s + (.6 - i * 1.5) * metre, next);
                        l.x = spot.x + (i % 2 ? .3 : 0) * metre; l.z = spot.z;
                        swing(l, rest && i ? Math.atan2(live[first].x - l.x, live[first].z - l.z) : Math.atan2(next.x - spot.x, next.z - spot.z), dt, 9);
                        gait(l, rest ? 'cheer' : 'run', rest ? 1.2 : 1.05, now);
                    }
                    const ahead = s + 1.05 * metre, bounce = act.toy === 'ball' && !rest ? Math.abs(Math.sin(now * 5.2)) * .34 : 0;
                    along(line, ahead, spot); along(line, ahead + .3 * metre, next);
                    const yaw = Math.atan2(next.x - spot.x, next.z - spot.z), fall = rest && act.toy === 'hoop' ? Math.min(1, (t - 20) * 1.6) : 0;
                    stock.set(toy, pose(spot.x, floor + (radius * (1 - fall) + .02 + bounce) * metre, spot.z, yaw, metre, ahead / metre / radius % (Math.PI * 2), fall * Math.PI / 2));
                },
            };
        }
        case 'load': {
            const { pile, cart, kinds } = act, dx = cart[0] - pile[0], dz = cart[1] - pile[1], long = Math.hypot(dx, dz) || 1, facing = Math.atan2(dx, dz), aside = (i: number) => (i ? -.55 : .55) * metre;
            const loads = kinds.map(() => stock.add(LOADS[act.load])), heap = Array.from({ length: 6 }, () => stock.add(LOADS[act.load]));
            const lap = 12, walk = Math.max(1.5, long / metre / .95), hold = Math.max(.8, (lap - walk * 2) / 2);
            return {
                members: kinds.map((kind, i) => person({ kind, tint: act.tint }, [pile[0] + dx * i, pile[1] + dz * i], facing, 'captive')), clips: ['walk', 'crouch', 'captive', 'idle'],
                run: (live, first, now, dt) => {
                    heap.forEach((copy, i) => stock.set(copy, pose(pile[0] + ((i % 3) - 1) * .5 * metre - dx / long * .5 * metre, floor + (i > 2 ? .3 : 0) * metre, pile[1] - dz / long * .5 * metre + (i > 2 ? .1 : 0) * metre, facing + i * .4, metre)));
                    for (let i = 0; i < kinds.length; i++) {
                        const l = live[first + i], t = (now + i * lap * .5) % (hold * 2 + walk * 2);
                        if (!l) continue;
                        const there = t < hold ? 0 : t < hold + walk ? (t - hold) / walk : t < hold * 2 + walk ? 1 : 1 - (t - hold * 2 - walk) / walk, full = t > hold * .6 && t < hold * 1.5 + walk;
                        l.x = pile[0] + dx * there + Math.cos(facing) * aside(i); l.z = pile[1] + dz * there - Math.sin(facing) * aside(i);
                        swing(l, t < hold ? facing + Math.PI * (t < hold * .5 ? 1 : 0) : t < hold * 2 + walk ? facing : facing + Math.PI, dt, 6);
                        const moves = there > 0 && there < 1;
                        gait(l, full ? 'captive' : moves ? 'walk' : t < hold ? 'crouch' : 'idle', full && !moves ? .15 : 1, now); l.fixed = true;
                        if (full) stock.set(loads[i], pose(l.x, floor + 1.77 * metre, l.z, l.facing, metre)); else stock.hide(loads[i]);
                    }
                },
            };
        }
        case 'stand': {
            const table = stock.add(buildStand(act.goods, act.stripe ?? '#a8483a')), c = Math.cos(act.facing), s = Math.sin(act.facing), [x, z] = act.at, [came, goes] = act.street;
            const front = (side: number): FieldPoint => [x + s * .95 * metre + c * side * metre, z + c * .95 * metre - s * side * metre], look = act.facing + Math.PI;
            const rounds = act.buyers.map((_, i) => { const p = front(i % 2 ? -.45 : .42); return round(i % 2 ? [[...goes, 7], [...p, 9, 'talk', look], [...came, 11]] : [[...came, 5], [...p, 11, 'present', look], [...goes, 9]], 1.1, metre); });
            return {
                members: [person(act, [x - s * .75 * metre, z - c * .75 * metre], act.facing, 'talk'), ...act.buyers.map((kind, i) => person({ kind }, i % 2 ? goes : came, 0, 'walk'))], clips: ['walk', 'idle', 'talk', 'present', 'talk2'],
                movers: [{ x, z, r: .75 * metre }],
                run: (live, first, now, dt) => {
                    stock.set(table, pose(x, floor, z, act.facing, metre));
                    const seller = live[first];
                    if (seller) gait(seller, now % 23 < 9 ? 'talk' : now % 23 < 15 ? 'present' : 'talk2', 1, now);
                    rounds.forEach((go, i) => { const l = live[first + 1 + i]; if (!l) return; const stop = go(l, now + i * 13 + seed(x, z) * 30, dt); gait(l, stop < 0 ? 'walk' : stop === 1 ? (i % 2 ? 'talk' : 'present') : 'idle', 1, now); });
                },
            };
        }
        case 'post': {
            const phase = seed(...act.at) * 30;
            return { members: [person(act, act.at, act.facing, act.clips[0])], clips: [...act.clips], run: (live, i, now, dt) => { const l = live[i], k = Math.floor((now + phase) / (act.every ?? 9)); if (l) { gait(l, act.clips[k % act.clips.length], 1, now); swing(l, act.facing + ((k * 7 % 3) - 1) * .8, dt, 2.4); } } };
        }
        case 'bay': {
            const bay = stock.add(buildBay(act.paint)), wings = [stock.add(buildShutter(act.paint)), stock.add(buildShutter(act.paint))], [x, z] = act.at, y = floor + act.up * metre;
            let open = 1;
            return {
                members: [person(act, [x + Math.sin(act.facing) * .24 * metre, z + Math.cos(act.facing) * .24 * metre], act.facing, 'look', y)], clips: ['look', 'talk', 'urge'],
                run: (live, i, now, dt) => {
                    const l = live[i], near = apart(x, z) < metre * 9;
                    if (l) { gait(l, near && now % 17 < 8 ? 'urge' : 'look', 1, now); l.fixed = true; swing(l, near ? act.facing + Math.max(-1, Math.min(1, Math.sin(Math.atan2(walker.position.x - x, walker.position.z - z) - act.facing))) : act.facing, dt, 3); }
                    open += ((near ? 1 : .72 + Math.sin(now * .4 + x) * .08) - open) * (1 - Math.exp(-dt * 2));
                    pose(x, y, z, act.facing, metre); stock.set(bay, m);
                    for (const side of [0, 1]) stock.set(wings[side], n.compose(at.set(side ? .66 : -.66, 1.52, .56), turn.setFromEuler(euler.set(0, side ? Math.PI + open * 2.6 : -open * 2.6, 0)), size.setScalar(1)).premultiply(m));
                },
            };
        }
        case 'door': {
            const frame = stock.add(buildDoorway(act.stone ?? '#cbbfa6')), leaf = stock.add(buildDoorLeaf(act.paint)), [x, z] = act.at, y = floor + (act.up ?? 0) * metre;
            let open = 0;
            return { members: [], run: (_, __, ___, dt) => {
                const want = apart(x, z) < metre * 4.6 ? 1.35 : 0;
                if (want && open < .02) sound.bump('cart', 0);
                open += (want - open) * (1 - Math.exp(-dt * 2.6));
                stock.set(frame, pose(x, y, z, act.facing, metre));
                stock.set(leaf, n.compose(at.set(-.48, 0, .1), turn.setFromEuler(euler.set(0, -open, 0)), size.setScalar(1)).premultiply(m));
            } };
        }
        case 'cat': {
            const coat = act.coat ?? '#4a4642', body = stock.add(buildCat(coat)), tail = stock.add(buildCatTail(coat)), legs = [0, 1, 2, 3].map(() => stock.add(buildCatLeg(coat)));
            const long = Math.hypot(act.to[0] - act.at[0], act.to[1] - act.at[1]) / metre, off = Math.atan2(act.to[0] - act.at[0], act.to[1] - act.at[1]);
            let k = 0, goal = 0, since = -99, facing = off + 1.9, fast = 0;
            return { members: [], run: (_, __, now, dt) => {
                const x = act.at[0] + (act.to[0] - act.at[0]) * k, z = act.at[1] + (act.to[1] - act.at[1]) * k;
                if (apart(x, z) < metre * 2.6 && k === goal && now - since > 3) { goal = goal ? 0 : 1; since = now; fast = 1; sound.mew(); }
                else if (k === 1 && goal === 1 && now - since > 26 && apart(...act.at) > metre * 6) { goal = 0; since = now; fast = 0; }
                const moves = k !== goal, pace = fast ? 4.6 : .7;
                if (moves) { k += Math.sign(goal - k) * Math.min(Math.abs(goal - k), pace * dt / Math.max(.1, long)); const want = off + (goal ? 0 : Math.PI), d = want - facing; facing += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 14)); }
                const beat = now * (fast ? 17 : 6.5), sit = moves ? 0 : 1, hop = moves && fast ? Math.abs(Math.sin(beat)) * .07 : 0;
                pose(x, floor + (hop - sit * .035) * metre, z, facing, metre * 1.12, sit * -.5 + (moves && fast ? Math.sin(beat) * .13 : 0));
                stock.set(body, m);
                stock.set(tail, n.compose(at.set(0, .21, -.13), turn.setFromEuler(euler.set(sit * .95, Math.sin(now * 1.3) * .55 * (sit ? 1 : .3), 0)), size.setScalar(1)).premultiply(m));
                legs.forEach((copy, i) => { const side = i % 2 ? .042 : -.042, front = i < 2; stock.set(copy, n.compose(at.set(side, .175, front ? .11 : -.1), turn.setFromEuler(euler.set(moves ? Math.sin(beat + (fast ? (front ? 0 : 2.4) : i * 1.6)) * (fast ? .95 : .45) : front ? .5 : -.85, 0, 0)), size.setScalar(1)).premultiply(m)); });
            } };
        }
        case 'washing': {
            const line = stock.add(buildLine), [x, y, z] = act.from, dx = act.to[0] - x, dy = act.to[1] - y, dz = act.to[2] - z, long = Math.hypot(dx, dy, dz), count = Math.max(2, Math.floor(long / metre / 1.15)), yaw = Math.atan2(dx, dz);
            const cloths = Array.from({ length: count }, (_, i) => stock.add(WASHING[(i * 5 + Math.floor(seed(x, z) * 6)) % WASHING.length]));
            return { members: [], run: (_, __, now) => {
                stock.set(line, m.compose(at.set(x, y, z), turn.setFromEuler(euler.set(-Math.asin(dy / long), yaw, 0)), size.set(metre, metre, long)));
                cloths.forEach((copy, i) => { const k = (i + .7) / (count + .4), sag = -Math.sin(k * Math.PI) * .22 * metre, blow = gustAt(x + dx * k, z + dz * k), gust = blow * (.5 + .16 * Math.sin(now * 2.6 + i * 1.3)) + .05 * Math.sin(now * 1.1 + i * 2.1); stock.set(copy, pose(x + dx * k, y + dy * k + sag, z + dz * k, yaw + Math.PI / 2, metre, gust)); });
            } };
        }
        case 'smoke':
            return { members: [], run: (_, __, now, dt) => act.at.forEach(([x, y, z], i) => { if (Math.random() < dt * 1.5) puffs.puff(x, y, z, windWay()[0] * gustAt(x, z) * 1.7 * metre, 1.1 * metre, (windWay()[1] * gustAt(x, z) * 1.7 + Math.sin(now * .2 + i) * .15) * metre, .5 * metre, 2.6 * metre, 6.5, .3, act.colour ?? '#8f8a86', -.05 * metre); }) };
        case 'drift': {
            const kinds = act.what === 'leaves' ? LEAVES : act.what === 'papers' ? PAPERS : PETALS, count = act.count ?? (act.what === 'papers' ? 9 : 22), range = 13 * metre;
            const bits = Array.from({ length: count }, (_, i) => ({ copy: stock.add(kinds[i % kinds.length]), x: seed(i, 1) * range * 2, z: seed(i, 2) * range * 2, f: seed(i, 3) * 6.3, s: .8 + seed(i, 4) * .5 }));
            return { members: [], run: (_, __, now, dt) => {
                // the wind comes in gusts; whatever lies far behind comes round again in front
                const gust = Math.max(0, gustAt(walker.position.x, walker.position.z) * 2.2 - .5), force = Math.hypot(act.wind[0], act.wind[1]);
                for (const b of bits) {
                    const push = Math.max(0, gust - .25 * Math.sin(b.f * 3)) * dt * metre;
                    b.x += windWay()[0] * force * push; b.z += windWay()[1] * force * push;
                    const dx = ((b.x - walker.position.x) % (2 * range) + 3 * range) % (2 * range) - range, dz = ((b.z - walker.position.z) % (2 * range) + 3 * range) % (2 * range) - range;
                    const lift = Math.max(0, gust - .3) * Math.abs(Math.sin(now * 2.1 + b.f)) * (act.what === 'papers' ? .5 : .32), edge = Math.min(1, (range - Math.max(Math.abs(dx), Math.abs(dz))) / metre);
                    if (push > 0) b.f += push / metre * 1.4;
                    stock.set(b.copy, pose(walker.position.x + dx, floor + (.02 + lift) * metre, walker.position.z + dz, b.f, metre * b.s * Math.max(.01, edge), lift ? Math.sin(b.f * 5) * 1.3 : 0, lift ? Math.sin(b.f * 3) : 0));
                }
            } };
        }
    }
}

export const perform = (acts: readonly Act[], set: Setting): Troupe[] => acts.map(a => play(a, set));
export type { Mover };
