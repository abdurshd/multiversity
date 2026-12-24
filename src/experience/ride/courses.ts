/* The three roads: how the land lies, what one rides, and what is in the way. In metres and seconds; + is the left-hand side. */
import type { RideId } from '../types';
import type { Mount, Thing } from './drive';
import { dice, smooth, type Lay } from './track';

export interface Course {
    lay: Lay;
    mount: Mount;
    things: Thing[];
    /** Seconds within which one arrives early. */
    par: number;
    /** Scene units in a metre. */
    metre: number;
    /** The lens: metres behind, height, and how far ahead it looks. */
    boom: [back: number, up: number, ahead: number];
    /** How far from the middle of the way the lens may stand: houses are beyond it. */
    room?: number;
}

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
    metre: 1.5, par: 80, boom: [6.6, 3, 9], room: 7, mount: CAB,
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

export const COURSES: Record<RideId, Course> = { steppe, marne, mars };
