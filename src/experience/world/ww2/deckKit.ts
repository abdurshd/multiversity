/* Gear of a carrier's flight deck in 1942, in metres, facing +z. */
import { BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { line } from './army';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const roller = (out: BufferGeometry[], x: number, y: number, z: number, r: number, wide = .16) => out.push(piece(new TorusGeometry(r * .72, r * .3, 8, 18), '#1b1c1d', [x, y, z], [0, Math.PI / 2, 0], [wide / r * 1.6, 1, 1]), piece(pipe(r * .55, wide, r * .5, 12), '#c8a53c', [x, y, z], ACROSS));

/** The little yellow tractor that pulled aircraft about. */
export function buildTug() {
    const out: BufferGeometry[] = [], yellow = '#c8a236', dark = '#8f7328';
    out.push(piece(slab([[1.3, .4], [1.3, .92], [.3, 1.0], [.2, .62], [-.5, .62], [-.6, .9], [-1.2, .9], [-1.2, .4]], .95, .06), yellow), box(dark, [.8, .4, .04], [0, .68, 1.33]));
    for (let i = 0; i < 6; i++) out.push(box('#3a3322', [.05, .36, .05], [-.32 + i * .13, .68, 1.35]));
    for (const s of [-1, 1]) { roller(out, s * .56, .34, .85, .32); roller(out, s * .58, .42, -.75, .42, .24); out.push(piece(slab([[-.2, .8], [-.4, .96], [-1.1, .96], [-1.3, .8]], .3, .02), yellow, [s * .58, 0, 0]), piece(pipe(.07, .08, .07, 12), '#e2dfcf', [s * .34, .96, 1.3], AHEAD)); }
    out.push(box('#5a4a33', [.5, .1, .42], [0, .86, -.42]), box('#5a4a33', [.5, .34, .08], [0, 1.06, -.64], [-.15, 0, 0]), piece(new TorusGeometry(.17, .016, 6, 18), '#222', [0, 1.16, .08], [-.7, 0, 0]), line([0, .9, .25], [0, 1.16, .08], .015, '#222'), box('#55524a', [.1, .1, .5], [0, .42, -1.4]));
    return join(out);
}

/** A low trolley with a thousand-pound bomb. */
export function buildBombCart() {
    const out: BufferGeometry[] = [], frame = '#5b6468', shell = '#5e6343';
    out.push(box(frame, [.07, .07, 1.9], [-.26, .34, 0]), box(frame, [.07, .07, 1.9], [.26, .34, 0]));
    for (const z of [-.6, 0, .6]) out.push(box(frame, [.6, .07, .09], [0, .36, z]));
    for (const s of [-1, 1]) for (const z of [-.68, .68]) roller(out, s * .4, .17, z, .17, .09);
    out.push(piece(new CapsuleGeometry(.235, .95, 8, 20), shell, [0, .66, .1], AHEAD), piece(new ConeGeometry(.23, .5, 18), shell, [0, .66, -.78], [-Math.PI / 2, 0, 0]), piece(new TorusGeometry(.236, .014, 5, 24), '#c9a23c', [0, .66, .5]), piece(new TorusGeometry(.236, .014, 5, 24), '#c9a23c', [0, .66, -.3]), piece(pipe(.05, .12, .03, 10), '#8d8f8a', [0, .66, .88], AHEAD));
    for (let i = 0; i < 4; i++) out.push(box(shell, [.02, .26, .3], [Math.sin(i * Math.PI / 2 + .78) * .2, .66 + Math.cos(i * Math.PI / 2 + .78) * .2, -.98], [0, 0, -(i * Math.PI / 2 + .78)]));
    out.push(piece(new CylinderGeometry(.27, .27, .16, 4, 1, true), shell, [0, .66, -1.1], [Math.PI / 2, Math.PI / 4, 0]), line([0, .34, .95], [0, .8, 1.7], .02, frame), line([-.2, .8, 1.7], [.2, .8, 1.7], .02, frame));
    return join(out);
}

/** A gallery gun tub hung on the deck edge: a quadruple light gun, its shield, ready lockers and netting below. */
export function buildGunTub() {
    const out: BufferGeometry[] = [], grey = '#66747c', dark = '#39434a';
    out.push(piece(new CylinderGeometry(2.1, 2.1, .12, 26), dark, [0, 0, 0]), piece(new CylinderGeometry(2.1, 2.1, 1.1, 26, 1, true), grey, [0, .55, 0]), piece(new CylinderGeometry(2.04, 2.04, 1.1, 26, 1, true).scale(-1, 1, 1), '#58666e', [0, .55, 0]), piece(new TorusGeometry(2.08, .05, 6, 30), grey, [0, 1.1, 0], AHEAD));
    out.push(piece(pipe(.55, .5, .45, 18), dark, [0, .3, 0]), box(grey, [1.5, .5, .9], [0, .85, -.1]));
    for (const [x, y] of [[-.42, 1.15], [-.18, 1.15], [.18, 1.15], [.42, 1.15]]) out.push(piece(pipe(.045, 2.1, .036, 10), '#2a3034', [x, y + .55, .95], [Math.PI / 2 - .55, 0, 0]), piece(new ConeGeometry(.075, .2, 10, 1, true), '#2a3034', [x, y + 1.08, 1.8], [Math.PI / 2 - .55 + Math.PI, 0, 0]), box(dark, [.13, .3, .5], [x, y + .1, .05], [-.55, 0, 0]));
    for (const s of [-1, 1]) out.push(box(grey, [.6, .8, .04], [s * .55, 1.35, .4], [-.25, 0, 0]), box('#5f6b70', [.7, .5, .35], [s * 1.35, .3, -1.1], [0, s * .8, 0]), box('#4b3f2e', [.3, .08, .3], [s * .8, .8, -.45]));
    for (const s of [-1, 1]) out.push(line([s * 1.4, 0, 0], [0, -1.6, -1.6 * 0 - .2], .07, dark));
    return join(out);
}

/** The arresting wire on its little lifting legs, running across the deck. */
export function buildWire(wide: number) {
    const out: BufferGeometry[] = [line([-wide / 2, .16, 0], [wide / 2, .16, 0], .02, '#2d2f30')];
    for (const s of [-1, 1]) out.push(box('#4a5154', [.5, .14, .5], [s * wide / 2, .07, 0]), piece(pipe(.12, .1, .12, 12), '#7b8386', [s * wide / 2, .16, 0]));
    for (let i = 1; i < 6; i++) out.push(box('#4a5154', [.05, .15, .16], [-wide / 2 + wide * i / 6, .07, 0]));
    return join(out);
}

/** Wheel chocks, a coiled fuel hose, an extinguisher cart and a stand for working on engines. */
export function buildDeckClutter() {
    const out: BufferGeometry[] = [];
    for (let k = 0; k < 4; k++) out.push(piece(new TorusGeometry(.34 + k * .075, .035, 6, 26), '#2a2926', [0, .04 + (k % 2) * .05, 0], AHEAD));
    out.push(piece(pipe(.045, .4, .035, 8), '#a58a4a', [.6, .06, .2], [Math.PI / 2, 0, 1]));
    for (const [x, z] of [[1.2, .1], [1.3, .5]]) out.push(piece(slab([[-.2, 0], [.2, 0], [.05, .2], [-.05, .2]], .5, .01), '#c8a236', [x, 0, z], [0, x, 0]), line([x - .2, .1, z], [x + .2, .1, z + .4], .012, '#d8d2bb'));
    out.push(piece(new CapsuleGeometry(.16, .7, 5, 14), '#9d2f26', [-1.2, .62, 0], [.35, 0, 0]), piece(pipe(.05, .12, .05, 8), '#b9b4a2', [-1.2, 1.12, .2]), line([-1.2, 1.1, .2], [-1.0, .4, .5], .016, '#1d1d1c'));
    for (const s of [-1, 1]) roller(out, -1.2 + s * .22, .2, -.2, .2, .07);
    for (const s of [-1, 1]) for (const z of [-1, 1]) out.push(line([-2.6 + s * .5, 0, z * .5], [-2.6 + s * .32, 1.5, z * .28], .03, '#8f7328'));
    out.push(box('#a98c33', [.8, .05, .7], [-2.6, 1.5, 0])); for (let i = 0; i < 4; i++) out.push(line([-3.0, .3 + i * .3, .5 - i * .05], [-2.2, .3 + i * .3, .5 - i * .05], .022, '#8f7328'));
    return join(out);
}

/** The lens of a mast light and the signal lamp of the landing officer's platform, with his canvas windbreak. */
export function buildPlatformAft() {
    const out: BufferGeometry[] = [], frame = '#59666d';
    out.push(box('#4a4238', [2.2, .08, 1.8], [0, 0, 0]));
    for (let i = 0; i < 5; i++) out.push(line([-1.1 + i * .55, 0, -.9], [-1.1 + i * .55, 2.1, -.9], .03, frame));
    out.push(box('#8a8468', [2.2, 1.9, .03], [0, 1.1, -.88]), line([-1.1, 2.1, -.9], [1.1, 2.1, -.9], .03, frame));
    for (let i = 0; i < 7; i++) out.push(line([1.1 + i * .22, -.05, -.9], [1.1 + i * .22, -.05, .9], .014, '#6b6b60'), line([1.1, -.05, -.9 + i * .3], [2.42, -.05, -.9 + i * .3], .014, '#6b6b60'));
    out.push(piece(new SphereGeometry(.14, 10, 8), '#d9c98a', [-.9, 1.3, .7]), line([-.9, 0, .7], [-.9, 1.2, .7], .03, frame));
    return join(out);
}
