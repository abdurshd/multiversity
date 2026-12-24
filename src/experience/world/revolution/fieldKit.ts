/* The farm at Marengo and what a lost battle leaves in the grass. In metres, fronts towards +z. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, wheel, type Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';

export const FIELD_METRE = 1.8;
const TILES = ['#a9603f', '#9a5438', '#b46c48', '#8d4c34'], PLASTER = '#d6b98a', TRIM = '#c9b595', SHUT = '#5d7159';

/** A Piedmontese farm: a plastered house of two floors under round tiles, a barn with open arches, a walled yard. */
export function buildCascina(): Built {
    const m = mason(18), front = m.face([0, 0, 3]);
    m.box([10, 6.4, 6], [0, 3.2, 0], PLASTER); front.bar(10.1, .7, .1, 0, .35, .03, '#9c8a70');
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) front.bar(.34 + i % 2 * .16, .5, .08, s * (4.82 - i % 2 * .08), .95 + i * .62, .03, TRIM);
    for (const x of [-3.5, -1.55, 1.75, 3.7]) for (const y of [1.95, 4.75]) {
        front.sash(x, y, .9, y < 3 ? 1.35 : 1.5, { cols: 2, rows: 3, trim: TRIM }); front.bar(1.25, .1, .22, x, y - .82, .1, TRIM);
        for (const s of [-1, 1]) { front.bar(.44, 1.55, .05, x + s * .72, y, .07, SHUT); for (let k = 0; k < 6; k++) front.bar(.36, .05, .07, x + s * .72, y - .6 + k * .24, .08, '#4c5f4a'); }
    }
    front.door(.1, 1.3, 2.4, { paint: '#5b4431', trim: TRIM, pediment: false, arched: true, steps: 2 });
    for (const s of [-1, 1]) { const side = m.face([s * 5, 0, 0], s * Math.PI / 2); for (const x of [-1.5, 1.5]) side.sash(x, 4.75, .8, 1.3, { cols: 2, rows: 3, trim: TRIM }); }
    // the roof: courses of round tiles on two slopes, a ridge, deep eaves on rafters
    const roof = (cx: number, cz: number, wide: number, deep: number, base: number, up: number) => {
        const run = deep / 2 + .55, lean = Math.atan2(up, run), rows = 7;
        for (const s of [-1, 1]) for (let r = 0; r < rows; r++) {
            const u = (r + .5) / rows, z = cz + s * run * (1 - u), y = base + up * u - .1;
            m.box([wide + 1, .07, run / rows / Math.cos(lean) + .05], [cx, y, z], TILES[r % 4], [s * lean, 0, 0]);
            for (let i = 0; i < Math.round((wide + 1) / .32); i++) m.add(new CylinderGeometry(.085, .1, run / rows / Math.cos(lean) + .1, 6, 1, false, -Math.PI / 2, Math.PI), TILES[(i * 5 + r * 3) % 4], [cx - (wide + 1) / 2 + .16 + i * .32, y + .035, z], [s * (lean - Math.PI / 2) + (s < 0 ? Math.PI : 0), 0, 0]);
        }
        m.add(pipe(.13, wide + 1.05, .13, 8), TILES[2], [cx, base + up + .02, cz], [0, 0, Math.PI / 2]);
        for (let i = 0; i < Math.round(wide / .7); i++) for (const s of [-1, 1]) m.box([.1, .14, .7], [cx - wide / 2 + .35 + i * .7, base - .06, cz + s * (deep / 2 + .3)], '#6a4f38', [s * lean, 0, 0]);
    };
    m.gable(6, 1.75, 10, [0, 6.4, 0], PLASTER, Math.PI / 2); roof(0, 0, 10, 6, 6.35, 1.85);
    m.chimney([-3, 7, -.8], 1.8, '#a5623f', .65, .75, 1); m.chimney([3.2, 7, .9], 1.7, '#a5623f', .6, .7, 1);
    // the barn: brick piers and arches, hay behind them
    const barn = m.face([8.6, 0, 2.2]);
    m.wall([7.2, 5, .35], [8.6, 2.5, -2.6], '#a8714e'); m.wall([.35, 5, 4.8], [12.1, 2.5, -.2], '#a8714e');
    for (let i = 0; i < 4; i++) m.wall([.55, 3.3, .6], [5.3 + i * 2.2, 1.65, 2.1], '#a8714e');
    for (let i = 0; i < 3; i++) { const arch = new Shape(); arch.moveTo(-1.1, 0); arch.lineTo(-1.1, 1.7); arch.lineTo(1.1, 1.7); arch.lineTo(1.1, 0); arch.lineTo(.84, 0); arch.absarc(0, 0, .84, 0, Math.PI, false); arch.lineTo(-1.1, 0); m.walls(new ExtrudeGeometry(arch, { depth: .5, bevelEnabled: false }), '#a8714e', [6.4 + i * 2.2, 3.3, 1.85]); for (let k = 0; k < 7; k++) m.add(new SphereGeometry(.8, 8, 6), ['#c9a557', '#b8944a'][k % 2], [6 + i * 2.2 + k % 3 * .4, .4 + k % 4 * .5, -1.2 + k % 2 * .5], [k, k, 0], [1.1, .7, 1]); }
    barn.bar(7.2, .2, .7, 0, 5.02, -.05, TRIM); roof(8.6, -.2, 7.2, 4.8, 5.05, 1.3);
    // a wall round the yard with its gate, a well, a pergola of vines, firewood
    for (const [x, z, w, d] of [[-6.6, 6.4, .4, 7], [-4.6, 9.8, 4.4, .4], [2.6, 9.8, 4, .4]] as const) { m.wall([w, 1.5, d], [x, .75, z], '#b9a27c'); m.box([w + .16, .1, d + .16], [x, 1.54, z], TILES[1]); }
    for (const x of [-2.2, .4]) { m.wall([.6, 2.5, .6], [x, 1.25, 9.8], '#b9a27c'); m.box([.8, .14, .8], [x, 2.55, 9.8], TRIM); m.add(new SphereGeometry(.24, 12, 9), TRIM, [x, 2.84, 9.8]); }
    m.add(new CylinderGeometry(.75, .8, .85, 18, 1, true), '#a89a82', [3.6, .43, 6.2]); m.add(new CylinderGeometry(.74, .74, .02, 18), '#22303a', [3.6, .5, 6.2]); m.add(new TorusGeometry(.76, .09, 7, 22), TRIM, [3.6, .86, 6.2], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) m.box([.1, 1.9, .1], [3.6 + s * .8, 1.7, 6.2], '#6a4f38'); m.add(pipe(.08, 1.8, .08, 8), '#7a5c3c', [3.6, 2.4, 6.2], [0, 0, Math.PI / 2]); m.add(pipe(.012, 1.1, .012, 5), '#8f7a58', [3.6, 1.85, 6.2]); m.add(new CylinderGeometry(.16, .13, .26, 12), '#7a5c3c', [3.6, 1.25, 6.2]);
    for (const x of [-3.9, -1.5]) for (const z of [3.6, 5.6]) m.box([.12, 2.4, .12], [x, 1.2, z], '#6a4f38'); for (let i = 0; i < 6; i++) m.box([.07, .07, 2.6], [-4.1 + i * .56, 2.43, 4.6], '#6a4f38');
    for (let i = 0; i < 44; i++) m.add(new SphereGeometry(.24, 7, 5), ['#5e7437', '#738a42', '#4e642f'][i % 3], [-4.2 + i * .618 % 3, 2.5 + i % 3 * .1, 3.5 + i * .37 % 2.3], [i, i, 0], [1.2, .45, 1]);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) m.add(pipe(.1, .8, .09, 7), i % 2 ? '#7a5c3c' : '#957650', [-5.8 + i * .2 + r * .1, .1 + r * .17, 3.6], [Math.PI / 2, 0, 0]);
    return m.done(FIELD_METRE);
}

const musket = (x: number, z: number, turn: number): BufferGeometry[] => { const at = (d: number, y = .05): Triple => [x + Math.sin(turn) * d, y, z + Math.cos(turn) * d]; return [piece(new BoxGeometry(.05, .07, .95), '#6a4630', at(-.25), [0, turn, 0]), piece(pipe(.014, 1.1, .012, 7), '#7e8486', at(.3, .085), [Math.PI / 2, 0, -turn]), piece(new BoxGeometry(.012, .02, .38), '#c3cacc', at(1, .08), [0, turn, 0])]; };

/** The slope an hour after: trodden earth, muskets, drums, hats, a gun off its wheel, a broken wagon. */
export function buildAftermath() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 26; i++) { const x = Math.sin(i * 4.7) * 9 + Math.sin(i * 1.3) * 2, z = Math.cos(i * 3.1) * 7; out.push(...musket(x, z, i * 1.7)); }
    for (let i = 0; i < 9; i++) { const x = Math.sin(i * 2.9 + 1) * 8, z = Math.cos(i * 2.3) * 6.6; out.push(piece(new SphereGeometry(1, 14, 7), '#5a4530', [x, -.02, z], [0, 0, 0], [1 + i % 3 * .4, .07, .8 + i % 2 * .4]), piece(new TorusGeometry(.9 + i % 3 * .36, .16, 6, 18), '#6d5539', [x, .02, z], [Math.PI / 2, 0, 0], [1, .85, 1])); }
    for (let i = 0; i < 12; i++) { const x = Math.sin(i * 1.9 + .4) * 8.4, z = Math.cos(i * 4.3 + 1) * 6.4; out.push(piece(new CylinderGeometry(.13, .12, .13, 14), '#1f2126', [x, .09, z], [.4, i, .3]), piece(new BoxGeometry(.52, .03, .13), '#1f2126', [x, .06, z], [.1, i, .2]), piece(new SphereGeometry(.035, 8, 6), i % 2 ? '#a43735' : '#e9ddc5', [x + .1, .13, z + .08])); }
    for (const [x, z, t] of [[-3.4, 2.2, .3], [4.6, -1.4, 1.2], [6.6, 3.8, 0]] as const) out.push(piece(new CylinderGeometry(.24, .24, .34, 20), '#2f4274', [x, .24, z], [Math.PI / 2, t, 0]), ...[-.17, .17].map(d => piece(new TorusGeometry(.245, .022, 6, 20), '#a43735', [x + Math.sin(t) * d, .24, z + Math.cos(t) * d], [0, t, 0])), piece(new CylinderGeometry(.23, .23, .345, 20), '#e9ddc5', [x, .24, z], [Math.PI / 2, t, 0]));
    // the gun has lost a wheel; the ammunition wagon lies on its side
    out.push(...wheel(.7, 12, '#5d6a52').map(p => p.rotateZ(.25).translate(-1.2, .68, -2.6)), ...wheel(.7, 12, '#5d6a52').map(p => p.rotateZ(Math.PI / 2 - .06).translate(1.1, .1, -1.6)), piece(new BoxGeometry(.4, .24, 2.6), '#5d6a52', [-.5, .5, -3.2], [.18, .1, .22]), piece(pipe(.13, 1.8, .1, 16), '#a8854c', [-.42, .82, -2.1], [Math.PI / 2 + .12, 0, -.1]), piece(pipe(.05, 1.5, .05, 8), '#33332f', [-.55, .55, -2.5], [0, 0, Math.PI / 2 - .3]));
    out.push(piece(new BoxGeometry(1.1, 1, 2.3), '#6b543a', [-6.4, .56, -3], [0, .5, 1.3]), ...wheel(.62, 12, '#6f5439').map(p => p.rotateZ(1.2).rotateY(.5).translate(-6.9, 1.05, -2.3)), ...wheel(.62, 12, '#6f5439').map(p => p.rotateZ(1.2).rotateY(.5).translate(-6.2, 1.1, -3.7)));
    for (let i = 0; i < 9; i++) out.push(piece(new SphereGeometry(.075, 9, 7), '#26282b', [-5.4 + i % 4 * .3, .07, -1.6 - i % 3 * .3]));
    out.push(piece(pipe(.03, 2.6, .03, 8), '#7a5c3c', [2.4, .12, 1.2], [Math.PI / 2 - .04, 0, .8]), piece(new BoxGeometry(1.2, .02, .9), '#e9ddc5', [3.3, .07, .4], [.03, .7, 0]), piece(new BoxGeometry(.42, .022, .92), '#233f7e', [2.99, .07, .14], [.03, .7, 0]), piece(new BoxGeometry(.42, .022, .92), '#a43735', [3.62, .07, .66], [.03, .7, 0]));
    return join(out);
}
