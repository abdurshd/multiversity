/* What stands on the summit's square in Lagos in 2100. The pavilion and the wall are in scene units. */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, Float32BufferAttribute, LatheGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { join, piece, pipe, slab } from '../../battle/machines';

const tube = (points: Vector3[], r: number, n = 24, sides = 7) => new TubeGeometry(new CatmullRomCurve3(points), n, r, sides);
/** Height of the timber roof above the floor at a distance and an angle: twelve waves round its edge, open eye in the middle. */
const lift = (r: number, a: number) => 12.4 + 3.6 * Math.sin(Math.min(1, r / 17) * Math.PI * .62) - Math.max(0, r - 9) * .2 + Math.cos(a * 12) * .055 * Math.max(0, r - 5);
const at = (r: number, a: number, y = 0) => new Vector3(Math.sin(a) * r, lift(r, a) + y, Math.cos(a) * r);

/** The hall of the three plans: a woven timber canopy on branching columns, open to the square at +z. */
export const buildPavilion = (dark: boolean) => () => {
    const wood = dark ? '#3a302a' : '#c58d52', pale = dark ? '#4b4843' : '#eef0ea', gold = dark ? '#4a443a' : '#d8ae54', out: BufferGeometry[] = [];
    out.push(piece(new LatheGeometry([[0, .4], [13.6, .4], [13.6, .27], [14.4, .27], [14.4, .13], [15.2, .13], [15.2, 0]].map(([r, y]) => new Vector2(r, y)), 72), pale));
    // two families of ribs that cross each other, tied by rings
    for (let i = 0; i < 36; i++) for (const s of [-1, 1]) out.push(piece(tube(Array.from({ length: 13 }, (_, k) => { const t = k / 12; return at(2.6 + t * 14.8, i / 36 * Math.PI * 2 + s * t * .72); }), .115, 30, 5), wood));
    for (const r of [2.6, 6, 9.4, 12.8, 17.3]) out.push(piece(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 96 }, (_, k) => at(r, k / 96 * Math.PI * 2)), true), 192, r > 17 || r < 3 ? .26 : .1, 7, true), r > 17 || r < 3 ? gold : wood));
    // columns that divide like trees; the front stays open, so that nothing stands before the speakers
    for (let i = 1; i < 10; i++) {
        const a = i === 1 ? .96 : i === 9 ? -.96 : Math.PI * 2 * i / 10, out0 = i === 1 || i === 9 ? 14 : 11.6, foot = new Vector3(Math.sin(a) * out0, .3, Math.cos(a) * out0), fork = foot.clone().setY(6.4);
        out.push(piece(tube([foot, foot.clone().setY(3.4), fork], .42, 10, 10), wood), piece(new CylinderGeometry(.62, .8, .5, 18), gold, [foot.x, .6, foot.z]));
        for (const [dr, da] of [[-3.4, -.2], [-3.4, .2], [3.6, -.26], [3.6, .26]]) { const end = at(Math.min(17, out0 + dr), a + da, -.1); out.push(piece(tube([fork.clone().setY(5.6), fork.clone().lerp(end, .4).setY(9), end], .2, 12, 7), wood)); }
    }
    // three curved benches for the delegations and the planet's stand
    for (const a of [-1.15, 0, 1.15]) for (const [r, y] of [[8.6, .95], [9.1, 1.6]]) out.push(piece(new TorusGeometry(r, y > 1 ? .16 : .3, 6, 24, .72), y > 1 ? gold : pale, [0, y, 0], [Math.PI / 2, 0, Math.PI * 1.5 + a - .36 + Math.PI], [1, 1, y > 1 ? 1 : 1.4]));
    out.push(piece(new LatheGeometry([[0, 2.6], [1.2, 2.6], [1.3, 2.4], [.8, 1.7], [1.1, 1], [2.2, .6], [2.4, .4]].map(([r, y]) => new Vector2(r, y)), 40), dark ? '#2a2c30' : '#39424e', [0, 0, -8.5]));
    return join(out);
};
/** The panes between the ribs. */
export function buildCanopy() {
    const p: number[] = [], n = 96, m = 12;
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
        const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, r = 2.6 + k / m * 14.7, q = 2.6 + (k + 1) / m * 14.7;
        const [A, B, C, D] = [at(r, a, .14), at(q, a, .14), at(q, b, .14), at(r, b, .14)]; for (const v of [A, B, C, A, C, D]) p.push(v.x, v.y, v.z);
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}

/** One side of the seawall, 134 long: a wave-turning face, ribs, a walk with a rail on top, and pump houses at its foot. Its face is at +z. */
export const buildSeawall = (dark: boolean) => () => {
    const wall = dark ? '#5a5650' : '#c3beb2', rib = dark ? '#4a4640' : '#a8a396', steel = dark ? '#3a3634' : '#dfe5e6', out: BufferGeometry[] = [], long = 134;
    const body = slab([[-6, 0], [-6, 24], [1.6, 24], [2.2, 23.2], [.4, 21], [-.6, 17], [-.4, 12], [.8, 7], [3.2, 3], [6.4, 0]], long, .1);
    out.push(piece(body, wall));
    const fin = slab([[-2, 0], [-2, 23], [2.6, 23], [2.6, 21.6], [1, 18], [.8, 12], [2.4, 7], [5.4, 2.6], [8, 0]], 1.3, .12);
    for (let i = 0; i < 12; i++) { const x = -long / 2 + 5 + i * 11.27; out.push(piece(fin.clone(), rib, [x, 0, 0])); }
    fin.dispose();
    for (let i = 0; i <= 44; i++) out.push(piece(pipe(.07, 1.7, .07, 6), steel, [-long / 2 + i * long / 44, 24.9, 1.5])); for (const y of [25.7, 25.2]) out.push(piece(pipe(.08, long, .08, 6), steel, [0, y, 1.5], [0, 0, Math.PI / 2]));
    // marks for every half metre the sea has risen
    for (let i = 0; i < 3; i++) out.push(piece(new BoxGeometry(long, .22, .12), ['#4f8fb0', '#3f7f9f', '#2f6f8f'][i], [0, 14 + i * 2.6, -.3 + i * .05]));
    for (const x of [-46, -12, 34]) {
        out.push(piece(slab([[-3, 0], [-3, 6], [2.4, 6], [3.4, 4.6], [3.4, 0]], 9, .25), steel, [x, 0, 8.5]));
        for (const s of [-2.6, 0, 2.6]) out.push(piece(pipe(.85, 9.4, .85, 18), '#3f8fb0', [x + s, 6.2, 5.2], [1.1, 0, 0]), piece(new TorusGeometry(1.0, .16, 8, 22), '#d8ae54', [x + s, 4.6, 8.4], [1.1 + Math.PI / 2, 0, 0])); for (let i = 0; i < 5; i++) out.push(piece(new BoxGeometry(6.6, .22, .1), '#7f8b90', [x, 1.2 + i * .55, 11.95]));
    }
    return join(out);
};

/** Three long blades with a twist, and their hub. The rotor turns about z. */
export function buildRotor() {
    const out: BufferGeometry[] = [piece(new SphereGeometry(1.5, 18, 12), '#eef2f4', [0, 0, .4], [0, 0, 0], [1, 1, 1.3])];
    for (let k = 0; k < 3; k++) {
        const g = new BoxGeometry(1, 25, 1, 3, 20, 1), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 25 + .5, w = t < .12 ? .9 + t * 9 : 2.0 * (1 - (t - .12) * .86), d = .55 * (1 - t * .86), a = .5 * (1 - t), x = p.getX(i) * w + (t > .1 ? .25 * w : 0), z = p.getZ(i) * d * (1 - Math.abs(p.getX(i)) * 1.2); p.setXYZ(i, x * Math.cos(a) - z * Math.sin(a), t * 25 + .9, x * Math.sin(a) + z * Math.cos(a)); }
        g.computeVertexNormals(); g.rotateZ(k * Math.PI * 2 / 3); out.push(piece(g, '#f4f6f7'));
    }
    return join(out);
}
export const buildMast = () => join([piece(pipe(1.5, 46, .85, 20), '#eef2f4', [0, 23, 0]), piece(new SphereGeometry(1.5, 18, 12), '#dfe5e8', [0, 46, -1.2], [0, 0, 0], [1, 1, 2.3]), piece(new BoxGeometry(1, .5, .5), '#c8432a', [0, 47.6, -2.6])]);
