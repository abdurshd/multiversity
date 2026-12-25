/* Whom a decision is about, where the scene does not say it by itself.
   Without an entry the camera leans towards whoever argues for an option, and afterwards shows them or the person nearest the middle of the picture. */
import type { ClipName } from '../people/clips';
import type { Mood } from '../people/face';

/** Name of a figure on the stage, as its model or its character is called. */
export interface Stake { who?: string; clip?: ClipName; mood?: Mood }

export const stakes: Record<string, Stake & { options?: Record<string, Stake> }> = {
};
