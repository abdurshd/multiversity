/* One gun served by hand: laying, loading, the flight of the shot and what it does where it strikes. Pure logic without a picture;
   scripts/test-battles.cjs plays it. Angles are radians, lengths scene units, and nothing here is random. */
import type { BattleConfig, BattleDeployment } from '../types';
import type { BattleState, Unit } from './battleSim';
import { formationHeading } from './deployment';
import { FIELD_METRE } from './scale';

export type Piece = 'trebuchet' | 'smoothbore' | 'fieldgun' | 'mortar';

interface Make {
    /** Scene units a second at the muzzle; a trebuchet is wound further for a longer throw. */
    speed: number; reach?: number;
    /** Lowest and highest laying, how far it traverses to either side, and how fast its crew can heave it round and raise it. */
    low: number; high: number; arc: number; heave: number; raise: number;
    /** Seconds from one shot to the next while the crew serves it. */
    load: number;
    /** Muzzle above the ground and before the axle, in scene units. */
    up: number; out: number;
}
/** Guns are drawn nearly as large as the men who serve them. */
export const GUN_METRE = FIELD_METRE * .95;
export const PIECES: Record<Piece, Make> = {
    trebuchet: { speed: 24, reach: 47, low: 0, high: 1, arc: .5, heave: .2, raise: .5, load: 8.4, up: 9.2 * FIELD_METRE, out: 0 },
    smoothbore: { speed: 112, low: -.035, high: .115, arc: .62, heave: .42, raise: .13, load: 6.4, up: 1.05 * GUN_METRE, out: 1.3 * GUN_METRE },
    fieldgun: { speed: 150, low: -.045, high: .1, arc: .62, heave: .6, raise: .16, load: 4, up: 1.05 * GUN_METRE, out: 2.1 * GUN_METRE },
    // raised so high that it throws nearer, lowered and it throws farther
    mortar: { speed: 54, low: .8, high: 1.44, arc: .8, heave: .9, raise: .6, load: 3.4, up: 1.1 * GUN_METRE, out: .5 * GUN_METRE },
};

export interface Gun {
    piece: Piece;
    x: number; z: number;
    /** The way its platform faces, and how far it is turned and raised from there. */
    heading: number; turn: number; lift: number;
    /** Where whoever lays it wants it. */
    aim: { turn: number; lift: number };
    /** Battle time of the last shot, and how many there were. */
    fired: number; rounds: number;
    /** Canister goes in when the enemy is close. */
    canister: boolean;
}

export interface Shot {
    piece: Piece;
    x: number; y: number; z: number;
    vx: number; vy: number; vz: number;
    /** Times it has struck the ground, and what it has left of its force. */
    grazes: number; force: number;
    /** Seconds in the air; below zero while the stone is still in the sling. */
    age: number;
    done: boolean;
    /** Files it has gone through already. */
    through: Set<Unit>;
    /** Where its trail was drawn last. */
    drawn?: { x: number; y: number; z: number };
}

/** Something to be seen and heard: the gun goes off, a ball strikes the ground, or goes through a file. */
export interface Strike { kind: 'muzzle' | 'canister' | 'graze' | 'file' | 'stone'; piece: Piece; x: number; y: number; z: number; dx: number; dz: number; force: number; seen?: boolean }

const GRAVITY = 22;
/** Height of a man, and half the breadth of a file. */
const MAN = 1.75 * FIELD_METRE, FILE = 1.75;
/** How far canister carries, and half the angle of its cone. */
export const CANISTER = { reach: 46, wide: .135 };
/** A gun changes to canister when somebody is nearer than this. */
const CLOSE = 34;

/** What the player's army serves by hand. Policemen in a street have no guns. */
export function pieceOf(config: BattleConfig): Piece | null {
    if (config.orders === 'street') return null;
    if (config.id === 'omaha' || config.id === 'cuba' || config.id === 'chosin') return 'mortar';
    if (config.era === 'musket') return 'smoothbore';
    return config.era === 'modern' || config.era === 'ww2' ? 'fieldgun' : 'trebuchet';
}

const ground = (field: BattleDeployment | undefined, x: number, z: number) => field?.elevation?.(x, z) ?? 0;

/** How much of the ground before the enemy can be seen from here, 0 to 1. */
function outlook(field: BattleDeployment, x: number, z: number, open?: (x: number, z: number) => boolean) {
    const { enemy, player } = field, heading = formationHeading(field, 'enemy'), width = enemy.width ?? 70, eye = ground(field, x, z) + 2.1 * FIELD_METRE;
    let seen = 0, all = 0;
    for (const lane of [-.4, -.15, .1, .35]) for (const way of [0, .35]) {
        const ex = enemy.at[0] * (1 - way) + player.at[0] * way + Math.cos(heading) * lane * width, ez = enemy.at[1] * (1 - way) + player.at[1] * way - Math.sin(heading) * lane * width, top = ground(field, ex, ez) + 1.3 * FIELD_METRE;
        let free = 1;
        for (let k = 1; k < 14 && free; k++) {
            const f = k / 14, px = x + (ex - x) * f, pz = z + (ez - z) * f;
            if (eye + (top - eye) * f < ground(field, px, pz) + .3 || open && f < .93 && !open(px, pz)) free = 0;
        }
        seen += free; all++;
    }
    return seen / all;
}

/** How far a shot gets from here before it touches the ground. */
function carry(field: BattleDeployment, piece: Piece, x: number, z: number, way: number, lift: number) {
    const { speed, reach, up, out } = PIECES[piece], v = reach ? speed + (reach - speed) * lift : speed, raised = reach ? .82 : lift, flat = Math.cos(raised) * v, step = 1 / 30;
    let y = ground(field, x, z) + up, vy = Math.sin(raised) * v, far = out;
    for (let i = 0; i < 260 && far < 130; i++) {
        vy -= GRAVITY * step; y += vy * step; far += flat * step;
        if (y <= ground(field, x + Math.sin(way) * far, z + Math.cos(way) * far)) break;
    }
    return far;
}

/** Where the guns stand: one on either flank of the line, where nobody masks them, and two behind it. `open` tells whether something is built there,
    `bare` whether the ground is free of anything a barrel could not look over. */
export function siteGuns(config: BattleConfig, field: BattleDeployment | undefined, open?: (x: number, z: number) => boolean, bare?: (x: number, z: number) => boolean): Gun[] {
    const piece = pieceOf(config);
    if (!piece || !field) return [];
    const { at: [px, pz], width = 70 } = field.player, heading = formationHeading(field, 'player'), sin = Math.sin(heading), cos = Math.cos(heading);
    const gun = (x: number, z: number, side: number): Gun => {
        // it looks at the near half of the enemy's line
        const h = formationHeading(field, 'enemy'), ex = field.enemy.at[0] - Math.cos(h) * side * (field.enemy.width ?? 70) * .1, ez = field.enemy.at[1] + Math.sin(h) * side * (field.enemy.width ?? 70) * .1;
        const { low, high } = PIECES[piece], lift = low + (high - low) * .4;
        return { piece, x, z, heading: Math.atan2(ex - x, ez - z), turn: 0, lift, aim: { turn: 0, lift }, fired: -99, rounds: 0, canister: false };
    };
    const big = piece === 'trebuchet', out: Gun[] = [];
    for (const side of [1, -1]) {
        let best: [number, number] | null = null, most = -Infinity;
        for (let off = width / 2 + (big ? 10 : 7); off < width / 2 + 34; off += 4.5) for (const rear of field.player.hold ? [-6, 0, 7, 15] : [-22, -14, -6, 0, 7, 15]) {
            const x = px + side * off * cos - rear * sin, z = pz - side * off * sin - rear * cos;
            if (Math.abs(x) > 90 || Math.abs(z) > 92) continue;
            // on level ground with room around it
            const y = ground(field, x, z), room = big ? 6 : 4;
            let level = 0;
            for (let k = 0; k < 8; k++) level = Math.max(level, Math.abs(ground(field, x + Math.sin(k * .785) * room, z + Math.cos(k * .785) * room) - y));
            if (level > 1.3 || field.objective.terrain === 'beach' && config.id === 'omaha' && z > 60) continue;
            if (open && Array.from({ length: 13 }, (_, k) => k ? open(x + Math.sin(k * .52) * room, z + Math.cos(k * .52) * room) : open(x, z)).some(free => !free)) continue;
            // nothing in the crew's way, nothing just before the muzzle, and no rise of the ground that swallows the shot
            const way = Math.atan2(field.enemy.at[0] - x, field.enemy.at[1] - z), fx = Math.sin(way), fz = Math.cos(way), gap = Math.hypot(field.enemy.at[0] - x, field.enemy.at[1] - z);
            let cramped = 0, buried = 0;
            for (let along = -4; along < 20; along += 1.2) for (const across of [-.24, -.12, 0, .12, .24]) {
                const wide = across * Math.max(10, along), u = x + fx * along + fz * wide, v = z + fz * along - fx * wide;
                if (bare && !bare(u, v)) cramped++;
            }
            for (const turn of [-.2, 0, .2]) for (const f of [.45, .7, .95]) if (carry(field, piece, x, z, way + turn, PIECES[piece].low + (PIECES[piece].high - PIECES[piece].low) * (piece === 'mortar' ? 1 - f : f)) < gap - 16) buried++;
            const worth = -Math.min(2.6, cramped * .22) - buried * .5 + outlook(field, x, z, open) * 3 + Math.min(4, y) * .16 - (off - width / 2) * .022 - Math.abs(rear) * (rear < 0 ? .035 : .02) - level * .2;
            if (worth > most) { most = worth; best = [x, z]; }
        }
        if (best) out.push(gun(best[0], best[1], side));
    }
    if (piece !== 'mortar' && !big) for (const off of [-13, 13]) {
        const x = px + off * cos - 23 * sin, z = pz - off * sin - 23 * cos;
        if (!open || open(x, z)) out.push({ ...gun(x, z, 0), heading });
    }
    return out;
}

// ─── Serving it ────────────────────────────────────────────────────────────
export const gunOf = (state: BattleState): Gun | undefined => state.guns[state.gunner];
export const loaded = (state: BattleState, gun: Gun) => state.time - gun.fired >= PIECES[gun.piece].load;

export function serveGun(state: BattleState, index: number): boolean {
    if (state.outcome || !state.leader || !state.guns[index]) return false;
    state.gunner = index;
    return true;
}
export function leaveGun(state: BattleState) { state.gunner = -1; }

/** Both from -1 to 1: to the right, and farther. The crew heaves it there in its own time. */
export function layGun(state: BattleState, right: number, far: number) {
    const gun = gunOf(state);
    if (!gun) return;
    const { low, high, arc } = PIECES[gun.piece], clamp = (v: number) => Math.min(1, Math.max(-1, v));
    gun.aim.turn = -clamp(right) * arc;
    // a mortar throws farther the lower it lies
    gun.aim.lift = low + (high - low) * ((gun.piece === 'mortar' ? -clamp(far) : clamp(far)) + 1) / 2;
}

/** How the shot leaves: place and speed. */
function leaves(state: BattleState, gun: Gun) {
    const { speed, reach, up, out } = PIECES[gun.piece], way = gun.heading + gun.turn, raised = reach ? .82 : gun.lift, v = reach ? speed + (reach - speed) * gun.lift : speed;
    const flat = Math.cos(raised) * v;
    return {
        x: gun.x + Math.sin(way) * out, y: ground(state.deployment, gun.x, gun.z) + up, z: gun.z + Math.cos(way) * out,
        vx: Math.sin(way) * flat, vy: Math.sin(raised) * v, vz: Math.cos(way) * flat,
    };
}

/** Where the shot will first touch the ground as the gun lies now, and whether own men stand in its way. */
export function foresee(state: BattleState, gun: Gun) {
    const s = leaves(state, gun), step = 1 / 45;
    let far = 0;
    const own = state.units.filter(u => u.side === 'player' && u.state !== 'dead' && (u.x - gun.x) * s.vx + (u.z - gun.z) * s.vz > 0);
    let masked = false;
    for (let i = 0; i < 400; i++) {
        s.vy -= GRAVITY * step;
        const dx = s.vx * step, dz = s.vz * step;
        s.x += dx; s.y += s.vy * step; s.z += dz;
        far += Math.hypot(dx, dz);
        const floor = ground(state.deployment, s.x, s.z);
        if (far > LANE && s.y - floor < MAN && !masked) masked = own.some(u => Math.abs(u.x - s.x) < 2.4 && Math.abs(u.z - s.z) < 2.4);
        if (s.y <= floor) break;
    }
    return { x: s.x, z: s.z, far, masked };
}
/** Seconds from letting go of the beam to the stone leaving the sling. */
export const SWING = .52;
/** So near to the muzzle the own men step out of the way. */
const LANE = 30;

export function fireGun(state: BattleState): boolean {
    const gun = gunOf(state);
    if (!gun || state.outcome || !loaded(state, gun)) return false;
    const s = leaves(state, gun), way = gun.heading + gun.turn, dx = Math.sin(way), dz = Math.cos(way);
    gun.fired = state.time;
    gun.rounds++;
    state.fx.booms++;
    const canister = gun.piece === 'smoothbore' && gun.canister;
    state.strikes.push({ kind: canister ? 'canister' : 'muzzle', piece: gun.piece, x: s.x, y: s.y, z: s.z, dx, dz, force: 1 });
    if (canister) {
        for (const u of state.units) {
            if (u.state === 'dead') continue;
            const ox = u.x - s.x, oz = u.z - s.z, gap = Math.hypot(ox, oz);
            if (gap > CANISTER.reach || gap < 1.5 || (ox * dx + oz * dz) / gap < Math.cos(CANISTER.wide)) continue;
            hurt(state, u, 104 * (1 - gap / CANISTER.reach * .72));
        }
        shake(state, s.x + dx * 18, s.z + dz * 18, 15, 1.5, 'enemy');
        return true;
    }
    // no two shots fall quite alike, and the wind has its say
    const stray = Math.sin(gun.rounds * 12.9898 + gun.x) * .004;
    const [vx, vz] = [s.vx * Math.cos(stray) + s.vz * Math.sin(stray), s.vz * Math.cos(stray) - s.vx * Math.sin(stray)];
    state.shots.push({ ...s, vx, vz, piece: gun.piece, grazes: 0, force: 1, age: gun.piece === 'trebuchet' ? -SWING : 0, done: false, through: new Set() });
    return true;
}

function hurt(state: BattleState, u: Unit, much: number) {
    if (u.state === 'dead') return;
    const cover = u.side === 'player' || u.moved ? 1 : state.deployment?.enemy.cover ?? 1;
    u.hp -= much / cover;
    u.lastHit = state.time;
    if (u.hp <= 0) { u.state = 'dead'; u.deadT = 0; }
}

/** Whoever stands close to where it struck runs a few steps back before he comes to himself. */
function shake(state: BattleState, x: number, z: number, wide: number, long: number, side?: Unit['side']) {
    for (const u of state.units) {
        if (u.state === 'dead' || u.state === 'rout' || side && u.side !== side || state.config.era === 'ww2' && u.type === 'cavalry') continue;
        const gap = Math.hypot(u.x - x, u.z - z);
        if (gap < wide) u.shaken = Math.max(u.shaken ?? 0, state.time + long * (1 - gap / wide * .6));
    }
}

/** A shell or a great stone comes down. */
function burst(state: BattleState, s: Shot, direct?: Unit) {
    const shell = s.piece !== 'trebuchet', wide = shell ? 7 : 5.2, much = s.piece === 'mortar' ? 88 : shell ? 96 : 140;
    for (const u of state.units) {
        if (u.state === 'dead') continue;
        const gap = Math.hypot(u.x - s.x, u.z - s.z), armoured = state.config.era === 'ww2' && u.type === 'cavalry';
        if (u === direct) hurt(state, u, armoured ? s.piece === 'mortar' ? 90 : 250 : much * 1.4);
        else if (gap < wide) hurt(state, u, much * (1 - gap / wide) * (armoured ? .35 : 1));
    }
    shake(state, s.x, s.z, wide * 1.7, 2.1);
    state.impacts.push({ x: s.x, z: s.z, t: 0, big: true });
    state.fx.booms++;
}

/** The guns and everything they have thrown, one step further. Called by the battle's own tick. */
export function gunsTick(state: BattleState, dt: number) {
    const gun = gunOf(state);
    if (gun) {
        const { heave, raise, load } = PIECES[gun.piece];
        gun.turn += Math.min(heave * dt, Math.max(-heave * dt, gun.aim.turn - gun.turn));
        gun.lift += Math.min(raise * dt, Math.max(-raise * dt, gun.aim.lift - gun.lift));
        // what goes into the barrel is chosen while the crew loads
        const since = state.time - gun.fired;
        if (gun.piece === 'smoothbore' && (gun.rounds === 0 || since > load * .35 && since < load * .6)) {
            const way = gun.heading + gun.turn, sin = Math.sin(way), cos = Math.cos(way);
            gun.canister = state.units.some(u => {
                if (u.side === 'player' || u.state === 'dead' || u.state === 'rout') return false;
                const dx = u.x - gun.x, dz = u.z - gun.z, gap = Math.hypot(dx, dz);
                return gap < CLOSE && dx * sin + dz * cos > gap * .8;
            });
        }
        // the own men open a lane before the muzzle
        const way = gun.heading + gun.turn, sin = Math.sin(way), cos = Math.cos(way);
        if (gun.piece === 'smoothbore' || gun.piece === 'fieldgun') for (const u of state.units) {
            if (u.side !== 'player' || u.state === 'dead' || u.state === 'fight') continue;
            const dx = u.x - gun.x, dz = u.z - gun.z, along = dx * sin + dz * cos, across = dx * cos - dz * sin;
            if (along < 0 || along > LANE + 4 || Math.abs(across) > 3.6) continue;
            const step = (Math.sign(across) || 1) * u.speed * .9 * dt;
            u.x += cos * step; u.z -= sin * step;
            if (u.post) { u.post.x += cos * step; u.post.z -= sin * step; }
        }
    }
    for (const s of state.shots) {
        if (s.done) continue;
        const parts = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vz) * dt / 1.3)), step = dt / parts;
        for (let i = 0; i < parts && !s.done; i++) fly(state, s, step);
    }
    if (state.shots.some(s => s.done)) state.shots = state.shots.filter(s => !s.done);
    if (state.strikes.length > 60) state.strikes.splice(0, state.strikes.length - 60);
}

function fly(state: BattleState, s: Shot, dt: number) {
    s.age += dt;
    if (s.age < 0) return;
    s.vy -= GRAVITY * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    const floor = ground(state.deployment, s.x, s.z), pace = Math.hypot(s.vx, s.vz), dx = s.vx / (pace || 1), dz = s.vz / (pace || 1);
    if (Math.abs(s.x) > 130 || Math.abs(s.z) > 130 || s.age > 12) { s.done = true; return; }
    const solid = s.piece === 'smoothbore', rolls = s.piece === 'trebuchet' && s.grazes > 0;
    if (s.y - floor < MAN && s.age > .02) for (const u of state.units) {
        if (u.state === 'dead' || Math.abs(u.x - s.x) > FILE || Math.abs(u.z - s.z) > FILE || s.through.has(u)) continue;
        if (u.side === 'player' && s.age * pace < LANE) continue;
        if (!solid && !rolls) { burst(state, s, u); s.done = s.piece !== 'trebuchet'; if (s.done) return; s.grazes = 1; settle(s, floor); return; }
        // a ball goes on through the files behind
        s.through.add(u);
        hurt(state, u, (solid ? 118 : 60) * s.force);
        shake(state, u.x, u.z, 6.5, 1.9);
        state.strikes.push({ kind: 'file', piece: s.piece, x: u.x, y: floor + 1.4, z: u.z, dx, dz, force: s.force });
        s.force *= .84; s.vx *= .9; s.vz *= .9;
    }
    if (s.y > floor) return;
    s.y = floor;
    if (solid) {
        // round shot skips on over firm ground, and buries itself in mud
        const { bounce } = state.air, down = -s.vy + Math.max(0, (floor - ground(state.deployment, s.x - dx, s.z - dz)) * pace * .6);
        state.strikes.push({ kind: 'graze', piece: s.piece, x: s.x, y: floor, z: s.z, dx, dz, force: s.force });
        s.grazes++;
        s.vx *= .55 + bounce * .3; s.vz *= .55 + bounce * .3; s.force *= .6 + bounce * .28;
        s.vy = Math.min(9, Math.max(3.2, down * (.2 + bounce * .3)));
        if (s.grazes > 5 || Math.hypot(s.vx, s.vz) < 34 || down > 40) s.done = true;
        return;
    }
    if (s.piece === 'trebuchet') {
        if (!s.grazes) { burst(state, s); state.strikes.push({ kind: 'stone', piece: s.piece, x: s.x, y: floor, z: s.z, dx, dz, force: 1 }); }
        s.grazes++;
        settle(s, floor);
        if (Math.hypot(s.vx, s.vz) < 4) s.done = true;
        return;
    }
    burst(state, s);
    s.done = true;
}

/** A great stone rolls on for a few yards after it has landed. */
function settle(s: Shot, floor: number) {
    s.vx *= s.grazes < 2 ? .42 : .8; s.vz *= s.grazes < 2 ? .42 : .8;
    s.vy = s.grazes < 2 ? 5 : 1.2;
    s.y = floor;
    s.force = .5;
}
