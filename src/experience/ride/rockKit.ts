/* Broken rock and wolves, in metres. */
import { BufferAttribute, BufferGeometry, Color, ConeGeometry, IcosahedronGeometry, SphereGeometry, Vector3 } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { join, piece, pipe, type Triple } from '../battle/machines';
import { skin } from './planeKit';
import { dice, mix, smooth } from './track';

/** One block as it broke off: flat faces that meet in worn edges, beds of the old lava, a dusty top. */
function block(seed: number, detail: number, at: Triple, size: Triple, sink: number) {
    const random = dice(seed), g = mergeVertices(new IcosahedronGeometry(1, detail).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position, v = new Vector3(), q = new Vector3();
    const planes = Array.from({ length: 13 }, (_, i) => { const y = 1 - (i + .5) / 13 * 2, a = i * 2.4 + random() * 1.1, r = Math.sqrt(1 - y * y); return { n: new Vector3(Math.cos(a) * r, y + (random() - .5) * .5, Math.sin(a) * r).normalize(), d: .62 + random() * .3 }; });
    const cell = Float32Array.from({ length: 512 }, () => random()), noise = (x: number, y: number, z: number) => {
        const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, w = y - j, t = z - k, f = (a: number) => a * a * (3 - 2 * a), c = (a: number, b: number, e: number) => cell[(a & 7) + ((b & 7) << 3) + ((e & 7) << 6)];
        const s = (e: number) => mix(mix(c(i, j, e), c(i + 1, j, e), f(u)), mix(c(i, j + 1, e), c(i + 1, j + 1, e), f(u)), f(w));
        return mix(s(k), s(k + 1), f(t)) - .5;
    };
    const depths: number[] = [];
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).normalize();
        let near = 9, next = 9;
        for (const { n, d } of planes) { const c = n.dot(v); if (c < .08) continue; const r = d / c; if (r < near) { next = near; near = r; } else if (r < next) next = r; }
        // edges are chipped, faces have steps where a bed ends
        const edge = 1 - smooth(next - near, 0, .09); q.copy(v).multiplyScalar(near);
        const bed = q.y * 7 + noise(q.x * 1.4 + 3, 2, q.z * 1.4) * 2.2, step = (smooth(bed - Math.floor(bed), .72, .9) - .4) * .035, chip = noise(q.x * 4 + 9, q.y * 4, q.z * 4) * .1 + noise(q.x * 9, q.y * 9 + 5, q.z * 9) * .07;
        const r = near - edge * (.045 + Math.abs(chip) * .9) + step + chip * .55;
        depths.push(step * 9 + chip * 4 - edge * .1);
        p.setXYZ(i, v.x * r * size[0] + at[0], Math.max(v.y * r * size[1] + at[1], -sink), v.z * r * size[2] + at[2]);
    }
    g.computeVertexNormals();
    const paint = new Float32Array(p.count * 3), c = new Color(), dust = new Color('#c39a7d'), dark = new Color('#604840'), red = new Color('#8d6250'), pale = new Color('#a97f68'), n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const up = n.getY(i), y = p.getY(i); c.copy(red).lerp(pale, smooth(depths[i], -.1, .3)).lerp(dark, smooth(-depths[i], .02, .3) * .75).lerp(dust, smooth(up, .55, .92) * .8 + (1 - smooth(y, 0, .24)) * .5).multiplyScalar(1.6).toArray(paint, i * 3); }
    g.setAttribute('color', new BufferAttribute(paint, 3));
    return g;
}
/** Lays a print over every face from the side it looks to. Each splinter keeps most of its own flat light, so that the rock looks broken and not modelled. */
function printed(g: BufferGeometry, patch: number) {
    const out = g.index ? g.toNonIndexed() : g, p = out.attributes.position, n = out.attributes.normal, uv = new Float32Array(p.count * 2), a = new Vector3(), b = new Vector3(), c = new Vector3();
    for (let i = 0; i < p.count; i += 3) {
        a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c);
        c.copy(b).normalize();
        for (let k = i; k < i + 3; k++) { a.fromBufferAttribute(n, k).lerp(c, .62).normalize(); n.setXYZ(k, a.x, a.y, a.z); }
        const x = Math.abs(b.x), y = Math.abs(b.y), z = Math.abs(b.z);
        for (let k = i; k < i + 3; k++) uv.set((y > x && y > z ? [p.getX(k), p.getZ(k)] : x > z ? [p.getZ(k), p.getY(k)] : [p.getX(k), p.getY(k)]).map(v => v / patch), k * 2);
    }
    out.setAttribute('uv', new BufferAttribute(uv, 2));
    return out;
}
/** A boulder of about a metre and what has fallen off it, half buried in blown sand. */
export const buildBrokenRock = (seed: number, fine = true) => () => {
    const random = dice(seed * 31 + 7), parts = [block(seed, fine ? 13 : 8, [0, .42, 0], [1.12 + random() * .2, .92 + random() * .3, 1 + random() * .2], .12)];
    if (fine) for (let i = 0; i < 9; i++) { const a = random() * 6.28, r = 1.05 + random() * .75, s = .09 + random() ** 2 * .27; parts.push(block(seed * 9 + i, 3, [Math.cos(a) * r, s * .35, Math.sin(a) * r], [s * 1.3, s, s], .05)); }
    return printed(join(parts), fine ? 1.3 : .8);
};

// ─── Wolves ────────────────────────────────────────────────────────────────
const COAT = ['#4f4d49', '#6d6a63', '#8b867a', '#aaa291', '#c5bcab'];
/** The body with neck, head and hanging tail; the legs run on their own. Shoulder height .8 m. */
export function buildWolf() {
    const random = dice(17), rows: [number, number, number, number][] = [[-.6, .7, .03, .04], [-.55, .69, .1, .12], [-.42, .68, .135, .175], [-.24, .665, .125, .16], [-.06, .655, .135, .175], [.12, .64, .165, .23], [.26, .65, .185, .265], [.38, .69, .185, .255], [.48, .74, .165, .22], [.57, .785, .135, .17], [.65, .81, .115, .135], [.73, .815, .1, .108], [.8, .8, .076, .084], [.87, .782, .052, .058], [.96, .768, .044, .046], [1.03, .764, .034, .036], [1.05, .764, .008, .01]];
    const rings = rows.flatMap(([z, y, wide, high], i) => { const next = rows[i + 1]; return next && i < 10 ? [0, .5].map(t => { const shag = i > 4 && i < 10 ? 1 + (random() - .3) * .1 : 1 + (random() - .5) * .04; return { z: mix(z, next[0], t), y: mix(y, next[1], t), wide: mix(wide, next[2], t) * shag, high: mix(high, next[3], t) * shag }; }) : [{ z, y, wide, high }]; });
    const paint = (ring: number, side: number) => {
        const up = Math.sin((side + .5) / 22 * Math.PI * 2), z = rings[ring].z, tone = up > .72 ? 0 : up > .35 ? 1 : up > -.2 ? 2 : up > -.6 ? 3 : 4;
        if (z > .78) return z > 1.0 ? '#1d1b1a' : up > .55 ? '#6b675f' : '#cfc7b6';
        return COAT[Math.min(4, Math.max(0, tone + (random() < .3 ? 1 : random() < .2 ? -1 : 0)))];
    };
    const tail = [[-.92, .3, .012], [-.88, .34, .045], [-.8, .43, .062], [-.7, .54, .06], [-.6, .64, .045], [-.52, .69, .03]].map(([z, y, r]) => ({ z, y, wide: r, high: r * 1.5 }));
    const out = [skin(rings, 22, paint), skin(tail, 10, (ring, side) => ring < 2 ? '#3b3936' : side < 5 ? COAT[1] : COAT[3])];
    for (const s of [-1, 1]) {
        out.push(piece(new ConeGeometry(.042, .115, 5), '#55524c', [s * .068, .945, .635], [-.25, 0, -s * .22], [1, 1, .55]), piece(new ConeGeometry(.026, .08, 5), '#a08f80', [s * .067, .935, .652], [-.25, 0, -s * .22], [1, 1, .4]), piece(new SphereGeometry(.011, 6, 5), '#e0b04a', [s * .058, .838, .775]));
        // the ruff stands out behind the jaw
        for (let i = 0; i < 7; i++) out.push(piece(new ConeGeometry(.035, .17, 4), COAT[2 + i % 3], [s * (.12 + (i % 3) * .022), .84 - i * .055, .54 - (i % 2) * .05], [-2.1, 0, -s * (.9 + i * .12)]));
    }
    for (let i = 0; i < 26; i++) out.push(piece(new ConeGeometry(.02, .1, 4), COAT[i % 2], [(random() - .5) * .12, .9 - Math.abs(.25 - (i / 26 - .3)) * .16, i / 26 * 1.02 - .48], [-1.9 + random() * .3, 0, (random() - .5) * .5]));
    return join(out);
}
/** A leg hanging from its joint: the hock of a hind leg bends backwards. */
export const buildWolfLeg = (hind: boolean) => () => join(hind
    ? [piece(pipe(.045, .3, .078, 9), COAT[2], [0, -.13, .05], [-.38, 0, 0], [.8, 1, 1.5]), piece(pipe(.024, .22, .036, 8), COAT[3], [0, -.32, .03], [.62, 0, 0]), piece(pipe(.022, .2, .024, 8), COAT[3], [0, -.49, -.03], [-.06, 0, 0]), piece(new SphereGeometry(.036, 8, 6), COAT[2], [0, -.59, 0], [0, 0, 0], [1, .6, 1.5])]
    : [piece(pipe(.034, .28, .062, 9), COAT[2], [0, -.12, 0], [.12, 0, 0], [.8, 1, 1.3]), piece(pipe(.022, .3, .03, 8), COAT[3], [0, -.39, -.01], [-.05, 0, 0]), piece(new SphereGeometry(.037, 8, 6), COAT[2], [0, -.55, .02], [0, 0, 0], [1, .6, 1.5])]);

/** Ice that gives way without breaking: a star of cracks with one long arm. */
export function buildCrack() {
    const random = dice(9), at: number[] = [], tone: number[] = [], up: number[] = [];
    const arm = (x: number, z: number, way: number, long: number, wide: number, deep: number) => {
        let left = long;
        while (left > 0) {
            const l = Math.min(left, .22 + random() * .5), w = wide * (left / long), turn = way + (random() - .5) * 1.1, nx = x + Math.sin(turn) * l, nz = z + Math.cos(turn) * l, ox = Math.cos(turn) * w, oz = -Math.sin(turn) * w;
            for (const [a, b] of [[x + ox, z + oz], [nx + ox * .8, nz + oz * .8], [x - ox, z - oz], [x - ox, z - oz], [nx + ox * .8, nz + oz * .8], [nx - ox * .8, nz - oz * .8]]) { at.push(a, 0, b); up.push(0, 1, 0); const pale = random() < .35 ? .8 : .1; tone.push(.1 + pale * .8, .2 + pale * .8, .27 + pale * .73); }
            if (deep && random() < .55) arm(nx, nz, turn + (random() < .5 ? 1 : -1) * (.6 + random() * .5), left * .5, w * .7, deep - 1);
            x = nx; z = nz; left -= l;
        }
    };
    for (let i = 0; i < 6; i++) arm(0, 0, i / 6 * 6.28 + random(), i ? 1.2 + random() * 1.8 : 4.6, .035, 2);
    const g = new BufferGeometry();
    for (const [name, list] of [['position', at], ['normal', up], ['color', tone]] as const) g.setAttribute(name, new BufferAttribute(new Float32Array(list), 3));
    return g;
}
