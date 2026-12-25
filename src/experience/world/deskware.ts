/* What lies on and stands round the desks of the thirties to the fifties, in metres and facing +z. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../battle/machines';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
const cord = (points: Triple[], radius: number, colour: string, steps = 24) => piece(new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), steps, radius, 6), colour);

/** A black desk telephone with its dial, the receiver on the cradle. */
export function buildTelephone(coat = '#17181a') {
    const out: BufferGeometry[] = [piece(slab([[-.1, 0], [-.095, .03], [-.05, .095], [.005, .1], [.11, .035], [.115, 0]], .2, .008), coat)];
    out.push(piece(pipe(.045, .012, .048, 22), '#c9c4b4', [0, .073, .058], [1.0, 0, 0]), piece(pipe(.016, .016, .016, 14), coat, [0, .08, .062], [1.0, 0, 0]));
    for (let i = 0; i < 10; i++) { const a = i * .56 + .7; out.push(piece(new SphereGeometry(.0062, 6, 5), coat, [Math.sin(a) * .034, .077 + Math.cos(a) * .0186, .064 - Math.cos(a) * .0286])); }
    for (const x of [-1, 1]) {
        out.push(piece(box(.014, .035, .05), coat, [x * .05, .115, -.028]));
        out.push(piece(pipe(.031, .034, .026, 16), coat, [x * .1, .128, -.028]), piece(new SphereGeometry(.026, 12, 8), coat, [x * .1, .146, -.028]));
    }
    out.push(piece(slab([[-.013, 0], [-.013, .02], [.013, .02], [.013, 0]], .2, .005), coat, [0, .142, -.028]));
    out.push(cord([[-.1, .12, -.03], [-.15, .03, .0], [-.17, .006, .07], [-.13, .006, .13], [-.06, .012, .11]], .0045, '#2a2521'));
    return join(out);
}

/** Loose sheets, a typed note, an open folder and a pencil, spread over about seventy centimetres. */
export function buildPapers() {
    const out: BufferGeometry[] = [], line = '#77736a';
    out.push(piece(box(.25, .006, .34), '#b99b68', [-.2, .003, 0], [0, .1, 0]), piece(box(.25, .006, .34), '#b99b68', [.055, .003, .02], [0, .1, 0]));
    const sheet = (x: number, y: number, z: number, turn: number, rows: number) => {
        const c = Math.cos(turn), s = Math.sin(turn);
        out.push(piece(box(.21, .003, .297), '#f1ecdd', [x, y, z], [0, turn, 0]));
        for (let i = 0; i < rows; i++) { const v = -.11 + i * .017, w = i % 5 === 4 ? .08 : .15 + (i * 7 % 3) * .008, u = (w - .166) / 2; out.push(piece(box(w, .0015, .0045), line, [x + c * u + s * v, y + .002, z - s * u + c * v], [0, turn, 0])); }
    };
    sheet(-.2, .009, 0, .12, 14); sheet(.06, .009, .02, .06, 12); sheet(.075, .013, .015, -.09, 13); sheet(.32, .002, -.05, -.34, 11);
    out.push(piece(pipe(.0036, .17, .0036, 7), '#b5402f', [.2, .018, .1], [0, 1.1, 0]));
    return join(out);
}

/** A stack of files tied with tape. */
export function buildFiles() {
    const out: BufferGeometry[] = [], tones = ['#a98a58', '#8f9a86', '#b7a079', '#7d5a45', '#a98a58', '#c4b48c'];
    tones.forEach((tone, i) => { const y = .012 + i * .024, t = (i * 5 % 4 - 1.5) * .05; out.push(piece(box(.24, .004, .33), tone, [0, y + .011, 0], [0, t, 0]), piece(box(.24, .004, .33), tone, [0, y - .008, 0], [0, t, 0]), piece(box(.215, .016, .305), '#ece5d2', [.004, y, .002], [0, t, 0])); });
    out.push(piece(box(.012, .152, .345), '#9c3b33', [0, .078, 0]), piece(box(.255, .152, .012), '#9c3b33', [0, .078, 0]));
    return join(out);
}

/** An ashtray with a cigarette, a glass and a water carafe. */
export function buildCarafe() {
    return join([
        piece(pipe(.05, .016, .058, 20), '#7b8a88', [-.16, .008, .06]), piece(pipe(.044, .004, .044, 18), '#4a4f4e', [-.16, .015, .06]), piece(pipe(.004, .06, .004, 6), '#f3efe4', [-.14, .02, .07], [0, .8, 0]),
        piece(new SphereGeometry(.055, 18, 12), '#b9ccd0', [.03, .055, 0], [0, 0, 0], [1, 1.05, 1]), piece(pipe(.018, .1, .024, 14), '#b9ccd0', [.03, .15, 0]), piece(new TorusGeometry(.024, .004, 6, 18), '#dfe9ea', [.03, .2, 0], AHEAD),
        ...[-.06, .13].map(x => piece(new CylinderGeometry(.032, .027, .1, 16), '#cfdcde', [x, .05, .09])),
    ]);
}

/** An upright typewriter with a sheet in it. */
export function buildTypewriter() {
    const out: BufferGeometry[] = [], dark = '#1d1f20';
    out.push(piece(slab([[-.16, 0], [-.16, .15], [.0, .17], [.03, .09], [.17, .035], [.17, 0]], .31, .01), dark));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) out.push(piece(pipe(.0088, .008, .0088, 9), '#e4dfd0', [(k - 4.5) * .0275 + r * .006, .1 - r * .017, .055 + r * .027]));
    out.push(piece(pipe(.021, .36, .021, 16), '#2c2f31', [0, .19, -.085], ACROSS)); for (const x of [-1, 1]) out.push(piece(pipe(.026, .02, .026, 14), '#0f1011', [x * .195, .19, -.085], ACROSS));
    out.push(piece(box(.21, .2, .002), '#f3eee0', [0, .285, -.11], [-.25, 0, 0]), piece(box(.05, .012, .012), '#a9aba9', [-.2, .205, -.05]));
    for (let i = 0; i < 6; i++) out.push(piece(box(.13, .0035, .001), '#77736a', [-.01, .25 + i * .017, -.1 - i * .0042], [-.25, 0, 0]));
    return join(out);
}

/** A newsreel camera on wooden legs, its two film drums on top. */
export function buildNewsreel() {
    const out: BufferGeometry[] = [], dark = '#24272a';
    for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3, from = new Vector3(0, 1.34, 0), to = new Vector3(Math.sin(a) * .5, .02, Math.cos(a) * .5), way = to.clone().sub(from);
        out.push(piece(pipe(.022, way.length(), .017, 7).rotateX(Math.PI / 2).lookAt(way), '#a67c4a', from.clone().add(to).multiplyScalar(.5).toArray()));
    }
    out.push(piece(pipe(.08, .1, .1, 14), dark, [0, 1.38, 0]), piece(box(.17, .24, .34), dark, [0, 1.56, 0]));
    for (const z of [-.1, .13]) out.push(piece(pipe(.13, .07, .13, 24), '#383d41', [0, 1.8, z], ACROSS), piece(pipe(.035, .08, .035, 12), '#8f9699', [0, 1.8, z], ACROSS));
    for (const [x, y, r] of [[-.035, 1.6, .034], [.04, 1.58, .026], [0, 1.51, .022]] as const) out.push(piece(pipe(r, .12, r * .85, 14), '#8f9699', [x, y, .22], AHEAD), piece(pipe(r * .8, .01, r * .8, 14), '#27414f', [x, y, .285], AHEAD));
    out.push(piece(box(.05, .05, .2), dark, [.12, 1.62, -.02]), cord([[-.09, 1.52, -.05], [-.15, 1.52, -.05], [-.16, 1.44, -.05]], .008, '#8f9699', 10));
    return join(out);
}

/** A table lamp with a turned foot and a cloth shade. */
export function buildShadeLamp(foot = '#8a6b3c') {
    return join([
        piece(pipe(.075, .02, .085, 20), foot, [0, .01, 0]), piece(new SphereGeometry(.07, 18, 12), foot, [0, .11, 0], [0, 0, 0], [1, 1.25, 1]), piece(pipe(.012, .22, .018, 10), foot, [0, .27, 0]),
        piece(new CylinderGeometry(.11, .185, .22, 28, 1, true), '#fff0d0', [0, .44, 0]), piece(new CylinderGeometry(.107, .182, .218, 28, 1, true).scale(-1, 1, 1), '#fff6df', [0, .44, 0]),
        piece(new TorusGeometry(.185, .004, 5, 28), '#c9a96a', [0, .33, 0], AHEAD), piece(new TorusGeometry(.11, .004, 5, 28), '#c9a96a', [0, .55, 0], AHEAD),
    ]);
}
