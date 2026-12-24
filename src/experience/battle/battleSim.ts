/* Real-time battle simulation: pure logic, rendered by BattleView. */
import { create } from 'zustand';
import type { BattleConfig, BattleDeployment, BattleModifier, BattleOutcome, BattleSide, StatKey, TacticalEvent, UnitType } from '../types';
import { batteryPositions, crossingBounds, formationHeading } from './deployment';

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
    retargetAt: number;
    advanceAt: number;
    lastAttack: number;
    pendingDamage: number;
    /** Time since death (for fall + sink animation). */
    deadT: number;
    bobPhase: number;
}

export interface Projectile {
    kind: 'arrow' | 'stone' | 'fire-arrow';
    x: number; y: number; z: number;
    vx: number; vy: number; vz: number;
    alive: boolean;
}

export interface Impact {
    x: number; z: number; t: number; big: boolean;
}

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
    seed: number;
    moraleShift: number;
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
    smoke: { x: number; z: number; dx: number; dz: number; t: number }[];
    /** Last strike target, for the impact marker. */
    strikeTarget: { x: number; z: number; t: number; kind: 'air' | 'battery' } | null;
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

type CampaignStats = Record<StatKey, number>;

export function campaignReadiness(current: CampaignStats, initial: CampaignStats) {
    const strength = current.strength - initial.strength;
    const diplomacy = current.diplomacy - initial.diplomacy;
    const chaos = current.chaos - initial.chaos;
    return Math.min(1.16, Math.max(0.88, 1 + strength * 0.004 + diplomacy * 0.002 - chaos * 0.003));
}

function random(state: Pick<BattleState, 'seed'>) {
    state.seed = (state.seed * 16807) % 2147483647;
    return state.seed / 2147483647;
}

function spawnArmy(
    state: Pick<BattleState, 'units' | 'seed'>, side: BattleSide, type: UnitType, count: number,
    attack: number, defense: number, musket: boolean, modern: boolean, armour: boolean, deployment?: BattleDeployment, startTime = 0,
) {
    const { units } = state;
    const sign = side === 'player' ? 1 : -1;
    const anchor = deployment?.[side];
    const [baseX, baseZ] = anchor?.at ?? [0, side === 'player' ? 45 : -42];
    const heading = deployment ? formationHeading(deployment, side) : side === 'player' ? Math.PI : 0;
    const forwardX = Math.sin(heading);
    const forwardZ = Math.cos(heading);
    const rowOffset = type === 'archer' ? 16 : type === 'cavalry' ? 8 : 0;
    const crossing = !anchor?.hold && crossingBounds(deployment);
    const specialist = type === 'cavalry' || (modern && type === 'archer');
    const spacing = type === 'cavalry' && armour ? 5.2 : specialist ? 3.9 : 3.2;
    const perRow = Math.max(2, Math.floor((anchor?.width ?? 70) / spacing));
    const start = units.filter((u) => u.side === side && u.type === type).length;
    for (let i = 0; i < count; i++) {
        const n = start + i;
        const row = Math.floor(n / perRow);
        const col = n % perRow;
        // Fill the center out so reinforcements can extend a partial rank.
        const lane = col % 2 === 0 ? col / 2 : -(col + 1) / 2;
        const s = statsFor(type, musket, modern, armour);
        const lateral = lane * spacing + (random(state) - 0.5) * 1.2;
        const depth = rowOffset + row * (specialist ? spacing : 3);
        const x = baseX + (anchor ? lateral * forwardZ - depth * forwardX : lateral);
        const z = baseZ + (anchor ? -lateral * forwardX - depth * forwardZ : sign * depth) + (random(state) - 0.5) * 1.4;
        units.push({
            side,
            type,
            x,
            z,
            hp: s.hp * defense,
            maxHp: s.hp * defense,
            dmg: s.dmg * attack,
            range: s.range,
            speed: s.speed * (0.9 + random(state) * 0.2),
            state: anchor?.hold || crossing ? 'hold' : 'advance',
            heading,
            lane: lane * 2 / perRow,
            waypoint: anchor?.route?.length ? 0 : undefined,
            post: anchor?.hold ? { x, z } : undefined,
            target: -1,
            cooldown: random(state),
            retargetAt: 0,
            advanceAt: startTime + (crossing ? row * 0.33 + rowOffset * 0.14 : 0),
            lastAttack: -Infinity,
            pendingDamage: 0,
            deadT: 0,
            bobPhase: random(state) * Math.PI * 2,
        });
    }
}

export function createBattle(config: BattleConfig, deployment = config.deployment, readiness = 1): BattleState {
    const state = { seed: 1, units: [] as Unit[] };
    const p = config.player;
    const e = config.enemy;
    const m = usesFirearms(config);
    const mo = isModernEra(config);
    const ar = config.era === 'ww2';
    spawnArmy(state, 'player', 'infantry', p.infantry, p.attack, p.defense, m, mo, ar, deployment);
    spawnArmy(state, 'player', 'cavalry', p.cavalry, p.attack, p.defense, m, mo, ar, deployment);
    spawnArmy(state, 'player', 'archer', p.archers, p.attack, p.defense, m, mo, ar, deployment);
    spawnArmy(state, 'enemy', 'infantry', e.infantry, e.attack, e.defense, m, mo, ar, deployment);
    spawnArmy(state, 'enemy', 'cavalry', e.cavalry, e.attack, e.defense, m, mo, ar, deployment);
    spawnArmy(state, 'enemy', 'archer', e.archers, e.attack, e.defense, m, mo, ar, deployment);
    return {
        ...state,
        config,
        deployment,
        projectiles: [],
        impacts: [],
        time: 0,
        firedEvents: [],
        lastEventTime: -Infinity,
        moraleShift: 0,
        resolution: null,
        playerAttackMult: readiness,
        playerDefenseMult: readiness,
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
    };
}

/** Fire a commander ability. Returns false if it is still cooling down. */
export function triggerAbility(state: BattleState, id: AbilityId, target?: { x: number; z: number }): boolean {
    const a = state.abilities[id];
    if (a.cooldown > 0 || state.outcome) return false;
    a.cooldown = ABILITIES[id].cooldown;
    a.active = ABILITIES[id].duration;
    a.uses += 1;
    if (id === 'rally') {
        if (state.moraleShift < 0) state.moraleShift = Math.min(0, state.moraleShift + 0.04);
        for (const u of state.units) {
            if (u.side !== 'player') continue;
            if (u.state === 'rout') u.state = 'advance';
            if (u.state !== 'dead') u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.2);
        }
    }
    if (id === 'strike') {
        const tx0 = target?.x ?? 0;
        const tz0 = target?.z ?? -40;
        const airStrike = state.config.era === 'ww2';
        state.strikeTarget = { x: tx0, z: tz0, t: 0, kind: airStrike ? 'air' : 'battery' };
        const { positions } = batteryPositions(state.deployment, usesFirearms(state.config));
        for (let i = 0; i < 8; i++) {
            const ang = random(state) * Math.PI * 2;
            const rad = Math.sqrt(random(state)) * 7;
            const tx = tx0 + Math.cos(ang) * rad;
            const tz = tz0 + Math.sin(ang) * rad;
            const [cx, , cz] = positions[i % positions.length];
            const x0 = airStrike ? tx - 12 : cx;
            const z0 = airStrike ? tz + 24 + random(state) * 9 : cz;
            const y0 = airStrike ? 38 : 2;
            const T = 2 + random(state) * 0.7;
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

export function morale(state: BattleState, side: BattleSide): number {
    let alive = 0;
    let survivors = 0;
    let total = 0;
    for (const u of state.units) {
        if (u.side !== side) continue;
        total += 1;
        if (u.state !== 'dead') {
            alive += u.hp / u.maxHp * 0.5 + 0.5;
            survivors++;
        }
    }
    if (total === 0) return 0;
    const composure = side === 'player' ? state.moraleShift * survivors : 0;
    return Math.min(1, Math.max(0, (alive + composure) / total));
}

export function applyModifier(state: BattleState, mod: BattleModifier) {
    const p = state.config.player;
    if (mod.flankCavalry) {
        const sign = random(state) > 0.5 ? 1 : -1;
        const [fieldX, fieldZ] = state.deployment?.objective.at ?? [0, 0];
        for (let i = 0; i < mod.flankCavalry; i++) {
            const s = state.config.era === 'ww2' ? TANK : STATS.cavalry;
            state.units.push({
                side: 'player',
                type: 'cavalry',
                x: fieldX + sign * (47 + random(state) * 10),
                z: fieldZ - 10 + random(state) * 20,
                hp: s.hp * p.defense,
                maxHp: s.hp * p.defense,
                dmg: s.dmg * p.attack * 1.2,
                range: s.range,
                speed: s.speed,
                state: 'advance',
                heading: -sign * Math.PI / 2,
                target: -1,
                cooldown: random(state),
                retargetAt: 0,
                advanceAt: state.time,
                lastAttack: -Infinity,
                pendingDamage: 0,
                deadT: 0,
                bobPhase: random(state) * Math.PI * 2,
            });
        }
    }
    if (mod.archerDamageMult) {
        state.playerArcherMult *= mod.archerDamageMult;
        state.fireArrows = true;
    }
    if (mod.catapultBarrage) {
        // Lob stones from behind the player line at the enemy mass.
        const { positions } = batteryPositions(state.deployment, usesFirearms(state.config));
        const [enemyX, enemyZ] = state.deployment?.enemy.at ?? [0, -47];
        state.strikeTarget = { x: enemyX, z: enemyZ, t: 0, kind: 'battery' };
        for (let i = 0; i < mod.catapultBarrage; i++) {
            const tx = enemyX + (random(state) - 0.5) * 50;
            const tz = enemyZ + (random(state) - 0.5) * 24;
            const [x0, , z0] = positions[i % positions.length];
            const T = 2.2 + random(state) * 0.8;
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
        spawnArmy(state, 'enemy', 'infantry', mod.enemyReinforcements, e.attack, e.defense,
            usesFirearms(state.config), isModernEra(state.config), state.config.era === 'ww2', state.deployment, state.time);
    }
    if (mod.moraleShift) {
        state.moraleShift = Math.min(0.12, Math.max(-0.35, state.moraleShift + mod.moraleShift));
    }
}

const ROUT_MORALE = { player: 0.18, enemy: 0.22 };
const EVENT_SPACING = 3;

/** Poll in script order. A pressure trigger can bring its scheduled fallback forward. */
export function dueEvent(state: BattleState): TacticalEvent | null {
    if (state.time - state.lastEventTime < EVENT_SPACING) return null;
    const event = state.config.events.find(candidate => !state.firedEvents.includes(candidate.id));
    if (!event) return null;
    const player = morale(state, 'player');
    const enemy = morale(state, 'enemy');
    const collapse = player < ROUT_MORALE.player || enemy < ROUT_MORALE.enemy;
    if (collapse || (event.atTime !== undefined && state.time >= event.atTime)) return event;
    const pressure = event.whenMoraleBelow;
    const earliest = Math.max(10, (event.atTime ?? 0) - 8);
    if (pressure && state.time >= earliest && (pressure.side === 'player' ? player : enemy) < pressure.value) {
        return event;
    }
    return null;
}

type FormationGrid = Map<number, Unit[]>;
const FORMATION_CELL = 5;
const cellKey = (x: number, z: number) => x * 65536 + z;

function formationGrid(units: Unit[]): FormationGrid {
    const cells: FormationGrid = new Map();
    for (const unit of units) {
        if (unit.state === 'dead' || unit.state === 'rout') continue;
        const key = cellKey(Math.floor(unit.x / FORMATION_CELL), Math.floor(unit.z / FORMATION_CELL));
        const cell = cells.get(key);
        if (cell) cell.push(unit);
        else cells.set(key, [unit]);
    }
    return cells;
}

function spaceFormation(unit: Unit, cells: FormationGrid, step: number, armour: boolean, crossing: boolean) {
    if (unit.post && unit.state === 'hold') return;
    const cx = Math.floor(unit.x / FORMATION_CELL);
    const cz = Math.floor(unit.z / FORMATION_CELL);
    let dx = 0;
    let dz = 0;
    for (let x = cx - 1; x <= cx + 1; x++) {
        for (let z = cz - 1; z <= cz + 1; z++) {
            const neighbors = cells.get(cellKey(x, z));
            if (!neighbors) continue;
            for (const other of neighbors) {
                if (other === unit || other.state === 'dead') continue;
                const ox = unit.x - other.x;
                const oz = unit.z - other.z;
                const distance2 = ox * ox + oz * oz;
                const heavy = armour && (unit.type === 'cavalry' || other.type === 'cavalry');
                const spacing = unit.side !== other.side ? (heavy ? 2.6 : 1.1)
                    : (heavy ? 4.1 : 2.6) * (crossing ? 1.18 : 1);
                if (distance2 >= spacing * spacing) continue;
                const distance = Math.sqrt(distance2);
                const pressure = spacing - distance;
                dx += distance > 0.001 ? ox * pressure / distance : Math.cos(unit.bobPhase) * pressure;
                dz += distance > 0.001 ? oz * pressure / distance : Math.sin(unit.bobPhase) * pressure;
            }
        }
    }
    const displacement = Math.hypot(dx, dz);
    if (displacement < 0.01) return;
    const scale = Math.min(displacement * step, step * (crossing ? 2.35 : 1.7)) / displacement;
    unit.x += dx * scale;
    unit.z += dz * scale;
}

export function tick(state: BattleState, dt: number) {
    state.time += dt;
    const units = state.units;
    for (const a of Object.values(state.abilities)) {
        a.cooldown = Math.max(0, a.cooldown - dt);
        a.active = Math.max(0, a.active - dt);
    }
    if (state.strikeTarget) {
        state.strikeTarget.t += dt;
        if (state.strikeTarget.t > 4) state.strikeTarget = null;
    }
    const rallying = state.abilities.rally.active > 0;
    const charging = state.abilities.charge.active > 0;
    // in the musket era the charge is a bayonet charge: the line infantry surges too
    const musket = usesFirearms(state.config);
    const modern = isModernEra(state.config);
    const armour = state.config.era === 'ww2';
    const forms = state.deployment;
    const cells = formationGrid(units);
    const crossing = crossingBounds(forms);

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
        if (state.time < u.advanceAt) continue;
        u.cooldown -= dt;

        // (re)acquire target
        let t = u.target >= 0 ? units[u.target] : undefined;
        if (!t || t.state === 'dead' || t.state === 'rout' || state.time >= u.retargetAt) {
            u.retargetAt = state.time + 0.85 + u.bobPhase * 0.16;
            let best = -1;
            let bestD = Infinity;
            // sample stride keeps retargeting cheap
            const stride = units.length > 400 ? 2 : 1;
            for (let j = (i % stride); j < units.length; j += stride) {
                const v = units[j];
                if (v.side === u.side || v.state === 'dead' || v.state === 'rout') continue;
                const lateral = u.lane !== undefined && v.lane !== undefined
                    ? Math.abs(u.lane + v.lane) * 4 : 0;
                const d = (v.x - u.x) ** 2 + (v.z - u.z) ** 2 + lateral * lateral;
                if (d < bestD) { bestD = d; best = j; }
            }
            u.target = best;
            t = best >= 0 ? units[best] : undefined;
        }
        if (!t) { u.state = 'advance'; continue; }

        const dx = t.x - u.x;
        const dz = t.z - u.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        // bayonet charge: line infantry stop firing and close to melee range
        // (modern era: "over the top" closes to grenade range but keeps shooting on the move)
        const surge = charging && u.side === 'player' && (u.type === 'cavalry' || (musket && u.type === 'infantry'));
        const range = surge && u.type === 'infantry' ? (modern ? 7 : 2.2) : u.range;
        const post = surge ? undefined : u.post;
        const anchor = forms?.[u.side];
        const route = anchor?.route;
        const waypoint = u.waypoint === undefined ? undefined : route?.[u.waypoint];

        if (dist <= range && (!waypoint || dist < 4)) {
            u.state = 'fight';
            u.heading = Math.atan2(dx, dz);
            if (u.cooldown <= 0) {
                u.cooldown = 0.8 + random(state) * 0.5;
                u.lastAttack = state.time;
                let dmg = u.dmg;
                if (u.side === 'player') {
                    dmg *= state.playerAttackMult;
                    if (u.type === 'archer') dmg *= state.playerArcherMult;
                    if (rallying) dmg *= 1.15;
                    if (charging && (u.type === 'cavalry' || (musket && u.type === 'infantry'))) dmg *= 1.4;
                } else {
                    dmg *= state.enemyAttackMult;
                }
                // A rush leaves the infantry exposed until it reaches the opposing line.
                const rushing = modern && charging && t.type === 'infantry' ? 0.82 : 1;
                const shoots = u.type === 'archer' || (musket && u.type === 'infantry') || (armour && u.type === 'cavalry');
                const inCover = t.post && (t.x - t.post.x) ** 2 + (t.z - t.post.z) ** 2 < 9;
                const cover = inCover && shoots && dist > 6 ? forms?.[t.side].cover ?? 1 : 1;
                const defenseMult = t.side === 'player' ? state.playerDefenseMult * (rallying ? 1.2 : 1) * rushing : 1;
                if (shoots && musket && dist > 6 && state.smoke.length < 220) {
                    state.smoke.push({ x: u.x + dx / dist, z: u.z + dz / dist, dx: dx / dist, dz: dz / dist, t: 0 });
                }
                if (shoots && dist > 6) {
                    state.fx.shots += 1;
                    // Render a tracer for the shot. Damage is resolved on this tick.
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
                t.pendingDamage += dmg / (cover * defenseMult);
            }
        } else if (post && dist > range + 3) {
            u.state = 'hold';
            u.heading = Math.atan2(dx, dz);
            moveToward(u, post.x, post.z, u.speed * dt, false);
        } else {
            u.state = 'advance';
            const boost = surge ? (u.type === 'cavalry' ? 2 : 1.6) : 1;
            const step = u.speed * boost * dt;
            if (waypoint && route && anchor && u.waypoint !== undefined) {
                const prev = route[u.waypoint - 1]?.at ?? anchor.at;
                const next = route[u.waypoint + 1]?.at ?? waypoint.at;
                const heading = Math.atan2(next[0] - prev[0], next[1] - prev[1]);
                const offset = (u.lane ?? 0) * (waypoint.spread ?? anchor.width ?? 70) / 2;
                const x = waypoint.at[0] + Math.cos(heading) * offset;
                const z = waypoint.at[1] - Math.sin(heading) * offset;
                if (moveToward(u, x, z, step)) u.waypoint++;
            } else if (post) {
                const offset = Math.min(2.4, dist);
                moveToward(u, post.x + dx / dist * offset, post.z + dz / dist * offset, step);
            } else {
                moveToward(u, t.x, t.z, step);
            }
        }
        spaceFormation(u, cells, dt, armour, crossing !== undefined);
        if (crossing && u.z > crossing.near && u.z < crossing.far) {
            u.x = Math.min(crossing.right, Math.max(crossing.left, u.x));
        }
    }

    // Both lines get to fire this step before applying casualties.
    for (const unit of units) {
        if (!unit.pendingDamage) continue;
        unit.hp -= unit.pendingDamage;
        unit.pendingDamage = 0;
        if (unit.hp <= 0) {
            unit.state = 'dead';
            unit.deadT = 0;
        }
    }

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
    if (state.smoke.length) state.smoke = state.smoke.filter((sm) => sm.t < 2.4);
    state.impacts = state.impacts.filter((im) => im.t < 1.6);

    // morale + rout + outcome
    const pm = morale(state, 'player');
    const em = morale(state, 'enemy');
    // Present the pending tactical response before committing either army to a rout.
    if (!state.outcome && state.firedEvents.length === state.config.events.length) {
        if (em < ROUT_MORALE.enemy || pm < ROUT_MORALE.player) {
            const losing: BattleSide = em < ROUT_MORALE.enemy && (pm >= ROUT_MORALE.player || em < pm) ? 'enemy' : 'player';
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
    if (turn) unit.heading = Math.atan2(dx, dz);
    unit.x += dx / distance * step;
    unit.z += dz / distance * step;
    return false;
}

// ─── Battle HUD store (UI ↔ sim bridge) ────────────────────────────────────
interface BattleHudState {
    paused: boolean;
    event: TacticalEvent | null;
    playerMorale: number;
    enemyMorale: number;
    intro: boolean;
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
    paused: false,
    event: null,
    playerMorale: 1,
    enemyMorale: 1,
    intro: true,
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
