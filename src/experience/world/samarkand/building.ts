/* The building site of the great congregational mosque in the autumn of 1404, in metres. The court lies one metre and a half
   above the plain, so that the pit under the new gate can be dug into it. The sanctuary stands at -z. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { join, piece } from '../../battle/machines';
import { mulberry32 } from '../parts';
import { scaffold } from './quarter';
import { HUE, minaret, pishtaq, ribbedDome, site, type Front } from './site';

/** The hole in the court: from, to, and how deep. */
export const PIT = { x0: -14.5, x1: -5.5, z0: -9.4, z1: -2.6, deep: 1.42 };
const EDGE = 78;

/** The trodden floor of the court with the pit left open, laid out for a repeating texture of `span` metres. */
export function buildCourt(span: number) {
    const strip = (x0: number, x1: number, z0: number, z1: number, y = 0) => new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    const { x0, x1, z0, z1, deep } = PIT, wide = x1 - x0, long = z1 - z0;
    const parts = [strip(-EDGE, EDGE, -EDGE, z0), strip(-EDGE, EDGE, z1, EDGE), strip(-EDGE, x0, z0, z1), strip(x1, EDGE, z0, z1), strip(x0, x1, z0, z1, -deep)];
    for (const g of parts) { const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / span, p.getZ(i) / span); }
    const wall = (long: number, turn: number, x: number, z: number) => {
        const g = new PlaneGeometry(long, deep), uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * long / span, uv.getY(i) * deep / span);
        return g.rotateY(turn).translate(x, -deep / 2, z);
    };
    parts.push(wall(wide, 0, (x0 + x1) / 2, z0), wall(wide, Math.PI, (x0 + x1) / 2, z1), wall(long, Math.PI / 2, x0, (z0 + z1) / 2), wall(long, -Math.PI / 2, x1, (z0 + z1) / 2));
    const all = mergeGeometries(parts);
    parts.forEach(g => g.dispose());
    return all;
}

/** Marble pillars carrying pointed arches. Where the work has not come so far, only the pillars stand. */
function gallery(f: Front, up: Front, bays: number, done: number) {
    const step = 4.2;
    for (let i = 0; i <= bays; i++) for (const z of [0, -4.4]) {
        const x = i * step;
        f.box('plain', [.86, .5, .86], [x, .25, z], HUE.marble); f.drum('plain', .36, .3, 3.7, [x, 2.35, z], i % 3 ? '#e4ddcc' : '#d6d3cb', 12);
        for (const [y, r] of [[.6, .42], [4.24, .38], [4.44, .46]]) f.drum('plain', r, r, .17, [x, y, z], HUE.marble, 12);
    }
    for (let i = 0; i < done; i++) {
        const x = (i + .5) * step;
        for (const z of [.35, -4.05]) { up.gate('brick', step, 2.9, .7, 3.3, .35, z, HUE.brick, 2, x); }
        f.box('banna', [step, .7, .12], [x, 7.35, .42], '#ffffff', undefined, 2.4);
        f.box('brick', [step, .35, 5.4], [x, 7.6, -2.2], HUE.pale);
        f.ball('plain', [1.75, 1.35, 1.9], [x, 7.7, -2.2], i % 2 ? '#cdb58d' : '#d6c19b', 18);
    }
}

export function buildWorks() {
    const s = site(), rand = mulberry32(1404), ground = s.front([0, 0, 0]);
    // the sanctuary: the gateway is tiled, the dome behind it nearly closed
    const main = s.front([0, 0, -47]);
    pishtaq(main, { wide: 25, high: 33, open: 14, spring: 14.4, deep: 8, z: 2, door: .5 });
    minaret(main, [-14.6, 0, 1], 2.1, 38);
    minaret(main, [14.6, 0, 1], 2.1, 22, true);
    scaffold(main, 14.6, 1.6);
    main.box('brick', [26, 25, 24], [0, 12.5, -18], HUE.brick);
    for (const k of [-1, 1]) main.box('band', [.14, 1.2, 24], [k * 13.05, 23, -18], '#ffffff', undefined, 2.4, 1.2);
    ribbedDome(main, [0, 25, -19], 11.4, { drum: .8, ribs: 44, rise: 1.16 });
    for (const k of [-1, 1]) {
        main.box('brick', [13, 11, 12], [k * 22.6, 5.5, -6], k < 0 ? HUE.brick : HUE.worn);
        for (let i = 0; i < 2; i++) { main.blind('banna', 3.8, 4.4, k * (19.6 + i * 6), .3, .02, '#ffffff', 3); main.rope(3.8, 4.4, .16, .06, HUE.turquoise, k * (19.6 + i * 6), .3); }
    }
    // the lesser mosque on the left is closed, the one on the right still a bare drum
    const left = s.front([-33, 0, -24], Math.PI / 2), right = s.front([33, 0, -24], -Math.PI / 2);
    pishtaq(left, { wide: 14, high: 18, open: 8, spring: 7.4, deep: 4, z: 2, door: .5 });
    left.box('brick', [13, 12, 13], [0, 6, -8], HUE.brick); ribbedDome(left, [0, 12, -8], 6, { drum: .9, ribs: 30 });
    right.gate('brick', 14, 12.5, 4, 8, 7.4, 2, HUE.worn);
    for (let i = 0; i < 12; i++) right.box('brick', [1.1, .3 + rand() * 1.5, 3.6], [-6.4 + i * 1.16, 12.7, 0], i % 2 ? HUE.brick : HUE.worn);
    right.box('brick', [13, 11, 13], [0, 5.5, -8], HUE.worn); right.drum('brick', 5.7, 5.7, 4.4, [0, 13.2, -8], HUE.brick, 40, 9, 1.5);
    scaffold(right, -7.6, .4);
    // rows of marble pillars on both sides of the court
    gallery(s.front([-28, 0, 13.2], Math.PI / 2), s.front([-28, 4.5, 13.2], Math.PI / 2), 6, 6);
    gallery(s.front([28, 0, -12], -Math.PI / 2), s.front([28, 4.5, -12], -Math.PI / 2), 6, 2);
    // the wall towards the city, open where the first gate was torn down
    for (const k of [-1, 1]) { ground.box('brick', [22, 6.4, 1.4], [k * 25, 3.2, 27], HUE.worn); for (let i = 0; i < 8; i++) ground.box('brick', [1.3, .4 + rand() * 1.4, 1.3], [k * (13.4 + i * .9), 6.6 - i * .02, 27], i % 2 ? HUE.brick : HUE.worn); }
    // foundations of the new gate at the bottom of the pit: rough stone in lime
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9 - row * 3; i++) ground.box('plain', [.92, .42, 1.5], [-13.8 + i * .97, -PIT.deep + .22 + row * .43, -8.4 + row * .1], ['#b9ab90', '#a89a80', '#c7baa0'][(i + row) % 3], [0, (rand() - .5) * .06, 0]);
    // stacks of brick, and pillars from the quarry on their rollers
    for (const [x, z, n] of [[-16.6, 5.2, 90], [15.8, -9.6, 120], [-3.4, -14.6, 60]]) for (let i = 0; i < n; i++) ground.box('brick', [.52, .13, .26], [x + (i % 6) * .55, .07 + Math.floor(i / 24) * .135, z + Math.floor(i / 6) % 4 * .3], i % 3 ? HUE.brick : HUE.pale, [0, (rand() - .5) * .1, 0]);
    for (const [x, z, a] of [[17, 7.6, .2], [18.2, 6, .16], [16.4, 9.4, .3]]) ground.rod([x - 2 * Math.cos(a), .42, z + 2 * Math.sin(a)], [x + 2 * Math.cos(a), .42, z - 2 * Math.sin(a)], .34, '#e2dbca', 'plain', 14);
    for (let i = 0; i < 5; i++) ground.rod([15.6 + i * .8, .07, 5], [15.9 + i * .8, .07, 10.4], .07, HUE.oak);
    return s.done();
}

/** Earth thrown up round the pit, with baskets and hoes left in it. */
export function buildHeaps() {
    const out: BufferGeometry[] = [], rand = mulberry32(8);
    for (const [x, z, r, h] of [[-16.6, -4, 2, 1.5], [-17.4, -7.6, 2.3, 1.9], [-12.4, -11.6, 2.4, 1.6], [-8.6, -11.4, 1.7, 1.1], [-16.2, -10.6, 2.1, 1.7]]) {
        const g = new ConeGeometry(r, h, 26, 7), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 5.1 + p.getZ(i) * 3.7) * .08 + rand() * .06; p.setXYZ(i, p.getX(i) * k, p.getY(i) * (1 - Math.max(0, p.getY(i) / h) * .22), p.getZ(i) * k); }
        g.computeVertexNormals();
        out.push(piece(g, ['#a5835a', '#977650', '#b08f64'][Math.floor(rand() * 3)], [x, h / 2 - .03, z]));
    }
    for (const [x, z] of [[-5, -5.2], [-5.1, -6.2], [-10.2, -1.9], [-14.9, -2]]) out.push(piece(new CylinderGeometry(.3, .2, .34, 14, 1, true), '#8a6a3e', [x, .17, z]), piece(new SphereGeometry(.27, 12, 8), '#a5835a', [x, .3, z], [0, 0, 0], [1, .45, 1]));
    for (const [x, z, a] of [[-11.2, -1.8, .4], [-4.8, -7.6, 1.8]]) out.push(piece(new CylinderGeometry(.022, .026, 1.5, 7), '#7a5a38', [x, .1, z], [Math.PI / 2 - .08, a, 0]), piece(new BoxGeometry(.24, .03, .2), '#5a5653', [x + Math.sin(a) * .72, .1, z + Math.cos(a) * .72], [.3, a, 0]));
    // two ladders down to the diggers
    for (const x of [-7, -12.6]) { for (const s of [-.24, .24]) out.push(piece(new CylinderGeometry(.03, .035, 2.6, 7), '#7a5a38', [x + s, -.42, -3.05], [-.38, 0, 0])); for (let i = 0; i < 6; i++) out.push(piece(new CylinderGeometry(.02, .02, .5, 6), '#8c6a44', [x, -1.35 + i * .36, -3.4 + i * .145], [0, 0, Math.PI / 2])); }
    return join(out);
}

/** A panel of cut tile laid face down on a bed of sand, and the low tables round it. */
export function buildBenches() {
    const out: BufferGeometry[] = [], rand = mulberry32(31), tones = ['#1f97a3', '#1d3f7c', '#e6dcc4', '#c99f55', '#1f97a3', '#1d3f7c'];
    for (const [x, z] of [[0, 0], [2.6, .5], [.9, 2.4]]) {
        out.push(piece(new BoxGeometry(1.1, .06, .56), '#8a6440', [x, .3, z]));
        for (const a of [-.46, .46]) out.push(piece(new BoxGeometry(.06, .27, .5), '#6b4a2e', [x + a, .135, z]));
        for (let i = 0; i < 16; i++) out.push(piece(new CylinderGeometry(.045, .045, .022, 3 + i % 4), tones[i % 6], [x - .45 + rand() * .9, .342, z - .2 + rand() * .4], [0, rand() * 3, 0]));
    }
    for (let i = 0; i < 26; i++) out.push(piece(new BoxGeometry(.21, .03, .21), tones[i % 6], [3.9 + (i % 3) * .23, .02 + Math.floor(i / 6) * .034, -.8 + Math.floor(i / 3) % 2 * .23], [0, (rand() - .5) * .12, 0]));
    return join(out);
}

/** A domed kiln of mud brick with its mouth towards +z. */
export function buildKiln() {
    const mud = '#b58c62', out: BufferGeometry[] = [
        piece(new CylinderGeometry(1.55, 1.7, 1.1, 30), mud, [0, .55, 0]), piece(new SphereGeometry(1.55, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#a87f56', [0, 1.1, 0], [0, 0, 0], [1, .82, 1]),
        piece(new CylinderGeometry(.3, .38, .6, 16, 1, true), '#8c6644', [0, 2.5, 0]), piece(new BoxGeometry(1.24, 1.16, .5), '#a07650', [0, .58, 1.5]),
        piece(new BoxGeometry(.7, .72, .1), '#1c1210', [0, .5, 1.74]), piece(new CylinderGeometry(.35, .35, .1, 20, 1, false, 0, Math.PI), '#1c1210', [0, .86, 1.74], [Math.PI / 2, Math.PI / 2, 0]),
    ];
    for (let i = 0; i < 26; i++) out.push(piece(new CylinderGeometry(.05, .06, 1.1, 7), i % 2 ? '#6f5236' : '#836343', [-2.7 + (i % 6) * .13, .08 + Math.floor(i / 6) * .12, .4], [Math.PI / 2, 0, 0]));
    // fired tiles cooling on a plank
    out.push(piece(new BoxGeometry(1.7, .06, .5), '#8a6440', [1.5, .62, 1.9])); for (const x of [.75, 2.25]) out.push(piece(new BoxGeometry(.08, .6, .44), '#6b4a2e', [x, .3, 1.9]));
    for (let i = 0; i < 9; i++) out.push(piece(new BoxGeometry(.15, .03, .18), i % 3 ? '#1f97a3' : '#1d3f7c', [.8 + (i % 5) * .33, .665, 1.8 + Math.floor(i / 5) * .2]));
    return join(out);
}

/** The chair on poles in which the Emir is carried, for he can no longer sit a horse all day. */
export function buildLitter() {
    const red = '#8c2f2b', gold = '#c79a45', out: BufferGeometry[] = [
        piece(new BoxGeometry(1.24, .1, 1.3), '#5b3d29', [0, .4, 0]), piece(new BoxGeometry(1.14, .12, 1.16), red, [0, .5, .02]), piece(new BoxGeometry(1.2, .82, .1), '#5b3d29', [0, .85, -.6]), piece(new BoxGeometry(1.06, .68, .06), '#a03a34', [0, .87, -.53]),
        piece(new BoxGeometry(1.9, .07, 1.9), red, [0, 2.36, 0]), piece(new ConeGeometry(1.32, .5, 4), '#a03a34', [0, 2.64, 0], [0, Math.PI / 4, 0]), piece(new SphereGeometry(.09, 12, 9), gold, [0, 2.94, 0]),
    ];
    for (const s of [-1, 1]) {
        out.push(piece(new CylinderGeometry(.045, .045, 4.4, 9), '#7a5538', [s * .72, .44, 0], [Math.PI / 2, 0, 0]), piece(new BoxGeometry(.1, .3, 1.2), '#5b3d29', [s * .6, .66, 0]), piece(new BoxGeometry(.03, .16, 1.9), gold, [s * .95, 2.26, 0]), piece(new BoxGeometry(1.9, .16, .03), gold, [0, 2.26, s * .95]));
        for (const z of [-.86, .86]) out.push(piece(new CylinderGeometry(.032, .032, 2.36, 9), gold, [s * .86, 1.18, z]));
    }
    return join(out);
}

/** The master builder's table: the plan drawn on a net of squares, a cord, a plumb and a wooden arch in small. */
export function buildPlanTable() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(2.2, .07, 1.2), '#8a6440', [0, .84, 0]), piece(new BoxGeometry(1.5, .012, .96), '#ecdfc0', [-.14, .884, 0])];
    for (const s of [-1, 1]) for (const z of [-.48, .48]) out.push(piece(new BoxGeometry(.09, .82, .09), '#6b4a2e', [s * .98, .41, z]));
    const line = (x: number, z: number, long: number, turn: number, tone = '#7c4a3a', w = .008) => out.push(piece(new BoxGeometry(long, .004, w), tone, [x - .14, .893, z], [0, turn, 0]));
    for (let i = 0; i <= 14; i++) line(-.7 + i * .1, 0, .9, Math.PI / 2, '#c9a98c', .004);
    for (let i = 0; i <= 9; i++) line(0, -.45 + i * .1, 1.4, 0, '#c9a98c', .004);
    // walls of the court, the great hall and the gate
    line(0, -.4, 1.2, 0, '#1d3f7c', .02); line(0, .4, 1.2, 0, '#1d3f7c', .02); line(-.6, 0, .8, Math.PI / 2, '#1d3f7c', .02); line(.6, 0, .8, Math.PI / 2, '#1d3f7c', .02);
    for (let i = 0; i < 5; i++) for (const z of [-.3, .3]) out.push(piece(new BoxGeometry(.03, .005, .03), '#8c2f2b', [-.52 + i * .2, .893, z]));
    out.push(piece(new CylinderGeometry(.11, .11, .004, 24), '#1f97a3', [.24, .893, 0]), piece(new CylinderGeometry(.06, .06, .004, 20), '#1f97a3', [-.14, .893, -.3]), piece(new CylinderGeometry(.06, .06, .004, 20), '#1f97a3', [-.14, .893, .3]));
    out.push(piece(new ConeGeometry(.035, .09, 10), '#b98d45', [.86, .92, .3], [Math.PI / 2, 0, .5]), piece(new CylinderGeometry(.05, .05, .05, 14), '#d9c79c', [.88, .9, .1]));
    return join(out);
}
