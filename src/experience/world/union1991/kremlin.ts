/* The Kremlin seen across the square in the last winter of the Union, in metres, its front to +z and drawn somewhat
   smaller than life because it stands closer. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, LatheGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import type { Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';

const RED = '#8b4033', DEEP = '#7a372c', WHITE = '#d9d4c6', GREEN = '#3f5c4c', GOLD = '#c9a04a', YELLOW = '#cda85c', SNOW = '#e4eaef';

/** Where the ruby stars shine, and the foot of the flagpole on the dome of the Senate. */
export const STARS: { at: Triple; size: number }[] = [{ at: [-22, 55.6, 0], size: 1.7 }, { at: [52, 47.6, -1], size: 1.5 }];
export const MAST: Triple = [13, 28.4, -24];

function battlements(m: ReturnType<typeof mason>, from: number, to: number) {
    const long = to - from, n = Math.round(long / 1.9);
    m.wall([long, 9, 3], [(from + to) / 2, 4.5, 0], RED); m.box([long, .3, 3.4], [(from + to) / 2, 7.9, 0], WHITE); m.box([long, .9, 3.3], [(from + to) / 2, .45, 0], '#8c867a');
    for (let i = 0; i < n; i++) {
        const x = from + (i + .5) * long / n;
        m.wall([1.2, 1.7, .7], [x, 9.8, 1.1], RED);
        for (const s of [-1, 1]) m.wall([.42, .8, .7], [x + s * .38, 10.9, 1.1], DEEP);
        m.box([1.24, .12, .74], [x, 10.68, 1.1], SNOW);
    }
}

function tower(m: ReturnType<typeof mason>, x: number, z: number, wide: number, high: number, clock: boolean) {
    m.wall([wide, high, wide], [x, high / 2, z], RED);
    for (const s of [-1, 1]) for (const t of [-1, 1]) m.box([.5, high, .5], [x + s * wide / 2, high / 2, z + t * wide / 2], '#b9a893');
    m.box([wide + .8, .5, wide + .8], [x, high, z], WHITE); m.box([wide + .5, .3, wide + .5], [x, high * .62, z], WHITE);
    const front = m.face([x, 0, z + wide / 2]);
    front.bar(wide * .4, high * .3, .2, 0, high * .15, .02, '#1f1b1a'); front.put(new CylinderGeometry(wide * .2, wide * .2, .22, 22, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), '#1f1b1a', 0, high * .3, .02); front.put(new TorusGeometry(wide * .22, .2, 6, 22, Math.PI), WHITE, 0, high * .3, .12);
    for (const u of [-.3, 0, .3]) for (const v of [.48, .78]) { front.bar(.8, 2.2, .1, u * wide, high * v, .04, '#241f1e'); front.bar(1.2, .2, .16, u * wide, high * v + 1.3, .06, WHITE); }
    for (let i = 0; i < 7; i++) front.put(new ConeGeometry(.3, 1.7, 5), WHITE, (i - 3) * wide / 6.4, high + 1, .1);
    // the narrower storey with the clock, then the green tent
    const w = wide * .7, h = wide * .8;
    m.wall([w, h, w], [x, high + h / 2, z], RED); m.box([w + .6, .4, w + .6], [x, high + h, z], WHITE);
    if (clock) for (const turn of [0, Math.PI / 2, -Math.PI / 2]) {
        const f = m.face([x, 0, z], turn);
        f.put(new CylinderGeometry(w * .4, w * .4, .2, 30).rotateX(Math.PI / 2), '#17181a', 0, high + h * .52, w / 2 + .1); f.put(new TorusGeometry(w * .4, .18, 6, 34), GOLD, 0, high + h * .52, w / 2 + .18);
        f.bar(.16, w * .3, .06, 0, high + h * .52 + w * .13, w / 2 + .26, GOLD); f.bar(.16, w * .22, .06, w * .09, high + h * .52 - .1, w / 2 + .26, GOLD, 1.2);
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; f.bar(.14, .5, .06, Math.sin(a) * w * .33, high + h * .52 + Math.cos(a) * w * .33, w / 2 + .24, GOLD, -a); }
    }
    m.add(new CylinderGeometry(w * .3, w * .56, wide * .5, 8), RED, [x, high + h + wide * .25, z], [0, Math.PI / 8, 0]);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; m.box([.5, wide * .3, .5], [x + Math.cos(a) * w * .5, high + h + wide * .2, z + Math.sin(a) * w * .5], WHITE); }
    m.add(new CylinderGeometry(.18, w * .5, wide * 1.35, 8), GREEN, [x, high + h + wide * 1.05, z], [0, Math.PI / 8, 0]);
    m.add(new SphereGeometry(.35, 10, 8), GOLD, [x, high + h + wide * 1.75, z]);
}

/** Gold onion on a white drum, with its cross. */
function onion(m: ReturnType<typeof mason>, x: number, y: number, z: number, r: number, cap = GOLD) {
    m.add(new CylinderGeometry(r * .82, r * .86, r * 2, 18), WHITE, [x, y - r, z]);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; m.box([r * .2, r * 1.3, r * .1], [x + Math.sin(a) * r * .85, y - r, z + Math.cos(a) * r * .85], '#2a2c30', [0, a, 0]); }
    m.add(new LatheGeometry([[.8, 0], [1.05, .22], [1.12, .55], [.95, .95], [.6, 1.3], [.26, 1.62], [.08, 1.95], [.03, 2.2]].map(([a, b]) => new Vector2(a * r, b * r)), 24), cap, [x, y, z]);
    m.box([.12, r * 1.1, .12], [x, y + r * 2.6, z], GOLD); m.box([r * .6, .12, .12], [x, y + r * 2.75, z], GOLD);
}

export function buildKremlin(): Built {
    const m = mason(1147);
    battlements(m, -96, -27); battlements(m, -17, 47); battlements(m, 57, 96);
    tower(m, -22, 0, 10, 24, true); tower(m, 52, -1, 9, 20, false);
    // a plain round-shouldered tower in the middle of the wall
    m.wall([7, 13, 6], [15, 6.5, .6], RED); m.box([7.6, .4, 6.6], [15, 13, .6], WHITE); m.add(new CylinderGeometry(.2, 4.4, 7, 4), GREEN, [15, 16.6, .6], [0, Math.PI / 4, 0]);
    // the Senate: long, yellow and white, under a green dome that carries the state flag
    m.box([64, 17, 14], [13, 8.5, -24], YELLOW); m.box([65, .8, 15], [13, 17, -24], WHITE); m.roof(64, 14, 2.6, [13, 17.4, -24], '#8d9c98', 0, .5);
    const front = m.face([13, 0, -17]);
    for (let i = 0; i < 19; i++) { if (Math.abs(i - 9) > 1) front.sash((i - 9) * 3.3, 13, 1.5, 3, { cols: 2, rows: 3, trim: WHITE }); front.bar(.5, 7, .3, (i - 9.5) * 3.3, 13, .1, WHITE); }
    m.add(new CylinderGeometry(6.4, 6.4, 3.4, 32), YELLOW, [13, 19.6, -24]); m.add(new CylinderGeometry(6.8, 6.8, .4, 32), WHITE, [13, 21.4, -24]);
    m.add(new SphereGeometry(6.5, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), GREEN, [13, 21.5, -24], [0, 0, 0], [1, .95, 1]);
    m.add(new CylinderGeometry(1.1, 1.3, 1.6, 14), WHITE, [13, 28, -24]);
    // the bell tower of Ivan the Great and the cathedrals behind it
    for (const [r, y, h] of [[6, 0, 22], [4.6, 22, 15], [3.4, 37, 9]]) { m.add(new CylinderGeometry(r * .95, r, h, 8), WHITE, [-58, y + h / 2, -46]); m.add(new CylinderGeometry(r * 1.06, r * 1.06, .7, 8), '#c4beae', [-58, y + h, -46]); }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; for (const [r, y] of [[5.6, 17], [4.3, 32]]) m.box([1.5, 4, .3], [-58 + Math.sin(a) * r, y, -46 + Math.cos(a) * r], '#2c2e33', [0, a, 0]); }
    onion(m, -58, 52, -46, 3.6);
    m.box([26, 15, 18], [-82, 7.5, -44], WHITE); for (const [x, z, r] of [[-82, -44, 3], [-90, -38, 2], [-74, -38, 2], [-90, -50, 2], [-74, -50, 2]]) onion(m, x, 19 + r, z, r);
    m.box([20, 16, 15], [-36, 8, -48], WHITE); for (const [x, z] of [[-36, -48], [-42, -44], [-30, -44]]) onion(m, x, 21, z, 2.1, '#8f9ba3');
    return m.done();
}

/** A five-pointed star with some thickness, one metre from middle to tip. */
export function starShape() {
    return new ShapeGeometry(new Shape(Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? .4 : 1, a = k / 10 * Math.PI * 2; return new Vector2(Math.sin(a) * r, Math.cos(a) * r); })));
}

/** What December leaves on the square: snow on the roofs, heaps along the kerb, tracks, and a New Year tree's stand. */
export function buildDrifts(): Built {
    const m = mason(12);
    for (let i = 0; i < 46; i++) { const x = (i - 23) * 1.7 + Math.sin(i * 7) * .5, s = .5 + (Math.sin(i * 3.7) + 1) * .3; if (Math.abs(x) < 3 || Math.abs(x + 8) < 2) continue; m.add(new SphereGeometry(1, 12, 7), i % 3 ? SNOW : '#d3dbe2', [x, .05, 9.7 + Math.sin(i * 2.3) * .2], [0, i, 0], [1.1 * s + .3, .55 * s, .55]); }
    for (let i = 0; i < 30; i++) m.add(new SphereGeometry(1, 10, 6), SNOW, [(i - 15) * 2.9 + Math.cos(i * 5), .03, 16.2 + Math.sin(i * 1.9) * .4], [0, i, 0], [1.6, .4 + (i % 4) * .08, .8]);
    m.box([4.7, .12, 3.4], [8.2, 3.08, 3.75], SNOW); for (const s of [-1, 1]) m.box([4.4, .1, 2.7], [s * 4.8, 2.99, 7.15], SNOW, [.18, 0, 0]);
    m.box([3.6, .08, 1.75], [-5.2, 2.46, 11.9], SNOW); m.box([3.9, .12, .4], [-8.35, 3.05, -7.12], SNOW);
    for (const x of [-14.6, 14.6]) for (const z of [-8, 2]) m.box([2.3, .09, .42], [x * .86, .62, z], SNOW);
    for (let i = 0; i < 5; i++) m.box([25.4 - i * .2, .05, .3], [0, .19 + i * .164, -10 - i * .42], SNOW);
    m.add(new BoxGeometry(1.4, .5, 1.4), '#5b4532', [-6.6, .25, -1.2]);
    return m.done();
}
