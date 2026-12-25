/* Things in people's hands and small things of the street, in metres. */
import { BoxGeometry, CapsuleGeometry, ConeGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';

const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const ACROSS: Triple = [0, 0, Math.PI / 2], AHEAD: Triple = [Math.PI / 2, 0, 0];
const sides = [-1, 1] as const;

/** The stick runs from the brush at 0 up along +y. */
export const buildBroom = () => join([piece(pipe(.014, 1.75, .013, 7), '#a5814f', [0, .98, 0]), piece(new ConeGeometry(.17, .34, 9), '#8a6a38', [0, .15, 0], [0, 0, 0], [1.25, 1, .5]), piece(new TorusGeometry(.06, .014, 5, 12), '#5a3f22', [0, .27, 0], AHEAD, [1.2, .6, 1])]);
/** Lies along z between two men, its rails in their hands. */
export const buildLadder = () => join([...sides.map(s => box([.045, .07, 3.6], [s * .24, 0, 0], '#9c7a48')), ...Array.from({ length: 11 }, (_, i) => piece(pipe(.017, .48, .017, 6), '#8a6a3c', [0, 0, -1.6 + i * .32], ACROSS))]);
export const buildChest = () => join([box([.52, .5, 1.1], [0, .06, 0], '#6f4c2d'), box([.55, .05, 1.13], [0, .33, 0], '#8a6239'), ...[-.4, .4].map(z => box([.56, .54, .05], [0, .06, z], '#33302d')), ...sides.map(s => box([.04, .05, 2.5], [s * .3, -.02, 0], '#8f7146'))]);
export const buildLitterBox = () => join([box([.54, .46, .9], [0, .05, 0], '#dfe6e6'), box([.55, .1, .91], [0, .1, 0], '#2f8f8a'), ...sides.map(s => box([.035, .035, 2.4], [s * .3, 0, 0], '#8d9698'))]);

/** Loads on the head, their underside at 0. */
export const buildHeadBasket = () => {
    const out: BufferGeometry[] = [piece(new LatheGeometry([[0, 0], [.17, 0], [.27, .16], [.29, .17], [.26, .13], [.15, .03]].map(([r, y]) => new Vector2(r, y)), 18), '#a07a42')];
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = Math.sqrt(i / 16) * .19; out.push(piece(new SphereGeometry(.062, 8, 6), ['#c9622e', '#a8b04a', '#d8a43c', '#8e3b36'][i % 4], [Math.cos(a) * r, .17 + (.2 - r) * .3, Math.sin(a) * r])); }
    return join(out);
};
export const buildHeadSack = () => join([piece(new CapsuleGeometry(.19, .42, 6, 14), '#c0ab80', [0, .15, 0], ACROSS, [.82, 1, 1.1]), piece(new CapsuleGeometry(.02, .1, 3, 6), '#a89468', [.4, .15, 0], ACROSS)]);
export const buildHeadBundle = () => join([piece(new SphereGeometry(.27, 16, 11), '#e3d9c2', [0, .2, 0], [0, 0, 0], [1.15, .78, 1]), piece(new SphereGeometry(.09, 10, 8), '#d2c6aa', [0, .43, 0]), ...sides.map(s => piece(new ConeGeometry(.06, .2, 7), '#efe6d2', [s * .13, .46, 0], [0, 0, s * -1.1]))]);
export const buildHeadJar = () => join([piece(new LatheGeometry([[0, 0], [.1, 0], [.21, .14], [.23, .25], [.15, .38], [.09, .43], [.12, .48], [.09, .48], [.07, .42]].map(([r, y]) => new Vector2(r, y)), 18), '#b06a3e'), piece(new TorusGeometry(.215, .008, 5, 20), '#e6d2a4', [0, .22, 0], AHEAD)]);
export const buildHeadBox = () => join([box([.5, .3, .38], [0, .15, 0], '#b48a58'), box([.51, .31, .06], [0, .15, 0], '#d8c49a')]);

/** Rolls about its axis along x. */
export const buildHoop = () => join([piece(new TorusGeometry(.42, .016, 6, 34), '#a5814f', [0, 0, 0], [0, Math.PI / 2, 0]), ...[0, 1, 2].map(i => piece(new SphereGeometry(.026, 6, 5), '#c9622e', [0, Math.cos(i * 2.1) * .42, Math.sin(i * 2.1) * .42]))]);
export const buildBall = () => join([piece(new SphereGeometry(.13, 16, 11), '#e6e3da'), piece(new TorusGeometry(.128, .012, 5, 22), '#b3372a'), piece(new TorusGeometry(.128, .012, 5, 22), '#2f5d8f', [0, 0, 0], [0, Math.PI / 2, 0])]);

/** A window that stands out from the wall, its sill high enough to lean on. The wall is at z = 0, the floor of the room at y = 0. */
export const buildBay = (paint: string) => () => {
    const out: BufferGeometry[] = [box([1.16, 1, .03], [0, 1.5, .02], '#241d18'), box([1.3, .98, .07], [0, .49, .52], paint), box([1.42, .07, .2], [0, 1, .56], '#d9cdb4'), box([1.42, .12, .72], [0, 2.04, .33], '#d9cdb4'), box([1.5, .05, .8], [0, 2.13, .35], paint), box([1.3, .1, .56], [0, -.02, .28], paint)];
    for (const s of sides) {
        out.push(box([.08, 2, .54], [s * .62, 1, .28], paint), box([.09, .42, .04], [s * .5, -.22, .3], '#d9cdb4', [.62, 0, 0]));
        for (let i = 0; i < 4; i++) out.push(piece(new SphereGeometry(.075, 8, 6), ['#b5342c', '#4f7a3c', '#d25a4a', '#3f6a34'][(i + (s > 0 ? 1 : 0)) % 4], [s * (.16 + i * .11), 1.12, .64]));
    }
    out.push(box([1.1, .09, .14], [0, 1.06, .64], '#8a4a30'), box([1, .6, .02], [0, .48, .565], '#efe3c6', [0, 0, 0]));
    return join(out);
};
/** One wing of a shutter, hinged at its edge and stretched along +x. */
export const buildShutter = (paint: string) => () => join([box([.56, .98, .04], [.28, 0, 0], paint), ...Array.from({ length: 8 }, (_, i) => box([.44, .05, .03], [.28, -.38 + i * .11, .025], '#2a2f2c', [.5, 0, 0]))]);
/** A house door's surround and the dark passage behind it. The wall is at z = 0. */
export const buildDoorway = (stone: string) => () => join([box([.98, 2.12, .02], [0, 1.06, .02], '#3a2a1c'), box([.2, 1.5, .01], [0, 1.1, .035], '#c98f4a'), ...sides.map(s => box([.2, 2.3, .22], [s * .6, 1.15, .11], stone)), box([1.5, .26, .28], [0, 2.38, .14], stone), box([1.3, .14, .4], [0, .07, .2], stone)]);
export const buildDoorLeaf = (paint: string) => () => join([box([.96, 2.06, .05], [.48, 1.17, 0], paint), ...[[.27, 1.72], [.69, 1.72], [.27, .82], [.69, .82]].map(([x, y]) => box([.3, .68, .02], [x, y, .03], '#2b2118')), piece(new SphereGeometry(.035, 9, 7), '#c9a45a', [.86, 1.12, .05])]);

// ─── A cat ─────────────────────────────────────────────────────────────────
export const buildCat = (coat: string) => () => join([
    piece(new CapsuleGeometry(.068, .2, 5, 12), coat, [0, .2, 0], AHEAD, [1, 1, 1.12]), piece(new SphereGeometry(.058, 13, 10), coat, [0, .285, .19], [0, 0, 0], [1, .92, 1]), piece(new CapsuleGeometry(.045, .06, 4, 9), coat, [0, .245, .14], [.8, 0, 0]),
    piece(new SphereGeometry(.03, 9, 7), '#e9e1d2', [0, .268, .235], [0, 0, 0], [1.1, .8, .8]), piece(new SphereGeometry(.05, 9, 7), '#e9e1d2', [0, .19, .12], [0, 0, 0], [.8, .8, .9]),
    ...sides.flatMap(s => [piece(new ConeGeometry(.02, .045, 4), coat, [s * .034, .345, .18], [0, 0, s * -.2]), piece(new SphereGeometry(.008, 6, 5), '#b8c43c', [s * .023, .295, .238])]),
]);
export const buildCatLeg = (coat: string) => () => join([piece(new CapsuleGeometry(.019, .13, 3, 8), coat, [0, -.085, 0]), piece(new SphereGeometry(.022, 7, 5), '#e9e1d2', [0, -.165, .012])]);
export const buildCatTail = (coat: string) => () => join([0, 1, 2, 3, 4].map(i => piece(new CapsuleGeometry(.017 - i * .001, .055, 3, 7), coat, [0, .02 + i * i * .009, -.03 - i * .055], [Math.PI / 2 + .1 + i * .22, 0, 0])));

// ─── Washing, leaves and paper ─────────────────────────────────────────────
export const buildLine = () => join([piece(pipe(.006, 1, .006, 4), '#d6cfbd', [0, 0, .5], AHEAD)]);
const cloth = (wide: number, tall: number, colour: string, extra: BufferGeometry[] = []) => () => {
    const g = new PlaneGeometry(wide, tall, 4, 5), at = g.attributes.position;
    for (let i = 0; i < at.count; i++) at.setZ(i, Math.sin(at.getX(i) * 9) * .035 * (.5 - at.getY(i) / tall));
    g.computeVertexNormals();
    return join([piece(g, colour, [0, -tall / 2, 0]), ...extra.map(e => e.clone())]);
};
export const WASHING = [cloth(1, .95, '#efece3'), cloth(.62, .74, '#c7d3dc'), cloth(.5, .8, '#e6d3b0'), cloth(.7, .6, '#b9655a'), cloth(.95, 1.05, '#e9e4d8'), cloth(.4, .7, '#6f8aa0')];
const flake = (wide: number, long: number, colour: string) => () => { const g = new PlaneGeometry(wide, long, 2, 2).rotateX(-Math.PI / 2), at = g.attributes.position; for (let i = 0; i < at.count; i++) at.setY(i, Math.abs(at.getX(i)) * .35 + Math.abs(at.getZ(i)) * .12); g.computeVertexNormals(); return join([piece(g, colour)]); };
export const LEAVES = [flake(.075, .1, '#b0752e'), flake(.065, .09, '#8f5a26'), flake(.08, .1, '#c9a23c'), flake(.06, .085, '#6f6a2c')];
export const PAPERS = [flake(.21, .3, '#e9e4d6'), flake(.3, .4, '#d8d2c0'), flake(.12, .18, '#efeadc')];
export const PETALS = [flake(.035, .045, '#f0c9cf'), flake(.03, .04, '#e9e1e4')];
/** A ring that spreads over water. */
export const buildRing = () => join([piece(new TorusGeometry(1, .02, 4, 34), '#dfe8ec', [0, 0, 0], AHEAD, [1, 1, .3])]);

/** Something to sell from: a table on trestles with a striped cloth and goods in heaps. */
export const buildStand = (goods: 'bread' | 'fruit' | 'pots' | 'papers' | 'flowers' | 'fish', stripe: string) => () => {
    const out: BufferGeometry[] = [box([1.7, .05, .8], [0, .84, 0], '#7d5d3c'), box([1.72, .46, .02], [0, .62, .41], '#ece2cc')];
    for (let i = 0; i < 6; i++) out.push(box([.14, .46, .015], [-.72 + i * .288, .62, .425], stripe));
    for (const s of sides) out.push(piece(slab([[.34, 0], [.3, .82], [.24, .82], [.28, 0]], .05, 0), '#5c432c', [s * .7, 0, 0]), piece(slab([[-.34, 0], [-.3, .82], [-.24, .82], [-.28, 0]], .05, 0), '#5c432c', [s * .7, 0, 0]));
    for (let i = 0; i < 24; i++) {
        const x = -.7 + (i % 8) * .2, z = -.24 + Math.floor(i / 8) * .24, y = .87;
        if (goods === 'bread') out.push(piece(new CapsuleGeometry(.055, .12, 4, 9), i % 3 ? '#b57a3a' : '#c99350', [x, y + .05, z], [0, i * .3, Math.PI / 2]));
        if (goods === 'fruit') for (const k of [0, 1]) out.push(piece(new SphereGeometry(.05, 9, 7), ['#b5402c', '#d29a34', '#6f8f3c', '#c9622e'][Math.floor(i % 8 / 2)], [x + k * .06, y + .045 + k * .05, z + k * .03]));
        if (goods === 'pots' && i % 2) out.push(piece(new LatheGeometry([[0, 0], [.05, 0], [.085, .08], [.06, .15], [.075, .17], [.055, .15]].map(([r, h]) => new Vector2(r, h)), 12), ['#b06a3e', '#3f7f8a', '#d9c9a0'][i % 3], [x, y, z]));
        if (goods === 'papers' && i % 2) out.push(box([.24, .03 + (i % 3) * .02, .2], [x, y + .02, z], i % 3 ? '#e3dcc8' : '#cfc6b0', [0, i * .07, 0]));
        if (goods === 'flowers') out.push(piece(new ConeGeometry(.07, .22, 7), '#4f7a3c', [x, y + .08, z], [Math.PI, 0, 0]), piece(new SphereGeometry(.07, 8, 6), ['#d25a4a', '#e6d9e0', '#d9a43c', '#9a5a8a'][i % 4], [x, y + .22, z]));
        if (goods === 'fish') out.push(piece(new CapsuleGeometry(.03, .16, 4, 8), i % 2 ? '#9aa7ad' : '#7f8d95', [x, y + .03, z], [0, .4, Math.PI / 2], [1, 1, .6]));
    }
    return join(out);
};
