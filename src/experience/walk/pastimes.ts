import { create } from 'zustand';
import type { EnvironmentId, FieldPoint, Vec3 } from '../types';

/* What a street offers besides its story: a bench, a fire, a door with a bell, a handcart, a pump. One table for all
   streets; Pastimes.tsx draws them, PlayerWalker.tsx puts the figure there. Places are scene units, turns radians. */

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

export const pastimes: Partial<Record<EnvironmentId, readonly Pastime[]>> = {
};

/** Read every frame; not React state. */
export const cartAt = new Map<string, { x: number; z: number; facing: number; roll: number }>();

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
    const cart = kind === 'cart' ? cartAt.get(id) : undefined;
    return cart ?? { x: at[0], z: at[1], facing, roll: 0 };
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
