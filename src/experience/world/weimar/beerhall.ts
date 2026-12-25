/* The great hall of the Bürgerbräukeller in Munich, in metres. The speaker's stand is at -z, in front of the middle pillar. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { box, hose } from '../helix/fit';
import { canvasTexture } from '../textures';

const OAK = '#6a4427', DARK = '#3d2616', PALE = '#8a5e38', IRON = '#2a2826', AHEAD: Triple = [Math.PI / 2, 0, 0];

/** A pillar clothed in oak: base, two rows of framed panels, a head. `door`: the small one low down at the front stands open. */
const pillar = (door: boolean) => () => {
    const out: BufferGeometry[] = [], w = .98, high = 4.3;
    out.push(piece(box(w + .2, .34, w + .2, .02), DARK, [0, .17, 0]), piece(box(w + .26, .16, w + .26, .03), OAK, [0, high - .08, 0]), piece(box(w + .14, .14, w + .14, .03), DARK, [0, high - .24, 0]));
    for (const a of [0, 1, 2, 3]) {
        const turn: Triple = [0, a * Math.PI / 2, 0], side = (x: number, y: number, z: number): Triple => [Math.cos(turn[1]) * x + Math.sin(turn[1]) * z, y, -Math.sin(turn[1]) * x + Math.cos(turn[1]) * z];
        const open = door && a === 0;
        for (const s of [-1, 1]) out.push(piece(box(.13, high - .5, .06, .012), OAK, side(s * (w / 2 - .065), (high - .2) / 2 + .15, w / 2), turn));
        for (const y of [.42, 1.42, 2.7, 3.92]) out.push(piece(box(w - .2, .13, .06, .012), OAK, side(0, y, w / 2), turn));
        for (const [y, tall] of [[.92, .88], [2.06, 1.16], [3.31, 1.1]]) if (!(open && y < 1)) out.push(piece(box(w - .22, tall, .03), PALE, side(0, y, w / 2 - .02), turn), piece(box(w - .42, tall - .2, .035, .014), '#93663e', side(0, y, w / 2 - .005), turn));
        if (!open) out.push(piece(new BoxGeometry(w - .06, high - .3, .02), DARK, side(0, high / 2, w / 2 - .06), turn));
        else {
            out.push(piece(new BoxGeometry(w - .06, high - 1.65, .02), DARK, side(0, 2.85, w / 2 - .06), turn));
            // the hollow behind the little door: broken brick, and nothing more to see
            out.push(piece(new BoxGeometry(.8, .92, .03), '#0c0807', side(0, .92, w / 2 - .62), turn));
            for (let i = 0; i < 44; i++) { const u = (i * .618) % 1 - .5, v = (i * .377) % 1 - .5; out.push(piece(new BoxGeometry(.17, .08 + i % 4 * .02, .12), ['#2e1a13', '#241d19', '#38221a'][i % 3], side(u * .72, .92 + v * .84, w / 2 - .5 + (u * u + v * v) * .4), [(i * 1.7) % 1 - .5, (i * 2.3) % 1 - .5, (i * 3.1) % 1.4 - .7])); }
            for (let i = 0; i < 26; i++) { const e = i / 26 * Math.PI * 2; out.push(piece(new BoxGeometry(.16 + i % 3 * .03, .09, .2), ['#7d4a38', '#8d8377', '#6b3f30'][i % 3], side(Math.cos(e) * .4, .92 + Math.sin(e) * .46, w / 2 - .17), [0, 0, e + i % 2 * .3])); }
            out.push(piece(box(w - .22, .88, .03), PALE, [-.46, .92, w / 2 + .33], [0, -1.18, 0]), piece(box(w - .42, .68, .036, .014), '#93663e', [-.455, .92, w / 2 + .335], [0, -1.18, 0]));
        }
    }
    return join(out);
};
export const buildPillar = pillar(false);
export const buildOpened = pillar(true);

/** The speaker's desk, bare. */
export function buildStand() {
    return join([
        piece(box(3.4, .2, 2, .02), '#4c301c', [0, .1, 0]), piece(box(3.44, .05, 2.04, .02), PALE, [0, .21, 0]),
        piece(slab([[-.3, .23], [-.3, 1.36], [.28, 1.22], [.28, .23]], 1.1, .02), OAK, [0, 0, .3]), piece(box(1.24, .05, .74, .015), PALE, [0, 1.32, .29], [.235, 0, 0]), piece(box(.8, .72, .02, .01), PALE, [0, .72, .61]), piece(box(.62, .54, .03, .012), '#93663e', [0, .72, .612]),
        piece(pipe(.012, .3, .012, 8), IRON, [0, 1.42, .4], [.5, 0, 0]), piece(pipe(.05, .06, .05, 18), '#8d8f8c', [0, 1.57, .48], [1.3, 0, 0]),
    ]);
}

/** A long beer table on trestles. */
export function buildTrestle() {
    const out: BufferGeometry[] = [piece(box(3.2, .05, .86, .015), '#a57a4c', [0, .75, 0])];
    for (const s of [-1, 0, 1]) { out.push(piece(box(.08, .7, .08, .01), DARK, [s * 1.36, .37, .26], [.14, 0, 0]), piece(box(.08, .7, .08, .01), DARK, [s * 1.36, .37, -.26], [-.14, 0, 0]), piece(box(.07, .08, .74), DARK, [s * 1.36, .69, 0])); }
    return join([...out, piece(box(2.76, .07, .05), DARK, [0, .3, 0])]);
}
/** A plain chair; `over` lays it on a table with its legs in the air. */
const chair = (over: boolean) => () => {
    const out: BufferGeometry[] = [piece(box(.42, .035, .42, .015), PALE, [0, .45, 0]), piece(box(.38, .13, .025, .01), PALE, [0, .84, -.22], [-.12, 0, 0]), piece(box(.36, .06, .02, .01), OAK, [0, .66, -.2], [-.12, 0, 0])];
    for (const x of [-.18, .18]) out.push(piece(pipe(.016, .45, .02, 8), DARK, [x, .225, .18]), piece(pipe(.016, .92, .018, 8), DARK, [x, .45, -.2], [-.05, 0, 0]), piece(box(.02, .025, .36), DARK, [x, .2, 0]));
    const shape = join(out);
    return over ? shape.rotateX(Math.PI).translate(0, 1.23, 0) : shape;
};
export const buildChair = chair(false);
export const buildUpturned = chair(true);

/** An iron ring of lamps on three chains. */
export function buildRing() {
    const out: BufferGeometry[] = [piece(new TorusGeometry(1.1, .035, 8, 48), IRON, [0, 0, 0], AHEAD), piece(new TorusGeometry(.5, .025, 8, 32), IRON, [0, .06, 0], AHEAD), piece(new SphereGeometry(.09, 14, 10), IRON, [0, .06, 0])];
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; out.push(piece(pipe(.014, 1.1, .014, 6), IRON, [Math.cos(a) * .55, .04, Math.sin(a) * .55], [0, -a, Math.PI / 2])); }
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; out.push(hose([[Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1], [Math.cos(a) * .55, .8, Math.sin(a) * .55], [0, 1.6, 0]], .012, IRON, 5, 14)); }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; out.push(piece(pipe(.05, .1, .03, 10), IRON, [Math.cos(a) * 1.1, .07, Math.sin(a) * 1.1])); }
    return join(out);
}
export const buildGlobes = () => join(Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + .2; return piece(new SphereGeometry(.12, 16, 11), '#fff4dc', [Math.cos(a) * 1.1, .22, Math.sin(a) * 1.1]); }));

/** One metre and a half of the gallery's railing. */
export function buildRail() {
    const out: BufferGeometry[] = [piece(box(1.5, .09, .13, .02), OAK, [0, .98, 0]), piece(box(1.5, .07, .1, .01), OAK, [0, .08, 0])];
    for (let i = 0; i < 9; i++) out.push(piece(pipe(.03, .4, .018, 8), PALE, [-.67 + i * .167, .32, 0]), piece(pipe(.018, .42, .03, 8), PALE, [-.67 + i * .167, .73, 0]), piece(new SphereGeometry(.034, 9, 7), PALE, [-.67 + i * .167, .52, 0]));
    return join(out);
}

/** A litre mug of grey stoneware. */
export const buildStein = () => join([piece(pipe(.058, .17, .05, 18), '#b9b5a8', [0, .085, 0]), piece(new TorusGeometry(.05, .01, 7, 16, Math.PI), '#a39f92', [.055, .09, 0], [0, 0, -Math.PI / 2]), piece(new CylinderGeometry(.05, .05, .012, 18), '#ecdfc0', [0, .165, 0])]);

/** The two clocks on their cloth, beside the tools: what a clockmaker's pocket would hold. */
export function buildClocks() {
    const out: BufferGeometry[] = [piece(box(.86, .01, .56, .004), '#4a5560', [0, .006, 0], [0, .1, 0])];
    for (const s of [-1, 1]) out.push(piece(pipe(.09, .06, .09, 26), '#b08d4a', [s * .15, .1, .02], [Math.PI / 2 - .35, 0, 0]), piece(pipe(.08, .064, .08, 26), '#efe8d2', [s * .15, .1, .022], [Math.PI / 2 - .35, 0, 0]), piece(box(.006, .058, .004), '#1b1a18', [s * .15 - .012, .122, .05], [-.35, 0, .5]), piece(box(.006, .04, .004), '#1b1a18', [s * .15 + .012, .115, .052], [-.35, 0, -1]), piece(new SphereGeometry(.02, 10, 8), '#b08d4a', [s * .15, .2, -.01]));
    out.push(piece(pipe(.014, .22, .014, 8), '#8a5e38', [.36, .02, .12], [Math.PI / 2, 0, .4]), piece(box(.03, .012, .16), '#9aa0a2', [.3, .018, -.06], [0, .4, 0]), piece(pipe(.022, .16, .022, 10), OAK, [-.36, .025, .1], [Math.PI / 2, 0, -.3]), piece(box(.022, .01, .14), '#9aa0a2', [-.31, .02, -.05], [0, -.3, 0]));
    return join(out);
}
/** The watchman's lantern, hanging from its ring. */
export const buildLantern = () => join([piece(pipe(.07, .03, .075, 16), IRON), piece(pipe(.03, .05, .06, 14), IRON, [0, .2, 0]), piece(new TorusGeometry(.055, .006, 6, 18), IRON, [0, .27, 0]), ...[0, 1, 2, 3].map(i => piece(pipe(.005, .17, .005, 5), IRON, [Math.cos(i * 1.571) * .06, .1, Math.sin(i * 1.571) * .06]))]);

/** The clock on the wall: seven minutes past nine, or nine. */
export const CLOCK = (minute: number) => canvasTexture(`keller-clock-${minute}`, 256, (c, s) => {
    const m = s / 2; c.fillStyle = '#efe6cd'; c.beginPath(); c.arc(m, m, m - 4, 0, 7); c.fill(); c.strokeStyle = '#2b1c11'; c.lineWidth = 9; c.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.lineWidth = i % 3 ? 4 : 9; c.beginPath(); c.moveTo(m + Math.sin(a) * m * .84, m - Math.cos(a) * m * .84); c.lineTo(m + Math.sin(a) * m * .7, m - Math.cos(a) * m * .7); c.stroke(); }
    const hand = (a: number, long: number, wide: number) => { c.lineWidth = wide; c.beginPath(); c.moveTo(m, m); c.lineTo(m + Math.sin(a) * m * long, m - Math.cos(a) * m * long); c.stroke(); };
    hand((9 + minute / 60) * Math.PI / 6, .46, 10); hand(minute * Math.PI / 30, .7, 6);
});
