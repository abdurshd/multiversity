/* Launch vehicles, modelled in metres with the engine plane at y = 0. */
import { BoxGeometry, CylinderGeometry, LatheGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';

const turned = (points: [number, number][], sides = 32) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
/** The curve of a nose from its shoulder to its tip. */
const nose = (radius: number, from: number, high: number): [number, number][] =>
    Array.from({ length: 12 }, (_, i) => { const t = i / 11; return [radius * Math.sqrt(1 - t * t) * (1 - t * .12) + (i === 11 ? 0 : .015), from + high * t]; });

/** A three-stage missile of the silo field: dark bands between the stages, a cable duct down its side, four nozzles in the skirt. */
export function buildMissile() {
    const r = .92, out: BufferGeometry[] = [], skin = '#5e6a58', dark = '#23282a', pale = '#d9ddd6';
    out.push(piece(turned([[.7, .35], [r + .05, .3], [r + .05, 1.15], [r, 1.2]]), dark));
    for (const [from, to, w, colour] of [[1.2, 6.3, r, skin], [6.9, 11.1, r * .93, skin], [11.6, 14.1, r * .8, pale]] as const) out.push(piece(turned([[w, from], [w, to]]), colour));
    // open lattice between the first stages, a cone where the body narrows
    for (const [from, to, a, c] of [[6.3, 6.9, r, r * .93], [11.1, 11.6, r * .93, r * .8]] as const) out.push(piece(turned([[a + .02, from - .04], [a + .02, from + .1], [c + .02, to - .1], [c + .02, to + .04]]), dark));
    for (const y of [2.6, 4.4, 8.2, 9.6, 12.8]) out.push(piece(new TorusGeometry(y > 11 ? r * .8 : y > 6.9 ? r * .93 : r, .022, 5, 40), dark, [0, y, 0], [Math.PI / 2, 0, 0]));
    out.push(piece(turned(nose(r * .8, 14.1, 3.1)), dark), piece(pipe(.03, .5, .01, 8), '#c9ccc6', [0, 17.35, 0]));
    for (const a of [.5, .5 + Math.PI]) out.push(piece(new BoxGeometry(.13, 9.6, .1), '#454f45', [Math.sin(a) * r, 6.2, Math.cos(a) * r], [0, a, 0]));
    // a white band, the number of the silo as four bars and a red ring under the warhead
    out.push(piece(turned([[r + .012, 5.1], [r + .012, 5.5]]), '#e8e6da'), piece(turned([[r * .8 + .014, 13.6], [r * .8 + .014, 13.85]]), '#b5352a'));
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + i * .09; out.push(piece(new BoxGeometry(.05, .5, .02), '#e8e6da', [Math.sin(a) * (r + .012), 3.5, Math.cos(a) * (r + .012)], [0, a, 0])); }
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; out.push(piece(turned([[.13, .5], [.15, .32], [.27, 0], [.3, -.22], [.26, -.2], [.12, .3]], 18), '#7a6a58', [Math.sin(a) * .47, .1, Math.cos(a) * .47])); }
    return join(out);
}

/** The Federation's ship: a white two-stage launcher with four boosters, blue at the shoulders. */
export function buildShip() {
    const out: BufferGeometry[] = [], white = '#eef1f2', steel = '#8d979d', dark = '#20262b', blue = '#2c639c';
    const body = (r: number, from: number, to: number, x = 0, z = 0) => out.push(piece(turned([[r, from], [r, to]]), white, [x, 0, z]));
    body(2, 1, 24); body(1.9, 26, 39);
    out.push(piece(turned([[2.04, 23.8], [2.04, 24.2], [1.94, 25.8], [1.94, 26.2]]), dark));
    for (const y of [4, 11, 18, 31, 36]) out.push(piece(new TorusGeometry(y > 25 ? 1.9 : 2, .05, 5, 44), steel, [0, y, 0], [Math.PI / 2, 0, 0]));
    // fairing with its split line
    out.push(piece(turned([[1.94, 39], [2.35, 40.2], [2.35, 45]]), white), piece(turned(nose(2.35, 45, 6)), white), piece(turned([[2.37, 40.6], [2.37, 41.3]]), blue));
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.07, 8.6, .07), steel, [s * 2.35, 42.6, 0]));
    for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2, x = Math.sin(a) * 3.2, z = Math.cos(a) * 3.2;
        body(1.12, .8, 15.5, x, z);
        out.push(piece(turned(nose(1.12, 15.5, 3.4)), blue, [x, 0, z]), piece(turned([[1.14, 12.6], [1.14, 13.1]]), blue, [x, 0, z]), piece(turned([[.8, .8], [1.16, .8], [1.16, 2]]), dark, [x, 0, z]));
        for (const y of [3, 13.6]) out.push(piece(new CylinderGeometry(.09, .09, 1.2, 6), steel, [Math.sin(a) * 2.1, y, Math.cos(a) * 2.1], [0, a, Math.PI / 2]));
        out.push(piece(turned([[.3, 1], [.36, .6], [.62, -.4], [.56, -.4], [.28, .6]], 20), '#6f6458', [x, 0, z]));
        const b = i * Math.PI / 2; out.push(piece(turned([[.3, 1.1], [.36, .7], [.66, -.5], [.6, -.5], [.28, .7]], 20), '#6f6458', [Math.sin(b) * .95, 0, Math.cos(b) * .95]));
        // tail fins between the boosters
        out.push(piece(new BoxGeometry(.12, 3.4, 1.9), dark, [Math.sin(b) * 2.7, 2.6, Math.cos(b) * 2.7], [0, b, 0]));
    }
    // an orbiting ring painted round the second stage
    out.push(piece(turned([[1.92, 28.6], [1.92, 30]]), blue), piece(new BoxGeometry(.12, 21, .16), steel, [0, 13, 2.03]));
    return join(out);
}
