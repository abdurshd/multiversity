/* The river bank of August 1991, in metres: the House of Soviets of the Russian Federation, which everyone calls the
   White House, the open-book tower beside it and the hotel across the water. Fronts face +z. The great buildings are
   drawn at about six tenths of their true size and stand that much closer. */
import { BoxGeometry, CylinderGeometry, TorusGeometry } from 'three';
import type { House } from '../houseKit';
import { mason, type Built } from '../mason';

const WHITE = '#c9c8bf', PALE = '#b7b7af', SHADE = '#9fa19c', DARK = '#2c343a';
const plain = (frame = '#6d6457') => ({ cols: 2, rows: 1, frame, trim: 'none', head: 'none' } as const);

export function buildWhiteHouse(): Built {
    const m = mason(820);
    // broad stairs, then three terraces of the lower building
    for (let i = 0; i < 12; i++) m.box([72 - i * .5, .2, 13 - i * 1.0], [0, .1 + i * .2, 21.5 - i * .5], i % 2 ? '#a7a7a1' : '#b4b4ad');
    for (const s of [-1, 1]) { m.box([3.2, 3.2, 15], [s * 38, 1.6, 21], PALE); m.box([3.6, .3, 15.4], [s * 38, 3.3, 21], WHITE); m.box([18, 1.4, 12], [s * 49, .7, 20], '#8f918b'); }
    for (const [w, y, h, d, z] of [[104, 2.4, 8.6, 30, 0], [88, 11, 5.4, 25, -1], [66, 16.4, 4.4, 20, -2]]) {
        m.box([w, h, d], [0, y + h / 2, z], WHITE);
        m.box([w + 1.4, .7, d + 1.4], [0, y + h, z], PALE); m.box([w + .5, .35, d + .5], [0, y + h - .9, z], SHADE);
        const face = m.face([0, 0, z + d / 2]), n = Math.floor(w / 3.1), rows = h > 6 ? [y + 2.1, y + 5.9] : [y + h * .48];
        for (let i = 0; i < n; i++) {
            const x = (i - (n - 1) / 2) * 3.1;
            if (Math.abs(x) < 14.5 && y < 16) continue;
            for (const at of rows) face.sash(x, at, 2, h > 6 ? 2.6 : 2.7, plain());
            face.bar(.5, h - .8, .9, x + 1.55, y + h / 2 - .2, .4, WHITE);
        }
        for (const s of [-1, 1]) { const side = m.face([s * w / 2, 0, z], s * Math.PI / 2); for (let i = 0; i < 7; i++) for (const at of rows) side.sash((i - 3) * 3.2, at, 1.9, 2.4, plain()); }
    }
    // the bowed middle with its tall fins, the balcony and the doors
    m.add(new CylinderGeometry(15, 15, 16.6, 40, 1, false, -Math.PI / 2, Math.PI), DARK, [0, 10.4, 11.6], [0, 0, 0], [1, 1, .5]);
    for (const [y, h] of [[18.9, 1.2], [6.9, .8], [2.7, .5]]) m.add(new CylinderGeometry(15.8, 15.8, h, 40, 1, false, -Math.PI / 2, Math.PI), WHITE, [0, y, 11.6], [0, 0, 0], [1, 1, .52]);
    for (let i = 0; i <= 18; i++) {
        const a = (i / 18 - .5) * Math.PI, x = Math.sin(a) * 15.4, z = 11.6 + Math.cos(a) * 7.8;
        m.box([.62, 16.4, .9], [x, 10.6, z], WHITE, [0, a, 0]);
        if (i < 18) { const b = a + Math.PI / 36, f = m.face([Math.sin(b) * 15.1, 0, 11.6 + Math.cos(b) * 7.62], b); for (const y of [4.6, 9.3, 12.6, 15.9]) f.sash(0, y, 2, y < 5 ? 3 : 2.4, plain('#8a7a5c')); }
    }
    // the tower: white floors with a ribbon of windows between them, round at both ends
    const wide = 46, r = 7.6, base = 20.6, step = 3.05, floors = 13;
    for (let k = 0; k <= floors; k++) {
        const y = base + k * step, end = k === floors ? 2 : 1.15;
        m.box([wide, end, r * 2], [0, y + end / 2, -2], WHITE);
        for (const s of [-1, 1]) m.add(new CylinderGeometry(r, r, end, 26), WHITE, [s * wide / 2, y + end / 2, -2]);
        if (k === floors) break;
        m.box([wide, step - 1.1, r * 2 - .7], [0, y + step / 2 + .55, -2], DARK);
        for (const s of [-1, 1]) m.add(new CylinderGeometry(r - .35, r - .35, step - 1.1, 22), DARK, [s * wide / 2, y + step / 2 + .55, -2]);
        const front = m.face([0, 0, -2 + r - .3]);
        for (let i = 0; i < 20; i++) front.sash((i - 9.5) * 2.3, y + 2.1, 1.9, 1.75, plain('#aeb0aa'));
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = s * (.18 + i * .27), f = m.face([s * wide / 2 + Math.sin(a) * (r - .3), 0, -2 + Math.cos(a) * (r - .3)], a); f.sash(0, y + 2.1, 1.7, 1.75, plain('#aeb0aa')); }
    }
    const top = base + floors * step + 2;
    for (let i = 0; i <= 20; i++) m.box([.32, floors * step + 1.2, .5], [(i - 10) * 2.3, base + floors * step / 2 + .6, -2 + r + .05], '#e6e5dd');
    m.box([30, 3.6, 10], [0, top + 1.8, -2], WHITE); m.box([31, .5, 11], [0, top + 3.7, -2], PALE);
    m.box([11, 6.4, 8], [0, top + 7, -2], WHITE); m.box([12, .6, 9], [0, top + 10.3, -2], PALE);
    // the clock and the mast
    m.add(new CylinderGeometry(2.1, 2.1, .3, 36), '#efe9d2', [0, top + 7.2, 2.1], [Math.PI / 2, 0, 0]); m.add(new TorusGeometry(2.15, .16, 8, 40), '#b08a3e', [0, top + 7.2, 2.2]);
    m.box([.2, 1.5, .1], [0, top + 7.85, 2.32], DARK); m.box([.2, 1.2, .1], [.42, top + 7.5, 2.32], DARK, [0, 0, -.95]);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; m.box([.13, .34, .06], [Math.sin(a) * 1.75, top + 7.2 + Math.cos(a) * 1.75, 2.3], DARK, [0, 0, -a]); }
    m.add(new CylinderGeometry(.09, .2, 12, 10), SHADE, [0, top + 16.4, -2]);
    return m.done();
}

/** The tower of the trade council of the eastern bloc: two curved leaves, like a book left open. */
export function buildBookTower(): Built {
    const m = mason(68);
    for (const s of [-1, 1]) {
        for (let part = 0; part < 3; part++) {
            const turn = -s * (.28 + part * .2), x = s * (4.2 + part * 7.6), z = [0, 1.7, 5][part];
            m.box([8.2, 54, 6], [x, 27, z - 3], '#b9bdbb', [0, turn, 0]);
            const face = m.face([x + Math.sin(turn) * 0, 0, z + .1], turn);
            for (let k = 0; k < 16; k++) { face.bar(8.3, .9, .35, 0, 3 + k * 3.2, .1, '#d0d3cf'); for (let i = 0; i < 3; i++) face.sash((i - 1) * 2.6, 5 + k * 3.2, 2.1, 1.7, plain('#8f9694')); }
        }
    }
    m.box([7, 58, 7], [0, 29, -4], '#a9adab'); m.box([40, 5, 16], [0, 2.5, -2], '#a9adab');
    return m.done();
}

/** One of the seven high towers of the 1950s, the hotel on the far bank. */
export function buildHotelTower(): Built {
    const m = mason(57), stone = '#b7a88c', pale = '#cbbd9f';
    const block = (w: number, h: number, d: number, x: number, z: number, from = 0) => {
        m.box([w, h, d], [x, from + h / 2, z], stone); m.box([w + 1.2, 1, d + 1.2], [x, from + h, z], pale);
        for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.add(new CylinderGeometry(.1, .8, 5, 6), pale, [x + cx * w * .46, from + h + 3, z + cz * d * .46]);
        const face = m.face([x, 0, z + d / 2]), n = Math.floor(w / 3.4), rows = Math.floor(h / 4);
        for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) face.sash((i - (n - 1) / 2) * 3.4, from + 2.6 + k * 4, 1.5, 2.3, { cols: 1, rows: 1, frame: pale, trim: 'none', head: 'none' });
    };
    block(84, 26, 20, 0, 0); block(20, 44, 22, -30, 1); block(20, 44, 22, 30, 1); block(36, 62, 24, 0, 2); block(26, 22, 20, 0, 2, 62); block(16, 14, 14, 0, 2, 84);
    m.box([9, 7, 9], [0, 101.5, 2], pale); m.add(new CylinderGeometry(.25, 3.4, 26, 8), '#c9ae6a', [0, 118, 2]);
    m.add(new TorusGeometry(1.5, .25, 6, 20), '#d8b65f', [0, 131.5, 2]); m.box([.5, 3, .5], [0, 131.5, 2], '#d8b65f');
    return m.done();
}

const WALLS = ['#a69c86', '#8f8a7d', '#a3927a', '#97998f'];
const block = (x: number, z: number, wide: number, floors: number, turn: number, i: number): House =>
    ({ at: [x, 0, z], turn, wide, deep: 13, floors, wall: WALLS[i % 4], trim: '#c4bba4', roof: '#565a59', flat: true, seed: 300 + i, shop: i % 3 ? undefined : '#4a4038' });

/** Flats on both sides of the open ground and along the far bank. */
export const QUARTER: House[] = [
    block(-72, -16, 30, 7, Math.PI / 2, 0), block(-70, 12, 30, 8, Math.PI / 2, 1), block(78, 6, 30, 7, -Math.PI / 2, 2), block(-74, 48, 34, 7, Math.PI / 2, 3),
    ...Array.from({ length: 7 }, (_, i) => block(-122 + i * 27 + (i > 3 ? 104 : 0), -140 - i % 2 * 8, 25, 6 + i * 3 % 3, 0, i + 4)),
];

/** A street mast with two lamps; the light itself is drawn apart. */
export function mast(m: ReturnType<typeof mason>, x: number, z: number) {
    m.add(new CylinderGeometry(.08, .15, 9, 10), '#5c6362', [x, 4.5, z]);
    for (const s of [-1, 1]) { m.box([1.7, .07, .07], [x + s * .85, 9.1, z], '#5c6362', [0, 0, s * .12]); m.add(new BoxGeometry(.9, .16, .34), '#4a5150', [x + s * 1.9, 9.24, z]); }
}

export const MASTS: [number, number][] = [[-34, -4], [-16, 22], [18, 22], [34, -4], [-34, 44], [34, 44], [-46, -36], [-23, -36], [0, -36], [23, -36], [46, -36]];

/** Kerbs, planters, the embankment wall and the lamp masts. */
export function buildForecourt(): Built {
    const m = mason(3);
    for (const [x, z] of MASTS) mast(m, x, z);
    m.box([240, 1.1, .5], [0, .55, -41], '#8b8780'); m.box([240, .18, .8], [0, 1.16, -41], '#a09c92');
    for (let i = 0; i < 40; i++) m.box([.7, 1.4, .8], [(i - 19.5) * 6, .7, -41], '#96928a');
    for (const s of [-1, 1]) for (const z of [30, 46]) {
        m.box([22, .55, 9], [s * 26, .27, z], '#9c9a92'); m.box([21.2, .1, 8.2], [s * 26, .56, z], '#3c4a2c');
    }
    for (let i = 0; i < 60; i++) m.box([1.94, .16, .3], [(i - 29.5) * 2, .08, -30], '#8f8d86');
    return m.done();
}
