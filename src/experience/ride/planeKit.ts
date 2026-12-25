/* Aircraft of the airlift in metres, facing +z, wheels on y = 0: the Douglas C-54 and the Soviet fighter that comes to look at it. */
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../battle/machines';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const tone = new Color();

/** One ring of a skin: its middle, half its width and half its height. */
interface Ring { x?: number; y: number; z: number; wide: number; high: number }

/** Skin drawn over rings from the tail to the nose. Every panel has a colour of its own, so that boots, glass and anti-glare paint end sharply. */
export function skin(rings: Ring[], sides: number, paint: (ring: number, side: number) => string, power = 1) {
    const at: number[] = [], normal: number[] = [], colour: number[] = [];
    const spot = (r: Ring, i: number) => { const a = i / sides * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = (v: number) => Math.sign(v) * Math.abs(v) ** power; return [(r.x ?? 0) + f(c) * r.wide, r.y + f(s) * r.high, r.z]; };
    const facing = (k: number, i: number) => {
        const a = i / sides * Math.PI * 2, r = rings[k], p = rings[Math.max(0, k - 1)], q = rings[Math.min(rings.length - 1, k + 1)], run = q.z - p.z || 1, c = Math.cos(a), s = Math.sin(a);
        const x = c / Math.max(r.wide, .02), y = s / Math.max(r.high, .02), l = Math.hypot(x, y) || 1, lean = -((q.wide - p.wide) * Math.abs(c) + (q.high - p.high) * Math.abs(s)) / run - (q.y - p.y) / run * s, m = Math.hypot(1, lean);
        return [x / l / m, y / l / m, lean / m];
    };
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < sides; i++) {
        tone.set(paint(k, i));
        for (const [u, v] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) { at.push(...spot(rings[k + v], i + u)); normal.push(...facing(k + v, i + u)); colour.push(tone.r, tone.g, tone.b); }
    }
    const g = new BufferGeometry();
    for (const [name, list] of [['position', at], ['normal', normal], ['color', colour]] as const) g.setAttribute(name, new BufferAttribute(new Float32Array(list), 3));
    return g;
}

/** A wing or tail surface: sections from the root to the tip, each a thin rounded profile. `chord` runs along z, `z` is the middle of the profile. */
export function surface(sections: { x: number; y: number; z: number; chord: number; thick: number }[], paint: (part: number, along: number, top: boolean) => string) {
    const outline: [number, number][] = [[.5, 0], [.46, .3], [.36, .43], [.16, .5], [-.1, .42], [-.32, .22], [-.5, .02], [-.32, -.12], [-.1, -.2], [.16, -.24], [.36, -.22], [.46, -.14]];
    const at: number[] = [], colour: number[] = [], n = outline.length;
    const spot = (s: typeof sections[number], i: number) => { const [z, y] = outline[i % n]; return [s.x, s.y + y * s.thick, s.z + z * s.chord]; };
    for (let k = 0; k < sections.length - 1; k++) for (let i = 0; i < n; i++) {
        const flip = sections[k + 1].x > sections[k].x, a = spot(sections[k], i), b = spot(sections[k], i + 1), c = spot(sections[k + 1], i), d = spot(sections[k + 1], i + 1);
        tone.set(paint(k, i / n, i < n / 2));
        for (const p of flip ? [a, b, c, c, b, d] : [a, c, b, c, d, b]) { at.push(...p); colour.push(tone.r, tone.g, tone.b); }
    }
    const last = sections[sections.length - 1], flip = last.x > sections[0].x;
    for (let i = 1; i < n - 1; i++) { const t = [spot(last, 0), spot(last, i), spot(last, i + 1)]; for (const p of flip ? t : t.reverse()) { at.push(...p); colour.push(tone.r, tone.g, tone.b); } }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(colour), 3));
    g.computeVertexNormals();
    return g;
}

/** Star, bars and the blue field of the US Air Force, flat in the xy plane. */
function insignia(size: number, at: Triple, turn: Triple) {
    const out: BufferGeometry[] = [], blue = '#1f3260', white = '#f1efe8', flat = (g: BufferGeometry, colour: string, z: number) => piece(g.translate(0, 0, z), colour);
    out.push(flat(new BoxGeometry(size * 4.2, size * 1.16, .012), blue, 0), flat(new BoxGeometry(size * 4, size * .96, .016), white, 0), flat(new BoxGeometry(size * 4, size * .3, .02), '#a8322c', 0), flat(new CylinderGeometry(size * 1.08, size * 1.08, .026, 30).rotateX(Math.PI / 2), blue, 0));
    const star: number[] = [], corner = (i: number) => { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? size * .39 : size; return [Math.cos(a) * r, Math.sin(a) * r, 0]; };
    for (let i = 0; i < 10; i++) for (const s of [1, -1]) { const p = [[0, 0, 0], corner(i), corner(i + 1)]; for (const q of s > 0 ? p : p.reverse()) star.push(q[0], q[1], s * .017); }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(star), 3));
    g.computeVertexNormals();
    out.push(piece(g, white));
    const all = join(out);
    // the bars run along the fuselage or across the wing
    return piece2(all, at, turn);
}
const piece2 = (g: BufferGeometry, at: Triple, [x, y, z]: Triple) => g.rotateZ(z).rotateX(x).rotateY(y).translate(...at);

export const ENGINES: Triple[] = [[-9.1, 3.02, 3.4], [-4.7, 2.72, 3.9], [4.7, 2.72, 3.9], [9.1, 3.02, 3.4]];

/** The Skymaster with its gear up: bare metal, black boots on the leading edges, exhaust stains behind the engines. */
export function buildSkymaster() {
    const metal = ['#c3c7ca', '#b7bcc0', '#cdd0d2', '#bcc1c4'], dark = '#2a2f33', glass = '#1d2830', out: BufferGeometry[] = [];
    const shape: [number, number, number, number][] = [[-15.7, 4.75, .06, .1], [-15.2, 4.7, .24, .34], [-14, 4.55, .5, .66], [-12.4, 4.32, .8, 1], [-10.4, 4.02, 1.14, 1.34], [-8.2, 3.76, 1.45, 1.6], [-6, 3.63, 1.66, 1.72], [-3.6, 3.6, 1.76, 1.76], [-1.4, 3.6, 1.76, 1.76], [.8, 3.6, 1.76, 1.76], [3, 3.6, 1.76, 1.76], [5.2, 3.6, 1.76, 1.76], [7.2, 3.6, 1.76, 1.76], [8.6, 3.59, 1.74, 1.76], [9.5, 3.56, 1.69, 1.73], [10.3, 3.46, 1.58, 1.6], [11, 3.3, 1.42, 1.36], [11.8, 3.12, 1.16, 1.06], [12.5, 2.98, .78, .72], [12.9, 2.92, .4, .38], [13.05, 2.9, .04, .04]];
    const sides = 32;
    out.push(skin(shape.map(([z, y, wide, high]) => ({ z, y, wide, high })), sides, (k, i) => {
        const up = (i + .5) / sides * 360, side = up > 90 && up < 270 ? 180 - up : up > 270 ? up - 360 : up, z = shape[k][0];
        // windscreen, side windows and the dull green panel in front of them
        if (z >= 9.4 && z < 10.9 && side > 33 && side < 62) return glass;
        if (z >= 8.5 && z < 9.6 && side > 33 && side < 56) return glass;
        if (z >= 10.9 && side > 40) return '#4c5341';
        if (z < -13) return metal[1];
        return metal[(k * 5 + Math.floor(i / 4) * 3) % 4];
    }));
    for (const s of [-1, 1]) {
        for (let i = 0; i < 7; i++) out.push(piece(new SphereGeometry(.24, 12, 8), glass, [s * 1.68, 4.05, 6.4 - i * 1.9], [0, 0, 0], [.42, 1.15, .95]));
        // wing: a straight middle, then outer panels that rise and narrow
        const wing = [[1.2, 2.45, .2, 5.7, .92], [5, 2.62, .1, 5.2, .8], [9.2, 3, -.05, 4.3, .62], [13.4, 3.4, -.2, 3.3, .44], [16.8, 3.73, -.32, 2.35, .28], [17.8, 3.83, -.38, 1.3, .14]].map(([x, y, z, chord, thick]) => ({ x: x * s, y, z, chord, thick }));
        out.push(surface(wing, (k, i, top) => i < .09 || i > .9 ? '#23272a' : k > 3 ? metal[1] : metal[(k + Math.floor(i * 12) + (top ? 0 : 2)) % 4]));
        out.push(surface([[.3, 5, -13, 3.1, .34], [3.2, 5.08, -13.15, 2.5, .26], [5.6, 5.15, -13.3, 1.7, .16], [6.2, 5.17, -13.4, .9, .08]].map(([x, y, z, chord, thick]) => ({ x: x * s, y, z, chord, thick })), (_, i) => i < .09 || i > .9 ? '#23272a' : metal[Math.floor(i * 6) % 4]));
        // the lines of ailerons, flaps and elevators
        out.push(box('#7d8387', [7.6, .02, .05], [s * 6.4, 2.93, -1.55], [0, s * .06, s * .085]), box('#7d8387', [6.6, .02, .05], [s * 13.3, 3.45, -1.35], [0, s * .13, s * .1]), box('#7d8387', [5, .02, .04], [s * 3.4, 5.16, -13.95], [0, s * .1, s * .02]));
        out.push(insignia(.5, [s * 1.66, 3.72, -7.2], [0, s * (Math.PI / 2 - .13), 0]));
        // the big door on the left
        if (s > 0) for (const [y, z, h, l] of [[4.55, -4.9, .05, 2.4], [2.55, -4.9, .05, 2.4], [3.55, -3.7, 2, .05], [3.55, -6.1, 2, .05]]) out.push(box('#5f666b', [.06, h, l], [1.73, y, z], [0, 0, 0]));
        for (const [x, y, z] of ENGINES.filter(e => e[0] * s > 0)) {
            const ring = (dz: number, r: number, dy = 0) => ({ x, y: y + dy, z: z + dz, wide: r, high: r });
            out.push(skin([ring(-5.2, .04, .16), ring(-4, .36, .1), ring(-2.6, .62, .04), ring(-1.4, .74), ring(-.6, .8), ring(-.55, .85), ring(.2, .87), ring(.75, .83), ring(1, .7)], 22, (k, i) => k === 4 ? dark : k < 3 && i > 13 && i < 20 ? '#5d5c59' : k === 7 ? '#8f9599' : metal[(k + Math.floor(i / 5)) % 4]));
            out.push(piece(new CylinderGeometry(.7, .7, .05, 22), '#15181a', [x, y, z + .86], AHEAD), piece(new SphereGeometry(.26, 14, 10), '#6d7377', [x, y, z + 1.12], [0, 0, 0], [1, 1, 1.35]), piece(new TorusGeometry(.72, .07, 8, 26), '#9aa0a4', [x, y, z + .98]));
            for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; out.push(box('#33383b', [.13, .4, .1], [x + Math.sin(a) * .42, y + Math.cos(a) * .42, z + .9], [0, 0, -a])); }
            // soot from the exhausts on the top of the wing
            for (const w of [-.32, .32]) out.push(box('#6f706c', [.24, .02, 2.8], [x + w, y + .32 - (Math.abs(x) > 6 ? .05 : 0), -.7], [.045, 0, s * .08]));
        }
    }
    // fin with its fillet, a rudder line, a loop aerial and wires
    out.push(piece(slab([[-10.4, 5.1], [-12.3, 5.75], [-13.4, 8.3], [-14, 8.75], [-15, 8.7], [-15.9, 7.4], [-16, 5.6], [-15.3, 4.7]], .3, .1), metal[0]), box('#7d8387', [.33, 3.3, .04], [0, 6.75, -14.6], [-.1, 0, 0]), piece(slab([[-10.2, 5.06], [-12.2, 5.76], [-13.36, 8.34], [-13.66, 8.5], [-12.6, 5.7]], .32, .08), '#23272a'));
    out.push(piece(new SphereGeometry(.34, 12, 8), '#2f3437', [0, 5.42, 6.2], [0, 0, 0], [.6, .6, 1.5]), piece(pipe(.025, .9, .015, 6), dark, [0, 5.75, 3.2]), box('#3a3f42', [.012, .012, 17], [0, 6.85, -5.4], [.17, 0, 0]));
    out.push(insignia(1.05, [12.4, 3.62, .1], [-Math.PI / 2, 0, 0]).rotateZ(0));
    return join(out);
}

/** Its wheels, let down for the landing. */
export function buildLegs() {
    const out: BufferGeometry[] = [], strut = '#8d9396', tyre = '#1c1d1e';
    const wheel = (x: number, z: number, r: number) => out.push(piece(new TorusGeometry(r * .7, r * .32, 10, 24), tyre, [x, r, z], [0, Math.PI / 2, 0]), piece(pipe(r * .5, .2, r * .5, 16), '#a9aeb1', [x, r, z], ACROSS));
    for (const s of [-1, 1]) {
        for (const w of [-.36, .36]) wheel(s * 4.7 + w, -.9, .56);
        out.push(piece(pipe(.13, 2, .13, 12), strut, [s * 4.7, 1.5, -.9]), piece(pipe(.07, 1.9, .07, 8), strut, [s * 4.7, 1.6, -.1], [.75, 0, 0]), box('#b7bcc0', [.05, 1, 1.7], [s * 4.05, 1.95, -.6], [0, 0, s * -.12]), box('#b7bcc0', [.05, 1, 1.7], [s * 5.35, 1.95, -.6], [0, 0, s * .12]));
    }
    for (const w of [-.24, .24]) wheel(w, 9.3, .42);
    out.push(piece(pipe(.1, 1.7, .1, 12), strut, [0, 1.2, 9.3]), piece(pipe(.06, 1.4, .06, 8), strut, [0, 1.4, 8.8], [-.6, 0, 0]));
    return join(out);
}

/** Three broad blades. */
export const buildBlades = () => join([0, 1, 2].flatMap(i => {
    const a = i / 3 * Math.PI * 2, put = (g: BufferGeometry) => g.rotateZ(a);
    return [put(box('#25282a', [.34, 1.7, .06], [0, 1.02, 0], [0, .5, 0])), put(box('#d8b23c', [.3, .16, .062], [0, 1.9, 0], [0, .3, 0]))];
}));

/** A Yak, green above and blue below, with red stars. */
export function buildYak() {
    const top = '#5c6a55', low = '#8fa3b0', out: BufferGeometry[] = [];
    const shape: [number, number, number, number][] = [[-4.4, .3, .05, .2], [-3.4, .24, .2, .36], [-2, .14, .33, .48], [-.6, .06, .4, .56], [.6, 0, .43, .56], [1.8, 0, .44, .5], [3, 0, .4, .44], [3.6, 0, .3, .32], [4, 0, .05, .05]];
    out.push(skin(shape.map(([z, y, wide, high]) => ({ z, y, wide, high })), 20, (k, i) => k > 6 ? '#b9342a' : i < 10 ? top : low));
    out.push(piece(new SphereGeometry(.4, 14, 8), '#26343c', [0, .5, .1], [0, 0, 0], [.8, .95, 2.1]));
    for (const s of [-1, 1]) {
        out.push(surface([[.3, -.24, .5, 2.4, .3], [2.6, -.08, .36, 1.9, .2], [4.3, .06, .2, 1.1, .1], [4.65, .09, .15, .5, .05]].map(([x, y, z, chord, thick]) => ({ x: x * s, y, z, chord, thick })), (_, _i, up) => up ? top : low));
        out.push(surface([[.1, .4, -3.5, 1.1, .1], [1.3, .42, -3.6, .7, .06], [1.6, .42, -3.65, .3, .03]].map(([x, y, z, chord, thick]) => ({ x: x * s, y, z, chord, thick })), (_, _i, up) => up ? top : low));
        for (const y of [.12, -.2]) out.push(piece(new CylinderGeometry(.42, .42, .015, 5), '#c02a22', [s * 3.1, y > 0 ? .1 : -.16, .4], [0, 0, s * .09]));
        out.push(piece(new CylinderGeometry(.3, .3, .02, 5), '#c02a22', [s * .3, .2, -2.3], [0, 0, Math.PI / 2]));
    }
    out.push(piece(slab([[-3, .5], [-3.7, 1.5], [-4.1, 1.62], [-4.5, 1.3], [-4.5, .3]], .1, .03), top), piece(new CylinderGeometry(1.35, 1.35, .01, 26), '#3a3f3d', [0, 0, 3.86], AHEAD, [1, .2, 1]));
    return join(out);
}

/** A handkerchief on four strings with a bar of chocolate under it. */
export function buildParachute() {
    const out: BufferGeometry[] = [], cloth = new SphereGeometry(.42, 12, 6, 0, Math.PI * 2, 0, 1.25), p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * .75 + Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 4) * .04);
    cloth.computeVertexNormals();
    out.push(piece(cloth, '#f4f1e8', [0, .75, 0]), piece(cloth.clone().scale(-1, 1, 1), '#d9d5c8', [0, .74, 0]));
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + .78; out.push(box('#cfcabd', [.012, .92, .012], [Math.cos(a) * .19, .4, Math.sin(a) * .19], [Math.sin(a) * .42, 0, -Math.cos(a) * -.42])); }
    out.push(box('#6b3f24', [.2, .05, .12], [0, -.04, 0], [.2, .5, .3]), box('#c9ccd0', [.21, .052, .05], [0, -.04, .02], [.2, .5, .3]));
    return join(out);
}
