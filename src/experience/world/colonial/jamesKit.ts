/* What stood about in the two camps that James walked between in 1781. In metres, fronts towards +z. */
import { BoxGeometry, CylinderGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';

const OAK = '#6f5239', ASH = '#a58a63', IRON = '#33332f', EARTH = '#7c6344';
const plank = (w: number, h: number, d: number, colour: string, at: Triple, turn?: Triple) => piece(new BoxGeometry(w, h, d), colour, at, turn);
/** Any pole between two points. */
function pole(from: Triple, to: Triple, radius: number, colour: string) {
    const [x, y, z] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], long = Math.hypot(x, y, z);
    return piece(pipe(radius, long, radius, 8), colour, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], [Math.acos(Math.min(1, Math.max(-1, y / long))), Math.atan2(x, z), 0]);
}

/** An officers' marquee with its front rolled up: 7 by 4.4 metres, striped, with a scalloped edge. */
export function buildMarquee(stripe: string) {
    const out: BufferGeometry[] = [], half = 3.5, deep = 2.2, eave = 2.35, ridge = 3.55, n = 20, w = half * 2 / n, slope = Math.atan((ridge - eave) / deep), run = Math.hypot(ridge - eave, deep);
    const tongue = new Shape([]);
    tongue.moveTo(-w / 2, 0); tongue.lineTo(-w / 2, -.14); tongue.quadraticCurveTo(0, -.36, w / 2, -.14); tongue.lineTo(w / 2, 0);
    for (let i = 0; i < n; i++) {
        const x = -half + (i + .5) * w, colour = i % 2 ? '#e8dfca' : stripe;
        for (const s of [-1, 1]) out.push(plank(w, .02, run + .1, colour, [x, (eave + ridge) / 2, s * deep / 2], [s * slope, 0, 0]), piece(new ShapeGeometry(tongue, 6), i % 2 ? '#ded3ba' : stripe, [x, eave - .02, s * (deep + .06)]));
        out.push(plank(w, eave, .02, i % 2 ? '#d9cfb8' : '#cfc4aa', [x, eave / 2, -deep - .02 - i % 2 * .03]));
    }
    for (const s of [-1, 1]) {
        out.push(piece(slab([[-deep, 0], [deep * .15, 0], [deep * .15, eave + .55], [0, ridge], [-deep, eave]], .02, .004), '#d5cbb3', [s * half, 0, 0]));
        out.push(pole([s * half, 0, deep], [s * half, eave, deep], .045, ASH), pole([s * half * .98, 0, 0], [s * half * .98, ridge + .3, 0], .055, ASH), piece(new SphereGeometry(.09, 12, 9), '#c9a04f', [s * half * .98, ridge + .34, 0]));
        out.push(pole([s * half, eave, deep], [s * (half + 1.5), 0, deep + 1.1], .012, '#b9a985'), pole([s * half, eave, -deep], [s * (half + 1.5), 0, -deep - 1.1], .012, '#b9a985'));
        // the front wall tied back in folds
        for (let k = 0; k < 4; k++) out.push(piece(new CylinderGeometry(.07 + k % 2 * .02, .1, eave - .1, 8), k % 2 ? '#e2d8c0' : '#cdc2a7', [s * (half - .12 - k * .11), (eave - .1) / 2, deep - .05 + k % 2 * .07]));
        out.push(piece(new TorusGeometry(.2, .025, 6, 16), stripe, [s * (half - .28), 1.15, deep], [Math.PI / 2, 0, 0], [1.5, .8, 1]));
    }
    for (const x of [-1.17, 1.17]) out.push(pole([x, 0, deep], [x, eave, deep], .04, ASH), pole([x, eave, deep], [x * 1.25, 0, deep + 1.8], .012, '#b9a985'));
    // boards and a carpet to keep the boots out of the mud
    out.push(plank(6.6, .05, 4.1, '#7b6146', [0, .02, 0]), plank(4.4, .02, 2.8, '#6b2f33', [0, .055, .1]), plank(4, .022, 2.4, '#84683c', [0, .056, .1]), plank(3.8, .024, 2.2, '#43506a', [0, .057, .1]));
    return join(out);
}

/** The staff's folding table: maps of the peninsula, an inkstand, bottles and what is left of dinner. */
export function buildStaffTable() {
    const out: BufferGeometry[] = [plank(2.6, .045, 1.05, OAK, [0, .76, 0]), plank(2.66, .02, 1.12, '#e6decb', [0, .79, 0]), plank(2.66, .2, .012, '#d8cfb9', [0, .69, .556]), plank(.012, .2, 1.12, '#d8cfb9', [1.328, .69, 0]), plank(.012, .2, 1.12, '#d8cfb9', [-1.328, .69, 0])];
    for (const x of [-1, 1]) for (const s of [-1, 1]) out.push(pole([x - s * .28, 0, s * .4], [x + s * .28, .74, s * .4], .025, OAK));
    out.push(plank(1.15, .006, .72, '#dcc89a', [-.42, .806, .02], [0, .08, 0]), plank(.5, .007, .12, '#7fa1a5', [-.3, .808, -.16], [0, .4, 0]), plank(.44, .007, .1, '#7fa1a5', [-.62, .808, .16], [0, -.5, 0]), plank(.6, .007, .02, '#8d3b34', [-.38, .809, .04], [0, .7, 0]));
    for (const [x, z] of [[-.9, -.26], [.1, -.3], [.12, .32], [-.93, .3]]) out.push(piece(new CylinderGeometry(.03, .035, .03, 10), '#4a4a48', [x, .82, z]));
    out.push(plank(.24, .03, .16, '#5b4330', [.36, .815, -.26]), piece(new CylinderGeometry(.03, .035, .06, 10), '#22282e', [.32, .85, -.26]), pole([.4, .82, -.26], [.52, 1.08, -.34], .005, '#f0ead9'));
    for (const [x, z, c] of [[.72, -.28, '#2f4a35'], [.83, -.2, '#3a2a22'], [1.1, -.3, '#2f4a35']] as const) out.push(piece(new CylinderGeometry(.042, .046, .2, 12), c, [x, .9, z]), piece(new CylinderGeometry(.016, .036, .1, 10), c, [x, 1.04, z]));
    for (const [x, z] of [[.75, .24], [1.12, .16]]) out.push(piece(new CylinderGeometry(.13, .09, .016, 20), '#b9bdbd', [x, .808, z]), piece(new SphereGeometry(.05, 9, 7), '#a8703c', [x + .02, .835, z], [0, .6, 0], [1.5, .8, 1]));
    for (const x of [.6, .96]) out.push(piece(new CylinderGeometry(.033, .012, .07, 12), '#8d2d2f', [x, .9, .02]), piece(new CylinderGeometry(.004, .004, .07, 6), '#cfd6d6', [x, .84, .02]), piece(new CylinderGeometry(.03, .03, .006, 12), '#cfd6d6', [x, .806, .02]));
    return join(out);
}

export function buildCampStool(cloth = '#7a2f33') {
    const out: BufferGeometry[] = [plank(.42, .025, .38, cloth, [0, .45, 0])];
    for (const x of [-.19, .19]) out.push(pole([x, 0, -.19], [x, .45, .19], .016, OAK), pole([x, 0, .19], [x, .45, -.19], .016, OAK));
    return join(out);
}

const barrel = (x: number, z: number, y = 0): BufferGeometry[] => [piece(new CylinderGeometry(.24, .29, .42, 16), '#7d5d3c', [x, y + .66, z]), piece(new CylinderGeometry(.29, .24, .42, 16), '#87653f', [x, y + .24, z]), ...[.1, .45, .78].map(h => piece(new TorusGeometry(h === .45 ? .29 : .262, .012, 6, 20), IRON, [x, y + h, z], [Math.PI / 2, 0, 0]))];
const sack = (x: number, y: number, z: number, turn = 0): BufferGeometry[] => [piece(new SphereGeometry(.26, 12, 9), '#b7a27a', [x, y + .2, z], [0, turn, 0], [1.35, .8, .95]), piece(new SphereGeometry(.07, 8, 6), '#a08a62', [x + Math.cos(turn) * .34, y + .24, z - Math.sin(turn) * .34], [0, 0, 0], [1.3, 1, 1])];
const hamper = (x: number, y: number, z: number, fill: string, seed: number): BufferGeometry[] => [piece(new CylinderGeometry(.27, .2, .3, 16), '#a07a48', [x, y + .15, z]), piece(new TorusGeometry(.265, .022, 6, 20), '#8a6539', [x, y + .3, z], [Math.PI / 2, 0, 0]),
    ...Array.from({ length: 9 }, (_, i) => piece(new SphereGeometry(.075, 8, 6), fill, [x + Math.sin(i * 2.4 + seed) * .15 * (i % 3) / 2, y + .32 + i % 2 * .04, z + Math.cos(i * 2.4 + seed) * .15 * (i % 3) / 2], [i, i * .7, 0], [1.5, .8, .8]))];

/** Barrels, sacks and hampers brought in from the farms of the county, with a plank to work on. */
export function buildForage() {
    return join([
        ...barrel(-1.1, -.4), ...barrel(-1.75, -.1), ...barrel(-1.4, -1), ...barrel(1.25, .1), plank(2.7, .06, .55, ASH, [.1, .93, .05], [0, .02, 0]), ...barrel(-.95, .1).slice(0, 2),
        ...sack(.1, 0, -.9, .3), ...sack(.75, 0, -.85, -.2), ...sack(.4, .34, -.9, .1), ...sack(1.6, 0, -.75, 1.2),
        ...hamper(-2.3, 0, .55, '#e0b23f', 1), ...hamper(2, 0, .5, '#8aa043', 2), ...hamper(-.35, .96, .02, '#b8412f', 3), ...hamper(2.5, 0, -.1, '#d98e3b', 4),
    ]);
}

/** Two forked sticks, a pole and three kettles, with the ring of stones below. */
export function buildKettles() {
    const out: BufferGeometry[] = [pole([-1.2, 1.35, 0], [1.2, 1.35, 0], .035, OAK)];
    for (const s of [-1, 1]) out.push(pole([s * 1.1, 0, -.35], [s * 1.12, 1.5, .06], .035, OAK), pole([s * 1.1, 0, .35], [s * 1.12, 1.5, -.06], .035, OAK));
    for (const x of [-.6, 0, .6]) out.push(pole([x, 1.33, 0], [x, .88, 0], .008, IRON), piece(new CylinderGeometry(.17, .15, .24, 16), '#3c3b38', [x, .66, 0]), piece(new CylinderGeometry(.158, .158, .012, 16), '#8a6238', [x, .775, 0]), piece(new TorusGeometry(.16, .009, 6, 18, Math.PI), IRON, [x, .77, 0]));
    for (let i = 0; i < 14; i++) out.push(piece(new SphereGeometry(.13, 7, 5), i % 2 ? '#8f8878' : '#77705f', [Math.sin(i / 14 * Math.PI * 2) * .85, .05, Math.cos(i / 14 * Math.PI * 2) * .45], [i, i, 0], [1.2, .8, 1]));
    for (let i = 0; i < 9; i++) out.push(piece(pipe(.05, .8, .045, 7), i % 2 ? '#7a5b3d' : '#5f4630', [2 + i % 3 * .11 - .1, .06 + Math.floor(i / 3) * .1, .1], [Math.PI / 2, 0, 0]));
    return join(out);
}

/** A length of the earthworks: a bank faced with bundles of sticks, gabions on top, sharpened stakes and a ditch of raw soil. */
export function buildBank(long: number) {
    const out: BufferGeometry[] = [piece(slab([[-1.9, 0], [-1.1, 1.5], [.5, 1.7], [1.7, .1], [2.6, 0]], long, .05), EARTH), piece(slab([[-1.0, 1.52], [.45, 1.71], [.3, 1.8], [-.9, 1.62]], long * .98, .03), '#8d7350')];
    const n = Math.round(long / .72);
    for (let i = 0; i < n; i++) {
        const x = -long / 2 + (i + .5) * long / n;
        if (i % 5 !== 2) { out.push(piece(new CylinderGeometry(.31, .29, .78, 14), i % 2 ? '#8b6a43' : '#7b5c3a', [x, 1.98, -.2]), piece(new CylinderGeometry(.27, .27, .05, 12), '#6f5a40', [x, 2.36, -.2])); for (const y of [1.76, 1.98, 2.2]) out.push(piece(new TorusGeometry(.315, .018, 5, 16), '#a5835a', [x, y, -.2], [Math.PI / 2, 0, 0])); }
        out.push(pole([x, .75, -1.45], [x + .05, 1.15, -2.5], .045, ASH));
    }
    for (let r = 0; r < 4; r++) out.push(piece(pipe(.15, long * .97, .15, 8), r % 2 ? '#6d5a3c' : '#5d4c33', [0, .16 + r * .27, 1.62 - r * .27], [0, 0, Math.PI / 2]));
    return join(out);
}

/** Baskets, spades and barrows left where the digging stops. */
export function buildDiggings() {
    const out: BufferGeometry[] = [];
    for (const [x, z, t] of [[-2.2, .2, .2], [1.6, .5, -.3], [3, -.2, .5]]) out.push(pole([x, 0, z], [x + t * .5, 1.15, z - .1], .02, ASH), plank(.2, .28, .025, '#6d7274', [x, .1, z], [0, t, 0]));
    for (const [x, z] of [[-1.2, -.4], [.4, .3], [2.3, .7]]) out.push(piece(new CylinderGeometry(.27, .2, .26, 14, 1), '#9b7748', [x, .13, z]), piece(new SphereGeometry(.24, 10, 7), '#6a5236', [x, .24, z], [0, 0, 0], [1, .5, 1]));
    out.push(plank(.6, .06, .95, OAK, [-.4, .42, 1.2], [.1, .5, 0]), plank(.6, .26, .05, OAK, [-.17, .56, .8], [.1, .5, 0]), piece(new SphereGeometry(.32, 10, 7), '#6a5236', [-.4, .48, 1.2], [0, .5, 0], [1, .6, 1.4]), piece(new TorusGeometry(.2, .035, 7, 18), OAK, [-.72, .2, .72], [0, Math.PI / 2 + .5, 0]));
    for (const s of [-1, 1]) out.push(pole([-.4 + s * .28, .4, 1.5], [.1 + s * .28, .52, 2.4], .022, ASH));
    out.push(piece(new SphereGeometry(1, 12, 7), '#735a3b', [4.1, -.1, .4], [0, 0, 0], [1.3, .7, 1]), piece(new SphereGeometry(1, 12, 7), '#7c6344', [-3.9, -.1, .1], [0, 0, 0], [1.1, .6, 1.2]));
    return join(out);
}
