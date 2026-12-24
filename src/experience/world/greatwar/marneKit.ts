/* The fields above the Marne in the first days of September 1914: harvest half in, war half begun. In metres. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, wheel, type Triple } from '../../battle/machines';

const box = (w: number, h: number, d: number, colour: string, at: Triple, turn?: Triple) => piece(new BoxGeometry(w, h, d), colour, at, turn);
const STRAW = ['#d3ac5a', '#c49a4c', '#deba6c', '#b98f45'], EARTH = ['#8a6d49', '#7a5f40', '#9a7c55'];

/** Ten sheaves leaning together, tied at the waist, ears up. */
export function buildStook() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 10; i++) {
        const s = i % 2 ? 1 : -1, z = (Math.floor(i / 2) - 2) * .3, lean = s * -.3, x = s * .27, c = STRAW[i % 4];
        out.push(piece(new CylinderGeometry(.1, .19, .72, 8), c, [x, .36, z], [0, i, lean]), piece(new CylinderGeometry(.2, .095, .42, 8), STRAW[(i + 2) % 4], [x - s * .155, .87, z], [0, i, lean]), piece(new TorusGeometry(.102, .016, 5, 12), '#8f6f3a', [x - s * .1, .69, z], [Math.PI / 2, lean, 0]));
        for (let k = 0; k < 4; k++) out.push(piece(new ConeGeometry(.03, .26, 5), STRAW[k], [x - s * .2 + Math.sin(k * 1.6 + i) * .13, 1.12, z + Math.cos(k * 1.6 + i) * .12], [Math.cos(k * 1.6 + i) * .4, 0, -Math.sin(k * 1.6 + i) * .4 + lean]));
    }
    return join(out);
}

/** A thatched rick with its ladder and a fork left standing. */
export function buildRick() {
    const out: BufferGeometry[] = [piece(new CylinderGeometry(2.3, 1.9, 2.6, 22), '#c39b4e', [0, 1.3, 0]), piece(new ConeGeometry(2.6, 2.3, 22), '#a88444', [0, 3.7, 0]), piece(new SphereGeometry(.22, 9, 7), '#93733a', [0, 4.9, 0])];
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + i % 3 * .04, y = .4 + i * 7 % 9 * .26; out.push(piece(new ConeGeometry(.05, .5, 4), STRAW[i % 4], [Math.sin(a) * (1.95 + y * .15), y, Math.cos(a) * (1.95 + y * .15)], [Math.cos(a) * 1.9, 0, -Math.sin(a) * 1.9])); }
    for (let k = 0; k < 3; k++) out.push(piece(new TorusGeometry(2.42 - k * .72, .03, 5, 30), '#7d6233', [0, 2.8 + k * .64, 0], [Math.PI / 2, 0, 0]));
    for (const x of [-.22, .22]) out.push(piece(pipe(.03, 4, .03, 6), '#7a5c3c', [x + .5, 1.9, 2.75], [-.24, 0, 0])); for (let i = 0; i < 9; i++) out.push(box(.44, .035, .035, '#8a6a46', [.5, .3 + i * .41, 3.14 - i * .1]));
    return join(out);
}

/** One side of a sunken lane, bank towards +x: raw earth, flints and roots below, turf and brambles above. */
export function buildBankside(long: number) {
    const out: BufferGeometry[] = [], n = Math.round(long / 1.1);
    for (let i = 0; i < n; i++) {
        const z = -long / 2 + (i + .5) * long / n, end = Math.min(1, Math.min(i + 1, n - i) / 4), h = (1.05 + Math.sin(i * 1.7) * .16 + Math.sin(i * .61) * .12) * end;
        out.push(piece(new SphereGeometry(1, 9, 6), EARTH[i % 3], [.35, -.1, z], [0, i * .4, 0], [.95, h + .1, .85]), piece(new SphereGeometry(1, 9, 6), i % 2 ? '#7d8a4a' : '#6f7f42', [1.15, -.12, z + .2], [0, i, 0], [1.25, h + .2, .95]));
        if (i % 2) out.push(piece(new SphereGeometry(.1, 6, 5), '#cfc5ae', [-.42, .25 + i * 3 % 4 * .11, z], [i, 0, i], [1, .7, 1.4]));
        if (i % 3 === 1 && end === 1) for (let k = 0; k < 6; k++) out.push(piece(new SphereGeometry(.3, 7, 5), ['#4f6334', '#5d7139', '#445a30'][k % 3], [.75 + Math.sin(k * 2.2) * .4, h + .22 + k % 3 * .17, z + Math.cos(k * 2.2) * .45], [k, k, 0], [1, .8, 1]));
        if (i % 7 === 3 && end === 1) out.push(piece(pipe(.05, 1.2, .045, 6), '#7a6549', [.55, h + .4, z], [0, 0, .06]));
    }
    return join(out);
}

/** Six rifle pits scratched with entrenching tools: a hollow, the spoil thrown forward, straw to lie on, packs and spades. Enemy at -z. */
export function buildPits() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 2.3, z = Math.abs(i - 2.5) * .32;
        out.push(piece(new SphereGeometry(1, 12, 7), '#4a3a28', [x, -.02, z + .5], [0, 0, 0], [.72, .06, 1.15]), piece(new SphereGeometry(1, 12, 7), EARTH[i % 3], [x, -.05, z - .75], [0, .1 * i, 0], [1.05, .52, .5]), piece(new SphereGeometry(1, 10, 6), EARTH[(i + 1) % 3], [x + .8, -.05, z - .3], [0, .8, 0], [.62, .34, .36]));
        out.push(box(.34, .4, .18, '#6a4a34', [x - .62, .2, z + 1.1], [-.2, .4 * i, 0]), box(.36, .12, .13, '#5f6654', [x - .62, .44, z + 1.1], [0, .4 * i, 0]), box(.7, .03, 1.2, '#b9964f', [x, .04, z + .7], [0, .1 * i, 0]));
        if (i % 2) out.push(piece(pipe(.02, .8, .02, 6), '#8a6a46', [x + .7, .4, z + .5], [.12, 0, .1]), box(.18, .24, .02, '#4b4f50', [x + .74, .1, z + .46]));
        for (let k = 0; k < 7; k++) out.push(piece(new SphereGeometry(.09, 6, 5), EARTH[k % 3], [x + Math.sin(k * 2.4 + i) * .95, .03, z - .9 + Math.cos(k * 2.4 + i) * .4], [k, k, 0]));
    }
    return join(out);
}

/** The two-wheeled limber that brings the gun up, its lid open on rows of shells. Pole towards +z. */
export function buildLimber1914() {
    const grey = '#6a7262', dark = '#4c5348', out: BufferGeometry[] = [...[-1, 1].flatMap(s => wheel(.66, 12, dark).map(p => p.translate(s * .78, .66, 0))), piece(pipe(.05, 1.6, .05, 10), '#33332f', [0, .66, 0], [0, 0, Math.PI / 2])];
    out.push(box(1.1, .62, .68, grey, [0, 1.12, 0]), box(1.14, .05, .72, dark, [0, 1.5, .38], [-1.1, 0, 0]), piece(slab([[.3, .78], [3.1, .62], [3.1, .7], [.3, .9]], .1, .01), '#6f5439'), box(1.4, .07, .08, '#6f5439', [0, .68, 2.5]));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) out.push(piece(new CylinderGeometry(.055, .055, .03, 10), '#c09a4c', [-.42 + i * .168, .94 + r * .17, -.35], [Math.PI / 2, 0, 0]));
    for (const x of [-.35, 0, .35]) out.push(box(.3, .3, .24, '#6a4a34', [x, 1.56, -.05], [0, x, 0]));
    return join(out);
}
export const buildShellBaskets = () => join([[0, 0], [.34, .1], [.7, -.05], [.16, .42], [.52, .44]].flatMap(([x, z], i) => [box(.3, .42, .3, i % 2 ? '#a5824e' : '#94733f', [x, .21, z], [0, i * .3, 0]), ...[-.07, .07].map(d => piece(new CylinderGeometry(.045, .045, .2, 9), '#c09a4c', [x + d, .5, z])), ...[-.07, .07].map(d => piece(new ConeGeometry(.045, .12, 9), '#6d7274', [x + d, .66, z]))]));

/** A stretcher with a man under his greatcoat. */
export function buildStretcher() {
    const out: BufferGeometry[] = [...[-1, 1].map(s => piece(pipe(.024, 2.5, .024, 8), '#7a5c3c', [s * .28, .86, 0], [Math.PI / 2, 0, 0])), box(.56, .02, 1.9, '#a9a182', [0, .84, 0])];
    out.push(piece(new SphereGeometry(1, 16, 9), '#66705c', [0, .92, -.2], [0, 0, 0], [.27, .15, .78]), piece(new SphereGeometry(.11, 14, 11), '#c99a7c', [0, .97, .72], [0, 0, 0], [.85, 1, 1.05]), piece(new TorusGeometry(.105, .035, 7, 16), '#ece6d8', [0, .99, .78], [.5, 0, 0]), box(.42, .07, .28, '#6a4a34', [0, .88, .74]), box(.1, .18, .012, '#3a2a20', [-.08, .97, -.96]), box(.1, .18, .012, '#3a2a20', [.08, .97, -.96]));
    return join(out);
}
