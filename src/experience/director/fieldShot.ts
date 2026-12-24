import { Vector3 } from 'three';
import type { BattleState } from '../battle/battleSim';
import { captain } from '../battle/leadership';
import type { BattleDeployment } from '../types';

export const fieldFov = (aspect: number) => aspect < .85 ? 60 : 38;

/** Turned away from the usual side of the field, and raised above the usual height, in radians. */
export interface Vantage { turn: number; rise: number }

/** Fit both lines in perspective, including the near corners. Solve each
 * edge of the safe rectangle for the minimum camera distance. Only called
 * at the line sampling cadence, never per soldier per animation frame. */
export function fieldShot(field: BattleDeployment, aspect: number, decision: boolean, sim?: BattleState, vantage?: Vantage) {
    const [px, pz] = field.player.at, [ex, ez] = field.enemy.at;
    const narrow = aspect < .85;
    const coast = field.objective.terrain === 'beach';
    const street = ['bastille', 'odeon', 'sa', 'bendler', 'coup', 'convoy'].includes(sim?.config.id ?? '');
    // Look along the surf at first, then rise and turn toward the bluff.
    const landing = Math.min(1, (sim?.time ?? 0) / 17);
    const turn = Math.atan2(px - ex, pz - ez) + (narrow ? .08 : street ? .78 : coast ? 1.48 - landing * .47 : -1.24) + (vantage?.turn ?? 0);
    const pitch = (narrow ? .83 : street ? .48 : sim?.config.id === 'valmy' ? .51
        : coast ? .35 + landing * .125 : decision ? .31 : .355) + (vantage?.rise ?? 0);
    const back = new Vector3(Math.sin(turn) * Math.cos(pitch), Math.sin(pitch), Math.cos(turn) * Math.cos(pitch));
    const right = new Vector3(Math.cos(turn), 0, -Math.sin(turn));
    const up = back.clone().cross(right);
    const slope = Math.tan(fieldFov(aspect) * Math.PI / 360);
    const side = .92 * slope * aspect;
    const top = slope * (narrow ? .64 : .665);
    const bottom = slope * (decision ? (narrow ? .04 : .34) : narrow ? .53 : .74);
    let left = Infinity, rightmost = -Infinity, high = -Infinity, low = Infinity;
    let depth = 0, count = 0;
    const local = new Vector3();
    function include(x: number, z: number) {
        const height = field.elevation?.(x, z) ?? 0;
        local.set(x, height + 2.2, z);
        const d = local.dot(back), u = local.dot(right), v = local.dot(up);
        left = Math.min(left, u - side * d);
        rightmost = Math.max(rightmost, u + side * d);
        high = Math.max(high, v + top * d);
        low = Math.min(low, v - bottom * d);
        depth += d;
        count++;
    }
    if (sim) for (const unit of sim.units) {
        if (unit.state === 'dead' || unit.state === 'rout' || unit.type !== 'infantry') continue;
        include(unit.x, unit.z);
    }
    // while an order is asked for, the commander stays in the free part of the picture
    if (decision && count && captain.sim === sim) include(captain.x, captain.z);
    if (!count) {
        for (const [x, z] of [field.player.at, field.enemy.at]) {
            include(x - 34, z);
            include(x + 34, z);
        }
    }
    if (coast && (!sim || sim.time < 4)) {
        include(-12, 110);
        include(15, 110);
    }
    const mid = depth / count;
    const distance = Math.max(mid + 49, (rightmost - left + 4) / (2 * side), (high - low + 6) / (top + bottom));
    const target = right.multiplyScalar((rightmost + left) / 2)
        .addScaledVector(up, (high + low + distance * (bottom - top)) / 2)
        .addScaledVector(back, mid);
    const position = target.clone().addScaledVector(back, distance - mid);
    return { position, target };
}
