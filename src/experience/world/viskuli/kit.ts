/* The government hunting lodge at Viskuli in the forest of Belovezha: two storeys, a porch on white columns, wings on both sides. In metres, front to +z. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';

const box = (size: Triple, at: Triple, colour: string, turn: Triple = [0, 0, 0]) => piece(new BoxGeometry(...size), colour, at, turn);
const HALF = Math.PI / 2, SNOW = '#e6ecf2';

export function buildVilla(): Built {
    const m = mason(1957), wall = '#d8c9a4', trim = '#efe9da', H = 7.6;
    for (const [w, d, x, z, h] of [[21, 12, 0, 0, H], [11, 9, -15.6, -.6, 4.1], [11, 9, 15.6, -.6, 4.1]] as const) {
        m.wall([w, h, d], [x, h / 2, z], wall); m.box([w + .16, .8, d + .16], [x, .4, z], '#8d8a80'); m.cornice(w, d, h + .1, [x, z], trim, false);
        m.roof(w, d, w > 12 ? 3.4 : 2.2, [x, h, z], '#4b5650', 3, .6); m.roof(w - .8, d, w > 12 ? 3.4 : 2.2, [x, h + .2, z], SNOW, 3, .4);
    }
    const sash = { cols: 2, rows: 3, frame: '#f2eee2', trim } as const;
    const main = m.face([0, 0, 6]); for (const x of [-8.4, -5.6, 5.6, 8.4]) main.sash(x, 2.35, 1.35, 2, sash); for (const x of [-8.4, -5.6, -2.8, 0, 2.8, 5.6, 8.4]) main.sash(x, 5.75, 1.3, 1.7, sash);
    main.door(0, 1.9, 2.8, { paint: '#5b3a24', trim, arched: false, pediment: false, steps: 1 }); for (const x of [-2.5, 2.5]) main.sash(x, 2.35, 1.1, 2, sash);
    for (const s of [-1, 1]) { const wing = m.face([s * 15.6, 0, 3.9]); for (const x of [-3.4, 0, 3.4]) wing.sash(x, 2.3, 1.35, 1.9, sash); const side = m.face([s * 21.1, 0, -.6], s * HALF); for (const x of [-2, 2]) side.sash(x, 2.3, 1.3, 1.8, sash); }
    for (const [x, z] of [[-6, -1], [5, -1.4], [-15, -.6], [16, -.6]]) m.chimney([x, Math.abs(x) > 10 ? 5.2 : 9.2, z], 2.2, '#a05a42', .8, .8, 1);
    // the porch: four columns, a balcony over them and three steps
    for (const x of [-3.9, -1.5, 1.5, 3.9]) m.column([x, .45, 9], 3.9, .27, trim); m.box([9.4, .5, 4], [0, 4.6, 7.8], trim); m.box([9.6, .12, 4.2], [0, 4.92, 7.8], SNOW); m.box([9.4, .45, 4], [0, .22, 7.8], '#a5a196');
    for (let i = 0; i < 3; i++) m.box([6, .15, .4], [0, .37 - i * .15, 10 + i * .4], '#b1ada1');
    for (let i = 0; i <= 12; i++) m.box([.12, .85, .12], [-4.5 + i * .75, 5.4, 9.6], trim); m.box([9.3, .12, .2], [0, 5.86, 9.6], trim); m.box([9.3, .07, .24], [0, 5.95, 9.6], SNOW);
    return m.done();
}
/** A bison at the edge of the forest: the reason why anybody ever built a lodge here. */
export function buildBison() {
    const fur = '#4a3526', dark = '#33241a', out = [piece(new SphereGeometry(.7, 18, 12), fur, [0, 1.12, -.35], [0, 0, 0], [.62, .74, 1.25]), piece(new SphereGeometry(.72, 18, 12), dark, [0, 1.36, .5], [-.25, 0, 0], [.62, .92, .82]), piece(new SphereGeometry(.34, 14, 10), dark, [0, .98, 1.32], [.5, 0, 0], [.78, 1.25, .8]), piece(new SphereGeometry(.16, 10, 8), '#1f1611', [0, .68, 1.52]), piece(new SphereGeometry(.3, 12, 8), SNOW, [0, 1.92, .4], [-.2, 0, 0], [.8, .14, 1.5])];
    for (const s of [-1, 1]) { for (const z of [-1, .62]) out.push(piece(pipe(.08, .8, .13, 9), dark, [s * .24, .38, z])); out.push(piece(new TorusGeometry(.13, .032, 7, 12, Math.PI), '#1a1512', [s * .3, 1.3, 1.24], [0, 0, s * HALF])); }
    out.push(piece(pipe(.03, .6, .02, 6), dark, [0, 1.1, -1.24], [.2, 0, 0])); return join(out);
}
/** A lantern on a short post, as they stand in parks. */
export const buildGardenLamp = () => join([piece(pipe(.05, 2.7, .035, 9), '#2b2e2e', [0, 1.35, 0]), piece(new CylinderGeometry(.2, .13, .36, 8), '#fff0cc', [0, 2.88, 0]), piece(new CylinderGeometry(.04, .27, .16, 8), '#2b2e2e', [0, 3.14, 0]), piece(new SphereGeometry(.24, 10, 6, 0, Math.PI * 2, 0, HALF), SNOW, [0, 3.2, 0], [0, 0, 0], [1, .4, 1])]);
/** A drift of snow swept off a drive. */
export const buildBank = () => { const g = new SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, HALF).scale(1.8, .55, .9); return join([piece(g, SNOW, [0, -.05, 0])]); };

// ─── Inside ────────────────────────────────────────────────────────────────
/** Antlers on a wooden shield; `points` branches to a side. */
export function buildAntlers() {
    const bone = '#c9b48c', out = [piece(new CylinderGeometry(.17, .13, .04, 7), '#4e3320', [0, 0, .02], [HALF, 0, 0]), piece(new SphereGeometry(.085, 12, 9), '#e0d3b4', [0, .02, .09], [.3, 0, 0], [.8, 1.3, .8])];
    for (const s of [-1, 1]) { let x = s * .06, y = .1, a = .95; for (let i = 0; i < 6; i++) { const long = .19 - i * .012, nx = x + Math.cos(a) * long * s, ny = y + Math.sin(a) * long; out.push(piece(pipe(.022 - i * .0022, long * 1.08, .019 - i * .0022, 7), bone, [(x + nx) / 2, (y + ny) / 2, .1 + i * .02], [0, 0, s * (a - HALF)])); if (i % 2 || i === 0) out.push(piece(pipe(.013, .17, .003, 6), bone, [nx - s * .05, ny + .06, .16 + i * .02], [.5, 0, s * .5])); x = nx; y = ny; a += i < 2 ? -.3 : .42; } }
    return join(out);
}
/** One of the two fax machines, which that day had to serve as a copier, with a sheet coming out of it. */
export const buildFax = () => join([box([.42, .12, .36], [0, .06, 0], '#d6d3c8'), box([.42, .05, .2], [0, .14, -.07], '#c3c0b4'), box([.3, .002, .3], [0, .15, .2], '#f4f1e8', [.35, 0, 0]), box([.07, .035, .22], [-.17, .145, .02], '#26292b'), ...Array.from({ length: 12 }, (_, i) => box([.018, .008, .018], [.06 + i % 3 * .03, .125, .06 + Math.floor(i / 3) * .028], '#3c4144')), box([.09, .01, .03], [.09, .167, -.08], '#2f5f52')]);
/** The long table for the signing, with its cloth, six folders and six pens. */
export function buildSigning() {
    const out: BufferGeometry[] = [box([7.2, .05, 1.15], [0, .75, 0], '#e9e4d6'), box([7.24, .7, .02], [0, .4, .58], '#ded8c8'), box([.02, .7, 1.15], [-3.61, .4, 0], '#d6d0c0'), box([.02, .7, 1.15], [3.61, .4, 0], '#d6d0c0')];
    for (let i = 0; i < 16; i++) out.push(box([.03, .66, .02], [-3.4 + i * .453, .38, .592], '#cdc7b7')); for (let i = 0; i < 6; i++) { const x = -2.9 + i * 1.16; out.push(box([.46, .018, .34], [x, .785, -.12], ['#6d2430', '#27466b', '#2f5b45'][Math.floor(i / 2)]), box([.21, .006, .3], [x - .11, .798, -.12], '#f6f3ea'), box([.21, .006, .3], [x + .11, .798, -.12], '#f6f3ea'), box([.14, .008, .01], [x + .28, .787, -.02], '#17181a', [0, .4, 0])); }
    for (const x of [-1.74, .58, 2.6]) out.push(piece(pipe(.045, .2, .03, 12), '#b9d0cc', [x, .88, .22]), piece(pipe(.03, .09, .034, 10), '#dfe9e8', [x + .13, .82, .24])); return join(out);
}
/** A narrow desk with a drawer, the wood of the fifties. */
export const buildDesk = () => join([box([1.7, .05, .8], [0, .75, 0], '#7a5333'), box([1.6, .12, .7], [0, .67, 0], '#6b482c'), ...[-.76, .76].flatMap(x => [-.32, .32].map(z => box([.07, .72, .07], [x, .36, z], '#5f3f26'))), box([.5, .1, .02], [0, .67, .36], '#83593a'), piece(new SphereGeometry(.018, 8, 6), '#b8944e', [0, .67, .38])]);
/** Split logs beside the hearth. */
export const buildLogs = () => join(Array.from({ length: 14 }, (_, i) => piece(pipe(.075, .5, .075, 8), i % 3 ? '#a9835a' : '#7d5d3f', [-.36 + (i % 5) * .17 + (Math.floor(i / 5) % 2) * .08, .08 + Math.floor(i / 5) * .14, 0], [HALF, 0, 0])));
export const buildSmallTable = () => join([piece(new CylinderGeometry(.62, .62, .045, 28), '#7a5333', [0, .62, 0]), piece(pipe(.05, .6, .08, 10), '#5f3f26', [0, .3, 0]), piece(new CylinderGeometry(.06, .34, .06, 14), '#5f3f26', [0, .03, 0]), ...[[-.2, .08, .2], [.08, -.12, -.3], [.24, .18, .7], [-.04, .26, -.15]].map(([x, z, t], i) => box([.21, .004, .3], [x, .648 + i * .003, z], i % 2 ? '#f2eee2' : '#e8e2d0', [0, t, 0])), piece(pipe(.035, .08, .032, 12), '#8a3b34', [-.36, .69, -.2])]);
