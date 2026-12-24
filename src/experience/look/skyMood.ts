import { create } from 'zustand';
import type { Film } from './light';
import type { SkyLook } from './Sky';

export type SkyMood = Partial<Pick<SkyLook, 'top' | 'horizon' | 'sun' | 'cover' | 'night' | 'sunAt' | 'clouds' | 'high'>> & {
    /** The far city has burnt down. */
    burnt?: boolean;
    /** Another film stock for this moment, and how strong its sun is. */
    film?: Film;
    power?: number;
    /** Colour of the light itself, where `sunAt` moves it. */
    glare?: string;
};

export const useSkyMood = create<{ mood: SkyMood | null }>(() => ({ mood: null }));
