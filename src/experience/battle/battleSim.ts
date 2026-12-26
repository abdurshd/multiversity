/* Real-time battle simulation: pure logic, rendered by BattleView. */
import { create } from 'zustand';
import type { BattleConfig, BattleDeployment, BattleModifier, BattleOutcome, BattleSide, TacticalEvent, UnitType } from '../types';
import { batteryPositions, formationHeading } from './deployment';
import { gunsTick, leaveGun, siteGuns, type Gun, type Piece, type Shot, type Strike } from './gunnery';
import { airOf, type Air } from './weather';

// ─── Unit ──────────────────────────────────────────────────────────────────
export interface Unit {
    side: BattleSide;
    type: UnitType;
    x: number;
    z: number;
    hp: number;
    maxHp: number;
    dmg: number;
    range: number;
    speed: number;
    state: 'advance' | 'hold' | 'fight' | 'dead' | 'rout';
    heading: number;
    lane?: number;
    waypoint?: number;
    post?: { x: number; z: number };
    target: number;
    cooldown: number;
    lastAttack: number;
    /** Time since death for the fall animation. */
    deadT: number;
    bobPhase: number;
    /** When the last blow or bullet struck, for the recoil. */
    lastHit: number;
    /** Which part of the army the commander moves with one click; -1 stays with its guns. */
    company: number;
    /** Where the commander sent this file. */
    order?: { x: number; z: number; hold: boolean };
    /** Sent somewhere by the commander: out of its prepared cover, and able to strike a flank. */
    moved?: boolean;
    /** Has followed the commander in person, and whether it was told to hold its ground before that. */
    led?: boolean;
    stands?: boolean;
    /** The dozen men he rushes and takes cover with, from 1914 onward. */
    squad?: number;
    /** Flat on the ground between two rushes. */
    down?: boolean;
    /** Until when he stands behind men who are already firing, ready to step up. */
    support?: number;
    /** Until when he runs from the place where a ball or a shell has just struck. */
    shaken?: number;
}

/** The commander himself, while the player leads from among his men. */
export interface Leader {
    x: number; z: number;
    heading: number;
    mounted: boolean;
    /** Company that follows him, or -1. */
    follow: number;
    /** Where he stood when that company was last told to close up. */
    ledAt: { x: number; z: number } | null;
    /** Fire and steel around him now, from 0 to 1. */
    danger: number;
    /** What he has taken: at 1 his men carry him to the rear. */
    hurt: number;
}

export interface Projectile {
    kind: 'arrow' | 'stone' | 'fire-arrow';
    x: number; y: number; z: number;
    vx: number; vy: number; vz: number;
    alive: boolean;
}

export interface Impact {
    x: number; z: number; t: number; big: boolean;
    /** Already drawn, and its hole dug. */
    seen?: boolean;
    dug?: boolean;
}

/** Left wing, centre, right wing, horse on the left (or the tanks), horse on the right. */
export const COMPANIES = 5;

// ─── Commander abilities (player-triggered, real time) ─────────────────────
export type AbilityId = 'rally' | 'strike' | 'charge';
type BattleResolution = 'enemyRout' | 'playerRout' | 'timeLimit';

export const ABILITIES: Record<AbilityId, { cooldown: number; duration: number; hotkey: string }> = {
    /** Heal the army and raise attack + defense for a few seconds. */
    rally: { cooldown: 22, duration: 8, hotkey: '1' },
    /** Catapult salvo on a point the player clicks. */
    strike: { cooldown: 15, duration: 0, hotkey: '2' },
    /** Cavalry doubles speed and hits much harder for a few seconds. */
    charge: { cooldown: 26, duration: 7, hotkey: '3' },
};

export interface AbilityState {
    /** Seconds until usable again. */
    cooldown: number;
    /** Seconds the effect still lasts. */
    active: number;
    uses: number;
}

export interface BattleState {
    config: BattleConfig;
    deployment?: BattleDeployment;
    units: Unit[];
    projectiles: Projectile[];
    impacts: Impact[];
    time: number;
    firedEvents: string[];
    lastEventTime: number;
    resolution: BattleResolution | null;
    playerAttackMult: number;
    playerDefenseMult: number;
    playerArcherMult: number;
    enemyAttackMult: number;
    fireArrows: boolean;
    outcome: BattleOutcome | null;
    routTimer: number;
    abilities: Record<AbilityId, AbilityState>;
    /** Musket/cannon smoke puffs (musket era). */
    smoke: { x: number; z: number; dx: number; dz: number; t: number; seen?: boolean }[];
    /** Companies on their way to a place the commander clicked. */
    marches: ({ x: number; z: number; t: number } | null)[];
    /** Last strike target, for the impact marker. */
    strikeTarget: { x: number; z: number; t: number } | null;
    /** Null while the battle is watched from the hill. */
    leader: Leader | null;
    /** When he was last carried back wounded. */
    carriedAt: number;
    /** The guns of the player's army, which of them he serves himself (-1 for none), what is in the air, and what has just been struck. */
    guns: Gun[];
    gunner: number;
    shots: Shot[];
    strikes: Strike[];
    /** What the weather does to the fight now. */
    air: Air;
    /** Running counts of shots, heavy impacts and melee hits (the sound layer reads the deltas). */
    fx: { shots: number; booms: number; hits: number };
}

const STATS: Record<UnitType, { hp: number; dmg: number; range: number; speed: number }> = {
    infantry: { hp: 100, dmg: 14, range: 2.2, speed: 4.2 },
    cavalry: { hp: 130, dmg: 20, range: 2.6, speed: 9.5 },
    archer: { hp: 70, dmg: 10, range: 30, speed: 3.6 },
};

/** Musket-era line infantry trade volleys at range before closing with the bayonet. */
const MUSKET_INFANTRY = { hp: 100, dmg: 11, range: 13, speed: 4.0 };
/** Bolt-action riflemen (1914 onward) out-range muskets but move no faster in the mud. */
const RIFLE_INFANTRY = { hp: 100, dmg: 12, range: 16, speed: 3.8 };

/** Musket and modern eras both use firearms: infantry shoots and the charge uses bayonets. */
export function usesFirearms(config: BattleConfig): boolean {
    return config.era === 'musket' || config.era === 'modern' || config.era === 'ww2';
}

/** 1914 onward: bolt-action rifles, fast bullets, rushes instead of bayonet lines. */
export function isModernEra(config: BattleConfig): boolean {
    return config.era === 'modern' || config.era === 'ww2';
}

/** WWII armour fills the "cavalry" slot: slow, very tough, and its gun out-ranges rifles. */
const TANK = { hp: 340, dmg: 30, range: 20, speed: 4.4 };

function statsFor(type: UnitType, musket: boolean, modern: boolean, armour: boolean) {
    if (armour && type === 'cavalry') return TANK;
    if (musket && type === 'infantry') return modern ? RIFLE_INFANTRY : MUSKET_INFANTRY;
    return STATS[type];
}

const GRAVITY = 22;

let seedCounter = 1;
function rnd() {
    // light deterministic-ish jitter
    seedCounter = (seedCounter * 16807) % 2147483647;
    return seedCounter / 2147483647;
}

/** How a squad lies on the ground: a loose arrowhead, [to the side, behind]. */
const WEDGE: [number, number][] = [[0, 0], [-4.4, 3.4], [4.6, 2.8], [-1.2, 7], [5.6, 7.8], [-6.6, 7.6]];
/** Where a file stands in its army, [to the side, behind], and the wing it belongs to. */
function place(n: number, type: UnitType, width: number, modern: boolean, armour: boolean, musket: boolean): { side: number; back: number; wing: number; squad?: number } {
    const third = (x: number) => Math.abs(x) < width / 6 ? 0 : Math.sign(x);
    if (modern && type === 'infantry') {
        // nobody bunches after 1914: squads with air between them, one wave behind the other
        const squad = Math.floor(n / WEDGE.length), abreast = Math.max(2, Math.round(width / 15.5)), wave = Math.floor(squad / abreast), col = squad % abreast;
        const mid = (col % 2 ? -(col + 1) / 2 : col / 2) + (abreast % 2 ? 0 : .5), step = width / abreast, [x, z] = WEDGE[n % WEDGE.length];
        const side = mid * step + (wave % 2 ? step * .32 : -step * .1) * (abreast > 2 ? 1 : .4) + x * Math.min(1, step / 15.5);
        return { side, back: wave * 11.5 + (col % 2 ? 4.5 : 0) + z, wing: third(mid * step), squad };
    }
    if (modern && type === 'archer') {
        // machine guns between the squads, some well forward
        const abreast = Math.max(3, Math.round(width / 8)), col = n % abreast, mid = (col % 2 ? -(col + 1) / 2 : col / 2) + (abreast % 2 ? 0 : .5), row = Math.floor(n / abreast);
        return { side: mid * width / abreast + 3.4, back: 6 + row * 11.5 + (col % 3) * 2.6, wing: 0 };
    }
    if (type === 'cavalry' && !armour) {
        const abreast = Math.max(2, Math.floor(width / 3.9)), col = n % abreast, lane = col % 2 ? -(col + 1) / 2 : col / 2;
        return { side: Math.sign(lane || 1) * (width / 2 + 5 + Math.abs(lane % 3) * 3.4), back: Math.floor(Math.abs(lane) / 3) * 5 + Math.floor(n / abreast) * 17, wing: lane < 0 ? -1 : 1 };
    }
    if (type === 'cavalry') {
        const abreast = Math.max(2, Math.floor(width / 9)), col = n % abreast, mid = (col % 2 ? -(col + 1) / 2 : col / 2) + (abreast % 2 ? 0 : .5);
        return { side: mid * width / abreast + 4, back: 9 + Math.floor(n / abreast) * 12 + (col % 2 ? 4 : 0), wing: 0 };
    }
    // battalions of a line army: files elbow to elbow, lanes between the companies for the guns and the colours
    const files = musket ? 6 : 5, step = musket ? 3.1 : 2.9, lane = musket ? 5 : 6.5, block = files * step + lane;
    const blocks = Math.max(2, Math.round(width / block)), abreast = blocks * files, col = n % abreast, row = Math.floor(n / abreast);
    // the middle company fills first, so that a thin last rank still stands behind the centre
    const which = Math.floor(col / files), turn = (which % 2 ? -(which + 1) / 2 : which / 2) + (blocks % 2 ? 0 : .5), side = turn * block + (col % files - (files - 1) / 2) * step;
    const wing = third(turn * block);
    if (type === 'archer') return { side, back: musket ? 26 + row * 3 : 21 + row * 3.4, wing };
    // two ranks to a line, and a second line and a reserve well behind the first
    return { side, back: musket ? Math.floor(row / 2) * 11 + (row % 2) * 3 : row * 3.1 + Math.floor(row / 3) * 5, wing };
}

function spawnArmy(
    units: Unit[], side: BattleSide, type: UnitType, count: number, attack: number, defense: number, musket = false, modern = false, armour = false,
    deployment?: BattleDeployment,
) {
    const sign = side === 'player' ? 1 : -1;
    const anchor = deployment?.[side];
    const [baseX, baseZ] = anchor?.at ?? [0, side === 'player' ? 45 : -42];
    const heading = deployment ? formationHeading(deployment, side) : side === 'player' ? Math.PI : 0;
    const forwardX = Math.sin(heading);
    const forwardZ = Math.cos(heading);
    const width = anchor?.width ?? 70;
    const start = units.filter((u) => u.side === side && u.type === type).length;
    // where there is no room behind the front, in a court or a street, the waves close up
    const deepest = modern ? Math.max(0, ...Array.from({ length: count }, (_, i) => place(start + i, type, width, modern, armour, musket).back)) : 0;
    const pack = Math.min(1, (anchor?.depth ?? (width < 66 ? 46 : 74)) / (deepest || 1));
    for (let i = 0; i < count; i++) {
        const { side: aside, back: behind, wing, squad } = place(start + i, type, width, modern, armour, musket), back = modern ? behind * pack : behind;
        const s = statsFor(type, musket, modern, armour);
        const mounted = type === 'cavalry' && !armour, loose = modern && type !== 'cavalry';
        const lateral = aside + (rnd() - .5) * (loose ? 2.2 : .22), depth = back;
        const bluff = deployment?.objective.terrain === 'beach' && anchor?.hold && side === 'enemy';
        const x = baseX + (bluff ? wing * 14 : 0) + (anchor ? lateral * forwardZ - depth * forwardX : lateral);
        const z = baseZ + (bluff ? 7 * Math.cos(x * .095) : 0) + (anchor ? -lateral * forwardX - depth * forwardZ : sign * depth) + (rnd() - 0.5) * (loose ? 2.4 : .25);
        units.push({
            side,
            type,
            x,
            z,
            hp: s.hp * defense,
            maxHp: s.hp * defense,
            dmg: s.dmg * attack,
            range: s.range,
            speed: s.speed * (type === 'cavalry' || loose ? .94 + rnd() * .12 : .995 + rnd() * .01),
            state: anchor?.hold ? 'hold' : 'advance',
            heading,
            lane: aside * 2 / width,
            squad,
            waypoint: anchor?.route?.length ? 0 : undefined,
            post: anchor?.hold ? { x, z } : undefined,
            stands: !!anchor?.hold,
            target: -1,
            cooldown: rnd(),
            lastAttack: -Infinity,
            deadT: 0,
            bobPhase: rnd() * Math.PI * 2,
            lastHit: -Infinity,
            company: type === 'archer' ? -1 : mounted ? wing < 0 ? 3 : 4 : type === 'cavalry' ? 3 : wing + 1,
        });
    }
}

export function createBattle(config: BattleConfig, deployment = config.deployment): BattleState {
    seedCounter = 1;
    const units: Unit[] = [];
    const p = config.player;
    const e = config.enemy;
    const m = usesFirearms(config);
    const mo = isModernEra(config);
    const ar = config.era === 'ww2';
    spawnArmy(units, 'player', 'infantry', p.infantry, p.attack, p.defense, m, mo, ar, deployment);
    spawnArmy(units, 'player', 'cavalry', p.cavalry, p.attack, p.defense, m, mo, ar, deployment);
    spawnArmy(units, 'player', 'archer', p.archers, p.attack, p.defense, m, mo, ar, deployment);
    spawnArmy(units, 'enemy', 'infantry', e.infantry, e.attack, e.defense, m, mo, ar, deployment);
    spawnArmy(units, 'enemy', 'cavalry', e.cavalry, e.attack, e.defense, m, mo, ar, deployment);
    spawnArmy(units, 'enemy', 'archer', e.archers, e.attack, e.defense, m, mo, ar, deployment);
    const air = airOf(config, 0);
    for (const u of units) u.speed *= air.pace;
    return {
        config,
        deployment,
        units,
        projectiles: [],
        impacts: [],
        time: 0,
        firedEvents: [],
        lastEventTime: -Infinity,
        resolution: null,
        playerAttackMult: 1,
        playerDefenseMult: 1,
        playerArcherMult: 1,
        enemyAttackMult: 1,
        fireArrows: false,
        outcome: null,
        routTimer: 0,
        abilities: {
            rally: { cooldown: 0, active: 0, uses: 0 },
            strike: { cooldown: 0, active: 0, uses: 0 },
            charge: { cooldown: 0, active: 0, uses: 0 },
        },
        strikeTarget: null,
        fx: { shots: 0, booms: 0, hits: 0 },
        smoke: [],
        guns: siteGuns(config, deployment),
        gunner: -1,
        shots: [],
        strikes: [],
        air,
        leader: null,
        carriedAt: -Infinity,
        marches: new Array(COMPANIES).fill(null),
    };
}

/** The middle of each of the player's companies that still stands, for picking and for the arrow on the ground. */
export function companies(state: BattleState, out: { x: number; z: number; count: number }[]) {
    for (let i = 0; i < COMPANIES; i++) Object.assign(out[i] ??= { x: 0, z: 0, count: 0 }, { x: 0, z: 0, count: 0 });
    for (const u of state.units) {
        if (u.side !== 'player' || u.company < 0 || u.state === 'dead' || u.state === 'rout') continue;
        const c = out[u.company];
        c.x += u.x; c.z += u.z; c.count++;
    }
    for (const c of out) if (c.count) { c.x /= c.count; c.z /= c.count; }
    return out;
}

/** Send one company to a place on the field. It marches there, then holds or fights on from there. */
export function commandCompany(state: BattleState, company: number, x: number, z: number): boolean {
    if (state.outcome) return false;
    const { x: cx, z: cz, count } = companies(state, [])[company] ?? { x: 0, z: 0, count: 0 };
    if (!count) return false;
    const men = state.units.filter((u) => u.side === 'player' && u.company === company && u.state !== 'dead' && u.state !== 'rout');
    const reach = Math.max(...men.map((u) => Math.hypot(u.x - cx, u.z - cz)), 1);
    const close = Math.min(1, (isModernEra(state.config) ? 19 : 14) / reach);
    for (const u of men) {
        u.order = { x: x + (u.x - cx) * close, z: z + (u.z - cz) * close, hold: u.led ? !!u.stands : !!u.post || !!u.order?.hold };
        u.led = false;
        u.moved = true;
        u.post = undefined;
        u.waypoint = undefined;
        u.target = -1;
    }
    state.marches[company] = { x, z, t: 0 };
    if (state.leader?.follow === company) state.leader.follow = -1;
    return true;
}

// ─── The commander on the ground ───────────────────────────────────────────
/** Within this distance his men stand firmer. */
export const PRESENCE = 14;
/** Seconds the surgeons keep him after a wound. */
export const TENDED = 12;

export function joinField(state: BattleState, x: number, z: number, heading: number, mounted: boolean): boolean {
    if (state.outcome || state.leader || state.time - state.carriedAt < TENDED) return false;
    state.leader = { x, z, heading, mounted, follow: -1, ledAt: null, danger: 0, hurt: 0 };
    return true;
}

export function leaveField(state: BattleState) {
    if (state.leader) callCompany(state, -1);
    leaveGun(state);
    state.leader = null;
}

/** The nearest company of his own, or the one that already follows him. */
export function companyAtHand(state: BattleState): number {
    const l = state.leader;
    if (!l) return -1;
    if (l.follow >= 0) return l.follow;
    let best = -1, gap = Infinity;
    companies(state, []).forEach((c, i) => {
        const d = c.count ? Math.hypot(c.x - l.x, c.z - l.z) : Infinity;
        if (d < gap) { gap = d; best = i; }
    });
    return best;
}

/** A company closes up behind him and goes where he goes; -1 lets it carry on by itself. */
export function callCompany(state: BattleState, company: number) {
    const l = state.leader;
    if (!l) return;
    if (l.follow >= 0 && l.follow !== company) for (const u of state.units) {
        if (u.side !== 'player' || u.company !== l.follow || !u.led) continue;
        if (!u.stands) u.post = u.order = undefined;
        u.led = false;
    }
    l.follow = company;
    l.ledAt = null;
}

function closeUp(state: BattleState, l: Leader) {
    if (l.follow < 0 || l.ledAt && Math.hypot(l.x - l.ledAt.x, l.z - l.ledAt.z) < 5) return;
    const { x: cx, z: cz, count } = companies(state, [])[l.follow];
    if (!count) { l.follow = -1; return; }
    l.ledAt = { x: l.x, z: l.z };
    const men = state.units.filter(u => u.side === 'player' && u.company === l.follow && u.state !== 'dead' && u.state !== 'rout');
    const reach = Math.max(...men.map(u => Math.hypot(u.x - cx, u.z - cz)), 1), close = Math.min(1, (isModernEra(state.config) ? 15 : 11) / reach);
    const back = l.mounted ? 9 : 7, x = l.x - Math.sin(l.heading) * back, z = l.z - Math.cos(l.heading) * back;
    for (const u of men) {
        u.order = { x: x + (u.x - cx) * close, z: z + (u.z - cz) * close, hold: true };
        u.moved = u.led = true;
        u.post = u.waypoint = undefined;
        u.target = -1;
    }
}

/** His voice steadies whoever is near; the enemy near him is felt. */
function command(state: BattleState, l: Leader, dt: number) {
    closeUp(state, l);
    let guard = 0, threat = 0;
    for (const u of state.units) {
        if (u.state === 'dead') continue;
        const gap = Math.hypot(u.x - l.x, u.z - l.z);
        if (u.side === 'player') {
            if (gap < 6) guard++;
            if (gap > PRESENCE) continue;
            if (u.state === 'rout') {
                if (gap > 10 || state.outcome) continue;
                u.state = 'advance';
                u.hp = Math.max(u.hp, u.maxHp * .4);
            } else if (u.hp < u.maxHp * .7) u.hp += u.maxHp * .022 * dt;
        } else if (u.state === 'fight') threat += gap < 4.5 ? .34 : gap < u.range + 5 && u.range > 6 ? .02 : 0;
    }
    l.danger = Math.min(1, threat / (1 + guard * .22) * (l.mounted ? 1.15 : 1));
    l.hurt = Math.max(0, l.hurt + (l.danger > .12 ? l.danger * .36 : -.09) * dt);
    if (l.hurt >= 1) {
        leaveField(state);
        state.carriedAt = state.time;
    }
}

/** Fire a commander ability. Returns false if it is still cooling down. */
export function triggerAbility(state: BattleState, id: AbilityId, target?: { x: number; z: number }): boolean {
    const a = state.abilities[id];
    if (a.cooldown > 0 || state.outcome) return false;
    a.cooldown = ABILITIES[id].cooldown;
    a.active = ABILITIES[id].duration;
    a.uses += 1;
    if (id === 'rally') {
        for (const u of state.units) {
            if (u.side !== 'player') continue;
            if (u.state === 'rout') u.state = 'advance';
            if (u.state !== 'dead') u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.2);
        }
    }
    if (id === 'strike') {
        const tx0 = target?.x ?? 0;
        const tz0 = target?.z ?? -40;
        state.strikeTarget = { x: tx0, z: tz0, t: 0 };
        const from = throwers(state);
        if (state.config.era !== 'ww2') state.guns.forEach((gun, i) => { if (i !== state.gunner) salute(state, gun, i * .16); });
        for (let i = 0; i < 8; i++) {
            const ang = rnd() * Math.PI * 2;
            const rad = Math.sqrt(rnd()) * 7;
            const tx = tx0 + Math.cos(ang) * rad;
            const tz = tz0 + Math.sin(ang) * rad;
            const airStrike = state.config.era === 'ww2';
            const { x: cx, z: cz } = from[i % from.length];
            const x0 = airStrike ? tx - 12 : cx;
            const z0 = airStrike ? tz + 24 + rnd() * 9 : cz;
            const y0 = airStrike ? 38 : 2;
            const T = 2 + rnd() * 0.7;
            state.projectiles.push({
                kind: 'stone',
                x: x0, y: y0, z: z0,
                vx: (tx - x0) / T,
                vy: (GRAVITY * T) / 2 - y0 / T,
                vz: (tz - z0) / T,
                alive: true,
            });
        }
    }
    return true;
}

/** Where a salvo comes from: the guns on the field, or a place behind the line. */
function throwers(state: BattleState): { x: number; z: number }[] {
    return state.guns.length ? state.guns : batteryPositions(state.deployment, usesFirearms(state.config)).positions.map(([x, , z]) => ({ x, z }));
}

/** A gun that nobody lays by hand goes off: seen and heard, while the salvo itself does the harm. */
function salute(state: BattleState, gun: Gun, late = 0) {
    const way = gun.heading + gun.turn, dx = Math.sin(way), dz = Math.cos(way);
    gun.fired = state.time + late;
    if (gun.piece === 'trebuchet') return;
    const out = gun.piece === 'fieldgun' ? 3.7 : gun.piece === 'mortar' ? .9 : 2.3;
    state.strikes.push({ kind: 'muzzle', piece: gun.piece, x: gun.x + dx * out, y: (state.deployment?.elevation?.(gun.x, gun.z) ?? 0) + 1.85, z: gun.z + dz * out, dx, dz, force: .6 });
}

export function morale(state: BattleState, side: BattleSide): number {
    let alive = 0;
    let total = 0;
    for (const u of state.units) {
        if (u.side !== side) continue;
        total += 1;
        if (u.state !== 'dead') alive += u.hp / u.maxHp * 0.5 + 0.5;
    }
    return total === 0 ? 0 : alive / total;
}

export function applyModifier(state: BattleState, mod: BattleModifier) {
    const p = state.config.player;
    if (mod.flankCavalry) {
        const sign = rnd() > 0.5 ? 1 : -1;
        const [fieldX, fieldZ] = state.deployment?.objective.at ?? [0, 0];
        for (let i = 0; i < mod.flankCavalry; i++) {
            const s = state.config.era === 'ww2' ? TANK : STATS.cavalry;
            state.units.push({
                side: 'player',
                type: 'cavalry',
                x: fieldX + sign * (47 + rnd() * 10),
                z: fieldZ - 10 + rnd() * 20,
                hp: s.hp * p.defense,
                maxHp: s.hp * p.defense,
                dmg: s.dmg * p.attack * 1.2,
                range: s.range,
                speed: s.speed,
                state: 'advance',
                heading: -sign * Math.PI / 2,
                target: -1,
                cooldown: rnd(),
                lastAttack: -Infinity,
                deadT: 0,
                bobPhase: rnd() * Math.PI * 2,
                lastHit: -Infinity,
                company: sign < 0 || state.config.era === 'ww2' ? 3 : 4,
            });
        }
    }
    if (mod.archerDamageMult) {
        state.playerArcherMult *= mod.archerDamageMult;
        state.fireArrows = true;
    }
    if (mod.catapultBarrage) {
        // Lob stones from behind the player line at the enemy mass.
        const from = throwers(state);
        const [enemyX, enemyZ] = state.deployment?.enemy.at ?? [0, -47];
        for (let i = 0; i < mod.catapultBarrage; i++) {
            const tx = enemyX + (rnd() - 0.5) * 50;
            const tz = enemyZ + (rnd() - 0.5) * 24;
            const { x: x0, z: z0 } = from[i % from.length];
            const T = 2.2 + rnd() * 0.8;
            state.projectiles.push({
                kind: 'stone',
                x: x0, y: 2, z: z0,
                vx: (tx - x0) / T,
                vy: (GRAVITY * T) / 2,
                vz: (tz - z0) / T,
                alive: true,
            });
        }
    }
    if (mod.attackMult) state.playerAttackMult *= mod.attackMult;
    if (mod.defenseMult) state.playerDefenseMult *= mod.defenseMult;
    if (mod.enemyAttackMult) state.enemyAttackMult *= mod.enemyAttackMult;
    if (mod.enemyReinforcements) {
        const e = state.config.enemy;
        spawnArmy(state.units, 'enemy', 'infantry', mod.enemyReinforcements, e.attack, e.defense,
            usesFirearms(state.config), isModernEra(state.config), state.config.era === 'ww2', state.deployment);
    }
    if (mod.moraleShift) {
        // Positive shifts restore wounded units. Negative shifts wear down the line.
        const sign = Math.sign(mod.moraleShift);
        const n = Math.floor(Math.abs(mod.moraleShift) * 40);
        const players = state.units.filter((u) => u.side === 'player' && u.state !== 'dead'
            && (sign > 0 ? u.hp < u.maxHp : u.hp > 1));
        for (let i = 0; i < n && i < players.length; i++) {
            const pick = i + Math.floor(rnd() * (players.length - i));
            const u = players[pick];
            players[pick] = players[i];
            players[i] = u;
            u.hp = Math.min(u.maxHp, Math.max(Math.min(1, u.maxHp), u.hp + sign * u.maxHp * 0.3));
        }
    }
}

/** Returns a tactical event that should fire now, if any. */
export function dueEvent(state: BattleState): TacticalEvent | null {
    if (state.time - state.lastEventTime < 3) return null;
    const player = morale(state, 'player');
    const enemy = morale(state, 'enemy');
    for (const ev of state.config.events) {
        if (state.firedEvents.includes(ev.id)) continue;
        if (ev.atTime !== undefined) {
            // Time is the normal trigger. Advance a late decision into the fighting
            // when one line is weakening, before the rout becomes irreversible.
            const underPressure = Math.min(player, enemy) < 0.55;
            if (state.time >= ev.atTime || (underPressure && state.time >= Math.min(ev.atTime * 0.5, 12))) return ev;
        }
        if (ev.whenMoraleBelow && (ev.whenMoraleBelow.side === 'player' ? player : enemy) < ev.whenMoraleBelow.value) return ev;
    }
    return null;
}

/** Seconds of one rush and the rest after it, and how many of them are spent running. */
const BOUND = 4.4, RUSH = 2.5;
/** Room a file, a gun team, a horse or a tank wants around itself. */
function roomFor(u: Unit, modern: boolean, armour: boolean) {
    if (u.type === 'cavalry') return armour ? 9 : 3.6;
    return modern ? 5 : 2.9;
}

/** Men of one side do not run into a heap: whoever comes too close gives way, and a second line keeps its distance. */
function keepApart(state: BattleState, dt: number) {
    const modern = isModernEra(state.config), armour = state.config.era === 'ww2', lines = usesFirearms(state.config) && !modern;
    const cell = 10, grid = new Map<number, Unit[]>(), forms = state.deployment;
    const gaps = { player: 99, enemy: 99 };
    for (const u of state.units) {
        if (u.state === 'dead' || u.state === 'rout') continue;
        const key = Math.floor(u.x / cell) * 4096 + Math.floor(u.z / cell), list = grid.get(key);
        if (list) list.push(u); else grid.set(key, [u]);
    }
    for (const u of state.units) {
        if (u.state === 'dead' || u.state === 'rout') continue;
        // a bridge or a breach squeezes them together
        const spread = u.waypoint === undefined ? gaps[u.side] : forms?.[u.side].route?.[u.waypoint]?.spread ?? 99;
        const room = Math.min(roomFor(u, modern, armour), Math.max(1.5, spread * .3));
        const cx = Math.floor(u.x / cell), cz = Math.floor(u.z / cell), sin = Math.sin(u.heading), cos = Math.cos(u.heading);
        const firm = u.state === 'hold' && u.post ? 0 : u.state === 'fight' ? .35 : 1;
        let px = 0, pz = 0;
        for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gz = cz - 1; gz <= cz + 1; gz++) for (const v of grid.get(gx * 4096 + gz) ?? []) {
            if (v === u || v.side !== u.side) continue;
            const dx = u.x - v.x, dz = u.z - v.z, gap = Math.hypot(dx, dz);
            if (gap < room && gap > .001) { const push = (room - gap) / gap; px += dx * push; pz += dz * push; }
            if (lines && v.state === 'fight' && u.type === 'infantry' && v.type === 'infantry') {
                const ahead = -(dx * sin + dz * cos), beside = Math.abs(dx * cos - dz * sin);
                if (ahead > 2.6 && ahead < 8.5 && beside < 1.7) u.support = state.time + .5;
            }
        }
        const far = Math.hypot(px, pz), most = u.speed * (firm < 1 ? .3 : .62) * dt;
        if (!far || !firm) continue;
        const k = Math.min(most, far * 1.6 * dt * firm) / far;
        u.x += px * k; u.z += pz * k;
    }
}

export function tick(state: BattleState, dt: number) {
    state.time += dt;
    const units = state.units;
    state.air = airOf(state.config, state.time);
    for (const a of Object.values(state.abilities)) {
        a.cooldown = Math.max(0, a.cooldown - dt);
        a.active = Math.max(0, a.active - dt);
    }
    if (state.strikeTarget) {
        state.strikeTarget.t += dt;
        if (state.strikeTarget.t > 4) state.strikeTarget = null;
    }
    for (let i = 0; i < state.marches.length; i++) {
        const m = state.marches[i];
        if (!m) continue;
        m.t += dt;
        if (m.t > 1.5 && !units.some((u) => u.company === i && u.side === 'player' && u.order && u.state !== 'dead' && u.state !== 'rout')) state.marches[i] = null;
    }
    const rallying = state.abilities.rally.active > 0;
    const charging = state.abilities.charge.active > 0;
    // in the musket era the charge is a bayonet charge: the line infantry surges too
    const musket = usesFirearms(state.config);
    const modern = isModernEra(state.config);
    const armour = state.config.era === 'ww2';
    const forms = state.deployment;

    const near = state.leader;
    if (near && !state.outcome) command(state, near, dt);
    const heartened = (u: Unit) => !!near && u.side === 'player' && (u.x - near.x) ** 2 + (u.z - near.z) ** 2 < PRESENCE ** 2;

    keepApart(state, dt);

    // retarget at staggered intervals, fight, move
    for (let i = 0; i < units.length; i++) {
        const u = units[i];
        if (u.state === 'dead') {
            u.deadT += dt;
            continue;
        }
        if (u.state === 'rout') {
            u.x += Math.sin(u.heading) * u.speed * 1.4 * dt;
            u.z += Math.cos(u.heading) * u.speed * 1.4 * dt;
            continue;
        }
        u.cooldown -= dt;
        u.down = false;
        if ((u.shaken ?? 0) > state.time) {
            // a ball has just gone through the file beside his: some steps back, away from the enemy's side
            const home = forms ? formationHeading(forms, u.side) + Math.PI : u.heading + Math.PI, off = home + Math.sin(u.bobPhase * 5) * .5 - u.heading;
            u.state = 'advance';
            u.target = -1;
            u.heading += Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, dt * 7);
            u.x += Math.sin(u.heading) * u.speed * 1.15 * dt;
            u.z += Math.cos(u.heading) * u.speed * 1.15 * dt;
            continue;
        }

        // men on the march look again for the nearest enemy, not the one they left behind
        if (u.order && (state.time + u.bobPhase) % 0.5 < dt) u.target = -1;
        // (re)acquire target
        let t = u.target >= 0 ? units[u.target] : undefined;
        if (!t || t.state === 'dead' || t.state === 'rout') {
            let best = -1;
            let bestD = Infinity;
            // sample stride keeps retargeting cheap
            const stride = units.length > 400 ? 2 : 1;
            for (let j = (i % stride); j < units.length; j += stride) {
                const v = units[j];
                if (v.side === u.side || v.state === 'dead' || v.state === 'rout') continue;
                const d = (v.x - u.x) ** 2 + (v.z - u.z) ** 2;
                if (d < bestD) { bestD = d; best = j; }
            }
            u.target = best;
            t = best >= 0 ? units[best] : undefined;
        }
        if (!t) { u.state = state.outcome ? 'hold' : 'advance'; continue; }

        const dx = t.x - u.x;
        const dz = t.z - u.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        // bayonet charge: line infantry stop firing and close to melee range
        // (modern era: "over the top" closes to grenade range but keeps shooting on the move)
        const surge = charging && u.side === 'player' && (u.type === 'cavalry' || (musket && u.type === 'infantry'));
        const range = surge && u.type === 'infantry' ? (modern ? 7 : 2.2) : u.range > 6 ? u.range * state.air.sight : u.range;
        const post = surge ? undefined : u.post;
        const anchor = forms?.[u.side];
        const route = anchor?.route;
        const waypoint = u.waypoint === undefined ? undefined : route?.[u.waypoint];

        if (u.order) {
            const { x, z, hold } = u.order, ox = x - u.x, oz = z - u.z;
            // the march goes on past distant enemies; only contact stops it, unless the way leads out of the melee
            if (dist > (armour && u.type === 'cavalry' ? 8 : 3.2) || dx * ox + dz * oz < 0) {
                u.state = 'advance';
                if (!moveToward(u, x, z, u.speed * (surge ? (u.type === 'cavalry' ? 2 : 1.6) : u.led ? 1.55 : 1.2) * dt)) continue;
                u.order = undefined;
                if (hold) u.post = { x, z };
                continue;
            }
        }

        if (dist <= range && (!waypoint || dist < 4)) {
            u.state = 'fight';
            u.heading = Math.atan2(dx, dz);
            if (u.cooldown <= 0) {
                u.cooldown = (0.8 + rnd() * 0.5) * (u.range > 6 ? state.air.damp : 1);
                u.lastAttack = state.time;
                let dmg = u.dmg;
                if (u.side === 'player') {
                    dmg *= state.playerAttackMult;
                    if (u.type === 'archer') dmg *= state.playerArcherMult;
                    if (rallying) dmg *= 1.15;
                    if (heartened(u)) dmg *= 1.1;
                    if (charging && (u.type === 'cavalry' || (musket && u.type === 'infantry'))) dmg *= 1.4;
                } else {
                    dmg *= state.enemyAttackMult;
                }
                // modern infantry going over the top move in rushes behind the barrage: harder to hit
                const rushing = modern && charging && t.type === 'infantry' ? 1.25 : 1;
                const shoots = u.type === 'archer' || (musket && u.type === 'infantry') || (armour && u.type === 'cavalry');
                // a company led round the side strikes men who are looking the other way
                if (u.moved && u.side === 'player' && Math.sin(t.heading) * dx + Math.cos(t.heading) * dz > dist * 0.2) dmg *= 1.3;
                const inCover = !t.moved && t.post && (t.x - t.post.x) ** 2 + (t.z - t.post.z) ** 2 < 9;
                const cover = inCover && shoots && dist > 6 ? forms?.[t.side].cover ?? 1 : 1;
                const defenseMult = t.side === 'player' ? state.playerDefenseMult * (rallying ? 1.2 : 1) * (heartened(t) ? 1.12 : 1) * rushing : 1;
                if (shoots && musket && dist > 6 && state.smoke.length < 220) {
                    state.smoke.push({ x: u.x + dx / dist, z: u.z + dz / dist, dx: dx / dist, dz: dz / dist, t: 0 });
                }
                if (shoots && dist > 6) {
                    state.fx.shots += 1;
                    // loose an arrow (visual); damage applies on a short delay via projectile hit
                    const T = modern ? Math.max(0.15, dist / 70) : Math.max(0.5, dist / 26);
                    state.projectiles.push({
                        kind: u.side === 'player' && state.fireArrows ? 'fire-arrow' : 'arrow',
                        x: u.x, y: 1.6, z: u.z,
                        vx: dx / T,
                        vy: (GRAVITY * T) / 2 - 1.6 / T,
                        vz: dz / T,
                        alive: true,
                    });
                }
                if (!(shoots && dist > 6)) state.fx.hits += 1;
                t.lastHit = state.time;
                t.hp -= dmg / (cover * defenseMult);
                if (t.hp <= 0 && t.state !== 'dead') {
                    t.state = 'dead';
                    t.deadT = 0;
                }
            }
        } else if (post && dist > range + 3) {
            u.state = 'hold';
            u.heading = Math.atan2(dx, dz);
            moveToward(u, post.x, post.z, u.speed * dt, false);
        } else {
            u.state = 'advance';
            let boost = surge ? (u.type === 'cavalry' ? 2 : 1.6) : 1;
            if (!surge && u.squad !== undefined && !post && dist < 74 && (waypoint?.spread ?? 99) > 12) {
                // one squad runs while the next lies down and covers it
                const beat = (state.time + u.squad * 1.63 + (u.side === 'player' ? 0 : 1.1) + (u.bobPhase % 1) * .3) % BOUND;
                if (beat > RUSH) { u.down = true; u.heading += Math.atan2(Math.sin(Math.atan2(dx, dz) - u.heading), Math.cos(Math.atan2(dx, dz) - u.heading)) * .1; continue; }
                boost = BOUND / RUSH;
            }
            // the second line waits behind the men who fire
            if (!surge && !u.order && (waypoint?.spread ?? 99) > 20 && (u.support ?? 0) > state.time) { u.state = 'hold'; continue; }
            const step = u.speed * boost * dt;
            if (!waypoint && !surge && !post && u.type === 'infantry' && forms && dist > range + 12) {
                const advance = formationHeading(forms, u.side);
                const offset = (u.lane ?? 0) * (anchor?.width ?? 60) * .46;
                const line = forms[u.side === 'player' ? 'enemy' : 'player'].at;
                moveToward(u, line[0] + Math.cos(advance) * offset, line[1] - Math.sin(advance) * offset, step);
            } else if (waypoint && route && anchor && u.waypoint !== undefined) {
                const prev = route[u.waypoint - 1]?.at ?? anchor.at;
                const next = route[u.waypoint + 1]?.at ?? waypoint.at;
                const heading = Math.atan2(next[0] - prev[0], next[1] - prev[1]);
                const offset = (u.lane ?? 0) * (waypoint.spread ?? anchor.width ?? 70) / 2;
                if (moveToward(u, waypoint.at[0] + Math.cos(heading) * offset, waypoint.at[1] - Math.sin(heading) * offset, step)) {
                    u.waypoint++;
                }
            } else if (post) {
                const offset = Math.min(2.4, dist);
                moveToward(u, post.x + dx / dist * offset, post.z + dz / dist * offset, step);
            } else {
                // a line goes straight to its front, and only turns on an enemy at its side
                const face = musket && !modern && u.type === 'infantry' && forms ? formationHeading(forms, u.side) : 0, ahead = face ? dx * Math.sin(face) + dz * Math.cos(face) : 0;
                if (ahead > dist * .62) moveToward(u, u.x + Math.sin(face) * ahead, u.z + Math.cos(face) * ahead, step);
                else moveToward(u, t.x, t.z, step);
            }
        }
    }

    // Distant bombardment during the approach. Cosmetic impacts only,
    // kept off the combat RNG and out of the damage loop.
    const interval = modern ? 1.85 : 3.35;
    const wave = Math.floor(state.time / interval);
    if (forms && musket && state.config.orders !== 'street' && wave !== Math.floor((state.time - dt) / interval)) {
        const { player, enemy } = forms;
        for (let k = 0; k < 3; k++) {
            const f = .22 + .56 * (.5 + .5 * Math.sin(wave * 2.37 + k * .36));
            state.impacts.unshift({
                x: player.at[0] * f + enemy.at[0] * (1 - f) + 32 * Math.sin(wave * 4.93) + k * 5,
                z: player.at[1] * f + enemy.at[1] * (1 - f), t: 0, big: true,
            });
        }
        state.fx.booms++;
        const gun = state.guns.length ? state.guns[wave % state.guns.length] : undefined;
        if (gun && !state.outcome && state.guns[state.gunner] !== gun) salute(state, gun);
    }
    gunsTick(state, dt);
    // projectiles
    for (const pr of state.projectiles) {
        if (!pr.alive) continue;
        pr.vy -= GRAVITY * dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.z += pr.vz * dt;
        if (pr.y <= 0) {
            pr.alive = false;
            state.impacts.push({ x: pr.x, z: pr.z, t: 0, big: pr.kind === 'stone' });
            if (pr.kind === 'stone' && state.leader) state.leader.hurt += .22 * Math.max(0, 1 - Math.hypot(pr.x - state.leader.x, pr.z - state.leader.z) / 8);
            if (pr.kind === 'stone') {
                state.fx.booms += 1;
                // splash damage to nearby enemies
                for (const u of state.units) {
                    if (u.state === 'dead' || u.side === 'player') continue;
                    const d = (u.x - pr.x) ** 2 + (u.z - pr.z) ** 2;
                    if (d < 36) {
                        u.hp -= 90 * (1 - Math.sqrt(d) / 6);
                        if (u.hp <= 0) { u.state = 'dead'; u.deadT = 0; }
                    }
                }
            }
        }
    }
    if (state.projectiles.length > 400) {
        state.projectiles = state.projectiles.filter((p) => p.alive);
    }
    for (const im of state.impacts) im.t += dt;
    for (const sm of state.smoke) sm.t += dt;
    if (state.smoke.length) state.smoke = state.smoke.filter((sm) => sm.t < (modern ? 2.4 : 4.4));
    state.impacts = state.impacts.filter((im) => im.t < 1.6);

    // morale + rout + outcome
    const pm = morale(state, 'player');
    const em = morale(state, 'enemy');
    if (!state.outcome) {
        if (em < 0.22 || pm < 0.18) {
            const losing: BattleSide = em < 0.22 && (pm >= 0.18 || em < pm) ? 'enemy' : 'player';
            for (const u of units) {
                if (u.side !== losing || u.state === 'dead' || u.state === 'rout') continue;
                const [x, z] = forms?.[losing].at ?? [0, losing === 'player' ? 45 : -42];
                const dx = x - u.x;
                const dz = z - u.z;
                u.heading = Math.hypot(dx, dz) > 6 ? Math.atan2(dx, dz) : u.heading + Math.PI;
                u.state = 'rout';
            }
            state.routTimer += dt;
            if (state.routTimer > 3.2) {
                state.resolution = losing === 'enemy' ? 'enemyRout' : 'playerRout';
                if (losing === 'enemy') {
                    state.outcome = pm < 0.45 ? 'pyrrhic' : 'victory';
                } else {
                    state.outcome = 'defeat';
                }
            }
        } else {
            state.routTimer = 0;
        }
        // hard time limit: decide on points
        if (!state.outcome && state.time > 150) {
            state.resolution = 'timeLimit';
            state.outcome = pm >= em ? 'pyrrhic' : 'defeat';
            // the weaker army leaves the field
            for (const u of units) {
                if (u.side === (pm >= em ? 'player' : 'enemy') || u.state === 'dead') continue;
                const [x, z] = forms?.[u.side].at ?? [0, u.side === 'player' ? 45 : -42];
                u.heading = Math.hypot(x - u.x, z - u.z) > 6 ? Math.atan2(x - u.x, z - u.z) : u.heading + Math.PI;
                u.state = 'rout';
            }
        }
    }
}

function moveToward(unit: Unit, x: number, z: number, step: number, turn = true): boolean {
    const dx = x - unit.x;
    const dz = z - unit.z;
    const distance = Math.hypot(dx, dz);
    if (distance <= step) {
        unit.x = x;
        unit.z = z;
        return true;
    }
    if (turn) {
        const angle = Math.atan2(dx, dz) - unit.heading;
        unit.heading += Math.atan2(Math.sin(angle), Math.cos(angle)) * .24;
    }
    unit.x += dx / distance * step;
    unit.z += dz / distance * step;
    return false;
}

// ─── Battle HUD store (UI ↔ sim bridge) ────────────────────────────────────
type LineSnapshot = Record<BattleSide, ReturnType<typeof readLine>>;
interface BattleHudState {
    /** He lays a gun himself, and what kind of piece his army has. */
    serving: boolean;
    piece: Piece | null;
    /** The player stands on the field with his men instead of watching from the hill. */
    ground: boolean;
    /** What the commander has taken, 0 to 1, and the company that follows him. */
    hurt: number;
    follow: number;
    /** Seconds until he can go down again after a wound. */
    tended: number;
    deploymentLines: LineSnapshot | null;
    lines: LineSnapshot | null;
    paused: boolean;
    event: TacticalEvent | null;
    playerMorale: number;
    enemyMorale: number;
    intro: boolean;
    descentAt: number;
    manualView: boolean;
    ready: boolean;
    resolution: BattleResolution | null;
    outcome: BattleOutcome | null;
    order: AbilityId | null;
    tactic: string | null;
    aim: { x: number; z: number } | null;
    /** Seconds of cooldown left per ability (throttled copy for the UI). */
    abilityCooldowns: Record<AbilityId, number>;
    abilityActive: Record<AbilityId, boolean>;
    /** Ability waiting for a click on the battlefield. */
    targeting: AbilityId | null;
    setHud: (p: Partial<BattleHudState>) => void;
}

export const useBattleHud = create<BattleHudState>((set) => ({
    serving: false,
    piece: null,
    ground: false,
    hurt: 0,
    follow: -1,
    tended: 0,
    deploymentLines: null,
    lines: null,
    paused: false,
    event: null,
    playerMorale: 1,
    enemyMorale: 1,
    intro: true,
    descentAt: 0,
    manualView: false,
    ready: false,
    resolution: null,
    outcome: null,
    order: null,
    tactic: null,
    aim: null,
    abilityCooldowns: { rally: 0, strike: 0, charge: 0 },
    abilityActive: { rally: false, strike: false, charge: false },
    targeting: null,
    setHud: (p) => set(p),
}));

/** Sample actual leading ranks in the formation's local frame. Detached
 * reinforcements stay on the map but do not stretch the entire front. */
export function readLine(sim: BattleState, side: BattleSide) {
    const field = sim.deployment;
    const anchor = field?.[side];
    const [x, z] = anchor?.at ?? [0, 0];
    const angle = field ? formationHeading(field, side) : 0;
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const width = anchor?.width ?? 70;
    const ranks: [number, number][] = [];
    const front = new Array<number>(13).fill(-Infinity);
    let count = 0;
    let sumX = 0, sumZ = 0;
    let dxSum = 0, dzSum = 0;
    for (const unit of sim.units) {
        if (unit.side !== side || unit.state === 'dead') continue;
        count++;
        ranks.push([unit.x, unit.z]);
        sumX += unit.x;
        sumZ += unit.z;
        if (unit.state === 'advance' || unit.state === 'rout') {
            dxSum += Math.sin(unit.heading);
            dzSum += Math.cos(unit.heading);
        }
        if (unit.type !== 'infantry' || unit.state === 'rout') continue;
        const dx = unit.x - x, dz = unit.z - z;
        const index = Math.round(6 + (dx * cos - dz * sin) * 12 / width);
        if (index >= 0 && index < front.length) front[index] = Math.max(front[index], dx * sin + dz * cos);
    }
    const edge: [number, number][] = [];
    front.forEach((depth, index) => {
        if (!Number.isFinite(depth)) return;
        const lane = (index - 6) * width / 12;
        const before = front[index - 1], after = front[index + 1];
        const d = 2 + (depth * 2 + (Number.isFinite(before) ? before : depth) + (Number.isFinite(after) ? after : depth)) / 4;
        edge.push([x + lane * cos + d * sin, z - lane * sin + d * cos]);
    });
    const motion = Math.hypot(dxSum, dzSum) > count * .18 ? Math.atan2(dxSum, dzSum) : null;
    return { ranks, count, x: count ? sumX / count : x, z: count ? sumZ / count : z, edge, motion };
}
