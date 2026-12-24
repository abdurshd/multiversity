/* What is left of the garden towers of Lagos: bare floors on their columns, torn cladding and bent steel, in scene units. */
import { BoxGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const SLAB = ['#6d665d', '#5b554d', '#7a7268', '#4c4741'], SKIN = ['#3a4247', '#2c3236', '#51595c', '#6a4a38'];

/** Towers of one skyline as a single shape. Each is a grid of three bays by three that broke off at different heights. */
export function buildRuins(towers: [number, number, number, number][], seed = 7) {
    const out: BufferGeometry[] = [], random = mulberry32(seed), step = 5.2;
    const box = (w: number, h: number, d: number, at: Triple, colour: string, turn?: Triple) => out.push(piece(new BoxGeometry(w, h, d), colour, at, turn));
    for (const [cx, cz, wide, high] of towers) {
        const bay = wide / 3, top = Math.round(high / step), lean = random() < .3 ? (random() - .5) * .05 : 0;
        const [gx, gz] = [random() - .5, random() - .5], up = Array.from({ length: 9 }, (_, i) => Math.max(2, Math.round(top * (.62 + gx * (i % 3 - 1) * .5 + gz * (Math.floor(i / 3) - 1) * .5 + (random() - .5) * .22))));
        const place = (x: number, y: number, z: number): Triple => [cx + x + y * lean, y, cz + z];
        for (let i = 0; i < 9; i++) {
            const x = (i % 3 - 1) * bay, z = (Math.floor(i / 3) - 1) * bay, n = up[i];
            for (let f = 1; f <= n; f++) {
                const last = f === n, y = f * step, broken = last || random() < .07;
                box(bay + .5, .55, bay + .5, place(x, y - (broken ? .7 : 0), z), SLAB[(i + f) % 4], broken ? [(random() - .5) * .34, 0, (random() - .5) * .34] : undefined);
                // what is left of the outer skin, thinner towards the top
                for (const [sx, sz, edge] of [[1, 0, i % 3 === 2], [-1, 0, i % 3 === 0], [0, 1, i > 5], [0, -1, i < 3]] as const) {
                    if (!edge || last || random() > .74 - f / n * .5) continue;
                    const part = .45 + random() * .55, slip = random() < .16 ? (random() - .5) * .5 : 0;
                    box(sx ? .22 : bay * part, step * (.5 + random() * .42), sz ? .22 : bay * part, place(x + sx * (bay / 2 + .3), y - step / 2, z + sz * (bay / 2 + .3)), SKIN[Math.floor(random() * 4)], [sz ? slip * .5 : 0, 0, slip]);
                }
            }
            // steel that stood in the next floor
            for (let k = 0; k < 5; k++) { const long = 1.6 + random() * 3.4, a = (random() - .5) * 1.3, c = (random() - .5) * 1.3; out.push(piece(pipe(.09, long, .07, 5), '#3a2a22', place(x + (random() - .5) * bay, n * step + long * .4, z + (random() - .5) * bay), [a, 0, c])); }
        }
        for (let a = 0; a < 4; a++) for (let c = 0; c < 4; c++) {
            const near = [[a - 1, c - 1], [a, c - 1], [a - 1, c], [a, c]].filter(([p, q]) => p >= 0 && p < 3 && q >= 0 && q < 3).map(([p, q]) => up[q * 3 + p]), tall = Math.max(...near) * step + random() * step * .6;
            const x = (a - 1.5) * bay, z = (c - 1.5) * bay;
            out.push(piece(new BoxGeometry(.85, tall, .85), SLAB[(a + c) % 4], place(x, tall / 2, z), [0, 0, -lean]));
        }
        // the lift shaft stands longest
        const core = (Math.max(...up) + 1) * step; box(bay * .6, core, bay * .5, place(0, core / 2, 0), '#4f4943', [0, 0, -lean]);
        // the rest lies round its feet
        for (let k = 0; k < 34; k++) { const a = random() * 6.3, r = wide * (.55 + random() * .55), s = .8 + random() * 3.4; box(s, .4 + random() * 1.3, s * (.4 + random() * .7), [cx + Math.sin(a) * r, .3 + random() * 1.5 * Math.max(0, 1.1 - r / wide), cz + Math.cos(a) * r], SLAB[k % 4], [(random() - .5) * 1.1, random() * 3, (random() - .5) * 1.1]); }
    }
    return join(out);
}
