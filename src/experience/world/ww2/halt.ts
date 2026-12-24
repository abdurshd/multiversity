/* The railway halt at El Alamein in metres: one whitewashed storey on a stone platform, front to +z. */
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { line } from './army';

const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

export function buildHalt() {
    const out: BufferGeometry[] = [], white = '#e9e0cb', dado = '#a57b52', wood = '#4d6a66', shade = '#3a332b', stone = '#b7a482';
    out.push(box(stone, [17, .5, 7.4], [0, .25, .6]), box('#cbb994', [17.2, .1, 7.6], [0, .5, .6]));
    for (let i = 0; i < 12; i++) out.push(box('#9d8a69', [.03, .46, 7.42], [-7.7 + i * 1.4, .23, .61]));
    out.push(box(white, [11, 3.7, 3.9], [0, 2.4, -.6]), box(dado, [11.06, .75, 3.96], [0, .92, -.6]), box(white, [11.5, .5, 4.4], [0, 4.4, -.6]), box('#d8ccb1', [11.7, .12, 4.6], [0, 4.7, -.6]));
    for (let i = 0; i < 9; i++) out.push(box(white, [.5, .34, .2], [-5.2 + i * 1.3, 4.92, 1.5]));
    // door and shuttered windows, each under a shallow arch
    for (const [x, w, tall, sill] of [[0, 1.2, 2.5, .55], [-3.6, 1.05, 1.5, 1.5], [-1.9, 1.05, 1.5, 1.5], [1.9, 1.05, 1.5, 1.5], [3.6, 1.05, 1.5, 1.5]] as const) {
        out.push(box(shade, [w, tall, .1], [x, sill + tall / 2, 1.34]), piece(new CylinderGeometry(w / 2, w / 2, .1, 18, 1, false, 0, Math.PI), shade, [x, sill + tall, 1.34], [Math.PI / 2, Math.PI / 2, 0], [1, 1, .55]));
        out.push(box('#cdbf9f', [w + .5, .12, .2], [x, sill - .04, 1.42]));
        for (const s of [-1, 1]) {
            const door = tall > 2;
            out.push(box(wood, [w * .5, tall, .06], [x + s * (door ? w * .28 : w * .78), sill + tall / 2, 1.42], [0, s * (door ? .25 : .12), 0]));
            for (let i = 0; i < Math.round(tall / .16); i++) out.push(box('#3f5955', [w * .42, .03, .08], [x + s * (door ? w * .28 : w * .78), sill + .1 + i * .16, 1.44], [0, s * (door ? .25 : .12), 0]));
        }
    }
    // the awning over the platform on turned posts
    for (let i = 0; i < 5; i++) out.push(piece(pipe(.075, 2.75, .06, 10), wood, [-5 + i * 2.5, 1.9, 3.8]), box(wood, [.08, .08, 2.5], [-5 + i * 2.5, 3.42, 2.6], [.12, 0, 0]), line([-5 + i * 2.5, 2.7, 3.8], [-5 + i * 2.5, 3.28, 3.2], .035, wood));
    for (let i = 0; i < 28; i++) out.push(box(i % 2 ? '#8b7659' : '#7d694e', [.4, .04, 2.9], [-5.6 + i * .415, 3.5, 2.65], [.12, 0, 0]));
    out.push(box(wood, [11.4, .16, .08], [0, 3.28, 4.02]));
    // benches, scales, sacks and the bell
    for (const x of [-3.7, 3.7]) { out.push(box('#6b5138', [1.9, .06, .42], [x, 1.0, 1.95]), box('#6b5138', [1.9, .4, .05], [x, 1.32, 1.72], [-.12, 0, 0])); for (const s of [-1, 1]) out.push(box('#4a3827', [.07, .46, .4], [x + s * .8, .77, 1.95])); }
    for (let i = 0; i < 5; i++) out.push(piece(new CylinderGeometry(.24, .28, .62, 10), i % 2 ? '#b59f74' : '#a38e67', [5.8 + (i % 3) * .5, .84 + (i > 2 ? .5 : 0), 1.2 + (i % 2) * .3], [i > 2 ? 1.4 : .06, i, 0]));
    // the name board, its letters too weathered to read
    for (const s of [-1, 1]) out.push(box('#5c4a37', [.12, 2.6, .12], [-7.3 + s * 1.2, 1.8, 3.2]));
    out.push(box('#e6dcc2', [2.7, .8, .07], [-7.3, 2.8, 3.2]), box('#2c3a3c', [2.74, .06, .08], [-7.3, 3.2, 3.2]), box('#2c3a3c', [2.74, .06, .08], [-7.3, 2.4, 3.2]));
    for (let i = 0; i < 9; i++) if (i !== 2) out.push(box('#33413f', [.13, .34, .02], [-8.4 + i * .27, 2.84, 3.245]), box('#33413f', [.17, .05, .02], [-8.4 + i * .27, 2.72 + (i % 3) * .12, 3.247]));
    // water tower
    for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) out.push(box('#5b4a39', [.2, 5, .2], [9.6 + x, 2.5, -1 + z]));
    for (const y of [1.6, 3.4]) for (const s of [-1, 1]) out.push(line([8.7, y - .8, -1 + s * .9], [10.5, y + .8, -1 + s * .9], .05, '#5b4a39'), line([9.6 + s * .9, y - .8, -1.9], [9.6 + s * .9, y + .8, -.1], .05, '#5b4a39'));
    out.push(box('#6b5844', [2.6, .16, 2.6], [9.6, 5.05, -1]), piece(new CylinderGeometry(1.35, 1.35, 1.9, 24), '#8d6d4a', [9.6, 6.1, -1]), piece(new CylinderGeometry(.1, 1.5, .5, 24), '#6f5a44', [9.6, 7.3, -1]));
    for (const y of [5.4, 6.1, 6.8]) out.push(piece(new CylinderGeometry(1.375, 1.375, .07, 24), '#45403a', [9.6, y, -1]));
    out.push(piece(pipe(.09, 2.2, .09, 10), '#45403a', [9.6, 4.9, .9], [Math.PI / 2 - .3, 0, 0]));
    return join(out);
}
