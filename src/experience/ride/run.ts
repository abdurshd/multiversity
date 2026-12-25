/* One ride under way: what its parts share while it lasts. */
import { createContext, useContext } from 'react';
import { create } from 'zustand';
import type { RideId } from '../types';
import { COURSES, type Course } from './courses';
import { setOff, type Going, type Hit } from './drive';
import { dice, layTrack, type Track } from './track';

export interface Puff { x: number; y: number; z: number; vx: number; vy: number; vz: number; size: number; grow: number; age: number; life: number; dense: number; light: number }

export interface Run {
    id: RideId;
    course: Course;
    track: Track;
    going: Going;
    /** Runs on after the goal, unlike the time of the ride. */
    clock: number;
    /** What was struck in this frame. */
    blows: Hit[];
    puffs: Puff[];
    /** Throws up snow, dust, smoke or splinters. */
    puff: (from: Partial<Puff>) => void;
    random: () => number;
    still: boolean;
    /** How much thicker the air is than usual: a snow squall, a bank of fog. */
    air: number;
    /** The lens is put here, in metres, when the scene has something to show that the player is not part of. */
    view: { eye: [number, number, number]; aim: [number, number, number]; fov: number } | null;
}

const PUFFS = 420;

/** `?along=.6` starts further down the road while the game is being built. */
const along = () => import.meta.env.DEV ? Math.min(.99, Math.max(0, Number(new URLSearchParams(window.location.search).get('along')) || 0)) : 0;

/** `light`: with the quicker mount, where a road has one. */
export function startRun(id: RideId, light = false): Run {
    const plain = COURSES[id], course = light && plain.lighter ? { ...plain, mount: plain.lighter } : plain, track = layTrack(course.lay), from = along(), random = dice(course.lay.seed + 5);
    const puffs: Puff[] = Array.from({ length: PUFFS }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 1, grow: 1, age: 9, life: 1, dense: 1, light: 1 }));
    let next = 0;
    const going = setOff(track, course.mount, from);
    // whoever starts further down the road has been riding for a while
    going.time = from * course.par;
    return {
        id, course, track, going, clock: going.time, blows: [], puffs, random, view: null, air: 1, still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        puff: from => {
            Object.assign(puffs[next], { vx: 0, vy: 0, vz: 0, size: .4, grow: 1.4, life: .9, dense: .5, light: 1 }, from, { age: 0 });
            next = (next + 1) % PUFFS;
        },
    };
}

export const RunContext = createContext<Run | null>(null);
export function useRun() {
    const run = useContext(RunContext);
    if (!run) throw new Error('outside a ride');
    return run;
}

/** What the page over the picture needs to know. */
export const useRideView = create<{ done: number; steered: boolean }>(() => ({ done: 0, steered: false }));
