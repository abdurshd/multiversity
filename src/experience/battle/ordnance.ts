/* What stands round the guns: limbers, ammunition, rammers, the mortar and the counterweight trebuchet. In metres, facing +z. */
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, wheel, type Triple } from './machines';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const moved = (parts: BufferGeometry[], x: number, y: number, z: number) => parts.map(p => p.translate(x, y, z));
const IRON = '#3a3734', OAK = '#6d5138';

/** Two wheels, the ammunition chest and the pole; its lid stands open. */
export function buildLimber() {
    return join([
        ...[-1, 1].flatMap(s => moved(wheel(.68), s * .74, .68, 0)),
        piece(pipe(.05, 1.6, .05, 10), IRON, [0, .68, 0], ACROSS),
        piece(new BoxGeometry(1.1, .44, .52), '#5c6b4e', [0, 1.02, 0]), piece(new BoxGeometry(1.14, .05, .56), '#4d5a42', [0, 1.36, -.32], [-1.15, 0, 0]),
        ...[-.4, -.13, .13, .4].map(x => piece(new SphereGeometry(.085, 10, 8), '#2a2b2e', [x, 1.25, .08])),
        ...[-.42, .42].map(x => piece(new BoxGeometry(.05, .46, .54), IRON, [x, 1.02, 0])),
        piece(slab([[-.3, .78], [-.3, .64], [-2.9, .1], [-2.95, .2]], .12, .015), OAK), piece(pipe(.03, .9, .03, 7), OAK, [0, .16, -2.8], ACROSS),
        // a bucket for the sponge, and round shot in a heap
        piece(new CylinderGeometry(.15, .12, .28, 14, 1, true), '#6b5339', [1.2, .15, .7]), piece(new CylinderGeometry(.13, .13, .02, 14), '#28323a', [1.2, .23, .7]),
        ...[0, 1, 2, 3, 4, 5].map(i => piece(new SphereGeometry(.075, 10, 8), '#26282b', [-1.05 - (i % 3) * .15 - (i > 2 ? .07 : 0), .075 + (i > 2 ? .125 : 0), .8 + (i > 2 ? .06 : 0)])),
    ]);
}

/** Crates, shells in their baskets and a heap of spent brass. */
export function buildShellStore() {
    const box = '#5a5a42', brass = '#b18a45';
    return join([
        ...[[0, .16, 0], [.05, .48, .02], [.85, .16, .06], [-.84, .16, -.1]].map(([x, y, z], i) => piece(new BoxGeometry(.78, .31, .44), i % 2 ? '#646248' : box, [x, y, z], [0, i * .13 - .1, 0])),
        ...[0, 1, 2, 3].map(i => piece(pipe(.05, .5, .05, 10), brass, [-.18 + i * .12, .7, .02], AHEAD)), ...[0, 1, 2, 3].map(i => piece(new CylinderGeometry(.008, .05, .17, 10), '#4a4f52', [-.18 + i * .12, .7, .355], AHEAD)),
        ...Array.from({ length: 14 }, (_, i) => piece(pipe(.05, .44, .05, 9), i % 3 ? brass : '#8f6d35', [1.75 + Math.sin(i * 2.4) * .38, .05 + (i % 4 === 3 ? .09 : 0), 1.1 + Math.cos(i * 2.4) * .45], [Math.PI / 2, 0, i * 1.7])),
    ]);
}

/** The gunner's staff: a sheepskin sponge at one end, a wooden rammer at the other. The bore end is the origin, the staff runs along +z. */
export function buildRammer() {
    return join([
        piece(pipe(.018, 2.1, .018, 7), '#8a6a46', [0, 0, 1.15], AHEAD), piece(new CapsuleGeometry(.05, .18, 4, 9), '#cfc6b2', [0, 0, .06], AHEAD), piece(pipe(.05, .13, .045, 10), '#7a5b3b', [0, 0, 2.2], AHEAD),
    ]);
}

/** Tube, plate and bipod of an infantry mortar. The tube pivots at its ball joint: `tube` is drawn along +y from there. */
export function buildMortarBase() {
    return join([
        piece(new BoxGeometry(.5, .05, .42), '#4b4f45', [0, .05, -.22], [-.2, 0, 0]), piece(new BoxGeometry(.1, .1, .34), '#3c3f38', [0, .11, -.2], [-.2, 0, 0]),
        ...[[-.9, .16, .3], [-.86, .43, .34], [.95, .16, -.1]].map(([x, y, z], i) => piece(new BoxGeometry(.62, .26, .34), i % 2 ? '#6b6849' : '#5d5c42', [x, y, z], [0, i * .3, 0])),
        ...[0, 1, 2, 3, 4, 5].map(i => piece(new CapsuleGeometry(.04, .17, 3, 9), '#4f5a3e', [.62 + (i % 3) * .11, .13, .42 + (i > 2 ? .16 : 0)])),
    ]);
}
export function buildMortarTube() {
    const steel = '#454942';
    return join([
        piece(pipe(.052, 1.2, .045, 16), steel, [0, .6, 0]), piece(pipe(.06, .05, .06, 16), '#34372f', [0, 1.18, 0]), piece(pipe(.034, .02, .034, 12), '#0b0b0b', [0, 1.205, 0]), piece(new SphereGeometry(.06, 10, 8), '#34372f'),
        piece(new BoxGeometry(.2, .08, .13), '#3a3d36', [0, .8, 0]), ...[-1, 1].map(s => piece(pipe(.018, .92, .018, 8), '#3a3d36', [s * .16, .5, .5], [-.95, 0, s * -.34])),
    ]);
}

// ─── The counterweight trebuchet ───────────────────────────────────────────
/** Height of the axle, and how long the two arms of the beam are, in metres. */
export const TREBUCHET = { axle: 4.1, long: 5.3, short: 1.45, sling: 2.5 };

export function buildTrebuchetFrame() {
    const oak = '#7a5b3c', old = '#5f452e', iron = '#4d4a46', { axle } = TREBUCHET, out: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
        const x = s * .95;
        out.push(piece(new BoxGeometry(.3, .32, 6.2), oak, [x, .3, -.3]));
        for (const way of [-1, 1]) {
            const reach = 2.1, long = Math.hypot(axle, reach);
            out.push(piece(new BoxGeometry(.24, long, .27), oak, [x, axle / 2 + .2, way * reach / 2], [-way * Math.atan2(reach, axle), 0, 0]));
        }
        out.push(piece(new BoxGeometry(.22, .2, 2.4), old, [x, axle * .5, 0]), piece(new BoxGeometry(.3, .3, .5), iron, [x, axle + .22, 0]));
        // props to the side keep it from falling over
        out.push(piece(new BoxGeometry(.18, 3.4, .2), old, [s * 1.75, 1.7, 0], [0, 0, s * .5]), piece(new BoxGeometry(1.5, .22, .24), old, [s * 1.7, .26, 0]));
        // the windlass and its spokes
        for (let k = 0; k < 4; k++) out.push(piece(pipe(.035, 1.5, .035, 7), old, [s * 1.2, .95, -2.7], [k * Math.PI / 4, 0, 0]));
        out.push(piece(new BoxGeometry(.2, .9, .22), oak, [x, .7, -2.7]));
    }
    for (const z of [-3.2, -1.2, 1.2, 2.6]) out.push(piece(new BoxGeometry(2.3, .24, .26), old, [0, .34, z]));
    out.push(piece(pipe(.13, 2.2, .13, 14), iron, [0, axle + .16, 0], ACROSS), piece(pipe(.14, 2.1, .14, 12), '#8a6a45', [0, .95, -2.7], ACROSS));
    for (let i = 0; i < 7; i++) out.push(piece(new TorusGeometry(.155, .028, 6, 14), '#b49a6b', [-.24 + i * .08, .95, -2.7], [0, Math.PI / 2, 0]));
    // the smooth trough along which the stone is dragged, and stones ready beside it
    out.push(piece(new BoxGeometry(.62, .08, 4.4), '#8a6d49', [0, .5, -.9]));
    for (const [x, z, r] of [[2.7, -3, .27], [3.2, -2.7, .25], [2.95, -3.5, .26], [2.95, -3.05, .24]]) out.push(piece(new SphereGeometry(r, 12, 9), '#8b8479', [x, r * (r === .24 ? 2.6 : 1), z]));
    return join(out);
}
/** The beam, turning at its axle: the long arm runs to -z, the short one to +z. */
export function buildTrebuchetBeam() {
    const { long, short } = TREBUCHET;
    return join([
        piece(pipe(.2, long, .1, 12), '#8a6a45', [0, 0, -long / 2], [-Math.PI / 2, 0, 0]), piece(new BoxGeometry(.36, .4, short + .3), '#76573a', [0, 0, short / 2 - .1]),
        ...[-.5, -1.2, -1.9, -2.6, -3.3, -4].map(z => piece(new TorusGeometry(.17 - z * -.016, .03, 6, 14), '#a48a5e', [0, 0, z])),
        piece(pipe(.06, .8, .06, 9), '#4d4a46', [0, 0, short], ACROSS), piece(pipe(.03, .26, .02, 8), '#4d4a46', [0, 0, -long - .1], AHEAD),
    ]);
}
/** The box of earth and stones, hanging from its bolt. */
export function buildCounterweight() {
    return join([
        piece(new BoxGeometry(1.25, 1.25, 1.35), '#6b4f35', [0, -1.35, 0]), ...[-.56, 0, .56].map(x => piece(new BoxGeometry(.1, 1.32, 1.42), '#4d4a46', [x, -1.35, 0])),
        ...[-.4, .4].map(x => piece(new BoxGeometry(.12, .9, .16), '#5f452e', [x, -.4, 0])), ...[0, 1, 2, 3, 4].map(i => piece(new SphereGeometry(.24, 9, 7), '#857c6e', [Math.sin(i * 2.1) * .33, -.72, Math.cos(i * 2.1) * .38])),
    ]);
}
/** Two ropes and the pouch, hanging down from the tip of the long arm; its length is one unit. */
export function buildSling() {
    return join([
        ...[-1, 1].map(s => piece(pipe(.018, 1, .018, 6), '#b49a6b', [s * .1, -.5, 0], [0, 0, s * .08], [1, 1, 1])),
        piece(new SphereGeometry(.3, 14, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#6a4a30', [0, -.94, 0], [0, 0, 0], [1, .34, 1]),
    ]);
}
export const buildStone = () => join([piece(new SphereGeometry(.27, 13, 10), '#8b8479', [0, 0, 0], [0, 0, 0], [1, .93, 1.05])]);
