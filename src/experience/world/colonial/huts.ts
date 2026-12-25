import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';

/** Scene units in a metre at Valley Forge. */
export const METRE = 2.28;

interface Plot { x: number; z: number; turn: number; kind: number }
/** Two companies face each other across the street that runs down to the river. */
export const PLOTS: Plot[] = (() => {
    const rand = mulberry32(1777), out: Plot[] = [];
    for (let row = 0; row < 5; row++) for (const s of [-1, 1]) out.push({ x: s * (15.5 + rand() * .8), z: -4 - row * 13.6, turn: -s * Math.PI / 2 + (rand() - .5) * .08, kind: (row + (s > 0 ? 1 : 0)) % 3 });
    for (let row = 0; row < 4; row++) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) out.push({ x: s * (33 + k * 16 + rand()), z: -2 - row * 16 - k * 3, turn: (rand() - .5) * .1, kind: (row + k + (s > 0 ? 1 : 0)) % 3 });
    return out;
})();

/** Tops of the chimneys that have a fire under them. */
export const HUT_SMOKE: Vec3[] = PLOTS.filter((_, i) => i % 3 === 0).slice(0, 7).map(({ x, z, turn }) => [x - Math.sin(turn) * 2.7 * METRE, 3.6 * METRE, z - Math.cos(turn) * 2.7 * METRE]);
