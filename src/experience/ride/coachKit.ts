/* What rolls and stands along the road from Paris to Varennes in June 1791, in metres. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, wheel, type Triple } from '../battle/machines';
import { buildCart } from '../world/greatwar/motors';
import { buildBerline } from '../world/revolution/square';
import { buildCoach, spoked } from '../world/traffic/carts';
import { dice } from './track';

const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const ALONG: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
/** The coach was modelled for a scene in which a metre is one and a half units. */
export const COACH = 1 / 1.5;

export const buildBerlineBody = () => buildBerline(true).scale(COACH, COACH, COACH);
/** A yellow wheel with an iron tyre. */
const coachWheel = (r: number) => () => {
    const yellow = '#c49a4a', out: BufferGeometry[] = [
        piece(new TorusGeometry(r - .045, .05, 8, 40), yellow, [0, 0, 0], [0, Math.PI / 2, 0]), piece(new TorusGeometry(r + .008, .024, 6, 40), '#2b2826', [0, 0, 0], [0, Math.PI / 2, 0]),
        piece(new CylinderGeometry(.1, .1, .24, 14), yellow, [0, 0, 0], ACROSS), piece(new CylinderGeometry(.06, .06, .29, 12), '#2b2826', [0, 0, 0], ACROSS),
    ];
    for (let i = 0; i < 12; i++) out.push(piece(pipe(.03, r - .07, .021, 7).translate(0, (r - .07) / 2, 0), i % 2 ? yellow : '#b78c3f', [0, 0, 0], [i / 12 * Math.PI * 2, 0, 0]));
    return join(out);
};
export const buildHindWheel = coachWheel(.787), buildForeWheel = coachWheel(.547);
export const buildChaise = () => buildCoach('#4a2f2a');
export const buildChaiseHind = spoked(.7, 14, '#a8842f'), buildChaiseFore = spoked(.5, 12, '#a8842f');

/** Collar, saddle, blinkers and the leather traces of one horse in harness, set to the horse's own middle. `ridden` adds a saddle with stirrups. */
const harness = (ridden: boolean) => () => {
    const leather = '#2c211b', brass = '#b48a43', out: BufferGeometry[] = [
        // the collar lies round the foot of the neck
        piece(new TorusGeometry(.27, .065, 8, 22), leather, [0, 1.24, .6], [-.42, 0, 0], [.78, 1.24, 1]), piece(new TorusGeometry(.275, .02, 6, 22), brass, [0, 1.25, .64], [-.42, 0, 0], [.78, 1.24, 1]),
        piece(new TorusGeometry(.33, .028, 6, 24), leather, [0, 1.12, .08], [0, 0, 0], [.92, 1.25, 1.6]),
        ...[-1, 1].map(s => box([.035, .05, 2.5], [s * .34, 1.02, -.6], leather, [.05, 0, 0])),
    ];
    if (ridden) out.push(piece(slab([[-.3, 0], [-.26, .12], [-.08, .04], [.14, .04], [.24, .13], [.27, 0]], .36, .03), '#5a3826', [0, 1.48, .02]), box([.74, .02, .62], [0, 1.47, .02], '#7a2f2c'), ...[-1, 1].flatMap(s => [box([.02, .5, .05], [s * .36, 1.18, .06], leather), piece(new TorusGeometry(.06, .012, 6, 12), '#8d9294', [s * .37, .9, .06], [0, Math.PI / 2, 0])]));
    else out.push(piece(slab([[-.14, 0], [-.1, .07], [.1, .07], [.14, 0]], .34, .02), leather, [0, 1.48, .06]), piece(new SphereGeometry(.03, 8, 6), brass, [0, 1.58, .06]));
    return join(out);
};
export const buildHarness = harness(false), buildRidden = harness(true);
/** The bar behind each pair, to which their traces are hooked. */
export const buildBar = () => join([box([1.9, .07, .08], [0, .72, 0], '#a47d4c'), box([.07, .07, 2.9], [0, .72, 1.3], '#8a6a42'), ...[-.48, .48].map(x => box([.8, .06, .06], [x, .74, .16], '#a47d4c'))]);

/** Hay as high as a house on a farm waggon. */
export function buildHay() {
    const random = dice(77), out: BufferGeometry[] = [buildCart(1, false)];
    out.push(piece(new SphereGeometry(1, 18, 10), '#b89a55', [0, 1.75, -.15], [0, 0, 0], [1.28, .98, 2.15]));
    for (let i = 0; i < 230; i++) {
        const a = random() * 6.28, b = random() * 1.45, r = 1.01 + random() * .08, x = Math.cos(a) * Math.cos(b) * 1.28 * r, z = Math.sin(a) * Math.cos(b) * 2.15 * r, y = 1.75 + (Math.sin(b) - .22) * .98 * r;
        out.push(box([.34 + random() * .4, .025, .035], [x, y, z - .15], ['#c9ac63', '#a98a48', '#d8bd76', '#97864a'][i % 4], [random() - .5, random() * 6, (random() - .5) * .9]));
    }
    out.push(box([.03, .03, 4.3], [0, 2.76, -.15], '#6a4f38'), ...[-1.4, 1.1].map(z => box([2.5, .03, .03], [0, 2.7, z], '#8f7a58')));
    return join(out);
}
export const buildSacks = () => buildCart(1);
/** The one that has lost its wheel. */
export const buildLame = () => join([buildHay().rotateZ(-.24).translate(.1, -.14, 0), ...wheel(.6, 12, '#7b5a3c').map(p => p.rotateZ(Math.PI / 2 - .08).translate(2, .12, 1.4))]);
export function buildHaycock() {
    const random = dice(4), out = [piece(new SphereGeometry(1, 16, 9, 0, 6.3, 0, 1.6), '#b79c5c', [0, 0, 0], [0, 0, 0], [1.25, 1.55, 1.25])];
    for (let i = 0; i < 70; i++) { const a = random() * 6.28, b = random() * 1.4, c = Math.cos(b); out.push(box([.4 + random() * .3, .025, .03], [Math.cos(a) * c * 1.27, Math.sin(b) * 1.57, Math.sin(a) * c * 1.27], ['#cdb069', '#a88c4c', '#dbc07a'][i % 3], [random() - .5, random() * 6, random() - .5])); }
    return join(out);
}

/** Poppies and cornflowers at the edge of the corn. */
export function buildPoppies() {
    const random = dice(31), out: BufferGeometry[] = [];
    for (let i = 0; i < 13; i++) {
        const x = (random() - .5) * 1.1, z = (random() - .5) * 1.1, h = .42 + random() * .3, red = i % 4 !== 3;
        out.push(piece(pipe(.006, h, .004, 4), '#7f8a4c', [x, h / 2, z]), piece(new SphereGeometry(red ? .055 : .036, 7, 5, 0, 6.3, 0, 1.9), red ? i % 2 ? '#c93a26' : '#b52c20' : '#4a66b4', [x, h, z], [random() * .6, 0, random() * .6], [1, .62, 1]));
    }
    return join(out);
}

/** A post mill like the one on the ridge at Valmy: a boarded box on a trestle. Its sails are a model of their own. */
export function buildMill() {
    const wood = '#7d6349', dark = '#57432f', out: BufferGeometry[] = [];
    for (const a of [0, 1, 2, 3]) out.push(piece(pipe(.17, 5.4, .15, 8).translate(0, 2.7, 0).rotateX(.62), dark, [0, 0, 0], [0, a * Math.PI / 2 + Math.PI, 0]).translate(Math.sin(a * Math.PI / 2) * 3.1, 0, Math.cos(a * Math.PI / 2) * 3.1));
    out.push(piece(pipe(.38, 5, .34, 12), dark, [0, 2.5, 0]), box([4.2, 5.2, 5], [0, 7.2, 0], wood));
    for (let i = 0; i < 13; i++) for (const s of [-1, 1]) out.push(box([.3, 5.2, .06], [-1.95 + i * .325, 7.2, s * 2.53], i % 3 ? '#86694c' : '#6e563d'), box([.06, 5.2, .36], [s * 2.13, 7.2, -2.3 + i * .385], i % 3 ? '#80654a' : '#6a523a'));
    for (const s of [-1, 1]) out.push(box([.18, 3.4, 5.7], [s * 1.18, 10.7, 0], '#5b4a3c', [0, 0, s * .82]));
    out.push(box([.9, 1.1, .1], [.7, 7.6, 2.58], '#31261d'), box([.16, .16, 8], [0, 3.6, -5.6], dark, [-.36, 0, 0]), box([1, .1, 4.4], [0, 2.6, -4.2], dark, [-.72, 0, 0]));
    return join(out);
}
export function buildSails() {
    const out: BufferGeometry[] = [piece(pipe(.3, 1, .24, 10), '#4c3a29', [0, 0, -.2], ALONG)];
    for (let k = 0; k < 4; k++) {
        const arm: BufferGeometry[] = [box([.18, 8.4, .16], [0, 4.2, 0], '#5d4733'), box([.09, 6.6, .06], [1.5, 5, 0], '#6d553c')];
        for (let i = 0; i < 11; i++) arm.push(box([1.55, .05, .06], [.76, 1.8 + i * .64, 0], '#6d553c'));
        for (let i = 0; i < 10; i++) arm.push(box([1.4, .62, .03], [.78, 2.1 + i * .64, .05], ['#cfc4a6', '#dcd2b6', '#c3b795'][i % 3]));
        out.push(...arm.map(g => g.rotateZ(k * Math.PI / 2 + .3)));
    }
    return join(out);
}

/** Trunks felled in the Argonne, chained on a timber carriage beside the way. */
export function buildTimber() {
    const random = dice(9), out: BufferGeometry[] = [];
    for (const [z, r] of [[-1.7, .62], [1.7, .55]]) out.push(...[-1, 1].flatMap(s => wheel(r, 12, '#6e5339').map(p => p.translate(s * .8, r, z))), box([1.5, .16, .2], [0, r + .1, z], '#5a4430'));
    for (const [x, y, r] of [[-.42, 1.04, .29], [.2, 1.06, .32], [.62, 1, .22], [-.12, 1.5, .27], [.36, 1.52, .22]]) out.push(piece(pipe(r, 6.6 + random(), r * .8, 11), '#6b5a48', [x, y, random() * .4], [Math.PI / 2, 0, (random() - .5) * .03]), piece(new CylinderGeometry(r * .92, r * .92, .03, 14), '#c9a878', [x, y, -3.6], ALONG));
    for (const z of [-1.5, 1.4]) out.push(piece(new TorusGeometry(.78, .03, 5, 20), '#34312e', [.05, 1.18, z], [0, 0, 0], [1, .82, 1]));
    return join(out);
}
/** A bough brought down across half the road. */
export function buildBough() {
    const random = dice(15), out: BufferGeometry[] = [piece(pipe(.2, 4.6, .08, 9), '#5b4b3b', [0, .3, 0], [0, .3, Math.PI / 2 - .06])];
    for (let i = 0; i < 18; i++) { const x = -1.9 + random() * 3.6, a = random() * 3.1, l = .6 + random() * .8; out.push(piece(pipe(.03, l, .012, 5), '#5b4b3b', [x, .35 + Math.sin(a) * l * .4, Math.cos(a) * l * .5], [Math.PI / 2 - a, 0, .4])); for (let k = 0; k < 3; k++) out.push(piece(new SphereGeometry(.2 + random() * .16, 6, 5), ['#3f4b2c', '#4d5c33', '#586a38'][k], [x + (random() - .5) * .6, .3 + Math.sin(a) * l * .7 + random() * .2, Math.cos(a) * l * .9], [random() * 3, random() * 3, 0], [1.2, .5, 1])); }
    return join(out);
}
/** A torch of pine and pitch: its shaft here, its flame below. */
export const buildTorch = () => join([piece(pipe(.026, 1.15, .036, 7), '#5d4631', [0, .25, 0]), piece(new CylinderGeometry(.06, .045, .2, 8), '#2b221b', [0, .86, 0])]);
export const buildTorchFlame = () => join([piece(new ConeGeometry(.1, .42, 8), '#ffb45c', [0, 1.13, 0]), piece(new SphereGeometry(.085, 9, 7), '#ffe2a8', [0, 1, 0])]);
/** Cobbles do not reach beyond the last house: the wooden rails of the little bridge do. */
export const buildRail = () => join([...[-2, 0, 2].map(z => box([.16, 1.1, .16], [0, .55, z], '#6a563f')), box([.12, .14, 5.2], [0, 1.06, 0], '#7a654a'), box([.08, .1, 5.2], [0, .6, 0], '#6a563f')]);
export const buildSign = () => join([box([.1, 3.1, .1], [0, 1.55, 0], '#54412f'), box([1.5, .09, .09], [.7, 3, 0], '#54412f'), box([1.15, .62, .06], [.82, 2.6, 0], '#d8cba6'), box([1.23, .05, .08], [.82, 2.92, 0], '#7a5a3a'), box([1.23, .05, .08], [.82, 2.28, 0], '#7a5a3a'), piece(new TorusGeometry(.16, .035, 7, 18, 4.4), '#8a5c2a', [.82, 2.6, .05], [0, 0, 2.5])]);
