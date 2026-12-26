/* What stands on and beside the bridge between Ivangorod and Narva in the first winter of the border. In metres; the near bank
   is Ivangorod at +z, Narva lies across the water at -z. */
import { BoxGeometry, BufferAttribute, Color, CylinderGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';

const box = (size: Triple, at: Triple, colour: string, turn: Triple = [0, 0, 0]) => piece(new BoxGeometry(...size), colour, at, turn);
const HALF = Math.PI / 2, SNOW = '#e4ebf2';
export const DECK = { from: -5, to: -97, half: 6.6 };
export const WATER = -9.4;
/** The shop on the far bank, whose window can be seen from here. */
export const SHOP: Triple = [17, 0, -105];

const smooth = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The two banks: flat on top, steep to the water; the river bends round the castle on the left. */
export function bank(x: number, z: number) {
    const near = -9 + 4 * Math.sin(x / 31), far = -80 - 14 * smooth(-x, 16, 40) + 5 * smooth(x, 14, 60), slope = smooth(-z, -near, -near + 13) * (1 - smooth(-z, -far, -far + 13));
    const rough = (Math.sin(x * .41 + z * .23) + Math.sin(x * .17 - z * .37)) * .35 * slope * (1 - slope) * 4;
    return -10.6 * slope + rough + 2.6 * smooth(-x, 20, 60) * smooth(z, -2, 20);
}
/** Snow on both banks, with bare earth and stone where they are steep. */
export function buildBanks() {
    const g = new PlaneGeometry(760, 700, 190, 200).rotateX(-HALF).translate(0, 0, -60), p = g.attributes.position, paint = new Float32Array(p.count * 3), snow = new Color('#dfe7ef'), earth = new Color('#6d675e'), c = new Color(), random = mulberry32(7);
    // finer where it is looked at
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 380, v = (p.getZ(i) + 60) / 350, x = Math.sign(u) * Math.abs(u) ** 1.7 * 380, z = -50 + Math.sign(v) * Math.abs(v) ** 1.5 * 350; p.setXYZ(i, x, bank(x, z) - .04, z); }
    g.computeVertexNormals();
    const n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const steep = smooth(1 - n.getY(i), .08, .3); c.copy(snow).lerp(earth, steep * (.45 + random() * .3)).toArray(paint, i * 3); }
    return g.setAttribute('color', new BufferAttribute(paint, 3));
}

/** Deck, girders, piers and railings of the road bridge of 1960. */
export function buildBridge() {
    const out: BufferGeometry[] = [], long = DECK.from - DECK.to, mid = (DECK.from + DECK.to) / 2, w = DECK.half, grey = '#8d8f8c', dark = '#5f6463', rail = '#4d6a66';
    out.push(box([w * 2, .5, long], [0, -.26, mid], grey)); for (const x of [-4.4, 0, 4.4]) out.push(box([.7, 1.5, long], [x, -1.2, mid], dark));
    for (const s of [-1, 1]) {
        out.push(box([1.7, .22, long], [s * (w - .85), .1, mid], '#9b9d9a'), box([1.5, .1, long], [s * (w - .8), .24, mid], SNOW), box([.34, .3, long], [s * (w + .02), -.1, mid], '#a6a8a5'));
        for (let i = 0; i <= 46; i++) out.push(box([.09, 1.12, .09], [s * (w - .06), .74, DECK.from - i * long / 46], rail)); for (const y of [.5, .86]) out.push(box([.05, .05, long], [s * (w - .06), y, mid], rail)); out.push(box([.12, .08, long], [s * (w - .06), 1.32, mid], rail), box([.14, .04, long], [s * (w - .06), 1.38, mid], SNOW));
    }
    for (const z of [-24, -51, -78]) { out.push(box([11, 8.4, 2.2], [0, -6, z], '#84867f'), box([12.4, 1, 2.8], [0, -2.3, z], '#979990')); for (const s of [-1, 1]) out.push(piece(new CylinderGeometry(1.1, 1.1, 8.4, 18), '#84867f', [s * 5.5, -6, z])); out.push(box([13, .7, 4], [0, -9.1, z], '#dfe8ee')); }
    for (const z of [DECK.from - .4, DECK.to + .4]) out.push(box([w * 2 + 2, 9, 3], [0, -5, z + (z > -50 ? 1 : -1)], '#7d7f79'));
    return join(out);
}
export const LAMPS: Triple[] = [[-6.9, 0, 14], [6.9, 0, 5], [-6.4, 0, -14], [6.4, 0, -31], [-6.4, 0, -48], [6.4, 0, -65], [-6.4, 0, -82], [7.4, 0, -99]];
export const buildLampPost = () => join([piece(pipe(.1, 7.6, .06, 10), '#7e857f', [0, 3.8, 0]), piece(pipe(.045, 1.8, .045, 8), '#7e857f', [.8, 7.55, 0], [0, 0, HALF - .16]), box([.8, .13, .3], [1.6, 7.66, 0], '#5b615d'), box([.82, .06, .32], [1.6, 7.75, 0], SNOW)]);

/** The pole across the road, painted red and white, on its counterweight. It lies along +x from its foot. */
export function buildArm(long = 9.4) {
    const out: BufferGeometry[] = [box([.9, .42, .3], [-.7, 0, 0], '#4c514b')]; for (let i = 0, n = Math.round(long / .6); i < n; i++) out.push(piece(pipe(.07 - i * .0015, .6, .07 - i * .0015, 10), i % 2 ? '#c2342a' : '#efece1', [.3 + i * .6, 0, 0], [0, 0, HALF])); return join(out);
}
export const buildArmFoot = () => join([box([.5, 1.15, .5], [0, .57, 0], '#d9d5c8'), box([.72, .12, .72], [0, .06, 0], '#8e8b80'), piece(pipe(.09, .6, .09, 12), '#3c4038', [0, 1.15, 0], [HALF, 0, 0])]);

/** A builders' caravan with a stove in it: the whole border post. Its door looks to -x. */
export function buildCaravan() {
    const out: BufferGeometry[] = [], blue = '#4b7584', pale = '#c9cdbd', dark = '#2a2f31';
    out.push(box([2.5, 2.3, 6], [0, 1.75, 0], pale), box([2.56, .8, 6.06], [0, 1.0, 0], blue), box([2.8, .14, 6.3], [0, 2.95, 0], '#686c66'), box([2.7, .16, 6.2], [0, 3.08, 0], SNOW), box([2.2, .16, 5.8], [0, .5, 0], dark));
    for (const z of [-1.9, 1.9]) for (const s of [-1, 1]) out.push(piece(new TorusGeometry(.26, .1, 9, 20), '#17181a', [s * 1.05, .36, z], [0, HALF, 0]));
    out.push(box([.06, 1.9, .82], [-1.27, 1.6, 1.7], '#3d5f6b'), box([.8, .1, 1.1], [-1.6, .52, 1.7], '#7d6a50'), box([.5, .1, 1.1], [-1.9, .26, 1.7], '#7d6a50'));
    for (const z of [-1.9, -.2]) out.push(box([.08, .98, 1.28], [-1.27, 1.98, z], '#e9e6da'), box([.1, .05, 1.28], [-1.28, 1.98, z], '#e9e6da'), box([.1, .98, .05], [-1.28, 1.98, z], '#e9e6da'), box([.2, .07, 1.4], [-1.32, 1.46, z], SNOW));
    out.push(piece(pipe(.09, 1.6, .09, 12), '#3a3d3c', [.5, 3.7, -2]), piece(pipe(.15, .1, .1, 12), '#3a3d3c', [.5, 4.52, -2]));
    // firewood under a sheet of tar paper, and a snow shovel
    for (let i = 0; i < 16; i++) out.push(piece(pipe(.08, .55, .08, 7), i % 3 ? '#7d6245' : '#94754f', [-1.55, .1 + Math.floor(i / 6) * .16, -2.6 + (i % 6) * .17], [0, 0, HALF])); out.push(box([.8, .03, 1.3], [-1.55, .6, -2.2], '#33363a', [0, 0, .12]), box([.03, 1.4, .04], [-1.36, .8, .82], '#8a6d49', [0, 0, -.1]), box([.05, .4, .36], [-1.3, .26, .82], '#9aa1a3', [0, 0, -.1]));
    return join(out);
}
export const CARAVAN_GLOW: Triple[] = [[-1.275, 1.98, -1.9], [-1.275, 1.98, -.2]];

/** An oil drum with holes knocked in it, burning broken crates. */
export function buildDrum() {
    const out: BufferGeometry[] = [piece(new CylinderGeometry(.3, .29, .86, 22, 1, true), '#5c4236', [0, .43, 0]), piece(new CylinderGeometry(.285, .28, .84, 22, 1, true).scale(-1, 1, 1), '#2b1d16', [0, .43, 0])];
    for (const y of [.04, .3, .58, .85]) out.push(piece(new TorusGeometry(.3, .016, 7, 26), '#6d5042', [0, y, 0], [HALF, 0, 0])); for (let i = 0; i < 9; i++) out.push(piece(new SphereGeometry(.035, 8, 6), '#ffb04d', [Math.sin(i * .7) * .3, .16 + i % 2 * .28, Math.cos(i * .7) * .3])); for (let i = 0; i < 6; i++) out.push(box([.06, .7, .05], [Math.sin(i) * .13, .8, Math.cos(i) * .13], '#6b4c30', [Math.cos(i) * .3, i, Math.sin(i) * .3]));
    return join(out);
}
/** A sack of flour lying on its side. */
export const buildSack = () => join([piece(new SphereGeometry(.42, 18, 12), '#ddd4ba', [0, .17, 0], [0, 0, 0], [1, .42, .62]), box([.62, .02, .02], [0, .345, .04], '#a99b78'), piece(new SphereGeometry(.07, 8, 6), '#cabf9f', [.44, .17, 0], [0, 0, 0], [1, .8, 1.5]), box([.26, .004, .16], [-.05, .346, -.04], '#5a6f86')]);
/** The sledge on which children ride and mothers carry. Its rope lies towards +z. */
export function buildSledge() {
    const out: BufferGeometry[] = []; for (const s of [-1, 1]) { out.push(piece(pipe(.014, .95, .014, 8), '#8b9294', [s * .17, .03, 0], [HALF, 0, 0]), piece(new TorusGeometry(.13, .014, 7, 14, Math.PI * .7), '#8b9294', [s * .17, .16, .47], [0, HALF, 0])); for (const z of [-.3, .26]) out.push(piece(pipe(.012, .2, .012, 7), '#8b9294', [s * .17, .13, z])); }
    for (let i = 0; i < 5; i++) out.push(box([.07, .025, .92], [(i - 2) * .085, .24, 0], ['#a5402f', '#c8a24a', '#3f6f86', '#c8a24a', '#a5402f'][i])); out.push(piece(pipe(.007, .9, .007, 6), '#d6cfb8', [0, .16, .98], [HALF + .16, 0, 0])); return join(out);
}
/** Blue road sign on two legs; the words are laid on by `Sign`. */
export const buildRoadSign = () => join([...[-1.2, 1.2].map(x => piece(pipe(.045, 3, .045, 9), '#8a908c', [x, 1.5, 0])), box([3.2, 1.3, .06], [0, 2.5, 0], '#2b5a8c'), box([3.3, .07, .1], [0, 3.18, 0], SNOW)]);

/** A plain plastered house of the fifties. On the ground floor is a bread shop with one broad window. */
export function buildShop(): Built {
    const m = mason(41), W = 15, D = 9, H = 7.4, wall = '#b9a98a', trim = '#d9d0ba', f = D / 2;
    // the front is built round the window, so that one can look in
    m.box([W, H, D - 1.4], [0, H / 2, -.7], wall); m.box([4.6, H, 1.4], [-5.2, H / 2, f - .7], wall); m.box([5.6, H, 1.4], [4.7, H / 2, f - .7], wall); m.box([4.8, H - 3.2, 1.4], [-.5, 3.2 + (H - 3.2) / 2, f - .7], wall); m.box([4.8, .9, 1.4], [-.5, .45, f - .7], '#8f8470');
    m.box([W + .1, .7, .1], [0, .35, f], '#8f8470'); m.box([W + .3, .2, .3], [0, 3.75, f + .05], trim); m.cornice(W, D, H + .1, [0, 0], trim, false); m.roof(W, D, 2.9, [0, H, 0], '#5f4a42', 1.6, .5); m.roof(W - .6, D, 2.9, [0, H + .16, 0], SNOW, 1.6, .32);
    m.chimney([-4.6, H + 1.4, -1], 2.7, '#8a5a44', .9, 1.2, 1); m.chimney([4.4, H + 1.4, -1], 2.4, '#8a5a44', .8, .9, 1);
    const front = m.face([0, 0, f]); for (const x of [-5.6, -2.6, 0.2, 3, 5.8]) front.sash(x, 5.4, 1.15, 1.6, { cols: 2, rows: 3, frame: '#e4dfd0', trim }); front.door(3.4, 1.15, 2.2, { paint: '#5a3f2c', trim, arched: false, pediment: false, steps: 2 }); front.sash(5.9, 1.9, 1.3, 1.6, { cols: 2, rows: 3, frame: '#e4dfd0', trim }); front.sash(-5.6, 1.9, 1.3, 1.6, { cols: 2, rows: 3, frame: '#e4dfd0', trim });
    for (const s of [-1, 1]) { const g = m.face([s * W / 2, 0, 0], s * HALF); for (const y of [1.9, 5.4]) for (const x of [-2, 1.4]) g.sash(x, y, 1.1, 1.5, { cols: 2, rows: 3, frame: '#e4dfd0', trim }); }
    // the frame of the window, its shelves and the snow on the sill
    for (const x of [-2.92, 1.92]) m.box([.14, 2.4, .2], [x, 2.05, f - .02], '#6b4a30'); for (const y of [.9, 3.2]) m.box([4.9, .14, .2], [-.5, y, f - .02], '#6b4a30'); m.box([.07, 2.3, .12], [-.5, 2.05, f - .02], '#6b4a30'); m.box([5.1, .07, .4], [-.5, .98, f + .14], SNOW);
    for (const y of [1.35, 1.95, 2.5]) m.box([4.6, .05, .5], [-.5, y, f - 1.0], '#a67c4c');
    return m.done();
}
/** Loaves on the three shelves of the window: round black bread and long white ones. */
export function buildLoaves() {
    const out: BufferGeometry[] = [], random = mulberry32(5); for (const [r, y] of [[0, 1.38], [1, 1.98], [2, 2.53]] as const) for (let i = 0; i < (r === 1 ? 9 : 11); i++) { const x = -2.6 + i * (r === 1 ? .52 : .42) + random() * .05, z = 3.5 + random() * .12; out.push(r === 1 ? piece(new SphereGeometry(.2, 14, 9), '#5c381f', [x, y + .11, z], [0, random() * 3, 0], [1, .62, .95]) : piece(new SphereGeometry(.17, 12, 8), i % 2 ? '#a86c34' : '#8f5829', [x, y + .1, z], [0, 0, 0], [.8, .62, 1.35])); } return join(out);
}
