/* Canvas shelters of a nineteenth-century army, in metres, the opening facing +z. */
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { join, piece, pipe, type Triple } from '../battle/machines';

const rope = (from: Triple, to: Triple) => {
    const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2], long = Math.hypot(dx, dy, dz);
    const line = pipe(.012, long, .012, 4).rotateX(Math.PI / 2).lookAt(new Vector3(dx, dy, dz));
    return piece(line, '#8d7c5c', [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]);
};
const peg = (x: number, z: number) => piece(pipe(.025, .22, .02, 5), '#5b432c', [x, .08, z]);
const cloth = (points: Triple[], faces: number[][], colour: string) => {
    const shape = new BufferGeometry();
    shape.setAttribute('position', new BufferAttribute(new Float32Array(faces.flatMap(face => face.flatMap(i => points[i]))), 3));
    shape.computeVertexNormals();
    return piece(shape, colour);
};

/** The round Sibley tent: a cone over a low wall, held by one pole, its stove pipe through the top. */
export function buildSibley(canvas = '#e9e1cd') {
    const out: BufferGeometry[] = [], gores = 18, wide = 2.75, wall = .55, tall = 3.7;
    const ring = (r: number, y: number, sag = 0) => Array.from({ length: gores * 2 }, (_, i): Triple => {
        const a = Math.PI / 2 + i / (gores * 2) * Math.PI * 2, dip = i % 2 ? sag : 0;
        return [Math.cos(a) * (r - dip), y, Math.sin(a) * (r - dip)];
    });
    const rows = [ring(wide + .06, 0, .05), ring(wide, wall, .04), ring(wide * .62, 1.55, .1), ring(wide * .3, 2.6, .05), ring(.12, tall)];
    const count = gores * 2;
    for (let r = 0; r + 1 < rows.length; r++) {
        const faces: number[][] = [];
        for (let i = 0; i < count; i++) {
            // the door: the seam at the front is left open and folded back
            if (r < 2 && (i === 0 || i === count - 1)) continue;
            const n = (i + 1) % count;
            faces.push([i, count + i, n], [n, count + i, count + n]);
        }
        out.push(cloth([...rows[r], ...rows[r + 1]], faces, canvas));
    }
    out.push(piece(pipe(.05, tall + .5, .04, 8), '#6d4d30', [0, (tall + .5) / 2, 0]), piece(pipe(.16, .3, .13, 10), '#b9ac8f', [0, tall, 0]));
    for (const side of [-1, 1]) out.push(cloth([[side * .1, 1.5, 1.74], [side * .55, .02, 2.72], [side * 1.15, .02, 2.98], [side * .72, 1.0, 2.5]], [[0, 1, 2], [0, 2, 3]], '#d8cfb8'));
    for (let i = 0; i < 9; i++) {
        const a = Math.PI / 2 + (i + .5) / 9 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        out.push(rope([c * wide, wall, s * wide], [c * 3.7, .04, s * 3.7]), peg(c * 3.7, s * 3.7));
    }
    return join(out);
}

/** The wedge tent that four men shared: one sheet over a ridge pole. */
export function buildWedge(canvas = '#e4dbc4') {
    const out: BufferGeometry[] = [], half = 1.1, deep = 1.25, tall = 2.05, steps = 6;
    for (const side of [-1, 1]) for (let i = 0; i < steps; i++) {
        const at = (z: number, t: number): Triple => {
            const sag = Math.sin(t * Math.PI) * .07 * (1 - Math.abs(z / deep) * .6);
            return [side * (half * (1 - t) - sag), tall * t - Math.sin((z / deep + 1) * Math.PI / 2) * .05 * t, z];
        };
        const a = -deep + i / steps * deep * 2, b = -deep + (i + 1) / steps * deep * 2;
        for (let k = 0; k < 4; k++) out.push(cloth([at(a, k / 4), at(b, k / 4), at(b, (k + 1) / 4), at(a, (k + 1) / 4)], side > 0 ? [[0, 3, 1], [1, 3, 2]] : [[0, 1, 3], [1, 2, 3]], canvas));
        out.push(peg(side * (half + .06), a + .2));
    }
    out.push(cloth([[-half, 0, -deep], [half, 0, -deep], [0, tall, -deep]], [[0, 2, 1]], '#cfc5ac'));
    for (const side of [-1, 1]) out.push(cloth([[side * half, 0, deep], [side * .42, .02, deep + .22], [0, tall, deep]], [[0, 1, 2]], '#d6ccb4'));
    out.push(piece(pipe(.035, deep * 2 + .3, .035, 6), '#6d4d30', [0, tall, 0], [Math.PI / 2, 0, 0]));
    for (const z of [-deep, deep]) out.push(piece(pipe(.035, tall, .035, 6), '#6d4d30', [0, tall / 2, z]), rope([0, tall, z], [0, .04, z * 2.1]), peg(0, z * 2.1));
    return join(out);
}

/** Three stacked muskets, as they stood down every company street. */
export function buildStack() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2, tilt = .24, c = Math.cos(a), s = Math.sin(a);
        out.push(piece(pipe(.02, 1.5, .014, 6), '#5a5d60', [c * .2, .84, s * .2], [s * -tilt, 0, c * tilt]), piece(pipe(.045, .62, .03, 6), '#5d3a22', [c * .33, .32, s * .33], [s * -tilt, 0, c * tilt]));
    }
    return join(out);
}
