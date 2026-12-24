/* A North Sea quay and a fleet anchorage of 1940, in metres: the transit shed, a portal crane, the gangway, tea for people who have
   waited all night, suitcases with numbers, and a battleship at her buoy. */
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';
import { funnel, hull, ports, rails, turret } from '../ships';

const FLAT: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

/** The customs hall and transit shed: brick, tall doors, an awning on iron brackets. Front to +z, 34 metres long. */
export function buildShed(): Built {
    const m = mason(61), BRICK = '#8e5443', STONE = '#b8ad98', PAINT = '#3f5a4c';
    m.wall([34, 6, 12], [0, 3, -6], BRICK); m.box([34.3, .7, 12.3], [0, .35, -6], '#6c675e'); m.box([34.6, .22, 12.6], [0, 6.05, -6], STONE);
    m.roof(34, 12, 3.6, [0, 6.1, -6], '#565b60', 0, .7); for (const s of [-1, 1]) m.gable(12.4, 3.5, .3, [s * 16.9, 6.1, -6], BRICK, Math.PI / 2, true);
    for (const x of [-9, 0, 9]) { m.box([3.2, .6, 5.4], [x, 9.4, -6], '#8b9295'); m.box([2.8, .1, 5], [x, 9.75, -6], '#4c5154'); }
    const f = m.face([0, 0, 0]);
    for (const x of [-11.5, 0, 11.5]) {
        f.bar(4.2, 4, .12, x, 2, .06, PAINT); for (const k of [-1, 0, 1]) f.bar(.12, 4, .1, x + k * 1.4, 2, .15, '#34493e'); for (const y of [.5, 2, 3.5]) f.bar(4.2, .14, .1, x, y, .15, '#34493e');
        f.bar(4.9, .3, .34, x, 4.2, .12, STONE); f.bar(4.6, .1, .12, x, 4.44, .24, '#2b2d2e');
    }
    for (const x of [-15, -7.6, -4, 4, 7.6, 15]) f.sash(x, 2.9, 1.3, 2, { cols: 4, rows: 4, trim: STONE, frame: '#dcd6c6' });
    // the awning
    m.box([33, .1, 3.2], [0, 4.86, 1.9], '#7f878a', [.09, 0, 0]); m.box([33, .34, .08], [0, 4.62, 3.46], '#e3dcca');
    for (let i = 0; i < 66; i++) m.box([.22, .2, .05], [-16.4 + i * .505, 4.36, 3.47], i % 2 ? '#e3dcca' : '#d6cdb8');
    for (let i = 0; i < 6; i++) { const x = -15 + i * 6; m.add(new CylinderGeometry(.07, .1, 4.7, 10), PAINT, [x, 2.35, 3.1]); m.box([.3, .3, .3], [x, .15, 3.1], '#4b4f50'); for (const k of [-1, 1]) m.box([1.1, .06, .06], [x + k * .42, 4.3, 3.1], PAINT, [0, 0, k * .8]); }
    m.chimney([-13, 7.4, -8], 3, BRICK, .9, 1.2, 2);
    return m.done();
}

/** The edge of the quay: granite coping, timber fenders, bollards and two rails let into the setts. Along x, the water towards -z. */
export function buildEdgeWall(long = 160) {
    const out: BufferGeometry[] = [box('#8b8a84', [long, .34, 1.1], [0, -.08, -.45]), box('#5e6260', [long, 4, .6], [0, -2.2, -.6]), box('#3c4a3a', [long, .8, .64], [0, -2.9, -.62])];
    for (let i = 0; i < long / 1.6; i++) out.push(box('#55554f', [.03, .36, 1.12], [-long / 2 + i * 1.6, -.08, -.45]));
    for (let i = 0; i < long / 5; i++) out.push(box('#4a3b2c', [.34, 3.6, .3], [-long / 2 + 2 + i * 5, -1.9, -1.05]));
    for (let i = 0; i < 12; i++) { const x = -44 + i * 8; out.push(piece(new LatheGeometry([[0, 0], [.27, 0], [.2, .12], [.15, .4], [.27, .52], [.24, .62], [0, .66]].map(([r, y]) => new Vector2(r, y)), 20), '#26292a', [x, .08, -.5])); }
    for (const z of [4.2, 5.64]) out.push(box('#6c6660', [long, .05, .08], [0, .02, z]), box('#33312e', [long, .03, .1], [0, .012, z + .1]));
    return join(out);
}

/** A three-ton portal crane astride the rails, its jib over the water at -z. */
export function buildCrane() {
    const P = '#4f5d62', D = '#343c40', out: BufferGeometry[] = [];
    for (const x of [-1.6, 1.6]) for (const z of [-1.3, 1.3]) out.push(box(P, [.32, 5, .32], [x, 2.5, z]), box(D, [.6, .4, .7], [x, .24, z]));
    for (const z of [-1.3, 1.3]) out.push(box(P, [3.6, .4, .3], [0, 5, z]), box(P, [.14, 3.9, .14], [0, 3.1, z], [0, 0, .9]));
    for (const x of [-1.6, 1.6]) out.push(box(P, [.3, .4, 3], [x, 5, 0]));
    out.push(piece(new CylinderGeometry(1.2, 1.3, .4, 24), D, [0, 5.4, 0]), box('#6d7a70', [2.3, 2.3, 3.2], [0, 6.8, .7]), box('#26343c', [1.7, .9, .06], [0, 7.1, -.92]), box('#26343c', [.06, .9, 1.4], [1.17, 7.1, 0]), box(D, [2.6, .16, 3.6], [0, 8, .7]), box('#565f5c', [2, 1.3, 1], [0, 6.4, 2.6]));
    const foot: Triple = [0, 6.4, -1], tip: Triple = [0, 15.4, -10.4], n = 11, lean = Math.atan2(tip[2] - foot[2], tip[1] - foot[1]), run = Math.hypot(9, 9.4);
    for (const x of [-1, 1]) for (const d of [-.28, .28]) out.push(box(P, [.1, run, .1], [x * .34, (foot[1] + tip[1]) / 2 + d * .7, (foot[2] + tip[2]) / 2 + d * .7], [lean, 0, 0]));
    for (let i = 0; i <= n; i++) { const t = i / n, y = foot[1] + 9 * t, z = foot[2] - 9.4 * t; out.push(box(P, [.8, .06, .06], [0, y, z]), ...[-1, 1].map(s => box(P, [.05, 1, .05], [s * .34, y + .3, z - .1], [lean + (i % 2 ? .9 : -.9), 0, 0]))); }
    out.push(piece(pipe(.02, 9.6, .02, 5), '#202324', [0, 10.4, -10.6]), piece(new TorusGeometry(.16, .05, 6, 12, 4.6), D, [0, 5.5, -10.6]), box(D, [.3, .34, .3], [0, 5.85, -10.6]), piece(pipe(.02, 11.8, .02, 5), '#202324', [0, 11.6, -4.4], [lean * .8, 0, 0]));
    return join(out);
}

/** The gangway, from the quay at the origin up towards -z. */
export function buildGangway() {
    const long = 6, out: BufferGeometry[] = [box('#8a7455', [1.1, .07, long], [0, 0, 0])];
    for (let i = 0; i < 15; i++) out.push(box('#5f4d36', [1.05, .035, .05], [0, .05, -long / 2 + .2 + i * .4]));
    for (const s of [-1, 1]) { out.push(box('#d9d6cb', [.05, .16, long], [s * .56, .02, 0])); for (let i = 0; i < 6; i++) out.push(piece(pipe(.018, 1, .018, 6), '#c9c6ba', [s * .55, .5, -long / 2 + .3 + i * 1.08])); for (const y of [.52, .98]) out.push(piece(pipe(.016, long, .016, 6), '#c9b98f', [s * .55, y, 0], FLAT)); }
    return join(out);
}

/** Two trestles, a board, a steaming urn, mugs in rows and buns under a cloth. */
export function buildTeaStall() {
    const out: BufferGeometry[] = [box('#a58d68', [2.6, .05, .8], [0, .84, 0]), box('#e6e2d6', [2.62, .02, .5], [0, .872, .06])];
    for (const x of [-.95, .95]) for (const s of [-1, 1]) out.push(box('#8a7350', [.06, .92, .06], [x, .42, s * .26], [s * .24, 0, 0]));
    out.push(piece(new CylinderGeometry(.2, .2, .46, 22), '#b9bec0', [-.8, 1.13, 0]), piece(new CylinderGeometry(.12, .2, .08, 22), '#a5abad', [-.8, 1.4, 0]), piece(new SphereGeometry(.035, 8, 6), '#26282a', [-.8, 1.47, 0]), piece(pipe(.014, .12, .014, 6), '#8f7a48', [-.8, .98, .24], FLAT), piece(new CylinderGeometry(.14, .16, .06, 18), '#6d7173', [-.8, .9, 0]));
    for (let i = 0; i < 14; i++) { const x = -.38 + (i % 7) * .13, z = i < 7 ? .16 : .02; out.push(piece(new CylinderGeometry(.042, .038, .09, 12, 1, true), '#eae6da', [x, .93, z]), piece(new CylinderGeometry(.037, .037, .01, 12), '#6b4225', [x, .955, z])); }
    for (let i = 0; i < 11; i++) out.push(piece(new SphereGeometry(.055, 9, 6), i % 2 ? '#b57f44' : '#c48e50', [.72 + (i % 4) * .11, .9 + (i > 7 ? .07 : 0), (i % 3) * .1 - .06], [0, 0, 0], [1, .72, 1]));
    return join(out);
}

/** A fibre suitcase, standing, with a luggage label on its handle. */
export const buildSuitcase = () => join([box('#ffffff', [.56, .38, .17], [0, .19, 0]), ...[-1, 1].flatMap(s => [box('#d2c8ba', [.05, .39, .18], [s * .255, .19, 0]), box('#d8c27c', [.05, .05, .02], [s * .14, .33, .09])]), piece(new TorusGeometry(.055, .012, 6, 12, Math.PI), '#4a3626', [0, .38, 0]), box('#fffbee', [.09, .13, .006], [.1, .3, .094], [0, 0, .25])]);

/** A slatted waiting bench, two metres long. */
export function buildBench() {
    const out: BufferGeometry[] = []; for (const x of [-.85, .85]) out.push(box('#33383a', [.06, .44, .46], [x, .22, 0]), box('#33383a', [.05, .5, .05], [x, .66, -.24], [-.12, 0, 0]));
    for (const z of [-.16, 0, .16]) out.push(box('#6f6048', [2, .035, .13], [0, .46, z])); for (const y of [.62, .8]) out.push(box('#6f6048', [2, .11, .03], [0, y, -.25 - y * .03])); return join(out);
}
/** A cloth rabbit, left on the stones. */
export const buildToy = () => join([piece(new SphereGeometry(.075, 12, 9), '#a08a70', [0, .07, 0], [0, 0, 0], [1, .8, 1.35]), piece(new SphereGeometry(.052, 12, 9), '#a99378', [0, .1, .12]), ...[-1, 1].map(s => piece(new CapsuleGeometry(.014, .1, 4, 8), '#8f7a62', [s * .03, .1, .2], [1.5, s * .3, 0])), ...[-1, 1].map(s => piece(new CapsuleGeometry(.018, .06, 4, 8), '#a08a70', [s * .07, .03, -.04], [1.5, s * .6, 0]))]);
/** A steel drum with holes knocked in its side; the fire is a mesh of its own. */
export const buildFireDrum = () => join([piece(new CylinderGeometry(.29, .29, .86, 20, 1, true), '#5b4438', [0, .43, 0]), piece(new CylinderGeometry(.27, .27, .04, 18), '#2a1c14', [0, .7, 0]), ...[.28, .58].map(y => piece(new TorusGeometry(.29, .012, 5, 22), '#46352c', [0, y, 0], FLAT)), piece(new TorusGeometry(.29, .016, 6, 22), '#6d5548', [0, .86, 0], FLAT)]);

/** A battleship of the Home Fleet, 196 metres: two turrets forward, two aft, one broad funnel. */
export function buildBattleship() {
    const long = 196, deck = (s: number) => 6 + Math.max(0, s - .6) * 7, C = '#737f84', L = '#838f93', D = '#4a5458', out: BufferGeometry[] = [];
    const body = hull({ long, beam: 31, deck, entry: .4, stern: .6, flare: .75, side: C, below: '#4a2d2a', planks: '#8d8168' });
    out.push(body.shape); rails(out, body.half, long, deck, L, .03, .95);
    for (const [y, z, face] of [[6.4, 56, 1], [9.4, 41, 1], [9.4, -42, -1], [6.4, -57, -1]] as const) turret(out, [0, y, z], face, 2, 5.6, C);
    out.push(box(C, [17, 3.4, 62], [0, 7.6, -1]), box(L, [12, 3.4, 40], [0, 11, 2]), box(D, [18, .3, 63], [0, 9.4, -1]));
    out.push(piece(slab([[31, 9], [30, 20], [17, 20], [16, 9]], 10, .3), C), piece(slab([[28.6, 20], [27.6, 27], [18.6, 27], [18.6, 20]], 8.4, .3), L), box(D, [13, .3, 13], [0, 20.2, 23.4]), box(D, [11, .3, 11], [0, 27.1, 23]), box(C, [12, 2, 3.4], [0, 28.4, 22.6]));
    ports(out, 7, 8.4, 24.4, 28.5, .9); funnel(out, [0, 11, 3], 13, 4.2, C, '#2c3235', -.04); out.push(box(C, [10, 8, 9], [0, 15, -18]), box(L, [8, 3, 6], [0, 20.4, -18]), box(C, [9, 1.6, 2.6], [0, 22.6, -18]));
    for (const [z, h] of [[16, 46], [-13, 38]] as const) { for (const s of [-1, 0, 1]) out.push(piece(pipe(.34, h - 8, .2, 8), D, [s * 1.7 * .6, h / 2 + 5, z - Math.abs(s) * 1.4], [Math.abs(s) * .05, 0, -s * .04])); out.push(piece(pipe(.14, 12, .14, 7), D, [0, h - 6, z], ACROSS), box(D, [3, 1.8, 3], [0, h - 11, z])); }
    for (const s of [-1, 1]) { for (const z of [22, 8, -6, -22]) { out.push(piece(new CylinderGeometry(2.2, 2.4, 1.8, 16), L, [s * 9.4, 10.2, z])); for (const k of [-.4, .4]) out.push(piece(pipe(.16, 5.4, .2, 8), D, [s * 11.6, 12, z + k], [0, 0, -s * 1.1])); } for (const z of [-2, 4]) out.push(piece(new CapsuleGeometry(1.1, 7, 5, 12), '#b9beba', [s * 7.4, 13.6, z], FLAT, [1, 1, .7])); }
    return join(out);
}

/** Bare hills round the anchorage, laid as one mesh. */
export function buildHills() {
    const random = mulberry32(1941), out: BufferGeometry[] = [];
    for (let i = 0; i < 17; i++) { const a = -1.5 + i * .19 + random() * .08, r = 700 + random() * 340; out.push(piece(new SphereGeometry(1, 22, 9, 0, Math.PI * 2, 0, Math.PI / 2), ['#5f6a48', '#6c7350', '#58634a', '#747a5a'][i % 4], [Math.sin(a) * r, -4, -Math.cos(a) * r], [0, random() * 3, 0], [150 + random() * 150, 26 + random() * 62, 110 + random() * 80])); }
    return join(out);
}
/** Kitbag of a paid-off sailor. */
export const buildKitbag = () => join([piece(new CapsuleGeometry(.17, .5, 6, 14), '#ffffff', [0, .4, 0]), piece(new TorusGeometry(.1, .016, 6, 14), '#6b5a3c', [0, .72, 0], FLAT)]);
/** A drifter of the herring fleet, fourteen metres, with a wheelhouse and one mast. */
export function buildSmack() {
    const long = 14, deck = (s: number) => 1 + Math.max(0, s - .5) * 1.5 + Math.max(0, .3 - s) * .8, out: BufferGeometry[] = [];
    const body = hull({ long, beam: 4.6, deck, entry: .5, stern: .5, flare: .5, side: '#2f4a52', below: '#5a2e26', planks: '#8a7455' });
    out.push(body.shape); rails(out, body.half, long, s => deck(s) - .4, '#7a6a4c', .03, .95);
    out.push(box('#b9a988', [1.9, 2, 2], [0, 2.1, -3]), box('#6a5a42', [2.2, .12, 2.4], [0, 3.14, -3]), ...[-.55, 0, .55].map(x => box('#22333c', [.42, .5, .05], [x, 2.6, -1.98])), piece(pipe(.07, 7, .05, 8), '#8a6f4a', [0, 4.4, 1.4]), piece(pipe(.05, 5, .04, 8), '#8a6f4a', [0, 4, -.6], [-1.1, 0, 0]), box('#6a5a42', [1.7, .3, 2], [0, 1.3, 2.4]));
    for (let i = 0; i < 5; i++) out.push(piece(new TorusGeometry(.26, .07, 6, 14), '#2a2826', [(i % 2 ? 1 : -1) * 2.25, 1, -4 + i * 2], ACROSS));
    return join(out);
}
/** The clerk's table: lists in triplicate, an inkwell, a box of index cards, a rubber stamp. */
export function buildListTable() {
    const out: BufferGeometry[] = [box('#7a5f42', [1.8, .05, .85], [0, .76, 0]), box('#6b523a', [1.7, .1, .75], [0, .69, 0]), ...[-1, 1].flatMap(x => [-1, 1].map(z => box('#5f4832', [.06, .72, .06], [x * .82, .36, z * .36])))];
    for (let i = 0; i < 5; i++) out.push(box(i % 2 ? '#efeadb' : '#f6f2e6', [.22, .006, .31], [-.35 + i * .05, .788 + i * .006, .04 - i * .015], [0, i * .09 - .1, 0]));
    for (let i = 0; i < 9; i++) out.push(box('#5c5a55', [.15, .002, .006], [-.15, .8155, -.1 + i * .026], [0, .26, 0]));
    out.push(box('#5a4430', [.34, .16, .2], [.5, .865, -.12]), ...Array.from({ length: 12 }, (_, i) => box(i % 4 ? '#ece5d2' : '#c98f7a', [.3, .13, .008], [.5, .92, -.2 + i * .015], [.1, 0, 0])), piece(new CylinderGeometry(.035, .04, .05, 12), '#1c2a3a', [.12, .81, .2]), piece(pipe(.006, .2, .004, 6), '#3a2a20', [.2, .8, .2], [0, .5, 1.45]), piece(new CylinderGeometry(.02, .035, .09, 10), '#4a2f20', [.32, .83, .22]));
    return join(out);
}
