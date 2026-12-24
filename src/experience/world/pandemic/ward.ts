/* Furniture and machines of an intensive care ward, in metres. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { join, piece, pipe, type Triple } from '../../battle/machines';

const STEEL = '#aeb9bd', SHELL = '#e8ecea', DARK = '#23292d', BLUE = '#4d8297';
const box = (w: number, h: number, d: number, r = .015) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const hose = (points: Triple[], radius: number, colour: string) => piece(new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), 40, radius, 8), colour);

function castors(out: BufferGeometry[], x: number, z: number, radius = .05) {
    for (const a of [-x, x]) for (const c of [-z, z]) {
        out.push(piece(new CylinderGeometry(radius, radius, .035, 16), DARK, [a, radius, c], [0, 0, Math.PI / 2]), piece(box(.05, .06, .05, .01), STEEL, [a, radius * 2 + .02, c]));
    }
}

/** The bed: its head is at -z, the backrest is raised a little, and the rails are up. */
export function buildBed() {
    const out: BufferGeometry[] = [];
    castors(out, .38, .86, .075);
    out.push(piece(box(.62, .1, 1.7), STEEL, [0, .27, 0]), piece(box(.3, .28, .3), '#8d999e', [0, .44, .45]), piece(box(.3, .28, .3), '#8d999e', [0, .44, -.45]));
    out.push(piece(box(.92, .07, 2.02), SHELL, [0, .6, 0]));
    // mattress: flat under the legs, tilted under the back
    out.push(piece(box(.88, .15, 1.2, .05), '#dfe8ea', [0, .71, .4]), piece(box(.88, .15, .9, .05), '#dfe8ea', [0, .775, -.6], [.19, 0, 0]));
    out.push(piece(box(.96, .5, .045, .02), SHELL, [0, .92, -1.05]), piece(box(.96, .36, .045, .02), SHELL, [0, .8, 1.04]), piece(box(.62, .05, .052, .02), BLUE, [0, .88, 1.045]));
    for (const s of [-1, 1]) for (const [z, long] of [[-.55, .74], [.33, .74]]) {
        for (const y of [.8, .9, 1]) out.push(piece(pipe(.011, long, .011, 8), STEEL, [s * .485, y, z], [Math.PI / 2, 0, 0]));
        for (const e of [-1, 1]) out.push(piece(pipe(.013, .36, .013, 8), STEEL, [s * .485, .84, z + e * long / 2]));
        out.push(piece(box(.012, .14, .22), SHELL, [s * .495, .9, z]));
    }
    return join(out);
}

export const buildPillow = () => join([piece(new SphereGeometry(1, 28, 18), '#f3f6f4', [0, 0, 0], [0, 0, 0], [.34, .085, .23])]);

const soft = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** A cotton blanket over someone lying on their back, drawn up to the chest. */
export function buildBlanket() {
    const g = new PlaneGeometry(1, 1, 60, 74), p = g.attributes.position;
    const from = -.4, to = 1.03;
    for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) * 1.5, z = from + (.5 - p.getY(i)) * (to - from), side = Math.abs(u), edge = .45;
        // where the front of the body is: chest high, legs lower, and the toes standing up at the foot
        const chest = 1 - soft(-.2, .4, z), front = .975 + .1 * (.93 - z) + .02 * chest + .1 * soft(.7, .84, z) * (1 - soft(.9, 1, z)) - .05 * soft(.2, .5, z) * (1 - soft(.66, .8, z));
        const bed = .805 + Math.max(0, -.15 - z) * .19, over = (1 - soft(.2 + .1 * chest, .43, side)) * (1 - soft(.93, 1.02, z));
        const legs = .04 * soft(.05, .3, z) * Math.exp(-(u * u) / .003), crease = Math.sin(u * 19 + z * 7) * .006 + Math.sin(z * 23 - u * 9) * .005;
        const hang = Math.max(0, side - edge);
        p.setXYZ(i, Math.sign(u) * (Math.min(side, edge) + (hang ? .04 + Math.sin(z * 26) * .012 : 0)), Math.max(.5, bed + (hang ? 0 : (front - bed) * over - legs) + crease - hang * 1.1), z);
    }
    g.computeVertexNormals();
    return join([piece(g, '#8fb7c4')]);
}

/** Bellows, screen and two hoses: the machine that breathes. Its hoses end at `mouth`, given from the machine's foot. */
export function buildVentilator(mouth: Triple) {
    const out: BufferGeometry[] = [];
    castors(out, .24, .22);
    out.push(piece(box(.54, .05, .5), STEEL, [0, .14, 0]), piece(box(.1, .72, .1), STEEL, [0, .5, -.05]), piece(box(.5, .34, .42, .03), SHELL, [0, .99, 0]), piece(box(.44, .06, .44, .02), BLUE, [0, .8, 0]));
    out.push(piece(box(.46, .34, .06, .02), DARK, [0, 1.36, .06], [-.16, 0, 0]), piece(box(.06, .1, .06), STEEL, [0, 1.18, 0]));
    for (let i = 0; i < 4; i++) out.push(piece(pipe(.022, .04, .022, 14), i ? '#c7ced0' : '#d9a441', [-.16 + i * .105, .95, .225], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 9; i++) out.push(piece(new TorusGeometry(.055, .012, 6, 18), '#33464e', [.15, .3 + i * .022, .16], [Math.PI / 2, 0, 0]));
    const [x, y, z] = mouth;
    out.push(hose([[-.08, .93, .24], [-.02, .86, .5], [x * .55, y + .34, z * .6], [x * .94, y + .16, z], [x, y, z]], .017, '#dfe9ec'));
    out.push(hose([[.08, .93, .24], [.12, .82, .52], [x * .6, y + .26, z * .7], [x * .95, y + .13, z + .03], [x, y, z]], .017, '#a7cbd6'));
    return join(out);
}

/** The clear mask and its straps. */
export const buildMask = () => join([
    piece(new SphereGeometry(.052, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#cfe3e6', [0, 0, 0], [0, 0, 0], [1, .9, 1.3]), piece(pipe(.016, .05, .016, 12), '#8fb4be', [0, .06, 0]),
    piece(new TorusGeometry(.053, .007, 6, 22), '#7fa3ad', [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1.3, 1]),
]);

/** A stand with bags of fluid and a stack of pumps. */
export function buildDrip() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2;
        out.push(piece(box(.03, .03, .28, .01), STEEL, [Math.sin(a) * .14, .08, Math.cos(a) * .14], [0, a, 0]), piece(new SphereGeometry(.032, 10, 8), DARK, [Math.sin(a) * .28, .035, Math.cos(a) * .28]));
    }
    out.push(piece(pipe(.014, 1.95, .014, 10), STEEL, [0, 1.05, 0]), piece(pipe(.008, .4, .008, 8), STEEL, [0, 2.02, 0], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 4; i++) out.push(piece(box(.2, .1, .14, .012), i % 2 ? '#dfe5e4' : SHELL, [0, 1.02 + i * .115, .05]), piece(box(.09, .045, .006, .002), i === 2 ? '#e8b45a' : '#7fe0c0', [-.035, 1.03 + i * .115, .123]));
    for (const [x, tone] of [[-.17, '#dbe9ea'], [0, '#e9dcae'], [.17, '#dbe9ea']] as const) {
        out.push(piece(box(.1, .19, .035, .016), tone, [x, 1.87, 0]), piece(pipe(.011, .06, .011, 8), '#c9dfe2', [x, 1.74, 0]));
        out.push(hose([[x, 1.72, 0], [x * .8, 1.56, .08], [x * .3 - .06, 1.4, .13]], .0035, '#dfeef0'));
    }
    return join(out);
}

/** A trolley of clean gowns, gloves and masks; `full` says how much is left. */
export function buildGownTrolley() {
    const out: BufferGeometry[] = [];
    castors(out, .36, .2);
    for (const y of [.2, .56, .92]) out.push(piece(box(.84, .03, .5), STEEL, [0, y, 0]));
    for (const x of [-.4, .4]) for (const z of [-.23, .23]) out.push(piece(pipe(.013, .92, .013, 8), STEEL, [x, .56, z]));
    // the last folded gown, among empty trays
    out.push(piece(box(.3, .07, .36, .03), '#a9cbc8', [-.2, .97, 0]), piece(box(.3, .012, .36, .005), '#8fb3b0', [-.2, .985, .004]));
    for (const [x, tone, name] of [[.08, '#4f86a8', 0], [.24, '#c9d5d8', 1]] as const) out.push(piece(box(.13, .09, .24, .008), tone, [x, .985, 0]), piece(box(.05, .012, .1, .004), name ? '#5e8fae' : '#eef4f4', [x, 1.034, 0]));
    for (const x of [-.22, .2]) out.push(piece(box(.34, .13, .38, .02), '#cfd8d8', [x, .28, 0]), piece(box(.3, .02, .34, .01), '#5b676b', [x, .34, 0]));
    out.push(piece(pipe(.035, .15, .035, 16), '#f0f4f2', [.37, 1.01, .15]), piece(pipe(.012, .05, .012, 8), '#4f86a8', [.37, 1.11, .15]), piece(box(.05, .012, .018, .004), '#4f86a8', [.35, 1.135, .15]));
    return join(out);
}

/** Joined seats against the wall. */
export function buildSeats(count = 3) {
    const out: BufferGeometry[] = [], wide = .56;
    out.push(piece(box(count * wide, .05, .06), '#6d797e', [0, .36, 0]));
    for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * wide;
        out.push(piece(box(.48, .045, .46, .02), '#3f6f7f', [x, .43, .02], [-.05, 0, 0]), piece(box(.48, .46, .04, .02), '#3f6f7f', [x, .7, -.23], [-.18, 0, 0]));
    }
    for (const s of [-1, 1]) out.push(piece(box(.05, .36, .05), '#6d797e', [s * (count * wide / 2 - .2), .18, 0]), piece(box(.05, .03, .46), '#6d797e', [s * (count * wide / 2 - .2), .015, 0]));
    return join(out);
}

/** What Anna brought: a paper bag from the café and a thermos. */
export const buildBag = () => join([
    piece(box(.24, .28, .14, .006), '#b58a58', [0, .14, 0]), piece(box(.23, .03, .13, .006), '#8f6a40', [0, .29, 0]), piece(box(.12, .1, .004, .001), '#7a3a36', [0, .15, .072]),
    piece(pipe(.045, .24, .045, 20), '#a8b2b4', [.24, .12, .02]), piece(pipe(.047, .06, .04, 20), '#7a3a36', [.24, .27, .02]),
]);

/** The rail behind the bed with its lamp, sockets and gas outlets. */
export function buildHeadwall() {
    const out = [piece(box(3.2, .3, .09, .02), SHELL, [0, 1.62, 0]), piece(box(3.2, .05, .11, .01), BLUE, [0, 1.45, 0])];
    for (let i = 0; i < 9; i++) out.push(piece(box(.075, .075, .02, .006), '#c9d2d2', [-1.3 + i * .24, 1.6, .05]), piece(new BoxGeometry(.016, .016, .01), i % 3 ? '#4a565b' : '#d8473a', [-1.3 + i * .24, 1.6, .062]));
    for (const [x, tone] of [[1.05, '#3f9a5a'], [1.2, '#f2f2ee'], [1.35, '#e4c23c']] as const) out.push(piece(pipe(.03, .06, .03, 16), tone, [x, 1.62, .07], [Math.PI / 2, 0, 0]));
    return join(out);
}
