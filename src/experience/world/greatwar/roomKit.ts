/* Furnishings of the rooms in which 1914 to 1918 was decided, in metres. */
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const turned = (points: [number, number][], sides = 18) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
const put = (parts: BufferGeometry[], at: Triple, turn = 0) => parts.map(g => g.rotateY(turn).translate(...at));
const FLAT: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const GILT = '#c79f4d', OAK = '#5e4029', DARK = '#1b1b1c', BRASS = '#b98f45';

/** Gilded coffers with painted panels between their ribs, for a ceiling `wide` by `deep`, hung below y = 0. */
export function buildCoffers(wide: number, deep: number, cols: number, rows: number, tones: [string, string]) {
    const out: BufferGeometry[] = [], w = wide / cols, d = deep / rows;
    for (let i = 0; i <= cols; i++) { const x = -wide / 2 + i * w; out.push(box([.2, .26, deep], [x, -.13, 0], '#7d6433'), box([.26, .05, deep], [x, -.05, 0], GILT), box([.09, .05, deep], [x, -.28, 0], GILT)); }
    for (let i = 0; i <= rows; i++) { const z = -deep / 2 + i * d; out.push(box([wide, .26, .2], [0, -.13, z], '#7d6433'), box([wide, .05, .26], [0, -.05, z], GILT), box([wide, .05, .09], [0, -.28, z], GILT)); }
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const x = -wide / 2 + (i + .5) * w, z = -deep / 2 + (j + .5) * d, r = Math.min(w, d) * .3;
        out.push(box([w - .3, .03, d - .3], [x, -.02, z], tones[(i + j) % 2]), piece(new TorusGeometry(r, .025, 6, 26), GILT, [x, -.05, z], FLAT), piece(new SphereGeometry(.09, 12, 8), GILT, [x, -.05, z], [0, 0, 0], [1, .5, 1]));
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; out.push(piece(new SphereGeometry(.05, 8, 6), GILT, [x + Math.cos(a) * r * .55, -.045, z + Math.sin(a) * r * .55], [0, -a, 0], [2.1, .4, .8])); }
    }
    for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) out.push(piece(turned([[0, -.2], [.05, -.16], [.03, -.08], [.12, 0]], 12), GILT, [-wide / 2 + i * w, -.24, -deep / 2 + j * d]));
    return join(out);
}

/** A half column of red marble with a gilt capital; its back is at z = 0. */
export function buildHalfColumn(high: number, marble = '#7a3a32') {
    const out = [box([.62, .5, .34], [0, .25, .1], '#d9cfb8'), box([.68, .08, .4], [0, .52, .12], GILT), piece(new CylinderGeometry(.2, .23, high - 1.1, 20), marble, [0, .56 + (high - 1.1) / 2, .1]), piece(new TorusGeometry(.23, .045, 8, 22), GILT, [0, .6, .1], FLAT)];
    const y = high - .54;
    out.push(piece(turned([[.2, 0], [.22, .05], [.21, .1], [.32, .42], [.34, .46], [0, .46]], 20), GILT, [0, y, .1]), box([.62, .08, .36], [0, high - .04, .12], '#e4d9bf'));
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI, s = Math.sin(a), c = Math.cos(a); for (const [r, h] of [[.24, .12], [.28, .28]]) out.push(piece(new SphereGeometry(.06, 7, 5), '#d9b865', [s * r, y + h, .1 + c * r], [0, a, 0], [.8, 1.4, .5])); }
    return join(out);
}

/** A picture in a heavy gilt frame, painted as a landscape under a stormy sky. Faces +z, its middle at the origin. */
export function buildPainting(wide: number, high: number, seed: number) {
    const random = mulberry32(seed * 91), out: BufferGeometry[] = [], w = wide / 2, h = high / 2;
    for (const [grow, thick, deep, tone] of [[.16, .14, .1, GILT], [.06, .07, .14, '#e0bd6c'], [.24, .05, .06, '#8d6c2f']] as const) for (const s of [-1, 1]) out.push(box([wide + grow * 2, thick, deep], [0, s * (h + grow - thick / 2), deep / 2], tone), box([thick, high + grow * 2, deep], [s * (w + grow - thick / 2), 0, deep / 2], tone));
    for (let i = 0; i < 9; i++) out.push(box([wide, high / 2 / 9 + .004, .01], [0, h - (i + .5) * h / 9, .03], ['#3d4a55', '#46545d', '#56636a', '#6b7473', '#868675', '#a39a78', '#b8a67a', '#c2aa78', '#b79a6b'][i]));
    for (let i = 0; i < 26; i++) out.push(piece(new SphereGeometry(1, 9, 6), ['#7f8784', '#959789', '#5b676c', '#b3a888'][Math.floor(random() * 4)], [(random() - .5) * wide * .8, h * (.25 + random() * .55), .036], [0, 0, 0], [.1 + random() * wide * .09, .03 + random() * .06, .004]));
    out.push(box([wide, h, .01], [0, -h / 2, .03], '#3f4a30'));
    for (let i = 0; i < 40; i++) out.push(piece(new SphereGeometry(1, 8, 6), ['#33402a', '#4d5a34', '#6b6a3c', '#2b3626'][Math.floor(random() * 4)], [(random() - .5) * wide * .82, -h * (.05 + random() * .7), .037 + i * .0002], [0, 0, 0], [.08 + random() * wide * .08, .04 + random() * .09, .004]));
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) out.push(piece(new SphereGeometry(1, 8, 6), ['#26301f', '#364326', '#4b4a28'][i % 3], [s * w * (.62 + random() * .28), h * (-.3 + random() * .9), .045], [0, 0, 0], [.1 + random() * .08, .08 + random() * .08, .004]));
    out.push(box([wide * .12, .09, .004], [w * .1, -h * .02, .046], '#d9cba4'), piece(new SphereGeometry(1, 10, 6), '#a9b7b5', [-w * .1, -h * .3, .046], [0, 0, 0], [wide * .16, .05, .003]));
    return join(out);
}

/** A tall looking-glass over a chimneypiece. */
export function buildGlassFrame(wide: number, high: number) {
    const out = [box([wide, high, .04], [0, high / 2, .02], '#9fb0b2')];
    for (const s of [-1, 1]) out.push(box([.12, high + .1, .1], [s * wide / 2, high / 2, .05], GILT), box([.05, high, .14], [s * (wide / 2 - .08), high / 2, .06], '#e0bd6c'));
    out.push(box([wide + .2, .12, .1], [0, 0, .05], GILT), box([wide + .3, .16, .14], [0, high, .06], GILT), piece(new SphereGeometry(.2, 16, 10), '#e0bd6c', [0, high + .16, .08], [0, 0, 0], [1.5, .8, .4]));
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) out.push(piece(new SphereGeometry(.075, 9, 7), GILT, [s * (.3 + i * .13), high + .16 - i * .022, .08], [0, 0, s * .5], [1.6, .7, .5]));
    return join(out);
}

/** A library globe in its stand. */
export function buildGlobe() {
    const out: BufferGeometry[] = [piece(new SphereGeometry(.34, 28, 18), '#7f9aa0', [0, .98, 0])], random = mulberry32(12);
    for (const [a, e, r] of [[.2, .5, .17], [.7, .35, .14], [1.5, .6, .19], [2.1, .1, .12], [3.6, .4, .16], [4, -.35, .13], [5.2, -.2, .15], [1.1, -.25, .13]]) for (let i = 0; i < 7; i++) { const u = a + (random() - .5) * r * 3, v = e + (random() - .5) * r * 2.6; out.push(piece(new SphereGeometry(r * .3, 8, 6), ['#b7a368', '#a8946a', '#c4b27a'][i % 3], [Math.cos(u) * Math.cos(v) * .325, .98 + Math.sin(v) * .325, Math.sin(u) * Math.cos(v) * .325])); }
    out.push(piece(new TorusGeometry(.37, .014, 7, 36), BRASS, [0, .98, 0]), piece(new TorusGeometry(.4, .03, 7, 36), OAK, [0, .96, 0], FLAT));
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; out.push(piece(turned([[.02, 0], [.035, .05], [.02, .3], [.034, .5], [.02, .9], [.03, .95]], 10), OAK, [Math.cos(a) * .37, 0, Math.sin(a) * .37])); }
    out.push(piece(new TorusGeometry(.24, .018, 6, 24), OAK, [0, .26, 0], FLAT));
    return join(out);
}

const telephone = (at: Triple, turn = 0) => put([
    box([.17, .13, .17], [0, .065, 0], '#4a3020'), box([.19, .02, .19], [0, .14, 0], DARK), piece(pipe(.01, .11, .01, 7), BRASS, [0, .2, 0]), box([.17, .014, .03], [0, .25, 0], BRASS),
    piece(new CapsuleGeometry(.017, .17, 3, 9), DARK, [0, .275, 0], ACROSS), piece(turned([[.02, 0], [.045, .03], [.045, .045]], 12), DARK, [-.12, .27, 0], [0, 0, .5]), piece(turned([[.02, 0], [.045, .03], [.045, .045]], 12), DARK, [.12, .27, 0], [0, 0, -.5]),
    piece(pipe(.007, .09, .007, 6), BRASS, [.12, .08, 0], ACROSS), ...[-.03, .03].map(x => piece(new SphereGeometry(.022, 9, 7), BRASS, [x, .165, -.05])),
], at, turn);
const sheets = (at: Triple, n: number, seed: number, wide = .21) => { const r = mulberry32(seed * 17); return Array.from({ length: n }, (_, i) => box([wide, .003, wide * 1.42], [at[0] + (r() - .5) * .05, at[1] + .003 + i * .003, at[2] + (r() - .5) * .05], ['#efe7d2', '#e4d9bd', '#f3ecdb'][i % 3], [0, (r() - .5) * .7, 0])); };
const lines = (at: Triple, n: number, turn = 0) => put(Array.from({ length: n }, (_, i) => box([.13 - i % 3 * .025, .002, .005], [0, 0, i * .024 - n * .012], '#4a463f')), at, turn);
const inkwell = (at: Triple) => [box([.26, .02, .14], at, '#3c2c20'), piece(turned([[.03, 0], [.034, .03], [.02, .05], [.024, .055]], 12), '#8fa3a6', [at[0] - .06, at[1] + .01, at[2]]), piece(turned([[.03, 0], [.034, .03], [.02, .05], [.024, .055]], 12), '#8fa3a6', [at[0] + .06, at[1] + .01, at[2]]), piece(pipe(.004, .2, .002, 5), '#e8e2d2', [at[0] + .06, at[1] + .13, at[2]], [0, .4, .5])];
const lamp = (at: Triple, shade = '#e8d9ad') => [piece(turned([[.09, 0], [.09, .015], [.03, .04], [.016, .1], [.035, .2], [.014, .28], [.012, .4]], 16), BRASS, at), piece(new CylinderGeometry(.09, .18, .16, 22, 1, true), shade, [at[0], at[1] + .45, at[2]]), piece(new SphereGeometry(.05, 12, 8), '#fff0c4', [at[0], at[1] + .42, at[2]])];
const model = (at: Triple, turn = 0) => put([
    // a battleship on the chimney or the desk: hull, turrets, funnels, masts
    box([1.05, .03, .16], [0, .015, 0], OAK), piece(slab([[.5, .13], [.44, .05], [-.42, .05], [-.48, .13]], .11, .015), '#5d6468', [0, 0, 0], [0, Math.PI / 2, 0]), box([.5, .05, .07], [0, .155, 0], '#8d9494'),
    ...[-.32, -.2, .2, .32].flatMap(x => [piece(new CylinderGeometry(.03, .032, .03, 12), '#8d9494', [x, .15 + (Math.abs(x) < .3 ? .03 : 0), 0]), ...[-.01, .01].map(z => piece(pipe(.004, .09, .004, 5), '#5d6468', [x + Math.sign(x) * .06, .155 + (Math.abs(x) < .3 ? .03 : 0), z], ACROSS))]),
    ...[-.07, .05].map(x => piece(pipe(.022, .12, .022, 10), '#a89a78', [x, .23, 0])), ...[-.14, .13].map(x => piece(pipe(.004, .28, .003, 5), OAK, [x, .3, 0])),
], at, turn);

/** The Kaiser's writing table, y = 0 at its top: timber from Nelson's Victory, signal flags on a rack, ship models, telegrams. */
export function buildImperialDesk() {
    const flags = ['#b23a30', '#e2b843', '#2f4f86', '#efe8d8'];
    return join([...sheets([0, 0, .1], 5, 1, .26), ...lines([0, .02, .1], 9), ...sheets([-.5, 0, .12], 7, 2), ...lines([-.5, .026, .12], 7, .2), ...sheets([.52, 0, .05], 9, 3), ...inkwell([0, .01, -.24]), ...telephone([.86, 0, -.12], -.4), ...lamp([-.88, 0, -.2], '#5f8a68'), ...model([.32, 0, -.3], .1),
        box([.62, .1, .1], [-.42, .05, -.3], OAK), ...Array.from({ length: 10 }, (_, i) => box([.045, .07, .004], [-.68 + i * .058, .14, -.3], flags[(i * 3 + 1) % 4])), box([.3, .07, .22], [.86, .035, .26], '#8a2f2a'), box([.07, .02, .005], [.86, .045, .372], BRASS),
    ]);
}

/** Six places at a conference: blotters, papers in folders, inkwells, carafes, a treaty with its ribbon. y = 0 is the table top. */
export function buildConferencePapers(long: number, deep: number, places: number) {
    const out: BufferGeometry[] = [], n = places / 2;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * long / (n + .4), z = s * (deep / 2 - .24);
        out.push(box([.46, .008, .32], [x, .004, z], ['#3d4f45', '#54302c', '#33415a'][i % 3]), ...sheets([x, .008, z], 4, i * 3 + s, .2), ...lines([x, .022, z], 8, .1 * s), ...inkwell([x + .32, .01, z - s * .1]));
        out.push(piece(turned([[.032, 0], [.036, .1], [.034, .1], [.03, .01]], 14), '#cfdcdc', [x - .32, 0, z - s * .06]), box([.13, .02, .19], [x + .33, .012, z + s * .08], '#7c2f2a', [0, .3, 0]));
    }
    for (const x of [-long * .3, long * .3]) out.push(piece(turned([[.05, 0], [.06, .06], [.055, .14], [.022, .2], [.02, .27], [.035, .29]], 16), '#c5d6d8', [x, .02, 0]), piece(new CylinderGeometry(.14, .14, .015, 24), '#b9bcba', [x, .01, 0]));
    out.push(...lamp([-long * .13, 0, 0]), ...lamp([long * .13, 0, 0]), ...sheets([0, 0, 0], 12, 40, .3), ...lines([0, .04, 0], 12), box([.03, .004, .42], [.08, .043, 0], '#a8322b'), piece(new CylinderGeometry(.03, .03, .008, 14), '#8e2620', [.08, .046, .1]));
    return join(out);
}

/** Code books, message forms, a Morse key and its sounder. y = 0 is the table top. */
export function buildCodeTable() {
    const out: BufferGeometry[] = [...sheets([-.1, 0, .16], 6, 8, .25), ...lamp([-.62, 0, -.16], '#5f8a68'), ...telephone([.74, 0, -.16], -.3), ...inkwell([.28, .01, -.2]), ...sheets([.34, 0, .16], 8, 9)];
    // a sheet of number groups
    for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) out.push(box([.032, .002, .007], [-.19 + c * .045, .021, .03 + r * .03], '#3d3a35'));
    for (const [x, z, h, t] of [[-.42, -.24, .09, '#5c2a22'], [-.42, -.24, .17, '#2c4135'], [-.4, -.23, .24, '#33304a']] as const) out.push(box([.3, .07, .22], [x, h - .045, z], t, [0, h, 0]), box([.285, .055, .225], [x, h - .045, z + .004], '#e6dcc2', [0, h, 0]));
    out.push(box([.24, .02, .13], [.02, .01, -.2], OAK), box([.13, .012, .018], [.02, .05, -.2], BRASS), piece(new CylinderGeometry(.018, .018, .014, 12), DARK, [-.045, .06, -.2]), piece(new CylinderGeometry(.022, .022, .05, 14), '#7a3c26', [.08, .045, -.23]), piece(new CylinderGeometry(.022, .022, .05, 14), '#7a3c26', [.08, .045, -.17]));
    return join(out);
}

/** Headquarters clutter: field telephones, map cases, a tray of pencils, an ashtray. y = 0 is the table top. */
export function buildHeadquartersTable(long: number) {
    const out: BufferGeometry[] = [...telephone([-long * .4, 0, -.3], .3), ...telephone([-long * .3, 0, -.34], .1), ...lamp([long * .38, 0, -.3]), ...sheets([long * .33, 0, .22], 7, 14), ...sheets([-long * .36, 0, .2], 9, 15), ...inkwell([long * .2, .01, .36])];
    for (const [x, z, a] of [[.1, .4, .3], [-.25, .42, 1], [.4, -.36, 2]]) out.push(piece(pipe(.004, .17, .004, 6), ['#a5342a', '#26466e', '#c9a64a'][Math.floor(a)], [x, .02, z], [Math.PI / 2, 0, a]));
    out.push(piece(turned([[.06, 0], [.07, .025], [.055, .025], [.05, .01], [0, .01]], 16), '#8b8a80', [.55, 0, .36]), piece(new CylinderGeometry(.05, .05, .24, 14), '#6e4a2b', [-.6, .05, .42], [0, .5, Math.PI / 2]), piece(new TorusGeometry(.05, .01, 6, 18), BRASS, [.0, .02, .38], FLAT));
    return join(out);
}

/** Trunks, dispatch boxes and rolled maps by the door of a man about to leave. */
export function buildTrunks() {
    const out: BufferGeometry[] = [];
    for (const [x, y, z, w, h, d, t, a] of [[0, 0, 0, 1.1, .56, .6, '#5b4030', .08], [.05, .56, 0, .9, .3, .5, '#6b3a2c', -.1], [1.1, 0, .15, .8, .62, .5, '#3f4a3c', .3], [-.95, 0, .2, .56, .36, .4, '#7a5a38', -.4]] as const) {
        const parts = [box([w, h, d], [0, h / 2, 0], t)]; for (const s of [-1, 1]) parts.push(box([.06, h + .015, d + .015], [s * w * .3, h / 2, 0], '#33241a'), box([.05, .05, .03], [s * w * .3, h * .62, d / 2 + .01], BRASS), box([.03, h, d + .01], [s * (w / 2 - .015), h / 2, 0], BRASS));
        parts.push(box([w + .012, .02, d + .012], [0, h * .68, 0], '#2a1e16')); out.push(...put(parts, [x, y, z], a));
    }
    for (let i = 0; i < 5; i++) out.push(piece(pipe(.045, 1.1, .045, 12), i % 2 ? '#e0d4b4' : '#cfc09a', [1.75 + i * .09, .55, .1 + (i % 2) * .09], [.06, 0, .12 - i * .05]));
    return join(out);
}

/** A tiled stove, white with green bands. Faces +z. */
export function buildStove() {
    const out: BufferGeometry[] = [box([1.1, .16, .8], [0, .08, 0], '#8b7a5e')];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) out.push(box([.235, .235, .7], [-.36 + c * .24, .3 + r * .24, 0], r === 4 ? '#5d8474' : ['#e9e4d6', '#e3ddcc', '#efeadd'][(r * 3 + c) % 3]));
    out.push(box([1.1, .12, .82], [0, 2.4, 0], '#5d8474'), box([.98, .2, .72], [0, 2.55, 0], '#e9e4d6'), box([.4, .3, .05], [0, .66, .37], '#2a2724'), box([.44, .34, .03], [0, .66, .36], BRASS), piece(new SphereGeometry(.14, 14, 9), '#5d8474', [0, 2.78, 0], [0, 0, 0], [1, 1.3, 1]));
    return join(out);
}

/** A saddle on a stool: how the Kaiser liked to sit at his desk. */
export function buildSaddleStool() {
    return join([piece(turned([[.26, 0], [.26, .03], [.06, .06], [.04, .5], [.07, .56], [0, .56]], 20), OAK), piece(new CapsuleGeometry(.16, .34, 5, 14), '#6b3a22', [0, .7, 0], FLAT, [1, 1, .7]), piece(new CapsuleGeometry(.08, .1, 4, 10), '#6b3a22', [0, .83, .22], [.4, 0, 0]), piece(new CapsuleGeometry(.1, .2, 4, 10), '#6b3a22', [0, .82, -.24], ACROSS), ...[-1, 1].map(s => box([.03, .36, .26], [s * .17, .56, .02], '#5a2f1b', [0, 0, s * .16]))]);
}
