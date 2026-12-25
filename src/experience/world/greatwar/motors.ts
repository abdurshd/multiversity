/* Cars, cabs, carts and trams of 1914, in metres, facing +z and standing on y = 0. */
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, wheel, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const turned = (points: [number, number][], sides = 18) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
const move = (parts: BufferGeometry[], x: number, y: number, z: number) => parts.map(g => g.translate(x, y, z));
const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const BRASS = '#c9a45a', TYRE = '#2b2a28', HIDE = '#6e2f26', BLACK = '#1d1e1f';

/** A strip of sheet metal following a side view: mudguards and running boards. Points are [forward, up]. */
function strip(points: [number, number][], wide: number, x: number, colour: string, thick = .035) {
    const under = points.map(([z, y], i): [number, number] => {
        const [az, ay] = points[Math.max(0, i - 1)], [bz, by] = points[Math.min(points.length - 1, i + 1)], long = Math.hypot(bz - az, by - ay) || 1;
        return [z + (by - ay) / long * thick, y - (bz - az) / long * thick];
    });
    return piece(slab([...points, ...under.reverse()], wide, .008), colour, [x, 0, 0]);
}
const arc = (z: number, y: number, r: number, from: number, to: number, n = 9): [number, number][] =>
    Array.from({ length: n }, (_, i) => { const a = from + (to - from) * i / (n - 1); return [z + Math.cos(a) * r, y + Math.sin(a) * r]; });

/** An arch-topped sheet, the shape of a brass radiator. */
function shield(wide: number, high: number, thick: number) {
    const s = new Shape(), w = wide / 2;
    s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, high - .16); s.quadraticCurveTo(w, high - .02, w * .45, high - .02); s.quadraticCurveTo(w * .25, high + .05, 0, high + .05); s.quadraticCurveTo(-w * .25, high + .05, -w * .45, high - .02); s.quadraticCurveTo(-w, high - .02, -w, high - .16); s.closePath();
    return new ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }).translate(0, 0, -thick / 2);
}
const lampOf = (x: number, y: number, z: number, r: number) => [
    piece(turned([[0, -.13], [r * .6, -.12], [r * .95, -.03], [r * 1.05, .06], [r * 1.05, .09], [r * .9, .09]]), BRASS, [x, y, z], AHEAD),
    piece(new CylinderGeometry(r * .92, r * .92, .012, 18), '#efe6c8', [x, y, z + .08], AHEAD), piece(pipe(.018, .2, .018, 6), BRASS, [x, y - r - .08, z]), piece(pipe(r * .25, .07, r * .3, 10), BRASS, [x, y + r + .02, z - .02]),
];

export const AXLES = [-1.68, 1.75] as const;
export const TREAD = .84;

/** One wooden wheel with its pneumatic tyre; the axle lies along x. */
export const buildCarWheel = () => join([...wheel(.44, 12, '#b98a4c'), piece(new TorusGeometry(.46, .06, 10, 30), TYRE, [0, 0, 0], [0, Math.PI / 2, 0]), piece(pipe(.09, .22, .07, 14), BRASS, [0, 0, 0], ACROSS)]);
const allWheels = () => [-1, 1].flatMap(s => AXLES.flatMap(z => move([...wheel(.44, 12, '#b98a4c'), piece(new TorusGeometry(.46, .06, 8, 26), TYRE, [0, 0, 0], [0, Math.PI / 2, 0]), piece(pipe(.09, .22, .07, 12), BRASS, [0, 0, 0], ACROSS)], s * TREAD, .52, z)));

/** The open double phaeton: long bonnet, brass radiator, two rows of leather and a hood folded down behind. */
function phaeton(paint: string) {
    const out: BufferGeometry[] = [], frame = '#23262a';
    for (const s of [-1, 1]) {
        out.push(piece(slab([[2.5, .58], [2.5, .68], [1.2, .72], [-2.2, .72], [-2.6, .62], [-2.6, .52], [-2.1, .6], [1.2, .6]], .07, .01), frame, [s * .42, 0, 0]));
        out.push(strip([[2.36, .6], ...arc(1.75, .52, .64, .32, 2.5), [1.02, .66], [.82, .46]], .3, s * .86, paint));
        out.push(strip([[-.86, .46], [-1.02, .68], ...arc(-1.68, .52, .64, .5, 2.7), [-2.34, .62]], .3, s * .86, paint));
        out.push(box([.3, .035, 1.72], [s * .86, .45, -.02], '#3a3128'), box([.31, .05, .03], [s * .86, .45, .84], BRASS), box([.31, .05, .03], [s * .86, .45, -.88], BRASS));
        // sprung on half ellipses
        for (const z of AXLES) out.push(strip(arc(z, 1.12, .78, Math.PI * 1.27, Math.PI * 1.73, 7), .06, s * .56, '#33363a', .04));
        // doors, their hinges and handles
        for (const [z, w] of [[-.72, .5], [.42, .42]] as const) out.push(box([.012, .52, w], [s * .815, .98, z], paint), box([.02, .02, w], [s * .822, 1.24, z], BRASS), box([.02, .5, .012], [s * .822, .98, z - w / 2], '#15181a'), box([.02, .5, .012], [s * .822, .98, z + w / 2], '#15181a'), box([.045, .028, .12], [s * .84, 1.1, z - w * .28], BRASS));
        out.push(piece(turned([[0, -.09], [.06, -.08], [.07, 0], [.06, .1], [.03, .13], [.035, .17], [0, .18]], 10), BRASS, [s * .8, 1.36, .86]));
        out.push(...lampOf(s * .42, 1.05, 2.62, .16));
    }
    for (const z of AXLES) out.push(piece(pipe(.045, 1.6, .045, 10), '#33363a', [0, .52, z], ACROSS));
    // bonnet with its hinge and louvres
    out.push(piece(slab([[2.42, .74], [2.42, 1.26], [1, 1.4], [1, .74]], .86, .07), paint), piece(slab([[2.42, 1.24], [2.42, 1.34], [1, 1.5], [1, 1.36]], .5, .05), paint), box([.02, .02, 1.42], [0, 1.45, 1.7], BRASS, [.112, 0, 0]));
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) out.push(box([.012, .3, .035], [s * .438, 1.02, 1.2 + i * .115], '#12161a', [0, 0, s * .08]));
    for (const s of [-1, 1]) out.push(box([.02, .035, 1.4], [s * .44, 1.24, 1.7], BRASS, [.05, 0, 0]));
    out.push(piece(shield(.92, .72, .13), BRASS, [0, .7, 2.5]), piece(shield(.76, .58, .02), '#2a2c2c', [0, .76, 2.58]), piece(pipe(.045, .09, .05, 12), BRASS, [0, 1.49, 2.5]));
    for (let i = 0; i < 12; i++) out.push(box([.72, .008, .012], [0, .8 + i * .044, 2.6], '#8d8466'));
    // the tub, cut lower where one gets in
    out.push(piece(slab([[1.02, .72], [1.02, 1.42], [.7, 1.36], [.62, 1.24], [.2, 1.24], [.08, 1.42], [-.22, 1.44], [-.4, 1.26], [-.98, 1.26], [-1.14, 1.46], [-2.02, 1.5], [-2.3, 1.34], [-2.36, 1], [-2.2, .72]], 1.62, .06), paint));
    out.push(box([1.4, .02, 1.5], [0, 1.255, -.6], '#4a3a2c'));
    for (const [z, y] of [[-1.42, 1.32], [.12, 1.3]] as const) {
        out.push(piece(new CapsuleGeometry(.11, 1.2, 4, 12), HIDE, [0, y, z + .12], ACROSS, [1, 1, 2.2]), piece(new CapsuleGeometry(.1, 1.24, 4, 12), HIDE, [0, y + .3, z - .3], ACROSS, [2.6, 1, 1]));
        for (let i = 0; i < 9; i++) out.push(piece(pipe(.018, .42, .018, 5), '#51201a', [-.6 + i * .15, y + .3, z - .2]));
    }
    for (const s of [-1, 1]) out.push(piece(new CapsuleGeometry(.055, 1.1, 3, 10), HIDE, [s * .74, 1.5, -1.45], AHEAD));
    // hood
    for (let i = 0; i < 4; i++) out.push(piece(new CapsuleGeometry(.075, 1.42, 3, 10), i % 2 ? '#2b2724' : '#38322d', [0, 1.6 + i * .075, -2.16 - i * .06], ACROSS));
    for (const s of [-1, 1]) out.push(piece(pipe(.018, .6, .018, 6), BRASS, [s * .8, 1.6, -1.95], [.9, 0, 0]));
    // windscreen frame, wheel, brake levers, horn
    for (const s of [-1, 1]) out.push(piece(pipe(.02, .6, .02, 8), BRASS, [s * .76, 1.68, .96]), piece(pipe(.012, .9, .012, 6), BRASS, [s * .66, 1.68, 1.3], [1.05, 0, 0]));
    for (const y of [1.4, 1.7, 1.98]) out.push(piece(pipe(.018, 1.54, .018, 8), BRASS, [0, y, .96], ACROSS));
    out.push(piece(new TorusGeometry(.22, .02, 8, 22), '#2b211a', [.36, 1.62, .55], [-.9, 0, 0]), piece(pipe(.02, .6, .02, 8), '#3b3e40', [.36, 1.42, .74], [-.7, 0, 0]));
    for (const x of [.86, .92]) out.push(piece(pipe(.014, .7, .014, 6), BRASS, [x, 1.1, .5], [.2, 0, 0]));
    out.push(piece(turned([[.09, 0], [.05, .05], [.025, .2], [.025, .3], [.06, .33], [.06, .42], [0, .44]], 12), BRASS, [.9, 1.3, 1], [-1.4, 0, 0]));
    // spare tyres strapped to the side, a trunk behind
    for (const x of [-.96, -1.05]) out.push(piece(new TorusGeometry(.42, .055, 8, 26), TYRE, [x, .96, .72], [0, Math.PI / 2, 0]));
    out.push(box([1, .34, .3], [0, .92, -2.5], '#4a3424'), box([1.02, .03, .32], [0, 1.02, -2.5], BRASS), box([.34, .12, .02], [0, .62, -2.68], '#e8e0cc'));
    return out;
}
export const buildPhaeton = () => join(phaeton('#1f3d3a'));
const parked = (paint: string) => () => join([...phaeton(paint), ...allWheels()]);
export const buildGreenTourer = parked('#2a4a3c'), buildBlackTourer = parked('#22262e'), buildFieldTourer = parked('#5d6455'), buildWineTourer = parked('#5a2428');

/** The Renault cabs of Paris, 1914: a bonnet like a coal scuttle, the driver in the open, four in the back. */
function cab() {
    const out: BufferGeometry[] = [], red = '#a3372c', frame = '#24211f';
    for (const s of [-1, 1]) {
        out.push(piece(slab([[2.3, .56], [2.3, .66], [-2.3, .7], [-2.4, .56]], .07, .01), frame, [s * .42, 0, 0]));
        out.push(strip([[2.36, .66], ...arc(1.75, .52, .62, .4, 2.5), [1.02, .66], [.82, .44]], .28, s * .86, BLACK), strip([[-.86, .44], [-1.02, .7], ...arc(-1.68, .52, .62, .5, 2.7), [-2.32, .62]], .28, s * .86, BLACK), box([.28, .035, 1.72], [s * .86, .43, -.02], '#3a3128'));
        out.push(piece(turned([[0, -.1], [.075, -.09], [.085, 0], [.075, .11], [.03, .15], [0, .17]], 10), BRASS, [s * .74, 1.36, .72]), ...lampOf(s * .5, .98, 2.02, .12));
        // the driver's roof on its struts
        out.push(piece(pipe(.018, .92, .018, 6), frame, [s * .72, 1.8, .78]));
        // cabin windows with drawn blinds and brass handles
        out.push(box([.015, .52, .62], [s * .776, 1.82, -.92], '#2b3338'), box([.015, .52, .56], [s * .776, 1.82, -1.66], '#2b3338'), box([.02, .16, .62], [s * .78, 2, -.92], '#8d7a5c'), box([.025, 1.14, .02], [s * .782, 1.28, -.58], frame), box([.025, 1.14, .02], [s * .782, 1.28, -1.28], frame), box([.04, .03, .13], [s * .8, 1.36, -.72], BRASS), box([.02, .035, 1.6], [s * .784, 1.5, -1.3], BRASS));
    }
    for (const z of AXLES) out.push(piece(pipe(.045, 1.6, .045, 10), '#33302c', [0, .52, z], ACROSS));
    out.push(piece(slab([[2.34, .66], [2.34, .8], [1.95, 1.12], [1.1, 1.3], [1.02, 1.3], [1.02, .66]], .78, .08), red), piece(shield(1, .8, .16), '#3a3a38', [0, .66, .98]), piece(shield(.86, .7, .18), BRASS, [0, .7, .97]));
    out.push(piece(slab([[.92, .7], [.92, 1.26], [.6, 1.22], [.5, .96], [.06, .96], [-.06, 1.36], [-.42, 1.4], [-.42, .7]], 1.42, .05), red), piece(new CapsuleGeometry(.1, 1.1, 4, 10), HIDE, [0, 1.12, .24], ACROSS, [1, 1, 2]), box([1.24, .42, .1], [0, 1.4, -.1], HIDE));
    out.push(piece(slab([[-.42, .72], [-.42, 2.22], [-2.02, 2.22], [-2.26, 1.9], [-2.3, 1.2], [-2.16, .72]], 1.5, .06), red), piece(slab([[-.4, 1.52], [-.4, 2.24], [-2.04, 2.24], [-2.28, 1.9], [-2.3, 1.52]], 1.54, .05), BLACK));
    out.push(box([1.62, .07, 2.6], [0, 2.27, -.78], '#2a2725'), box([1.5, .05, .7], [0, 2.26, .72], '#2a2725'), box([1.1, .5, .02], [0, 1.82, -.375], '#2b3338'));
    out.push(piece(new TorusGeometry(.21, .02, 8, 20), '#2b211a', [.3, 1.42, .58], [-.8, 0, 0]), piece(pipe(.018, .5, .018, 6), '#3b3e40', [.3, 1.24, .74], [-.7, 0, 0]));
    // the meter with its flag
    out.push(box([.16, .22, .16], [-.62, 1.42, .66], '#d8d0b8'), box([.12, .08, .01], [-.62, 1.46, .745], '#1b1b1b'), box([.2, .1, .01], [-.62, 1.62, .66], '#b33a2c'));
    return out;
}
export const buildTaxi = () => join([...allWheels(), ...cab()]);
/** The same cab without its wheels, for one that has to roll. */
export const buildCab = () => join(cab());

/** The electric car of the Sarajevo tramway, on four wheels with open platforms. Runs along z. */
export function buildTram() {
    const out: BufferGeometry[] = [], cream = '#ece0c0', green = '#2f5d4c', frame = '#23292a', W = 2, L = 8.4, half = 2.7;
    out.push(box([W - .3, .24, L - .6], [0, .62, 0], frame), box([W, .07, L], [0, .84, 0], '#5d4a36'));
    for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) out.push(piece(new CylinderGeometry(.4, .4, .12, 24), '#3b3d3e', [s * .56, .4, z], ACROSS), piece(new TorusGeometry(.4, .04, 6, 24), '#6b6e70', [s * .5, .4, z], [0, Math.PI / 2, 0]));
    for (const s of [-1, 1]) {
        out.push(box([.06, .82, half * 2], [s * W / 2, 1.28, 0], green), box([.08, .05, half * 2 + .06], [s * W / 2, 1.7, 0], BRASS), box([.07, .05, half * 2], [s * W / 2, .92, 0], BRASS), box([.06, .22, half * 2], [s * W / 2, 2.72, 0], cream));
        for (let i = 0; i <= 5; i++) out.push(box([.09, 1.1, .1], [s * W / 2, 2.2, -half + i * half * 2 / 5], cream));
        for (let i = 0; i < 5; i++) out.push(box([.02, .16, half * .34], [s * (W / 2 + .035), 2.55, -half + (i + .5) * half * .4], '#a8493a'), box([.02, .4, .7], [s * (W / 2 + .035), 1.3, -half + (i + .5) * half * .4], '#3a6b59'));
        // the seats inside, back to back
        for (let i = 0; i < 5; i++) out.push(box([.62, .07, .4], [s * .6, 1.3, -half + .55 + i * 1.08], '#8a6440'), box([.62, .5, .05], [s * .6, 1.58, -half + .38 + i * 1.08], '#8a6440'));
        for (const z of [-1, 1]) {
            out.push(piece(pipe(.03, 1.9, .03, 8), BRASS, [s * .92, 1.8, z * (L / 2 - .12)]), piece(pipe(.03, 1.9, .03, 8), BRASS, [s * .92, 1.8, z * (half + .1)]), box([.4, .05, .5], [s * 1.05, .52, z * (half + .75)], '#5d4a36'));
        }
    }
    for (const z of [-1, 1]) {
        out.push(box([W, 1.72, .06], [0, 1.78, z * half], green), box([.7, 1.74, .08], [0, 1.76, z * half], '#6d4b30'), box([.5, .8, .1], [0, 2.1, z * half], '#33423f'));
        out.push(piece(new CylinderGeometry(1, 1, .8, 20, 1, true, -Math.PI / 2, Math.PI), green, [0, 1.28, z * (L / 2 - .62)], z > 0 ? undefined : [0, Math.PI, 0], [1, 1, .62]), piece(new TorusGeometry(1, .035, 6, 20, Math.PI), BRASS, [0, 1.7, z * (L / 2 - .62)], [z > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0], [1, .62, 1]));
        out.push(...lampOf(0, 1.4, z * (L / 2 + .06), .13).map(g => z > 0 ? g : g.rotateY(Math.PI).translate(0, 0, 0)).slice(0, z > 0 ? 4 : 0), piece(turned([[.09, 0], [.09, .6], [.13, .64], [.13, .7], [0, .72]], 12), BRASS, [.2, 1.1, z * (L / 2 - .45)]), box([.3, .14, .3], [0, .62, z * (L / 2 + .06)], frame));
    }
    out.push(box([W + .3, .1, L + .3], [0, 2.88, 0], '#d9d2be'), box([1.2, .34, half * 2], [0, 3.1, 0], cream), box([1.45, .08, half * 2 + .3], [0, 3.3, 0], '#d9d2be'));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) out.push(box([.02, .18, .6], [s * .61, 3.1, -half + .5 + i * .88], '#39474a'));
    // number board and bow collector
    out.push(box([1.1, .26, .05], [0, 3.06, L / 2 + .1], '#f2ead2'), box([1.1, .26, .05], [0, 3.06, -L / 2 - .1], '#f2ead2'));
    for (const s of [-1, 1]) out.push(piece(pipe(.022, 1.2, .022, 6), frame, [s * .5, 3.86, .1], [.35, 0, 0]));
    out.push(piece(pipe(.025, 1.1, .025, 6), frame, [0, 4.42, .3], ACROSS));
    return join(out);
}

/** A farm cart, `bare` of its wheels when they have to turn. `load` 0: household goods of people on the move, 1: sacks and hay, 2: a gun team's forage. */
export function buildCart(load: 0 | 1 | 2, bare = false) {
    const random = mulberry32(300 + load), out: BufferGeometry[] = [], oak = '#77593a', dark = '#5c432c';
    for (const s of [-1, 1]) out.push(...bare ? [] : [...move(wheel(.6, 12, '#7b5a3c'), s * .82, .6, -1), ...move(wheel(.46, 10, '#7b5a3c'), s * .74, .46, 1.15)], piece(slab([[1.8, .86], [1.8, 1.02], [1.2, 1.46], [-1.8, 1.56], [-1.8, .86]], .05, .01), oak, [s * .7, 0, 0]));
    for (let i = 0; i < 9; i++) out.push(box([1.4, .05, .38], [0, .84, -1.62 + i * .42], i % 2 ? oak : dark));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) out.push(box([.09, .7, .06], [s * .74, 1.2, -1.6 + i * .6], dark));
    out.push(box([1.4, .6, .05], [0, 1.16, -1.8], oak), piece(pipe(.045, 3, .035, 8), oak, [0, .74, 2.9], AHEAD), piece(pipe(.03, 1.5, .03, 7), dark, [0, .74, 2.2], ACROSS));
    if (load === 0) {
        // a bed, a clock, a cage, bedding rolled up in checks, a table with its legs in the air
        for (const [x, z, t, r] of [[-.3, -1.2, '#cfc6b0', .26], [.32, -1.05, '#8a5a52', .24], [-.1, -.6, '#8796a5', .28], [.3, -.3, '#d9cfb8', .25], [-.36, .1, '#a5894f', .24]] as const) out.push(piece(new CapsuleGeometry(r, .8, 4, 12), t, [x, 1.2 + random() * .3, z], [0, random() * .7, Math.PI / 2]));
        out.push(box([1.3, .07, .8], [0, 1.86, -.9], '#8a5d38', [.1, .2, .05])); for (const [x, z] of [[-.55, -1.2], [.55, -1.2], [-.55, -.6], [.55, -.6]]) out.push(piece(pipe(.03, .66, .022, 7), '#8a5d38', [x, 2.2, z], [.1, 0, .05]));
        out.push(box([.4, 1.05, .3], [.42, 1.7, .5], '#6b4427'), piece(new CylinderGeometry(.13, .13, .02, 18), '#efe8d4', [.42, 2, .66], AHEAD), box([.7, .5, .5], [-.3, 1.3, .8], '#5e432c'), box([.72, .05, .52], [-.3, 1.4, .8], '#a98a52'), box([.5, .34, .4], [-.26, 1.74, .8], '#7d3b34'));
        out.push(piece(pipe(.2, .38, .2, 12), '#b9a06a', [.3, 1.34, 1.35]), piece(new SphereGeometry(.2, 12, 6, 0, 6.3, 0, 1.57), '#b9a06a', [.3, 1.53, 1.35])); for (let i = 0; i < 4; i++) out.push(piece(turned([[.12, 0], [.15, .06], [.14, .2], [.15, .21]], 12), '#8c8f90', [-.74, 1 + i * .02, -1.2 + i * .4], [0, 0, 1.4]));
    } else if (load === 1) for (let i = 0; i < 16; i++) out.push(piece(new SphereGeometry(.3, 12, 8), ['#b8a47c', '#a8946c', '#c4b28a'][i % 3], [(i % 3 - 1) * .42, 1.08 + Math.floor(i / 12) * .36, -1.4 + Math.floor(i / 3) % 4 * .82], [0, random() * 3, 0], [1, .62, 1.35]));
    else for (let i = 0; i < 260; i++) out.push(box([.5 + random() * .5, .04, .05], [(random() - .5) * 1.5, 1.1 + random() * 1.1 * (1 - Math.abs(i % 40 - 20) / 34), -1.5 + (i % 40) / 40 * 3.1], ['#c2a65c', '#b1934c', '#d0b76e'][i % 3], [random() - .5, random() * 6, (random() - .5) * .6]));
    return join(out);
}

/** A landau with its hood down: C-springs, lamps, two facing seats and a coachman's box. */
export function buildLandau(bare = false) {
    const out: BufferGeometry[] = [], paint = '#1f2733', line = '#a8432f';
    for (const s of [-1, 1]) {
        if (!bare) out.push(...move(wheel(.62, 14, line), s * .78, .62, -1.05), ...move(wheel(.46, 12, line), s * .7, .46, 1.2));
        out.push(strip([[-.5, .72], [-.62, 1.02], ...arc(-1.05, .62, .74, .8, 2.7), [-1.72, .8]], .2, s * .78, paint), strip([[.72, .6], ...arc(1.2, .46, .56, 2.6, .5)], .18, s * .7, paint), piece(turned([[0, -.1], [.07, -.08], [.08, .1], [.03, .16], [0, .18]], 10), BRASS, [s * .62, 1.42, .95]));
    }
    out.push(piece(slab([[.78, 1.2], [.62, .74], [.3, .58], [-.5, .58], [-.86, .74], [-1.1, 1.24], [-1.02, 1.26], [-.72, .98], [-.1, .92], [.5, .98], [.7, 1.22]], 1.24, .05), paint), piece(slab([[.6, .8], [.3, .66], [-.5, .66], [-.8, .8]], 1.28, .02), line));
    for (const [z, t] of [[-.72, 1], [.42, -1]] as const) out.push(piece(new CapsuleGeometry(.09, .95, 4, 10), HIDE, [0, 1.04, z + t * .1], ACROSS, [1, 1, 2.2]), piece(new CapsuleGeometry(.08, .95, 4, 10), HIDE, [0, 1.3, z - t * .2], ACROSS, [2.4, 1, 1]));
    for (let i = 0; i < 4; i++) out.push(piece(new CapsuleGeometry(.055, 1.15, 3, 8), i % 2 ? '#1d1b1a' : '#2b2826', [0, 1.36 + i * .06, -1.18 - i * .06], ACROSS));
    out.push(box([1, .3, .4], [0, 1.32, 1.3], paint), piece(new CapsuleGeometry(.09, .8, 3, 10), '#23262a', [0, 1.52, 1.3], ACROSS, [1, 1, 1.8]), box([.9, .04, .46], [0, .96, 1.66], '#33291f', [-.35, 0, 0]), piece(pipe(.035, 2.7, .028, 8), line, [0, .72, 3.1], AHEAD), piece(pipe(.025, 1.3, .025, 6), line, [0, .72, 2.1], ACROSS));
    return join(out);
}

/** A market stand of planks under a striped awning, heaped with fruit. Two and a half metres long, its buyers on +z. */
export function buildStall(seed: number) {
    const random = mulberry32(seed * 47 + 5), out: BufferGeometry[] = [], oak = '#7d5d3c', stripe = ['#a8483a', '#2f5d6b', '#4f6b3c'][seed % 3], fruit = ['#b5402c', '#d29a34', '#6f8f3c', '#7a2f45', '#e0b84a', '#c9622e'];
    for (const s of [-1, 1]) for (const [z, h] of [[-.55, 2.5], [.7, 2.15]]) out.push(piece(pipe(.035, h, .03, 7), oak, [s * 1.25, h / 2, z]));
    for (let i = 0; i < 12; i++) out.push(box([.217, .025, 1.6], [-1.19 + i * .217, 2.36, .12], i % 2 ? '#efe6d2' : stripe, [.27, 0, 0]), box([.217, .2, .015], [-1.19 + i * .217, 2.03, .9], i % 2 ? '#efe6d2' : stripe));
    out.push(box([2.6, .06, 1], [0, .78, .1], oak), box([2.6, .5, .05], [0, .5, .58], '#8d6a45'), box([2.6, .34, .04], [0, 1.02, -.45], oak));
    for (let i = 0; i < 5; i++) {
        const x = -1.02 + i * .51, tone = fruit[Math.floor(random() * 6)];
        out.push(box([.46, .16, .8], [x, .9, .12], '#a07c50', [.16, 0, 0]));
        for (let k = 0; k < 17; k++) out.push(piece(new SphereGeometry(.052 + random() * .016, 7, 5), tone, [x - .16 + (k % 4) * .105, .99 + random() * .05 - Math.floor(k / 4) * .02, -.18 + Math.floor(k / 4) * .16]));
    }
    for (const [x, z, t] of [[-1.5, .8, '#8f9f46'], [1.55, .7, '#b5512f'], [1.2, 1.05, '#d8c69a']] as const) { out.push(piece(new CylinderGeometry(.28, .2, .28, 14), '#9a7746', [x, .14, z])); for (let k = 0; k < 12; k++) { const a = random() * 6.3, r = Math.sqrt(random()) * .2; out.push(piece(new SphereGeometry(.07, 7, 5), t, [x + Math.cos(a) * r, .3 + random() * .06, z + Math.sin(a) * r])); } }
    return join(out);
}
