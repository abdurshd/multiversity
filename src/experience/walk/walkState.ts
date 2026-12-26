import { create } from 'zustand';
import * as THREE from 'three';
import type { Clearance } from './clearance';
import type { Pastime } from './pastimes';

/** Per-frame walking state, read by the camera and written by the player figure. Not React state. */
export const walker = {
    position: new THREE.Vector3(),
    /** Where a click or a label sent the player; null while standing or steering by keys. */
    goal: null as THREE.Vector3 | null,
    /** Hotspot to open on arrival at the goal. */
    goalHotspot: null as string | null,
    /** Deed to do on arrival, as `deed:step`. */
    goalAct: null as string | null,
    /** Bench, fire or cart to use on arrival. */
    goalRest: null as Pastime | null,
    active: false,
    /** Scene units in a metre for the player's figure. */
    metre: 1,
    /** Where the figure faces, and how fast it goes: 1 walking, up to 1.75 running. */
    heading: 0,
    pace: 0,
    /** Run to the clicked place. */
    hurry: false,
    /** What stands around the street, once the set is up. */
    plan: null as Clearance | null,
    /** Carts, cars and animals on the move, as circles. Whoever drives them keeps these up to date. */
    movers: [] as Mover[],
    /** Where the lens is. High vehicles keep clear of it as they do of the player. */
    lens: new THREE.Vector3(),
};

/** `top` is how high it reaches in the scene, for whatever can stand between the lens and the player. */
export interface Mover { x: number; z: number; r: number; top?: number; /** Id of the handcart, which the player may push himself. */ cart?: string }

interface WalkHud {
    /** Wayfinding commands need a mounted walker to receive the destination. */
    ready: boolean;
    /** Hotspot close enough to interact with. */
    nearId: string | null;
    /** The player has moved at least once in this scene (hides the how-to hint). */
    moved: boolean;
    setNear: (id: string | null) => void;
    setMoved: (moved: boolean) => void;
}

export const useWalkHud = create<WalkHud>((set) => ({
    ready: false,
    nearId: null,
    moved: false,
    setNear: (nearId) => set((state) => (state.nearId === nearId ? state : { nearId })),
    setMoved: (moved) => set((state) => (state.moved === moved ? state : { moved })),
}));

/** Send the player to a hotspot; it opens when they arrive. */
export function walkTo(x: number, z: number, hotspotId?: string, hurry = false, act?: string) {
    walker.hurry = hurry;
    walker.goal = new THREE.Vector3(x, 0, z);
    walker.goalHotspot = hotspotId ?? null;
    walker.goalAct = act ?? null;
    walker.goalRest = null;
}
