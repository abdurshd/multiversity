/* Konopiště in Bohemia, the Archduke's castle and its rose garden, in metres: round towers over a terrace, bushes in flower, bushes
   bound in straw for the winter, the long greenhouse and the children's table. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, IcosahedronGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';

const WALL = '#d6cab2', TRIM = '#b3a48a', TILE = '#7c4434', FLAT: Triple = [Math.PI / 2, 0, 0];
/** Height of the terrace above the garden. */
export const TERRACE = 2.4;

/** Two storeys of rooms between round towers of unequal height, as the Hussite wars and later owners left it. */
export function buildCastle(): Built {
    const m = mason(31);
    const tower = (x: number, z: number, r: number, h: number, up: number, levels: number[]) => {
        m.walls(new CylinderGeometry(r, r * 1.05, h, 44), WALL, [x, h / 2, z]);
        m.add(new CylinderGeometry(r + .5, r + .06, .8, 44), TRIM, [x, h - .3, z]);
        m.walls(new CylinderGeometry(r + .46, r + .46, 1.8, 44), WALL, [x, h + 1, z]);
        m.add(new CylinderGeometry(r + .62, r + .5, .24, 44), TRIM, [x, h + 1.96, z]);
        m.add(new ConeGeometry(r + .95, up, 44), TILE, [x, h + 2 + up / 2, z]);
        for (let i = 1; i < 9; i++) m.add(new TorusGeometry((r + .95) * (1 - i / 9) + .015, .03, 4, 40), '#5f3226', [x, h + 2 + up * i / 9, z], FLAT);
        m.add(new SphereGeometry(.2, 10, 8), '#b8964e', [x, h + 2 + up, z]); m.add(new CylinderGeometry(.03, .05, 1.5, 6), '#8a7a4a', [x, h + 2.8 + up, z]);
        for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; m.box([.2, .5, .5], [x + Math.sin(a) * (r + .16), h - .82, z + Math.cos(a) * (r + .16)], TRIM, [0, a, 0]); }
        for (const y of levels) for (const a of [-.75, 0, .75]) m.face([x + Math.sin(a) * (r + .06), 0, z + Math.cos(a) * (r + .06)], a).sash(0, y, .82, 1.6, { cols: 2, rows: 4, trim: TRIM, head: 'flat' });
        for (const a of [-1, -.5, 0, .5, 1]) m.face([x + Math.sin(a) * (r + .47), 0, z + Math.cos(a) * (r + .47)], a).sash(0, h + 1, .42, .7, { cols: 1, rows: 2, trim: 'none' });
    };
    m.wall([34, 13, 12], [0, 6.5, -8], WALL);
    m.box([34.3, 1.1, 12.3], [0, .55, -8], '#9a8d78');
    m.cornice(34, 12, 13.3, [0, -8], TRIM, false); m.roof(34, 12, 6.4, [0, 13.3, -8], TILE, 4);
    m.quoins(34, 12, 1.1, 12.6, [0, -8], TRIM);
    const front = m.face([0, 0, -2]);
    for (let i = -5; i <= 5; i++) for (const [y, h] of [[3.1, 2.1], [7.1, 2.3], [10.9, 1.5]] as const) if (i || y > 4) front.sash(i * 2.75, y, 1.2, h, { trim: TRIM, head: y === 7.1 ? 'pediment' : 'flat', panelled: y === 7.1 });
    front.door(0, 2.2, 3, { paint: '#4a3022', trim: TRIM, steps: 2 });
    for (const x of [-11, -4, 6, 12]) { m.box([1.6, 1.9, 1.7], [x, 15.1, -3.6], WALL); m.gable(1.9, 1, 1.8, [x, 16, -3.6], TILE); m.face([x, 0, -2.74]).sash(0, 15.1, .8, 1.1, { cols: 2, rows: 2, trim: 'none' }); }
    for (const x of [-9, 1.4, 9.4]) m.chimney([x, 17.4, -9], 4, '#a5583f', .8, 1.6, 3);
    m.wall([13, 9.2, 9], [23, 4.6, -9], WALL); m.cornice(13, 9, 9.5, [23, -9], TRIM, false); m.roof(13, 9, 5, [23, 9.5, -9], TILE, 0);
    const wing = m.face([23, 0, -4.5]);
    for (const x of [-3.2, 0, 3.2]) for (const y of [3, 6.8]) wing.sash(x, y, 1.1, 1.8, { trim: TRIM });
    tower(-19.4, -5, 4.7, 21, 9, [4, 9, 14, 18.4]); tower(16.6, -2.4, 3.1, 16.4, 7.4, [3.4, 7.4, 12.6]);
    tower(-7.4, -16, 2.6, 22, 7, [19]); tower(7.6, -15.6, 3, 20, 7.6, [17.6]); tower(30.4, -9, 3.5, 13.6, 7.2, [3.2, 7.2, 11.2]);
    return m.done();
}

/** The wall under the terrace, its balusters and the broad stairs down to the garden. */
export function buildTerrace(): Built {
    const m = mason(32), STONE = '#b5a88f';
    for (const s of [-1, 1]) {
        m.wall([27, TERRACE, .7], [s * 16.7, TERRACE / 2, -17], '#b9ab92');
        m.box([27.3, .22, 1], [s * 16.7, TERRACE + .02, -17], STONE); m.box([27.2, .3, .95], [s * 16.7, .15, -16.95], '#8f836e');
        for (let i = 0; i < 6; i++) m.balustrade([s * (3.3 + i * 4.45), -17], [s * (7.75 + i * 4.45), -17], TERRACE + .12, STONE, .95);
        m.wall([.6, TERRACE, 5], [s * 3.3, TERRACE / 2, -14.8], '#b9ab92'); m.box([.8, .2, 5.2], [s * 3.3, TERRACE + .02, -14.8], STONE);
        m.box([1.1, 1.3, 1.1], [s * 3.3, .65, -11.9], STONE); m.box([1.3, .16, 1.3], [s * 3.3, 1.34, -11.9], STONE); m.urn([s * 3.3, 1.4, -11.9], .82, '#c3b69d');
    }
    for (let i = 0; i < 15; i++) m.box([6, .16, .34 * (15 - i)], [0, .08 + i * .16, -17.2 + .17 * (15 - i)], i % 2 ? '#ada08a' : '#b4a790');
    m.box([84, TERRACE, 44], [0, TERRACE / 2 - .06, -39.2], '#a89a7e');
    return m.done();
}

const GREENS = ['#4e6b38', '#5d7a40', '#435f33', '#6d8748'];
const bloom = (colour: string, deep: string, at: Triple, size: number, turn: number): BufferGeometry[] => [
    piece(new IcosahedronGeometry(size, 1), colour, at, [turn, turn * 2, 0], [1, .72, 1]), piece(new IcosahedronGeometry(size * .62, 1), deep, [at[0], at[1] + size * .38, at[2]], [0, turn, 0], [1, .7, 1]),
];
function crown(out: BufferGeometry[], random: () => number, y: number, wide: number, high: number, leaves: number, blooms: number, colour: string, deep: string) {
    const spot = (r: number): Triple => { const a = random() * Math.PI * 2, u = random() * 1.7 - .7, k = Math.sqrt(Math.max(0, 1 - u * u)); return [Math.sin(a) * k * wide * r, y + u * high * r, Math.cos(a) * k * wide * r]; };
    for (let i = 0; i < leaves; i++) out.push(piece(new PlaneGeometry(.1, .075), GREENS[i % 4], spot(.6 + random() * .4), [random() * 3, random() * 6, random() * 3]));
    for (let i = 0; i < blooms; i++) out.push(...bloom(colour, deep, spot(1), .045 + random() * .022, random() * 3));
}
/** A bush of roses, knee to hip high. */
export const buildBush = (colour: string, deep: string, seed: number) => () => {
    const random = mulberry32(seed), out: BufferGeometry[] = [];
    for (let i = 0; i < 7; i++) { const a = i * .9; out.push(piece(pipe(.012, .5, .008, 5), '#5b5a34', [Math.sin(a) * .1, .25, Math.cos(a) * .1], [Math.cos(a) * .4, 0, -Math.sin(a) * .4])); }
    crown(out, random, .48, .36, .3, 110, 13, colour, deep);
    return join(out);
};
/** A rose grafted on a tall stem and tied to its stake. */
export const buildStandard = (colour: string, deep: string, seed: number) => () => {
    const random = mulberry32(seed), out = [piece(pipe(.022, 1.15, .016, 7), '#6a5a3c', [0, .57, 0]), piece(pipe(.014, 1.3, .014, 6), '#8a7550', [.05, .65, 0]), piece(new TorusGeometry(.04, .008, 5, 10), '#c9b98f', [.025, .9, 0], FLAT)];
    crown(out, random, 1.36, .34, .3, 120, 17, colour, deep);
    return join(out);
};
/** The same bush in December: bent together, wrapped in straw and tied. */
export function buildWrapped() {
    const random = mulberry32(77), out = [piece(new CylinderGeometry(.09, .25, .74, 11), '#b79a5c', [0, .37, 0]), piece(new SphereGeometry(.13, 10, 6), '#eef2f7', [.01, .76, 0], [0, 0, 0], [1, .6, 1]), piece(new CylinderGeometry(.42, .5, .06, 14), '#e9eef4', [0, .02, 0])];
    for (const [y, r] of [[.2, .215], [.5, .152]]) out.push(piece(new TorusGeometry(r, .012, 5, 14), '#6b5434', [0, y, 0], FLAT));
    for (let i = 0; i < 46; i++) { const a = random() * 6.3, y = .08 + random() * .6; out.push(piece(new BoxGeometry(.009, .3, .009), i % 2 ? '#cbb071' : '#a18548', [Math.sin(a) * (.255 - y * .21), y, Math.cos(a) * (.255 - y * .21)], [Math.cos(a) * -.2, 0, Math.sin(a) * .2])); }
    return join(out);
}
/** One metre of clipped box edging. */
export function buildEdge() {
    const random = mulberry32(5), out = [piece(new BoxGeometry(1.02, .24, .24), '#405a30', [0, .12, 0])];
    for (let i = 0; i < 60; i++) out.push(piece(new PlaneGeometry(.075, .06), GREENS[i % 4], [random() - .5, .1 + random() * .17, (random() - .5) * .28], [random() * 3, random() * 6, 0]));
    return join(out);
}
/** A yew clipped to a cone. */
export function buildYew() {
    const random = mulberry32(9), out = [piece(new ConeGeometry(.62, 2.5, 16), '#2f4a2c', [0, 1.35, 0])];
    for (let i = 0; i < 420; i++) { const y = random(), a = random() * 6.3, r = .66 * (1 - y); out.push(piece(new PlaneGeometry(.12, .08), i % 3 ? '#38552f' : '#46653a', [Math.sin(a) * r, .1 + y * 2.5, Math.cos(a) * r], [random() * 3, a, random()])); }
    return join(out);
}
/** The basin where the paths meet. */
export const buildBasin = () => join([
    piece(new LatheGeometry([[2.3, 0], [2.3, .42], [2.36, .5], [2.72, .5], [2.8, .42], [2.76, .1], [2.95, 0]].map(([r, y]) => new Vector2(r, y)), 56), '#b9ac93'),
    piece(new LatheGeometry([[0, 0], [.42, 0], [.36, .2], [.14, .4], [.12, .9], [.2, 1], [.78, 1.2], [.84, 1.3], [.7, 1.27], [.1, 1.14], [.08, 1.5], [.2, 1.6], [.05, 1.7], [0, 1.72]].map(([r, y]) => new Vector2(r, y)), 30), '#a99c84'),
]);
/** Greenhouse, sixteen metres long along x: white iron ribs on a brick foot; the panes are a mesh of their own. */
export const HOUSE = { long: 16, deep: 6, eaves: 2.5, ridge: 4.5 };
export function buildGreenhouse() {
    const { long, deep, eaves, ridge } = HOUSE, out: BufferGeometry[] = [], WHITE = '#e6e6dc', slope = Math.hypot(deep / 2, ridge - eaves), lean = Math.atan2(ridge - eaves, deep / 2);
    const bar = (size: Triple, at: Triple, turn?: Triple) => out.push(piece(new BoxGeometry(...size), WHITE, at, turn));
    for (const s of [-1, 1]) {
        out.push(piece(new BoxGeometry(long, .6, .3), '#a5664c', [0, .3, s * deep / 2]), piece(new BoxGeometry(.3, .6, deep), '#a5664c', [s * long / 2, .3, 0]), piece(new BoxGeometry(long + .2, .08, .4), '#c9bda6', [0, .63, s * deep / 2]));
        for (let i = 0; i <= 16; i++) { const x = -long / 2 + i * long / 16, w = i % 4 ? .04 : .1; bar([w, eaves - .6, w], [x, eaves / 2 + .3, s * deep / 2]); bar([w, .05, slope], [x, (eaves + ridge) / 2, s * deep / 4], [s * lean, 0, 0]); }
        for (const y of [1.6, eaves]) bar([long, .07, .08], [0, y, s * deep / 2]);
        bar([long, .05, .05], [0, (eaves + ridge) / 2, s * deep / 4]);
        for (let i = 1; i < 6; i++) { const z = -deep / 2 + i * deep / 6, h = eaves + (ridge - eaves) * (1 - Math.abs(z) / (deep / 2)); bar([.05, h - .6, .05], [s * long / 2, h / 2 + .3, z]); }
        for (const k of [-1, 1]) bar([.08, .08, slope], [s * long / 2, (eaves + ridge) / 2, k * deep / 4], [k * lean, 0, 0]);
        bar([.07, .08, deep], [s * long / 2, eaves, 0]);
    }
    bar([long + .2, .12, .16], [0, ridge, 0]); for (let i = 0; i < 40; i++) bar([.03, .22, .03], [-long / 2 + i * long / 39, ridge + .14, 0]);
    return join(out);
}
/** Staging with pots inside the greenhouse. */
export function buildPots() {
    const random = mulberry32(21), out = [piece(new BoxGeometry(14, .06, .9), '#8a7a60', [0, .82, 0]), ...[-6, -2, 2, 6].map(x => piece(new BoxGeometry(.08, .8, .8), '#7a6a52', [x, .4, 0]))];
    for (let i = 0; i < 24; i++) { const x = -6.6 + i * .57, z = (i % 2 - .5) * .4; out.push(piece(new CylinderGeometry(.11, .08, .2, 10), '#a8603f', [x, .95, z])); for (let k = 0; k < 14; k++) out.push(piece(new PlaneGeometry(.1, .2), GREENS[k % 4], [x + (random() - .5) * .3, 1.12 + random() * .4, z + (random() - .5) * .3], [random(), random() * 6, random()])); }
    return join(out);
}
/** The children's table under the linden: a white cloth, milk, cherries, a schoolbook. */
export function buildTeaTable() {
    const cloth = '#efece2', out = [piece(new BoxGeometry(2.1, .03, 1.1), cloth, [0, .74, 0]), piece(new BoxGeometry(2.12, .24, .015), '#e4e0d4', [0, .63, .55]), piece(new BoxGeometry(2.12, .24, .015), '#dcd8cc', [0, .63, -.55]), ...[-1, 1].flatMap(s => [piece(new BoxGeometry(.015, .24, 1.1), '#e0dcd0', [s * 1.055, .63, 0]), ...[-1, 1].map(k => piece(pipe(.03, .72, .03, 8), '#6a4a30', [s * .9, .36, k * .42]))])];
    out.push(piece(new LatheGeometry([[0, 0], [.07, 0], [.1, .08], [.085, .18], [.055, .24], [.07, .3]].map(([r, y]) => new Vector2(r, y)), 18), '#d9e2ea', [-.1, .755, -.1]), piece(new TorusGeometry(.055, .012, 6, 14, 4), '#d9e2ea', [-.19, .9, -.1]));
    for (const [x, z] of [[-.7, .3], [0, .32], [.7, .3], [-.5, -.32]]) out.push(piece(new CylinderGeometry(.12, .09, .015, 20), '#f7f5ee', [x, .764, z]), piece(new CylinderGeometry(.04, .03, .08, 12), '#f3f1ea', [x + .19, .8, z - .05]));
    out.push(piece(new CylinderGeometry(.17, .1, .08, 18, 1, true), '#a9854e', [.42, .8, -.2]), piece(new BoxGeometry(.2, .03, .27), '#35507a', [-.72, .775, -.08], [0, .4, 0]));
    for (let i = 0; i < 26; i++) out.push(piece(new SphereGeometry(.022, 7, 5), i % 3 ? '#8f1d24' : '#b02c2c', [.42 + Math.sin(i * 2.4) * .1 * (i % 4) / 3, .8 + (i % 3) * .02, -.2 + Math.cos(i * 2.4) * .1 * (i % 4) / 3]));
    return join(out);
}
/** A gardener's barrow with cut roses, and a watering can beside it. */
export function buildBarrow() {
    const random = mulberry32(3), wood = '#7a5c3c', out = [piece(new BoxGeometry(1, .04, .62), wood, [0, .42, 0]), ...[-1, 1].flatMap(s => [piece(new BoxGeometry(1.9, .05, .05), wood, [.2, .38, s * .28]), piece(new BoxGeometry(1, .22, .03), '#8a6b48', [0, .55, s * .31]), piece(new BoxGeometry(.05, .38, .05), wood, [.35, .19, s * .28])]), piece(new BoxGeometry(.03, .22, .62), '#8a6b48', [-.5, .55, 0]), piece(new TorusGeometry(.2, .03, 8, 22), '#4a3a2a', [-.72, .23, 0]), ...[0, .8, 1.6, 2.4].map(a => piece(new BoxGeometry(.38, .03, .02), wood, [-.72, .23, 0], [0, 0, a]))];
    for (let i = 0; i < 60; i++) out.push(piece(new PlaneGeometry(.12, .08), GREENS[i % 4], [(random() - .5) * .9, .5 + random() * .16, (random() - .5) * .56], [random() * 3, random() * 6, 0]));
    out.push(piece(new CylinderGeometry(.13, .14, .3, 16), '#6d7f76', [.4, .15, .62]), piece(pipe(.02, .42, .02, 8), '#6d7f76', [.16, .26, .62], [0, 0, 1]), piece(new CylinderGeometry(.06, .02, .05, 12), '#7d8f86', [-.02, .37, .62], [0, 0, 1]), piece(new TorusGeometry(.12, .012, 6, 14, 3.2), '#6d7f76', [.44, .3, .62]));
    return join(out);
}
/** Sweepings of the season: a snowdrift with a soft back. */
export const buildDrift = () => join([piece(new SphereGeometry(1, 20, 10), '#eaf0f6', [0, 0, 0], [0, 0, 0], [1, .22, .55])]);
/** A brazier of glowing coke, with a kettle on its rim. */
export const buildBrazier = () => join([piece(new CylinderGeometry(.32, .24, .5, 14, 3, true), '#3a3634', [0, .62, 0]), piece(new CylinderGeometry(.29, .29, .1, 14), '#ff8a3a', [0, .8, 0]), ...[0, 2.1, 4.2].map(a => piece(pipe(.018, .7, .018, 6), '#2e2b2a', [Math.sin(a) * .28, .33, Math.cos(a) * .28], [Math.cos(a) * -.2, 0, Math.sin(a) * .2])),
    piece(new CylinderGeometry(.1, .14, .17, 14), '#5c5f60', [.05, .95, 0]), piece(pipe(.018, .16, .025, 8), '#5c5f60', [.2, .97, 0], [0, 0, -.9]), piece(new TorusGeometry(.09, .01, 6, 12, Math.PI), '#2e2b2a', [.05, 1.03, 0])]);
