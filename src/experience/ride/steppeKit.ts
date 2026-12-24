/* The winter steppe, in metres: felt tents, reeds, marker poles, old stone figures, a cart that lost its wheel. */
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DodecahedronGeometry, IcosahedronGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { join, piece, pipe, slab, wheel, type Triple } from '../battle/machines';
import { dice } from './track';

const lathe = (points: [number, number][], sides = 28) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

/** A felt tent 5.6 m across: lattice wall, two layers of felt, ropes, a painted door and snow on the crown. */
export const buildYurt = (great: boolean) => () => {
    const felt = great ? '#e9dfca' : '#cfc3ab', dark = great ? '#b99d74' : '#a4937a', rope = '#7c6748', band = great ? '#8f2f2a' : '#7a5a3c', R = 2.8, out: BufferGeometry[] = [];
    out.push(piece(lathe([[R + .04, 0], [R + .07, .5], [R + .05, 1.2], [R, 1.62]]), felt));
    out.push(piece(lathe([[R + .16, 1.5], [R + .1, 1.62], [R * .8, 2.1], [R * .52, 2.62], [R * .3, 2.92], [.62, 3.02]]), felt));
    // the upper felt is laid on in four pieces
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; out.push(piece(new CylinderGeometry(.03, .03, R * 1.06, 5), dark, [Math.sin(a) * R * .66, 2.24, Math.cos(a) * R * .66], [Math.cos(a) * .98, 0, -Math.sin(a) * .98])); }
    for (const [y, r] of [[.42, .1], [.95, .1], [1.44, .07]]) out.push(piece(new TorusGeometry(R + r, .022, 5, 40), rope, [0, y, 0], [Math.PI / 2, 0, 0]));
    out.push(piece(lathe([[R + .085, 1.12], [R + .1, 1.14], [R + .1, 1.32], [R + .075, 1.34]]), band));
    out.push(piece(new TorusGeometry(.6, .06, 8, 26), '#6a4327', [0, 3.05, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 4; i++) out.push(piece(new TorusGeometry(.6, .025, 5, 14, Math.PI), '#6a4327', [0, 3.05, 0], [0, i / 4 * Math.PI, 0], [1, .45, 1]));
    out.push(piece(new CylinderGeometry(.52, .52, .02, 20), '#241c16', [0, 3.04, 0]));
    // snow lies on the lee side
    out.push(piece(new SphereGeometry(R * 1.06, 22, 8, 1.7, 2.3, .62, .56), '#f3f6fa', [0, .35, 0], [0, 0, 0], [1, .98, 1]));
    out.push(piece(lathe([[R + .75, 0], [R + .5, .16], [R + .1, .34], [R, .34]]), '#edf1f6'));
    // the door
    out.push(box([1.12, 1.66, .16], [0, .83, R - .02], '#5b3520'), box([.86, 1.46, .1], [0, .8, R + .06], great ? '#9c3b2c' : '#7b5230'));
    for (const x of [-.2, .2]) out.push(box([.3, 1.24, .04], [x, .8, R + .12], great ? '#b8893e' : '#8d6a42'));
    out.push(box([1.4, .16, .3], [0, 1.72, R + .02], '#5b3520'), box([1.5, .09, .5], [0, 1.83, R + .1], '#f1f4f8'));
    for (let i = 0; i < 10; i++) {
        const a = (i + .5) / 10 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
        if (c > .9) continue;
        out.push(piece(pipe(.03, .5, .025, 5), '#6a5238', [s * (R + .7), .2, c * (R + .7)], [c * .4, 0, -s * .4]), piece(pipe(.012, 1.75, .012, 4), rope, [s * (R + .42), .82, c * (R + .42)], [-c * .42, 0, s * .42]));
    }
    return join(out);
};
export const buildGreatYurt = buildYurt(true), buildPlainYurt = buildYurt(false);

/** Blades drawn as thin leaves, bent to all sides. */
function blades(seed: number, count: number, tall: number, reach: number, low: string, high: string, plume?: string) {
    const random = dice(seed), at: number[] = [], paint: number[] = [], foot = new Color(low), tip = new Color(high), head = new Color(plume ?? high), c = new Color();
    const put = (x: number, y: number, z: number, colour: Color) => { at.push(x, y, z); paint.push(colour.r, colour.g, colour.b); };
    for (let i = 0; i < count; i++) {
        const a = random() * 6.28, r = Math.sqrt(random()) * reach, x = Math.cos(a) * r, z = Math.sin(a) * r, h = tall * (.6 + random() * .5), bend = .1 + random() * .28, way = a + (random() - .5) * 1.4, w = .0055 + random() * .005;
        const dx = Math.cos(way), dz = Math.sin(way), sx = -dz * w, sz = dx * w, parts = 3;
        for (let k = 0; k < parts; k++) {
            const t = k / parts, u = (k + 1) / parts, p = [x + dx * bend * h * t * t, h * t, z + dz * bend * h * t * t], q = [x + dx * bend * h * u * u, h * u, z + dz * bend * h * u * u], n = 1 - t * .6, m = k === parts - 1 ? .12 : 1 - u * .6;
            c.copy(foot).lerp(tip, t);
            const e = new Color().copy(foot).lerp(tip, u);
            put(p[0] - sx * n, p[1], p[2] - sz * n, c); put(p[0] + sx * n, p[1], p[2] + sz * n, c); put(q[0] + sx * m, q[1], q[2] + sz * m, e);
            put(p[0] - sx * n, p[1], p[2] - sz * n, c); put(q[0] + sx * m, q[1], q[2] + sz * m, e); put(q[0] - sx * m, q[1], q[2] - sz * m, e);
        }
        if (plume && random() < .6) {
            const px = x + dx * bend * h, pz = z + dz * bend * h, s = .011 + random() * .008;
            for (const [ex, ez] of [[s, 0], [0, s]]) { put(px - ex, h * .9, pz - ez, head); put(px + ex, h * .9, pz + ez, head); put(px + dx * .1, h * 1.14, pz + dz * .1, tip); }
        }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3));
    g.computeVertexNormals();
    // lit as one soft tuft, not blade by blade
    const n = g.attributes.normal;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * .25, .9, n.getZ(i) * .25);
    return g;
}
export const buildReeds = () => blades(11, 64, 2.3, .85, '#8d7447', '#cfb27a', '#a98d68');
export const buildGrass = () => blades(5, 74, .6, .42, '#a08a5c', '#e2d3a8');
export const buildScrub = () => blades(29, 40, .7, .3, '#8a7663', '#b7a48f');

/** A pole with a rag on it: the ice is safe between two of these. */
export const buildMarker = () => join([
    piece(pipe(.045, 2.6, .028, 7), '#4e3a28', [0, 1.2, 0], [.04, 0, .05]), box([.02, .34, .52], [.1, 2.18, -.28], '#a23a2c', [.1, .3, .12]), box([.02, .2, .34], [.16, 1.92, -.5], '#8b2f25', [.3, .7, .3]),
    piece(new SphereGeometry(.34, 10, 6), '#eef2f7', [0, 0, 0], [0, 0, 0], [1, .4, 1]),
]);

/** One of the stone men that Turkic herders set up on the steppe centuries before. */
export function buildBalbal() {
    const stone = '#8d8880', out: BufferGeometry[] = [];
    out.push(piece(slab([[-.18, -.2], [.2, -.2], [.23, .9], [.16, 1.16], [-.12, 1.16], [-.2, .9]], .62, .1), stone), piece(new SphereGeometry(.25, 12, 10), stone, [0, 1.38, .01], [0, 0, 0], [.92, 1.22, .86]));
    out.push(box([.07, .2, .08], [0, 1.4, .22], '#7f7a72'), box([.34, .05, .07], [0, 1.51, .19], '#7f7a72'), box([.24, .04, .06], [0, 1.27, .21], '#6b665f'), box([.62, .1, .1], [0, .72, .2], '#7f7a72'), piece(pipe(.08, .16, .06, 8), '#7f7a72', [.04, .84, .27]));
    out.push(piece(new SphereGeometry(.24, 10, 6), '#f2f5f9', [0, 1.6, -.02], [0, 0, 0], [1, .42, 1]), piece(new SphereGeometry(.7, 14, 6), '#edf1f6', [0, 0, -.1], [0, 0, 0], [1.3, .34, 1]));
    return join(out);
}

const chipped = (radius: number, seed: number, detail = 1) => {
    const g = new IcosahedronGeometry(radius, detail), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 7.3 + seed) * Math.cos(p.getZ(i) * 6.1 + seed * 2) + Math.sin(p.getY(i) * 9 + seed)) * .11; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
    g.computeVertexNormals();
    return g;
};
/** A boulder with a cap of snow. */
export const buildBoulder = () => join([
    piece(chipped(.8, 3, 2), '#7b756e', [0, .22, 0], [0, 0, 0], [1.05, .85, .95]), piece(chipped(.42, 8), '#857f77', [.78, .06, .35]), piece(chipped(.3, 5), '#6f6a64', [-.72, .02, .5]),
    piece(chipped(.72, 4, 2), '#f4f7fb', [-.03, .52, -.06], [0, 0, 0], [1, .52, .92]), piece(new SphereGeometry(1.25, 16, 6), '#eaeff5', [0, -.06, -.1], [0, 0, 0], [1.1, .2, 1]),
]);

/** Snow the wind has laid across the road, steep on the lee side. */
export function buildDrift() {
    const g = new SphereGeometry(1, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * (2.5 + Math.sin(z * 5) * .3) + y * .5 * Math.sin(z * 2), y ** 1.7 * .52 * (1 + .3 * Math.sin(x * 5 + z * 3)) - .05, z * (1.3 + Math.sin(x * 4) * .18) + y * .7); }
    g.computeVertexNormals();
    const out = piece(g, '#ffffff'), tone = out.attributes.color, high = out.attributes.position;
    // its foot has the colour of the ground, so that it grows out of it
    for (let i = 0; i < tone.count; i++) { const k = Math.min(1, Math.max(0, high.getY(i) * 3.4)); tone.setXYZ(i, .69 + k * .2, .72 + k * .19, .79 + k * .16); }
    return out;
}

/** Ice too thin to carry anybody: dark, bare of snow and full of cracks. */
export function buildThinIce() {
    const random = dice(41), out: BufferGeometry[] = [], edge = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2, r = .82 + Math.sin(a * 3 + 1) * .1 + random() * .14; return [Math.cos(a) * r, Math.sin(a) * r]; });
    const at: number[] = [], paint: number[] = [], heart = new Color('#071a24'), rim = new Color('#2a5a6d');
    edge.forEach(([x, z], i) => { const [u, w] = edge[(i + 1) % edge.length]; at.push(0, 0, 0, u, 0, w, x, 0, z); for (const c of [heart, rim, rim]) paint.push(c.r, c.g, c.b); });
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3));
    g.computeVertexNormals();
    out.push(g);
    for (let i = 0; i < 9; i++) { let a = i / 9 * 6.28 + random() * .5, x = 0, z = 0; for (let k = 0; k < 4; k++) { const l = .16 + random() * .1, u = x + Math.cos(a) * l, w = z + Math.sin(a) * l; out.push(piece(new BoxGeometry(.016 - k * .003, .004, l), '#d8ecf4', [(x + u) / 2, .006, (z + w) / 2], [0, Math.atan2(u - x, w - z), 0])); x = u; z = w; a += (random() - .5) * 1.1; } }
    return join(out);
}

/** Plates of broken ice in open water. */
export function buildFloes() {
    const random = dice(9), out: BufferGeometry[] = [piece(new CylinderGeometry(1, 1.05, .02, 18), '#16303d', [0, .02, 0])];
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28 + random() * .4, r = .35 + random() * .62; out.push(piece(new CylinderGeometry(.2 + random() * .2, .22 + random() * .2, .07, 5), i % 3 ? '#cfe2ec' : '#a9c8d6', [Math.cos(a) * r, .06 + random() * .05, Math.sin(a) * r], [(random() - .5) * .7, random() * 6, (random() - .5) * .7])); }
    return join(out);
}

/** An arba with a broken wheel, its sacks in the snow. */
export function buildBrokenCart() {
    const wood = '#6f5138', dark = '#4c3726', out: BufferGeometry[] = [], move = (parts: BufferGeometry[], m: (g: BufferGeometry) => BufferGeometry) => parts.forEach(g => out.push(m(g)));
    const bed: BufferGeometry[] = [box([1.4, .08, 2.2], [0, .95, 0], wood), box([.09, .09, 3.6], [-.5, .9, 1], dark), box([.09, .09, 3.6], [.5, .9, 1], dark), piece(pipe(.06, 1.9, .06, 8), dark, [0, .82, 0], [0, 0, Math.PI / 2])];
    for (const x of [-.72, .72]) { bed.push(box([.06, .06, 2.2], [x, 1.45, 0], wood)); for (let i = 0; i < 6; i++) bed.push(box([.05, .5, .05], [x, 1.2, -1 + i * .4], wood)); }
    for (const [x, z, k] of [[-.3, -.6, 1], [.32, -.5, .9], [0, .1, 1.05], [-.3, .7, .9]]) bed.push(piece(new SphereGeometry(.34, 10, 8), k > 1 ? '#c2a87c' : '#b39a70', [x, 1.22, z], [0, x * 3, 0], [k, .8, 1.25]));
    move(bed, g => g.translate(0, -.9, 0).rotateZ(-.3).translate(0, .72, 0));
    move(wheel(.92, 14, '#7b5a3c'), g => g.rotateZ(-.3).translate(-.98, .95, 0));
    move(wheel(.92, 14, '#7b5a3c'), g => g.rotateZ(Math.PI / 2 - .1).rotateY(.4).translate(1.75, .14, -.8));
    out.push(piece(new SphereGeometry(1.3, 14, 6), '#edf1f6', [.6, -.04, 0], [0, 0, 0], [1.2, .16, 1.5]));
    return join(out);
}
export const buildSacks = () => join([[0, 0, 0, 1], [.62, .1, .5, .9], [-.35, .62, 1.7, 1.05]].map(([x, z, turn, k]) => piece(new SphereGeometry(.36, 12, 9), '#bfa57a', [x, .24, z], [0, turn, 0], [k, .72, 1.35])).concat([piece(new CylinderGeometry(.5, .75, .05, 12), '#dcc48f', [.2, .03, .5])]));

/** The bales and boxes on a camel's back. */
export const buildLoad = () => join([
    ...[-1, 1].flatMap(s => [piece(new BoxGeometry(.42, .62, .95, 2, 2, 2), '#8d6a44', [s * .5, 1.42, -.05], [0, 0, s * .16]), piece(new BoxGeometry(.44, .05, .97), '#4c3726', [s * .5, 1.5, -.05], [0, 0, s * .16]), piece(pipe(.16, .9, .16, 10), '#a5502f', [s * .3, 1.86, -.05], [Math.PI / 2, 0, 0])]),
    piece(new BoxGeometry(.7, .06, 1.1), '#7d2f2a', [0, 1.8, -.05]),
]);

/** Pines are far away here: a leafless saxaul thicket, seen as twisted stems. */
export function buildSaxaul() {
    const random = dice(17), out: BufferGeometry[] = [];
    // every stem bends twice on its way up and ends in fine twigs
    for (let i = 0; i < 11; i++) {
        let a = random() * 6.28, lean = .2 + random() * .5, x = 0, y = 0, z = 0;
        for (let k = 0; k < 4; k++) {
            const l = (.42 - k * .07) * (.8 + random() * .5), dx = Math.cos(a) * Math.sin(lean) * l, dy = Math.cos(lean) * l, dz = Math.sin(a) * Math.sin(lean) * l, r = .034 - k * .008;
            out.push(piece(pipe(r, l * 1.06, r * .72, 5), k > 2 ? '#b3a89c' : '#7b6b5e', [x + dx / 2, y + dy / 2, z + dz / 2], [Math.sin(a) * lean, 0, -Math.cos(a) * lean]));
            x += dx; y += dy; z += dz;
            if (k) for (let t = 0; t < 2; t++) { const b = a + (random() - .5) * 3, m = lean + random() * .7, s = .22 + random() * .2; out.push(piece(pipe(.009, s, .004, 4), t ? '#c9c4bd' : '#8d7d6f', [x + Math.cos(b) * Math.sin(m) * s / 2, y + Math.cos(m) * s / 2, z + Math.sin(b) * Math.sin(m) * s / 2], [Math.sin(b) * m, 0, -Math.cos(b) * m])); }
            a += (random() - .5) * 1.8; lean = Math.max(.05, Math.min(1.1, lean + (random() - .45) * .6));
        }
    }
    return join(out);
}

/** The courier's leather case with the Emir's seal, hung behind the saddle, and his rolled blanket. */
export const buildSatchel = () => join([
    piece(new BoxGeometry(.13, .3, .36, 1, 2, 2), '#6b3f25', [.31, 1.12, -.42], [0, 0, .12]), piece(new BoxGeometry(.135, .13, .37), '#54301c', [.32, 1.22, -.42], [0, 0, .12]), piece(new CylinderGeometry(.04, .04, .03, 12), '#a5281f', [.4, 1.12, -.42], [0, 0, Math.PI / 2]),
    piece(pipe(.1, .62, .1, 12), '#7d6a52', [0, 1.6, -.5], [0, 0, Math.PI / 2]), ...[-.2, .2].map(x => piece(pipe(.105, .05, .105, 12), '#3d2a1d', [x, 1.6, -.5], [0, 0, Math.PI / 2])),
]);

/** Otrar on its mound: long walls of rammed clay with round towers, half buried in snow. */
export function buildOtrar() {
    const clay = '#b0967a', shade = '#9c8369', out: BufferGeometry[] = [], snow = '#eef2f7';
    out.push(piece(new CylinderGeometry(74, 98, 9, 40), '#d9dde2', [0, 4, 0], [0, 0, 0], [1.5, 1, .8]));
    for (let i = 0; i < 26; i++) {
        const a = i / 26 * Math.PI * 2, b = (i + 1) / 26 * Math.PI * 2, x = Math.cos(a) * 104, z = Math.sin(a) * 54, u = Math.cos(b) * 104, w = Math.sin(b) * 54, long = Math.hypot(u - x, w - z), way = Math.atan2(u - x, w - z);
        if (z > 45 && Math.abs(x) < 22) { out.push(box([16, 17, 7], [0, 16, 54], clay), box([6.4, 9, 7.4], [0, 12.5, 54.1], '#4a3728'), box([17, 1, 8], [0, 25, 54], snow)); }
        out.push(piece(new CylinderGeometry(3.1, 4.1, 14, 14), i % 2 ? clay : shade, [x, 14, z]), piece(new CylinderGeometry(3.4, 3.2, 1, 14), snow, [x, 21.3, z]));
        out.push(box([2.6, 10.5, long], [(x + u) / 2, 13, (z + w) / 2], i % 2 ? shade : clay, [0, way, 0]), box([3, .7, long], [(x + u) / 2, 18.5, (z + w) / 2], snow, [0, way, 0]));
    }
    const random = dice(31);
    for (let i = 0; i < 34; i++) { const a = random() * 6.28, r = Math.sqrt(random()) * .8, w = 7 + random() * 9, h = 4 + random() * 7, x = Math.cos(a) * r * 100, z = Math.sin(a) * r * 50; out.push(box([w, h, w * .8], [x, 9 + h / 2, z], i % 3 ? clay : '#c0a88b', [0, random() * .5, 0]), box([w + .3, .6, w * .8 + .3], [x, 9 + h, z], snow, [0, 0, 0])); }
    // one blue dome over the governor's palace and a minaret
    out.push(box([18, 15, 18], [14, 17, -6], '#c0a88b'), piece(new CylinderGeometry(7.4, 7.8, 5, 24), '#3a7f8c', [14, 26.5, -6]), piece(new SphereGeometry(7.6, 24, 12, 0, 6.3, 0, 1.6), '#4a9aa3', [14, 28.8, -6], [0, 0, 0], [1, 1.15, 1]));
    out.push(piece(new CylinderGeometry(1.7, 2.8, 32, 16), '#b99d7c', [-34, 24, -4]), piece(new CylinderGeometry(2.5, 1.9, 2.6, 16), '#4a9aa3', [-34, 40.6, -4]), piece(new DodecahedronGeometry(1.8, 1), '#4a9aa3', [-34, 42.8, -4]));
    return join(out);
}
