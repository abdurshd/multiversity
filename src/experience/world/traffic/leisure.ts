/* People and animals with nothing urgent to do: a smoke against the wall, the morning paper, hands over the embers,
   two who talk as they walk, hens, and a dog that has to smell everything. */
import { CapsuleGeometry, ConeGeometry, CylinderGeometry, LatheGeometry, Matrix4, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3, BoxGeometry, Euler, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { sound } from '../../audio/sound';
import type { ClipName } from '../../people/clips';
import type { Live, Member } from '../../people/Crowd';
import type { FieldPoint } from '../../types';
import { walled } from '../../walk/clearance';
import { walker } from '../../walk/walkState';
import { apart, pose, round, seed, swing, type Stop, type Who } from './acts';
import { gustAt } from '../../look/gust';
import { wet } from '../../look/soak';
import type { Hands } from './hands';
import { along, layWay } from './lanes';
import { gait } from './traffic';
import type { Setting, Troupe } from './troupe';

export type Pastime =
    | { does: 'smoke' | 'read' | 'phone' | 'folded' | 'nape'; at: FieldPoint; facing: number } & Who
    | { does: 'embers'; at: FieldPoint; kinds: readonly string[]; tints?: readonly string[] }
    | { does: 'couple'; path: FieldPoint[]; kinds: readonly [string, string]; tints?: readonly [string, string] }
    | { does: 'errand'; path: Stop[] } & Who
    /** Hurries along under an umbrella, which is folded away on dry days. */
    | { does: 'umbrella'; path: Stop[]; colour: string; pace?: number } & Who
    | { does: 'hens'; at: FieldPoint; count?: number }
    | { does: 'dog'; path: Stop[]; size?: number };

// ─── Things ─────────────────────────────────────────────────────────────────
/** Between the first two fingers: see `palm` in hands.ts for the axes. */
const buildCigarette = () => join([piece(pipe(.0042, .062, .0042, 7), '#f1ece0', [-.012, .1, .012], [0, 0, Math.PI / 2]), piece(pipe(.0044, .008, .0044, 7), '#ff7a33', [-.047, .1, .012], [0, 0, Math.PI / 2])]);
const buildPhone = () => join([piece(new BoxGeometry(.009, .148, .072), '#16181c', [.03, .075, 0]), piece(new BoxGeometry(.002, .138, .066), '#a9cbe8', [.0355, .075, 0])]);
/** An open newspaper, both halves leaning towards the reader, who holds it at its outer edges. */
const buildPaper = () => {
    const out: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
        const sheet: BufferGeometry[] = [piece(new BoxGeometry(.27, .4, .003), '#efe9d8', [s * .135, 0, 0])];
        for (const side of [-1, 1]) {
            sheet.push(piece(new BoxGeometry(.21, .026, .001), '#2a2826', [s * .135, .16, side * .0024]), piece(new BoxGeometry(.1, .085, .001), '#8b8578', [s * (side > 0 ? .085 : .185), .085, side * .0024]));
            for (let row = 0; row < 14; row++) for (const col of [-1, 0, 1]) if (row > 6 || col * s * side < 0) sheet.push(piece(new BoxGeometry(.066 - row % 3 * .004, .005, .001), '#6f6b63', [s * .135 + col * .076, .125 - row * .0215, side * .0024]));
        }
        out.push(join(sheet).applyMatrix4(new Matrix4().makeRotationY(s * .34)));
    }
    return join(out);
};
const buildArmBasket = () => join([
    piece(new LatheGeometry([[.001, 0], [.11, 0], [.135, .05], [.15, .13], [.156, .135], [.14, .13], [.125, .06], [.001, .03]].map(([r, y]) => new Vector2(r, y)), 20), '#a97f49', [0, -.3, 0], [0, 0, 0], [1.25, 1, .95]),
    ...[.03, .075, .118].map(y => piece(new TorusGeometry(.132 + y * .16, .006, 5, 26), '#8a6334', [0, -.3 + y, 0], [Math.PI / 2, 0, 0], [1.25, .95, 1])),
    piece(new TorusGeometry(.15, .009, 6, 20, Math.PI), '#8f6a3a', [0, -.175, 0], [0, 0, 0], [1.2, 1.12, 1]),
    ...[[-.07, '#c9564a'], [.03, '#d9a04a'], [.1, '#7f9a4e']].map(([x, c]) => piece(new SphereGeometry(.048, 10, 8), c as string, [x as number, -.165, .02 * (x as number > 0 ? 1 : -1)])),
]);
/** Held at its crook: the hand is at 0, the shaft leans over the head. */
const buildUmbrella = (colour: string) => () => {
    const out: BufferGeometry[] = [], lean: [number, number, number] = [.13, 0, .16];
    const dome = new LatheGeometry([[.002, .21], [.16, .195], [.33, .14], [.47, .06], [.55, -.02]].map(([r, y]) => new Vector2(r, y)), 8), at = dome.attributes.position;
    // the cloth hangs in a little between the ribs
    for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i); at.setY(i, at.getY(i) - (x * x + z * z) * .05 * (Math.round(Math.atan2(z, x) / Math.PI * 8) % 2)); }
    const tilt = new Matrix4().makeRotationFromEuler(new Euler(...lean));
    out.push(piece(dome, colour, [0, .88, 0]));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; out.push(piece(pipe(.004, .54, .004, 4), '#c9ccca', [Math.sin(a) * .27, .945, Math.cos(a) * .27], [Math.cos(a) * 1.86, 0, -Math.sin(a) * 1.86])); }
    out.push(piece(pipe(.008, 1.1, .008, 6), '#3a3c3e', [0, .55, 0]), piece(pipe(.006, .07, .003, 5), '#c9ccca', [0, 1.13, 0]), piece(new TorusGeometry(.035, .011, 6, 12, Math.PI), '#4a3524', [.035, -.02, 0], [Math.PI, 0, 0]));
    return join(out).applyMatrix4(tilt);
};
const UMBRELLAS = new Map<string, () => BufferGeometry>();
const umbrella = (colour: string) => { let build = UMBRELLAS.get(colour); if (!build) UMBRELLAS.set(colour, build = buildUmbrella(colour)); return build; };
const buildBrazier = () => {
    const out: BufferGeometry[] = [piece(new CylinderGeometry(.27, .2, .03, 14), '#2b2725', [0, .36, 0])];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; out.push(piece(pipe(.009, .42, .009, 5), '#37312d', [Math.sin(a) * .265, .55, Math.cos(a) * .265], [Math.cos(a) * .14, 0, -Math.sin(a) * .14])); }
    for (const [r, y] of [[.235, .38], [.265, .56], [.295, .75]]) out.push(piece(new TorusGeometry(r, .011, 6, 26), '#3a332e', [0, y, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .4; out.push(piece(pipe(.014, .4, .014, 6), '#2f2a27', [Math.sin(a) * .24, .18, Math.cos(a) * .24], [-Math.cos(a) * .16, 0, Math.sin(a) * .16])); }
    const coals: BufferGeometry[] = [];
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46) * .21; coals.push(piece(new BoxGeometry(.075, .06, .085), ['#ff6a1a', '#ff8a2c', '#7a2410', '#ffb347', '#2a1a14'][i % 5], [Math.sin(a) * r, .5 + (1 - r / .21) * .14 + i % 3 * .012, Math.cos(a) * r], [i, i * 1.7, i * .6])); }
    const lit = join(coals), glow = lit.attributes.color.array as Float32Array;
    // brighter than any lamp can make them
    for (let i = 0; i < glow.length; i++) glow[i] *= 4.5;
    return join([...out, lit]);
};
const buildHen = (coat: string, dark: string) => () => join([
    piece(new SphereGeometry(.1, 16, 12), coat, [0, .2, 0], [-.2, 0, 0], [.8, .85, 1.3]), piece(new SphereGeometry(.07, 12, 9), coat, [0, .225, .085], [0, 0, 0], [.85, 1.1, .9]),
    ...[-1, 1].map(s => piece(new SphereGeometry(.085, 12, 8), dark, [s * .055, .21, -.015], [-.15, 0, s * .12], [.42, .7, 1.2])),
    ...[0, 1, 2, 3, 4].map(i => piece(new ConeGeometry(.03, .16, 6), i % 2 ? dark : coat, [(i - 2) * .013, .28 + (i % 2) * .015, -.145], [-.75 - i % 3 * .12, 0, (i - 2) * -.14], [1, 1, .4])),
    ...[-1, 1].flatMap(s => [piece(pipe(.007, .13, .006, 5), '#d9a13c', [s * .036, .068, .005]), ...[-.5, 0, .5].map(a => piece(new CapsuleGeometry(.0045, .04, 2, 5), '#d9a13c', [s * .036 + Math.sin(a) * .022, .006, .008 + Math.cos(a) * .024], [Math.PI / 2, 0, -a]))]),
]);
/** Hinged where the neck leaves the breast. */
const buildHenHead = (coat: string) => () => join([
    piece(new CapsuleGeometry(.032, .07, 4, 10), coat, [0, .045, .012], [.22, 0, 0], [1, 1, 1.05]), piece(new SphereGeometry(.033, 12, 9), coat, [0, .108, .03], [0, 0, 0], [.9, 1, 1.15]), piece(new ConeGeometry(.011, .034, 6), '#d8a648', [0, .102, .078], [Math.PI / 2 + .25, 0, 0]),
    ...[0, 1, 2].map(i => piece(new ConeGeometry(.012, .03, 5), '#c22f26', [0, .146 - i * .004, .048 - i * .019], [-.2 - i * .25, 0, 0], [.45, 1, 1])), piece(new SphereGeometry(.013, 7, 6), '#c22f26', [0, .078, .062], [0, 0, 0], [.6, 1.5, .8]),
    ...[-1, 1].map(s => piece(new SphereGeometry(.0048, 6, 5), '#141210', [s * .028, .113, .046])),
]);
const HENS = [['#8a4a26', '#5e2f1a'], ['#e6dfd0', '#c9bfa9'], ['#9a5a30', '#3a2a22'], ['#3b322d', '#221d1b']].map(([a, b]) => [buildHen(a, b), buildHenHead(a)] as const);

// ─── Holding them ───────────────────────────────────────────────────────────
const m = new Matrix4(), n = new Matrix4(), at = new Vector3(), size = new Vector3(), turn = new Quaternion(), euler = new Euler(0, 0, 0, 'YXZ'), spot = { x: 0, z: 0 }, next = { x: 0, z: 0 };

/** Which picture of the motion is on, as the crowd counts it. */
const frame = (l: Live, h: Hands, now: number) => Math.max(0, now - l.since) * h.fps * l.rate % (h.frames - 1);
/** Something in the right hand itself, into `m`. */
function inHand(l: Live, h: Hands, now: number, floor: number, metre: number) {
    const f = frame(l, h, now), a = Math.floor(f) * 16, k = f % 1, e = n.elements;
    for (let i = 0; i < 16; i++) e[i] = h.palm[a + i] * (1 - k) + h.palm[a + 16 + i] * k;
    return m.compose(at.set(l.x, floor, l.z), turn.setFromEuler(euler.set(0, l.facing, 0)), size.setScalar(metre * l.size)).multiply(n);
}
/** The place of a hand in the figure's own space: 0 the left, 3 the right. */
const wrist = (l: Live, h: Hands, now: number, side: 0 | 3, out: Vector3) => { const f = frame(l, h, now), a = Math.floor(f) * 6 + side, k = f % 1; return out.set(h.at[a] * (1 - k) + h.at[a + 6] * k, h.at[a + 1] * (1 - k) + h.at[a + 7] * k, h.at[a + 2] * (1 - k) + h.at[a + 8] * k); };

/** The nearest place to (x, z) where nothing stands, once the plan of the street is there. */
function room(x: number, z: number, metre: number): FieldPoint {
    const plan = walker.plan;
    if (!plan) return [x, z];
    const free = (u: number, v: number) => !walled(plan, u, v) && !walled(plan, u + .3 * metre, v) && !walled(plan, u - .3 * metre, v) && !walled(plan, u, v + .3 * metre) && !walled(plan, u, v - .3 * metre);
    for (let r = 0; r < 5; r += .4) for (let i = 0; i < (r ? 12 : 1); i++) { const u = x + Math.sin(i / 12 * 6.283) * r * metre, v = z + Math.cos(i / 12 * 6.283) * r * metre; if (free(u, v)) return [u, v]; }
    return [x, z];
}

const HELD: Partial<Record<Pastime['does'], () => BufferGeometry>> = { smoke: buildCigarette, phone: buildPhone, read: buildPaper };
const left = new Vector3(), right = new Vector3();

function spend(way: Pastime, set: Setting): Troupe {
    const { metre, floor, stock, puffs, hands } = set;
    const person = (who: Who, [x, z]: FieldPoint, facing: number, clip: ClipName): Member => ({ kind: who.kind, tint: who.tint, size: who.size, position: [x, floor, z], facing, clip, phase: seed(x, z) * 9 });
    switch (way.does) {
        case 'smoke': case 'read': case 'phone': case 'folded': case 'nape': {
            const build = HELD[way.does], held = build ? stock.add(build) : -1, clip = way.does;
            let settled = false, breath = 0;
            return {
                members: [person(way, way.at, way.facing, clip)], holds: held < 0 ? [] : [[way.kind, clip]],
                run: (live, i, now, dt) => {
                    const l = live[i];
                    if (!l) return;
                    if (!settled && walker.plan) { settled = true; [l.x, l.z] = room(...way.at, metre); }
                    if (held < 0) return;
                    l.fixed = true;
                    const h = hands(way.kind, clip);
                    if (!h) return stock.hide(held);
                    if (clip !== 'read') stock.set(held, inHand(l, h, now, floor, metre));
                    else {
                        wrist(l, h, now, 0, left); wrist(l, h, now, 3, right);
                        const c = Math.cos(l.facing), s = Math.sin(l.facing), x = (left.x + right.x) / 2, y = (left.y + right.y) / 2 + .13, z = (left.z + right.z) / 2 + .085, big = metre * l.size;
                        stock.set(held, m.compose(at.set(l.x + (c * x + s * z) * big, floor + y * big, l.z + (c * z - s * x) * big), turn.setFromEuler(euler.set(.34, l.facing, 0)), size.setScalar(big)));
                    }
                    if (clip !== 'smoke') return;
                    // a thread of smoke from the tip, and a cloud after each pull
                    m.multiply(n.makeTranslation(-.05, .1, .012)); at.setFromMatrixPosition(m);
                    if (Math.random() < dt * 5) puffs.puff(at.x, at.y, at.z, .02 * metre, .22 * metre, .02 * metre, .012 * metre, .09 * metre, 1.7, .3, '#d8dade', -.03 * metre);
                    wrist(l, h, now, 3, right);
                    const low = right.y < 1.2;
                    if (!low) breath = 1.5; else if (breath > 0) {
                        breath -= dt;
                        const c = Math.cos(l.facing), s = Math.sin(l.facing), big = metre * l.size;
                        if (breath < 1.1 && Math.random() < dt * 16) puffs.puff(l.x + s * .16 * big, floor + 1.53 * big, l.z + c * .16 * big, s * .42 * metre, .07 * metre, c * .42 * metre, .025 * metre, .24 * metre, 1.5, .26, '#dcdee2', -.05 * metre);
                    }
                },
            };
        }
        case 'embers': {
            const basket = stock.add(buildBrazier), count = way.kinds.length, start = seed(...way.at) * 6;
            let settled = false, [x, z] = way.at;
            const stand = (i: number): readonly [number, number, number] => { const a = start + (i + .5) / count * Math.PI * 1.5 + (i % 2 ? .12 : 0), r = (.86 + i % 2 * .08) * metre; return [x + Math.sin(a) * r, z + Math.cos(a) * r, a + Math.PI]; };
            const mover = { x, z, r: .42 * metre };
            return {
                members: way.kinds.map((kind, i) => { const [u, v, f] = stand(i); return person({ kind, tint: way.tints?.[i % way.tints.length] }, [u, v], f, 'warm'); }), clips: ['listen', 'talk'], movers: [mover],
                run: (live, first, now, dt) => {
                    if (!settled && walker.plan) { settled = true; [x, z] = room(...way.at, metre); mover.x = x; mover.z = z; way.kinds.forEach((_, i) => { const l = live[first + i]; if (l) [l.x, l.z, l.facing] = stand(i); }); }
                    stock.set(basket, pose(x, floor, z, start, metre));
                    way.kinds.forEach((_, i) => {
                        const l = live[first + i], k = (now + i * 11 + start * 7) % 37;
                        if (!l) return;
                        // now and then one of them says something
                        gait(l, k < 7 ? 'talk' : 'warm', 1, now); l.fixed = true;
                        const j = Math.floor(now / 5.2 + i * 1.7) % 3; l.look = j ? j === 1 ? .55 : -.5 : 0;
                    });
                    if (Math.random() < dt * 9) puffs.puff(x + (Math.random() - .5) * .25 * metre, floor + .66 * metre, z + (Math.random() - .5) * .25 * metre, 0, (.5 + Math.random() * .5) * metre, 0, .05 * metre, .015 * metre, .55, .8, '#ff9a3c', 0);
                    if (Math.random() < dt * 3) puffs.puff(x, floor + .8 * metre, z, .12 * metre, .6 * metre, .05 * metre, .1 * metre, .55 * metre, 3.4, .16, '#8d8883', -.03 * metre);
                },
            };
        }
        case 'couple': {
            const line = layWay({ path: way.path, loop: true, craft: [] }, metre), lap = 44, begin = seed(...way.path[0]) * lap;
            let s = seed(way.path[0][1], way.path[0][0]) * line.long, v = 1;
            return {
                members: way.kinds.map((kind, i) => person({ kind, tint: way.tints?.[i] }, way.path[0], 0, 'walk')), clips: ['walk', 'chat', 'talk', 'listen', 'nod'],
                run: (live, first, now, dt) => {
                    const t = (now + begin) % lap, stops = t > 33, turnOf = Math.floor((now + begin) / 6.5) % 2;
                    along(line, s + .9 * metre, spot);
                    v += Math.max(-dt * 1.6, Math.min(dt * 1.3, (stops || apart(spot.x, spot.z) < metre * 1.1 ? 0 : 1) - v));
                    s = (s + v * metre * dt) % line.long;
                    along(line, s, spot); along(line, s + .7 * metre, next);
                    const yaw = Math.atan2(next.x - spot.x, next.z - spot.z), going = v > .12;
                    for (const [i, side] of [1, -1].entries()) {
                        const l = live[first + i], speaks = i === turnOf;
                        if (!l) continue;
                        // side by side on the way; when they stop they turn to one another
                        l.x = spot.x + Math.cos(yaw) * side * .33 * metre; l.z = spot.z - Math.sin(yaw) * side * .33 * metre; l.fixed = true;
                        swing(l, yaw - (going ? 0 : side * 1.05), dt, going ? 6 : 3.4);
                        l.look = going ? -side * (speaks ? .35 + .3 * Math.sin(now * .9) : .62) : -side * .25;
                        gait(l, going ? speaks ? 'chat' : 'walk' : speaks ? 'talk' : 'listen', going ? Math.max(.45, v) / 1.1 : 1, now);
                    }
                },
            };
        }
        case 'errand': {
            const basket = stock.add(buildArmBasket), go = round(way.path, 1.05, metre), phase = seed(way.path[0][0], way.path[0][1]) * 40;
            return {
                members: [person(way, [way.path[0][0], way.path[0][1]], 0, 'errand')], holds: [[way.kind, 'errand']],
                run: (live, i, now, dt) => {
                    const l = live[i], h = hands(way.kind, 'errand');
                    if (!l) return;
                    const stop = go(l, now + phase, dt);
                    l.fixed = true;
                    gait(l, 'errand', stop < 0 ? 1 : .03, now);
                    if (!h) return stock.hide(basket);
                    wrist(l, h, now, 0, left);
                    const c = Math.cos(l.facing), s = Math.sin(l.facing), big = metre * l.size, x = left.x + .075, z = left.z - .035;
                    stock.set(basket, m.compose(at.set(l.x + (c * x + s * z) * big, floor + left.y * big, l.z + (c * z - s * x) * big), turn.setFromEuler(euler.set(Math.sin(now * 4.7) * .05 * (stop < 0 ? 1 : 0), l.facing, 0)), size.setScalar(big)));
                },
            };
        }
        case 'umbrella': {
            const roof = stock.add(umbrella(way.colour)), pace = way.pace ?? 1.45, go = round(way.path, pace, metre), phase = seed(way.path[0][0], way.path[0][1]) * 60;
            return {
                members: [person(way, [way.path[0][0], way.path[0][1]], 0, 'errand')], clips: ['errand', 'walk', 'idle'], holds: [[way.kind, 'errand']],
                run: (live, i, now, dt) => {
                    const l = live[i], h = hands(way.kind, 'errand'), wets = wet.rains;
                    if (!l) return;
                    const stop = go(l, now * (wets ? 1 : .72) + phase, dt);
                    l.fixed = true;
                    gait(l, wets ? 'errand' : stop < 0 ? 'walk' : 'idle', stop < 0 ? pace * (wets ? 1 : .72) / 1.05 : wets ? .03 : 1, now);
                    if (!h || !wets) return stock.hide(roof);
                    wrist(l, h, now, 0, left);
                    const c = Math.cos(l.facing), s = Math.sin(l.facing), big = metre * l.size, x = left.x, z = left.z + .03, gust = gustAt(l.x, l.z);
                    stock.set(roof, m.compose(at.set(l.x + (c * x + s * z) * big, floor + left.y * big, l.z + (c * z - s * x) * big), turn.setFromEuler(euler.set(.05 + Math.sin(now * 5.1 + phase) * .02 + gust * .03, l.facing, Math.sin(now * 2.3 + phase) * .02 * (1 + gust))), size.setScalar(big)));
                },
            };
        }
        case 'hens': {
            const count = way.count ?? 6;
            const flock = Array.from({ length: count }, (_, i) => { const [body, head] = HENS[Math.floor(seed(i, way.at[0]) * HENS.length)], a = i * 2.4; return { body: stock.add(body), head: stock.add(head), x: way.at[0] + Math.sin(a) * (.4 + i * .16) * metre, z: way.at[1] + Math.cos(a) * (.4 + i * .16) * metre, facing: i * 1.7, scare: 0, phase: seed(i, way.at[1]) * 20, size: .92 + seed(i, 5) * .22 }; });
            let settled = false, [x, z] = way.at, clucked = -9;
            return { members: [], run: (_, __, now, dt) => {
                if (!settled && walker.plan) { settled = true; [x, z] = room(...way.at, metre); for (const b of flock) { b.x += x - way.at[0]; b.z += z - way.at[1]; } }
                for (const b of flock) {
                    const gap = apart(b.x, b.z) / metre, home = Math.hypot(b.x - x, b.z - z) / metre;
                    if (gap < 1.5 && b.scare <= 0) { b.scare = 1.1 + seed(b.phase, 1) * .7; if (now - clucked > 4) { clucked = now; sound.wings(); } }
                    b.scare -= dt;
                    // six seconds of a hen: three steps, a stop with one eye on you, a few pecks
                    const beat = (now * .9 + b.phase) % 6, runs = b.scare > 0, steps = runs || beat < 1.6 || beat > 4.9;
                    let want = b.facing + Math.sin(now * .5 + b.phase) * .6 * dt * 3;
                    if (runs) want = Math.atan2(b.x - walker.position.x, b.z - walker.position.z) + Math.sin(b.phase * 9) * .7; else if (home > 1.7) want = Math.atan2(x - b.x, z - b.z);
                    const off = want - b.facing; if (steps) b.facing += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * (runs ? 11 : 3)));
                    const pace = steps ? (runs ? 2.3 : .32) * metre * dt : 0, u = b.x + Math.sin(b.facing) * pace, w = b.z + Math.cos(b.facing) * pace;
                    if (!walker.plan || !walled(walker.plan, u, w)) { b.x = u; b.z = w; }
                    const step = Math.sin(now * (runs ? 26 : 9) + b.phase), peck = !steps && beat > 2.5 ? Math.max(0, Math.sin(beat * 8.5)) : 0, big = metre * b.size;
                    m.compose(at.set(b.x, floor + (runs ? Math.abs(step) * .05 : 0) * metre, b.z), turn.setFromEuler(euler.set(runs ? -.12 : peck * .42, b.facing, steps ? step * (runs ? .16 : .05) : 0)), size.setScalar(big));
                    stock.set(b.body, m);
                    // the head goes forward in jerks and waits for the body to follow
                    const jerk = steps ? Math.abs((now * (runs ? 4 : 1.45) + b.phase) % 1 - .5) * .05 : 0;
                    stock.set(b.head, n.compose(at.set(0, .25, .095 + jerk), turn.setFromEuler(euler.set(peck * 1.75 + (runs ? .3 : 0), !steps && !peck ? Math.sin(Math.floor(now * 1.6 + b.phase) * 2.3) * .8 : 0, 0)), size.setScalar(1)).premultiply(m));
                }
            } };
        }
        case 'dog': {
            const go = round(way.path, 1.15, metre), all = way.size ?? .8;
            let lost = 0, noticed = -99, clock = seed(way.path[0][0], way.path[0][1]) * 30;
            return {
                members: [{ kind: 'dog', size: all, position: [way.path[0][0], floor, way.path[0][1]], facing: 0, clip: 'sniff' }], clips: ['idle', 'walk'],
                run: (live, i, now, dt) => {
                    const l = live[i];
                    if (!l) return;
                    const near = apart(l.x, l.z) < metre * 2.4;
                    if (near && now - noticed > 40) { noticed = now; lost = 5; sound.bark(); }
                    lost -= dt;
                    // he stops for whoever comes, looks up at him, and goes back to his smells
                    if (lost > 0 && near) { gait(l, 'idle', 1, now); swing(l, Math.atan2(walker.position.x - l.x, walker.position.z - l.z), dt, 5); return; }
                    clock += dt;
                    const stop = go(l, clock, dt);
                    gait(l, stop < 0 ? 'walk' : 'sniff', stop < 0 ? 1.7 : 1, now);
                },
            };
        }
    }
}

export const linger = (ways: readonly Pastime[], set: Setting): Troupe[] => ways.map(w => spend(w, set));
