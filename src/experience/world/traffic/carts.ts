/* What rolls through the streets of the story, in metres, facing +z and standing on y = 0. Wheels are separate, so that they turn. */
import { BoxGeometry, CapsuleGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, wheel, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const turned = (points: [number, number][], sides = 14) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
const ACROSS: Triple = [0, 0, Math.PI / 2], AHEAD: Triple = [Math.PI / 2, 0, 0];
const TYRE = '#1a1a1a', GLASS = '#27343c', STEEL = '#b3b8b8', OAK = '#77593a', DARK = '#4f3a26';
const sides = [-1, 1] as const;

function rod(from: Triple, to: Triple, radius: number, colour: string, n = 7) {
    const way = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    return piece(pipe(radius, way.length(), radius, n).rotateX(Math.PI / 2).lookAt(way), colour, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]);
}

// ─── Wheels, the axle along x ──────────────────────────────────────────────
export const spoked = (radius: number, spokes: number, wood = '#7b5a3c') => () => join(wheel(radius, spokes, wood));
/** A rubber tyre round a pressed or cast rim, with something on it that can be seen to turn. */
export const tyred = (radius: number, wide: number, rim: string, arms = 5) => () => {
    const out: BufferGeometry[] = [piece(new TorusGeometry(radius * .8, radius * .2, 10, 30), TYRE, [0, 0, 0], [0, Math.PI / 2, 0], [1, 1, wide / (radius * .4)]), piece(pipe(radius * .64, wide * .72, radius * .64, 22), '#2a2c2d', [0, 0, 0], ACROSS)];
    for (const s of sides) {
        out.push(piece(new TorusGeometry(radius * .61, radius * .045, 6, 26), rim, [s * wide * .42, 0, 0], [0, Math.PI / 2, 0]), piece(pipe(radius * .17, .03, radius * .13, 12), rim, [s * wide * .44, 0, 0], ACROSS));
        for (let i = 0; i < arms; i++) { const a = i / arms * Math.PI * 2; out.push(box([.02, radius * .58, radius * .15], [s * wide * .41, Math.cos(a) * radius * .34, Math.sin(a) * radius * .34], rim, [a, 0, 0])); }
    }
    return join(out);
};
/** The wire wheel of a bicycle. */
export const wired = (radius: number, colour = '#b9bdbd') => () => {
    const out: BufferGeometry[] = [piece(new TorusGeometry(radius * .95, .021, 7, 34), TYRE, [0, 0, 0], [0, Math.PI / 2, 0]), piece(new TorusGeometry(radius * .9, .009, 5, 34), colour, [0, 0, 0], [0, Math.PI / 2, 0]), piece(pipe(.025, .1, .025, 8), colour, [0, 0, 0], ACROSS)];
    for (let i = 0; i < 9; i++) out.push(piece(pipe(.003, radius * 1.8, .003, 4), colour, [i % 2 ? .012 : -.012, 0, 0], [i / 9 * Math.PI, 0, 0]));
    return join(out);
};

// ─── Carts ─────────────────────────────────────────────────────────────────
type Goods = 'sacks' | 'melons' | 'casks' | 'greens' | 'crates' | 'furniture' | 'cans' | 'boxes' | 'cloth';
/** Goods heaped on a bed of the given size, standing on y = 0. */
function heap(out: BufferGeometry[], goods: Goods, y: number, wide: number, long: number, z: number, seed: number) {
    const rand = mulberry32(seed), spread = () => rand() - .5;
    if (goods === 'sacks') for (let i = 0; i < 9; i++) out.push(piece(new SphereGeometry(.28, 12, 8), ['#b8a47c', '#a8946c', '#c4b28a'][i % 3], [(i % 3 - 1) * wide * .3, y + .15 + (i > 5 ? .3 : 0), z + (Math.floor(i / 3) % 2 - .5) * long * .46], [0, rand() * 3, 0], [1, .66, 1.35]));
    if (goods === 'melons' || goods === 'greens') for (let i = 0; i < 46; i++) {
        const up = Math.floor(i / 20), k = 1 - up * .28;
        out.push(piece(new SphereGeometry(goods === 'melons' ? .13 : .11, 9, 7), goods === 'melons' ? ['#c9a53c', '#8f9b43', '#d8b85c'][i % 3] : ['#6f8f3c', '#8aa24c', '#c9622e', '#d9c9a0'][i % 4], [spread() * wide * .86 * k, y + .1 + up * .16, z + spread() * long * .86 * k], [rand(), rand(), 0], [1, 1, goods === 'melons' ? 1.35 : 1.05]));
    }
    if (goods === 'casks') for (let i = 0; i < 4; i++) {
        const at: Triple = [(i % 2 - .5) * wide * .5, y + .4, z + (Math.floor(i / 2) - .5) * long * .5];
        out.push(piece(turned([[.2, -.4], [.27, -.2], [.29, 0], [.27, .2], [.2, .4], [0, .4]], 16), '#8a6440', at)); for (const h of [-.27, .27]) out.push(piece(new TorusGeometry(.262, .012, 5, 20), '#3a3734', [at[0], at[1] + h, at[2]], AHEAD));
    }
    if (goods === 'crates' || goods === 'boxes') for (let i = 0; i < 7; i++) {
        const s = goods === 'boxes' ? .42 : .5, up = i > 4 ? 1 : 0, at: Triple = [(i % 2 - .5) * wide * .5 + spread() * .06, y + s * .46 + up * s * .92, z + (up ? spread() * .5 : (Math.floor(i / 2) - 1) * long * .31)];
        out.push(box([s, s * .9, s * 1.1], at, goods === 'boxes' ? ['#b48a58', '#a87c4a', '#c09a68'][i % 3] : ['#8d6a45', '#9c7850'][i % 2], [0, spread() * .2, 0]));
        out.push(box([s * 1.02, .03, s * 1.12], [at[0], at[1] + s * .22, at[2]], goods === 'boxes' ? '#d8c49a' : DARK));
    }
    if (goods === 'cans') for (let i = 0; i < 8; i++) out.push(piece(turned([[.17, 0], [.18, .4], [.1, .52], [.1, .62], [.14, .64], [0, .66]], 14), '#a9afb0', [(i % 2 - .5) * wide * .5, y, z + (Math.floor(i / 2) - 1.5) * long * .23]));
    if (goods === 'cloth') for (let i = 0; i < 10; i++) out.push(piece(new CapsuleGeometry(.12, wide * .72, 4, 10), ['#a3372c', '#2f5d6b', '#d2a13e', '#6a3a5c', '#3c6b4b'][i % 5], [0, y + .12 + Math.floor(i / 4) * .2, z + (i % 4 - 1.5) * .27], ACROSS));
    if (goods === 'furniture') {
        out.push(box([wide * .8, .08, .9], [0, y + .75, z - .2], '#8a5d38'), box([wide * .5, .8, .34], [wide * .12, y + .4, z + long * .3], '#6b4427'), piece(new CapsuleGeometry(.2, wide * .6, 4, 12), '#cfc6b0', [0, y + .95, z - .2], ACROSS), piece(new CapsuleGeometry(.19, wide * .6, 4, 12), '#8796a5', [0, y + .2, z - .5], ACROSS));
        for (const s of sides) for (const e of sides) out.push(piece(pipe(.03, .7, .025, 6), '#8a5d38', [s * wide * .34, y + .4, z - .2 + e * .38]));
    }
}

/** The high two-wheeled cart of Central Asia: wheels as tall as a man, so that it can ford the canals. */
export const buildArba = (goods: 'sacks' | 'melons' | 'cloth') => () => {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) out.push(box([1.3, .06, .27], [0, 1.18, -1.05 + i * .3], i % 2 ? OAK : '#6b4e31'));
    for (const s of sides) {
        out.push(rod([s * .52, 1.12, -1.3], [s * .42, 1.02, 3], .05, OAK), box([.05, .05, 2.4], [s * .66, 1.62, 0], OAK));
        for (let i = 0; i < 6; i++) out.push(rod([s * .64, 1.15, -1.1 + i * .43], [s * .67, 1.64, -1.13 + i * .44], .02, DARK));
    }
    out.push(piece(pipe(.06, 2, .06, 10), DARK, [0, 1.02, 0], ACROSS), rod([-.46, 1.04, 2.9], [.46, 1.04, 2.9], .03, DARK));
    heap(out, goods, 1.22, 1.2, 2, -.02, 31);
    return join(out);
};

/** A pack saddle and its load, drawn on the back of a camel or a donkey; `y` is the back of the animal. */
export const buildPack = (tall: number, bale: string, wide: number) => () => {
    const out: BufferGeometry[] = [piece(new CapsuleGeometry(.2, .6, 4, 12), '#8a3b2e', [0, tall + .06, 0], AHEAD, [1.7, 1, .5])];
    for (const s of sides) {
        out.push(piece(new CapsuleGeometry(.24, .5, 5, 14), bale, [s * wide, tall - .26, 0], AHEAD, [.85, 1, 1.25]), piece(new CapsuleGeometry(.17, .5, 4, 12), '#c4b28a', [s * wide * .82, tall + .12, -.02], AHEAD));
        for (const z of [-.24, .24]) out.push(piece(new TorusGeometry(.25, .014, 5, 18), '#4a3524', [s * wide, tall - .26, z], [0, 0, 0], [.88, 1.28, 1]));
        for (let i = 0; i < 6; i++) out.push(box([.03, .13, .03], [s * (wide + .2), tall - .56, -.4 + i * .16], ['#c9622e', '#d2a13e'][i % 2]));
    }
    return join(out);
};

/** A barrow on two wheels that a man pushes ahead of him, holding both shafts. */
export const buildHandcart = (goods: Goods, paint = OAK) => () => {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) out.push(box([.92, .04, .23], [0, .72, -.6 + i * .25], i % 2 ? paint : '#846446'));
    for (const s of sides) {
        out.push(rod([s * .42, .68, .8], [s * .3, .84, -1.62], .028, paint), box([.03, .2, 1.48], [s * .47, .84, .02], paint), rod([s * .4, .7, -.6], [s * .4, .04, -.68], .025, DARK));
    }
    for (const z of [-.72, .76]) out.push(box([.94, .2, .03], [0, .84, z], paint));
    out.push(piece(pipe(.03, 1.12, .03, 8), DARK, [0, .46, .1], ACROSS));
    heap(out, goods, .76, .84, 1.36, .02, 57);
    return join(out);
};

/** A closed coach of the eighteenth century, hung on straps, with a coachman's box. */
export function buildCoach(paint = '#5a2a26', trim = '#c2a050') {
    const out: BufferGeometry[] = [];
    for (const s of sides) {
        out.push(piece(slab([[2.05, .62], [2, .74], [.8, .7], [-1.5, .7], [-1.95, .84], [-1.95, .7], [-1.4, .58], [1.4, .58]], .08, .01), DARK, [s * .42, 0, 0]), rod([s * .5, .72, -1.9], [s * .56, 1.7, -1.72], .035, DARK), rod([s * .56, 1.7, -1.72], [s * .52, .98, -1], .015, '#2a2320'), rod([s * .5, .7, 1.2], [s * .56, 1.6, 1.12], .03, DARK), rod([s * .56, 1.6, 1.12], [s * .52, .98, .72], .015, '#2a2320'));
        out.push(box([.012, .62, .56], [s * .7, 1.78, -.18], GLASS), box([.02, .05, .64], [s * .7, 2.11, -.18], trim), box([.02, .05, .64], [s * .7, 1.45, -.18], trim), box([.02, .72, .04], [s * .7, 1.78, .12], trim), box([.02, .72, .04], [s * .7, 1.78, -.48], trim), box([.012, .5, .3], [s * .7, 1.8, .42], GLASS), box([.012, .5, .3], [s * .7, 1.8, -.8], GLASS), box([.024, .5, .4], [s * .7, 1.2, -.18], '#6f352f'), piece(turned([[0, -.1], [.07, -.08], [.08, .1], [.03, .17], [0, .19]], 10), trim, [s * .74, 1.62, .86]));
    }
    out.push(piece(slab([[.74, 2.24], [.86, 1.5], [.62, .98], [.2, .82], [-.6, .82], [-1.02, .98], [-1.24, 1.5], [-1.12, 2.24]], 1.36, .05), paint), piece(slab([[.9, 2.24], [.7, 2.36], [-.2, 2.42], [-1.08, 2.36], [-1.28, 2.24]], 1.5, .04), '#26201e'));
    out.push(box([1.05, .36, .46], [0, 1.42, 1.5], '#33291f'), piece(new CapsuleGeometry(.1, .8, 3, 10), '#4a2a24', [0, 1.64, 1.5], ACROSS, [1, 1, 1.9]), box([.95, .04, .5], [0, 1.02, 1.92], '#33291f', [-.35, 0, 0]), box([1.1, .3, .42], [0, 1.02, -1.62], '#4a3424'));
    out.push(rod([0, .7, 1.8], [0, .84, 4.4], .04, DARK), rod([-.72, .74, 2.3], [.72, .74, 2.3], .028, DARK));
    return join(out);
}
/** Runners, a low box of furs and a driver's board: a sledge for hire in a Petersburg winter. */
export function buildSledge() {
    const out: BufferGeometry[] = [];
    for (const s of sides) out.push(piece(slab([[1.25, .5], [1.4, .34], [1.18, .06], [-1.3, .02], [-1.3, .08], [1.1, .13], [1.3, .36], [1.18, .46]], .06, .01), '#2a2320', [s * .42, 0, 0]), rod([s * .42, .08, .6], [s * .4, .5, .6], .02, DARK), rod([s * .42, .08, -.7], [s * .4, .5, -.7], .02, DARK), rod([s * .42, .4, 1.2], [s * .44, .98, 3], .03, DARK));
    out.push(piece(slab([[.86, .42], [.94, .7], [.3, .62], [-.3, .62], [-.66, 1.18], [-.98, 1.24], [-1.05, .42]], .98, .05), '#4a2320'), piece(new CapsuleGeometry(.16, .6, 4, 12), '#6b5440', [0, .72, -.36], ACROSS, [1, 1, 1.8]), piece(new CapsuleGeometry(.14, .62, 4, 12), '#7a6148', [0, 1.02, -.66], ACROSS), box([.9, .06, .34], [0, .78, .72], '#33291f'));
    return join(out);
}

// ─── Motors ────────────────────────────────────────────────────────────────
/** The London cab of the thirties: tall, black, the space beside the driver left open for trunks. */
export function buildBlackTaxi() {
    const out: BufferGeometry[] = [], black = '#17191b', trim = '#c3c5bf';
    out.push(piece(slab([[.55, .5], [-1.95, .5], [-2.02, 1.2], [-1.9, 1.98], [-1.7, 2.08], [.5, 2.04], [.62, 1.94], [.66, 1.2]], 1.5, .07), black), piece(slab([[.6, .55], [.64, 1.22], [1.82, 1.14], [1.86, .55]], .86, .08), black), piece(slab([[1.8, .5], [1.84, 1.22], [1.96, 1.2], [1.98, .5]], .62, .05), trim));
    for (let i = -6; i <= 6; i++) out.push(box([.016, .56, .02], [i * .042, .86, 2], '#4a4e4f'));
    for (const s of sides) {
        for (const z of [1.4, -1.35]) out.push(piece(new TorusGeometry(.48, .1, 8, 16, Math.PI), black, [s * .74, .42, z], [0, Math.PI / 2, 0], [1, 1, 1.4]));
        out.push(box([.3, .05, 1.9], [s * .8, .4, .03], '#2a2c2d'), piece(new SphereGeometry(.13, 14, 10), trim, [s * .5, 1.02, 1.78], [0, 0, 0], [1, 1, 1.2]), piece(pipe(.1, .03, .1, 14), '#f0e8cc', [s * .5, 1.02, 1.93], AHEAD));
        for (const [z, w] of [[.24, .52], [-.55, .74], [-1.36, .5]] as const) out.push(box([.02, .5, w], [s * .755, 1.62, z], GLASS));
        for (const z of [-.12, -1]) out.push(box([.022, 1.36, .02], [s * .757, 1.24, z], '#000000'));
        out.push(box([.03, .025, .14], [s * .78, 1.24, -.28], trim), box([.012, .025, 2.4], [s * .76, 1.32, -.7], trim));
    }
    out.push(box([1.24, .5, .03], [0, 1.62, .65], GLASS), box([.8, .3, .03], [0, 1.68, -1.99], GLASS), box([.44, .15, .16], [0, 2.14, .3], '#e3b34c'), box([1.6, .09, .05], [0, .48, 2.15], trim), box([1.6, .09, .05], [0, .48, -2.18], trim), box([.44, .11, .02], [0, .62, -2.06], '#e8e0cc'));
    return join(out);
}

/** A red London double-decker with its open platform at the back and netting pasted over the windows. */
export function buildBus() {
    const out: BufferGeometry[] = [], red = '#a92820', cream = '#e7dcc0', W = 2.28;
    out.push(piece(slab([[2.5, .5], [2.5, 4.05], [2.36, 4.26], [-4, 4.26], [-4.12, 4.05], [-4.12, 2.2], [-3.1, 2.2], [-3.1, .5]], W, .06), red), box([W * .96, .1, 1.1], [0, .5, -3.6], '#4a3a2c'), piece(slab([[2.45, .55], [2.45, 1.7], [3.85, 1.6], [3.9, .55]], 1, .08), red, [-.5, 0, 0]), piece(slab([[2.4, .5], [2.4, 2.2], [3.5, 2.05], [3.7, 1.25], [3.72, .5]], 1.02, .06), red, [.56, 0, 0]), piece(slab([[3.86, .5], [3.88, 1.62], [3.98, 1.6], [4, .5]], .72, .05), STEEL, [-.5, 0, 0]));
    for (const y of [2.2, 4.05]) out.push(piece(slab([[2.53, y], [2.53, y + .13], [-4.14, y + .13], [-4.14, y]], W + .04, .01), cream));
    out.push(piece(slab([[2.4, 4.24], [2.1, 4.36], [-3.7, 4.36], [-4, 4.24]], W - .1, .05), '#8f8f86'));
    for (const s of sides) {
        for (let i = 0; i < 5; i++) out.push(box([.02, .62, .92], [s * (W / 2 + .012), 1.78, 1.9 - i * 1.08], GLASS), box([.024, .5, .8], [s * (W / 2 + .014), 1.78, 1.9 - i * 1.08], '#7d8a7e'), box([.028, .2, .3], [s * (W / 2 + .016), 1.78, 1.9 - i * 1.08], GLASS));
        for (let i = 0; i < 6; i++) out.push(box([.02, .66, .92], [s * (W / 2 + .012), 3.32, 1.94 - i * 1.08], GLASS), box([.024, .54, .8], [s * (W / 2 + .014), 3.32, 1.94 - i * 1.08], '#7d8a7e'), box([.028, .22, .3], [s * (W / 2 + .016), 3.32, 1.94 - i * 1.08], GLASS));
        out.push(box([.02, .5, 4.6], [s * (W / 2 + .012), 2.72, -.6], ['#e9d9a6', '#2f4a63'][s > 0 ? 1 : 0]), box([.024, .2, 3.4], [s * (W / 2 + .016), 2.72, -.6], ['#8c2a22', '#efe6cf'][s > 0 ? 1 : 0]));
        out.push(piece(pipe(.1, .05, .1, 14), '#efe6c8', [s * .92 - (s < 0 ? .1 : 0), .95, 3.78], AHEAD), rod([s * (W / 2 - .08), .55, -4.05], [s * (W / 2 - .08), 2.2, -4.05], .025, cream));
        for (const z of [3.05, -2.2]) out.push(piece(new TorusGeometry(.6, .09, 8, 16, Math.PI), '#17191b', [s * (W / 2 - .08), .5, z], [0, Math.PI / 2, 0], [1, 1, 1.3]));
    }
    out.push(box([.86, .56, .03], [.56, 1.82, 3.62], GLASS, [-.32, 0, 0]), box([W - .3, .62, .03], [0, 3.32, 2.53], GLASS), box([1.3, .3, .04], [0, 2.72, 2.55], '#17191b'), box([1.1, .17, .05], [0, 2.72, 2.56], cream), box([W - .3, .62, .03], [0, 3.32, -4.14], GLASS));
    for (let i = 0; i < 6; i++) out.push(box([.7, .05, .26], [.55, .7 + i * .26, -3.25 - i * .13], '#5d4a36'));
    return join(out);
}

/** A family saloon with a boot. `square` for the seventies and eighties, else the smooth shape of an electric car. */
export const buildCar = (paint: string, square: boolean) => () => {
    const out: BufferGeometry[] = [], trim = square ? '#b9bec0' : '#22262a';
    if (square) out.push(piece(slab([[2.1, .34], [2.12, .74], [1.0, .86], [-1.2, .9], [-2.06, .86], [-2.1, .34]], 1.62, .06), paint), piece(slab([[.96, .84], [.38, 1.36], [-1.0, 1.38], [-1.56, .88]], 1.42, .06), GLASS), piece(slab([[.42, 1.34], [.3, 1.42], [-.94, 1.44], [-1.06, 1.35]], 1.36, .03), paint));
    else out.push(piece(slab([[2.2, .32], [2.28, .56], [2.1, .78], [1.1, .98], [-1.7, 1.02], [-2.2, .92], [-2.24, .4]], 1.78, .1), paint), piece(slab([[1.3, .94], [.5, 1.42], [-.7, 1.48], [-1.96, .98]], 1.5, .1), GLASS), piece(slab([[.2, 1.44], [-.1, 1.5], [-.9, 1.5], [-1.2, 1.4]], 1.2, .02), '#11161a'));
    for (const s of sides) {
        const x = square ? .82 : .9;
        if (square) for (const [z, lean] of [[.68, -.84], [-.24, 0], [-1.26, .78]] as const) out.push(box([.02, .56, .06], [s * .715, 1.12, z], paint, [lean, 0, 0]));
        else out.push(box([.02, .5, .06], [s * .75, 1.22, -.2], '#11161a'));
        out.push(box([.012, .5, .012], [s * x, .64, .5], '#101214'), box([.012, .5, .012], [s * x, .64, -.38], '#101214'), box([.03, .03, .14], [s * (x + .01), .8, -.2], trim), box([.02, .04, square ? 4 : 3], [s * x, .56, 0], trim), box([.14, .1, .08], [s * (x + .1), .98, .62], paint));
        for (const z of [1.32, -1.3]) out.push(piece(pipe(.39, .1, .39, 22), '#0d0e0f', [s * (x - .06), .36, z], ACROSS));
        out.push(box(square ? [.34, .16, .04] : [.42, .05, .06], [s * .56, .64, square ? 2.12 : 2.2], '#f6f1dc', square ? undefined : [0, s * .22, 0]), box(square ? [.36, .14, .04] : [.6, .05, .05], [s * .56, .68, square ? -2.1 : -2.2], '#b3261e'));
    }
    if (square) out.push(box([.76, .16, .03], [0, .64, 2.12], '#3a3f42'), box([1.66, .1, .1], [0, .44, 2.16], trim), box([1.66, .1, .1], [0, .44, -2.14], trim));
    out.push(box([.5, .11, .02], [0, .46, square ? 2.22 : 2.28], '#f1efe6'), box([.5, .11, .02], [0, .6, square ? -2.12 : -2.24], '#f1efe6'));
    return join(out);
};

/** Frame, bar and saddle of a bicycle; with a hot box behind the saddle for whoever brings the dinner. */
export const buildBicycle = (paint: string, hot?: string) => () => {
    const out: BufferGeometry[] = [], a: Triple = [0, .34, -.5], c: Triple = [0, .3, -.06], s: Triple = [0, .84, -.2], h: Triple = [0, .82, .36], f: Triple = [0, .34, .56];
    for (const [p, q] of [[a, c], [c, s], [s, h], [c, h], [a, s]] as const) out.push(rod(p, q, .017, paint));
    out.push(rod(h, [0, 1.02, .3], .015, STEEL), rod(h, f, .016, paint), rod([-.28, 1.04, .22], [.28, 1.04, .22], .013, STEEL), rod(s, [0, .95, -.23], .014, STEEL), piece(new CapsuleGeometry(.05, .14, 3, 9), '#2a2320', [0, .97, -.23], AHEAD, [1.5, 1, .6]), piece(new TorusGeometry(.09, .01, 5, 16), STEEL, [.04, .3, -.06], [0, Math.PI / 2, 0]), rod([-.12, .3, -.06], [.12, .3, -.06], .012, STEEL));
    for (const x of [-.28, .28]) out.push(piece(new CapsuleGeometry(.018, .09, 3, 7), '#1c1c1c', [x, 1.04, .2], ACROSS));
    if (hot) out.push(box([.44, .4, .42], [0, 1.02, -.62], hot), box([.45, .04, .43], [0, 1.2, -.62], '#f4f1e6'), box([.36, .02, .5], [0, .78, -.58], '#30363a'));
    return join(out);
};
/** The light motor scooter that brings meals all over the city. */
export const buildMoped = (paint: string, hot: string) => () => {
    const out: BufferGeometry[] = [];
    out.push(piece(slab([[.42, .3], [.5, .92], [.42, .96], [.3, .38], [-.12, .36], [-.2, .72], [-.86, .78], [-.9, .56], [-.5, .3]], .28, .05), paint), piece(new CapsuleGeometry(.13, .5, 4, 10), '#24211f', [0, .82, -.45], AHEAD, [1, 1, .6]), rod([0, .9, .44], [0, 1.08, .36], .03, '#30363a'), rod([-.32, 1.06, .32], [.32, 1.06, .32], .016, '#30363a'), rod([0, .8, .5], [0, .28, .68], .03, STEEL), piece(pipe(.08, .06, .08, 14), '#f6f1dc', [0, .9, .53], AHEAD), box([.48, .46, .46], [0, 1.12, -.92], hot), box([.49, .04, .47], [0, 1.32, -.92], '#f4f1e6'), box([.4, .03, .5], [0, .87, -.88], '#30363a'), box([.16, .08, .03], [0, .7, -1.02], '#b3261e'));
    for (const s of sides) out.push(piece(new SphereGeometry(.07, 9, 7), '#30363a', [s * .3, 1.24, .38], [0, 0, 0], [1, .7, .3]), rod([s * .28, 1.06, .32], [s * .3, 1.22, .37], .008, '#30363a'));
    return join(out);
};
/** A stand-up electric scooter. */
export const buildKick = (paint: string) => () => join([box([.16, .05, .74], [0, .16, -.06], '#22262a'), rod([0, .14, .34], [0, 1.08, .22], .022, paint), rod([-.24, 1.08, .22], [.24, 1.08, .22], .015, '#22262a'), box([.05, .05, .04], [0, .98, .27], '#f6f1dc'), piece(new TorusGeometry(.13, .02, 5, 10, Math.PI), paint, [0, .13, -.46], [0, Math.PI / 2, 0])]);

/** A knee-high machine on six wheels that carries parcels along the pavement. */
export const buildCourier = (paint: string) => () => join([
    piece(slab([[.34, .2], [.38, .42], [.3, .56], [-.32, .58], [-.38, .5], [-.36, .2]], .5, .05), paint), piece(slab([[.2, .55], [.16, .6], [-.28, .62], [-.3, .56]], .44, .02), '#22262a'), box([.4, .1, .02], [0, .44, .37], '#0d1114', [-.2, 0, 0]), box([.06, .03, .02], [-.1, .45, .385], '#8fe3ff', [-.2, 0, 0]), box([.06, .03, .02], [.1, .45, .385], '#8fe3ff', [-.2, 0, 0]), rod([.2, .56, -.3], [.2, 1.12, -.32], .006, '#30363a'), box([.02, .09, .12], [.2, 1.08, -.38], '#e2572b'),
]);
/** A parcel drone, its load hanging in a net. Rotors are drawn separately. */
export const ROTORS: Triple[] = [[-.5, .1, .5], [.5, .1, .5], [-.5, .1, -.5], [.5, .1, -.5]];
export const buildDrone = (paint: string) => () => join([
    piece(new SphereGeometry(.24, 16, 10), paint, [0, 0, 0], [0, 0, 0], [1, .5, 1.35]), ...ROTORS.flatMap(([x, , z]) => [rod([x * .2, 0, z * .3], [x, .02, z], .022, '#30363a'), piece(pipe(.05, .12, .05, 10), '#30363a', [x, .05, z])]),
    box([.4, .3, .4], [0, -.34, 0], '#b48a58'), box([.41, .05, .41], [0, -.3, 0], '#d8c49a'), box([.1, .04, .02], [0, 0, .32], '#8fe3ff'), ...sides.map(s => rod([s * .17, -.06, 0], [s * .19, -.2, 0], .006, '#30363a')),
]);
export const buildRotor = () => join([box([.52, .008, .05], [0, .03, 0], '#1c2226'), box([.05, .01, .52], [0, .03, 0], '#3a4348'), piece(pipe(.03, .04, .02, 8), '#8d9698', [0, .02, 0])]);

/** A gliding pod for four, as the cities of 2100 have them. */
export const buildGlider = (paint: string) => () => {
    const out: BufferGeometry[] = [piece(slab([[2, .4], [2.2, .7], [1.9, 1.05], [-1.9, 1.05], [-2.2, .75], [-2, .4]], 1.8, .16), paint), piece(slab([[1.95, 1], [1.4, 1.66], [.4, 1.92], [-.8, 1.92], [-1.6, 1.6], [-1.95, 1]], 1.64, .18), '#3d5a68'), box([1.3, .05, .04], [0, .78, 2.17], '#eafcff'), box([1.3, .05, .04], [0, .78, -2.17], '#ff5a3c')];
    for (const s of sides) out.push(box([.03, .06, 3.4], [s * .92, .72, 0], '#8ff0dc'), box([.5, .1, 3], [s * .6, .32, 0], '#1d262b'));
    return join(out);
};

/** A small electric tug that draws bomb trolleys and aircraft over a flight deck. */
export const buildTug = () => join([
    piece(slab([[1.2, .4], [1.24, .86], [.3, .92], [.2, .6], [-.7, .6], [-.78, .98], [-1.2, .96], [-1.22, .4]], 1.2, .05), '#d0a32c'), box([1.1, .1, .4], [0, .72, -.55], '#3a3226'), piece(new TorusGeometry(.18, .015, 6, 18), '#1c1c1c', [0, 1.12, .2], [-.8, 0, 0]), rod([0, .9, .36], [0, 1.1, .22], .016, '#1c1c1c'),
    ...sides.flatMap(s => [piece(pipe(.09, .04, .09, 12), '#efe6c8', [s * .4, .74, 1.26], AHEAD), box([.02, .1, .7], [s * .61, .68, .7], '#1c1c1c')]),
]);
