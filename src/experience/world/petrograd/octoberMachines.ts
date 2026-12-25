/* What stood in the court of Smolny on the night of 6 to 7 November 1917: armoured cars, open lorries and stacked
   firewood. In metres, facing +z. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, wheel, type Triple } from '../../battle/machines';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];

const placed = (parts: BufferGeometry[], x: number, y: number, z: number, scale = 1) => parts.map(g => g.scale(scale, scale, scale).translate(x, y, z));

/** A solid-tyred lorry wheel, or a pair of them. */
const tyre = (x: number, z: number, r: number, double = false) => [
    piece(pipe(r, double ? .34 : .17, r, 26), '#23211f', [x, r, z], ACROSS), piece(pipe(r * .78, double ? .36 : .19, r * .78, 22), '#4a4a3a', [x, r, z], ACROSS),
    ...Array.from({ length: 6 }, (_, i) => piece(new BoxGeometry(double ? .38 : .21, r * 1.45, .07), '#383a2e', [x, r, z], [i * Math.PI / 6, 0, 0])),
    piece(pipe(.11, double ? .42 : .25, .11, 12), '#2f3028', [x, r, z], ACROSS),
];

/** An Austin armoured car with its two turrets side by side. */
export function buildAustin() {
    const paint = '#59604a', dark = '#464c3b', pale = '#697058', out: BufferGeometry[] = [];
    out.push(piece(slab([[2.3, .7], [2.34, 1.12], [2.1, 1.38], [1.0, 1.5], [.72, 2.02], [-.1, 2.08], [-1.5, 1.98], [-2.1, 1.7], [-2.24, .8], [-1.9, .62]], 1.36, .03), paint));
    out.push(piece(slab([[.72, .7], [.66, 1.5], [-1.6, 1.46], [-1.82, .72]], 1.84, .03), dark));
    out.push(piece(new BoxGeometry(1.5, .1, 4.5), '#33362c', [0, .6, 0]));
    for (const s of [-1, 1]) {
        out.push(piece(pipe(.5, .72, .48, 26), pale, [s * .46, 2.4, -.55 + s * .12]), piece(new SphereGeometry(.48, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint, [s * .46, 2.75, -.55 + s * .12], [0, 0, 0], [1, .32, 1]));
        out.push(piece(new BoxGeometry(.3, .34, .16), dark, [s * .46, 2.42, -.08 + s * .12]), piece(pipe(.07, .72, .07, 14), '#3a3c36', [s * .46, 2.42, .3 + s * .12], AHEAD), piece(pipe(.03, .16, .03, 8), '#1c1c1a', [s * .46, 2.42, .72 + s * .12], AHEAD));
        out.push(piece(new BoxGeometry(.46, .24, .03), dark, [s * .33, 1.76, .9], [-.5, 0, 0]), piece(new BoxGeometry(.3, .03, .04), '#15150f', [s * .33, 1.75, .93], [-.5, 0, 0]));
        out.push(...tyre(s * .82, 1.62, .44), ...tyre(s * .82, -1.42, .46, true));
        out.push(piece(new TorusGeometry(.56, .05, 5, 16, Math.PI), dark, [s * .84, .5, 1.62], [0, Math.PI / 2, 0], [1, 1, 4.4]), piece(new BoxGeometry(.32, .05, 1.8), dark, [s * .86, .6, .1]));
        out.push(piece(pipe(.13, .12, .13, 18), '#6d6a52', [s * .52, 1.24, 2.3], AHEAD), piece(pipe(.11, .02, .11, 18), '#ffe9b4', [s * .52, 1.24, 2.37], AHEAD));
        for (let i = 0; i < 9; i++) for (const y of [.86, 1.38]) out.push(piece(new SphereGeometry(.02, 6, 5), pale, [s * .94, y, -1.55 + i * .25]));
        out.push(piece(new BoxGeometry(.03, .54, .56), dark, [s * .94, 1.12, .28]));
    }
    for (let i = 0; i < 7; i++) out.push(piece(new BoxGeometry(.05, .46, .04), '#2d3027', [(i - 3) * .13, .98, 2.34]));
    // a name painted across the side, too worn to read, and a red cloth on the bonnet
    out.push(piece(new BoxGeometry(.02, .1, 1.1), '#a53630', [.945, 1.2, -.7]), piece(new BoxGeometry(.02, .1, 1.1), '#a53630', [-.945, 1.2, -.7]), piece(new BoxGeometry(1.1, .02, .5), '#9c2a26', [0, 1.44, 1.66], [.12, 0, 0]));
    return join(out);
}

/** An open three-ton lorry. Its boards stand 1.02 m above the ground. */
export function buildLorry() {
    const paint = '#54533f', plank = '#6d5338', out: BufferGeometry[] = [];
    out.push(piece(new BoxGeometry(.8, .16, 5.6), '#2c2c26', [0, .72, 0]), piece(new BoxGeometry(2, .1, 3.5), plank, [0, .97, -1.05]));
    for (let i = 0; i < 8; i++) out.push(piece(new BoxGeometry(2.02, .02, .4), i % 2 ? '#7a5e41' : '#66503a', [0, 1.02, -2.6 + i * .44]));
    for (const s of [-1, 1]) { for (const y of [1.18, 1.42]) out.push(piece(new BoxGeometry(.05, .2, 3.5), y > 1.3 ? '#77593c' : plank, [s * 1, y, -1.05])); for (const z of [-2.7, -1.5, -.3, .6]) out.push(piece(new BoxGeometry(.09, .62, .09), '#3d3a30', [s * 1.05, 1.24, z])); }
    for (const y of [1.18, 1.42]) out.push(piece(new BoxGeometry(2, .2, .05), plank, [0, y, .7]), piece(new BoxGeometry(2, .2, .05), plank, [0, y - .62, -2.86]));
    out.push(piece(slab([[2.75, .7], [2.78, 1.4], [1.75, 1.52], [1.7, .7]], .84, .04), paint), piece(new BoxGeometry(.7, .62, .06), '#77725c', [0, 1.06, 2.8]));
    for (let i = 0; i < 8; i++) out.push(piece(new BoxGeometry(.02, .56, .02), '#3c3a30', [(i - 3.5) * .08, 1.06, 2.84]));
    out.push(piece(new BoxGeometry(1.5, .1, 1.05), '#3c3a30', [0, .82, 1.2]), piece(new BoxGeometry(1.3, .16, .5), '#4a3527', [0, 1.3, .98]), piece(new BoxGeometry(1.3, .56, .12), '#4a3527', [0, 1.6, .74]), piece(pipe(.02, .8, .02, 8), '#2a2a26', [-.36, 1.45, 1.62], [.6, 0, 0]), piece(new TorusGeometry(.2, .018, 6, 22), '#33271d', [-.36, 1.78, 1.4], [-.95, 0, 0]));
    for (const s of [-1, 1]) {
        out.push(...tyre(s * .82, 1.98, .43), ...tyre(s * .84, -1.8, .48, true));
        out.push(piece(new BoxGeometry(.3, .05, 1.1), paint, [s * .86, .95, 1.98]), piece(pipe(.13, .16, .13, 16), '#8a7648', [s * .6, 1.24, 2.72], AHEAD), piece(pipe(.11, .02, .11, 16), '#ffe9b4', [s * .6, 1.24, 2.81], AHEAD));
    }
    return join(out);
}

/** A Maxim gun on its little two-wheeled carriage, with a shield. */
export function buildMaxim() {
    return join([
        ...[-1, 1].flatMap(s => placed([wheel(.24, 6, '#4c4b3a')].flat(), s * .3, .24, 0)), piece(pipe(.03, .62, .03, 8), '#33332d', [0, .24, 0], ACROSS),
        piece(pipe(.075, .72, .075, 18), '#5a5f4c', [0, .56, .5], AHEAD), piece(new BoxGeometry(.13, .2, .5), '#454a3b', [0, .54, -.1]), piece(pipe(.022, .1, .03, 8), '#1c1c1a', [0, .56, .9], AHEAD),
        piece(new BoxGeometry(.52, .42, .02), '#565b48', [0, .62, .2], [-.12, 0, 0]), piece(pipe(.03, 1.1, .03, 8), '#454a3b', [0, .26, -.55], [Math.PI / 2 - .22, 0, 0]), piece(new BoxGeometry(.22, .18, .14), '#5b6044', [.28, .1, -.24]),
    ]);
}

/** Split birch, stacked as high as a man's chest. */
export function buildWoodpiles() {
    const out: BufferGeometry[] = [];
    for (const [x, z, turn, n] of [[-11.4, -27.6, .1, 15], [10.6, -30.6, -.08, 13], [-11.2, -20.4, -.06, 11]]) for (let row = 0; row < 7; row++) for (let i = 0; i < n - row % 2; i++) {
        const u = (i - (n - 1) / 2 + row % 2 * .5) * .185, k = (i * 5 + row * 3) % 4;
        const log = piece(new CylinderGeometry(.088, .092, 1 + k * .03, 7), ['#c9c2b2', '#b5aa96', '#8d7a62', '#d6d0c2'][k], [0, .09 + row * .158, 0], AHEAD), end = piece(new CylinderGeometry(.075, .075, 1.06 + k * .03, 7), '#c19a68', [0, .09 + row * .158, 0], AHEAD);
        for (const g of [log, end]) out.push(g.translate(u, 0, 0).rotateY(turn + (x < 0 ? Math.PI / 2 : -Math.PI / 2)).translate(x, .12, z));
    }
    return join(out);
}
