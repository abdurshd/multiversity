/* Line infantry fire by rank: the kneeling front rank first, then the men standing behind it, rippling along the company. */
import type { Unit } from './battleSim';

/** Seconds from one volley of a rank to its next. */
export const ROUND = 5.6;

/** Seconds since this file's front (0) or rear (1) pair last fired. */
export function sinceVolley(u: Unit, pair: number, time: number) {
    const offset = (u.company + 1) * 1.55 + (u.side === 'player' ? 0 : 2.4) + pair * ROUND / 2;
    const ripple = ((u.lane ?? 0) + 1) * .22 + (u.bobPhase % 1) * .14;
    return (((time + offset - ripple) % ROUND) + ROUND) % ROUND;
}
