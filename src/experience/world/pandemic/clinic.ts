/* Furniture of the emergency ward in Wuhan and of the square's triage post, in metres. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { join, piece, pipe } from '../../battle/machines';

export const STEEL = '#aeb9bd', SHELL = '#e8ecea', DARK = '#23292d', TEAL = '#4a8f8c', OAK = '#b9966a';
export const box = (w: number, h: number, d: number, r = .012) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));

/** Pleated cotton on a rail, hung along z. `gather` is how much it is drawn together. */
export function buildCurtain(long: number, high: number, gather = 1, tone = '#7fb9b4') {
    const pleats = Math.round(long * 9 * gather), g = new PlaneGeometry(long, high, pleats * 8, 6), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) / long + .5, v = p.getY(i) / high + .5;
        p.setXYZ(i, Math.sin(u * pleats * Math.PI * 2) * (.028 + .03 * (1 - v)) + Math.sin(u * 7) * .02 * (1 - v), p.getY(i), p.getX(i));
    }
    g.computeVertexNormals();
    const out: BufferGeometry[] = [piece(g, tone, [0, .32 + high / 2, 0]), piece(box(.03, .03, long + .1), STEEL, [0, high + .46, 0])];
    for (let i = 0; i < pleats; i++) out.push(piece(new BoxGeometry(.006, .13, .006), '#dfe6e4', [0, high + .385, -long / 2 + (i + .5) / pleats * long]));
    return join(out);
}

/** The nurses' counter: a curved front, a lower work surface behind it, and everything that lies on it. */
export function buildStation() {
    const out: BufferGeometry[] = [];
    out.push(piece(box(2.9, 1.02, .16, .03), SHELL, [0, .51, .34]), piece(box(3.02, .045, .42, .02), OAK, [0, 1.07, .3]), piece(box(2.9, .1, .17, .02), TEAL, [0, .9, .35]), piece(box(2.9, .1, .15, .01), '#59676b', [0, .05, .34]));
    for (const s of [-1, 1]) out.push(piece(box(.16, 1.02, 1.1, .03), SHELL, [s * 1.42, .51, -.14]), piece(box(.3, .045, 1.2, .02), OAK, [s * 1.42, 1.07, -.14]));
    for (let i = 0; i < 9; i++) out.push(piece(new BoxGeometry(.012, .74, .01), '#cdd6d4', [-1.2 + i * .3, .46, .423]));
    out.push(piece(box(2.7, .04, .7, .01), '#dfe5e4', [0, .74, -.14]));
    for (const x of [-.78, .12]) {
        out.push(piece(box(.54, .33, .035, .012), DARK, [x, 1.05, -.1], [-.08, 0, 0]), piece(box(.05, .16, .04), DARK, [x, .84, -.12]), piece(box(.22, .015, .16), DARK, [x, .768, -.12]), piece(box(.44, .018, .14), '#d7dcda', [x, .772, -.36]), piece(box(.06, .025, .1, .012), '#d7dcda', [x + .32, .772, -.36]));
    }
    // files, a telephone, gloves, a pump bottle and a tray of tubes on the counter
    for (let i = 0; i < 9; i++) out.push(piece(box(.035, .27 + i % 3 * .02, .2, .004), ['#4f86a8', '#c9a24f', '#a8443a', '#4a8f8c'][i % 4], [.78 + i * .042, .9, -.2], [0, 0, i === 8 ? -.18 : 0]));
    out.push(piece(box(.18, .06, .2, .02), '#3a4448', [1.12, 1.125, .3]), piece(box(.06, .045, .2, .02), '#23292d', [1.07, 1.17, .3]), piece(box(.13, .09, .24, .008), '#4f86a8', [-1.1, 1.135, .3]), piece(box(.05, .012, .1), '#eef4f4', [-1.1, 1.184, .3]));
    out.push(piece(pipe(.035, .15, .035, 16), '#f4f6f2', [-.86, 1.165, .32]), piece(pipe(.011, .05, .011, 8), '#4f86a8', [-.86, 1.265, .32]), piece(box(.05, .012, .018, .004), '#4f86a8', [-.88, 1.29, .32]));
    out.push(piece(box(.34, .03, .24, .01), STEEL, [.3, 1.107, .3])); for (let i = 0; i < 12; i++) out.push(piece(pipe(.009, .08, .009, 8), i % 3 ? '#d8d0e0' : '#8a2f3a', [.18 + i % 6 * .048, 1.15, .25 + Math.floor(i / 6) * .09]), piece(pipe(.0105, .022, .0105, 8), i % 3 ? '#6f5aa8' : '#c84a3a', [.18 + i % 6 * .048, 1.198, .25 + Math.floor(i / 6) * .09]));
    out.push(piece(box(.23, .012, .31, .003), '#f2efe4', [-.4, 1.1, .3], [0, .2, 0]), piece(box(.24, .004, .32, .002), '#8a5f3a', [-.4, 1.094, .3], [0, .2, 0]));
    return join(out);
}

/** Dr Lin's desk, seen from the visitor's side at -x; she sits on its far side. Long axis along z. */
export function buildDoctorDesk() {
    const out: BufferGeometry[] = [piece(box(.82, .035, 1.9, .012), OAK, [0, .75, 0]), piece(box(.03, .5, 1.7), '#a98658', [.2, .48, 0])];
    for (const s of [-1, 1]) out.push(piece(box(.66, .73, .42, .01), '#dfe5e4', [.04, .365, s * .7]));
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) out.push(piece(box(.012, .2, .37, .004), '#eef2f0', [-.295, .15 + i * .225, s * .7]), piece(box(.018, .014, .12, .004), STEEL, [-.305, .21 + i * .225, s * .7]));
    // screen, keys, mouse
    out.push(piece(box(.035, .36, .6, .012), DARK, [.24, 1.05, -.36], [0, 0, .08]), piece(box(.04, .18, .06), DARK, [.26, .85, -.36]), piece(box(.18, .014, .26), DARK, [.25, .775, -.36]), piece(box(.15, .018, .46), '#33393d', [-.06, .778, -.36]), piece(box(.1, .028, .06, .013), '#33393d', [-.06, .78, -.02]));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 13; k++) out.push(piece(new BoxGeometry(.024, .006, .026), '#4c555a', [-.105 + r * .031, .79, -.56 + k * .033]));
    // telephone, papers, a flask of tea, a stethoscope and a lamp
    out.push(piece(box(.22, .05, .18, .02), '#8c3430', [.02, .792, .36], [0, 0, .14]), piece(box(.05, .04, .22, .018), '#75231f', [.09, .85, .36]));
    for (const [x, z, t] of [[-.16, .62, .2], [-.1, .7, -.1], [-.18, .2, .4]]) out.push(piece(box(.21, .004, .297, .001), '#f6f3ea', [x, .77 + t * .004, z], [0, t, 0]));
    out.push(piece(pipe(.038, .2, .036, 20), '#a8332c', [.26, .87, .16]), piece(pipe(.036, .045, .036, 20), '#d8dcd8', [.26, .99, .16]), piece(new TorusGeometry(.1, .008, 8, 30), '#26323a', [.2, .776, .74], [Math.PI / 2, 0, 0]), piece(pipe(.024, .014, .024, 18), STEEL, [.12, .78, .66]));
    out.push(piece(pipe(.075, .02, .08, 24), '#2f4a52', [.3, .777, .52]), piece(pipe(.009, .38, .009, 8), '#2f4a52', [.3, .96, .52]), piece(pipe(.009, .26, .009, 8), '#2f4a52', [.2, 1.16, .52], [0, 0, 1.2]), piece(new CylinderGeometry(.03, .085, .1, 22, 1, true), '#2f4a52', [.08, 1.18, .52], [0, 0, -.3]));
    return join(out);
}

/** An office chair on a star of castors. */
export function buildChair(tone = '#3f6f7f') {
    const out: BufferGeometry[] = [piece(pipe(.028, .3, .028, 12), DARK, [0, .28, 0]), piece(box(.5, .08, .48, .035), tone, [0, .47, 0]), piece(box(.46, .56, .07, .035), tone, [0, .86, -.24], [-.13, 0, 0]), piece(box(.06, .3, .03), DARK, [0, .6, -.265])];
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; out.push(piece(box(.045, .03, .28), DARK, [Math.sin(a) * .15, .1, Math.cos(a) * .15], [0, a, 0]), piece(new SphereGeometry(.035, 10, 8), DARK, [Math.sin(a) * .28, .036, Math.cos(a) * .28])); }
    for (const s of [-1, 1]) out.push(piece(box(.05, .025, .28, .012), DARK, [s * .28, .68, .02]), piece(box(.03, .2, .04), DARK, [s * .28, .58, 0]));
    return join(out);
}

/** The oxygen cylinder on its trolley. */
export function buildOxygen() {
    const out: BufferGeometry[] = [piece(new LatheGeometry([[0, .06], [.09, .06], [.095, .1], [.095, 1.02], [.07, 1.1], [.03, 1.14], [.03, 1.2], [0, 1.2]].map(([r, y]) => new Vector2(r, y)), 24), '#3f7f9c'), piece(pipe(.045, .05, .045, 16), '#c9a24f', [0, 1.22, 0]), piece(pipe(.05, .02, .05, 20), '#f2f4f2', [.09, 1.21, .02], [Math.PI / 2, 0, 0])];
    out.push(piece(box(.3, .025, .22), STEEL, [0, .05, 0]), piece(new TorusGeometry(.1, .008, 6, 24), STEEL, [0, .7, 0], [Math.PI / 2, 0, 0]));
    for (const s of [-1, 1]) out.push(piece(pipe(.011, 1.2, .011, 8), STEEL, [s * .12, .64, -.1]), piece(new TorusGeometry(.055, .018, 8, 18), DARK, [s * .16, .075, -.1], [0, Math.PI / 2, 0]));
    return join(out);
}

/** A pair of swing doors with round windows and steel plates, in a red frame. */
export function buildWardDoors() {
    const out: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
        out.push(piece(box(.09, 2.32, .2), '#b5332a', [s * .82, 1.16, 0]), piece(box(.74, 2.18, .05, .01), '#dfe7e5', [s * .385, 1.1, 0]), piece(box(.6, .34, .056), STEEL, [s * .385, .24, 0]), piece(box(.12, .34, .06), STEEL, [s * .1, 1.06, 0]));
        out.push(piece(new TorusGeometry(.17, .02, 10, 32), STEEL, [s * .385, 1.56, .028]), piece(pipe(.165, .052, .165, 32), '#7fb0bd', [s * .385, 1.56, 0], [Math.PI / 2, 0, 0]));
    }
    out.push(piece(box(1.73, .14, .2), '#b5332a', [0, 2.36, 0]));
    return join(out);
}

/** Middles of the windows in the wall towards the street. */
const PANES = [-5.75, -2.75, 3.75, 6.35] as const;
/** How wide, how high and how far up each is. */
export const PANE = [2.3, 1.55, 1.02] as const;
/** The wall towards the street, seen from the ward: aluminium windows with blinds, radiators under them, and room for a pair of doors at x = .55. */
export function buildStreetWall(wide: number, high: number) {
    const out: BufferGeometry[] = [], [w, h, up] = PANE, white = '#eef1ef', wall = '#c3d0ce', top = up + h;
    const slab = (x0: number, x1: number, y0: number, y1: number, tone = wall, deep = .16, z = .08) => out.push(piece(new BoxGeometry(x1 - x0, y1 - y0, deep), tone, [(x0 + x1) / 2, (y0 + y1) / 2, z]));
    const left = .55 - .92, right = .55 + .92;
    slab(-wide / 2, left, 0, up); slab(right, wide / 2, 0, up); slab(-wide / 2, wide / 2, top, high); slab(left, right, 2.42, top);
    slab(-wide / 2, left, .0, .32, '#5f8f8c', .04, -.02); slab(right, wide / 2, 0, .32, '#5f8f8c', .04, -.02);
    const edges = [-wide / 2, ...PANES.flatMap(x => [x - w / 2, x + w / 2]), wide / 2];
    for (let i = 0; i < edges.length; i += 2) {
        const [from, to] = [edges[i], edges[i + 1]];
        if (from < .55 && to > .55) { slab(from, left, up, top); slab(right, to, up, top); } else if (to > from) slab(from, to, up, top);
    }
    PANES.forEach((x, i) => {
        for (const s of [-1, 1]) out.push(piece(box(.06, h, .1), white, [x + s * (w / 2 - .03), up + h / 2, .03]));
        out.push(piece(box(w, .06, .1), white, [x, top - .03, .03]), piece(box(w, .06, .1), white, [x, up + .03, .03]), piece(box(.05, h, .08), white, [x + (i % 2 ? .28 : -.28), up + h / 2, .03]), piece(box(w + .16, .04, .26), '#dfe5e3', [x, up - .01, -.05]));
        // a blind let down a different way at each window
        const drop = [.5, .24, .74, .34][i];
        out.push(piece(pipe(.035, w - .08, .035, 14), '#cfd6d4', [x, top - .06, -.06], [0, 0, Math.PI / 2]), piece(new BoxGeometry(w - .14, drop, .008), '#dcdcd0', [x, top - .06 - drop / 2, -.06]), piece(box(w - .12, .025, .025), '#b9c1bf', [x, top - .06 - drop, -.06]));
        // the radiator
        for (let k = 0; k < 15; k++) out.push(piece(box(.085, .52, .1, .03), white, [x - .74 + k * .106, .56, -.09]));
        out.push(piece(pipe(.018, .46, .018, 10), '#d8dedc', [x + .84, .23, -.09]));
    });
    // hand rail and bumper, as along the ward
    for (const [from, to] of [[-wide / 2, left - .1], [right + .1, wide / 2]]) out.push(piece(box(to - from, .02, .03), '#4a8f8c', [(from + to) / 2, up - .06, -.015]));
    return join(out);
}

/** A tent for triage: a frame of pipes, a white roof with a sag in it, rolled-up sides and clear windows. */
export function buildTent(wide = 5, long = 4.2) {
    const out: BufferGeometry[] = [], h = 2.25, top = 3.25, w = wide / 2, l = long / 2, cloth = '#eef1ef';
    const roof = (s: number) => {
        const g = new PlaneGeometry(1, 1, 16, 24), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) * 2, bay = Math.abs(Math.sin((v + 1) * Math.PI)); p.setXYZ(i, s * u * (w + .12), top - (top - h) * u - Math.sin(u * Math.PI) * .12 - bay * .05, v * (l + .14) * -s); }
        g.computeVertexNormals(); return g;
    };
    const sheet = (a: Vector3, b: Vector3, high: number, folds: number) => {
        const g = new PlaneGeometry(1, 1, 60, 5), p = g.attributes.position, d = b.clone().sub(a), n = new Vector3(-d.z, 0, d.x).normalize();
        for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5, o = Math.sin(u * folds * Math.PI * 2) * .018 * (1.4 - v); p.setXYZ(i, a.x + d.x * u + n.x * o, high * v + .02, a.z + d.z * u + n.z * o); }
        g.computeVertexNormals(); return g;
    };
    out.push(piece(roof(1), cloth), piece(roof(-1), cloth));
    out.push(piece(sheet(new Vector3(-w, 0, l), new Vector3(-w, 0, -l), h, 7), cloth), piece(sheet(new Vector3(w, 0, -l), new Vector3(w, 0, l), h, 7), cloth), piece(sheet(new Vector3(-w, 0, -l), new Vector3(w, 0, -l), h, 8), cloth));
    out.push(piece(sheet(new Vector3(-w, 0, l), new Vector3(-w * .4, 0, l), h, 5), cloth), piece(sheet(new Vector3(w * .4, 0, l), new Vector3(w, 0, l), h, 5), cloth));
    for (const z of [-l, l]) { const g = new PlaneGeometry(1, 1, 1, 1), p = g.attributes.position; [[-w, h], [w, h], [0, top], [0, top]].forEach(([x, y], i) => p.setXYZ(i, x, y, 0)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); out.push(piece(g, '#dfe5e4', [0, 0, z])); }
    for (const z of [-l, 0, l]) for (const s of [-1, 1]) out.push(piece(pipe(.03, h, .03, 10), STEEL, [s * w, h / 2, z]), piece(new TubeGeometry(new CatmullRomCurve3([new Vector3(s * w, h, z), new Vector3(0, top, z)]), 2, .026, 8), STEEL), piece(box(.2, .02, .2), DARK, [s * w, .01, z]));
    for (const s of [-1, 1]) {
        out.push(piece(pipe(.026, long, .026, 8), STEEL, [s * w, h, 0], [Math.PI / 2, 0, 0]), piece(pipe(.07, wide * .3, .07, 14), '#dbe2e0', [s * w * .7, h - .06, l + .04], [0, 0, Math.PI / 2]));
        // windows of clear film, guy lines and sandbags
        for (const z of [-l * .5, l * .5]) out.push(piece(box(.03, .6, .9, .01), '#a9c3cc', [s * (w + .02), 1.5, z]), piece(box(.034, .03, .96), STEEL, [s * (w + .02), 1.82, z]));
        for (const z of [-l, l]) out.push(piece(new TubeGeometry(new CatmullRomCurve3([new Vector3(s * w, h, z), new Vector3(s * (w + .9), .05, z * 1.24)]), 2, .008, 5), '#d8d2bc'), piece(new SphereGeometry(.2, 14, 10), '#b9a77e', [s * (w + .85), .09, z * 1.24], [0, .4, 0], [1.5, .5, 1]));
    }
    // red cross on the gable
    out.push(piece(box(.5, .15, .02), '#c8302a', [0, 2.62, l + .03]), piece(box(.15, .5, .021), '#c8302a', [0, 2.62, l + .03]));
    return join(out);
}
/** What stands inside: a table with tests, a lamp, two chairs. */
export function buildTriageDesk() {
    const out: BufferGeometry[] = [piece(box(1.6, .03, .7), '#e8ecea', [0, .74, 0])];
    for (const x of [-.74, .74]) for (const z of [-.3, .3]) out.push(piece(pipe(.015, .74, .015, 8), STEEL, [x, .37, z]));
    for (let i = 0; i < 5; i++) out.push(piece(box(.2, .1, .13, .006), i % 2 ? '#4f86a8' : '#f2f2ee', [-.6 + i % 3 * .24, .81 + Math.floor(i / 3) * .1, -.16]));
    out.push(piece(box(.32, .02, .22), STEEL, [.4, .765, .1]), piece(pipe(.035, .15, .035, 14), '#f4f6f2', [0, .83, .2]), piece(box(.22, .004, .3), '#f6f3ea', [.05, .758, -.05], [0, .2, 0]));
    return join(out);
}

/** A screen on a truss with a generator, the sort a city wheels out for its notices. In metres. */
export function buildBoardFrame(wide = 4, high = 2.4) {
    const out: BufferGeometry[] = [piece(box(wide + .16, high + .16, .16, .03), '#22282c', [0, 1.5 + high / 2, 0])];
    for (let i = 0; i < 6; i++) out.push(piece(box(.05, high, .06), '#39424a', [-wide / 2 + (i + .5) / 6 * wide, 1.5 + high / 2, -.1]));
    for (const s of [-1, 1]) {
        const x = s * wide * .36;
        for (const [dx, dz] of [[-.12, -.12], [.12, -.12], [-.12, -.36], [.12, -.36]]) out.push(piece(pipe(.022, 3.9, .022, 8), '#9aa4a8', [x + dx, 1.95, dz]));
        for (let i = 0; i < 9; i++) out.push(piece(pipe(.012, .34, .012, 6), '#9aa4a8', [x, .35 + i * .42, -.12], [0, 0, i % 2 ? .9 : -.9]), piece(pipe(.012, .34, .012, 6), '#9aa4a8', [x, .35 + i * .42, -.36], [0, 0, i % 2 ? -.9 : .9]));
        out.push(piece(box(.5, .06, 1.5), '#59646a', [x, .05, -.24]), piece(box(.46, .3, .5, .03), '#c9c6ba', [x, .22, -.72]), piece(box(.46, .3, .4, .03), '#c9c6ba', [x, .22, .3]));
    }
    out.push(piece(box(.9, .6, .55, .05), '#c98a2a', [0, .42, -.4]), piece(box(.7, .3, .02), '#3a3f42', [0, .42, -.12]), piece(box(1, .08, .6), '#2b3238', [0, .1, -.4]));
    return join(out);
}
