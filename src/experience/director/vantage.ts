import { Vector3 } from 'three';
import type { BattleState } from '../battle/battleSim';
import type { BattleDeployment } from '../types';
import { clearWay, type Clearance } from '../walk/clearance';
import { STREETS, fieldFov, fieldShot, heartOf, type Vantage } from './fieldShot';

const TURNS = [0, .3, -.3, .6, -.6, .95, -.95, 1.35, -1.35, 1.8, -1.8, 2.4, -2.4, Math.PI];
const RISES = [0, .1, .2, .3, .42];
const WATCHED = 44;
const man = new Vector3(), aim = new Vector3(), aside = new Vector3();
/** Places on the ground across the picture, from -1 to 1: something tall in front of them is a wall in the player's face. */
const FRONT = [-.95, -.55, 0, .55, .95];

/** The side of the field from which roofs, towers and trees hide the fewest men. Keeps the present one unless another is clearly better. */
export function bestVantage(plan: Clearance, field: BattleDeployment, aspect: number, sim: BattleState, now: Vantage, decision = false): Vantage {
    const heart = heartOf(sim);
    const standing = sim.units.filter(u => u.state !== 'dead' && u.state !== 'rout' && Math.hypot(u.x - heart.x, u.z - heart.z) < 48);
    const every = Math.max(1, Math.floor(standing.length / WATCHED));
    const { player: own, enemy: foe } = field, apart = Math.hypot(own.at[0] - foe.at[0], own.at[1] - foe.at[1]) || 1;
    // between houses a free view counts for more than the usual side and height
    const street = STREETS.has(sim.config.id);
    const wide = Math.tan(fieldFov(aspect) * Math.PI / 360) * aspect;
    const seen = (vantage: Vantage) => {
        const { position, target } = fieldShot(field, aspect, decision, sim, vantage, heart);
        let clear = 0, all = 0;
        for (let i = 0; i < standing.length; i += every) {
            const { x, z } = standing[i];
            man.set(x, (field.elevation?.(x, z) ?? 0) + 4, z);
            all++;
            if (clearWay(plan, man, position) === 1) clear++;
        }
        // and nothing tall stands close before the lens
        const far = position.distanceTo(target) * .62;
        aside.set(position.z - target.z, 0, target.x - position.x).normalize();
        aim.copy(target).sub(position).normalize();
        let open = 0;
        for (const s of FRONT) {
            man.copy(position).addScaledVector(aim, far).addScaledVector(aside, s * wide * far);
            man.y = Math.max(man.y, (field.elevation?.(man.x, man.z) ?? 0) + 3);
            if (clearWay(plan, man, position) === 1) open++;
        }
        // the own men stay the nearest: never from behind the enemy's back
        const flat = Math.hypot(position.x - target.x, position.z - target.z) || 1;
        const behind = -((position.x - target.x) * (own.at[0] - foe.at[0]) + (position.z - target.z) * (own.at[1] - foe.at[1])) / apart / flat;
        return (all ? clear / all : 1) * .74 + open / FRONT.length * .26 - Math.max(0, behind) * (street ? .1 : .5);
    };
    const worth = (v: Vantage) => seen(v) - Math.abs(v.turn) * .045 - v.rise * (street ? .25 : .55);
    let best = now, most = worth(now) + .1;
    for (const rise of RISES) for (const turn of TURNS) {
        const score = worth({ turn, rise });
        if (score > most) { most = score; best = { turn, rise }; }
    }
    return best;
}
