import { create } from 'zustand';
import { sound } from '../audio/sound';
import { useDeeds } from './deeds';
import { placeOf, REACHES, standAt, struck, useLeisure, type Pastime } from './pastimes';
import { walker, walkTo } from './walkState';

/* Beginning and ending what a street offers. While it lasts PlayerWalker.tsx moves the figure. */

/** How far the player has got with it. */
export const pause = {
    /** Seconds since he stood or sat right. Negative while he is still on the last step. */
    since: -1,
    /** Clock time at which it began. */
    from: 0,
};
/** True once the figure is in its place, for the motion it plays there. */
export const useSettled = create<{ down: boolean }>(() => ({ down: false }));

/** Where he goes for it: a fire is good from every side. */
export function stand(p: Pastime, metre: number) {
    if (p.kind !== 'fire') return standAt(p, metre);
    const { x, z } = placeOf(p), dx = walker.position.x - x, dz = walker.position.z - z, gap = Math.hypot(dx, dz) || 1;
    return { x: x + dx / gap * metre * 1.02, z: z + dz / gap * metre * 1.02, facing: Math.atan2(-dx, -dz) };
}

export function take(p: Pastime) {
    if (useLeisure.getState().on || useDeeds.getState().carrying) return;
    const to = stand(p, walker.metre);
    if (Math.hypot(to.x - walker.position.x, to.z - walker.position.z) > REACHES[p.kind] * walker.metre * 1.15) {
        walkTo(to.x, to.z);
        walker.goalRest = p;
        return;
    }
    walker.goal = null;
    pause.since = -1;
    pause.from = performance.now() / 1000;
    useSettled.setState({ down: false });
    useLeisure.setState({ on: p, near: null });
}

/** In his place: from now on he rests, warms his hands or pushes. */
export function settle(now: number) {
    const kind = useLeisure.getState().on?.kind;
    pause.since = now;
    useSettled.setState({ down: true });
    if (kind === 'bench' || kind === 'fire') sound.linger(true);
}

export function leave() {
    if (useSettled.getState().down) sound.linger(false);
    pause.since = -1;
    useSettled.setState({ down: false });
    useLeisure.setState({ on: null });
}

export function forgetAll() {
    leave();
    struck.clear();
    useLeisure.setState({ near: null });
}
