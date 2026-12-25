/* McConkey's ferry inn on the Pennsylvania side: fieldstone, two storeys, two chimneys, a porch towards the river. In metres, front to +z. */
import { Building } from '../Building';
import { mason } from '../mason';

const STONES = '#8d8474', WHITE = '#d8d0bd', SHINGLE = '#5a5148', SNOW = '#dfe7ee';
function build() {
    const m = mason(1776), W = 13.4, D = 7.4, H = 5.9;
    m.wall([W, H, D], [0, H / 2, 0], STONES); m.quoins(W, D, .2, H - .2, [0, 0], '#a0967f');
    m.gable(D, 3.4, .5, [W / 2 - .25, H, 0], STONES, Math.PI / 2, true); m.gable(D, 3.4, .5, [-W / 2 + .25, H, 0], STONES, Math.PI / 2, true);
    m.roof(W, D, 3.6, [0, H, 0], SHINGLE, 0, .35); m.roof(W - .3, D - .5, 3.62, [0, H + .06, 0], SNOW, 0, .1);
    m.chimney([-W / 2 + .7, H + 1.8, 0], 3.1, STONES, .95, 1.7, 0); m.chimney([W / 2 - .7, H + 1.8, 0], 3.1, STONES, .95, 1.7, 0);
    const f = m.face([0, 0, D / 2]);
    f.door(0, 1.15, 2.1, { paint: '#4d3a2c', trim: WHITE, arched: false, pediment: false, steps: 2 });
    for (const x of [-4.8, -2.5, 2.5, 4.8]) f.sash(x, 1.9, 1, 1.5, { cols: 3, rows: 4, shutters: '#41504a', trim: WHITE });
    for (const x of [-4.8, -2.4, 0, 2.4, 4.8]) f.sash(x, 4.5, .95, 1.3, { cols: 3, rows: 4, trim: WHITE });
    // the porch
    m.box([W - 1, .16, 2.4], [0, .3, D / 2 + 1.2], '#6a5a47'); for (const x of [-6, -3.1, 3.1, 6]) m.box([.16, 2.5, .16], [x, 1.6, D / 2 + 2.2], WHITE);
    m.box([W - .6, .12, 2.7], [0, 2.95, D / 2 + 1.25], SHINGLE, [.16, 0, 0]); m.box([W - .8, .1, 2.6], [0, 3.04, D / 2 + 1.24], SNOW, [.16, 0, 0]);
    // a sign with a boat on it, and firewood
    m.box([.12, 3.4, .12], [8.2, 1.7, D / 2 + 2.4], '#4a3a2b'); m.box([1.3, .85, .07], [8.95, 2.9, D / 2 + 2.4], '#c9b98f'); m.box([1.36, .08, .1], [8.95, 3.36, D / 2 + 2.4], '#4a3a2b'); m.box([.7, .12, .1], [8.95, 2.75, D / 2 + 2.42], '#33424e'); m.box([.05, .45, .1], [8.95, 3, D / 2 + 2.42], '#33424e');
    for (let i = 0; i < 16; i++) m.box([.24, .22, 1.1], [-8.3 + (i % 6) * .27 + Math.floor(i / 6) * .13, .12 + Math.floor(i / 6) * .23, D / 2 - .6], ['#6b5038', '#7d6147', '#5b442f'][i % 3], [0, .02 * (i % 3), 0]);
    const s = m.face([W / 2, 0, 0], Math.PI / 2); s.sash(0, 4.4, .9, 1.2, { cols: 2, rows: 3, trim: WHITE });
    return m.done();
}
export const FerryHouse = () => <Building build={build} lit={.75} day={0} />;
