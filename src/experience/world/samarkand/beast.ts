/* An Indian elephant in metres, standing on the ground and looking along +z. The legs are apart so that they can walk. */
import { CatmullRomCurve3, CylinderGeometry, LatheGeometry, SphereGeometry, TubeGeometry, BufferGeometry, Float32BufferAttribute, Vector2, Vector3 } from 'three';
import { join, piece, type Triple } from '../../battle/machines';

const SKIN = '#7d756d', SOFT = '#8d8078', NAIL = '#c3b7a2', IVORY = '#eee3c8';

/** Skin drawn over a row of upright rings along z: [z, height of the middle, half width, half height]. */
function loft(rings: [number, number, number, number][], sides = 22) {
    const at: number[] = [], index: number[] = [], line = new CatmullRomCurve3(rings.map(([z, y]) => new Vector3(0, y, z))), size = new CatmullRomCurve3(rings.map(([, , w, h]) => new Vector3(w, h, 0)));
    const n = rings.length * 4;
    for (let i = 0; i <= n; i++) {
        const p = line.getPoint(i / n), s = size.getPoint(i / n);
        for (let j = 0; j <= sides; j++) { const a = j / sides * Math.PI * 2; at.push(Math.sin(a) * s.x, p.y + Math.cos(a) * s.y, p.z); }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(at, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
}

/** A tube that grows thinner towards its end, with rings in the skin. */
function trunk(points: Triple[], from: number, to: number, folds = 0) {
    const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p))), steps = 40, round = 14;
    const g = new TubeGeometry(curve, steps, 1, round), p = g.attributes.position, middle = new Vector3();
    for (let i = 0; i < p.count; i++) {
        const u = Math.floor(i / (round + 1)) / steps, r = (from + (to - from) * u ** .8) * (1 + folds * Math.sin(u * 95) * .5);
        curve.getPointAt(u, middle);
        p.setXYZ(i, middle.x + (p.getX(i) - middle.x) * r, middle.y + (p.getY(i) - middle.y) * r, middle.z + (p.getZ(i) - middle.z) * r);
    }
    g.computeVertexNormals();
    return g;
}

export function buildElephant() {
    const out: BufferGeometry[] = [
        piece(loft([[-1.62, 1.72, .06, .08], [-1.52, 1.7, .4, .46], [-1.2, 1.66, .64, .72], [-.6, 1.62, .77, .8], [0, 1.62, .82, .83], [.6, 1.72, .75, .8], [1.05, 1.86, .58, .66], [1.36, 2.02, .45, .54], [1.62, 2.16, .47, .56], [1.92, 2.2, .45, .54], [2.16, 2.08, .36, .47], [2.36, 1.9, .24, .33], [2.44, 1.82, .1, .16]]), SKIN),
        piece(trunk([[0, 1.98, 2.18], [0, 1.6, 2.52], [0, 1.05, 2.62], [0, .56, 2.58], [0, .24, 2.62], [0, .16, 2.86], [0, .27, 3]], .25, .062, .035), SOFT),
        piece(trunk([[0, 1.86, -1.56], [0, 1.4, -1.74], [0, .86, -1.7]], .05, .018), SKIN), piece(new SphereGeometry(.045, 8, 6), '#2b2623', [0, .82, -1.7], [0, 0, 0], [1, 2.6, 1]),
        piece(new SphereGeometry(.24, 16, 12), SOFT, [0, 1.5, 2.12], [.4, 0, 0], [.72, .5, 1]),
    ];
    for (const s of [-1, 1]) {
        out.push(
            piece(new SphereGeometry(.27, 18, 14), SKIN, [s * .17, 2.58, 1.84], [0, 0, 0], [.9, .85, 1]),
            piece(new SphereGeometry(1, 20, 14), SOFT, [s * .56, 2.04, 1.44], [.12, s * -.62, s * .16], [.055, .52, .4]),
            piece(new SphereGeometry(.036, 10, 8), '#1d1512', [s * .395, 2.16, 2.12]), piece(new SphereGeometry(.062, 10, 8), '#6b635c', [s * .37, 2.165, 2.1]),
            piece(trunk([[s * .22, 1.72, 2.22], [s * .3, 1.42, 2.52], [s * .3, 1.28, 2.86], [s * .24, 1.36, 3.16]], .06, .014), IVORY),
        );
    }
    return join(out);
}

/** One leg hanging from its joint, so that it swings from the hip. */
export function buildLeg() {
    const out: BufferGeometry[] = [piece(new LatheGeometry([[0, -1.62], [.235, -1.62], [.25, -1.56], [.225, -1.42], [.19, -1.18], [.2, -.92], [.235, -.6], [.29, -.2], [.27, .1], [.1, .24], [0, .25]].map(([r, y]) => new Vector2(r, y)), 18), SKIN)];
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .42; out.push(piece(new SphereGeometry(.045, 8, 6), NAIL, [Math.sin(a) * .235, -1.55, Math.cos(a) * .235], [0, a, 0], [1, 1.1, .5])); }
    return join(out);
}

/** The cloth over the back with its border, and the girth rope. */
export function buildSaddleCloth(colour: string) {
    const over = (r: number, long: number, tint: string, z: number, reach: number) => piece(new CylinderGeometry(r, r, long, 30, 1, true, Math.PI - reach / 2, reach).rotateX(Math.PI / 2), tint, [0, 1.63, z], [0, 0, 0], [1, 1.02, 1]);
    const out: BufferGeometry[] = [over(.865, 1.3, colour, -.1, 3.5), over(.872, .1, '#d9aa4e', -.7, 3.5), over(.872, .1, '#d9aa4e', .5, 3.5), over(.868, .16, '#1f6f7c', -.1, 3.5), over(.85, .07, '#b89a68', -.1, 6.28)];
    return join(out.map(g => { g.computeVertexNormals(); return g; }));
}
