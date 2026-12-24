/* The Moscow square of 1991, in metres: the council building and the panel blocks round it. */
import { BoxGeometry, CylinderGeometry, TorusGeometry } from 'three';
import type { House } from '../houseKit';
import { mason, type Built } from '../mason';

/** A stripped classical council building of the 1950s; its pillars stand on z 0, broad steps before them. */
export function buildCouncil(): Built {
    const m = mason(1991), stone = '#a9a28d', pale = '#c3bba3', dark = '#6f7269', wide = 25.2, floor = .82, tall = 8.4;
    for (let i = 0; i < 5; i++) m.box([wide + 1.6 - i * .2, .17, 7.6 - i * .42], [0, .085 + i * .164, 1.2 - i * .21 - 2], i % 2 ? '#9d9a8b' : '#a7a494');
    // body with its wings, set back behind the pillars
    m.box([wide + .8, 11.4, 8], [0, 5.7, -7.6], stone);
    for (const s of [-1, 1]) {
        const x = s * (wide / 2 + 5.7);
        m.box([11, 10.2, 9.5], [x, 5.1, -8], stone);
        m.box([11.3, 1, 9.8], [x, .5, -8], dark);
        m.cornice(11, 9.5, 10.2, [x, -8], pale);
    }
    m.box([wide + 1, 1, 8.2], [0, .5, -7.6], dark);
    const face = m.face([0, 0, -3.6]), bays = 8, step = 3.05;
    for (let i = 0; i < bays; i++) {
        const x = (i - (bays - 1) / 2) * step;
        face.sash(x, 6.35, 2.1, 3.5, { cols: 3, rows: 4, frame: '#5a5549', trim: pale });
        if (i > 1 && i < 6) {
            // oak and glass doors with brass pushes
            for (const k of [-1, 1]) {
                face.bar(.98, 2.7, .09, x + k * .52, floor + 1.35, .06, '#4c3626'); face.sash(x + k * .52, floor + 1.7, .7, 1.7, { cols: 1, rows: 1, frame: '#5d4431', trim: 'none' });
                face.bar(.04, .5, .1, x + k * .14, floor + 1.25, .14, '#b98f4a'); face.bar(.72, .28, .03, x + k * .52, floor + .2, .12, '#b98f4a');
            }
            face.bar(2.5, .3, .34, x, floor + 2.95, .12, pale); for (const k of [-1, 1]) face.bar(.2, 2.8, .3, x + k * 1.13, floor + 1.4, .1, pale);
        } else face.sash(x, 2.55, 2, 2.3, { cols: 3, rows: 3, frame: '#5a5549', trim: pale });
        face.bar(2.2, .5, .1, x, 4.25, .04, '#989280');
        face.put(new TorusGeometry(.15, .035, 6, 16), '#b7ae94', x, 4.25, .1);
    }
    // the pillars: square, fluted, on a plain base
    for (let i = 0; i <= bays; i++) {
        const x = (i - bays / 2) * step, z = -.45;
        m.box([.92, tall, .92], [x, floor + tall / 2, z], pale);
        m.box([1.2, .42, 1.2], [x, floor + .21, z], dark); m.box([1.16, .16, 1.16], [x, floor + tall - .5, z], pale); m.box([1.3, .34, 1.3], [x, floor + tall - .17, z], pale);
        for (const turn of [0, Math.PI / 2, -Math.PI / 2]) { const side = m.face([x, 0, z], turn); for (const u of [-.24, 0, .24]) side.bar(.1, tall - 1.5, .02, u, floor + tall / 2, .468, '#a39b85'); }
        m.box([.5, tall, .2], [x, floor + tall / 2, -3.55], pale);
    }
    const eaves = floor + tall;
    m.box([wide + .9, .9, 5], [0, eaves + .45, -2.1], pale); m.box([wide + .7, .16, .1], [0, eaves + .3, .42], '#8b3f35');
    m.cornice(wide + .9, 5, eaves + 1.35, [0, -2.1], pale);
    for (let i = 0; i < 22; i++) m.box([.62, .1, 3], [(i - 10.5) * 1.18, eaves - .02, -2], '#b8b098');
    m.box([wide - 4, 2.1, 7.4], [0, 12.4, -7.8], stone); m.box([wide - 3.4, .24, 8], [0, 13.5, -7.8], pale);
    const attic = m.face([0, 0, -4.1]);
    for (let i = 0; i < 9; i++) attic.sash((i - 4) * 2.2, 12.35, 1.1, 1.1, { cols: 2, rows: 2, frame: '#5a5549', trim: pale });
    for (const s of [-1, 1]) {
        const wing = m.face([s * (wide / 2 + 5.7), 0, -3.25]);
        for (let i = 0; i < 4; i++) for (const [y, h] of [[2.6, 2.1], [5.6, 2.1], [8.4, 1.5]]) wing.sash((i - 1.5) * 2.6, y, 1.4, h, { cols: 2, rows: 3, frame: '#5a5549', trim: pale });
        for (let i = 0; i < 5; i++) wing.bar(.36, 9, .1, (i - 2) * 2.6, 5.3, .04, pale);
        // a rail beside the steps and a bronze lamp on each cheek
        m.box([1, 1.3, 5.2], [s * (wide / 2 + .9), .65, -.7], dark); m.box([1.2, .16, 5.4], [s * (wide / 2 + .9), 1.36, -.7], pale);
        const at: [number, number] = [s * (wide / 2 + .9), 1.2];
        m.add(new CylinderGeometry(.07, .13, 2.6, 12), '#4c5148', [at[0], 2.7, at[1]]);
        for (const k of [-1, 0, 1]) m.add(new CylinderGeometry(.2, .14, .42, 14), '#efe3bd', [at[0] + k * .48, k ? 3.9 : 4.25, at[1]]);
        m.add(new BoxGeometry(1.1, .06, .06), '#4c5148', [at[0], 3.7, at[1]]);
    }
    m.add(new CylinderGeometry(.05, .08, 6, 10), '#8f948f', [0, 16.4, -6]);
    return m.done();
}

const PANELS = ['#a5a294', '#b0a68f', '#9aa09b', '#aaa18a', '#9c9d95'];
const panel = (x: number, z: number, wide: number, floors: number, i: number, turn = 0): House =>
    ({ at: [x, 0, z], turn, wide, deep: 11, floors, wall: PANELS[i % 5], trim: '#c6c2b2', roof: '#6b6f6d', flat: true, shop: i % 3 === 0 ? ['#4b5f5b', '#6a4a3c', '#51606d'][i % 9 / 3] : undefined, seed: 100 + i });

/** Panel blocks round the square, further rows behind them, and those across the road. */
export const BLOCKS: House[] = [
    panel(-35, -7, 24, 4, 3, Math.PI / 2), panel(36, -7, 24, 5, 6, -Math.PI / 2),
    ...Array.from({ length: 8 }, (_, i) => panel(-84 + i * 24, -52 - i % 2 * 9, 21, 4 + i * 5 % 4, i)),
    ...Array.from({ length: 7 }, (_, i) => panel(-72 + i * 24, 34 + i % 3 * 3, 21, 3 + i * 3 % 4, i + 9, Math.PI)),
];
