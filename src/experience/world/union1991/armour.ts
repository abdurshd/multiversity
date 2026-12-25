/* The armour that stood in Moscow in August 1991, in metres and facing +z. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);

/** One track with its road wheels. `long` is the length on the ground, `high` the top run. */
function run(side: number, x: number, wide: number, long: number, high: number, wheels: number, r: number, paint: string) {
    const out: BufferGeometry[] = [], f = long / 2;
    const path = new CatmullRomCurve3([[f, .04], [f + .42, .3], [f + .56, high * .72], [f + .3, high], [f - .6, high - .05], [0, high - .08], [-f + .6, high - .05], [-f - .3, high], [-f - .56, high * .7], [-f - .36, .26], [-f, .04], [0, .04]]
        .map(([z, y]) => new Vector3(0, y, z)), true, 'catmullrom', .3);
    for (let i = 0, n = 76; i < n; i++) {
        const p = path.getPointAt(i / n), t = path.getTangentAt(i / n), lean = -Math.atan2(t.y, t.z);
        out.push(piece(box(wide, .06, .16), i % 2 ? '#34322f' : '#2a2928', [side * x, p.y, p.z], [lean, 0, 0]));
        if (i % 2) out.push(piece(box(wide * .8, .05, .05), '#5b5750', [side * x, p.y + (p.y < high / 2 ? -.03 : .03), p.z], [lean, 0, 0]));
    }
    for (let i = 0; i < wheels; i++) {
        const z = f - .1 - (long - .2) * i / (wheels - 1);
        out.push(piece(pipe(r, wide * .7, r, 20), '#1f1f1f', [side * x, r + .08, z], ACROSS), piece(pipe(r * .76, wide * .74, r * .74, 18), paint, [side * x, r + .08, z], ACROSS), piece(pipe(r * .26, wide * .8, r * .2, 10), '#2f3327', [side * x, r + .08, z], ACROSS));
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; out.push(piece(new SphereGeometry(.028, 5, 4), '#23261f', [side * (x + wide * .38), r + .08 + Math.sin(a) * r * .5, z + Math.cos(a) * r * .5])); }
    }
    for (const z of [f + .16, -f - .16]) out.push(piece(pipe(.28, wide * .8, .28, 16), paint, [side * x, high * .62, z], ACROSS), piece(pipe(.12, wide * .86, .1, 10), '#26291f', [side * x, high * .62, z], ACROSS));
    return out;
}

/** A main battle tank of the guards divisions near Moscow. */
export function buildMainTank() {
    const out: BufferGeometry[] = [], paint = '#4b513c', dark = '#373c2e', light = '#585e46', steel = '#2a2c2a';
    for (const s of [-1, 1]) {
        out.push(...run(s, 1.4, .56, 4.3, 1.08, 6, .375, paint));
        out.push(piece(slab([[3.35, .98], [3.2, 1.24], [2.9, 1.3], [-3.2, 1.34], [-3.45, 1.2], [-3.45, 1.26], [-3.2, 1.4], [2.95, 1.36], [3.3, 1.28]], .72, .01), paint, [s * 1.42, 0, 0]));
        // rubber side skirts in sheets, and the flat bins above them
        for (let i = 0; i < 5; i++) out.push(piece(box(.035, .5, 1.14), i % 2 ? '#3b4530' : '#414b34', [s * 1.77, 1.02, 2.1 - i * 1.17], [0, 0, s * .04]));
        for (const [z, l] of [[1.5, 1.3], [.05, 1.25], [-1.35, 1.2], [-2.6, .95]]) out.push(piece(box(.6, .26, l), light, [s * 1.43, 1.51, z]), piece(box(.62, .03, l - .1), dark, [s * 1.43, 1.65, z]));
        out.push(piece(pipe(.12, .12, .13, 14), '#cfcab0', [s * .98, 1.33, 2.83], AHEAD), piece(new TorusGeometry(.17, .016, 5, 14), dark, [s * .98, 1.33, 2.92]), piece(box(.02, .34, .02), dark, [s * .98, 1.33, 2.95]));
        out.push(piece(new TorusGeometry(.1, .03, 6, 12), steel, [s * .7, .78, 3.4], [0, Math.PI / 2, 0]), piece(box(.18, .1, .04), '#8d2b25', [s * 1.35, 1.3, -3.47]));
        // smoke dischargers on the cheeks
        for (let i = 0; i < 5; i++) out.push(piece(pipe(.045, .26, .045, 9), dark, [s * (.62 + i * .13), 1.86 - i * .02, 1.32 - i * .16], [1.15, s * (.25 + i * .12), 0]));
        out.push(piece(box(.42, .3, .72), light, [s * .98, 1.92, -.78], [0, s * .42, 0]));
    }
    out.push(piece(slab([[3.42, .92], [2.05, 1.42], [-3.3, 1.42], [-3.42, 1.2], [-3.36, .62], [-2.95, .42], [2.62, .42], [3.25, .68]], 2.2, .03), paint));
    out.push(piece(box(2.1, .03, .05), dark, [0, 1.3, 2.52]), piece(slab([[2.7, 1.2], [2.62, 1.4], [2.58, 1.4], [2.66, 1.2]], 1.9, 0), dark));
    // turret: cast, flat, thick in front
    out.push(piece(new LatheGeometry([[0, .76], [.42, .755], [.78, .7], [1.06, .52], [1.2, .25], [1.16, .02], [1.05, 0]].map(([a, b]) => new Vector2(a, b)).reverse(), 34), paint, [0, 1.42, .05], [0, 0, 0], [1, 1, 1.12]));
    out.push(piece(slab([[1.34, 1.52], [1.52, 1.72], [1.3, 2.02], [.9, 2.1], [.9, 1.5]], .84, .05), paint));
    out.push(piece(box(.5, .4, .3), dark, [0, 1.84, 1.52]));
    // gun with its sleeve and fume extractor
    const y = 1.86;
    out.push(piece(pipe(.105, 2.2, .098, 18), paint, [0, y, 2.6], AHEAD), piece(pipe(.145, .72, .145, 18), light, [0, y, 4.02], AHEAD), piece(pipe(.088, 1.9, .08, 18), paint, [0, y, 5.3], AHEAD), piece(pipe(.05, .02, .05, 12), '#0b0b0b', [0, y, 6.255], AHEAD));
    for (const z of [1.95, 2.7, 3.45, 4.6, 5.4]) out.push(piece(pipe(.108, .035, .108, 18), dark, [0, y, z], AHEAD));
    // infrared lamp, sights, cupolas, machine gun
    out.push(piece(pipe(.2, .22, .21, 18), dark, [.55, 1.96, 1.36], AHEAD), piece(pipe(.18, .02, .18, 18), '#2b1512', [.55, 1.96, 1.48], AHEAD));
    out.push(piece(box(.36, .24, .4), light, [.42, 2.24, .48]), piece(box(.26, .14, .02), '#22343c', [.42, 2.26, .69]));
    out.push(piece(pipe(.4, .16, .36, 20), light, [-.46, 2.22, -.06]), piece(pipe(.3, .035, .3, 18), dark, [-.46, 2.5, -.42], [1.25, 0, 0]), piece(pipe(.33, .1, .3, 18), light, [.46, 2.18, -.2]), piece(pipe(.27, .04, .27, 16), dark, [.46, 2.25, -.2]));
    out.push(piece(box(.1, .16, .56), steel, [-.46, 2.5, .3]), piece(pipe(.022, 1.1, .018, 8), steel, [-.46, 2.54, 1.08], AHEAD), piece(box(.2, .2, .26), dark, [-.64, 2.48, .24]), piece(pipe(.03, .3, .03, 8), steel, [-.46, 2.36, .24]));
    out.push(piece(pipe(.11, 1.7, .11, 14), dark, [0, 1.84, -1.42], ACROSS), piece(box(1.3, .26, .3), light, [0, 1.74, -1.28]), piece(pipe(.012, 2.4, .006, 5), '#1f211d', [-.3, 3.3, -.8], [-.06, 0, .04]));
    // engine deck: louvres, then drums and the log behind
    for (let i = 0; i < 9; i++) out.push(piece(box(1.7, .02, .07), '#20231c', [0, 1.435, -2.28 - i * .1]));
    out.push(piece(box(.8, .03, .6), dark, [-.4, 1.44, -1.7]), piece(box(.7, .03, .6), dark, [.5, 1.44, -1.7]));
    for (const s of [-1, 1]) out.push(piece(pipe(.29, .92, .29, 20), paint, [s * .56, 1.32, -3.78], ACROSS), ...[-.3, 0, .3].map(k => piece(new TorusGeometry(.292, .014, 5, 20), dark, [s * .56 + k, 1.32, -3.78], [0, Math.PI / 2, 0])));
    out.push(piece(pipe(.11, 2.3, .1, 10), '#5b432d', [0, .84, -3.58], ACROSS), piece(box(.34, .2, .03), '#b9b49c', [0, .92, 3.36], [-.5, 0, 0]));
    out.push(piece(new TubeGeometry(new CatmullRomCurve3([[1.05, 1.44, 1.4], [1.12, 1.45, .2], [1.08, 1.45, -1.2], [.6, 1.46, -2.1], [-.6, 1.46, -2.15]].map(p => new Vector3(...p as Triple))), 26, .022, 5), '#514e47'));
    return join(out);
}

/** An infantry fighting vehicle: a sharp prow, a small turret and a thin gun. */
export function buildFightingVehicle() {
    const out: BufferGeometry[] = [], paint = '#50563f', dark = '#3b4031', light = '#5b614a', steel = '#2a2c2a';
    for (const s of [-1, 1]) {
        out.push(...run(s, 1.27, .32, 3.7, .98, 6, .32, paint));
        out.push(piece(slab([[3.1, 1.02], [2.5, 1.12], [-3.1, 1.12], [-3.2, .92], [-3.2, 1.2], [2.7, 1.2]], .42, .01), light, [s * 1.3, 0, 0]));
        out.push(piece(slab([[2.2, 1.18], [.9, 1.62], [-2.95, 1.7], [-3.1, 1.18]], .1, .01), paint, [s * 1.32, 0, 0], [0, 0, s * .22]));
        for (let i = 0; i < 3; i++) out.push(piece(box(.05, .13, .2), '#161a18', [s * 1.36, 1.5, -.6 - i * .75]));
        out.push(piece(pipe(.11, .12, .12, 14), '#cfcab0', [s * .92, 1.34, 2.12], AHEAD), piece(box(.7, .96, .26), light, [s * .56, 1.16, -3.28]), piece(box(.06, .3, .06), steel, [s * .16, 1.2, -3.44]), piece(box(.16, .1, .04), '#8d2b25', [s * 1.2, 1.32, -3.24]));
        for (let i = 0; i < 3; i++) out.push(piece(pipe(.045, .24, .045, 9), dark, [s * (.66 + i * .1), 1.98, .75 - i * .12], [1.1, s * .5, 0]));
    }
    out.push(piece(slab([[3.32, 1.0], [2.1, 1.3], [.92, 1.66], [-3.02, 1.74], [-3.18, 1.5], [-3.1, .52], [-2.7, .4], [2.3, .4], [3.05, .74]], 2.32, .03), paint));
    for (let i = 0; i < 7; i++) out.push(piece(box(.9, .02, .06), '#22261d', [.45, 1.36 + i * .034, 1.9 - i * .11], [.29, 0, 0]));
    out.push(piece(new LatheGeometry([[0, .5], [.5, .49], [.82, .38], [.98, .06], [.94, 0]].map(([a, b]) => new Vector2(a, b)).reverse(), 30), light, [0, 1.7, -.25]));
    out.push(piece(box(.36, .3, .46), dark, [0, 1.98, .6]), piece(pipe(.045, 2.5, .034, 12), steel, [0, 2.06, 1.95], [Math.PI / 2 - .06, 0, 0]), piece(pipe(.06, .16, .06, 12), steel, [0, 2.13, 3.2], [Math.PI / 2 - .06, 0, 0]));
    for (const x of [-.4, .42]) out.push(piece(pipe(.27, .09, .25, 18), paint, [x, 2.2, -.35]), piece(box(.2, .12, .16), '#1c2a2f', [x, 2.27, -.05]));
    out.push(piece(pipe(.09, 1.2, .09, 12), dark, [.1, 2.36, -.3], AHEAD), ...[-.5, .5].map(x => piece(box(.8, .05, 1.5), dark, [x, 1.75, -2.1])), piece(pipe(.012, 2.2, .006, 5), '#1f211d', [-.7, 2.9, -1.1], [-.08, 0, .05]));
    out.push(piece(new CylinderGeometry(.13, .13, 1.5, 12), '#8a8062', [0, 1.88, -2.7], ACROSS));
    return join(out);
}
