/* Ford's Theatre in metres: the house, its two horseshoe galleries, the stage and the President's box.
   The stage lies towards -z; the box is on the right, looking across the house. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, PlaneGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { buildDoors, buildFireplace, buildTable } from '../joinery';
import { mason, type Built } from '../mason';

/** Units to the metre: the size of the figures in the President's box. */
export const HOUSE_METRE = 2.04;
export const HOUSE = { half: 9, front: -6.9, back: 13.4, high: 10.6 };
const GOLD = '#b98f48', CREAM = '#e6d9bb', CRIMSON = '#74282b', WALNUT = '#4d3022';
const lathe = (points: [number, number][], sides = 14) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);

/** The front edge of a gallery: half an ellipse open towards the stage. `t` runs from the left arm to the right one. */
const RX = 7.1, RZ = 8.9, Z0 = -.7;
export function rim(t: number, out = 0): { x: number; z: number; turn: number } {
    const a = Math.PI * (1 - t), nx = Math.cos(a) / RX, nz = Math.sin(a) / RZ, l = Math.hypot(nx, nz);
    return { x: Math.cos(a) * RX + nx / l * out, z: Z0 + Math.sin(a) * RZ + nz / l * out, turn: Math.atan2(-nx, -nz) };
}
export const TIERS = [3.15, 6.35];

export function buildHouse(): Built {
    const m = mason(1865), { half, front, back, high } = HOUSE, paper = '#8a3f3c', dado = '#5a3527';
    for (const s of [-1, 1]) {
        m.box([.4, high, back - front], [s * (half + .2), high / 2, (front + back) / 2], paper);
        m.box([.12, 1.1, back - front], [s * (half - .05), .55, (front + back) / 2], dado); m.box([.2, .1, back - front], [s * (half - .08), 1.14, (front + back) / 2], GOLD);
        for (let i = 0; i < 9; i++) { const z = front + 1 + i * 2.35; m.box([.16, high - 1.2, .34], [s * (half - .06), (high + 1.2) / 2, z], CREAM); m.box([.24, .2, .5], [s * (half - .1), high - .7, z], GOLD); }
        for (const [y, w] of [[high - .12, .5], [high - .34, .34], [high - .56, .2]] as const) m.box([w, .2, back - front], [s * (half - w / 2), y, (front + back) / 2], y > high - .2 ? CREAM : GOLD);
        // the arms of the galleries run on along the walls as far as the boxes
        for (const y of TIERS) m.box([1.9, .26, 1.1], [s * (half - .95), y - .13, Z0 - .5], CREAM);
    }
    m.box([half * 2 + .8, high, .4], [0, high / 2, back + .2], paper); m.box([half * 2, 1.1, .12], [0, .55, back - .05], dado);
    m.box([half * 2 + .8, .3, back - front + .4], [0, high + .15, (front + back) / 2], '#cdbf9f');
    // a painted ceiling: rings of plaster round the gasolier
    for (const [r, w, tone] of [[4.9, .16, GOLD], [4.4, .1, CREAM], [2.4, .12, GOLD], [.8, .16, GOLD]] as const) m.add(new TorusGeometry(r, w, 6, 60).rotateX(Math.PI / 2), tone, [0, high - .03, 1.6]);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; m.box([.1, .08, 1.8], [Math.sin(a) * 3.4, high - .04, 1.6 + Math.cos(a) * 3.4], i % 2 ? GOLD : '#a99669', [0, a, 0]); }
    // galleries
    for (const [k, y] of TIERS.entries()) {
        const floor = new Shape([new Vector2(-half, Z0), ...Array.from({ length: 41 }, (_, i) => { const p = rim(i / 40); return new Vector2(p.x, p.z); }), new Vector2(half, Z0), new Vector2(half, back), new Vector2(-half, back)]);
        m.add(new ExtrudeGeometry(floor, { depth: .26, bevelEnabled: false }).rotateX(Math.PI / 2), '#c9b893', [0, y, 0]);
        const n = 46;
        for (let i = 0; i < n; i++) {
            const p = rim((i + .5) / n), a = rim(i / n), b = rim((i + 1) / n), long = Math.hypot(a.x - b.x, a.z - b.z) + .02;
            const bar = (h: number, d: number, up: number, out: number, tone: string, wide = long) => m.box([wide, h, d], [p.x + Math.sin(p.turn) * out, y + up, p.z + Math.cos(p.turn) * out], tone, [0, p.turn, 0]);
            bar(.86, .1, .33, 0, CREAM); bar(.08, .2, -.12, .04, GOLD); bar(.07, .16, .06, .05, GOLD); bar(.06, .14, .66, .05, GOLD); bar(.1, .24, .8, 0, CRIMSON);
            // raised panels with a wreath on every other one
            if (i % 2) { bar(.42, .04, .36, .07, '#d3c39c', long * .8); m.add(new TorusGeometry(.13, .025, 5, 16), GOLD, [p.x + Math.sin(p.turn) * .1, y + .36, p.z + Math.cos(p.turn) * .1], [0, p.turn, 0]); }
            else bar(.42, .05, .36, .07, GOLD, .06);
            if (i % 6 === 3) {
                const c = rim((i + .5) / n, .34), foot = k ? TIERS[0] : 0;
                m.add(pipe(.055, y - foot - .3, .05, 12), CREAM, [c.x, (y + foot) / 2 - .1, c.z]); m.add(lathe([[.05, 0], [.07, .04], [.16, .26], [.2, .3], [0, .3]], 12), GOLD, [c.x, y - .56, c.z]); m.add(lathe([[.13, 0], [.12, .1], [.06, .2]], 12), GOLD, [c.x, foot, c.z]);
                // gas bracket
                m.add(new TorusGeometry(.13, .014, 5, 12, Math.PI).rotateX(Math.PI), GOLD, [p.x + Math.sin(p.turn) * .2, y + .42, p.z + Math.cos(p.turn) * .2], [0, p.turn + Math.PI / 2, 0]);
            }
        }
    }
    // the wall round the stage opening
    const wall = new Shape([new Vector2(-half - .3, 0), new Vector2(half + .3, 0), new Vector2(half + .3, high), new Vector2(-half - .3, high)]), arch = new Path(), w = 5.6, up = 6.2, rise = 1.5;
    arch.moveTo(-w, .2); arch.lineTo(-w, up); arch.absellipse(0, up, w, rise, Math.PI, 0, true); arch.lineTo(w, .2); arch.lineTo(-w, .2);
    wall.holes.push(arch);
    m.add(new ExtrudeGeometry(wall, { depth: .5, bevelEnabled: false, curveSegments: 40 }), '#d8c8a3', [0, 0, front - .5]);
    for (const [out, wide, deep, tone] of [[.1, .2, .16, GOLD], [.34, .26, .08, CREAM], [.56, .14, .14, GOLD]] as const) {
        for (const s of [-1, 1]) m.box([wide, up, deep], [s * (w + out), up / 2, front + deep / 2], tone);
        for (let i = 0; i < 44; i++) { const a = (i + .5) / 44 * Math.PI, rx = w + out, ry = rise + out, x = Math.cos(a) * rx, y = Math.sin(a) * ry; m.box([Math.hypot(Math.sin(a) * rx, Math.cos(a) * ry) * Math.PI / 44 + .02, wide, deep], [x, up + y, front + deep / 2], tone, [0, 0, Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx)]); }
    }
    for (const s of [-1, 1]) { m.column([s * 7.1, 0, front + .4], high - 1.1, .27, CREAM, 'ionic'); m.column([s * 8.2, 0, front + .4], high - 1.1, .27, CREAM, 'ionic'); m.box([2.2, .5, .9], [s * 7.65, high - .85, front + .4], CREAM); m.box([2.3, .1, 1], [s * 7.65, high - .56, front + .4], GOLD); }
    // a cartouche over the arch with an eagle's spread wings
    m.add(new SphereGeometry(.5, 20, 12).scale(1.1, .9, .3), '#3b4d74', [0, 8.5, front + .1]); m.add(new TorusGeometry(.56, .07, 6, 26).scale(1.05, .9, 1), GOLD, [0, 8.5, front + .14]);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) m.box([.95 - i * .12, .09, .06], [s * (.95 - i * .04), 8.75 - i * .13, front + .1], GOLD, [0, 0, s * (.45 - i * .1)]);
    // the stage: boards, a moulded apron and the trough of the footlights
    m.box([12.6, .95, 9], [0, .475, front - 3.6], WALNUT); m.box([12.4, .05, 9.1], [0, .97, front - 3.6], '#8b6644');
    for (let i = 0; i < 14; i++) m.box([.74, .66, .05], [-5.6 + i * .86, .5, front + .92], i % 2 ? '#5d3b29' : '#66422d');
    m.box([12.7, .09, .2], [0, .95, front + .95], GOLD); m.box([12.7, .1, .16], [0, .1, front + .95], GOLD);
    for (let i = 0; i < 90; i++) m.box([.006, .006, 8.9], [-6.1 + i * .137, .997, front - 3.6], '#5e4229');
    // the rail and desks of the orchestra
    for (let i = 0; i < 24; i++) { const a = -1.05 + (i + .5) / 24 * 2.1, x = Math.sin(a) * 5.4, z = -6 + Math.cos(a) * 3.1; m.box([.5, .75, .05], [x, .38, z], '#5d3b29', [0, a * .62, 0]); m.box([.52, .06, .14], [x, .78, z], CRIMSON, [0, a * .62, 0]); }
    for (let i = 0; i < 7; i++) { const x = -3 + i, z = -4.7 + (i % 2) * .5; m.add(pipe(.012, 1, .012, 6), '#2d2723', [x, .5, z]); m.box([.42, .3, .02], [x, 1.05, z], '#e9dfc4', [.5, 0, 0]); }
    // the box on the other side of the house, empty tonight
    m.box([3.6, .24, 4.2], [-6.95, 2.2, -3.75], CREAM); m.box([.12, .9, 4.2], [-5.1, 2.65, -3.75], CREAM); m.box([.24, .1, 4.24], [-5.1, 3.12, -3.75], CRIMSON); m.box([.18, .08, 4.24], [-5.1, 2.3, -3.75], GOLD);
    for (const z of [-5.75, -3.75, -1.75]) m.add(pipe(.07, 5, .06, 12), CREAM, [-5.1, 4.6, z]);
    m.box([3.9, .4, 4.4], [-6.9, 7.2, -3.75], CREAM); m.box([.2, .1, 4.5], [-4.95, 7.1, -3.75], GOLD);
    for (const z of [-5.2, -3.2, -2.3]) m.box([.03, 3.4, .8], [-5.3, 4.9, z], '#7c2c30');
    return m.done();
}

/** Glass globes on the gallery fronts and the ring in the ceiling. */
export function buildGlobes() {
    const out: BufferGeometry[] = [], n = 46;
    for (const y of TIERS) for (let i = 3; i < n; i += 6) { const p = rim((i + .5) / n); out.push(piece(new SphereGeometry(.105, 14, 10), '#ffe2ad', [p.x + Math.sin(p.turn) * .34, y + .52, p.z + Math.cos(p.turn) * .34])); }
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = i % 3 ? 1.15 : .7; out.push(piece(new SphereGeometry(.1, 14, 10), '#ffe2ad', [Math.cos(a) * r, 8.32 - (i % 3 ? .1 : -.24), 1.6 + Math.sin(a) * r])); }
    return join(out);
}
/** The frame of the big gas light. */
export function buildGasolier() {
    const out = [piece(pipe(.025, 2, .025, 8), GOLD, [0, 9.6, 1.6]), piece(lathe([[0, 0], [.08, .06], [.2, .22], [.08, .42], [.05, .8], [.12, .9], [.03, 1]]), GOLD, [0, 7.9, 1.6]), piece(new TorusGeometry(1.15, .025, 6, 40).rotateX(Math.PI / 2), GOLD, [0, 8.1, 1.6]), piece(new TorusGeometry(.7, .02, 6, 30).rotateX(Math.PI / 2), GOLD, [0, 8.44, 1.6])];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; out.push(piece(new CylinderGeometry(.012, .012, 1.2, 6).rotateZ(Math.PI / 2 - .12).translate(.58, .05, 0).rotateY(-a), GOLD, [0, 8.12, 1.6])); }
    return join(out);
}

/** The drawing room of the play: papered flats, a door, a hearth, a sofa and a tea table. The stage floor is at y = 0. */
export function buildScene() {
    const out: BufferGeometry[] = [], paper = '#6d8276', stripe = '#7d9285', wood = '#5b3a27', z = -5.2;
    const flat = (x: number, d: number, wide: number, turn: number) => {
        out.push(piece(new BoxGeometry(wide, 4.6, .06), paper, [x, 2.3, d], [0, turn, 0]));
        for (let i = 0, n = Math.round(wide / .34); i < n; i++) { const u = (i + .5) / n * wide - wide / 2; out.push(piece(new BoxGeometry(.13, 4.5, .004), stripe, [x + Math.cos(turn) * u + Math.sin(turn) * .0325, 2.3, d - Math.sin(turn) * u + Math.cos(turn) * .0325], [0, turn, 0])); }
        for (const [y, h, t] of [[.35, .7, '#e2d6b8'], [.72, .07, '#b89a62'], [4.5, .2, '#e2d6b8'], [4.36, .06, '#b89a62']] as const) out.push(piece(new BoxGeometry(wide, h, .05), t, [x + Math.sin(turn) * .05, y, d + Math.cos(turn) * .05], [0, turn, 0]));
    };
    flat(0, z, 8.4, 0); flat(-4.9, z + 1.5, 3.4, .95); flat(4.9, z + 1.5, 3.4, -.95);
    const put = (g: BufferGeometry, at: Triple, turn = 0, size = 1) => out.push(g.scale(size, size, size).rotateY(turn).translate(...at));
    put(buildDoors('#e8dec5'), [-2.7, 0, z + .06]); put(buildFireplace('#e0d8c8'), [1.1, 0, z + .16]);
    // pictures and a window with its curtain
    for (const [x, y, w, h, tone] of [[1.1, 2.75, 1.1, 1.4, '#584a38'], [-.7, 2.5, .7, .9, '#4d5a4c'], [3, 2.4, .9, 1.1, '#5f4b3a']] as const) out.push(piece(new BoxGeometry(w + .18, h + .18, .06), '#b98f48', [x, y, z + .08]), piece(new BoxGeometry(w, h, .03), tone, [x, y, z + .12]), piece(new SphereGeometry(.15, 14, 10).scale(1.02, 1.3, .16), '#3a2a20', [x, y + h * .15, z + .132]), piece(new SphereGeometry(.12, 14, 10).scale(1, 1.3, .2), '#b98d6c', [x, y + h * .11, z + .143]), piece(new BoxGeometry(.14, .07, .02), '#d8cdb6', [x, y - h * .03, z + .158]), piece(new SphereGeometry(.24, 12, 9).scale(1.1, 1, .15), '#2f2b2a', [x, y - h * .2, z + .13]));
    const table = buildTable(1, .8, 'pedestal', '#6b4530', undefined, .74); put(table, [-.7, 0, -2.5]);
    out.push(piece(new CylinderGeometry(.62, .66, .02, 26), '#efe7d4', [-.7, .765, -2.5]), piece(lathe([[0, .24], [.03, .2], [.08, .15], [.09, .06], [.05, 0]]), '#dfe6e6', [-.62, .78, -2.5]));
    for (const a of [.4, 2.2, 4.1]) out.push(piece(lathe([[.05, .07], [.03, .015], [.07, 0]], 12), '#e7dcc6', [-.7 + Math.cos(a) * .36, .78, -2.5 + Math.sin(a) * .28]));
    // sofa
    out.push(piece(new BoxGeometry(2, .3, .7, 4, 2, 2), '#8c3a3a', [2.3, .36, -2.9], [0, -.35, 0]), piece(new BoxGeometry(2, .6, .16), '#8c3a3a', [2.42, .76, -3.2], [-.1, -.35, 0]), piece(new BoxGeometry(2.1, .08, .2), wood, [2.43, 1.08, -3.23], [0, -.35, 0]));
    for (const u of [-1, 1]) out.push(piece(new CylinderGeometry(.13, .13, .66, 14).rotateX(Math.PI / 2), '#7d3031', [2.3 + Math.cos(.35) * u * 1, .62, -2.9 + Math.sin(.35) * u * 1], [0, -.35, 0]));
    // a carpet and a palm in a pot
    out.push(piece(new BoxGeometry(5.6, .015, 2.8), '#6b3a35', [.4, .012, -2.6]), piece(new BoxGeometry(5.2, .016, 2.4), '#8a6a45', [.4, .013, -2.6]), piece(new BoxGeometry(4.9, .018, 2.1), '#6b3a35', [.4, .013, -2.6]));
    out.push(piece(lathe([[0, 0], [.16, 0], [.22, .34], [.24, .36], [.2, .36], [0, .32]]), '#4b6577', [-3.9, 0, -3.6]));
    for (let i = 0; i < 13; i++) { const g = new PlaneGeometry(.12, 1.25, 1, 8).translate(0, .62, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = p.getY(k) / 1.25; p.setX(k, p.getX(k) * Math.sin(Math.PI * Math.min(.97, v * .9 + .08))); p.setZ(k, v * v * .7); } g.computeVertexNormals(); out.push(piece(g, i % 2 ? '#476a3c' : '#38592f', [-3.9, .3, -3.6], [.1, i * 2.4, 0])); }
    return join(out);
}

/** The brass shades of the footlights; their flames are drawn apart. */
export const FOOTLIGHTS = Array.from({ length: 21 }, (_, i): Triple => [-5.4 + i * .54, .99, HOUSE.front + .74]);
export const buildShades = () => join(FOOTLIGHTS.map(([x, y, z]) => piece(new CylinderGeometry(.13, .13, .2, 10, 1, true, -Math.PI / 2, Math.PI), '#a98445', [x, y + .1, z + .02], [0, Math.PI, 0])));
export const buildFootflames = () => join(FOOTLIGHTS.map(([x, y, z]) => piece(new SphereGeometry(.035, 8, 8).scale(1, 1.7, 1), '#ffd48a', [x, y + .1, z - .03])));

/** The front of the President's box and its furniture. Its floor is at y = 0; it opens towards -x. */
export function buildStateBox() {
    const out: BufferGeometry[] = [], b = (w: number, h: number, d: number, tone: string, x: number, y: number, z: number, turn: Triple = [0, 0, 0]) => out.push(piece(new BoxGeometry(w, h, d), tone, [x, y, z], turn));
    const f = -1.79, d = 2.06, high = 2.95;
    b(3.6, .24, 4.2, WALNUT, 0, -.12, 0); b(3.55, .02, 4.1, '#7a2f33', 0, .01, 0); b(3.8, .3, 4.5, CREAM, 0, high + .15, 0); b(.3, .12, 4.6, GOLD, f - .06, high + .05, 0); b(.4, .1, 4.7, GOLD, f - .06, high + .32, 0);
    b(.1, high, 4.2, '#73282c', 1.75, high / 2, 0); for (const s of [-1, 1]) b(3.5, high, .1, '#73282c', 0, high / 2, s * (d + .02));
    // a pattern on the paper
    for (let i = 0; i < 11; i++) for (let k = 0; k < 6; k++) out.push(piece(new SphereGeometry(.035, 6, 5).scale(.3, 1.4, 1), '#95484a', [1.69, .55 + k * .42, -1.9 + i * .38 + (k % 2) * .19]));
    b(.06, .5, 4.1, '#51301f', 1.7, .25, 0); b(.05, 2.1, .86, '#5b3a27', 1.69, 1.05, -1.15); b(.07, 2.24, .1, GOLD, 1.69, 1.12, -.68); b(.07, 2.24, .1, GOLD, 1.69, 1.12, -1.62); b(.07, .1, 1.04, GOLD, 1.69, 2.2, -1.15);
    // parapet with turned balusters behind the flags, a velvet rest
    b(.12, .1, 4.2, GOLD, f, .06, 0); b(.22, .1, 4.24, '#8c3236', f, .8, 0); b(.1, .05, 4.2, GOLD, f, .72, 0);
    for (let i = 0; i < 23; i++) out.push(piece(lathe([[.035, 0], [.05, .12], [.025, .26], [.05, .44], [.03, .6]], 8), CREAM, [f, .1, -1.98 + i * .18]));
    // moulded panels on the outside
    for (const s of [-1, 1]) { for (const y of [.42, 2.5]) b(3.1, .06, .05, GOLD, 0, y, s * (d + .09)); for (const x of [-1.55, 0, 1.55]) b(.06, 2.1, .05, GOLD, x, 1.46, s * (d + .09)); b(3.6, .3, .08, '#5b2023', 0, .1, s * (d + .08)); }
    // three slim columns carrying two arches
    for (const z of [-2.02, 0, 2.02]) { out.push(piece(pipe(.06, high, .055, 14), CREAM, [f, high / 2, z]), piece(lathe([[.06, 0], [.08, .05], [.15, .2], [.16, .24], [0, .24]]), GOLD, [f, high - .75, z]), piece(lathe([[.11, 0], [.1, .08], [.065, .16]]), GOLD, [f, .85, z])); }
    for (const s of [-1, 1]) for (let i = 0; i < 18; i++) { const a = (i + .5) / 18 * Math.PI; b(.1, .09, .2, i % 3 === 1 ? GOLD : CREAM, f, high - .5 + Math.sin(a) * .42, s * 1.01 + Math.cos(a) * .98, [Math.atan2(Math.cos(a) * .42, Math.sin(a) * .98), 0, 0]); }
    // the rocking chair the manager brought down for him, the sofa and a side chair
    const cloth = '#7e2b2e', at: Triple = [-.42, 0, -.12], turn = -1.2 - Math.PI * 0;
    const chair: BufferGeometry[] = [piece(new BoxGeometry(.6, .16, .6, 3, 2, 3), cloth, [0, .42, 0]), piece(new BoxGeometry(.58, .86, .13, 3, 4, 1), cloth, [0, .9, -.32], [-.2, 0, 0]), piece(new BoxGeometry(.66, .08, .16), WALNUT, [0, 1.36, -.42], [-.2, 0, 0])];
    for (const x of [-.33, .33]) chair.push(piece(new TorusGeometry(1.15, .025, 6, 20, .85).rotateZ(-Math.PI / 2 - .42).rotateY(Math.PI / 2), WALNUT, [x, 1.17, -.02]), piece(new BoxGeometry(.06, .05, .6), WALNUT, [x, .68, 0]), piece(new BoxGeometry(.1, .05, .34), cloth, [x, .71, -.02]), ...[-.25, .25].map(z => piece(pipe(.022, .62, .022, 8), WALNUT, [x, .37, z])));
    out.push(...chair.map(g => g.rotateY(turn).translate(...at)));
    out.push(piece(new BoxGeometry(1.7, .3, .62), '#6d2529', [.7, .32, 1.62]), piece(new BoxGeometry(1.7, .6, .12), '#6d2529', [.7, .76, 1.92]), piece(new BoxGeometry(1.8, .07, .14), WALNUT, [.7, 1.08, 1.93]));
    // a gas bracket on the wall
    out.push(piece(new TorusGeometry(.14, .013, 5, 14, Math.PI).rotateX(Math.PI), GOLD, [1.52, 1.98, .3]), piece(new CylinderGeometry(.07, .05, .14, 12), '#ffe7bd', [1.4, 2.08, .3]));
    // an oval frame for the general's portrait, on the middle of the front
    out.push(piece(new TorusGeometry(.32, .045, 8, 34).scale(.86, 1.08, 1).rotateY(-Math.PI / 2), GOLD, [f - .16, .3, 0]));
    return join(out);
}

/** Satin or lace gathered to one side of an opening, along z. `side` says to which. */
export function buildBoxCurtain(side: number, wide: number, high: number, tone: string) {
    const g = new PlaneGeometry(1, 1, 40, 18), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + .5, v = p.getY(i) + .5, tie = Math.exp(-(((v - .38) / .22) ** 2)) * .6 + (v < .38 ? .28 * (1 - v / .38) : 0);
        p.setXYZ(i, Math.sin(u * 44) * .035 * (1 - tie * .4), v * high, side * (wide * (1 - tie) * u - wide * .98));
    }
    g.computeVertexNormals();
    return join([piece(g, tone)]);
}

/** A flag looped along the front of the box between two points, keeping its picture. */
export function flagSwag(wide: number, drop: number, dip: number) {
    const g = new PlaneGeometry(1, 1, 36, 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) * 2, v = .5 - p.getY(i), hang = dip * (1 - u * u);
        p.setXYZ(i, -.06 - .1 * (1 - u * u) - Math.abs(Math.sin(v * 14 + u * u * 3)) * .04, -hang - v * drop * (1 - .34 * u * u), u * wide / 2);
    }
    g.computeVertexNormals();
    return g;
}
