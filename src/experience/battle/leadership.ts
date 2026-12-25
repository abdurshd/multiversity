/* The player's own commander: who he is, where he stands, and the step down from the hill to his men. */
import type { Clearance } from '../walk/clearance';
import type { BattleConfig } from '../types';
import type { SADDLE } from '../people/casting';
import { sound } from '../audio/sound';
import { callCompany, companyAtHand, joinField, leaveField, useBattleHud, type BattleState } from './battleSim';
import { leaveGun, serveGun, siteGuns } from './gunnery';

interface Commander {
    /** A named figure, or a crowd figure when it begins with "c-". */
    model: string;
    horse?: keyof typeof SADDLE;
    tint?: string;
}

/** Riders where generals rode. Where history has several names, an officer without one. */
const COMMANDERS: Record<string, Commander> = {
    'china-campaign': { model: 'timur', horse: 'horse-dark' }, 'steppe-revolt': { model: 'timur', horse: 'horse-dark' }, 'gates-of-europe': { model: 'timur', horse: 'horse-dark' },
    bastille: { model: 'c-officer-1825', tint: '#40568e' },
    valmy: { model: 'c-officer-1825', horse: 'horse-light', tint: '#3d5088' }, marengo: { model: 'napoleon', horse: 'horse-grey' },
    'philadelphia-raid': { model: 'washington', horse: 'horse-grey' }, yorktown: { model: 'washington', horse: 'horse-light' },
    antietam: { model: 'c-civilwar-rider', horse: 'horse-dark', tint: '#4a5a86' }, gettysburg: { model: 'c-civilwar-rider', horse: 'horse', tint: '#4a5a86' },
    marne: { model: 'c-officer-1914', horse: 'horse', tint: '#8b9282' }, kaiserschlacht: { model: 'c-officer-1914', tint: '#8b9282' },
    // a peaked cap and a lighter tunic among the helmets
    sudeten: { model: 'c-officer', tint: '#b3a878' }, alamein: { model: 'montgomery' },
    omaha: { model: 'c-officer', tint: '#c2b48a' }, pusan: { model: 'c-officer', tint: '#c2b48a' }, chosin: { model: 'c-officer', tint: '#c2b48a' }, convoy: { model: 'c-officer', tint: '#c2b48a' }, cuba: { model: 'c-officer', tint: '#c2b48a' },
    odeon: { model: 'godin' }, sa: { model: 'sergeant' }, bendler: { model: 'stauffenberg' },
    coup: { model: 'c-officer', tint: '#b9d2ee' }, mars: { model: 'c-spacesuit-armed', tint: '#7fa9dd' },
};
export const commanderOf = (config: BattleConfig): Commander => COMMANDERS[config.id] ?? { model: 'c-officer' };

/** Where he is, read by the camera and by the men who make room for him. Not React state. */
export const captain = {
    sim: null as BattleState | null,
    x: 0, y: 0, z: 0,
    heading: 0,
    /** Scene units a second. */
    speed: 0,
    mounted: false,
    /** Seconds since he went down to the field. */
    since: 0,
    /** Where a finger has sent him; keys take precedence. */
    goal: null as { x: number; z: number } | null,
    /** The gun he is on his way to, or -1. */
    bound: -1,
    /** What stands on the field, once it has been measured. */
    plan: null as Clearance | null,
};

/** For every square of the plan the nearest one where a man can stand under the open sky. */
let open: Int32Array | null = null;
/** Squares where branches hang so low that they would fill the picture. */
let leaves: Uint8Array | null = null;
const leafy = (x: number, z: number) => { const { plan } = captain, k = plan && leaves ? square(plan, x, z) : -1; return k >= 0 && leaves?.[k] === 1; };
/** Where armies pass under an arch, a roof does not close the way. */
const GATES = new Set(['china-campaign', 'bastille']);

/** Measures what stands on the field, once the scene is there. */
export function layOut(sim: BattleState, plan: Clearance, trees?: Clearance) {
    const { wide, deep, wall, low, high, left, top } = plan, roofs = !GATES.has(sim.config.id);
    const height = sim.deployment?.elevation, next = new Int32Array(wide * deep).fill(-1), queue: number[] = [];
    for (let k = 0; k < next.length; k++) {
        const ground = height?.(left + (k % wide + .5) * CELL, top + (Math.floor(k / wide) + .5) * CELL) ?? 0;
        const closed = wall[k] && high[k] - ground > 2.4 || roofs && high[k] - ground > 5 && low[k] - ground < 16;
        if (!closed) { next[k] = k; queue.push(k); }
    }
    for (let i = 0; i < queue.length; i++) {
        const k = queue[i], x = k % wide;
        for (const n of [x ? k - 1 : -1, x < wide - 1 ? k + 1 : -1, k - wide, k + wide]) if (n >= 0 && n < next.length && next[n] < 0) { next[n] = next[k]; queue.push(n); }
    }
    captain.plan = plan;
    open = next;
    leaves = trees ? Uint8Array.from(next, (_, k) => {
        const ground = height?.(left + (k % wide + .5) * CELL, top + (Math.floor(k / wide) + .5) * CELL) ?? 0;
        return trees.low[k] - ground < 5 && trees.high[k] - ground > 2.4 ? 1 : 0;
    }) : null;
    const bare = (x: number, z: number) => { const k = square(plan, x, z), y = height?.(x, z) ?? 0; return k < 0 || next[k] === k && !leaves?.[k] && (high[k] - y < 1 || low[k] - y > 9); };
    // the guns look for ground where nothing is built and nothing hides the enemy
    if (sim.time === 0) {
        const sited = siteGuns(sim.config, sim.deployment, (x, z) => { const k = square(plan, x, z); return k < 0 || next[k] === k; },
            bare);
        sim.guns.forEach((gun, i) => { if (sited[i]) { const { x, z, heading, lift, aim } = sited[i]; Object.assign(gun, { x, z, heading, lift, aim }); } });
    }
}

const CELL = 1.2;
const square = (plan: Clearance, x: number, z: number) => {
    const u = Math.floor((x - plan.left) / CELL), v = Math.floor((z - plan.top) / CELL);
    return u < 0 || v < 0 || u >= plan.wide || v >= plan.deep ? -1 : v * plan.wide + u;
};
/** A house, a wall or a wreck higher than a man's waist stands here. */
export function shut(x: number, z: number) {
    const { plan } = captain;
    if (!plan || !open) return false;
    const k = square(plan, x, z);
    return k >= 0 && open[k] !== k;
}
const way = { x: 0, z: 0 };
/** The nearest open ground; the result is reused. */
export function outside(x: number, z: number) {
    const { plan } = captain, k = plan && open ? square(plan, x, z) : -1;
    way.x = x; way.z = z;
    if (plan && open && k >= 0 && open[k] !== k && open[k] >= 0) {
        way.x = plan.left + (open[k] % plan.wide + .5) * CELL;
        way.z = plan.top + (Math.floor(open[k] / plan.wide) + .5) * CELL;
    }
    return way;
}
/** A place near by with room around him and a free view from behind. */
function clearing(sim: BattleState) {
    const from = { x: captain.x, z: captain.z }, face = towardsFoe(sim), back = captain.mounted ? 11 : 8;
    for (const strict of [true, false]) for (let ring = 0; ring < 16; ring++) for (let i = 0; i < Math.max(1, ring * 5); i++) {
        const a = face + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / Math.max(1, ring * 5) * Math.PI * 2, x = from.x + Math.sin(a) * ring * 2.2, z = from.z + Math.cos(a) * ring * 2.2;
        let free = Math.abs(x) < 98 && Math.abs(z) < 98;
        for (let d = 0; free && d <= back; d += 1) free = !shut(x - Math.sin(face) * d, z - Math.cos(face) * d);
        for (let d = 2; free && d <= 14; d += 2) free = !shut(x + Math.sin(face) * d, z + Math.cos(face) * d);
        for (let k = 0; free && k < 6; k++) free = !shut(x + Math.sin(k) * 2.2, z + Math.cos(k) * 2.2);
        for (let d = -back; free && strict && d <= 12; d += 1.2) free = !leafy(x + Math.sin(face) * d, z + Math.cos(face) * d);
        if (free) { captain.x = x; captain.z = z; return; }
    }
}

/** The way to the enemy from where he stands, leaning towards those who are closest. */
export function towardsFoe(sim: BattleState) {
    let x = 0, z = 0;
    for (const u of sim.units) {
        if (u.side !== 'enemy' || u.state === 'dead' || u.state === 'rout') continue;
        const dx = u.x - captain.x, dz = u.z - captain.z, near = 1 / (dx * dx + dz * dz + 60);
        x += dx * near; z += dz * near;
    }
    return x || z ? Math.atan2(x, z) : captain.heading;
}

/** To the men who are closest to the enemy: whoever goes down wants to be where it happens. */
function toTheFront(sim: BattleState) {
    let best = Infinity, x = captain.x, z = captain.z, face = captain.heading;
    for (const u of sim.units) {
        if (u.side !== 'player' || u.type === 'cavalry' && sim.config.era === 'ww2' || u.state === 'dead' || u.state === 'rout') continue;
        for (const v of sim.units) {
            if (v.side === 'player' || v.state === 'dead' || v.state === 'rout') continue;
            const gap = Math.hypot(v.x - u.x, v.z - u.z) + Math.hypot(u.x - captain.x, u.z - captain.z) * .12;
            if (gap < best) { best = gap; x = u.x; z = u.z; face = Math.atan2(v.x - u.x, v.z - u.z); }
        }
    }
    const back = captain.mounted ? 10 : 6.5;
    captain.x = x - Math.sin(face) * back;
    captain.z = z - Math.cos(face) * back;
}

/** From the hill to his men, and back. */
export function changeView() {
    const { sim } = captain, hud = useBattleHud.getState();
    if (!sim || hud.intro || hud.event || sim.outcome) return;
    if (hud.ground) {
        leaveField(sim);
        useBattleHud.setState({ ground: false, manualView: false, follow: -1, hurt: 0 });
    } else {
        toTheFront(sim);
        clearing(sim);
        captain.heading = towardsFoe(sim);
        captain.speed = 0;
        captain.goal = null;
        captain.bound = -1;
        if (!joinField(sim, captain.x, captain.z, captain.heading, captain.mounted)) return;
        captain.since = 0;
        useBattleHud.setState({ ground: true, manualView: false, hurt: 0 });
    }
    sound.cue('choose');
}

/** To the nearest gun that is free, and behind its barrel once he is there; again, and he steps back from it. */
export function toTheGun() {
    const { sim } = captain;
    if (!sim?.leader || !sim.guns.length || useBattleHud.getState().paused) return;
    sound.cue('order');
    if (sim.gunner >= 0) { leaveGun(sim); captain.goal = null; useBattleHud.setState({ serving: false }); return; }
    // the guns on the flanks look past the own line
    const near = sim.guns.slice(0, 2).map((gun, i) => [Math.hypot(gun.x - captain.x, gun.z - captain.z), i] as const).sort((a, b) => a[0] - b[0])[0];
    captain.bound = near[1];
    if (!standTo()) { const gun = sim.guns[near[1]]; captain.goal = { x: gun.x - Math.sin(gun.heading) * 7, z: gun.z - Math.cos(gun.heading) * 7 }; }
}
/** Takes over the gun he is bound for if he has come close enough. */
export function standTo(always = false) {
    const { sim, bound } = captain, gun = sim?.guns[bound];
    if (!sim || !gun || !always && Math.hypot(gun.x - captain.x, gun.z - captain.z) > 13) return false;
    captain.bound = -1;
    captain.goal = null;
    if (sim.leader && sim.leader.follow >= 0) callCompany(sim, -1);
    return serveGun(sim, bound);
}

/** "Follow me": the nearest company closes up behind him; again, and it carries on alone. */
export function beckon() {
    const { sim } = captain;
    if (!sim?.leader || useBattleHud.getState().paused) return;
    callCompany(sim, sim.leader.follow >= 0 ? -1 : companyAtHand(sim));
    useBattleHud.setState({ follow: sim.leader.follow });
    sound.cue('order');
}
