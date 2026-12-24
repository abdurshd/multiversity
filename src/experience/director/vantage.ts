import { Vector3 } from 'three';
import type { BattleState } from '../battle/battleSim';
import type { BattleDeployment } from '../types';
import { clearWay, type Clearance } from '../walk/clearance';
import { fieldShot, type Vantage } from './fieldShot';

const TURNS = [0, .3, -.3, .6, -.6, .95, -.95, 1.35, -1.35, 1.8, -1.8, 2.4, -2.4, Math.PI];
const RISES = [0, .16, .34, .54];
const WATCHED = 44;
const man = new Vector3();

/** The side of the field from which roofs, towers and trees hide the fewest men. Keeps the present one unless another is clearly better. */
export function bestVantage(plan: Clearance, field: BattleDeployment, aspect: number, sim: BattleState, now: Vantage): Vantage {
    const standing = sim.units.filter(u => u.state !== 'dead' && u.state !== 'rout');
    const every = Math.max(1, Math.floor(standing.length / WATCHED));
    const seen = (vantage: Vantage) => {
        const { position } = fieldShot(field, aspect, false, sim, vantage);
        let clear = 0, all = 0;
        for (let i = 0; i < standing.length; i += every) {
            const { x, z } = standing[i];
            man.set(x, (field.elevation?.(x, z) ?? 0) + 4, z);
            all++;
            if (clearWay(plan, man, position) === 1) clear++;
        }
        return all ? clear / all : 1;
    };
    const worth = (v: Vantage) => seen(v) - Math.abs(v.turn) * .045 - v.rise * .24;
    let best = now, most = worth(now) + .1;
    for (const rise of RISES) for (const turn of TURNS) {
        const score = worth({ turn, rise });
        if (score > most) { most = score; best = { turn, rise }; }
    }
    return best;
}
