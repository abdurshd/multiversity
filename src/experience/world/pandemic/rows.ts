/* The houses on both sides of the hospital square, and everything that is measured from their fronts. */
import type { Vec3 } from '../../types';
import type { House } from '../houseKit';
import { mulberry32 } from '../parts';

/** Scene units in a metre on this square. */
export const METRE = 3.4;
/** Where the house fronts stand. */
export const FRONT = 48;

const AWNINGS = ['#a8342a', '#2f5d4a', undefined, '#8a6a2a'], WOODWORK = ['#2f4a44', '#6b2f2a', '#2c3a4e', '#4a3a2c'];
const EUROPE_TONES = ['#d9b98a', '#c98f6a', '#e6d3ab', '#c4a07c', '#d6a878'];
const WUHAN_TONES = ['#b9a68e', '#cfc8b6', '#9aa7a6', '#c2a892', '#aeb0a4'];

/** One side of the square: tall old houses in Europe, plain concrete ones in Wuhan. */
export function rowOf(side: 1 | -1, wuhan: boolean): House[] {
    const random = mulberry32((wuhan ? 21 : 23) + side), tones = wuhan ? WUHAN_TONES : EUROPE_TONES, shutters = ['#4f6a55', '#6a7a86', '#8a5a40'];
    let z = -46;
    return Array.from({ length: 4 }, (_, i): House => {
        const wide = 8.4 + random() * 2.4, front = side * FRONT, deep = 9;
        z += wide * METRE / 2;
        const at: Vec3 = [front + side * deep * METRE / 2, 0, z];
        z += wide * METRE / 2 + .1;
        return {
            at, turn: side > 0 ? -Math.PI / 2 : Math.PI / 2, wide, deep, floors: wuhan ? 4 + i % 3 : 3 + (i * 3 + (side > 0 ? 1 : 0)) % 2, seed: i + 7 + side,
            wall: tones[(i + (side > 0 ? 2 : 0)) % tones.length], shutters: wuhan ? undefined : shutters[(i + side + 3) % 3], balconies: !wuhan && i % 2 === (side > 0 ? 0 : 1) || wuhan && i % 2 === 0,
            shop: wuhan ? ['#7a2f28', '#3a4a52'][i % 2] : WOODWORK[(i + side + 4) % 4], awning: wuhan ? undefined : side > 0 && i === 1 ? '#a8342a' : AWNINGS[(i + side + 4) % 4], flat: wuhan,
        };
    });
}

/** A point on a house front: metres along it, up it and out from it. */
export const onFront = (house: House, side: 1 | -1, along: number, up: number, out: number): Vec3 =>
    [side * (FRONT - out * METRE), up * METRE, house.at[2] + side * along * METRE];
export const facingSquare = (side: 1 | -1) => side > 0 ? -Math.PI / 2 : Math.PI / 2;
