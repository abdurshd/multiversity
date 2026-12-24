/* The Palace of Westminster in perpendicular Gothic, sized like the scene it stands in; fronts to +z. */
import { ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import type { Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';
import type { Courses } from '../masonry';
import { finial, strut, type Face, type Mason } from './ornament';

/** Honey-coloured Anston stone. */
export const ANSTON: Courses = { mortar: '#8b7c5d', course: .8, long: 2.3, flemish: false, vary: .22, joint: .03 };
const PALE = '#c6b68d', DARK = '#97875f', LEAD = '#5b6462', GOLD = '#c39a42';

/** A crocketed pinnacle standing on `at`. */
function pinnacle(m: Mason, at: Triple, high: number, colour = PALE) {
    const [x, y, z] = at, w = high * .13;
    m.box([w * 1.5, high * .36, w * 1.5], [x, y + high * .18, z], colour);
    for (const s of [-1, 1]) for (const [a, b] of [[s, 0], [0, s]]) m.add(new ConeGeometry(w * .62, high * .16, 4), colour, [x + a * w * .55, y + high * .44, z + b * w * .55], [0, Math.PI / 4, 0]);
    m.add(new ConeGeometry(w * .95, high * .62, 4), colour, [x, y + high * .68, z], [0, Math.PI / 4, 0]);
    for (let i = 1; i < 5; i++) { const t = i / 5, r = w * .72 * (1 - t); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.add(new SphereGeometry(w * .16, 5, 4), colour, [x + a * r, y + high * (.38 + .58 * t), z + b * r]); }
    m.add(new SphereGeometry(w * .26, 7, 5), GOLD, [x, y + high, z]);
}

/** A tall window split by stone mullions, with pointed lights at the top. */
function tracery(face: Face, x: number, y: number, w: number, h: number, lights: number, transoms = 1) {
    face.sash(x, y, w, h, { cols: lights * 2, rows: Math.round(h / .55), trim: 'none', frame: '#6e6549' });
    for (let i = 0; i <= lights; i++) face.bar(.13, h + .1, .24, x + (i / lights - .5) * w, y, .1, PALE);
    for (let i = 1; i <= transoms; i++) face.bar(w, .12, .22, x, y - h / 2 + h * i / (transoms + 1), .1, PALE);
    for (let i = 0; i < lights; i++) for (const s of [-1, 1]) face.bar(w / lights * .62, .1, .2, x + ((i + .5) / lights - .5) * w + s * w / lights * .23, y + h / 2 - .22, .1, PALE, -s * .85);
    face.bar(w + .5, .16, .34, x, y + h / 2 + .13, .14, PALE); for (const s of [-1, 1]) face.bar(.14, .5, .34, x + s * (w / 2 + .18), y + h / 2 - .05, .14, PALE);
    face.bar(w + .3, .14, .34, x, y - h / 2 - .08, .14, PALE);
}

/** Rows of small blind panels, the pattern that covers every spare bit of these walls. */
function panels(face: Face, x: number, y: number, w: number, h: number, n: number, shields = false) {
    face.bar(w, .1, .16, x, y + h / 2, .08, PALE); face.bar(w, .1, .16, x, y - h / 2, .08, PALE);
    for (let i = 0; i <= n; i++) face.bar(.08, h, .14, x + (i / n - .5) * w, y, .07, PALE);
    if (shields) for (let i = 0; i < n; i++) face.bar(w / n * .5, h * .5, .12, x + ((i + .5) / n - .5) * w, y, .05, i % 2 ? DARK : PALE);
}

const battlement = (face: Face, from: number, to: number, y: number) => {
    face.bar(to - from, .7, .4, (from + to) / 2, y + .35, -.1, PALE); face.bar(to - from, .14, .56, (from + to) / 2, y + .02, -.02, PALE);
    for (let i = 0, n = Math.round((to - from) / 1.1); i < n; i++) { const x = from + (i + .5) * (to - from) / n; face.bar(.62, .6, .4, x, y + 1, -.1, PALE); face.bar(.72, .1, .5, x, y + 1.32, -.1, PALE); }
};

/** 140 units of river front with the Central Lobby lantern and the Victoria Tower at its left end. */
export function buildParliament(): Built {
    const m = mason(71), W = 140, D = 22, H = 17.4, f = D / 2, wall = '#b3a27a';
    m.wall([W, H, D], [0, H / 2, 0], wall); m.box([W + .8, 1.2, D + .8], [0, .6, 0], DARK);
    m.roof(W - 6, 13, 5.4, [0, H + .2, -1], LEAD, 2, 0);
    for (let i = 0; i < 24; i++) m.box([.1, .9, .1], [-W / 2 + 6 + i * 5.55, H + 6, -1], GOLD);
    const front = m.face([0, 0, f]), bays = 28, step = W / bays;
    for (let i = 0; i < bays; i++) {
        const x = (i - (bays - 1) / 2) * step;
        if (x < -54) continue;
        tracery(front, x, 3.4, 2.7, 2.7, 3, 0); tracery(front, x, 8, 2.9, 3.7, 4, 1); tracery(front, x, 13.4, 2.7, 3, 3, 1);
        panels(front, x, 5.65, 3.4, .85, 5, true); panels(front, x, 10.95, 3.4, 1.1, 5, true); panels(front, x, 15.9, 3.4, .9, 6);
    }
    for (let i = 0; i <= bays; i++) {
        const x = Math.max(-W / 2 + .6, Math.min(W / 2 - .6, (i - bays / 2) * step));
        if (x < -53.5) continue;
        // stepped buttress with a canopied niche, ending in a pinnacle
        front.bar(1.15, 6, 1.25, x, 3, .6, PALE); front.bar(1, 6, .95, x, 9, .45, PALE); front.bar(.85, 6.2, .7, x, 15, .35, PALE);
        for (const y of [6, 12, 17.6]) front.bar(1.3, .2, 1.2, x, y, .5, DARK);
        for (const y of [8.4, 14]) { front.bar(.5, 1.7, .1, x, y, y < 10 ? .95 : .72, DARK); front.bar(.26, 1.2, .2, x, y - .1, y < 10 ? 1.02 : .8, '#d2c49c'); front.bar(.6, .22, .3, x, y + 1, y < 10 ? 1.02 : .8, PALE); }
        pinnacle(m, front.spot(x, H + .3, .35), i % 4 ? 3.6 : 5.6);
    }
    battlement(front, -53, W / 2, H);
    // pavilions breaking the long roofline
    for (const x of [-20, 24, 58]) {
        m.wall([9.6, H + 6.5, 9], [x, (H + 6.5) / 2, f - 4.2], wall);
        const leaf = m.face([x, 0, f + .3]);
        tracery(leaf, 0, 8, 4, 3.8, 5, 1); tracery(leaf, 0, 13.4, 4, 3, 5, 1); tracery(leaf, 0, 20.4, 4, 3.4, 5, 1); tracery(leaf, 0, 3.4, 4, 2.7, 5, 0); panels(leaf, 0, 17.4, 8.6, 1.5, 12, true); panels(leaf, 0, 10.95, 6, 1.1, 8, true); panels(leaf, 0, 5.65, 6, .85, 8, true);
        battlement(leaf, -4.6, 4.6, H + 6.5); m.roof(8, 7.4, 6.2, [x, H + 6.6, f - 4.2], LEAD, 3.2, 0);
        for (const [u, v] of [[-1, 0], [1, 0], [-1, -8.8], [1, -8.8]]) { m.add(new CylinderGeometry(.75, .85, H + 8, 8), PALE, [x + u * 4.7, (H + 8) / 2, f + .2 + v]); m.add(new ConeGeometry(.85, 4.4, 8), LEAD, [x + u * 4.7, H + 10.2, f + .2 + v]); finial(m, [x + u * 4.7, H + 12.3, f + .2 + v], 1.3, GOLD); }
    }
    // the octagonal lantern over the Central Lobby
    const lobby = (r: number, y: number, h: number, colour = wall) => m.add(new CylinderGeometry(r, r, h, 8), colour, [0, y + h / 2, 0], [0, Math.PI / 8, 0]);
    lobby(4.8, H, 8); lobby(5.1, H + 8, .5, PALE); lobby(3.7, H + 8, 8); lobby(4, H + 16, .5, PALE);
    for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, s = Math.sin(a), c = Math.cos(a), b = a + Math.PI / 8;
        tracery(m.face([s * 4.44, 0, c * 4.44], a), 0, H + 4.6, 2.1, 5, 2, 1); tracery(m.face([s * 3.42, 0, c * 3.42], a), 0, H + 12, 1.7, 5.4, 2, 1);
        for (const [r, y, h] of [[4.8, H + 8.4, 4], [3.7, H + 16.4, 3.6]]) pinnacle(m, [Math.sin(b) * r, y, Math.cos(b) * r], h);
    }
    m.add(new ConeGeometry(3.5, 14, 8), LEAD, [0, H + 23.4, 0], [0, Math.PI / 8, 0]);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; strut(m, [Math.sin(a) * 3.5, H + 16.4, Math.cos(a) * 3.5], [0, H + 30.4, 0], .22, PALE); }
    finial(m, [0, H + 30, 0], 3, GOLD);

    // Victoria Tower
    const vx = -62, vz = -2, V = 60;
    m.wall([16, V, 16], [vx, V / 2, vz], '#b8a77e'); m.box([17, 1.4, 17], [vx, .7, vz], DARK);
    for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const leaf = m.face([vx + Math.sin(turn) * 8, 0, vz + Math.cos(turn) * 8], turn);
        for (const x of [-3.9, 0, 3.9]) { tracery(leaf, x, 30, 2.5, 10.5, 3, 2); tracery(leaf, x, 45, 2.5, 12, 3, 3); }
        for (const y of [21.5, 37, 53]) panels(leaf, 0, y, 13.4, 2.4, 15, true);
        leaf.bar(16.4, .4, .7, 0, 19.6, .2, PALE); leaf.bar(16.4, .4, .7, 0, 57, .2, PALE); panels(leaf, 0, 58.4, 13.4, 1.8, 20);
        battlement(leaf, -7.4, 7.4, V);
        if (turn === 0) {
            leaf.bar(8, 12, .3, 0, 7.4, .1, '#4a412f'); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { leaf.bar(.5, 11 - k * .4, 1.1 - k * .3, s * (4.4 - k * .5), 5.8, .5, k % 2 ? DARK : PALE); leaf.bar(5.6 - k * .7, .5, 1.1 - k * .3, s * (2.2 - k * .2), 12.8 - k * .4, .5, k % 2 ? DARK : PALE, -s * .62); }
            for (let i = -4; i <= 4; i++) leaf.bar(.12, 9, .12, i * .72, 5, .32, '#221e19'); panels(leaf, 0, 17, 13.4, 2.4, 11, true);
        }
        for (const x of [-1.95, 1.95, -5.9, 5.9]) leaf.bar(.55, 37, .55, x, 38.4, .22, PALE);
    }
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
        const x = vx + s * 8, z = vz + t * 8;
        m.add(new CylinderGeometry(1.35, 1.5, V + 5, 8), PALE, [x, (V + 5) / 2, z]);
        for (let y = 6; y < V; y += 6) m.add(new CylinderGeometry(1.62, 1.62, .3, 8), DARK, [x, y, z]);
        for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; pinnacle(m, [x + Math.sin(a) * 1.3, V + 4.6, z + Math.cos(a) * 1.3], 2.2); }
        m.add(new CylinderGeometry(1.05, 1.15, 3.4, 8), PALE, [x, V + 6.6, z]); m.add(new ConeGeometry(1.3, 4.6, 8), PALE, [x, V + 10.6, z]); finial(m, [x, V + 12.6, z], 2, GOLD);
    }
    m.roof(12, 12, 4, [vx, V + .2, vz], LEAD, 5, 0); m.add(new CylinderGeometry(.12, .22, 14, 8), '#e5e0d0', [vx, V + 11, vz]);
    return m.done(1);
}

/** The clock tower, 77 units to the tip; the dials are drawn apart so they can glow. */
export function buildClockTower(): Built {
    const m = mason(73), S = 8, wall = '#b8a77d', top = 43.4;
    m.wall([S, top, S], [0, top / 2, 0], wall); m.box([S + 1.2, 1.6, S + 1.2], [0, .8, 0], DARK);
    for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const c = Math.cos(turn), s = Math.sin(turn), leaf = m.face([s * S / 2, 0, c * S / 2], turn);
        // the shaft: three tall panelled strips, slits of windows between the ribs
        for (const x of [-2.4, 0, 2.4]) {
            for (let k = 0; k < 7; k++) {
                const y = 5.4 + k * 5.6;
                leaf.bar(1.9, .16, .22, x, y - 2.5, .1, PALE); for (const e of [-1, 1]) leaf.bar(1, .13, .2, x + e * .42, y + 2.35, .1, PALE, -e * .8);
                leaf.sash(x, y, .5, 3.4, { cols: 1, rows: 7, trim: 'none', frame: PALE }); for (const e of [-1, 1]) leaf.bar(.12, 4.9, .2, x + e * .55, y, .1, PALE);
            }
            for (const e of [-1, 1]) leaf.bar(.26, 40, .42, x + e * 1.18, 22, .18, PALE);
        }
        for (const y of [2.6, 13.6, 24.8, 36, 41.6]) leaf.bar(S + .5, .34, .6, 0, y, .22, PALE);
        panels(leaf, 0, 42.6, 7.6, 1.5, 14, true);
        // stage by stage the clock room steps outwards
        for (const [i, y] of [43.5, 43.95, 44.4].entries()) leaf.bar(S + .6 + i * .5, .46, .5 + i * .24, 0, y, .1 + i * .12, i % 2 ? DARK : PALE);
        const dial = m.face([s * 4.7, 0, c * 4.7], turn);
        for (const x of [-4.4, 4.4]) dial.bar(.5, 9.6, .5, x, 49.2, .1, PALE);
        dial.put(new TorusGeometry(3.75, .24, 8, 48), GOLD, 0, 49, .06); dial.put(new TorusGeometry(4.1, .14, 6, 48), PALE, 0, 49, .08);
        for (const [x, y] of [[-3.6, 45.4], [3.6, 45.4], [-3.6, 52.6], [3.6, 52.6]]) { dial.put(new TorusGeometry(.42, .09, 6, 14), GOLD, x, y, .06); dial.put(new SphereGeometry(.24, 8, 6), GOLD, x, y, .06); }
        dial.bar(9.4, .5, .7, 0, 44.5, .2, GOLD); dial.bar(9.7, .5, .8, 0, 53.7, .2, PALE); panels(dial, 0, 54.5, 9, 1, 18, true);
        // open arches of the belfry
        const bell = m.face([s * 4.3, 0, c * 4.3], turn);
        for (let i = 0; i < 7; i++) { const x = (i - 3) * 1.16; bell.bar(.86, 3.4, .1, x, 57.1, -.5, '#1d1c1a'); bell.bar(.24, 4, .5, x - .58, 57.2, 0, PALE); for (const e of [-1, 1]) bell.bar(.56, .13, .4, x + e * .25, 58.9, 0, PALE, -e * .85); for (let k = 0; k < 6; k++) bell.bar(.8, .06, .3, x, 55.8 + k * .52, -.3, '#5d5743'); }
        bell.bar(.24, 4, .5, 4.06, 57.2, 0, PALE); bell.bar(8.8, .4, .8, 0, 59.6, .1, PALE); battlement(bell, -4.2, 4.2, 59.7);
        // iron roof with two rows of gilded dormers
        for (const [n, y, out] of [[4, 62, 3.75], [3, 63.9, 3.05]]) for (let i = 0; i < n; i++) { const gable = m.face([s * out, 0, c * out], turn), x = (i - (n - 1) / 2) * 1.4; gable.bar(.7, .9, .9, x, y, 0, LEAD); gable.bar(.4, .6, .05, x, y, .47, '#1f2423'); for (const e of [-1, 1]) gable.bar(.6, .09, 1.1, x + e * .2, y + .62, 0, GOLD, -e * .8); }
    }
    m.wall([9.4, 9.2, 9.4], [0, 49.1, 0], wall); m.box([8.6, 5, 8.6], [0, 57, 0], '#2a2822');
    const pyramid = (r0: number, r1: number, y: number, h: number, colour: string) => m.add(new CylinderGeometry(r1 * Math.SQRT2, r0 * Math.SQRT2, h, 4), colour, [0, y + h / 2, 0], [0, Math.PI / 4, 0]);
    pyramid(4.2, 2.35, 60.4, 5.2, LEAD); m.box([5, .3, 5], [0, 65.6, 0], GOLD);
    for (let i = 0; i < 16; i++) { const a = Math.floor(i / 4) * Math.PI / 2, u = (i % 4 - 1.5) * 1.05, c = Math.cos(a), s = Math.sin(a); m.box([.16, 2.2, .16], [c * u + s * 2.1, 66.8, -s * u + c * 2.1], GOLD); }
    m.box([3.4, 2.2, 3.4], [0, 66.8, 0], '#e9cf8a'); m.box([4.8, .3, 4.8], [0, 68, 0], GOLD); pyramid(2.3, .12, 68.1, 7, LEAD);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
        strut(m, [x * 4.2, 60.4, z * 4.2], [x * 2.35, 65.6, z * 2.35], .2, GOLD); strut(m, [x * 2.3, 68.1, z * 2.3], [x * .12, 75.1, z * .12], .14, GOLD);
        m.add(new CylinderGeometry(.42, .5, top - 1, 8), PALE, [x * 4.05, top / 2, z * 4.05]);
        pinnacle(m, [x * 4.7, 54.6, z * 4.7], 5.4); pinnacle(m, [x * 4.1, 60.2, z * 4.1], 4);
    }
    finial(m, [0, 74.8, 0], 3.4, GOLD);
    return m.done(1);
}
