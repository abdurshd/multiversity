/* The moment of decision, shared by the options on screen and the camera: which option the player is weighing, and the one just taken. */
import { create } from 'zustand';
import type { StatEffects } from '../types';

export interface Weighed {
    id: string;
    /** Its place in the row, and how many there are. */
    index: number;
    of: number;
    /** Character who argues for it. */
    speaker?: string;
}

interface Taken { id: string; speaker?: string; effects?: StatEffects }

export const useVerdict = create<{ weighed: Weighed | null; taken: Taken | null }>(() => ({ weighed: null, taken: null }));

let go: (() => void) | null = null;
let patience = 0;

/** The story moves on, once. */
export function settle() {
    const next = go;
    go = null;
    window.clearTimeout(patience);
    if (!next) return;
    useVerdict.setState({ weighed: null, taken: null });
    next();
}

/** The option is taken: the camera shows what it does to somebody, then calls settle(). Without a picture the story goes on by itself. */
export function take(taken: Taken, next: () => void) {
    if (go) return;
    go = next;
    useVerdict.setState({ taken });
    patience = window.setTimeout(settle, 4200);
}

/** The scene is gone before the camera was done. */
export function forget() {
    go = null;
    window.clearTimeout(patience);
    useVerdict.setState({ weighed: null, taken: null });
}
