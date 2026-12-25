/* The Place de la Révolution and the green carriage of Varennes. Scene units; fronts to +z. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, Shape, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { statue } from '../europe/ornament';
import { mason, type Built } from '../mason';

const box = (w: number, h: number, d: number, tone: string, at: Triple, turn?: Triple) => piece(new BoxGeometry(w, h, d), tone, at, turn);
const lathe = (points: [number, number][], sides = 16) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);

/** The scaffold: a braced platform of planks with a stair and a rail; the machine stands on it, or lies there in pieces. */
export function buildScaffold(dismantled: boolean) {
    const out: BufferGeometry[] = [], oak = '#6d4b34', pale = '#8f6b4a', red = '#5f2a24', iron = '#3a3733', top = 1.56;
    // posts and crossed braces, open enough to see through
    for (const x of [-3.2, -1.07, 1.07, 3.2]) for (const z of [-2.7, 0, 2.7]) out.push(box(.24, top - .1, .24, oak, [x, (top - .1) / 2, z]));
    for (const z of [-2.7, 2.7]) for (const [x, s] of [[-2.13, 1], [2.13, -1], [-2.13, -1], [2.13, 1]]) if (z < 0 || Math.abs(x) > 1.5) out.push(box(2.4, .12, .07, '#7b573d', [x, .75, z + Math.sign(z) * .15], [0, 0, s * .55]));
    for (const x of [-3.2, 3.2]) for (const z of [-1.35, 1.35]) for (const s of [-1, 1]) out.push(box(.07, .12, 2.9, '#7b573d', [x + Math.sign(x) * .15, .75, z], [s * .45, 0, 0]));
    for (const z of [-2.7, 0, 2.7]) out.push(box(6.9, .2, .22, oak, [0, top - .2, z]));
    for (let i = 0; i < 23; i++) out.push(box(.285, .08, 5.9 + (i % 3) * .06, ['#8f6b4a', '#86623f', '#98754f', '#7f5b3e'][i % 4], [-3.3 + i * .3, top - .04 + (i % 2) * .008, 0]));
    // the rail, left open at the stair
    for (const [x, z] of [[-3.25, -2.8], [-3.25, 0], [-3.25, 2.8], [3.25, -2.8], [3.25, 0], [3.25, 2.8], [-1.35, 2.8], [1.35, 2.8]]) out.push(box(.13, 1.15, .13, oak, [x, top + .57, z]));
    for (const x of [-3.25, 3.25]) out.push(box(.15, .09, 5.75, pale, [x, top + 1.15, 0]), box(.07, .07, 5.6, pale, [x, top + .6, 0]));
    for (const s of [-1, 1]) out.push(box(1.95, .09, .15, pale, [s * 2.3, top + 1.15, 2.8]), box(1.9, .07, .07, pale, [s * 2.3, top + .6, 2.8]));
    out.push(box(6.6, .09, .15, pale, [0, top + 1.15, -2.8]));
    // stair
    for (let i = 0; i < 7; i++) out.push(box(2.3, .07, .36, i % 2 ? pale : '#86623f', [0, top - .14 - i * .205, 3.1 + i * .3]));
    for (const s of [-1, 1]) out.push(box(.1, .22, 2.9, oak, [s * 1.18, .74, 3.95], [.6, 0, 0]), box(.08, .08, 2.7, pale, [s * 1.3, 1.85, 3.95], [.6, 0, 0]), box(.1, 1.1, .1, oak, [s * 1.3, .55, 5.05]));
    if (dismantled) {
        // two uprights, the crossbar and the frame laid side by side, tied for the cart
        for (const [i, x] of [-1.1, -.6, 0].entries()) out.push(box(.3, .3, 4.6 - i * .7, red, [x, top + .16, -.2], [0, -.08 + i * .05, 0]));
        out.push(box(2, .3, .34, red, [1.6, top + .16, -.9], [0, .5, 0]), box(1.3, .5, .1, red, [1.9, top + .3, .6], [-1.2, .2, 0]));
        for (const z of [-1.4, .9]) out.push(piece(new TorusGeometry(.42, .035, 6, 18).scale(2, .62, 1), '#b79f6c', [-.55, top + .2, z]));
        for (const [x, z] of [[2.5, -1.8], [2.7, -1.5], [2.3, -1.6]]) out.push(piece(pipe(.035, .9, .035, 7).rotateX(1.4).rotateY(x * 3), oak, [x, top + .05, z]));
        return join(out);
    }
    const z = -.5, high = 5.7;
    out.push(box(2.5, .24, .36, red, [0, top + .12, z]), box(.32, .24, 3.4, red, [-1.05, top + .12, z]), box(.32, .24, 3.4, red, [1.05, top + .12, z]));
    for (const s of [-1, 1]) {
        out.push(box(.3, high, .34, red, [s * .78, top + high / 2, z]), box(.05, high - .3, .1, '#a98b5a', [s * .61, top + high / 2, z]), box(.14, 2, .14, red, [s * 1.02, top + .95, z + .75], [-.72, 0, 0]), box(.14, 2, .14, red, [s * 1.02, top + .95, z - .75], [.72, 0, 0]));
        out.push(box(.4, .16, .44, iron, [s * .78, top + 2.1, z]));
    }
    out.push(box(2.25, .34, .42, red, [0, top + high + .12, z]), box(2.45, .1, .5, '#73362d', [0, top + high + .33, z]));
    // the weight and its slanting edge, drawn up, and the cord made fast to the post
    out.push(piece(slab([[-.62, 0], [.62, .5], [.62, .72], [-.62, .72]], .06, .008), '#a5a8a8', [0, top + 4.3, z], [0, Math.PI / 2, 0]), box(1.24, .32, .2, iron, [0, top + 5.16, z]));
    out.push(piece(pipe(.022, .55, .022, 6), '#b79f6c', [0, top + 5.6, z]), piece(new CylinderGeometry(.13, .13, .08, 14).rotateX(Math.PI / 2), iron, [0, top + high - .06, z]), piece(pipe(.018, 4.3, .018, 6), '#b79f6c', [.98, top + 3.4, z], [0, 0, .02]), box(.06, .3, .06, iron, [.98, top + 1.4, z]));
    out.push(box(1.26, .42, .2, red, [0, top + 1.02, z]), box(1.26, .3, .16, '#73362d', [0, top + .6, z]));
    out.push(box(.62, .1, 2.1, '#7a4a33', [0, top + .8, z + 1.3])); for (const d of [.5, 2.1]) for (const s of [-1, 1]) out.push(box(.09, .74, .09, oak, [s * .24, top + .4, z + d]));
    return join(out);
}

/** Liberty in painted plaster on the pedestal of a vanished king, with a pole and a red cap beside it. */
export function buildLiberty(): Built {
    const m = mason(1792), stone = '#b5a88f', pale = '#cabda2', plaster = '#d9cdb4';
    for (let i = 0; i < 4; i++) m.wall([6.4 - i * .8, .28, 6.4 - i * .8], [0, .14 + i * .28, 0], stone);
    m.wall([2.7, 3.3, 2.7], [0, 2.7, 0], stone); m.box([3.1, .4, 3.1], [0, 1.3, 0], pale); m.box([3.2, .22, 3.2], [0, 4.4, 0], pale); m.box([2.9, .2, 2.9], [0, 4.6, 0], pale);
    for (const t of [0, 1, 2, 3].map(i => i * Math.PI / 2)) { const f = m.face([Math.sin(t) * 1.35, 0, Math.cos(t) * 1.35], t); f.bar(1.7, 1.7, .08, 0, 2.8, .03, pale); f.put(new TorusGeometry(.5, .07, 6, 24), '#9c8a63', 0, 2.8, .1); f.bar(.06, 1.3, .06, 0, 2.8, .12, '#9c8a63'); }
    statue(m, [0, 4.7, 0], 5, plaster, .2, 3);
    m.add(new SphereGeometry(.36, 16, 10).scale(1, .9, 1.05), '#a3463a', [-.02, 9.62, -.05]); m.add(new SphereGeometry(.17, 12, 8), '#a3463a', [.1, 9.86, .2]);
    return m.done();
}

/** A tricolour cockade pole: the tree of liberty planted by the section. */
export function buildLibertyPole() {
    const out: BufferGeometry[] = [piece(pipe(.13, 10.4, .07, 10), '#7c6243', [0, 5.2, 0]), piece(lathe([[0, .95], [.12, .9], [.3, .62], [.4, .3], [.42, 0], [.36, 0]]), '#a3372f', [0, 10.2, 0]), piece(new SphereGeometry(.16, 12, 9), '#a3372f', [.16, 11.08, 0])];
    ['#2b4584', '#efe8d6', '#a83833'].forEach((tone, k) => { for (let i = 0; i < 3; i++) out.push(piece(new BoxGeometry(.24, 2.6 - i * .4, .03), tone, [Math.cos(k * 2.1 + i) * .3, 8.4 - i * .2, Math.sin(k * 2.1 + i) * .3], [Math.sin(k + i) * .14, k * 2.1 + i, .12])); });
    for (let i = 0; i < 26; i++) { const a = i * 2.4; out.push(piece(new SphereGeometry(.16, 7, 5).scale(1, .5, .7), i % 3 ? '#4a6836' : '#5e7c40', [Math.cos(a) * .3, 9.4 + (i % 5) * .12, Math.sin(a) * .3], [a, a, 0])); }
    out.push(piece(lathe([[1.2, 0], [1.1, .3], [.4, .5], [.2, .52]], 12), '#8d806b', [0, 0, 0]));
    return join(out);
}

export function buildDrum(blue = '#2f4274') {
    const out: BufferGeometry[] = [piece(new CylinderGeometry(.3, .3, .5, 22), blue, [0, 0, 0]), piece(new CylinderGeometry(.285, .285, .53, 22), '#eee2c4', [0, 0, 0])];
    for (const y of [-.25, .25]) out.push(piece(new TorusGeometry(.305, .03, 6, 24).rotateX(Math.PI / 2), '#a33a30', [0, y, 0]));
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; out.push(piece(pipe(.009, .52, .009, 4).rotateX(i % 2 ? .18 : -.18).rotateY(a), '#e8dcc0', [Math.sin(a) * .31, 0, Math.cos(a) * .31])); }
    return join(out);
}

/** The heavy travelling coach of June 1791: a bellied green body on tall springs, yellow wheels, trunks on the roof. Horses ahead at +z. `rolling`: without its wheels, which turn by themselves on a ride. */
export function buildBerline(rolling = false) {
    const out: BufferGeometry[] = [], green = '#2c4a3b', deep = '#243d31', gilt = '#b48a43', yellow = '#c49a4a', iron = '#2b2826', leather = '#3a2a21';
    // the body: a side view given its width, with real window holes
    const side = new Shape();
    side.moveTo(-1.45, 1.95); side.bezierCurveTo(-1.2, 1.35, -.7, 1.25, 0, 1.25); side.bezierCurveTo(.7, 1.25, 1.2, 1.35, 1.45, 1.95);
    side.bezierCurveTo(1.62, 2.6, 1.6, 3.2, 1.5, 3.72); side.lineTo(-1.5, 3.72); side.bezierCurveTo(-1.6, 3.2, -1.62, 2.6, -1.45, 1.95);
    for (const [a, b] of [[-1.28, -.62], [-.42, .42], [.62, 1.28]]) { const h = new Path(); h.moveTo(a, 2.66); h.lineTo(a, 3.48); h.lineTo(b, 3.48); h.lineTo(b, 2.66); h.lineTo(a, 2.66); side.holes.push(h); }
    for (const s of [-1, 1]) {
        out.push(piece(new ExtrudeGeometry(side, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 14 }).rotateY(-Math.PI / 2), green, [s * 1.18 + .05, 0, 0]));
        const x = s * 1.29;
        // door, mouldings, blinds and a painted cipher
        for (const z of [-.5, .5]) out.push(box(.05, 2.1, .06, gilt, [x, 2.5, z])); out.push(box(.05, .06, 3.02, gilt, [x, 2.56, 0]), box(.05, .06, 2.9, gilt, [x, 3.6, 0]), box(.06, .05, .2, '#d9bd7a', [x + s * .03, 2.4, .34]));
        for (const [z, w] of [[-.95, .62], [0, .8], [.95, .62]]) out.push(box(.02, .8, w, '#cda766', [s * 1.13, 3.08, z]), box(.03, .82, .05, '#7d6a48', [s * 1.17, 3.08, z]));
        out.push(piece(new TorusGeometry(.17, .025, 6, 22).rotateY(Math.PI / 2), gilt, [x, 2.05, 0]), piece(new SphereGeometry(.09, 10, 8).scale(.3, 1.2, 1), gilt, [x, 2.05, 0]));
        // step, lamp, leather straps from the high springs
        out.push(box(.36, .05, .5, iron, [s * 1.42, .98, 0]), box(.05, .5, .04, iron, [s * 1.3, 1.2, .2]), box(.05, .5, .04, iron, [s * 1.3, 1.2, -.2]));
        out.push(piece(new CylinderGeometry(.13, .13, .32, 6), gilt, [s * 1.38, 3, 1.62]), piece(new CylinderGeometry(.02, .15, .14, 6), gilt, [s * 1.38, 3.23, 1.62]), piece(new CylinderGeometry(.1, .1, .26, 6), '#ffd894', [s * 1.38, 3, 1.62]));
        for (const e of [-1, 1]) {
            out.push(piece(new TorusGeometry(.62, .06, 6, 18, 2.5).rotateZ(.32).rotateY(e > 0 ? -Math.PI / 2 : Math.PI / 2), iron, [s * .92, 1.42, e * 2.05]));
            out.push(box(.12, .05, 1.25, leather, [s * .92, 1.62, e * 1.6], [e * .32, 0, 0]));
        }
        // perch rails
        out.push(box(.16, .2, 5.4, yellow, [s * .55, .98, 0]), box(.17, .05, 5.4, iron, [s * .55, 1.1, 0]));
        for (const [z, r] of rolling ? [] : [[-2.1, 1.18], [2.15, .82]]) {
            const at: Triple = [s * 1.42, r, z];
            out.push(piece(new TorusGeometry(r - .06, .075, 8, 36).rotateY(Math.PI / 2), yellow, at), piece(new TorusGeometry(r + .01, .035, 6, 36).rotateY(Math.PI / 2), iron, at), piece(new CylinderGeometry(.15, .15, .36, 14).rotateZ(Math.PI / 2), yellow, at), piece(new CylinderGeometry(.09, .09, .42, 12).rotateZ(Math.PI / 2), iron, at));
            for (let i = 0; i < 12; i++) out.push(piece(pipe(.045, r - .1, .032, 7).translate(0, (r - .1) / 2, 0).rotateX(i / 12 * Math.PI * 2), i % 2 ? yellow : '#b78c3f', at));
        }
    }
    out.push(box(2.3, .1, 2.6, deep, [0, 1.33, 0]), box(2.36, 1.7, .1, green, [0, 2.7, -1.52], [.05, 0, 0]), box(2.36, .95, .1, green, [0, 2.1, 1.5], [-.1, 0, 0]), box(.14, .9, .1, green, [0, 3.15, 1.54]), box(2.36, .14, .1, green, [0, 3.62, 1.52]));
    for (const s of [-1, 1]) out.push(box(.12, .95, .1, green, [s * 1.13, 3.15, 1.54]), box(.94, .8, .02, '#d2b27a', [s * .57, 3.1, 1.48]));
    // the roof with a brass rail, trunks under a tarpaulin and rope
    out.push(piece(slab([[1.72, 3.72], [1.5, 3.9], [0, 4.02], [-1.5, 3.9], [-1.72, 3.72]], 2.66, .03), leather), box(2.72, .07, 3.5, gilt, [0, 3.73, 0]));
    for (const s of [-1, 1]) out.push(box(.04, .04, 2.8, gilt, [s * 1.14, 4.22, 0])); for (const e of [-1, 1]) out.push(box(2.3, .04, .04, gilt, [0, 4.22, e * 1.4]));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) out.push(piece(pipe(.018, .28, .018, 5), gilt, [s * 1.14, 4.08, -1.4 + i * .56]));
    for (const [x, y, z, w, h, d, tone] of [[-.45, 4.28, -.6, 1.05, .52, 1.2, '#6b4229'], [.6, 4.24, -.5, .85, .44, 1.3, '#4d3524'], [-.1, 4.22, .7, 1.5, .4, .9, '#7a5232'], [-.2, 4.72, -.5, .9, .36, .9, '#8c7a55']] as const) out.push(box(w, h, d, tone, [x, y, z]), box(w + .03, .05, .07, gilt, [x, y + h * .2, z]), ...[-.3, .3].map(k => box(.06, h + .03, d + .03, leather, [x + k * w, y, z])));
    // the coachman's seat, footboard, axles, pole and swingle bars; the boot behind
    out.push(box(1.9, .5, .6, leather, [0, 2.3, 2.15]), box(2, .12, .7, '#7d3a32', [0, 2.6, 2.15]), box(1.9, .06, .7, iron, [0, 1.72, 2.75], [-.5, 0, 0]), box(1.7, .7, .8, leather, [0, 1.62, -2.2]), box(1.74, .06, .84, iron, [0, 1.98, -2.2]));
    for (const [z, y] of [[-2.1, 1.18], [2.15, .84]]) out.push(box(2.7, .17, .2, yellow, [0, y, z]), box(1.4, .3, .34, yellow, [0, y + .18, z]));
    out.push(box(.15, .15, 4.6, '#a47d4c', [0, .98, 4.6], [-.03, 0, 0]), box(2.1, .1, .1, iron, [0, 1.02, 2.95])); for (const s of [-1, 1]) out.push(box(.85, .08, .08, '#a47d4c', [s * .62, 1.05, 3.15]), ...[-.3, .3].map(k => box(.035, .05, 2.2, leather, [s * .72 + k * 1, 1.3, 4.25], [-.16, 0, 0])));
    return join(out);
}
