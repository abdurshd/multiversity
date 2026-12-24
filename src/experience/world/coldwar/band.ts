/* What a ship's jazz band plays on, in metres. A horn lies along +z with its mouthpiece at the origin. */
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { box, hose } from '../helix/fit';

const BRASS = '#d8ab4a', DARK = '#17191b', AHEAD: Triple = [Math.PI / 2, 0, 0];
const bell = (r: number, long: number, at: number, y = 0) => piece(new LatheGeometry([[.012, 0], [.014, long * .5], [.026, long * .78], [r * .6, long * .94], [r, long]].map(([a, b]) => new Vector2(a, b)), 26), BRASS, [0, y, at], AHEAD);

export const buildTrumpet = () => join([
    bell(.062, .3, .2), piece(pipe(.007, .3, .007, 8), BRASS, [0, 0, .12], AHEAD), hose([[0, 0, .1], [0, -.09, .08], [0, -.1, .26], [0, -.02, .3]], .0075, BRASS, 7, 22), piece(pipe(.006, .03, .012, 10), '#e8dcb8', [0, 0, -.01], AHEAD),
    ...[0, 1, 2].flatMap(i => [piece(pipe(.013, .13, .013, 10), BRASS, [0, -.045, .15 + i * .032]), piece(pipe(.007, .03, .007, 8), '#efe6c8', [0, .035, .15 + i * .032])]),
]);
export const buildTrombone = () => join([
    bell(.105, .5, .12, .05), hose([[0, 0, 0], [0, 0, .82], [.03, -.03, .9], [.06, 0, .82], [.06, 0, .06]], .008, BRASS, 7, 60), hose([[0, .05, .14], [0, .06, -.32], [.03, .03, -.4], [.06, 0, -.3], [.06, 0, .1]], .009, BRASS, 7, 50),
]);
export const buildClarinet = () => join([
    piece(pipe(.013, .56, .015, 12), DARK, [0, -.19, .2], [.82 + Math.PI / 2, 0, 0]), piece(pipe(.016, .08, .034, 16), DARK, [0, -.4, .43], [.82 - Math.PI / 2, 0, 0]),
    ...Array.from({ length: 7 }, (_, i) => piece(new BoxGeometry(.018, .012, .02), '#c9cfd2', [0, -.09 - i * .036, .11 + i * .036], [.82, 0, 0])),
]);
/** The double bass, on its spike, leaning a little back. It faces +z. */
export function buildBass() {
    const out: BufferGeometry[] = [], wood = '#8a4a24', edge = '#5a2c14';
    for (const [y, r, s] of [[.42, .32, 1.12], [.72, .2, 1.1], [.98, .245, 1.05]] as const) out.push(piece(pipe(r, .2, r, 34), wood, [0, y, 0], AHEAD, [1, 1, s]), piece(new TorusGeometry(r, .012, 6, 36), edge, [0, y, .1], [0, 0, 0], [1, s, 1]));
    out.push(piece(box(.3, .5, .19), wood, [0, .72, 0]), piece(box(.06, .72, .04), DARK, [0, 1.2, .13], [-.03, 0, 0]), piece(box(.055, .56, .05), edge, [0, 1.5, .07]), piece(new SphereGeometry(.04, 12, 9), edge, [0, 1.82, .06]), piece(box(.13, .12, .02), '#c99a5c', [0, .56, .12]), piece(pipe(.007, .2, .007, 6), '#b9bfc0', [0, .02, 0]));
    for (const s of [-1, 1]) { out.push(piece(box(.01, .2, .01), DARK, [s * .1, .66, .104], [0, 0, s * .16])); for (const y of [1.7, 1.77]) out.push(piece(pipe(.007, .09, .012, 7), '#b9a06a', [s * .06, y, .05], [0, 0, Math.PI / 2])); }
    for (let i = 0; i < 4; i++) out.push(piece(pipe(.0022, 1.4, .0022, 4), '#dfe3e0', [-.02 + i * .0133, 1.12, .163], [-.02, 0, 0]));
    return join(out);
}
/** Bass drum, snare, one tom and two cymbals; the drummer sits at z -.62 and looks to +z. */
export function buildDrums() {
    const out: BufferGeometry[] = [piece(pipe(.29, .36, .29, 36), '#e9e4d3', [0, .3, .12], AHEAD), piece(new TorusGeometry(.29, .022, 8, 36), '#a3281e', [0, .3, .3]), piece(new TorusGeometry(.29, .022, 8, 36), '#a3281e', [0, .3, -.06])];
    out.push(piece(pipe(.18, .15, .18, 30), '#c9ced0', [-.36, .66, -.22]), piece(pipe(.182, .012, .182, 30), '#efeade', [-.36, .74, -.22]), piece(pipe(.14, .2, .14, 26), '#a3281e', [.1, .72, .06], [-.25, 0, 0]), piece(pipe(.142, .012, .142, 26), '#efeade', [.1, .825, .035], [-.25, 0, 0]));
    for (const [x, y, z, r] of [[.44, 1.06, .1, .22], [-.5, .98, .16, .19]] as const) out.push(piece(new CylinderGeometry(.03, r, .025, 30), BRASS, [x, y, z], [-.16, 0, x * .3]), piece(pipe(.01, y, .01, 7), '#b9bfc0', [x, y / 2, z]));
    out.push(piece(pipe(.17, .06, .17, 24), DARK, [0, .46, -.62]), piece(pipe(.02, .46, .02, 8), '#b9bfc0', [0, .23, -.62]), piece(pipe(.012, .6, .012, 7), '#b9bfc0', [-.36, .3, -.22]));
    return join(out);
}
