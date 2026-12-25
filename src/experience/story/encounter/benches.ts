import type { BufferGeometry } from 'three';
import { join } from '../../battle/machines';
import { ball, box, candle, flat, inkwell, mug, ring, rod, shift, turned, written, type Part, type V } from './shapes';
import { loaves } from './things';

/*
 * The places where witnesses work, in metres. The witness stands at -z and looks along +z over the bench; the player comes from the -x end and from across it.
 * `stock` says how the work is going: 0 there is nothing left, 1 the usual, 2 plenty.
 */
type Stock = 0 | 1 | 2;
const FLAT = Math.PI / 2;
export const TOP = .92;

export interface Bench {
    build: (stock: Stock) => BufferGeometry;
    /** Flames and lamps: place, colour, strength. */
    glow?: { at: V; colour: string; power: number; wide: number; flame?: boolean };
    /** Where the two things to look at lie. */
    first: V;
    third: V;
    metal?: number;
}

const OAK = '#6f4a2d', DARK = '#4a301f', PINE = '#a57c4e', IRON = '#34373c', BRASS = '#bd9348';

function table(w: number, d: number, wood = OAK, leg = DARK, top = TOP): Part[] {
    const out = [box(wood, [w, .04, d], [0, top - .02, 0]), box(leg, [w - .1, .09, d - .1], [0, top - .085, 0])];
    for (const x of [-1, 1]) for (const z of [-1, 1]) out.push(box(leg, [.065, top - .04, .065], [x * (w / 2 - .06), (top - .04) / 2, z * (d / 2 - .06)]));
    out.push(box(leg, [w - .14, .04, .04], [0, .2, 0]), ...[-1, 1].map(x => box(leg, [.04, .04, d - .14], [x * (w / 2 - .06), .2, 0])));
    return out;
}
function crate(w: number, h: number, d: number, at: V, wood = PINE, yaw = 0): Part[] {
    const out = [box('#5b4129', [w - .03, h - .02, d - .03], [0, h / 2, 0])], n = Math.max(2, Math.round(h / .13));
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) out.push(box(wood, [w, h / n - .012, .02], [0, h * (i + .5) / n, s * (d / 2 - .01)], [0, 0, 0], .003), box(wood, [.02, h / n - .012, d], [s * (w / 2 - .01), h * (i + .5) / n, 0], [0, 0, 0], .003));
    for (const x of [-1, 1]) for (const z of [-1, 1]) out.push(box('#7d5a36', [.05, h, .012], [x * (w / 2 - .06), h / 2, z * (d / 2 + .004)], [0, 0, 0], .003));
    out.push(box(wood, [w, .02, d], [0, h, 0], [0, 0, 0], .003));
    return shift(out, at, yaw);
}
const sackOf = (at: V, size = 1, yaw = 0, colour = '#b39a6d'): Part[] => shift([ball(colour, [.24 * size, .33 * size, .19 * size], [0, .3 * size, 0]), ball('#a08657', [.09 * size, .07 * size, .08 * size], [0, .65 * size, 0]), ring('#6a5230', .06 * size, .01, [0, .6 * size, 0], [FLAT, 0, 0]), ball(colour, [.22 * size, .07 * size, .18 * size], [0, .06 * size, 0]), flat('#7a5f3a', [.16 * size, .1 * size, .004], [0, .34 * size, .19 * size], [-.1, 0, 0])], at, yaw);
const oil = (at: V, shade = '#e8d9ae'): Part[] => shift([turned(BRASS, [[0, 0], [.065, 0], [.07, .012], [.03, .03], [.022, .07], [.06, .1], [.062, .14], [.03, .165], [.028, .185], [0, .185]], [0, 0, 0]), rod('#f6ead0', .026, .17, [0, .27, 0], [0, 0, 0], .02), turned(shade, [[.05, .34], [.13, .24], [.134, .24], [.054, .345]], [0, 0, 0])], at);

function typecase(stock: Stock) {
    const out: Part[] = [...table(1.25, .62, OAK, DARK, .82)];
    // two cases on a slope, each with its small compartments
    for (const [y, z, tilt] of [[.97, -.06, -.28], [1.16, .28, -.62]] as const) {
        const tray: Part[] = [box('#7b5534', [1.2, .02, .36], [0, 0, 0])];
        for (let i = 0; i <= 10; i++) tray.push(flat('#94683f', [.008, .04, .36], [-.6 + i * .12, .025, 0]));
        for (let i = 0; i <= 4; i++) tray.push(flat('#94683f', [1.2, .04, .008], [0, .025, -.18 + i * .09]));
        for (let i = 0; i < 40; i++) if ((i * 7 + 3) % 10 < 3 + stock * 3) tray.push(flat(i % 3 ? '#6d747b' : '#8a9199', [.085, .02, .06], [-.54 + i % 10 * .12, .018, -.135 + Math.floor(i / 10) * .09], [0, i * .7 % .2, 0]));
        for (const p of tray) p.rotateX(tilt).translate(0, y, z);
        out.push(...tray);
    }
    out.push(...table(.5, .5, PINE, DARK, .74).map(p => p.translate(-.93, 0, .02)), box('#8d9298', [.44, .02, .44], [-.93, .75, .02]));
    out.push(box('#2b2520', [.05, .03, .4], [-1.12, .775, .02]), box('#2b2520', [.05, .03, .4], [-.74, .775, .02]));
    if (stock) out.push(...Array.from({ length: 12 }, (_, i) => box(i % 4 ? '#5f666d' : '#7a8188', [.3, .022, .024], [-.93, .772, -.13 + i * .027])));
    out.push(...oil([.5, 1.33, .3]));
    return join(out);
}

function lines(stock: Stock) {
    const out: Part[] = [...table(.95, .5, PINE, DARK, .8), box('#ded0ac', [.4, .05 + stock * .05, .52], [.2, .82 + stock * .025, 0], [0, .06, 0])];
    for (const x of [-1.3, 1.5]) out.push(box(DARK, [.07, 2.35, .07], [x, 1.17, .34]), box(DARK, [.06, .06, .5], [x, 2.2, .34]), box(DARK, [.5, .06, .07], [x, .03, .34]), box(DARK, [.07, .06, .5], [x, .03, .34]));
    for (const [k, z] of [.16, .5].entries()) {
        out.push(rod('#d9cba4', .005, 2.8, [.1, 2.12, z], [0, 0, FLAT]));
        const n = stock ? 4 + stock : 1;
        for (let i = 0; i < n; i++) {
            const x = -1 + i * (2.3 / n) + k * .18;
            if (k === 0 && Math.abs(x) < .3) continue;
            const page = written([0, 0, 0], .34, .48, 0, 15, { paper: i % 2 ? '#eee3c8' : '#e6d9b8' });
            for (const p of page) p.rotateX(FLAT).translate(x, 1.86, z);
            out.push(...page, box(PINE, [.014, .06, .02], [x - .12, 2.12, z]), box(PINE, [.014, .06, .02], [x + .12, 2.12, z]));
        }
    }
    out.push(ball('#2a211b', [.07, .06, .07], [-.3, .9, .1]), rod('#6d4a2c', .015, .12, [-.3, .99, .1]), ball('#2a211b', [.07, .06, .07], [-.16, .87, .14], [.8, 0, 0]), box('#1d1a18', [.24, .015, .2], [-.24, .81, .1]));
    return join(out);
}

function telegraph(stock: Stock) {
    const out = [...table(1.2, .62, '#7a5031', '#4c2f1d'), box('#3a2418', [.24, .022, .12], [0, TOP + .011, -.12]), rod(BRASS, .012, .05, [-.05, TOP + .045, -.12]), box(BRASS, [.15, .011, .017], [.0, TOP + .066, -.12]), rod('#1d1a18', .021, .012, [.065, TOP + .08, -.12]), rod(BRASS, .01, .03, [.065, TOP + .035, -.12])];
    // the sounder in its box, the relay with two coils, two glass batteries
    out.push(box('#5d3a22', [.24, .24, .03], [.22, TOP + .13, .2]), box('#5d3a22', [.03, .24, .16], [.115, TOP + .13, .13]), box('#5d3a22', [.03, .24, .16], [.325, TOP + .13, .13]), box('#5d3a22', [.26, .02, .18], [.22, TOP + .255, .12]), box(BRASS, [.16, .012, .1], [.22, TOP + .03, .1]), rod('#7e2f26', .02, .06, [.19, TOP + .065, .1]), rod('#7e2f26', .02, .06, [.25, TOP + .065, .1]), box(BRASS, [.13, .01, .016], [.22, TOP + .11, .1]));
    for (const [i, x] of [.42, .52].entries()) out.push(turned('#9fbdb6', [[0, 0], [.04, 0], [.044, .01], [.044, .13], [.036, .14], [.036, .15], [0, .15]], [x, TOP, .2 - i * .02]), rod('#b58a4a', .016, .07, [x, TOP + .16, .2 - i * .02]));
    out.push(ring('#2a2623', .13, .004, [.36, TOP + .2, .18], [0, .3, 0], Math.PI), rod(BRASS, .05, .012, [-.23, TOP + .06, .18], [0, 0, FLAT]), rod('#efe5c8', .048, .02, [-.21, TOP + .06, .18], [0, 0, FLAT]), box('#3a2418', [.1, .02, .1], [-.22, TOP + .01, .18]));
    for (let i = 0; i < 2 + stock * 3; i++) out.push(flat('#f2e9d0', [.012, .001, .2 + i * .03], [-.2 + i * .017, TOP + .004 + i % 2 * .004, .03 - i * .012], [i % 2 * .1, .5 + i * .35, 0]));
    out.push(...oil([-.12, TOP, .21]), ...inkwell([-.3, TOP, -.02]));
    return join(out);
}

function fieldkey(stock: Stock) {
    const out = [...crate(.95, .8, .5, [0, 0, 0], '#8d7a52'), box('#5d3a22', [.34, .05, .2], [.06, .85, -.05]), box('#5d3a22', [.34, .2, .02], [.06, .95, .06], [-.25, 0, 0]), box(BRASS, [.13, .01, .015], [.05, .905, -.07]), rod('#1d1a18', .018, .012, [.11, .92, -.07]), rod('#7e2f26', .016, .05, [-.03, .9, -.05]), rod('#7e2f26', .016, .05, [.0, .9, -.05])];
    out.push(...crate(.5, .42, .4, [.86, 0, .08], '#7f6c47', .3), ...sackOf([-.75, 0, .3], .72, .4, '#a89a78'));
    // a lance pole with its insulator, and the wire that goes over the field
    out.push(rod('#7c5c3a', .028, 3.2, [.52, 1.6, .5], [0, 0, .03], .018), rod('#7f9f98', .03, .06, [.48, 3.16, .5]), rod('#23211e', .004, 1.2, [.33, 2.0, .23], [.27, 0, .2]), rod('#23211e', .004, 9, [.48, 3.1, 5], [FLAT, 0, 0]));
    for (let i = 0; i < 2 + stock; i++) out.push(ring('#33302b', .14 - i * .012, .01, [-.3, .83 + i * .02, .1], [FLAT, 0, 0]));
    return join(out);
}

function mapdesk() {
    const out = [...table(1.35, .72, '#7a5031', '#4c2f1d')];
    out.push(...shift([flat('#e8dab4', [.95, .003, .6], [0, 0, 0]), ...[-.32, 0, .32].map(x => flat('#d0c096', [.003, .001, .6], [x, .002, 0])), ...[-.14, .14].map(z => flat('#d0c096', [.95, .001, .003], [0, .002, z])),
        flat('#b9c7a4', [.4, .001, .22], [-.2, .0021, -.15]), flat('#d9b9a0', [.62, .001, .24], [.08, .0021, .14]), ...Array.from({ length: 14 }, (_, i) => flat('#a5352a', [.075, .0015, .007], [-.42 + i * .064, .0034, Math.sin(i * .9) * .025], [0, Math.cos(i * .9) * -.45, 0])),
        ...Array.from({ length: 22 }, (_, i) => rod('#2c2925', .004, .002, [Math.sin(i * 4.7) * .42, .004, Math.cos(i * 2.9) * .25])), ...Array.from({ length: 9 }, (_, i) => flat('#5f7f8f', [.09, .0012, .005], [-.36 + i * .085, .003, -.19 + Math.sin(i * 1.3) * .03], [0, Math.cos(i * 1.3) * -.5, 0]))], [.02, TOP + .004, 0], .05));
    out.push(...oil([.5, TOP, .22]), ...inkwell([.56, TOP, -.1]), box('#8a2f26', [.2, .045, .14], [-.5, TOP + .025, .26], [0, .3, 0]), box('#33505f', [.2, .04, .14], [-.5, TOP + .068, .26], [0, .15, 0]), rod('#565b61', .02, .03, [-.38, TOP + .018, -.2]));
    return join(out);
}

function dough(stock: Stock) {
    const out = [...table(1.3, .66, '#b08a5a', '#7a5836'), flat('#efe6d2', [.52, .002, .44], [.02, TOP + .001, -.04], [0, .1, 0]), ball('#ead8b4', [.17, .06, .13], [0, TOP + .045, -.08]), ball('#e6d2aa', [.1, .035, .08], [.05, TOP + .085, -.06])];
    for (let i = 0; i < stock * 3; i++) out.push(ball('#e9d6b0', [.075, .045, .07], [.3 + i % 3 * .15, TOP + .04, -.14 + Math.floor(i / 3) * .17]));
    out.push(rod('#8b6238', .028, .34, [.06, TOP + .03, .2], [0, .2, FLAT]), turned('#c7ad82', [[0, 0], [.1, 0], [.15, .1], [.156, .1], [.106, -.004]], [.46, TOP, .2]), ball('#f3ecdc', [.13, .04, .13], [.46, TOP + .09, .2]));
    if (stock) out.push(...sackOf([.95, 0, .1], 1, .3), ...sackOf([1.2, 0, -.35], .92, -.4));
    if (stock > 1) out.push(...sackOf([.98, 0, .6], 1, 1));
    return join(out);
}

/** Baker's rack with its boards, a counter in front of it. */
function breadrack(stock: Stock) {
    const out = [...table(1.25, .56, '#a37a4a', '#6d4c2e')];
    for (const x of [-.25, .97]) out.push(box('#6d4c2e', [.05, 1.85, .05], [x, .925, .62]), box('#6d4c2e', [.05, 1.85, .05], [x, .925, 1]));
    for (const [i, y] of [.5, 1, 1.42, 1.8].entries()) { out.push(box('#a37a4a', [1.28, .025, .44], [.35, y, .81])); if (i && i <= stock + 1) out.push(...shift(loaves(3).concat(shift(loaves(2), [.48, 0, 0])), [.23, y + .012, .8])); }
    if (stock) out.push(...shift(loaves(stock * 3), [.3, TOP, .06]));
    // scales with two pans
    out.push(turned(IRON, [[0, 0], [.07, 0], [.075, .012], [.014, .03], [.011, .26], [0, .27]], [-.16, TOP, .12]), box(BRASS, [.36, .012, .014], [-.16, TOP + .26, .12], [0, 0, .06]));
    for (const s of [-1, 1]) out.push(turned(BRASS, [[0, .004], [.05, .008], [.075, .024], [.078, .024], [.05, .002], [0, -.002]], [-.16 + s * .17, TOP + .1 + s * .01, .12]), ...[-1, 1].map(k => rod(BRASS, .0014, .16, [-.16 + s * .17 + k * .034, TOP + .19 + s * .01, .12], [0, 0, k * .42])));
    out.push(rod(IRON, .022, .04, [-.33, TOP + .125, .12]), box('#c49a63', [.4, .022, .26], [.02, TOP + .011, -.13]));
    return join(out);
}

function sacks(stock: Stock) {
    const out = [...crate(.9, .5, .55, [0, 0, .05], PINE), ...sackOf([-.12, .5, .02], .82, 0)];
    if (stock) out.push(...sackOf([.7, 0, .1], 1, .3), ...sackOf([.95, 0, .55], .95, -.6), ...sackOf([-.62, 0, .5], .9, 1.2));
    if (stock > 1) out.push(...sackOf([.35, 0, .6], 1, 2), ...sackOf([.72, .55, .35], .9, 1.1));
    out.push(ball('#efe6d2', [.2, .006, .14], [-.45, .008, .1]), ball('#e9dfc8', [.12, .008, .1], [-.3, .01, -.24]));
    return join(out);
}

const SPINES = ['#6b2d27', '#2f4a5b', '#59633b', '#7a5a34', '#34343d', '#8a7345', '#4b2f3f', '#a08a62'];
const row = (n: number, at: V, lean = 0): Part[] => { let x = 0; const out: Part[] = []; for (let i = 0; i < n; i++) { const w = .024 + (i * 7 % 5) * .006, h = .2 + (i * 5 % 4) * .018; out.push(box(SPINES[(i * 3 + Math.round(at[1] * 10)) % 8], [w, h, .16], [x + w / 2, h / 2, 0], [0, 0, i === n - 1 ? -lean : 0], .004), flat('#c9a75a', [w * .7, .012, .001], [x + w / 2, h * .74, -.081]), flat('#c9a75a', [w * .7, .012, .001], [x + w / 2, h * .74, .081])); x += w + .002; } return shift(out, at); };

function books(stock: Stock) {
    // the bookcase stands past the far end of the table, so that it never comes between the camera and the bookseller
    const out = [...table(1.25, .6, '#73512f', '#4a3320')], shelf = [box('#73512f', [1.45, .03, .34], [0, 2.02, .72])];
    for (const x of [-.7, .7]) shelf.push(box('#4a3320', [.05, 2, .3], [x, 1, .72]));
    for (const [i, y] of [.55, .95, 1.35, 1.75].entries()) { shelf.push(box('#73512f', [1.4, .03, .3], [0, y, .72])); const n = stock === 0 ? (i === 1 ? 4 : 0) : 14 + stock * 7 - i * 4; if (n) shelf.push(...row(n, [-.64, y + .015, .72], .2)); }
    out.push(...shift(shelf, [.62, 0, -.16]));
    if (stock) { out.push(...row(9, [.2, TOP, .18], .1)); for (let i = 0; i < 4; i++) out.push(box(SPINES[i * 2 % 8], [.2, .035, .15], [.42, TOP + .02 + i * .036, -.1], [0, i * .2 - .2, 0], .004)); }
    out.push(...oil([-.12, TOP, .2]), flat('#c9ae7c', [.5, .002, .4], [.02, TOP + .002, -.09], [0, .1, 0]), ball('#d8caa6', [.045, .04, .045], [.24, TOP + .04, -.2]), ring('#c6b68e', .047, .003, [.24, TOP + .04, -.2], [FLAT, 0, 0]));
    return join(out);
}

/** The open platform at the end of a tram, without its roof, which would only darken the face: brass handrails, a step, the driver's bell. */
function platform() {
    const out = [box('#5a4630', [1.5, .06, .9], [0, .32, .5]), box(IRON, [1.5, .05, .05], [0, .27, .08]), box('#5a4630', [.7, .035, .24], [-.2, .16, -.06]), box('#e8dcb6', [1.5, .62, .04], [0, .75, .98]), box('#8c2c27', [1.5, .5, .045], [0, .62, .98]), box('#c8a050', [1.5, .02, .05], [0, .88, .98]), box('#e8dcb6', [1.5, .1, .05], [0, 2.3, .98])];
    for (const x of [-.74, .74]) out.push(box('#e8dcb6', [.06, 2.05, .06], [x, 1.35, .98]), rod(BRASS, .018, 1.35, [x, 1.08, .1]), ball(BRASS, [.03, .03, .03], [x, 1.77, .1]), ball(BRASS, [.03, .03, .03], [x, .4, .1]));
    out.push(rod(BRASS, .018, .92, [-.28, TOP + .02, .1], [0, 0, FLAT]), rod(BRASS, .015, .92, [.74, TOP + .05, .54], [FLAT, 0, 0]), box('#c9d6d8', [1.36, .9, .012], [0, 1.72, .98]), box('#5d4128', [.03, .9, .03], [0, 1.72, .98]));
    out.push(...ringBell([.5, 1.95, .5]), box('#23333f', [.5, .13, .02], [0, 2.3, .945]), ...[-.16, -.06, .04, .14].map(x => flat('#efe3bd', [.055, .075, .004], [x, 2.3, .932])));
    out.push(rod('#4b3222', .012, .5, [.18, .62, .1]), box('#7a4b2a', [.42, .05, .24], [.02, TOP - .02, .22]));
    return join(out);
}
const ringBell = (at: V): Part[] => shift([turned(BRASS, [[.012, .1], [.05, .085], [.06, .03], [.08, 0], [.074, 0], [.05, .03], [.04, .078], [0, .09]], [0, 0, 0]), rod('#4b3222', .004, .35, [.07, .28, 0], [0, 0, .1])], at);

/** Pigeonholes for the letters of a district on a hand cart. */
function pigeonholes(stock: Stock) {
    const out = [...table(1.2, .55, '#7d5a38', '#4f3822')];
    out.push(box('#5f4329', [1.16, .02, .24], [0, TOP + .02, .16]), box('#5f4329', [1.16, .62, .015], [0, TOP + .32, .28]));
    for (let i = 0; i <= 6; i++) out.push(box('#8a6540', [.014, .62, .24], [-.57 + i * .19, TOP + .32, .16], [0, 0, 0], .003));
    for (let i = 1; i <= 4; i++) out.push(box('#8a6540', [1.16, .014, .24], [0, TOP + .01 + i * .155, .16], [0, 0, 0], .003));
    for (let i = 0; i < 24; i++) if ((i * 5 + 1) % 7 < 1 + stock * 3) for (let k = 0; k < 2 + i % 3; k++) out.push(flat(['#eadfc3', '#cdb98d', '#e9e2d2', '#aebfc6'][(i + k) % 4], [.13, .003, .16], [-.475 + i % 6 * .19, TOP + .024 + Math.floor(i / 6) * .155 + k * .006 + .01, .12], [0, (k - 1) * .05, 0]));
    if (stock) out.push(...sackOf([.88, 0, .15], .95, .5, '#8f9a86'), ...sackOf([-.86, 0, .32], .8, -.3, '#8f9a86'));
    return join(out);
}

function bicycle() {
    const out: Part[] = [], tyre = '#222327', frame = '#26352f';
    for (const x of [-.52, .55]) { out.push(ring(tyre, .33, .019, [x, .35, .1]), ring('#a7acaf', .312, .008, [x, .35, .1]), rod('#a7acaf', .022, .08, [x, .35, .1], [FLAT, 0, 0])); for (let i = 0; i < 12; i++) out.push(rod('#b9bdc0', .0016, .31, [x + Math.sin(i * Math.PI / 6) * .155, .35 + Math.cos(i * Math.PI / 6) * .155, .1], [0, 0, -i * Math.PI / 6])); }
    const tube = (x1: number, y1: number, x2: number, y2: number, r = .015, c = frame) => { const dx = x2 - x1, dy = y2 - y1; out.push(rod(c, r, Math.hypot(dx, dy), [(x1 + x2) / 2, (y1 + y2) / 2, .1], [0, 0, -Math.atan2(dx, dy)])); };
    tube(-.52, .35, -.38, .92); tube(-.4, .82, .12, .8); tube(-.42, .74, .02, .32); tube(.02, .32, .16, .93); tube(.02, .32, .55, .35, .011); tube(.55, .35, .13, .78, .011); tube(-.38, .92, -.35, 1.04);
    out.push(box('#3b2417', [.26, .05, .15], [.17, .96, .1], [0, 0, .04], .02), rod('#a7acaf', .012, .52, [-.35, 1.05, .1], [FLAT, 0, 0]), rod('#1d1d1f', .017, .12, [-.33, 1.05, -.14], [FLAT, 0, 0]), rod('#1d1d1f', .017, .12, [-.33, 1.05, .34], [FLAT, 0, 0]), ring('#8a8e90', .085, .008, [.02, .32, .13]), rod('#a7acaf', .009, .18, [.06, .25, .17], [0, 0, .5]), rod(BRASS, .05, .05, [-.5, .95, .1], [0, 0, FLAT]), ball('#f3e6bd', [.012, .042, .042], [-.53, .95, .1]));
    // carrier and mail bags
    out.push(box('#33403a', [.34, .02, .2], [.52, .74, .1]), box('#6b4a2c', [.34, .3, .13], [.55, .58, -.03], [0, 0, 0], .03), box('#5a3c22', [.35, .14, .14], [.55, .67, -.034], [0, 0, 0], .03), box('#6b4a2c', [.34, .3, .13], [.55, .58, .24], [0, 0, 0], .03), box('#8f9a86', [.42, .2, .3], [.52, .86, .1], [0, 0, 0], .07));
    out.push(...crate(.62, TOP - .02, .42, [-1.02, 0, .22], PINE, .2));
    return join(out);
}

function barrow(stock: Stock) {
    const out = [box('#7c5a37', [1.5, .05, .7], [0, .42, 0]), ...[-.3, 0, .3].map(z => box('#5b4129', [1.62, .05, .05], [0, .38, z])), box('#5b4129', [.05, .55, .7], [.74, .68, 0]), ...[-.3, .3].map(z => rod('#5b4129', .022, .8, [-1.05, .5, z], [0, 0, FLAT + .25]))];
    for (const z of [-.42, .42]) { out.push(ring(IRON, .27, .022, [.3, .29, z]), ring('#5b4129', .25, .02, [.3, .29, z]), rod('#5b4129', .05, .09, [.3, .29, z], [FLAT, 0, 0])); for (let i = 0; i < 8; i++) out.push(box('#5b4129', [.024, .5, .024], [.3, .29, z], [0, 0, i * Math.PI / 8], .004)); }
    for (const z of [-.28, .28]) out.push(box('#5b4129', [.05, .4, .05], [-.6, .2, z]));
    out.push(...crate(.55, .45, .52, [-.38, .445, 0], '#93704a'));
    if (stock) out.push(...crate(.5, .4, .5, [.32, .445, 0], '#7f6039', .08), ...sackOf([.95, 0, .55], 1, .4), ...sackOf([.6, 0, .85], .95, 1.5));
    if (stock > 1) out.push(...sackOf([.3, .85, 0], .8, .4), ...sackOf([1.25, 0, .2], .95, 2.1));
    return join(out);
}

function stove() {
    const out = [turned('#3a3a3d', [[0, .16], [.24, .16], [.26, .2], [.25, .5], [.27, .52], [.25, .54], [.24, .84], [.29, .87], [.29, .9], [0, .9]], [0, 0, .06]), rod('#303033', .07, 1.7, [0, 1.75, .14]), ring('#4a4a4e', .072, .01, [0, 1.3, .14], [FLAT, 0, 0]), box('#2a2a2c', [.2, .2, .03], [0, .42, -.19], [0, 0, 0], .01), box('#ff8a3a', [.13, .02, .012], [0, .36, -.206]), box('#ff7a2a', [.13, .02, .012], [0, .4, -.206]), box('#ff8a3a', [.13, .02, .012], [0, .44, -.206]), rod(BRASS, .01, .05, [.08, .42, -.215], [FLAT, 0, 0]), box('#56524c', [.9, .03, .8], [0, .015, 0])];
    for (const x of [-.16, .16]) for (const z of [-.1, .22]) out.push(rod('#2a2a2c', .02, .17, [x, .09, z], [0, 0, x * .6]));
    out.push(turned('#4e5a62', [[0, 0], [.1, 0], [.115, .03], [.11, .12], [.06, .16], [.03, .165], [.02, .19], [0, .19]], [.05, .9, .05]), rod('#4e5a62', .014, .13, [-.08, 1.0, .05], [0, 0, .9]), ring('#22252a', .08, .007, [.05, 1.08, .05], [0, 0, 0], Math.PI));
    for (let i = 0; i < 10; i++) out.push(rod(i % 2 ? '#8b6b48' : '#775637', .05, .5, [.55 + i % 4 * .1 + (i > 3 ? .05 : 0) + (i > 7 ? .05 : 0), .08 + (i > 7 ? .17 : i > 3 ? .085 : 0), .1], [FLAT, 0, .05]));
    out.push(...crate(.5, .78, .42, [-.62, 0, .16], PINE, .15));
    return join(out);
}

function samovar(stock: Stock) {
    const out = [...table(1.25, .6, '#7b5a3a', '#4c3522'), flat('#e6e0d2', [.8, .004, .62], [.05, TOP + .002, 0]), turned('#c39a45', [[0, 0], [.09, 0], [.1, .02], [.05, .05], [.05, .08], [.12, .14], [.15, .24], [.14, .34], [.09, .38], [.095, .4], [.03, .42], [.03, .47], [.06, .48], [.06, .495], [0, .495]], [.1, TOP, .1]), rod('#c39a45', .012, .08, [.1, TOP + .15, -.07], [FLAT, 0, 0]), box('#c39a45', [.012, .05, .012], [.1, TOP + .18, -.095]), ...[-1, 1].map(s => ring('#4a2f1c', .04, .009, [.1 + s * .16, TOP + .27, .1], [0, 0, s > 0 ? -FLAT : FLAT], Math.PI)), turned('#3f6f7c', [[0, 0], [.05, .01], [.06, .05], [.03, .09], [0, .1]], [.1, TOP + .495, .1])];
    for (let i = 0; i < 3 + stock * 2; i++) out.push(turned('#dfeae8', [[0, 0], [.026, 0], [.03, .085], [.027, .085], [.024, .01], [0, .01]], [.34 + i % 3 * .08, TOP + .004, -.12 + Math.floor(i / 3) * .1]), rod('#a4602a', .024, i < 3 ? .05 : .004, [.34 + i % 3 * .08, TOP + (i < 3 ? .032 : .012), -.12 + Math.floor(i / 3) * .1]));
    out.push(ball('#5c3a20', [.11, .06, .1], [-.17, TOP + .05, .16]), box('#a57d4b', [.3, .015, .22], [-.17, TOP + .01, .14]));
    return join(out);
}

function waybills(stock: Stock) {
    const out = [...table(1.25, .64, '#77705f', '#4d4a42'), box('#4d5b52', [.34, .07, .25], [.38, TOP + .035, .12]), box('#6b7a70', [.33, .02, .24], [.38, TOP + .09, .12]), box('#2f3337', [.13, .035, .09], [-.1, TOP + .018, .15]), box('#3d2f55', [.11, .004, .07], [-.1, TOP + .037, .15])];
    for (let i = 0; i < 4 + stock * 8; i++) out.push(flat(i % 4 === 1 ? '#d9e0c9' : i % 4 === 2 ? '#e3cfc4' : '#ece6d4', [.21, .0025, .15], [.38 + Math.sin(i * 3) * .006, TOP + .102 + i * .003, .12], [0, Math.sin(i * 5) * .05, 0]));
    out.push(...written([0, TOP + .004, -.1], .23, .32, .05, 12, { paper: '#e9ead8' }), ...written([.02, TOP + .008, -.1], .22, .3, -.1, 12, { paper: '#f0ead8' }));
    out.push(...shift([rod('#2d3134', .055, .012, [0, .006, 0]), rod('#8a9296', .007, .2, [0, .1, 0]), rod('#8a9296', .007, .16, [.06, .23, 0], [0, 0, -1.1]), turned('#3f5c4c', [[.03, .09], [.075, .0], [.08, .0], [.034, .094]], [.13, .21, 0], [0, 0, -.25])], [.54, TOP, -.15]));
    out.push(...crate(.6, .48, .5, [1.02, 0, .2], '#8f7a55', .2));
    if (stock) out.push(...crate(.5, .36, .42, [1.0, .5, .2], '#8f7a55', -.1));
    return join(out);
}

const tongues = (at: V, r: number): Part[] => Array.from({ length: 7 }, (_, i) => turned('#ff8a2e', [[0, 0], [.05, .03], [.035, .12], [0, .24 + i % 3 * .06]], [at[0] + Math.sin(i * 2.4) * r, at[1], at[2] + Math.cos(i * 2.4) * r]));
function barrel() {
    const out = [turned('#6b4a38', [[.27, 0], [.285, .02], [.28, .28], [.295, .3], [.28, .32], [.28, .58], [.295, .6], [.28, .62], [.285, .86], [.27, .86], [.265, .1], [0, .1]], [0, 0, 0])];
    for (let i = 0; i < 9; i++) { const a = i * .7; out.push(ball('#ff7426', [.03, .035, .008], [Math.sin(a) * .287, .2 + i % 3 * .2, Math.cos(a) * .287], [0, a, 0])); }
    for (let i = 0; i < 6; i++) out.push(box(i % 2 ? '#4a3524' : '#2a211b', [.05, .55, .05], [Math.sin(i * 1.9) * .13, .78, Math.cos(i * 1.9) * .13], [Math.cos(i) * .3, i, Math.sin(i * 2) * .3]));
    out.push(...tongues([0, .8, 0], .13), ...crate(.62, .66, .42, [-.72, 0, .2], '#8f7a55', .25));
    for (let i = 0; i < 12; i++) out.push(box('#96513b', [.22, .068, .105], [.72 + i % 3 * .235 + (Math.floor(i / 3) % 2) * .06, .035 + Math.floor(i / 6) * .072, .1 + Math.floor(i / 3) % 2 * .12], [0, Math.sin(i * 3) * .25, 0], .006));
    return join(out);
}
function brazier() {
    const out = [turned('#33302e', [[0, .55], [.18, .56], [.27, .74], [.29, .74], [.2, .53], [0, .52]], [0, 0, 0])];
    for (let i = 0; i < 3; i++) out.push(rod('#33302e', .013, .75, [Math.sin(i * 2.1) * .17, .34, Math.cos(i * 2.1) * .17], [Math.cos(i * 2.1) * -.22, 0, Math.sin(i * 2.1) * .22]));
    for (let i = 0; i < 12; i++) out.push(ball(i % 3 ? '#ff6a1f' : '#3a2a22', [.05, .035, .045], [Math.sin(i * 2.4) * .14, .66 + i % 3 * .02, Math.cos(i * 2.4) * .14]));
    out.push(...tongues([0, .66, 0], .09), ...crate(.6, .64, .42, [-.68, 0, .18], '#7d6343', .2), rod('#8b6b48', .05, .5, [.55, .05, .1], [FLAT, 0, .1]), rod('#775637', .05, .5, [.66, .05, .1], [FLAT, 0, -.1]));
    return join(out);
}

/** A copyist stands at his work: a sloping desk on legs. */
function lectern(stock: Stock) {
    const out = table(1.15, .52, '#74492a', '#472c1a', .88).concat(shift([box('#74492a', [.62, .03, .5], [0, 0, 0]), box('#5a371f', [.62, .04, .02], [0, .02, -.24])].map(p => p.rotateX(-.36)), [.08, 1.0, .02]), shift(written([0, .018, 0], .24, .34, 0, 8, { paper: '#efe3c4' }).map(p => p.rotateX(-.36)), [.06, 1.0, .02]), shift(written([0, .018, 0], .2, .3, .1, 11, { paper: '#e6d6ac' }).map(p => p.rotateX(-.36)), [.31, 1.0, .03]));
    out.push(box('#472c1a', [.6, .16, .4], [.08, .92, .1]), ...inkwell([-.32, .88, .1]), ...candle([-.42, .88, .16]));
    for (let i = 0; i < stock * 3; i++) out.push(rod('#e6d6ac', .018, .3, [.5, .9 + i % 2 * .035, -.12 + i * .05], [FLAT, 0, .15]));
    return join(out);
}

/** A low, carved desk of Samarkand raised on a chest; reed pens, ink and rolled orders. */
function divan(stock: Stock) {
    const out = [...table(1.2, .58, '#7d4b28', '#54301a', .88), ...Array.from({ length: 9 }, (_, i) => ball('#c99a4a', [.022, .022, .006], [-.5 + i * .125, .8, -.25])), ...Array.from({ length: 9 }, (_, i) => ball('#c99a4a', [.022, .022, .006], [-.5 + i * .125, .8, .25])), flat('#1f6f78', [.62, .003, .57], [.1, .882, 0]), ...[-1, 1].map(s => flat('#d9ae58', [.62, .0035, .02], [.1, .8825, s * .26]))];
    out.push(...shift(written([0, .004, 0], .26, .36, 0, 10, { paper: '#ecdcae', ink: '#2c2017' }), [0, .884, -.06]), box('#2b4c55', [.2, .045, .07], [-.23, .905, .17]), rod('#c99a4a', .022, .035, [-.18, .945, .17]), rod('#8b5a2b', .004, .19, [-.27, .935, .17], [0, 0, FLAT + .1]));
    for (let i = 0; i < 1 + stock * 3; i++) out.push(rod(i % 2 ? '#e6d29c' : '#dcc58a', .02, .3, [.38 + i % 3 * .05, .905 + Math.floor(i / 3) * .036, .12], [FLAT, 0, .08 * (i % 3 - 1)]), ring('#a02a22', .021, .004, [.38 + i % 3 * .05, .905 + Math.floor(i / 3) * .036, .12]));
    out.push(ball('#8c2f3c', [.28, .09, .18], [.85, .1, .1]), ball('#2a6b74', [.26, .08, .17], [.88, .25, .1], [0, .2, 0]));
    return join(out);
}

/** The wireless on its table: dial, knobs, a loudspeaker behind cloth, headphones, a microphone on a stand. */
function wireless() {
    const out = [...table(1.3, .66, '#6c4c30', '#46301d'), box('#4a3a2a', [.72, .42, .3], [.12, TOP + .21, .15], [0, 0, 0], .03), box('#2c3230', [.66, .36, .01], [.12, TOP + .21, -.003]), box('#e9b65a', [.3, .1, .008], [.0, TOP + .3, -.01]), ...Array.from({ length: 13 }, (_, i) => flat('#4a2c12', [.002, i % 3 ? .02 : .036, .001], [-.13 + i * .0215, TOP + .3, -.0148])), box('#a5231c', [.003, .08, .002], [.03, TOP + .3, -.016])];
    for (const [x, y, r] of [[-.1, .12, .034], [.0, .12, .026], [.1, .12, .034]]) out.push(rod('#17181a', r, .03, [x, TOP + y, -.022], [FLAT, 0, 0]), box('#e8e3d4', [.004, r, .002], [x, TOP + y + r * .4, -.038]));
    for (let i = 0; i < 9; i++) out.push(box('#a08a62', [.2, .009, .008], [.32, TOP + .1 + i * .027, -.009], [0, 0, 0], .002));
    out.push(...shift([rod('#2b2d30', .06, .014, [0, .007, 0]), rod('#7b8084', .009, .26, [0, .14, 0]), ring('#7b8084', .05, .006, [0, .32, 0]), rod('#a9adb0', .034, .03, [0, .32, 0], [FLAT, 0, 0])], [-.34, TOP, .1], .4));
    out.push(...shift([ring('#23211f', .08, .007, [0, .02, 0], [FLAT, 0, 0], Math.PI), rod('#17181a', .034, .024, [-.08, .02, 0], [0, 0, FLAT]), rod('#17181a', .034, .024, [.08, .02, 0], [0, 0, FLAT])], [.52, TOP + .01, -.16], .4), rod('#b9bdc0', .003, 1.1, [.44, TOP + .95, .26]), ...mug([.55, TOP, .16]));
    return join(out);
}

/** Sandbags stand behind the wireless post in the war years. */
export function sandbags() {
    const out: Part[] = [];
    for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) out.push(ball(['#a3906b', '#93805c', '#ad9a76'][(i + r) % 3], [.25, .085, .15], [-1.35 + i * .45 + r % 2 * .22, .075 + r * .135, Math.sin(i * 2 + r) * .02], [0, Math.sin(i * 3 + r) * .12, 0]));
    return join(out);
}

function basin() {
    const out = [box('#d9e2e4', [1.25, .06, .56], [0, .86, .02], [0, 0, 0], .02), box('#e9eff0', [.52, .16, .4], [0, .82, -.02], [0, 0, 0], .04), box('#8fa3a9', [.42, .012, .3], [0, .893, -.02]), box('#c2ccd0', [.4, .02, .28], [0, .886, -.02], [0, 0, 0], .04), box('#eef3f4', [1.25, .6, .03], [0, 1.2, .3]), rod('#c3cacd', .012, .24, [0, 1.02, .2]), ring('#c3cacd', .06, .011, [0, 1.13, .14], [0, FLAT, 0], Math.PI), rod('#c3cacd', .012, .04, [0, 1.12, .08]), box('#c3cacd', [.12, .014, .02], [0, .95, .2]), box('#7d9299', [1.1, .74, .4], [0, .42, .06], [0, 0, 0], .02), box('#a5b7bc', [.5, .66, .01], [-.28, .42, -.142]), box('#a5b7bc', [.5, .66, .01], [.28, .42, -.142])];
    out.push(...[.34, .45].map((x, i) => [rod(i ? '#3f9fb0' : '#e6e9e4', .034, .16, [x, .97, .14]), rod('#dfe6e8', .01, .05, [x, 1.07, .14]), box('#dfe6e8', [.05, .012, .016], [x - .015, 1.1, .13])]).flat(), box('#f4f6f5', [.22, .12, .1], [-.42, .95, .16]), box('#4a9ab0', [.22, .05, .102], [-.42, .94, .16]), flat('#ffffff', [.09, .05, .03], [-.42, 1.025, .16], [.2, .2, 0]));
    // water runs while she washes
    out.push(rod('#cfe6ee', .006, .2, [0, 1.0, .08]));
    return join(out);
}

function trolley(stock: Stock) {
    const out: Part[] = [];
    for (const x of [-.52, .52]) for (const z of [-.24, .24]) out.push(rod('#b9c4c8', .013, .92, [x, .5, z]), rod('#2a3034', .045, .03, [x, .045, z], [FLAT, 0, 0]));
    for (const y of [.3, .62, .92]) out.push(box('#dbe4e6', [1.1, .022, .52], [0, y, 0]), box('#b9c4c8', [1.1, .05, .012], [0, y + .02, .26]));
    for (let i = 0; i < 2 + stock * 2; i++) out.push(turned('#e4eef0', [[0, 0], [.03, 0], [.032, .01], [.032, .09], [.014, .11], [.014, .125], [0, .125]], [.2 + i % 3 * .085, .935, .08 + Math.floor(i / 3) * .1]), rod(i % 2 ? '#3f9fb0' : '#d98a3a', .0325, .04, [.2 + i % 3 * .085, .98, .08 + Math.floor(i / 3) * .1]));
    out.push(box('#f3f5f4', [.24, .1, .13], [-.28, .985, .14]), box('#5cb0c2', [.242, .03, .132], [-.28, .985, .14]), box('#c3cccf', [.3, .03, .2], [-.02, .95, -.1]), ...[0, 1, 2].map(i => rod('#eaf1f2', .007, .12, [-.1 + i * .05, .975, -.1], [FLAT, 0, .1])), box('#e8c23a', [.18, .2, .16], [.38, .74, 0]), box('#c9483c', [.182, .03, .162], [.38, .85, 0]), box('#eef3f3', [.4, .1, .36], [-.25, .69, 0]), box('#cfe0e4', [.4, .08, .36], [-.25, .78, 0]));
    out.push(rod('#b9c4c8', .012, 1.05, [.5, 1.42, .22]), rod('#b9c4c8', .007, .26, [.5, 1.94, .22], [0, 0, FLAT]));
    if (stock) out.push(box('#dbeaf0', [.12, .2, .03], [.4, 1.8, .22], [0, 0, 0], .012), box('#e9b8b0', [.12, .18, .03], [.6, 1.81, .22], [0, 0, 0], .012), rod('#e6f0f2', .003, .7, [.4, 1.36, .22]));
    return join(out);
}

function rack(stock: Stock) {
    const out = [box('#1b222a', [.72, 2.05, .6], [.28, 1.025, .5], [0, 0, 0], .012)];
    for (let i = 0; i < 13; i++) { const y = .2 + i * .145, on = i % 13 < 4 + stock * 5; out.push(box(on ? '#33404b' : '#0f1317', [.64, .125, .02], [.28, y, .195]), ...(on ? [box('#8b98a3', [.05, .1, .022], [-.02, y, .186]), box('#8b98a3', [.05, .1, .022], [.58, y, .186])] : []), ...Array.from({ length: on ? 7 : 0 }, (_, k) => box((k + i) % 5 === 2 ? '#ffb04a' : '#58e0c4', [.016, .012, .006], [.12 + k * .045, y + .03, .184], [0, 0, 0], .002)), ...(on ? [0, 1, 2].map(k => box('#1c242b', [.3, .008, .004], [.28, y - .012 - k * .014, .185], [0, 0, 0], .002)) : [])); }
    out.push(box('#aeb8bf', [.72, .03, .5], [-.5, TOP - .015, .22]), ...[-.82, -.18].flatMap(x => [.02, .42].map(z => rod('#6d7881', .015, .9, [x, .45, z]))), box('#2b333b', [.36, .016, .25], [-.42, TOP + .01, .18]), box('#20262c', [.36, .24, .012], [-.42, TOP + .13, .32], [.22, 0, 0]), flat('#8fe3ea', [.33, .21, .002], [-.42, TOP + .131, .312], [.22, 0, 0]), ...Array.from({ length: 6 }, (_, i) => flat('#1f5963', [.2 - i % 3 * .04, .008, .002], [-.46, TOP + .2 - i * .026, .33 - i * .006 - .02], [.22, 0, 0])));
    for (let i = 0; i < 4; i++) out.push(ring(['#e8842f', '#3f7fb5', '#e8c23a', '#d9dfe2'][i], .1 + i * .02, .006, [.62 + i * .02, 1.5 - i * .25, .2], [0, .2, .4], Math.PI));
    return join(out);
}

/** Shelves of the living archive: glass cylinders with voices in them, a map drawer, a lamp of shells. */
const FAR = .62;
function archive(stock: Stock) {
    const out = [box('#c9a878', [1.3, .05, .6], [0, TOP - .025, 0], [0, 0, 0], .02), ...[-.5, .5].map(x => box('#5b7f78', [.08, .88, .5], [x, .44, 0], [0, 0, 0], .02)), ...shift([box('#c9a878', [1.4, .04, .3], [.05, 1.42, .55]), box('#c9a878', [1.4, .04, .3], [.05, 1.85, .55]), box('#5b7f78', [.06, 1.95, .28], [-.63, .97, .55]), box('#5b7f78', [.06, 1.95, .28], [.73, .97, .55])], [FAR, 0, 0])];
    for (let i = 0; i < 4 + stock * 6; i++) { const x = FAR - .52 + i % 8 * .16, y = i < 8 ? 1.44 : 1.87; out.push(rod('#c5e6e4', .045, .2, [x, y + .11, .55]), rod(i % 4 === 1 ? '#ffc46a' : '#4fc9c4', .02, .16, [x, y + .11, .55]), rod('#8a6a44', .048, .02, [x, y + .01, .55]), rod('#8a6a44', .048, .02, [x, y + .215, .55])); }
    out.push(turned('#e6d2b0', [[0, 0], [.07, 0], [.08, .012], [.02, .03], [.015, .16], [0, .16]], [.42, TOP, .12]), ball('#fff0cc', [.09, .075, .09], [.42, TOP + .22, .12]), rod('#8a6a44', .028, .42, [.12, TOP + .03, .2], [0, .15, FLAT]), rod('#efe0b6', .03, .34, [.12, TOP + .035, .13], [0, .1, FLAT]), rod('#4fc9c4', .05, .012, [-.12, TOP + .008, .14]), ring('#ffc46a', .05, .004, [-.12, TOP + .016, .14], [FLAT, 0, 0]));
    return join(out);
}

/** A plain table with papers and a lamp, for halls and rooms. */
function hall(stock: Stock) {
    const out = [...table(1.1, .56, '#6a452a', '#432a19'), ...inkwell([.3, TOP, .16]), ...candle([.42, TOP, .1])];
    for (let i = 0; i < 6 + stock * 7; i++) out.push(flat(i % 3 ? '#e4d8b8' : '#efe6cd', [.25, .0035, .34], [.14 + Math.sin(i * 3) * .006, TOP + .002 + i * .0036, .02], [0, Math.sin(i * 5) * .05, 0]));
    return join(out);
}
function camp(stock: Stock) {
    const out = [...crate(.95, .82, .5, [0, 0, 0], '#8d6a40')];
    for (let i = 0; i < 1 + stock; i++) out.push(...crate(.6, .42, .42, [.95, i * .44, .1 - i * .05], '#7f5b34', .25 - i * .3));
    out.push(...sackOf([-.72, 0, .34], .8, .5), rod('#2b4c55', .03, .05, [.3, .87, .12]), rod('#8b5a2b', .004, .19, [.3, .95, .12], [.2, 0, .15]));
    return join(out);
}
function slim(stock: Stock) {
    const out = [box('#dfe5e8', [1.15, .035, .55], [0, TOP - .018, 0], [0, 0, 0], .012), ...[-.48, .48].map(x => box('#6d7881', [.04, .9, .44], [x, .45, 0], [0, 0, 0], .012)), box('#2b333b', [.34, .016, .24], [.1, TOP + .009, .08]), box('#20262c', [.34, .23, .012], [.1, TOP + .125, .22], [.24, 0, 0]), flat('#8fe3ea', [.31, .2, .002], [.1, TOP + .126, .211], [.24, 0, 0])];
    for (let i = 0; i < stock * 2; i++) out.push(box(['#e8842f', '#4f8a9c', '#3b4752', '#c9d0d4'][i % 4], [.2, .03, .26], [.44, TOP + .016 + i * .032, .02], [0, i * .1, 0]));
    out.push(...mug([-.12, TOP, .14], '#e6e4dc', '#e8842f'));
    return join(out);
}

export const benches = {
    typecase: { build: typecase, first: [-.93, .79, .3], third: [-.93, .79, -.18], glow: { at: [.5, 1.62, .3], colour: '#ffcf86', power: 1, wide: .5 } },
    lines: { build: lines, first: [-.3, .8, -.12], third: [.42, .8, -.16] },
    telegraph: { build: telegraph, first: [-.45, TOP, -.08], third: [.45, TOP, -.16], glow: { at: [-.12, TOP + .28, .21], colour: '#ffc777', power: 1.2, wide: .55 } },
    fieldkey: { build: fieldkey, first: [-.28, .83, -.1], third: [.86, .44, .06] },
    mapdesk: { build: mapdesk, first: [-.46, TOP + .01, -.12], third: [.5, TOP, -.24], glow: { at: [.5, TOP + .28, .22], colour: '#ffc777', power: 1.3, wide: .6 } },
    dough: { build: dough, first: [-.47, TOP, -.17], third: [-.47, TOP, .17] },
    breadrack: { build: breadrack, first: [-.47, TOP, -.1], third: [.36, TOP + .02, -.17] },
    sacks: { build: sacks, first: [-.3, .52, .16], third: [.3, .52, -.1] },
    books: { build: books, first: [-.42, TOP, -.06], third: [.3, TOP, .02], glow: { at: [-.12, TOP + .28, .2], colour: '#ffc777', power: .8, wide: .5 } },
    platform: { build: platform, first: [-.12, TOP + .01, .22], third: [.14, TOP + .01, .22] },
    pigeonholes: { build: pigeonholes, first: [-.44, TOP, -.12], third: [.44, TOP, -.12] },
    bicycle: { build: bicycle, first: [-1.02, TOP - .01, .22], third: [.52, .97, .1] },
    barrow: { build: barrow, first: [-.42, .92, -.04], third: [.32, .87, -.05] },
    stove: { build: stove, first: [-.62, .8, .16], third: [-.55, .8, .02], glow: { at: [0, .4, -.24], colour: '#ff8b3d', power: 1.8, wide: .7, flame: true } },
    samovar: { build: samovar, first: [-.46, TOP, -.08], third: [.5, TOP, -.18] },
    waybills: { build: waybills, first: [-.42, TOP, -.04], third: [.1, TOP, -.22], glow: { at: [.66, TOP + .2, -.15], colour: '#ffd798', power: .8, wide: .4 } },
    barrel: { build: barrel, first: [-.72, .68, .22], third: [.85, .16, .12], glow: { at: [0, 1.02, 0], colour: '#ff8a3a', power: 2.6, wide: 1, flame: true } },
    brazier: { build: brazier, first: [-.68, .66, .2], third: [-.55, .66, .08], glow: { at: [0, .85, 0], colour: '#ff8a3a', power: 2.2, wide: .8, flame: true } },
    lectern: { build: lectern, first: [-.4, .88, -.1], third: [.44, .89, -.14], glow: { at: [-.42, 1.05, .16], colour: '#ffb95c', power: 1.1, wide: .3, flame: true } },
    divan: { build: divan, first: [-.42, .885, -.04], third: [.44, .885, -.14] },
    wireless: { build: wireless, first: [-.5, TOP, -.14], third: [.45, TOP, -.14], glow: { at: [0, TOP + .3, -.05], colour: '#ffbe62', power: .45, wide: .4 } },
    basin: { build: basin, first: [-.46, .89, -.1], third: [.44, .89, -.12] },
    trolley: { build: trolley, first: [-.36, .93, -.08], third: [.3, .93, -.13] },
    rack: { build: rack, first: [-.62, TOP, .14], third: [-.3, TOP, .02], glow: { at: [-.42, TOP + .14, .28], colour: '#8ff0ff', power: .9, wide: .5 }, metal: .35 },
    archive: { build: archive, first: [-.4, TOP, -.06], third: [.2, TOP, -.14], glow: { at: [.42, TOP + .22, .12], colour: '#ffdc9a', power: 1, wide: .5 } },
    hall: { build: hall, first: [-.3, TOP, -.04], third: [.4, TOP, -.18], glow: { at: [.42, TOP + .17, .1], colour: '#ffb95c', power: .9, wide: .3, flame: true } },
    camp: { build: camp, first: [-.26, .84, -.04], third: [.32, .84, -.1] },
    slim: { build: slim, first: [-.36, TOP, -.02], third: [.44, TOP + .0, -.2], glow: { at: [.1, TOP + .13, .18], colour: '#8ff0ff', power: .7, wide: .4 }, metal: .2 },
} satisfies Record<string, Bench>;
export type BenchId = keyof typeof benches;
