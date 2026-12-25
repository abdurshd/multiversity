/* The south of the Empire in the winter of 1825: whitewashed cottages under straw, wattle fences, the churches of Vasilkov and Kiev, the posts beside the highway. In metres. */
import { BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { seeded } from './geometry';

type Bits = BufferGeometry[];
const SNOW = '#eaf1f7', LIME = '#ece7da', WOOD = '#5d4636', GOLD = '#d8ad4c', PEAR = '#3f7a62';
const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const lathe = (points: [number, number][], n = 20) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), n);

/** A roof that falls to all four sides from a short ridge. */
function hipped(w: number, d: number, h: number, ridge: number) {
    const a = [-w / 2, 0, d / 2], b = [w / 2, 0, d / 2], c = [w / 2, 0, -d / 2], e = [-w / 2, 0, -d / 2], l = [-ridge / 2, h, 0], r = [ridge / 2, h, 0], g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute([a, b, r, a, r, l, c, e, l, c, l, r, b, c, r, e, a, l].flat(), 3));
    g.computeVertexNormals();
    return g;
}

/** A khata: clay walls, limewashed white, an earthen bench round the foot, straw to the brim and snow on the straw. */
const khata = (w: number, d: number, seed: number) => () => {
    const out: Bits = [], random = seeded(seed), blue = ['#5f8193', '#6b7f5c', '#8a5a48'][seed % 3];
    out.push(box([w, 2.35, d], [0, 1.18, 0], LIME), box([w + .5, .42, d + .5], [0, .21, 0], '#a08463'), box([w + .56, .07, d + .56], [0, .44, 0], SNOW));
    // straw: a thick brim, steps in the thatch, then snow that has slid a little
    out.push(piece(hipped(w + 1.5, d + 1.5, 2.7, w * .42), '#8d774f', [0, 2.2, 0]), box([w + 1.36, .2, d + 1.36], [0, 2.18, 0], '#6f5b3b'));
    out.push(piece(hipped(w + 1.36, d + 1.36, 2.72, w * .44), SNOW, [0, 2.36, 0]), piece(pipe(.17, w * .46, .17, 8), SNOW, [0, 5.06, 0], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = (random() - .5) * w; out.push(piece(pipe(.022, .12 + random() * .22, .003, 5), '#d4e5f0', [x, 2.05, s * (d / 2 + .68)])); }
    out.push(box([.7, 1.5, .6], [w * .16, 4.75, -.25], LIME), box([.82, .13, .72], [w * .16, 5.5, -.25], SNOW));
    const pane = (x: number, z: number, turn: number) => {
        const c = Math.cos(turn), s = Math.sin(turn), put = (size: Triple, dx: number, dy: number, dz: number, tone: string) => out.push(piece(new BoxGeometry(...size), tone, [x + c * dx + s * dz, 1.5 + dy, z - s * dx + c * dz], [0, turn, 0]));
        put([.82, .92, .08], 0, 0, .02, blue); put([.64, .74, .1], 0, 0, .02, '#33404c'); put([.05, .74, .13], 0, 0, .02, blue); put([.64, .05, .13], 0, .08, .02, blue); put([.9, .08, .16], 0, -.48, .06, SNOW);
        for (const k of [-1, 1]) put([.34, .9, .05], k * .6, 0, .04, blue);
    };
    for (const x of [-w * .34, w * .34]) pane(x, d / 2, 0);
    pane(w / 2, 0, Math.PI / 2); pane(-w / 2, 0, -Math.PI / 2);
    out.push(box([1, 1.95, .1], [w * .04, 1.1, d / 2 + .02], WOOD), box([.84, 1.8, .13], [w * .04, 1.06, d / 2 + .02], '#77593f'), box([1.5, .16, .8], [w * .04, .1, d / 2 + .6], '#7a6148'));
    return join(out);
};
export const buildKhata = khata(8.4, 4.9, 3), buildSmallKhata = khata(5.8, 4.5, 7);
/** The lamplight in the panes of `buildKhata`, drawn as light. */
export const buildKhataGlow = () => join([[-8.4 * .34, 2.49, 0], [8.4 * .34, 2.49, 0]].map(([x, z]) => box([.6, .7, .02], [x, 1.5, z + .035], '#ffb457')));

/** Hazel rods woven between stakes, two metres and a half long. */
export const buildWattle = () => {
    const out: Bits = [];
    for (let i = 0; i < 6; i++) out.push(piece(pipe(.035, 1.36, .028, 6), '#5b4735', [-1.25 + i * .5, .66, 0]), piece(new SphereGeometry(.05, 6, 4), SNOW, [-1.25 + i * .5, 1.35, 0]));
    for (let y = 0; y < 8; y++) for (let i = 0; i < 5; i++) out.push(box([.54, .055, .04], [-1 + i * .5, .2 + y * .13, (i + y) % 2 ? .035 : -.035], ['#7a624a', '#6a5440', '#866d52'][(i + y * 2) % 3], [0, (i + y) % 2 ? .14 : -.14, 0]));
    out.push(box([2.5, .1, .13], [0, 1.24, 0], SNOW), box([2.5, .3, .6], [0, .06, .1], SNOW));
    return join(out);
};
/** A well with a long sweep, its bucket on a pole. */
export const buildSweep = () => {
    const out: Bits = [];
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) out.push(piece(pipe(.09, 1.5, .09, 7), '#6f5a46', [0, .1 + i * .17, s * .62], [0, 0, Math.PI / 2]), piece(pipe(.09, 1.5, .09, 7), '#64503d', [s * .62, .18 + i * .17, 0], [Math.PI / 2, 0, 0]));
    out.push(box([1.5, .12, .16], [0, 1.16, .62], SNOW), piece(pipe(.13, 4.2, .1, 8), WOOD, [2.4, 2.1, 0]), piece(pipe(.1, 7.4, .045, 8), WOOD, [1.6, 4.5, 0], [0, 0, 1.18]), piece(pipe(.022, 3.6, .022, 6), '#a08a68', [-1.4 + 1.3, 4.1, 0]), piece(pipe(.17, .34, .2, 12), '#6a4e38', [-.1, 2.2, 0]));
    return join(out);
};
/** A sentry box in the striped colours of the Crown, beside a barrier with the same stripes. */
export const buildSentryBox = () => {
    const out: Bits = [];
    for (let i = 0; i < 9; i++) out.push(box([1.14, .25, 1], [0, .14 + i * .25, 0], ['#22242a', '#e7e2d4', '#c96f33', '#e7e2d4'][i % 4]));
    return join([...out, box([.76, 1.86, .2], [0, 1.03, .43], '#141519'), piece(pipe(.92, .6, .06, 4), '#22242a', [0, 2.6, 0], [0, Math.PI / 4, 0]), piece(pipe(.86, .5, .04, 4), SNOW, [0, 2.73, 0], [0, Math.PI / 4, 0])]);
};
export const buildTollBar = () => join([...[-2.6, 2.6].map(x => piece(pipe(.13, 1.5, .12, 8), '#33302c', [x, .75, 0])), ...Array.from({ length: 13 }, (_, i) => piece(pipe(.075, .46, .075, 8), ['#22242a', '#e7e2d4', '#c96f33', '#e7e2d4'][i % 4], [-2.5 + i * .42 * Math.cos(.62), 1.3 + i * .42 * Math.sin(.62), 0], [0, 0, .62 - Math.PI / 2]))]);
/** One verst: a striped post with the distance on both sides, and snow on its head. */
export const buildVerst = () => join([...Array.from({ length: 11 }, (_, i) => box([.22, .22, .22], [0, .11 + i * .22, 0], i % 2 ? '#1f2226' : '#e6e1d4', [0, 0, 0])), box([.5, .34, .06], [0, 2.3, .13], '#e6e1d4'), box([.5, .34, .06], [0, 2.3, -.13], '#e6e1d4'), ...[-.1, .06].map(x => box([.05, .18, .02], [x, 2.3, -.17], '#2a2a2a')), box([.3, .1, .3], [0, 2.52, 0], '#8c3b2e'), piece(new SphereGeometry(.2, 10, 6), SNOW, [0, 2.58, 0], [0, 0, 0], [1, .6, 1])]);

const cross = (at: Triple, h: number): Bits => [box([h * .07, h, h * .07], [at[0], at[1] + h / 2, at[2]], GOLD), box([h * .5, h * .07, h * .07], [at[0], at[1] + h * .66, at[2]], GOLD), box([h * .28, h * .06, h * .06], [at[0], at[1] + h * .84, at[2]], GOLD), box([h * .3, h * .06, h * .06], [at[0], at[1] + h * .34, at[2]], GOLD, [0, 0, -.4]), piece(new SphereGeometry(h * .09, 10, 8), GOLD, [at[0], at[1], at[2]])];
/** The pear-shaped dome of the Ukrainian baroque: a swelling, a waist, a lantern, a second small dome and the cross. */
const pear = (at: Triple, r: number, tone: string, drum: number): Bits => {
    const [x, y, z] = at, top = y + drum, out: Bits = [
        piece(new CylinderGeometry(r * .86, r * .9, drum, 8), LIME, [x, y + drum / 2, z], [0, Math.PI / 8, 0]), piece(new CylinderGeometry(r * 1.02, r * .92, r * .14, 8), LIME, [x, top - r * .05, z], [0, Math.PI / 8, 0]),
        piece(lathe([[r * .96, 0], [r * 1.1, r * .22], [r * 1.12, r * .46], [r * .98, r * .78], [r * .66, r * 1.08], [r * .4, r * 1.26], [r * .3, r * 1.4], [0, r * 1.42]], 24), tone, [x, top, z]),
        piece(new CylinderGeometry(r * .2, r * .24, r * .56, 8), LIME, [x, top + r * 1.66, z]),
        piece(lathe([[r * .24, 0], [r * .33, r * .12], [r * .3, r * .28], [r * .14, r * .46], [r * .04, r * .62], [0, r * .64]], 16), tone, [x, top + r * 1.92, z]),
        // snow lies on the shoulder that the wind does not reach
        piece(lathe([[r * 1.12, r * .4], [r * 1.02, r * .78], [r * .7, r * 1.09], [r * .46, r * 1.25]], 24), '#dfe9ef', [x, top + .03, z], [0, 0, 0], [1.012, 1, 1.012]),
    ];
    for (let i = 0; i < 8; i++) { const a = Math.PI / 4 * i; out.push(box([r * .22, drum * .56, .12], [x + Math.sin(a) * r * .83, y + drum * .5, z + Math.cos(a) * r * .83], '#3c4c58', [0, a, 0])); }
    return [...out, ...cross([x, top + r * 2.5, z], r * .9)];
};
/** The cathedral of Saints Anthony and Theodosius: white walls, pale blue fields, five green domes. */
export function buildCathedral() {
    const out: Bits = [], blue = '#b9cfd8', wall = (w: number, h: number, d: number, x: number, z: number) => {
        out.push(box([w, h, d], [x, h / 2, z], LIME), box([w + .5, .7, d + .5], [x, .35, z], '#cfc8b8'), box([w + .7, .35, d + .7], [x, h, z], LIME), box([w + .5, .2, d + .5], [x, h - 1.1, z], '#dcd5c5'));
    };
    wall(10.4, 11, 21, 0, -3); wall(20.4, 9.6, 8.4, 0, -4);
    out.push(piece(hipped(11.4, 22, 3.2, 1.2), PEAR, [0, 11.2, -3]), piece(hipped(21.4, 9.4, 2.9, 12), PEAR, [0, 9.8, -4]), piece(hipped(21.2, 9.2, 2.9, 12.2), '#dce7ee', [0, 9.92, -4.2]));
    // the west front: pilasters, a stepped baroque gable, a door under a round window
    for (const x of [-4.7, -2.5, 2.5, 4.7]) out.push(box([.62, 9.8, .3], [x, 5.1, 7.62], '#f7f3e8'), box([.86, .3, .42], [x, 10, 7.64], '#f7f3e8'));
    out.push(piece(slab([[-5.4, 0], [-5.2, 1.1], [-3.4, 1.5], [-2.9, 3], [-1.3, 3.5], [0, 4.6], [1.3, 3.5], [2.9, 3], [3.4, 1.5], [5.2, 1.1], [5.4, 0]], .7, .05), LIME, [0, 11, 7.2], [0, Math.PI / 2, 0]), box([10.8, .22, .9], [0, 11.1, 7.3], SNOW), ...cross([0, 15.6, 7.2], 1.5));
    out.push(box([3.9, 5.6, .16], [0, 6.6, 7.56], blue), piece(new CylinderGeometry(1.05, 1.05, .3, 24), '#3a4a55', [0, 8, 7.6], [Math.PI / 2, 0, 0]), piece(new TorusGeometry(1.1, .13, 8, 28), '#f7f3e8', [0, 8, 7.72]), box([2.5, 3.9, .2], [0, 2.1, 7.6], '#f7f3e8'), box([1.9, 3.4, .24], [0, 1.8, 7.62], '#54402f'), box([.06, 3.4, .28], [0, 1.8, 7.63], '#2e231b'), piece(new CylinderGeometry(1.25, 1.25, .22, 22, 1, false, -Math.PI / 2, Math.PI), '#f7f3e8', [0, 4, 7.62], [Math.PI / 2, 0, Math.PI / 2 - Math.PI / 2]));
    out.push(piece(new CylinderGeometry(.42, .42, .06, 20), GOLD, [0, 4.55, 7.76], [Math.PI / 2, 0, 0]), box([5.4, .5, 2.6], [0, .25, 8.8], '#bdb5a5'), box([4.6, .5, 1.8], [0, .6, 8.5], '#c9c1b0'), box([5.4, .1, .7], [0, .54, 9.8], SNOW));
    for (const s of [-1, 1]) for (const [x, z, turn] of [[s * 10.22, -4, Math.PI / 2], [s * 7.6, .3, 0]] as const) out.push(box([1.5, 3.8, .2], [x, 5.4, z], '#f7f3e8', [0, turn, 0]), box([1.06, 3.3, .3], [x, 5.4, z], '#3a4a55', [0, turn, 0]), box([.1, 3.3, .36], [x, 5.4, z], '#f7f3e8', [0, turn, 0]));
    out.push(...pear([0, 12.6, -4], 3.5, PEAR, 4.8), ...pear([0, 12, 4], 2, PEAR, 2.6), ...pear([0, 12, -11.4], 2, PEAR, 2.6), ...pear([-7.4, 11, -4], 2, PEAR, 2.6), ...pear([7.4, 11, -4], 2, PEAR, 2.6));
    return join(out);
}
/** The bell tower of 1821, in three storeys that get smaller. */
export function buildBelfry() {
    const out: Bits = [];
    for (const [w, y, h] of [[6.6, 0, 6.4], [5.4, 6.4, 5.4], [4.2, 11.8, 4.4]] as const) {
        out.push(box([w, h, w], [0, y + h / 2, 0], LIME), box([w + .6, .34, w + .6], [0, y + h, 0], '#f7f3e8'), box([w + .56, .14, w + .56], [0, y + h + .22, 0], SNOW));
        for (let i = 0; i < 4; i++) { const a = Math.PI / 2 * i, r = w / 2 + .02; out.push(box([w * .3, h * .56, .14], [Math.sin(a) * r, y + h * .48, Math.cos(a) * r], y ? '#28323a' : '#4f3d2e', [0, a, 0]), piece(new CylinderGeometry(w * .15, w * .15, .14, 16), y ? '#28323a' : '#4f3d2e', [Math.sin(a) * r, y + h * .76, Math.cos(a) * r], [Math.PI / 2, 0, -a]), ...[-1, 1].map(k => box([.34, h * .92, .24], [Math.sin(a) * r + Math.cos(a) * k * w * .4, y + h / 2, Math.cos(a) * r - Math.sin(a) * k * w * .4], '#f7f3e8', [0, a, 0]))); }
        if (y) out.push(piece(lathe([[.52, 0], [.42, .2], [.3, .62], [.2, .84], [0, .9]], 16), '#a5803c', [0, y + h * .5, w / 2 - .1]));
    }
    return join([...out, ...pear([0, 16.2, 0], 1.9, PEAR, 1.4)]);
}

/** Pechersk over its snowy rampart: the gate that is shut, the great bell tower of the Lavra and its gilded domes. */
export function buildKiev() {
    const out: Bits = [], brick = '#a4745a', ramp = (x0: number, x1: number) => out.push(piece(slab([[9, 0], [2.6, 7], [-2.6, 7.4], [-9, 0]], Math.abs(x1 - x0), .3), '#dfe9f1', [(x0 + x1) / 2, 0, 0]));
    ramp(-120, -5.2); ramp(5.2, 120);
    // the gate: a deep arch, two leaves of oak and iron, a parapet for the sentries
    out.push(box([4.4, 9.4, 13], [-5, 4.7, 1], brick), box([4.4, 9.4, 13], [5, 4.7, 1], brick), box([6, 3.1, 13], [0, 7.9, 1], brick), box([15.4, .5, 14], [0, 9.6, 1], '#c9bda4'), box([15, .3, 13.6], [0, 9.95, 1], SNOW));
    for (const x of [-6.6, -3.4, 3.4, 6.6]) out.push(box([.8, 9, .4], [x, 4.7, 7.6], '#c9bda4'));
    for (let i = 0; i < 9; i++) out.push(box([1.05, .9, .6], [-6.8 + i * 1.7, 10.4, 7.4], brick), box([1.1, .14, .7], [-6.8 + i * 1.7, 10.9, 7.4], SNOW));
    for (const s of [-1, 1]) { out.push(box([2.7, 6.2, .3], [s * 1.38, 3.1, 6.2], '#4d3a2b')); for (let i = 0; i < 5; i++) out.push(box([2.7, .14, .36], [s * 1.38, .7 + i * 1.3, 6.2], '#2a2826'), box([.05, 6.1, .34], [s * (.3 + i * .55), 3.1, 6.2], '#33261c')); }
    out.push(box([.5, 1, .1], [0, 8.4, 7.62], GOLD), box([1.2, .5, .1], [0, 8.6, 7.62], GOLD));
    // behind the wall, larger than anything a soldier from the villages has seen
    for (const [w, y, h] of [[15, 6, 17], [13, 23, 16], [11, 39, 14], [8.6, 53, 11]] as const) { out.push(piece(new CylinderGeometry(w / 2, w / 2, h, 8), LIME, [-23, y + h / 2, -44], [0, Math.PI / 8, 0]), piece(new CylinderGeometry(w / 2 + .5, w / 2 + .5, .6, 8), '#f7f3e8', [-23, y + h, -44], [0, Math.PI / 8, 0])); for (let i = 0; i < 8; i++) { const a = Math.PI / 4 * i; out.push(box([w * .17, h * .62, .4], [-23 + Math.sin(a) * w * .46, y + h * .5, -44 + Math.cos(a) * w * .46], '#5d6d78', [0, a, 0])); } }
    const gilt: Bits = [piece(lathe([[4.4, 0], [4.7, 1.4], [3.9, 3.8], [2, 5.4], [1.2, 6], [0, 6]], 24), GOLD, [-23, 64, -44]), piece(new CylinderGeometry(.9, 1, 2.4, 8), LIME, [-23, 71, -44]), piece(lathe([[1.1, 0], [1.4, .6], [.8, 1.8], [0, 2.8]], 16), GOLD, [-23, 72, -44]), ...cross([-23, 74.6, -44], 3)];
    out.push(...gilt, box([34, 17, 24], [14, 13, -48], LIME), piece(hipped(36, 26, 5, 16), '#dce7ee', [14, 21.4, -48]));
    for (const [x, y, z, r] of [[14, 24, -48, 5], [3.4, 21.4, -42, 3.1], [24.6, 21.4, -42, 3.1], [7, 21.4, -55, 2.8], [21, 21.4, -55, 2.8]] as const) out.push(...pear([x, y, z], r, GOLD, r * 1.2));
    for (const [x, w] of [[-66, 22], [-46, 12], [46, 16], [66, 24], [88, 14]] as const) out.push(box([w, 9, 10], [x, 9, -34], '#d9cfb8'), piece(hipped(w + 1.4, 11.4, 4, w * .6), '#dce7ee', [x, 13.5, -34]));
    for (const [x, r] of [[-56, 2.6], [57, 3], [92, 2.4]] as const) out.push(box([r * 2.6, 12, r * 2.6], [x, 12, -52], LIME), ...pear([x, 18, -52], r, x < 0 ? PEAR : GOLD, r * 1.2));
    return join(out);
}

/** Low waves of drifted snow, trodden paths and the ruts of sledges between them. */
export const buildTrodden = (seed: number, wide: number, deep: number, ways: readonly (readonly [number, number, number, number])[]) => () => {
    const out: Bits = [], random = seeded(seed);
    for (const [x0, z0, x1, z1] of ways) {
        const long = Math.hypot(x1 - x0, z1 - z0), turn = Math.atan2(x1 - x0, z1 - z0), steps = Math.ceil(long / 1.1);
        for (const s of [-.45, .45]) for (let i = 0; i < steps; i++) { const t = (i + .5) / steps, sway = Math.sin(i * .35 + seed) * .4 + s; out.push(box([.1, .015, 1.14], [x0 + (x1 - x0) * t + Math.cos(turn) * sway, .02, z0 + (z1 - z0) * t - Math.sin(turn) * sway], '#b3c4d4', [0, turn + Math.cos(i * .35 + seed) * .1, 0])); }
        for (let i = 0; i < long * 5; i++) { const t = random(), off = (random() - .5) * 2.6; out.push(piece(new SphereGeometry(.1, 5, 3), i % 3 ? '#b7c7d6' : '#a9bbcc', [x0 + (x1 - x0) * t + Math.cos(turn) * off, .012, z0 + (z1 - z0) * t - Math.sin(turn) * off], [0, turn + (random() - .5) * .5, 0], [.8, .14, 1.5])); }
    }
    for (let i = 0; i < 70; i++) { const s = random(); out.push(piece(new SphereGeometry(1, 12, 6), i % 3 ? SNOW : '#dce7f0', [(random() - .5) * wide, -.14, (random() - .5) * deep], [0, s * 3, 0], [1.6 + s * 1.6, .24 + s * .1, 1 + s])); }
    return join(out);
};
/** A lectern under a cloth, with the book and the cross from which the catechism is read. */
export const buildLectern = () => join([box([.72, 1.06, .5], [0, .54, 0], '#8a2f34'), box([.76, .06, .54], [0, 1.08, 0], GOLD), box([.76, .08, .54], [0, .12, 0], GOLD), box([.2, .5, .02], [0, .62, .26], GOLD), box([.44, .06, .02], [0, .7, .26], GOLD), box([.5, .06, .36], [0, 1.16, .02], '#5a2a22', [.3, 0, 0]), box([.46, .02, .34], [0, 1.2, .03], '#f0e6cd', [.3, 0, 0]), ...cross([.0, 1.1, -.2], .5)]);
/** Drums stacked, and muskets leaned together in threes. */
export const buildArms = () => {
    const out: Bits = [];
    for (const [x, y] of [[0, .22], [.52, .22], [.26, .66]] as const) out.push(piece(pipe(.23, .4, .23, 18), '#b48a43', [x, y, 0]), ...[-.2, .2].map(k => piece(pipe(.245, .05, .245, 18), '#2c5a48', [x, y + k, 0])));
    for (const at of [2, 3.6, 5.2]) for (let i = 0; i < 4; i++) { const a = Math.PI / 2 * i, lean = .2; out.push(piece(pipe(.022, 1.5, .018, 7), '#5a3a28', [at + Math.sin(a) * .16, .74, Math.cos(a) * .16], [-Math.cos(a) * lean, 0, Math.sin(a) * lean]), piece(pipe(.008, .44, .003, 5), '#b9c0c6', [at + Math.sin(a) * -.02, 1.68, Math.cos(a) * -.02], [-Math.cos(a) * lean, 0, Math.sin(a) * lean])); }
    return join(out);
};
/** A peasant's sledge of bread: loaves on straw under a cloth. */
export const buildBreadSledge = () => {
    const out: Bits = [], random = seeded(12);
    for (const s of [-1, 1]) out.push(piece(slab([[1.5, .56], [1.64, .4], [1.36, .06], [-1.3, .02], [-1.3, .1], [1.28, .14], [1.5, .42], [1.42, .52]], .07, .01), WOOD, [s * .46, 0, 0]), ...[-.9, 0, .9].map(z => box([.06, .34, .06], [s * .46, .24, z], WOOD)), box([.05, .3, 2.3], [s * .56, .62, -.1], '#7a5f45', [0, 0, -s * .24]), piece(pipe(.03, 2.6, .025, 7), '#7a5f45', [s * .5, .62, 2.3], [Math.PI / 2 - .1, 0, 0]));
    out.push(box([1, .06, 2.3], [0, .44, -.1], WOOD), box([.98, .18, 2.2], [0, .54, -.1], '#c4a55f'));
    for (let i = 0; i < 26; i++) out.push(piece(new SphereGeometry(.17, 10, 7), ['#7a4a28', '#8c5730', '#6b3f22'][i % 3], [-.32 + (i % 4) * .21, .7 + Math.floor(i / 16) * .16, -.95 + Math.floor(i % 16 / 4) * .36 + random() * .06], [0, random() * 3, 0], [1, .62, 1.15]));
    out.push(box([1, .03, .8], [0, .84, -.86], '#e4dccb', [.06, 0, .03]));
    return join(out);
};
