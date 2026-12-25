/* A house of the royal post: stables round a yard, a wide gate for the coaches, a board with a horn. In metres, front to +z. */
import { BoxGeometry, CylinderGeometry, TorusGeometry } from 'three';
import { Building } from '../Building';
import { mason } from '../mason';

const WALL = '#c8b998', STONE = '#b0a184', TILE = '#7a4a36', OAK = '#54412f', PAINT = '#5d6c58';

function build() {
    const m = mason(1791), W = 16, D = 8, H = 6.6;
    // the house, and the wing with the gate
    m.box([W, H, D], [0, H / 2, 0], WALL); m.box([W + .1, .8, D + .1], [0, .4, 0], STONE); m.box([W + .24, .2, D + .24], [0, 3.35, 0], STONE);
    m.quoins(W, D, .8, H - .2, [0, 0], STONE);
    m.cornice(W, D, H, [0, 0], STONE, false);
    m.roof(W, D, 4.4, [0, H, 0], TILE, 2.6);
    m.chimney([-6.4, H + 1.4, -1.2], 4.2, '#8d6a55'); m.chimney([5.9, H + 1.4, -1.2], 4.2, '#8d6a55');
    const f = m.face([0, 0, D / 2]);
    // the gate: a dark way through with a round head, oak leaves folded back
    const gx = 4.6, gw = 3.6, spring = 2.9;
    f.bar(gw, spring, .06, gx, spring / 2, .03, '#1b1714'); f.put(new CylinderGeometry(gw / 2, gw / 2, .06, 28, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), '#1b1714', gx, spring, .03);
    f.put(new TorusGeometry(gw / 2 + .14, .17, 6, 26, Math.PI), STONE, gx, spring, .06);
    for (const s of [-1, 1]) { f.bar(.34, spring, .2, gx + s * (gw / 2 + .16), spring / 2, .08, STONE); for (let i = 0; i < 4; i++) f.bar(.4, .1, .24, gx + s * (gw / 2 + .16), .5 + i * .7, .1, '#9c8d70'); f.bar(1.7, 3, .1, gx + s * (gw / 2 + 1.12), 1.55, .16, PAINT); for (const y of [.6, 1.5, 2.5]) f.bar(1.7, .12, .06, gx + s * (gw / 2 + 1.12), y, .23, '#495644'); }
    f.bar(.5, .56, .3, gx, spring + gw / 2 + .16, .12, STONE);
    f.door(-1.3, 1.15, 2.25, { paint: '#6a3f2f', trim: STONE, arched: false, pediment: false, steps: 2 });
    for (const x of [-6.2, -3.9]) f.sash(x, 2, 1.1, 1.75, { cols: 2, rows: 4, shutters: PAINT, trim: STONE });
    for (const x of [-6.2, -3.7, -1.2, 1.4, 4.4, 6.7]) f.sash(x, 4.9, 1.05, 1.6, { cols: 2, rows: 4, shutters: PAINT, trim: STONE });
    // dormers in the tiles
    for (const x of [-4.4, 0, 4.4]) { m.box([1.3, 1.5, 1.6], [x, H + 1.35, D / 2 - .9], WALL); m.gable(1.9, .8, 2, [x, H + 2.1, D / 2 - 1], TILE); const d = m.face([x, H + 1.35, D / 2 - .1]); d.sash(0, 0, .7, .95, { cols: 2, rows: 2, trim: 'none' }); }
    // the board over the street, with the horn of the post
    m.box([.12, .12, 2], [1.6, 4.05, D / 2 + 1], OAK); m.box([.08, .9, 1.35], [1.6, 3.5, D / 2 + 1.15], '#d8cba6'); for (const y of [3.04, 3.96]) m.box([.12, .07, 1.45], [1.6, y, D / 2 + 1.15], OAK);
    for (const s of [-1, 1]) m.add(new TorusGeometry(.2, .045, 7, 20, 4.5), '#9a6a2c', [1.6 + s * .05, 3.5, D / 2 + 1.15], [0, Math.PI / 2, .4]);
    // a bench, a trough and rings for the halters
    m.box([2.2, .1, .42], [-5, .5, D / 2 + .5], OAK); for (const x of [-5.9, -4.1]) m.box([.1, .5, .4], [x, .25, D / 2 + .5], OAK);
    m.box([2.1, .62, .72], [7.4, .32, D / 2 + .7], '#9a9180'); m.box([1.85, .04, .5], [7.4, .58, D / 2 + .7], '#3e4f52');
    for (const x of [-2.9, .3]) m.add(new TorusGeometry(.09, .016, 6, 14), '#3a3733', [x, 1.5, D / 2 + .1]);
    m.add(new BoxGeometry(5, 3.6, 6), '#b9aa8a', [-10.4, 1.8, -1]); m.roof(5, 6, 2.4, [-10.4, 3.6, -1], TILE, 0, .3);
    const s = m.face([-10.4, 0, 2]); s.bar(2.2, 2.5, .08, 0, 1.25, .04, '#5a4632'); s.bar(.05, 2.5, .1, 0, 1.25, .06, '#3b2e22'); for (const y of [.5, 1.9]) s.bar(2.2, .12, .06, 0, y, .1, '#4a3a2a');
    return m.done();
}
export const Posthouse = ({ lit = .7 }: { lit?: number }) => <Building build={build} lit={lit} day={.1} clean />;
