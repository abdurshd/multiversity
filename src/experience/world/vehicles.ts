/* Aircraft and cars that stand in the story's scenes, modelled in metres and facing +z. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, CircleGeometry, Color, LatheGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { join, piece, pipe, slab } from '../battle/machines';

type Triple = [number, number, number];
const ACROSS: Triple = [0, 0, Math.PI / 2], AHEAD: Triple = [Math.PI / 2, 0, 0];

interface Rib { at: Triple; chord: number; thick: number }

/** A wing drawn through a few ribs, from root to tip. `at` is the leading edge. */
function wing(ribs: Rib[], upright = false) {
    const outline = [[0, 0], [.04, .42], [.14, .8], [.32, 1], [.6, .74], [.84, .32], [1, .02], [.84, -.18], [.6, -.34], [.32, -.42], [.14, -.36], [.04, -.22]];
    const n = outline.length, at: number[] = [], index: number[] = [];
    for (const rib of ribs) for (const [back, up] of outline) {
        const side = up * rib.thick;
        at.push(rib.at[0] + (upright ? side : 0), rib.at[1] + (upright ? 0 : side), rib.at[2] - back * rib.chord);
    }
    for (let r = 0; r < ribs.length - 1; r++) for (let i = 0; i < n; i++) {
        const a = r * n + i, b = r * n + (i + 1) % n;
        index.push(a, b, a + n, b, b + n, a + n);
    }
    const last = (ribs.length - 1) * n;
    for (let i = 1; i < n - 1; i++) index.push(last, last + i, last + i + 1);
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
    const run = (ribs[1].at[0] - ribs[0].at[0]) * (upright ? 1 : 1) + (upright ? ribs[1].at[1] - ribs[0].at[1] : 0);
    if (run > 0 !== upright) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
}

/** Dark above, pale below: how aircraft hide against the sea and the sky. */
function twoTone(g: BufferGeometry, above: string, below: string) {
    const top = new Color(above), low = new Color(below), mix = new Color(), normal = g.attributes.normal, paint = g.attributes.color;
    for (let i = 0; i < paint.count; i++) {
        mix.copy(low).lerp(top, Math.min(1, Math.max(0, normal.getY(i) * 2.2 + .9)));
        paint.setXYZ(i, mix.r, mix.g, mix.b);
    }
    return g;
}

function star(radius: number) {
    const shape = new Shape();
    for (let i = 0; i < 10; i++) {
        const r = i % 2 ? radius * .4 : radius, a = i / 10 * Math.PI * 2;
        shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r);
    }
    return new ShapeGeometry(shape);
}

/** The SBD Dauntless dive bomber, standing on its tail wheel. */
export function buildDauntless() {
    const sea = '#4d6579', pale = '#b3babb', out: BufferGeometry[] = [];
    const hull = new LatheGeometry([[0, -5], [.12, -4.9], [.24, -4.1], [.42, -2.6], [.6, -.9], [.68, .5], [.68, 1.7], [.72, 1.75]].map(([r, z]) => new Vector2(r, z)), 26);
    out.push(twoTone(piece(hull, sea, [0, 0, 0], AHEAD, [.92, 1, 1.12]), sea, pale));
    const cowl = new LatheGeometry([[.72, 1.7], [.8, 1.86], [.82, 2.5], [.76, 2.86], [.6, 2.98], [.5, 2.9]].map(([r, z]) => new Vector2(r, z)), 26);
    out.push(twoTone(piece(cowl, sea, [0, 0, 0], AHEAD), sea, pale), piece(pipe(.56, .1, .56, 24), '#20262b', [0, 0, 2.72], AHEAD));
    for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2;
        out.push(piece(pipe(.09, .34, .11, 8), '#5d6266', [Math.sin(a) * .36, Math.cos(a) * .36, 2.76], [0, 0, -a]));
    }
    out.push(piece(new SphereGeometry(.17, 14, 10), '#7d868b', [0, 0, 3.12], [0, 0, 0], [1, 1, 1.5]));
    for (let i = 0; i < 3; i++) {
        const a = i / 3 * Math.PI * 2 + .35;
        out.push(piece(new BoxGeometry(.2, 1.42, .045), '#1f2326', [Math.sin(a) * -.8, Math.cos(a) * .8, 3.12], [0, .38, a]));
        out.push(piece(new BoxGeometry(.2, .16, .05), '#c9a23c', [Math.sin(a) * -1.56, Math.cos(a) * 1.56, 3.12], [0, .38, a]));
    }
    for (const side of [-1, 1]) {
        out.push(twoTone(piece(wing([
            { at: [side * .3, -.34, 1.55], chord: 2.7, thick: .24 }, { at: [side * 1.7, -.3, 1.48], chord: 2.5, thick: .21 },
            { at: [side * 5.2, .16, .85], chord: 1.5, thick: .1 }, { at: [side * 6.05, .27, .55], chord: .95, thick: .05 }, { at: [side * 6.3, .3, .2], chord: .3, thick: .02 },
        ]), sea), sea, pale));
        out.push(twoTone(piece(wing([{ at: [side * .1, .3, -3.65], chord: 1.35, thick: .09 }, { at: [side * 1.9, .34, -3.95], chord: .85, thick: .05 }, { at: [side * 2.25, .35, -4.2], chord: .35, thick: .02 }]), sea), sea, pale));
        out.push(piece(new BoxGeometry(2.3, .03, .42), '#3b4f60', [side * 2.35, -.14, -.98], [-.1, 0, side * .1]));
        // star in a blue disc, on the wing and on the body
        out.push(piece(new CircleGeometry(.62, 24), '#1d2f55', [side * 4.15, .175, .18], [-Math.PI / 2 - .05, side * .13, 0]), piece(star(.6), '#e9ebe8', [side * 4.15, .19, .18], [-Math.PI / 2 - .05, side * .13, 0]));
        out.push(piece(new CircleGeometry(.44, 24), '#1d2f55', [side * .47, .02, -2.1], [0, side * (Math.PI / 2 + .1), 0]), piece(star(.42), '#e9ebe8', [side * .485, .02, -2.1], [0, side * (Math.PI / 2 + .1), 0]));
        out.push(piece(pipe(.07, 1.15, .09, 10), '#8d9698', [side * 1.55, -.88, 1.15], [.12, 0, side * -.05]), piece(new BoxGeometry(.05, .95, .5), pale, [side * 1.68, -.86, 1.1]));
        out.push(piece(new TorusGeometry(.3, .12, 10, 22), '#1c1c1d', [side * 1.5, -1.42, 1.22], [0, Math.PI / 2, 0]), piece(pipe(.22, .16, .22, 14), '#9aa2a4', [side * 1.5, -1.42, 1.22], ACROSS));
        out.push(piece(pipe(.035, .9, .035, 8), '#24282b', [side * .16, .66, 2.05], AHEAD));
    }
    out.push(twoTone(piece(wing([{ at: [0, .3, -3.45], chord: 1.75, thick: .09 }, { at: [0, 1.35, -4], chord: 1.05, thick: .06 }, { at: [0, 1.72, -4.3], chord: .45, thick: .03 }], true), sea), sea, sea));
    // the long glazed cockpit, pilot in front and gunner behind
    out.push(piece(new CapsuleGeometry(.4, 2.1, 6, 18), '#8fb1bf', [0, .62, .05], AHEAD, [.86, 1, .95]));
    for (const z of [1.1, .62, .12, -.38, -.88]) out.push(piece(new TorusGeometry(.405, .026, 6, 22, Math.PI), '#3c5061', [0, .62, z], [0, 0, 0], [.86, .97, 1]));
    out.push(piece(new BoxGeometry(.03, .03, 2.6), '#3c5061', [0, 1.01, .05]), piece(pipe(.03, .95, .03, 8), '#25292c', [0, .92, -1.45], [-1.1, 0, 0]));
    out.push(piece(new CapsuleGeometry(.24, 1.1, 6, 14), '#5a6048', [0, -.86, .75], AHEAD), piece(pipe(.05, 1.1, .05, 8), '#3a3f42', [0, .95, -.6]));
    out.push(piece(pipe(.03, 1.4, .05, 8), '#2a2e30', [0, -.32, -3.9], [1.9, 0, 0]), piece(new TorusGeometry(.12, .06, 8, 16), '#1c1c1d', [0, -.52, -4.45], [0, Math.PI / 2, 0]));
    return join(out).rotateX(-.135).translate(0, 1.92, 0);
}

/** A long 1980s state limousine. */
export function buildLimousine(paint = '#17191c') {
    const out: BufferGeometry[] = [], glass = '#4b5c66', chrome = '#b9bec1';
    out.push(piece(slab([[2.86, .38], [2.9, .72], [2.72, .92], [1.35, 1.02], [-1.75, 1.04], [-2.85, .98], [-2.92, .7], [-2.86, .38]], 1.86, .08), paint));
    out.push(piece(slab([[1.28, 1], [.62, 1.42], [-1.35, 1.44], [-1.95, 1.02]], 1.56, .06), glass), piece(slab([[.7, 1.41], [.5, 1.48], [-1.25, 1.5], [-1.45, 1.42]], 1.5, .035), paint));
    for (const side of [-1, 1]) {
        for (const [z, lean] of [[.98, -.98], [.02, 0], [-.72, .02], [-1.62, .92]]) out.push(piece(new BoxGeometry(.03, .5, .07), paint, [side * .785, 1.22, z], [lean, 0, 0]));
        out.push(piece(new BoxGeometry(.02, .035, 4.9), chrome, [side * .945, .68, 0]), piece(new BoxGeometry(.16, .1, .1), paint, [side * .98, 1.04, .85]));
        for (const z of [.35, -.6]) out.push(piece(new BoxGeometry(.03, .03, .16), chrome, [side * .95, .9, z]));
        for (const z of [1.86, -1.78]) {
            out.push(piece(pipe(.37, .1, .37, 26), '#0c0d0e', [side * .9, .42, z], ACROSS));
            out.push(piece(new TorusGeometry(.26, .09, 10, 26), '#161616', [side * .86, .35, z], [0, Math.PI / 2, 0]), piece(pipe(.2, .2, .18, 18), chrome, [side * .86, .35, z], ACROSS));
        }
        out.push(piece(new BoxGeometry(.4, .15, .05), '#efeadb', [side * .66, .74, 2.94]), piece(new BoxGeometry(.42, .14, .05), '#9c2622', [side * .64, .78, -2.95]));
    }
    out.push(piece(new BoxGeometry(.72, .24, .05), chrome, [0, .73, 2.94]), piece(new BoxGeometry(1.86, .13, .16), chrome, [0, .47, 2.93]), piece(new BoxGeometry(1.86, .13, .16), chrome, [0, .47, -2.95]));
    out.push(piece(new BoxGeometry(.5, .13, .03), '#e8e6dc', [0, .62, -2.97]));
    return join(out);
}

/** A high-roofed city ambulance with its warning bar. */
export function buildAmbulance(stripe = '#c8322a') {
    const out: BufferGeometry[] = [], white = '#eef1f1', glass = '#26323a', dark = '#1b1f23';
    out.push(piece(slab([[2.95, .42], [3.02, .78], [2.9, 1.14], [2.1, 1.42], [1.52, 2.12], [1.3, 2.62], [-2.86, 2.66], [-2.95, 2.5], [-2.95, .42]], 2.04, .07), white));
    out.push(piece(slab([[1.2, 2.58], [.9, 2.8], [-2.6, 2.8], [-2.84, 2.6]], 1.86, .08), white));
    out.push(piece(new BoxGeometry(1.72, .82, .03), glass, [0, 1.79, 1.86], [-.7, 0, 0]), piece(new BoxGeometry(1.5, .1, .03), dark, [0, .92, 3.03]), piece(new BoxGeometry(1.2, .18, .04), dark, [0, .72, 3.05]));
    out.push(piece(new BoxGeometry(2.1, .26, .22), '#30363b', [0, .48, 2.98]), piece(new BoxGeometry(2.1, .24, .2), '#30363b', [0, .48, -2.98]), piece(new BoxGeometry(.52, .12, .03), '#e8e6dc', [0, .5, 3.1]));
    for (const side of [-1, 1]) {
        const x = side * 1.03;
        out.push(piece(slab([[1.62, 1.42], [1.24, 2.06], [.62, 2.08], [.62, 1.42]], .02, 0), glass, [x, 0, 0]));
        out.push(piece(new BoxGeometry(.02, .26, 5.5), stripe, [x, 1.16, -.08]), piece(new BoxGeometry(.02, .07, 5.5), '#e2b62e', [x, .97, -.08]), piece(new BoxGeometry(.02, .6, 1.3), glass, [x, 1.86, -.4]));
        out.push(piece(new BoxGeometry(.025, .62, .2), stripe, [x, 1.92, -1.9]), piece(new BoxGeometry(.025, .2, .62), stripe, [x, 1.92, -1.9]));
        for (const z of [.5, -1.18, 1.72]) out.push(piece(new BoxGeometry(.012, 1.72, .018), '#aab0b2', [x, 1.5, z]));
        out.push(piece(new BoxGeometry(.03, .04, .18), dark, [x, 1.3, .7]), piece(new BoxGeometry(.03, .04, .18), dark, [x, 1.3, -1]));
        out.push(piece(new BoxGeometry(.2, .34, .1), dark, [side * 1.2, 1.62, 1.5]), piece(new BoxGeometry(.34, .2, .06), '#f4efdc', [side * .72, .92, 2.99]), piece(new BoxGeometry(.14, .4, .04), '#a8221c', [side * .9, 1.1, -2.98]));
        for (const z of [1.95, -1.9]) {
            out.push(piece(pipe(.43, .08, .43, 26), dark, [side * .99, .45, z], ACROSS), piece(new TorusGeometry(.27, .1, 10, 26), '#141414', [side * .95, .37, z], [0, Math.PI / 2, 0]), piece(pipe(.2, .22, .17, 18), '#b4babc', [side * .94, .37, z], ACROSS));
        }
        out.push(piece(new BoxGeometry(.72, 1.86, .03), white, [side * .44, 1.5, -2.985]), piece(new BoxGeometry(.5, .5, .03), glass, [side * .44, 1.96, -3]));
    }
    out.push(piece(new BoxGeometry(1.5, .1, .34), dark, [0, 2.86, .8]));
    return join(out);
}

/** A fighter of 1917 with two wings, wires and a wooden propeller. */
export function buildBiplane(cloth: string, badge: 'cross' | 'roundel') {
    const out: BufferGeometry[] = [], pale = '#c9bd9c', wood = '#8a6a45', dark = '#2a2826';
    const hull = new LatheGeometry([[0, -4.1], [.12, -4], [.24, -2.9], [.4, -1.2], [.48, .4], [.5, 1.5], [.46, 1.9], [.3, 2.08], [0, 2.12]].map(([r, z]) => new Vector2(r, z)), 14);
    out.push(twoTone(piece(hull, cloth, [0, 0, 0], AHEAD, [.86, 1, 1.12]), cloth, pale), piece(pipe(.47, .5, .5, 20), '#6e6b62', [0, 0, 1.72], AHEAD, [.9, 1, 1.12]));
    for (const side of [-1, 1]) {
        out.push(twoTone(piece(wing([{ at: [0, 1.18, 1.35], chord: 1.55, thick: .1 }, { at: [side * 3.7, 1.24, 1.3], chord: 1.5, thick: .09 }, { at: [side * 4.25, 1.25, 1], chord: 1, thick: .05 }]), cloth), cloth, pale));
        out.push(twoTone(piece(wing([{ at: [side * .3, -.36, .95], chord: 1.4, thick: .09 }, { at: [side * 3.5, -.24, .9], chord: 1.35, thick: .08 }, { at: [side * 4, -.22, .65], chord: .9, thick: .04 }]), cloth), cloth, pale));
        out.push(twoTone(piece(wing([{ at: [0, .22, -3], chord: 1.05, thick: .05 }, { at: [side * 1.25, .22, -3.15], chord: .85, thick: .04 }, { at: [side * 1.5, .22, -3.4], chord: .4, thick: .02 }]), cloth), cloth, pale));
        for (const z of [.95, .05]) {
            out.push(piece(new BoxGeometry(.045, 1.5, .1), wood, [side * 2.7, .47, z], [0, 0, side * -.03]), piece(new BoxGeometry(.045, .85, .08), wood, [side * .42, .82, z], [0, 0, side * -.25]));
            for (const s of [-1, 1]) out.push(piece(pipe(.009, 2.75, .009, 4), '#4a4742', [side * 1.55, .47, z], [0, 0, side * s * 1.0]));
        }
        out.push(piece(new BoxGeometry(.05, .85, .1), wood, [side * .55, -.72, .95], [.25, 0, side * .32]), piece(new TorusGeometry(.3, .07, 8, 20), '#1c1b1a', [side * .72, -1.1, 1], [0, Math.PI / 2, 0]), piece(pipe(.26, .06, .26, 16), pale, [side * .72, -1.1, 1], ACROSS));
        for (const [x, y, z, turn] of [[side * 3.2, 1.315, .62, [-Math.PI / 2, 0, 0]], [side * 3, -.345, .3, [Math.PI / 2, 0, 0]], [side * .37, .05, -1.6, [0, side * (Math.PI / 2 + .08), 0]]] as [number, number, number, Triple][]) {
            const size = Math.abs(x) > 1 ? .52 : .28;
            if (badge === 'roundel') ['#28406f', '#e3dccb', '#9a3229'].forEach((c, i) => out.push(piece(new CircleGeometry(size * (1 - i * .33), 22), c, [x + (turn[1] ? side * .006 * i : 0), y + (turn[0] ? -Math.sign(turn[0]) * .006 * i : 0), z], turn)));
            else out.push(piece(new BoxGeometry(size * 1.9, size * .5, .012), '#1b1a19', [x, y, z], turn), piece(new BoxGeometry(size * .5, size * 1.9, .012), '#1b1a19', [x, y, z], turn));
        }
        out.push(piece(pipe(.03, .7, .03, 8), dark, [side * .16, .62, 1], AHEAD));
    }
    out.push(piece(pipe(.03, 1.44, .03, 6), dark, [0, -1.1, 1], ACROSS), piece(new TorusGeometry(.27, .05, 6, 18), '#4b3524', [0, .5, -.35], [Math.PI / 2, 0, 0]));
    out.push(piece(new SphereGeometry(.15, 12, 10), '#5a3f2a', [0, .74, -.42]), piece(new CapsuleGeometry(.2, .2, 4, 10), '#4a3a2c', [0, .46, -.42]));
    out.push(twoTone(piece(wing([{ at: [0, .3, -3.05], chord: 1.1, thick: .05 }, { at: [0, 1, -3.35], chord: .9, thick: .04 }, { at: [0, 1.25, -3.65], chord: .45, thick: .02 }], true), cloth), cloth, cloth));
    return join(out);
}

/** The quarter-ton army car: flat wings, folded windscreen, canvas seats, a spare wheel and a can on the back. */
export function buildJeep(paint = '#4f5636') {
    const out: BufferGeometry[] = [], dark = '#3b4129', iron = '#2a2c27', canvas = '#7a7352', rubber = '#1b1b1a';
    out.push(piece(slab([[1.42, .62], [1.44, 1.02], [.5, 1.08], [.42, 1.08], [.42, .62]], 1.08, .05), paint));
    out.push(piece(new BoxGeometry(1.36, .1, 2.1), dark, [0, .58, -.55]), piece(new BoxGeometry(1.4, .5, .05), paint, [0, .82, -1.58]));
    for (const s of [-1, 1]) {
        // side of the tub with its cut-away door
        out.push(piece(slab([[.5, .56], [.5, 1.06], [.32, 1.06], [.18, .72], [-.42, .72], [-.58, 1.02], [-1.6, 1.04], [-1.6, .56]], .05, .01), paint, [s * .7, 0, 0]));
        out.push(piece(slab([[1.6, .84], [1.5, .98], [.46, .98], [.34, .62], [.4, .6], [.54, .9], [1.44, .9], [1.56, .8]], .3, .01), paint, [s * .7, 0, 0]));
        out.push(piece(new BoxGeometry(.24, .05, 1.1), paint, [s * .78, .98, -1.1]));
        for (const z of [1.02, -1.02]) {
            out.push(piece(new TorusGeometry(.29, .095, 10, 26), rubber, [s * .66, .38, z], [0, Math.PI / 2, 0]));
            for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; out.push(piece(new BoxGeometry(.17, .03, .05), '#121212', [s * .66, .38 + Math.sin(a) * .38, z + Math.cos(a) * .38], [-a + Math.PI / 2, 0, 0])); }
            out.push(piece(pipe(.21, .1, .21, 18), paint, [s * .68, .38, z], [0, 0, Math.PI / 2]), piece(pipe(.07, .15, .06, 10), dark, [s * .7, .38, z], [0, 0, Math.PI / 2]));
        }
        out.push(piece(pipe(.095, .06, .095, 16), '#dfe2d4', [s * .37, .88, 1.47], [Math.PI / 2, 0, 0]), piece(new TorusGeometry(.1, .014, 6, 18), iron, [s * .37, .88, 1.49]));
        out.push(piece(new BoxGeometry(.05, .66, .05), paint, [s * .62, 1.36, .4], [-.16, 0, 0]));
        out.push(piece(new BoxGeometry(.44, .1, .42), canvas, [s * .33, .84, -.18]), piece(new BoxGeometry(.44, .46, .09), canvas, [s * .33, 1.08, -.42], [-.14, 0, 0]));
        out.push(piece(pipe(.018, 1.4, .018, 6), iron, [s * .44, .52, -.3], [Math.PI / 2, 0, 0]));
    }
    for (let k = -4; k <= 4; k++) out.push(piece(new BoxGeometry(.03, .28, .02), '#1c1f17', [k * .062, .83, 1.475]));
    out.push(piece(new BoxGeometry(1.5, .13, .07), dark, [0, .52, 1.66]), piece(new BoxGeometry(1.3, .05, .05), paint, [0, 1.68, .35], [-.16, 0, 0]), piece(new BoxGeometry(1.3, .05, .05), paint, [0, 1.06, .45]), piece(new BoxGeometry(.04, .6, .04), paint, [0, 1.36, .4], [-.16, 0, 0]));
    out.push(piece(new TorusGeometry(.19, .016, 7, 24), iron, [-.33, 1.16, .2], [-.6, 0, 0]), piece(pipe(.018, .5, .018, 6), iron, [-.33, .98, .34], [-.95, 0, 0]));
    out.push(piece(new BoxGeometry(1.06, .1, .36), canvas, [0, .86, -1.2]), piece(new BoxGeometry(1.06, .36, .08), canvas, [0, 1.06, -1.42]));
    out.push(piece(new TorusGeometry(.27, .09, 10, 24), rubber, [.32, .98, -1.72]), piece(pipe(.2, .08, .2, 16), paint, [.32, .98, -1.7], [Math.PI / 2, 0, 0]));
    out.push(piece(new BoxGeometry(.34, .46, .15), dark, [-.36, .92, -1.7]), piece(pipe(.03, .06, .03, 8), iron, [-.28, 1.17, -1.7]));
    out.push(piece(star(.24), '#e4e3d8', [0, 1.075, .95], [-Math.PI / 2 + .06, 0, 0]));
    out.push(piece(pipe(.01, 1.7, .005, 5), iron, [-.68, 1.8, -1.45], [-.05, 0, 0]));
    return join(out);
}

/** An American engine of the 1860s with its balloon stack, brass bands, wooden cab and a tender of cordwood. Runs towards +z. */
export function buildLocomotive() {
    const out: BufferGeometry[] = [], boiler = '#2a3a33', brass = '#c09a45', red = '#7e2a20', black = '#1d1e1f', wood = '#6d3a26', steel = '#a7aaa8';
    const wheel = (x: number, y: number, z: number, r: number, spokes: number) => {
        out.push(piece(new TorusGeometry(r * .93, r * .08, 8, 34), steel, [x, y, z], [0, Math.PI / 2, 0]), piece(new TorusGeometry(r * .83, r * .07, 7, 34), red, [x, y, z], [0, Math.PI / 2, 0]), piece(pipe(r * .17, .2, r * .17, 12), red, [x, y, z], ACROSS));
        for (let i = 0; i < spokes; i++) { const a = i / spokes * Math.PI; out.push(piece(new BoxGeometry(.05, r * 1.64, r * .09), red, [x, y, z], [a, 0, 0])); }
    };
    // boiler, smokebox, bands
    out.push(piece(pipe(.62, 4.5, .62, 28), boiler, [0, 1.95, .9], AHEAD), piece(pipe(.66, 1, .66, 28), black, [0, 1.95, 3.5], AHEAD), piece(pipe(.56, .08, .5, 24), black, [0, 1.95, 4.04], AHEAD), piece(pipe(.16, .1, .12, 16), brass, [0, 1.95, 4.1], AHEAD));
    for (const z of [-1.1, -.1, .9, 1.9, 2.95]) out.push(piece(new TorusGeometry(.63, .028, 7, 32), brass, [0, 1.95, z]));
    out.push(piece(slab([[-1.3, 1.1], [-1.3, 2.75], [-2.35, 2.75], [-2.35, 1.1]], 1.3, .1), boiler));
    // stack with its spark-catching bonnet, lamp, bell, two domes, whistle
    out.push(piece(new LatheGeometry([[.21, 0], [.2, .55], [.24, .8], [.62, 1.45], [.66, 1.6], [.6, 1.72], [.34, 1.84], [.3, 1.84], [.3, 1.7]].map(([r, h]) => new Vector2(r, h)), 26), black, [0, 2.5, 3.5]), piece(new TorusGeometry(.63, .035, 7, 30), brass, [0, 4.02, 3.5], AHEAD));
    out.push(piece(new BoxGeometry(.5, .62, .46), red, [0, 2.95, 4.05]), piece(pipe(.23, .06, .25, 22), brass, [0, 2.95, 4.31], AHEAD), piece(pipe(.19, .03, .19, 20), '#f7e7b6', [0, 2.95, 4.35], AHEAD), piece(new BoxGeometry(.56, .06, .52), brass, [0, 3.29, 4.05]));
    for (const z of [.4, 2]) out.push(piece(new LatheGeometry([[.36, 0], [.34, .08], [.28, .16], [.28, .56], [.3, .6], [.24, .8], [.1, .9], [0, .92]].map(([r, h]) => new Vector2(r, h)), 22), z > 1 ? boiler : brass, [0, 2.5, z]));
    out.push(piece(new LatheGeometry([[.02, .3], [.09, .28], [.12, .14], [.2, 0]].map(([r, h]) => new Vector2(r, h)), 16), brass, [0, 2.86, 1.2]), piece(new BoxGeometry(.05, .5, .05), black, [-.26, 2.76, 1.2]), piece(new BoxGeometry(.05, .5, .05), black, [.26, 2.76, 1.2]), piece(new BoxGeometry(.57, .05, .05), black, [0, 3.18, 1.2]), piece(pipe(.035, .3, .05, 8), brass, [.18, 3, -1.6]));
    // cab: arched windows, panelled sides, curved roof
    out.push(piece(slab([[-1.9, 1.3], [-1.9, 2.05], [-3.45, 2.05], [-3.45, 1.3]], 2.4, .02), wood));
    for (const s of [-1, 1]) {
        for (const z of [-1.95, -2.68, -3.42]) out.push(piece(new BoxGeometry(.09, 1.2, .11), wood, [s * 1.15, 2.6, z]));
        out.push(piece(new BoxGeometry(.1, .2, 1.6), wood, [s * 1.15, 3.15, -2.68]), piece(new BoxGeometry(.03, .5, 1.3), '#8c4a30', [s * 1.21, 1.68, -2.68]), piece(new BoxGeometry(.02, .04, 1.4), brass, [s * 1.225, 1.96, -2.68]));
        // running board, handrail, frame
        out.push(piece(new BoxGeometry(.42, .06, 4.9), red, [s * .86, 1.52, .75]), piece(new BoxGeometry(.03, .05, 4.9), brass, [s * 1.07, 1.53, .75]), piece(pipe(.022, 4.4, .022, 7), brass, [s * .72, 2.32, 1], AHEAD), piece(new BoxGeometry(.12, .24, 7.4), black, [s * .56, 1.02, .3]));
        for (const z of [-.6, -2.3]) wheel(s * .78, .82, z, .82, 8);
        for (const z of [2.6, 3.85]) wheel(s * .74, .42, z, .42, 5);
        // cylinder, crosshead and rods
        out.push(piece(pipe(.24, .85, .24, 20), black, [s * .98, .92, 3.2], AHEAD), piece(pipe(.27, .05, .27, 20), brass, [s * .98, .92, 3.65], AHEAD), piece(pipe(.27, .05, .27, 20), brass, [s * .98, .92, 2.75], AHEAD), piece(new BoxGeometry(.24, .26, .7), red, [s * .98, 1.24, 3.2]));
        out.push(piece(pipe(.035, 1.2, .035, 8), steel, [s * 1, .92, 2.2], AHEAD), piece(new BoxGeometry(.1, .2, .3), steel, [s * 1, .92, 1.6]), piece(new BoxGeometry(.06, .11, 2.2), steel, [s * 1.02, .8, .5], [-.1, 0, 0]), piece(new BoxGeometry(.06, .1, 1.75), steel, [s * .98, .62, -1.45]));
    }
    out.push(piece(new BoxGeometry(2.3, .7, .08), wood, [0, 2.4, -1.92]), piece(slab(Array.from({ length: 21 }, (_, i): [number, number] => { const k = i < 11 ? i / 5 - 1 : 1 - (i - 11) / 4.5, up = i < 11 ? .1 : 0; return [k * 1.3, .28 * (1 - k * k) + up]; }), 1.9, .02).rotateY(Math.PI / 2), black, [0, 3.2, -2.66]));
    // cowcatcher of sloping bars
    out.push(piece(new BoxGeometry(2.1, .26, .22), red, [0, 1.02, 4.4]));
    for (let i = -7; i <= 7; i++) { const x = i * .145, reach = 1.15 - Math.abs(i) * .085; out.push(piece(new BoxGeometry(.055, .06, Math.hypot(reach, .74)), red, [x, .57, 4.45 + reach / 2], [Math.atan2(.74, reach), 0, 0])); }
    // tender
    out.push(piece(slab([[-3.9, .95], [-3.9, 2], [-6.9, 2], [-6.9, .95]], 2.15, .05), boiler), piece(new BoxGeometry(2.25, .06, 3.1), brass, [0, 2.02, -5.4]), piece(new BoxGeometry(2, .2, 3.4), black, [0, .85, -5.4]));
    for (const s of [-1, 1]) { for (const z of [-4.4, -5.1, -5.9, -6.6]) wheel(s * .74, .42, z, .42, 5); out.push(piece(new BoxGeometry(.02, .5, 2), red, [s * 1.09, 1.5, -5.4]), piece(new BoxGeometry(.025, .3, 1.7), boiler, [s * 1.095, 1.5, -5.4])); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) for (const z of [-4.75, -5.95]) out.push(piece(pipe(.1, 1.1, .09, 7), i % 3 ? '#7d6040' : '#957650', [(i - (8 - r) / 2) * .215, 2.14 + r * .18, z + (i % 2) * .05], AHEAD));
    return join(out);
}
