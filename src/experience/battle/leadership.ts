/* The player's own commander: who he is, where he stands, and the step down from the hill to his men. */
import type { Clearance } from '../walk/clearance';
import { walled } from '../walk/clearance';
import type { BattleConfig } from '../types';
import type { SADDLE } from '../people/casting';
import { sound } from '../audio/sound';
import { callCompany, companyAtHand, joinField, leaveField, useBattleHud, type BattleState } from './battleSim';

interface Commander {
    /** A named figure, or a crowd figure when it begins with "c-". */
    model: string;
    horse?: keyof typeof SADDLE;
    tint?: string;
}

/** Riders where generals rode. Where history has several names, an officer without one. */
const COMMANDERS: Record<string, Commander> = {
    'china-campaign': { model: 'timur', horse: 'horse-dark' }, 'steppe-revolt': { model: 'timur', horse: 'horse-dark' }, 'gates-of-europe': { model: 'timur', horse: 'horse-dark' },
    bastille: { model: 'c-guard-1793', tint: '#40568e' },
    valmy: { model: 'c-officer-1825', horse: 'horse-light', tint: '#3d5088' }, marengo: { model: 'napoleon', horse: 'horse-grey' },
    'philadelphia-raid': { model: 'washington', horse: 'horse-grey' }, yorktown: { model: 'washington', horse: 'horse-light' },
    antietam: { model: 'c-civilwar-rider', horse: 'horse-dark', tint: '#4a5a86' }, gettysburg: { model: 'c-civilwar-rider', horse: 'horse', tint: '#4a5a86' },
    marne: { model: 'c-officer-1914', horse: 'horse', tint: '#8b9282' }, kaiserschlacht: { model: 'c-officer-1914', tint: '#8b9282' },
    sudeten: { model: 'c-officer', tint: '#8f8a62' }, alamein: { model: 'montgomery' },
    omaha: { model: 'c-m1', tint: '#8a8c66' }, pusan: { model: 'c-m1', tint: '#8a8c66' }, chosin: { model: 'c-m1', tint: '#8a8c66' }, convoy: { model: 'c-m1', tint: '#8a8c66' }, cuba: { model: 'c-m1', tint: '#8a8c66' },
    odeon: { model: 'godin' }, sa: { model: 'sergeant' }, bendler: { model: 'stauffenberg' },
    coup: { model: 'c-spacesuit-armed', tint: '#e8edf0' }, mars: { model: 'c-spacesuit-armed', tint: '#f2f4f4' },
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
    /** What stands on the field, once it has been measured. */
    plan: null as Clearance | null,
};

/** A house, a wall or a wreck higher than a man's waist stands here. */
export function shut(x: number, z: number, ground: number) {
    const { plan } = captain;
    if (!plan || !walled(plan, x, z)) return false;
    const u = Math.floor((x - plan.left) / 1.2), v = Math.floor((z - plan.top) / 1.2);
    return plan.high[v * plan.wide + u] - ground > 2.4;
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

/** From the hill to his men, and back. */
export function changeView() {
    const { sim } = captain, hud = useBattleHud.getState();
    if (!sim || hud.intro || hud.event || sim.outcome) return;
    if (hud.ground) {
        leaveField(sim);
        useBattleHud.setState({ ground: false, manualView: false, follow: -1, hurt: 0 });
    } else {
        captain.heading = towardsFoe(sim);
        captain.speed = 0;
        if (!joinField(sim, captain.x, captain.z, captain.heading, captain.mounted)) return;
        captain.since = 0;
        useBattleHud.setState({ ground: true, manualView: false, hurt: 0 });
    }
    sound.cue('choose');
}

/** "Follow me": the nearest company closes up behind him; again, and it carries on alone. */
export function beckon() {
    const { sim } = captain;
    if (!sim?.leader || useBattleHud.getState().paused) return;
    callCompany(sim, sim.leader.follow >= 0 ? -1 : companyAtHand(sim));
    useBattleHud.setState({ follow: sim.leader.follow });
    sound.cue('order');
}
