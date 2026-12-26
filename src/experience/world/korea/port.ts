/* The harbour front of a Korean treaty port about 1950, in metres, fronts to +z: brick warehouses, Japanese shop houses,
   tiled Korean roofs up the hill and the brick church above them. */
import { ConeGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { mulberry32 } from '../parts';
import { mason } from '../mason';
import type { Triple } from '../../battle/machines';

type Mason = ReturnType<typeof mason>;
const TILES = ['#4b5357', '#565b5a', '#434c52', '#5c5a55'], BRICKS = ['#8f5a45', '#9a6550', '#85513f'], WOOD = ['#6d543d', '#7b6248', '#5a4636'], LIME = ['#d6cbb4', '#c9bda3', '#ddd5c3', '#b9ae98'];

/** A mason who works at another place and turn: everything he lays is moved there. */
export function warehouse(m: Mason, x: number, z: number, wide: number, deep: number, tone: number) {
    const high = 5.6, brick = BRICKS[tone % 3], f = m.face([x, 0, z + deep / 2]);
    m.wall([wide, high, deep], [x, high / 2, z], brick); m.box([wide + .24, .5, deep + .24], [x, .25, z], '#a39a88');
    m.gable(wide, 2.7, deep, [x, high, z], brick, 0, true); m.add(new CylinderGeometry(.62, .62, .1, 24), '#d2c7b1', [x, high + 1.1, z + deep / 2 + .02], [Math.PI / 2, 0, 0]); m.add(new CylinderGeometry(.48, .48, .1, 24), '#2c3438', [x, high + 1.1, z + deep / 2 + .05], [Math.PI / 2, 0, 0]);
    const lean = Math.atan2(2.7, wide / 2), run = Math.hypot(2.7, wide / 2) + .5;
    for (const s of [-1, 1]) { m.box([run, .14, deep + .6], [x + s * wide / 4 + s * .12, high + 1.35, z], TILES[tone % 4], [0, 0, -s * lean]); for (let i = 0; i < Math.round(deep / .8); i++) m.box([run, .07, .12], [x + s * wide / 4 + s * .16, high + 1.45, z - deep / 2 + i * .8], '#3d4549', [0, 0, -s * lean]); }
    m.box([wide + .3, .2, .16], [x, high - .1, z + deep / 2 + .05], '#cbbfa8');
    // two sliding doors on their rail, a loft hatch with a beam and pulley
    f.bar(3.5, 3.6, .1, 0, 1.8, .03, '#26251f'); for (const s of [-1, 1]) { f.bar(1.7, 3.5, .12, s * (tone % 2 ? 1.6 : .87), 1.78, .1, '#5d6a5c'); for (const y of [.5, 1.8, 3.1]) f.bar(1.6, .12, .06, s * (tone % 2 ? 1.6 : .87), y, .18, '#4a564a'); }
    f.bar(5.4, .1, .1, 0, 3.7, .16, '#33383a'); f.bar(4, .3, .12, 0, 4.05, .06, '#cbbfa8');
    for (const s of [-1, 1]) f.sash(s * (wide / 2 - 1.1), 2.6, .95, 1.5, { cols: 3, rows: 4, frame: '#d8d0bd', trim: '#cbbfa8', head: 'flat' });
    m.box([.16, .16, 1.5], [x, high + 2.2, z + deep / 2 + .6], '#4a3c2e'); f.bar(.03, 1.1, .03, 0, high + 1.6, 1.2, '#2a2825');
}

/** Two storeys of dark boards with sliding lattice, a pent roof over the shop and grey tiles. */
export function shop(m: Mason, x: number, z: number, wide: number, deep: number, tone: number) {
    const low = 2.9, high = 5.5, wood = WOOD[tone % 3], lime = LIME[tone % 4], f = m.face([x, 0, z + deep / 2]);
    m.box([wide, high, deep], [x, high / 2, z], tone % 2 ? lime : wood); m.box([wide + .1, .35, deep + .1], [x, .18, z], '#8e8778');
    for (let i = 0; i <= Math.round(wide / 1.8); i++) f.bar(.15, high, .14, -wide / 2 + .08 + i * (wide - .16) / Math.round(wide / 1.8), high / 2, .05, '#4a3a2c');
    // open front with goods and a cloth over the door
    f.bar(wide - 1.4, 2.1, .08, 0, 1.35, .03, '#24201b'); for (let i = 0; i < Math.round(wide * 1.3); i++) if (i % 5 !== 2) f.bar(.05, 2.1, .06, -wide / 2 + .8 + i * .74, 1.35, .09, '#8a6f4f');
    f.bar(wide * .4, .62, .03, wide * .12, 2.1, .16, ['#35506b', '#8c3d31', '#5f6b46', '#c8b68e'][tone % 4]); f.bar(wide * .34, .55, .7, -wide * .24, .3, .5, '#8a7048'); for (let i = 0; i < 5; i++) m.add(new SphereGeometry(.15, 8, 6), ['#c06a3a', '#d8c070', '#7f9a55'][(i + tone) % 3], [x - wide * .24 + (i - 2) * .3, .66, z + deep / 2 + .55]);
    m.box([wide + .5, .1, 1.35], [x, low, z + deep / 2 + .55], TILES[tone % 4], [.34, 0, 0]); for (let i = 0; i < Math.round(wide / .42); i++) m.box([.1, .07, 1.35], [x - wide / 2 + i * .42, low + .07, z + deep / 2 + .55], '#3d4549', [.34, 0, 0]);
    // the sign board across the front
    f.bar(wide * .62, .62, .1, 0, 3.42, .22, ['#e2d6b8', '#384a3c', '#7a3a2e', '#d9cfae'][tone % 4]); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * wide * .13; f.bar(.3, .05, .03, u, 3.52, .28, tone % 4 === 0 || tone % 4 === 3 ? '#3a2f28' : '#e8dcc0'); f.bar(.05, .34, .03, u, 3.42, .28, tone % 4 === 0 || tone % 4 === 3 ? '#3a2f28' : '#e8dcc0'); f.bar(.24, .05, .03, u, 3.31, .28, tone % 4 === 0 || tone % 4 === 3 ? '#3a2f28' : '#e8dcc0'); }
    const n = Math.max(2, Math.round(wide / 2.6)); for (let i = 0; i < n; i++) f.sash((i - (n - 1) / 2) * (wide - 1) / n, 4.62, 1.5, 1.05, { cols: 5, rows: 3, frame: '#8a6f4f', trim: '#4a3a2c', head: 'none' });
    m.roof(wide, deep, 1.7, [x, high, z], TILES[(tone + 1) % 4], .9, .7);
}

/** A low house under a heavy Korean roof whose corners turn up. */
export function hanok(m: Mason, x: number, y: number, z: number, wide: number, deep: number, tone: number) {
    const high = 2.5, f = m.face([x, y, z + deep / 2]);
    m.box([wide + .5, 3, deep + .5], [x, y - 1.2, z], '#97907f'); m.box([wide, high, deep], [x, y + high / 2 + .2, z], LIME[tone % 4]);
    const bays = Math.round(wide / 2.1); for (let i = 0; i <= bays; i++) f.bar(.17, high, .16, (i - bays / 2) * (wide - .17) / bays, high / 2 + .2, .05, '#5f4632');
    for (let i = 0; i < bays; i++) { const u = (i - (bays - 1) / 2) * wide / bays; if (i % 2 === tone % 2) { f.bar(1.35, 1.75, .06, u, 1.2, .03, '#e6dcc2'); for (let k = -3; k <= 3; k++) f.bar(.03, 1.75, .04, u + k * .2, 1.2, .08, '#6e543c'); for (const v of [.6, 1.0, 1.4, 1.8]) f.bar(1.35, .03, .04, u, v, .08, '#6e543c'); } else f.bar(wide / bays - .2, .9, .04, u, .65, .03, '#a48f72'); }
    m.roof(wide, deep, 1.6, [x, y + high + .2, z], TILES[tone % 4], 1.1, .95);
    m.box([wide * .8, .3, .34], [x, y + high + 1.9, z], '#c9c4b6'); for (const s of [-1, 1]) for (const t of [-1, 1]) m.box([1.1, .12, .3], [x + s * (wide / 2 + .75), y + high + .33, z + t * (deep / 2 + .75)], '#3d4549', [0, s * t * -.78, s * .3]);
}

/** Dapdong church: brick, three domed towers. */
function church(m: Mason, x: number, y: number, z: number) {
    const brick = '#8d5b48', pale = '#b9ab98', at = (a: number, b: number, c: number): Triple => [x + a, y + b, z + c];
    m.box([17, 8, 34], at(0, -4, -9), '#8f8877'); m.wall([11, 8.4, 24], at(0, 4.2, -13), brick); m.gable(12, 4.4, 24.6, at(0, 8.4, -13), '#5b5f60');
    for (const [u, w, h] of [[-5, 3.6, 11], [0, 4.6, 15.5], [5, 3.6, 11]] as const) {
        const f = m.face(at(u, 0, w / 2 - .1));
        m.wall([w, h, w], at(u, h / 2, -.1), brick);
        for (const v of [.3, h * .42, h * .72, h - .2]) m.box([w + .4, .32, w + .4], at(u, v, -.1), pale);
        for (const s of [-1, 1]) m.box([.42, h, .42], at(u + s * w / 2, h / 2, w / 2 - .1), pale);
        f.sash(0, h * .57, w * .34, h * .16, { cols: 2, rows: 4, frame: pale, trim: pale, head: 'arch' }); f.sash(0, h * .85, w * .4, h * .1, { cols: 3, rows: 2, frame: pale, trim: pale, head: 'arch' });
        if (u === 0) f.door(0, 1.7, 3.1, { paint: '#4d3424', trim: pale, pediment: false }); else f.sash(0, 2.4, 1.1, 2, { cols: 2, rows: 4, frame: pale, trim: pale, head: 'arch' });
        m.add(new CylinderGeometry(w * .4, w * .44, 1.4, 8), brick, at(u, h + .7, -.1), [0, Math.PI / 8, 0]); m.add(new SphereGeometry(w * .46, 20, 12, 0, 7, 0, Math.PI / 2), '#5d7a70', at(u, h + 1.4, -.1), [0, 0, 0], [1, 1.25, 1]);
        m.add(new ConeGeometry(.22, .9, 8), '#5d7a70', at(u, h + 1.8 + w * .55, -.1)); m.box([.1, 1.3, .1], at(u, h + 2.6 + w * .55, -.1), '#d8cfb8'); m.box([.7, .1, .1], at(u, h + 2.8 + w * .55, -.1), '#d8cfb8');
    }
}

export function buildPort() {
    const m = mason(150), random = mulberry32(1950);
    // the quay: warehouses and shop houses by turns
    let x = -112;
    for (let i = 0; x < 110; i++) {
        const store = i % 4 === 1 || i % 7 === 5, wide = store ? 10.5 + random() * 2 : 7 + random() * 3;
        if (store) warehouse(m, x + wide / 2, -1, wide, 14, i); else shop(m, x + wide / 2, 1 - random() * 1.6, wide, 9, i);
        x += wide + (i % 3 ? .7 : 2.6);
    }
    // the streets climb the hill behind
    for (let row = 0; row < 4; row++) for (let i = 0; i < 17; i++) {
        const u = (i - 8) * 13 + (row % 2) * 6 + random() * 3, y = 2.2 + row * 3.1 - Math.abs(u) * .012, z = -17 - row * 11.5 - random() * 2;
        if (Math.abs(u - 26) < 13 && row > 0) continue;
        hanok(m, u, y, z, 7.5 + random() * 3.4, 5.4, i * 3 + row);
    }
    church(m, 26, 10, -40);
    // masts of the lighting along the quay
    for (let i = 0; i < 12; i++) { const u = (i - 5.5) * 19; m.box([.18, 7.4, .18], [u, 3.7, 9.6], '#5b4836'); m.box([1.6, .12, .12], [u, 6.9, 9.6], '#5b4836'); for (const s of [-.6, .6]) m.add(new CylinderGeometry(.05, .07, .2, 8), '#d9dedb', [u + s, 7.05, 9.6]); }
    return m.done(1.08);
}
