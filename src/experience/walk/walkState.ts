import { create } from 'zustand';
import * as THREE from 'three';

/** Per-frame walking state, read by the camera and written by the player figure. Not React state. */
export const walker = {
    position: new THREE.Vector3(),
    /** Where a click or a label sent the player; null while standing or steering by keys. */
    goal: null as THREE.Vector3 | null,
    /** Hotspot to open on arrival at the goal. */
    goalHotspot: null as string | null,
    active: false,
};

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
export function walkTo(x: number, z: number, hotspotId?: string) {
    walker.goal = new THREE.Vector3(x, 0, z);
    walker.goalHotspot = hotspotId ?? null;
}
