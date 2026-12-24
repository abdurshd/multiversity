/* The capital's parliament, its free clinic and the things on its square, in metres. */
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { pediment } from '../europe/palaces';
import { mason } from '../mason';
import { box } from './fit';

const PALE = '#e4ddcc', WALL = '#cfc6b2', WARM = '#d9d1be', COPPER = '#7fa596', GOLD = '#c9a24a';

/** Fronts to +z. The columns stand at z = 2.5, the steps reach out to z = 6.5. */
export function buildParliament() {
    const m = mason(77), up = 1.4, wide = 17.5;
    for (let i = 0; i < 9; i++) m.box([25 - i * .5, up / 9 * (i + 1), .42], [0, up / 18 * (i + 1), 6.4 - i * .4], i % 2 ? PALE : WARM);
    m.box([25, up, 4], [0, up / 2, 1.4], WARM); m.box([wide * 2 + 2, up, 12], [0, up / 2, -5.6], WARM);
    for (const s of [-1, 1]) { m.box([1.5, up + .5, 4.6], [s * 13.1, (up + .5) / 2, 4.6], PALE); m.urn([s * 13.1, up + .5, 6], .95, PALE); }
    // long wings with two floors of tall windows
    m.wall([wide * 2, 10, 10], [0, up + 5, -5.8], WALL); m.cornice(wide * 2, 10, up + 10.3, [0, -5.8], PALE); m.box([wide * 2 + .3, .34, 10.3], [0, up + 4.9, -5.8], PALE); m.quoins(wide * 2, 10, up, up + 9.6, [0, -5.8], PALE);
    const front = m.face([0, up, -.8]);
    for (const s of [-1, 1]) for (const x of [9.4, 11.7, 14, 16.3]) { front.sash(s * x, 2.7, 1.2, 2.8, { cols: 3, rows: 5, head: 'keystone', trim: PALE, panelled: true }); front.sash(s * x, 7.4, 1.2, 2.7, { cols: 3, rows: 5, head: x > 11 && x < 16 ? 'pediment' : 'arch', trim: PALE }); front.bar(.5, 9.6, .16, s * (x + 1.15), 4.9, .06, PALE); }
    for (const x of [-5.4, -2.7, 2.7, 5.4]) { front.sash(x, 2.7, 1.3, 2.9, { cols: 3, rows: 5, head: 'arch', trim: PALE }); front.sash(x, 7.3, 1.2, 2.1, { cols: 3, rows: 4, trim: PALE }); }
    front.door(0, 2.3, 4, { paint: '#5a3a26', trim: PALE, steps: 0 }); front.sash(0, 7.3, 1.4, 2.1, { cols: 4, rows: 4, trim: PALE });
    m.balustrade([-wide, -.7], [-8.2, -.7], up + 10.3, PALE); m.balustrade([8.2, -.7], [wide, -.7], up + 10.3, PALE); for (const s of [-1, 1]) for (const x of [9, 13, 17]) m.urn([s * x, up + 11.4, -.7], .7, PALE);
    // the portico: eight columns, an entablature with a frieze, and a pediment
    for (const x of [-7, -5, -3, -1, 1, 3, 5, 7]) { m.column([x, up, 2.5], 8.4, .5, PALE, 'ionic'); m.column([x, up, -.3], 8.4, .42, PALE, 'ionic'); }
    m.box([15.8, .75, 4], [0, up + 8.8, .9], PALE); m.box([15.6, .75, 3.8], [0, up + 9.5, .9], WARM); for (let i = 0; i < 26; i++) m.box([.24, .5, .06], [-7.4 + i * .592, up + 9.5, 2.83], PALE);
    pediment(m, 16.2, 2.9, 4.4, [0, up + 9.9, .9], PALE);
    for (const [x, h] of [[-3.6, .8], [-2.4, 1.05], [-1.2, 1.35], [0, 1.6], [1.2, 1.35], [2.4, 1.05], [3.6, .8]]) { m.add(new SphereGeometry(.16, 10, 8), PALE, [x, up + 10.3 + h, 2.95]); m.add(new CylinderGeometry(.14, .26, h, 10), PALE, [x, up + 10.25 + h / 2, 2.95]); }
    // the drum and the dome
    m.box([12, 3, 9.4], [0, up + 11.6, -6.6], WALL); m.cornice(12, 9.4, up + 13.3, [0, -6.6], PALE, false);
    const y = up + 13.2, z = -6.6, ring = (r: number, h: number, at: number, tone: string) => m.add(new CylinderGeometry(r, r, h, 48), tone, [0, at, z]);
    ring(5.1, .5, y + .25, PALE); ring(3.95, 4.4, y + 2.6, WALL); ring(5, .5, y + 4.95, PALE); ring(4.6, .5, y + 5.4, WARM);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); m.column([s * 4.62, y + .5, z + c * 4.62], 4.2, .24, PALE, 'doric', a); const b = a + Math.PI / 16; m.face([Math.sin(b) * 3.95, y + 2.5, z + Math.cos(b) * 3.95], b).sash(0, 0, .8, 2.3, { cols: 2, rows: 4, head: 'arch', trim: PALE }); }
    m.add(new LatheGeometry(Array.from({ length: 22 }, (_, i) => { const t = i / 21 * Math.PI / 2; return new Vector2(Math.cos(t) * 4.3 + .02, Math.sin(t) * 5.4); }), 64), COPPER, [0, y + 5.6, z]);
    for (let i = 0; i < 16; i++) m.add(new TorusGeometry(4.34, .09, 6, 26, Math.PI / 2 * .93), '#8fb5a6', [0, y + 5.6, z], [0, i / 16 * Math.PI * 2, 0], [1, 1.256, 1]);
    ring(.95, .35, y + 11, PALE); for (let i = 0; i < 8; i++) m.add(new CylinderGeometry(.08, .1, 1.3, 8), PALE, [Math.sin(i * .785) * .75, y + 11.8, z + Math.cos(i * .785) * .75]); ring(.95, .2, y + 12.5, PALE); m.add(new SphereGeometry(.85, 20, 10, 0, 6.3, 0, 1.57), GOLD, [0, y + 12.6, z]); m.add(new CylinderGeometry(.04, .07, 2.4, 8), GOLD, [0, y + 14.4, z]); m.add(new SphereGeometry(.17, 12, 8), GOLD, [0, y + 13.7, z]);
    // pavilions at both ends
    for (const s of [-1, 1]) {
        const x = s * (wide + 2.4); m.box([6, up, 13], [x, up / 2, -5.4], WARM); m.wall([5.6, 11.2, 12.4], [x, up + 5.6, -5.4], WALL); m.cornice(5.6, 12.4, up + 11.5, [x, -5.4], PALE); m.quoins(5.6, 12.4, up, up + 10.8, [x, -5.4], PALE); m.roof(5.6, 12.4, 2.6, [x, up + 11.5, -5.4], '#7a8f88', 2);
        const f = m.face([x, up, .8]); f.sash(0, 2.9, 1.7, 3, { cols: 4, rows: 5, head: 'pediment', trim: PALE, panelled: true }); f.sash(0, 7.6, 1.6, 2.7, { cols: 4, rows: 5, head: 'arch', trim: PALE });
    }
    return m.done(3);
}

/** A booth where a machine sees patients: a white shell with rounded corners, timber inside, a glass front, a bench and a planter. Opens to +z. */
export function buildClinic() {
    const out: BufferGeometry[] = [piece(box(3.2, .14, 2.7, .06), '#b9bfbd', [0, .07, .1]), piece(box(3.1, .2, 2.5, .1), '#f4f6f4', [0, 2.62, 0]), piece(box(.16, 2.5, 2.3, .07), '#f4f6f4', [-1.46, 1.36, 0]), piece(box(3.0, 2.5, .14, .06), '#f4f6f4', [0, 1.36, -1.1])];
    for (let i = 0; i < 22; i++) out.push(piece(new BoxGeometry(.09, 2.36, .03), i % 3 ? '#b98f5c' : '#a97f4c', [-1.32 + i * .126, 1.34, -1.01])); for (let i = 0; i < 13; i++) out.push(piece(new BoxGeometry(2.9, .035, .06), '#b98f5c', [0, 2.5, -.95 + i * .165]));
    for (const x of [-1.38, -.5, 1.42]) out.push(piece(box(.05, 2.38, .05), '#5d6a6c', [x, 1.33, 1.02])); out.push(piece(box(2.86, .06, .06), '#5d6a6c', [0, 2.48, 1.02]), piece(box(3.3, .06, .5, .03), '#3f9b78', [0, 2.6, 1.4]));
    // the examining chair, a scanning ring on an arm, a desk and its screen
    out.push(piece(box(.6, .14, .62, .06), '#3f8f86', [.5, .56, -.2]), piece(box(.58, .8, .13, .06), '#3f8f86', [.5, 1.0, -.55], [-.25, 0, 0]), piece(box(.5, .1, .5, .05), '#3f8f86', [.5, .42, .28], [.7, 0, 0]), piece(pipe(.09, .4, .2, 20), '#c8cfcf', [.5, .32, -.2]));
    out.push(piece(new TorusGeometry(.42, .05, 10, 40), '#eef2f0', [.5, 1.55, -.3], [1.15, 0, 0]), piece(pipe(.03, .9, .03, 10), '#c8cfcf', [.95, 1.95, -.62], [0, 0, .5]), piece(box(1, .05, .5), '#eef2f0', [-.86, .86, -.6]), piece(box(.05, .76, .46), '#eef2f0', [-.4, .5, -.6]), piece(box(.62, .42, .04, .015), '#1d2529', [-.9, 1.3, -.78]));
    out.push(piece(box(1.5, .5, .42, .05), '#d9dcd6', [2.5, .25, .5]), piece(box(1.4, .06, .34), '#4a3626', [2.5, .5, .5])); for (let i = 0; i < 16; i++) out.push(piece(new SphereGeometry(.12 + i % 4 * .03, 8, 6), ['#4f7a3a', '#6b9a44', '#3c6433'][i % 3], [1.88 + i * .083, .62 + i % 3 * .05, .5 + (i % 2 ? .07 : -.07)]));
    return join(out);
}
/** A park bench: slats on cast ends. */
export function buildBench() {
    const out: BufferGeometry[] = []; for (let i = 0; i < 4; i++) out.push(piece(box(1.8, .035, .095, .01), '#8f6a42', [0, .45, -.16 + i * .115])); for (let i = 0; i < 3; i++) out.push(piece(box(1.8, .095, .03, .01), '#8f6a42', [0, .58 + i * .12, -.25 - i * .03], [-.2, 0, 0]));
    for (const s of [-.78, 0, .78]) out.push(piece(box(.05, .45, .06), '#30383c', [s, .22, .14]), piece(box(.05, .45, .06), '#30383c', [s, .22, -.2]), piece(box(.05, .05, .42), '#30383c', [s, .42, -.02]), piece(box(.05, .5, .05), '#30383c', [s, .66, -.29], [-.2, 0, 0])); for (const s of [-.78, .78]) out.push(piece(box(.05, .03, .4, .012), '#30383c', [s, .66, 0]));
    return join(out);
}
/** A small dome tent with its poles and a half-open door; its cloth takes the colour of each copy. */
export function buildCampTent() {
    const out: BufferGeometry[] = [piece(new SphereGeometry(1, 20, 10, 0, 6.3, 0, 1.57), '#ffffff', [0, 0, 0], [0, 0, 0], [1.05, 1.15, 1.25])];
    for (const a of [.78, -.78]) out.push(piece(new TorusGeometry(1.13, .02, 6, 30, Math.PI), '#59646a', [0, 0, 0], [0, a, 0], [1.02, 1.03, 1]));
    out.push(piece(new SphereGeometry(1.0, 14, 8, 0, 6.3, 0, 1.57), '#2a2f33', [0, 0, .36], [0, 0, 0], [.45, .8, 1.0]), piece(box(.7, .1, .3, .05), '#d8d8d8', [.5, .06, 1.55]), piece(box(.3, .34, .22, .06), '#b8b8b8', [-.6, .17, 1.45]));
    return join(out);
}
