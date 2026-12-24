/* American buildings of the 1860s, in metres with their fronts to +z. */
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { mason, type Built } from '../mason';
import type { Courses } from '../masonry';
import { mulberry32 } from '../parts';

type Mason = ReturnType<typeof mason>;
const MARBLE = '#dcd7ca', SHADE = '#c8c1b1', IRON = '#4a4f52';
/** Large marble or sandstone blocks with hair-thin joints. */
export const ASHLAR: Courses = { mortar: '#aea695', course: .95, long: 2.2, flemish: false, vary: .13, joint: .02 };

/** Front of a temple: columns in a row, a deep beam and a low gable, standing out from the wall at `z`. */
function portico(m: Mason, { x = 0, y, z, wide, high, count, radius, deep, colour = MARBLE, order = 'ionic', up }: {
    x?: number; y: number; z: number; wide: number; high: number; count: number; radius: number; deep: number; colour?: string; order?: 'doric' | 'ionic'; up?: number;
}) {
    for (let i = 0; i < count; i++) m.column([x - wide / 2 + radius + (wide - radius * 2) * i / (count - 1), y, z + deep - radius * 1.4], high, radius, colour, order);
    const top = y + high;
    m.box([wide + .3, .55, deep + .1], [x, top + .27, z + deep / 2], colour);
    m.box([wide + .2, .5, deep], [x, top + .78, z + deep / 2], colour);
    m.box([wide + 1, .2, deep + .5], [x, top + 1.12, z + deep / 2], colour);
    for (let i = 0, n = Math.round(wide / .55); i < n; i++) m.box([.2, .16, .2], [x - wide / 2 + (i + .5) * wide / n, top + .95, z + deep + .16], colour);
    const rise = up ?? wide * .17, lean = Math.atan2(rise, wide / 2 + .5), slope = Math.hypot(rise, wide / 2 + .5);
    m.gable(wide + .4, rise, deep - .3, [x, top + 1.2, z + deep / 2 - .1], colour);
    for (const s of [-1, 1]) m.add(new BoxGeometry(slope, .22, deep + .6).rotateZ(-s * lean), colour, [x + s * (wide / 4 + .25), top + 1.24 + rise / 2 + .06, z + deep / 2]);
}

/** Tall fluted-looking strips between windows, with a base and a capital. */
const pilaster = (face: ReturnType<Mason['face']>, x: number, y: number, high: number, colour: string) => {
    face.bar(.7, high, .18, x, y + high / 2, .08, colour); face.bar(.95, .5, .3, x, y + high - .3, .13, colour); face.bar(.9, .32, .28, x, y + .16, .12, colour);
};

/** The Capitol, its iron dome half raised in 1861 or finished. */
export function buildCapitol(finished: boolean) {
    return (): Built => {
        const m = mason(finished ? 32 : 31), H = 9.4;
        const block = (x: number, z: number, wide: number, deep: number, bays: number, gap = 0) => {
            const f = z + deep / 2;
            m.wall([wide, H, deep], [x, H / 2, z], MARBLE);
            m.box([wide + .5, .4, deep + .5], [x, .2, z], SHADE);
            m.box([wide + .3, .26, deep + .3], [x, 2.75, z], MARBLE);
            m.cornice(wide, deep, H, [x, z], MARBLE);
            m.box([wide + .3, .3, deep + .3], [x, H - 1.35, z], MARBLE);
            for (const [a, b] of [[[-wide / 2 + .3, deep / 2 - .3], [wide / 2 - .3, deep / 2 - .3]], [[-wide / 2 + .3, -deep / 2 + .3], [-wide / 2 + .3, deep / 2 - .3]], [[wide / 2 - .3, deep / 2 - .3], [wide / 2 - .3, -deep / 2 + .3]]]) {
                m.balustrade([x + a[0], z + a[1]], [x + b[0], z + b[1]], H, MARBLE, 1.05);
            }
            m.roof(wide - 2, deep - 2, .9, [x, H, z], '#8f8a80', deep / 3, 0);
            const front = m.face([x, 0, f]), step = wide / bays;
            for (let i = 0; i < bays; i++) {
                const u = (i - (bays - 1) / 2) * step;
                if (Math.abs(u) < gap) continue;
                front.sash(u, 1.5, 1, 1.35, { cols: 2, rows: 4, head: 'none', trim: SHADE });
                front.sash(u, 4.75, 1.15, 2.4, { cols: 3, rows: 4, head: 'pediment', trim: MARBLE });
                front.sash(u, 7.25, 1, 1, { cols: 3, rows: 2, trim: MARBLE });
            }
            for (let i = 0; i <= bays; i++) { const u = Math.max(-wide / 2 + .4, Math.min(wide / 2 - .4, (i - bays / 2) * step)); if (Math.abs(u) >= gap) pilaster(front, u, 2.9, 5.2, MARBLE); }
            for (const s of [-1, 1]) {
                const side = m.face([x + s * wide / 2, 0, z], s * Math.PI / 2), n = Math.round(deep / 2.6);
                for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * deep / n; side.sash(u, 4.75, 1.1, 2.4, { cols: 3, rows: 4, trim: MARBLE }); side.sash(u, 1.5, 1, 1.35, { cols: 2, rows: 4, head: 'none', trim: SHADE }); side.sash(u, 7.25, 1, 1, { cols: 3, rows: 2, trim: MARBLE }); }
            }
        };
        block(0, 0, 31, 15, 11, 5.4);
        for (const s of [-1, 1]) { block(s * 31, 1, 23, 20, 9, 4.4); m.wall([4.6, 7.2, 9], [s * 17.6, 3.6, -1], MARBLE); m.box([4.7, .3, 9.4], [s * 17.6, 7.3, -1], MARBLE); }
        // three porticoes over flights of steps
        portico(m, { y: 1.3, z: 7.4, wide: 12.4, high: 6.8, count: 8, radius: .42, deep: 4.4 });
        for (const s of [-1, 1]) portico(m, { x: s * 31, y: 1.3, z: 11, wide: 10, high: 6.6, count: 6, radius: .4, deep: 3.4 });
        for (const [x, z, wide] of [[0, 11.8, 14], [-31, 14.4, 11.4], [31, 14.4, 11.4]]) {
            m.box([wide, 1.3, 5], [x, .65, z - 2.4], SHADE);
            for (let i = 0; i < 8; i++) m.box([wide, .165, .42 * (8 - i)], [x, .08 + i * .162, z + .21 * (8 - i)], i % 2 ? MARBLE : SHADE);
            for (const k of [-1, 1]) { m.box([.9, 1.7, 3.8], [x + k * (wide / 2 + .4), .85, z + 1.5], MARBLE); m.box([1.1, .16, 4], [x + k * (wide / 2 + .4), 1.75, z + 1.5], MARBLE); }
        }
        const back = m.face([0, 0, 7.5]);
        back.door(0, 1.7, 3.2, { paint: '#4d3a28', trim: MARBLE, arched: false, steps: 8 });
        for (const x of [-3.4, 3.4]) back.sash(x, 4.5, 1.2, 2.8, { head: 'pediment', trim: MARBLE });

        // the drum: an eight-sided base, a ring of columns and a tall window behind each gap
        const D = 7.7, y0 = 9.4;
        m.add(new CylinderGeometry(D + 1.2, D + 1.6, 3.4, 8), MARBLE, [0, y0 + 1.7, 0], [0, Math.PI / 8, 0]);
        m.add(new CylinderGeometry(D + 1.5, D + 1.5, .35, 48), SHADE, [0, y0 + 3.5, 0]);
        m.add(new CylinderGeometry(D - .9, D - .9, 6.4, 48), MARBLE, [0, y0 + 6.7, 0]);
        const N = 32, deck = y0 + 3.7;
        for (let i = 0; i < N; i++) {
            const a = i / N * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
            m.column([s * D, deck, c * D], 5, .23, MARBLE, 'doric', a);
            if (i % 2) m.face([s * (D - .87), deck, c * (D - .87)], a).sash(0, 2.4, .85, 3, { cols: 2, rows: 5, head: 'arch', trim: MARBLE });
        }
        for (const [r, y, h] of [[D + .3, 5.25, .5], [D + .6, 5.6, .2], [D + .45, 5.8, .18]]) m.add(new CylinderGeometry(r, r, h, 64), MARBLE, [0, deck + y, 0]);
        for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; m.add(new BoxGeometry(.09, .8, .09), MARBLE, [Math.sin(a) * (D + .3), deck + 6.25, Math.cos(a) * (D + .3)]); }
        m.add(new TorusGeometry(D + .3, .1, 6, 72).rotateX(Math.PI / 2), MARBLE, [0, deck + 6.7, 0]);
        const attic = deck + 5.9;
        m.add(new CylinderGeometry(D - 1.15, D - .95, 3, 48), MARBLE, [0, attic + 1.5, 0]);
        for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * Math.PI * 2; m.face([Math.sin(a) * (D - 1), attic, Math.cos(a) * (D - 1)], a).sash(0, 1.5, .8, 1.5, { cols: 2, rows: 3, head: 'arch', trim: MARBLE }); }
        m.add(new CylinderGeometry(D - .8, D - .8, .3, 48), MARBLE, [0, attic + 3.1, 0]);
        const shell = (t: number): [number, number] => [(D - 1.2) * Math.cos(t * 1.32) ** .8, attic + 3.2 + 7.6 * Math.sin(t * 1.32) ** 1.05];
        if (finished) {
            m.add(new LatheGeometry(Array.from({ length: 22 }, (_, i) => new Vector2(...shell(i / 21))), 48), MARBLE);
            for (let i = 0; i < 24; i++) {
                const a = i / 24 * Math.PI * 2;
                for (let k = 0; k < 12; k++) {
                    const [r0, h0] = shell(k / 12), [r1, h1] = shell((k + 1) / 12), long = Math.hypot(r1 - r0, h1 - h0), r = (r0 + r1) / 2 + .03;
                    m.add(new BoxGeometry(.24 - k * .01, long + .03, .14).rotateX(Math.atan2(r1 - r0, h1 - h0)), '#e6e2d6', [Math.sin(a) * r, (h0 + h1) / 2, Math.cos(a) * r], [0, a, 0]);
                }
            }
            const crown = attic + 10.5;
            m.add(new CylinderGeometry(1.7, 1.9, .4, 24), MARBLE, [0, crown, 0]);
            for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; m.column([Math.sin(a) * 1.35, crown + .2, Math.cos(a) * 1.35], 2.6, .11, MARBLE); }
            m.add(new CylinderGeometry(.95, .95, 2.6, 16), '#5b6468', [0, crown + 1.5, 0]);
            m.add(new CylinderGeometry(1.6, 1.6, .3, 24), MARBLE, [0, crown + 2.95, 0]);
            m.add(new SphereGeometry(1.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), MARBLE, [0, crown + 3.1, 0]);
            m.add(new LatheGeometry([[.5, 0], [.42, .4], [.55, .5], [.42, 1.4], [.3, 2], [.16, 2.35], [.2, 2.6], [.12, 2.85], [0, 2.95]].map(([r, h]) => new Vector2(r, h)), 14), '#4c5a50', [0, crown + 4.3, 0]);
        } else {
            // bare iron ribs, tie rings, a timber derrick through the middle and staging round the rim
            for (let i = 0; i < 24; i++) {
                const a = i / 24 * Math.PI * 2, reach = 5 + (i * 5) % 4;
                for (let k = 0; k < reach; k++) {
                    const [r0, h0] = shell(k / 12), [r1, h1] = shell((k + 1) / 12), long = Math.hypot(r1 - r0, h1 - h0), tilt = Math.atan2(r1 - r0, h1 - h0);
                    for (const inner of [0, .55]) { const r = (r0 + r1) / 2 - inner; m.add(new BoxGeometry(.1, long + .03, .14).rotateX(tilt), IRON, [Math.sin(a) * r, (h0 + h1) / 2, Math.cos(a) * r], [0, a, 0]); }
                    m.add(new BoxGeometry(.05, .05, .62), IRON, [Math.sin(a) * (r0 - .28), h0, Math.cos(a) * (r0 - .28)], [.5, a, 0]);
                }
            }
            for (const k of [1, 2, 3, 4, 5]) { const [r, h] = shell(k / 12); m.add(new TorusGeometry(r - .1, .05, 5, 64).rotateX(Math.PI / 2), IRON, [0, h, 0]); }
            const wood = '#7d5f40', mast = attic + 13;
            for (const x of [-.6, .6]) for (const z of [-.6, .6]) m.box([.16, 14, .16], [x, attic + 6, z], wood);
            for (let k = 0; k < 11; k++) for (const s of [-1, 1]) { m.box([1.5, .09, .09], [0, attic + k * 1.25, s * .6], wood, [0, 0, k % 2 ? .75 : -.75]); m.box([.09, .09, 1.5], [s * .6, attic + k * 1.25, 0], wood, [k % 2 ? .75 : -.75, 0, 0]); }
            m.box([12.5, .24, .24], [3.1, mast + 1.1, 0], wood, [0, 0, .3]); m.box([.2, 4.6, .2], [0, mast + 1.9, 0], wood);
            m.box([.03, 6.5, .03], [8.8, mast - .6, 0], '#3a3530'); m.box([1.8, .2, .5], [8.8, mast - 3.9, 0], IRON);
            m.box([9.6, .03, .03], [4.4, mast + 3.2, 0], '#3a3530', [0, 0, -.13]); m.box([5.5, .03, .03], [-2.4, mast + 1.7, 0], '#3a3530', [0, 0, .9]);
            for (let i = 0; i < 22; i++) {
                const a = i / 22 * Math.PI * 2, r = D + .9;
                if (i % 3) { m.box([.1, 4.4, .1], [Math.sin(a) * r, attic + 1.6, Math.cos(a) * r], wood); m.add(new BoxGeometry(2.4, .08, .8), '#927353', [Math.sin(a) * (r - .3), attic + 1.4 + (i % 2) * 1.6, Math.cos(a) * (r - .3)], [0, a, 0]); }
            }
            // staging against the south wing, blocks of marble waiting on the ground
            for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) { m.box([.14, 10.4, .14], [37.2 + i * 1.15, 5.2, 11.6 + k * .9], wood); }
            for (let k = 1; k < 5; k++) { m.box([6.2, .1, 2.2], [40, k * 2.2, 12.5], '#927353'); m.box([6.6, .1, .1], [40, k * 2.2 - 1, 13.5], wood, [0, 0, k % 2 ? .3 : -.3]); }
            const random = mulberry32(6);
            for (let i = 0; i < 16; i++) m.box([1 + random(), .5 + random() * .5, .8 + random() * .4], [14 + random() * 9, .35 + (i % 3 === 0 ? .7 : 0), 13 + random() * 5], MARBLE, [0, random(), 0]);
        }
        return m.done(2);
    };
}

/** The Executive Mansion from the avenue. */
export function buildWhiteHouse(): Built {
    const m = mason(33), W = 24, D = 11, H = 8.2, white = '#e9e6dc', f = D / 2;
    m.box([W, H, D], [0, H / 2, 0], white);
    m.box([W + .3, .7, D + .3], [0, .35, 0], '#cfc9ba'); m.cornice(W, D, H, [0, 0], white);
    for (const s of [-1, 1]) m.balustrade([s * (W / 2 - .2), f - .2], [s * 4.4, f - .2], H, white, .95);
    for (const s of [-1, 1]) m.balustrade([s * (W / 2 - .2), f - .2], [s * (W / 2 - .2), -f + .2], H, white, .95);
    m.roof(W - 1.6, D - 1.6, 1.6, [0, H, 0], '#7c8288', 3, 0);
    for (const x of [-8, -3, 3, 8]) m.chimney([x, H + .4, -1], 2.6, '#dcd7cb', .8, 1.8, 3);
    const front = m.face([0, 0, f]);
    for (const x of [-10.4, -8.2, -6, 6, 8.2, 10.4, -1.9, 1.9]) {
        front.sash(x, 2.7, 1.15, 2.6, { cols: 3, rows: 5, head: 'pediment', trim: white }); front.sash(x, 6.1, 1.1, 1.9, { cols: 3, rows: 4, trim: white });
    }
    for (const x of [-11.5, -4.6, 4.6, 11.5]) pilaster(front, x, .7, 6.4, white);
    front.sash(0, 6.1, 1.3, 2, { cols: 4, rows: 4, trim: white });
    front.door(0, 1.6, 2.8, { paint: '#3b3128', trim: white, steps: 4 });
    portico(m, { y: .7, z: f - .1, wide: 8.4, high: 6.1, count: 4, radius: .42, deep: 5, colour: white });
    for (const s of [-1, 1]) m.column([s * 3.78, .7, f + 1.6], 6.1, .42, white, 'ionic');
    m.box([9, .7, 5.4], [0, .35, f + 2.6], '#cfc9ba');
    for (let i = 0; i < 4; i++) m.box([9, .175, .4 * (4 - i)], [0, .09 + i * .175, f + 5.3 + .2 * (4 - i)], '#cfc9ba');
    for (const s of [-1, 1]) {
        const side = m.face([s * W / 2, 0, 0], s * Math.PI / 2);
        for (const x of [-3.4, 0, 3.4]) { side.sash(x, 2.7, 1.15, 2.6, { cols: 3, rows: 5, head: 'pediment', trim: white }); side.sash(x, 6.1, 1.1, 1.9, { cols: 3, rows: 4, trim: white }); }
        // carriage lamps beside the steps
        m.add(new CylinderGeometry(.06, .1, 2.6, 8), '#23272a', [s * 5.4, 1.3, f + 5.6]); m.box([.34, .5, .34], [s * 5.4, 2.8, f + 5.6], '#f2d9a0'); m.spire([s * 5.4, 3.05, f + 5.6], .28, .3, 6, '#23272a');
    }
    return m.done(1.95);
}

/** Springfield's sandstone statehouse with its Doric front and red-roofed dome. */
export function buildStatehouse(): Built {
    const m = mason(34), W = 19, D = 13, H = 7.4, stone = '#c3ab83', light = '#d4bf98', f = D / 2;
    m.wall([W, H, D], [0, H / 2, 0], stone);
    m.box([W + .3, .6, D + .3], [0, .3, 0], light); m.cornice(W, D, H, [0, 0], light); m.box([W + .2, .3, D + .2], [0, H - 1.2, 0], light);
    m.roof(W, D, 2.2, [0, H, 0], '#7a5648', 5, .3);
    const front = m.face([0, 0, f]);
    for (const x of [-8, -5.8, 5.8, 8]) { front.sash(x, 2.2, 1.1, 2.2, { trim: light }); front.sash(x, 5, 1.1, 1.7, { trim: light }); }
    for (const x of [-9.1, -4.6, 4.6, 9.1]) pilaster(front, x, .6, 5.6, light);
    front.door(0, 1.7, 2.8, { paint: '#4a3526', trim: light, arched: false, steps: 5 });
    for (const x of [-2.5, 2.5]) front.sash(x, 2.8, 1.1, 2.4, { trim: light }); for (const x of [-2.5, 0, 2.5]) front.sash(x, 5.4, 1, 1.2, { rows: 3, trim: light });
    portico(m, { y: .8, z: f - .1, wide: 8.2, high: 5.3, count: 4, radius: .46, deep: 2.8, colour: light, order: 'doric' });
    m.box([8.8, .8, 3.2], [0, .4, f + 1.4], stone);
    for (let i = 0; i < 5; i++) m.box([8.8, .16, .38 * (5 - i)], [0, .08 + i * .16, f + 3 + .19 * (5 - i)], light);
    for (const s of [-1, 1]) { const side = m.face([s * W / 2, 0, 0], s * Math.PI / 2); for (const x of [-4.4, -1.5, 1.5, 4.4]) { side.sash(x, 2.2, 1.1, 2.2, { trim: light }); side.sash(x, 5, 1.1, 1.7, { trim: light }); } }
    const y = H + 1.2;
    m.box([6, 1.6, 6], [0, y + .6, 0], light); m.add(new CylinderGeometry(2.5, 2.6, 3, 32), light, [0, y + 2.8, 0]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; m.column([Math.sin(a) * 2.9, y + 1.4, Math.cos(a) * 2.9], 2.8, .16, light); if (i % 2) m.face([Math.sin(a) * 2.55, y, Math.cos(a) * 2.55], a).sash(0, 2.8, .6, 1.6, { cols: 2, rows: 4, trim: 'none' }); }
    m.add(new CylinderGeometry(3.3, 3.2, .35, 32), light, [0, y + 4.4, 0]);
    m.add(new SphereGeometry(2.8, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#8b4a38', [0, y + 4.5, 0], [0, 0, 0], [1, .85, 1]);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; m.add(new TorusGeometry(2.8, .04, 4, 12, Math.PI / 2), '#9a5945', [0, y + 4.5, 0], [0, a, 0], [1, .85, 1]); }
    m.add(new CylinderGeometry(.6, .7, .9, 12), light, [0, y + 7.2, 0]); m.add(new SphereGeometry(.6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#8b4a38', [0, y + 7.65, 0]);
    return m.done(1.95);
}

const boards = (face: ReturnType<Mason['face']>, wide: number, high: number, colour: string) => {
    for (let y = .5; y < high - .3; y += .2) face.bar(wide, .03, .05, 0, y, .01, colour);
};

/** The Lincolns' house at Eighth and Jackson: brown boards, dark green shutters, brackets under the eaves. */
export function buildLincolnHome(): Built {
    const m = mason(35), W = 11.6, D = 8, H = 6.6, f = D / 2, wood = '#a58a63', trim = '#d8c9a6', green = '#2f4236';
    m.box([W, H, D], [0, H / 2, 0], wood); m.wall([W + .1, .6, D + .1], [0, .3, 0], '#7f4636');
    for (const [z, a, w] of [[f, 0, W], [-f, Math.PI, W]] as const) boards(m.face([0, 0, z], a), w, H, '#8f7551');
    for (const s of [-1, 1]) boards(m.face([s * W / 2, 0, 0], s * Math.PI / 2), D, H, '#8f7551');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.box([.24, H, .24], [sx * (W / 2 - .06), H / 2, sz * (f - .06)], trim);
    m.box([W + 1.1, .16, D + 1.1], [0, H + .05, 0], trim); m.box([W + .1, .5, D + .1], [0, H - .24, 0], trim);
    for (let i = 0; i < 14; i++) for (const s of [-1, 1]) m.box([.13, .34, .4], [-W / 2 + .4 + i * (W - .8) / 13, H - .18, s * (f + .2)], trim);
    m.roof(W, D, 2.1, [0, H + .1, 0], '#4b4039', 0, .55);
    for (const s of [-1, 1]) { m.gable(D, 2, .3, [s * (W / 2 - .15), H + .1, 0], wood, Math.PI / 2); m.chimney([s * 3.6, H + .8, 0], 2.7, '#7f4636', .7, 1, 2); }
    const front = m.face([0, 0, f]);
    for (const x of [-4.5, -2.4, 2.4, 4.5]) { front.sash(x, 2.35, 1, 2, { cols: 3, rows: 4, trim, shutters: green }); front.sash(x, 5.05, 1, 1.75, { cols: 3, rows: 4, trim, shutters: green }); }
    front.sash(0, 5.05, 1, 1.75, { cols: 3, rows: 4, trim, shutters: green });
    front.door(0, 1.15, 2.3, { paint: '#3d2a1f', trim, pediment: false, steps: 3 });
    for (const s of [-1, 1]) { const side = m.face([s * W / 2, 0, 0], s * Math.PI / 2); for (const x of [-2.2, 2.2]) { side.sash(x, 2.35, 1, 2, { trim, shutters: green }); side.sash(x, 5.05, 1, 1.75, { trim, shutters: green }); } }
    return m.done(1.32);
}

/** A row of brick stores with tall iron-framed shop windows, arched windows upstairs and heavy bracketed cornices. */
export function buildStores(count: number, seed: number) {
    return (): Built => {
        const m = mason(40 + seed), random = mulberry32(seed), bricks = ['#87452f', '#7a3b2b', '#94553c', '#6f4334'], paints = ['#2e463c', '#6b2f25', '#2c3b4c', '#8a6b3c', '#3a332c'], trims = ['#d2c09a', '#bda57e', '#c9c0ad'];
        const wide = 6.4;
        for (let i = 0; i < count; i++) {
            const x = (i - (count - 1) / 2) * wide, floors = 1 + Math.floor(random() * 1.99), high = 4.1 + floors * 3.4 + .5, trim = trims[Math.floor(random() * 3)], paint = paints[Math.floor(random() * 5)], front = m.face([x, 0, 5]);
            m.wall([wide - .03, high, 10], [x, high / 2, 0], bricks[Math.floor(random() * 4)]);
            front.bar(wide, .2, .75, 0, high + .1, .34, trim); front.bar(wide, .9, .2, 0, high - .45, .08, trim); front.bar(wide * .4, .6, .2, 0, high + .5, .1, trim);
            for (let k = 0; k < 6; k++) { front.bar(.2, .75, .5, (k - 2.5) * wide / 6, high - .4, .28, trim); front.bar(.2, .3, .62, (k - 2.5) * wide / 6, high - .1, .32, trim); }
            for (let s = 0; s < floors; s++) for (const u of [-1.95, 0, 1.95]) front.sash(u, 5.9 + s * 3.4, 1.05, 1.95, { cols: 2, rows: 2, head: 'arch', trim });
            // shop front: a recessed door between two wide windows
            front.bar(wide - .2, 3.7, .12, 0, 1.85, .02, paint); front.bar(wide, .5, .4, 0, 3.75, .18, paint); front.bar(wide + .02, .14, .6, 0, 4.05, .24, trim);
            for (const s of [-1, 1]) { front.sash(s * 1.95, 1.95, 1.9, 2.3, { cols: 2, rows: 3, trim: 'none', frame: trim }); front.bar(2, .55, .12, s * 1.95, .48, .1, paint); }
            front.bar(1.05, 2.5, .1, 0, 1.3, .1, '#3a2a20'); front.sash(0, 1.85, .72, 1.2, { cols: 2, rows: 2, trim: 'none' }); front.sash(0, 2.95, 1, .5, { cols: 2, rows: 1, trim: 'none' });
            for (const u of [-3, -.85, .85, 3]) { front.bar(.2, 3.5, .2, u, 1.75, .12, trim); front.bar(.3, .2, .28, u, 3.4, .14, trim); }
            if (random() < .7) { // a canvas roof over the boardwalk on turned posts
                const cloth = random() < .5 ? '#b9a684' : '#8f3a2c';
                front.put(new BoxGeometry(wide - .3, .07, 2.6).rotateX(.2), cloth, 0, 3.2, 1.5); front.bar(wide - .3, .3, .05, 0, 2.8, 2.78, cloth);
                for (const u of [-2.8, 2.8]) front.put(new CylinderGeometry(.06, .08, 2.9, 8), '#6b5138', u, 1.45, 2.7);
            }
            front.bar(wide, .22, 3.2, 0, .11, 1.6, '#7d6248');
            m.chimney([x + 2.2, high - .2, -2], 1.8, '#74402f', .7, .9, 2);
        }
        return m.done(1.4);
    };
}

export interface Homestead { at: [number, number]; turn: number; wide: number; high: number; tint: number }

/** Plain timber houses with porches, scattered round a prairie town. */
export function buildHomesteads(list: Homestead[]): Built {
    const m = mason(50), random = mulberry32(list.length * 3), walls = ['#d9d3c3', '#b39d74', '#a99068', '#c8bea5', '#8b4c38'], lines = ['#bdb6a4', '#9a855f', '#907856', '#aca288', '#763f2e'];
    for (const { at: [hx, hz], turn, wide, high, tint } of list) {
        const k = Math.floor(tint * 5), deep = wide * 1.25, c = Math.cos(turn), s = Math.sin(turn), whole = m.face([hx, 0, hz], turn), up = wide * .4;
        const side = (x: number, z: number, a: number) => m.face([hx + c * x + s * z, 0, hz - s * x + c * z], turn + a);
        whole.bar(wide, high, deep, 0, high / 2, 0, walls[k]); whole.bar(wide + .1, .4, deep + .1, 0, .2, 0, '#7d7467');
        const faces = [[side(0, deep / 2, 0), wide], [side(0, -deep / 2, Math.PI), wide], [side(wide / 2, 0, Math.PI / 2), deep], [side(-wide / 2, 0, -Math.PI / 2), deep]] as const;
        for (const [f, w] of faces) { for (let y = .6; y < high; y += .34) f.bar(w, .035, .05, 0, y, .01, lines[k]); for (const e of [-1, 1]) f.bar(.18, high, .08, e * w / 2, high / 2, .02, '#dcd5c4'); }
        m.gable(wide, up, deep, [hx, high, hz], walls[k], turn);
        const slope = Math.hypot(wide / 2 + .4, up * 1.1), lean = Math.atan2(up, wide / 2);
        for (const e of [-1, 1]) whole.put(new BoxGeometry(slope, .12, deep + .9).rotateZ(-e * lean), '#574a40', e * (wide / 4 + .1), high + up / 2 + .06, 0);
        const lone = high > 5.2, front = faces[0][0], shut = tint > .5 ? '#3a4d42' : undefined;
        front.door(0, .95, 2.05, { paint: '#4a3527', trim: '#dcd5c4', pediment: false, arched: false, steps: 2 });
        for (const e of [-1, 1]) { front.sash(e * wide * .3, 1.95, .8, 1.5, { trim: '#dcd5c4', shutters: shut }); if (lone) front.sash(e * wide * .26, high - 1.3, .8, 1.4, { trim: '#dcd5c4', shutters: shut }); }
        front.sash(0, high + up * .32, .7, 1, { cols: 2, trim: '#dcd5c4' });
        for (const [f, w] of faces.slice(2)) for (const e of [-1, 1]) f.sash(e * w * .24, 1.95, .8, 1.5, { trim: '#dcd5c4' });
        if (random() < .7) {
            front.bar(wide, .25, 2, 0, .14, 1, '#8a7258'); front.put(new BoxGeometry(wide + .4, .09, 2.4).rotateX(.22), '#5d5046', 0, 2.95, 1.1);
            for (let i = 0; i < 4; i++) front.bar(.13, 2.6, .13, (i - 1.5) * (wide - .3) / 3, 1.45, 1.9, '#dcd5c4');
        }
        const at = whole.spot(-wide * .24, high * .9, -deep * .2); m.chimney(at, up + 1.6, '#7a4434', .65, .75, 1);
    }
    return m.done(HOME_METRE);
}
export const HOME_METRE = 1.35;
