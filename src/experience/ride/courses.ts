/* The ten ways: how the land lies, what one rides, and what is in the way. In metres and seconds; + is the left-hand side. */
import type { RideId } from '../types';
import { FIELD, SHORE, smoothly } from './craft';
import type { Going, Mount, Thing } from './drive';
import { dice, mix, smooth, type Lay } from './track';

export interface Course {
    lay: Lay;
    mount: Mount;
    /** How far the lens stands to one side, in radians, to look past something tall. */
    aside?: number;
    /** What pulls away more easily, for a run in which the lighter carriage was chosen. */
    lighter?: Mount;
    things: Thing[];
    /** Seconds within which one arrives early. */
    par: number;
    /** Scene units in a metre. */
    metre: number;
    /** The lens: metres behind, height, and how far ahead it looks. */
    boom: [back: number, up: number, ahead: number];
    /** How far from the middle of the way the lens may stand: houses are beyond it. */
    room?: number;
    /** Decides how one has arrived, where the clock does not. */
    judge?: (go: Going) => boolean;
}

/** Early, or well: the better of the two ways to arrive. */
export const arrivesWell = (course: Course, go: Going) => course.judge ? course.judge(go) : go.time <= course.par;

// ─── The frozen steppe before Otrar, January 1405 ──────────────────────────
const HORSE: Mount = { top: 13.2, cruise: 8.4, slow: 3.6, gain: .75, brake: 1.7, turn: 1.3, grip: 6.5, half: .5, reach: 1.15, wild: .66, gravity: 9.8, lean: .34 };

/** Camels of the caravan, nose to tail, coming towards the rider. */
export const CAMELS = Array.from({ length: 8 }, (_, i): Thing => ({ id: `camel-${i}`, z: 286 + i * 4.6, off: 1.5 + (i % 3) * .16, radius: .62, long: 1.2, pace: -.92, blow: 'shy', loss: .55 }));

const steppe: Course = {
    metre: 1.5, par: 74, boom: [5.4, 2.75, 8], mount: HORSE,
    lay: {
        seed: 1405, long: 800, half: 3.1, verge: 9,
        bends: [[30, 62, .4], [15, 33, 1.9], [5, 15, .7]], waves: [[2.4, 71, 0], [.7, 23, 1.1]],
        crossings: [{ z: 176, wide: 30, deep: 1.5, skew: .22 }, { z: 474, wide: 42, deep: 1.7, skew: -.3 }],
        relief: rough => (x, z, off) => {
            const a = Math.abs(off), far = smooth(a, 60, 420);
            // long drifts with a steep lee side, then low hills
            const drift = Math.abs(rough(x / 26, z / 60, 2)) * 1.5 * smooth(a, 5, 26);
            return .35 * smooth(a, 4, 9) + drift + rough(x / 85, z / 85, 3) * 3.4 * smooth(a, 12, 70) + (rough(x / 210, z / 210, 3) * 26 + 13) * far;
        },
    },
    things: [
        ...CAMELS,
        // thin ice, dark under the snow
        { id: 'ice-0', z: 168, off: -2.4, radius: 2.1, blow: 'ice', loss: .5, soft: true }, { id: 'ice-1', z: 177, off: 3.6, radius: 2.3, blow: 'ice', loss: .5, soft: true }, { id: 'ice-2', z: 185, off: -4.9, radius: 1.9, blow: 'ice', loss: .5, soft: true },
        { id: 'ice-3', z: 461, off: 1.9, radius: 2.4, blow: 'ice', loss: .5, soft: true }, { id: 'ice-4', z: 470, off: -4.4, radius: 2.2, blow: 'ice', loss: .5, soft: true }, { id: 'ice-5', z: 479, off: -1.4, radius: 2.1, blow: 'ice', loss: .5, soft: true }, { id: 'ice-6', z: 487, off: 3.6, radius: 2.5, blow: 'ice', loss: .5, soft: true },
        // snow blown across the way
        { id: 'drift-0', z: 74, off: -2.6, radius: 1.9, blow: 'drift', loss: .34, soft: true }, { id: 'drift-1', z: 116, off: 2.7, radius: 2.1, blow: 'drift', loss: .34, soft: true }, { id: 'drift-2', z: 232, off: -2.2, radius: 2.1, blow: 'drift', loss: .34, soft: true },
        { id: 'drift-3', z: 398, off: 2.4, radius: 2.2, blow: 'drift', loss: .34, soft: true }, { id: 'drift-4', z: 560, off: -2.7, radius: 2.1, blow: 'drift', loss: .34, soft: true }, { id: 'drift-5', z: 688, off: 2.2, radius: 2.1, blow: 'drift', loss: .34, soft: true },
        // reeds that have grown into the way
        { id: 'reeds-0', z: 146, off: 3.8, radius: 1.8, blow: 'reeds', loss: .3, soft: true }, { id: 'reeds-1', z: 206, off: -3.6, radius: 2, blow: 'reeds', loss: .3, soft: true }, { id: 'reeds-2', z: 436, off: -3.4, radius: 1.9, blow: 'reeds', loss: .3, soft: true }, { id: 'reeds-3', z: 508, off: 3.5, radius: 2, blow: 'reeds', loss: .3, soft: true },
        { id: 'stone-0', z: 372, off: -1.7, radius: .75, blow: 'stone', loss: .6 }, { id: 'stone-1', z: 543, off: 1.5, radius: .7, blow: 'stone', loss: .6 }, { id: 'stone-2', z: 724, off: -1.5, radius: .7, blow: 'stone', loss: .6 },
        // a grain cart that has lost a wheel, and what fell from it
        { id: 'cart', z: 622, off: -1.5, radius: 1.1, long: 1.1, blow: 'cart', loss: .7 }, { id: 'sacks', z: 634, off: 1.9, radius: .6, blow: 'shy', loss: .35 },
    ],
};

// ─── The road from Paris to the Ourcq, 6 September 1914 ────────────────────
const CAB: Mount = { top: 13.6, cruise: 9.2, slow: 4, gain: .42, brake: 1.5, turn: .92, grip: 3.6, half: .82, reach: 1.75, wild: .52, gravity: 9.8, lean: -.07 };

/** Swerves round the fallen poplar and through the barrier. */
const WEAVE = [[640, .95], [706, 2.5], [728, -.5]] as const;
/** The cabs in front; they leave the column and stand in the village street in the end. */
export const COLUMN = [26, 47, 71, 100, 134, 171, 214, 262].map((z, i): Thing => ({ id: `cab-${i}`, z, off: -1.35 + (i % 2) * .14, radius: .84, long: 1.5, pace: 8.7 + (i % 3) * .12, until: 902 + i * 6.4, weave: WEAVE, blow: 'cart', loss: .5 }));
/** Empty cabs on their way back for more men. */
export const RETURNING = [330, 520, 940, 1300, 1420].map((z, i): Thing => ({ id: `back-${i}`, z, off: 2.1, radius: .84, long: 1.5, pace: -7.6, blow: 'cart', loss: .62 }));
export const MARCHERS = [196, 560].map((z, i): Thing => ({ id: `march-${i}`, z, off: -4.5, radius: 1.05, long: 10, pace: 1.25, blow: 'shy', loss: .45 }));
export const CARTS = [318, 338, 592].map((z, i): Thing => ({ id: `cart-${i}`, z, off: 2.6, radius: 1, long: 3, pace: -.85, blow: 'cart', loss: .62 }));

const marne: Course = {
    metre: 1.5, par: 80, boom: [7.2, 4, 11.5], room: 7, mount: CAB,
    lay: {
        seed: 1914, long: 880, half: 3.7, verge: 5.5,
        bends: [[34, 88, 1.1], [14, 41, .2], [4, 19, 2.2]], waves: [[2.8, 96, .6], [.8, 31, 2]],
        relief: rough => (x, z, off) => {
            const a = Math.abs(off);
            const ditch = -.62 * smooth(a, 4.6, 5.8) * (1 - smooth(a, 6.4, 8));
            return ditch + .18 * smooth(a, 7, 9) + rough(x / 95, z / 95, 3) * 3.2 * smooth(a, 14, 90) + rough(x / 7, z / 7, 2) * .1 * smooth(a, 8, 12) + (rough(x / 260, z / 260, 2) * 16 + 6) * smooth(a, 90, 420);
        },
    },
    things: [
        ...COLUMN, ...RETURNING, ...MARCHERS, ...CARTS,
        { id: 'broken', z: 408, off: -3.7, radius: .9, long: 1.5, blow: 'cart', loss: .6 },
        { id: 'wagon', z: 440, off: -2.3, radius: 1, long: 3.4, pace: 1.3, blow: 'cart', loss: .6 },
        { id: 'poplar', z: 640, off: -3.1, radius: 1.6, blow: 'stone', loss: .6 },
        // the sentries' barrier, open first on the left and then on the right
        { id: 'post-0', z: 706, off: -2.6, radius: .9, blow: 'cart', loss: .5 }, { id: 'post-1', z: 728, off: 2.6, radius: .9, blow: 'cart', loss: .5 },
    ],
};

// ─── From Olympus Station to the mass driver, 2150 ─────────────────────────
const ROVER: Mount = { top: 17.5, cruise: 11.5, slow: 5, gain: .5, brake: 1.1, turn: 1.02, grip: 2.3, half: 1.6, reach: 2.1, wild: .74, gravity: 3.7, lean: -.1 };

const boulders = (() => {
    const random = dice(2150), out: Thing[] = [];
    for (let z = 96; z < 1090; z += 26 + random() * 24) {
        const side = random() < .5 ? -1 : 1, near = random();
        out.push({ id: `rock-${out.length}`, z, off: side * (near < .62 ? .8 + random() * 2.6 : 4 + random() * 3), radius: .7 + random() * .75, blow: 'stone', loss: .55 });
    }
    return out;
})();
export const DEVILS = [{ id: 'devil-0', z: 330, off: -30 }, { id: 'devil-1', z: 640, off: 34 }, { id: 'devil-2', z: 890, off: -36 }];

const mars: Course = {
    metre: 1.5, par: 84, boom: [8.6, 3.9, 10], mount: ROVER,
    lay: {
        seed: 77, long: 1140, half: 5.4, verge: 9,
        bends: [[36, 80, 2], [17, 44, .5], [6, 21, 1.2]], waves: [[3.4, 74, .3], [1.5, 19, .4], [.8, 11, 1]],
        relief: rough => (x, z, off) => {
            const a = Math.abs(off), t = rough(x / 150 + 7, z / 150, 3) + smooth(a, 90, 330) * .34, mesa = smooth(t, .1, .22) * 24 + smooth(t, .27, .36) * 20 + smooth(t, .42, .5) * 17;
            return rough(x / 30, z / 30, 3) * 2.2 * smooth(a, 7, 30) + rough(x / 6, z / 6, 2) * .28 * smooth(a, 7, 12) + mesa * smooth(a, 34, 84);
        },
    },
    things: [
        ...boulders.filter(({ z }) => Math.abs(z - 470) > 22 && Math.abs(z - 780) > 20),
        { id: 'hauler', z: 420, off: -2.4, radius: 1.5, long: 4.6, pace: 3.4, until: 1200, blow: 'cart', loss: .55 },
        { id: 'crate-0', z: 776, off: 1.6, radius: .95, blow: 'cart', loss: .45 }, { id: 'crate-1', z: 784, off: -2.6, radius: .95, blow: 'cart', loss: .45 }, { id: 'crate-2', z: 791, off: 3.8, radius: .95, blow: 'cart', loss: .45 },
    ],
};

// ─── Down the corridor to Tempelhof, October 1948 ──────────────────────────
const SKYMASTER: Mount = { top: 54, cruise: 47, slow: 42, gain: .3, brake: .24, turn: .24, grip: 1.5, half: 9, reach: 6, wild: 1, gravity: 9.8, lean: 1, craft: 'plane' };

/** Dark towers of cloud in the corridor. */
export const CELLS = [[250, 6, 30], [430, -34, 34], [560, 30, 30], [720, -8, 28], [905, 36, 34], [1040, -30, 32], [1210, 10, 28]].map(([z, off, radius], i): Thing => ({ id: `cell-${i}`, z, off, radius, blow: 'gust', loss: .1, soft: true }));

const airlift: Course = {
    metre: 1, par: 100, boom: [36, 8.5, 60], mount: SKYMASTER, judge: smoothly,
    lay: {
        seed: 1948, long: 3560, half: 60, verge: 40, straight: 1650,
        bends: [[60, 330, .4], [26, 170, 2]], waves: [],
        fall: z => z < FIELD.sill ? 6 + 206 * (1 - smooth(z, 1000, 1240) * .06) * (1 - mix(smooth(z, 1040, FIELD.sill), Math.min(1, Math.max(0, (z - 1040) / (FIELD.sill - 1040))), .7)) : Math.max(0, 6 - (z - FIELD.sill) * .06),
        relief: () => () => 0,
        // low hills and woods, then the flat city; only the hill of rubble by the fence stands out
        land: (x, z, rough) => rough(x / 420, z / 420, 3) * 16 * (1 - smooth(z, 1300, 1600)),
    },
    things: CELLS,
};

// ─── The run in to Omaha Beach, 6 June 1944 ────────────────────────────────
const LANDING_CRAFT: Mount = { top: 8.4, cruise: 6.4, slow: 4.4, gain: .42, brake: .5, turn: .5, grip: 1.05, half: 1.65, reach: 4.4, wild: .8, gravity: 9.8, lean: .05, craft: 'boat' };

/** Boats of the same wave, to both sides and in front. */
export const WAVE = ([[34, 19, 6.5, 606], [58, -17, 6.7, 609], [16, 41, 6.3, 604], [30, -44, 6.6, 608], [84, 48, 6.6, 610], [96, -58, 6.4, 605], [66, 78, 6.2, 603], [122, 24, 6.9, 611]] as const).map(([z, off, pace, until], i): Thing => ({ id: `boat-${i}`, z, off, radius: 1.7, long: 3.6, pace, until, blow: 'cart', loss: .4 }));
/** Shells that fall into the water ahead of the bow. */
export const SHELLS = ([[112, 4], [151, -7], [206, 1.5], [248, 8], [281, -4], [322, 5], [352, -8], [394, 0], [431, 7], [470, -5], [522, 6]] as const).map(([z, off], i): Thing => ({ id: `shell-${i}`, z, off, radius: 2, blow: 'wave', loss: .3, soft: true }));
/** Steel and timber below the tide mark, with a gap in every row. */
export const STEEL = ([[466, -7.5], [466, 9.5], [488, -.5], [488, -13]] as const).map(([z, off], i): Thing => ({ id: `gate-${i}`, z, off, radius: 1.5, blow: 'cart', loss: .5 }));
export const STAKES = ([[503, 7], [505, -7.5], [521, -2.6], [523, 12], [536, 4.4], [538, -9.4], [553, -3], [555, 8.6]] as const).map(([z, off], i): Thing => ({ id: `stake-${i}`, z, off, radius: .8, blow: 'mine', loss: .6 }));
export const HOGS = ([[571, 5], [573, -6.6], [588, 9], [590, -10]] as const).map(([z, off], i): Thing => ({ id: `hog-${i}`, z, off, radius: 1.1, blow: 'stone', loss: .45 }));
export const WRECKS = ([[372, 9.5], [441, -9]] as const).map(([z, off], i): Thing => ({ id: `wreck-${i}`, z, off, radius: 1.9, long: 1.6, blow: 'cart', loss: .5 }));

const omaha: Course = {
    metre: 1.5, par: 92, boom: [8.8, 6.1, 13], mount: LANDING_CRAFT,
    lay: {
        seed: 606, long: 600, half: 13, verge: 70,
        bends: [[13, 74, .8]], waves: [],
        // the sea bed, the wide flat sand of low water, a bank of shingle and a way up between the bluffs
        fall: z => {
            const d = z - 600 - SHORE;
            return d < 0 ? Math.max(-7, d * .02 - Math.max(0, -d - 40) * .02) - smooth(-d, 0, 9) * .42 : Math.min(d, 118) * .022 + smooth(d, 96, 104) * 1.5 - smooth(d, 108, 116) * .7 + Math.max(0, d - 130) * .09;
        },
        relief: rough => (x, z) => {
            const d = z - 600 - SHORE, foot = 134 + rough(x / 60, 3, 2) * 16;
            return d < 60 ? 0 : smooth(d, foot, foot + 74) * (27 + rough(x / 90, z / 90, 3) * 14) - Math.max(0, d - 130) * .09 * smooth(d, 130, 180) + rough(x / 11, z / 11, 2) * 1.2 * smooth(d, foot, foot + 20);
        },
    },
    things: [...WAVE, ...SHELLS, ...WRECKS, ...STEEL, ...STAKES, ...HOGS],
};

// ─── The drowned city before the sea gate of Lagos, 2100 ───────────────────
const LAUNCH: Mount = { top: 10.4, cruise: 7.4, slow: 4.8, gain: .5, brake: .6, turn: .62, grip: 1.3, half: 1.65, reach: 4.4, wild: .8, gravity: 9.8, lean: .05, craft: 'boat' };

/** Houses that stand in the water along the old street: how far along, how far from the middle, which of the four kinds. */
export const HOUSES = Array.from({ length: 50 }, (_, i) => ({ z: 6 + Math.floor(i / 2) * 26 + (i % 2) * 11, off: (i % 2 ? -1 : 1) * (25 + (i * 7 % 5)), kind: (i * 5 + Math.floor(i / 7)) % 4 })).filter(({ z }) => Math.abs(z - 380) > 20 && z < 660);
export const POSTS = ([[52, 5.4], [104, -6.6], [152, 4.2], [452, 8.4], [574, -8]] as const).map(([z, off], i): Thing => ({ id: `post-${i}`, z, off, radius: .6, blow: 'stone', loss: .45 }));
export const BUSES = ([[204, -5.6], [223, 6.4], [243, -1.2]] as const).map(([z, off], i): Thing => ({ id: `bus-${i}`, z, off, radius: 1.5, long: 4, blow: 'cart', loss: .5 }));
/** Water hyacinth, thick enough to walk on for a bird. */
export const MATS = ([[78, -4], [128, 6.5], [176, -1.5], [268, 5], [304, -6], [338, 2], [424, -5.4], [476, 5.6], [536, -1.6], [604, 6], [646, -6]] as const).map(([z, off], i): Thing => ({ id: `mat-${i}`, z, off, radius: 2.7, blow: 'reeds', loss: .3, soft: true }));
/** The bridge has lost its middle; its piers still stand, and one piece of the road leans in the gap. */
export const CAUSEWAY = { z: 380, gap: 13 };
export const RUINS = ([[380, 14.6, 1.7], [380, -14.6, 1.7], [373, 8.6, 2.2], [294, 10.4, 2]] as const).map(([z, off, radius], i): Thing => ({ id: `ruin-${i}`, z, off, radius, blow: 'stone', loss: .55 }));
export const CRATES = ([[402, 3.2], [506, 3.6], [560, 5], [622, .8]] as const).map(([z, off], i): Thing => ({ id: `crate-${i}`, z, off, radius: .8, blow: 'cart', loss: .35 }));
/** Canoes that make for the gate as well, and are slower. */
export const CANOES = ([[284, -7.4], [302, 6.8], [334, -4.4], [356, 8.2], [374, 2.6]] as const).map(([z, off], i): Thing => ({ id: `canoe-${i}`, z, off, radius: .8, long: 2.6, pace: 3 + i * .1, until: 676 + i * 3, blow: 'cart', loss: .4 }));

const lagoon: Course = {
    metre: 1.5, par: 84, boom: [8.8, 5.4, 13], mount: LAUNCH,
    lay: { seed: 2100, long: 700, half: 11.5, verge: 60, bends: [[16, 110, .8], [7, 47, 2]], waves: [], fall: () => -7, relief: () => () => 0 },
    things: [...HOUSES.map(({ z, off }, i): Thing => ({ id: `house-${i}`, z, off, radius: 7, long: 2, blow: 'stone', loss: .5 })), ...POSTS, ...BUSES, ...MATS, ...RUINS, ...CRATES, ...CANOES],
};

// ─── The road to the frontier, 21 June 1791 ────────────────────────────────
/** Six horses and a coach as heavy as a house. The middle lies at the swingle bars: the leaders go nine metres in front of it. */
const BERLINE: Mount = { top: 11.4, cruise: 7.7, slow: 3.6, gain: .4, brake: 1.2, turn: .82, grip: 4.4, half: .95, reach: 6, wild: .56, gravity: 9.8, lean: -.06 };
/** A light post-chaise with four horses. */
const CHAISE: Mount = { ...BERLINE, top: 12.8, cruise: 8.3, gain: .6, turn: 1, half: .8 };

/** Hay and corn on their way home, coming towards the coach; the last one stands with a broken wheel. */
export const HARVEST = ([[214, 1.95, -1.15], [236, 2.05, -1.15], [468, 1.9, -1.05]] as const).map(([z, off, pace], i): Thing => ({ id: `hay-${i}`, z, off, radius: 1, long: 3, pace, blow: 'cart', loss: .6 }));
export const FLOCK: Thing = { id: 'flock', z: 292, off: -2.3, radius: 1.5, long: 6, pace: .75, blow: 'shy', loss: .42 };
export const REAPERS: Thing = { id: 'reapers', z: 118, off: -3.6, radius: .8, long: 5, pace: 1.1, blow: 'shy', loss: .42 };
export const FORD = 372;

const champagne: Course = {
    metre: 1.5, par: 72, boom: [13.2, 7.1, 15], aside: -.17, room: 7.4, mount: BERLINE, lighter: CHAISE,
    lay: {
        seed: 1791, long: 640, half: 3.7, verge: 6,
        bends: [[34, 86, 1.6], [13, 39, .4], [4, 17, 2]], waves: [[4.2, 92, .2], [1, 33, 1]],
        crossings: [{ z: FORD, wide: 13, deep: .95, skew: .16 }],
        relief: rough => (x, z, off) => {
            const a = Math.abs(off);
            const ditch = -.4 * smooth(a, 4.8, 5.8) * (1 - smooth(a, 6.6, 8.2));
            // long bare downs of chalk; the ridge with the mill lies on the left
            return ditch + .16 * smooth(a, 7, 9) + rough(x / 110, z / 110, 3) * 5.5 * smooth(a, 14, 90) + rough(x / 7, z / 7, 2) * .08 * smooth(a, 8, 12) + (rough(x / 240, z / 240, 2) * 17 + 7) * smooth(a, 80, 380)
                + 13 * smooth(off, 22, 62) * (1 - smooth(off, 110, 220)) * Math.exp(-(((z - 440) / 105) ** 2));
        },
    },
    things: [
        ...HARVEST, FLOCK, REAPERS,
        { id: 'water', z: FORD, off: 0, radius: 5, long: .5, blow: 'reeds', loss: .3, soft: true },
        { id: 'stone-0', z: 84, off: -1.9, radius: .55, blow: 'stone', loss: .5 }, { id: 'stone-1', z: 166, off: 1.3, radius: .5, blow: 'stone', loss: .5 }, { id: 'stone-2', z: 418, off: -1.2, radius: .55, blow: 'stone', loss: .5 },
        { id: 'broken', z: 520, off: -2.3, radius: 1.1, long: 2, blow: 'cart', loss: .62 }, { id: 'spilt', z: 533, off: -.6, radius: .6, blow: 'shy', loss: .3 },
        { id: 'rut-0', z: 262, off: 1.6, radius: 1.2, blow: 'drift', loss: .3, soft: true }, { id: 'rut-1', z: 446, off: -2, radius: 1.3, blow: 'drift', loss: .3, soft: true },
    ],
};

/** Charcoal burners and the last carters of the day. */
export const LATE_CARTS = ([[196, 1.95, -1.1], [402, 2, -1.1]] as const).map(([z, off, pace], i): Thing => ({ id: `cart-${i}`, z, off, radius: 1, long: 3, pace, blow: 'cart', loss: .6 }));
/** National Guards on their way to the bells. */
export const PATROLS = ([[340, -3.3, 1.3], [520, -3.1, 1.5]] as const).map(([z, off, pace], i): Thing => ({ id: `patrol-${i}`, z, off, radius: .9, long: 4.4, pace, blow: 'shy', loss: .45 }));
export const TIMBER = ([[92, -2.6], [148, 2.7], [470, -2.6]] as const).map(([z, off], i): Thing => ({ id: `timber-${i}`, z, off, radius: .95, long: 2.2, blow: 'cart', loss: .6 }));
/** Half a pole across the road, first on the right and then on the left. */
export const POLES = ([[286, -2.4], [304, 2.4]] as const).map(([z, off], i): Thing => ({ id: `pole-${i}`, z, off, radius: 1, blow: 'cart', loss: .55 }));
export const BRIDGE = 566;

const argonne: Course = {
    metre: 1.5, par: 75, boom: [13.2, 7.1, 15], aside: -.17, room: 7.4, mount: BERLINE, lighter: CHAISE,
    lay: {
        seed: 2106, long: 660, half: 3.5, verge: 5,
        bends: [[30, 70, .3], [15, 36, 1.8], [4, 15, .6]], waves: [[6.5, 84, 2.2], [1.2, 27, .5]],
        crossings: [{ z: BRIDGE, wide: 12, deep: .5, skew: -.1 }],
        relief: rough => (x, z, off) => {
            const a = Math.abs(off), wood = 1 - smooth(z, 250, 330);
            // a road cut through wooded hills, then the open valley of the Aire
            return -.3 * smooth(a, 4.4, 5.2) * (1 - smooth(a, 6, 7.4)) + smooth(a, 7, 40) * (3 + 13 * wood) * (.6 + rough(x / 60, z / 60, 3) * .8) + rough(x / 6, z / 6, 2) * .22 * smooth(a, 7, 11) + (rough(x / 200, z / 200, 2) * 14 + 12) * smooth(a, 70, 300);
        },
    },
    things: [
        ...LATE_CARTS, ...PATROLS, ...TIMBER, ...POLES,
        { id: 'branch', z: 238, off: 1.9, radius: 1.3, blow: 'stone', loss: .5 }, { id: 'stone-0', z: 122, off: .4, radius: .55, blow: 'stone', loss: .5 }, { id: 'stone-1', z: 434, off: -1.4, radius: .55, blow: 'stone', loss: .5 },
        { id: 'water', z: BRIDGE, off: 0, radius: 4.6, long: .5, blow: 'reeds', loss: .22, soft: true },
        { id: 'rut-0', z: 64, off: 1.5, radius: 1.3, blow: 'drift', loss: .3, soft: true }, { id: 'rut-1', z: 366, off: .9, radius: 1.3, blow: 'drift', loss: .3, soft: true },
    ],
};

// ─── Over the Delaware, Christmas night 1776 ───────────────────────────────
/** A Durham boat, made to carry iron: eighteen metres long and flat below, moved with poles and sweeps. */
const DURHAM: Mount = { top: 5.7, cruise: 4.2, slow: 2.4, gain: .4, brake: .5, turn: .44, grip: 1.15, half: 1.3, reach: 6, wild: 1, gravity: 9.8, lean: .05, craft: 'boat', calm: .1 };

/** Ice from up the river, on its way across our bow: how far along, how far to the side at the start, how big, how fast. */
export const FLOES = (() => {
    const random = dice(1776), out: Thing[] = [];
    for (let z = 26; z < 268; z += 9.5 + random() * 6) {
        const n = out.length, radius = 1.1 + random() * 1.5;
        out.push({ id: `floe-${n}`, z, off: (random() - .5) * 60, radius, drift: .75 + random() * .75, blow: 'ice', loss: .34 });
    }
    return out;
})();
export const FERRY = ([[48, -17, 3.7, 330], [86, 21, 3.5, 326], [140, -26, 3.6, 318]] as const).map(([z, off, pace, until], i): Thing => ({ id: `durham-${i}`, z, off, radius: 1.5, long: 6, pace, until, blow: 'cart', loss: .4 }));

/** Where the frozen mud of New Jersey begins. */
export const BANK = 308;

const delaware: Course = {
    metre: 1.5, par: 66, boom: [12.4, 5.6, 14], mount: DURHAM,
    lay: {
        seed: 1225, long: 290, half: 12, verge: 40, bends: [[7, 60, .7]], waves: [],
        // the bed of the river, then a bank of frozen mud and the fields of New Jersey
        fall: z => { const d = Math.max(z - BANK, -14 - z); return d < 0 ? Math.max(-3.2, d * .08) : Math.min(d, 26) * .1 + smooth(d, 3, 9) * .8 + smooth(d, 18, 60) * 3; },
        relief: rough => (x, z) => { const d = Math.max(z - BANK, -14 - z); return d < 0 ? 0 : rough(x / 14, z / 14, 3) * .5 * smooth(d, 0, 12) + rough(x / 90, z / 90, 2) * 9 * smooth(d, 40, 160) + smooth(d, 30, 150) * 6; },
    },
    things: [...FLOES, ...FERRY],
};

// ─── The winter road from Kingisepp to Narva, December 1991 ────────────────
const ZIL: Mount = { top: 15, cruise: 10, slow: 4.2, gain: .4, brake: 1.25, turn: .92, grip: 2.7, half: 1.1, reach: 1.95, wild: .62, gravity: 9.8, lean: -.08 };

/** Lorries on their way back into Russia, empty. */
export const EMPTIES = [150, 330, 560, 820, 1130, 1390].map((z, i): Thing => ({ id: `empty-${i}`, z, off: 2.05, radius: 1.1, long: 2.6, pace: -8.4 - i % 2 * .8, blow: 'cart', loss: .62 }));
/** Those who have waited at the border since Sunday, on the right-hand side. */
export const WAITING = Array.from({ length: 15 }, (_, i): Thing => ({ id: `waits-${i}`, z: 692 + i * 9.4, off: -2.75 - (i % 3) * .12, radius: 1.05, long: 2.7, blow: 'cart', loss: .55 }));
export const SLEDGE: Thing = { id: 'sledge', z: 236, off: -2.1, radius: .85, long: 2.4, pace: 1.7, blow: 'shy', loss: .5 };

const flour: Course = {
    metre: 1.5, par: 82, boom: [8.6, 4.3, 12.5], room: 7.4, mount: ZIL,
    lay: {
        seed: 1991, long: 850, half: 4, verge: 4.6,
        bends: [[30, 84, .7], [13, 43, 1.4], [3, 21, .3]], waves: [[3.1, 88, 1.1], [.8, 33, .4]],
        relief: rough => (x, z, off) => { const a = Math.abs(off); return .55 * smooth(a, 4.6, 5.6) * (1 - .6 * smooth(a, 6, 8)) + .25 * smooth(a, 8, 13) + rough(x / 60, z / 60, 3) * 2.6 * smooth(a, 12, 60) + rough(x / 8, z / 8, 2) * .16 * smooth(a, 6, 10) + (rough(x / 240, z / 240, 2) * 12 + 5) * smooth(a, 90, 400); },
    },
    things: [
        ...EMPTIES, ...WAITING, SLEDGE,
        // snow blown out of the clearings, and black ice where water has run over the road
        ...[[92, -2.4], [186, 1.9], [292, -2.2], [398, 2.2], [452, -1.9], [598, 2.4], [664, -.3]].map(([z, off], i): Thing => ({ id: `drift-${i}`, z, off, radius: 1.9, blow: 'drift', loss: .32, soft: true })),
        ...[[128, .4], [364, -1.6], [512, .8], [742, 1.8]].map(([z, off], i): Thing => ({ id: `ice-${i}`, z, off, radius: 1.8, blow: 'ice', loss: .4, soft: true })),
        // a spruce broken by the snow, and a lorry that has slid into the ditch
        { id: 'spruce', z: 426, off: -3.4, radius: 1.7, blow: 'stone', loss: .6 }, { id: 'ditched', z: 544, off: -4.7, radius: 1, long: 2, blow: 'cart', loss: .5 },
    ],
};

// ─── From the capital to Vasilkov, December 1825 ───────────────────────────
/** Three horses abreast and a sledge that has nothing to hold it in the bends. */
const TROIKA: Mount = { top: 14.4, cruise: 10, slow: 4.2, gain: .55, brake: 1.2, turn: .98, grip: 2.9, half: 1.5, reach: 3.1, wild: .5, gravity: 9.8, lean: .05 };
/** The middle of the frozen river. */
export const ICEWAY = 408;
export const GENDARMES: Thing = { id: 'gendarmes', z: 92, off: -1.9, radius: 1.15, long: 3.4, pace: 8.4, until: 652, blow: 'cart', loss: .5 };
export const CARTERS = ([[262, 2.7], [276, 2.5], [560, 2.7], [760, 2.6], [773, 2.8]] as const).map(([z, off], i): Thing => ({ id: `carter-${i}`, z, off, radius: 1, long: 3, pace: -1.1, blow: 'cart', loss: .55 }));
const troika: Course = {
    metre: 1.5, par: 76, boom: [9.4, 4.3, 12], room: 8.4, mount: TROIKA,
    lay: {
        seed: 1825, long: 900, half: 4.6, verge: 6,
        bends: [[34, 92, .8], [16, 45, 2.4], [5, 19, .3]], waves: [[4.2, 88, 1.4], [1, 29, .7]],
        crossings: [{ z: ICEWAY, wide: 52, deep: 1.5, skew: .12 }],
        relief: rough => (x, z, off) => { const a = Math.abs(off); return .3 * smooth(a, 5, 8) + Math.abs(rough(x / 24, z / 50, 2)) * 1.1 * smooth(a, 6, 24) + rough(x / 90, z / 90, 3) * 4 * smooth(a, 14, 80) + (rough(x / 230, z / 230, 2) * 17 + 9) * smooth(a, 80, 380); },
    },
    things: [
        GENDARMES, ...CARTERS,
        // the thin ice lies outside the two rows of branches; see `safe` in Troika.tsx
        ...([[-21, 1], [-13, 1], [-6, 1], [1, -1], [8, -1], [16, -1], [22, -1], [-17, -1.7], [12, 1.7]] as const).map(([dz, s], i): Thing => ({ id: `ice-${i}`, z: ICEWAY + dz, off: Math.sin(dz / 13) * 2.1 + Math.sign(s) * (4.9 + Math.abs(s) * .5), radius: 1.9 + i % 3 * .2, blow: 'ice', loss: .5, soft: true })),
        ...([[58, 2.4], [122, -3], [232, 3], [338, -2.6], [492, 2.8], [604, -2.9], [708, 2.6], [820, -2.8]] as const).map(([z, off], i): Thing => ({ id: `drift-${i}`, z, off, radius: 1.9, blow: 'drift', loss: .32, soft: true })),
        ...([[528, -2.4], [672, 1.8]] as const).map(([z, off], i): Thing => ({ id: `stone-${i}`, z, off, radius: .7, blow: 'stone', loss: .55 })),
    ],
};

export const COURSES: Record<RideId, Course> = { steppe, marne, mars, airlift, omaha, lagoon, champagne, argonne, delaware, troika, flour };
