/* Vehicles, missiles and field works of the Cold War scenes, in metres and facing +z. */
import {
    BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3,
} from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const RUBBER = '#1b1b1a', IRON = '#2f322e', GLASS = '#26333a', STEEL = '#9aa09c';
const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
const ACROSS: Triple = [0, 0, Math.PI / 2], AHEAD: Triple = [Math.PI / 2, 0, 0];

/** A straight bar between two points. */
function rod(from: Triple, to: Triple, radius: number, colour: string, sides = 6) {
    const way = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const g = pipe(radius, way.length(), radius, sides).rotateX(Math.PI / 2).lookAt(way);
    return piece(g, colour, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]);
}

function tyre(out: BufferGeometry[], x: number, z: number, radius: number, hub: string, wide = .22) {
    const side = Math.sign(x) || 1;
    out.push(piece(new TorusGeometry(radius * .74, radius * .27, 9, 24), RUBBER, [x, radius, z], [0, Math.PI / 2, 0], [1, 1, wide / (radius * .54)]));
    out.push(piece(pipe(radius * .52, wide * .7, radius * .52, 16), hub, [x, radius, z], ACROSS), piece(pipe(radius * .2, wide * 1.15, radius * .15, 10), IRON, [x + side * .02, radius, z], ACROSS));
}

/** The arched back of a lorry, seen from behind. */
function tilt(half: number, low: number, eaves: number, top: number, long: number) {
    const s = new Shape();
    s.moveTo(-half, low); s.lineTo(-half, eaves); s.bezierCurveTo(-half, top - .05, -half * .5, top, 0, top); s.bezierCurveTo(half * .5, top, half, top - .05, half, eaves); s.lineTo(half, low); s.closePath();
    return new ExtrudeGeometry(s, { depth: long, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, -long / 2);
}

/** A six-wheeled army lorry with a canvas tilt over its load. */
export function buildArmyTruck(paint = '#4f5b3a', canvas = '#77775a') {
    const out: BufferGeometry[] = [], dark = '#34392a';
    for (const s of [-1, 1]) {
        tyre(out, s * .86, 2.05, .46, paint);
        for (const z of [-.95, -2.1]) { tyre(out, s * .92, z, .46, paint, .2); tyre(out, s * .7, z, .46, paint, .2); }
        out.push(piece(box(.12, .18, 6), IRON, [s * .4, .82, -.4]));
        // mudguard, step and lamp
        out.push(piece(slab([[2.75, .62], [2.62, .98], [2.36, 1.12], [1.78, 1.12], [1.46, .92], [1.2, .56], [1.12, .56], [1.4, 1.0], [1.74, 1.19], [2.4, 1.19], [2.7, 1.04], [2.84, .62]], .42, .01), paint, [s * .86, 0, 0]));
        out.push(piece(box(.34, .05, .9), dark, [s * .92, .58, .7]), piece(pipe(.13, .16, .1, 14), '#3a3f30', [s * .62, 1.3, 2.62], AHEAD), piece(pipe(.105, .02, .105, 14), '#efe6c4', [s * .62, 1.3, 2.71], AHEAD));
        // door with its window
        out.push(piece(box(.04, .62, .86), paint, [s * .94, 1.42, .74]), piece(box(.03, .48, .74), GLASS, [s * .945, 1.98, .72]), piece(box(.05, .05, .9), paint, [s * .95, 1.73, .74]), piece(box(.06, .03, .16), IRON, [s * .97, 1.5, .44]));
        out.push(rod([s * .95, 1.72, 1.2], [s * 1.2, 1.95, 1.28], .012, IRON), piece(box(.16, .24, .03), IRON, [s * 1.24, 2.0, 1.29]));
        // the bed and its boards
        for (const y of [1.27, 1.45, 1.63]) out.push(piece(box(.05, .14, 3.9), '#5d5a3e', [s * 1.1, y, -1.72]));
        for (let i = 0; i < 6; i++) out.push(piece(box(.07, .62, .08), dark, [s * 1.13, 1.42, .1 - i * .73]));
        out.push(piece(box(.05, .3, .42), RUBBER, [s * .8, .66, -2.78]), piece(box(.1, .1, .03), '#a3342a', [s * .92, 1.02, -3.7]));
        out.push(piece(pipe(.16, .9, .16, 14), dark, [s * .78, .86, .16], AHEAD));
    }
    out.push(piece(slab([[2.72, .86], [2.76, 1.42], [2.66, 1.6], [1.35, 1.72], [1.35, .86]], 1.02, .06), paint));
    for (let i = -4; i <= 4; i++) out.push(piece(box(.035, .6, .05), dark, [i * .1, 1.16, 2.79]));
    out.push(piece(box(2.02, .16, .1), dark, [0, .72, 2.98]), piece(box(1.1, .06, .05), paint, [0, 1.48, 2.79]));
    // cab: back, roof, and a windscreen in two halves
    out.push(piece(slab([[1.34, .9], [1.34, 1.72], [1.12, 2.28], [.3, 2.34], [.24, .9]], 1.78, .04), paint));
    for (const s of [-1, 1]) out.push(piece(box(.74, .44, .03), GLASS, [s * .42, 1.99, 1.265], [-.375, 0, 0]));
    out.push(piece(box(.05, .52, .05), paint, [0, 1.99, 1.27], [-.375, 0, 0]), rod([-.5, 1.8, 1.36], [-.2, 2.02, 1.29], .01, IRON), rod([.34, 1.8, 1.36], [.64, 2.02, 1.29], .01, IRON));
    out.push(piece(box(2.26, .1, 3.94), dark, [0, 1.16, -1.72]), piece(box(2.2, .56, .05), '#5d5a3e', [0, 1.45, -3.68]));
    // canvas pulled over five hoops
    out.push(piece(tilt(1.12, 1.66, 2.5, 2.98, 3.82), canvas, [0, 0, -1.74]));
    for (let i = 0; i < 6; i++) out.push(piece(tilt(1.145, 1.66, 2.52, 3.01, .05), '#6a6a4e', [0, 0, .1 - i * .735]));
    out.push(piece(tilt(.82, 1.72, 2.36, 2.72, .04), '#1d1d18', [0, 0, -3.66]));
    for (const s of [-1, 1]) out.push(piece(tilt(.16, 1.72, 2.3, 2.62, .05), '#80805f', [s * .8, 0, -3.69]));
    out.push(piece(new TorusGeometry(.33, .12, 9, 22), RUBBER, [-1.0, 1.0, .1], [0, Math.PI / 2, 0]));
    return join(out);
}

/** A closed car with running boards and a tall radiator. `upright` gives the square body of the early twenties. */
export function buildSaloon(paint = '#22262a', upright = false) {
    const out: BufferGeometry[] = [], trim = '#c3c5bf', wing = '#131517', r = upright ? .4 : .37;
    const back = upright ? [[-1.72, 1.0], [-1.7, 1.86], [.42, 1.92], [.52, 1.12]] : [[-2.1, .86], [-1.92, 1.22], [-1.42, 1.62], [-.9, 1.72], [.12, 1.68], [.56, 1.14]];
    out.push(piece(slab([[.5, .5], [-2.05, .5], ...back, [.6, 1.08]] as [number, number][], 1.42, .07), paint));
    out.push(piece(slab([[.5, .55], [.55, 1.12], [1.95, 1.05], [2.0, .55]], .84, .08), paint));
    out.push(piece(slab([[1.94, .5], [1.98, 1.14], [2.1, 1.12], [2.12, .5]], .64, .05), trim));
    for (let i = -6; i <= 6; i++) out.push(piece(box(.016, .5, .02), '#5c6060', [i * .042, .82, 2.14]));
    for (const s of [-1, 1]) {
        tyre(out, s * .7, 1.45, r, upright ? '#6b5a3e' : '#44494b', .17); tyre(out, s * .7, -1.35, r, upright ? '#6b5a3e' : '#44494b', .17);
        for (const [z, d] of [[1.45, 0], [-1.35, 0]] as const) out.push(piece(new TorusGeometry(r + .1, .1, 8, 16, Math.PI), wing, [s * .72, r + .02 + d, z], [0, Math.PI / 2, 0], [1, 1, 1.35]));
        out.push(piece(box(.3, .05, 1.9), wing, [s * .78, .42, .05]));
        out.push(piece(new SphereGeometry(.13, 14, 10), trim, [s * .52, 1.0, 1.86], [0, 0, 0], [1, 1, 1.2]), piece(pipe(.1, .03, .1, 14), '#f0e8cc', [s * .52, 1.0, 2.01], AHEAD));
        const panes: [number, number, number][] = upright ? [[.02, 1.5, .62], [-.72, 1.5, .62], [-1.36, 1.5, .4]] : [[-.12, 1.4, .56], [-.8, 1.42, .6]];
        for (const [z, y, w] of panes) out.push(piece(box(.02, upright ? .46 : .34, w), GLASS, [s * .715, y, z]), piece(box(.012, .52, .02), wing, [s * .72, .9, z - w / 2 - .04]));
        out.push(piece(box(.03, .025, .14), trim, [s * .74, 1.1, -.3]), piece(box(.03, .025, .14), trim, [s * .74, 1.1, -.52]), piece(box(.012, .03, 2.3), trim, [s * .72, 1.16, -.6]));
        for (let i = 0; i < 9; i++) out.push(piece(box(.012, .28, .03), wing, [s * .43, .84, .72 + i * .11]));
    }
    out.push(piece(box(1.16, upright ? .5 : .4, .03), GLASS, [0, upright ? 1.52 : 1.42, upright ? .49 : .37], [upright ? -.12 : -.68, 0, 0]));
    if (!upright) out.push(piece(box(.8, .26, .03), GLASS, [0, 1.42, -1.7], [.85, 0, 0]));
    out.push(piece(box(1.6, .09, .05), trim, [0, .5, 2.3]), piece(box(1.6, .09, .05), trim, [0, .5, -2.3]), piece(new TorusGeometry(.27, .085, 9, 20), RUBBER, [0, .86, -2.16], [.25, 0, 0]));
    return join(out);
}

// ─── The missile site ──────────────────────────────────────────────────────
/** An R-12: 22 metres from the fins to the tip, standing on y = 0. */
function rocket(coat: string, nose: string) {
    const out: BufferGeometry[] = [];
    out.push(piece(new LatheGeometry([[0, .2], [.62, .2], [.98, .3], [.95, .9], [.83, 2.6], [.825, 16.4], [.8, 16.7], [.62, 18.4], [.6, 18.6]].map(([r, y]) => new Vector2(r, y)), 28), coat));
    out.push(piece(new LatheGeometry([[.6, 18.6], [.5, 19.6], [.3, 21.2], [.1, 22], [0, 22.1]].map(([r, y]) => new Vector2(r, y)), 24), nose));
    for (const y of [2.6, 5.4, 9.2, 9.7, 13.1, 16.4]) out.push(piece(pipe(.842, .09, .842, 28), '#8d9180', [0, y, 0]));
    for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4;
        const fin = new ExtrudeGeometry(new Shape([[.8, .5], [1.75, .2], [1.75, 1.1], [.84, 2.5]].map(([x, y]) => new Vector2(x, y))), { depth: .09, bevelEnabled: false }).translate(0, 0, -.045);
        out.push(piece(fin, '#767b66', [0, 0, 0], [0, a, 0]), piece(pipe(.2, .7, .26, 12), '#3b3d3a', [Math.cos(a + .78) * .42, .1, Math.sin(a + .78) * .42]));
        // cable ducts along the tanks
        if (i % 2) out.push(piece(box(.12, 13.4, .1), '#a7ab98', [Math.cos(a) * .85, 9.4, -Math.sin(a) * .85], [0, a, 0]));
    }
    out.push(piece(box(.5, .3, .04), '#8c3a2e', [0, 14.6, .83]));
    return out;
}

/** The missile alone, in flight. */
export const buildRocket = () => join(rocket('#cfd1c3', '#5b6152'));
/** Its table and arm, once it has gone. */
export const buildLaunchArm = () => buildLaunchPad(true);

/** The launching table with the missile on it, and the raised arm that stood it up. */
export function buildLaunchPad(empty = false) {
    const out = empty ? [] : rocket('#cfd1c3', '#5b6152').map(g => g.translate(0, 1.7, 0)), olive = '#5a6140', deep = '#474d33';
    out.push(piece(new TorusGeometry(1.25, .16, 8, 28), olive, [0, 1.62, 0], AHEAD), piece(new ConeGeometry(1.1, 1.1, 20), '#6f716a', [0, .75, 0]), piece(pipe(3.4, .2, 3.4, 30), '#99968a', [0, .1, 0]));
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a); out.push(rod([c * 1.25, 1.6, s * 1.25], [c * 1.9, .2, s * 1.9], .11, olive, 8), piece(pipe(.34, .1, .34, 12), deep, [c * 1.9, .24, s * 1.9])); }
    // lattice arm behind it
    const z0 = -2.1, foot = 1.4, top = 18.6, n = 13;
    for (const x of [-.6, .6]) for (const z of [z0, z0 - .8]) out.push(rod([x, foot, z], [x * .7, top, z], .075, olive));
    for (let i = 0; i < n; i++) {
        const a = foot + (top - foot) * i / n, b = foot + (top - foot) * (i + 1) / n, k = i % 2 ? 1 : -1;
        out.push(rod([-.6 * k, a, z0], [.5 * k, b, z0], .035, olive), rod([.6, a, z0 - (k > 0 ? .8 : 0)], [.52, b, z0 - (k > 0 ? 0 : .8)], .035, olive), rod([-.6, a, z0 - (k > 0 ? .8 : 0)], [-.52, b, z0 - (k > 0 ? 0 : .8)], .035, olive));
        out.push(rod([-.6, a, z0], [.6, a, z0], .035, olive));
        for (let j = 0; j < 3; j++) out.push(rod([-.2, a + j * .44, z0 - .82], [.2, a + j * .44, z0 - .82], .018, STEEL, 5));
    }
    // working platforms and clamps
    for (const y of [6.2, 11.4, 16.6]) {
        out.push(piece(new TorusGeometry(1.0, .08, 6, 22, Math.PI), deep, [0, y, -.1], [Math.PI / 2, 0, Math.PI]), piece(box(2.6, .07, .9), deep, [0, y - .5, z0 + .5]));
        for (const s of [-1, 1]) out.push(rod([s * .95, y, -.2], [s * .5, y, z0], .06, olive), rod([s * 1.28, y - .5, z0 + .92], [s * 1.28, y + .5, z0 + .92], .025, '#b58a34', 5), rod([s * 1.28, y - .5, z0 + .1], [s * 1.28, y + .5, z0 + .1], .025, '#b58a34', 5), rod([s * 1.28, y + .5, z0 + .1], [s * 1.28, y + .5, z0 + .92], .025, '#b58a34', 5));
    }
    // its trailer, with two rams pushing
    out.push(piece(box(2.3, .34, 9), olive, [0, 1.15, z0 - 4.6]), piece(box(1.6, .8, 1.4), deep, [0, 1.7, z0 - 7.4]));
    for (const s of [-1, 1]) {
        for (const z of [-4.8, -6, -9.4, -10.6]) tyre(out, s * 1.05, z, .55, olive, .3);
        out.push(rod([s * .8, 1.3, z0 - 5.6], [s * .56, 8.2, z0 - .9], .1, STEEL, 8), rod([s * .8, 1.3, z0 - 5.6], [s * .68, 4.8, z0 - 3.2], .16, deep, 8), rod([s * 1.1, 1.2, z0 - .8], [s * 2.2, .1, z0 - .4], .09, olive), piece(pipe(.3, .1, .3, 10), deep, [s * 2.2, .1, z0 - .4]));
    }
    // fuel and power lines trailing off to the lorries
    for (const [x, k] of [[-.5, -1], [.1, .3], [.6, 1]] as const) for (let i = 0; i < 9; i++) {
        const a = i / 9, b = (i + 1) / 9, at = (t: number): Triple => [x + k * 6 * t * t, .16 + .9 * (1 - t) ** 6, 1.2 + t * 9 + Math.sin(t * 7 + k) * .5];
        out.push(rod(at(a), at(b), .07, k > .5 ? '#7d5b32' : '#22231f', 7));
    }
    return join(out);
}

/** A missile lying on its long road trailer, its nose under a canvas hood. */
export function buildCarrier() {
    const olive = '#5a6140', deep = '#474d33', out = rocket('#c7cabb', '#6f7152').map(g => g.rotateX(Math.PI / 2).translate(0, 2.15, -10.6));
    for (const s of [-1, 1]) {
        out.push(piece(box(.2, .34, 20), olive, [s * .62, 1.15, -.4]));
        for (const z of [-7.6, -6.3, 6.6, 7.9]) tyre(out, s * 1.0, z, .55, olive, .32);
        for (const z of [-7.4, -2.4, 2.6, 7]) out.push(rod([s * .62, 1.3, z], [s * .86, 2.2, z], .08, deep), piece(box(.5, .5, .1), deep, [s * .6, 1.5, z]));
    }
    for (const z of [-9, -4.6, 0, 4.6, 9]) out.push(piece(box(1.5, .2, .26), deep, [0, 1.1, z]));
    for (const z of [-4.8, 1.2, 6.8]) out.push(piece(new TorusGeometry(.88, .05, 6, 26), deep, [0, 2.15, z]));
    out.push(rod([0, 1.1, 9.4], [0, .8, 12], .1, olive, 8), piece(new CylinderGeometry(.96, .9, 4.6, 20, 1, false), '#83815f', [0, 2.15, 7.6], AHEAD));
    for (const z of [5.6, 7.6, 9.6]) out.push(piece(new TorusGeometry(.95, .03, 5, 24), '#c9bb8a', [0, 2.15, z]));
    return join(out);
}

/** The long tent in which a missile was made ready: canvas sagging between its frames. */
export function buildMissileTent() {
    const long = 27, bays = 7, half = 3.1, out: BufferGeometry[] = [], canvas = ['#8b8b66', '#83845f', '#92906a'];
    const profile: [number, number][] = [[-half - .25, 0], [-half, 2.3], [-half * .52, 3.7], [0, 4.7], [half * .52, 3.7], [half, 2.3], [half + .25, 0]];
    const at = (u: number, v: number): Triple => { const [x, y] = profile[v], dip = Math.abs(Math.sin(u * bays * Math.PI)); return [x * (1 - .03 * dip), y * (1 - (v > 0 && v < 6 ? .055 : 0) * dip), (u - .5) * long]; };
    const steps = bays * 6;
    for (let v = 0; v < 6; v++) {
        const p: number[] = [];
        for (let i = 0; i < steps; i++) { const a = at(i / steps, v), b = at((i + 1) / steps, v), c = at((i + 1) / steps, v + 1), d = at(i / steps, v + 1); p.push(...a, ...b, ...c, ...a, ...c, ...d); }
        const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals();
        out.push(piece(g, canvas[v % 3]));
    }
    const end = new Shape(profile.map(([x, y]) => new Vector2(x, y)));
    for (const s of [-1, 1]) {
        out.push(piece(new ExtrudeGeometry(end, { depth: .04, bevelEnabled: false }), '#7b7b58', [0, 0, s * long / 2 - (s > 0 ? .04 : 0)]));
        const flap = new Shape([[-1.5, 0], [-1.5, 2.6], [0, 3.5], [1.5, 2.6], [1.5, 0]].map(([x, y]) => new Vector2(x, y)));
        out.push(piece(new ExtrudeGeometry(flap, { depth: .03, bevelEnabled: false }), '#1e1f18', [0, 0, s * (long / 2 + .02) - .015]));
        for (const k of [-1, 1]) out.push(piece(box(.5, 2.7, .06), '#94936e', [k * 1.62, 1.35, s * (long / 2 + .1)], [0, k * s * .5, 0]));
    }
    for (let i = 0; i <= bays; i++) for (const s of [-1, 1]) {
        const z = (i / bays - .5) * long;
        out.push(rod([s * half, 2.3, z], [s * (half + 1.9), .05, z], .018, '#cbbf98', 4), piece(pipe(.035, .3, .03, 5), '#5b432c', [s * (half + 1.9), .12, z]), rod([s * half, 0, z], [s * half, 2.3, z], .05, '#6b5636', 6));
    }
    return join(out);
}

/** Netting with cloth strips, held up by poles; full of holes so that the sun falls through it. */
export function buildNet() {
    const random = mulberry32(19), nx = 46, nz = 30, wide = 21, deep = 14, p: number[] = [], tint: number[] = [];
    const poles: [number, number][] = [[-7, -4], [0, -4.4], [7, -4], [-7, 4], [0, 4.2], [7, 4]];
    const high = (x: number, z: number) => { let h = 0; for (const [a, b] of poles) h = Math.max(h, 4.6 - Math.hypot(x - a, z - b) * .42); const edge = Math.max(Math.abs(x) / (wide / 2), Math.abs(z) / (deep / 2)); return Math.max(h, 2.6) * (edge > .82 ? 1 - (edge - .82) * 3.4 : 1); };
    const colours = [[.17, .21, .09], [.27, .28, .12], [.11, .15, .07], [.33, .27, .14]];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x0 = (i / nx - .5) * wide, x1 = ((i + 1) / nx - .5) * wide, z0 = (j / nz - .5) * deep, z1 = ((j + 1) / nz - .5) * deep;
        const c = colours[Math.floor(random() * 4)];
        for (const t of [[[x0, z0], [x0, z1], [x1, z1]], [[x0, z0], [x1, z1], [x1, z0]]]) { if (random() < .24) continue; for (const [x, z] of t) { p.push(x, high(x, z) + (random() - .5) * .05, z); tint.push(...c); } }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); g.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3));
    return join([g, ...poles.map(([x, z]) => piece(pipe(.06, 4.6, .05, 6), '#6b5636', [x, 2.3, z]))]);
}

/** A tank lorry for fuel or oxidiser. */
export function buildTanker(paint = '#5a6140') {
    const out: BufferGeometry[] = [buildArmyCab(paint)];
    out.push(piece(new CapsuleGeometry(1.02, 3, 6, 22), paint, [0, 2.1, -1.75], AHEAD, [1.08, 1, .92]));
    for (const z of [-3.2, -1.75, -.3]) out.push(piece(new TorusGeometry(1.03, .04, 6, 26), '#474d33', [0, 2.1, z], [0, 0, 0], [1.08, .93, 1]));
    out.push(piece(pipe(.3, .2, .3, 14), '#474d33', [0, 3.1, -1.2]), piece(pipe(.3, .2, .3, 14), '#474d33', [0, 3.1, -2.4]), piece(box(.7, .04, 3.6), '#474d33', [0, 3.06, -1.75]));
    for (const s of [-1, 1]) out.push(rod([s * .34, 3.3, 0], [s * .34, 3.3, -3.5], .02, STEEL), piece(box(.36, .4, 3.4), '#474d33', [s * .9, 1.2, -1.75]), rod([s * .2, 1.2, -4.0], [s * .2, 3.2, -3.9], .025, STEEL));
    for (let i = 0; i < 6; i++) out.push(rod([-.2, 1.4 + i * .32, -3.98], [.2, 1.4 + i * .32, -3.98], .018, STEEL, 5));
    return join(out);
}

function buildArmyCab(paint: string) {
    const out: BufferGeometry[] = [], dark = '#34392a';
    for (const s of [-1, 1]) {
        tyre(out, s * .92, 2.05, .52, paint, .26); for (const z of [-1.2, -2.5]) tyre(out, s * .92, z, .52, paint, .36);
        out.push(piece(box(.14, .2, 6.4), IRON, [s * .42, .92, -.7]));
        out.push(piece(slab([[2.9, .72], [2.72, 1.12], [1.5, 1.12], [1.24, .72], [1.16, .72], [1.44, 1.2], [2.78, 1.2], [2.98, .72]], .46, .01), paint, [s * .9, 0, 0]), piece(pipe(.13, .1, .13, 14), '#efe6c4', [s * .78, 1.32, 2.78], AHEAD));
        out.push(piece(box(.03, .5, .8), GLASS, [s * .99, 2.0, .74]));
    }
    out.push(piece(slab([[2.86, .9], [2.8, 1.5], [1.35, 1.72], [1.35, .9]], 1.1, .06), paint), piece(slab([[1.36, .9], [1.36, 1.72], [1.2, 2.42], [.3, 2.44], [.24, .9]], 1.9, .05), paint));
    for (const s of [-1, 1]) out.push(piece(box(.8, .5, .03), GLASS, [s * .45, 2.04, 1.33], [-.22, 0, 0]));
    for (let i = -5; i <= 5; i++) out.push(piece(box(.04, .5, .05), dark, [i * .09, 1.2, 2.9]));
    out.push(piece(box(2.1, .18, .1), dark, [0, .8, 3.08]));
    return join(out);
}

// ─── The control point on the autobahn ─────────────────────────────────────
/** A striped barrier on its post; the arm reaches along +x. */
export function buildBarrier(long: number, raised: number) {
    const out: BufferGeometry[] = [piece(box(.5, 1.1, .5), '#d9d5c8', [0, .55, 0]), piece(box(.6, .12, .6), '#8e8b80', [0, .06, 0]), piece(pipe(.09, .7, .09, 10), IRON, [0, 1.12, 0], AHEAD)];
    const c = Math.cos(raised), s = Math.sin(raised), n = Math.round(long / .8), arm = (d: number): Triple => [c * d, 1.12 + s * d, 0];
    for (let i = 0; i < n; i++) out.push(rod(arm(long * i / n), arm(long * (i + 1) / n), .085 - .025 * i / n, i % 2 ? '#efebe0' : '#b8352a', 10));
    out.push(rod(arm(0), arm(-1.5), .1, '#3c4038', 8), piece(box(.7, .6, .4), '#4c5048', arm(-1.5), [0, 0, raised]));
    if (raised < .3) for (let i = 1; i < n; i++) out.push(rod(arm(long * i / n), [long * i / n, .25, 0], .018, '#d9d5c8', 5));
    if (raised < .3) out.push(rod([.6, .25, 0], [long * .97, .25, 0], .03, '#b8352a', 6), rod([long - .1, 0, 0], [long - .1, 1.1, 0], .07, '#efebe0', 8));
    return join(out);
}

/** A timber watchtower with a searchlight, ten metres high. */
export function buildWatchtower() {
    const out: BufferGeometry[] = [], wood = '#6f5638', pale = '#8a6d49', deck = 6.6;
    for (const x of [-1, 1]) for (const z of [-1, 1]) out.push(rod([x * 1.7, 0, z * 1.7], [x * 1.2, deck + 3, z * 1.2], .12, wood, 6));
    for (let i = 0; i < 3; i++) { const a = .3 + i * 2.1, b = a + 2, r = (y: number) => 1.7 - .5 * y / (deck + 3); for (const s of [-1, 1]) out.push(rod([-r(a), a, s * r(a)], [r(b), b, s * r(b)], .055, pale), rod([r(a), a, s * r(a)], [-r(b), b, s * r(b)], .055, pale), rod([s * r(a), a, -r(a)], [s * r(b), b, r(b)], .055, pale), rod([s * r(a), a, r(a)], [s * r(b), b, -r(b)], .055, pale)); }
    out.push(piece(box(3.5, .16, 3.5), pale, [0, deck, 0]));
    for (const [x, z, t] of [[0, 1.6, 0], [0, -1.6, 0], [1.6, 0, 1], [-1.6, 0, 1]]) for (let i = 0; i < 5; i++) out.push(piece(box(3.2, .19, .06), i % 2 ? wood : pale, [x, deck + .2 + i * .21, z], [0, t * Math.PI / 2, 0]));
    const roof = new ConeGeometry(2.9, 1.3, 4); out.push(piece(roof, '#4b4a44', [0, deck + 3.6, 0], [0, Math.PI / 4, 0]));
    for (let i = 0; i < 17; i++) out.push(rod([-.3, .4 + i * .38, 1.78 - i * .02], [.3, .4 + i * .38, 1.78 - i * .02], .03, pale, 5));
    for (const s of [-1, 1]) out.push(rod([s * .32, 0, 1.85], [s * .32, deck + .4, 1.5], .045, wood, 5));
    out.push(rod([1.1, deck + 1.1, 1.4], [1.1, deck + 1.6, 1.4], .05, IRON), piece(pipe(.34, .44, .26, 18), '#3b3f38', [1.1, deck + 1.85, 1.5], [Math.PI / 2 + .25, 0, 0]), piece(pipe(.3, .03, .3, 18), '#f3ecd0', [1.1, deck + 1.79, 1.73], [Math.PI / 2 + .25, 0, 0]));
    return join(out);
}

/** Posts leaning outwards at the top with five strands of barbed wire, running along x. */
export function buildWire(long: number) {
    const out: BufferGeometry[] = [], n = Math.round(long / 3);
    for (let i = 0; i <= n; i++) { const x = (i / n - .5) * long; out.push(rod([x, 0, 0], [x, 2.1, 0], .06, '#6d5a40', 6), rod([x, 2.1, 0], [x, 2.55, .35], .045, '#6d5a40', 5)); }
    for (const [y, z] of [[.4, 0], [.85, 0], [1.3, 0], [1.75, 0], [2.1, .02], [2.5, .32]]) out.push(rod([-long / 2, y, z], [long / 2, y, z], .014, '#77756c', 4));
    for (let i = 0; i < n * 8; i++) out.push(piece(box(.1, .015, .015), '#77756c', [(i / (n * 8) - .5) * long, [.4, .85, 1.3, 1.75][i % 4], 0], [0, 0, i]));
    return join(out);
}

/** Sandbags laid three high in a half circle that opens to -z. */
export function buildSandbags(radius = 2.2) {
    const out: BufferGeometry[] = [], random = mulberry32(7);
    for (let row = 0; row < 4; row++) { const n = 12 - (row % 2); for (let i = 0; i < n; i++) { const a = Math.PI * (i + .5 + (row % 2) * .5) / 12.5; out.push(piece(new SphereGeometry(.36, 9, 6), ['#a5956f', '#998a65', '#b0a07a'][Math.floor(random() * 3)], [Math.cos(a) * radius, .14 + row * .235, Math.sin(a) * radius], [0, -a + Math.PI / 2 + (random() - .5) * .16, 0], [1, .4, .62])); } }
    return join(out);
}

// ─── Reykjavik ─────────────────────────────────────────────────────────────
/** Lava boulders of a sea wall, `long` metres of them along x, worn round and wet at the foot. */
export function buildBoulders(long: number, seed = 5) {
    const random = mulberry32(seed), out: BufferGeometry[] = [], dry = ['#5b5a56', '#4d4d4b', '#67645d', '#565048'], wet = ['#2c2e2f', '#333534'];
    const n = Math.round(long * 1.5);
    for (let i = 0; i < n; i++) {
        const row = random(), size = .5 + random() ** 2 * 1.1, g = new IcosahedronGeometry(1, 2), p = g.attributes.position, k = random() * 90;
        for (let j = 0; j < p.count; j++) {
            const x = p.getX(j), y = p.getY(j), z = p.getZ(j);
            const f = 1 + .17 * Math.sin(x * 2.3 + k) * Math.cos(z * 2.9 + k * 1.3) + .11 * Math.sin(y * 4.7 + k * 2.1 + x * 2) + .05 * Math.sin((x + z) * 9 + k), flatTop = y > .45 ? .45 + (y - .45) * .5 : y;
            p.setXYZ(j, x * f, flatTop * f, z * f);
        }
        g.computeVertexNormals();
        out.push(piece(g, row > .72 ? wet[i % 2] : dry[i % 4], [(random() - .5) * long, size * .3 + (row < .45 ? .28 : 0) - row * .3, (.5 - row) * 3.4], [random() * .5, random() * 6, random() * .5], [size * (1 + random() * .5), size * .8, size]));
    }
    return join(out);
}

/** A television camera on its tripod, pointing along +z. */
export function buildTvCamera() {
    const out: BufferGeometry[] = [], dark = '#26282a';
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + .5; out.push(rod([0, 1.35, 0], [Math.sin(a) * .55, .02, Math.cos(a) * .55], .025, '#8d9092', 6)); }
    out.push(piece(pipe(.09, .16, .09, 12), dark, [0, 1.42, 0]), piece(box(.2, .28, .58), '#3b4147', [0, 1.66, -.04]), piece(box(.22, .1, .34), dark, [0, 1.84, -.1]), piece(pipe(.09, .3, .11, 16), dark, [0, 1.66, .38], AHEAD), piece(pipe(.1, .02, .1, 16), '#22384a', [0, 1.66, .54], AHEAD));
    out.push(piece(box(.1, .1, .22), dark, [-.16, 1.76, -.22]), rod([.08, 1.5, -.1], [.2, 1.3, -.62], .014, dark, 5), piece(pipe(.03, .34, .03, 8), '#55585a', [.13, 1.9, .12], AHEAD));
    return join(out);
}

/** An outside-broadcast van with its dish raised. */
export function buildBroadcastVan() {
    const out: BufferGeometry[] = [], white = '#e4e4de', blue = '#2f5c86';
    out.push(piece(slab([[2.75, .5], [2.8, 1.05], [2.35, 1.25], [1.75, 2.25], [1.5, 2.4], [-2.7, 2.45], [-2.75, .5]], 2.0, .08), white));
    for (const s of [-1, 1]) {
        for (const z of [1.75, -1.7]) tyre(out, s * .92, z, .36, '#8b8f90', .22);
        out.push(piece(box(.03, .22, 5.2), blue, [s * 1.01, 1.2, 0]), piece(box(.03, .55, .72), GLASS, [s * 1.0, 1.75, 1.3]), piece(box(.02, 1.5, .02), '#9b9c97', [s * 1.012, 1.5, .4]), piece(box(.02, 1.5, .02), '#9b9c97', [s * 1.012, 1.5, -1]));
        out.push(piece(box(.34, .17, .04), '#efe9d2', [s * .72, .92, 2.83]));
    }
    out.push(piece(box(1.76, .82, .03), GLASS, [0, 1.77, 2.1], [-.55, 0, 0]), piece(box(2, .2, .12), '#3a3c3d', [0, .58, 2.84]), piece(box(.9, .1, .03), IRON, [0, .92, 2.83]));
    out.push(rod([0, 2.45, -1.4], [0, 3.1, -1.4], .08, '#8d9092', 8), piece(new SphereGeometry(1.15, 26, 9, 0, Math.PI * 2, 0, .78), '#eceae3', [0, 3.05, -.4], [-2.15, 0, 0]), rod([0, 3.4, -1.5], [0, 4.5, -2.5], .025, IRON), piece(box(.14, .14, .24), IRON, [0, 4.5, -2.5]));
    out.push(piece(box(1.6, .04, 2.2), '#c4c5bf', [0, 2.5, -.6]));
    return join(out);
}

/** Crowd barriers in a row along x. */
export function buildCrowdRail(sections: number) {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < sections; i++) {
        const x = (i - (sections - 1) / 2) * 2.3, turn = (i % 3 - 1) * .03;
        for (const y of [.18, 1.08]) out.push(rod([x - 1.08, y, -turn], [x + 1.08, y, turn], .022, '#b4b9ba', 6));
        for (const s of [-1, 1]) out.push(rod([x + s * 1.08, 0, s * turn], [x + s * 1.08, 1.08, s * turn], .022, '#b4b9ba', 6), rod([x + s * .8, .02, -.32], [x + s * .8, .02, .32], .022, '#8f9496', 6));
        for (let k = 1; k < 13; k++) out.push(rod([x - 1.08 + k * .166, .18, 0], [x - 1.08 + k * .166, 1.08, 0], .008, '#b4b9ba', 4));
    }
    return join(out);
}
