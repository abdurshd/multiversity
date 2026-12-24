/* USS Mount McKinley, the command ship off Incheon, in metres: the bow points to +z, the waterline is y = 0 and the open flag bridge lies at FLAG. */
import {
    BoxGeometry, CapsuleGeometry, CylinderGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry,
} from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { buildLandingCraft, funnel, hull, ports, rails, turret } from '../ships';

export const FLAG = 17;
const GREY = '#87939a', LIGHT = '#9aa5aa', DARK = '#48545a', DECK = '#566267', GLASS = '#1e2f38', BRASS = '#a98b4e', CANVAS = '#a8a58f';
const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const ease = (t: number) => { const k = Math.min(Math.max(t, 0), 1); return k * k * (3 - 2 * k); };

/** Corners of the open bridge, seen from above: a square deck with a wing on each side. */
export const EDGE: readonly [number, number][] = [[4.4, 8.6], [7.2, 6.9], [10.6, 6.9], [10.6, 1.4], [7.2, 1.4], [7.2, -7.6]];

/** Hull, foredeck, deckhouses, funnel and derricks: what is seen from the bridge and from other ships. */
export function buildMcKinley() {
    const long = 140, deck = (s: number) => 8.4 + ease((s - .7) / .3) * 3.1 + ease((.12 - s) / .12) * .6, out: BufferGeometry[] = [];
    const body = hull({ long, beam: 19.2, deck, entry: .36, stern: .62, flare: .95, side: GREY, below: '#5e2b26', planks: DECK });
    out.push(body.shape);
    rails(out, body.half, long, deck, LIGHT);
    // three storeys of cabins and radio rooms under the bridge
    out.push(piece(slab([[-22, 8.4], [-22, 11.4], [14.2, 11.4], [14.2, 8.4]], 17.6, .2), GREY), piece(slab([[-19, 11.4], [-19, 14.2], [12.6, 14.2], [12.6, 11.4]], 15.6, .2), LIGHT), piece(slab([[-15.6, 14.2], [-15.6, 16.86], [8.2, 16.86], [8.2, 14.2]], 13.8, .2), GREY));
    for (const [y, wide, from, to] of [[11.4, 19, -23, 15], [14.2, 17.2, -20, 13.6]]) {
        out.push(box(DARK, [wide, .16, to - from], [0, y + .06, (from + to) / 2]));
        for (const side of [-1, 1]) {
            for (let z = from; z <= to; z += 1.9) out.push(box(LIGHT, [.06, 1.05, .06], [side * (wide / 2 - .05), y + .6, z]));
            for (const h of [.55, 1.08]) out.push(box(LIGHT, [.045, .045, to - from], [side * (wide / 2 - .05), y + h, (from + to) / 2]));
        }
        for (let x = -wide / 2; x <= wide / 2; x += 1.9) out.push(box(LIGHT, [.06, 1.05, .06], [x, y + .6, to]));
        for (const h of [.55, 1.08]) out.push(box(LIGHT, [wide, .045, .045], [0, y + h, to]));
    }
    ports(out, 9, 15, 10.2, 14.3, .5); ports(out, 9, 13.6, 13, 12.7, .6); ports(out, 11, 12.4, 15.7, 8.3, .8);
    for (const side of [-1, 1]) for (let i = 0; i < 11; i++) {
        out.push(piece(new CylinderGeometry(.2, .2, .06, 12), GLASS, [side * 8.84, 10.2, -20 + i * 3], ACROSS), piece(new CylinderGeometry(.2, .2, .06, 12), GLASS, [side * 7.84, 13, -17 + i * 2.7], ACROSS));
        if (i < 8) out.push(piece(new CapsuleGeometry(.34, 1.5, 4, 9), CANVAS, [side * 8.95, 12.6, -19 + i * 2.1], AHEAD));
    }
    funnel(out, [0, 14.2, -21], 13.6, 2.7, GREY, '#23292c', -.05);
    // king posts, booms and boats over the hatches, fore and aft
    for (const z of [24, 41, -34, -50]) {
        for (const side of [-1, 1]) {
            out.push(piece(pipe(.26, 13.5, .42, 12), GREY, [side * 4.4, 8.6 + 6.75, z]), piece(new CylinderGeometry(.5, .5, .9, 12), DARK, [side * 4.4, 22, z]));
            out.push(piece(pipe(.11, 13, .17, 8), LIGHT, [side * 3.4, 13.8, z + (z > 0 ? 5.4 : -5.4)], [(z > 0 ? 1 : -1) * 1.02, 0, side * .08]));
            out.push(piece(pipe(.025, 14.5, .025, 4), '#22282b', [side * 3.9, 19.6, z + (z > 0 ? 5.6 : -5.6)], [(z > 0 ? -1 : 1) * 1.22, 0, 0]));
        }
        out.push(box(GREY, [9.4, .6, .7], [0, 20.4, z]), box(DARK, [7.2, 1.05, 8.4], [0, 9.2, z + (z > 0 ? 8 : -8)]), box(CANVAS, [7, .14, 8.2], [0, 9.8, z + (z > 0 ? 8 : -8)]));
        for (const side of [-1, 1]) out.push(piece(pipe(.42, 1.3, .42, 12), DARK, [side * 2.2, 9.3, z + (z > 0 ? 2.4 : -2.4)], ACROSS), box(DARK, [1.2, .9, 1.2], [side * 3.2, 9.1, z + (z > 0 ? 2.4 : -2.4)]));
    }
    for (const z of [32.4, 49]) for (const side of [-1, 1]) out.push(buildLandingCraft().scale(.92, .92, .92).rotateY(Math.PI).translate(side * 1.95, 9.5, z));
    for (const side of [-1, 1]) {
        for (const z of [-3, -14]) {
            out.push(buildLandingCraft().scale(.9, .9, .9).translate(side * 10.4, 10.7, z));
            for (const d of [-3.4, 3.4]) out.push(piece(new TorusGeometry(1.7, .16, 8, 14, Math.PI), GREY, [side * 9.2, 13.4, z + d], [0, 0, 0]), piece(pipe(.18, 3.4, .18, 8), GREY, [side * 7.6, 11.8, z + d]));
        }
        // the numeral on the bow, anchors and hawse pipes
        const x = side * body.half(.915, .62) * .985;
        out.push(box('#e8ebe8', [.08, .34, 1.7], [x, 7.9, 58.1], [0, side * .42, side * -.16]), box('#e8ebe8', [.08, 2.6, .36], [x, 6.6, 58.1], [side * .3, side * .42, side * -.16]));
        out.push(piece(new TorusGeometry(.55, .16, 8, 14), DARK, [side * body.half(.95, .5), 7.4, 63], [0, side * 1.15, 0]));
        // twin forties in their tubs
        for (const z of [18.6, -27]) {
            out.push(piece(new CylinderGeometry(1.9, 1.8, 1.2, 20, 1, true), LIGHT, [side * 6.6, 12.2, z]), piece(new CylinderGeometry(1.86, 1.4, .2, 20), DARK, [side * 6.6, 11.6, z]), piece(pipe(.7, 3, .5, 12), GREY, [side * 6.6, 10, z]));
            for (const d of [-.26, .26]) out.push(piece(pipe(.07, 3, .1, 8), DARK, [side * 6.6 + d, 13.3, z + (z > 0 ? 1 : -1)], [(z > 0 ? 1 : -1) * 1.2, 0, 0]));
            out.push(box(GREY, [.9, .8, .9], [side * 6.6, 12.6, z]));
        }
    }
    out.push(piece(new CylinderGeometry(3.4, 3.9, 2.2, 20), GREY, [0, 11.2, 57])); turret(out, [0, 12.2, 57], 1, 1, 2.4, GREY);
    out.push(piece(new CylinderGeometry(3.2, 3.6, 1.6, 20), GREY, [0, 9.6, -61])); turret(out, [0, 10.3, -61], -1, 1, 2.4, GREY);
    out.push(piece(pipe(.05, 4.6, .07, 7), LIGHT, [0, 13.6, 70.4]));
    // the after mast with the air-search dish
    out.push(piece(pipe(.2, 17, .36, 12), GREY, [0, 23, -28]), piece(new LatheGeometry([[0, 0], [.9, .1], [1.8, .42], [2.6, .95]].map(([r, y]) => new Vector2(r, y)), 22), '#a9b2b2', [0, 32.4, -27.4], [1.35, 0, 0]));
    return join(out);
}

/** The open bridge with its bulwarks, house and mast: everything within the player's reach. Origin at the deck, bow to +z. */
export function buildBridge() {
    const out: BufferGeometry[] = [];
    // plates of the deck, a drain along the edge
    out.push(box(DECK, [14.4, .16, 14.6], [0, -.08, -.4]), box(DECK, [21.2, .16, 5.5], [0, -.08, 4.15]), box(DECK, [8.8, .16, 1.8], [0, -.08, 7.8]), piece(slab([[6.8, -.16], [6.8, 0], [8.6, 0], [8.6, -.16]], 9, 0), DECK));
    for (const side of [-1, 1]) out.push(piece(slab([[0, -.16], [0, 0], [3.28, 0], [3.28, -.16]], .1, 0), DARK, [side * 5.8, 0, 7.7], [0, side * 1.03, 0]), box(DECK, [2.6, .15, 1.5], [side * 5.2, -.085, 7.3]));
    for (let i = 0; i < 8; i++) out.push(box('#3f4a4f', [14.3, .014, .045], [0, .007, -6.6 + i * 1.9]));
    for (let i = -3; i <= 3; i++) for (let k = 0; k < 4; k++) out.push(box('#3f4a4f', [.045, .014, 1.86], [i * 2.1 + (k % 2) * .9, .007, -5.6 + k * 3.8]));
    // worn paths, a yellow line before the ladders, scuppers with rust under them
    for (const [x, z, w, d, tone] of [[-.4, -1.6, 2.1, 10, '#5f6b70'], [2, 4, 4, 1.4, '#616d72'], [-5, 3.3, 5, 1.2, '#5f6b70'], [5.6, -4, 1.1, 6, '#4f5a5f'], [-5.6, -3, 1, 5, '#505b60']] as const) out.push(box(tone, [w, .008, d], [x, .004, z]));
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) out.push(box('#c9a53c', [.9, .012, .1], [side * 6.6, .012, -6.6 + i * .3], [0, .6 * side, 0]), box('#7b4a31', [.34, .01, .5], [side * (i ? 6.8 : 10.2), .01, i ? -5 + i * 2.6 : 3.9]));
    // the magnetic compass in its binnacle, a hatch with its lid thrown back, coils of line, boxes of tracer
    out.push(piece(pipe(.2, .95, .3, 18), '#6b4a2c', [0, .48, 2.9]), piece(new SphereGeometry(.24, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), BRASS, [0, .95, 2.9]), piece(new CylinderGeometry(.33, .36, .07, 20), DARK, [0, .04, 2.9]));
    for (const side of [-1, 1]) out.push(piece(new SphereGeometry(.11, 14, 10), side > 0 ? '#a43a2c' : '#3d7a4e', [side * .36, .86, 2.9]), piece(pipe(.02, .16, .02, 8), BRASS, [side * .26, .86, 2.9], ACROSS));
    out.push(box(GREY, [1.5, .34, .08], [-3.1, .17, -2.1]), box(GREY, [1.5, .34, .08], [-3.1, .17, -3.5]), box(GREY, [.08, .34, 1.4], [-2.35, .17, -2.8]), box(GREY, [.08, .34, 1.4], [-3.85, .17, -2.8]), box('#241310', [1.4, .02, 1.3], [-3.1, .1, -2.8]), box(LIGHT, [.09, 1.4, 1.36], [-4.14, .98, -2.8], [0, 0, .28]));
    for (let i = 0; i < 5; i++) out.push(piece(new TorusGeometry(.33 - i * .012, .035, 7, 22), '#b49c6e', [3.7, .04 + i * .062, -3.4], AHEAD));
    for (let i = 0; i < 3; i++) out.push(piece(new TorusGeometry(.24 - i * .01, .03, 7, 20), '#a89064', [-6.3, .04 + i * .055, .1], AHEAD));
    for (const [x, y, z, t] of [[6.1, .14, .4, .1], [6.15, .42, .45, .2], [5.5, .14, .6, -.15], [-6.2, .14, -6, .1]]) out.push(box('#5c6243', [.52, .28, .3], [x, y, z], [0, t, 0]), box('#d2b54a', [.2, .05, .01], [x, y + .03, z + .155], [0, t, 0]));
    for (let i = 0; i < 6; i++) out.push(piece(new CapsuleGeometry(.15, .4, 4, 9), i % 2 ? '#7e8a80' : '#8a9086', [6.75, .9 + (i > 3 ? .24 : 0), -4.2 + (i % 4) * .36], AHEAD));
    // bulwarks with a sheltered lip, stiffened outside and lashed over with canvas inside
    for (const side of [-1, 1]) {
        const line: [number, number][] = [[0, 8.6], ...EDGE];
        for (let i = 0; i < line.length - 1; i++) {
            const [x, z] = line[i], [u, w] = line[i + 1], run = Math.hypot(u - x, w - z), turn = Math.atan2(u - x, w - z) * side, at: Triple = [side * (x + u) / 2, 0, (z + w) / 2];
            const on = (y: number): Triple => [at[0], y, at[2]];
            out.push(box(LIGHT, [.07, 1.16, run + .04], on(.58), [0, turn, 0]), box(GREY, [.17, .06, run + .1], on(1.18), [0, turn, 0]), box(DARK, [.14, .09, run], on(.05), [0, turn, 0]));
            for (let k = .5; k < run; k += 1.1) { const t = k / run; out.push(box(GREY, [.13, 1.1, .05], [side * (x + (u - x) * t), .56, z + (w - z) * t], [0, turn, 0])); }
        }
        // ladder down to the next deck
        out.push(box(LIGHT, [.06, 1.1, .06], [side * 6.9, .55, -7.4]));
        // lockers, bitts of cable, a reel, extinguishers
        out.push(box(GREY, [.62, .74, 2], [side * 6.72, .37, -3.6]), box(DARK, [.66, .05, 2.05], [side * 6.72, .76, -3.6]));
        out.push(piece(new CylinderGeometry(.09, .09, .52, 12), '#a43a2c', [side * 6.95, .5, -1.5]), piece(new CylinderGeometry(.09, .09, .52, 12), '#a43a2c', [side * 6.95, .5, -1.25]));
        // life ring on the inside of the wing
        out.push(piece(new TorusGeometry(.34, .09, 10, 22), '#ded9c8', [side * 10.45, .62, 5.6], [0, Math.PI / 2, 0]));
        for (let i = 0; i < 4; i++) out.push(piece(new TorusGeometry(.34, .098, 10, 5, .4), '#b2432f', [side * 10.45, .62, 5.6], [0, Math.PI / 2, i * Math.PI / 2]));
    }
    // the bridge house: doors, round windows, shelves of cable on its roof
    out.push(piece(slab([[-13.6, 0], [-13.6, 2.7], [-8, 2.7], [-7.7, 2.3], [-7.7, 0]], 9.2, .1), LIGHT), box(DARK, [9.8, .14, 6.6], [0, 2.78, -10.6]));
    for (const x of [-3.5, -2.3, -1.1, 1.9]) out.push(piece(new CylinderGeometry(.27, .27, .1, 20), GREY, [x, 1.72, -7.66], AHEAD), piece(new TorusGeometry(.27, .045, 8, 20), DARK, [x, 1.72, -7.6]));
    out.push(box(DARK, [1.14, 2.14, .1], [3.35, 1.1, -7.68]), box('#2a1512', [.9, 1.92, .08], [3.35, 1.1, -7.63]));
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) out.push(piece(new CylinderGeometry(.24, .24, .08, 18), GREY, [side * 4.62, 1.72, -9 - i * 1.5], ACROSS), piece(new TorusGeometry(.24, .04, 8, 18), DARK, [side * 4.66, 1.72, -9 - i * 1.5], [0, Math.PI / 2, 0]));
    out.push(piece(pipe(.05, 7, .05, 8), DARK, [-4.45, 1.3, -7.62], [0, 0, 0], [1, .36, 1]), box(GREY, [.34, .46, .2], [.4, 1.5, -7.6]), piece(new CylinderGeometry(.16, .24, .3, 16), GREY, [.4, 2.35, -7.5], [1.25, 0, 0]), box(BRASS, [.86, .2, .03], [-.55, 2.38, -7.62]));
    // roof: railing, searchlight, tripod mast with yards, wind vanes and the surface dish
    for (let x = -4.6; x <= 4.7; x += 1.15) out.push(box(LIGHT, [.05, 1, .05], [x, 3.3, -7.5]));
    for (const h of [3.3, 3.8]) out.push(box(LIGHT, [9.4, .04, .04], [0, h, -7.5]));
    out.push(piece(pipe(.24, 19, .4, 14), GREY, [0, 12, -10.4]));
    for (const side of [-1, 1]) out.push(piece(pipe(.13, 14.4, .2, 10), GREY, [side * 1.5, 9.4, -12.2], [.27, 0, side * .21]), piece(pipe(.015, 13.4, .015, 4), '#23292c', [side * 5.3, 8.6, -8.6], [-.14, 0, side * .13]), piece(pipe(.015, 13.6, .015, 4), '#23292c', [side * 5.9, 8.6, -8.4], [-.14, 0, side * .19]));
    out.push(piece(pipe(.09, 11, .09, 8), GREY, [0, 15.4, -10.4], ACROSS), piece(pipe(.07, 7, .07, 8), GREY, [0, 18.4, -10.4], ACROSS), piece(new CylinderGeometry(1.1, .8, .8, 18), LIGHT, [0, 13, -10.4]));
    out.push(piece(new CylinderGeometry(.62, .62, .5, 22), DARK, [-3, 3.7, -9], [1.3, 0, 0]), piece(new CylinderGeometry(.56, .56, .06, 22), '#cfd8d8', [-3, 3.78, -8.74], [1.3, 0, 0]), piece(pipe(.12, .9, .16, 10), GREY, [-3, 3.2, -9]));
    for (const [x, z, tall] of [[4, -9, 8], [-4.2, -12, 9.4], [3.2, -13, 7]]) out.push(piece(pipe(.015, tall, .04, 6), '#3a4448', [x, 2.8 + tall / 2, z]), piece(new CylinderGeometry(.09, .12, .3, 10), '#cfc6ae', [x, 3, z]));
    // gyro repeater, voice pipes and the plotting desk in the middle of the front
    out.push(piece(pipe(.13, 1, .2, 14), GREY, [-3.1, .5, 7.2]), piece(new CylinderGeometry(.24, .2, .22, 20), DARK, [-3.1, 1.1, 7.2]), piece(new CylinderGeometry(.2, .2, .03, 20), '#e9e3cf', [-3.1, 1.22, 7.2]), piece(new TorusGeometry(.21, .02, 6, 20), BRASS, [-3.1, 1.24, 7.2], AHEAD));
    for (const x of [-.5, -.15, .2]) out.push(piece(pipe(.035, 1.1, .035, 8), BRASS, [x, .55, 8.35]), piece(new CylinderGeometry(.085, .04, .16, 14), BRASS, [x, 1.16, 8.29], [.5, 0, 0]));
    return join(out);
}

/** The famous twenty-power binoculars on their pedestal, eyepieces at the back, pointing to +z. */
export function buildBigEyes() {
    const out: BufferGeometry[] = [piece(pipe(.13, 1.05, .19, 16), GREY, [0, .52, 0]), piece(new CylinderGeometry(.3, .32, .06, 18), DARK, [0, .03, 0]), box(DARK, [.44, .1, .16], [0, 1.1, 0])];
    for (const side of [-1, 1]) {
        out.push(box(DARK, [.05, .34, .12], [side * .24, 1.26, 0]), piece(pipe(.115, .74, .085, 18), DARK, [side * .125, 1.42, .22], [Math.PI / 2 + .0, 0, 0]), piece(new CylinderGeometry(.13, .13, .12, 18), '#31393d', [side * .125, 1.42, .6], AHEAD), piece(new CylinderGeometry(.11, .11, .02, 18), '#5f86a0', [side * .125, 1.42, .665], AHEAD));
        out.push(piece(pipe(.055, .3, .07, 14), DARK, [side * .075, 1.44, -.28], AHEAD), piece(new CylinderGeometry(.06, .05, .07, 14), '#15191b', [side * .065, 1.44, -.45], AHEAD));
        out.push(piece(pipe(.018, .3, .018, 8), '#23292c', [side * .3, 1.3, -.2], [.9, 0, side * .3]));
    }
    return join(out);
}

/** A twelve-inch signal lamp on its bracket, shining to +z. The shutter is a part of its own. */
export function buildLamp() {
    const out: BufferGeometry[] = [piece(pipe(.05, 1.2, .07, 12), GREY, [0, .6, 0]), piece(new TorusGeometry(.25, .028, 8, 20, Math.PI), GREY, [0, 1.42, 0], [Math.PI, 0, 0]), piece(new CylinderGeometry(.21, .19, .36, 22), DARK, [0, 1.44, 0], AHEAD), piece(new SphereGeometry(.19, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), DARK, [0, 1.44, -.17], [-Math.PI / 2, 0, 0]),
        piece(new TorusGeometry(.21, .025, 8, 22), LIGHT, [0, 1.44, .19]), box('#23292c', [.03, .03, .4], [.27, 1.36, -.2]), piece(new CylinderGeometry(.05, .05, .1, 10), '#23292c', [0, 1.68, -.02])];
    for (const y of [-1, 0, 1]) out.push(box('#d9d3b4', [.34, .02, .012], [0, 1.44 + y * .1, .2]));
    return join(out);
}

const SIGNALS = ['#b8352b', '#e2bd4a', '#e8e6da', '#2f5a96', '#23292c', '#4a7a52'];
/** The locker in which every signal flag has its own pigeonhole, open at the top. */
export function buildFlagBag() {
    const out: BufferGeometry[] = [box(GREY, [2.4, .8, .07], [0, .42, -.36]), box(GREY, [2.4, .56, .07], [0, .3, .36]), box(DARK, [2.4, .06, .74], [0, .05, 0])];
    for (const x of [-1.2, 1.2]) out.push(box(GREY, [.07, .72, .74], [x, .38, 0]));
    for (let i = 0; i < 13; i++) for (let j = 0; j < 3; j++) {
        const c = SIGNALS[(i * 5 + j * 2) % 6], d = SIGNALS[(i * 3 + j + 1) % 6];
        out.push(box(c, [.15, .16, .2], [-1.08 + i * .18, .62 - j * .07, -.24 + j * .22], [.3, 0, (i % 3 - 1) * .1]), box(d, [.155, .06, .205], [-1.08 + i * .18, .66 - j * .07, -.24 + j * .22], [.3, 0, (i % 3 - 1) * .1]));
    }
    return join(out);
}

/** A hoist of signal flags, hung from y = 0 downwards. */
export function buildHoist() {
    const out: BufferGeometry[] = [piece(pipe(.012, 6.4, .012, 4), '#3a4448', [0, -3.2, 0])];
    for (let i = 0; i < 5; i++) {
        const a = SIGNALS[(i * 2 + 1) % 6], b = SIGNALS[(i * 3) % 4 === (i * 2 + 1) % 6 ? 2 : (i * 3) % 4];
        const cloth = (wide: number, tall: number, x: number, y: number, lift: number, colour: string) => {
            const g = new PlaneGeometry(wide, tall, 8, 1), p = g.attributes.position;
            for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin((p.getX(k) + x) * 4.4 + i) * .09 * (p.getX(k) + x) + lift);
            g.computeVertexNormals();
            return piece(g, colour, [x, y, 0]);
        };
        const y = -.7 - i * 1.16;
        out.push(cloth(1.2, .92, .62, y, 0, a));
        if (i % 2) out.push(cloth(1.2, .3, .62, y, .012, b), cloth(1.2, .3, .62, y, -.012, b)); else out.push(cloth(.6, .46, .62, y, .012, b), cloth(.6, .46, .62, y, -.012, b));
    }
    return join(out);
}

/** The high swivel chair of the officer on watch, on its grating. */
export function buildWatchChair() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 7; i++) out.push(box('#7d6a4c', [1.3, .04, .09], [0, .2, -.54 + i * .18]));
    for (const x of [-.55, 0, .55]) out.push(box('#6b5a40', [.08, .16, 1.24], [x, .1, 0]));
    out.push(piece(pipe(.07, .4, .09, 14), GREY, [0, .42, 0]), box('#3b2f27', [.56, .09, .52], [0, .63, 0]), box('#3b2f27', [.54, .66, .08], [0, 1, -.27], [-.14, 0, 0]));
    for (const s of [-1, 1]) out.push(box('#5a4632', [.07, .05, .46], [s * .32, .88, -.02]), piece(pipe(.018, .28, .018, 8), GREY, [s * .32, .74, .16]));
    out.push(box(GREY, [.5, .04, .18], [0, .3, .46]));
    return join(out);
}

/** The slanted table with the chart of the approaches under its glass lid. */
export function buildChartTable() {
    const out: BufferGeometry[] = [box(GREY, [1.9, .84, .9], [0, .42, 0]), box('#6f5637', [2, .06, 1], [0, .92, 0], [.16, 0, 0]), box('#e6dfc6', [1.76, .012, .8], [0, .957, 0], [.16, 0, 0]),
        box('#9fb6b2', [1.02, .006, .74], [-.34, .966, 0], [.16, 0, 0]), box('#c6ab76', [.6, .007, .46], [.5, .967, .1], [.16, 0, 0]), box('#8f9d63', [.2, .008, .15], [-.1, .97, -.03], [.16, .4, 0])];
    for (let i = 0; i < 4; i++) out.push(box('#b2432f', [.36, .01, .014], [-.3 + i * .05, .974, .16 - i * .11], [.16, .5 - i * .1, 0]));
    out.push(piece(pipe(.012, .3, .012, 6), '#d9a441', [.62, .99, -.2], [Math.PI / 2, 0, .8]), piece(new CylinderGeometry(.04, .035, .1, 12), '#d8d2c0', [.86, 1, -.32]));
    return join(out);
}

/** A landing craft full of Marines: helmets, packs and rifle barrels between its sides. */
export function buildManned() {
    const out: BufferGeometry[] = [buildLandingCraft()];
    for (let i = 0; i < 9; i++) for (const x of [-1, -.34, .34, 1]) {
        const n = i * 4 + x * 3, z = -1.7 + i * .72, lean = Math.sin(n * 2.3) * .08, tall = 2.22 + Math.sin(n * 4.1) * .06;
        out.push(piece(new SphereGeometry(.155, 9, 6, 0, Math.PI * 2, 0, Math.PI * .56), i % 2 ? '#5c6243' : '#666c4c', [x + lean, tall, z], [.1, 0, lean]), piece(new SphereGeometry(.105, 8, 6), '#b98b69', [x + lean, tall - .06, z + .02]), piece(new CapsuleGeometry(.2, .34, 3, 8), '#5a6044', [x, tall - .52, z]));
        if ((i + x * 3) % 2 > .5) out.push(piece(pipe(.018, .9, .022, 5), '#3a2d20', [x + .2, tall - .1, z - .05], [.1, 0, -.12]));
    }
    return join(out);
}
