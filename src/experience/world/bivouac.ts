/* What soldiers and settlers leave on the ground around them, in metres. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, IcosahedronGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../battle/machines';

/** A cooking fire in a ring of stones with a kettle over it. */
export function buildFire() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; out.push(piece(new IcosahedronGeometry(.1 + i % 3 * .02, 1), i % 2 ? '#6f6a62' : '#7f7a70', [Math.cos(a) * .42, .05, Math.sin(a) * .42], [i, i * 2, 0], [1, .7, 1])); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05; out.push(piece(pipe(.035, .62, .03, 7), i % 2 ? '#3a2a20' : '#2a201a', [Math.cos(a) * .1, .12, Math.sin(a) * .1], [Math.cos(a) * 1.15, a, Math.sin(a) * 1.15])); }
    for (let i = 0; i < 5; i++) out.push(piece(new ConeGeometry(.07, .3 + i % 3 * .1, 6), i % 2 ? '#ffb04a' : '#ff7a26', [Math.cos(i * 1.3) * .1, .28, Math.sin(i * 1.3) * .1], [.1 * (i % 3 - 1), i, .1]));
    for (const s of [-1, 1]) out.push(piece(pipe(.022, 1.05, .02, 6), '#4d3b2b', [s * .6, .52, 0], [0, 0, s * -.06]));
    out.push(piece(pipe(.018, 1.3, .018, 6), '#3d2f24', [0, 1.02, 0], [0, 0, Math.PI / 2]), piece(new CylinderGeometry(.12, .1, .18, 14), '#22242a', [0, .7, 0]), piece(pipe(.006, .24, .006, 5), '#22242a', [0, .9, 0]));
    return join(out);
}

/** Two stacked boxes, a small barrel and a folded blanket. */
export function buildCrate() {
    const out: BufferGeometry[] = [], wood = '#8a6a45', dark = '#5e462e';
    for (const [x, y, z, turn, w] of [[0, 0, 0, 0, .9], [.06, .46, .02, .22, .78]]) {
        out.push(piece(new BoxGeometry(w, .44, .56), wood, [x, y + .23, z], [0, turn, 0]));
        for (const s of [-1, 1]) {
            out.push(piece(new BoxGeometry(.07, .46, .6), dark, [x + Math.cos(turn) * s * w * .42, y + .23, z - Math.sin(turn) * s * w * .42], [0, turn, 0]));
            out.push(piece(new BoxGeometry(w + .02, .05, .59), dark, [x, y + .23 + s * .19, z], [0, turn, 0]));
        }
    }
    out.push(piece(new CylinderGeometry(.2, .2, .62, 18), '#7a5a3a', [.86, .31, .06]));
    for (const y of [.1, .31, .52]) out.push(piece(new CylinderGeometry(.212, .212, .035, 18), '#3a3c40', [.86, y, .06]));
    out.push(piece(new BoxGeometry(.5, .12, .36), '#7d7a68', [-.02, .96, 0], [0, .3, 0]), piece(new BoxGeometry(.52, .035, .1), '#9a3d34', [-.02, .97, 0], [0, .3, 0]));
    return join(out);
}
