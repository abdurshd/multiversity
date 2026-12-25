/* Höfði House in Reykjavik: a white timber villa of 1909 on a dark stone foot. Metres, front to +z. */
import { mason, type Built } from '../mason';

const WHITE = '#f1f0ea', TRIM = '#fbfaf6', SHADE = '#dfded7', STONE = '#73716a', ROOF = '#454d55';

export function buildHofdi(): Built {
    const m = mason(86), W = 13.4, D = 9, foot = .75, H = 7.15, f = D / 2;
    m.wall([W + .24, foot, D + .24], [0, foot / 2, 0], STONE);
    m.box([W, H - foot, D], [0, (H + foot) / 2, 0], WHITE);
    // lapped boards all round
    for (let y = foot + .12, i = 0; y < H - .3; y += .2, i++) m.box([W + .05, .035, D + .05], [0, y, 0], i % 2 ? SHADE : '#e6e5de');
    for (const y of [foot + .06, 3.95, H - .1]) m.box([W + .22, .2, D + .22], [0, y, 0], TRIM);
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.box([.42, H - foot, .42], [x * (W / 2 - .12), (H + foot) / 2, z * (f - .12)], TRIM);
    m.cornice(W, D, H + .18, [0, 0], TRIM);
    m.roof(W, D, 2.9, [0, H + .15, 0], ROOF, 3.1, .6);

    const front = m.face([0, 0, f]), rear = m.face([0, 0, -f], Math.PI), east = m.face([W / 2, 0, 0], Math.PI / 2), west = m.face([-W / 2, 0, 0], -Math.PI / 2);
    for (const side of [front, rear]) for (const x of [-5.2, -2.9, 2.9, 5.2]) {
        side.sash(x, 2.35, 1.12, 1.95, { cols: 2, rows: 4, frame: TRIM, trim: TRIM, head: 'pediment', panelled: true });
        side.sash(x, 5.35, 1.12, 1.75, { cols: 2, rows: 4, frame: TRIM, trim: TRIM, head: 'flat' });
    }
    for (const side of [east, west]) for (const x of [-2.6, 0, 2.6]) { side.sash(x, 2.35, 1.05, 1.9, { cols: 2, frame: TRIM, trim: TRIM, head: 'pediment' }); side.sash(x, 5.35, 1.05, 1.7, { cols: 2, frame: TRIM, trim: TRIM }); }

    // the middle of the front steps forward and ends in a gable over the roof
    m.box([4, H + .5 - foot, .7], [0, (H + .5 + foot) / 2, f + .25], WHITE);
    for (let y = foot + .12, i = 0; y < H + .4; y += .2, i++) m.box([4.05, .035, .75], [0, y, f + .25], i % 2 ? SHADE : '#e6e5de');
    for (const s of [-1, 1]) m.box([.34, H + .5 - foot, .16], [s * 1.88, (H + .5 + foot) / 2, f + .6], TRIM);
    m.gable(4.5, 1.75, 3.4, [0, H + .5, f - 1.1], WHITE);
    for (const s of [-1, 1]) { m.box([3.05, .16, 4.1], [s * 1.22, H + 1.42, f - 1], ROOF, [0, 0, -s * .66]); m.box([3.05, .24, .16], [s * 1.22, H + 1.32, f + 1.06], TRIM, [0, 0, -s * .66]); }
    m.box([4.7, .2, .5], [0, H + .46, f + .62], TRIM);
    const bay = m.face([0, 0, f + .6]);
    bay.sash(0, 5.4, 1.5, 2.1, { cols: 3, frame: TRIM, trim: TRIM, head: 'keystone' });
    bay.sash(0, H + 1.1, .62, .7, { cols: 2, rows: 2, frame: TRIM, trim: TRIM });

    // porch: broad steps, four posts and a balcony with turned balusters
    const deck = foot + .02, out = f + .6;
    m.wall([4.2, deck, 2], [0, deck / 2, out + 1], STONE);
    for (let i = 0; i < 4; i++) m.box([3 - i * .02, deck * (4 - i) / 5, .36], [0, deck * (4 - i) / 10, out + 2.18 + i * .34], '#8b897f');
    for (const x of [-1.85, -.95, .95, 1.85]) { m.box([.24, 2.7, .24], [x, deck + 1.35, out + 1.75], TRIM); m.box([.34, .14, .34], [x, deck + .1, out + 1.75], TRIM); m.box([.34, .14, .34], [x, deck + 2.62, out + 1.75], TRIM); }
    m.box([4.4, .34, 2.2], [0, deck + 2.86, out + 1], TRIM);
    m.balustrade([-2.05, out + 1.95], [2.05, out + 1.95], deck + 3.03, TRIM, .95);
    for (const s of [-1, 1]) m.balustrade([s * 2.05, out + .1], [s * 2.05, out + 1.95], deck + 3.03, TRIM, .95);
    const entry = m.face([0, deck, out]);
    entry.door(0, 1.24, 2.2, { paint: '#3d4a42', trim: TRIM, steps: 0, pediment: false });
    for (const s of [-1, 1]) entry.sash(s * 1.35, 1.4, .5, 1.6, { cols: 1, rows: 3, frame: TRIM, trim: 'none' });

    // the lower kitchen wing on the west side
    m.wall([4.6, foot, 6], [-W / 2 - 2.1, foot / 2, -.6], STONE); m.box([4.4, 3.1, 5.8], [-W / 2 - 2.1, foot + 1.55, -.6], WHITE);
    for (let y = foot + .12, i = 0; y < 3.6; y += .2, i++) m.box([4.45, .035, 5.85], [-W / 2 - 2.1, y, -.6], i % 2 ? SHADE : '#e6e5de');
    m.box([4.9, .2, 6.3], [-W / 2 - 2.1, 3.9, -.6], TRIM); m.roof(4.4, 5.8, 1.3, [-W / 2 - 2.1, 4, -.6], ROOF, 1.9, .3);
    const wing = m.face([-W / 2 - 2.1, 0, 2.3]);
    for (const x of [-1.1, 1.1]) wing.sash(x, 2.3, 1, 1.6, { cols: 2, frame: TRIM, trim: TRIM });
    for (const x of [-3.4, 3.4]) m.chimney([x, H + 1.9, -.4], 2.3, '#cfcdc4', .9, .9, 2);
    // downpipes
    for (const s of [-1, 1]) m.box([.1, H - .4, .1], [s * (W / 2 - .5), H / 2, f + .1], '#c9c8c1');
    return m.done(1.9);
}
