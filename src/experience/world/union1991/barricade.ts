/* What Moscow dragged into the street in August 1991, in metres. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
const ACROSS: Triple = [0, 0, Math.PI / 2];

/** One stretch of the barricade from `from` to `to` along x, piled round z = 0. */
function heap(out: BufferGeometry[], from: number, to: number, seed: number) {
    const rand = mulberry32(seed), long = to - from, between = (a: number, b: number) => a + rand() * (b - a);
    const concrete = ['#8d8b84', '#9b9991', '#7f7e78'], wood = ['#7b5a3a', '#8f6d47', '#5f4630', '#a08258'];
    for (let x = from + 1; x < to - .6; x += between(1.7, 2.5)) {
        const turn = between(-.35, .35);
        out.push(piece(box(2.2, .58, .6), concrete[Math.floor(rand() * 3)], [x, .29, between(-.5, .5)], [0, turn, 0]));
        if (rand() > .35) out.push(piece(box(2.1, .58, .58), concrete[Math.floor(rand() * 3)], [x + between(-.5, .5), .87, between(-.35, .35)], [between(-.08, .08), turn + between(-.4, .4), between(-.1, .1)]));
        for (const k of [-.6, .6]) out.push(piece(new TorusGeometry(.07, .014, 5, 10), '#54483d', [x + k, .62, 0], [0, turn, 0]));
    }
    // planks, doors, pipes and rails leaning every way
    for (let i = 0; i < long * 2.4; i++) {
        const x = between(from, to), z = between(-.9, .9), kind = rand(), lean: Triple = [between(-.6, .6), between(0, 3.1), between(-.75, .75)];
        if (kind < .42) out.push(piece(box(between(1.6, 3), .045, between(.12, .24)), wood[Math.floor(rand() * 4)], [x, between(.7, 1.6), z], lean));
        else if (kind < .7) out.push(piece(pipe(between(.03, .07), between(2, 3.6), .05, 9), ['#6b4a38', '#5a5f60', '#7c4a32'][Math.floor(rand() * 3)], [x, between(.7, 1.7), z], [lean[0], lean[1], Math.PI / 2 + lean[2]]));
        else if (kind < .84) out.push(piece(box(.62, .42, .42), wood[1], [x, between(.9, 1.5), z], [lean[0] * .4, lean[1], lean[2] * .4]), piece(box(.64, .05, .44), wood[2], [x, between(1, 1.6), z], [lean[0] * .4, lean[1], lean[2] * .4]));
        else out.push(piece(box(.84, .045, 2), ['#5f7a72', '#8a7a5c', '#94908a'][Math.floor(rand() * 3)], [x, 1.12, z], [between(-1.2, -.6), lean[1] * .3, lean[2] * .3]));
    }
    // reinforcing bars, paving stones, drums, a bench on its back
    for (let i = 0; i < long * 1.2; i++) out.push(piece(pipe(.012, between(1.4, 2.6), .012, 5), '#6e4430', [between(from, to), between(1, 1.7), between(-.6, .6)], [between(-.7, .7), 0, between(-.9, .9)]));
    for (let i = 0; i < long * 5; i++) out.push(piece(box(.24, .15, .18), concrete[Math.floor(rand() * 3)], [between(from, to), rand() > .7 ? .22 : .08, between(-1.7, 1.7)], [between(-.3, .3), between(0, 3), between(-.3, .3)]));
    for (let i = 0; i < long / 4; i++) {
        const x = between(from + .5, to - .5), z = between(-1.2, 1.2), upright = rand() > .4;
        out.push(piece(pipe(.29, .88, .29, 20), ['#3f5d6e', '#7a3a2c', '#5b6240'][i % 3], [x, upright ? .44 : .3, z], upright ? [0, 0, 0] : [Math.PI / 2, between(0, 3), 0]), piece(new TorusGeometry(.292, .014, 5, 20), '#2c2f30', [x, upright ? .6 : .3, z], upright ? [Math.PI / 2, 0, 0] : [0, 0, 0]));
    }
    const at = from + long * .55;
    for (const [y, z] of [[1.2, .3], [1.34, .22], [1.48, .14]]) out.push(piece(box(2.2, .06, .12), '#7d5b3a', [at, y, z], [.5, .2, .16]));
    for (const k of [-.8, .8]) out.push(piece(box(.07, .9, .5), '#2d302f', [at + k, 1.2, .2], [.5, .2, .16]));
}

/** Tram rails welded into a cross, as tank traps. */
function hedgehog(out: BufferGeometry[], x: number, z: number, turn: number) {
    for (const [a, b] of [[.95, 0], [-.95, 0], [0, 1]]) out.push(piece(box(.13, 2.3, .16), '#5e4636', [x, .78, z], b ? [.95, turn + 1.57, 0] : [0, turn, a]));
}

export function buildBarricade() {
    const out: BufferGeometry[] = [];
    heap(out, -9.6, 2.4, 11); heap(out, 9.8, 16.4, 23); heap(out, -40, -33.5, 31); heap(out, 28, 38, 47);
    for (const [x, z, t] of [[-6, -3.6, .3], [-1.4, -3.2, 1.2], [12.4, -3.4, .7], [16.5, -4, 2], [-13, -4, 1.7]]) hedgehog(out, x, z, t);
    // a felled lamp post across the top
    out.push(piece(pipe(.09, 7.6, .13, 10), '#59605f', [-3.4, 1.72, .1], [0, .08, 1.5]));
    return join(out);
}

/** The crates, cans, blankets and pans of a night in the open. */
export function buildCampThings() {
    const out: BufferGeometry[] = [], rand = mulberry32(6);
    // kitchen table with bread, a pan and enamel cups
    const x = -9, z = 4;
    out.push(piece(box(2.6, .05, .9), '#8c6a45', [x, .82, z]));
    for (const a of [-1.15, 1.15]) for (const b of [-.35, .35]) out.push(piece(box(.06, .8, .06), '#6a4e34', [x + a, .4, z + b]));
    for (let i = 0; i < 7; i++) out.push(piece(new SphereGeometry(.13, 12, 8), i % 2 ? '#a8713a' : '#8f5a2c', [x - 1.05 + i % 4 * .3, .91, z - .2 + (i > 3 ? .24 : 0)], [0, i, 0], [1.5, .75, 1]));
    out.push(piece(pipe(.22, .3, .24, 22), '#a5aaa8', [x + .55, 1, z]), piece(new TorusGeometry(.24, .015, 6, 22), '#d5d8d4', [x + .55, 1.15, z], [Math.PI / 2, 0, 0]), piece(pipe(.21, .01, .21, 22), '#7c4a24', [x + .55, 1.12, z]));
    for (let i = 0; i < 8; i++) out.push(piece(pipe(.045, .09, .05, 12), i % 3 ? '#e6e4dc' : '#5c7f96', [x + .9 + i % 3 * .12, .89, z - .28 + Math.floor(i / 3) * .16]));
    // the radio on its crate
    out.push(piece(box(.8, .55, .5), '#8a6a44', [11.4, .28, 4.6], [0, .3, 0]), piece(box(.5, .3, .15), '#2b2d30', [11.4, .72, 4.6], [0, .3, 0]), piece(box(.2, .2, .02), '#8f938f', [11.33, .72, 4.69], [0, .3, 0]), piece(pipe(.006, .7, .004, 5), '#cfd2d0', [11.6, 1.18, 4.5], [0, 0, -.4]));
    // seats: crates, a rolled blanket, planks on bricks
    for (const [cx, cz] of [[-15, 9], [12, 12], [2, 21]]) for (let i = 0; i < 5; i++) {
        const a = i * 1.26 + .5, px = cx + Math.cos(a) * 1.9, pz = cz + Math.sin(a) * 1.9;
        out.push(piece(box(.66, .36, .42), ['#8f6d47', '#7b5a3a'][i % 2], [px, .18, pz], [0, -a + 1.57, 0]), piece(box(.68, .04, .1), '#5f4630', [px, .37, pz], [0, -a + 1.57, 0]));
        if (i % 2) out.push(piece(pipe(.13, .7, .13, 12), ['#7a3b38', '#3e5a6e', '#6d6a44'][i % 3], [px + .5, .13, pz + .2], [Math.PI / 2, a, 0]));
    }
    // canvas shelters on poles
    for (const [cx, cz, c] of [[-21, 12, '#6f7455'], [21, 15, '#7d7a66']] as const) {
        for (const s of [-1, 1]) out.push(piece(box(3.8, .04, 2.1), c, [cx, 1.36, cz + s * .82], [s * .86, 0, 0]), piece(pipe(.035, 2.2, .035, 8), '#6a4e34', [cx + s * 1.8, 1.1, cz]));
        for (let i = 0; i < 3; i++) out.push(piece(box(1.1, .16, 1.8), ['#7a3b38', '#4a5f6e', '#80764e'][i], [cx - 1.2 + i * 1.2, .08, cz]));
    }
    for (let i = 0; i < 16; i++) out.push(piece(pipe(.035, .26, .03, 8), i % 2 ? '#3d5b3a' : '#cfd6d2', [rand() * 40 - 20, .13, rand() * 26 - 2], rand() > .5 ? [0, 0, 0] : ACROSS));
    return join(out);
}

/** Sheets of paper lying on the wet ground and pasted on whatever stands still. */
export function buildLeaflets() {
    const out: BufferGeometry[] = [], rand = mulberry32(91);
    for (let i = 0; i < 210; i++) {
        const near = i < 70, x = near ? 9 + rand() * 8 : rand() * 54 - 27, z = near ? 2 + rand() * 6 : rand() * 34 - 7;
        out.push(piece(box(.21, .004, .29), rand() > .2 ? '#e9e5d8' : '#d8cfb4', [x, .035 + rand() * .01, z], [(rand() - .5) * .16, rand() * 6, (rand() - .5) * .16]));
    }
    // the copying table: stacks of sheets under a plank
    out.push(piece(box(1.9, .05, .8), '#8c6a45', [13.4, .78, 6.4], [0, -.4, 0]), ...[-.8, .8].map(k => piece(box(.5, .76, .6), '#7b5a3a', [13.4 + k * .92, .38, 6.4 + k * .39], [0, -.4, 0])));
    for (let i = 0; i < 6; i++) out.push(piece(box(.23, .06 + i % 3 * .05, .31), '#efece0', [12.75 + i * .25, .84 + i % 3 * .025, 6.13 + i * .11], [0, -.4 + i % 2 * .1, 0]));
    return join(out);
}

/** Umbrellas over the people who stand at `spots`. */
export function umbrellas(spots: [number, number, string][]) {
    return () => {
        const out: BufferGeometry[] = [];
        spots.forEach(([x, z, colour], i) => {
            const lean: Triple = [Math.sin(i * 2.3) * .16, i * .7, Math.cos(i * 1.7) * .16], top = 2.12 + i % 3 * .05;
            out.push(piece(new ConeGeometry(.56, .2, 8, 1, true), colour, [x, top, z], lean), piece(new ConeGeometry(.555, .195, 8, 1, true).scale(-1, 1, 1), colour, [x, top - .012, z], lean));
            out.push(piece(pipe(.012, 1, .012, 6), '#3a3c3e', [x, top - .44, z], lean), piece(pipe(.008, .12, .003, 5), '#c9ccca', [x, top + .14, z], lean));
        });
        return join(out);
    };
}

/** Carnations, a jar of candles and three wreaths, laid at the foot of the barricade the next morning. */
export function buildFlowers() {
    const out: BufferGeometry[] = [], rand = mulberry32(3);
    for (let i = 0; i < 46; i++) {
        const x = (rand() - .5) * 2.6, z = (rand() - .5) * 1, a = (rand() - .5) * 1.1, red = rand() > .25 ? '#b3202a' : '#e9e2dc', long = .46;
        out.push(piece(pipe(.007, long, .007, 5), '#48663b', [x, .05 + rand() * .06, z], [Math.PI / 2 - .1, a, 0]));
        out.push(piece(new SphereGeometry(.042, 8, 6), red, [x + Math.sin(a) * long / 2, .1 + rand() * .06, z + Math.cos(a) * long / 2], [0, 0, 0], [1, .8, 1]), piece(new ConeGeometry(.03, .06, 7), '#5a7a45', [x + Math.sin(a) * long * .42, .08, z + Math.cos(a) * long * .42], [Math.PI / 2, a, 0]));
    }
    for (const x of [-1.15, 0, 1.15]) {
        out.push(piece(new TorusGeometry(.34, .085, 9, 30), '#33502f', [x, .46, -.72], [-.28, 0, 0]));
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; out.push(piece(new SphereGeometry(.055, 8, 6), i % 3 ? '#b3202a' : '#efe9e0', [x + Math.cos(a) * .34, .46 + Math.sin(a) * .33, -.64 - Math.sin(a) * .09])); }
        out.push(piece(box(.09, .52, .01), '#e8e6e0', [x - .1, .22, -.6], [-.28, 0, .12]));
    }
    for (let i = 0; i < 11; i++) out.push(piece(new CylinderGeometry(.035, .035, .12 + i % 3 * .04, 10), '#efe6cc', [-1.4 + i * .28, .07, .72 + i % 2 * .12]));
    return join(out);
}

/** Where those candles burn. */
export const FLAMES: Triple[] = Array.from({ length: 11 }, (_, i) => [-1.4 + i * .28, .17 + i % 3 * .04, .72 + i % 2 * .12]);
