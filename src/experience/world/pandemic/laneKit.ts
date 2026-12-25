/* An old lane in Hankou and the front of a tall house, in metres. Fronts look towards +z unless a model says otherwise. */
import { CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab } from '../../battle/machines';
import { block } from '../future/seaGate';
import { mulberry32 } from '../parts';

const WOOD = '#6b4630', DARK = '#2b2624', STEEL = '#a9b0b2', RED = '#b3261e', CLOTH = ['#c8452f', '#e8e2d2', '#3f6b8a', '#d9b45a', '#7a8a96', '#d49aa4', '#4f6a55', '#2f3a4a'];

/** The cook's shop: a counter to the lane, a wall of light behind it, pots, bowls and a red awning. Five metres wide. */
export function buildNoodleShop() {
    const out: BufferGeometry[] = [block(5, .12, 2.6, '#8a8378', [0, .04, -1.3]), block(5, 2.9, .1, '#e6d8b8', [0, 1.5, -2.55]), block(.1, 2.9, 2.5, '#d8c8a4', [-2.45, 1.5, -1.3]), block(.1, 2.9, 2.5, '#d8c8a4', [2.45, 1.5, -1.3]), block(5, .1, 2.6, '#cfc0a0', [0, 2.95, -1.3])];
    // the counter with tiles, two great pots, a tray of noodles, sauces, bowls
    out.push(block(3.2, .86, .8, '#e2ded2', [-.7, .43, .1]), block(3.3, .06, .9, STEEL, [-.7, .89, .1])); for (let i = 0; i < 16; i++) out.push(block(.02, .84, .02, '#b9b3a4', [-2.2 + i * .2, .43, .51])); for (const y of [.28, .56]) out.push(block(3.2, .02, .02, '#b9b3a4', [-.7, y, .51]));
    for (const [x, r] of [[-1.85, .32], [-1.05, .28]]) out.push(piece(pipe(r, .46, r, 24), STEEL, [x, 1.14, .05]), piece(new TorusGeometry(r, .02, 6, 26), '#dfe3e2', [x, 1.37, .05], [Math.PI / 2, 0, 0]), piece(pipe(r * .94, .02, r * .94, 20), '#e8d9a8', [x, 1.34, .05]));
    out.push(block(.8, .08, .5, WOOD, [-.2, .96, .08])); for (let i = 0; i < 7; i++) out.push(piece(new TorusGeometry(.085, .035, 6, 14), '#e3b75a', [-.48 + (i % 4) * .18, 1.03, -.03 + Math.floor(i / 4) * .2], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 5; i++) out.push(piece(pipe(.065, .13, .065, 12), ['#7a2418', '#5a3a1e', '#4f6a2f', '#c98a3a', '#e8e2d2'][i], [.42 + i * .16, .98, -.12])); for (const x of [.5, .82]) for (let i = 0; i < 6; i++) out.push(piece(new SphereGeometry(.1, 14, 6, 0, 7, 1.7, 1.3), i % 2 ? '#f0ece2' : '#c8d6dc', [x, 1.03 + i * .035, .22]));
    // shelves and a stove at the back, stools, a door to the kitchen
    for (const y of [1.5, 2.05]) { out.push(block(2.9, .04, .3, WOOD, [-.7, y, -2.35])); for (let i = 0; i < 12; i++) out.push(piece(pipe(.07, .18 + (i % 3) * .04, .06, 10), ['#a8452c', '#5f7a4a', '#c9a24a', '#3f5f78'][(i + Math.round(y)) % 4], [-2 + i * .24, y + .12, -2.35])); }
    out.push(block(.9, 2.1, .06, '#4f6a62', [1.6, 1.1, -2.48]), block(.9, .02, .04, RED, [1.6, 2.2, -2.45]));
    for (let i = 0; i < 4; i++) out.push(piece(pipe(.16, .05, .16, 14), RED, [1.35 + (i % 2) * .5, .47, -.4 - Math.floor(i / 2) * .6]), piece(pipe(.1, .44, .14, 8), '#8e1f18', [1.35 + (i % 2) * .5, .24, -.4 - Math.floor(i / 2) * .6]));
    // awning on two poles, board over it, a string of peppers and garlic
    for (let i = 0; i < 10; i++) out.push(piece(slab([[-.05, 2.95], [1.35, 2.5], [1.35, 2.42], [-.05, 2.86]], .5, .01), i % 2 ? '#e8e2d2' : RED, [-2.25 + i * .5, 0, .3]));
    out.push(block(5.1, .8, .12, '#4a1c16', [0, 3.55, .3])); for (const x of [-2.35, 2.35]) out.push(block(.12, 3, .12, WOOD, [x, 1.5, .3]));
    for (let i = 0; i < 9; i++) out.push(piece(new SphereGeometry(.04, 7, 5), '#c8321e', [2.2, 2.4 - i * .06, .46 + (i % 2) * .04], [0, 0, 0], [.7, 1.4, .7]), piece(new SphereGeometry(.05, 7, 5), '#efe6d2', [-2.2, 2.4 - i * .07, .46 + (i % 2) * .04]));
    return join(out);
}
export const buildShopGlow = () => join([...[-1.6, .2].map(x => piece(new SphereGeometry(.09, 12, 9), '#ffe0a4', [x, 2.45, -.5])), block(4.6, .06, .1, '#ffd08a', [0, 2.86, -2.3])]);

/** Wu's cart: cabbages, radishes, greens and ginger on a slanting board. */
export function buildVegetableCart() {
    const random = mulberry32(4), out: BufferGeometry[] = [block(1.7, .07, 1, WOOD, [0, .72, 0]), block(1.74, .14, .05, DARK, [0, .8, .5]), block(1.74, .14, .05, DARK, [0, .8, -.5]), block(.05, .14, 1, DARK, [-.85, .8, 0]), block(.05, .14, 1, DARK, [.85, .8, 0])];
    for (const s of [-1, 1]) out.push(piece(new TorusGeometry(.3, .045, 8, 22), DARK, [.4, .3, s * .56]), piece(pipe(.05, .1, .05, 8), STEEL, [.4, .3, s * .56], [Math.PI / 2, 0, 0]), block(.07, .7, .07, WOOD, [-.6, .36, s * .4]), block(.9, .05, .05, WOOD, [-1.2, .78, s * .35]));
    for (let i = 0; i < 17; i++) { const x = -.68 + (i % 6) * .2, z = -.32 + Math.floor(i / 6) * .24; out.push(piece(new SphereGeometry(.105, 9, 7), i % 2 ? '#dfe6c4' : '#cbd8a4', [x, .85, z], [random(), random(), 0], [1, .9, 1.35]), piece(new SphereGeometry(.09, 8, 6), '#7fa052', [x + .02, .89, z + .1], [random(), 0, .3], [1, .5, 1])); }
    for (let i = 0; i < 14; i++) out.push(piece(new SphereGeometry(.055, 8, 6), i % 3 ? '#efe9dc' : '#d4566a', [.56 + (i % 3) * .1, .82 + (i % 2) * .05, -.36 + (i % 7) * .12], [0, .3, 0], [1, 1, 2.3]), piece(new SphereGeometry(.05, 6, 4), '#4f7a3c', [.5 + (i % 4) * .1, .86, -.44 + (i % 7) * .12], [0, 0, 0], [1, .5, 1.6]));
    out.push(block(.03, 1.3, .03, STEEL, [.8, 1.4, -.44]), piece(pipe(.13, .02, .13, 16), STEEL, [.62, 1.02, .3]), block(.05, .05, .02, RED, [.8, 2, -.42]));
    return join(out);
}

/** The gate of the lane: two stone posts, a carved beam, a roof of grey tiles with turned-up ends. */
export function buildLaneGate() {
    const out: BufferGeometry[] = [], stone = '#a39c90';
    for (const s of [-1, 1]) {
        out.push(block(.62, 4.2, .62, stone, [s * 2.3, 2.1, 0]), block(.84, .5, .84, '#8a8478', [s * 2.3, .25, 0]), block(.8, .22, .8, '#b7b0a2', [s * 2.3, 4.2, 0]), block(1.5, 3.4, .4, '#8f5f4c', [s * 3.3, 1.7, 0]));
        out.push(piece(slab([[-.5, 0], [.1, .16], [.42, .5], [.3, .5], [0, .3], [-.5, .14]], .9, .02), '#4b5254', [s * 3.1, 5.35, 0], [0, s * Math.PI / 2, 0]));
    }
    out.push(block(5.4, .9, .34, '#7a2a20', [0, 4.1, 0]), block(5.6, .12, .44, '#c9a24a', [0, 4.6, 0]), block(5.6, .12, .44, '#c9a24a', [0, 3.62, 0]), block(5.8, .2, 1, WOOD, [0, 4.8, 0]));
    out.push(piece(slab([[-.85, 4.86], [0, 5.5], [.85, 4.86], [.85, 4.96], [0, 5.62], [-.85, 4.96]], 6.2, .02), '#4b5254'), piece(pipe(.1, 6.4, .1, 10), '#3f4648', [0, 5.62, 0], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 25; i++) for (const s of [-1, 1]) out.push(piece(pipe(.055, 1.05, .055, 7), i % 2 ? '#596163' : '#4b5254', [-3 + i * .25, 5.28, s * .42], [s * .92, 0, 0]));
    for (let i = -8; i <= 8; i++) out.push(block(.14, .16, .7, i % 2 ? '#c9a24a' : '#3f6b62', [i * .32, 4.7, .16]));
    return join(out);
}
/** Boards and tape across the way out. */
export function buildLaneBarrier() {
    const out: BufferGeometry[] = [];
    for (const [x, turn] of [[-1.25, .1], [1.3, -.16]]) { for (const y of [.55, .95]) for (let i = 0; i < 6; i++) out.push(block(.34, .22, .04, i % 2 ? '#e9e6de' : RED, [x + Math.cos(turn) * (-.85 + i * .34), y, -Math.sin(turn) * (-.85 + i * .34)], [0, turn, 0])); for (const s of [-.8, .8]) out.push(block(.05, 1.15, .5, STEEL, [x + Math.cos(turn) * s, .57, -Math.sin(turn) * s], [0, turn, 0])); }
    return join(out);
}
/** A round table with its cloth, bowls and chopsticks; eight stools round it. Seats .45 high. */
export function buildTable() {
    const out: BufferGeometry[] = [piece(new CylinderGeometry(.62, .62, .04, 30), '#c9382a', [0, .74, 0]), piece(new CylinderGeometry(.62, .68, .16, 30, 1, true), '#b3261e', [0, .67, 0]), piece(pipe(.04, .72, .04, 8), STEEL, [0, .36, 0]), piece(new CylinderGeometry(.3, .34, .04, 16), STEEL, [0, .02, 0])];
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .3, s = Math.sin(a), c = Math.cos(a); out.push(piece(pipe(.15, .05, .15, 14), RED, [s * .98, .45, c * .98]), piece(pipe(.1, .43, .13, 8), '#8e1f18', [s * .98, .22, c * .98]), piece(new SphereGeometry(.085, 12, 6, 0, 7, 1.6, 1.4), '#f4f0e6', [s * .43, .82, c * .43]), piece(pipe(.07, .015, .07, 12), '#c98a3a', [s * .43, .805, c * .43]), block(.008, .008, .2, WOOD, [s * .43 + .11, .77, c * .43], [0, a, 0])); }
    out.push(piece(new SphereGeometry(.13, 14, 8, 0, 7, 1.6, 1.4), '#c8d6dc', [0, .87, 0]), piece(new SphereGeometry(.1, 10, 6), '#7fa052', [0, .87, 0], [0, 0, 0], [1, .5, 1]), piece(pipe(.04, .22, .025, 10), '#4f7a55', [.18, .87, .08]));
    return join(out);
}
/** The same table, folded against a wall, with its stools in a pile. */
export function buildFolded() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 3; i++) out.push(piece(new CylinderGeometry(.62, .62, .035, 28), i % 2 ? '#a83024' : '#c9382a', [i * .09, .66, .04 * i], [0, 0, Math.PI / 2 - .16]));
    for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) out.push(piece(pipe(.15, .05, .15, 12), RED, [-.15, .1 + i * .1, .95 + k * .36]), piece(pipe(.12, .1, .14, 8), '#8e1f18', [-.15, .05 + i * .1, .95 + k * .36]));
    return join(out);
}

/** What hangs over a lane: poles of washing from wall to wall, cables, meters, a tap. */
export function buildOverhead() {
    const random = mulberry32(27), out: BufferGeometry[] = [];
    for (const [z, y] of [[11.6, 6.4], [2.4, 6.1], [-1.6, 7], [-9.8, 6.3], [-13.4, 6.9]]) { out.push(piece(pipe(.03, 5.9, .025, 6), '#a88a52', [0, y, z], [0, 0, Math.PI / 2])); for (let i = 0; i < 8; i++) if (random() < .8) { const h = .5 + random() * .6; out.push(block(.4 + random() * .22, h, .03, CLOTH[Math.floor(random() * 8)], [-2.2 + i * .62, y - h / 2 - .03, z], [(random() - .5) * .2, 0, 0])); } }
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) for (let i = 0; i < 7; i++) out.push(block(.025, .025, 5.6, DARK, [s * (2.72 - k * .03), 4.35 + k * .09 + (i % 2) * .05, 16 - i * 5.4], [(i % 2 ? .02 : -.02), 0, 0]));
    for (const [x, z] of [[-2.8, 12.6], [2.8, 8.3], [-2.8, -9.2], [2.8, -3.6]]) { out.push(block(.18, .7, 1, '#8a9294', [x, 1.8, z])); for (let i = 0; i < 3; i++) out.push(piece(pipe(.1, .04, .1, 12), '#dfe6e6', [x - Math.sign(x) * .1, 1.9, z - .3 + i * .3], [0, 0, Math.PI / 2])); }
    for (const [x, y, z] of [[-2.7, 5, 5.6], [2.7, 5.2, 11.6], [2.7, 5, -6.4], [-2.7, 5.1, -12.6], [2.7, 8.2, 2]]) out.push(block(.5, .6, .85, '#d9d8d0', [x, y, z]), piece(pipe(.24, .03, .24, 14), '#8a9294', [x - Math.sign(x) * .26, y, z + .12], [0, 0, Math.PI / 2]));
    return join(out);
}
/** Pots with whatever grows in January, brooms, a chair somebody has left out. */
export function buildLaneThings() {
    const random = mulberry32(6), out: BufferGeometry[] = [];
    for (const [x, z, n] of [[-2.45, 6.9, 4], [2.45, 9.4, 3], [2.4, 1, 4], [-2.4, -10.6, 4], [2.4, -13.4, 3]]) for (let i = 0; i < n; i++) { const zz = z + i * .36, r = .11 + random() * .06; out.push(piece(pipe(r * .8, .24, r, 12), i % 2 ? '#9a5a3c' : '#5f7a86', [x, .12, zz])); for (let k = 0; k < 6; k++) out.push(piece(new SphereGeometry(.07 + random() * .05, 6, 4), k % 2 ? '#5a7a44' : '#46683a', [x + (random() - .5) * .2, .32 + random() * .28, zz + (random() - .5) * .2])); }
    out.push(block(.42, .04, .42, WOOD, [-2.3, .44, 3.4]), block(.05, .5, .42, WOOD, [-2.5, .7, 3.4])); for (const [x, z] of [[-2.48, 3.22], [-2.12, 3.22], [-2.48, 3.58], [-2.12, 3.58]]) out.push(block(.04, .44, .04, WOOD, [x, .22, z]));
    for (let i = 0; i < 2; i++) out.push(piece(pipe(.015, 1.5, .015, 6), '#a88a52', [2.6, .8, 5.9 + i * .2], [0, 0, -.12]), piece(new CylinderGeometry(.05, .16, .34, 9), '#b99a5a', [2.52, .17, 5.9 + i * .2]));
    return join(out);
}
/** The board with the names, on two legs, facing +z. */
export function buildList() {
    const out: BufferGeometry[] = [block(1.3, 1.5, .06, '#f1eee4', [0, 1.55, 0]), block(1.36, .3, .08, RED, [0, 2.24, 0])]; for (const x of [-.6, .6]) out.push(block(.06, 2.3, .06, WOOD, [x, 1.15, -.05]));
    for (let r = 0; r < 14; r++) for (let c = 0; c < 2; c++) out.push(block(.2, .035, .01, '#3a3a3e', [-.46 + c * .62, 2 - r * .085, .035]), block(.24, .02, .01, '#8a8a90', [-.2 + c * .62, 2 - r * .085, .035]), ...((r * 3 + c * 5) % 4 ? [] : [block(.05, .05, .01, RED, [-.01 + c * .62, 2 - r * .085, .036])]));
    return join(out);
}
/** Grandmother Xu's window: a wooden bay over the lane with its shutters open, a rope on a wheel. Its sill is the origin, it looks towards +z. */
export function buildBay() {
    const out: BufferGeometry[] = [block(1.7, 1, .7, WOOD, [0, -.5, .1]), block(1.8, .08, .9, '#8a6044', [0, .02, .14]), block(1.5, 1.4, .05, '#2a1f18', [0, .75, -.28]), block(1.8, .12, .9, '#4b5254', [0, 1.55, .15])];
    for (const s of [-1, 1]) { out.push(block(.08, 1.5, .08, WOOD, [s * .82, .78, .42])); for (let i = 0; i < 6; i++) out.push(block(.06, .16, .5, '#7a5238', [s * 1.05, .2 + i * .2, .5], [0, s * .5, .3])); }
    for (let i = 0; i < 7; i++) out.push(block(.04, .8, .04, '#8a6044', [-.72 + i * .24, -.5, .47]));
    out.push(block(.05, .05, .6, DARK, [.5, 1.35, .7]), piece(new TorusGeometry(.07, .02, 6, 14), STEEL, [.5, 1.27, .95], [0, Math.PI / 2, 0]), piece(pipe(.012, 4.9, .012, 5), '#c9b48a', [.5, -1.2, .98]), piece(new SphereGeometry(.1, 8, 6), '#c8452f', [-.5, .12, .3]), piece(new SphereGeometry(.12, 8, 6), '#5a7a44', [-.5, .26, .3]));
    return join(out);
}

// ─── The tall house ────────────────────────────────────────────────────────
/** The front round Lin Mei's balcony, looking towards -z: her own opening is in the middle at height nought. */
export function buildFacade() {
    const random = mulberry32(27), out: BufferGeometry[] = [], tile = '#b7ada0', slabs = '#cfc8ba';
    for (let f = -4; f <= 4; f++) for (let c = -2; c <= 2; c++) {
        const x = c * 6.6, y = f * 2.95, own = !f && !c;
        out.push(block(1.1, 2.95, .3, tile, [x - 2.8, y + 1.35, 3.2]), block(1.1, 2.95, .3, tile, [x + 2.8, y + 1.35, 3.2]), block(4.6, .5, .3, tile, [x, y + 2.6, 3.2]));
        out.push(block(5.2, .16, 1.5, slabs, [x, y - .1, 4]), block(5.2, .05, .06, STEEL, [x, y + 1.02, 4.7])); for (let i = 0; i <= 26; i++) out.push(block(.025, 1, .025, STEEL, [x - 2.6 + i * .2, y + .5, 4.7])); for (const s of [-1, 1]) { out.push(block(.05, .05, 1.4, STEEL, [x + s * 2.6, y + 1.02, 4])); for (let i = 0; i < 6; i++) out.push(block(.025, 1, .025, STEEL, [x + s * 2.6, y + .5, 3.5 + i * .22])); }
        if (!own) { for (const k of [-1.15, 1.15]) out.push(block(.08, 2.35, .1, '#8f9698', [x + k * 2, y + 1.17, 3.2]), block(.08, 2.35, .1, '#8f9698', [x + k * .02, y + 1.17, 3.2])); out.push(block(4.6, .08, .1, '#8f9698', [x, y + 2.3, 3.2])); }
        if (!own && random() < .7) for (let i = 0; i < 5; i++) if (random() < .6) { const h = .5 + random() * .5; out.push(block(.4, h, .03, CLOTH[Math.floor(random() * 8)], [x - 1.6 + i * .7, y + 2.1 - h / 2, 4.3])); }
        out.push(block(.9, .65, .4, '#dcdad2', [x + 3.3, y + .5, 3.55]), piece(pipe(.26, .03, .26, 16), '#8a9294', [x + 3.2, y + .5, 3.76], [Math.PI / 2, 0, 0]));
        if (!own && random() < .5) for (let i = 0; i < 3; i++) out.push(piece(pipe(.13, .28, .16, 10), '#9a5a3c', [x - 2.1 + i * .4, y + .14, 4.4]), piece(new SphereGeometry(.22, 7, 5), '#4f6f3c', [x - 2.1 + i * .4, y + .42, 4.4]));
    }
    return join(out).rotateY(Math.PI);
}
/** Windows of the neighbours: some lit, some with blue light from a television. Same frame as the front. */
export function buildFacadeGlow() {
    const random = mulberry32(88), out: BufferGeometry[] = [];
    for (let f = -4; f <= 4; f++) for (let c = -2; c <= 2; c++) if (f || c) out.push(block(4.5, 2.3, .03, random() < .3 ? '#1a1f2a' : ['#ffcf94', '#f2b878', '#ffdca8', '#8fb0d8'][Math.floor(random() * 4)], [c * 6.6, f * 2.95 + 1.15, 3.1]));
    return join(out).rotateY(Math.PI);
}

/** One room of a flat, lived in for fourteen days. The balcony lies towards -z. */
export function buildFlat() {
    const random = mulberry32(14), out: BufferGeometry[] = [], wall = '#d9d2c0', wood = '#8a6240';
    out.push(block(.12, 2.7, 6.1, wall, [-3.06, 1.35, -.25]), block(.12, 2.7, 6.1, wall, [3.06, 1.35, -.25]), block(6.2, .1, 5.9, '#ece7da', [0, 2.75, -.25]));
    for (let i = 0; i < 20; i++) for (let k = 0; k < 4; k++) out.push(block(.29, .05, 1.42, ['#a87a50', '#9c7048', '#b08458'][(i * 2 + k) % 3], [-2.85 + i * .3, -.03, -2.4 + k * 1.44 + (i % 2) * .3]));
    // the frame of the balcony doors, pushed aside; the curtain; the rail and floor outside come with the front
    for (const x of [-2.3, 2.3]) out.push(block(.09, 2.35, .12, '#8f9698', [x, 1.17, -3.18])); out.push(block(4.7, .09, .14, '#8f9698', [0, 2.32, -3.18]), block(4.7, .04, .16, '#8f9698', [0, .01, -3.18]));
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) out.push(block(.09, 2.4, .1, i % 2 ? '#8fa3a8' : '#7f949a', [s * (2.86 - i * .07), 1.25, -2.98 + (i % 2) * .05]));
    // bed on the left, made and unmade
    out.push(block(1.4, .32, 2.1, wood, [-2.28, .2, -1]), block(1.36, .2, 2.04, '#eee9dc', [-2.28, .45, -1]), block(1.44, .8, .08, wood, [-2.28, .6, .08]), block(1.3, .14, 1.3, '#5f7f8a', [-2.24, .58, -1.35], [.03, .06, .05]), block(.5, .12, .9, '#6f8f9a', [-1.72, .52, -1.5], [.2, .2, -.5]), piece(new SphereGeometry(.3, 12, 8), '#f4f0e6', [-2.5, .62, -.24], [0, .2, 0], [1.1, .42, .7]));
    // desk under the map; lamp, notebook, laptop closed, cups, a tower of noodle boxes
    out.push(block(.7, .05, 1.7, wood, [2.62, .74, -1.9])); for (const z of [-2.65, -1.15]) out.push(block(.6, .72, .05, wood, [2.62, .37, z]));
    out.push(block(.24, .02, .34, '#39424a', [2.55, .78, -1.5], [0, .2, 0]), block(.2, .02, .28, '#f3efe2', [2.5, .775, -2.1], [0, -.2, 0]), block(.03, .02, .16, '#2b4a7a', [2.44, .79, -2.08], [0, .5, 0]), piece(pipe(.07, .02, .07, 14), '#2f3a42', [2.78, .78, -2.5]), piece(pipe(.012, .4, .012, 6), '#2f3a42', [2.78, .98, -2.5], [0, 0, .2]), piece(new CylinderGeometry(.04, .11, .12, 14), '#c8452f', [2.68, 1.18, -2.5], [0, 0, .5]));
    for (let i = 0; i < 5; i++) out.push(piece(pipe(.06, .11, .075, 12), i % 2 ? '#d8452f' : '#e8b43c', [2.8, .83 + i * .1, -1.25])); for (const z of [-1.75, -2.3]) out.push(piece(pipe(.045, .1, .04, 12), '#c8d6dc', [2.42, .82, z]));
    out.push(block(.42, .05, .42, wood, [2, .45, -1.8]), block(.05, .5, .42, wood, [1.8, .72, -1.8])); for (const x of [1.82, 2.18]) for (const z of [-1.98, -1.62]) out.push(block(.04, .44, .04, wood, [x, .22, z]));
    // the map of the lane, pins and red thread
    out.push(block(.03, 1.15, 1.6, '#efe8d2', [2.98, 1.6, -1.9])); for (let i = 0; i < 9; i++) out.push(block(.015, .02, 1.5, '#b9b3a0', [2.962, 1.15 + i * .11, -1.9]), block(.015, 1.05, .02, '#b9b3a0', [2.962, 1.6, -2.62 + i * .18]));
    const pins = Array.from({ length: 11 }, () => [1.2 + random() * .8, -2.6 + random() * 1.4]); pins.forEach(([y, z], i) => { out.push(piece(new SphereGeometry(.022, 8, 6), i % 3 ? '#c8261c' : '#e8b43c', [2.94, y, z])); if (i) { const [a, b] = pins[i - 1], long = Math.hypot(a - y, b - z); out.push(block(.006, .006, long, '#c8261c', [2.945, (a + y) / 2, (b + z) / 2], [Math.atan2(a - y, z - b), 0, 0])); } });
    // a low cupboard with the telephone by the door, rice, oranges, a kettle, boots
    out.push(block(.5, .9, 1.2, '#7a5a42', [2.74, .45, .95]), block(.54, .05, 1.26, wood, [2.74, .92, .95])); for (const z of [.65, 1.25]) out.push(block(.02, .7, .5, '#8a6a4e', [2.48, .45, z]), piece(new SphereGeometry(.025, 8, 6), '#c9a24a', [2.46, .5, z + .18]));
    out.push(block(.2, .07, .24, '#b3261e', [2.7, .98, 1.1]), block(.1, .06, .3, '#8e1f18', [2.7, 1.05, 1.1]), piece(pipe(.12, .2, .09, 14), STEEL, [2.72, 1.05, .6])); for (let i = 0; i < 5; i++) out.push(piece(new SphereGeometry(.045, 10, 8), '#e8892a', [2.66 + (i % 2) * .09, .99 + (i > 3 ? .07 : 0), .78 + (i % 3) * .07]));
    out.push(piece(new SphereGeometry(.24, 12, 9), '#e6dcc0', [1.3, .24, 2.2], [0, .3, 0], [1.1, 1.1, .8]), block(.3, .16, .02, '#c8452f', [1.3, .28, 2], [0, .3, 0])); for (const x of [.55, .72]) out.push(block(.11, .1, .28, '#3a3f46', [x, .05, 2.3]), block(.1, .2, .11, '#3a3f46', [x, .14, 2.38]));
    // books along the left wall, a plant, a picture of two old people, a lamp in the middle
    for (const y of [1.45, 1.85]) { out.push(block(.24, .03, 1.7, wood, [-2.92, y, 1.3])); for (let i = 0; i < 15; i++) { const h = .2 + random() * .1; out.push(block(.17, h, .06 + random() * .03, CLOTH[Math.floor(random() * 8)], [-2.9, y + .02 + h / 2, .55 + i * .1], [(random() < .15 ? .2 : 0), 0, 0])); } }
    out.push(block(.5, .75, .9, '#7a5a42', [-2.74, .37, 1.3]), piece(pipe(.13, .26, .16, 12), '#5f7a86', [-2.7, .88, 1.6])); for (let i = 0; i < 12; i++) out.push(piece(new SphereGeometry(.09, 6, 4), i % 2 ? '#4f7a3c' : '#6a8f48', [-2.7 + (random() - .5) * .35, 1.08 + random() * .28, 1.6 + (random() - .5) * .35], [random(), 0, 0], [1, .5, 1.6]));
    out.push(block(.02, .4, .34, '#4a3222', [-2.98, 1.7, -1]), block(.02, .32, .26, '#d8c8a4', [-2.96, 1.7, -1])); for (const z of [-1.05, -.94]) out.push(piece(new SphereGeometry(.035, 8, 6), '#c49a78', [-2.95, 1.74, z], [0, 0, 0], [.3, 1.2, 1]), block(.012, .09, .09, '#39424a', [-2.95, 1.64, z]));
    out.push(piece(pipe(.008, .5, .008, 5), DARK, [0, 2.45, -.4]), piece(new SphereGeometry(.2, 16, 8, 0, 7, 0, 1.6), '#e8dcc0', [0, 2.06, -.4]), block(1.6, .02, 1.1, '#a8604a', [.1, .005, -.7]), block(1.4, .022, .9, '#c98a6a', [.1, .006, -.7]));
    return join(out);
}
export const buildFlatGlow = () => join([piece(new SphereGeometry(.09, 12, 8), '#ffe6b8', [0, 2.06, -.4]), piece(new SphereGeometry(.035, 8, 6), '#ffe0a4', [2.64, 1.13, -2.5])]);

/** A block of flats across the court: its outline only, the windows are lamps of their own. Foot at the origin. */
export function buildSlabBlock() {
    const out: BufferGeometry[] = [block(24, 84, 12, '#59606c', [0, 42, 0])];
    for (let f = 0; f < 28; f++) out.push(block(24.4, .22, 12.6, '#6b7280', [0, f * 2.95 + 2.6, 0])); for (let i = 0; i <= 8; i++) out.push(block(.4, 84, .7, '#6b7280', [-12 + i * 3, 42, 6.1]));
    out.push(block(8, 5, 8, '#59606c', [2, 86, 0]));
    // the boxes that cool every room in July, washing frames, a pipe between each pair of flats
    for (let f = 0; f < 28; f++) for (let i = 0; i < 8; i++) if ((f * 5 + i * 3) % 4 < 2) out.push(block(.8, .6, .4, '#8a909a', [-11.75 + i * 3, f * 2.95 + .75, 6.35])); else if ((f + i) % 3 === 0) out.push(block(1.9, .05, .7, '#7a818c', [-10.5 + i * 3, f * 2.95 + .42, 6.4]));
    return join(out);
}
