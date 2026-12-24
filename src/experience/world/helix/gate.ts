/* The road gate of Helix Labs, in metres: two folded piers, a gatehouse, a sliding gate and a fence of steel fins. */
import { BoxGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';

const DARK = '#2b3440', STEEL = '#8d99a3', PALE = '#c9d1d6', ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (w: number, h: number, d: number, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(w, h, d), colour, at, turn);
const OPEN = 3.4, RUN = 17;

export function buildCampusGate() {
    const out: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
        // a pier folded out of one plate, the lamp seam between its halves
        out.push(piece(slab([[-.45, 0], [-.3, 2.35], [-.1, 2.5], [-.06, 0]], .42, .02), PALE, [s * OPEN, 0, 0]), piece(slab([[.06, 0], [.1, 2.5], [.3, 2.35], [.45, 0]], .42, .02), PALE, [s * OPEN, 0, 0]), box(.62, .16, 1.1, [s * OPEN, .08, 0], '#5a646d'));
        // fence: fins on a low kerb with two rails behind
        const from = OPEN + .45;
        out.push(box(RUN, .28, .3, [s * (from + RUN / 2), .14, 0], '#5a646d'));
        for (const y of [.5, 1.75]) out.push(box(RUN, .05, .05, [s * (from + RUN / 2), y, -.07], STEEL));
        for (let i = 0; i < 100; i++) out.push(box(.022, 1.86, .11, [s * (from + (i + .5) * RUN / 100), 1.2, 0], i % 10 ? DARK : STEEL, [0, s * .5, 0]));
        // camera mast
        out.push(piece(pipe(.045, 3.7, .035, 10), STEEL, [s * (OPEN + 1.5), 1.85, -.7]), box(.1, .1, .3, [s * (OPEN + 1.5) - s * .12, 3.62, -.55], PALE, [.25, s * -.4, 0]), box(.07, .07, .02, [s * (OPEN + 1.5) - s * .18, 3.58, -.4], '#0d1318', [.25, s * -.4, 0]));
    }
    // the sliding leaf, half drawn back behind the left fence
    for (const y of [.18, 1.72]) out.push(box(3.6, .09, .08, [-3.9, y, -.34], STEEL));
    for (let i = 0; i <= 26; i++) out.push(box(.03, 1.5, .05, [-5.65 + i * 3.5 / 26, .95, -.34], DARK));
    for (const x of [-5.4, -2.5]) out.push(piece(pipe(.09, .06, .09, 14), '#14181c', [x, .1, -.34], [Math.PI / 2, 0, 0]));
    // the gatehouse with a roof that floats on glass
    const g = 5.6;
    out.push(box(2.9, .16, 2.3, [g, .08, -2], '#5a646d'), box(2.6, .85, 2, [g, .58, -2], PALE), box(3.5, .14, 2.9, [g, 2.62, -2], DARK), box(3.36, .05, 2.76, [g, 2.72, -2], STEEL), box(1.1, 1.75, .06, [g + .7, 1.72, -3.0], DARK));
    for (const x of [-1.27, -.42, .42, 1.27]) for (const z of [-2.97, -1.03]) out.push(box(.05, 1.6, .05, [g + x, 1.78, z], DARK));
    out.push(box(2.2, .05, .6, [g, 1.02, -1.4], '#59636c'), box(.5, .32, .04, [g - .5, 1.26, -1.5], '#0d1318', [-.15, 0, 0]), box(.5, .32, .04, [g + .2, 1.26, -1.5], '#0d1318', [-.15, 0, 0]), piece(pipe(.2, .5, .2, 16), '#39424c', [g - .1, .8, -2.2]));
    // arm across the way in, raised, and rising bollards
    out.push(box(.34, 1.05, .34, [3.05, .52, -1.5], '#d8dde0'), piece(pipe(.09, .4, .09, 14), DARK, [3.05, 1.0, -1.5], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 8; i++) out.push(piece(pipe(.045, .46, .045, 10), i % 2 ? '#f0f2f0' : '#ff6a3c', [3.05 - Math.cos(1.05) * (.25 + i * .45), 1.05 + Math.sin(1.05) * (.25 + i * .45), -1.5], [0, 0, Math.PI / 2 - 1.05]));
    for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) out.push(piece(pipe(.11, .62, .11, 18), STEEL, [x, .31, 1.3]));
    out.push(piece(pipe(.03, 1.2, .03, 8), DARK, [2.3, .6, 1.0]), box(.2, .3, .1, [2.3, 1.22, 1.0], '#14181c'), piece(pipe(.02, .5, .02, 8), STEEL, [2.3, 1.02, 1.0], ACROSS));
    return join(out);
}

/** The parts that shine: seams of the piers, light under the roof, screens and the rings of the bollards. */
export function buildCampusGateLight() {
    const out: BufferGeometry[] = [], blue = '#6fd0ff', warm = '#ffdca4', g = 5.6;
    for (const s of [-1, 1]) out.push(box(.34, 2.3, .07, [s * OPEN, 1.22, 0], blue), box(RUN, .025, .03, [s * (OPEN + .45 + RUN / 2), .3, .14], '#3f8fb4'));
    out.push(box(3, .03, 2.4, [g, 2.53, -2], warm), box(.46, .28, .01, [g - .5, 1.26, -1.525], blue, [-.15, 0, 0]), box(.46, .28, .01, [g + .2, 1.26, -1.525], blue, [-.15, 0, 0]), box(.12, .12, .01, [2.3, 1.26, 1.055], '#7fe0a0'));
    for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) out.push(piece(pipe(.114, .035, .114, 18), blue, [x, .55, 1.3]));
    return join(out);
}
