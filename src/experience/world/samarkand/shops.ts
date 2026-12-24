/* One vaulted shop of the market, its goods and its awning. The wall stands at z = .9, buyers at z = 6 and beyond. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, Vector2 } from 'three';
import { mulberry32 } from '../parts';
import { HUE, type Front } from './site';

const DYES = ['#8f3a2c', '#b9812f', '#2d5a63', '#6d3247', '#37507a', '#a8552f', '#c9b48a', '#54683f'];
const pick = <T,>(list: T[], v: number) => list[Math.floor(v * list.length) % list.length];
const WALL = .9, WIDE = 6.52;

/** A round vessel turned on a wheel. `line` is [radius, height] from the foot up. */
export const turned = (line: [number, number][], sides = 14) => new LatheGeometry(line.map(([r, h]) => new Vector2(r, h)), sides);
export const JAR: [number, number][] = [[0, 0], [.2, 0], [.34, .2], [.4, .45], [.34, .72], [.18, .88], [.17, 1], [.23, 1.05], [.19, 1.04], [.14, .95], [0, .9]];
const BOWL: [number, number][] = [[0, 0], [.1, 0], [.12, .05], [.25, .15], [.32, .26], [.3, .26], [.2, .13], [0, .08]];
const EWER: [number, number][] = [[0, 0], [.13, 0], [.09, .06], [.2, .2], [.23, .36], [.14, .52], [.06, .64], [.07, .82], [.11, .88], [.05, .86], [0, .8]];

export function sack(f: Front, x: number, y: number, z: number, heap: string, rand: () => number) {
    const s = .8 + rand() * .3;
    f.put('cloth', turned([[0, 0], [.33, 0], [.42, .16], [.42, .42], [.36, .56], [.4, .62], [.34, .6], [.3, .52]], 12), '#c9b388', [x, y, z], [0, rand() * 3, 0], [s, s, s], .6);
    f.put('plain', new SphereGeometry(.36, 14, 7, 0, 7, 0, Math.PI / 2), heap, [x, y + .5 * s, z], undefined, [s, s * (.7 + rand() * .3), s]);
}
export function basket(f: Front, x: number, y: number, z: number, heap: string, rand: () => number, fruit = 0) {
    f.drum('cloth', .32, .44, .26, [x, y + .13, z], '#a07a49', 14, 5, 1);
    f.drum('plain', .47, .47, .05, [x, y + .27, z], '#8a653a', 14);
    if (!fruit) { f.put('plain', new ConeGeometry(.41, .34, 16), heap, [x, y + .43, z]); return; }
    for (let k = 0; k < 3; k++) for (let i = 0, n = [7, 4, 1][k]; i < n; i++) { const a = i / n * 6.28 + k * .5, q = [.29, .16, 0][k]; f.ball('plain', [fruit, fruit * .92, fruit], [x + Math.cos(a) * q, y + .31 + k * fruit * 1.35, z + Math.sin(a) * q], i % 3 === 1 && rand() > .4 ? '#c7772e' : heap, 8); }
}

function bolts(f: Front, x: number, y: number, z: number, long: number, high: number, rand: () => number) {
    for (let u = -long / 2 + .17; u < long / 2 - .1; u += .3) for (let v = 0; v < high; v++) if (rand() > .12)
        f.put('cloth', new CylinderGeometry(.13, .13, .8, 9), pick(DYES, rand()), [x + u, y + .13 + v * .25, z], [Math.PI / 2, 0, rand() * .08], undefined, .5);
}

const pileOfCarpets = (f: Front, x: number, y: number, z: number, n: number, rand: () => number, wide = 2.3) => {
    for (let i = 0; i < n; i++) f.box('cloth', [wide + rand() * .2, .11, 1.4 + rand() * .2], [x, y + .06 + i * .115, z], pick(DYES, rand()), [0, (rand() - .5) * .12, 0], .8);
    f.put('carpet', new PlaneGeometry(wide, 1.4).rotateX(-Math.PI / 2), '#ffffff', [x, y + n * .115 + .02, z]);
};
export const hungCarpet = (f: Front, x: number, y: number, z: number, wide: number, high: number, turn = 0) =>
    f.put('carpet', new BoxGeometry(wide, high, .05), '#ffffff', [x, y - high / 2, z], [0, turn, 0]);
export { pileOfCarpets };

/** Sagging cloth on two poles, tied back to the wall. */
export function awning(f: Front, wide: number, near: number, far: number, high: number, colour: string, stripe: string, rand: () => number, x = 0) {
    const n = 14, fall = .9 + rand() * .3, deep = far - near;
    for (let s = 0; s < n; s++) {
        const g = new PlaneGeometry(wide / n, deep, 1, 10).rotateX(-Math.PI / 2), p = g.attributes.position, mid = -wide / 2 + (s + .5) * wide / n;
        for (let i = 0; i < p.count; i++) {
            const u = (mid + p.getX(i)) / (wide / 2), v = p.getZ(i) / deep + .5;
            p.setXYZ(i, mid + p.getX(i), high - v * fall - Math.sin(v * Math.PI) * .32 * (1.15 - u * u * .7) + Math.sin(u * 9 + v * 4) * .025, near + v * deep);
        }
        g.computeVertexNormals();
        f.put('cloth', g, s % 4 === 1 ? stripe : colour, [x, 0, 0]);
        // the hem hangs in tongues
        const hem = new PlaneGeometry(wide / n * .98, .42, 1, 2), q = hem.attributes.position;
        for (let i = 0; i < q.count; i++) if (q.getY(i) < -.1) q.setX(i, q.getX(i) * .55);
        f.put('cloth', hem, s % 4 === 1 ? colour : stripe, [x + mid, high - fall - .2, far + .01]);
    }
    for (const k of [-1, 1]) {
        const px = x + k * (wide / 2 - .06);
        f.rod([px, 0, far - .05], [px + k * .05, high - fall + .22, far], .065, HUE.oak);
        f.rod([px + k * .05, high - fall + .1, far], [px + k * .5, .05, far + 1.1], .014, '#b9a27a', 'plain', 4);
        f.ball('plain', [.09, .12, .09], [px + k * .05, high - fall + .26, far], HUE.wood, 8);
    }
    f.rod([x - wide / 2, high - fall + .02, far], [x + wide / 2, high - fall + .02, far], .045, HUE.oak);
    f.rod([x - wide / 2, high + .02, near], [x + wide / 2, high + .02, near], .05, HUE.oak);
}

/** Reeds on poplar poles: the roof of most stalls in Samarkand. */
function reeds(f: Front, wide: number, near: number, far: number, high: number, rand: () => number) {
    for (const k of [-1, 1]) for (const z of [far - .1]) f.rod([k * (wide / 2 - .15), 0, z], [k * (wide / 2 - .15), high - .16, z], .085, HUE.oak);
    for (const z of [near + .1, (near + far) / 2, far - .1]) f.rod([-wide / 2, high - .08 - (z - near) * .05, z], [wide / 2, high - .08 - (z - near) * .05, z], .06, HUE.wood);
    for (let i = 0; i < 46; i++) { const x = -wide / 2 + (i + .5) * wide / 46; f.rod([x, high, near - .1], [x + (rand() - .5) * .05, high - (far - near) * .05, far + rand() * .45], .05, pick(['#b99d63', '#a88c55', '#c8ae76', '#957a49'], rand()), 'plain', 5); }
}

const lamp = (f: Front, x: number, y: number, z: number) => {
    f.rod([x, y + .9, z], [x, y + .2, z], .012, HUE.brass, 'plain', 4);
    f.drum('plain', .07, .17, .1, [x, y - .08, z], HUE.brass, 10); f.drum('glow', .14, .1, .22, [x, y + .08, z], '#ffc67a', 10); f.drum('plain', .13, .03, .12, [x, y + .25, z], HUE.brass, 10);
};

/** The goods of a shop: 0 cloth, 1 spice and grain, 2 pots, 3 copper, 4 melons and bread. */
function goods(f: Front, kind: number, rand: () => number) {
    const back = -2.95;
    if (kind === 0) {
        for (const y of [.7, 1.75, 2.8]) { f.box('plain', [3.9, .07, .95], [0, y, back + .4], HUE.oak); bolts(f, 0, y + .04, back + .42, 3.8, 3, rand); }
        for (const k of [-1, 1]) hungCarpet(f, k * 1.95, 3.6, -.5, 1.5, 2.7, Math.PI / 2 * k);
        f.box('plain', [4.5, .5, 1.7], [0, .25, 4.6], HUE.oak);
        pileOfCarpets(f, -1.05, .5, 4.6, 5 + Math.floor(rand() * 4), rand); bolts(f, 1.25, .5, 4.7, 1.9, 2, rand);
        for (let i = 0; i < 3; i++) f.put('cloth', new CylinderGeometry(.17, .17, 2.1, 10), pick(DYES, rand()), [2.75, 1, 3.2 + i * .4], [.16, 0, .06], undefined, .5);
    } else if (kind === 1) {
        for (const y of [1, 2]) { f.box('plain', [3.9, .07, .7], [0, y, back + .3], HUE.oak); for (let i = 0; i < 6; i++) f.put('plain', turned(JAR, 10), pick(['#a9643f', '#8a4e33', HUE.turquoise, '#d8cdb0'], rand()), [-1.6 + i * .64, y + .03, back + .3], undefined, [.62, .62, .62]); }
        const heaps = ['#b4471f', '#d29a28', '#7d6b2c', '#a62a22', '#ddc48c', '#5c3a24', '#c8742a', '#87903e'];
        for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) sack(f, -2.1 + i * 1.05 + rand() * .1, r ? .32 : 0, 5.15 - r * .95, heaps[(i + r * 3) % 8], rand);
        f.box('plain', [5.2, .32, .9], [0, .16, 4.2], HUE.oak);
        f.rod([-.5, 1.05, 4.7], [.5, 1.12, 4.7], .02, HUE.brass); for (const k of [-1, 1]) { f.drum('plain', .02, .17, .06, [k * .5, .82, 4.7], HUE.brass, 12); f.rod([k * .5, 1.08, 4.7], [k * .5, .84, 4.7], .008, HUE.brass, 'plain', 4); }
    } else if (kind === 2) {
        const glaze = ['#2a8f98', '#e4dfcf', '#2c4f86', '#a9643f', '#e4dfcf'];
        for (const y of [.6, 1.4, 2.2, 3]) { f.box('plain', [3.9, .07, .7], [0, y, back + .3], HUE.oak); for (let i = 0; i < 8; i++) f.put('glaze', turned(rand() > .5 ? JAR : BOWL, 12), pick(glaze, rand()), [-1.7 + i * .48, y + .03, back + .3], undefined, [.6, .6, .6]); }
        f.box('plain', [4.6, .45, 1.3], [0, .22, 4.5], HUE.oak);
        for (let i = 0; i < 8; i++) { const x = -1.95 + i * .56; for (let k = 0, n = 1 + Math.floor(rand() * 5); k < n; k++) f.put('glaze', turned(BOWL, 16), pick(glaze, rand()), [x, .45 + k * .09, 4.72 + (i % 2) * -.5], undefined, [.85, .85, .85]); }
        for (let i = 0; i < 6; i++) f.put('plain', turned(JAR, 16), pick(['#a9643f', '#b87449', '#8f5335'], rand()), [-2.6 + i * 1.02 + rand() * .2, 0, 5.75 + rand() * .3], [0, 0, 0], [.95, 1 + rand() * .25, .95]);
    } else if (kind === 3) {
        for (let i = 0; i < 9; i++) f.put('plain', new CylinderGeometry(.42 - (i % 3) * .07, .38 - (i % 3) * .07, .05, 20), pick(['#b87a3e', '#c39a4e', '#a5642f'], rand()), [-1.7 + (i % 5) * .85, 1.4 + Math.floor(i / 5) * 1.05, back + .1], [Math.PI / 2, 0, 0]);
        f.box('plain', [3.9, .07, .7], [0, .8, back + .35], HUE.oak);
        f.box('plain', [4.6, .62, 1.3], [0, .31, 4.5], HUE.oak); f.put('carpet', new BoxGeometry(4.7, .05, 1.4), '#ffffff', [0, .64, 4.5]);
        for (let i = 0; i < 9; i++) f.put('plain', turned(rand() > .4 ? EWER : BOWL, 14), pick(['#c39a4e', '#b87a3e', '#cbb27a'], rand()), [-2 + i * .5, .67, 4.3 + (i % 2) * .45], [0, rand() * 6, 0], [1, .9 + rand() * .35, 1]);
        for (const x of [-1.5, 0, 1.5]) lamp(f, x, 2.75, 3.4);
    } else {
        f.box('plain', [4.8, .36, 1.9], [0, .18, 4.7], HUE.oak);
        for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) for (let k = 0; k < 2; k++) f.ball('plain', [.3, .22, .22], [-2 + i * .5 + j * .25, .56 + j * .34, 4.35 + k * .45], pick(['#c9a23c', '#9fa04a', '#d8b65a', '#7f8a3a'], rand()), 10);
        for (let i = 0; i < 3; i++) basket(f, 1.5 + (i % 2) * .75, .36, 4.2 + i * .42, pick(['#a4302a', '#c9882f', '#6e2a3c'], rand()), rand, .1);
        for (let i = 0; i < 12; i++) f.drum('plain', .28, .25, .09, [-1.5 + (i % 6) * .6, 1.52 + Math.floor(i / 6) * .1, back + .4], '#c98f4c', 14);
        f.box('plain', [3.9, .07, .8], [0, 1.45, back + .4], HUE.oak);
    }
}

/** A brick bay: pointed vault, tiled frame, low dome. */
export function shop(f: Front, kind: number, seed: number) {
    const rand = mulberry32(700 + seed * 31), h = 6.9, open = 4.5, spring = 2.55, tone = pick([HUE.brick, HUE.pale, '#c8ac82'], rand());
    f.gate('brick', WIDE, h, 4.2, open, spring, WALL, tone);
    f.box('brick', [WIDE, h, .4], [0, h / 2, -3.4], HUE.worn);
    f.box('brick', [WIDE, .4, 1.4], [0, h - .2, -4.2], tone);
    f.box('plain', [open + .1, .1, 4.4], [0, .05, -1], '#a78b66');
    // glazed frame
    const top = 5.75;
    f.gate('vine', open + .74, top, .08, open + .02, spring, WALL + .08, '#ffffff', 1.9);
    f.rope(open, spring, .12, WALL + .02, HUE.turquoise);
    for (const k of [-1, 1]) {
        f.box('glaze', [.09, top, .14], [k * (open / 2 + .4), top / 2, WALL + .05], HUE.turquoise);
        f.box('plain', [.5, 1.15, .2], [k * (open / 2 + .2), .57, WALL + .06], HUE.marble);
        f.box('banna', [.4, h - .9, .16], [k * (WIDE / 2 - .19), (h - .9) / 2, WALL + .05], '#ffffff', undefined, 3.2);
    }
    f.box('glaze', [open + .9, .09, .14], [0, top, WALL + .05], HUE.turquoise);
    f.box('band', [WIDE, .56, .12], [0, h - .72, WALL + .05], '#ffffff', undefined, 1.12, .56);
    f.box('brick', [WIDE + .02, .16, .5], [0, h - .34, WALL + .02], HUE.pale);
    for (let i = 0; i < 12; i++) f.box('plain', [.22, .2, .24], [-WIDE / 2 + (i + .5) * WIDE / 12, h - .16, WALL + .08], HUE.pale);
    f.box('brick', [WIDE + .02, .14, .62], [0, h + .02, WALL - .02], HUE.pale);
    f.box('brick', [WIDE, .5, .3], [0, h + .3, WALL - .1], tone);
    for (let i = 0; i < 6; i++) f.blind('brick', .62, .28, -WIDE / 2 + (i + .5) * WIDE / 6, h + .55, WALL - .1, tone);
    // dome over the vault, with its smoke hole
    f.drum('brick', 2.5, 2.4, .7, [0, h + .3, -2.1], HUE.worn, 24);
    f.put('brick', turned([[2.42, 0], [2.36, .5], [2.05, 1.05], [1.5, 1.5], [.8, 1.78], [.34, 1.85]], 28), HUE.pale, [0, h + .62, -2.1]);
    f.drum('plain', .36, .32, .3, [0, h + 2.55, -2.1], HUE.worn, 12); f.drum('plain', .24, .24, .02, [0, h + 2.71, -2.1], HUE.dark, 12);
    lamp(f, 0, 3.5, -.8);
    goods(f, kind, rand);
    const shade = seed % 5;
    if (shade === 1 || shade === 3) reeds(f, 5.6, WALL, 5.6, 3.95, rand);
    else if (shade !== 4 || kind === 1) awning(f, 5.5, WALL + .1, 5.7 + rand() * .4, 4.15 + rand() * .3, pick(['#d8c7a2', '#a4573a', '#d3bd8f', '#4b6a78', '#b88a45'], rand()), pick(['#7c3530', '#e2d6b8', '#36526e'], rand()), rand);
    else { f.rod([-2.6, 3.6, 2.6], [2.6, 3.6, 2.6], .04, HUE.oak); for (const k of [-1, 1]) f.rod([k * 2.5, 0, 2.6], [k * 2.5, 3.7, 2.6], .07, HUE.oak); hungCarpet(f, -1.75, 3.6, 2.6, 1.35, 2.2); hungCarpet(f, 1.75, 3.6, 2.6, 1.35, 2); }
}
