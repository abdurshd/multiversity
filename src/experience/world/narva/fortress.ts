/* Two fortresses that look at each other across one river: the castle of Hermann on the Narva side, with its white tower, and
   the long walls that Ivan III raised at Ivangorod in 1492. In metres, both with their river front to +z. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import type { Courses } from '../masonry';
import { mason, type Built } from '../mason';
import type { Triple } from '../../battle/machines';

export const LIMESTONE: Courses = { mortar: '#8f897b', course: .42, long: 2.2, flemish: true, vary: .34, joint: .05 };
type Mason = ReturnType<typeof mason>;
const SNOW = '#e2e9f0', TILE = '#6d4438', SHINGLE = '#4c443d', SLIT = '#1d1c1c';

/** A pitched roof that may run in any direction, with snow lying on it. */
function ridge(m: Mason, wide: number, deep: number, up: number, at: Triple, colour: string, turn = 0, over = .6) {
    const make = (w: number, d: number, h: number, hip: number) => { const g = new BoxGeometry(1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0; p.setXYZ(i, Math.sign(p.getX(i)) * (top ? w / 2 - hip : w / 2), top ? h : 0, top ? Math.sign(p.getZ(i)) * .08 : Math.sign(p.getZ(i)) * d / 2); } g.computeVertexNormals(); return g; };
    m.add(make(wide + over * 2, deep + over * 2, up, deep * .45), colour, at, [0, turn, 0]);
    m.add(make(wide + over * 1.2, deep + over * 1.1, up, deep * .45), SNOW, [at[0], at[1] + .2, at[2]], [0, turn, 0]);
}

function loopholes(m: Mason, at: Triple, turn: number, spots: [number, number][], trim: string) {
    const f = m.face(at, turn);
    for (const [x, y] of spots) { f.bar(.95, 1.7, .16, x, y, .03, trim); f.bar(.42, 1.2, .2, x, y, .05, SLIT); }
}

/** Hermann's castle: a square of four wings with the Long Hermann at its corner, on a terrace over the river. */
export function buildHermann(): Built {
    const m = mason(1256), stone = '#b9b3a4', pale = '#cfcabd', trim = '#d8d3c6';
    // the terrace and its battered foot
    m.wall([60, 13, 50], [0, -5.5, 0], '#9d978a');
    for (let i = 0; i < 9; i++) m.wall([1.8, 11, 1.8], [-27 + i * 6.75, -5, 25.4], '#a59f91', [-.09, 0, 0]);
    m.box([61, .5, 51], [0, 1.1, 0], trim); m.box([60.4, .3, 50.4], [0, 1.45, 0], SNOW);
    m.wall([60, 2.6, .9], [0, 2.4, 24.6], stone); m.box([60.4, .22, 1.4], [0, 3.76, 24.6], SNOW);
    // four wings round a yard
    const S = 34, W = 9.5, H = 16, e = S / 2 - W / 2;
    for (const s of [-1, 1]) {
        m.wall([S, H, W], [0, H / 2 + 1, s * e], stone); m.wall([W, H, S - W * 2 + .2], [s * e, H / 2 + 1, 0], stone);
        m.box([S + .4, .35, W + .4], [0, H + .9, s * e], trim); m.box([W + .4, .35, S], [s * e, H + .9, 0], trim);
        ridge(m, S, W, 5.6, [0, H + 1, s * e], TILE); ridge(m, S - W, W, 5.6, [s * e, H + 1, 0], TILE, Math.PI / 2);
        const f = m.face([0, 1, s * S / 2], s > 0 ? 0 : Math.PI), g = m.face([s * S / 2, 1, 0], s * Math.PI / 2);
        for (const side of [f, g]) { for (let i = 0; i < 7; i++) side.sash(-13.5 + i * 4.5, 11, 1, 1.7, { cols: 2, rows: 3, frame: '#5d5148', trim, head: 'none' }); for (let i = 0; i < 6; i++) { side.bar(1, 1.5, .16, -11.2 + i * 4.5, 6, .03, trim); side.bar(.5, 1, .2, -11.2 + i * 4.5, 6, .05, SLIT); } }
    }
    // the Long Hermann, fifty metres to the weathercock
    const x = 13, z = 13, T = 10.4, up = 35;
    m.wall([T, up, T], [x, up / 2 + 1, z], pale); m.wall([T + .8, 4, T + .8], [x, 3, z], pale);
    m.quoins(T, T, 5, up, [x, z], trim);
    for (const [turn, dx, dz] of [[0, 0, T / 2], [Math.PI / 2, T / 2, 0], [Math.PI, 0, -T / 2], [-Math.PI / 2, -T / 2, 0]] as const) loopholes(m, [x + dx, 0, z + dz], turn, [[0, 13], [-1.8, 19], [1.8, 24], [0, 30]], trim);
    // the timber gallery on its brackets, and the tall hipped roof
    m.box([T + 2.6, .4, T + 2.6], [x, up + 1, z], '#4a3c30');
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const u = -T / 2 + (i + .5) * T / 9; m.box([.24, 1.5, 1.5], [x + u, up + .1, z + s * (T / 2 + .6)], '#4a3c30', [s * .6, 0, 0]); m.box([1.5, 1.5, .24], [x + s * (T / 2 + .6), up + .1, z + u], '#4a3c30', [0, 0, -s * .6]); }
    m.box([T + 2.4, 2.9, T + 2.4], [x, up + 2.6, z], '#6b5744'); for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const u = -T / 2 - 1.1 + i * (T + 2.2) / 25; m.box([.06, 2.9, .08], [x + u, up + 2.6, z + s * (T / 2 + 1.22)], '#544333'); m.box([.08, 2.9, .06], [x + s * (T / 2 + 1.22), up + 2.6, z + u], '#544333'); }
    for (const s of [-1, 1]) for (const u of [-3.6, 0, 3.6]) { m.box([1.1, .9, .2], [x + u, up + 3, z + s * (T / 2 + 1.2)], SLIT); m.box([.2, .9, 1.1], [x + s * (T / 2 + 1.2), up + 3, z + u], SLIT); }
    m.add(new ConeGeometry(9.9, 11, 4), TILE, [x, up + 9.5, z], [0, Math.PI / 4, 0]); m.add(new ConeGeometry(8.7, 9.7, 4), SNOW, [x, up + 10.35, z], [0, Math.PI / 4, 0]);
    m.add(new CylinderGeometry(.06, .1, 4.4, 8), '#4a4a48', [x, up + 17, z]); m.add(new SphereGeometry(.3, 10, 8), '#b8954a', [x, up + 16, z]);
    // a round corner tower and the wall that runs off to the town
    m.walls(new CylinderGeometry(5, 5.6, 14, 30), stone, [-29, 5, 24]); m.add(new ConeGeometry(6, 5, 30), TILE, [-29, 14.5, 24]); m.add(new ConeGeometry(5.3, 4.4, 30), SNOW, [-29, 15, 24]);
    m.wall([40, 9, 2.4], [-49, 3, 21], stone); for (let i = 0; i < 17; i++) m.wall([1.5, 1.1, .8], [-68 + i * 2.4, 8, 21.6], stone); m.box([40, .2, 2.6], [-49, 7.6, 21], SNOW);
    return m.done();
}

/** Ivangorod: a mile of grey wall with round towers, and the domes of two small churches behind it. */
export function buildIvangorod(): Built {
    const m = mason(1492), stone = '#8f8a7e', dark = '#7f7a70', trim = '#a8a294';
    const wall = (x0: number, z0: number, x1: number, z1: number, high: number) => {
        const dx = x1 - x0, dz = z1 - z0, long = Math.hypot(dx, dz), turn = -Math.atan2(dz, dx), at = (k: number, y: number): Triple => [x0 + dx * k, y, z0 + dz * k];
        m.wall([long, high + 4, 3.4], at(.5, high / 2 - 2), stone, [0, turn, 0]); m.wall([long, 3.4, 4.6], at(.5, .2, ), dark, [0, turn, 0]); m.box([long, .3, 3.9], at(.5, high + .1), SNOW, [0, turn, 0]);
        for (let i = 0, n = Math.round(long / 2.7); i < n; i++) { const p = at((i + .5) / n, high + .75); m.wall([1.5, 1.4, 1], p, stone, [0, turn, 0]); m.box([1.6, .2, 1.1], [p[0], p[1] + .78, p[2]], SNOW, [0, turn, 0]); }
        for (let i = 0, n = Math.floor(long / 9); i < n; i++) { const p = at((i + .5) / n, high * .55); m.box([.5, 1.5, 3.7], p, SLIT, [0, turn, 0]); }
    };
    const tower = (x: number, z: number, r: number, high: number, cap = false) => {
        m.walls(new CylinderGeometry(r * .97, r * 1.06, high + 4, 34), stone, [x, high / 2 - 2, z]); m.add(new CylinderGeometry(r * 1.01, r * 1.01, .4, 34), trim, [x, high * .72, z]); m.add(new CylinderGeometry(r * 1.02, r * 1.02, .4, 34), trim, [x, high - .3, z]);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); m.wall([1.8, 1.5, 1.1], [x + s * (r - .5), high + .7, z + c * (r - .5)], stone, [0, a, 0]); m.box([1.9, .2, 1.2], [x + s * (r - .5), high + 1.5, z + c * (r - .5)], SNOW, [0, a, 0]); if (i % 3 === 0) for (const y of [.35, .6]) m.box([.7, 1.4, .3], [x + s * r, high * y, z + c * r], SLIT, [0, a, 0]); }
        m.add(new CylinderGeometry(r - 1, r - 1, .3, 30), SNOW, [x, high + .2, z]);
        if (cap) { m.add(new ConeGeometry(r * 1.12, r * 1.25, 34), SHINGLE, [x, high + 1.6 + r * .62, z]); m.add(new ConeGeometry(r * .98, r * 1.1, 34), SNOW, [x, high + 2 + r * .62, z]); }
    };
    // the great river front, then the walls that climb away from it
    const front: [number, number, number, number, boolean?][] = [[-62, 2, 7, 19], [-24, 10, 6, 17], [16, 12, 6.6, 21, true], [54, 4, 7.4, 23]], back: typeof front = [[-58, -52, 6, 18], [0, -62, 6, 19], [58, -48, 6.6, 20, true]];
    for (const [x, z, r, high, cap] of [...front, ...back]) tower(x, z, r, high, cap);
    for (let i = 0; i < 3; i++) wall(front[i][0], front[i][1], front[i + 1][0], front[i + 1][1], 14);
    wall(-62, 2, -58, -52, 13); wall(54, 4, 58, -48, 14); wall(-58, -52, 0, -62, 13); wall(0, -62, 58, -48, 13);
    // the church of the Dormition and its bell wall
    for (const [x, z, k] of [[-6, -20, 1], [20, -26, .72]] as const) {
        m.box([11 * k, 11 * k, 11 * k], [x, 5.5 * k, z], '#cfcabd'); m.add(new ConeGeometry(9 * k, 3.4 * k, 4), SNOW, [x, 12.6 * k, z], [0, Math.PI / 4, 0]); m.add(new CylinderGeometry(2 * k, 2 * k, 5 * k, 20), '#cfcabd', [x, 15 * k, z]);
        m.add(new LatheGeometry([[2, 0], [2.6, .8], [2.75, 1.6], [2.3, 2.7], [1.2, 3.8], [.35, 4.8], [.1, 5.6], [0, 5.7]].map(([r, h]) => new Vector2(r * k, h * k)), 26), '#3d4f58', [x, 17.4 * k, z]);
        m.box([.12, 2.6 * k, .12], [x, 24 * k, z], '#b8954a'); m.box([1.1 * k, .12, .12], [x, 24.2 * k, z], '#b8954a');
    }
    return m.done();
}
