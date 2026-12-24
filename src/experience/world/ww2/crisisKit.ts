/* What stood on the grass at Westminster in the autumn of 1938, in metres, facing +z. */
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';
import { cloth, line } from './army';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const trestle = (out: BufferGeometry[], long: number, x = 0) => {
    for (let i = 0; i < 4; i++) out.push(box(i % 2 ? '#8a6844' : '#7c5c3b', [long, .04, .19], [x, .76, -.3 + i * .2]));
    for (const s of [-1, 1]) { for (const z of [-1, 1]) out.push(line([x + s * long * .38, .74, z * .06], [x + s * long * .38, 0, z * .34], .026, '#5e4329')); out.push(box('#5e4329', [.04, .04, .46], [x + s * long * .38, .3, 0])); }
};

/** The gas mask post: rows of cardboard boxes with string, masks laid out to be tried on, the wardens' ledger. */
export function buildMaskPost() {
    const random = mulberry32(38), out: BufferGeometry[] = [];
    trestle(out, 2.6, -1.4); trestle(out, 2.6, 1.4);
    const carton = (x: number, y: number, z: number, turn: number) => {
        out.push(box(['#b0906a', '#a78660', '#ba9b74'][Math.floor(random() * 3)], [.2, .17, .15], [x, y + .085, z], [0, turn, 0]), box('#8b6b48', [.205, .012, .155], [x, y + .125, z], [0, turn, 0]), box('#d9c9a6', [.02, .172, .152], [x, y + .086, z], [0, turn, 0]));
    };
    for (let i = 0; i < 26; i++) carton(-2.5 + (i % 9) * .24, .78 + Math.floor(i / 9) * .17, -.12 + (random() - .5) * .05, (random() - .5) * .2);
    for (let i = 0; i < 40; i++) carton(-2.7 + (i % 10) * .23 + (random() - .5) * .04, Math.floor(i / 10) * .17, -1.15 + (random() - .5) * .06, (random() - .5) * .16);
    for (let i = 0; i < 24; i++) carton(.7 + (i % 8) * .23, Math.floor(i / 8) * .17, -1.1 + (random() - .5) * .06, (random() - .5) * .2);
    for (let i = 0; i < 5; i++) {
        const x = .55 + i * .36, z = .08 + (i % 2) * .1;
        out.push(piece(new SphereGeometry(.1, 14, 10), '#1d1d1c', [x, .86, z], [.3, 0, 0], [.85, 1, .7]), box('#8fa3a4', [.13, .06, .02], [x, .9, z + .065], [-.2, 0, 0]), piece(pipe(.045, .12, .05, 14), '#3a3b38', [x, .81, z + .11], AHEAD), piece(new TorusGeometry(.05, .008, 5, 14), '#b7a27a', [x, .81, z + .17]));
        out.push(line([x - .08, .92, z - .04], [x + .08, .92, z - .08], .01, '#8d8266'));
    }
    out.push(box('#efe7d2', [.42, .02, .3], [-.35, .79, .12], [0, .15, 0]), box('#4b2c22', [.45, .012, .32], [-.35, .782, .12], [0, .15, 0]), piece(pipe(.03, .06, .03, 10), '#1f2a44', [-.02, .81, .2]));
    // canvas shelter over the whole post
    const top = (x: number, z: number): Triple => [x, 2.75 - Math.abs(z + .3) * .22 - Math.sin((x / 3.1 + 1) * Math.PI * 1.5) ** 2 * .06, z];
    for (let i = 0; i < 12; i++) for (let k = 0; k < 4; k++) { const x = -3.1 + i * .517, z = -1.8 + k * .8; out.push(cloth([top(x, z), top(x + .517, z), top(x, z + .8), top(x + .517, z + .8)], [[0, 2, 1], [1, 2, 3]], (i >> 1) % 2 ? '#d8cfb6' : '#6d7a62')); }
    for (const x of [-3, 0, 3]) for (const z of [-1.7, 1.3]) out.push(piece(pipe(.03, 2.6, .03, 8), '#6d4d30', [x, 1.3, z]));
    for (const x of [-3, 3]) for (const z of [-1, 1]) out.push(line([x, 2.45, z * 1.5 - .2], [x * 1.4, .03, z * 2.6], .01, '#b9ab88'));
    return join(out);
}

/** A newspaper seller's stand with its placards. */
export function buildNewsStand() {
    const out: BufferGeometry[] = [], green = '#31463b', dark = '#24342c', random = mulberry32(4);
    out.push(box(green, [2.1, 1, .9], [0, .5, 0]), box(dark, [2.2, .06, 1.05], [0, 1.02, .03]), box(green, [2.1, 1.35, .08], [0, 1.7, -.42]), box(green, [2.5, .1, 1.5], [0, 2.44, .1], [-.09, 0, 0]));
    for (const s of [-1, 1]) out.push(box(green, [.08, 1.4, .9], [s * 1.02, 1.72, 0]));
    for (let i = 0; i < 6; i++) out.push(box(i % 2 ? '#ded6c0' : '#8d3a30', [.42, .025, .55], [-1.05 + i * .42, 2.28, 1.04], [.5, 0, 0]));
    // folded papers in piles, magazines on the back board
    for (let i = 0; i < 7; i++) { const x = -.86 + i * .29, high = .06 + random() * .12; out.push(box('#ddd6c4', [.25, high, .36], [x, 1.05 + high / 2, .18], [0, (random() - .5) * .1, 0]), box('#4a4742', [.2, .006, .05], [x, 1.054 + high, .07]), box('#8b867b', [.2, .006, .14], [x, 1.054 + high, .22])); }
    for (let i = 0; i < 12; i++) out.push(box(['#a3492f', '#d5c79d', '#3e5a70', '#c08a3a', '#dcd6c6'][i % 5], [.26, .36, .02], [-.82 + (i % 6) * .33, 1.42 + Math.floor(i / 6) * .46, -.36], [-.08, 0, 0]), box('#e9e3d1', [.2, .05, .022], [-.82 + (i % 6) * .33, 1.53 + Math.floor(i / 6) * .46, -.35], [-.08, 0, 0]));
    // placards leaning on wire frames
    for (const [x, turn] of [[-1.5, .5], [1.45, -.35], [.35, 0]] as const) {
        const z = x === .35 ? .56 : .5;
        out.push(box('#e6dfcb', [.5, .74, .02], [x, .42, z], [-.16, turn, 0]));
        for (let k = 0; k < 4; k++) out.push(box('#26241f', [.36 - (k % 2) * .1, .085, .026], [x, .64 - k * .15, z + (.2 - k * .15) * -.16 + .004], [-.16, turn, 0]));
    }
    return join(out);
}

/** A newsreel camera on its tripod, two film drums on top. */
export function buildNewsreel() {
    const out: BufferGeometry[] = [], black = '#232425';
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .5; out.push(line([0, 1.35, 0], [Math.cos(a) * .62, 0, Math.sin(a) * .62], .024, '#7a5a38'), line([Math.cos(a) * .3, .7, Math.sin(a) * .3], [0, .72, 0], .01, '#444')); }
    out.push(piece(pipe(.09, .1, .09, 12), '#4a4b4b', [0, 1.4, 0]), box(black, [.24, .32, .4], [0, 1.6, 0]), piece(pipe(.05, .2, .045, 14), '#51504c', [0, 1.62, .28], AHEAD), piece(pipe(.04, .01, .04, 14), '#8ba0ac', [0, 1.62, .385], AHEAD));
    for (const z of [-.13, .15]) out.push(piece(pipe(.15, .1, .15, 22), black, [0, 1.9, z], ACROSS), piece(pipe(.05, .115, .05, 12), '#8a8a86', [0, 1.9, z], ACROSS));
    out.push(line([.13, 1.6, -.05], [.26, 1.52, -.05], .012, '#8a8a86'), line([0, 1.45, -.1], [.1, 1.16, -.62], .014, '#8a8a86'));
    return join(out);
}

/** A little platform with steps, a rail hung with bunting cloth and two radio microphones. */
export function buildPlatform() {
    const out: BufferGeometry[] = [], wood = '#7c5c3b';
    for (let i = 0; i < 8; i++) out.push(box(i % 2 ? wood : '#87663f', [3, .06, .27], [0, .57, -.95 + i * .27]));
    out.push(box('#5b4330', [2.96, .5, .05], [0, .28, 1.05]));
    for (const s of [-1, 1]) { out.push(box('#5b4330', [.05, .5, 2.1], [s * 1.48, .28, 0])); for (const z of [-1, 1]) out.push(box(wood, [.07, 1.05, .07], [s * 1.45, 1.1, z])); out.push(box(wood, [.06, .06, 2.1], [s * 1.45, 1.6, 0])); }
    for (let i = 0; i < 3; i++) out.push(box(wood, [.9, .06, .28], [0, .16 + i * .15, -1.85 + i * .27]), box('#5b4330', [.86, .13, .04], [0, .08 + i * .15, -1.72 + i * .27]));
    out.push(slabCloth(-1), slabCloth(1));
    for (const x of [-.18, .2]) out.push(piece(pipe(.014, 1.42, .014, 7), '#5c5d5c', [x, 1.3, .82]), piece(pipe(.13, .03, .13, 16), '#3a3a3a', [x, .62, .82]), piece(new CapsuleGeometry(.055, .09, 4, 12), '#2a2b2c', [x, 2.06, .8], [.2, 0, 0]), piece(new TorusGeometry(.09, .01, 6, 18), '#a8a8a2', [x, 2.06, .82]));
    return join(out);
}
const slabCloth = (s: number) => piece(slab([[-.72, 0], [.72, 0], [.72, .56], [-.72, .56]], .03, 0), s < 0 ? '#8a2f28' : '#2f3f63', [s * .74, 1.05, 1.06], [0, Math.PI / 2, 0]);

/** An umbrella rolled up and a black case: left on the grass by someone who needed both hands to clap. */
export const buildUmbrella = () => join([piece(new CylinderGeometry(.012, .035, .78, 8), '#17181a', [0, .03, 0], ACROSS), piece(new TorusGeometry(.05, .01, 6, 12, Math.PI), '#6b4a2c', [.44, .03, 0], AHEAD), box('#2a221c', [.42, .3, .12], [-.2, .15, -.3], [0, .2, 0])]);
