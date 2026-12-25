/* Valmora, a town without thinking machines, in metres: the telephone exchange, the clinic, the barrier, and the cellar under the clinic. Fronts look towards +z. */
import { CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { block } from '../future/seaGate';
import { mulberry32 } from '../parts';

const SNOW = '#eef2f7', BRASS = '#c9a24a', OAK = '#7a5636', DARK = '#3b2a1e';

/** Thirteen metres of front, one great window: forty people and four thousand holes. The room behind it is real. */
export function buildExchange() {
    const out: BufferGeometry[] = [], wall = '#a4604a', stone = '#d6cab2';
    // the front round a window 6 by 2.7, a door on the right
    out.push(block(2, 4.4, .4, wall, [-5.5, 2.2, 0]), block(6.4, .7, .4, wall, [-1.3, .35, 0]), block(6.4, .9, .4, wall, [-1.3, 3.95, 0]), block(1.1, 4.4, .4, wall, [2.45, 2.2, 0]), block(1.5, 1.7, .4, wall, [3.75, 3.55, 0]), block(2, 4.4, .4, wall, [5.5, 2.2, 0]));
    out.push(block(13, 3.8, 8, wall, [0, 6.4, -3.8]), block(13, 4.4, .3, '#8a4f3d', [0, 2.2, -7.7]), block(.3, 4.4, 7.6, '#8a4f3d', [-6.35, 2.2, -3.8]), block(.3, 4.4, 7.6, '#8a4f3d', [6.35, 2.2, -3.8]), block(13.4, .4, .6, stone, [0, 4.5, .1]), block(13.4, .35, .5, stone, [0, 8.3, .1]), block(13, .5, .56, stone, [0, .25, .06]));
    out.push(piece(slab([[.8, 8.4], [-3.9, 11.4], [-8.4, 8.4]], 13.8, .05), SNOW), block(13.7, .16, .3, '#5a4a40', [0, 8.42, .8]));
    for (let i = -2; i <= 2; i++) { const x = i * 2.5; out.push(block(1.2, 1.9, .1, '#f6d9a4', [x, 6.4, .22]), block(1.5, .16, .3, stone, [x, 5.4, .3]), block(1.5, .06, .3, SNOW, [x, 5.5, .32]), block(.07, 1.9, .14, '#e9e2d2', [x, 6.4, .24]), block(1.2, .07, .14, '#e9e2d2', [x, 6.7, .24]), block(1.5, .3, .16, stone, [x, 7.5, .24])); }
    // frame of the window, door, a board with a bell on it
    for (const x of [-4.5, -2.9, -1.3, .3, 1.9]) out.push(block(.12, 2.8, .2, '#2f4a44', [x, 2.1, .06])); for (const y of [.72, 2.8, 3.5]) out.push(block(6.5, .12, .2, '#2f4a44', [-1.3, y, .06]));
    out.push(block(1.3, 2.6, .12, '#2f4a44', [3.72, 1.3, .02]), block(.9, .9, .06, '#f6d9a4', [3.72, 1.95, .1]), piece(new SphereGeometry(.05, 10, 8), BRASS, [4.2, 1.2, .14]), block(1.7, .16, 1, '#b8b2a4', [3.72, .08, .6]), block(1.7, .05, 1, SNOW, [3.72, .17, .75]));
    out.push(block(6.6, .7, .1, '#2f4a44', [-1.3, 4.02, .24]), piece(pipe(.03, 1.1, .03, 6), '#2b2f2e', [6, 3.4, .6], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.1, .34, .4, 14), BRASS, [6, 3.1, 1.1]));
    // inside: floor, the switchboard with its rows of holes and cords, desk edge, stools, a stove, a clock
    out.push(block(12.6, .1, 7.4, OAK, [0, .02, -3.8]), block(12.6, .1, 7.4, '#e6dcc6', [0, 4.42, -3.8]), block(12.6, 4.3, .1, '#d8cba8', [0, 2.2, -7.5]));
    out.push(block(7.6, 1.9, .5, OAK, [-1.2, 1.95, -3.9]), block(7.6, .12, .8, DARK, [-1.2, .98, -3.5]), block(7.6, .9, .1, DARK, [-1.2, .5, -3.7]));
    for (let k = 0; k < 6; k++) { out.push(block(1.12, 1.6, .04, '#241d18', [-4.35 + k * 1.26, 2, -3.63])); for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) if ((r * 5 + c * 3 + k) % 4) out.push(block(.05, .05, .03, (r + c * k) % 7 ? BRASS : '#e8553a', [-4.83 + k * 1.26 + c * .12, 1.38 + r * .2, -3.6])); }
    for (let i = 0; i < 26; i++) { const x = -4.8 + i * .28, up = .3 + (i * 7 % 5) * .22; out.push(piece(new TorusGeometry(.16 + up * .3, .012, 5, 14, Math.PI), ['#c8452f', '#2f6b86', '#5f7a4a', '#e8e0cc'][i % 4], [x, 1.06, -3.44], [-.25, (i % 3) * .25, 0], [1, 1.5 + up, 1])); }
    for (let k = 0; k < 5; k++) out.push(piece(pipe(.2, .06, .2, 14), OAK, [-4 + k * 1.4, .56, -2.75]), piece(pipe(.04, .5, .06, 8), DARK, [-4 + k * 1.4, .28, -2.75]));
    out.push(piece(pipe(.34, 1, .34, 14), '#2b2826', [4.6, .6, -5]), piece(pipe(.08, 3.4, .08, 8), '#2b2826', [4.6, 2.7, -5]), piece(pipe(.3, .06, .3, 22), '#f3ecda', [3, 3.3, -7.4], [Math.PI / 2, 0, 0]), block(1.7, .8, .8, OAK, [4.4, .45, -1.7]));
    for (let i = 0; i < 6; i++) out.push(block(.24, .03 + i * .02, .32, '#f3ecda', [3.8 + i * .24, .88, -1.7], [0, i * .3, 0]));
    return join(out);
}
/** Panes of the exchange and its lamps: warm, and one sees through the big one. */
export const buildExchangeGlow = () => join([-4, -1.6, .8].map(x => piece(new CylinderGeometry(.08, .3, .16, 14), '#ffdca0', [x, 3.5, -2.7])).concat([piece(new CylinderGeometry(.08, .3, .16, 14), '#ffdca0', [4.4, 3.3, -1.8]), block(.24, .3, .24, '#ffcf8c', [2.6, 3, .5])]));

/** The clinic: a white house with steps, a lamp over the door and a window at the foot of the wall. */
export function buildTownClinic() {
    const out: BufferGeometry[] = [], wall = '#dcd8cc', stone = '#b8b2a4';
    out.push(block(10, 7.4, 8, wall, [0, 3.7, -4]), block(10.2, .9, 8.2, '#8f8a80', [0, .45, -4]), block(10.3, .3, 8.4, stone, [0, 7.4, -4]), piece(slab([[.7, 7.5], [-4, 10.4], [-8.7, 7.5]], 10.7, .05), SNOW), block(10.6, .14, .28, '#5a4a40', [0, 7.5, .7]));
    for (const y of [2.5, 5.5]) for (const x of [-3.7, -1.9, 1.9, 3.7]) if (y > 3 || Math.abs(x) > 1.8) { out.push(block(1.05, 1.7, .08, '#7f8f98', [x, y, .02]), block(1.3, .14, .26, stone, [x, y - .95, .12]), block(1.3, .05, .26, SNOW, [x, y - .86, .14]), block(.06, 1.7, .12, '#f2efe6', [x, y, .05]), block(1.05, .06, .12, '#f2efe6', [x, y + .3, .05])); for (const s of [-1, 1]) out.push(block(.5, 1.7, .06, '#5f7a78', [x + s * .82, y, .08])); }
    // door, porch, steps with a rail
    out.push(block(1.7, 2.5, .14, '#4a6a66', [0, 2.25, .04]), block(.6, 1, .05, '#f6d9a4', [-.38, 2.7, .13]), block(.6, 1, .05, '#f6d9a4', [.38, 2.7, .13]), block(2.5, .18, 1.5, '#5a4a40', [0, 3.8, .7], [.12, 0, 0]), block(2.6, .12, 1.6, SNOW, [0, 3.93, .72], [.12, 0, 0]));
    for (let i = 0; i < 6; i++) out.push(block(2.6, .17, 1.8 - i * .3, stone, [0, .08 + i * .165, .9 - i * .15 + .1]), block(2.6, .03, .1, SNOW, [0, .18 + i * .165, 1.84 - i * .3 - .02]));
    for (const s of [-1, 1]) { out.push(block(.07, 1, .07, '#2b2f2e', [s * 1.25, .6, 1.75]), block(.07, 1, .07, '#2b2f2e', [s * 1.25, 1.5, .3]), block(.06, .06, 1.8, '#2b2f2e', [s * 1.25, 1.55, 1.02], [.55, 0, 0])); }
    // the cellar window in its well, a cross of glass, drainpipe, a bench and a sledge
    out.push(block(1.5, .6, .06, '#20262a', [-3, .5, .13]), block(1.7, .1, .3, stone, [-3, .86, .2]), piece(pipe(.06, 7, .06, 8), '#7f8783', [4.8, 3.6, .1]), block(.5, .5, .1, '#f2efe6', [1.75, 3.55, .1]), block(.36, .12, .04, '#3f8a6a', [1.75, 3.55, .17]), block(.12, .36, .04, '#3f8a6a', [1.75, 3.55, .17]));
    out.push(block(1.7, .08, .42, OAK, [3.4, .5, .7]), block(1.7, .4, .06, OAK, [3.4, .85, .5]), block(.08, .5, .4, DARK, [2.7, .25, .7]), block(.08, .5, .4, DARK, [4.1, .25, .7]), block(1.6, .05, .4, SNOW, [3.4, .56, .7]));
    return join(out);
}
export const buildClinicGlow = () => join([...[[-3.7, 5.5], [-1.9, 5.5], [1.9, 5.5], [3.7, 2.5]].map(([x, y]) => block(1, 1.64, .03, '#ffcf8c', [x, y, .075])), block(1.4, .5, .03, '#7fd0c8', [-3, .5, .18]), piece(new SphereGeometry(.14, 12, 8), '#ffe2b0', [0, 3.5, 1])]);

/** The notice board: work for everybody. */
export function buildBoard() {
    const random = mulberry32(31), out: BufferGeometry[] = [];
    for (const x of [-1.3, 1.3]) out.push(block(.12, 2.7, .12, DARK, [x, 1.35, 0]));
    out.push(block(2.6, 1.5, .08, OAK, [0, 1.75, 0]), piece(slab([[-.34, 2.6], [0, 2.86], [.34, 2.6]], 3, .02), SNOW));
    for (let i = 0; i < 24; i++) { const x = -1.1 + (i % 8) * .31 + random() * .05, y = 2.2 - Math.floor(i / 8) * .44 + random() * .06; out.push(block(.24 + random() * .06, .3 + random() * .08, .02, ['#f3ecda', '#e9dcb4', '#e2e6e0', '#f0d8c4'][i % 4], [x, y, .05], [0, 0, (random() - .5) * .16])); for (let k = 0; k < 3; k++) out.push(block(.17, .018, .01, '#5a5148', [x, y + .07 - k * .06, .066])); }
    return join(out);
}

/** The border: a striped pole, a hut with a stove pipe, wire on posts, a lamp. `open` lifts the pole. */
export function buildBarrier(open: boolean) {
    const out: BufferGeometry[] = [], lift = open ? 1.15 : 0;
    for (let i = 0; i < 12; i++) { const d = i * .92 + .4; out.push(block(.92, .16, .16, i % 2 ? '#c8452f' : '#f2efe6', [-5 + Math.cos(lift) * d, 1.1 + Math.sin(lift) * d, 0], [0, 0, lift])); }
    out.push(block(.4, 1.5, .4, '#59625f', [-5.1, .75, 0]), block(.9, .5, .5, '#3b4346', [-5.9, 1, 0]), block(.24, 1.1, .24, '#59625f', [5.9, .55, 0]));
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (8 + i * 3); out.push(block(.13, 2.4, .13, '#5a4a40', [x, 1.2, 0]), block(.16, .1, .16, SNOW, [x, 2.44, 0])); for (const y of [.6, 1.2, 1.8, 2.3]) out.push(block(3, .025, .025, '#6b7276', [x + s * 1.5, y, 0])); }
    return join(out);
}
export function buildHut() {
    const out: BufferGeometry[] = [block(2.2, 2.4, 2, '#5f7a78', [0, 1.2, 0]), piece(slab([[-1.3, 2.4], [0, 3], [1.3, 2.4]], 2.6, .03), SNOW), block(.8, 1.9, .08, DARK, [.45, .95, 1.02]), block(.8, .8, .06, '#f6d9a4', [-.5, 1.5, 1.02]), piece(pipe(.08, 1.2, .08, 8), '#2b2826', [-.6, 3, -.4])];
    for (let i = 0; i < 9; i++) out.push(block(.04, 2.3, .03, '#4f6866', [-1 + i * .25, 1.2, 1.01]));
    return join(out);
}
/** Telephone poles are back; so are the birds on the wires. */
export function buildPole() {
    const out: BufferGeometry[] = [piece(pipe(.13, 8, .09, 8), '#5a4636', [0, 4, 0])];
    for (const y of [7.3, 6.7]) { out.push(block(1.9, .11, .11, '#5a4636', [0, y, 0]), block(1.9, .04, .12, SNOW, [0, y + .07, 0])); for (const x of [-.8, -.4, .4, .8]) out.push(piece(pipe(.045, .16, .035, 8), '#dfe6e4', [x, y + .15, 0])); }
    return join(out);
}
/** Eight wires, eleven metres to the next pole, hanging a little. */
export function buildWires() {
    const out: BufferGeometry[] = [];
    for (const y of [7.5, 6.9]) for (const x of [-.8, -.4, .4, .8]) for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, sag = (u: number) => y - Math.sin(u * Math.PI) * .45, lean = Math.atan2(sag((i + 1) / 6) - sag(i / 6), 11 / 6); out.push(block(.018, .018, 11 / 6 + .02, '#23282a', [x, sag(t), t * 11], [-lean, 0, 0])); }
    for (let i = 0; i < 4; i++) out.push(piece(new SphereGeometry(.08, 8, 6), '#23211f', [.8, 7.2, 3.2 + i * .5], [0, 0, 0], [1, 1.1, 1.7]));
    return join(out);
}
/** A handcart with post bags and medicine under a cloth. Its board stands .8 high. */
export function buildCart() {
    const out: BufferGeometry[] = [block(1, .08, 1.5, OAK, [0, .78, 0]), block(1.04, .1, .06, DARK, [0, .86, .74]), block(1.04, .1, .06, DARK, [0, .86, -.74])];
    for (const s of [-1, 1]) { out.push(piece(new TorusGeometry(.38, .035, 6, 22), DARK, [s * .58, .38, 0], [0, Math.PI / 2, 0]), block(.05, .05, 1.1, OAK, [s * .4, .8, 1.2])); for (let i = 0; i < 4; i++) out.push(block(.03, .74, .04, OAK, [s * .58, .38, 0], [i * Math.PI / 4, 0, 0])); }
    out.push(piece(new SphereGeometry(.26, 10, 8), '#a08a62', [.24, 1.02, -.46], [0, 0, 0], [1, .9, 1.1]), piece(new SphereGeometry(.24, 10, 8), '#8a7650', [-.22, .98, -.5], [0, .6, 0], [1, .8, 1.2]));
    return join(out);
}

/** The cellar: walls of old stone, a low vault, shelves for the winter, and a table. x from -3.4 to 3.4, z from -3.1 to 3.1. */
export function buildCellar() {
    const random = mulberry32(1911), out: BufferGeometry[] = [], tones = ['#6d6459', '#756b5f', '#645b51', '#7d7366', '#5c544b'];
    const wall = (at: (along: number, y: number) => Triple, turn: number, long: number, gap?: [number, number]) => {
        for (let r = 0; r < 7; r++) for (let x = -long / 2 - (r % 2) * .2; x < long / 2;) { const w = .38 + random() * .36, mid = x + w / 2; if (!(gap && mid > gap[0] && mid < gap[1] && r < 6)) out.push(block(w - .025, .245, .24 + random() * .07, tones[Math.floor(random() * 5)], at(mid, .13 + r * .27), [0, turn, 0])); x += w; }
    };
    out.push(block(7.6, 3.3, .1, '#4f483f', [0, 1.65, -3.24]), block(.1, 2, 6.8, '#3a342e', [-3.6, 1, 0]), block(.1, 2, 6.8, '#3a342e', [3.6, 1, 0]));
    wall((a, y) => [a, y, -3.1], 0, 7); wall((a, y) => [-3.45, y, a], Math.PI / 2, 6.6); wall((a, y) => [3.45, y, a], Math.PI / 2, 6.6);
    // the vault: rings of stones from wall to wall
    for (let z = -3; z < 3.6; z += .46) for (let i = 0; i < 15; i++) { const a = (i + .5) / 15 * Math.PI, x = -Math.cos(a) * 3.5, y = 1.86 + Math.sin(a) * .98; out.push(block(.77, .22, .435, tones[Math.floor(random() * 5)], [x, y, z], [0, 0, Math.atan2(Math.cos(a) * .98, Math.sin(a) * 3.5)])); }
    out.push(block(7.6, 3, .2, '#4a433b', [0, 1.5, 3.9]));
    for (let i = 0; i < 9; i++) for (let k = 0; k < 9; k++) out.push(block(.78, .06, .74, tones[(i * 3 + k * 2) % 5], [-3.2 + i * .8 + (k % 2) * .1, -.03 + random() * .012, -3 + k * .76]));
    // shelves on the left with the year's preserves, sacks and coal below
    for (const y of [.75, 1.2, 1.65]) { out.push(block(.36, .04, 2.6, OAK, [-3.1, y, .9])); for (let i = 0; i < 11; i++) if (random() < .86) { const tall = .16 + random() * .1; out.push(piece(pipe(.075, tall, .075, 12), ['#a8452c', '#c98a3a', '#6a7a3a', '#7a2f4a', '#d8c08a'][Math.floor(random() * 5)], [-3.08, y + .02 + tall / 2, -.25 + i * .23]), piece(pipe(.08, .025, .08, 12), '#d8d2c0', [-3.08, y + .03 + tall, -.25 + i * .23])); } }
    for (const z of [-.4, 2.2]) out.push(block(.36, 1.9, .06, DARK, [-3.1, .95, z]));
    for (const [x, z, s] of [[-2.95, .2, 1], [-2.9, .85, .9], [-2.95, 1.5, 1.05]]) out.push(piece(new SphereGeometry(.3 * s, 12, 9), '#9a845c', [x, .3 * s, z], [0, x * z, 0], [.9, 1.15, 1]));
    // table with a candle, two cups, a night's papers; a chair; a bench against the right wall; crates
    out.push(block(1.3, .06, .7, OAK, [2.2, .78, -2.3]), block(1.2, .1, .6, DARK, [2.2, .7, -2.3])); for (const x of [1.65, 2.75]) for (const z of [-2.55, -2.05]) out.push(block(.07, .76, .07, DARK, [x, .38, z]));
    for (let i = 0; i < 5; i++) out.push(block(.21, .012, .29, '#f3ecda', [1.9 + i * .16, .82 + i * .006, -2.25 + (i % 2) * .1], [0, i * .5, 0]));
    out.push(piece(pipe(.05, .03, .05, 12), BRASS, [2.62, .83, -2.45]), piece(pipe(.022, .16, .022, 10), '#efe6cc', [2.62, .92, -2.45]), piece(pipe(.045, .09, .04, 12), '#e6e2d6', [1.72, .86, -2.5]), piece(pipe(.045, .09, .04, 12), '#5f7a78', [2.3, .86, -2.55]));
    out.push(block(.5, .06, .5, OAK, [1.9, .46, -1.5]), block(.5, .6, .05, OAK, [1.9, .8, -1.27])); for (const x of [1.7, 2.1]) for (const z of [-1.7, -1.3]) out.push(block(.05, .46, .05, DARK, [x, .23, z]));
    for (const [x, y, z, s, t] of [[-2.5, .3, -2.55, .6, .1], [-2.45, .85, -2.6, .5, -.2], [-.35, .22, -2.55, .44, .15], [3, .25, -.4, .5, .3]] as const) { out.push(block(s * 1.1, s * .94, s, '#8a6d4c', [x, y, z], [0, t, 0])); for (const k of [-.3, 0, .3]) out.push(block(s * 1.12, .025, s * 1.02, DARK, [x, y + k * s, z], [0, t, 0])); }
    // stone steps up to the kitchen, with a lamp over them; the cable that feeds the machine comes down there
    for (let i = 0; i < 8; i++) out.push(block(.95, .2, .32, '#7d7366', [2.85, .1 + i * .2, 1.1 + i * .3]));
    out.push(piece(new TorusGeometry(.7, .018, 6, 18, 2.2), '#1b1d1f', [-.3, 0, -1.9], [Math.PI / 2, 0, .4]), block(2.9, .03, .035, '#1b1d1f', [.95, 2.2, -2.98]), block(.03, 1.9, .035, '#1b1d1f', [-.5, 1.25, -2.95]));
    // a pane of the well window high in the back wall
    out.push(block(1, .5, .1, '#2b3a40', [.95, 1.65, -2.98]), block(1.1, .06, .2, '#7d7366', [.95, 1.38, -2.92]));
    return join(out);
}
/** A small old screen on a crate, for the voice. The glass is .5 by .32 at height .72. */
export const buildSet = () => join([block(.62, .46, .4, '#3b4146', [0, .7, 0]), block(.54, .36, .02, '#0c1a18', [0, .72, .205]), block(.5, .04, .14, '#59625f', [0, .49, .2]), ...[0, 1, 2].map(i => piece(pipe(.018, .02, .018, 10), BRASS, [.16 + i * .05, .5, .28], [Math.PI / 2, 0, 0]))]);
/** The candle's flame and the lamp over the steps. */
export const buildFlame = () => join([piece(new SphereGeometry(.022, 8, 8), '#ffd48a', [2.62, 1.035, -2.45], [0, 0, 0], [1, 2.1, 1]), piece(new SphereGeometry(.05, 10, 8), '#ffe2b0', [2.85, 2.2, 1.9])]);
