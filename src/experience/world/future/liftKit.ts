/* The last car of the orbital lift, in metres: a round cabin eighteen metres across that has become a village, with the hold and the motors under and over it. The floor is at height nought, the cable runs through the middle. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab } from '../../battle/machines';
import { mulberry32 } from '../parts';
import { block } from './seaGate';

const R = 9, SIDES = 24, WIDE = 2 * R * Math.tan(Math.PI / SIDES);
const CLOTH = ['#b4532f', '#e0a53a', '#2f6b86', '#d8cdb4', '#7a2f3a', '#4f8a5c', '#c98a94', '#5a5f8a'];
/** A box on the ring: `out` metres from the middle, `side` along the wall. */
const ring = (a: number, out: number, side: number, y: number, w: number, h: number, d: number, colour: string, lean = 0) => piece(new BoxGeometry(w, h, d), colour, [Math.sin(a) * out + Math.cos(a) * side, y, Math.cos(a) * out - Math.sin(a) * side], [lean, a, 0]);
const isWindow = (i: number) => i % 2 === 0;

export function buildCabin() {
    const out: BufferGeometry[] = [], random = mulberry32(2111);
    for (let i = 0; i < SIDES; i++) {
        const a = i / SIDES * Math.PI * 2;
        if (isWindow(i)) {
            out.push(ring(a, R, 0, .5, WIDE, 1, .22, '#c9ccc6'), ring(a, R - .16, 0, 1.04, WIDE, .1, .5, '#8d8576'), ring(a, R, 0, 4.4, WIDE, 1.7, .22, '#c9ccc6'));
            for (const s of [-1, 1]) out.push(ring(a, R - .02, s * (WIDE / 2 - .12), 2.3, .24, 2.6, .34, '#a9aea8'));
            out.push(ring(a, R - .02, 0, 3.5, WIDE, .14, .34, '#a9aea8'), ring(a, R + .02, 0, 2.28, .07, 2.4, .1, '#8d948f'));
        } else {
            out.push(ring(a, R, 0, 2.6, WIDE, 5.3, .22, '#d3d5ce'), ring(a, R - .16, 0, .35, WIDE - .3, .5, .12, '#9aa09a'));
            for (const y of [1.2, 3.6]) out.push(ring(a, R - .13, 0, y, WIDE - .1, .05, .06, '#8d948f'));
            for (const s of [-.6, .6]) out.push(ring(a, R - .13, s, 2.4, .05, 2.3, .06, '#a9aea8'));
        }
        // a rib from the floor to the ring of the ceiling
        const b = a + Math.PI / SIDES;
        out.push(ring(b, R - .1, 0, 2.6, .16, 5.3, .5, '#8d948f'), ring(b, 5.2, 0, 5.05, .14, .24, 7.4, '#8d948f'));
    }
    out.push(piece(new CylinderGeometry(R + .1, R + .1, .3, 48), '#5d6260', [0, -.16, 0]), piece(new CylinderGeometry(R + .1, R + .1, .16, 48), '#b9bdb6', [0, 5.3, 0]));
    // floor plates, worn bright where people walk
    for (let k = 0; k < 3; k++) out.push(piece(new TorusGeometry(2.6 + k * 2.3, .025, 4, 60), '#3f4442', [0, .005, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 12; i++) out.push(ring((i + .5) / 12 * Math.PI * 2, 5.2, 0, .004, .04, .02, 7, '#3f4442'));
    // rugs that came from somewhere
    for (const [x, z, w, d, turn, c] of [[-4.2, 3.9, 2.6, 1.8, .7, 0], [3.4, -1.6, 2, 1.4, 1.4, 2], [-5.3, -3.2, 2.5, 1.7, 2.2, 4], [.3, 6.6, 2.4, 1.2, .05, 6]] as const) {
        out.push(block(w, .03, d, CLOTH[c], [x, .015, z], [0, turn, 0])); for (let i = 0; i < 3; i++) out.push(block(w * (.86 - i * .24), .034, d * (.84 - i * .26), CLOTH[(c + 1 + i * 2) % 8], [x, .018 + i * .002, z], [0, turn, 0]));
    }
    // the shaft: eight posts, a skirt, a rail to hold; the cable itself hangs free in it
    for (let i = 0; i < 8; i++) out.push(ring(i / 8 * Math.PI * 2, 1.15, 0, 2.6, .12, 5.3, .16, '#59615f'));
    for (const [y, r, t] of [[.95, 1.24, .045], [2.7, 1.18, .035], [4.3, 1.18, .035]]) out.push(piece(new TorusGeometry(r, t, 8, 36), y < 1 ? '#c08a34' : '#7f8784', [0, y, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 8; i++) if (i !== 0) out.push(ring((i + .5) / 8 * Math.PI * 2, 1.1, 0, .42, .84, .8, .06, '#717a77'));
    // drawings by children, a map of the stars, coats on hooks
    for (let i = 1; i < SIDES; i += 2) { const a = i / SIDES * Math.PI * 2; for (let k = 0; k < 3; k++) if (random() < .72) out.push(ring(a, R - .19, -.7 + k * .7, 1.7 + random() * .8, .34 + random() * .16, .28 + random() * .16, .02, ['#f3eddc', '#e9d9b0', '#cfe0e4', '#f0d6cc'][Math.floor(random() * 4)]), ring(a, R - .205, -.7 + k * .7, 1.74 + random() * .7, .14, .12, .02, CLOTH[Math.floor(random() * 8)])); }
    return join(out);
}

/** Hold, motors, wings and hatches: what one sees from outside. */
export function buildHull() {
    const out: BufferGeometry[] = [], n = 40;
    const drum = (r: number, h: number, y: number, c: string, top = r) => out.push(piece(new CylinderGeometry(top, r, h, n), c, [0, y, 0]));
    drum(9.5, .5, 5.7, '#b9bdb6'); drum(8.4, 2.6, 7.2, '#cfd1ca'); drum(8.4, .6, 8.8, '#8d948f', 6.6); drum(4.2, 2.8, 10.4, '#a2a8a3', 2.6); drum(2.1, 3, 13.2, '#6f7774', 1.5);
    drum(9.5, .5, -.6, '#b9bdb6'); drum(7.6, 3.6, -2.7, '#c4c7c0', 8.6); drum(5.2, 1.6, -5.3, '#8d948f', 7.4); drum(2.8, 1.4, -6.7, '#59615f', 4.6);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; out.push(ring(a, 8.5, 0, 7.2, .3, 2.6, .3, '#8d948f'), ring(a, 8.4, 0, -2.6, .34, 3.6, .5, '#8d948f'), ring(a + .26, 8.2, 0, -2.6, 1.5, 1.7, .5, i % 3 ? '#a9aea8' : '#a8702c')); }
    // the wheels that hold the cable, above
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; out.push(piece(pipe(1, .5, 1, 20), '#3b4346', [Math.sin(a) * 1.15, 15.6, Math.cos(a) * 1.15], [0, a, Math.PI / 2]), ring(a, 1.9, 0, 15.2, .4, 2.6, 1.4, '#a8702c')); }
    // four wings of solar cloth on booms, and radiators between them
    for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2 + .62;
        out.push(ring(a, 16, 0, 7.3, .3, .3, 15, '#8d948f'));
        for (let k = 0; k < 4; k++) { out.push(ring(a, 12.6 + k * 3.4, 0, 7.4, 9.4, .08, 3.1, k === 2 && i === 1 ? '#2a2623' : '#233a5e', .1)); for (let j = -2; j <= 2; j++) out.push(ring(a, 12.6 + k * 3.4, j * 1.9, 7.46, .06, .06, 3.1, '#93a0a8', .1)); out.push(ring(a, 11 + k * 3.4, 0, 7.44, 9.4, .08, .08, '#93a0a8')); }
        out.push(ring(a + .78, 10.6, 0, -2.6, .12, 3, 4, '#e4e6e0'));
    }
    out.push(piece(new SphereGeometry(1.3, 20, 8, 0, 7, 0, 1.2), '#e4e6e0', [6.4, 9.6, 3], [2.4, .4, 0]), block(.1, 1.6, .1, '#8d948f', [6.4, 9.2, 3]));
    return join(out);
}
/** Lit cabins of the upper deck, lamps for whoever comes to dock. */
export function buildHullLights() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 30; i++) if (i % 4 !== 1) out.push(ring(i / 30 * Math.PI * 2, 8.42, 0, 7.3, .9, .8, .08, i % 3 ? '#ffce8f' : '#ffe2b8'));
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .62; out.push(piece(new SphereGeometry(.22, 8, 6), i % 2 ? '#ff4a34' : '#7fe0a0', [Math.sin(a) * 24.4, 7.4, Math.cos(a) * 24.4])); }
    for (let i = 0; i < 8; i++) out.push(ring(i / 8 * Math.PI * 2, 5.4, 0, -4.7, .5, .16, .1, '#cfe4f2'));
    return join(out);
}
/** The small service car that hangs under the hold. Its top is the origin. */
export function buildServiceCar() {
    const out: BufferGeometry[] = [piece(new CylinderGeometry(1.6, 1.9, .6, 20), '#8d948f', [0, -.3, 0]), piece(new CylinderGeometry(1.9, 1.9, 2.8, 20), '#d3d5ce', [0, -2, 0]), piece(new CylinderGeometry(1.9, 1.1, 1, 20), '#a8702c', [0, -3.9, 0])];
    for (let i = 0; i < 6; i++) out.push(ring(i / 6 * Math.PI * 2 + .5, 1.9, 0, -2, .12, 2.8, .2, '#8d948f'));
    return join(out);
}
export const buildServiceLight = () => join([...Array.from({ length: 6 }, (_, i) => ring(i / 6 * Math.PI * 2, 1.9, 0, -1.8, .8, .7, .08, '#ffd79a')), piece(new SphereGeometry(.24, 8, 6), '#ff5a3c', [0, -4.5, 0])]);

/** Two beds, one over the other, with quilts, a curtain and somebody's shoes. Head at -x, wall behind at -z. */
export function buildBunk() {
    const out: BufferGeometry[] = [];
    for (const x of [-1.02, 1.02]) for (const z of [-.42, .42]) out.push(block(.06, 2.5, .06, '#7f8784', [x, 1.25, z]));
    for (const [k, y] of [.42, 1.66].entries()) {
        out.push(block(2.06, .08, .86, '#59615f', [0, y, 0]), piece(new BoxGeometry(1.96, .14, .8), '#d8cdb4', [0, y + .1, 0]), piece(new BoxGeometry(.4, .12, .56), '#eee8da', [-.74, y + .22, 0]), block(2.06, .24, .03, '#9aa09a', [0, y + .16, .43]));
        for (let i = 0; i < 6; i++) out.push(block(.24, .03, .84, CLOTH[(i * 3 + k) % 8], [-.3 + i * .24, y + .185, .01]));
    }
    out.push(block(.03, .8, .7, CLOTH[4], [1.04, 2.1, 0]), block(.12, .1, .26, '#3a2a22', [.5, .05, .62]), block(.12, .1, .26, '#3a2a22', [.68, .05, .6], [0, .2, 0]), block(.7, .3, .5, '#8a6d4c', [-.5, .15, 0]));
    return join(out);
}

/** The seed lockers: forty drawers with a card on each. `open` leaves them empty. Facing +z. */
export function buildLockers(open: boolean) {
    const out: BufferGeometry[] = [block(4, 2.7, .7, '#7a8f7c', [0, 1.35, 0]), block(4.12, .1, .8, '#59615f', [0, 2.74, 0])];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
        const x = -1.68 + c * .56, y = .3 + r * .42, pulled = open && (r * 7 + c * 3) % 5 !== 0;
        if (pulled) out.push(block(.5, .36, .03, '#23302a', [x, y, .35]));
        else out.push(block(.5, .36, .06, '#93a893', [x, y, .37]), block(.3, .12, .02, '#f3eddc', [x, y + .06, .41]), block(.16, .03, .05, '#c9a23e', [x, y - .07, .42]));
    }
    if (open) for (const [x, z, turn] of [[-1.2, 1.1, .3], [-.5, 1.5, -.4], [1, 1.2, .9]] as const) out.push(block(.5, .3, .6, '#93a893', [x, .16, z], [0, turn, 0]), block(.44, .06, .54, '#c9a76a', [x, .3, z], [0, turn, 0]));
    // a spray of millet painted over the top, and jars on it
    for (let i = 0; i < 9; i++) out.push(piece(pipe(.12, .34, .12, 12), i % 2 ? '#c9a76a' : '#a9b8a0', [-1.7 + i * .42, 2.96, .05]), piece(pipe(.125, .05, .125, 12), '#59615f', [-1.7 + i * .42, 3.15, .05]));
    return join(out);
}

/** Where the car's soup is cooked. Faces +z. */
export function buildGalley() {
    const out: BufferGeometry[] = [block(2.6, .84, .8, '#8a9490', [0, .42, 0]), block(2.7, .06, .9, '#c9ccc6', [0, .87, 0]), block(2.6, 1.2, .1, '#a9aea8', [0, 1.6, -.42]), block(2.6, .05, .34, '#8a6d4c', [0, 1.9, -.26])];
    for (let i = 0; i < 4; i++) out.push(block(.58, .6, .03, '#717a77', [-.95 + i * .63, .42, .41]), block(.2, .03, .04, '#c9a23e', [-.95 + i * .63, .66, .44]));
    out.push(piece(pipe(.3, .36, .31, 22), '#6d767a', [-.72, 1.08, -.05]), piece(new TorusGeometry(.31, .02, 6, 24), '#c9ccc6', [-.72, 1.27, -.05], [Math.PI / 2, 0, 0]), piece(pipe(.28, .02, .28, 20), '#a8552c', [-.72, 1.22, -.05]), piece(pipe(.015, .5, .015, 6), '#8a6d4c', [-.6, 1.4, -.1], [.2, 0, -.5]));
    for (let i = 0; i < 6; i++) out.push(piece(new SphereGeometry(.13, 14, 6, 0, 7, 1.6, 1.4), CLOTH[i % 8], [.72, 1.06 + i * .045, -.1]), piece(pipe(.05, .12, .045, 10), CLOTH[(i + 2) % 8], [-.9 + i * .26, 1.99, -.26]));
    for (let i = 0; i < 5; i++) out.push(piece(pipe(.08, .22, .08, 10), ['#c9a76a', '#7a3a26', '#5f7a4a'][i % 3], [.4 + i * .19, 2.04, -.26]));
    return join(out);
}

/** The two motors under their cowls: one of them is black. Faces +z. */
export function buildMotors() {
    const out: BufferGeometry[] = [block(3.6, .2, 1.8, '#59615f', [0, .1, 0])];
    for (const [k, x] of [-.86, .86].entries()) {
        const burnt = k === 1, c = burnt ? '#2a2623' : '#5f8a86';
        out.push(piece(pipe(.62, 1.4, .62, 24), c, [x, .95, 0], [Math.PI / 2, 0, 0]), piece(pipe(.68, .16, .68, 24), burnt ? '#1b1918' : '#c08a34', [x, .95, .62], [Math.PI / 2, 0, 0]), piece(pipe(.2, .3, .2, 14), '#c9ccc6', [x, .95, .8], [Math.PI / 2, 0, 0]));
        for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; out.push(block(.05, .1, 1.1, burnt ? '#3a332e' : '#7fa39e', [x + Math.sin(a) * .64, .95 + Math.cos(a) * .64, -.1], [0, 0, -a])); }
        out.push(block(.9, .4, 1.2, '#59615f', [x, .3, 0]), block(.5, .3, .26, burnt ? '#3a332e' : '#c9ccc6', [x, 1.7, -.3]));
    }
    // the cowl of the dead one leans against it; tools on a cloth
    out.push(piece(slab([[-.5, 0], [.5, 0], [.42, 1.1], [-.42, 1.1]], .05, .01), '#8a9490', [1.85, .02, .3], [0, .2, .24]), block(.9, .02, .6, '#7a2f3a', [.9, .01, 1.35], [0, .2, 0]));
    for (let i = 0; i < 5; i++) out.push(block(.03 + (i % 2) * .02, .03, .3 + (i % 3) * .08, '#c9ccc6', [.6 + i * .14, .03, 1.35], [0, .2 + (i % 3) * .1, 0]));
    return join(out);
}

/** Washing, blankets and little lamps on strings from rib to rib. */
export function buildStrings() {
    const out: BufferGeometry[] = [], random = mulberry32(8);
    for (const [ax, az, bx, bz] of [[-7.6, 4, -2, 8], [7.8, -1.2, 4.6, 6.4], [-8, -2.6, -3.4, -7.4]]) {
        const long = Math.hypot(bx - ax, bz - az), turn = Math.atan2(ax - bx, az - bz) + Math.PI / 2;
        out.push(block(long, .015, .015, '#d8cdb4', [(ax + bx) / 2, 3.7, (az + bz) / 2], [0, turn, 0]));
        for (let i = 1; i < 8; i++) { const t = i / 8, tall = .4 + random() * .5; if (random() < .85) out.push(block(.34 + random() * .3, tall, .02, CLOTH[Math.floor(random() * 8)], [ax + (bx - ax) * t, 3.7 - tall / 2, az + (bz - az) * t], [0, turn, 0])); }
    }
    for (let i = 0; i < 10; i++) out.push(ring(i / 10 * Math.PI * 2 + .3, 5.4, 0, 4.6, .015, .9, .015, '#3b4346'), ring(i / 10 * Math.PI * 2 + .3, 5.4, 0, 4.2, .26, .05, .26, '#c08a34'));
    return join(out);
}
export const buildCabinLamps = () => join([...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2 + .3; return piece(new SphereGeometry(.13, 12, 8), '#ffd79a', [Math.sin(a) * 5.4, 4.08, Math.cos(a) * 5.4]); }), ...Array.from({ length: 12 }, (_, i) => ring((i + .5) / 12 * Math.PI * 2, 8.4, 0, 5.12, 1.1, .05, .16, '#fff0d4'))]);
