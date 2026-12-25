/* The rules of slipping past patrols, without a picture: rounds, what a guard can see by the light there is, what he hears, and what he does about it.
   Sizes in metres, directions in radians with 0 towards +z. Nothing here is left to chance, so that the same steps always give the same night. */
import { walkAround } from '../walk/route';
import type { FieldPoint, WalkZone } from '../types';

/** Something solid. What is lower than a man hides only those who crouch. */
export interface Block { x: number; z: number; w: number; d: number; turn?: number; h: number; /** Can be walked through: thick bushes, hanging cloth. */ soft?: boolean }
/** Ground lit by a lamp or a fire that stays where it is. Whoever stands in it is seen from afar. */
export interface Pool { x: number; z: number; r: number }
/** A place on a round. `face` is where he looks while he waits; `sweep` how far his head goes to both sides. */
export interface Stop { at: FieldPoint; wait?: number; face?: number; sweep?: number }
export type Light = 'lantern' | 'torch' | 'rider' | 'post';
export interface Round {
    id: string; light: Light; pace: number; stops: Stop[];
    /** Goes back the way he came in place of closing the circle. */
    back?: boolean;
    /** How far he will leave his round to look for something. */
    leash?: number;
}
export interface Ground { blocks: Block[]; pools: Pool[]; bounds: WalkZone['bounds'] }

/** How far each of them sees: all round his lamp, and ahead of it. */
export const SIGHT: Record<Light, { pool: number; long: number; half: number }> = {
    lantern: { pool: 3.6, long: 7.5, half: .55 },
    torch: { pool: 1.5, long: 12.5, half: .3 },
    rider: { pool: 4.4, long: 9.5, half: .5 },
    post: { pool: 2.2, long: 4, half: .8 },
};
const LIT = 15, DARK = 2.6, CLOSE = 1.05;
export const STANDING = 1.7, CROUCHING = .98;

export type Mode = 'round' | 'heed' | 'seek' | 'back';
export interface Guard {
    round: Round; x: number; z: number; face: number; /** Turn of the head against the body. */ head: number; speed: number;
    mode: Mode; /** What he has made of it so far: 1 is a shout. */ heed: number;
    /** Stop he is walking to, the way he goes round, and seconds left at a stop or in a mood. */
    next: number; step: 1 | -1; rest: number; clock: number;
    spot: FieldPoint; path: FieldPoint[]; sees: boolean;
}
export interface Prey { x: number; z: number; low: boolean; /** Metres at which the steps are heard. */ noise: number; /** Nobody minds him: he has just talked his way past. */ free?: boolean }
export type Alarm = 'stir' | 'lost' | 'caught';

export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const toward = (now: number, to: number, by: number) => now + clamp(wrap(to - now), -by, by);

/** A point in the block's own directions, from its middle. */
function inside(b: Block, x: number, z: number): FieldPoint {
    const s = Math.sin(b.turn ?? 0), c = Math.cos(b.turn ?? 0), dx = x - b.x, dz = z - b.z;
    return [dx * c - dz * s, dx * s + dz * c];
}

export const solid = (ground: Ground, x: number, z: number, room = .34) => ground.blocks.some(b => {
    if (b.soft) return false;
    const [u, v] = inside(b, x, z);
    return Math.abs(u) < b.w / 2 + room && Math.abs(v) < b.d / 2 + room;
});

/** Pushes a walker out of whatever he has walked into, along the nearest side. */
export function slide(ground: Ground, x: number, z: number, room = .34): FieldPoint {
    for (let turn = 0; turn < 2; turn++) for (const b of ground.blocks) {
        if (b.soft) continue;
        const [u, v] = inside(b, x, z), a = b.w / 2 + room - Math.abs(u), c = b.d / 2 + room - Math.abs(v);
        if (a <= 0 || c <= 0) continue;
        const du = a < c ? a * Math.sign(u || 1) : 0, dv = a < c ? 0 : c * Math.sign(v || 1), sin = Math.sin(b.turn ?? 0), cos = Math.cos(b.turn ?? 0);
        x += du * cos + dv * sin; z += -du * sin + dv * cos;
    }
    const [left, right, top, bottom] = ground.bounds;
    return [clamp(x, left, right), clamp(z, top, bottom)];
}

/** Whether nothing as high as `high` stands between two places. */
export function clear(ground: Ground, ax: number, az: number, bx: number, bz: number, high: number) {
    return ground.blocks.every(b => {
        if (b.h < high) return true;
        const [u, v] = inside(b, ax, az), [s, t] = inside(b, bx, bz);
        let from = 0, to = 1;
        for (const [p, q, half] of [[u, s - u, b.w / 2], [v, t - v, b.d / 2]]) {
            if (Math.abs(q) < 1e-6) { if (Math.abs(p) > half) return true; continue; }
            const one = (-half - p) / q, two = (half - p) / q;
            from = Math.max(from, Math.min(one, two)); to = Math.min(to, Math.max(one, two));
        }
        return from > to;
    });
}

export const lit = (ground: Ground, x: number, z: number) => ground.pools.some(p => Math.hypot(p.x - x, p.z - z) < p.r);

/** How well he sees somebody, from 0 to 1. After failures `ease` rises and his light grows weaker. */
export function sight(ground: Ground, g: Guard, me: Prey, ease = 0) {
    const dx = me.x - g.x, dz = me.z - g.z, gap = Math.hypot(dx, dz), off = Math.abs(wrap(Math.atan2(dx, dz) - g.face - g.head)), k = SIGHT[g.round.light], dim = 1 - ease * .24;
    let s = gap < CLOSE ? 1 : 0;
    if (gap < k.pool * dim && off < 1.75) s = Math.max(s, 1 - .45 * gap / k.pool);
    if (gap < k.long * dim && off < k.half) s = Math.max(s, .95 - .55 * gap / k.long);
    if (gap < LIT * dim && off < .95 && lit(ground, me.x, me.z)) s = Math.max(s, .62 - .36 * gap / LIT);
    if (gap < DARK * dim && off < 1.1) s = Math.max(s, .45);
    return s && clear(ground, g.x, g.z, me.x, me.z, me.low ? CROUCHING : STANDING) ? s * (me.low ? .66 : 1) : 0;
}

export function muster(rounds: Round[]): Guard[] {
    return rounds.map((round): Guard => {
        const [x, z] = round.stops[0].at, second = round.stops[1]?.at;
        return { round, x, z, face: round.stops[0].face ?? (second ? Math.atan2(second[0] - x, second[1] - z) : 0), head: 0, speed: 0, mode: 'round', heed: 0, next: 0, step: 1, rest: round.stops[0].wait ?? 0, clock: 0, spot: [x, z], path: [], sees: false };
    });
}

const LOOKS = 3.4;
/** Walks towards a place and says whether he has got there. */
function go(g: Guard, x: number, z: number, pace: number, dt: number) {
    const dx = x - g.x, dz = z - g.z, gap = Math.hypot(dx, dz), way = Math.atan2(dx, dz);
    if (gap < .12) { g.speed = 0; return true; }
    g.face = toward(g.face, way, dt * 3.4);
    // he does not walk sideways: a sharp turn is made on the spot
    g.speed = pace * Math.max(0, Math.cos(wrap(way - g.face))) ** 2;
    const by = Math.min(gap, g.speed * dt);
    g.x += dx / gap * by; g.z += dz / gap * by;
    return gap - by < .12;
}

/** The turn of a head that looks to both sides, slowly, and stays a moment at each end. */
const sweeping = (t: number, wide: number) => clamp(Math.sin(t * 1.15) * 1.5, -1, 1) * wide;

/** One guard, a moment later. */
export function attend(ground: Ground, g: Guard, me: Prey, dt: number, ease = 0): Alarm | null {
    const { round } = g, s = me.free ? 0 : sight(ground, g, me, ease), calm = 1 - ease * .22, gap = Math.hypot(me.x - g.x, me.z - g.z);
    const heard = !me.free && gap < me.noise * (1 - ease * .3);
    let told: Alarm | null = null;
    g.sees = s > 0;
    // a glimpse makes him stop; to know what he saw takes him longer
    g.heed = s ? Math.min(1, g.heed + dt * s * (g.heed < .34 ? .95 : .62) * (1 - ease * .42)) : Math.max(0, g.heed - dt * (g.mode === 'round' ? .3 : .12));
    if (g.heed >= 1) { g.speed = 0; return 'caught'; }
    g.clock += dt;
    if (g.sees || heard) g.spot = leashed(round, me.x, me.z);

    if (g.mode === 'round' || g.mode === 'back') {
        if (s && g.heed > .34 || heard) {
            g.mode = 'heed'; g.clock = 0; g.speed = 0; g.heed = Math.max(g.heed, .36);
            return 'stir';
        }
    }
    if (g.mode === 'heed') {
        // the head goes first, the feet follow
        const way = Math.atan2(g.spot[0] - g.x, g.spot[1] - g.z);
        g.speed = 0;
        g.head = toward(g.head, clamp(wrap(way - g.face), -1.2, 1.2), dt * 4.5);
        if (g.clock > .55) { const was = g.face; g.face = toward(g.face, way, dt * 2.6); g.head -= wrap(g.face - was) * (g.head * wrap(g.face - was) > 0 ? 1 : 0); }
        if (g.clock > 1.9 + ease * .5) { g.mode = 'seek'; g.clock = 0; g.rest = LOOKS * calm; g.path = way0(ground, g, g.spot); }
    } else if (g.mode === 'seek') {
        if (g.sees && g.path.length) g.path = [g.spot];
        const to = g.path[0];
        if (to && Math.hypot(g.spot[0] - g.x, g.spot[1] - g.z) > 1.3) {
            g.head = toward(g.head, 0, dt * 2);
            if (go(g, to[0], to[1], round.pace * 1.15 * calm, dt)) g.path.shift();
            // something is in his way, or there is nowhere to go
            if (g.clock > 9) g.path = [];
        } else {
            g.speed = 0; g.path = [];
            g.rest -= dt;
            g.head = toward(g.head, sweeping(g.rest, 1.05), dt * 2.2);
            if (g.rest <= 0) { g.mode = 'back'; g.clock = 0; g.heed = Math.min(g.heed, .1); g.path = way0(ground, g, round.stops[g.next].at); told = 'lost'; }
        }
    } else if (g.mode === 'back') {
        g.head = toward(g.head, 0, dt * 2);
        const to = g.path[0];
        if (!to || g.clock > 20) { g.mode = 'round'; g.rest = 0; } else if (go(g, to[0], to[1], round.pace * calm, dt)) g.path.shift();
    } else walkRound(g, calm, dt);
    return told;
}

function walkRound(g: Guard, calm: number, dt: number) {
    const { stops, pace, back } = g.round, stop = stops[g.next];
    if (g.rest > 0) {
        g.rest -= dt; g.speed = 0;
        if (stop.face !== undefined) g.face = toward(g.face, stop.face, dt * 2);
        g.head = toward(g.head, stop.sweep ? sweeping(g.rest, stop.sweep) : 0, dt * 2);
        if (g.rest <= 0) onward(g, stops.length, !!back);
        return;
    }
    g.head = toward(g.head, 0, dt * 2);
    if (go(g, stop.at[0], stop.at[1], pace * calm, dt)) { if (stop.wait) g.rest = stop.wait * (2 - calm); else onward(g, stops.length, !!back); }
}
function onward(g: Guard, count: number, back: boolean) {
    if (count < 2) { g.rest = 1; return; }
    if (back && (g.next + g.step < 0 || g.next + g.step >= count)) g.step = -g.step as 1 | -1;
    g.next = (g.next + g.step + count) % count;
}

/** He does not follow a sound for ever: only as far from his round as he may. */
function leashed({ leash = 7, stops }: Round, x: number, z: number): FieldPoint {
    let best: FieldPoint = stops[0].at, gap = Infinity;
    stops.forEach(({ at: [ax, az] }, i) => {
        const [bx, bz] = stops[(i + 1) % stops.length].at, long = (bx - ax) ** 2 + (bz - az) ** 2, t = long ? clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / long, 0, 1) : 0;
        const p: FieldPoint = [ax + (bx - ax) * t, az + (bz - az) * t], d = Math.hypot(p[0] - x, p[1] - z);
        if (d < gap) { gap = d; best = p; }
    });
    const k = Math.min(1, leash / Math.max(gap, .01));
    return [best[0] + (x - best[0]) * k, best[1] + (z - best[1]) * k];
}
const way0 = (ground: Ground, g: Guard, to: FieldPoint) => walkAround({ player: '', start: [0, 0, 0], bounds: ground.bounds }, [g.x, g.z], to, .9, (x, z) => solid(ground, x, z, .3)) ?? [];
