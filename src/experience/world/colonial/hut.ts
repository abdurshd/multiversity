/* A soldiers' hut at Valley Forge, as Washington ordered them: fourteen feet by sixteen, notched logs filled with clay,
   a roof of split slabs under the snow. In metres, the door to +z. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const BARK = ['#5d4837', '#6b523d', '#4f3e31', '#745b45'], CUT = '#a98a63', CLAY = '#8a7d69', SNOW = '#e4ecf2';
const HALF = 2.35, DEEP = 2.15, WALL = 2.1, RISE = 1.55;

/** Snow lying in soft waves on a slope or a heap. */
function blanket(wide: number, long: number, thick: number, seed: number) {
    const g = new PlaneGeometry(wide, long, 22, 14).rotateX(-Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), u = Math.abs(x) / (wide / 2), v = Math.abs(z) / (long / 2), rim = Math.sqrt(Math.max(0, (1 - u ** 8) * (1 - v ** 8)));
        p.setXYZ(i, x + Math.sin(z * 3 + seed) * .05 * u, thick * rim * (1 + .35 * Math.sin(x * 1.7 + seed) * Math.cos(z * 2.1 + seed)) - (1 - rim) * .05, z + Math.sin(x * 2.6 + seed * 2) * .06 * v);
    }
    g.computeVertexNormals();
    return g;
}

export function buildHut(open: boolean, seed: number) {
    const rand = mulberry32(seed), out: BufferGeometry[] = [];
    const add = (g: BufferGeometry, colour: string, at?: Triple, turn?: Triple, size?: Triple) => { out.push(piece(g, colour, at, turn, size)); };
    const bark = () => BARK[Math.floor(rand() * BARK.length)];
    const log = (long: number, at: Triple, across: boolean, r = .125) => {
        const k = r * (.92 + rand() * .16), turn: Triple = across ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0];
        add(new CylinderGeometry(k, k * 1.06, long, 9), bark(), at, turn);
        add(new CylinderGeometry(k * .9, k * .9, long + .012, 9), CUT, at, turn);
    };
    // clay between the logs, and the dark room inside
    for (const s of [-1, 1]) { add(new BoxGeometry(.12, WALL, DEEP * 2), CLAY, [s * HALF, WALL / 2, 0]); if (s < 0) add(new BoxGeometry(HALF * 2, WALL, .12), CLAY, [0, WALL / 2, s * DEEP]); }
    const door = seed % 2 ? -.55 : .6, w = .46;
    for (const [a, b] of [[-HALF, door - w], [door + w, HALF]]) add(new BoxGeometry(b - a, WALL, .12), CLAY, [(a + b) / 2, WALL / 2, DEEP]);
    add(new BoxGeometry(w * 2, WALL - 1.68, .12), CLAY, [door, (WALL + 1.68) / 2, DEEP]);
    const rows = 9, step = WALL / rows;
    for (let i = 0; i < rows; i++) {
        const y = step * (i + .5);
        log(HALF * 2 + .55 + rand() * .22, [0, y, -DEEP], true);
        if (y < 1.68) { for (const [a, b] of [[-HALF - .25, door - w], [door + w, HALF + .25]]) log(b - a, [(a + b) / 2, y, DEEP], true); }
        else log(HALF * 2 + .55 + rand() * .22, [0, y, DEEP], true);
        for (const s of [-1, 1]) log(DEEP * 2 + .5 + rand() * .22, [s * HALF, y + step * .5, 0], false);
        for (const s of [-1, 1]) for (const t of [-1, 1]) if (rand() > .45) add(new SphereGeometry(.13, 7, 5), SNOW, [s * (HALF + .16), y + .13, t * DEEP], undefined, [1, .4, .8]);
    }
    // gables
    for (const t of [-1, 1]) for (let i = 0; i < 6; i++) { const y = WALL + (i + .5) * .25, half = (HALF + .2) * (1 - (i + .7) * .25 / RISE); if (half > .15) { log(half * 2, [0, y, t * DEEP], true, .12); add(new BoxGeometry(half * 1.9, .22, .1), CLAY, [0, y, t * DEEP]); } }
    const lean = Math.atan2(RISE, HALF + .35), slope = Math.hypot(RISE, HALF + .35);
    for (const s of [-1, 1]) {
        const spot = (u: number, up: number, z: number): Triple => [s * (Math.cos(lean) * u + Math.sin(lean) * up), WALL + RISE - Math.sin(lean) * u + Math.cos(lean) * up + .12, z];
        for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) add(new BoxGeometry(slope / 4 + .14, .05, .54), ['#6a5644', '#7d6853', '#5b4a3b'][Math.floor(rand() * 3)], spot(slope / 4 * (r + .5), .03 + (3 - r) * -.012 + rand() * .02, -DEEP - .22 + (i + .5) * (DEEP * 2 + .44) / 9), [0, 0, -s * (lean - .035)]);
        add(blanket(slope * .97, DEEP * 2 + .5, .2, seed + s), SNOW, spot(slope * .5, .07, 0), [0, 0, -s * lean]);
        add(new CylinderGeometry(.07, .07, DEEP * 2 + .7, 7), bark(), spot(slope * .62, .22, 0), [Math.PI / 2, 0, 0]);
        // icicles along the eaves
        for (let i = 0; i < 13; i++) if (rand() > .3) { const h = .1 + rand() * .3, [x, y, z] = spot(slope * .985, -.02, -DEEP - .1 + i * .36); add(new ConeGeometry(.022, h, 5), '#c4d8e6', [x, y - h / 2, z], [Math.PI, 0, 0]); }
        // the wind has packed snow against the walls
        add(new SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), SNOW, [s * (HALF + .1), -.02, (rand() - .5) * 1.4], undefined, [.95 + rand() * .3, .42 + rand() * .3, 1.9]);
    }
    add(new SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), SNOW, [-door * 2.4, -.02, DEEP + .1], undefined, [1.1, .34 + rand() * .2, .62]);
    add(new CylinderGeometry(.1, .1, DEEP * 2 + .7, 9), SNOW, [0, WALL + RISE + .26, 0], [Math.PI / 2, 0, 0], [1.9, 1, 1]);
    // door of split boards on leather hinges
    const swing = open ? .95 : .06, hinge = door - w;
    for (let i = 0; i < 4; i++) { const u = .11 + i * .225; add(new BoxGeometry(.21, 1.62, .045), i % 2 ? '#7a624b' : '#6a543f', [hinge + Math.cos(swing) * u, .84, DEEP + .08 + Math.sin(swing) * u], [0, -swing, 0]); }
    for (const y of [.42, 1.3]) add(new BoxGeometry(.86, .09, .07), '#54412f', [hinge + Math.cos(swing) * .45, y, DEEP + .1 + Math.sin(swing) * .45], [0, -swing, 0]);
    for (const x of [door - w - .03, door + w + .03]) add(new BoxGeometry(.1, 1.72, .22), '#544233', [x, .86, DEEP + .04]);
    add(new BoxGeometry(1.15, .12, .24), '#544233', [door, 1.74, DEEP + .04]);
    // chimney of sticks and clay behind the house
    for (let i = 0; i < 17; i++) {
        const y = .1 + i * .205, k = i < 7 ? .62 - i * .02 : .44 - (i - 7) * .008;
        for (const s of [-1, 1]) { add(new CylinderGeometry(.075, .075, k * 2 + .2, 6), bark(), [0, y, -DEEP - .55 + s * k * .72], [0, 0, Math.PI / 2]); add(new CylinderGeometry(.075, .075, k * 1.44 + .2, 6), bark(), [s * k, y + .1, -DEEP - .55], [Math.PI / 2, 0, 0]); }
        add(new BoxGeometry(k * 1.95, .22, k * 1.4), i > 13 ? '#3d3731' : '#7c705f', [0, y + .05, -DEEP - .55]);
    }
    return join(out);
}

/** Warm light of the hearth, seen through an open door. */
export const buildHearthlight = (seed: number) => {
    const door = seed % 2 ? -.55 : .6;
    return join([piece(new PlaneGeometry(.92, 1.62), '#ffffff', [door, .84, DEEP - .05])]);
};

/** A sledge of firewood that men drag because the horses have starved. */
export function buildSledge() {
    const out: BufferGeometry[] = [], rand = mulberry32(77);
    for (const s of [-1, 1]) {
        out.push(piece(new CylinderGeometry(.06, .06, 2.4, 7), '#5d4837', [s * .45, .1, 0], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.055, .06, .7, 7), '#5d4837', [s * .45, .33, 1.42], [.85, 0, 0]));
        for (const z of [-.8, 0, .8]) out.push(piece(new CylinderGeometry(.04, .04, .36, 6), '#6b523d', [s * .45, .26, z]));
        out.push(piece(new CylinderGeometry(.018, .018, 2.7, 5), '#a38c66', [s * .3, .82, 2.75], [1.32, 0, 0]));
    }
    for (const z of [-.8, 0, .8]) out.push(piece(new CylinderGeometry(.05, .05, 1.1, 6), '#6b523d', [0, .44, z], [0, 0, Math.PI / 2]));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) {
        const at: Triple = [(i - (5 - j) / 2) * .19, .57 + j * .165, (rand() - .5) * .2], long = 1.7 + rand() * .5;
        out.push(piece(new CylinderGeometry(.09, .1, long, 8), BARK[(i + j) % 4], at, [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.08, .08, long + .01, 8), CUT, at, [Math.PI / 2, 0, 0]));
    }
    out.push(piece(blanket(.9, 1.5, .1, 3), SNOW, [0, 1.13, 0]));
    return join(out);
}
