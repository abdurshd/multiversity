import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';

export const stone = '#ae9d83';
export const trim = '#d6bfa0';
export const oak = '#5f3e2b';
export const slate = '#414951';
export const iron = '#282b2b';
export const gold = '#b8863f';

export type Piece = { at: Vec3; size: Vec3; color: string; rotate?: Vec3 };
export const tricolor = ['#233f7e', '#e9ddc5', '#a43735'];
/** The colours of the city, worn on 14 July before the King's white was put between them. */
export const cityColours = ['#233f7e', '#a43735'];
export const bourbon = ['#eee3c8'];
export const prussian = ['#222633', '#e5d9bd', '#222633'];

export function piece(at: Vec3, size: Vec3, color: string, rotate?: Vec3): Piece {
    return { at, size, color, rotate };
}

export type Person = {
    at: Vec3; angle: number; coat: string; scale?: number;
    hat?: 'bicorne' | 'bonnet' | 'cap'; gesture?: 'point' | 'raise' | 'guard';
};

export function crowd(x: number, z: number, count: number, seed: number, width: number, depth: number, angle: number, uniform?: string): Person[] {
    const random = mulberry32(seed);
    return Array.from({ length: count }, (_, i) => ({
        at: [x + (random() - 0.5) * width, 0.08, z + (random() - 0.5) * depth],
        angle: angle + (random() - 0.5) * 1.05,
        scale: 0.94 + random() * 0.13,
        coat: uniform ?? ['#59453e', '#74664f', '#554e64', '#685640', '#55604a', '#843f35'][i % 6],
        hat: uniform ? 'bicorne' : i % 3 === 0 ? 'bonnet' : i % 3 === 1 ? 'cap' : 'bicorne',
        gesture: uniform ? 'guard' : i % 6 === 0 ? 'raise' : undefined,
    }));
}

