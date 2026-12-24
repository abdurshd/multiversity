/* Pavement café furniture, in metres. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../battle/machines';

function chair(out: BufferGeometry[], x: number, z: number, turn: number, lift = 0) {
    const cane = '#b98a50', frame = '#5a3a24', c = Math.cos(turn), s = Math.sin(turn);
    const put = (a: number, y: number, b: number): Triple => [x + c * a + s * b, y + lift, z - s * a + c * b];
    out.push(piece(new CylinderGeometry(.21, .2, .035, 18), cane, put(0, .46, 0)), piece(new TorusGeometry(.205, .016, 6, 20), frame, put(0, .46, 0), [Math.PI / 2, 0, 0]));
    for (const a of [-1, 1]) for (const b of [-1, 1]) out.push(piece(pipe(.014, .46, .014, 6), frame, put(a * .15, .23, b * .15), [b * .1, turn, 0]));
    out.push(piece(new TorusGeometry(.19, .016, 6, 18, Math.PI), frame, put(0, .74, -.2), [0, turn, 0]));
    for (const a of [-.19, .19]) out.push(piece(pipe(.015, .32, .015, 6), frame, put(a, .59, -.2)));
    for (let i = -2; i <= 2; i++) out.push(piece(new BoxGeometry(.03, .34, .012), cane, put(i * .06, .68, -.2), [0, turn, 0]));
}

function table(out: BufferGeometry[], served: boolean) {
    out.push(piece(new CylinderGeometry(.36, .36, .025, 28), '#e6e1d6', [0, .74, 0]), piece(new TorusGeometry(.36, .014, 6, 30), '#b48a4a', [0, .74, 0], [Math.PI / 2, 0, 0]), piece(pipe(.03, .72, .024, 10), '#2a2d30', [0, .37, 0]));
    for (let i = 0; i < 3; i++) out.push(piece(new BoxGeometry(.05, .03, .3), '#2a2d30', [Math.sin(i * 2.1) * .14, .03, Math.cos(i * 2.1) * .14], [0, i * 2.1, 0]));
    if (served) for (const [x, z] of [[-.14, .1], [.15, -.08]]) out.push(piece(new CylinderGeometry(.07, .06, .012, 16), '#f6f3ec', [x, .76, z]), piece(new CylinderGeometry(.036, .026, .055, 14), '#f6f3ec', [x, .79, z]), piece(new CylinderGeometry(.03, .03, .004, 12), '#3a2115', [x, .815, z]));
}

/** A round table with chairs drawn up, under a parasol if a colour is given. */
export function buildCafeTable(parasol?: string) {
    const out: BufferGeometry[] = [];
    table(out, true);
    chair(out, -.62, .1, Math.PI / 2);
    chair(out, .6, -.12, -Math.PI / 2 + .3);
    chair(out, .05, -.66, 0);
    if (parasol) {
        out.push(piece(pipe(.022, 2.5, .022, 8), '#d8d2c4', [0, 1.3, 0]), piece(new ConeGeometry(1.45, .5, 8, 1, true), parasol, [0, 2.45, 0]), piece(new CylinderGeometry(1.45, 1.42, .16, 8, 1, true), '#efe8d8', [0, 2.13, 0]), piece(new CylinderGeometry(.26, .3, .1, 16), '#5e6164', [0, .05, 0]));
    }
    return join(out);
}
export const buildParasolTable = () => buildCafeTable('#b5332a');
export const buildPlainTable = () => buildCafeTable();

/** Closed for the lockdown: chairs piled up and the table tipped against the wall. */
export function buildStackedChairs() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) { chair(out, 0, i * .03, .06 * (i % 2), i * .13); chair(out, .62, i * .03, -.1 + .05 * (i % 2), i * .13); }
    return join(out);
}
