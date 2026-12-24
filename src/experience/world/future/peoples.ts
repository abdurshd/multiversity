/* Six of the four hundred peoples who sit on the council, and the balcony each delegation gets. In metres, facing +z. */
import { CatmullRomCurve3, ConeGeometry, IcosahedronGeometry, LatheGeometry, OctahedronGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';

const limb = (points: Triple[], radius: number, colour: string, steps = 7, sides = 5) => piece(new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), steps, radius, sides), colour);
const turned = (profile: [number, number][], sides = 18) => new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), sides);
/** Seen from across the hall, so small parts stay coarse. */
const ball = (r: number) => r < .06 ? new SphereGeometry(r, 6, 4) : new SphereGeometry(r, 10, 7);

/** Cloaked and long-necked, with a crest like a fan. */
export function buildTall() {
    const cloak = turned([[.02, 0], [.5, 0], [.44, .5], [.3, 1.15], [.34, 1.42], [.2, 1.56], [.08, 1.6]], 27), p = cloak.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), k = 1 + Math.sin(a * 9) * .075 * (1 - y / 1.6); p.setX(i, x * k); p.setZ(i, z * k); }
    cloak.computeVertexNormals();
    const out: BufferGeometry[] = [piece(cloak, '#ffffff'), piece(turned([[.36, 1.38], [.4, 1.44], [.2, 1.58]], 24), '#d8b45a'), limb([[0, 1.5, 0], [0, 1.75, -.03], [0, 2.02, .05]], .06, '#9fb0b8'), piece(ball(.15), '#9fb0b8', [0, 2.13, .08], [0, 0, 0], [.8, 1.15, 1.1])];
    for (const s of [-1, 1]) out.push(piece(ball(.035), '#fff3c4', [s * .075, 2.15, .21]), limb([[s * .3, 1.38, .05], [s * .42, 1.05, .2], [s * .22, .92, .4]], .045, '#9fb0b8'));
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; out.push(piece(new ConeGeometry(.035, .42, 5), '#d8b45a', [Math.sin(a) * .28, 2.24 + Math.cos(a) * .2, -.05], [-.2, 0, -a])); }
    return join(out);
}

/** A bell that swims through the air, trailing ribbons. */
export function buildBell() {
    const out: BufferGeometry[] = [piece(turned([[0, 1.95], [.3, 1.88], [.5, 1.68], [.56, 1.42], [.48, 1.3], [.4, 1.38], [.36, 1.55], [0, 1.66]], 30), '#ffffff'), piece(ball(.17), '#fff0b8', [0, 1.5, 0])];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); out.push(limb([[c * .44, 1.36, s * .44], [c * .56, 1.0, s * .5], [c * .38, .66, s * .44], [c * .5, .26 + (i % 3) * .1, s * .36]], .016, i % 2 ? '#ffffff' : '#bfe9e4', 8, 4)); }
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + .5; out.push(limb([[Math.cos(a) * .12, 1.45, Math.sin(a) * .12], [Math.cos(a) * .2, 1.0, Math.sin(a) * .16], [Math.cos(a + 1) * .16, .5, Math.sin(a + 1) * .16]], .04, '#e6f4f2', 7, 5)); }
    return join(out);
}

/** A mind in stone: a cluster of prisms over a slow dish. */
export function buildCrystal() {
    const out: BufferGeometry[] = [piece(turned([[0, .16], [.42, .22], [.46, .3], [0, .3]], 24), '#59646f')];
    for (const [x, z, h, r, lean] of [[0, 0, 1.6, .24, 0], [.24, .06, 1.05, .15, -.3], [-.22, .1, .95, .14, .32], [.05, .24, .7, .12, -.1], [-.08, -.22, 1.15, .15, .14], [.26, -.16, .7, .1, -.42]]) out.push(piece(new OctahedronGeometry(1), '#ffffff', [x, .45 + h * .5, z], [lean * .4, x * 3, lean], [r, h * .56, r]));
    return join(out);
}

/** Low, many-legged and plated, its small head raised. */
export function buildPlated() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) out.push(piece(ball(.32 - Math.abs(i - 1.6) * .045), i % 2 ? '#ffffff' : '#dcdcdc', [0, .78 + Math.sin(i * .7) * .08, .42 - i * .25], [.2, 0, 0], [1, .72, .8]));
    out.push(limb([[0, .9, .5], [0, 1.3, .68], [0, 1.55, .62]], .09, '#ffffff'), piece(ball(.16), '#ffffff', [0, 1.62, .68], [0, 0, 0], [1.2, .7, 1.2]));
    for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) out.push(limb([[s * .2, .74, .36 - i * .28], [s * .62, 1.02, .42 - i * .34], [s * .78, 0, .5 - i * .42]], .028, '#5b5148', 5, 4));
        out.push(piece(ball(.05), '#ffe08a', [s * .13, 1.66, .82]), limb([[s * .08, 1.7, .7], [s * .22, 2.0, .74], [s * .36, 2.12, .9]], .012, '#5b5148', 5, 3), limb([[s * .2, 1.0, .55], [s * .4, 1.14, .85], [s * .16, 1.2, 1.0]], .035, '#ffffff', 6, 4));
    }
    return join(out);
}

/** Rooted in a jar of its own soil, with lights where fruit would be. */
export function buildGrove() {
    const out: BufferGeometry[] = [piece(turned([[0, 0], [.36, 0], [.46, .26], [.42, .4], [0, .36]], 22), '#7d6a55')];
    out.push(limb([[0, .3, 0], [.05, .8, .03], [-.03, 1.25, 0]], .11, '#6b5a48', 6, 7));
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4, r = .34 + (i % 3) * .14, y = 1.5 + (i % 4) * .2, tip: Triple = [Math.cos(a) * r, y, Math.sin(a) * r];
        out.push(limb([[-.02, 1.0 + (i % 3) * .1, 0], [Math.cos(a) * r * .5, y - .22, Math.sin(a) * r * .5], tip], .035, '#6b5a48', 4, 4), piece(new IcosahedronGeometry(.17, 1), '#ffffff', tip, [i, i, 0], [1.2, .7, 1.2]), piece(ball(.04), '#fff0b0', [tip[0], tip[1] - .18, tip[2]]));
    }
    return join(out);
}

/** A thinking machine: an eye inside turning hoops. */
export function buildEngine() {
    const out: BufferGeometry[] = [piece(ball(.26), '#2a3038', [0, 1.3, 0]), piece(ball(.12), '#ffffff', [0, 1.3, .17]), piece(turned([[0, .1], [.3, .14], [.18, .34], [.06, .7], [0, .74]], 20), '#8d99a5')];
    for (const [r, x, y] of [[.44, 1.2, 0], [.54, .4, .9], [.62, 1.57, .4]]) out.push(piece(new TorusGeometry(r, .024, 5, 28), '#ffffff', [0, 1.3, 0], [x, y, 0]));
    for (const s of [-1, 1]) out.push(limb([[s * .24, 1.1, 0], [s * .56, .86, .16], [s * .4, .6, .42]], .03, '#8d99a5'));
    return join(out);
}

/** The balcony of a delegation, 3.4 m across, open at the back. */
export function buildBalcony() {
    const out: BufferGeometry[] = [], front = new LatheGeometry([[.2, -.75], [1.0, -.42], [1.5, .06], [1.62, .62], [1.7, .7], [1.62, .74], [1.52, .66], [1.4, .1], [.2, .02]].map(([r, y]) => new Vector2(r, y)), 16, -Math.PI * .56, Math.PI * 1.12);
    out.push(piece(front, '#2c3252'), piece(pipe(1.46, .06, 1.46, 18), '#39406a', [0, .04, 0]), piece(new TorusGeometry(1.7, .022, 4, 20, Math.PI * 1.1), '#c9a24f', [0, .73, 0], [Math.PI / 2, 0, -Math.PI * .05]));
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; out.push(piece(pipe(.03, .72, .03, 6), '#c9a24f', [Math.sin(a) * 1.58, .3, Math.cos(a) * 1.58], [.16 * Math.cos(a), 0, -.16 * Math.sin(a)])); }
    out.push(piece(turned([[0, .06], [.2, .06], [.1, .2], [.08, .82], [.26, .92], [0, .94]], 9), '#59608c', [0, 0, 1.02]));
    return join(out);
}
/** The light along its lip. */
export const buildLip = () => join([piece(new TorusGeometry(1.44, .03, 4, 18, Math.PI * 1.06), '#ffffff', [0, -.06, 0], [Math.PI / 2, 0, -Math.PI * .03])]);
