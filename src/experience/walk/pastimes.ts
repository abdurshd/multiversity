import { create } from 'zustand';
import type { EnvironmentId, FieldPoint, Vec3 } from '../types';

/* What a street offers besides its story: a bench, a fire, a door with a bell, a handcart, a pump. One table for all
   streets; PastimeScene.tsx draws them, PlayerWalker.tsx puts the figure there. Places are scene units, turns radians. */

export type PastimeKind = 'bench' | 'fire' | 'door' | 'cart' | 'pump';

export interface Pastime {
    id: string;
    kind: PastimeKind;
    at: FieldPoint;
    /** Where a bench, a door or a pump faces, and where a cart points. */
    facing: number;
    /** The set already has this thing; only what can be done with it is added. */
    there?: boolean;
    /** Height of the seat in metres, where the set's own bench is not the usual one. */
    seat?: number;
}

const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2;
/** The fires of the senate square burn already. */
const WATCH: readonly Pastime[] = ([[-7.5, -8], [6.7, -8], [-7.5, 9], [6.7, 9]] as FieldPoint[]).map((at, i): Pastime => ({ id: `watch-fire-${i}`, kind: 'fire', at, facing: S, there: true }));
const SQUARE: readonly Pastime[] = [...WATCH, { id: 'firewood', kind: 'cart', at: [8.4, 19], facing: N }];

export const pastimes: Partial<Record<EnvironmentId, readonly Pastime[]>> = {
    'senate-1825': SQUARE,
    'senate-1825-dusk': SQUARE,
    'samarkand-day': [
        { id: 'shade-bench', kind: 'bench', at: [15.6, 14.6], facing: W },
        { id: 'registan-bench', kind: 'bench', at: [10.6, -7], facing: W },
        { id: 'brazier', kind: 'fire', at: [15.4, 19.6], facing: S },
    ],
    philadelphia: [
        { id: 'lawn-bench', kind: 'bench', at: [8, 2], facing: N },
        { id: 'pump', kind: 'pump', at: [19, 12.4], facing: E },
        { id: 'market-cart', kind: 'cart', at: [-5, 18], facing: N },
        { id: 'house', kind: 'door', at: [42, -1.2], facing: S },
    ],
    'paris-1789': [
        { id: 'bench', kind: 'bench', at: [9.6, 17], facing: W },
        { id: 'flour-cart', kind: 'cart', at: [-8.2, 18.6], facing: N },
        { id: 'shop', kind: 'door', at: [-11, 14], facing: E },
    ],
    springfield: [
        { id: 'boardwalk-bench', kind: 'bench', at: [-13.4, 12], facing: E },
        { id: 'pump', kind: 'pump', at: [10.2, 16], facing: W },
        { id: 'store-cart', kind: 'cart', at: [9.4, 7], facing: N },
        { id: 'office', kind: 'door', at: [12, -14.4], facing: W },
    ],
    'berlin-1914': [
        { id: 'linden-west', kind: 'bench', at: [-10, 14], facing: E },
        { id: 'linden-east', kind: 'bench', at: [11, -24], facing: W },
        { id: 'pump', kind: 'pump', at: [11.4, 1.5], facing: W },
        { id: 'cart', kind: 'cart', at: [7.4, -14], facing: N },
    ],
    'petrograd-1917': [
        { id: 'queue-fire', kind: 'fire', at: [8.6, 1.5], facing: S },
        { id: 'firewood', kind: 'cart', at: [7, 21], facing: N },
        { id: 'bench', kind: 'bench', at: [-13, -20], facing: E },
        { id: 'bakery', kind: 'door', at: [-16.4, 4], facing: E },
    ],
    'munich-1923': [
        { id: 'bench', kind: 'bench', at: [9, 9], facing: W },
        { id: 'cart', kind: 'cart', at: [7, -2], facing: N },
        { id: 'shop', kind: 'door', at: [-24, 1.8], facing: E },
    ],
    'london-1940': [
        { id: 'river-bench', kind: 'bench', at: [6, 10], facing: N },
        { id: 'east-bench', kind: 'bench', at: [32, 18], facing: N },
        { id: 'sandbags', kind: 'cart', at: [7, 19], facing: N },
        { id: 'house', kind: 'door', at: [-12, 26.2], facing: N },
    ],
    'seoul-1945': [
        { id: 'bench', kind: 'bench', at: [11.2, 27], facing: W },
        { id: 'pump', kind: 'pump', at: [11.2, 14.4], facing: W },
        { id: 'rice-cart', kind: 'cart', at: [9.4, 19], facing: N },
    ],
    'union-square-1991': [
        { id: 'west-bench', kind: 'bench', at: [-16, 3], facing: E },
        { id: 'east-bench', kind: 'bench', at: [16, -6], facing: W },
    ],
    'covid-city': [
        { id: 'bench', kind: 'bench', at: [-8, 20], facing: E },
        { id: 'flat', kind: 'door', at: [-18, 26], facing: E },
    ],
};

/** Read every frame; not React state. */
export const cartAt = new Map<string, { x: number; z: number; facing: number; roll: number }>();
/** Where the wall behind each bell was found: the table only says about where. */
export const wallAt = new Map<string, { x: number; z: number; facing: number; roll: number }>();

export const pastimesOf = (place: EnvironmentId) => pastimes[place] ?? [];

/** Metres within which each can be used. */
export const REACHES: Record<PastimeKind, number> = { bench: 1.7, fire: 2, door: 1.9, cart: 1.7, pump: 1.7 };

/** Metres above the ground at which its sign hangs. */
export const SIGN_AT: Record<PastimeKind, number> = { bench: 1.05, fire: 1.35, door: 1.75, cart: 1.25, pump: 1.5 };

interface Leisure {
    near: Pastime | null;
    /** What the player is busy with: sitting, warming the hands, pushing. */
    on: Pastime | null;
}
export const useLeisure = create<Leisure>(() => ({ near: null, on: null }));

/** When a door was last knocked at or a pump last worked, by id, in clock seconds. */
export const struck = new Map<string, number>();

/** Where the thing is now: a cart may have been pushed somewhere else. */
export function placeOf({ id, kind, at, facing }: Pastime) {
    return (kind === 'cart' ? cartAt.get(id) : kind === 'door' ? wallAt.get(id) : undefined) ?? { x: at[0], z: at[1], facing, roll: 0 };
}

/** Where the player stands or sits to use it, in scene units. */
export function standAt(p: Pastime, metre: number): { x: number; z: number; facing: number } {
    const { x, z, facing } = placeOf(p), ahead = (m: number) => ({ x: x + Math.sin(facing) * m * metre, z: z + Math.cos(facing) * m * metre });
    switch (p.kind) {
        case 'bench': return { ...ahead(.12), facing };
        case 'door': return { ...ahead(.85), facing: facing + Math.PI };
        case 'pump': return { ...ahead(.72), facing: facing + Math.PI };
        // behind the handles
        case 'cart': return { ...ahead(-1.42), facing };
        default: return { x, z, facing };
    }
}

export function signOf(p: Pastime, metre: number, floor: number): Vec3 {
    const { x, z, facing } = placeOf(p), back = p.kind === 'cart' ? -.7 : 0;
    return [x + Math.sin(facing) * back * metre, floor + SIGN_AT[p.kind] * metre, z + Math.cos(facing) * back * metre];
}

/** The nearest one within reach of somebody at this place. */
export function pastimeNear(place: EnvironmentId, x: number, z: number, metre: number): Pastime | null {
    let best: Pastime | null = null, least = Infinity;
    for (const p of pastimesOf(place)) {
        const stand = p.kind === 'cart' ? standAt(p, metre) : placeOf(p), gap = Math.hypot(stand.x - x, stand.z - z) / metre;
        if (gap < REACHES[p.kind] && gap < least) { least = gap; best = p; }
    }
    return best;
}
