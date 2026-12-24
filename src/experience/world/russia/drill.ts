/* Where everybody stands on Senate Square, in scene units. */
import type { Vec3 } from '../../types';
import { seeded } from './geometry';

/** The set is built about 1.72 units to the metre. */
export const METRE = 1.72;
export const FLOOR = .23;
export interface Post { x: number; z: number; facing: number; rank: number; file: number }

/** The Moscow Regiment stood in a hollow square beside the statue: three ranks on each side, facing out. */
export const HOLLOW = { x: -17.4, z: 4.6, half: 7.4 };
export function hollowSquare(files: number): Post[] {
    const out: Post[] = [], random = seeded(521);
    for (let side = 0; side < 4; side++) {
        const turn = side * Math.PI / 2, c = Math.cos(turn), s = Math.sin(turn);
        for (let rank = 0; rank < 3; rank++) for (let file = 0; file < files; file++) {
            const u = (file - (files - 1) / 2) * (HOLLOW.half * 1.86 / files) + (random() - .5) * .16, v = HOLLOW.half - rank * 1.28 + (random() - .5) * .16;
            out.push({ x: HOLLOW.x + c * u + s * v, z: HOLLOW.z - s * u + c * v, facing: turn + (random() - .5) * .16, rank, file });
        }
    }
    return out;
}

/** The loyal regiments: two battalions in line, three ranks deep, with a gap between them for the guns. */
export function battalions(files: number): Post[] {
    const out: Post[] = [], random = seeded(1404);
    for (const middle of [-9.6, 13.4]) for (let company = 0; company < 2; company++) for (let rank = 0; rank < 3; rank++) for (let file = 0; file < files; file++) out.push({
        x: (middle < 0 ? 13.6 : 19) + company * 5.6 + rank * 1.32 + (random() - .5) * .16, z: middle + (file - (files - 1) / 2) * 1.16 + (random() - .5) * .14, facing: -Math.PI / 2 + (random() - .5) * .14, rank, file,
    });
    return out;
}

/** The Tsar's guns, their mouths towards the hollow square. */
export const GUNS: Vec3[] = [[9.4, FLOOR, -2.6], [9.2, FLOOR, 1.6], [9.4, FLOOR, 5.8]];
export const GUN_TURN = -Math.PI / 2;
/** The general and his horse, between the lines. */
export const GENERAL: Vec3 = [-1.4, FLOOR, 3];
/** Where the building site stands, and which way it faces. */
export const SITE = { at: [52, 0, 25] as [number, number, number], turn: -1.12 };
