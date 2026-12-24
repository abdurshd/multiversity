/* Aircraft and cars that stand in the story's scenes, modelled in metres and facing +z. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, LatheGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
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

/** A wheel in its arch: tyre, steel rim and hub, on the side `side`. */
function roadWheel(out: BufferGeometry[], side: number, x: number, z: number, radius: number, rim = '#a9afb0') {
    out.push(piece(pipe(radius * 1.2, .09, radius * 1.2, 26), '#101213', [side * x, radius * 1.12, z], ACROSS));
    out.push(piece(new TorusGeometry(radius * .74, radius * .27, 10, 28), '#171717', [side * (x - .03), radius, z], [0, Math.PI / 2, 0]));
    out.push(piece(pipe(radius * .56, .2, radius * .5, 20), rim, [side * (x - .05), radius, z], ACROSS), piece(pipe(radius * .2, .26, radius * .16, 12), '#6f7577', [side * (x - .04), radius, z], ACROSS));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; out.push(piece(new SphereGeometry(radius * .05, 6, 5), '#565b5d', [side * (x + .055), radius + Math.sin(a) * radius * .36, z + Math.cos(a) * radius * .36])); }
}

/** A Soviet city trolleybus of the 1970s and 80s, twelve metres long. */
export function buildTrolleybus(upper = '#e9e2cc', lower = '#22696c') {
    const out: BufferGeometry[] = [], glass = '#2b3a42', dark = '#1d2124', steel = '#aab0b0', half = 1.25;
    out.push(piece(slab([[5.86, .42], [5.95, 1.1], [5.86, 1.42], [5.62, 2.74], [5.42, 2.98], [-5.6, 2.98], [-5.84, 2.74], [-5.94, 1.3], [-5.9, .42]], 2.5, .07), upper));
    out.push(piece(slab([[5.99, .4], [6.02, 1.1], [5.95, 1.3], [-5.98, 1.3], [-5.98, .4]], 2.54, .05), lower));
    out.push(piece(slab([[6.03, 1.3], [6.02, 1.38], [-6, 1.38], [-6, 1.3]], 2.56, .01), steel));
    // windscreen in two sheets, the rear window, the destination box
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(1.08, 1.06, .04), glass, [s * .57, 2.01, 5.79], [-.18, 0, 0]), piece(new BoxGeometry(.03, .72, .03), dark, [s * .5, 1.78, 5.87], [-.18, 0, s * .5]));
    out.push(piece(new BoxGeometry(1.9, .32, .05), dark, [0, 2.76, 5.63], [-.3, 0, 0]), piece(new BoxGeometry(1.5, .2, .05), '#efe6c4', [0, 2.76, 5.66], [-.3, 0, 0]), piece(new BoxGeometry(2, .95, .04), glass, [0, 2, -5.92], [.05, 0, 0]));
    for (const side of [-1, 1]) {
        const x = side * (half + .02), doors = side > 0 ? [4.72, .1, -4.6] : [];
        for (let i = 0; i < 8; i++) {
            const z = 4.72 - i * 1.31;
            if (doors.some(d => Math.abs(d - z) < .75)) continue;
            out.push(piece(new BoxGeometry(.03, 1.02, 1.16), dark, [x, 2.02, z]), piece(new BoxGeometry(.03, .92, 1.06), i % 3 ? glass : '#3b4c54', [x + side * .012, 2.02, z]), piece(new BoxGeometry(.03, .03, 1.08), steel, [x + side * .025, 2.24, z]));
        }
        for (const z of doors) for (const k of [-1, 1]) {
            out.push(piece(new BoxGeometry(.04, 2.24, .62), lower, [x + .02, 1.62, z + k * .33]), piece(new BoxGeometry(.04, .95, .46), glass, [x + .04, 2.1, z + k * .33]), piece(new BoxGeometry(.04, .62, .46), glass, [x + .04, 1.1, z + k * .33]), piece(new BoxGeometry(.05, 1.2, .03), steel, [x + .06, 1.5, z + k * .08]));
        }
        for (const z of [3.3, -2.35]) roadWheel(out, side, half + .03, z, .5);
        for (const z of [2.2, .95, -1.1, -3.6, -4.8]) out.push(piece(new BoxGeometry(.02, .52, .9), '#1d5c5f', [side * (half + .045), .82, z]));
        out.push(piece(pipe(.13, .06, .13, 18), '#f2ecd4', [side * .88, .86, 6.06], AHEAD), piece(new TorusGeometry(.145, .025, 6, 18), steel, [side * .88, .86, 6.08]), piece(pipe(.07, .06, .07, 12), '#d08a30', [side * 1.1, .88, 6.05], AHEAD));
        out.push(piece(new BoxGeometry(.16, .34, .05), '#9c2622', [side * 1.05, .95, -6.02]), piece(new BoxGeometry(.16, .12, .05), '#d08a30', [side * 1.05, 1.18, -6.02]));
        out.push(piece(new BoxGeometry(.06, .4, .24), dark, [side * 1.5, 1.95, 5.74]), piece(pipe(.018, .36, .018, 6), dark, [side * 1.38, 2.22, 5.68], [0, 0, side * .9]));
        // current collectors leaning back to the wires
        out.push(piece(pipe(.035, 6.1, .05, 8), '#33383a', [side * .3, 4.2, -3.6], [-1.22, 0, 0]), piece(new BoxGeometry(.09, .12, .3), '#8f6d3c', [side * .3, 5.24, -6.44]));
        out.push(piece(pipe(.02, 2.2, .02, 6), steel, [side * .22 + .6, 2, -6.02]));
        out.push(piece(new BoxGeometry(.1, .1, 9.6), '#cfc7b0', [side * 1.05, 3.03, -.2]));
    }
    for (let y = 1; y < 3; y += .34) out.push(piece(new BoxGeometry(.44, .025, .025), steel, [.6, y, -6.02]));
    out.push(piece(new BoxGeometry(1.7, .24, 2.6), '#b9b3a0', [0, 3.13, 2.4]), piece(new BoxGeometry(1.5, .3, 1.5), '#8f8c80', [0, 3.16, -.7]), piece(new BoxGeometry(1.4, .22, 1), '#6d6b63', [0, 3.12, -2.6]));
    for (let i = 0; i < 9; i++) out.push(piece(new BoxGeometry(1.74, .03, .05), '#8f8c80', [0, 3.26, 1.3 + i * .27]));
    out.push(piece(new BoxGeometry(2.5, .2, .16), steel, [0, .46, 6.02]), piece(new BoxGeometry(2.5, .2, .16), steel, [0, .46, -6]), piece(new BoxGeometry(.6, .15, .03), '#ece8da', [0, .7, 6.08]), piece(new BoxGeometry(1, .24, .03), '#174f52', [0, 1.02, 6.06]));
    return join(out);
}

/** A small high-roofed delivery van, as bakeries and dairies ran them. */
export function buildDeliveryVan(upper = '#ddd6bf', lower = '#2f6b68') {
    const out: BufferGeometry[] = [], glass = '#2c3a41', dark = '#1c2022', steel = '#aeb3b3';
    out.push(piece(slab([[2.5, .4], [2.58, .74], [2.5, 1.12], [2.28, 1.24], [1.92, 1.98], [1.66, 2.3], [-2.2, 2.36], [-2.34, 2.2], [-2.38, .4]], 1.86, .08), upper));
    out.push(piece(slab([[2.56, .38], [2.62, .74], [2.57, .98], [-2.42, .98], [-2.42, .38]], 1.9, .05), lower), piece(slab([[2.6, .98], [2.58, 1.04], [-2.43, 1.04], [-2.43, .98]], 1.92, .01), steel));
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.78, .78, .03), glass, [s * .41, 1.62, 2.13], [-.46, 0, 0]), piece(new BoxGeometry(.02, .5, .02), dark, [s * .3, 1.45, 2.24], [-.46, 0, s * .6]));
    for (let i = 0; i < 7; i++) out.push(piece(new BoxGeometry(1, .025, .04), steel, [0, .66 + i * .055, 2.65]));
    out.push(piece(new BoxGeometry(1.94, .15, .14), steel, [0, .44, 2.62]), piece(new BoxGeometry(1.94, .15, .14), steel, [0, .44, -2.46]), piece(new BoxGeometry(.5, .12, .03), '#ece8da', [0, .5, 2.7]), piece(new BoxGeometry(.5, .12, .03), '#ece8da', [0, .72, -2.46]));
    for (const side of [-1, 1]) {
        const x = side * .945;
        out.push(piece(slab([[2.02, 1.3], [1.72, 1.92], [1.02, 1.94], [1.02, 1.3]], .02, 0), glass, [x, 0, 0]));
        for (const z of [2.08, .98, -.5, -1.6]) out.push(piece(new BoxGeometry(.012, z > 1 ? .8 : 1.62, .018), '#9b957f', [x + side * .006, z > 1 ? .9 : 1.36, z]));
        out.push(piece(new BoxGeometry(.03, .04, .17), steel, [side * .97, 1.2, 1.18]), piece(new BoxGeometry(.03, .04, .17), steel, [side * .97, 1.2, -.62]));
        // an ear of wheat on the side of the box
        for (let leaf = 0; leaf < 5; leaf++) for (const d of [-1, 1]) out.push(piece(new SphereGeometry(.05, 8, 6), '#c08a34', [x, 1.5 + leaf * .09, .28 + d * .05 - .15], [d * .5, 0, 0], [.2, 1.3, .6]));
        out.push(piece(pipe(.012, .5, .012, 6), '#c08a34', [x, 1.35, .13]), piece(new TorusGeometry(.42, .022, 6, 30), lower, [x, 1.62, .13], [0, Math.PI / 2, 0]));
        out.push(piece(pipe(.12, .05, .12, 18), '#f3edd6', [side * .7, .78, 2.63], AHEAD), piece(new TorusGeometry(.13, .02, 6, 18), steel, [side * .7, .78, 2.65]), piece(pipe(.05, .05, .05, 10), '#d08a30', [side * .7, .57, 2.64], AHEAD));
        out.push(piece(new BoxGeometry(.13, .34, .04), '#9c2622', [side * .8, .9, -2.44]), piece(new BoxGeometry(.16, .24, .06), dark, [side * 1.1, 1.52, 1.86]), piece(pipe(.012, .22, .012, 6), dark, [side * 1.01, 1.42, 1.86], ACROSS));
        out.push(piece(new BoxGeometry(.84, 1.7, .03), upper, [side * .43, 1.35, -2.4]), piece(new BoxGeometry(.5, .42, .03), glass, [side * .43, 1.88, -2.42]), piece(new BoxGeometry(.03, .22, .05), steel, [side * .08, 1.25, -2.43]));
        for (const y of [.8, 1.9]) out.push(piece(new BoxGeometry(.1, .1, .05), steel, [side * .86, y, -2.42]));
        for (const z of [1.5, -1.45]) roadWheel(out, side, .95, z, .36);
    }
    for (const x of [-.6, 0, .6]) out.push(piece(new BoxGeometry(.04, .05, 3.2), '#bfb8a0', [x, 2.38, -.5]));
    return join(out);
}

const turned = (profile: [number, number][], sides = 26) => new LatheGeometry(profile.map(([r, h]) => new Vector2(r, h)), sides);
/** A vaulted roof across the vehicle: `rise` high at the middle, running from `back` to `front`. */
function vault(half: number, rise: number, back: number, front: number, thick = .07) {
    const outline: [number, number][] = [];
    for (let i = 0; i <= 12; i++) { const k = i / 6 - 1; outline.push([k * half, rise * (1 - k * k) + thick]); }
    for (let i = 12; i >= 0; i--) { const k = i / 6 - 1; outline.push([k * half, rise * (1 - k * k)]); }
    return slab(outline, front - back, .01).rotateY(Math.PI / 2).translate(0, 0, (front + back) / 2);
}
function buffers(out: BufferGeometry[], z: number, ahead: 1 | -1, beam: string) {
    const steel = '#85898a', black = '#1c1d1e';
    out.push(piece(new BoxGeometry(2.6, .36, .14), beam, [0, 1.05, z]), piece(new BoxGeometry(.16, .2, .2), black, [0, 1.02, z + ahead * .14]), piece(new TorusGeometry(.1, .028, 6, 14), steel, [0, .92, z + ahead * .24], [0, Math.PI / 2, 0]));
    for (const s of [-1, 1]) out.push(piece(pipe(.13, .3, .1, 14), black, [s * .87, 1.05, z + ahead * .2], AHEAD), piece(pipe(.05, .22, .05, 10), steel, [s * .87, 1.05, z + ahead * .42], AHEAD), piece(pipe(.23, .05, .23, 20), steel, [s * .87, 1.05, z + ahead * .53], AHEAD));
}
function trackWheel(out: BufferGeometry[], x: number, z: number, r: number, spokes: number, paint: string, weight = false) {
    const steel = '#9a9d9b', side = Math.sign(x);
    out.push(piece(new TorusGeometry(r * .93, r * .08, 8, 34), steel, [x, r, z], [0, Math.PI / 2, 0]), piece(new TorusGeometry(r * .82, r * .06, 7, 32), paint, [x, r, z], [0, Math.PI / 2, 0]), piece(pipe(r * .2, .2, r * .16, 14), paint, [x, r, z], ACROSS));
    for (let i = 0; i < spokes; i++) out.push(piece(new BoxGeometry(.05, r * 1.62, r * .085), paint, [x, r, z], [i / spokes * Math.PI, 0, 0]));
    if (weight) out.push(piece(new CylinderGeometry(r * .78, r * .78, .07, 14, 1, false, -.6, 1.2), paint, [x + side * .02, r, z], [0, 0, Math.PI / 2]));
}

/** The Russian class O goods engine with its tender, front buffers at z = 0, seventeen metres long. */
export function buildGoodsEngine() {
    const out: BufferGeometry[] = [], black = '#202322', green = '#2d3d34', red = '#81291f', steel = '#a2a5a3', brass = '#b28e45', glass = '#38454a';
    // smokebox with its round door, dished and hinged, then the lagged boiler and its bands
    out.push(piece(pipe(.8, 1.15, .8, 34), black, [0, 2.3, -1.15], AHEAD), piece(new TorusGeometry(.77, .045, 8, 36), black, [0, 2.3, -.57]));
    out.push(piece(turned([[.63, 0], [.6, .06], [.44, .13], [.2, .17], [0, .18]], 30), black, [0, 2.3, -.57], AHEAD), piece(new TorusGeometry(.63, .025, 6, 32), steel, [0, 2.3, -.55]), piece(pipe(.07, .1, .05, 12), steel, [0, 2.3, -.36], AHEAD));
    for (const a of [.5, 2.1]) out.push(piece(pipe(.018, .36, .018, 7), steel, [Math.sin(a) * .15, 2.3 + Math.cos(a) * .15, -.33], [0, 0, -a]));
    for (const y of [2.02, 2.58]) out.push(piece(new BoxGeometry(.62, .07, .04), black, [-.38, y, -.46]));
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; out.push(piece(new SphereGeometry(.022, 6, 5), black, [Math.sin(a) * .715, 2.3 + Math.cos(a) * .715, -.555])); }
    out.push(piece(pipe(.75, 4.3, .75, 34), green, [0, 2.3, -3.85], AHEAD));
    for (const z of [-1.76, -2.7, -3.65, -4.6, -5.5]) out.push(piece(new TorusGeometry(.757, .018, 6, 36), steel, [0, 2.3, z]));
    out.push(piece(slab([[-5.6, 1.25], [-5.6, 2.98], [-7.1, 2.98], [-7.1, 1.25]], 1.52, .16), green), piece(new BoxGeometry(1.15, .9, 1.6), black, [0, 1.05, -6.3]));
    // chimney, two domes joined by a steam pipe, sandbox, whistle, safety valves
    out.push(piece(turned([[.34, 0], [.25, .1], [.2, .28], [.24, 1.02], [.29, 1.08], [.29, 1.16], [.22, 1.18], [.2, .9]]), black, [0, 3.02, -1.15]));
    for (const z of [-2.55, -4.35]) out.push(piece(turned([[.44, -.04], [.36, .06], [.33, .16], [.33, .58], [.28, .74], [.16, .84], [0, .87]]), green, [0, 3, z]), piece(new TorusGeometry(.335, .02, 6, 28), brass, [0, 3.2, z], AHEAD));
    out.push(piece(pipe(.1, 1.8, .1, 12), black, [0, 3.42, -3.45], AHEAD), piece(new BoxGeometry(.5, .3, .56), black, [0, 3.13, -3.45]));
    for (const s of [-1, 1]) out.push(piece(pipe(.05, .42, .05, 10), brass, [s * .14, 3.25, -5.85]), piece(pipe(.075, .06, .075, 12), brass, [s * .14, 3.47, -5.85]));
    out.push(piece(pipe(.03, .34, .045, 9), brass, [.42, 3.25, -6.6]));
    // cab: sides cut away at the back, two windows, spectacles in the front, a vaulted roof
    for (const s of [-1, 1]) {
        out.push(piece(slab([[-6.62, 1.5], [-6.62, 3.55], [-8.62, 3.55], [-8.62, 3.36], [-8.1, 3.2], [-7.95, 2.55], [-8.3, 2.3], [-8.55, 2.2], [-8.55, 1.5]], .05, .008), green, [s * 1.32, 0, 0]));
        out.push(piece(new BoxGeometry(.075, .72, .62), glass, [s * 1.33, 2.95, -7.05]), piece(new BoxGeometry(.085, .05, .7), red, [s * 1.33, 2.57, -7.05]), piece(new BoxGeometry(.085, .72, .035), red, [s * 1.335, 2.95, -7.05]));
        for (const y of [2.6, 3.3]) out.push(piece(new BoxGeometry(.085, .04, .66), red, [s * 1.335, y, -7.05]));
        out.push(piece(pipe(.02, 1.7, .02, 8), steel, [s * 1.4, 2.2, -8.55]), piece(new BoxGeometry(.03, .025, 1.7), red, [s * 1.355, 1.66, -7.6]), piece(new BoxGeometry(.03, .025, 1.7), red, [s * 1.355, 2.34, -7.52]));
        out.push(piece(new BoxGeometry(.4, 1.95, .05), green, [s * 1.12, 2.6, -6.62]), piece(pipe(.18, .07, .18, 18), glass, [s * 1.06, 3.05, -6.61], AHEAD), piece(new TorusGeometry(.19, .02, 6, 20), brass, [s * 1.06, 3.05, -6.57]));
        // running board and its red edge, handrail on posts, frames, steps
        out.push(piece(new BoxGeometry(.62, .05, 6.4), black, [s * 1.06, 1.5, -3.4]), piece(new BoxGeometry(.04, .13, 6.4), red, [s * 1.37, 1.45, -3.4]), piece(pipe(.02, 4.6, .02, 7), steel, [s * .86, 2.55, -3.3], AHEAD), piece(new BoxGeometry(.1, .46, 8), red, [s * .56, .95, -4.1]));
        for (const z of [-1.1, -2.2, -3.3, -4.4, -5.5]) out.push(piece(pipe(.018, .14, .018, 6), steel, [s * .81, 2.55, z], ACROSS));
        for (const y of [.5, .9, 1.25]) out.push(piece(new BoxGeometry(.34, .035, .3), black, [s * 1.2, y, -8.2]));
        for (const z of [-2.35, -3.62, -4.89, -6.16]) trackWheel(out, s * .78, z, .6, 6, red, true);
        // cylinder, slide bars, crosshead, connecting and coupling rods with their pins
        out.push(piece(pipe(.31, .92, .31, 24), black, [s * 1.12, .92, -.98], AHEAD), piece(new BoxGeometry(.42, .42, .8), black, [s * 1.1, 1.24, -.98]));
        for (const z of [-.5, -1.46]) out.push(piece(pipe(.34, .05, .34, 24), steel, [s * 1.12, .92, z], AHEAD));
        out.push(piece(pipe(.035, .9, .035, 9), steel, [s * 1.12, .9, -1.9], AHEAD), piece(new BoxGeometry(.09, .06, 1.1), steel, [s * 1.12, 1.07, -2]), piece(new BoxGeometry(.09, .06, 1.1), steel, [s * 1.12, .74, -2]), piece(new BoxGeometry(.13, .3, .28), steel, [s * 1.12, .9, -2.3]));
        out.push(piece(new BoxGeometry(.05, .12, 2.62), steel, [s * 1.12, .74, -3.6], [-.12, 0, 0]), piece(new BoxGeometry(.045, .1, 3.9), steel, [s * 1.02, .58, -4.255]));
        for (const z of [-2.35, -3.62, -4.89, -6.16]) out.push(piece(pipe(.09, .12, .09, 14), steel, [s * 1.03, .58, z], ACROSS));
        out.push(piece(new BoxGeometry(.03, .5, .05), steel, [s * 1.2, 1.12, -3.35], [.3, 0, 0]), piece(new BoxGeometry(.035, .06, 1.2), steel, [s * 1.2, 1.32, -2.75], [.06, 0, 0]));
        // lamps over the buffer beam
        out.push(piece(new BoxGeometry(.24, .32, .24), black, [s * .87, 1.5, -.18]), piece(pipe(.1, .05, .115, 18), brass, [s * .87, 1.51, -.04], AHEAD), piece(pipe(.085, .02, .085, 16), '#f6e3ae', [s * .87, 1.51, -.012], AHEAD), piece(pipe(.05, .1, .08, 10), black, [s * .87, 1.71, -.18]));
    }
    out.push(piece(vault(1.52, .34, -8.9, -6.45), black, [0, 3.5, 0]), piece(new BoxGeometry(1.7, 2, .05), green, [0, 2.55, -6.64]), piece(new BoxGeometry(2.7, .06, 1), black, [0, 1.48, -.55]), piece(new BoxGeometry(2.7, .08, 2.1), black, [0, 1.46, -7.7]));
    buffers(out, -.1, 1, red);
    // brass plate on the smokebox side, headlamp above the door
    out.push(piece(pipe(.17, .28, .17, 20), black, [0, 3.32, -.72], AHEAD), piece(pipe(.19, .03, .19, 20), brass, [0, 3.32, -.57], AHEAD), piece(pipe(.15, .03, .15, 20), '#f8e9bb', [0, 3.32, -.55], AHEAD));
    // tender, heaped with coal
    out.push(piece(slab([[-9.3, 1.4], [-9.3, 2.75], [-9.9, 3], [-15.3, 3], [-15.3, 1.4]], 2.7, .04), green), piece(new BoxGeometry(2.3, .3, 6.2), black, [0, 1.2, -12.3]));
    for (const s of [-1, 1]) {
        for (const y of [1.5, 2.86]) out.push(piece(new BoxGeometry(.02, .03, 5.6), red, [s * 1.36, y, -12.5]));
        for (const z of [-9.75, -11.5, -13.3, -15.2]) out.push(piece(new BoxGeometry(.03, 1.35, .05), black, [s * 1.36, 2.18, z]));
        for (const z of [-10.2, -12.3, -14.4]) {
            trackWheel(out, s * .78, z, .5, 5, red);
            out.push(piece(new BoxGeometry(.12, .26, .3), black, [s * 1.02, .55, z]), piece(new BoxGeometry(.07, .06, 1), black, [s * 1.04, .84, z]), piece(new BoxGeometry(.07, .06, .66), black, [s * 1.04, .77, z]));
        }
        out.push(piece(new BoxGeometry(.09, .3, 6), red, [s * 1.02, 1.08, -12.3]));
    }
    for (let i = 0; i < 130; i++) {
        const a = Math.abs(Math.sin(i * 91.7) * 437.5) % 1, c = Math.abs(Math.sin(i * 47.3) * 811.1) % 1, r = .14 + .13 * a;
        const x = (a - .5) * 2.1, z = -10.1 - c * 4.6;
        out.push(piece(new SphereGeometry(r, 5, 4), i % 4 ? '#1b1c1e' : '#292b2e', [x, 3 + .42 * (1 - (x / 1.15) ** 2), z], [i, i * 2.1, i * .7], [1, .8, 1.1]));
    }
    buffers(out, -15.42, -1, red);
    return join(out);
}

/** A two-axle Russian covered goods wagon, eight horses or forty men, centred on the origin. */
export function buildGoodsWagon(paint = '#70382c') {
    const out: BufferGeometry[] = [], black = '#232322', iron = '#3b3835', seam = new Color(paint).offsetHSL(0, 0, -.09).getStyle(), white = '#d8d0bb';
    out.push(piece(new BoxGeometry(2.62, 2.3, 6.3), paint, [0, 2.42, 0]), piece(new BoxGeometry(2.5, .2, 6.5), black, [0, 1.18, 0]), piece(vault(1.5, .4, -3.34, 3.34), '#4a4b48', [0, 3.55, 0]));
    for (const e of [-1, 1]) {
        // boarded ends under the arched roof
        for (let i = -3; i <= 3; i++) out.push(piece(new BoxGeometry(.36, 2.3 + .36 * (1 - (i / 3.7) ** 2), .03), paint, [i * .37, 2.42 + .18 * (1 - (i / 3.7) ** 2), e * 3.16]), piece(new BoxGeometry(.02, 2.3, .02), seam, [(i + .5) * .37 * (i < 3 ? 1 : 0), 2.42, e * 3.178]));
        for (const x of [-.65, .65]) out.push(piece(new BoxGeometry(.1, 2.45, .08), iron, [x, 2.45, e * 3.2]));
        buffers(out, e * 3.3, e as 1 | -1, iron);
    }
    for (const s of [-1, 1]) {
        const x = s * 1.32;
        for (let i = 0; i < 15; i++) out.push(piece(new BoxGeometry(.012, .016, 6.26), seam, [x, 1.4 + i * .152, 0]));
        for (const z of [-3.1, -2.1, -1.05, 1.05, 2.1, 3.1]) out.push(piece(new BoxGeometry(.06, 2.3, .09), iron, [x, 2.42, z]));
        for (const [a, z] of [[-1, -2.6], [1, 2.6]] as const) out.push(piece(new BoxGeometry(.04, 2.4, .07), iron, [x, 2.42, z], [a * .36, 0, 0]));
        // sliding door on its rail, latch and the painted lading marks
        out.push(piece(new BoxGeometry(.05, 2.1, 1.96), paint, [s * 1.37, 2.4, 0]), piece(new BoxGeometry(.05, .05, 4.1), iron, [s * 1.4, 3.49, .95]), piece(new BoxGeometry(.05, .05, 4.1), iron, [s * 1.4, 1.32, .95]));
        for (const z of [-.95, 0, .95]) out.push(piece(new BoxGeometry(.03, 2.1, .07), iron, [s * 1.4, 2.4, z]));
        out.push(piece(new BoxGeometry(.06, .06, .3), iron, [s * 1.42, 2.3, -.95]));
        for (const [w, y, z] of [[.75, 2.95, 1.62], [.5, 2.78, 1.62], [.62, 2.61, 1.62], [.4, 1.75, -1.6], [.55, 1.6, -1.6]]) out.push(piece(new BoxGeometry(.006, .075, w), white, [s * 1.329, y, z]));
        for (const z of [-2.45, 2.45]) out.push(piece(new BoxGeometry(.05, .46, .62), iron, [s * 1.335, 3.2, z]), piece(new BoxGeometry(.05, .36, .52), black, [s * 1.345, 3.2, z]));
        for (const z of [-1.95, 1.95]) {
            trackWheel(out, s * .78, z, .5, 5, iron);
            out.push(piece(new BoxGeometry(.14, .24, .3), black, [s * 1.02, .52, z]));
            for (let i = 0; i < 4; i++) out.push(piece(new BoxGeometry(.08, .03, 1.2 - i * .22), black, [s * 1.03, .86 - i * .034, z]));
        }
    }
    return join(out);
}
