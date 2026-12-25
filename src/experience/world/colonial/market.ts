/* What stood in a Philadelphia street in 1776: a farmer's covered wagon, a gentleman's chaise, market tables under plain
   canvas and a printer's stand. In metres, facing +z. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, slab, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const OAK = '#8a6848', DARK = '#5a412d', IRON = '#35332f', LINEN = '#d9cfb6';

function wheel(r: number, at: Triple, spokes: number, colour: string) {
    const out: BufferGeometry[] = [piece(new TorusGeometry(r, .035, 6, 34), colour, at, [0, Math.PI / 2, 0], [1, 1, 1.5]), piece(new TorusGeometry(r + .03, .014, 5, 34), IRON, at, [0, Math.PI / 2, 0], [1, 1, 3.6]),
        piece(new CylinderGeometry(.09, .09, .26, 12), colour, at, [0, 0, Math.PI / 2]), piece(new CylinderGeometry(.05, .05, .32, 10), IRON, at, [0, 0, Math.PI / 2])];
    for (let i = 0; i < spokes; i++) { const a = i / spokes * Math.PI * 2; out.push(piece(new CylinderGeometry(.018, .026, r - .06, 6), colour, [at[0], at[1] + Math.cos(a) * r * .52, at[2] + Math.sin(a) * r * .52], [a, 0, 0])); }
    return out;
}

/** The blue farm wagon with a linen top that brought flour down from Lancaster. */
export function buildWagon() {
    const out: BufferGeometry[] = [], blue = '#3f5e70', red = '#8c3a2c';
    for (const s of [-1, 1]) {
        out.push(...wheel(.7, [s * .82, .73, -1.15], 14, red), ...wheel(.55, [s * .82, .58, 1.2], 12, red));
        out.push(piece(slab([[-1.95, 1.02], [-2.15, 1.72], [-1.2, 1.55], [0, 1.48], [1.2, 1.55], [2.1, 1.75], [1.85, 1.02], [0, .92]], .06, .01), blue, [s * .56, 0, 0]));
        for (const z of [-1.5, -.75, 0, .75, 1.5]) out.push(piece(new BoxGeometry(.05, .62, .07), '#2f4857', [s * .6, 1.24, z]));
    }
    out.push(piece(new BoxGeometry(1.1, .08, 3.8), OAK, [0, 1, 0]), piece(new BoxGeometry(1.12, .6, .06), blue, [0, 1.36, 1.98], [-.25, 0, 0]), piece(new BoxGeometry(1.12, .6, .06), blue, [0, 1.36, -2], [.25, 0, 0]));
    for (const z of [-1.15, 1.2]) out.push(piece(new CylinderGeometry(.05, .05, 1.6, 8), DARK, [0, z < 0 ? .73 : .58, z], [0, 0, Math.PI / 2]), piece(new BoxGeometry(.9, .16, .16), DARK, [0, .86, z]));
    out.push(piece(new CylinderGeometry(.04, .05, 3, 8), OAK, [0, .74, 3], [Math.PI / 2 - .04, 0, 0]), piece(new CylinderGeometry(.03, .03, 1.5, 7), OAK, [0, .84, 2.35], [0, 0, Math.PI / 2]));
    // the top, stretched over hoops and drawn in at both ends
    const cover = new PlaneGeometry(1, 1, 26, 60), p = cover.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const a = (p.getX(i) + .5) * Math.PI, v = p.getY(i) * 2, hoop = .925 + .075 * Math.abs(Math.cos(v * Math.PI * 2.5)) ** .5 + .006 * Math.sin(a * 9 + v * 21), r = (.62 + .03 * v * v) * hoop;
        p.setXYZ(i, Math.cos(a) * r, 1.5 + Math.sin(a) * (1.02 + v * v * .16) * hoop, v * 2.2 + Math.sign(v) * Math.max(0, Math.abs(v) - .7) * Math.sin(a) * .7);
    }
    cover.computeVertexNormals();
    out.push(piece(cover, LINEN));
    const rand = mulberry32(5);
    for (let i = 0; i < 7; i++) out.push(piece(new SphereGeometry(.26, 10, 7), i % 2 ? '#d8caa4' : '#c8b88e', [(i % 3 - 1) * .34, 1.24 + rand() * .1, -1.8 + i * .22], [rand(), rand(), 0], [1, .7, 1.3]));
    return join(out);
}

/** A two-wheeled chaise with a leather hood. */
export function buildChaise() {
    const out: BufferGeometry[] = [], paint = '#5c2a27';
    for (const s of [-1, 1]) {
        out.push(...wheel(.66, [s * .72, .69, 0], 14, '#c4a35a'), piece(slab([[-.5, .72], [-.55, 1.5], [-.3, 1.5], [-.2, 1.12], [.42, 1.08], [.55, .72]], .05, .01), paint, [s * .5, 0, 0]));
        out.push(piece(new CylinderGeometry(.028, .035, 2.7, 7), OAK, [s * .42, .92, 1.7], [Math.PI / 2 - .05, 0, 0]));
        out.push(piece(slab([[-.62, 1.5], [-.7, 2.15], [-.4, 2.42], [.2, 2.36], [.1, 2.2], [-.25, 1.5]], .04, .01), '#26211f', [s * .52, 0, 0]));
    }
    out.push(piece(new BoxGeometry(1, .06, 1), DARK, [0, .76, 0]), piece(new BoxGeometry(.98, .18, .5), '#7a5a3c', [0, 1.12, -.24]), piece(new BoxGeometry(.98, .7, .07), '#7a5a3c', [0, 1.45, -.5], [-.12, 0, 0]));
    out.push(piece(new BoxGeometry(1.08, .05, .72), '#26211f', [0, 2.4, -.12], [-.1, 0, 0]), piece(new BoxGeometry(1.08, .72, .05), '#26211f', [0, 2, -.68], [.1, 0, 0]), piece(new BoxGeometry(1.06, .36, .04), '#26211f', [0, .98, .58], [.3, 0, 0]), piece(new CylinderGeometry(.04, .04, 1.6, 8), IRON, [0, .69, 0], [0, 0, Math.PI / 2]));
    return join(out);
}

const barrel = (at: Triple, k = 1): BufferGeometry[] => {
    const size: Triple = [k, k, k], spot = (y: number): Triple => [at[0], at[1] + y * k, at[2]];
    return [piece(new LatheGeometry([[.215, 0], [.26, .12], [.285, .3], [.26, .48], [.215, .6]].map(([r, h]) => new Vector2(r, h)), 18), '#86633f', at, undefined, size), piece(new CylinderGeometry(.21, .21, .02, 18), '#a07e55', spot(.58), undefined, size),
        ...[[.04, .238], [.16, .272], [.44, .272], [.56, .238]].map(([y, r]) => piece(new CylinderGeometry(r, r, .035, 18, 1, true), IRON, spot(y), undefined, size))];
};

/** A market table under a canvas fly. `papers` makes it the printer's. */
export function buildStall(papers: boolean, seed: number) {
    const rand = mulberry32(seed), out: BufferGeometry[] = [], wide = 3.4;
    for (const x of [-wide / 2, wide / 2]) for (const [z, h] of [[-.85, 2.55], [.95, 2.15]]) out.push(piece(new CylinderGeometry(.045, .06, h, 7), OAK, [x, h / 2, z], [0, 0, (rand() - .5) * .03]));
    for (const [z, h] of [[-.85, 2.52], [.95, 2.12]]) out.push(piece(new CylinderGeometry(.035, .035, wide + .3, 7), OAK, [0, h, z], [0, 0, Math.PI / 2]));
    const fly = new PlaneGeometry(wide + .35, 2.5, 26, 14).rotateX(-Math.PI / 2), p = fly.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (wide / 2), v = p.getZ(i) / 1.25; p.setXYZ(i, p.getX(i), 2.36 - v * .27 - (1 - u * u) * (1 - v * v) * .13 + Math.sin(u * 8 + v * 3) * .015 - (Math.abs(v) > .85 ? (Math.abs(v) - .85) * 1.1 * (1 + .3 * Math.sin(u * 14)) : 0), p.getZ(i) + .05); }
    fly.computeVertexNormals();
    out.push(piece(fly, papers ? '#cfc2a4' : '#c5b594'));
    for (let i = 0; i < 4; i++) out.push(piece(new BoxGeometry(wide - .3, .045, .2), i % 2 ? '#94714e' : '#87653f', [0, .84, .2 + i * .205]));
    for (const x of [-1.4, 0, 1.4]) out.push(piece(new BoxGeometry(.07, .84, .07), DARK, [x, .42, .24], [.16, 0, 0]), piece(new BoxGeometry(.07, .84, .07), DARK, [x, .42, .78], [-.16, 0, 0]));
    if (papers) {
        // sheets drying on a line, more in piles, type in its case
        out.push(piece(new CylinderGeometry(.008, .008, wide, 4), '#b9a27a', [0, 1.92, .9], [0, 0, Math.PI / 2]));
        for (let i = 0; i < 7; i++) { const x = -1.42 + i * .475, lean = (rand() - .5) * .16; out.push(piece(new BoxGeometry(.34, .48, .006), '#eee3c8', [x, 1.68, .91], [lean, 0, 0]), piece(new BoxGeometry(.25, .035, .008), '#3a332c', [x, 1.85, .915 + lean * .15], [lean, 0, 0])); for (let k = 0; k < 2; k++) for (let l = 0; l < 9; l++) out.push(piece(new BoxGeometry(.115, .008, .008), '#6f6353', [x - .068 + k * .136, 1.8 - l * .036, .915 - (l - 3) * .036 * lean], [lean, 0, 0])); }
        for (let i = 0; i < 5; i++) { const x = -1.3 + i * .52, n = 3 + Math.floor(rand() * 6); for (let k = 0; k < n; k++) out.push(piece(new BoxGeometry(.36, .018, .5), k % 2 ? '#efe5cb' : '#e2d6b8', [x, .875 + k * .02, .5], [0, (rand() - .5) * .16, 0])); out.push(piece(new BoxGeometry(.27, .004, .06), '#3a332c', [x, .877 + n * .02, .36])); }
        out.push(piece(new BoxGeometry(.6, .1, .44), DARK, [1.32, .92, .5], [.12, 0, 0]), ...barrel([-2.1, 0, .5], 1.5));
    } else {
        const crops: [string, number][] = [['#8a9a4c', .085], ['#c9742c', .06], ['#a83a2c', .07], ['#d3b56a', .075], ['#6f8a45', .1], ['#b98d50', .06]];
        for (let i = 0; i < 6; i++) {
            const x = -1.35 + i * .54, [colour, r] = crops[(i + seed) % 6];
            out.push(piece(new CylinderGeometry(.24, .18, .16, 14, 1, true), '#a98354', [x, .95, .5]), piece(new CylinderGeometry(.18, .18, .02, 14), '#8f6c43', [x, .89, .5]), piece(new TorusGeometry(.24, .018, 5, 16), '#8f6c43', [x, 1.03, .5], [Math.PI / 2, 0, 0]));
            for (let k = 0; k < 13; k++) { const a = k * 2.4, q = Math.sqrt(k / 13) * .19; out.push(piece(new SphereGeometry(r, 8, 6), colour, [x + Math.cos(a) * q, 1.02 + (.19 - q) * .5, .5 + Math.sin(a) * q])); }
        }
        for (let i = 0; i < 5; i++) out.push(piece(new CylinderGeometry(.008, .008, .25, 4), '#8a7550', [-1.2 + i * .6, 1.98, .92]), piece(i % 2 ? new SphereGeometry(.1, 10, 8) : new ConeGeometry(.1, .34, 10), i % 2 ? '#c9b287' : '#8c4a35', [-1.2 + i * .6, 1.76, .92], [i % 2 ? 0 : Math.PI, 0, 0], [1, i % 2 ? 1.5 : 1, 1]));
        out.push(...barrel([-2.1, 0, .7], 1.6), ...barrel([-2.3, 0, -.2], 1.6), ...barrel([2.15, 0, .3], 1.5));
        for (let i = 0; i < 3; i++) out.push(piece(new SphereGeometry(.28, 10, 7), i % 2 ? '#cbbb95' : '#b7a57c', [2.4 + (i % 2) * .4, .2, -.4 + i * .5], [0, i, .1], [1, .72, 1.25]));
    }
    return join(out);
}

/** A split-rail and post fence for the yard, one length. */
export function buildFence(long: number) {
    const out: BufferGeometry[] = [], rand = mulberry32(17), n = Math.round(long / 2.1);
    for (let i = 0; i <= n; i++) out.push(piece(new CylinderGeometry(.07, .08, 1.2, 8), '#6d533b', [-long / 2 + i * long / n, .6, 0], [0, rand(), (rand() - .5) * .05]), piece(new ConeGeometry(.085, .1, 8), '#7d6146', [-long / 2 + i * long / n, 1.24, 0]));
    for (let i = 0; i < n; i++) for (const y of [.45, .92]) out.push(piece(new BoxGeometry(long / n + .1, .1, .05), rand() > .5 ? '#86694a' : '#785c40', [-long / 2 + (i + .5) * long / n, y, .05], [0, 0, (rand() - .5) * .03]));
    return join(out);
}
