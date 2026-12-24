/* Petrograd in 1917, in metres: the Smolny Institute, the brick works by the siding and the stucco houses of the district. */
import { BoxGeometry, CylinderGeometry, LatheGeometry, TorusGeometry, Vector2 } from 'three';
import { pierced, voussoirs, type Mason, type Opening } from '../europe/ornament';
import { pediment, pilaster } from '../europe/palaces';
import type { House } from '../houseKit';
import { mason, type Built } from '../mason';
import type { Courses } from '../masonry';

export const RED_BRICK: Courses = { mortar: '#8d7a68', course: .16, long: 3, vary: 1.1, joint: .1 };

const LONG = 46, DEEP = 13, HIGH = 14.4, OCHRE = '#c9a45e', WHITE = '#e4dcc6', PLINTH = '#8f897b';

/** The portico of Smolny: an arcade over broad steps, eight Ionic columns above it, and a pediment. */
function portico(m: Mason) {
    const wide = 18.4, floor = 1.47, arcade = 5.1, columns = 6.6, front = 3.3;
    for (let i = 0; i < 9; i++) m.box([wide + 1.4 + (8 - i) * .12, .165, front + (8 - i) * .36 + .3], [0, .082 + i * .164, (front + (8 - i) * .36 + .3) / 2], i % 2 ? '#a59d8b' : '#b0a894');
    const openings: Opening[] = Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * 2.5, wide: 1.72, spring: 2.75 }));
    m.add(pierced(wide, arcade, .85, openings), OCHRE, [0, floor, front - .42]);
    const face = m.face([0, floor, front]);
    for (const { x, spring, wide: w } of openings) {
        voussoirs(face, x, spring, w / 2, WHITE, { count: 9, wide: .3, deep: .1, z: .05 });
        face.bar(.3, .34, .22, x, spring + w / 2 + .18, .1, WHITE);
    }
    for (let i = 0; i <= 7; i++) {
        const x = (i - 3.5) * 2.5;
        for (let k = 0; k < 6; k++) face.bar(.74, .36, .06, x, .5 + k * .42, .03, '#d3b271');
        face.bar(.9, .3, .16, x, .15, .06, PLINTH); face.bar(.86, .16, .14, x, 2.78, .06, WHITE);
    }
    // the platform the columns stand on, its balustrade between them
    const top = floor + arcade;
    m.box([wide + .5, .42, front + .5], [0, top + .1, front / 2], WHITE); m.box([wide + .2, .2, front + .2], [0, top - .28, front / 2], WHITE);
    for (let i = 0; i < 8; i++) {
        const x = (i - 3.5) * 2.5;
        m.column([x, top + .31, front - .55], columns, .46, WHITE, 'ionic');
        if (i < 7) m.balustrade([x + .62, front - .5], [x + 1.88, front - .5], top + .31, WHITE, .95);
        pilaster(m.face([0, 0, 0]), x, top + .3, columns, .8, WHITE, .16);
    }
    const eaves = top + .31 + columns;
    m.box([wide - .1, .5, front + .1], [0, eaves + .25, front / 2], WHITE);
    m.box([wide - .1, .62, front - .05], [0, eaves + .81, front / 2], OCHRE);
    m.cornice(wide - .1, front + .1, eaves + 1.5, [0, front / 2], WHITE);
    pediment(m, wide + .7, 3.1, front + .7, [0, eaves + 1.5, front / 2], WHITE);
    const field = m.face([0, eaves + 1.5, front + .42]);
    field.put(new TorusGeometry(.72, .1, 8, 28), WHITE, 0, 1.2, -.08);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) field.bar(1.15 - i * .16, .12, .1, s * (1.45 + i * .62), 1.05 - i * .15, -.1, WHITE, -s * .4);
    // glazed doors at the back of the arcade
    const back = m.face([0, floor, 0]);
    for (const { x } of openings) {
        if (x) { back.sash(x, 2.1, 1.35, 2.7, { cols: 3, rows: 5, head: 'arch', trim: WHITE }); continue; }
        back.bar(2, 3.3, .14, 0, 1.65, .06, '#5b4330');
        for (const s of [-1, 1]) for (const [y, h] of [[.75, 1.05], [2.1, 1.25]]) { back.bar(.78, h, .08, s * .48, y, .15, '#6d523b'); back.bar(.56, h - .24, .06, s * .48, y, .2, '#523b2a'); }
        back.bar(.05, .4, .12, .1, 1.5, .26, '#c09a52'); back.bar(.05, .4, .12, -.1, 1.5, .26, '#c09a52');
        back.bar(2.5, .3, .3, 0, 3.5, .1, WHITE);
    }
}

/** The Smolny Institute, its garden front in ochre and white. The front wall stands at z 0. */
export function buildSmolny(): Built {
    const m = mason(1917);
    m.box([LONG, HIGH, DEEP], [0, HIGH / 2, -DEEP / 2], OCHRE);
    m.box([LONG + .5, 1.1, DEEP + .5], [0, .55, -DEEP / 2], PLINTH);
    for (const [y, t] of [[5.05, .32], [9.75, .18]]) m.box([LONG + .3, t, DEEP + .3], [0, y, -DEEP / 2], WHITE);
    m.cornice(LONG, DEEP, HIGH, [0, -DEEP / 2], WHITE);
    m.roof(LONG, DEEP, 3.2, [0, HIGH, -DEEP / 2], '#59695f', 5);
    const face = m.face([0, 0, 0]), step = 2.62;
    for (const s of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
            const x = s * (10.7 + i * step);
            face.sash(x, 3, 1.25, 2.2, { cols: 2, rows: 4, head: 'keystone', trim: WHITE });
            face.sash(x, 7.3, 1.35, 2.9, { cols: 2, rows: 5, head: i % 2 ? 'pediment' : 'flat', trim: WHITE });
            face.sash(x, 11.7, 1.25, 1.75, { cols: 2, rows: 3, trim: WHITE });
        }
        for (let i = 0; i <= 5; i++) pilaster(face, s * (10.7 + (i - .5) * step), 5.25, 8.7, .56, WHITE, .14);
        for (let y = 1.3; y < 4.9; y += .6) face.bar(5 * step, .05, .03, s * (10.7 + 2 * step), y, .015, '#a8853f');
        for (let i = 0; i < 4; i++) m.chimney([s * (6 + i * 4.6), HIGH + 2, -DEEP / 2 + (i % 2 ? 1.6 : -1.6)], 2.2, '#a98a5a', .8, 1.5, 3);
        face.put(new CylinderGeometry(.07, .07, HIGH - .6, 8), '#59695f', s * (LONG / 2 - .35), HIGH / 2, .12);
    }
    portico(m);
    return m.done();
}

/** A brick mill of two floors under a pitched roof, its long front to +z. */
export function buildMill(): Built {
    const m = mason(23), wide = 17.5, deep = 12, high = 8.4, brick = '#7c4736', pale = '#9a6a51', stone = '#a2917a';
    m.wall([wide, high, deep], [0, high / 2, 0], brick);
    m.box([wide + .3, .7, deep + .3], [0, .35, 0], '#6d665d');
    for (const [y, out] of [[4.15, .22], [high - .6, .24], [high - .34, .4], [high - .08, .6]]) m.wall([wide + out, .22, deep + out], [0, y, 0], pale);
    for (const turn of [0, Math.PI]) {
        const face = m.face([0, 0, turn ? -deep / 2 : deep / 2], turn);
        for (let i = 0; i <= 5; i++) {
            const x = (i - 2.5) * 3.36;
            const [px, , pz] = face.spot(x, 0, .12); m.wall([.62, high - .7, .3], [px, (high - .7) / 2, pz], pale);
            if (i === 5) continue;
            for (const y of [2.35, 6.05]) {
                if (y < 3 && i === 2 && !turn) {
                    face.bar(2.5, 3, .1, x + 1.68, 1.75, .05, '#4a3a2e');
                    for (let k = -4; k <= 4; k++) face.bar(.03, 2.9, .04, x + 1.68 + k * .27, 1.75, .11, '#33281f');
                    face.bar(2.9, .3, .3, x + 1.68, 3.4, .1, stone); continue;
                }
                face.sash(x + 1.68, y, 1.95, 2.25, { cols: 5, rows: 6, head: 'arch', trim: stone, frame: '#4d4a44' });
            }
        }
    }
    m.roof(wide, deep, 3.1, [0, high, 0], '#4b4a4d', 0, .5);
    for (const s of [-1, 1]) {
        m.gable(deep, 3.1, .4, [s * (wide / 2 - .16), high, 0], brick, Math.PI / 2, true);
        const side = m.face([s * wide / 2, 0, 0], s * Math.PI / 2);
        for (const x of [-3, 0, 3]) { side.sash(x, 6.05, 1.5, 2.1, { cols: 4, rows: 6, head: 'arch', trim: stone, frame: '#4d4a44' }); side.sash(x, 2.35, 1.5, 2.1, { cols: 4, rows: 6, head: 'arch', trim: stone, frame: '#4d4a44' }); }
        side.put(new TorusGeometry(.62, .12, 7, 22), stone, 0, high + 1.3, .08); side.put(new CylinderGeometry(.6, .6, .06, 22).rotateX(Math.PI / 2), '#2f3436', 0, high + 1.3, .06);
    }
    // louvred ventilator along the ridge
    m.box([10, 1, 1.7], [0, high + 3.1, 0], '#5b564f'); m.roof(10, 1.7, .55, [0, high + 3.6, 0], '#434447', 0, .3);
    for (let i = 0; i < 18; i++) for (const s of [-1, 1]) m.box([.42, .7, .06], [(i - 8.5) * .55, high + 3.12, s * .87], '#38352f', [s * .4, 0, 0]);
    return m.done();
}

/** A round factory chimney with iron bands and a corbelled head. */
export function buildStack(high: number): Built {
    const m = mason(high), brick = '#824a38';
    m.wall([2.9, 3.4, 2.9], [0, 1.7, 0], '#74493a'); m.wall([3.2, .3, 3.2], [0, 3.4, 0], '#96614a');
    const section = [[1.2, 3.5], [.78, high - 1.4], [.98, high - 1], [1.02, high - .3], [.9, high], [.62, high], [.6, high - 2]].map(([r, y]) => new Vector2(r, y));
    m.walls(new LatheGeometry(section, 28), brick);
    for (let i = 1; i < 8; i++) { const t = i / 8; m.add(new CylinderGeometry(1.2 - .42 * t + .03, 1.2 - .42 * t + .035, .09, 28), '#3c3835', [0, 3.5 + (high - 4.9) * t, 0]); }
    for (let y = 1; y < high - 1; y += .4) m.add(new BoxGeometry(.4, .035, .035), '#3c3835', [0, y, 1.55 - Math.min(1, y / high) * .72]);
    return m.done();
}

const STUCCO = ['#b89a63', '#a9876b', '#93a08a', '#c2ab84', '#a77360', '#8f9aa2'];
const TRIM = '#d8cdb2';

/** The bread street: its west side, whose fronts stand on x -10.45. */
export const TERRACE: House[] = [
    { at: [-15.6, 0, 3.4], turn: Math.PI / 2, wide: 10.8, deep: 10.3, floors: 2, wall: STUCCO[0], trim: TRIM, roof: '#55605c', pitched: true, seed: 3 },
    { at: [-15.6, 0, -8.6], turn: Math.PI / 2, wide: 13, deep: 10.3, floors: 3, wall: STUCCO[2], trim: TRIM, roof: '#4e5659', balconies: true, seed: 5 },
    { at: [-15.6, 0, -21.2], turn: Math.PI / 2, wide: 12, deep: 10.3, floors: 2, wall: STUCCO[1], trim: TRIM, roof: '#5c5a55', pitched: true, seed: 11 },
];

/** Houses beyond the canal, and those whose roofs show behind the works and the institute. */
export const DISTRICT: House[] = [
    ...Array.from({ length: 7 }, (_, i): House => ({ at: [-47, 0, -58 + i * 14.6], turn: Math.PI / 2, wide: 14, deep: 11, floors: 3 + i * 5 % 3 % 2, wall: STUCCO[i * 5 % 6], trim: TRIM, roof: i % 2 ? '#55605c' : '#5d5b57', balconies: i % 3 === 0, shop: i % 3 === 1 ? '#3c4440' : undefined, seed: 20 + i })),
    ...Array.from({ length: 6 }, (_, i): House => ({ at: [47, 0, -52 + i * 16], turn: -Math.PI / 2, wide: 14.5, deep: 11, floors: 2 + i % 2, wall: STUCCO[(i * 2 + 1) % 6], trim: TRIM, roof: '#55585a', pitched: i % 2 === 0, seed: 40 + i })),
    ...Array.from({ length: 9 }, (_, i): House => ({ at: [-64 + i * 16, 0, -80 - i % 2 * 5], wide: 15, deep: 11, floors: 2 + i * 7 % 3, wall: STUCCO[(i + 2) % 6], trim: TRIM, roof: '#56605d', pitched: i % 3 === 0, seed: 60 + i })),
];
