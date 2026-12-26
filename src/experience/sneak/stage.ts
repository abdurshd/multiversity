/* One crossing under way: what the scene and the page over it share. */
import { createContext, useContext } from 'react';
import { create } from 'zustand';
import type { FieldPoint, NarrationLine, SneakAnswer, SneakBeat } from '../types';
import { COURSES } from './courses';
import { nightfall, type Hands, type Night } from './night';

export interface Stage {
    beat: SneakBeat;
    night: Night;
    hands: Hands;
    /** The way to a place that was clicked on. */
    path: FieldPoint[];
    /** Where the lens stands round the walker, and seconds since the player moved it himself. */
    lens: { turn: number; lift: number; own: number; set: boolean };
    /** Seconds since he was stopped, seconds until the picture is dark, and seconds since the end. */
    held: number; dark: number; ended: number;
    still: boolean;
}

export const startStage = (beat: SneakBeat): Stage => {
    const night = nightfall(COURSES[beat.course]);
    // `?at=-5:-46&goal=1` starts further on while the game is being built
    const asked = import.meta.env.DEV ? new URLSearchParams(window.location.search) : null, at = asked?.get('at')?.split(':').map(Number);
    if (at) { [night.me.x, night.me.z] = at; night.me.face = at[2] ?? night.me.face; night.goal = Number(asked?.get('goal')) || 0; }
    return { beat, night, hands: { x: 0, z: 0, hush: false, low: false, work: false }, path: [], lens: { turn: night.me.face, lift: 0, own: 9, set: false }, held: 0, dark: 0, ended: 0, still: window.matchMedia('(prefers-reduced-motion: reduce)').matches };
};

export const StageContext = createContext<Stage | null>(null);
export function useStage() {
    const stage = useContext(StageContext);
    if (!stage) throw new Error('outside a crossing');
    return stage;
}

/** What the player holds down, on the keys or on the page. */
export const press = { work: false, hush: false, low: false, answer: null as SneakAnswer | null, /** Share of the work that is done. */ done: 0 };

/** The name of the place he has to go to, moved by the scene. */
export const mark = { el: null as HTMLElement | null };

interface View {
    goal: number;
    /** Work for the hands is within reach. */
    beside: boolean;
    caught: boolean; times: number; used: string[];
    low: boolean; hush: boolean; moved: boolean; crept: boolean;
    clock: number;
    line: NarrationLine | null;
    dark: boolean; over: boolean;
}
export const FRESH: View = { goal: 0, beside: false, caught: false, times: 0, used: [], low: false, hush: false, moved: false, crept: false, clock: 0, line: null, dark: false, over: false };
export const useSneakView = create<View>(() => FRESH);

/** Changes only what is different, so that the page is not drawn again in every frame. */
export function show(next: Partial<View>) {
    const now = useSneakView.getState();
    if ((Object.keys(next) as (keyof View)[]).some(key => now[key] !== next[key])) useSneakView.setState(next);
}

export const stoop = (low = !press.low) => { press.low = low; show({ low, ...(low && { crept: true }) }); };
