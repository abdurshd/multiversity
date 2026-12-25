/* What the armies of 1938 to 1944 drove, dug in and slept under. In metres, facing +z, painted by their vertices. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { buildTank, join, piece, pipe, slab, type Triple } from '../../battle/machines';
import type { Helmet } from '../../types';
import { mulberry32 } from '../parts';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const RUBBER = '#22211f', IRON = '#34342f';
const shade = (colour: string, by: number) => `#${new Color(colour).offsetHSL(0, 0, by).getHexString()}`;
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

export const cloth = (points: Triple[], faces: number[][], colour: string) => {
    const shape = new BufferGeometry();
    shape.setAttribute('position', new BufferAttribute(new Float32Array(faces.flatMap(face => face.flatMap(i => points[i]))), 3));
    shape.computeVertexNormals();
    return piece(shape, colour);
};
export const line = (from: Triple, to: Triple, thick: number, colour: string) => {
    const way = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]), long = way.length();
    return piece(pipe(thick, long, thick, 5).rotateX(Math.PI / 2).lookAt(way), colour, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]);
};

/** A tyre with treads and a dished rim, its outer face towards `side`. */
function tyre(x: number, y: number, z: number, r: number, side: number, paint: string, wide = .24) {
    const out = [
        piece(new TorusGeometry(r - wide * .42, wide * .42, 9, 24), RUBBER, [x, y, z], [0, Math.PI / 2, 0], [1.25, 1, 1]),
        piece(pipe(r * .62, wide * .7, r * .55, 18), paint, [x, y, z], ACROSS), piece(pipe(r * .24, wide * .9, r * .18, 10), shade(paint, -.08), [x + side * .03, y, z], ACROSS),
    ];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; out.push(box('#191816', [wide * .92, .03, .07], [x, y + Math.sin(a) * r * .99, z + Math.cos(a) * r * .99], [-a + Math.PI / 2, 0, 0])); }
    return out;
}

/** A three-ton army lorry under a canvas tilt: bonnet, radiator, cab, hoops and stores in the back. */
export function buildLorry(paint: string, canvas: string) {
    const out: BufferGeometry[] = [], dark = shade(paint, -.08), light = shade(paint, .04), fold = shade(canvas, -.06);
    out.push(box(IRON, [.14, .2, 5.7], [-.42, .84, -.1]), box(IRON, [.14, .2, 5.7], [.42, .84, -.1]));
    // bonnet narrows to the radiator
    out.push(piece(slab([[1.42, .92], [2.78, .92], [2.8, 1.5], [2.62, 1.66], [1.42, 1.78]], 1.06, .08), paint), box(IRON, [.86, .62, .05], [0, 1.24, 2.83]));
    for (let i = 0; i < 8; i++) out.push(box(light, [.035, .62, .05], [-.36 + i * .103, 1.24, 2.87]));
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) out.push(box(dark, [.03, .34, .06], [s * .55, 1.3, 1.7 + i * .15], [.25, 0, 0]));
    out.push(box(dark, [2.1, .17, .1], [0, .8, 3.05]), box(dark, [.1, .1, .5], [-.42, .84, 2.85]), box(dark, [.1, .1, .5], [.42, .84, 2.85]));
    // cab
    out.push(piece(slab([[1.44, .92], [1.44, 1.72], [1.2, 2.56], [.18, 2.62], [.1, .92]], 1.94, .06), paint), box('#29353a', [1.66, .52, .03], [0, 2.1, 1.36], [-.28, 0, 0]), box(paint, [.05, .56, .06], [0, 2.1, 1.38], [-.28, 0, 0]));
    for (const s of [-1, 1]) {
        out.push(piece(slab([[1.1, 1.72], [.98, 2.38], [.34, 2.4], [.34, 1.72]], .03, 0), '#29353a', [s * .975, 0, 0]), box(dark, [.03, .02, .8], [s * .985, 1.66, .74]), box(dark, [.03, .7, .02], [s * .985, 1.3, .3]), box('#22221e', [.04, .03, .12], [s * .99, 1.52, .42]));
        // mudguards curve over the front wheels
        out.push(piece(slab([[2.86, .86], [2.76, 1.12], [2.5, 1.27], [1.96, 1.27], [1.62, 1.08], [1.32, .72], [.4, .72], [.4, .66], [1.36, .66], [1.7, 1.0], [2.0, 1.19], [2.46, 1.19], [2.7, 1.06], [2.8, .84]], .42, .01), paint, [s * .8, 0, 0]));
        out.push(piece(pipe(.13, .16, .11, 16), IRON, [s * .74, 1.43, 2.62], AHEAD), piece(pipe(.1, .02, .1, 16), '#e4dfc6', [s * .74, 1.43, 2.71], AHEAD));
        out.push(...tyre(s * .84, .47, 2.12, .47, s, light), ...tyre(s * .84, .47, -1.05, .47, s, light, .3), ...tyre(s * .84, .47, -2.1, .47, s, light, .3));
        // the flat bed with its drop sides
        out.push(box(paint, [.06, .62, 3.5], [s * 1.08, 1.42, -1.62]), box(dark, [.05, .05, 3.52], [s * 1.12, 1.73, -1.62]), box(dark, [.05, .05, 3.52], [s * 1.12, 1.42, -1.62]));
        for (let i = 0; i < 5; i++) out.push(box(dark, [.05, .66, .07], [s * 1.12, 1.42, -.05 - i * .78]));
        out.push(box('#5d5b3e', [.18, .46, .34], [s * 1.02, .86, .1]), piece(pipe(.24, .7, .24, 14), dark, [s * .7, .78, -.05], AHEAD));
    }
    out.push(box('#75603f', [2.14, .1, 3.5], [0, 1.1, -1.62]), box(paint, [2.16, .62, .06], [0, 1.42, -3.36]), box(dark, [2.1, .05, .06], [0, 1.62, -3.4]));
    // canvas sags between five hoops
    const hoops = 5, steps = 10, span = 3.42, at = (i: number, k: number): Triple => {
        const t = i / ((hoops - 1) * 2), a = Math.PI * k / steps, sag = i % 2 ? .06 : 0;
        const c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.abs(c) ** .42 * (1.1 - sag * .5), y = 1.72 + Math.max(0, s) ** .55 * (1.18 - sag);
        return [x, y, .06 - t * span];
    };
    for (let i = 0; i < (hoops - 1) * 2; i++) for (let k = 0; k < steps; k++) out.push(cloth([at(i, k), at(i, k + 1), at(i + 1, k), at(i + 1, k + 1)], [[0, 1, 2], [1, 3, 2]], (i + k) % 5 ? canvas : fold));
    const back = Array.from({ length: steps + 1 }, (_, k) => at((hoops - 1) * 2, k)), front = Array.from({ length: steps + 1 }, (_, k) => at(0, k));
    for (let k = 1; k < steps; k++) out.push(cloth([front[0], front[k], front[k + 1]], [[0, 1, 2]], fold), cloth([back[0], back[k], back[k + 1]], [[0, 2, 1]], k === 5 ? '#2a261f' : shade(canvas, -.16)));
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) out.push(line([s * 1.12, 1.78, -.1 - i * .53], [s * 1.12, 1.45, -.1 - i * .53], .008, '#b7a57f'));
    return join(out);
}

/** The British 25-pounder on its round firing platform, with its limber and opened charge cases. */
export function buildTwentyFive(paint: string) {
    const out: BufferGeometry[] = [], dark = shade(paint, -.1), light = shade(paint, .04);
    out.push(piece(new TorusGeometry(1.12, .05, 7, 34), IRON, [0, .06, 0], AHEAD));
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; out.push(line([0, .06, 0], [Math.cos(a) * 1.1, .06, Math.sin(a) * 1.1], .035, IRON)); }
    for (const s of [-1, 1]) {
        out.push(...tyre(s * .86, .56, .1, .56, s, light, .24));
        out.push(piece(slab([[.62, .78], [.42, 1.56], [.34, 1.6], [.5, .5], [.58, .5]], .72, .01), paint, [s * .5, 0, 0]), piece(slab([[.62, .6], [.62, .82], [-1.4, .5], [-3.0, .16], [-3.05, .02], [-1.5, .28]], .1, .02), paint, [s * .27, 0, 0]));
    }
    out.push(box(dark, [1.66, .04, .04], [0, 1.52, .46]), box(dark, [.6, .5, .05], [0, .2, -3.0], [.3, 0, 0]), piece(pipe(.04, 1.5, .04, 8), IRON, [0, .5, .1], ACROSS));
    const up: Triple = [Math.PI / 2 - .34, 0, 0];
    out.push(piece(pipe(.075, 2.3, .062, 14), dark, [0, 1.6, 1.32], up), piece(pipe(.1, .3, .1, 14), IRON, [0, 2.02, 2.5], up), piece(pipe(.05, .02, .05, 12), '#0c0c0c', [0, 2.075, 2.66], up));
    out.push(piece(new BoxGeometry(.3, .5, .34), IRON, [0, 1.13, -.02], [-.34, 0, 0]), piece(pipe(.09, 1.7, .09, 12), paint, [0, 1.12, .62], up), box(dark, [.05, .22, .2], [-.36, 1.45, .1]));
    out.push(piece(new TorusGeometry(.15, .018, 6, 16), IRON, [-.42, 1.0, -.25], [.4, Math.PI / 2, 0]), box('#4b4534', [.26, .06, .26], [-.42, .78, -.75]));
    // empty cases and an open ammunition box
    for (let i = 0; i < 9; i++) out.push(piece(pipe(.05, .3, .05, 10), '#b58d48', [1.3 + (i % 3) * .16, .06 + (i > 5 ? .1 : 0), -1.3 - Math.floor(i % 6 / 3) * .36], [Math.PI / 2, 0, i * .4]));
    out.push(box('#6b6342', [.62, .34, .4], [1.55, .18, -2.3], [0, .3, 0]), box('#7b7350', [.62, .03, .4], [1.55, .46, -2.52], [.9, .3, 0]));
    return join(out);
}

/** The commander's half-track of the desert war, open above, its frame aerial round the sides. */
export function buildHalfTrack(paint: string) {
    const out: BufferGeometry[] = [], dark = shade(paint, -.08), light = shade(paint, .03);
    out.push(piece(slab([[2.28, .72], [2.3, .98], [1.02, 1.36], [.72, 1.42], [.5, 1.86], [-1.9, 1.86], [-2.24, 1.2], [-2.0, .62], [1.4, .54]], 1.22, .03), paint));
    for (const s of [-1, 1]) {
        // sloping side plates over the tracks
        out.push(piece(slab([[.62, 1.1], [.44, 1.84], [-1.86, 1.84], [-2.2, 1.2], [-1.8, 1.02], [.5, 1.02]], .12, .02), light, [s * .76, 0, 0], [0, 0, s * .2]));
        out.push(piece(slab([[2.1, .62], [2.12, .92], [1.0, 1.24], [.96, .62]], .1, .02), paint, [s * .64, 0, 0], [0, s * -.12, 0]));
        out.push(...tyre(s * .82, .45, 1.72, .45, s, paint, .2), piece(slab([[2.3, .84], [2.12, 1.02], [1.36, 1.02], [1.12, .8], [1.16, .76], [1.4, .96], [2.08, .96], [2.26, .8]], .3, .01), paint, [s * .84, 0, 0]));
        const run: [number, number][] = [[.7, .78], [.42, .92], [-1.6, .9], [-2.02, .7], [-1.94, .32], [-1.5, .06], [.1, .06], [.62, .4]];
        run.forEach(([z, y], i) => {
            const [nz, ny] = run[(i + 1) % run.length], long = Math.hypot(nz - z, ny - y), lean = -Math.atan2(ny - y, nz - z);
            for (let k = 0, n = Math.max(1, Math.round(long / .15)); k < n; k++) { const t = (k + .5) / n; out.push(box(k % 2 ? '#3a3632' : '#2d2a27', [.26, .05, long / n - .015], [s * .8, y + (ny - y) * t, z + (nz - z) * t], [lean, 0, 0])); }
        });
        for (let i = 0; i < 5; i++) out.push(piece(pipe(.31, .07, .29, 18), i % 2 ? paint : light, [s * (i % 2 ? .86 : .78), .42, .12 - i * .4], ACROSS), piece(pipe(.09, .1, .07, 10), dark, [s * .88, .42, .12 - i * .4], ACROSS));
        out.push(piece(pipe(.19, .12, .19, 14), dark, [s * .8, .62, .5], ACROSS), box('#1b1b19', [.02, .07, .24], [s * .68, 1.58, .16]), box(dark, [.16, .22, .7], [s * .92, 1.3, -1.0]), box('#6c5b3a', [.06, .06, .9], [s * .93, 1.12, -.3]));
        // the plain cross of the army's vehicles
        out.push(box('#e6e4da', [.02, .3, .1], [s * .86, 1.5, -1.45], [0, 0, s * .2]), box('#e6e4da', [.02, .1, .3], [s * .86, 1.5, -1.45], [0, 0, s * .2]), box('#1a1a19', [.03, .24, .045], [s * .86, 1.5, -1.45], [0, 0, s * .2]), box('#1a1a19', [.03, .045, .24], [s * .86, 1.5, -1.45], [0, 0, s * .2]));
        for (const z of [.35, -.5, -1.4, -1.9]) out.push(line([s * .74, 1.84, z], [s * .8, 2.36, z], .016, dark));
        for (const y of [2.2, 2.36]) out.push(line([s * .79, y, .38], [s * .79, y, -1.95], .02, dark));
        out.push(piece(pipe(.1, .1, .09, 14), '#d9d4bb', [s * .5, 1.02, 2.18], AHEAD));
    }
    out.push(line([-.79, 2.36, .38], [.79, 2.36, .38], .02, dark), line([-.79, 2.36, -1.95], [.79, 2.36, -1.95], .02, dark), box('#1f1e1b', [1.1, .03, 2.0], [0, 1.88, -.72]), box('#6d6146', [.42, .3, .5], [.2, 1.98, -1.4]), box('#4c4a38', [.5, .34, .34], [-.25, 2.02, -.3]));
    out.push(piece(slab([[.62, 1.88], [.56, 2.22], [.5, 2.22], [.52, 1.88]], .8, .01), light), piece(pipe(.03, .9, .025, 8), IRON, [0, 2.14, .9], AHEAD), box(IRON, [.08, .14, .5], [0, 2.12, .3]), piece(pipe(.012, 2.6, .005, 5), IRON, [-.6, 3.1, -1.7], [-.06, 0, .03]));
    out.push(box(dark, [1.0, .02, .5], [0, 1.27, 1.5], [.29, 0, 0]), box(IRON, [1.3, .1, .06], [0, .68, 2.34]));
    return join(out);
}

/** Czech light tank of 1935: riveted plates, a small turret and pairs of little road wheels. */
export function buildSkoda(paint: string) {
    const out: BufferGeometry[] = [], dark = shade(paint, -.08), light = shade(paint, .04), second = '#5b4c33';
    out.push(piece(slab([[2.2, .6], [2.28, .92], [1.42, 1.18], [1.3, 1.62], [-.5, 1.62], [-.7, 1.36], [-2.2, 1.3], [-2.4, .8], [-2.1, .4], [1.9, .4]], 1.46, .02), paint), box(second, [1.48, .04, .9], [0, 1.4, -1.4]));
    for (const s of [-1, 1]) {
        const run: [number, number][] = [[2.36, .82], [2.1, 1.06], [-2.1, 1.02], [-2.44, .78], [-2.2, .34], [-1.8, .06], [1.5, .06], [2.1, .42]];
        run.forEach(([z, y], i) => {
            const [nz, ny] = run[(i + 1) % run.length], long = Math.hypot(nz - z, ny - y), lean = -Math.atan2(ny - y, nz - z);
            for (let k = 0, n = Math.max(1, Math.round(long / .15)); k < n; k++) { const t = (k + .5) / n; out.push(box(k % 2 ? '#403b35' : '#2f2c29', [.32, .05, long / n - .015], [s * .9, y + (ny - y) * t, z + (nz - z) * t], [lean, 0, 0])); }
        });
        for (let i = 0; i < 8; i++) out.push(piece(pipe(.17, .26, .17, 14), i % 2 ? dark : paint, [s * .9, .26, 1.3 - i * .42], ACROSS), piece(pipe(.07, .3, .06, 8), IRON, [s * .92, .26, 1.3 - i * .42], ACROSS));
        for (let i = 0; i < 2; i++) out.push(piece(slab([[.7, .4], [.2, .78], [-.2, .78], [-.7, .4], [-.6, .34], [.6, .34]], .1, .01), dark, [s * 1.06, 0, .67 - i * 1.68]));
        for (let i = 0; i < 4; i++) out.push(piece(pipe(.09, .22, .09, 10), IRON, [s * .9, .92, 1.35 - i * .85], ACROSS));
        for (const z of [2.12, -2.12]) out.push(piece(pipe(.27, .24, .27, 16), paint, [s * .9, .72, z], ACROSS));
        out.push(box(paint, [.42, .03, 4.4], [s * .92, 1.13, -.1]), box('#6c5a38', [.2, .2, .7], [s * 1.0, 1.25, -1.2]), piece(pipe(.1, .1, .1, 12), '#d8d3bb', [s * .92, 1.24, 1.98], AHEAD));
        for (let i = 0; i < 14; i++) out.push(piece(new SphereGeometry(.02, 5, 3), dark, [s * .735, 1.56, 1.2 - i * .13]), piece(new SphereGeometry(.02, 5, 3), dark, [s * .735, 1.22, 1.2 - i * .13]));
    }
    out.push(piece(slab([[.72, 1.62], [.62, 2.1], [-.62, 2.12], [-.78, 1.62]], 1.24, .05), light), piece(pipe(.62, .46, .56, 20), light, [0, 1.86, -.05]), piece(pipe(.26, .24, .25, 16), paint, [-.24, 2.22, -.2]), piece(new SphereGeometry(.25, 14, 8, 0, 6.3, 0, 1.57), dark, [-.24, 2.33, -.2], [0, 0, 0], [1, .5, 1]));
    out.push(box(dark, [.4, .34, .2], [.1, 1.86, .7]), piece(pipe(.055, 1.5, .045, 12), IRON, [.1, 1.88, 1.45], AHEAD), piece(pipe(.022, .4, .022, 7), IRON, [-.32, 1.86, .84], AHEAD), piece(pipe(.022, .4, .022, 7), IRON, [-.42, 1.38, 1.48], AHEAD), piece(new SphereGeometry(.1, 10, 7), dark, [-.42, 1.38, 1.32]), box('#17191a', [.4, .07, .03], [.4, 1.42, 1.38]));
    out.push(box(second, [.5, .03, 1.1], [.5, 1.645, .5]), piece(new TorusGeometry(.3, .02, 5, 18), dark, [0, 2.3, -.1], AHEAD, [2.2, 1.6, 1]));
    return join(out);
}

/** A tank that burned out: rust and soot, the turret thrown askew, a track off and lying in the sand. */
export function buildBurntTank(helmet: Helmet) {
    const german = helmet === 'stahlhelm', g = buildTank(german ? '#7a5a42' : '#7d5f48', helmet), p = g.attributes.position, c = g.attributes.color, base = german ? 1.66 : 1.6;
    const v = new Vector3(), tint = new Color(), soot = new Color('#1c1815'), rust = new Color('#7b4a2c');
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const burnt = .42 + .34 * Math.sin(v.x * 3.1 + v.z * 2.2 + v.y * 2) + .16 * Math.sin(v.x * 9.7 - v.z * 7.3) + (v.y > 1.2 ? .22 : 0);
        tint.fromBufferAttribute(c, i).lerp(rust, .22 + .2 * Math.sin(v.z * 5.1 + v.y * 6)).lerp(soot, Math.min(.92, Math.max(.12, burnt)));
        c.setXYZ(i, tint.r, tint.g, tint.b);
        if (v.y > base - .012 && !(v.z < -1.05 && v.y < 1.68)) {
            v.y -= base; v.applyAxisAngle(new Vector3(0, 1, 0), .7).applyAxisAngle(new Vector3(0, 0, 1), -.26).applyAxisAngle(new Vector3(1, 0, 0), .1);
            v.add(new Vector3(.42, base + .1, .1));
        }
        p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    const extra: BufferGeometry[] = [], random = mulberry32(german ? 5 : 8);
    for (let i = 0; i < 24; i++) extra.push(box(i % 2 ? '#3f352c' : '#2e2823', [.46, .05, .17], [-1.9 - Math.sin(i * .16) * .7, .06, 2.4 - i * .2], [0, Math.cos(i * .16) * .35, (random() - .5) * .2]));
    for (let i = 0; i < 12; i++) extra.push(box('#3d3029', [.2 + random() * .5, .04, .1 + random() * .4], [(random() - .5) * 6, .05, (random() - .5) * 7], [(random() - .5) * .6, random() * 3, (random() - .5) * .6]));
    return join([g, ...extra]);
}

/** Jerry cans, petrol tins, ammunition boxes, a water barrel and a bedroll: what stands beside every vehicle. */
export function buildStores(seed: number) {
    const random = mulberry32(seed), out: BufferGeometry[] = [];
    const can = (x: number, y: number, z: number, turn: number, colour: string) => {
        const c = Math.cos(turn), s = Math.sin(turn);
        out.push(piece(slab([[-.17, 0], [.17, 0], [.17, .4], [.1, .46], [-.17, .46]], .16, .025), colour, [x, y, z], [0, turn, 0]), piece(pipe(.03, .06, .03, 8), IRON, [x + s * .12, y + .48, z + c * .12]));
        for (const k of [-.06, 0, .06]) out.push(piece(new BoxGeometry(.012, .02, .16), shade(colour, -.1), [x + c * k, y + .51, z - s * k], [0, turn, 0]));
    };
    for (let i = 0; i < 7; i++) can(-.95 + (i % 4) * .22, i > 3 ? .47 : 0, (random() - .5) * .08, (random() - .5) * .3, ['#7b6a42', '#8a7a52', '#5d5b3f'][i % 3]);
    for (let i = 0; i < 6; i++) out.push(box(i % 2 ? '#a89f86' : '#968d74', [.24, .36, .24], [.28 + (i % 3) * .26, .18 + (i > 2 ? .37 : 0), -.62 + (random() - .5) * .06], [0, (random() - .5) * .4, 0]));
    for (let i = 0; i < 4; i++) {
        const y = i > 1 ? .27 : 0, x = .32 + (i % 2) * .78 - (i > 1 ? .1 : 0);
        out.push(box('#6d6846', [.72, .25, .36], [x, y + .125, .3], [0, i * .11, 0]), box('#4b4833', [.74, .03, .38], [x, y + .21, .3], [0, i * .11, 0]), box('#d8cfa8', [.2, .08, .01], [x, y + .11, .485], [0, i * .11, 0]));
    }
    out.push(piece(new LatheGeometry([[0, 0], [.24, 0], [.29, .4], [.24, .8], [0, .8]].map(([x, y]) => new Vector2(x, y)), 18), '#7a5c3c', [1.55, 0, -.25]));
    for (const y of [.12, .4, .68]) out.push(piece(new TorusGeometry(y === .4 ? .292 : .262, .016, 5, 20), IRON, [1.55, y, -.25], AHEAD));
    out.push(piece(new CapsuleGeometry(.14, .7, 4, 10), '#8d835f', [-.55, .15, .72], [0, .3, Math.PI / 2]), box('#5f4a32', [.1, .3, .3], [-.5, .15, .72], [0, .3, 0]));
    return join(out);
}

/** An officers' tent: walls, a sagging roof under a second sheet, the door flaps tied back. */
export function buildMarquee(canvas: string) {
    const out: BufferGeometry[] = [], half = 2.1, deep = 2.6, wall = 1.45, tall = 2.75, dark = shade(canvas, -.09), steps = 6;
    const roof = (s: number, z: number, t: number, lift: number): Triple => {
        const sag = Math.sin(t * Math.PI) * .11 + (1 - Math.abs(Math.cos((z / deep) * Math.PI * 1.5))) * .05;
        return [s * (half + lift * 1.4) * (1 - t), wall + (tall - wall) * t - sag + lift - (1 - t) * lift * .5, z];
    };
    for (const [lift, colour, reach] of [[0, canvas, deep], [.2, shade(canvas, .03), deep + .35]] as const) for (const s of [-1, 1]) for (let i = 0; i < steps; i++) for (let k = 0; k < 5; k++) {
        const a = -reach + i / steps * reach * 2, b = -reach + (i + 1) / steps * reach * 2;
        out.push(cloth([roof(s, a, k / 5, lift), roof(s, b, k / 5, lift), roof(s, b, (k + 1) / 5, lift), roof(s, a, (k + 1) / 5, lift)], s > 0 ? [[0, 3, 1], [1, 3, 2]] : [[0, 1, 3], [1, 2, 3]], (i + k) % 4 ? colour : shade(colour, -.025)));
    }
    for (const s of [-1, 1]) {
        for (let i = 0; i < 8; i++) { const a = -deep + i * deep / 4, b = a + deep / 4, w = .05 * (i % 2 ? 1 : -1); out.push(cloth([[s * (half + w), 0, a], [s * (half - w), 0, b], [s * half, wall, b], [s * half, wall, a]], s > 0 ? [[0, 3, 1], [1, 3, 2]] : [[0, 1, 3], [1, 2, 3]], i % 2 ? dark : canvas)); }
        out.push(cloth([[s * half, 0, deep], [s * half, wall, deep], [s * .55, tall - .55, deep], [s * 1.15, 0, deep + .3]], s > 0 ? [[0, 1, 2], [0, 2, 3]] : [[0, 2, 1], [0, 3, 2]], dark));
        out.push(cloth([[s * half, 0, -deep], [s * half, wall, -deep], [0, tall, -deep], [0, 0, -deep]], s > 0 ? [[0, 2, 1], [0, 3, 2]] : [[0, 1, 2], [0, 2, 3]], dark));
        for (let i = 0; i < 5; i++) { const z = -deep + i * deep / 2; out.push(line([s * half, wall, z], [s * (half + 1.35), .04, z * 1.06], .011, '#9b8a66'), piece(pipe(.025, .24, .018, 5), '#5b432c', [s * (half + 1.35), .09, z * 1.06], [0, 0, s * -.4])); }
        for (const z of [-deep - .3, deep + .3]) out.push(line([0, tall + .15, z], [s * 1.0, .04, z * 1.65], .011, '#9b8a66'));
    }
    out.push(cloth([[-.55, tall - .55, deep], [.55, tall - .55, deep], [0, tall, deep]], [[0, 1, 2]], dark), box('#8a7b5b', [half * 1.9, .03, deep * 1.9], [0, .02, 0]));
    for (const z of [-deep, deep]) out.push(piece(pipe(.045, tall + .25, .04, 8), '#6d4d30', [0, tall / 2 + .1, z]));
    // a camp table, a lamp and a folded cot just inside
    out.push(box('#6a4d32', [1.1, .05, .7], [.9, .74, .9]), box('#5a4029', [.05, .74, .6], [.45, .37, .9]), box('#5a4029', [.05, .74, .6], [1.35, .37, .9]), box('#d9cda8', [.5, .02, .36], [.8, .78, .9], [0, .2, 0]), box('#6b6844', [.7, .3, 1.7], [-1.3, .3, -.4]), box('#8d8866', [.66, .12, .4], [-1.3, .5, -1]));
    return join(out);
}

/** Camouflage net on six poles, eight metres by six: cords, rags and guy ropes. */
export function buildNet(tones: [string, string, string]) {
    const random = mulberry32(77), out: BufferGeometry[] = [], wide = 4, deep = 3;
    const poles: [number, number, number][] = [[-3.4, -2.4, 2.5], [0, -2.6, 2.9], [3.4, -2.3, 2.6], [-3.3, 2.4, 2.35], [.2, 2.6, 2.75], [3.4, 2.3, 2.4]];
    const height = (x: number, z: number) => {
        let peak = 0, sum = 0;
        for (const [px, pz, h] of poles) { const w = 1 / (.12 + (x - px) ** 2 + (z - pz) ** 2); sum += w; peak += w * h; }
        const near = Math.min(...poles.map(([px, pz]) => Math.hypot(x - px, z - pz))), edge = Math.max(0, Math.abs(x) - 3.3, Math.abs(z) - 2.4);
        return peak / sum - Math.min(.55, near * .2) - edge * 1.35;
    };
    const at = (i: number, k: number): Triple => { const x = -wide + i * .5, z = -deep + k * .5; return [x, height(x, z), z]; };
    for (let i = 0; i <= 16; i++) for (let k = 0; k <= 12; k++) { if (i < 16) out.push(line(at(i, k), at(i + 1, k), .008, '#6f6549')); if (k < 12) out.push(line(at(i, k), at(i, k + 1), .008, '#6f6549')); }
    const spots: number[] = [], paint: number[] = [], tint = new Color();
    for (let n = 0; n < 3400; n++) {
        const x = (random() - .5) * wide * 2, z = (random() - .5) * deep * 2;
        if (random() < .28 + .3 * Math.sin(x * 1.7 + z * 2.2)) continue;
        const y = height(x, z), a = random() * 6.3, l = .045 + random() * .085, w = .014 + random() * .026, c = Math.cos(a), s = Math.sin(a), up = (random() - .5) * .12;
        const q: Triple[] = [[x - c * l - s * w, y - up, z - s * l + c * w], [x - c * l + s * w, y - up, z - s * l - c * w], [x + c * l + s * w, y + up - .04, z + s * l - c * w], [x + c * l - s * w, y + up - .04, z + s * l + c * w]];
        for (const v of [0, 1, 2, 0, 2, 3]) spots.push(...q[v]);
        tint.set(tones[Math.floor(random() * 3)]).multiplyScalar(.85 + random() * .3);
        for (let v = 0; v < 6; v++) paint.push(tint.r, tint.g, tint.b);
    }
    const rags = new BufferGeometry();
    rags.setAttribute('position', new BufferAttribute(new Float32Array(spots), 3));
    rags.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3));
    rags.computeVertexNormals();
    out.push(rags);
    for (const [x, z, h] of poles) out.push(piece(pipe(.035, h, .03, 7), '#6d4d30', [x, h / 2, z]), line([x, h, z], [x * 1.32 + Math.sign(x) * .5, .04, z * 1.5], .012, '#8f7f5c'));
    return join(out);
}

/** A trestle table with a pinned map, pencils, a mug and a field telephone. */
export function buildMapTable() {
    const out: BufferGeometry[] = [], wood = '#7a5b3b';
    for (let i = 0; i < 5; i++) out.push(box(i % 2 ? wood : '#6d5033', [2.3, .045, .22], [0, .84, -.46 + i * .23]));
    for (const s of [-1, 1]) for (const z of [-1, 1]) out.push(line([s * .82, .82, z * .1], [s * .9, 0, z * .52], .032, '#5c4229'));
    for (const s of [-1, 1]) out.push(box('#5c4229', [.05, .05, .8], [s * .86, .42, 0]));
    out.push(box('#ded0a6', [1.5, .012, .86], [-.12, .872, .02], [0, .04, 0]));
    // contour lines and the two fronts
    for (let i = 0; i < 7; i++) out.push(piece(new TorusGeometry(.1 + i * .05, .004, 3, 26), '#a88b5b', [-.42 + i * .03, .88, -.04], AHEAD, [1.5, .8, 1]));
    for (let i = 0; i < 9; i++) out.push(box('#9c3d2c', [.026, .008, .085], [.28 + Math.sin(i * .8) * .03, .882, -.32 + i * .08]), box('#30548a', [.026, .008, .085], [.4 + Math.sin(i * .7 + 1) * .03, .882, -.32 + i * .08]));
    out.push(box('#4b4a33', [.26, .16, .18], [.92, .95, .26], [0, -.3, 0]), piece(new CapsuleGeometry(.03, .18, 3, 8), '#1d1d1b', [.92, 1.06, .26], [0, -.3, Math.PI / 2]), piece(pipe(.045, .09, .045, 12), '#d8d4c4', [-1, .91, -.3]), box('#6e4a2b', [.24, .05, .3], [-.98, .89, .22], [0, .4, 0]));
    for (let i = 0; i < 3; i++) out.push(piece(pipe(.006, .17, .006, 5), ['#a5342a', '#26466e', '#c9a64a'][i], [.1 + i * .06, .885, .32], [Math.PI / 2, 0, .4 + i * .5]));
    return join(out);
}

/** The two-armed periscope that let an officer look over a parapet. */
export function buildScissors() {
    const out: BufferGeometry[] = [], green = '#6b6745';
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .4; out.push(line([0, 1.15, 0], [Math.cos(a) * .55, 0, Math.sin(a) * .55], .026, '#6d5335')); }
    out.push(piece(pipe(.05, .3, .05, 10), IRON, [0, 1.2, 0]), box(green, [.2, .12, .12], [0, 1.4, 0]));
    for (const s of [-1, 1]) out.push(piece(pipe(.04, .56, .035, 10), green, [s * .12, 1.68, 0], [0, 0, s * -.2]), box(green, [.08, .1, .12], [s * .18, 1.96, .03]), piece(pipe(.03, .04, .03, 12), '#6f8a94', [s * .18, 1.96, .1], AHEAD), piece(pipe(.022, .1, .022, 9), IRON, [s * .06, 1.42, -.1], AHEAD));
    return join(out);
}

/** A Czech hedgehog: three angle irons bolted across one another. */
export function buildHedgehog() {
    const out: BufferGeometry[] = [], rust = ['#5d4334', '#6a4a37', '#523c30'], u = Math.SQRT1_2;
    const ways: Triple[] = [[u, .62, .33], [-u, .62, .33], [0, .62, -.78]];
    ways.forEach((w, i) => {
        const way = new Vector3(...w).normalize(), long = 1.95;
        for (const [a, b] of [[.13, .02], [.02, .13]]) {
            const g = new BoxGeometry(a, b, long).translate(a > b ? .055 : 0, a > b ? 0 : .055, 0).lookAt(way);
            out.push(piece(g, rust[i], [0, .62, 0]));
        }
        // notched feet keep it from sinking
        for (const end of [-1, 1]) out.push(piece(new BoxGeometry(.24, .03, .2).lookAt(way), '#46362c', [way.x * end * long * .49, .62 + way.y * end * long * .49, way.z * end * long * .49]));
    });
    out.push(box('#4a392e', [.3, .3, .03], [.02, .64, .05], [.5, .4, .3]), box('#4a392e', [.3, .3, .03], [-.02, .62, -.05], [-.4, -.5, .2]));
    return join(out);
}

/** Dry camel-thorn on the hummock of sand it has caught. */
export function buildScrub(seed: number) {
    const random = mulberry32(seed), out: BufferGeometry[] = [];
    out.push(piece(new SphereGeometry(.62, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), '#c4a676', [.1, -.03, 0], [0, 0, 0], [1.25, .2, .9]));
    for (let i = 0; i < 46; i++) {
        const a = random() * 6.3, lean = .3 + random() * 1.05, long = .24 + random() * .4, r = random() * .2;
        const c = Math.cos(a), s = Math.sin(a), g = new ConeGeometry(.02 + random() * .016, long, 3).translate(0, long / 2, 0);
        out.push(piece(g, ['#7a7348', '#8f8456', '#645f3c', '#a0905f'][i % 4], [c * r, .05, s * r], [s * lean, 0, -c * lean]));
        if (i % 3 === 0) out.push(piece(new ConeGeometry(.035, .16, 4), '#8c8858', [c * (r + Math.sin(lean) * long * .8), .06 + Math.cos(lean) * long * .8, s * (r + Math.sin(lean) * long * .8)], [s * lean * .5, a, -c * lean * .5]));
    }
    return join(out);
}

/** Barbed wire on screw pickets: six metres of an apron fence. */
export function buildApron() {
    const out: BufferGeometry[] = [], wire = '#58524a';
    const spot = (i: number, k: number): Triple => [-3 + i * 1.5, k === 1 ? 1.15 : .12, (k - 1) * 1.05];
    for (let i = 0; i < 5; i++) {
        out.push(piece(pipe(.025, 1.35, .02, 6), '#443d34', [-3 + i * 1.5, .62, 0], [0, 0, (i % 3 - 1) * .06]));
        for (const s of [-1, 1]) out.push(piece(pipe(.018, .4, .014, 5), '#443d34', [-3 + i * 1.5, .15, s * 1.05]), line([-3 + i * 1.5, 1.15, 0], [-3 + i * 1.5, .15, s * 1.05], .007, wire));
        if (i < 4) for (const s of [-1, 1]) for (const t of [.12, .45, .8]) {
            const y = 1.15 - t, a: Triple = [spot(i, 1)[0], y, s * 1.05 * t], b: Triple = [spot(i + 1, 1)[0], y, s * 1.05 * t], sag: Triple = [(a[0] + b[0]) / 2, y - .07, s * 1.05 * t];
            out.push(line(a, sag, .007, wire), line(sag, b, .007, wire));
            for (const k of [.25, .5, .75]) out.push(piece(new BoxGeometry(.006, .06, .006), '#6b645a', [a[0] + 1.5 * k, y - .07 * (1 - Math.abs(k - .5) * 2), s * 1.05 * t], [k * 4, 0, .8]));
        }
    }
    const coil = new CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => { const a = i / 48 * Math.PI * 20; return new Vector3(-3 + i / 8, .42 + Math.cos(a) * .4, Math.sin(a) * .4); }));
    out.push(piece(new TubeGeometry(coil, 200, .008, 3), wire));
    return join(out);
}

/** A petrol drum, dented and rusting. */
export const buildDrum = () => join([
    piece(new CylinderGeometry(.29, .29, .88, 20), '#5c5a3e', [0, .44, 0]), ...[.05, .3, .58, .84].map(y => piece(new TorusGeometry(.295, .017, 5, 22), '#4c4a34', [0, y, 0], AHEAD)), piece(pipe(.035, .03, .035, 8), IRON, [.14, .89, .05]),
]);
