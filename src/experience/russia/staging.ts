import { create } from 'zustand';

export const useRussiaStaging = create<{ round: number; selection: number | null }>(() => ({
    round: 0,
    selection: null,
}));
