/* London under the bombs, in metres: a brick street shelter, a heavy anti-aircraft gun, a fire engine and a fallen front. */
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';
import { line } from './army';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

/** Courses of bags laid like bricks. */
const bags = (out: BufferGeometry[], from: [number, number], to: [number, number], rows: number, seed: number) => {
    const random = mulberry32(seed), long = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = Math.atan2(to[0] - from[0], to[1] - from[1]), n = Math.round(long / .52);
    for (let r = 0; r < rows; r++) for (let i = 0; i < n - (r % 2); i++) {
        const t = (i + .5 + (r % 2) * .5) / n;
        out.push(piece(new CapsuleGeometry(.14, .3, 3, 8), ['#8d7f5f', '#9c8e6c', '#7b6f54'][Math.floor(random() * 3)], [from[0] + (to[0] - from[0]) * t, .13 + r * .21, from[1] + (to[1] - from[1]) * t], [Math.PI / 2, turn + (random() - .5) * .14, 0, ], [1.25, 1, .85]));
    }
};

/** A street shelter: brick walls under a slab, the way in behind a blast wall, bags along the front. Faces +z. */
export function buildShelter() {
    const out: BufferGeometry[] = [], random = mulberry32(41);
    out.push(box('#5d3f33', [6.4, 2.35, 3.1], [0, 1.18, 0]), box('#77736a', [7, .28, 3.7], [0, 2.49, 0]), box('#8a867c', [7.04, .06, 3.74], [0, 2.36, 0]));
    for (let r = 0; r < 16; r++) for (let i = 0; i < 28; i++) {
        const x = -3.2 + (i + .5 + (r % 2) * .5) * .226; if (x > 3.15 || (Math.abs(x - 1.5) < .56 && r < 14)) continue;
        out.push(box(['#7a4c3c', '#6d4335', '#84553f', '#5c3a30'][Math.floor(random() * 4)], [.205, .125, .05], [x, .09 + r * .146, 1.56]));
    }
    out.push(box('#0f0d0c', [1.05, 2, .1], [1.5, 1, 1.56]), box('#6b4b34', [.1, 2.1, .16], [.95, 1.05, 1.6]), box('#6b4b34', [.1, 2.1, .16], [2.05, 1.05, 1.6]), box('#6b4b34', [1.2, .12, .16], [1.5, 2.08, 1.6]));
    // white-painted edges for the blackout, the S for shelter on a black board, a shaded lamp
    for (const x of [-3.2, 3.2]) out.push(box('#d8d3c4', [.12, 1.1, .1], [x, .55, 1.58]));
    out.push(box('#141413', [1.5, .62, .06], [-1.3, 1.75, 1.61]), box('#e9e3cf', [.09, .42, .02], [-1.75, 1.75, 1.65]), ...[[-.45, .19], [-.45, 0], [-.45, -.19]].map(([, y]) => box('#e9e3cf', [.26, .06, .02], [-1.75, 1.75 + y, 1.655])));
    for (let i = 0; i < 6; i++) out.push(box('#e9e3cf', [.075, .3, .02], [-1.42 + i * .16, 1.75, 1.65]), box('#e9e3cf', [.12, .05, .02], [-1.4 + i * .16, 1.75 + (i % 3 - 1) * .11, 1.652]));
    bags(out, [-3.3, 1.95], [.7, 1.95], 5, 3); bags(out, [2.35, 1.95], [3.4, 1.95], 5, 4); bags(out, [3.55, 1.9], [3.55, -1.4], 6, 5); bags(out, [-3.55, 1.9], [-3.55, -1.4], 6, 6);
    // buckets of sand and water, a stirrup pump
    for (const [x, tone] of [[.42, '#8f2a22'], [.02, '#8f2a22'], [2.5, '#5a6063']] as const) out.push(piece(new CylinderGeometry(.17, .12, .3, 14, 1, true), tone, [x, .16, 2.35]), piece(new CylinderGeometry(.155, .15, .02, 14), x > 2 ? '#2b3a42' : '#b69a66', [x, .27, 2.35]), piece(new TorusGeometry(.16, .01, 4, 14, Math.PI), '#2a2a28', [x, .31, 2.35]));
    out.push(piece(pipe(.03, .6, .03, 8), '#8a7a4a', [2.5, .55, 2.35]), line([2.38, .84, 2.35], [2.62, .84, 2.35], .018, '#3a3026'));
    return join(out);
}

/** The heavy gun on its cross-shaped platform, laid high. */
export function buildAckAck() {
    const out: BufferGeometry[] = [], olive = '#525a3e', dark = '#3a4030', up = .95;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; out.push(line([Math.sin(a) * .4, .2, Math.cos(a) * .4], [Math.sin(a) * 2.7, .16, Math.cos(a) * 2.7], .13, dark), piece(new CylinderGeometry(.32, .36, .1, 16), dark, [Math.sin(a) * 2.7, .06, Math.cos(a) * 2.7])); }
    out.push(piece(new CylinderGeometry(.75, .95, .55, 22), olive, [0, .45, 0]), piece(new CylinderGeometry(1, 1, .08, 24), dark, [0, .74, 0]));
    for (const s of [-1, 1]) out.push(piece(slab([[-.6, 0], [.5, 0], [.28, 1.35], [-.28, 1.35]], .12, .02), olive, [s * .48, .76, 0]), piece(new CylinderGeometry(.16, .16, .1, 14), dark, [s * .56, 1.9, 0], ACROSS), box('#6a5a3e', [.4, .07, .36], [s * 1.1, .98, -.5]), piece(new TorusGeometry(.17, .02, 5, 16), dark, [s * .82, 1.45, .25], [0, Math.PI / 2, 0]), line([s * .6, 1.4, .2], [s * .82, 1.45, .25], .03, dark));
    const c = Math.cos(up), s = Math.sin(up), along = (d: number, off = 0): Triple => [0, 1.92 + s * d + c * off, c * d - s * off], lean: Triple = [Math.PI / 2 - up, 0, 0];
    out.push(piece(pipe(.13, 4.9, .075, 18), olive, along(2.3), lean), piece(pipe(.2, 1.7, .18, 18), dark, along(.35), lean), piece(new BoxGeometry(.5, .75, .5), dark, along(-.62), lean), piece(pipe(.1, 1.9, .1, 12), olive, along(.7, .3), lean), piece(pipe(.1, 1.9, .1, 12), olive, along(.7, -.3), lean), piece(pipe(.11, .3, .11, 14), dark, along(4.75), lean));
    out.push(box(olive, [1.5, 1, .05], [0, 1.5, .75], [-.3, 0, 0]));
    // ready rounds standing in racks
    for (let i = 0; i < 10; i++) { const x = 1.9 + (i % 5) * .2, z = -1.4 + Math.floor(i / 5) * .24; out.push(piece(pipe(.06, .62, .06, 12), '#b8913f', [x, .31, z]), piece(new SphereGeometry(.06, 10, 7), '#3f4634', [x, .64, z], [0, 0, 0], [1, 2.4, 1])); }
    out.push(box('#5a4a33', [1.15, .1, .6], [2.3, .05, -1.28]));
    return join(out);
}

/** An escape-ladder engine of the Auxiliary Fire Service, grey-red with soot, 7 m long, facing +z. */
export function buildFireEngine() {
    const out: BufferGeometry[] = [], red = '#8f211c', dark = '#5f1613', steel = '#a7a59a';
    out.push(piece(slab([[-3.3, .75], [-3.3, 1.55], [.6, 1.55], [.6, 1.2], [1.6, 1.2], [1.9, 1.75], [3.1, 1.65], [3.35, 1.4], [3.35, .75]], 1.7, .06), red), box('#1d1d1c', [1.5, .18, 6.4], [0, .68, 0]), piece(slab([[3.36, .85], [3.36, 1.62], [3.42, 1.55], [3.42, .85]], 1.1, .01), steel));
    for (let i = 0; i < 9; i++) out.push(box('#34342f', [.05, .66, .02], [-.44 + i * .11, 1.22, 3.44]));
    for (const s of [-1, 1]) {
        for (const z of [2.45, -2]) out.push(piece(new TorusGeometry(.38, .13, 9, 20), '#191919', [s * .82, .5, z], [0, Math.PI / 2, 0]), piece(pipe(.27, .16, .24, 16), dark, [s * .82, .5, z], ACROSS));
        out.push(piece(slab([[1.65, .78], [2, 1.12], [2.9, 1.12], [3.3, .7], [3.15, .66], [2.85, .98], [2.1, .98], [1.75, .66]], .34, .02), dark, [s * .82, 0, 0]), box('#3b2a1e', [.4, .06, 3], [s * .95, .62, -.4]), piece(pipe(.13, .16, .15, 14), steel, [s * .62, 1.42, 3.42], AHEAD), piece(new CylinderGeometry(.1, .1, .02, 14), '#14130f', [s * .62, 1.42, 3.51], AHEAD));
        for (const z of [-2.6, -1.6, -.6]) out.push(box(dark, [.03, .55, .85], [s * .865, 1.2, z]), box(steel, [.03, .04, .16], [s * .89, 1.25, z]));
        out.push(line([s * .72, 2.05, -3.2], [s * .72, 2.05, .4], .03, steel)); for (const z of [-3.1, -1.4, .3]) out.push(line([s * .72, 1.55, z], [s * .72, 2.05, z], .025, steel));
        // ladder rails overhead
        out.push(line([s * .27, 2.55, -4], [s * .27, 2.35, 3.1], .05, '#a67b45'), line([s * .2, 2.7, -3.7], [s * .2, 2.5, 2.4], .045, '#b98c52'));
    }
    for (let i = 0; i < 22; i++) out.push(line([-.27, 2.54 - i * .009, -3.8 + i * .31], [.27, 2.54 - i * .009, -3.8 + i * .31], .02, '#a67b45'));
    out.push(line([-.6, 1.55, -3], [-.6, 2.5, -3], .04, steel), line([.6, 1.55, -3], [.6, 2.5, -3], .04, steel), line([-.6, 2.5, -3], [.6, 2.5, -3], .04, steel), line([-.6, 1.7, 1.75], [-.6, 2.33, 1.75], .035, steel), line([.6, 1.7, 1.75], [.6, 2.33, 1.75], .035, steel), line([-.6, 2.33, 1.75], [.6, 2.33, 1.75], .035, steel));
    out.push(box('#2a1d16', [1.4, .16, .5], [0, 1.45, 1]), box('#2a1d16', [1.4, .5, .1], [0, 1.72, .72]), piece(new TorusGeometry(.2, .018, 6, 18), '#171717', [.4, 1.8, 1.4], [-.8, 0, 0]), piece(new TorusGeometry(.38, .13, 8, 20), '#c0ad84', [0, 1.95, -2.4], [0, Math.PI / 2, 0], [1, 1, 1.6]), piece(new SphereGeometry(.13, 12, 8), '#b98f3a', [-.5, 1.85, 1.95], [0, 0, 0], [1, 1.2, 1]));
    return join(out);
}

/** A house front in the street: brick, joists, a bath, a door and window frames. */
export function buildRubble() {
    const random = mulberry32(19), out: BufferGeometry[] = [piece(new SphereGeometry(4, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#4c3f37', [0, -.3, 0], [0, 0, 0], [1.3, .38, .8])];
    for (let i = 0; i < 230; i++) { const a = random() * 6.3, r = Math.sqrt(random()) * 5.6, x = Math.cos(a) * r * 1.1, z = Math.sin(a) * r * .75, k = Math.max(0, 1 - r / 5.4); out.push(box(['#6b4436', '#7a5040', '#5a3c31', '#85796a', '#4b453f'][i % 5], [.2 + random() * .5, .12 + random() * .25, .14 + random() * .36], [x, k * 1.35 + random() * .16, z], [random() * 3, random() * 3, random() * 3])); }
    for (let i = 0; i < 17; i++) { const a = random() * 6.3, r = random() * 3.6; out.push(box(i % 2 ? '#4a3526' : '#2a211b', [.1, .2, 1.6 + random() * 2.6], [Math.cos(a) * r, .7 + random() * .7, Math.sin(a) * r * .7], [(random() - .5) * 1.1, a, random()])); }
    out.push(box('#4d6a5c', [.86, 1.95, .06], [2.4, .95, 2.1], [-1, .5, .2]));
    for (const [x, z, t] of [[-2.6, 2.2, .3], [-.6, 2.9, 1]]) for (const s of [-1, 0, 1]) out.push(box('#cfc7b2', [.06, 1.5, .06], [x + s * .4, .45, z], [1.2, t, 0]), box('#cfc7b2', [.86, .06, .06], [x, .45 + s * .24, z + s * .6], [1.2, 0, 0]));
    return join(out);
}
