import { create } from 'zustand';
import type { Vec3 } from '../types';

/* The small signs that float over people and things while walking. The screen draws them (ui/WalkScreen.tsx), the scene
   says where they are (MarkPilot.tsx): they are plain page elements that are moved after every picture. */

export interface Sign {
    el: HTMLElement;
    /** The point it hangs at, in the scene. */
    at: Vec3;
    /** Metres within which it can be seen; endless for the one that leads on. */
    seen: number;
    /** Stays at the edge of the picture when its place is outside. */
    leads: boolean;
}
export const signs = new Map<string, Sign>();

/** Tab, or the small button: for some seconds every place in reach of the story says its name. */
export const useReveal = create<{ shown: boolean }>(() => ({ shown: false }));

export interface Spot { x: number; y: number; /** 0 inside the picture, otherwise it was moved to the edge. */ edge: boolean; /** Where the place lies from there, in degrees. */ turn: number }

/** Brings a point of the picture back inside the frame, along the line from the middle to where it is. */
export function hold(x: number, y: number, behind: boolean, wide: number, high: number, [side, top, bottom]: readonly [number, number, number]): Spot {
    const cx = wide / 2, cy = high / 2;
    // what lies behind the lens is drawn mirrored; it leaves at the foot of the picture
    let dx = (behind ? -1 : 1) * (x - cx), dy = behind ? Math.abs(y - cy) + high : y - cy;
    if (!behind && x >= side && x <= wide - side && y >= top && y <= high - bottom) return { x, y, edge: false, turn: 0 };
    if (!dx && !dy) dy = 1;
    const turn = Math.atan2(dy, dx) * 180 / Math.PI;
    const k = Math.min(dx ? (cx - side) / Math.abs(dx) : Infinity, dy > 0 ? (high - bottom - cy) / dy : dy < 0 ? (cy - top) / -dy : Infinity);
    if (k < 1 || behind) { dx *= k; dy *= k; }
    return { x: cx + dx, y: cy + dy, edge: true, turn };
}

/** Metres as they are written beside the sign that leads on: exact when near, round when far. */
export const paces = (metres: number) => metres < 30 ? Math.round(metres) : Math.round(metres / 5) * 5;
