/* A hill below Kohak, outside Samarkand, spring 1405: here the eleven-year-old Ulugh Beg has a circle and a meridian laid out. In metres; the city lies to the south, at -z. */
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const box = (size: Triple, at: Triple, colour: string, turn: Triple = [0, 0, 0]) => piece(new BoxGeometry(...size), colour, at, turn), HALF = Math.PI / 2;
/** The arc: forty metres in radius, lowest under the southern end of the cut. */
export const ARC = { radius: 40, south: -20, north: 6.45, wide: 2.3, high: 30 };
export const RING = { x: 0, z: -7, r: 23 };
/** How deep the finished cut is at a place on the line. */
export const depth = (z: number) => Math.max(0, Math.sqrt(Math.max(0, ARC.radius ** 2 - (z - ARC.south) ** 2)) - ARC.high);

const paintAll = (g: BufferGeometry, fn: (x: number, y: number, z: number, c: Color) => void) => { const p = g.attributes.position, out = new Float32Array(p.count * 3), c = new Color(); for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), c); c.toArray(out, i * 3); } return g.setAttribute('color', new BufferAttribute(out, 3)); };
const DRY = new Color('#b7a272'), EARTH = new Color('#a98a5e');
/** Where feet, barrows and lime have worn the young grass off the top: along the cut, round the plumb line, the tent and the cauldron. 1 is bare earth. */
const worn = (x: number, z: number) => {
    const near = (cx: number, cz: number, r: number) => Math.max(0, 1 - Math.hypot(x - cx, z - cz) / r), side = Math.max(0, 1 - Math.max(0, Math.abs(x) - 1.3) / 3.4) * (z < 9 && z > -24 ? 1 : 0), track = Math.max(0, 1 - Math.abs(z + 11 + (x - 3) * .32) / 1.7) * (x > 0 ? 1 : 0), circle = Math.max(0, 1 - Math.abs(Math.hypot(x - RING.x, z - RING.z) - RING.r) / 1.5) * .7;
    return Math.min(1, Math.max(side, near(0, 8.2, 5) * 1.6, near(11, 5, 6) * 1.5, near(-10.4, 5.2, 4.4) * 1.7, track, circle) * 1.35);
};
const LUSH = new Color('#6f8440'), FRESH = new Color('#8a9a4c');
const ramble = (x: number, z: number) => .5 + .5 * Math.sin(x * .31 + Math.sin(z * .23) * 1.7) * Math.sin(z * .27 + Math.sin(x * .19) * 1.4);
/** The flat top, with a slot in it where the arc goes down: spring grass, and earth where people work. */
export function buildTop() {
    const w = ARC.wide / 2, south = ARC.south - 1.4, line = (stops: number[]) => { const out: number[] = []; for (let v = -34; v < 34.01; v += .85) out.push(v); return [...out, ...stops].sort((m, n) => m - n).filter((v, i, all) => !i || v - all[i - 1] > 1e-4); };
    const xs = line([-w, w]), zs = line([south, ARC.north]), at: number[] = [], uv: number[] = [], index: number[] = [], wide = xs.length;
    for (const z of zs) for (const x of xs) { const far = Math.hypot(x, z), k = far > 34 ? 34 / far : 1; at.push(x * k, 0, z * k); uv.push(x * k / 7, z * k / 7); }
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < wide - 1; i++) {
        const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2; if (Math.abs(x) < w && z > south && z < ARC.north || Math.hypot(x, z) > 34.7) continue;
        const a = j * wide + i, b = a + wide; index.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(index); g.computeVertexNormals();
    return paintAll(g, (x, _y, z, c) => c.copy(LUSH).lerp(FRESH, ramble(x, z)).lerp(EARTH, Math.min(1, Math.max(0, worn(x, z) * 1.25 - .12 - ramble(z, x) * .18))));
}
/** The slopes of the hill and the plain below it. */
export function buildSlopes() {
    const g = new LatheGeometry([[34, 0], [38, -.5], [46, -2.6], [60, -7.4], [78, -12.6], [104, -16.2], [150, -17], [460, -17.4]].map(([r, y]) => new Vector2(r, y)), 84), uv = g.attributes.uv, p = g.attributes.position, r = mulberry32(3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), far = Math.hypot(x, z), a = Math.atan2(z, x); if (far > 40 && far < 140) p.setY(i, p.getY(i) + (Math.sin(a * 5) + Math.sin(a * 9 + 1)) * .7); uv.setXY(i, x / 7, z / 7); }
    g.computeVertexNormals(); return paintAll(g, (_x, y, _z, c) => c.copy(FRESH).lerp(LUSH, Math.min(1, r() * .5 + Math.max(0, -y) / 30)).lerp(DRY, r() * .22));
}
/** The cut itself: walls of loess, steps beside the arc and, once finished, two bands of marble with a mark for every degree. `share` is how much of it has been dug. */
export function buildCut(share: number, marble: boolean) {
    const out: BufferGeometry[] = [], w = ARC.wide / 2, step = .42, layers = ['#b1905f', '#a5834f', '#977446', '#86663f'];
    for (let z = ARC.south - 1.2; z < ARC.north; z += step) {
        const d = Math.max(.28, depth(Math.max(ARC.south, z + step / 2)) * share) + (marble ? .0 : Math.sin(z * 3) * .06), n = Math.ceil(d / 1.5);
        for (const s of [-1, 1]) for (let k = 0; k < n; k++) { const h = Math.min(1.5, d - k * 1.5); out.push(box([.3, h, step * 1.02], [s * (w + .14), -k * 1.5 - h / 2, z + step / 2], layers[Math.min(3, k)])); }
        out.push(box([ARC.wide, .3, step * 1.04], [0, -d - .15, z + step / 2], '#927146'));
        if (marble) for (const s of [-1, 1]) out.push(box([.52, .5, step * 1.06], [s * .72, -d + .2, z + step / 2], '#e9e3d4', [0, 0, 0]));
    }
    out.push(box([ARC.wide, Math.max(.3, depth(ARC.south) * share), .3], [0, -depth(ARC.south) * share / 2, ARC.south - 1.3], '#a5834f'));
    if (marble) for (let a = 0; a <= 41; a += 1) { const t = a * Math.PI / 180, z = ARC.south + Math.sin(t) * ARC.radius, y = ARC.high - Math.cos(t) * ARC.radius + .47; if (z < ARC.north - .3) for (const s of [-1, 1]) out.push(box([a % 5 ? .3 : .5, .02, .035], [s * .72, Math.min(-.02, y), z], a % 5 ? '#b08a3c' : '#2a6c92', [-t, 0, 0])); }
    return join(out);
}
/** Lime on the ground, stakes and strings: the plan of the house, drawn at its real size. */
export function buildPlan() {
    const out: BufferGeometry[] = [], lime = '#f2ede0'; for (const [r, w] of [[RING.r, .2], [RING.r - 8, .12]]) out.push(piece(new TorusGeometry(r, w / 2, 4, 150), lime, [RING.x, .012, RING.z], [HALF, 0, 0], [1, 1, .16]));
    for (const [x, z, wide, long] of [[0, 10.6, .16, 8], [0, -26.4, .16, 9.6], [-14.2, RING.z, 26, .14], [14.2, RING.z, 26, .14]] as const) out.push(box([wide, .02, long], [x, .016, z], lime));
    for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283, x = RING.x + Math.sin(a) * (RING.r + .4), z = RING.z + Math.cos(a) * (RING.r + .4), b = (i + 1) / 32 * 6.283, u = RING.x + Math.sin(b) * (RING.r + .4), v = RING.z + Math.cos(b) * (RING.r + .4), long = Math.hypot(u - x, v - z); out.push(piece(pipe(.03, .75, .02, 6), '#7a5a3a', [x, .36, z])); out.push(piece(pipe(.007, long, .007, 5), '#d8c8a0', [(x + u) / 2, .66, (z + v) / 2], [HALF, 0, Math.atan2(u - x, v - z)].map((n, k) => k === 2 ? -n : n) as Triple)); }
    return join(out);
}
/** The first courses of the round wall; `high` metres of it stand on `share` of the circle. */
export function buildRing(high: number, share: number, from = .5) {
    const out: BufferGeometry[] = [], n = 120, brick = ['#c79a62', '#bd8f58', '#d0a56e']; for (let i = 0; i < n * share; i++) { const a = from + i / n * 6.283, edge = Math.min(i, n * share - i), h = Math.min(high, .25 + edge * .22); out.push(piece(new BoxGeometry(1.24, h, 1.1), brick[i % 3], [RING.x + Math.sin(a) * RING.r, h / 2, RING.z + Math.cos(a) * RING.r], [0, a, 0])); if (h > 1.9 && i % 4 === 1) out.push(piece(new BoxGeometry(.9, 1.3, .06), '#2f8f9f', [RING.x + Math.sin(a) * (RING.r + .56), 1.15, RING.z + Math.cos(a) * (RING.r + .56)], [0, a, 0])); if (i % 2) out.push(piece(new BoxGeometry(1.26, .02, 1.12), '#e6d9bd', [RING.x + Math.sin(a) * RING.r, h * .52, RING.z + Math.cos(a) * RING.r], [0, a, 0])); } return join(out);
}
/** Three poles over the line, a string and a bob of brass that finds the middle of the earth. */
export function buildPlumb() { const out: BufferGeometry[] = [], top: Triple = [0, 4.4, 0]; for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5, x = Math.sin(a) * 1.7, z = Math.cos(a) * 1.7; out.push(piece(pipe(.045, 4.72, .035, 8), '#7d5b39', [x / 2, 2.2, z / 2], [Math.atan2(-z, 4.4), 0, Math.atan2(x, 4.4)])); } out.push(piece(pipe(.008, 3.6, .008, 5), '#efe6cf', [0, top[1] - 1.8, 0]), piece(new CylinderGeometry(.075, .005, .26, 14), '#c59a3f', [0, .68, 0]), piece(new SphereGeometry(.05, 12, 8), '#c59a3f', [0, .82, 0]), piece(pipe(.12, .16, .12, 9), '#5e4228', top)); return join(out); }
/** A slab of the arc with its degree lines. */
export const buildSlab = () => join([box([.52, .12, .7], [0, .06, 0], '#eae4d6'), ...[-.33, 0, .33].map((z, i) => box([.44, .006, .012], [0, .122, z], i === 1 ? '#2a6c92' : '#9b7a3a')), box([.012, .006, .68], [0, .122, 0], '#9b7a3a')]);
/** The great cauldron in which the sumalak is stirred all night, on its hearth of clay. */
export function buildCauldron() { const pot = new LatheGeometry([[0, 0], [.42, .05], [.7, .26], [.82, .54], [.88, .58], [.8, .54], [.66, .28], [.4, .1], [0, .06]].map(([r, y]) => new Vector2(r, y)), 32), out = [piece(pot, '#2d2b2a', [0, .42, 0]), piece(new CylinderGeometry(.74, .74, .02, 30), '#6b3a22', [0, .86, 0]), piece(pipe(.022, 1.5, .022, 7), '#a47a4c', [.3, 1.36, .1], [.2, 0, -.5]), box([.3, .04, .16], [.02, .84, .05], '#a47a4c', [0, .4, 0])]; for (let i = 0; i < 12; i++) { if (i === 0) continue; const a = i / 12 * 6.283; out.push(piece(new BoxGeometry(.5, .46, .34), i % 2 ? '#a77f52' : '#9b744a', [Math.sin(a) * .92, .22, Math.cos(a) * .92], [0, a, 0])); } return join(out); }
/** Wild tulips of the hills. */
export function buildTulip() { const out: BufferGeometry[] = []; const r = mulberry32(9); for (let i = 0; i < 5; i++) { const x = (r() - .5) * .5, z = (r() - .5) * .5, h = .2 + r() * .12; out.push(piece(pipe(.008, h, .008, 4), '#6a8a48', [x, h / 2, z]), piece(new SphereGeometry(.045, 7, 6), i % 4 ? '#d2302a' : '#e0a52c', [x, h + .03, z], [0, 0, 0], [.8, 1.35, .8]), box([.02, h * .8, .05], [x + .03, h * .38, z], '#7c9a55', [0, r() * 3, .3])); } return join(out); }
/** A carpet with the instruments: astrolabe, compasses, a long ruler and books. */
export function buildInstruments() { const out: BufferGeometry[] = [box([3, .02, 2], [0, .02, 0], '#7f2a28'), box([2.7, .01, 1.7], [0, .035, 0], '#27456b'), box([2.4, .01, 1.4], [0, .042, 0], '#9a3b30'), box([1.1, .3, .6], [-.3, .2, -.2], '#7a5333'), piece(new CylinderGeometry(.19, .19, .025, 28), '#c59a3f', [-.5, .37, -.2]), piece(new TorusGeometry(.17, .012, 6, 28), '#8f6a24', [-.5, .39, -.2], [HALF, 0, 0]), box([.3, .008, .02], [-.5, .395, -.2], '#8f6a24', [0, .6, 0]), box([1.7, .03, .06], [.3, .06, .62], '#b88a54', [0, .1, 0])]; for (const [x, z, t, c] of [[.95, -.3, .3, '#5e2a22'], [1.0, -.28, .1, '#2c4a3a'], [.1, -.15, -.2, '#6b4a24']] as const) out.push(box([.34, .07, .24], [x, x > .5 ? .08 + (t < .2 ? .07 : 0) : .385, z], c, [0, t, 0]), box([.31, .05, .22], [x + .01, x > .5 ? .08 + (t < .2 ? .07 : 0) : .385, z], '#e9dfc4', [0, t, 0])); return join(out); }
