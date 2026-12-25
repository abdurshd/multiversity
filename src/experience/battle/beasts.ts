/* Where the war elephants walk: ahead of every thirteenth man of their side's first companies. */
import type { BattleSide } from '../types';
import type { BattleState, Unit } from './battleSim';

export const hasElephants = (sim: BattleState) => sim.config.id === 'gates-of-europe';

export const mahouts = (sim: BattleState, side: BattleSide) => sim.units.filter(u => u.side === side && u.type === 'infantry').slice(0, 36).filter((_, i) => i % 13 === 0);

export const beastOf = (u: Unit): [x: number, z: number] => [u.x + 7 * Math.sin(u.heading), u.z + 7 * Math.cos(u.heading)];
