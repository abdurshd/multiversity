/* Springfield on election night, 1860: the telegraph office, the depot and what the marchers carry. In metres, fronts towards +z. */
import { BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, wheel, type Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';

/** Units to the metre along these streets, the same as the player's own. */
export const TOWN = 2.84;
const OAK = '#6b4a31', PINE = '#9a7a54', IRON = '#2b2c2e', BRASS = '#c69a45', GLASS = '#8fb3a4', PAPER = '#eadfc3';
const block = (w: number, h: number, d: number, colour: string, at: Triple, turn?: Triple) => piece(new BoxGeometry(w, h, d), colour, at, turn);
const turned = (points: [number, number][], sides = 20) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);

/** The brick house of the telegraph company: an open shop below, a lit storey above. */
export function buildWireHouse(): Built {
    const m = mason(61), brick = '#7d3d2c', trim = '#cdbb94', paint = '#26413a', front = m.face([0, 0, 1.45]);
    for (const s of [-1, 1]) m.wall([.3, 3.3, 3.6], [s * 2.12, 1.65, -.35], brick);
    m.wall([4.5, 3.3, .25], [0, 1.65, -2.1], brick);
    m.wall([4.54, 3, 3.75], [0, 4.82, -.3], brick);
    front.bar(4.6, .5, .3, 0, 3.12, .06, paint); front.bar(4.7, .1, .5, 0, 3.42, .14, trim); front.bar(4.7, .16, .55, 0, 6.42, .2, trim); front.bar(4.6, .5, .16, 0, 6.1, .08, trim); front.bar(2, .5, .16, 0, 6.7, .1, trim);
    for (let k = 0; k < 8; k++) front.bar(.13, .45, .36, (k - 3.5) * .6, 6.12, .2, trim);
    for (const u of [-1.42, 0, 1.42]) front.sash(u, 4.62, .86, 1.65, { cols: 2, rows: 2, head: 'arch', trim });
    for (const u of [-2.12, 2.12]) { front.bar(.3, 2.9, .22, u, 1.45, .08, paint); front.bar(.4, .16, .3, u, 2.82, .1, trim); front.bar(.4, .3, .3, u, .15, .1, trim); }
    m.chimney([1.6, 6.3, -1.4], 1.3, '#6a3524', .6, .8, 2);
    return m.done(TOWN);
}

/** Behind the front: instruments, batteries, dispatches and a stove. */
export function buildWireRoom() {
    const out: BufferGeometry[] = [], wall = '#51675a', low = '#3f3024';
    out.push(block(3.95, 3.1, .04, wall, [0, 1.55, -1.95]), block(3.95, 1, .06, low, [0, .5, -1.93]), block(3.95, .06, .1, '#8a6a46', [0, 1.02, -1.91]), block(4, .05, 3.5, '#d8cfb6', [0, 2.98, -.3]));
    for (const s of [-1, 1]) out.push(block(.03, 3.1, 3.4, wall, [s * 1.955, 1.55, -.3]), block(.05, 1, 3.4, low, [s * 1.945, .5, -.3]), block(.08, .06, 3.4, '#8a6a46', [s * 1.93, 1.02, -.3]));
    for (let i = 0; i < 12; i++) out.push(block(4, .06, .285, i % 3 ? '#7b5a3c' : '#6b4d34', [0, .1, -1.8 + i * .29]));
    // two instrument tables, each with register, key, sounder and its tape
    for (const s of [-1, 1]) {
        const x = s * 1.02;
        out.push(block(1.3, .05, .72, OAK, [x, .84, -.72]), block(1.2, .12, .62, low, [x, .76, -.72]));
        for (const a of [-.56, .56]) for (const b of [-.28, .28]) out.push(block(.06, .72, .06, low, [x + a, .46, -.72 + b]));
        out.push(block(.34, .03, .18, '#7b2f22', [x - s * .25, .88, -.62]), piece(new CylinderGeometry(.11, .11, .035, 20), BRASS, [x - s * .32, 1.02, -.62], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.055, .055, .05, 14), BRASS, [x - s * .16, .96, -.62], [Math.PI / 2, 0, 0]), block(.03, .16, .1, BRASS, [x - s * .24, .95, -.62]));
        out.push(block(.2, .02, .09, '#33261d', [x + s * .2, .875, -.5]), block(.16, .012, .02, BRASS, [x + s * .2, .905, -.5], [0, 0, .06]), piece(new CylinderGeometry(.022, .022, .012, 12), IRON, [x + s * .28, .925, -.5]), block(.12, .09, .1, '#7b2f22', [x + s * .38, .91, -.86]), piece(new CylinderGeometry(.026, .026, .07, 12), '#3d6b4a', [x + s * .35, .97, -.86]), piece(new CylinderGeometry(.026, .026, .07, 12), '#3d6b4a', [x + s * .42, .97, -.86]));
        for (let i = 0; i < 9; i++) out.push(piece(new TorusGeometry(.05 + i % 3 * .02, .006, 4, 16, 5), PAPER, [x - s * (.42 + i % 4 * .05), .875 + i % 3 * .012, -.45 + i % 2 * .07], [Math.PI / 2 + i * .12, i * .2, i]));
        for (const [a, b, t] of [[0, -.95, .1], [.12, -.44, -.3], [-.05, -.42, .5]] as const) out.push(block(.17, .006, .22, PAPER, [x + a, .872, b + .02], [0, t, 0]));
        out.push(piece(turned([[0, 0], [.08, 0], [.085, .015], [.03, .03], [.022, .1], [.06, .13], [.07, .17], [.045, .21], [0, .21]]), BRASS, [x + s * .02, .868, -.9]), piece(turned([[.034, 0], [.052, .06], [.034, .14], [.026, .24]]), '#ffe6b0', [x + s * .02, 1.07, -.9]));
    }
    // batteries in glass jars on two shelves, wires, pigeon-holes full of dispatches
    for (const y of [1.55, 1.95]) { out.push(block(1.5, .035, .26, OAK, [-1.12, y, -1.8])); for (let i = 0; i < 8; i++) out.push(piece(new CylinderGeometry(.066, .066, .2, 14), i % 2 ? GLASS : '#7aa3a0', [-1.76 + i * .18, y + .12, -1.8]), piece(new CylinderGeometry(.03, .03, .07, 8), i % 2 ? '#b46a3c' : '#6d7274', [-1.76 + i * .18, y + .25, -1.8])); out.push(piece(pipe(.008, 1.42, .008, 5), '#b46a3c', [-1.12, y + .29, -1.8], [0, 0, Math.PI / 2])); }
    out.push(block(1.22, 1.05, .22, OAK, [1.2, 1.78, -1.84]));
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) out.push(block(.17, .165, .03, '#2a1f18', [.72 + c * .19, 1.38 + r * .2, -1.73]), ...((r * 5 + c * 3) % 4 ? [block(.13, .05 + (r + c) % 3 * .03, .06, (r + c) % 4 ? PAPER : '#dcb98c', [.72 + c * .19, 1.33 + r * .2 + (r + c) % 3 * .015, -1.725])] : []));
    // the clock, a map of the states with the wires in red, notices, coats on pegs
    out.push(piece(new CylinderGeometry(.2, .2, .06, 28), OAK, [.18, 2.32, -1.9], [Math.PI / 2, 0, 0]), piece(new CircleGeometry(.165, 28), '#f3ecd8', [.18, 2.32, -1.865]), block(.012, .13, .01, IRON, [.18, 2.37, -1.855], [0, 0, .5]), block(.014, .09, .01, IRON, [.15, 2.35, -1.855], [0, 0, 1.2]));
    out.push(block(.02, .95, 1.3, '#d9c795', [-1.925, 1.85, -.6]), block(.024, .5, .4, '#a9b98a', [-1.922, 1.9, -.9]), block(.024, .44, .5, '#c99a72', [-1.922, 1.78, -.38]), block(.03, .02, 1.05, '#9c3329', [-1.918, 1.96, -.6], [.2, 0, 0]), block(.03, .02, .8, '#9c3329', [-1.918, 1.75, -.55], [-.35, 0, 0]));
    for (let i = 0; i < 4; i++) out.push(block(.02, .34, .24, i % 2 ? PAPER : '#e0cfa2', [1.925, 1.75 + i % 2 * .1, -1.35 + i * .3], [i % 2 * .05, 0, 0]));
    for (const [z, c] of [[.55, '#26282e'], [.85, '#4b3a2c']] as const) out.push(piece(new CylinderGeometry(.09, .2, .85, 10), c, [1.8, 1.35, z], [0, 0, 0], [.6, 1, 1]), piece(new SphereGeometry(.08, 10, 8), c, [1.84, 1.8, z]));
    // the stove, its pipe and a scuttle; two stools; a spittoon
    out.push(piece(turned([[0, .12], [.2, .12], [.24, .2], [.23, .55], [.26, .6], [.2, .72], [.08, .78], [0, .78]]), IRON, [-1.62, .1, .55]), piece(pipe(.06, 2.2, .06, 12), '#3a3b3d', [-1.62, 1.9, .55]), block(.16, .12, .02, '#ff9a45', [-1.62, .48, .79]), ...[0, 1, 2].map(i => piece(pipe(.018, .16, .025, 6), IRON, [-1.62 + Math.sin(i * 2.1) * .17, .18, .55 + Math.cos(i * 2.1) * .17])), piece(new CylinderGeometry(.14, .1, .2, 12), '#4a4d50', [-1.2, .23, .75]));
    out.push(piece(turned([[0, .02], [.1, 0], [.12, .04], [.05, .1], [.12, .16], [.11, .17], [.03, .1]]), BRASS, [1.6, .13, .9]));
    return join(out);
}
/** Where its lamps burn. */
export const WIRE_LAMPS: Triple[] = [[-1.04, 1.13, -.9], [1.04, 1.13, -.9]];

/** The Great Western's depot: board and batten under a wide roof, with its platform and freight. */
export function buildDepot(): Built {
    const m = mason(77), walls = '#b08d5a', trim = '#e0d3b2', green = '#2f4a3c', front = m.face([0, .45, 2.4]), whole = m.face([0, .45, 0]);
    whole.bar(13, 3.5, 4.8, 0, 1.75, 0, walls);
    for (let i = 0; i < 44; i++) front.bar(.05, 3.4, .04, -6.4 + i * .298, 1.75, .02, '#94743f');
    front.bar(13.1, .5, .1, 0, .25, .04, green); front.bar(13.1, .2, .12, 0, 3.4, .05, trim);
    for (const s of [-1, 1]) { const side = m.face([s * 6.5, .45, 0], s * Math.PI / 2); for (let i = 0; i < 16; i++) side.bar(.05, 3.4, .04, -2.3 + i * .305, 1.75, .02, '#94743f'); side.sash(0, 1.9, 1.1, 1.8, { cols: 2, rows: 3, trim }); front.bar(.2, 3.5, .2, s * 6.5, 1.75, 0, trim); }
    for (const x of [-5.1, -3.3, -.9, .9, 3.3]) front.sash(x, 1.9, 1, 1.9, { cols: 2, rows: 3, head: 'arch', trim });
    front.door(-2.1, 1.1, 2.4, { paint: green, trim, pediment: false, arched: false }); front.bar(2, 2.5, .08, 5.1, 1.25, .06, green); front.bar(.1, 2.6, .1, 5.1, 1.3, .09, trim); for (const s of [-1, 1]) front.bar(.08, 2.9, .06, 5.1, 1.25, .11, trim, s * .62);
    m.gable(13, 1.9, 5, [0, 3.95, 0], walls, Math.PI / 2);
    // the roof runs out over the platform on braced posts
    for (const s of [-1, 1]) whole.put(new BoxGeometry(14.6, .13, 3.4).rotateX(s * .5), '#4a4440', 0, 4.55, s * 1.42);
    whole.put(new BoxGeometry(14.8, .1, 3.4).rotateX(.13), '#554d47', 0, 3.25, 4.05); front.bar(14.8, .28, .06, 0, 2.95, 3.3, trim);
    for (let i = 0; i < 25; i++) front.put(new ConeGeometry(.09, .22, 4).rotateX(Math.PI), trim, -7.2 + i * .6, 2.75, 3.32);
    for (let i = 0; i < 6; i++) { const x = -6.4 + i * 2.56; front.bar(.16, 2.9, .16, x, 1.42, 3.05, trim); for (const s of [-1, 1]) front.bar(.08, .85, .08, x + s * .3, 2.6, 3.05, trim, s * .75); }
    for (let i = 0; i < 54; i++) m.box([.29, .1, 4.2], [-8 + i * .3, .42, 4.3], ['#8a6b4c', '#7c5f43', '#977757'][i % 3]);
    m.box([16.2, .36, .16], [0, .2, 6.36], '#5a4432'); for (let i = 0; i < 14; i++) m.box([.2, .4, .2], [-7.8 + i * 1.2, .2, 6.2], '#4b3a2b');
    // trunks, barrels, mail sacks, a bench and a barrow
    for (const [x, z, w, c] of [[-4.6, 3.2, .9, '#6d3a26'], [-4.4, 3.9, .7, '#3b4a3c'], [2.4, 3.1, .85, '#4a3a2c']] as const) { m.box([w, .5, .5], [x, .73, z], c, [0, x, 0]); m.box([w + .03, .06, .53], [x, .9, z], BRASS, [0, x, 0]); }
    for (const [x, z] of [[4, 3.2], [4.7, 3.5], [4.3, 4]]) m.add(new CylinderGeometry(.28, .26, .8, 16), '#7d5d3c', [x, .88, z]);
    m.box([2, .06, .42], [-.9, .92, 2.75], PINE); m.box([2, .4, .05], [-.9, 1.25, 2.56], PINE); for (const x of [-1.7, -.1]) m.box([.06, .45, .4], [x, .7, 2.75], OAK);
    m.chimney([-4, 4.6, .2], 1.5, '#74402f', .6, .7, 2);
    return m.done(TOWN);
}

/** A passenger car of the 1850s, painted yellow, its windows lit. */
export function buildCoach() {
    const out: BufferGeometry[] = [], body = '#c8963c', trim = '#7a3524', dark = '#2a2422';
    out.push(piece(slab([[-6.4, 1.25], [6.4, 1.25], [6.4, 3.35], [-6.4, 3.35]], 2.7, .04), body), block(2.74, .2, 13, trim, [0, 1.25, 0]), block(2.76, .12, 13, trim, [0, 2.05, 0]), block(2.76, .16, 13, trim, [0, 3.32, 0]));
    out.push(piece(new CylinderGeometry(1.5, 1.5, 14, 24, 1, false, -Math.PI / 2, Math.PI), '#4a4440', [0, 3.4, 0], [Math.PI / 2, Math.PI, 0], [1, 1, .4]), block(1.1, .3, 11, '#c8963c', [0, 4.02, 0]), block(1.4, .08, 11.4, '#4a4440', [0, 4.2, 0]));
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) out.push(block(.03, .85, .62, dark, [s * 1.352, 2.68, -5.6 + i * 1.02]), block(.035, .74, .5, i % 5 === 2 ? '#6a4a2c' : '#ffd289', [s * 1.356, 2.68, -5.6 + i * 1.02]), block(.045, .03, .5, trim, [s * 1.36, 2.7, -5.6 + i * 1.02]));
    for (const z of [-4.6, 4.6]) { for (const e of [-.9, .9]) for (const s of [-1, 1]) out.push(...wheel(.42, 10, '#3a3634').map(p => p.translate(s * .74, .42, z + e))); out.push(block(1.9, .3, 2.6, dark, [0, .72, z])); }
    for (const s of [-1, 1]) { out.push(block(2.3, .1, .9, dark, [0, 1.2, s * 6.9])); for (const x of [-1.1, 1.1]) out.push(piece(pipe(.03, 2.1, .03, 7), dark, [x, 2.25, s * 7.25]), block(.04, .04, .8, dark, [x, 2.2, s * 6.9])); out.push(block(2.2, .05, .05, dark, [0, 2.2, s * 7.25])); }
    return join(out);
}

/** Sleepers, ballast and rails, 90 metres along x. */
export function buildTrack() {
    const out: BufferGeometry[] = [block(92, .1, 3.3, '#5d5348', [0, .05, 0])];
    for (let i = 0; i < 150; i++) out.push(block(.22, .12, 2.5 + i % 3 * .07, ['#4c3a2c', '#574333', '#443327'][i % 3], [-45 + i * .605, .13, 0], [0, Math.sin(i * 2.1) * .03, 0]));
    for (const s of [-1, 1]) out.push(block(92, .1, .07, '#9a9c98', [0, .24, s * .72]), block(92, .03, .12, '#6d6a64', [0, .19, s * .72]));
    return join(out);
}

/** A boardwalk along z with its kerb, and stepping planks over the gutter. */
export function buildWalk(long: number) {
    const out: BufferGeometry[] = [], n = Math.round(long / .24);
    for (let i = 0; i < n; i++) out.push(block(1.9 + Math.sin(i * 7.3) * .04, .05, .22, ['#7a5f47', '#6b5340', '#86694e', '#5f4a39'][(i * 7 + Math.floor(i / 5)) % 4], [Math.sin(i * 3.1) * .02, .2 + Math.sin(i * 5.7) * .008, -long / 2 + i * .24], [0, Math.sin(i * 1.7) * .012, 0]));
    for (const s of [-1, 1]) out.push(block(.12, .2, long, '#4b3a2d', [s * .86, .09, 0]));
    for (let i = 0; i < long / 3; i++) out.push(piece(new CylinderGeometry(.08, .1, .9, 8), '#54412f', [-1.15, .45, -long / 2 + 1 + i * 3]), ...(i % 3 ? [] : [piece(new TorusGeometry(.06, .012, 6, 12), IRON, [-1.15, .78, -long / 2 + 1 + i * 3 + .1])]));
    return join(out);
}

/** A campaign torch: a lamp of tin swinging in a fork at the end of its pole. Held at the shoulder, foot at the ground. */
export function buildTorch() {
    return join([piece(pipe(.02, 1.5, .018, 7), '#7b5b3b', [0, 1.55, 0]), piece(new TorusGeometry(.09, .008, 5, 14, Math.PI), IRON, [0, 2.4, 0], [0, 0, Math.PI]), piece(turned([[0, 0], [.055, .01], [.075, .05], [.06, .1], [.02, .12], [.018, .15], [0, .15]], 12), '#8d8f8e', [0, 2.32, 0])]);
}
/** The oilcloth cape of the Wide Awakes, black and shining. */
export const buildCape = () => piece(turned([[.1, 1.52], [.2, 1.49], [.265, 1.4], [.31, 1.2], [.37, .92], [.355, .92], [.3, 1.2]], 18), '#15171b', [0, 0, -.01], [0, 0, 0], [1, 1, .74]);

/** A brass horn with its bell over the shoulder, as the bands of the time carried them. */
export const buildHorn = () => join([piece(turned([[.012, 0], [.018, .3], [.03, .5], [.07, .68], [.15, .78], [.145, .785], [.06, .69]], 18), BRASS, [0, 0, 0], [-1, 0, 0]), piece(new TorusGeometry(.1, .016, 8, 20), BRASS, [0, .02, .06], [0, Math.PI / 2, 0], [1, 1, 1]), piece(new TorusGeometry(.07, .012, 8, 18), BRASS, [.03, .02, .1], [0, Math.PI / 2, 0]), piece(pipe(.01, .3, .01, 6), BRASS, [0, .1, .2], [1.1, 0, 0])]);
export const buildBassDrum = () => join([piece(new CylinderGeometry(.36, .36, .34, 28), '#8c3028', [0, 0, 0], [0, 0, Math.PI / 2]), ...[-1, 1].flatMap(s => [piece(new CylinderGeometry(.37, .37, .04, 28), PINE, [s * .17, 0, 0], [0, 0, Math.PI / 2]), piece(new CircleGeometry(.345, 28), '#eadfc8', [s * .193, 0, 0], [0, s * Math.PI / 2, 0])])]);

/** Rails, barrels and boxes stacked for a bonfire. */
export function buildPyre() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; out.push(piece(pipe(.06, 2.5, .05, 7), i % 2 ? '#4a3626' : '#33251b', [Math.sin(a) * .55, 1.05, Math.cos(a) * .55], [-.42 * Math.cos(a), 0, .42 * Math.sin(a)])); }
    for (let i = 0; i < 9; i++) out.push(piece(new CylinderGeometry(.2, .2, .55, 10), '#3d2a1d', [Math.sin(i * 2.4) * 1, .2, Math.cos(i * 2.4) * 1], [Math.PI / 2, 0, i]));
    out.push(piece(new CircleGeometry(1.9, 24), '#2b241f', [0, .03, 0], [-Math.PI / 2, 0, 0]));
    return join(out);
}

/** Ropes of paper lanterns across the street; the lanterns themselves are `LANTERNS`. */
export const LANTERN_ROPES = [[-3.2, 5], [-9.6, 5.2], [-16, 5], [-22, 5.3]] as const;
export const LANTERNS: Triple[] = LANTERN_ROPES.flatMap(([z, y]) => Array.from({ length: 9 }, (_, i): Triple => { const u = i / 4 - 1; return [u * 4.3, y - .75 * (1 - u * u), z]; }));
export const buildLanterns = () => join(LANTERNS.map((at, i) => piece(new SphereGeometry(.13, 12, 9), ['#ffb45c', '#ff7a4a', '#ffe0a0'][i % 3], at, [0, 0, 0], [1, 1.25, 1])));
export const buildLanternRopes = () => join(LANTERN_ROPES.flatMap(([z, y]) => [...Array.from({ length: 8 }, (_, i) => { const u = i / 4 - 1, v = (i + 1) / 4 - 1, a = y - .75 * (1 - u * u) + .17, b = y - .75 * (1 - v * v) + .17; return piece(pipe(.012, Math.hypot(1.075, b - a), .012, 5), '#3a322a', [(u + v) / 2 * 4.3, (a + b) / 2, z], [0, 0, Math.atan2(b - a, 1.075) - Math.PI / 2]); }), ...[-1, 1].map(s => piece(pipe(.06, y + .4, .045, 8), '#54412f', [s * 4.32, (y + .4) / 2, z]))]));
