import { useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { create } from 'zustand';
import { useExperience } from '../store';
import { walker, walkTo } from './walkState';
import type { Deed, FieldPoint, Vec3 } from '../types';

/* Deeds: carry something to somebody, or work on something with the key held down. Only the flag that a finished deed
   leaves in the story is saved; whoever stops halfway finds the thing back where it was. */

/** One thing that can be done where the player stands. */
export interface Act {
    deed: Deed;
    step: 'start' | 'give';
    at: Vec3;
    verb: string;
    hold: number;
}

/** What is open to the player now: every deed not yet done, or only the handing over while the hands are full. */
export function openActs(deeds: readonly Deed[] | undefined, flags: readonly string[], carrying: string | null): Act[] {
    const held = deeds?.find(d => d.id === carrying && d.carry);
    if (held) return [{ deed: held, step: 'give', at: held.carry!.to, verb: held.carry!.verb, hold: held.carry!.hold ?? 0 }];
    return (deeds ?? []).filter(d => !flags.includes(d.flag)).map(deed => ({ deed, step: 'start', at: deed.at, verb: deed.verb, hold: deed.hold ?? 0 }));
}

/** The nearest of them within reach. */
export function actNear(acts: readonly Act[], [x, z]: FieldPoint, reach: number): Act | null {
    let best: Act | null = null, least = reach;
    for (const act of acts) {
        const gap = Math.hypot(act.at[0] - x, act.at[2] - z);
        if (gap < least) { least = gap; best = act; }
    }
    return best;
}

/** What follows once an act is finished: the hands are full, or the deed is done. */
export const outcome = ({ deed, step }: Act) => step === 'start' && deed.carry ? { carrying: deed.id, flag: null } : { carrying: null, flag: deed.flag };

export const actKey = (act: Act | null) => act ? `${act.deed.id}:${act.step}` : null;

interface Hands {
    /** Id of the deed whose thing the player holds. */
    carrying: string | null;
    near: Act | null;
    /** The deed just done in this scene, whose answer is heard. */
    answer: Deed | null;
}

export const useDeeds = create<Hands>(() => ({ carrying: null, near: null, answer: null }));

/** Read every frame by the figure; not React state. */
export const work = {
    /** The key or the button is down on this act; `alone` when a click sent the player, who then works without it. */
    on: null as string | null,
    alone: false,
    /** From 0 to 1. */
    done: 0,
    /** Clock time of the last handing over. */
    given: { id: '', at: -1 },
};

export function beginWork(act: Act, alone = false) {
    if (work.on === actKey(act)) return;
    work.on = actKey(act);
    work.alone = alone;
    work.done = 0;
}

/** One press is enough: from a few steps away the player first walks up to it, then sets to work. */
export function takeUp(act: Act) {
    if (Math.hypot(act.at[0] - walker.position.x, act.at[2] - walker.position.z) > walker.metre * 1.4) walkTo(act.at[0], act.at[2], undefined, false, actKey(act)!);
    else beginWork(act, !act.hold);
}

export function stopWork(force = false) {
    if (work.alone && !force) return;
    work.on = null;
    work.alone = false;
    work.done = 0;
}

export function emptyHands() {
    stopWork(true);
    work.given = { id: '', at: -1 };
    useDeeds.setState({ carrying: null, near: null, answer: null });
}

/** Seconds since this deed was done; endless when that was in an earlier scene. */
export const sinceDone = (id: string, now: number) => work.given.id === id ? now - work.given.at : Infinity;

/** True once the deed is part of this run's story. */
export const useDone = (flag: string) => useExperience(s => s.flags.includes(flag));

/** Seconds for which the taker holds the thing before it is put down. */
export const THANKS = 3.4;

/** True from the moment the thing has left the taker's hands, and in every later scene. */
export function useSettled(id: string, flag: string) {
    const done = useDone(flag);
    const [settled, setSettled] = useState(done);
    useFrame(({ clock }) => {
        const now = done && sinceDone(id, clock.elapsedTime) > THANKS;
        if (now !== settled) setSettled(now);
    });
    return settled;
}
