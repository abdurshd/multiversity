/* The army headquarters on Bendlerstrasse in Berlin: a court between three plain stone wings. Fronts to +z. */
import { mason, type Built } from '../mason';

const STONE = '#aaa391', TRIM = '#c4bcaa', FOOT = '#8d8779', FRAME = '#d9d3c4', LEAD = '#5a4f4c', METRE = 2.2;
const FLOORS = [2.75, 5.45, 8, 10.55];

export function buildBendler(): Built {
    const m = mason(44), top = 12.62, H = 12.2, bodies: [number, number, number, number][] = [[43.6, 8.2, 0, -36.4], [7.3, 20, -18.2, -22.7], [7.3, 20, 18.2, -22.7]];
    for (const [w, d, x, z] of bodies) {
        m.wall([w, H, d], [x, H / 2, z], STONE);
        m.wall([w + .36, 1.15, d + .36], [x, .58, z], FOOT); m.box([w + .5, .16, d + .5], [x, 1.2, z], TRIM);
        for (const y of [4.12, 6.78, 9.32]) { m.box([w + .26, .14, d + .26], [x, y, z], TRIM); m.box([w + .14, .1, d + .14], [x, y - .12, z], '#b4ac9a'); }
        m.cornice(w, d, top, [x, z], TRIM);
    }
    for (const x of [-18.2, 18.2]) m.quoins(7.3, 20, 1.3, 11.9, [x, -22.7], '#b7af9d');
    const row = (face: ReturnType<typeof m.face>, xs: number[], floors = FLOORS) => floors.forEach((y, i) => xs.forEach(x => face.sash(x, y, 1.12, i === 0 ? 1.62 : 1.56, { cols: 2, rows: 4, frame: FRAME, trim: TRIM, head: FLOORS.indexOf(y) === 1 ? 'pediment' : FLOORS.indexOf(y) === 0 ? 'keystone' : 'flat' })));
    const front = m.face([0, 0, -32.3]);
    row(front, [-13, -10.6, -8.2, -5.8, 5.8, 8.2, 10.6, 13]);
    row(front, [-2.1, 0, 2.1], FLOORS.slice(2));
    const along = [-8.4, -5.6, -2.8, 0, 2.8, 5.6, 8.4];
    row(m.face([-14.55, 0, -22.7], Math.PI / 2), along); row(m.face([14.55, 0, -22.7], -Math.PI / 2), along);
    for (const x of [-18.2, 18.2]) row(m.face([x, 0, -12.7]), [-2.2, 0, 2.2]);

    // the portal: a stone frame, four columns and a balcony over the steps
    m.wall([7.4, 6.5, .7], [0, 3.25, -32.1], '#b8b09e');
    const gate = m.face([0, 0, -31.76]);
    for (const x of [-1.05, 1.05]) gate.bar(1.98, 4.3, .12, x, 3.05, .02, '#3e3024');
    for (const x of [-1.05, 1.05]) for (const [y, h] of [[1.75, 1.3], [3.3, 1.4], [4.6, .9]]) { gate.bar(1.5, h, .08, x, y, .1, '#4b3a2b'); gate.bar(1.2, h - .3, .08, x, y, .14, '#59462f'); }
    gate.bar(.1, 4.3, .2, 0, 3.05, .08, '#2d231a'); gate.bar(4.7, .4, .5, 0, 5.45, .16, TRIM);
    for (const x of [-2.25, 2.25]) gate.bar(.36, 4.6, .4, x, 3.1, .14, TRIM);
    for (let i = 0; i < 5; i++) m.box([7.2 - i * .3, .19, 3.2 - i * .36], [0, .095 + i * .19, -30.2 - i * .18], '#99927f');
    for (const x of [-3.1, -1.95, 1.95, 3.1]) m.column([x, .95, -30.7], 5, .3, TRIM, 'doric');
    m.box([7.7, .42, 2.5], [0, 6.15, -30.95], TRIM); m.box([8, .14, 2.8], [0, 6.42, -30.95], TRIM);
    m.balustrade([-3.7, -29.75], [3.7, -29.75], 6.48, TRIM, 1); for (const s of [-1, 1]) m.balustrade([s * 3.7, -31.6], [s * 3.7, -29.75], 6.48, TRIM, 1);
    for (const x of [-2.1, 0, 2.1]) front.bar(1.2, 2.2, .1, x, 7.9 - .3, .02, '#26323a');
    // two iron lamps beside the door
    for (const s of [-1, 1]) { m.box([.1, .5, .5], [s * 3.55, 3.7, -31.5], '#22241f'); m.box([.34, .56, .34], [s * 3.55, 3.5, -31.15], '#e9dcb0'); m.box([.42, .08, .42], [s * 3.55, 3.82, -31.15], '#22241f'); m.box([.42, .08, .42], [s * 3.55, 3.2, -31.15], '#22241f'); }

    // dormers and chimneys
    const attic = m.face([0, 0, -31.95]);
    for (const x of [-12.2, -6.1, 0, 6.1, 12.2]) {
        m.box([1.7, 1.75, 2.6], [x, 13.5, -33.3], '#a59e8d'); attic.sash(x, 13.55, .86, 1.15, { cols: 2, rows: 4, frame: FRAME, trim: TRIM });
        for (const s of [-1, 1]) m.box([1.18, .12, 3], [x + s * .5, 14.62, -33.2], LEAD, [0, 0, -s * .5]);
        m.gable(1.9, .56, .2, [x, 14.34, -32.05], TRIM);
    }
    for (const x of [-15.5, -3.2, 3.2, 15.5]) m.chimney([x, 14.4, -36.8], 2.6, '#84523f', .8, 1.3, 3);
    for (const s of [-1, 1]) m.chimney([s * 18.2, 14.2, -23.5], 2.4, '#84523f', 1.3, .8, 2);
    for (const s of [-1, 1]) for (const z of [-31.8, -13.2]) m.box([.14, 11.6, .14], [s * 14.42, 6, z], '#5f6460');
    return m.done(METRE);
}
