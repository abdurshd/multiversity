import { create } from 'zustand';
import type { SkyLook } from './Sky';

export type SkyMood = Partial<Pick<SkyLook, 'top' | 'horizon' | 'sun' | 'cover' | 'night'>>;

export const useSkyMood = create<{ mood: SkyMood | null }>(() => ({ mood: null }));
