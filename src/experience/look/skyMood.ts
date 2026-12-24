import { create } from 'zustand';
import type { SkyLook } from './Sky';

export type SkyMood = Partial<Pick<SkyLook, 'top' | 'horizon' | 'sun' | 'cover' | 'night' | 'sunAt'>> & {
    /** The far city has burnt down. */
    burnt?: boolean;
};

export const useSkyMood = create<{ mood: SkyMood | null }>(() => ({ mood: null }));
