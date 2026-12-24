/* The hall at Panmunjom and the barracks beside it, in metres, fronts to +z. */
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mason } from '../mason';

const MATS = ['#c2a468', '#b99b60', '#cbb078', '#b3945a'], POST = '#76573a', RAIL = '#8c6a47';

/** One bay of woven straw matting in a timber frame, on a mason's face. */
type Face = ReturnType<ReturnType<typeof mason>['face']>;
function matting(face: Face, x: number, wide: number, high: number, seed: number) {
    const n = Math.round(high / .2), k = Math.round(wide / .34);
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) face.bar(wide / k - .008, high / n - .008, (i + j) % 2 ? .05 : .025, x - wide / 2 + (j + .5) * wide / k, .35 + (i + .5) * high / n, .02, MATS[(i * 3 + j * 5 + seed) % 4]);
}

export const HALL = { wide: 17, deep: 9, eaves: 3.7, up: 2.7 };

/** Built by carpenters in a week for this one morning: larch posts, straw mats, a wide porch. */
export function buildTruceHall() {
    const m = mason(53), { wide, deep, eaves, up } = HALL, front = deep / 2, w = wide / 2;
    m.box([wide + .5, .3, deep + .5], [0, .15, 0], '#a79c86');
    m.box([wide - .1, eaves - .3, deep - .1], [0, eaves / 2 + .15, 0], '#a88f5b');
    const south = m.face([0, 0, front]), west = m.face([-w, 0, 0], -Math.PI / 2), east = m.face([w, 0, 0], Math.PI / 2);
    for (let i = 0; i < 7; i++) {
        const x = (i - 3) * wide / 7;
        if (Math.abs(x) < 2.6) { matting(south, x, wide / 7, eaves - .4, i); continue; }
        matting(south, x, wide / 7, .75, i);
        south.sash(x, 2.0, 1.5, 1.35, { cols: 4, rows: 3, frame: '#d8cdb0', trim: RAIL, head: 'none' });
        for (const s of [-1, 1]) matting(m.face([0, 0, front]), x + s * 1.0, .42, eaves - .4, i + s);
        for (const y of [2.98]) south.bar(1.6, .5, .05, x, y, .02, MATS[i % 4]);
    }
    for (const [f, at] of [[west, 0], [east, 1]] as const) for (let i = 0; i < 3; i++) matting(f, (i - 1) * 3, 3, eaves - .4, i + at);
    for (let i = 0; i <= 7; i++) { south.bar(.2, eaves, .2, (i - 3.5) * wide / 7, eaves / 2 + .1, .08, POST); }
    for (const f of [west, east]) for (let i = 0; i <= 3; i++) f.bar(.2, eaves, .2, (i - 1.5) * 3, eaves / 2 + .1, .08, POST);
    for (const y of [.4, 1.18, 2.78, eaves - .05]) south.bar(wide + .1, .13, .16, 0, y, .09, RAIL);
    for (const f of [west, east]) for (const y of [.4, 1.7, eaves - .05]) f.bar(deep, .13, .16, 0, y, .09, RAIL);
    m.roof(wide, deep, up, [0, eaves, 0], '#6e6a55', 0, .9);
    for (const s of [-1, 1]) m.gable(deep + .3, up * .92, .1, [s * w, eaves, 0], '#b39a63', Math.PI / 2);
    for (let i = 0; i < 30; i++) for (const s of [-1, 1]) m.box([.09, .11, .7], [(i - 14.5) * (wide + 1.4) / 30, eaves - .06, s * (front + .62)], RAIL, [s * -.05, 0, 0]);
    // the porch
    const p = 5.4, out = 2.6, z = front + out;
    for (const x of [-1, -.4, .4, 1]) m.box([.24, 4.1, .24], [x * (p / 2 - .15), 2.15, z - .1], POST);
    for (const x of [-1, 1]) m.box([.18, 4.1, .18], [x * (p / 2 - .15), 2.15, front + .5], POST);
    m.box([p + .5, .26, .3], [0, 4.1, z - .1], RAIL); for (const x of [-1, 1]) m.box([.24, .24, out], [x * (p / 2 - .15), 4.1, front + out / 2], RAIL);
    const g = new BoxGeometry(1, 1, 1), at = g.attributes.position;
    for (let i = 0; i < at.count; i++) { const top = at.getY(i) > 0; at.setXYZ(i, top ? Math.sign(at.getX(i)) * .06 : Math.sign(at.getX(i)) * (p / 2 + .7), top ? 1.75 : 0, at.getZ(i) > 0 ? out + .7 : -3.2); }
    g.computeVertexNormals(); m.add(g, '#6e6a55', [0, 4.22, front]);
    m.gable(p + .5, 1.45, .12, [0, 4.22, z - .05], '#cfb884'); for (const x of [-1.4, -.7, 0, .7, 1.4]) m.box([.1, 1.4 - Math.abs(x) * .5, .16], [x, 4.92 - Math.abs(x) * .25, z], RAIL);
    for (const s of [-1, 1]) m.box([3.75, .16, .24], [s * 1.68, 5.0, z + .62], RAIL, [0, 0, -s * .478]);
    for (let i = 0; i < 3; i++) m.box([p - .4 + (2 - i) * .3, .14, 1.0 + (2 - i) * .4], [0, .07 + i * .13, z + .1], '#b7ac95');
    m.box([p, .3, out + .2], [0, .2, front + out / 2], '#a79c86');
    // two leaves standing open on the lit room
    south.bar(2.9, 3.0, .06, 0, 1.85, .07, '#2c2a24'); for (const s of [-1, 1]) { m.box([.08, 2.9, 1.35], [s * 1.5, 1.8, front + .72], '#8c6a47'); for (const y of [.9, 1.8, 2.7]) m.box([.12, .1, 1.3], [s * 1.47, y, front + .72], '#6b4e33'); }
    return m.done(2.6);
}

/** A blue barrack of the Armistice Commission: a door in the gable, white sashes down the sides. */
export function buildBlueHut() {
    const m = mason(38), blue = '#4c90bf', deepBlue = '#3a749d', white = '#ecebe2', wide = 5.6, long = 13, eaves = 2.7, w = wide / 2;
    m.box([wide + .3, .34, long + .3], [0, .17, 0], '#9b978b'); m.box([wide, eaves, long], [0, eaves / 2 + .2, 0], blue);
    for (let i = 1; i < 12; i++) m.box([wide + .035, .02, long + .035], [0, .3 + i * .215, 0], deepBlue);
    for (const [z, turn] of [[long / 2, 0], [-long / 2, Math.PI]] as const) {
        const f = m.face([0, 0, z], turn);
        f.bar(1.24, 2.2, .1, 0, 1.45, .04, white); f.bar(1.02, 2.05, .1, 0, 1.4, .08, '#2f5d80'); f.bar(.7, .7, .05, 0, 1.95, .13, '#9fb4bd'); f.bar(.05, .7, .06, 0, 1.95, .14, white);
        f.bar(1.8, .2, 1.1, 0, .12, .6, '#aaa69a'); f.bar(1.7, .1, 1.1, 0, 2.75, .5, white); for (const s of [-1, 1]) { f.sash(s * 1.85, 1.75, .95, 1.15, { cols: 2, rows: 4, frame: white, trim: white }); f.bar(.06, .9, .06, s * .78, 2.3, .9, white, s * .5); }
        f.bar(.9, .34, .05, 0, 3.05, .06, white); f.bar(.8, .24, .06, 0, 3.05, .065, '#2f5d80');
    }
    for (const s of [-1, 1]) { const f = m.face([s * w, 0, 0], s * Math.PI / 2); for (let i = 0; i < 5; i++) f.sash((i - 2) * 2.4, 1.75, 1.15, 1.2, { cols: 3, rows: 4, frame: white, trim: white }); }
    const g = 1.15; for (const z of [-1, 1]) m.gable(wide, g, .12, [0, eaves + .2, z * (long / 2 - .06)], blue);
    const lean = Math.atan2(g + .12, w + .35), slope = Math.hypot(w + .35, g + .12);
    for (const s of [-1, 1]) {
        m.box([slope, .08, long + .7], [s * (w + .35) / 2, eaves + .2 + g / 2, 0], '#a9b1b0', [0, 0, -s * lean]);
        for (let i = 0; i <= 26; i++) m.box([slope, .05, .06], [s * (w + .35) / 2 + s * .025, eaves + .25 + g / 2, (i - 13) * (long + .6) / 26], '#8d9797', [0, 0, -s * lean]);
    }
    m.box([.3, .08, long + .75], [0, eaves + .3 + g, 0], '#8d9797');
    m.add(new CylinderGeometry(.09, .09, 1.5, 10), '#4a4d4b', [1.3, eaves + 1.2, -2.5]); m.add(new CylinderGeometry(.17, .17, .1, 12), '#4a4d4b', [1.3, eaves + 1.98, -2.5]);
    return m.done(2.6);
}

/** The room itself: frame, mats, floor boards and open trusses. Two metres of the front are left out for the eye. */
export const ROOM = { wide: 17, back: -9.6, front: 4.5, eaves: 3.7 };
export function buildTruceRoom() {
    const m = mason(54), { wide, back, front, eaves } = ROOM, w = wide / 2, long = front - back, mid = (front + back) / 2;
    const north = m.face([0, 0, back]), west = m.face([-w, 0, mid], Math.PI / 2), east = m.face([w, 0, mid], -Math.PI / 2);
    for (let i = 0; i < 48; i++) m.box([wide / 48 - .012, .05, long], [(i - 23.5) * wide / 48, -.025, mid], ['#8d6d4b', '#836443', '#967552', '#7c5e3f'][i * 7 % 4]);
    const side = (f: Face, count: number, bay: number, seed: number) => {
        for (let i = 0; i < count; i++) {
            const x = (i - (count - 1) / 2) * bay;
            matting(f, x, bay, .72, seed + i); f.bar(bay, .72, .03, x, 3.1, .0, MATS[(i + seed) % 4]);
            for (const s of [-1, 1]) matting(f, x + s * (bay / 2 - .28), .5, 2.7, i + seed + s);
            for (const s of [-1, 0, 1]) f.bar(.07, 1.72, .1, x + s * (bay / 2 - .56), 1.94, .05, '#dccfaf'); for (const y of [1.1, 1.52, 1.94, 2.36, 2.78]) f.bar(bay - 1.1, .05, .08, x, y, .05, '#dccfaf');
        }
        for (let i = 0; i <= count; i++) f.bar(.2, eaves, .2, (i - count / 2) * bay, eaves / 2, .08, POST);
        for (const y of [.08, 1.02, 2.86, eaves - .08]) f.bar(count * bay, .14, .16, 0, y, .08, RAIL);
    };
    side(north, 6, wide / 6, 1); side(west, 5, long / 5, 3); side(east, 5, long / 5, 6);
    // trusses under a skin of boards
    for (let i = 0; i <= 5; i++) {
        const z = back + .15 + i * long / 5, up = 2.5, lean = Math.atan2(up, w), run = Math.hypot(up, w);
        m.box([wide, .22, .16], [0, eaves, z], RAIL); m.box([.18, up, .16], [0, eaves + up / 2, z], RAIL);
        for (const s of [-1, 1]) { m.box([run, .2, .16], [s * w / 2, eaves + up / 2, z], RAIL, [0, 0, -s * lean]); m.box([w * .56, .14, .12], [s * w * .27, eaves + up * .3, z], RAIL, [0, 0, s * .5]); }
    }
    for (const s of [-1, 1]) for (let k = 0; k < 15; k++) { const t = (k + .5) / 15; m.box([w / 15 * 1.06, .05, long], [s * w * (1 - t), eaves + .16 + 2.5 * t, mid], ['#a98a5c', '#9d7e52', '#b39465'][k % 3], [0, 0, -s * Math.atan2(2.5, w)]); }
    m.gable(wide, 2.5, .05, [0, eaves, back], '#b79c66');
    return m.done().stone;
}

/** The day behind the windows, shining by itself. */
export function buildTrucePanes() {
    const out: BufferGeometry[] = [], { wide, back, front } = ROOM, long = front - back, mid = (front + back) / 2;
    const glass = (at: Triple, bay: number, turn: number) => {
        out.push(piece(new BoxGeometry(bay - 1.1, .95, .02), '#dbe9f0', [at[0], 2.3, at[2]], [0, turn, 0]), piece(new BoxGeometry(bay - 1.1, .75, .02), '#a9bd8a', [at[0], 1.46, at[2]], [0, turn, 0]));
    };
    for (let i = 0; i < 6; i++) glass([(i - 2.5) * wide / 6, 0, back - .02], wide / 6, 0);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) glass([s * (wide / 2 + .02), 0, mid + (i - 2) * long / 5], long / 5, Math.PI / 2);
    return join(out);
}

/** A table under a cloth that hangs to the floor in folds. */
export const buildClothTable = (long: number, deep: number, cloth: string, fold: string) => () => {
    const out: BufferGeometry[] = [piece(new BoxGeometry(long, .03, deep), cloth, [0, .755, 0])];
    const run = (n: number, from: (t: number) => Triple) => { for (let i = 0; i < n; i++) out.push(piece(pipe(.034, .74, .05, 7), i % 3 ? cloth : fold, from((i + .5) / n))); };
    for (const s of [-1, 1]) { run(Math.round(long / .075), t => [(t - .5) * long, .37, s * (deep / 2 - .02)]); run(Math.round(deep / .075), t => [s * (long / 2 - .02), .37, (t - .5) * deep]); }
    return join(out);
};

/** Bound copies of the agreement in a row, blue covers for one side and maroon for the other. */
export function buildCopies() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) out.push(piece(new BoxGeometry(.23, .03, .31), i % 2 ? '#7a2b2c' : '#294f7a', [(i - 4) * .27, .785 + k * .033, (i % 3 - 1) * .015], [0, (i * 5 % 3 - 1) * .05, 0]), piece(new BoxGeometry(.215, .022, .295), '#efe9d9', [(i - 4) * .27 + .006, .786 + k * .033, (i % 3 - 1) * .015 + .006], [0, (i * 5 % 3 - 1) * .05, 0]));
    return join(out);
}

/** White posts with a rope between them, along z. */
export const buildRope = (sections: number, step = 1.9) => () => {
    const out: BufferGeometry[] = [];
    for (let i = 0; i <= sections; i++) { const z = (i - sections / 2) * step; out.push(piece(pipe(.035, 1, .04, 9), '#eeeadd', [0, .5, z]), piece(pipe(.05, .04, .03, 9), '#eeeadd', [0, 1.02, z])); if (i) for (let k = 0; k < 6; k++) { const t = (k + .5) / 6, y = .9 - .2 * (1 - (2 * t - 1) ** 2); out.push(piece(pipe(.016, step / 6 * 1.08, .016, 6).rotateX(Math.PI / 2), '#d8c9a4', [0, y, z - step + t * step], [(t - .5) * -.8, 0, 0])); } }
    return join(out);
};
