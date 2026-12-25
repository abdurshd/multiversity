/* Where the war elephants walk: ahead of every thirteen men of their side's first companies. */
import type { BattleSide } from '../types';
import type { BattleState, Unit } from './battleSim';

const FILE = 13;

export const hasElephants = (sim: BattleState) => sim.config.id === 'gates-of-europe';

/** The men each elephant leads. */
export function escorts(sim: BattleState, side: BattleSide) {
    const men = sim.units.filter(u => u.side === side && u.type === 'infantry').slice(0, 36);
    return Array.from({ length: Math.ceil(men.length / FILE) }, (_, i) => men.slice(i * FILE, (i + 1) * FILE));
}

/** It goes before the first of them who still stands. */
export const guideOf = (men: Unit[]) => men.find(u => u.state !== 'dead');

export const beastOf = (u: Unit): [x: number, z: number] => [u.x + 7 * Math.sin(u.heading), u.z + 7 * Math.cos(u.heading)];
