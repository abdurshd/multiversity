import { Vector3 } from 'three';
import type { BattleState, Unit } from '../battle/battleSim';
import { captain } from '../battle/leadership';
import type { BattleDeployment } from '../types';

export const fieldFov = (aspect: number) => aspect < .85 ? 60 : 40;

/** Turned away from the usual side of the field, and raised above the usual height, in radians. */
export interface Vantage { turn: number; rise: number }

export const STREETS = new Set(['bastille', 'odeon', 'sa', 'bendler', 'coup', 'convoy']);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const upright = (u: Unit) => u.state !== 'dead' && u.state !== 'rout';

/** Where the day is being decided: the men who are at each other, or, before that, the ground between the two fronts. */
export function heartOf(sim: BattleState) {
    let fx = 0, fz = 0, fights = 0;
    const mid = { player: { x: 0, z: 0, n: 0 }, enemy: { x: 0, z: 0, n: 0 } };
    for (const u of sim.units) {
        if (!upright(u)) continue;
        const m = mid[u.side];
        m.x += u.x; m.z += u.z; m.n++;
        if (u.state !== 'fight' || u.type === 'archer') continue;
        const foe = sim.units[u.target];
        if (!foe) continue;
        fx += (u.x + foe.x) / 2; fz += (u.z + foe.z) / 2; fights++;
    }
    const { player: p, enemy: e } = mid;
    const px = p.n ? p.x / p.n : 0, pz = p.n ? p.z / p.n : 0, ex = e.n ? e.x / e.n : px, ez = e.n ? e.z / e.n : pz;
    // how far the two fronts still are from each other
    let gap = 120;
    const a = sim.units.filter(u => u.side === 'player' && upright(u) && u.type === 'infantry'), b = sim.units.filter(u => u.side === 'enemy' && upright(u) && u.type === 'infantry');
    for (let i = 0; i < a.length; i += 3) for (let j = 0; j < b.length; j += 3) gap = Math.min(gap, Math.hypot(a[i].x - b[j].x, a[i].z - b[j].z));
    const share = clamp(fights / 24, 0, 1);
    return {
        x: (px * .56 + ex * .44) * (1 - share) + (fights ? fx / fights : 0) * share,
        z: (pz * .56 + ez * .44) * (1 - share) + (fights ? fz / fights : 0) * share,
        gap, heat: share, fights,
    };
}

/** From close behind the own shoulder: near enough to read faces, wide enough to send a company somewhere. The lens stands behind the own
 * line while the armies are apart and swings round to the side as they meet. Fits everyone who counts into the free part of the picture;
 * only called at the line sampling cadence, never per soldier per animation frame. */
export function fieldShot(field: BattleDeployment, aspect: number, decision: boolean, sim?: BattleState, vantage?: Vantage, heart = sim && heartOf(sim)) {
    const [px, pz] = field.player.at, [ex, ez] = field.enemy.at;
    const narrow = aspect < .85;
    const coast = field.objective.terrain === 'beach', street = STREETS.has(sim?.config.id ?? '');
    const apart = clamp(((heart?.gap ?? 90) - 12) / 48, 0, 1), landing = Math.min(1, (sim?.time ?? 0) / 17);
    const turn = Math.atan2(px - ex, pz - ez) + (narrow ? .08 : street ? .5 : coast ? 1.36 - landing * .5 : -1.08 + apart * .3) + (vantage?.turn ?? 0);
    const pitch = (narrow ? .83 : street ? .44 : coast ? .36 + landing * .06 : .41 - apart * .03) + (vantage?.rise ?? 0);
    const back = new Vector3(Math.sin(turn) * Math.cos(pitch), Math.sin(pitch), Math.cos(turn) * Math.cos(pitch));
    const right = new Vector3(Math.cos(turn), 0, -Math.sin(turn));
    const up = back.clone().cross(right);
    const slope = Math.tan(fieldFov(aspect) * Math.PI / 360);
    const side = .92 * slope * aspect;
    const top = slope * (narrow ? .64 : .62);
    const bottom = slope * (decision ? (narrow ? .04 : .3) : narrow ? .53 : .62);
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
    // only the men around the heart of the fight count; the wings run out of the picture
    const near = narrow ? 200 : street ? 27 : 26 + apart * 17;
    if (sim && heart) for (const unit of sim.units) {
        if (!upright(unit) || unit.type !== 'infantry' || Math.hypot(unit.x - heart.x, unit.z - heart.z) > near) continue;
        // the garrison up on the towers does not push the lens away from the gate
        if ((field.elevation?.(unit.x, unit.z) ?? 0) > (field.elevation?.(heart.x, heart.z) ?? 0) + 12) continue;
        include(unit.x, unit.z);
    }
    if (sim && heart && count) {
        include(heart.x - right.x * 13, heart.z - right.z * 13);
        include(heart.x + right.x * 13, heart.z + right.z * 13);
    }
    // while an order is asked for, the commander stays in the free part of the picture
    if (decision && count && captain.sim === sim && (!heart || Math.hypot(captain.x - heart.x, captain.z - heart.z) < near * 1.5)) include(captain.x, captain.z);
    if (!count) {
        for (const [x, z] of [field.player.at, field.enemy.at]) {
            include(x - 34, z);
            include(x + 34, z);
        }
    }
    if (coast && (!sim || sim.time < 4)) {
        include(-12, 100);
        include(12, 100);
    }
    const mid = depth / count;
    const distance = Math.max(mid + (narrow ? 49 : 38), (rightmost - left + 2) / (2 * side), (high - low + 3) / (top + bottom));
    const target = right.multiplyScalar((rightmost + left) / 2)
        .addScaledVector(up, (high + low + distance * (bottom - top)) / 2)
        .addScaledVector(back, mid);
    const position = target.clone().addScaledVector(back, distance - mid);
    const floor = (field.elevation?.(position.x, position.z) ?? 0) + 7;
    if (position.y < floor) position.y = floor;
    return { position, target };
}
