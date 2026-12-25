/* The court in tents on the meadows outside Samarkand, as the Spanish envoy Clavijo described it in 1404: crimson silk on
   painted poles, a wall of striped cloth, felt tents all over the grass and the domes of the city beyond. In metres. */
import { BufferGeometry, Float32BufferAttribute, LatheGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { SetPieces } from '../TimurSet';
import { mulberry32 } from '../parts';

type Triple = [number, number, number];
const SILK = '#a8242f', DEEP = '#7a1822', GOLD = '#dba645', IVORY = '#efe3c6', BLUE = '#235f7c', POLE = '#8d3a2c', FELT = '#e6dcc8';

/** The great awning: where it stands, seen from the middle of the carpet. */
const HALF = 5.4, FRONT = -3.5, BACK = -9.3;

/** Shields of cloth hanging along an edge. */
function fringe(set: SetPieces, a: Triple, b: Triple, count: number, drop: number) {
    const at = (t: number, y: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - y, a[2] + (b[2] - a[2]) * t];
    for (let i = 0; i < count; i++) {
        const s = i / count, e = (i + .97) / count, m = (s + e) / 2, g = new BufferGeometry();
        g.setAttribute('position', new Float32BufferAttribute([at(s, 0), at(s, drop * .6), at(e, 0), at(e, 0), at(s, drop * .6), at(e, drop * .6), at(s, drop * .6), at(m, drop), at(e, drop * .6)].flat(), 3));
        g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(18), 2));
        g.computeVertexNormals();
        set.add([SILK, GOLD, BLUE, IVORY][i % 4], g, [0, 0, 0]);
    }
}

/** Height of the awning's cloth, sagging between its poles. */
const roof = (x: number, z: number) => {
    const v = (z - BACK) / (FRONT - BACK), u = Math.abs(x) / HALF;
    return 4.3 - (1 - v) * .5 + Math.sin(v * Math.PI) * 1.25 * (1 - u * u * .55) - Math.sin(u * Math.PI * 2) ** 2 * .09;
};

export function buildAwning() {
    const set = new SetPieces(), strips = 27, wide = HALF * 2 / strips;
    for (let i = 0; i < strips; i++) {
        const strip = new PlaneGeometry(wide, FRONT - BACK, 1, 10).rotateX(-Math.PI / 2).translate(-HALF + (i + .5) * wide, 0, (FRONT + BACK) / 2), p = strip.attributes.position;
        for (let k = 0; k < p.count; k++) p.setY(k, roof(p.getX(k), p.getZ(k)));
        strip.computeVertexNormals();
        set.add(i % 9 === 4 ? BLUE : i % 3 === 1 ? GOLD : i % 2 ? DEEP : SILK, strip, [0, 0, 0]);
    }
    const eave = roof(HALF, FRONT), rear = roof(HALF, BACK);
    fringe(set, [-HALF, eave, FRONT], [HALF, eave, FRONT], 26, .62);
    for (const s of [-1, 1]) fringe(set, [s * HALF, eave, FRONT], [s * HALF, rear, BACK], 13, .55);
    // the back is closed with silk, in panels edged with gold
    for (let i = 0; i < 9; i++) set.box(i % 2 ? SILK : DEEP, [HALF * 2 / 9 - .05, rear, .05], [-HALF + (i + .5) * HALF * 2 / 9, rear / 2, BACK]);
    for (let i = 0; i <= 9; i++) set.box(GOLD, [.07, rear, .09], [-HALF + i * HALF * 2 / 9, rear / 2, BACK]);
    for (const x of [-HALF, -HALF / 3, HALF / 3, HALF]) for (const z of [FRONT, BACK]) {
        const high = roof(x, z) + .3;
        set.cylinder(POLE, .07, .09, high, [x, high / 2, z], 10);
        for (let k = 0; k < 5; k++) set.cylinder(k % 2 ? BLUE : GOLD, .094, .097, .1, [x, .7 + k * .72, z], 10);
        set.orb(GOLD, [.13, .13, .13], [x, high + .1, z]);
        set.orb(GOLD, [.05, .22, .05], [x, high + .32, z]);
        set.rod('#c9a66b', [x, high - .1, z], [x * 1.12 + Math.sign(x) * (Math.abs(x) > 3 ? 1.6 : 0), .05, z + (z === FRONT ? 0 : -2.6)], Math.abs(x) > 3 || z === BACK ? .018 : .001);
    }
    // the seat of the emir: a low dais with a gilt rail, a bolster and folded quilts
    set.box('#5a3324', [4.2, .34, 1.7], [0, .3, -5.6]);
    set.box(GOLD, [4.3, .06, 1.8], [0, .48, -5.6]);
    set.box(SILK, [3.9, .12, 1.5], [0, .55, -5.6]);
    for (let i = 0; i < 9; i++) set.cylinder(GOLD, .035, .045, .5, [-1.9 + i * .475, .82, -6.4], 8);
    set.box(GOLD, [4, .07, .09], [0, 1.1, -6.4]);
    set.add(BLUE, new SphereGeometry(1, 14, 10), [-.75, .8, -6], [0, 0, 0], [.52, .2, .22]);
    set.add('#c4742f', new SphereGeometry(1, 14, 10), [.75, .8, -6], [0, 0, 0], [.52, .2, .22]);
    for (const [x, z] of [[-3.5, -5], [3.5, -5]]) {
        set.cylinder('#b98235', .2, .3, .08, [x, .19, z]);
        set.cylinder('#b98235', .035, .05, 1.25, [x, .8, z], 8);
        set.cylinder('#b98235', .24, .1, .16, [x, 1.48, z]);
    }
    return set.finish();
}

/** The wall of cloth round the ruler's own tents, higher than a man on foot and lower than a man in the saddle. */
export function buildScreen() {
    const set = new SetPieces(), path: [number, number][] = [[-HALF - .4, BACK], [-15, -10.6], [-22, -7], [-26, 1]];
    for (let s = 0; s < path.length - 1; s++) {
        const [ax, az] = path[s], [bx, bz] = path[s + 1], long = Math.hypot(bx - ax, bz - az), n = Math.round(long / .62), turn = Math.atan2(-(bz - az), bx - ax);
        for (let i = 0; i < n; i++) {
            const t = (i + .5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, sway = Math.sin(i * 1.9) * .05;
            set.box([SILK, IVORY, SILK, BLUE][i % 4], [long / n + .01, 1.95, .04], [x, .98, z + sway], [0, turn, 0]);
            set.box(GOLD, [long / n + .01, .1, .06], [x, 1.9, z + sway], [0, turn, 0]);
            set.box(i % 2 ? SILK : GOLD, [long / n * .62, .3, .05], [x, 2.08, z + sway], [0, turn, 0]);
            if (i % 4 === 0) { set.cylinder(POLE, .035, .045, 2.6, [x, 1.3, z - .08], 7); set.orb(GOLD, [.07, .07, .07], [x, 2.63, z - .08]); }
        }
    }
    return set.finish();
}

/** A felt tent on its lattice, girt with woven bands, its door to +z. */
export function buildYurt() {
    const set = new SetPieces();
    const turned = (points: [number, number][]) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), 22);
    set.add(FELT, turned([[2.62, 0], [2.68, .5], [2.66, 1.1], [2.6, 1.62]]), [0, 0, 0]);
    set.add('#d8ccb4', turned([[2.78, 1.52], [2.62, 1.72], [2.18, 2.32], [1.5, 2.86], [.82, 3.14], [.5, 3.2]]), [0, 0, 0]);
    for (const [y, r, colour] of [[.62, 2.7, '#6d4a38'], [1.2, 2.69, '#a13a34']] as const) set.add(colour, new TorusGeometry(r, .035, 5, 30), [0, y, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 22; i++) {
        const a = i / 22 * Math.PI * 2;
        set.box(i % 2 ? '#a13a34' : BLUE, [.42, .24, .04], [Math.sin(a) * 2.68, 1.5, Math.cos(a) * 2.68], [0, a, 0]);
    }
    for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + .2;
        set.rod('#7c5d42', [Math.sin(a) * .6, 3.2, Math.cos(a) * .6], [Math.sin(a) * 2.74, 1.56, Math.cos(a) * 2.74], .028);
    }
    set.add('#6b4632', new TorusGeometry(.52, .06, 6, 18), [0, 3.2, 0], [Math.PI / 2, 0, 0]);
    set.box('#6b3126', [1.2, 1.62, .12], [0, .81, 2.62]);
    for (const x of [-.27, .27]) set.box('#a5482f', [.48, 1.42, .06], [x, .78, 2.7]);
    set.box(GOLD, [1.32, .1, .16], [0, 1.66, 2.64]);
    return set.finish();
}

/** Rope between posts, with saddles and hay, for the horses of the envoys. */
export function buildTether() {
    const set = new SetPieces(), random = mulberry32(14);
    for (let i = 0; i < 5; i++) {
        set.cylinder('#6b4a33', .05, .07, 1.35, [i * 2.6, .67, 0], 7);
        if (!i) continue;
        set.rod('#b99b6a', [(i - 1) * 2.6, 1.2, 0], [i * 2.6 - 1.3, 1.06, 0], .022);
        set.rod('#b99b6a', [i * 2.6 - 1.3, 1.06, 0], [i * 2.6, 1.2, 0], .022);
    }
    for (let i = 0; i < 26; i++) set.orb(i % 3 ? '#b7a052' : '#9c8640', [.3 + random() * .3, .12 + random() * .1, .3 + random() * .22], [random() * 10.4, .08, .5 + random() * .5], [0, random() * 3, 0]);
    return set.finish();
}

/** Samarkand from a mile off: its rampart, blue domes and minarets. */
export function buildFarCity() {
    const set = new SetPieces(), random = mulberry32(1404), mud = ['#cbb48c', '#bfa67d', '#d6c29b'];
    for (let i = 0; i < 26; i++) {
        const x = -78 + i * 6.2;
        set.box('#c0a67b', [6.3, 6.4, 2.4], [x, 3.2, 0]);
        for (let k = 0; k < 5; k++) set.box('#c9b086', [.7, .9, 2.4], [x - 2.5 + k * 1.24, 6.8, 0]);
        if (i % 4 === 1) { set.cylinder('#b99f74', 2.1, 2.7, 8.4, [x, 4.2, 1], 14); set.cylinder('#c9b086', 2.4, 2.2, .9, [x, 8.6, 1], 14); }
    }
    for (let i = 0; i < 90; i++) set.box(mud[i % 3], [3 + random() * 5, 5 + random() * 5, 4], [-76 + random() * 152, 3 + random() * 3.4, -6 - random() * 26]);
    const dome = (x: number, z: number, r: number, y: number, colour = '#2597a4') => {
        set.cylinder('#d4bf97', r * .95, r * .98, y, [x, y / 2, z], 26);
        set.cylinder('#24508c', r * .98, r * .98, y * .16, [x, y * .86, z], 26);
        set.add(colour, new LatheGeometry([[.97, 0], [1.05, .22], [1, .5], [.82, .8], [.5, 1.08], [.16, 1.28], [0, 1.36]].map(([a, b]) => new Vector2(a * r, b * r)), 30), [x, y, z]);
        set.cylinder(GOLD, .05, .16, r * .5, [x, y + r * 1.55, z], 6);
    };
    const tower = (x: number, z: number, high: number) => {
        set.cylinder('#cdb78e', .95, 1.35, high, [x, high / 2, z], 14);
        for (const k of [.3, .55, .8]) set.cylinder('#2b7f97', 1.32 - k * .34, 1.36 - k * .34, high * .06, [x, high * k, z], 14);
        set.cylinder('#d8c49d', 1.55, 1, 1.2, [x, high + .4, z], 14);
        set.orb('#2597a4', [.85, 1.1, .85], [x, high + 1.6, z]);
    };
    // the great mosque with its gate, still rising in 1404, and the tomb of the Timurids
    dome(14, -22, 8.2, 17); dome(-6, -18, 4, 12); dome(33, -19, 4, 12);
    set.box('#cdb88f', [17, 21, 4], [14, 10.5, -10]); set.box('#214a86', [10.4, 15.6, .4], [14, 8.4, -7.9]); set.box('#173763', [6.4, 11.4, .5], [14, 5.9, -7.8]);
    for (const x of [3.4, 24.6]) tower(x, -10, 26);
    dome(-40, -16, 6, 13, '#31a3ab'); tower(-50, -13, 19); tower(-30, -13, 19);
    dome(56, -17, 4.6, 10); dome(-64, -20, 3.6, 9, '#3f8fb0');
    return set.finish();
}
