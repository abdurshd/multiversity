/* The fittings of the early-warning hall at Serpukhov-15, in metres and facing +z. Whoever works at a console sits at the origin. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { box, hose, type Lit } from '../helix/fit';

const HAMMERED = '#74837a', PANEL = '#aeb6a6', DARK = '#23292a', STEEL = '#8b9594', AHEAD: Triple = [Math.PI / 2, 0, 0];
const LEAN = .335;
/** A point on the slanting face of a console: across, up along the slope, and out of it. */
const face = (x: number, v: number, out = 0): Triple => [x, .86 + .945 * v + .33 * out, .86 + .33 * v - .945 * out];

export function buildConsole() {
    const out: BufferGeometry[] = [
        piece(slab([[.84, .76], [.84, .85], [1.03, 1.36], [1.12, 1.4], [1.32, 1.4], [1.32, .02], [1.2, .02], [1.2, .76]], 1.76, .012), HAMMERED),
        piece(box(1.76, .045, .66, .01), '#5d5a4e', [0, .745, .62]), piece(box(1.76, .02, .02), STEEL, [0, .745, .285]),
    ];
    for (const s of [-1, 1]) {
        out.push(piece(box(.36, .7, .56), HAMMERED, [s * .68, .37, .72]));
        for (let i = 0; i < 3; i++) out.push(piece(box(.31, .19, .02), '#7f8e84', [s * .68, .16 + i * .215, .435]), piece(box(.1, .016, .02), STEEL, [s * .68, .19 + i * .215, .42]));
    }
    // the tube in its deep frame, and the plate with the keys
    out.push(piece(box(.62, .45, .07, .03), DARK, face(-.42, .26, .012), [LEAN, 0, 0]), piece(box(.55, .39, .05, .03), '#39403f', face(-.42, .26, .036), [LEAN, 0, 0]));
    out.push(piece(box(.8, .42, .02), PANEL, face(.4, .25, .008), [LEAN, 0, 0]));
    for (const [x, v] of [[.05, .05], [.75, .05], [.05, .45], [.75, .45]]) out.push(piece(new SphereGeometry(.008, 6, 4), STEEL, face(x, v, .02)));
    for (let i = 0; i < 3; i++) out.push(piece(pipe(.026, .03, .022, 16), DARK, face(.14 + i * .12, .1, .03), [LEAN + Math.PI / 2, 0, 0]), piece(box(.004, .02, .004), '#f0ead8', face(.14 + i * .12, .112, .046), [LEAN, 0, 0]));
    out.push(piece(pipe(.062, .02, .062, 24), DARK, face(.64, .12, .02), [LEAN + Math.PI / 2, 0, 0]), piece(pipe(.053, .022, .053, 24), '#e8e2cc', face(.64, .12, .022), [LEAN + Math.PI / 2, 0, 0]), piece(box(.003, .045, .004), '#b0301f', face(.635, .125, .036), [LEAN, 0, .5]));
    // keys let into the desk, a microphone, a log sheet and a pencil
    out.push(piece(box(.46, .02, .19), '#c5c8b8', [-.42, .775, .62]));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) out.push(piece(new BoxGeometry(.03, .014, .03), k > 8 ? '#a5402f' : r === 3 ? '#5a615c' : '#3a403e', [-.61 + k * .038, .792, .555 + r * .041]));
    out.push(hose([[.1, .77, .78], [.1, .92, .77], [.08, 1.0, .68], [.05, .99, .6]], .006, DARK, 6, 18), piece(pipe(.017, .05, .013, 10), DARK, [.045, .985, .58], [1.2, 0, 0]));
    out.push(piece(box(.21, .004, .297), '#eeead9', [.36, .771, .56], [0, -.12, 0]), piece(pipe(.004, .16, .004, 6), '#a33a2a', [.44, .777, .5], [Math.PI / 2, 0, .8]));
    // air slots on the back
    for (let i = 0; i < 7; i++) out.push(piece(new BoxGeometry(1.2, .018, .02), DARK, [0, .4 + i * .06, 1.325]));
    return join(out);
}

export const consoleScreen = (page: number): Lit => ({ at: face(-.42, .26, .066), turn: Math.PI, lean: -LEAN, w: .47, h: .32, page });
/** The lit keys of a console: across, up the slope, colour. */
export const KEYS: [Triple, string][] = Array.from({ length: 18 }, (_, i) => [face(.12 + i % 6 * .11, .24 + Math.floor(i / 6) * .075, .024), ['#ffd98a', '#8fe0a4', '#ffd98a', '#f4f1e4', '#8fe0a4', '#ff7a5a'][(i * 5 + Math.floor(i / 6)) % 6]]);

/** A tape store of the big computer: two reels behind a window, vacuum columns below. */
export function buildTapeStore() {
    const out: BufferGeometry[] = [piece(box(.98, 1.96, .72, .02), '#9aa39b', [0, .98, 0]), piece(box(.9, .82, .02), '#1f2627', [0, 1.46, .362]), piece(box(.98, .1, .02), '#7d2f27', [0, 1.94, .364])];
    for (const s of [-1, 1]) out.push(piece(box(.16, .72, .02), '#2c3436', [s * .16, .62, .364]), piece(box(.025, .6, .02), '#6a4a33', [s * .16, .6, .372]), piece(pipe(.03, .04, .03, 14), STEEL, [s * .1, 1.13, .385], AHEAD));
    out.push(piece(box(.2, .1, .02), '#5a5e58', [0, 1.13, .364]), piece(box(.86, .03, .03), STEEL, [0, 1.03, .37]), piece(box(.86, .16, .015), '#838d86', [0, .14, .364]));
    return join(out);
}
/** One reel, turning about its own axis along z. */
export function buildReel() {
    const out: BufferGeometry[] = [piece(pipe(.17, .02, .17, 36), '#3a2a22', [0, 0, 0], AHEAD), piece(pipe(.192, .006, .192, 40), '#c9d2cf', [0, 0, -.016], AHEAD), piece(pipe(.055, .05, .055, 20), '#d8dcd2', [0, 0, .01], AHEAD)];
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; out.push(piece(box(.034, .13, .008), '#c9d2cf', [Math.sin(a) * .115, Math.cos(a) * .115, .016], [0, 0, -a])); }
    return join([...out, piece(new TorusGeometry(.188, .005, 6, 40), '#e2e7e2', [0, 0, .012])]);
}

/** Two high tubes under one dark hood, for eyes that must not be dazzled. */
export function buildHood() {
    const out: BufferGeometry[] = [piece(slab([[.62, .76], [.72, 1.7], [1.34, 1.86], [1.34, 0], [1.2, 0], [1.2, .72], [.3, .72], [.3, .76]], 2.7, .015), '#4b5553')];
    out.push(piece(slab([[.02, 1.74], [.02, 1.78], [1.3, 1.9], [1.3, 1.86]], 2.84, .01), DARK));
    for (const s of [-1, 0, 1]) out.push(piece(slab([[.05, 1.76], [.62, .8], [.8, .8], [1.3, 1.88]], .03, .004), DARK, [s * 1.38, 0, 0]));
    for (const s of [-1, 1]) {
        out.push(piece(new TorusGeometry(.33, .035, 10, 40), '#20282a', [s * .68, 1.2, .655], [.106, 0, 0]), piece(pipe(.32, .02, .32, 40), '#0b1210', [s * .68, 1.2, .668], [Math.PI / 2 + .106, 0, 0]));
        for (let i = 0; i < 4; i++) out.push(piece(pipe(.022, .035, .018, 14), PANEL, [s * .68 - .18 + i * .12, .83, .59], [Math.PI / 2, 0, 0]));
        out.push(piece(box(1.1, .66, .5), HAMMERED, [s * .72, .36, .98]));
    }
    return join(out);
}

/** The exchange: a standing board of jacks and cords, two seats wide. */
export function buildExchange() {
    const out: BufferGeometry[] = [piece(box(2.3, 1.5, .34, .015), '#6a4c34', [0, 1.05, .98]), piece(box(2.34, .06, .62), '#7a5a3e', [0, .74, .68]), piece(box(2.3, .74, .5), '#5f442f', [0, .37, .86]), piece(box(2.12, .84, .02), '#23282a', [0, 1.3, .805])];
    for (let r = 0; r < 8; r++) for (let k = 0; k < 30; k++) out.push(piece(new CylinderGeometry(.009, .009, .012, 7), (r * 7 + k * 3) % 11 ? '#c8b98a' : '#d7e2d2', [-.98 + k * .0676, .98 + r * .088, .793], AHEAD));
    const cords: [number, number, number, number][] = [[-.8, -.44, 3, 0], [-.52, .1, 5, 1], [-.1, -.7, 1, 2], [.24, .78, 6, 0], [.5, .3, 2, 1], [.84, .5, 4, 2]];
    for (const [from, to, row, tone] of cords) out.push(hose([[from, .78, .6], [from, .9, .68], [(from + to) / 2, .84 + row * .02, .7], [to, .98 + row * .088, .74], [to, .98 + row * .088, .8]], .008, ['#8c2f26', '#38505a', '#6c6a3a'][tone], 6, 22));
    for (let k = 0; k < 12; k++) out.push(piece(pipe(.008, .05, .01, 8), '#c9c4ae', [-.9 + k * .163, .79, .5]));
    return join(out);
}

/** Two telephones, an intercom box, tea in a metal glass-holder and an ashtray: the commander's own table top. */
export function buildIntercom() {
    const out: BufferGeometry[] = [piece(slab([[-.13, 0], [-.13, .06], [.12, .14], [.14, 0]], .46, .01), PANEL)];
    for (let i = 0; i < 12; i++) out.push(piece(box(.026, .012, .026), i === 4 ? '#c0402c' : '#eee8d4', [-.17 + i % 6 * .045, .085 + Math.floor(i / 6) * .016, .01 + Math.floor(i / 6) * .05], [-.31, 0, 0]));
    out.push(hose([[.17, .1, -.02], [.17, .3, -.02], [.14, .4, .06], [.1, .4, .12]], .006, DARK, 6, 18), piece(pipe(.019, .06, .015, 12), DARK, [.09, .395, .15], [1.1, .3, 0]));
    for (let i = 0; i < 5; i++) out.push(piece(new BoxGeometry(.1, .005, .006), DARK, [.14, .12 - i * .002, .0 + i * .02 - .06], [-.31, 0, 0]));
    return join(out);
}
export function buildTea() {
    const out: BufferGeometry[] = [piece(new CylinderGeometry(.034, .034, .1, 20), '#8a3d14', [0, .062, 0]), piece(pipe(.037, .06, .037, 20), '#b7b9b2', [0, .04, 0]), piece(pipe(.045, .008, .045, 20), '#b7b9b2', [0, .006, 0]), piece(new TorusGeometry(.024, .005, 6, 14), '#b7b9b2', [.055, .05, 0]), piece(pipe(.003, .12, .003, 6), '#d8dad2', [.012, .13, 0], [0, 0, -.25])];
    out.push(piece(pipe(.062, .02, .07, 20), '#7e8a86', [.2, .012, .04]), piece(pipe(.052, .006, .052, 18), '#3b3a37', [.2, .022, .04]));
    for (let i = 0; i < 5; i++) out.push(piece(pipe(.0042, .035, .0042, 6), i % 2 ? '#d9a05e' : '#f1ede0', [.2 + Math.sin(i * 1.4) * .03, .03, .04 + Math.cos(i * 1.4) * .03], [.9, i, .3]));
    return join(out);
}
/** The log book of the shift, open on its slope, with a pen on a string. */
export function buildLogBook() {
    const out: BufferGeometry[] = [piece(box(.7, .9, .46, .012), '#6b4b34', [0, .45, 0]), piece(slab([[-.25, .9], [-.25, 1.06], [.25, .94], [.25, .9]], .74, .006), '#7a573c')];
    const lean = .236;
    for (const s of [-1, 1]) {
        out.push(piece(box(.24, .016, .33), '#f0ead6', [s * .122, 1.012, .0], [lean, 0, 0]));
        for (let i = 0; i < 9; i++) { const v = -.12 + i * .028; out.push(piece(new BoxGeometry(s < 0 || i < 3 ? .19 : .02, .002, .0045), '#5d6b86', [s * .122 - (s > 0 && i > 2 ? .085 : 0), 1.022 - v * .24, v * .972], [lean, 0, 0])); }
    }
    out.push(piece(box(.52, .01, .36), '#4b2a24', [0, 1.0, 0], [lean, 0, 0]), piece(pipe(.005, .15, .005, 7), '#23303c', [.28, 1.0, .06], [Math.PI / 2 + lean, 0, .3]));
    return join(out);
}

/** A ceiling lamp of four tubes in a white tray; the tubes themselves shine separately. */
export const buildTray = () => join([piece(box(1.3, .07, .66), '#b9beb6', [0, 0, 0]), ...[-1, 1].flatMap(s => [piece(box(1.3, .1, .02), '#d5d9d0', [0, -.04, s * .33]), piece(box(.02, .1, .66), '#d5d9d0', [s * .65, -.04, 0])])]);

/** A red rotating lamp in its cage. */
export function buildBeacon() {
    const out: BufferGeometry[] = [piece(pipe(.13, .06, .13, 20), DARK, [0, .03, 0]), piece(new SphereGeometry(.1, 20, 12), '#a01c10', [0, .15, 0], [0, 0, 0], [1, 1.2, 1])];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; out.push(piece(pipe(.007, .24, .007, 6), STEEL, [Math.sin(a) * .115, .16, Math.cos(a) * .115])); }
    return join([...out, piece(new TorusGeometry(.115, .007, 6, 20), STEEL, [0, .27, 0], AHEAD), piece(new TorusGeometry(.115, .007, 6, 20), STEEL, [0, .16, 0], AHEAD)]);
}

/** A steel pressure door with its wheel. */
export function buildHatch() {
    const out: BufferGeometry[] = [piece(box(1.5, 2.35, .16, .03), '#5d6a64', [0, 1.2, 0]), piece(box(1.24, 2.05, .14, .06), '#6d7b74', [0, 1.2, .06]), piece(new TorusGeometry(.2, .022, 10, 30), '#b03626', [0, 1.25, .22]), piece(pipe(.03, .16, .03, 12), STEEL, [0, 1.25, .16], AHEAD)];
    for (let i = 0; i < 3; i++) out.push(piece(pipe(.013, .4, .013, 8), '#b03626', [0, 1.25, .22], [0, 0, i * Math.PI / 3]));
    for (const y of [.5, 1.95]) for (const s of [-1, 1]) out.push(piece(box(.3, .09, .06), STEEL, [s * .62, y, .15]));
    return join(out);
}
