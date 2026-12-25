import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../battle/machines';
import type { ThingId } from '../types';
import { buildSlab } from '../world/hill/kit';

/* What the player can carry, in metres, standing on its own foot. */
const turned = (points: [number, number][], sides = 28) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);

/** A two-handled water jar of glazed clay, full to the neck. */
export function buildJar() {
    const out: BufferGeometry[] = [
        piece(turned([[0, 0], [.095, 0], [.105, .02], [.17, .13], [.19, .23], [.165, .33], [.09, .41], [.068, .45], [.07, .5], [.095, .53], [.085, .535], [.058, .49], [0, .485]]), '#a4643c'),
        piece(turned([[.172, .135], [.194, .23], [.17, .325]]), '#1f7f8c'),
        piece(turned([[.196, .215], [.197, .245]]), '#e9ddc0'),
        piece(new CylinderGeometry(.06, .06, .012, 20), '#4f9fb4', [0, .5, 0]),
    ];
    for (const s of [-1, 1]) out.push(piece(new TorusGeometry(.075, .014, 8, 18, Math.PI * 1.15), '#8d5230', [s * .11, .41, 0], [0, s > 0 ? 0 : Math.PI, -.9]));
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; out.push(piece(new SphereGeometry(.012, 6, 5), '#e9ddc0', [Math.sin(a) * .186, .275, Math.cos(a) * .186])); }
    return join(out);
}

/** The café's big soup pot with its lid ajar and a ladle in it. */
export function buildSoup() {
    const steel = '#c3c9cc', dark = '#7d868b', out: BufferGeometry[] = [
        piece(turned([[0, 0], [.2, 0], [.215, .015], [.215, .3], [.225, .305], [.225, .32], [.205, .32], [.203, .26], [0, .26]], 36), steel),
        piece(new CylinderGeometry(.2, .2, .012, 32), '#c8662c', [0, .272, 0]),
        piece(turned([[.219, .05], [.2195, .075]], 36), dark),
        piece(turned([[0, .05], [.05, .045], [.19, .012], [.21, 0], [.205, .02], [.05, .056], [0, .06]], 36), steel, [.06, .33, -.05], [.12, 0, -.24]),
        piece(new SphereGeometry(.026, 12, 9), '#1e2226', [.075, .405, -.045]),
        piece(pipe(.009, .4, .009, 8), dark, [-.1, .42, .07], [.35, 0, .5]),
    ];
    for (const s of [-1, 1]) out.push(piece(new TorusGeometry(.05, .012, 8, 18, Math.PI), '#1e2226', [s * .212, .24, 0], [Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]));
    return join(out);
}

/** A computing module on its tray: finned coolers, gold contacts and two handles. */
export function buildModule() {
    const out: BufferGeometry[] = [
        piece(new BoxGeometry(.46, .03, .34), '#2b333b', [0, .015, 0]), piece(new BoxGeometry(.44, .012, .32), '#0f4f42', [0, .036, 0]),
        piece(new BoxGeometry(.46, .1, .014), '#c5ced6', [0, .05, .17]), piece(new BoxGeometry(.36, .02, .03), '#d9a441', [0, .04, -.18]),
    ];
    for (const x of [-.11, .11]) {
        out.push(piece(new BoxGeometry(.16, .02, .2), '#8d99a5', [x, .052, 0]));
        for (let i = 0; i < 11; i++) out.push(piece(new BoxGeometry(.006, .06, .2), '#c98a4a', [x - .075 + i * .015, .09, 0]));
    }
    for (const s of [-1, 1]) out.push(piece(new TorusGeometry(.045, .01, 8, 16, Math.PI), '#e8842f', [s * .235, .03, 0], [Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]), piece(new BoxGeometry(.05, .02, .008), '#6fe0ff', [s * .15, .06, .178]));
    return join(out);
}

/** A forager's basket for the officers' table: corn, a loaf, two bottles under a cloth. */
export function buildBasket() {
    const out: BufferGeometry[] = [
        piece(turned([[0, 0], [.15, 0], [.2, .1], [.225, .2], [.215, .2], [.19, .1], [.14, .02], [0, .02]]), '#a37b46', [0, 0, 0], [0, 0, 0], [1.2, 1, .9]),
        piece(new TorusGeometry(.222, .016, 8, 30), '#85602f', [0, .2, 0], [Math.PI / 2, 0, 0], [1.2, .9, 1]), piece(new TorusGeometry(.2, .013, 8, 24, Math.PI), '#85602f', [0, .2, 0], [0, Math.PI / 2, 0]),
        piece(new SphereGeometry(.1, 14, 10), '#b47a3d', [.1, .2, .03], [0, .5, 0], [1.25, .7, .85]), piece(new BoxGeometry(.24, .012, .3), '#e7e0cf', [-.14, .215, 0], [0, .2, -.35]),
    ];
    for (const [x, z, t] of [[-.03, .1, .4], [-.07, .02, 1], [0, -.09, .2]]) out.push(piece(new SphereGeometry(.035, 10, 7), '#e3b844', [x, .22, z], [0, t, .2], [2.9, 1, 1]), piece(new SphereGeometry(.036, 8, 6), '#8ea24c', [x - .09 * Math.cos(t), .215, z + .09 * Math.sin(t)], [0, t, .2], [1.5, 1, 1.05]));
    for (const [x, z] of [[.08, -.1], [.16, -.07]]) out.push(piece(new CylinderGeometry(.034, .034, .2, 12), '#2f4a35', [x, .2, z], [.12, 0, -.2]), piece(new CylinderGeometry(.013, .03, .09, 10), '#2f4a35', [x + .028, .34, z + .017], [.12, 0, -.2]));
    return join(out);
}

/** A sheet of paper with a few lines on it, held by its two sides. */
export function buildPoster() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(.46, .54, .006), '#f3eddb', [0, .27, 0]), piece(new BoxGeometry(.36, .05, .002), '#b3271e', [0, .47, .004]), piece(new BoxGeometry(.12, .15, .002), '#8f897d', [-.13, .33, .004])];
    for (let i = 0; i < 6; i++) out.push(piece(new BoxGeometry(i < 3 ? .2 : .36 - i % 2 * .07, .016, .002), '#2a2f45', [i < 3 ? .08 : -.01, .4 - i * .055, .004]));
    return join(out);
}

/** A tin mug full of water. */
export function buildMug() {
    return join([
        piece(turned([[0, 0], [.044, 0], [.047, .008], [.047, .095], [.049, .1], [.044, .1], [.043, .07], [0, .07]], 26), '#e4e0d2'), piece(new TorusGeometry(.046, .003, 6, 26), '#2f4a6b', [0, .1, 0], [Math.PI / 2, 0, 0]),
        piece(new CylinderGeometry(.043, .043, .004, 22), '#8fb7c2', [0, .084, 0]), piece(new TorusGeometry(.028, .006, 7, 16, Math.PI), '#e4e0d2', [.047, .052, 0], [0, 0, -Math.PI / 2]),
    ]);
}

/** A small workman's case with worn corners. */
export function buildCase() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(.46, .3, .15), '#6b4a30', [0, .16, 0]), piece(new BoxGeometry(.468, .012, .158), '#3c2819', [0, .235, 0]), piece(new TorusGeometry(.055, .011, 8, 18, Math.PI), '#3c2819', [0, .312, 0])];
    for (const x of [-.13, .13]) out.push(piece(new BoxGeometry(.035, .05, .01), '#b89a58', [x, .235, .08]));
    for (const x of [-.215, .215]) for (const y of [.03, .29]) out.push(piece(new BoxGeometry(.045, .045, .162), '#4a3120', [x, y, 0]));
    return join(out);
}

/** A telegraph form, folded once, with the clerk's hand on it. */
export function buildTelegram() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(.25, .17, .004), '#efe3c2', [0, .085, 0]), piece(new BoxGeometry(.21, .016, .002), '#3b3226', [0, .148, .003]), piece(new BoxGeometry(.25, .003, .006), '#c9b98f', [0, .085, 0])];
    for (let i = 0; i < 4; i++) out.push(piece(new BoxGeometry(.19 - i % 3 * .035, .006, .002), '#4c4334', [-.01, .12 - i * .025, .003]));
    return join(out);
}

/** Half a barrel of gunpowder with hoops of hazel, as they lay in the arsenals. */
export function buildKeg() {
    const out: BufferGeometry[] = [piece(turned([[0, 0], [.125, 0], [.135, .01], [.162, .12], [.168, .2], [.162, .28], [.135, .39], [.125, .4], [.12, .385], [0, .385]], 26), '#8d6840')];
    for (const [y, r] of [[.035, .145], [.07, .154], [.105, .163], [.295, .163], [.33, .154], [.365, .145]]) out.push(piece(new TorusGeometry(r, .008, 7, 28), '#5f452a', [0, y, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; out.push(piece(new BoxGeometry(.004, .17, .004), '#5b4227', [Math.sin(a) * .1675, .2, Math.cos(a) * .1675])); }
    out.push(piece(new CylinderGeometry(.018, .018, .03, 10), '#3f2d1c', [0, .2, .172], [Math.PI / 2, 0, 0]));
    return join(out);
}

/** The new order of the route: a printed sheet with the quay as one red line. */
export function buildRoute() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(.27, .36, .004), '#f4eedd', [0, .18, 0]), piece(new BoxGeometry(.17, .02, .002), '#2a2f45', [0, .325, .003]), piece(new BoxGeometry(.21, .012, .002), '#b3271e', [0, .1, .004], [0, 0, .12]), piece(new BoxGeometry(.012, .09, .002), '#6f7787', [.03, .15, .003])];
    for (let i = 0; i < 5; i++) out.push(piece(new BoxGeometry(.21 - i % 2 * .05, .007, .002), '#4a4f60', [-.01 * (i % 2), .29 - i * .022, .003]));
    return join(out);
}

/** One filled bag of sacking, tied at one end. */
export function buildSandbag() {
    return join([
        piece(new SphereGeometry(.25, 22, 14), '#a8906a', [0, .11, 0], [0, 0, 0], [1.1, .44, .68]), piece(new BoxGeometry(.46, .012, .012), '#806a48', [0, .215, .02]),
        piece(new SphereGeometry(.05, 10, 8), '#9a8159', [.285, .115, 0], [0, 0, 0], [1.1, .8, 1.5]), piece(new TorusGeometry(.036, .009, 6, 12), '#5f4d33', [.255, .115, 0], [0, Math.PI / 2, 0]),
    ]);
}

/** Four round loaves of black bread on a baker's board. */
export function buildLoaf() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(.62, .024, .3), '#a98457', [0, .012, 0])];
    for (const [x, z, y, t] of [[-.17, .02, .075, .3], [.02, -.03, .075, 1.2], [.2, .02, .075, 2], [-.07, 0, .175, .8]]) {
        out.push(piece(new SphereGeometry(.105, 18, 12), '#5c3a20', [x, y, z], [0, t, 0], [1, .62, .92]));
        for (const o of [-.03, .03]) out.push(piece(new BoxGeometry(.012, .012, .1), '#a37a4c', [x + o * Math.cos(t), y + .058, z - o * Math.sin(t)], [0, t, 0]));
    }
    return join(out);
}

/** Two vacuum flasks and a stack of enamel mugs on a tin tray. */
export function buildFlask() {
    const out: BufferGeometry[] = [piece(turned([[0, 0], [.2, 0], [.215, .02], [.208, .02], [.195, .008], [0, .008]], 32), '#8c979c', [0, 0, 0], [0, 0, 0], [1.15, 1, .8])];
    for (const [x, colour] of [[-.09, '#9b2f2a'], [.03, '#2f5a7a']] as const) out.push(piece(turned([[0, 0], [.052, 0], [.055, .01], [.055, .24], [.04, .27], [.036, .28], [0, .28]], 22), colour, [x, .01, -.02]), piece(turned([[.0565, .05], [.0565, .2]], 22), '#e5dfcd', [x, .01, -.02], [0, 0, 0], [1, .12, 1]), piece(new CylinderGeometry(.036, .042, .075, 18), '#d8dcdd', [x, .32, -.02]));
    for (let i = 0; i < 3; i++) out.push(piece(turned([[0, 0], [.036, 0], [.042, .07], [.045, .072], [.039, .065], [.033, .008], [0, .008]], 18), i % 2 ? '#e8e6dc' : '#7fa08d', [.15, .01 + i * .03, .03]), piece(new TorusGeometry(.022, .005, 6, 12), '#e8e6dc', [.195, .045 + i * .03, .03]));
    return join(out);
}

/** An army litter: two ash poles with canvas between them. The bearer stands at the near end. */
export function buildStretcher() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(.52, .014, 1.85), '#b9ab86', [0, .83, 1.25])];
    for (const s of [-1, 1]) out.push(piece(new CylinderGeometry(.021, .021, 2.62, 10), '#7d5b38', [s * .27, .85, 1.25], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.034, .034, 1.85, 10), '#a99b77', [s * .27, .85, 1.25], [Math.PI / 2, 0, 0]));
    for (const z of [.36, 2.14]) out.push(piece(new BoxGeometry(.56, .03, .035), '#6b4c2e', [0, .81, z]));
    out.push(piece(new BoxGeometry(.4, .09, .28), '#59616e', [0, .87, .5]));
    return join(out);
}

interface ThingDef {
    build: () => BufferGeometry;
    /** Where the hands hold it: half the width between them, and the place before the chest, in metres. */
    grip: { half: number; up: number; ahead: number };
    /** Height of the hands above the foot of the thing. */
    hands: number;
    roughness: number;
    metalness: number;
    steam?: boolean;
}

/** A plank with fired tiles from the kiln, turquoise and dark blue. */
export function buildTiles() {
    const wood = '#8a6440', out: BufferGeometry[] = [piece(new BoxGeometry(.5, .022, .32), wood, [0, .011, 0])];
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.018, .035, .32), '#6b4a2e', [s * .245, .03, 0]));
    for (let i = 0; i < 12; i++) { const blue = i % 3 === 1; out.push(piece(new BoxGeometry(.095, .02, .085), '#c08a5c', [-.165 + (i % 4) * .11, .034, -.1 + Math.floor(i / 4) * .1], [0, (i % 5 - 2) * .04, 0]), piece(new BoxGeometry(.093, .006, .083), blue ? '#1d3f7c' : i % 5 ? '#1f97a3' : '#e8dfc8', [-.165 + (i % 4) * .11, .047, -.1 + Math.floor(i / 4) * .1], [0, (i % 5 - 2) * .04, 0])); }
    for (const [x, z] of [[-.11, -.05], [.06, .04]]) out.push(piece(new CylinderGeometry(.05, .05, .018, 8), '#c08a5c', [x, .062, z]), piece(new CylinderGeometry(.049, .049, .006, 8), '#1f97a3', [x, .074, z]));
    return join(out);
}

/** A river stone for the cairn. */
export function buildStone() {
    return join([piece(new SphereGeometry(.13, 16, 12), '#8d8982', [0, .09, 0], [.2, .4, .1], [1.25, .7, .95]), piece(new SphereGeometry(.05, 10, 8), '#a29b90', [.09, .14, .05], [0, 0, 0], [1.1, .6, 1])]);
}

/** A grocer's box with candles, and bread wrapped in newspaper. */
export function buildCandles() {
    const wood = '#9a774c', out: BufferGeometry[] = [piece(new BoxGeometry(.42, .018, .28), wood, [0, .009, 0])];
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.42, .14, .014), '#ab8656', [0, .08, s * .135]), piece(new BoxGeometry(.014, .14, .28), wood, [s * .205, .08, 0]));
    for (let i = 0; i < 16; i++) out.push(piece(new CylinderGeometry(.012, .013, .21, 9), i % 4 ? '#f1ead6' : '#e4d8b8', [-.17 + (i % 8) * .026, .12 + Math.floor(i / 8) * .02, -.05 + Math.floor(i / 8) * .07], [.12, 0, (i % 3 - 1) * .05]), piece(new CylinderGeometry(.0015, .0015, .02, 4), '#3a332b', [-.17 + (i % 8) * .026, .234 + Math.floor(i / 8) * .02, -.04 + Math.floor(i / 8) * .07]));
    for (const [z, t] of [[-.05, .2], [.06, -.15]]) out.push(piece(new BoxGeometry(.15, .08, .1), '#ddd6c2', [.11, .12, z], [0, t, .06]), piece(new BoxGeometry(.13, .002, .012), '#6d675c', [.11, .162, z], [0, t, .06]), piece(new BoxGeometry(.1, .002, .008), '#6d675c', [.11, .163, z + .025], [0, t, .06]));
    return join(out);
}

/** A post bag of grey canvas, tied at the neck, with its paper label. */
export function buildMailbag() {
    return join([
        piece(turned([[0, 0], [.14, .005], [.19, .06], [.2, .2], [.17, .34], [.09, .44], [.05, .48], [.085, .56], [.07, .565], [.03, .5], [0, .5]], 30), '#9c9680', [0, 0, 0], [0, 0, 0], [1.1, 1, .8]), piece(new TorusGeometry(.056, .012, 7, 20), '#6b4a2c', [0, .475, 0], [Math.PI / 2, 0, 0], [1.1, .85, 1]),
        piece(new BoxGeometry(.13, .09, .006), '#e9e0c6', [.02, .27, .152], [-.12, 0, .06]), piece(new BoxGeometry(.09, .01, .004), '#7a2a22', [.02, .285, .157], [-.12, 0, .06]), piece(new BoxGeometry(.07, .008, .004), '#4a4436', [.02, .262, .158], [-.12, 0, .06]),
    ]);
}

/** Everything a family could carry, knotted into one cloth. */
export function buildBundle(cloth = '#a8553f', knot = '#bd6a4e', fold = '#8e4433') {
    const out: BufferGeometry[] = [piece(new SphereGeometry(.22, 24, 16), cloth, [0, .17, 0], [0, .3, 0], [1.12, .78, .95])];
    for (const [a, l] of [[.5, .1], [2.1, .12], [3.7, .1], [5.2, .12]]) out.push(piece(new SphereGeometry(.05, 10, 7), knot, [Math.sin(a) * l * .75, .36, Math.cos(a) * l * .75], [Math.cos(a) * .7, 0, -Math.sin(a) * .7], [.7, 1.5, .5]));
    out.push(piece(new SphereGeometry(.05, 12, 9), fold, [0, .335, 0], [0, 0, 0], [1.2, .7, 1.2]), piece(new TorusGeometry(.2, .009, 6, 30), fold, [0, .18, 0], [.35, .2, 0], [1.1, .92, 1]));
    return join(out);
}

/** A wooden box heaped with wet clay from under the street. */
export function buildClay() {
    const wood = '#9a7b50', out: BufferGeometry[] = [piece(new BoxGeometry(.46, .02, .32), wood, [0, .01, 0])];
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.46, .17, .018), wood, [0, .095, s * .15]), piece(new BoxGeometry(.018, .17, .32), '#86683f', [s * .221, .095, 0]), piece(new TorusGeometry(.045, .008, 6, 14, Math.PI), '#4a4038', [s * .235, .1, 0], [0, Math.PI / 2, 0]));
    for (let i = 0; i < 13; i++) out.push(piece(new SphereGeometry(.07, 9, 7), ['#8a6a44', '#7a5c3a', '#94744e'][i % 3], [-.16 + i % 5 * .08, .165 + (i % 3) * .022, -.09 + Math.floor(i / 5) * .09], [i, i * .7, 0], [1.1, .75, .95]));
    return join(out);
}

/** A page of set type, locked in its iron frame. */
export function buildForme() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(.44, .022, .58), '#8d9094', [0, .012, 0])];
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.03, .035, .62), '#3c3f43', [s * .235, .018, 0]), piece(new BoxGeometry(.5, .035, .03), '#3c3f43', [0, .018, s * .305]));
    for (let c = 0; c < 4; c++) for (let r = 0; r < 26; r++) out.push(piece(new BoxGeometry(.092, .006, .011), r % 9 === 4 ? '#5b5e62' : '#b4b8bc', [-.153 + c * .102, .026, -.17 + r * .0175]));
    out.push(piece(new BoxGeometry(.38, .008, .05), '#c5c9cc', [0, .027, -.235]));
    return join(out);
}

/** A sack of flour, half as big as life so that one can see over it. */
const buildFlour = () => join([piece(new SphereGeometry(.27, 22, 14), '#ddd4ba', [0, .13, 0], [0, 0, 0], [1.1, .46, .7]), piece(new BoxGeometry(.5, .012, .014), '#a99b78', [0, .253, .03]), piece(new SphereGeometry(.05, 10, 8), '#cabf9f', [.3, .13, 0], [0, 0, 0], [1.1, .8, 1.6]), piece(new BoxGeometry(.2, .006, .12), '#5a6f86', [-.03, .251, -.05])]);
/** An electric typewriter in its grey case, with the paper still in it. */
function buildCarriedTypewriter() {
    const out = [piece(new BoxGeometry(.44, .08, .36), '#8d938e', [0, .04, 0]), piece(new BoxGeometry(.44, .09, .17), '#a2a8a2', [0, .12, -.09]), piece(new CylinderGeometry(.03, .03, .48, 14), '#26282a', [0, .18, -.1], [0, 0, Math.PI / 2]), piece(new BoxGeometry(.21, .2, .004), '#f2efe6', [0, .27, -.12], [-.22, 0, 0])];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) out.push(piece(new BoxGeometry(.026, .014, .024), r === 0 ? '#3c4144' : '#e9e6da', [(i - 5) * .034 + r * .006, .087 + r * .006, .13 - r * .036]));
    return join(out);
}

export const THINGS: Record<ThingId, ThingDef> = {
    jar: { build: buildJar, grip: { half: .17, up: -.24, ahead: .36 }, hands: .2, roughness: .42, metalness: 0 },
    soup: { build: buildSoup, grip: { half: .24, up: -.27, ahead: .4 }, hands: .22, roughness: .32, metalness: .55, steam: true },
    poster: { build: buildPoster, grip: { half: .24, up: -.12, ahead: .36 }, hands: .3, roughness: .95, metalness: 0 },
    module: { build: buildModule, grip: { half: .26, up: -.2, ahead: .38 }, hands: .03, roughness: .4, metalness: .4 },
    mug: { build: buildMug, grip: { half: .06, up: -.16, ahead: .34 }, hands: .05, roughness: .35, metalness: .1 },
    case: { build: buildCase, grip: { half: .16, up: -.3, ahead: .34 }, hands: .2, roughness: .7, metalness: 0 },
    telegram: { build: buildTelegram, grip: { half: .13, up: -.14, ahead: .33 }, hands: .06, roughness: .95, metalness: 0 },
    keg: { build: buildKeg, grip: { half: .19, up: -.24, ahead: .34 }, hands: .16, roughness: .85, metalness: 0 },
    route: { build: buildRoute, grip: { half: .145, up: -.14, ahead: .34 }, hands: .14, roughness: .95, metalness: 0 },
    sandbag: { build: buildSandbag, grip: { half: .24, up: -.26, ahead: .34 }, hands: .08, roughness: .97, metalness: 0 },
    loaf: { build: buildLoaf, grip: { half: .3, up: -.24, ahead: .36 }, hands: .02, roughness: .85, metalness: 0 },
    flask: { build: buildFlask, grip: { half: .235, up: -.22, ahead: .37 }, hands: .02, roughness: .4, metalness: .25, steam: true },
    stretcher: { build: buildStretcher, grip: { half: .28, up: -.52, ahead: .2 }, hands: .85, roughness: .9, metalness: 0 },
    tiles: { build: buildTiles, grip: { half: .255, up: -.18, ahead: .38 }, hands: .02, roughness: .4, metalness: 0 },
    stone: { build: buildStone, grip: { half: .15, up: -.22, ahead: .32 }, hands: .08, roughness: .93, metalness: 0 },
    candles: { build: buildCandles, grip: { half: .22, up: -.24, ahead: .36 }, hands: .08, roughness: .85, metalness: 0 },
    mailbag: { build: buildMailbag, grip: { half: .19, up: -.28, ahead: .36 }, hands: .16, roughness: .96, metalness: 0 },
    bundle: { build: () => buildBundle(), grip: { half: .22, up: -.24, ahead: .36 }, hands: .1, roughness: .92, metalness: 0 },
    clay: { build: buildClay, grip: { half: .235, up: -.24, ahead: .38 }, hands: .1, roughness: .9, metalness: 0 },
    forme: { build: buildForme, grip: { half: .24, up: -.2, ahead: .46 }, hands: .02, roughness: .4, metalness: .5 },
    flour: { build: buildFlour, grip: { half: .25, up: -.24, ahead: .34 }, hands: .06, roughness: .96, metalness: 0 },
    slab: { build: buildSlab, grip: { half: .26, up: -.24, ahead: .36 }, hands: .06, roughness: .45, metalness: 0 },
    typewriter: { build: buildCarriedTypewriter, grip: { half: .2, up: -.24, ahead: .36 }, hands: .03, roughness: .5, metalness: .2 },
    basket: { build: buildBasket, grip: { half: .22, up: -.26, ahead: .38 }, hands: .17, roughness: .8, metalness: 0 },
};
