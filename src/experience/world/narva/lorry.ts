/* A Soviet lorry of the sixties with a bonnet and a canvas cover, as they still carried everything in 1991. Metres, front to +z. */
import { BoxGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2], GLASS = '#27333b', DARK = '#1d2023', SNOW = '#e6edf3';
const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);

export const LORRY = { radius: .5, front: 1.92, rear: -2.5, tread: .92 };

/** One wheel with its steel rim, turning about x. */
export function buildLorryWheel() {
    const r = LORRY.radius, out: BufferGeometry[] = [piece(new TorusGeometry(r * .74, r * .27, 10, 26), '#17181a', [0, 0, 0], [0, Math.PI / 2, 0]), piece(pipe(r * .58, .18, r * .58, 18), '#a7aba6', [0, 0, 0], ACROSS), piece(pipe(r * .2, .3, r * .2, 12), '#6d726e', [0, 0, 0], ACROSS)];
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; for (const s of [-1, 1]) out.push(piece(new SphereGeometry(.028, 6, 5), '#4f5452', [s * .1, Math.sin(a) * r * .38, Math.cos(a) * r * .38])); }
    return join(out);
}

/** The hoops and the canvas over the load, and the snow that has settled on it. */
function cover(out: BufferGeometry[], canvas: string, open: boolean, snow: boolean) {
    const hood = (grow: number, from: number) => { const w = 1.16 + grow; return [[-w, from], [-w, 2.5], [-w * .93, 2.72], [-w * .6, 2.92 + grow], [0, 3 + grow], [w * .6, 2.92 + grow], [w * .93, 2.72], [w, 2.5], [w, from]].map(([x, y]) => new Vector2(x, y)); };
    const ring = new Shape([...hood(0, 1.62), ...hood(-.05, 1.62).reverse()]);
    out.push(piece(new ExtrudeGeometry(ring, { depth: 3.62, bevelEnabled: false }).translate(0, 0, -3.78), canvas));
    for (const z of [-3.6, -2.7, -1.8, -.9, -.24]) out.push(piece(new ExtrudeGeometry(new Shape([...hood(.022, 1.7), ...hood(-.02, 1.7).reverse()]), { depth: .06, bevelEnabled: false }).translate(0, 0, z), '#5c5b45'));
    out.push(piece(new ExtrudeGeometry(new Shape(hood(-.06, 1.62)), { depth: .03, bevelEnabled: false }).translate(0, 0, -.2), canvas));
    if (!open) { out.push(piece(new ExtrudeGeometry(new Shape(hood(-.05, 1.5)), { depth: .03, bevelEnabled: false }).translate(0, 0, -3.8), canvas)); for (const x of [-.7, 0, .7]) out.push(piece(box(.03, 1.3, .02), '#4c4b38', [x, 2.2, -3.82])); }
    if (snow) out.push(piece(new ExtrudeGeometry(new Shape([[-.98, 2.78], [-.62, 2.95], [0, 3.02], [.62, 2.95], [.98, 2.78], [.6, 3.06], [0, 3.15], [-.6, 3.06]].map(([x, y]) => new Vector2(x, y))), { depth: 3.56, bevelEnabled: false }).translate(0, 0, -3.75), SNOW));
}

/** `standing`: with its wheels, for a lorry that only waits. `open`: the canvas is tied back and the sacks can be seen. */
export function lorry(paint: string, canvas: string, { standing = true, open = false, snow = true } = {}) {
    const out: BufferGeometry[] = [], white = '#dedcd0', steel = '#9da2a0', wood = '#5f6a58';
    // frame, axles, tank and battery box
    for (const s of [-1, 1]) out.push(piece(box(.12, .22, 6.2), DARK, [s * .42, .72, -.75]), piece(box(.4, .4, .9), s > 0 ? '#3c4238' : DARK, [s * .86, .72, -.75]));
    for (const z of [LORRY.front, LORRY.rear]) out.push(piece(pipe(.07, 1.7, .07, 10), DARK, [0, .5, z], ACROSS)); out.push(piece(new SphereGeometry(.24, 12, 9), DARK, [0, .5, LORRY.rear]));
    // bonnet, wings and the white mask with its lamps
    out.push(piece(slab([[1.05, .82], [1.05, 1.5], [2.4, 1.36], [2.66, 1.22], [2.72, .82]], 1.26, .09), paint), piece(slab([[1.2, 1.5], [2.3, 1.4], [2.3, 1.44], [1.2, 1.54]], .5, .03), paint));
    for (const s of [-1, 1]) {
        out.push(piece(slab([[2.72, .72], [2.68, 1.02], [2.42, 1.16], [1.5, 1.18], [1.18, 1.0], [1.04, .74], [1.18, .66], [1.36, .96], [1.66, 1.08], [2.18, 1.08], [2.46, .9], [2.52, .66]], .5, .04), paint, [s * .86, 0, 0]));
        out.push(piece(pipe(.125, .06, .125, 20), '#f6edcc', [s * .78, .93, 2.76], AHEAD), piece(new TorusGeometry(.14, .022, 7, 22), steel, [s * .78, .93, 2.78]), piece(pipe(.055, .05, .055, 12), '#d18b33', [s * .98, 1.08, 2.7], AHEAD));
        out.push(piece(box(.34, .06, .5), DARK, [s * .98, .62, .72]), piece(pipe(.016, .7, .016, 6), DARK, [s * 1.12, 1.76, .98], [0, 0, s * .5]), piece(box(.05, .3, .18), DARK, [s * 1.3, 1.95, 1.0]));
    }
    out.push(piece(box(1.86, .4, .07), white, [0, .96, 2.72])); for (let i = 0; i < 11; i++) out.push(piece(box(.05, .24, .03), DARK, [(i - 5) * .095, .98, 2.76]));
    out.push(piece(box(2.3, .17, .12), white, [0, .6, 2.86]), piece(box(.5, .12, .02), '#eceade', [0, .62, 2.93]));
    // the cab with its wide windscreen
    out.push(piece(slab([[1.12, .74], [1.14, 1.42], [1.06, 1.5], [.74, 2.16], [.55, 2.27], [-.12, 2.27], [-.2, 2.16], [-.2, .74]], 1.96, .08), paint));
    out.push(piece(box(1.66, .62, .03), GLASS, [0, 1.83, .925], [-.45, 0, 0]), piece(box(.03, .6, .04), paint, [0, 1.83, .94], [-.45, 0, 0]));
    for (const s of [-1, 1]) out.push(piece(slab([[.86, 1.5], [.6, 2.08], [.02, 2.08], [.02, 1.5]], .02, 0), GLASS, [s * .985, 0, 0]), piece(box(.02, 1.36, .02), DARK, [s * .985, 1.45, -.06]), piece(box(.02, .72, .02), DARK, [s * .985, 1.1, .94]), piece(box(.05, .035, .16), steel, [s * 1, 1.4, .08]), piece(box(.02, .42, .02), DARK, [s * .34, 1.68, 1.06], [-.45, 0, s * .8]));
    out.push(piece(box(.9, .36, .02), GLASS, [0, 1.86, -.21])); if (snow) out.push(piece(slab([[.6, 2.27], [.5, 2.36], [-.08, 2.37], [-.18, 2.27]], 1.8, .03), SNOW), piece(box(.96, .035, .9), SNOW, [0, 1.52, 1.75], [.1, 0, 0]));
    // the bed: floor, boards with their iron, a cover on hoops
    out.push(piece(box(2.34, .12, 3.7), DARK, [0, 1.06, -2]));
    for (const s of [-1, 1]) { out.push(piece(box(.06, .56, 3.7), wood, [s * 1.17, 1.38, -2])); for (const y of [1.28, 1.48]) out.push(piece(box(.07, .015, 3.7), '#454e40', [s * 1.17, y, -2])); for (const z of [-3.4, -2, -.6]) out.push(piece(box(.09, .6, .08), DARK, [s * 1.18, 1.36, z])); out.push(piece(box(.13, .2, .04), '#a32b22', [s * .95, .82, -3.86]), piece(box(.4, .5, .02), DARK, [s * .92, .5, -3.14])); }
    out.push(piece(box(2.34, .56, .06), wood, [0, 1.38, -.18]));
    if (open) { out.push(piece(box(2.34, .56, .06), wood, [0, .86, -3.92], [-.06, 0, 0])); for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) for (let d = 0; d < 3; d++) if (r < 2 || i !== 1 || d) out.push(piece(new SphereGeometry(.4, 14, 9), (i + r + d) % 2 ? '#dad0b4' : '#cfc4a6', [(i - 1) * .7 + (r % 2) * .06, 1.3 + r * .3, -3.3 + d * .75], [0, (i * 7 + r * 3 + d) % 5 * .06, 0], [.86, .42, .98])); }
    else out.push(piece(box(2.34, .56, .06), wood, [0, 1.38, -3.84]));
    cover(out, canvas, open, snow);
    if (standing) for (const s of [-1, 1]) for (const [z, x] of [[LORRY.front, LORRY.tread], [LORRY.rear, LORRY.tread], [LORRY.rear, LORRY.tread - .3]]) out.push(buildLorryWheel().translate(s * x, LORRY.radius, z));
    return join(out);
}
export const buildFlourLorry = () => lorry('#4f86a6', '#7d7a5e', { standing: false }), buildWaitingFlour = () => lorry('#4f86a6', '#7d7a5e', { open: true });
export const buildGreenLorry = () => lorry('#5c7252', '#6f6b52'), buildRedLorry = () => lorry('#8d4a37', '#7d7a5e'), buildGreyLorry = () => lorry('#7f8a8c', '#64644f');
