import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { piece } from '../../battle/machines';

/* Small parts for the things that witnesses work with, all in metres. */
export type V = [number, number, number];
export type Part = BufferGeometry;

export const box = (colour: string, [w, h, d]: V, at: V, turn: V = [0, 0, 0], soft = .008): Part =>
    piece(new RoundedBoxGeometry(w, h, d, 2, Math.min(soft, Math.min(w, h, d) * .3)), colour, at, turn);
/** A sheet, a line, a strip: too thin to have an edge. */
export const flat = (colour: string, [w, h, d]: V, at: V, turn: V = [0, 0, 0]): Part => piece(new BoxGeometry(w, h, d), colour, at, turn);
export const rod = (colour: string, radius: number, long: number, at: V, turn: V = [0, 0, 0], end = radius): Part => piece(new CylinderGeometry(end, radius, long, 18), colour, at, turn);
export const ball = (colour: string, [x, y, z]: V, at: V, turn: V = [0, 0, 0]): Part => piece(new SphereGeometry(1, 20, 14), colour, at, turn, [x, y, z]);
export const ring = (colour: string, radius: number, thick: number, at: V, turn: V = [0, 0, 0], arc = Math.PI * 2): Part => piece(new TorusGeometry(radius, thick, 9, 28, arc), colour, at, turn);
export const turned = (colour: string, points: [number, number][], at: V, turn: V = [0, 0, 0], size: V = [1, 1, 1]): Part => piece(new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), 28), colour, at, turn, size);
/** Moves a finished group of parts. */
export function shift(parts: Part[], [x, y, z]: V, yaw = 0): Part[] { for (const p of parts) p.rotateY(yaw).translate(x, y, z); return parts; }
const FLAT = Math.PI / 2;

/** Lines of writing on a sheet that lies on its back. */
export function written(at: V, w: number, d: number, yaw: number, rows: number, { paper = '#efe4c8', ink = '#3a3128', head = true, stamp = '' } = {}): Part[] {
    const out = [flat(paper, [w, .003, d], [0, 0, 0])];
    const gap = d * .8 / (rows + 1);
    for (let i = 0; i < rows; i++) {
        const first = head && i === 0, long = first ? w * .5 : w * (.8 - (i * 7 % 5) * .045);
        out.push(flat(ink, [long, .0015, first ? gap * .42 : gap * .17], [first ? 0 : (long - w * .8) / 2, .0024, -d * .4 + gap * (i + .6)]));
    }
    if (stamp) out.push(rod(stamp, w * .085, .002, [w * .24, .003, d * .32]), rod(paper, w * .06, .0025, [w * .24, .0031, d * .32]), flat(stamp, [w * .1, .0015, w * .02], [w * .24, .0045, d * .32], [0, .4, 0]));
    return shift(out, at, yaw);
}

export const pencil = (colour = '#c9a23c'): Part[] => [rod(colour, .004, .15, [0, .05, 0]), rod('#d9b98c', .001, .016, [0, -.033, 0], [0, 0, 0], .004), rod('#8a4438', .0042, .012, [0, .13, 0])];
export const quill = (): Part[] => [rod('#d8cfb8', .0012, .1, [0, .03, 0], [0, 0, 0], .0026), piece(new SphereGeometry(1, 14, 8), '#f1ece0', [.004, .155, 0], [0, 0, .1], [.017, .09, .003]), rod('#8d8672', .0012, .17, [.002, .14, 0], [0, 0, .1])];
export const inkwell = (at: V, glass = '#2a3d4a'): Part[] => shift([turned(glass, [[0, 0], [.03, 0], [.032, .006], [.03, .035], [.014, .044], [.014, .055], [.018, .058], [.01, .058], [0, .046]], [0, 0, 0]), rod('#10131a', .01, .002, [0, .052, 0])], at);
export const candle = (at: V): Part[] => shift([turned('#a78548', [[0, 0], [.055, 0], [.06, .012], [.052, .012], [.012, .016], [.016, .03], [.0, .03]], [0, 0, 0]), rod('#efe6cf', .011, .12, [0, .085, 0]), rod('#2a2119', .0012, .01, [0, .15, 0]), ring('#a78548', .02, .004, [.066, .014, 0], [FLAT, 0, 0])], at);
export const mug = (at: V, colour = '#dfe3df', rim = '#2f4a6b'): Part[] => shift([turned(colour, [[0, 0], [.036, 0], [.039, .006], [.039, .08], [.041, .083], [.036, .083], [.035, .06], [0, .058]], [0, 0, 0]), ring(rim, .0385, .0025, [0, .082, 0], [FLAT, 0, 0]), rod('#4a2f1c', .034, .002, [0, .068, 0]), ring(colour, .024, .005, [.043, .043, 0], [0, 0, -FLAT], Math.PI)], at);
