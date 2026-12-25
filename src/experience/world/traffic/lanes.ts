/* Which way the traffic takes. A lane is a smooth line through a few points, cut into short equal steps once,
   so that finding a place on it costs nothing while it is driven. */
import { CatmullRomCurve3, Vector3 } from 'three';
import type { FieldPoint } from '../../types';
import type { CraftId } from './fleet';

export interface Lane {
    path: FieldPoint[];
    /** Back to the beginning. Otherwise the ends lie out of sight and whoever leaves at one end comes in again at the other. */
    loop?: boolean;
    /** Up and down the same line, for a car with a driver's stand at either end. */
    shuttle?: boolean;
    /** Who drives here, one behind the other. */
    craft: readonly CraftId[];
    /** Faster or slower than usual. */
    haste?: number;
    /** Where the first one starts, from 0 to 1. */
    from?: number;
    /** A halt at this part of the way, for so many seconds. */
    halt?: readonly [number, number];
}

export interface Way { long: number; step: number; n: number; loop: boolean; at: Float32Array }

export function layWay({ path, loop = false }: Lane, metre: number): Way {
    const curve = new CatmullRomCurve3(path.map(([x, z]) => new Vector3(x, 0, z)), loop, 'centripetal');
    curve.arcLengthDivisions = 60 * path.length;
    const long = curve.getLength(), n = Math.max(4, Math.ceil(long / (metre * .4))), at = new Float32Array((n + 1) * 2), p = new Vector3();
    for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, p); at[i * 2] = p.x; at[i * 2 + 1] = p.z; }
    return { long, step: long / n, n, loop, at };
}

/** The point `s` units along the way, written into `out`; beyond the ends of an open way it runs straight on. */
export function along(way: Way, s: number, out: { x: number; z: number }) {
    const { at, n, step, loop, long } = way;
    const q = loop ? ((s % long) + long) % long : s, f = q / step, i = Math.max(0, Math.min(n - 1, Math.floor(f))), k = f - i, a = i * 2;
    out.x = at[a] + (at[a + 2] - at[a]) * k;
    out.z = at[a + 1] + (at[a + 3] - at[a + 1]) * k;
    return out;
}
