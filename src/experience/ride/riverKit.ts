/* The Delaware in the ice, Christmas night 1776: a Durham boat, floes, poles and what waits on the banks. In metres. */
import { BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry, SphereGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../battle/machines';
import { dice } from './track';

const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

export const BOAT = { half: 7.2, beam: 1.3, floor: .3 };
/** Half the width and the height of the side at a distance from the middle. */
export const girth = (z: number) => BOAT.beam * Math.max(0, 1 - Math.abs(z / BOAT.half) ** 3.6) ** .62;
const sheer = (z: number) => .82 + .42 * Math.abs(z / BOAT.half) ** 3;

/** A strip of planks between two lines that run along the boat. */
function skin(lines: ((z: number) => Triple)[], colour: string, inside = false) {
    const n = 40, spots: number[] = [];
    for (let i = 0; i < n; i++) for (let k = 0; k < lines.length - 1; k++) {
        const a = -BOAT.half + i / n * 2 * BOAT.half, b = -BOAT.half + (i + 1) / n * 2 * BOAT.half, p = lines[k](a), q = lines[k](b), r = lines[k + 1](a), s = lines[k + 1](b);
        spots.push(...(inside ? [p, r, q, q, r, s] : [p, q, r, q, s, r]).flat());
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(spots, 3));
    g.computeVertexNormals();
    return piece(g, colour);
}
export function buildDurham() {
    const out: BufferGeometry[] = [], black = '#24221f', wood = '#5b4a38', worn = '#77644c';
    for (const s of [-1, 1]) {
        const at = (k: number, y: (z: number) => number) => (z: number): Triple => [s * girth(z) * k, y(z), z];
        out.push(skin([at(.8, () => -.4), at(.98, () => .15), at(1, sheer)], black, s < 0), skin([at(.93, z => sheer(z) - .02), at(.9, () => .2), at(.78, () => BOAT.floor - .02)], wood, s > 0));
        // the walking boards on which the men with the poles go from bow to stern
        out.push(skin([at(.76, z => sheer(z) + .02), at(1.07, z => sheer(z) + .02)], worn, s < 0), skin([at(1.07, z => sheer(z) - .06), at(1.07, z => sheer(z) + .02)], worn, s < 0), skin([at(1.015, () => .38), at(1.015, () => .47)], '#8a7a5a', s < 0));
    }
    const floor = (k: number) => (z: number): Triple => [k * girth(z) * .84, BOAT.floor, z];
    out.push(skin([floor(-1), floor(1)], '#6a5842', true));
    for (let z = -6; z <= 6; z += .5) out.push(box([girth(z) * 1.64, .015, .03], [0, BOAT.floor + .008, z], '#4a3c2c'));
    for (const z of [-5.4, -2.4, 2.9, 5.3]) out.push(box([girth(z) * 1.8, .07, .3], [0, .74, z], worn));
    for (const s of [-1, 1]) out.push(piece(pipe(.09, 1.75, .06, 8), black, [0, .62, s * 7.16], [s * .16, 0, 0]));
    // the long sweep over the stern
    out.push(piece(pipe(.045, 5.4, .035, 8), '#8a7252', [.35, 1.25, -8.1], [Math.PI / 2 + .24, 0, .12]), box([.06, .34, 1.3], [.75, .5, -11.1], '#8a7252', [.24, .12, 0]));
    // snow has settled where nobody treads
    for (const [x, z, w, d] of [[0, 6.3, .5, .7], [0, -6.4, .4, .6], [.5, 5.35, .5, .24], [-.6, -5.4, .5, .24]]) out.push(piece(new SphereGeometry(.5, 10, 6), '#dfe7ee', [x, z > 0 ? .82 : .84, z], [0, 0, 0], [w, .14, d]));
    return join(out);
}
export const buildPole = () => join([piece(pipe(.024, 5.2, .02, 7), '#9a8260', [0, -.7, 0])]);

/** A broken sheet of river ice with snow on it; three shapes. */
export const buildFloe = (seed: number) => () => {
    const random = dice(seed), n = 11, out: BufferGeometry[] = [], rim = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + random() * .3, r = .78 + random() * .34; return [Math.cos(a) * r, Math.sin(a) * r] as const; });
    const sheet = (top: number, low: number, grow: number, colour: string) => {
        const g = new BufferGeometry(), p: number[] = [];
        for (let i = 0; i < n; i++) { const [ax, az] = rim[i], [bx, bz] = rim[(i + 1) % n], k = grow; p.push(0, top, 0, bx * k, top, bz * k, ax * k, top, az * k, ax * k, top, az * k, bx * k, top, bz * k, ax * k * 1.04, low, az * k * 1.04, bx * k, top, bz * k, bx * k * 1.04, low, bz * k * 1.04, ax * k * 1.04, low, az * k * 1.04); }
        g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.computeVertexNormals();
        out.push(piece(g, colour));
    };
    sheet(.16, -.3, 1, '#9db4bf'); sheet(.21, .15, .9, '#e6eef3');
    for (let i = 0; i < 5; i++) { const [x, z] = rim[(i * 2) % n]; out.push(piece(new IcosahedronGeometry(.16 + random() * .12, 0), i % 2 ? '#c3d3db' : '#e9f0f4', [x * .8, .22, z * .8], [random() * 3, random() * 3, 0], [1.3, .6, 1])); }
    return join(out);
};
/** Rough blocks pushed up along the bank. */
export function buildShoreIce() {
    const random = dice(12), out: BufferGeometry[] = [];
    for (let i = 0; i < 12; i++) out.push(box([.7 + random() * 1.3, .16 + random() * .14, .6 + random()], [(random() - .5) * 4, .1 + random() * .3, (random() - .5) * 1.7], ['#b8cbd4', '#dfe9ee', '#a4bac5'][i % 3], [(random() - .5) * .8, random() * 3, (random() - .5) * .8]));
    return join(out);
}
/** A lantern on a staff, as it was carried at the landings. */
export const buildStaff = () => join([piece(pipe(.03, 2.6, .026, 7), '#4a3a2b', [0, 1.3, 0]), box([.5, .03, .03], [.2, 2.5, 0], '#3a2f25'), box([.2, .03, .2], [.4, 2.1, 0], '#2f2a26'), piece(new ConeGeometry(.16, .13, 4), '#2f2a26', [.4, 2.43, 0], [0, Math.PI / 4, 0]), ...[[-.08, -.08], [.08, -.08], [-.08, .08], [.08, .08]].map(([x, z]) => box([.015, .26, .015], [.4 + x, 2.24, z], '#2f2a26'))]);
export const buildStaffFlame = () => join([piece(new SphereGeometry(.075, 9, 7), '#ffd08a', [.4, 2.23, 0])]);

/** A six-pounder on its field carriage, wheels, trail and all. */
export function buildSixPounder() {
    const wood = '#6d5a44', iron = '#33322f', brass = '#a8894c', out: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
        out.push(piece(new CylinderGeometry(.62, .62, .07, 28, 1, true), iron, [s * .72, .62, 0], [0, 0, Math.PI / 2]), piece(new CylinderGeometry(.6, .6, .06, 28, 1, true).scale(-1, 1, 1), wood, [s * .72, .62, 0], [0, 0, Math.PI / 2]), piece(new CylinderGeometry(.1, .1, .2, 12), wood, [s * .72, .62, 0], [0, 0, Math.PI / 2]));
        for (let i = 0; i < 12; i++) out.push(piece(pipe(.026, .56, .02, 6).translate(0, .3, 0), wood, [s * .72, .62, 0], [i / 12 * 6.283, 0, 0]));
        out.push(box([.1, .3, 1.1], [s * .2, .86, .02], wood));
    }
    out.push(piece(pipe(.05, 1.6, .05, 9), iron, [0, .62, 0], [0, 0, Math.PI / 2]), box([.24, .2, 2.1], [0, .5, -1.25], wood, [-.32, 0, 0]));
    out.push(piece(pipe(.13, 1.55, .095, 16), brass, [0, 1.02, .42], [Math.PI / 2 - .05, 0, 0]), piece(new SphereGeometry(.075, 10, 8), brass, [0, .98, -.44]), piece(new CylinderGeometry(.13, .13, .07, 16), brass, [0, 1.065, 1.18], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.055, .055, .02, 12), '#151413', [0, 1.067, 1.22], [Math.PI / 2, 0, 0]));
    return join(out);
}
