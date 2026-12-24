/* Along the road to the Ourcq in September 1914, in metres. */
import { BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, Vector2 } from 'three';
import { join, piece, pipe, type Triple } from '../battle/machines';
import { dice } from './track';

const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

/** Sheaves of cut wheat, stood together to dry. */
export function buildStook() {
    const random = dice(12), out: BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, s = Math.sin(a), c = Math.cos(a), tint = ['#b79a5a', '#a88b4e', '#c4a868'][i % 3]; out.push(piece(new CylinderGeometry(.09, .22, 1.1, 8), tint, [s * .3, .52, c * .3], [-c * .28, 0, s * .28]), piece(new ConeGeometry(.2, .42, 8, 1, true), '#d0b572', [s * .15, 1.2, c * .15], [Math.PI - c * .2, random() * 3, s * .2])); }
    return join(out);
}
/** A kilometre stone. */
export const buildMilestone = () => join([box([.42, .62, .3], [0, .3, 0], '#d9d5c8'), piece(new CylinderGeometry(.21, .21, .3, 16, 1, false, -Math.PI / 2, Math.PI), '#a8473a', [0, .61, 0], [Math.PI / 2, Math.PI, Math.PI]), box([.24, .05, .01], [0, .42, -.156], '#2b2b2b'), box([.16, .05, .01], [0, .3, -.156], '#2b2b2b')]);
/** Telegraph pole with two arms and white insulators. */
export const buildTelegraph = () => join([piece(pipe(.11, 7.4, .08, 9), '#4f3f31', [0, 3.6, 0]), ...[6.7, 6.2].flatMap(y => [box([1.5, .08, .09], [0, y, 0], '#46382c'), ...[-.65, -.35, .35, .65].map(x => piece(pipe(.035, .12, .025, 7), '#dfe3e0', [x, y + .1, 0]))])]);

/** A poplar brought down across half the road, with the leaves still on it. */
export function buildFallen() {
    const random = dice(6), out: BufferGeometry[] = [piece(pipe(.3, 8.5, .13, 12), '#5d5145', [-3.2, .42, .2], [0, .12, Math.PI / 2 + .05]), piece(new SphereGeometry(.8, 9, 7), '#4a3b2d', [-7.4, .4, .7], [0, 0, 0], [.5, 1, 1])];
    for (let i = 0; i < 26; i++) { const x = .6 - random() * 4.2, a = random() * 6.28, l = .8 + random() * 1.1; out.push(piece(pipe(.03, l, .012, 5), '#5d5145', [x, .5 + Math.sin(a) * l * .3 + .1, .2 + Math.cos(a) * l * .4], [Math.PI / 2 - a, 0, .5])); for (let k = 0; k < 3; k++) out.push(piece(new SphereGeometry(.2 + random() * .22, 6, 5), ['#3f4b2c', '#4c5a33', '#59683b'][k], [x + (random() - .3) * .7, Math.max(.16, .5 + Math.sin(a) * l * .55 + random() * .3), .2 + Math.cos(a) * l * (.6 + random() * .3)], [random() * 3, random() * 3, 0], [1.3, .55, 1])); }
    return join(out);
}
/** Half a road barrier: a farm cart pole on trestles, with a white cloth and a lantern hook. */
export const buildBarrier = () => join([
    piece(pipe(.07, 3.1, .055, 9), '#7c6446', [0, 1, 0], [0, 0, Math.PI / 2]), ...[-1.2, 1.2].flatMap(x => [piece(pipe(.045, 1.25, .045, 7), '#5e4a34', [x, .55, .26], [-.42, 0, 0]), piece(pipe(.045, 1.25, .045, 7), '#5e4a34', [x, .55, -.26], [.42, 0, 0])]),
    ...[-.9, -.1, .7].map(x => piece(pipe(.076, .34, .072, 9), '#e6e2d6', [x, 1, 0], [0, 0, Math.PI / 2])), box([.02, .3, .02], [1.35, 1.2, 0], '#33302c'), box([.2, .26, .2], [1.35, 1.12, .12], '#3b3a36'), box([.62, .34, .02], [-.1, .74, -.08], '#e6e2d6', [.1, 0, 0]),
]);
/** The flame of a storm lantern, or of a cab's lamp. */
export const buildFlame = () => join([piece(new SphereGeometry(.09, 10, 8), '#ffce86')]);
export const buildTail = () => join([piece(new SphereGeometry(.055, 8, 6), '#ff3a24')]);
export const buildLantern = () => join([box([.03, 1.7, .03], [0, .85, 0], '#3a3631'), box([.2, .03, .2], [0, 1.55, .12], '#3a3631'), box([.2, .03, .2], [0, 1.83, .12], '#3a3631'), ...[[-.09, .03], [.09, .03], [-.09, .21], [.09, .21]].map(([x, z]) => box([.015, .28, .015], [x, 1.69, z], '#3a3631'))]);
/** Kit bags and rifles on the running board and the roof. */
export const buildKit = () => join([
    ...[[-.4, -1.5, .3], [.15, -1.7, 1.2], [.42, -1.1, 2]].map(([x, z, a]) => box([.42, .24, .34], [x, 2.43, z], '#4a4b3c', [0, a, 0])), ...[-.25, -.15].map(x => piece(pipe(.022, 1.25, .016, 6), '#4b3524', [x, 2.36, -.6], [Math.PI / 2, 0, .06])),
    piece(pipe(.07, .5, .07, 9), '#6b6f7a', [-.05, 2.46, -1.15], [0, .4, Math.PI / 2]),
    // the leather hood seen from behind: ribs under it, a brass rail, the frame of the little window, the number
    ...[-.62, -.36, .36, .62].flatMap(x => [box([.045, .4, .03], [x, 1.71, -2.345], '#6a625a'), box([.045, .42, .03], [x, 2.07, -2.2], '#6a625a', [.61, 0, 0])]), box([1.56, .04, .05], [0, 1.5, -2.35], '#c79a4a'), box([1.5, .03, .04], [0, 1.91, -2.34], '#7a7067'), box([.62, .035, .03], [0, 1.88, -2.36], '#c79a4a'), box([.62, .035, .03], [0, 1.58, -2.36], '#c79a4a'), box([.44, .13, .02], [.02, .98, -2.38], '#e6dfcd'),
    ...[-1, 1].flatMap(s => [box([.035, .32, .03], [s * .3, 1.73, -2.36], '#c79a4a'), box([.13, .2, .13], [s * .86, 1.72, -.42], '#c79a4a'), box([.17, .03, .17], [s * .86, 1.84, -.42], '#8f6d31')]),
]);

/** The church of a village north-east of Paris: a plain nave and a square tower with a slate spire. */
export function buildChurch() {
    const stone = '#b9b2a2', slate = '#444b54', trim = '#a39b8a', out: BufferGeometry[] = [];
    out.push(box([8, 7, 17], [0, 3.5, -11], stone), box([8.3, .8, 17.3], [0, .4, -11], '#7d766a'));
    out.push(piece(new ExtrudeGeometry(new Shape([new Vector2(-4.5, 0), new Vector2(4.5, 0), new Vector2(0, 5)]), { depth: 17.6, bevelEnabled: false }), slate, [0, 6.9, -19.8]));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -5 - i * 4; out.push(box([.8, 5.4, .8], [s * 4.3, 2.7, z], trim), box([.08, 3, 1.1], [s * 4.02, 3.9, z - 2], '#26303a'), piece(new CylinderGeometry(.55, .55, .08, 16), '#26303a', [s * 4.02, 5.4, z - 2], [0, 0, Math.PI / 2])); }
    out.push(box([5, 15, 5], [0, 7.5, 0], stone)); for (const y of [5, 10, 14.9]) out.push(box([5.4, .3, 5.4], [0, y, 0], trim));
    for (const x of [-1, 1]) for (const z of [-1, 1]) out.push(box([.9, 10, .9], [x * 2.4, 5, z * 2.4], trim));
    out.push(box([2, 3.3, .2], [0, 1.65, 2.52], '#3b2c20'), box([2.6, .3, .6], [0, 3.5, 2.6], trim), piece(new CylinderGeometry(.62, .62, .1, 20), '#d8d2c0', [0, 11, 2.54], [Math.PI / 2, 0, 0]));
    for (let a = 0; a < 4; a++) for (const x of [-.9, .9]) { const c = Math.cos(a * Math.PI / 2), n = Math.sin(a * Math.PI / 2); out.push(box([.9, 2.2, .1], [x * c + 2.52 * n, 13, 2.52 * c - x * n], '#26221d', [0, a * Math.PI / 2, 0])); }
    out.push(piece(new ConeGeometry(3.7, 11, 4), slate, [0, 20.5, 0], [0, Math.PI / 4, 0]), box([.1, 1.6, .1], [0, 26.6, 0], '#3c3b37'), box([.8, .1, .1], [0, 26.8, 0], '#3c3b37'));
    return join(out);
}
