/* Three nights: over the Liteiny bridge to Smolny, through the camp at Yorktown, across the hall in Munich. In metres, the way ahead is towards -z. */
import type { SneakId } from '../types';
import type { Block, Pool } from './watch';
import type { Course } from './night';

const N = Math.PI, W = -Math.PI / 2, E = Math.PI / 2;
const wall = (x0: number, x1: number, z0: number, z1: number, h = 9): Block => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: Math.abs(x1 - x0), d: Math.abs(z1 - z0), h });

// ─── Petrograd, the night of 24 October 1917 by the old calendar ───────────
/** The bridge ends where the street begins. */
export const BRIDGE_END = -44, STREET_END = -101, KERB = 6.2;
/** Yards between the houses: [side, from, to]. Nobody has lit a lamp in them. */
export const YARDS = [[-1, -57.4, -60.8], [1, -69.4, -72.8], [-1, -83.2, -86.6]] as const;
const FRONTS: Block[] = [-1, 1].flatMap(s => {
    const gaps = YARDS.filter(y => y[0] === s), out: Block[] = [];
    let from = BRIDGE_END - 3.4;
    for (const [, a, b] of gaps) { out.push(wall(s * KERB, s * 12, from, a)); from = b; }
    out.push(wall(s * KERB, s * 12, from, STREET_END - 1));
    return out;
});
export const TRAM = { at: [1.7, -13.5], long: 8.6, wide: 2.2 } as const;
export const WAGON = [-3.9, -24.4, .12] as const, BALES = [3.9, -29.6, -.1] as const, LORRY = [3.5, -58.6, 0] as const, PILLAR = [-3.7, -73.6] as const;
export const STACKS = [[-3.7, -66, 4.4, .05], [3.5, -80.4, 4.2, -.06], [-3.4, -92.6, 4, .1]] as const;
export const BRAZIER = [4.6, -40.4] as const;
/** Lamps that burn that night, on the bridge and in the street. */
export const BURNING = [[-6.7, -8.6], [6.7, -21.4], [-6.7, -34.2], [5.5, -50.4], [-5.5, -78.4], [5.5, -90.4]] as const;
const petrograd: Course = {
    metre: 2, start: [-5.4, 4.2], face: N,
    ground: {
        bounds: [-9.4, 9.4, -103.5, 5.6],
        blocks: [
            wall(-9.6, -7.15, 6, BRIDGE_END, 1.1), wall(7.15, 9.6, 6, BRIDGE_END, 1.1), wall(-9.6, -7.15, BRIDGE_END, BRIDGE_END - 3.4, 1.1), wall(7.15, 9.6, BRIDGE_END, BRIDGE_END - 3.4, 1.1), ...FRONTS,
            { x: TRAM.at[0], z: TRAM.at[1], w: TRAM.wide, d: TRAM.long, h: 3 }, { x: WAGON[0], z: WAGON[1], w: 1.9, d: 3.8, turn: WAGON[2], h: 1.65 }, { x: BALES[0], z: BALES[1], w: 3.6, d: 1, turn: BALES[2], h: 1.2 },
            { x: BRAZIER[0], z: BRAZIER[1], w: .8, d: .8, h: .8 }, { x: -3.6, z: -41.6, w: 2.8, d: .7, h: 1.2 },
            { x: LORRY[0], z: LORRY[1], w: 2, d: 5.6, h: 1.9 }, { x: PILLAR[0], z: PILLAR[1], w: 1.3, d: 1.3, h: 3.2 },
            ...STACKS.map(([x, z, w, turn]): Block => ({ x, z, w, d: 1.15, turn, h: 1.3 })),
        ],
        pools: [...BURNING.map(([x, z]): Pool => ({ x: x * .88, z, r: 2.7 })), { x: BRAZIER[0], z: BRAZIER[1], r: 3.7 }],
    },
    rounds: [
        // round the tram that was left standing on the bridge
        { id: 'bridge', light: 'lantern', pace: 1.25, stops: [{ at: [-3.2, -35.4], wait: 2.5, face: N, sweep: .5 }, { at: [-1.6, -28] }, { at: [-1.6, -20] }, { at: [-3, -6.2], wait: 3.2, face: 0, sweep: .7 }, { at: [4.9, -6.2] }, { at: [4.9, -26.6] }, { at: [1.2, -27.4] }] },
        { id: 'post', light: 'post', pace: 1, leash: 6, stops: [{ at: [2.9, -41.2], wait: 7, face: -.35, sweep: .5 }, { at: [2.7, -41.7], wait: 6.5, face: N + .2, sweep: .4 }] },
        // the two on horseback ride the length of the street
        { id: 'riders', light: 'rider', pace: 2.1, back: true, leash: 4, stops: [{ at: [.5, -95], wait: 4, face: 0 }, { at: [.2, -52], wait: 5, face: N }] },
        { id: 'street', light: 'lantern', pace: 1.2, back: true, stops: [{ at: [1, -88.6], wait: 3, face: W, sweep: .7 }, { at: [-.2, -76.4], wait: 2.5, face: E, sweep: .5 }, { at: [-.2, -70.2], wait: 3.5, face: E + .2, sweep: .8 }] },
    ],
    goals: [{ id: 'bridge-end', at: [-5, -46.4], reach: 2.2 }, { id: 'yard', at: [7.6, -71.1], reach: 1.7, calm: true }, { id: 'gate', at: [0, -100.4], reach: 3.4 }],
    corners: [[-5.4, 4.2, 1], [-5.7, -24.6, 1.6], [-5.6, -46.4, 2.2], [-7.7, -59.1, 1.6], [7.7, -71.1, 1.7], [-7.7, -84.9, 1.6]],
};

// ─── Yorktown, September 1781 ──────────────────────────────────────────────
/** The marquee stands with its front to +z: its middle, and half its size. */
export const MARQUEE = { z: -7.4, half: 3.5, deep: 2.2 } as const;
export const TENTS = [[-14.4, -3.4], [-14.8, -8.2], [-14.2, -13], [-19.6, -5.8], [-19.8, -10.6], [13.6, -1.2], [13.9, -5.8], [18.7, -3.4], [18.9, -8]] as const;
export const CART = [-8.6, 6.4, .35] as const, FORAGE = [-4.2, 9.2, .1] as const, HAY = [8.4, -10.6] as const, KEGS = [-8.6, -9.4] as const, BANK = [9.6, -24.6] as const, BUSHES = [[-6.4, -15.4, 2.2], [-1.4, -18.6, 1.8], [3.8, -14.6, 1.9]] as const;
export const WATCHFIRE = [2.4, 1.6] as const, PICKET = [7.6, -20.4] as const, EMBERS = [-13.8, 13.4] as const;
const yorktown: Course = {
    metre: 2.28, start: [-12.2, 14.6], face: N,
    ground: {
        bounds: [-22, 22, -29, 17],
        blocks: [
            // the back wall hangs loose in the middle
            wall(-3.5, -.75, -9.75, -9.6, 2.3), wall(.75, 3.5, -9.75, -9.6, 2.3), wall(-3.55, -3.4, -9.7, -5, 2.3), wall(3.4, 3.55, -9.7, -5, 2.3), { x: 0, z: -7.4, w: 2.6, d: 1, h: 1.1 },
            { x: CART[0], z: CART[1], w: 1.9, d: 4, turn: CART[2], h: 1.75 }, { x: FORAGE[0], z: FORAGE[1], w: 5, d: 1.5, turn: FORAGE[2], h: 1.15 }, { x: HAY[0], z: HAY[1], w: 3.4, d: 2.6, h: 2 }, { x: KEGS[0], z: KEGS[1], w: 2.4, d: 1.5, h: 1.3 },
            { x: BANK[0], z: BANK[1], w: 9, d: 2.4, h: 1.8 }, ...TENTS.map(([x, z]): Block => ({ x, z, w: 2.1, d: 2.9, h: 1.85 })), ...BUSHES.map(([x, z, r]): Block => ({ x, z, w: r * 1.5, d: r * 1.5, h: 1.25, soft: true })),
            { x: WATCHFIRE[0], z: WATCHFIRE[1], w: 1, d: 1, h: .4 }, { x: PICKET[0], z: PICKET[1], w: .9, d: .9, h: .4 },
        ],
        pools: [{ x: WATCHFIRE[0], z: WATCHFIRE[1], r: 4.3 }, { x: PICKET[0], z: PICKET[1], r: 3.3 }],
    },
    rounds: [
        { id: 'marquee', light: 'lantern', pace: 1.1, stops: [{ at: [-5.4, -3.2], wait: 3, face: 0, sweep: .5 }, { at: [-5.4, -11.8], wait: 1.4 }, { at: [5.2, -11.8], wait: 1.4 }, { at: [5.2, -3.2], wait: 3.4, face: .3, sweep: .6 }] },
        { id: 'fire', light: 'post', pace: 1, leash: 6, stops: [{ at: [1, 2.6], wait: 7, face: -1.2, sweep: .5 }, { at: [1.3, 2.9], wait: 5, face: 1.6, sweep: .5 }] },
        { id: 'waggons', light: 'lantern', pace: 1.15, back: true, stops: [{ at: [-10.8, 10.2], wait: 3, face: 2.6, sweep: .7 }, { at: [-10.9, 1.6] }, { at: [-6, .8], wait: 3.6, face: 1.9, sweep: .7 }] },
        { id: 'pickets', light: 'lantern', pace: 1.2, back: true, stops: [{ at: [4.8, -21.2], wait: 4, face: 1, sweep: .4 }, { at: [-11.6, -21.6], wait: 3, face: N, sweep: .8 }] },
    ],
    goals: [{ id: 'paper', at: [-10.2, 5.6], work: 1.5, noise: .6, reach: 1.7 }, { id: 'canvas', at: [0, -10.5], work: 1.4, noise: .8, reach: 1.2 }, { id: 'letter', at: [0, -8.45], work: 7.5, reach: .95 }, { id: 'creek', at: [-5.4, -27.4], reach: 2.6 }],
    corners: [[-12.2, 14.6, 1], [-8.4, -11.2, 1.7], [0, -8.5, .9], [-6.4, -15.4, 1.6]],
};

// ─── The Bürgerbräukeller, autumn 1939 ─────────────────────────────────────
const ROWS = [-3.6, -.4, 2.8, 6, 9.2, 12.4];
const keller: Course = {
    metre: 4.5, start: [10.4, 13.2], face: -2.7,
    ground: {
        bounds: [-11.5, 11.5, -12.4, 16.2],
        blocks: [
            ...ROWS.flatMap(z => [-6.6, 6.6].map((x): Block => ({ x, z, w: 6.7, d: .95, h: 1.3 }))), { x: 0, z: -6.2, w: 2.3, d: 1.3, h: 1.25 },
            ...[-9, -4.5, 0, 4.5, 9].map((x): Block => ({ x, z: -8.6, w: .8, d: .8, h: 4 })),
        ],
        pools: [],
    },
    rounds: [
        { id: 'watchman', light: 'torch', pace: 1.05, stops: [{ at: [0, 14.3], wait: 2.4, face: 0, sweep: .9 }, { at: [0, -4.8], wait: 3.4, face: N, sweep: .8 }, { at: [-10.6, -4.8], wait: 1.6, face: W }, { at: [-10.6, 14.3], wait: 2 }, { at: [10.6, 14.3], wait: 1.4 }, { at: [10.6, -4.8], wait: 2, face: E }, { at: [.2, -4.9] }] },
        { id: 'cellarman', light: 'lantern', pace: .95, back: true, leash: 5, stops: [{ at: [9.8, -11.2], wait: 8, face: E }, { at: [2.4, -11.3], wait: 1.5, face: N }, { at: [-9.4, -11.2], wait: 5, face: N, sweep: .4 }] },
    ],
    goals: [{ id: 'case', at: [-10.7, 7.6], work: 1.4, noise: .8, reach: 1.15 }, { id: 'bolt', at: [-10.9, -9.6], work: 1.8, noise: 1.6, reach: 1.2 }, { id: 'door', at: [-.9, -7.75], work: 4.5, noise: 2.2, reach: 1 }],
    corners: [[10.4, 13.2, 1], [-10.9, 7.6, 1.2], [-6.6, -1.9, 1.4], [-10.9, -9.6, 1.3]],
};

export const COURSES: Record<SneakId, Course> = { smolny: petrograd, marquee: yorktown, keller };
