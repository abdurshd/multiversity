/* The Bastille and what stood in the street before it, in scene units (1.35 to the metre). The gate looks towards +z. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, LatheGeometry, Path, PlaneGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { voussoirs } from '../europe/ornament';
import { mason, type Built } from '../mason';
import type { Courses } from '../masonry';
import { mulberry32 } from '../parts';
import { benchPieces, chairPieces } from './hallKit';

export const BASTILLE_STONE: Courses = { mortar: '#7d725f', course: .74, long: 1.8, flemish: true, vary: .34, joint: .05 };
/** Height of the walk behind the battlements. */
export const RAMPART = 28.6;
const TOWERS = [-22, -8.3, 8.3, 22];
const lathe = (points: [number, number][], sides = 40) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);

export const buildBastille = () => fortress(false), buildRuin = () => fortress(true);
/** Tops of the towers while the workmen take them down: the back row, then the front. */
export const BROKEN = [[24, 19.5, 17, 23], [21.5, 17, 13.4, 19.6]];

function fortress(down: boolean): Built {
    const m = mason(1789), H = RAMPART, rubble = mulberry32(1790), stone = ['#a89a83', '#a2937b', '#ab9d88', '#9d8f79'], pale = '#b9ab93', dark = '#7d7262', hole = '#1b1918';
    const slit = (x: number, y: number, z: number, turn: number, high = 1.9, wide = .34) => {
        const f = m.face([x, 0, z], turn);
        f.bar(wide, high, .1, 0, y, .02, hole);
        for (const s of [-1, 1]) f.bar(.3, high + .5, .2, s * (wide / 2 + .15), y, .02, pale);
        f.bar(wide + .9, .34, .24, 0, y + high / 2 + .17, .03, pale); f.bar(wide + 1, .26, .32, 0, y - high / 2 - .13, .05, pale);
    };
    for (const [row, z] of [-9, 9].entries()) TOWERS.forEach((x, i) => {
        const r = 4.5, tone = stone[(i + row) % 4];
        if (down) {
            // the drum stands open at a ragged course
            const top = BROKEN[row][i];
            m.walls(lathe([[0, 0], [r + .95, 0], [r + .8, 1.4], [r + .34, 4], [r, 7.6], [r - .06, top], [r - 1.5, top], [r - 1.5, top - 1.6], [0, top - 1.6]], 44), tone, [x, 0, z]);
            m.add(new TorusGeometry(r + .02, .13, 6, 44).rotateX(Math.PI / 2), pale, [x, 7.6, z]);
            for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, high = Math.max(0, Math.sin(a * 2 + i * 2) + Math.sin(a * 5 + i) * .5) * 1.5 + rubble() * .5; if (high > .25) m.walls(new BoxGeometry(.74, high, 1.35), tone, [x + Math.sin(a) * (r - .74), top + high / 2, z + Math.cos(a) * (r - .74)], [0, a, 0]); }
            for (let k = 0; k < 16; k++) { const a = rubble() * 6.3, q = rubble() * 2.6; m.box([.5 + rubble() * .5, .4 + rubble() * .3, .5 + rubble() * .3], [x + Math.sin(a) * q, top - 1.4 + rubble() * .3, z + Math.cos(a) * q], pale, [rubble(), a, rubble()]); }
            for (const [y, a] of [[6, 0], [12.4, .34], [12.4, -.6]]) if (y < top - 2) { const turn = (z > 0 ? 0 : Math.PI) + a; slit(x + Math.sin(turn) * (r - .04), y, z + Math.cos(turn) * (r - .04), turn); }
            return;
        }
        // battered foot, drum, and a head pushed out on corbels
        m.walls(lathe([[0, 0], [r + .95, 0], [r + .8, 1.4], [r + .34, 4], [r, 7.6], [r - .08, H - 2.6], [r + .55, H - 1.5], [r + .55, H + .05], [0, H + .05]], 44), tone, [x, 0, z]);
        for (const [y, w] of [[7.6, .13], [17.2, .1]]) m.add(new TorusGeometry(r + .02, w, 6, 44).rotateX(Math.PI / 2), pale, [x, y, z]);
        for (let k = 0; k < 26; k++) {
            const a = k / 26 * Math.PI * 2, c = Math.sin(a), d = Math.cos(a);
            m.box([.36, .95, .8], [x + c * (r + .14), H - 2, z + d * (r + .14)], pale, [0, a, 0]);
            if (k % 2) { m.walls(new BoxGeometry(1.24, 1.9, .62), tone, [x + c * (r + .28), H + 1, z + d * (r + .28)], [0, a, 0]); m.box([1.4, .16, .84], [x + c * (r + .28), H + 2, z + d * (r + .28)], pale, [0, a, 0]); }
        }
        m.walls(lathe([[r + .55, H], [r + .55, H + .75], [r - .02, H + .75], [r - .02, H]], 44), tone, [x, 0, z]);
        for (const [y, a] of [[6, 0], [12.4, .34], [12.4, -.6], [18.6, 0], [24, .5], [24, -.42]]) {
            const turn = (z > 0 ? 0 : Math.PI) + a;
            slit(x + Math.sin(turn) * (r - .04), y, z + Math.cos(turn) * (r - .04), turn);
        }
        // the old guns that were fired on holidays
        if (row) for (const a of [-.24, .24]) { const c = Math.sin(a * 2), d = Math.cos(a * 2); m.add(pipe(.2, 1.7, .15, 12).rotateX(Math.PI / 2), '#33352f', [x + c * 4.9, H + 1.05, z + d * 4.9], [0, a * 2, 0]); }
    });
    // curtain walls, as high as the towers
    const crest = (from: [number, number], to: [number, number], tone: string) => {
        if (down) return;
        const long = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = -Math.atan2(to[1] - from[1], to[0] - from[0]), n = Math.round(long / 2.1);
        for (let k = 0; k < n; k++) {
            const t = (k + .5) / n, at: Triple = [from[0] + (to[0] - from[0]) * t, H + .1, from[1] + (to[1] - from[1]) * t];
            m.walls(new BoxGeometry(1.24, 1.7, .7), tone, at, [0, turn, 0]); m.box([1.38, .14, .9], [at[0], H + 1, at[2]], pale, [0, turn, 0]);
            m.box([.34, .8, .7], [at[0], H - 1.6, at[2]], pale, [0, turn, 0]);
        }
    };
    const plain = (wide: number, deep: number, x: number, z: number, tone: string) => { const h = down ? 14 + Math.abs(x) * .22 : H - .7; m.walls(new BoxGeometry(wide, h, deep), tone, [x, h / 2, z]); };
    plain(44, 2.4, 0, -9, stone[3]); plain(2.4, 18, -22.4, 0, stone[1]); plain(2.4, 18, 22.4, 0, stone[1]);
    for (const s of [-1, 1]) { plain(14, 2.6, s * 15.2, 9, stone[1]); crest([s * 12.8, 10.2], [s * 17.6, 10.2], stone[0]); }
    // the gate wall, pierced
    const gate = new Shape([new Vector2(-8.3, 0), new Vector2(8.3, 0), ...(down ? [new Vector2(8.3, 16.8), new Vector2(5, 16.8), new Vector2(5, 17.6), new Vector2(1.8, 17.6), new Vector2(1.8, 16.9), new Vector2(-1.6, 16.9), new Vector2(-1.6, 18.2), new Vector2(-4.4, 18.2), new Vector2(-4.4, 19), new Vector2(-8.3, 19)] : [new Vector2(8.3, H - .7), new Vector2(-8.3, H - .7)])]), arch = new Path();
    arch.moveTo(-3.2, 0); arch.lineTo(-3.2, 4.65); arch.absarc(0, 4.65, 3.2, Math.PI, 0, true); arch.lineTo(3.2, 0); arch.lineTo(-3.2, 0);
    gate.holes.push(arch);
    m.walls(new ExtrudeGeometry(gate, { depth: 2.6, bevelEnabled: false, curveSegments: 18 }), stone[2], [0, 0, 7.7]);
    crest([-3.9, 10.2], [3.9, 10.2], stone[0]);
    // the passage behind it: vaulted, with a raised grille and light from the court beyond
    for (const s of [-1, 1]) m.wall([.6, 8.4, 9], [s * 3.5, 4.2, 3.4], '#7f735f');
    m.box([7.4, .5, 9], [0, 8.2, 3.4], '#5a5145'); m.box([7.2, .1, 11], [0, .42, 4], '#6f6453');
    for (let k = -4; k <= 4; k++) m.box([.14, 3.4, .14], [k * .7, 6.5, 8], '#2d2a27'); for (const y of [5.1, 5.9, 6.7]) m.box([6.4, .13, .12], [0, y, 8.05], '#2d2a27');
    const front = m.face([0, 0, 10.3]);
    voussoirs(front, 0, 4.65, 3.35, pale, { count: 17, wide: .8 });
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) front.bar(k % 2 ? .95 : .7, .7, .3, s * 3.66, .45 + k * .75, .04, pale);
    // slots for the arms of the bridge, the royal arms between them, and a string course
    for (const s of [-1, 1]) { front.bar(.5, 5.6, .16, s * 2.5, 12.4, .01, hole); for (const k of [-1, 1]) front.bar(.28, 6, .24, s * 2.5 + k * .4, 12.4, .03, pale); }
    front.bar(10.4, .4, .5, 0, 9, .12, pale); front.bar(9.4, .3, .4, 0, 16.4, .1, pale);
    front.put(new CylinderGeometry(1.1, .5, 2.4, 6).scale(1, 1, .22), pale, 0, 12.4, .16); front.put(new TorusGeometry(1.5, .16, 6, 24).scale(1, 1.1, 1), '#a3957d', 0, 12.5, .16);
    for (const [x, y] of [[-.3, 12.9], [.3, 12.9], [0, 12.2]]) front.put(new SphereGeometry(.16, 8, 6).scale(.7, 1.4, .6), '#8d7f66', x, y, .44);
    front.bar(1.5, .42, .4, 0, 14.4, .14, pale); for (const x of [-.6, 0, .6]) front.bar(.16, .5, .3, x, 14.8, .14, pale);
    for (const [x, y] of [[-6.1, 7.4], [6.1, 7.4], [-6, 19.6], [0, 20.4], [6, 19.6]]) if (!down || y < 15) slit(x, y, 10.32, 0, 1.7, .5);
    for (const s of [-1, 1]) for (const y of [7.2, 13.6, 20]) if (!down || y < 15) slit(s * 15.2, y, 10.32, 0, 1.8, .5);
    // roofs of the buildings in the court
    if (!down) {
        m.roof(20, 5, 2.4, [0, H - 1.4, -2], '#565b60', 2);
        m.box([44, .4, 17], [0, H - 1.5, 0], dark);
    } else m.box([42, .4, 17], [0, 10.6, 0], dark);
    // the ditch: a stone lip on both sides
    m.wall([62, .7, .8], [0, .35, 21.1], '#93866f'); m.box([62.4, .14, 1], [0, .74, 21.1], pale); m.wall([62, .5, .6], [0, .2, 8.9], dark);
    for (const s of [-1, 1]) m.wall([.8, .7, 12.4], [s * 31, .35, 15], '#93866f');
    return m.done();
}

const put = (parts: BufferGeometry[], at: Triple, turn = 0, tilt = 0, roll = 0, size = 1) => parts.map(g => g.scale(size, size, size).rotateX(tilt).rotateZ(roll).rotateY(turn).translate(...at));
const OAK = '#6b4a30', IRON = '#2e2c2a';

export const barrel = (colour = '#7d5838') => [piece(lathe([[0, 0], [.27, 0], [.33, .24], [.35, .45], [.33, .66], [.27, .9], [.25, .9], [.24, .85], [0, .85]], 18), colour), ...[.1, .3, .6, .8].map(y => piece(new TorusGeometry(.29 + .05 * (1 - Math.abs(y - .45) * 2.2), .014, 5, 20).rotateX(Math.PI / 2), IRON, [0, y, 0]))];
const sack = (colour: string) => [piece(new SphereGeometry(.3, 14, 10).scale(1, 1.25, .8), colour, [0, .34, 0]), piece(new CylinderGeometry(.13, .07, .16, 10), colour, [0, .75, 0])];
const basket = (fruit: string, seed: number) => {
    const random = mulberry32(seed);
    return [piece(new CylinderGeometry(.32, .24, .3, 16, 1), '#9a7746', [0, .15, 0]), piece(new TorusGeometry(.32, .03, 5, 20).rotateX(Math.PI / 2), '#b08b54', [0, .3, 0]), ...Array.from({ length: 15 }, () => { const a = random() * 6.28, r = Math.sqrt(random()) * .24; return piece(new IcosahedronGeometry(.075, 1), fruit, [Math.cos(a) * r, .33 + random() * .07, Math.sin(a) * r]); })];
};
const crate = () => [piece(new BoxGeometry(.8, .5, .55), '#8d6a43', [0, .27, 0]), ...[-.39, .39].map(x => piece(new BoxGeometry(.05, .56, .6), OAK, [x, .28, 0])), ...[.12, .4].map(y => piece(new BoxGeometry(.84, .05, .6), '#a37e52', [0, y, 0]))];

/** Furniture, doors, barrels, beams and lifted paving stones thrown across the street; `side` mirrors it. */
export function buildBarricade(side: number) {
    const random = mulberry32(40 + side), out: BufferGeometry[] = [], k = 1.45;
    for (const [x, y, z, t, l] of [[.9, 0, .1, .2, 0], [2, 0, -.3, .9, 0], [3.1, .3, .2, 0, 1.57], [1.4, .82, -.1, .3, 0], [4.4, 0, .1, 2, 0], [5.5, 0, -.4, .4, 0]]) out.push(...put(barrel(random() > .5 ? '#7d5838' : '#8b6544'), [side * x * k, y * k, z * k], t, l, 0, k));
    // doors and shutters leaning on the pile
    for (const [x, z, t, lean, tone] of [[2.6, .75, .1, -.42, '#4e6a5c'], [4.9, .7, -.2, -.5, '#7c4035'], [.4, .6, .3, -.6, '#6d5b45']] as const) out.push(...put([piece(new BoxGeometry(.95, 2, .06), tone, [0, 1, 0]), ...[.45, 1.4].map(y => piece(new BoxGeometry(.66, .68, .05), '#3c4a42', [0, y, .025])), piece(new SphereGeometry(.04, 8, 6), '#b08a45', [.38, 1, .06])], [side * x * k, 0, z * k], t, lean, 0, k));
    for (let i = 0; i < 9; i++) out.push(piece(new BoxGeometry(.16, .16, 3 + random() * 2.4), i % 2 ? '#7a5a3b' : '#5f4630', [side * (1 + i * .7) * k, .7 + random() * 1.1, (random() - .4) * 1.4], [.5 - random() * .9, random() * 3, .3]));
    out.push(...put(chairPieces('#8a5a3a', OAK), [side * 3.5 * k, 1.15 * k, 0], 1, .6, .5, k), ...put(chairPieces('#4f6552', OAK), [side * 1.7 * k, 1.45 * k, -.2], 2.4, -.5, .9, k), ...put(benchPieces(1.7, '#7a6a4c', OAK), [side * 4.6 * k, 1 * k, -.1], .5, .3, -.5, k));
    // a mattress, sacks of earth
    out.push(...put([piece(new BoxGeometry(1.9, .2, .9, 6, 1, 3), '#cfc3a4', [0, 0, 0]), ...[-.6, -.2, .2, .6].map(x => piece(new BoxGeometry(.05, .21, .92), '#7f8fa0', [x, 0, 0]))], [side * 2.2 * k, 1.35 * k, .5 * k], .2, -.9, .1, k));
    for (let i = 0; i < 9; i++) out.push(...put(sack(['#a3906b', '#94815e', '#b09d78'][i % 3]), [side * (.7 + i * .62) * k, (i % 3 === 1 ? .34 : .16) * k, (.95 + (i % 2) * .22) * k], i, 1.45, 0, k * .95));
    // paving stones, squared by hand
    for (let i = 0; i < 95; i++) { const a = random() * 6.3, r = Math.sqrt(random()); out.push(piece(new BoxGeometry(.3 + random() * .08, .24, .3), ['#8d8475', '#776e60', '#9c9282'][i % 3], [side * (3.2 + Math.cos(a) * r * 3.4) * k, .1 + (1 - r) * random() * .9, (1.7 + Math.sin(a) * r * .9) * k], [random() * 3, random() * 3, random() * 3])); }
    return join(out);
}

/** What the market leaves about: barrels, sacks, baskets, crates, a hay cart, a fountain. Metres. */
export function buildStreetGoods() {
    const out: BufferGeometry[] = [], stone = '#a99d88', random = mulberry32(178);
    const group = (x: number, z: number, t: number, parts: [BufferGeometry[], number, number, number][]) => { for (const [g, dx, dz, r] of parts) out.push(...put(g, [x + Math.cos(t) * dx + Math.sin(t) * dz, 0, z - Math.sin(t) * dx + Math.cos(t) * dz], t + r)); };
    group(13.2, 13, -.2, [[barrel(), 0, 0, 0], [barrel('#8b6544'), .8, .1, 1], [sack('#b8a47c'), -.7, .3, .4], [sack('#a8946c'), -.5, .9, 2], [basket('#a7432f', 3), .5, 1, 0], [basket('#6f8a3f', 4), 1.2, .95, 0]]);
    group(-13.5, -2.6, .3, [[crate(), 0, 0, 0], [crate(), 1, .2, .4], [basket('#c98d3a', 5), .3, 1, 0], [basket('#7d9a49', 6), -.5, .9, 0], [barrel(), -1, 0, 0], [sack('#b8a47c'), 1.7, .7, 0]]);
    group(13.4, -5, -.1, [[barrel(), 0, 0, 0], [barrel(), .1, .8, 0], [barrel('#8b6544'), -.7, .4, 0], [crate(), .3, -1, .3]]);
    group(-7.5, 15.5, .2, [[basket('#9fae5a', 8), 0, 0, 0], [basket('#b5512f', 9), .75, .1, 0], [basket('#d8c69a', 10), .35, .7, 0], [sack('#a8946c'), -.7, .2, 1]]);
    // the wall fountain where the quarter draws its water
    const at: Triple = [8.7, 0, 9.4];
    out.push(piece(new CylinderGeometry(1.35, 1.45, .7, 8), stone, [at[0], .35, at[2]]), piece(new CylinderGeometry(1.2, 1.2, .08, 8), '#3e5152', [at[0], .68, at[2]]), piece(new TorusGeometry(1.32, .1, 6, 8).rotateX(Math.PI / 2).rotateY(Math.PI / 8), '#beb29b', [at[0], .72, at[2]]));
    out.push(piece(new BoxGeometry(.62, 2.1, .62), stone, [at[0], 1.05, at[2]]), piece(new BoxGeometry(.86, .16, .86), '#beb29b', [at[0], 2.15, at[2]]), piece(lathe([[0, .75], [.08, .7], [.2, .5], [.24, .3], [.12, .14], [.3, 0]], 14), '#beb29b', [at[0], 2.22, at[2]]));
    for (const a of [0, 1, 2, 3].map(i => i * Math.PI / 2)) { out.push(piece(new SphereGeometry(.13, 10, 8), '#8d8068', [at[0] + Math.sin(a) * .32, 1.42, at[2] + Math.cos(a) * .32]), piece(pipe(.025, .3, .02, 6).rotateX(1.2).rotateY(a), '#5b5244', [at[0] + Math.sin(a) * .5, 1.36, at[2] + Math.cos(a) * .5]), piece(pipe(.018, .58, .026, 6), '#b9d0d2', [at[0] + Math.sin(a) * .63, 1.02, at[2] + Math.cos(a) * .63])); }
    out.push(...put([piece(new CylinderGeometry(.17, .13, .3, 12), '#8d6a43', [0, .15, 0]), piece(new TorusGeometry(.17, .012, 5, 14, Math.PI), IRON, [0, .3, 0])], [at[0] + 1.7, 0, at[2] + .8], .4));
    // straw, cabbage leaves and dung on the stones
    for (let i = 0; i < 420; i++) out.push(piece(new BoxGeometry(.2 + random() * .16, .008, .016), ['#b99f5e', '#a58b4e', '#cbb47a'][i % 3], [(random() - .5) * 27, .075 + random() * .012, 16 - random() * 34], [0, random() * 6, 0]));
    return join(out);
}

/** Oil lanterns slung on ropes from house to house, as the city lit its streets. Units; the rope spans `half` each way. */
export function buildLanterns(half: number, places: { z: number; y: number }[]) {
    const out: BufferGeometry[] = [];
    for (const { z, y } of places) {
        for (let i = 0; i < 18; i++) {
            const at = (t: number) => y + (t * t) * 2.1, a = (i / 18) * 2 - 1, b = ((i + 1) / 18) * 2 - 1, dx = (b - a) * half, dy = at(b) - at(a);
            out.push(piece(pipe(.03, Math.hypot(dx, dy), .03, 5).rotateZ(-Math.atan2(dx, dy)), '#3b332a', [(a + b) / 2 * half, (at(a) + at(b)) / 2, z]));
        }
        out.push(piece(pipe(.02, .5, .02, 5), IRON, [0, y - .25, z]), piece(new CylinderGeometry(.06, .5, .34, 6), IRON, [0, y - .62, z]), piece(new CylinderGeometry(.44, .27, .9, 6, 1), '#e8c98c', [0, y - 1.24, z]), piece(new CylinderGeometry(.28, .2, .1, 6), IRON, [0, y - 1.73, z]));
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; out.push(piece(pipe(.022, .94, .022, 4).rotateZ(.18).rotateY(-a), IRON, [Math.cos(a) * .36, y - 1.24, z + Math.sin(a) * .36])); }
    }
    return join(out);
}

/** Bills pasted on a wall. */
export const buildBills = () => join(Array.from({ length: 5 }, (_, i) => piece(new PlaneGeometry(.5, .7), i % 2 ? '#dccfa8' : '#e8dfc4', [i * .58 - 1.1, 1.7 + (i % 3) * .1, 0], [0, 0, (i % 3 - 1) * .05])));
