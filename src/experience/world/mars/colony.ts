/* What the colonists of Olympus Station have built: glass domes, printed houses, greenhouses, rovers, ships and the ice works. In metres, facing +z, unless a radius is given. */
import {
    BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, CircleGeometry, CylinderGeometry, EdgesGeometry, ExtrudeGeometry, Float32BufferAttribute, IcosahedronGeometry, LatheGeometry, Quaternion,
    Shape, SphereGeometry, TorusGeometry, Vector2, Vector3, Color,
} from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { box, hose } from '../helix/fit';
import { fractal } from '../../look/relief';
import { mulberry32 } from '../parts';

const STEEL = '#98a2a8', DARK = '#23282d', SHELL = '#ece8df', OCHRE = '#c8763a', CLAY = '#c98d66', PALE = '#e2c3a2';
const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const lathe = (points: [number, number][], sides = 40) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
const UP = new Vector3(0, 1, 0);

/** A straight bar from one point to another. */
function strut(a: Vector3, b: Vector3, radius: number, colour: string, sides = 6) {
    const way = b.clone().sub(a), long = way.length(), g = new CylinderGeometry(radius, radius, long, sides, 1, true);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(UP, way.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    return piece(g, colour);
}
const beam = (a: Triple, b: Triple, radius: number, colour: string, sides = 6) => strut(new Vector3(...a), new Vector3(...b), radius, colour, sides);

/** The ribs of a geodesic dome, its nodes, the footing and three airlocks. `cells` is how finely it is divided. */
export const buildDomeFrame = (radius: number, cells: number, thick: number) => () => {
    const out: BufferGeometry[] = [], ball = new IcosahedronGeometry(radius, cells), edges = new EdgesGeometry(ball, .01), p = edges.attributes.position, knots = new Set<string>();
    for (let i = 0; i < p.count; i += 2) {
        const a = new Vector3().fromBufferAttribute(p, i), b = new Vector3().fromBufferAttribute(p, i + 1);
        if (a.y <= 0 && b.y <= 0) continue;
        if (a.y < 0) a.lerp(b, -a.y / (b.y - a.y)); else if (b.y < 0) b.lerp(a, -b.y / (a.y - b.y));
        out.push(strut(a, b, thick, '#dfe4e4', 5));
        for (const v of [a, b]) if (v.y > .1) knots.add(v.toArray().map(n => n.toFixed(2)).join());
    }
    for (const k of knots) { const [x, y, z] = k.split(',').map(Number); out.push(piece(new SphereGeometry(thick * 2, 7, 5), '#b7bfc1', [x, y, z])); }
    ball.dispose(); edges.dispose();
    const t = thick * 5;
    out.push(piece(lathe([[radius - t * 1.6, 0], [radius - t * 1.4, t * 2.2], [radius + t * .4, t * 2.6], [radius + t * 1.2, t * 1.8], [radius + t * 2, t * 1.2], [radius + t * 3.4, 0]], 96), CLAY));
    out.push(piece(new TorusGeometry(radius + t * .1, t * .34, 8, 96), '#f0ede4', [0, t * 2.6, 0], AHEAD));
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; out.push(piece(box(t * .5, t * 1.6, t * 2.2, .05), i % 4 ? PALE : OCHRE, [Math.sin(a) * (radius + t * 1.5), t * .8, Math.cos(a) * (radius + t * 1.5)], [-.5, a, 0])); }
    return join(out);
};

/** Points on the plan of a house with round ends. */
function pebble(wide: number, deep: number, round: number) {
    const s = new Shape(), x = wide / 2, z = deep / 2, r = Math.min(round, x, z);
    s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.absarc(x - r, -z + r, r, -Math.PI / 2, 0); s.lineTo(x, z - r); s.absarc(x - r, z - r, r, 0, Math.PI / 2);
    s.lineTo(-x + r, z); s.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -z + r); s.absarc(-x + r, -z + r, r, Math.PI, Math.PI * 1.5);
    return s;
}
const block = (wide: number, deep: number, high: number, round: number) => new ExtrudeGeometry(pebble(wide, deep, round), { depth: high, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2, curveSegments: 7 }).rotateX(-Math.PI / 2);
const LEAVES = ['#4f7a3a', '#6b9447', '#3d6636', '#86a552', '#5c8a4a'];

/** A house printed from Martian soil: rounded storeys set back one above the other, planted terraces, arched windows. `lit` holds only its window panes. */
function house(random: () => number, storeys: number): { solid: BufferGeometry[]; lit: BufferGeometry[] } {
    const solid: BufferGeometry[] = [], lit: BufferGeometry[] = [], wall = ['#e9d3b8', '#d9a981', '#f0e4d0', '#cf9468', '#e6c09c'][Math.floor(random() * 5)], high = 3.1;
    let wide = 8.5 + random() * 2.5, deep = 7;
    for (let k = 0; k < storeys; k++) {
        const y = k * high, back = -(7 - deep) / 2, front = back + deep / 2, side = k % 2 ? 1 : -1;
        solid.push(piece(block(wide, deep, high - .25, 1.9), wall, [0, y + .1, back]), piece(block(wide + .35, deep + .35, .12, 2), '#f6efe2', [0, y + high - .2, back]));
        // the rings the printer leaves
        for (let i = 1; i < 5; i++) solid.push(piece(block(wide + .04, deep + .04, .02, 1.92), '#b98a66', [0, y + i * .55, back]));
        const n = Math.max(2, Math.round(wide / 2.2));
        for (let i = 0; i < n; i++) {
            const x = (i - (n - 1) / 2) * (wide - 3.2) / (n - 1), door = !k && i === (n >> 1), h = door ? 2.1 : 1.35, foot = door ? y + .1 : y + .95;
            const arch = (w: number, tall: number) => { const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, tall - w / 2); s.absarc(0, tall - w / 2, w / 2, 0, Math.PI); s.lineTo(-w / 2, 0); return s; };
            solid.push(piece(new ExtrudeGeometry(arch(1.36, h + .16), { depth: .16, bevelEnabled: false, curveSegments: 8 }), '#fbf5ea', [x, foot - .08, front + .06]));
            (door ? solid : lit).push(piece(new ExtrudeGeometry(arch(1.06, h), { depth: .06, bevelEnabled: false, curveSegments: 8 }), door ? '#3f6f74' : random() < .6 ? '#ffd79a' : '#bfe0e4', [x, foot, front + .19]));
        }
        if (k + 1 < storeys) for (let i = 0; i < 9; i++) solid.push(piece(new SphereGeometry(.42 + random() * .32, 7, 5), LEAVES[Math.floor(random() * 5)], [(i / 8 - .5) * (wide - 1.6), y + high + .22, front - .55 + random() * .3], [0, random() * 6, 0], [1.2, .9 + random() * .5, 1]));
        solid.push(piece(pipe(.05, wide - 1.6, .05, 6), '#f6efe2', [0, y + high + .85, front - .1], ACROSS)); for (let i = 0; i < 6; i++) solid.push(piece(pipe(.035, .9, .035, 5), '#f6efe2', [(i / 5 - .5) * (wide - 1.7), y + high + .42, front - .1]));
        wide *= .8; deep -= 1.7; if (k === storeys - 1) for (let i = 0; i < 7; i++) solid.push(piece(new SphereGeometry(.5 + random() * .4, 7, 5), LEAVES[Math.floor(random() * 5)], [side * (random() - .5) * wide, y + high + .15, back + (random() - .5) * deep], [0, random() * 6, 0], [1.3, .8, 1.1]));
    }
    return { solid, lit };
}

/** The town along the edge of a dome: houses in a ring facing the park, lamps and benches. `open` leaves gaps at the four gates. */
export function buildTown(radius: number, metre: number, seed: number, open = false) {
    const random = mulberry32(seed), solid: BufferGeometry[] = [], lit: BufferGeometry[] = [], ring = radius / metre - 5.4, n = Math.floor(ring * Math.PI * 2 / 10.6);
    for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        // open towards the gates and, behind the square, to the plain
        if (open && [0, Math.PI / 2, Math.PI, Math.PI * 1.5, Math.PI * 2].some((g, k) => Math.abs(a - g) < (k === 2 ? .34 : .2))) continue;
        const room = Math.sqrt(Math.max(1, (radius / metre) ** 2 - (ring + 2) ** 2)), one = house(random, Math.max(1, Math.min(4, Math.floor(room / 3.1) - (random() < .4 ? 1 : 0))));
        for (const [from, to] of [[one.solid, solid], [one.lit, lit]] as const) for (const g of from) to.push(g.rotateY(a + Math.PI).translate(Math.sin(a) * ring, 0, Math.cos(a) * ring));
    }
    const lane = ring - 6, posts = Math.round(lane * .5);
    for (let i = 0; i < posts; i++) {
        const a = i / posts * Math.PI * 2, x = Math.sin(a) * lane, z = Math.cos(a) * lane;
        solid.push(piece(pipe(.06, 3.2, .045, 8), DARK, [x, 1.6, z])); lit.push(piece(new SphereGeometry(.24, 10, 8), '#fff0cc', [x, 3.35, z]));
        if (i % 2) solid.push(piece(box(1.7, .1, .46, .03), '#a9764c', [x * .93, .48, z * .93], [0, a, 0]), piece(box(1.7, .5, .06, .03), '#a9764c', [x * .945, .8, z * .945], [.15, a, 0]), piece(box(.08, .46, .4, .02), DARK, [x * .93 + Math.cos(a) * .7, .24, z * .93 - Math.sin(a) * .7], [0, a, 0]), piece(box(.08, .46, .4, .02), DARK, [x * .93 - Math.cos(a) * .7, .24, z * .93 + Math.sin(a) * .7], [0, a, 0]));
    }
    const scale = (g: BufferGeometry) => g.scale(metre, metre, metre);
    return { solid: scale(join(solid)), lit: scale(join(lit)) };
}

/** A glazed barrel vault over beds of crops under rose-coloured lamps, 14 m long. */
const VAULT = 14, SPAN = 3.4;
export function buildGreenhouse() {
    const out: BufferGeometry[] = [], random = mulberry32(8);
    for (let i = 0; i <= 10; i++) out.push(piece(new TorusGeometry(SPAN, .07, 6, 26, Math.PI), '#e4e8e6', [0, .5, (i / 10 - .5) * VAULT]));
    for (const a of [.35, .8, 1.25, Math.PI / 2, 1.9, 2.35, 2.8]) out.push(piece(pipe(.035, VAULT, .035, 5), '#c4ccca', [Math.cos(a) * SPAN, .5 + Math.sin(a) * SPAN, 0], AHEAD));
    for (const s of [-1, 1]) {
        out.push(piece(box(.5, .7, VAULT + .4, .06), CLAY, [s * SPAN, .35, 0]), piece(box(.7, .12, VAULT + .5, .04), PALE, [s * SPAN, .72, 0]));
        // end walls with a door at the front
        out.push(piece(new CircleGeometry(SPAN - .05, 26, 0, Math.PI), '#d7b491', [0, .5, s * VAULT / 2], [0, s > 0 ? 0 : Math.PI, 0]), piece(box(SPAN * 2, .6, .3, .05), CLAY, [0, .3, s * VAULT / 2]));
    }
    out.push(piece(box(2, 2.7, 1.5, .3), SHELL, [0, 1.35, VAULT / 2 + .7]), piece(box(1.1, 2, .08, .1), '#3f6f74', [0, 1.1, VAULT / 2 + 1.46]), piece(box(1.5, .14, .5, .05), OCHRE, [0, 2.4, VAULT / 2 + 1.6]));
    for (const x of [-2.1, -.7, .7, 2.1]) {
        out.push(piece(box(1, .34, VAULT - 1, .04), '#6b4a36', [x, .5, 0]));
        for (let i = 0; i < 34; i++) out.push(piece(new IcosahedronGeometry(.25 + random() * .17, 0), LEAVES[Math.floor(random() * 5)], [x + (random() - .5) * .5, .85 + random() * .25, (i / 33 - .5) * (VAULT - 1.6)], [random() * 3, random() * 3, 0], [1, 1.1 + random() * .9, 1]));
    }
    return join(out);
}
/** The lamps over the beds. */
export const buildGrowLamps = () => join([-2.1, -.7, .7, 2.1].map(x => piece(box(.3, .06, VAULT - 1.4, .02), '#ff9ad2', [x, 2.7 - Math.abs(x) * .28, 0])));
export const buildVaultGlass = () => new CylinderGeometry(SPAN - .03, SPAN - .03, VAULT, 28, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(0, .5, 0);

const wheel = (x: number, z: number, r = .52, wide = .42): BufferGeometry[] => {
    const out = [piece(new TorusGeometry(r - .13, .15, 10, 24), '#2b2826', [x, r, z], [0, Math.PI / 2, 0], [1, 1, wide / .3]), piece(pipe(r * .55, wide * .8, r * .55, 16), STEEL, [x, r, z], ACROSS), piece(pipe(r * .22, wide * 1.05, r * .2, 10), OCHRE, [x, r, z], ACROSS)];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; out.push(piece(new BoxGeometry(wide * 1.06, .07, .09), '#1d1b1a', [x, r + Math.sin(a) * (r + .015), z + Math.cos(a) * (r + .015)], [-a + Math.PI / 2, 0, 0])); }
    return out;
};
/** A pressurised rover for six: round cabin with a wide windscreen, six sprung wheels, a rack on the roof and a hatch at the back. */
export const buildRover = (coat = SHELL, wheels = true) => () => {
    const out: BufferGeometry[] = [];
    out.push(piece(new CapsuleGeometry(1.12, 2.9, 10, 26), coat, [0, 1.95, -.1], AHEAD, [1.06, 1, .92]), piece(box(2.1, .4, 4.6, .12), '#4d5357', [0, 1.05, 0]), piece(box(2.32, .16, 4.2, .06), OCHRE, [0, 1.42, -.1]));
    // windscreen and its frame, side ports
    out.push(piece(new SphereGeometry(1.03, 26, 14, 0, Math.PI, .55, 1.05), '#16222b', [0, 1.98, 1.42], [0, 0, 0], [1.05, .92, 1.04]), piece(box(.07, .9, .08, .02), coat, [0, 2.12, 2.44], [-.3, 0, 0]));
    for (const s of [-1, 1]) {
        for (const z of [-.95, 0, .85]) out.push(piece(pipe(.27, .08, .27, 20), '#16222b', [s * 1.16, 2.1, z], ACROSS), piece(new TorusGeometry(.29, .045, 8, 22), STEEL, [s * 1.17, 2.1, z], [0, Math.PI / 2, 0]));
        for (const z of [-1.75, 0, 1.75]) { if (wheels) out.push(...wheel(s * 1.42, z)); out.push(hose([[s * .8, 1.05, z * .8], [s * 1.12, .95, z], [s * 1.3, .55, z]], .07, STEEL, 7, 10)); }
        out.push(piece(slab([[2.4, 1.05], [2.4, 1.2], [-2.5, 1.2], [-2.5, 1.05]], .5, .02), coat, [s * 1.42, .12, 0]));
        out.push(piece(pipe(.12, .1, .13, 14), '#fff3cf', [s * .62, 1.28, 2.42], AHEAD), piece(box(.3, .14, .08, .03), '#d2442f', [s * .7, 1.35, -2.36]), piece(box(.5, .42, .9, .06), '#5a6166', [s * .62, 3.12, -.9]));
        out.push(hose([[s * .95, 2.75, -1.6], [s * .98, 3.02, -1.4], [s * .98, 3.02, 1], [s * .85, 2.78, 1.25]], .03, STEEL, 6, 20));
    }
    // the airlock stands out behind the round end of the cabin
    out.push(piece(pipe(.82, .96, .82, 30), coat, [0, 1.98, -2.36], AHEAD), piece(new TorusGeometry(.82, .05, 8, 34), STEEL, [0, 1.98, -2.82]), piece(box(.98, 1.2, .1, .14), '#8f999e', [0, 1.96, -2.86]), piece(box(.8, 1.02, .05, .1), '#a7b0b3', [0, 1.96, -2.92]));
    out.push(piece(pipe(.21, .05, .21, 20), '#16222b', [0, 2.24, -2.94], AHEAD), piece(new TorusGeometry(.22, .03, 7, 22), STEEL, [0, 2.24, -2.96]), piece(new TorusGeometry(.13, .02, 6, 18), DARK, [0, 1.78, -2.99]), piece(box(.24, .03, .02, .005), DARK, [0, 1.78, -2.98]), piece(box(1.1, .06, .5, .02), STEEL, [0, .98, -2.95]));
    out.push(piece(pipe(.02, 1.7, .012, 6), DARK, [.7, 3.8, -.4]), piece(lathe([[0, 0], [.2, .03], [.34, .13], [.36, .13], [.2, -.01], [0, -.04]], 20), SHELL, [-.5, 3.35, .5], [-.7, .3, 0]), piece(pipe(.03, .35, .03, 6), STEEL, [-.5, 3.12, .45]));
    for (let i = 0; i < 6; i++) out.push(piece(box(.9, .035, .1, .01), '#2a3f63', [0, 3.03, -.05 + i * .13]));
    return join(out);
};

/** One of its wheels, turning about its own middle. */
export const buildRoverWheel = () => join(wheel(0, 0)).translate(0, -.52, 0);

/** A ship that lands on its tail: 19 m of steel on four legs, dark tiles down its weather side. */
export const buildLander = (band = OCHRE) => () => {
    const out: BufferGeometry[] = [], hull: [number, number][] = [[0, 2.6], [2.5, 2.7], [2.62, 3.2], [2.62, 12.4], [2.45, 14.2], [2, 16], [1.35, 17.5], [.6, 18.6], [0, 19]];
    out.push(piece(lathe(hull, 48), '#e6e3dc'));
    const tiles = new LatheGeometry(hull.map(([r, y]) => new Vector2(r + .03, y)), 20, Math.PI * .62, Math.PI * .76); out.push(piece(tiles, '#3a3634'));
    for (const y of [3.2, 5.6, 8.1, 10.4, 12.4]) out.push(piece(new TorusGeometry(2.62, .035, 5, 48), '#b9b6b0', [0, y, 0], AHEAD));
    for (const [y, h] of [[11.2, .5], [4.3, .28]]) out.push(piece(pipe(2.66, h, 2.66, 48), band, [0, y, 0]));
    for (let i = 0; i < 5; i++) { const a = -.75 + i * .375; out.push(piece(box(.5, .62, .1, .12), '#1d2b35', [Math.sin(a) * 2.42, 14, Math.cos(a) * 2.42], [-.12, a, 0]), piece(pipe(.2, .1, .2, 16), '#1d2b35', [Math.sin(a) * 2.62, 9.3, Math.cos(a) * 2.62], [Math.PI / 2, 0, 0])); }
    for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), at = (r: number, y: number): Triple => [s * r, y, c * r];
        out.push(beam(at(2.5, 4.4), at(4.5, .35), .17, STEEL, 10), beam(at(2.4, 2.9), at(4.1, 1.05), .1, STEEL, 8), piece(lathe([[0, .32], [.35, .26], [.75, .08], [.8, 0]], 20), '#6e7378', at(4.6, 0)));
        out.push(piece(slab([[-.3, 5.6], [.9, 4.2], [.9, 2.6], [-.3, 2.5]], .16), '#cfcac0', at(2.7, 0), [0, a, 0]));
        out.push(piece(slab([[-.2, 15.2], [.75, 13.9], [.75, 13.2], [-.2, 12.6]], .12), '#3a3634', at(2.35, 0), [0, a + Math.PI / 4, 0]));
    }
    for (const [x, z] of [[0, 0], [1.25, 0], [-1.25, 0], [0, 1.25], [0, -1.25]]) out.push(piece(lathe([[.2, 1.1], [.26, .9], [.42, .5], [.56, 0], [.52, 0], [.38, .5], [.16, 1.05]], 20), '#4a4441', [x, 1.55, z]));
    // the ramp, the hatch and a hoist
    out.push(piece(box(1.5, 2.3, .14, .2), '#59646a', [0, 6.6, 2.62]), piece(box(1.7, .12, 1.6, .03), STEEL, [0, 5.3, 3.3])); for (const s of [-1, 1]) out.push(beam([s * .75, 5.3, 4.05], [s * .75, 0, 6.6], .05, STEEL)); for (let i = 0; i < 15; i++) out.push(piece(box(1.5, .05, .16, .01), '#7d868b', [0, 5.1 - i * .35, 4.15 + i * .17]));
    return join(out);
};

/** A warship of the Federation, 60 m long, seen from below: two hulls on a spine, a ring of tanks and four engines. */
export function buildCruiser() {
    const out: BufferGeometry[] = [piece(slab([[30, 0], [24, 2.4], [6, 3.6], [-22, 3.2], [-26, 1.4], [-26, -1.6], [-20, -3], [10, -2.8], [25, -1.4]], 7, .4), '#cfd3d4')];
    out.push(piece(slab([[20, -2.4], [8, -4.8], [-14, -4.6], [-20, -2.8]], 3.4, .3), '#8f979b'), piece(slab([[2, 3.4], [-1, 7], [-9, 7.2], [-12, 3.2]], 2.6, .2), '#b4babc'), piece(box(3, .5, 2.4, .1), '#1c2832', [0, 6.2, -1.6]));
    for (const s of [-1, 1]) {
        out.push(piece(slab([[8, -.8], [2, .8], [-18, .8], [-22, -.8]], 2.6, .2), '#a7aeb1', [s * 6.4, 0, 0]), piece(pipe(1.5, 14, 1.5, 20), '#d9dbd8', [s * 5.6, -1.4, 10], AHEAD), piece(new SphereGeometry(1.5, 18, 12), '#d9dbd8', [s * 5.6, -1.4, 17]));
        for (const y of [-1.4, 1.6]) out.push(piece(lathe([[.7, 0], [1, -1.4], [1.7, -3.4], [1.5, -3.4], [.6, 0]], 20), '#4d5358', [s * 2.2, y, -26], AHEAD));
        for (let i = 0; i < 6; i++) out.push(piece(box(.12, .5, 1.6, .04), '#2f6f9c', [s * 3.56, 1, 14 - i * 5.4]));
        out.push(piece(pipe(.9, 1, .7, 16), '#7d868b', [s * 1.8, -5.1, 1]), piece(pipe(.16, 5, .16, 8), '#5a6166', [s * 1.8, -5.3, 4], AHEAD));
    }
    for (let i = 0; i < 9; i++) out.push(piece(box(6.6, .18, .5, .05), i % 3 ? '#b9bfc1' : '#7d868b', [0, -2.95, 12 - i * 3.6]));
    return join(out);
}
export const buildCruiserFire = () => join([-1, 1].flatMap(s => [-1.4, 1.6].map(y => piece(new SphereGeometry(1.3, 12, 8), '#8fd0ff', [s * 2.2, y, -29], [0, 0, 0], [1, 1, 1.7]))));

/** A tilted table of solar cells on one mast, 6 by 3.4 m. */
export function buildPanel() {
    const out: BufferGeometry[] = [], turn: Triple = [.52, 0, 0], at = (x: number, y: number, z: number): Triple => [x, 2.1 + y * Math.cos(.52) - z * Math.sin(.52), z * Math.cos(.52) + y * Math.sin(.52)];
    out.push(piece(pipe(.14, 2, .11, 10), STEEL, [0, 1, 0]), piece(pipe(.4, .16, .3, 14), CLAY, [0, .08, 0]), piece(box(6.1, .12, 3.5, .03), '#d9dcda', at(0, 0, 0), turn), piece(pipe(.09, 5, .09, 8), STEEL, at(0, -.14, 0), ACROSS));
    for (let c = 0; c < 8; c++) for (let r = 0; r < 4; r++) out.push(piece(new BoxGeometry(.7, .04, .8), (c + r) % 3 ? '#1f3566' : '#2a4680', at((c - 3.5) * .75, .07, (r - 1.5) * .85), turn));
    return join(out);
}

/** The drill that brings up the ice: a lattice tower over a pit, a cat ladder, a winch house. */
export function buildDerrick() {
    const out: BufferGeometry[] = [], corner = (k: number, y: number): Triple => { const r = 2.2 * (1 - y / 15), a = k * Math.PI / 2 + Math.PI / 4; return [Math.sin(a) * r * 1.41, y, Math.cos(a) * r * 1.41]; };
    for (let k = 0; k < 4; k++) {
        out.push(beam(corner(k, .2), corner(k, 12), .11, OCHRE, 8), piece(box(.8, .3, .8, .05), '#6d5a4c', [corner(k, 0)[0], .15, corner(k, 0)[2]]));
        for (let i = 0; i < 6; i++) { const y = i * 2; out.push(beam(corner(k, y + .2), corner(k + 1, y + 2), .05, '#e0a060'), beam(corner(k + 1, y + .2), corner(k, y + 2), .05, '#e0a060'), beam(corner(k, y + 2), corner(k + 1, y + 2), .06, OCHRE)); }
    }
    out.push(piece(box(1.5, .5, 1.5, .08), '#5a5f63', [0, 12.2, 0]), piece(pipe(.5, .3, .5, 20), DARK, [0, 12.7, 0], ACROSS), piece(pipe(.09, 11.4, .09, 8), '#b9c2c6', [0, 6.2, 0]), piece(pipe(.36, 1.8, .3, 14), DARK, [0, 1.9, 0]), piece(box(1.6, .9, .9, .1), '#d8d3c8', [0, 7.4, 0]));
    // the head of the shaft, rimmed with frost
    out.push(piece(lathe([[.9, .05], [1, .5], [1.35, .5], [1.6, .05]], 28), '#6e7378'), piece(new TorusGeometry(1.5, .28, 7, 26), '#dff1f8', [0, .12, 0], AHEAD));
    out.push(piece(box(3, 2.2, 2.4, .25), SHELL, [-4.3, 1.1, -.4]), piece(box(.95, 1.7, .08, .08), '#3f6f74', [-4.3, .95, .84]), piece(pipe(.7, 1.5, .7, 24), '#7d868b', [-2.5, 1, .4], ACROSS)); out.push(beam([-2.5, 1.6, .4], [0, 12.6, 0], .025, DARK, 5));
    return join(out);
}
/** Sawn blocks of old ice on a sledge. */
export function buildIce() {
    const random = mulberry32(6), out: BufferGeometry[] = [piece(box(3.6, .16, 2.2, .04), '#6d5a4c', [0, .34, 0])]; for (const s of [-1, 1]) out.push(piece(slab([[2.2, .5], [1.9, .1], [-2, .1], [-2, .24], [1.8, .24], [2.1, .55]], .14), STEEL, [s * .8, 0, 0], [0, Math.PI / 2, 0]));
    for (let l = 0; l < 3; l++) for (let i = 0; i < 4 - l; i++) for (const z of l < 2 ? [-.52, .52] : [0]) out.push(piece(box(.82, .72, .94, .09), ['#c5e8f4', '#aedbee', '#d8f0f7', '#9bcfe6'][Math.floor(random() * 4)], [(i - (3 - l) / 2) * .86, .8 + l * .74, z], [0, (random() - .5) * .12, 0]));
    return join(out);
}
/** A standing tank for melted water, with a ladder and a gauge. */
export function buildWaterTank() {
    const out: BufferGeometry[] = [piece(lathe([[0, .5], [1.5, .55], [1.6, .8], [1.6, 4.6], [1.45, 5], [.8, 5.35], [0, 5.45]], 32), SHELL), piece(pipe(.4, .3, .4, 16), OCHRE, [0, 5.55, 0])];
    for (const y of [1.2, 2.6, 4]) out.push(piece(new TorusGeometry(1.62, .05, 6, 36), '#b9b6b0', [0, y, 0], AHEAD)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; out.push(piece(pipe(.09, .8, .09, 8), STEEL, [Math.sin(a) * 1.35, .4, Math.cos(a) * 1.35])); }
    for (const s of [-1, 1]) out.push(piece(pipe(.03, 5.2, .03, 6), STEEL, [s * .2, 2.7, 1.72])); for (let i = 0; i < 14; i++) out.push(piece(pipe(.02, .4, .02, 5), STEEL, [0, .4 + i * .36, 1.72], ACROSS));
    out.push(piece(box(.4, 3.2, .05, .02), '#3f94bb', [.9, 2.7, 1.36], [0, .58, 0])); return join(out);
}
/** A big dish on a turning mount. */
export function buildDish() {
    const bowl: [number, number][] = Array.from({ length: 9 }, (_, i) => [i / 8 * 3.2, (i / 8) ** 2 * .95]);
    const out: BufferGeometry[] = [piece(new LatheGeometry([...bowl, ...[...bowl].reverse().map(([r, y]): [number, number] => [r, y - .1])].map(([r, y]) => new Vector2(r, y)), 48), '#efebe2', [0, 0, 0], [1, 0, 0])];
    const tip: Triple = [0, 2.3 * Math.cos(1), 2.3 * Math.sin(1)];
    for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2, r = 2.7, y = .7, z = Math.cos(a) * r; out.push(beam([Math.sin(a) * r, y * Math.cos(1) - z * Math.sin(1), z * Math.cos(1) + y * Math.sin(1)], tip, .04, STEEL)); }
    out.push(piece(pipe(.22, .5, .3, 14), OCHRE, tip, [1, 0, 0]), piece(box(1, .9, .8, .1), '#5a5f63', [0, -.35, -.35]));
    return join(out);
}
export const buildDishFoot = () => join([piece(pipe(1, .5, .8, 24), CLAY, [0, .25, 0]), piece(pipe(.42, 3.2, .3, 16), SHELL, [0, 2, 0]), piece(pipe(.55, .3, .55, 20), OCHRE, [0, 3.6, 0]), piece(box(1.1, 1.3, .7, .1), '#d8d3c8', [0, .9, .7])]);

/** A loaf-shaped cargo pod with ribs and a round door. */
export const buildPod = (coat: string) => () => {
    const out: BufferGeometry[] = [piece(new CapsuleGeometry(1.15, 2.6, 8, 22), coat, [0, 1.35, 0], AHEAD), piece(box(1.8, .3, 3.4, .08), '#5a5148', [0, .25, 0])];
    for (const z of [-1.2, -.4, .4, 1.2]) out.push(piece(new TorusGeometry(1.17, .06, 6, 28), STEEL, [0, 1.35, z]));
    out.push(piece(pipe(.66, .12, .66, 26), '#d9dcda', [0, 1.35, 2.38], AHEAD), piece(new TorusGeometry(.42, .04, 6, 20), DARK, [0, 1.35, 2.47])); return join(out);
};
/** A light at the edge of the road. */
export const buildBollard = () => join([piece(lathe([[.24, 0], [.2, .1], [.11, .2], [.1, .82], [.17, .9], [.17, .94], [0, .94]], 14), '#5a5148')]);
export const buildBollardLight = () => join([piece(lathe([[0, 0], [.13, .02], [.14, .2], [.08, .3], [0, .32]], 14), '#ffe9c0', [0, .92, 0])]);

/** A tunnel between two domes, along x, with ribs and portholes. */
export const buildTunnel = (long: number) => () => {
    const out: BufferGeometry[] = [piece(pipe(1.5, long, 1.5, 22), SHELL, [0, 1.35, 0], ACROSS), piece(box(long, .7, 2.8, .1), CLAY, [0, .3, 0])], n = Math.round(long / 1.9);
    for (let i = 0; i <= n; i++) { const x = (i / n - .5) * long; out.push(piece(new TorusGeometry(1.53, .08, 6, 26), i % 3 ? '#b9b6b0' : OCHRE, [x, 1.35, 0], [0, Math.PI / 2, 0])); if (i < n) for (const s of [-1, 1]) out.push(piece(pipe(.3, .1, .3, 18), '#ffdba0', [x + long / n / 2, 1.75, s * 1.44], [Math.PI / 2 - s * .28, 0, 0])); }
    return join(out);
};

/** Boulders of broken lava. */
export const buildRock = (seed: number) => () => {
    const g = new IcosahedronGeometry(1, 3), p = g.attributes.position, relief = fractal(64, 4, 4, seed, .55), tint = new Color(), paint = new Float32Array(p.count * 3);
    const roll = (a: number, b: number) => relief[(((b * 9 + 40) | 0) & 63) * 64 + (((a * 9 + 20) | 0) & 63)];
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .7 + roll(x + z * .6, y - z * .4) * .65;
        p.setXYZ(i, x * k * 1.15, Math.max(y * k * .8, -.35), z * k);
        tint.set('#7c4631').lerp(new Color('#c58a62'), Math.max(0, y) * .7 + roll(z, x) * .25).toArray(paint, i * 3);
    }
    g.setAttribute('color', new BufferAttribute(paint, 3)); g.computeVertexNormals(); return g;
};

/** The country round the station: mesas of layered rock with aprons of rubble, and beyond them the flank of Olympus Mons. */
export function buildMesaRing(inner = 165, outer = 760) {
    const steps = 420, rings = 46, at: number[] = [], paint: number[] = [], index: number[] = [], relief = fractal(256, 4, 6, 2150, .5), tint = new Color();
    const bands = ['#8a4a33', '#a9603f', '#74402f', '#bd7850', '#8f5038', '#c98a60', '#7d4633'].map(c => new Color(c)), sand = new Color('#b87449'), dust = new Color('#c98f68');
    const sample = (u: number, v: number) => { const x = ((u % 1 + 1) % 1) * 256, y = ((v % 1 + 1) % 1) * 256, i = x | 0, j = y | 0, s = x - i, t = y - j, k = (a: number, b: number) => relief[(b & 255) * 256 + (a & 255)]; return (k(i, j) * (1 - s) + k(i + 1, j) * s) * (1 - t) + (k(i, j + 1) * (1 - s) + k(i + 1, j + 1) * s) * t; };
    const step = (v: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const height = (x: number, z: number, r: number) => {
        const n = sample(x / 620 + .13, z / 620 + .4) + (sample(x / 130, z / 130) - .5) * .22 + (sample(x / 40, z / 40) - .5) * .06, rise = step(r, inner, inner + 110);
        const low = step(n, .47, .5), mid = step(n, .555, .575), top = step(n, .63, .645);
        return rise * (low * 13 + mid * 17 + top * 20 + (sample(x / 60, z / 60) - .5) * 5 + Math.max(0, n - .38) * 26) + step(r, 420, outer) * 34 - .4;
    };
    for (let i = 0; i <= rings; i++) for (let k = 0; k <= steps; k++) {
        const a = k / steps * Math.PI * 2, r = inner + (i / rings) ** 1.5 * (outer - inner), x = Math.cos(a) * r, z = Math.sin(a) * r, y = height(x, z, r);
        const slope = Math.max(Math.abs(height(x + 2, z, r) - y), Math.abs(height(x, z + 2, r) - y)) / 2;
        at.push(x, y, z);
        const layer = (y * .42 + sample(x / 90, z / 90) * 3) % 7, lay = ((layer | 0) + 7) % 7;
        tint.copy(bands[lay]).lerp(bands[(lay + 1) % 7], layer - (layer | 0)).lerp(y > 3 ? dust : sand, 1 - step(slope, .25, .8)).multiplyScalar(.86 + sample(x / 25, z / 25) * .28).toArray(paint, paint.length);
        if (i && k < steps) { const p = i * (steps + 1) + k, q = p - steps - 1; index.push(q, q + 1, p, q + 1, p + 1, p); }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(at, 3)); g.setAttribute('color', new Float32BufferAttribute(paint, 3)); g.setIndex(index); g.computeVertexNormals(); return g;
}

/** Phobos: a battered lump with one huge crater. */
export function buildMoon() {
    const g = new IcosahedronGeometry(1, 14), p = g.attributes.position, random = mulberry32(77), paint = new Float32Array(p.count * 3), v = new Vector3(), tint = new Color();
    const pits = Array.from({ length: 46 }, (_, i) => ({ at: new Vector3(random() - .5, random() - .5, random() - .2).normalize(), wide: i ? .08 + random() * .2 : .46 }));
    pits[0].at.set(.55, .1, .83).normalize();
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).normalize(); let k = 1, shade = .62;
        for (const { at, wide } of pits) { const d = v.distanceTo(at) / wide; if (d < 1.25) { k += wide * (d < 1 ? -.32 * (1 - d * d) : .1 * (1 - (d - 1) / .25)); shade += d < 1 ? -.07 : .06; } }
        tint.setRGB(shade, shade * .93, shade * .86).toArray(paint, i * 3); p.setXYZ(i, v.x * k * 1.28, v.y * k * .92, v.z * k);
    }
    g.setAttribute('color', new BufferAttribute(paint, 3)); g.computeVertexNormals(); return g;
}

/** One coil of the launching rail and the two rails between it and the next, 9 m along z. */
export function buildRailBay() {
    const out: BufferGeometry[] = [piece(new TorusGeometry(2.1, .3, 10, 34), '#c4c9c8', [0, 1.5, 0]), piece(new TorusGeometry(2.1, .12, 8, 34), '#a9793f', [0, 1.5, .34]), piece(new TorusGeometry(2.1, .12, 8, 34), '#a9793f', [0, 1.5, -.34])];
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; out.push(piece(box(.5, .34, .9, .06), i % 2 ? '#5a5f63' : OCHRE, [Math.cos(a) * 2.45, 1.5 + Math.sin(a) * 2.45, 0], [0, 0, a])); }
    out.push(piece(box(2.9, .34, 9, .05), '#5a5f63', [0, -.75, 0])); for (const s of [-1, 1]) { out.push(piece(box(.24, .3, 9, .04), '#c9cfcf', [s * .8, -.45, 0]), hose([[s * 1.3, -.5, -4.5], [s * 1.6, -.9, 0], [s * 1.3, -.5, 4.5]], .09, DARK, 6, 14)); for (let i = 0; i < 6; i++) out.push(beam([s * 1.35, -.9, -4.5 + i * 1.5], [s * 1.1, -2.1, -3.75 + i * 1.5], .06, STEEL), beam([s * 1.1, -2.1, -3.75 + i * 1.5], [s * 1.35, -.9, -3 + i * 1.5], .06, STEEL)); out.push(piece(pipe(.09, 9, .09, 7), STEEL, [s * 1.1, -2.1, 0], AHEAD)); }
    return join(out);
}
/** A trestle of this height under the rail. */
export const buildTrestle = (high: number) => () => {
    const out: BufferGeometry[] = [], n = Math.max(1, Math.round(high / 4));
    for (const s of [-1, 1]) { out.push(beam([s * (1.2 + high * .11), 0, 0], [s * 1.1, high, 0], .16, STEEL, 8), piece(box(1.3, .5, 1.3, .08), CLAY, [s * (1.2 + high * .11), .2, 0])); }
    for (let i = 0; i < n; i++) { const w = (y: number) => 1.2 + high * .11 * (1 - y / high), a = i / n * high, b = (i + 1) / n * high; out.push(beam([-w(a), a, 0], [w(b), b, 0], .07, '#b9b6b0'), beam([w(a), a, 0], [-w(b), b, 0], .07, '#b9b6b0'), beam([-w(b), b, 0], [w(b), b, 0], .08, STEEL)); }
    return join(out);
};
