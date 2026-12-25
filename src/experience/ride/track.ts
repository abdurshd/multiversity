/* The lie of the land on a ride. A road runs along +z and swings to either side; hills, banks and rivers are laid round it.
   Everything is in metres and grows from a seed, so that the rider, the ground and the scenery always agree. No drawing here. */

/** Smooth noise between -1 and 1. */
function noise(seed: number) {
    const roll = (x: number, z: number) => {
        let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1274126177) | 0;
        h = Math.imul(h ^ h >>> 13, 1274126177);
        return ((h ^ h >>> 16) >>> 0) / 2147483648 - 1;
    };
    return (x: number, z: number) => {
        const i = Math.floor(x), j = Math.floor(z), s = x - i, t = z - j, u = s * s * s * (s * (s * 6 - 15) + 10), v = t * t * t * (t * (t * 6 - 15) + 10);
        const a = roll(i, j), b = roll(i + 1, j), c = roll(i, j + 1), d = roll(i + 1, j + 1);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
}

export type Relief = (x: number, z: number, off: number) => number;
export type Rough = (x: number, z: number, octaves: number, gain?: number) => number;

export const smooth = (x: number, a: number, b: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A seeded series of numbers from 0 to 1. */
export function dice(seed: number) {
    let s = seed % 2147483647 || 1;
    return () => { s = s * 16807 % 2147483647; return s / 2147483647; };
}

/** A river or a dry bed that crosses the road at `z`. */
export interface Crossing {
    z: number;
    wide: number;
    /** Depth of the bed below the road on its banks. */
    deep: number;
    /** How far it runs along the road for every metre aside. */
    skew: number;
}

export interface Lay {
    seed: number;
    /** Metres from the start to the goal, measured along +z. */
    long: number;
    /** Half the width of the road. */
    half: number;
    /** Swings of the road: reach, wave length and phase. */
    bends: readonly (readonly [number, number, number])[];
    /** Its rise and fall, in the same way. */
    waves: readonly (readonly [number, number, number])[];
    /** The country beside it, as height above the road. */
    relief: (rough: Rough) => Relief;
    /** Metres of verge between the road and the country. */
    verge: number;
    crossings?: readonly Crossing[];
    /** Height of the way itself: a sea bed that rises to a beach, or the path an aircraft should follow. */
    fall?: (z: number) => number;
    /** The ground, where it has nothing to do with the way above it. */
    land?: (x: number, z: number, rough: Rough) => number;
    /** Metres before the goal from which the way is straight, if more than the usual hundred and twenty. */
    straight?: number;
}

export interface Track {
    lay: Lay;
    long: number;
    half: number;
    /** Where the middle of the road is, how it turns (x per z) and how high it lies. */
    x: (z: number) => number;
    turn: (z: number) => number;
    y: (z: number) => number;
    /** Metres to the left (+x side) of the middle, square to the road. */
    off: (x: number, z: number) => number;
    ground: (x: number, z: number) => number;
    /** 1 on the ice of a crossing, falling to 0 on its banks. */
    bed: (x: number, z: number) => number;
    rough: Rough;
}

const STEP = 2, BEFORE = 160, AFTER = 420;

export function layTrack(lay: Lay): Track {
    const { long, half } = lay, field = noise(lay.seed);
    const rough: Rough = (x, z, octaves, gain = .5) => {
        let sum = 0, size = 1, all = 0;
        for (let i = 0; i < octaves; i++) {
            sum += field(x + i * 17.3, z - i * 9.1) * size;
            all += size;
            size *= gain;
            x *= 2.03;
            z *= 2.03;
        }
        return sum / all;
    };
    // the first metres and the last stretch run straight
    const last = lay.straight ?? 20, calm = (z: number) => smooth(z, 10, 95) * (1 - smooth(z, long - last - 100, long - last));
    const count = Math.ceil((BEFORE + long + AFTER) / STEP) + 1;
    const xs = new Float32Array(count), ys = new Float32Array(count);
    for (let i = 0; i < count; i++) {
        const z = i * STEP - BEFORE, k = calm(z);
        // slopes are added up, so that the calm stretches stay straight wherever the road has got to
        let slope = 0, y = 0;
        for (const [reach, wave, phase] of lay.bends) slope += reach / wave * Math.cos(z / wave + phase);
        for (const [reach, wave, phase] of lay.waves) y += reach * Math.sin(z / wave + phase);
        xs[i] = (i ? xs[i - 1] : 0) + slope * k * STEP;
        ys[i] = y * (.25 + .75 * k) + (lay.fall?.(z) ?? 0);
    }
    const zero = xs[Math.round(BEFORE / STEP)];
    for (let i = 0; i < count; i++) xs[i] -= zero;
    const read = (table: Float32Array, z: number) => {
        const u = Math.min(count - 1.001, Math.max(0, (z + BEFORE) / STEP)), i = Math.floor(u);
        // four points, so that the slope never jumps
        const a = table[Math.max(0, i - 1)], b = table[i], c = table[i + 1], d = table[Math.min(count - 1, i + 2)], t = u - i;
        return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    };
    const x = (z: number) => read(xs, z), turn = (z: number) => (x(z + .5) - x(z - .5));
    const off = (px: number, z: number) => (px - x(z)) / Math.sqrt(1 + turn(z) ** 2);
    const crossings = lay.crossings ?? [];
    /** Metres from the middle of the nearest crossing, as a share of half its width. */
    const wet = (px: number, z: number) => {
        let best = 9, deep = 0;
        for (const c of crossings) {
            const aside = px - x(c.z), line = c.z + aside * c.skew + Math.sin(aside / 34) * 9 * smooth(Math.abs(aside), 8, 40);
            const d = Math.abs(z - line) / (c.wide / 2 + smooth(Math.abs(aside), 20, 140) * 10);
            if (d < best) { best = d; deep = c.deep; }
        }
        return [best, deep] as const;
    };
    const dip = (px: number, z: number) => {
        if (!crossings.length) return 0;
        const [d, deep] = wet(px, z);
        return deep * (1 - smooth(d, .92, 1.7));
    };
    const y = (z: number) => read(ys, z) - dip(x(z), z);
    const relief = lay.relief(rough);
    const ground = (px: number, z: number) => {
        if (lay.land) return lay.land(px, z, rough);
        const d = off(px, z), a = Math.abs(d), bank = smooth(a, half + .4, half + lay.verge), base = read(ys, z) * (lay.fall ? 1 : 1 - smooth(a, 60, 320)), low = dip(px, z);
        if (!bank) return base - low;
        const land = relief(px, z, d);
        // a bed is cut level through the hills
        return base + (low ? mix(land, 0, low / (crossings[0]?.deep ?? 1)) - low : land) * bank - low * (1 - bank);
    };
    const bed = (px: number, z: number) => crossings.length ? 1 - smooth(wet(px, z)[0], .9, 1.02) : 0;
    return { lay, long, half, x, turn, y, off, ground, bed, rough };
}
