/* Machines of the vaccine plant, in metres. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { box, DARK, SHELL, STEEL } from './clinic';

const POLISH = '#c4cdd1', BLUE = '#2f6f9c', YELLOW = '#e2a81f';
const lathe = (points: [number, number][], sides = 40) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
const bend = (points: Triple[], radius: number, tone: string) => piece(new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p)), false, 'catmullrom', .12), 40, radius, 12), tone);
const flange = (at: Triple, turn: Triple, r: number) => piece(pipe(r * 1.7, .03, r * 1.7, 20), STEEL, at, turn);

/** A bioreactor on legs: dished ends, a jacket, a manway, a sight glass, a stirrer's motor and its pipes. */
export function buildReactor() {
    const out: BufferGeometry[] = [piece(lathe([[0, .62], [.18, .64], [.5, .78], [.74, 1], [.8, 1.18], [.8, 2.9], [.74, 3.08], [.5, 3.28], [.2, 3.38], [0, 3.4]], 56), POLISH)];
    for (const y of [1.2, 1.62, 2.04, 2.46, 2.88]) out.push(piece(new TorusGeometry(.805, .014, 8, 60), '#9aa5aa', [0, y, 0], [Math.PI / 2, 0, 0]));
    out.push(piece(lathe([[.83, 1.3], [.845, 1.33], [.845, 2.3], [.83, 2.33]], 56), '#b4bec3'));
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .78, x = Math.sin(a) * .7, z = Math.cos(a) * .7; out.push(piece(pipe(.05, 1.3, .05, 14), STEEL, [x, .65, z]), piece(pipe(.1, .03, .1, 16), STEEL, [x, .015, z]), piece(box(.16, .3, .05), STEEL, [x * 1.03, 1.2, z * 1.03], [0, a, 0])); }
    out.push(piece(pipe(.1, .3, .12, 20), STEEL, [0, 3.5, 0]), piece(pipe(.16, .42, .16, 24), BLUE, [0, 3.84, 0]), piece(pipe(.17, .05, .12, 24), DARK, [0, 4.07, 0]));
    for (let i = 0; i < 12; i++) out.push(piece(new BoxGeometry(.012, .34, .03), '#255a80', [Math.sin(i / 12 * 6.28) * .165, 3.84, Math.cos(i / 12 * 6.28) * .165], [0, i / 12 * 6.28, 0]));
    // manway with its clamps, and a lit sight glass
    out.push(piece(pipe(.22, .08, .22, 30), STEEL, [0, 2.66, .8], [Math.PI / 2, 0, 0]), piece(new TorusGeometry(.2, .02, 8, 30), '#8d999e', [0, 2.66, .845])); for (let i = 0; i < 6; i++) out.push(piece(box(.05, .09, .05), '#59646a', [Math.sin(i * 1.047) * .22, 2.66 + Math.cos(i * 1.047) * .22, .85], [0, 0, -i * 1.047]));
    out.push(piece(new TorusGeometry(.075, .018, 8, 24), STEEL, [.42, 2.0, .73], [0, .52, 0]), piece(pipe(.07, .02, .07, 24), '#e8b45a', [.42, 2.0, .73], [Math.PI / 2, 0, -.52]));
    // pipes: out of the bottom, up the side and away over the top
    out.push(bend([[0, .66, 0], [0, .4, 0], [.02, .34, .2], [.02, .34, 1.0], [.02, .4, 1.1], [.02, .95, 1.1]], .035, STEEL), flange([0, .5, 0], [0, 0, 0], .035), bend([[.34, 3.3, .1], [.34, 3.7, .1], [.4, 3.86, .1], [1.2, 3.86, .1]], .045, STEEL), bend([[-.34, 3.3, .1], [-.34, 3.62, .1], [-.42, 3.74, .1], [-1.2, 3.74, .1]], .03, BLUE), bend([[-.5, 3.2, -.1], [-.55, 3.5, -.1], [-.7, 3.56, -.1], [-1.2, 3.56, -.1]], .024, '#3f9a6a'));
    out.push(piece(pipe(.06, .05, .06, 20), '#f2f4f2', [.24, 3.52, .3], [1.2, 0, 0]), piece(pipe(.012, .16, .012, 8), STEEL, [.24, 3.42, .27]));
    // control cabinet beside it
    out.push(piece(box(.5, .7, .16, .02), SHELL, [-.98, 1.75, .62], [0, -.2, 0]), piece(pipe(.03, 1.45, .03, 10), STEEL, [-.98, .72, .58]));
    return join(out);
}

/** The working deck in front of the tanks, with grating, rails and a stair at each end. */
export function buildGantry(long = 7.6) {
    const out: BufferGeometry[] = [], y = 1.14, half = long / 2;
    for (const z of [-.42, .42]) out.push(piece(box(long, .14, .05, .005), '#6f7c82', [0, y - .08, z]));
    for (let i = 0; i <= long * 14; i++) out.push(piece(new BoxGeometry(.012, .03, .82), '#8a969b', [-half + i / 14, y, 0]));
    for (let i = 0; i <= 5; i++) { const x = -half + i / 5 * long; out.push(piece(pipe(.035, y, .035, 12), '#6f7c82', [x, y / 2, .36])); }
    for (let i = 0; i <= 10; i++) out.push(piece(pipe(.018, .95, .018, 10), YELLOW, [-half + i / 10 * long, y + .48, .42]));
    for (const h of [.95, .5]) out.push(piece(pipe(.018, long, .018, 10), YELLOW, [0, y + h, .42], [0, 0, Math.PI / 2])); out.push(piece(box(long, .1, .012), YELLOW, [0, y + .06, .43]));
    for (const s of [-1, 1]) {
        for (let i = 0; i < 6; i++) out.push(piece(box(.24, .03, .8), '#8a969b', [s * (half + .16 + i * .24), y - .18 - i * .185, 0]));
        for (const z of [-.42, .42]) out.push(piece(box(1.72, .14, .04, .005), '#6f7c82', [s * (half + .74), y / 2 - .02, z], [0, 0, -s * .656]), piece(pipe(.018, 1.76, .018, 10), YELLOW, [s * (half + .74), y / 2 + .92, z], [0, 0, Math.PI / 2 - s * .656]), piece(pipe(.018, .95, .018, 10), YELLOW, [s * (half + 1.4), .56, z]));
    }
    return join(out);
}

/** The filling line: a stainless bed 6.6 m long, a washing tunnel, a star wheel, needles, a capper and a tray at the end. Along z. */
export function buildFiller() {
    const out: BufferGeometry[] = [piece(box(.86, .5, 6.6, .02), POLISH, [0, .56, 0]), piece(box(.94, .04, 6.7, .01), '#dfe5e6', [0, .83, 0])], l = 3.3;
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) out.push(piece(pipe(.03, .3, .03, 12), STEEL, [s * .36, .16, -l + .3 + i * .857]), piece(pipe(.06, .02, .06, 14), DARK, [s * .36, .01, -l + .3 + i * .857]));
    for (let i = 0; i < 9; i++) out.push(piece(box(.012, .4, .66, .004), i % 3 ? '#b4bec3' : '#a9b4b9', [.436, .56, -l + .42 + i * .72]), piece(box(.02, .02, .14), DARK, [.445, .68, -l + .42 + i * .72]));
    // rails that guide the vials
    for (const x of [-.13, .13]) out.push(piece(box(.012, .05, 6.4), STEEL, [x, .89, 0]));
    // the washing and drying tunnel at the far end
    out.push(piece(box(.8, .8, 1.5, .03), SHELL, [0, 1.26, -2.4]), piece(box(.84, .1, 1.56, .02), BLUE, [0, 1.7, -2.4]), piece(box(.02, .34, .9, .004), DARK, [.41, 1.3, -2.4]), piece(pipe(.13, 1.6, .13, 20), POLISH, [0, 2.5, -2.4]), piece(box(.3, .22, .03), '#1a2024', [0, .98, -1.64]));
    // star wheel
    out.push(piece(pipe(.24, .03, .24, 32), '#e9eef0', [-.24, .92, -1.1])); for (let i = 0; i < 14; i++) out.push(piece(pipe(.022, .034, .022, 10), '#59646a', [-.24 + Math.sin(i * .449) * .225, .922, -1.1 + Math.cos(i * .449) * .225]));
    // capper at the near end with its bowl of caps
    out.push(piece(pipe(.05, .9, .05, 14), STEEL, [-.3, 1.28, 2]), piece(box(.5, .3, .44, .03), SHELL, [-.06, 1.68, 2]), piece(lathe([[.03, 1.84], [.12, 1.86], [.25, 2.06], [.26, 2.1], [.24, 2.1]], 30), POLISH, [-.06, 0, 2]), piece(pipe(.05, .36, .03, 14), STEEL, [0, 1.36, 2]), bend([[.12, 1.94, 2.1], [.26, 1.8, 2.24], [.14, 1.3, 2.18], [.02, 1.12, 2.06]], .014, '#9fb0b6'));
    // guards of clear plastic on a steel frame
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) out.push(piece(box(.035, 1.05, .035, .004), STEEL, [s * .42, 1.36, -1.55 + i * .93]));
    for (const s of [-1, 1]) out.push(piece(box(.035, .035, 4.7, .004), STEEL, [s * .42, 1.89, .78]));
    // a tower of signal lamps and an operator's arm
    out.push(piece(pipe(.012, .3, .012, 8), STEEL, [.36, 2.05, 1.7])); for (const [y, tone] of [[2.22, '#3fbf7a'], [2.29, '#e8b43a'], [2.36, '#c8403a']] as const) out.push(piece(pipe(.035, .065, .035, 18), tone, [.36, y, 1.7]));
    out.push(bend([[.4, 1.86, .8], [.62, 1.9, .8], [.7, 1.76, .8], [.7, 1.62, .8]], .02, STEEL), piece(box(.06, .34, .5, .015), DARK, [.7, 1.46, .8]));
    return join(out);
}
/** Eight needles on a bar, which dip into the vials. */
export function buildNeedles() {
    const out: BufferGeometry[] = [piece(box(.3, .09, 1.0, .015), SHELL, [0, .34, 0]), piece(box(.1, .4, .1), STEEL, [-.3, .3, 0])];
    for (let i = 0; i < 8; i++) out.push(piece(pipe(.013, .13, .013, 10), STEEL, [0, .24, -.42 + i * .12]), piece(pipe(.004, .16, .004, 8), '#dfe5e6', [0, .1, -.42 + i * .12]), bend([[0, .38, -.42 + i * .12], [-.02, .6, -.42 + i * .12], [-.22, .68, -.42 + i * .12]], .007, '#dbe9ee'));
    return join(out);
}
/** A little glass bottle, its stopper and its purple cap. */
export const buildVialGlass = () => join([piece(lathe([[0, 0], [.026, 0], [.028, .004], [.028, .055], [.014, .068], [.014, .078], [0, .078]], 14), '#e4f2f7')]);
export const buildVialCap = () => join([piece(pipe(.017, .014, .017, 14), '#c9d2d6', [0, .083, 0]), piece(pipe(.0165, .008, .0165, 14), '#6f4fa8', [0, .094, 0]), piece(pipe(.026, .034, .026, 14), '#eef6f8', [0, .02, 0])]);

/** An upright freezer at seventy below. Its door faces +z. */
export function buildFreezer() {
    const out: BufferGeometry[] = [piece(box(1.02, 1.86, .86, .03), '#eef1f2', [0, 1.05, 0]), piece(box(.98, 1.5, .07, .02), '#f8faf9', [0, .98, .46]), piece(box(1.02, .24, .9, .02), BLUE, [0, 1.94, .02]), piece(box(.06, .5, .07, .02), STEEL, [-.4, 1.05, .53]), piece(box(.12, .08, .06), '#59646a', [-.38, 1.32, .5])];
    for (let i = 0; i < 9; i++) out.push(piece(new BoxGeometry(.84, .008, .01), '#8d999e', [0, .13 + i * .014, .445]));
    for (const x of [-.42, .42]) out.push(piece(pipe(.04, .05, .04, 14), DARK, [x, .06, .3], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 3; i++) out.push(piece(box(.04, .1, .06), STEEL, [.5, .45 + i * .52, .44]));
    // frost where the door closes
    for (const [x, y, w, h] of [[0, 1.745, .98, .02], [.495, .98, .014, 1.5], [-.495, .98, .014, 1.5]]) out.push(piece(box(w, h, .05, .004), '#ffffff', [x, y, .455]));
    return join(out);
}

/** A counterbalance forklift. It drives towards +z; `lift` is the height of its forks. */
export function buildForklift(lift = .1) {
    const out: BufferGeometry[] = [];
    const side = slab([[-1.0, .28], [-1.0, .82], [-.9, 1.0], [-.45, 1.02], [-.38, .72], [.1, .6], [.34, .62], [.5, .9], [.62, .9], [.7, .5], [.7, .28]], .84, .03);
    out.push(piece(side, YELLOW, [0, 0, 0], [0, -Math.PI / 2, 0]), piece(box(.98, .56, .34, .08), '#3a4146', [0, .62, -.98]), piece(box(1, .1, 1.5, .02), '#2b3238', [0, .28, -.05]));
    for (const [z, r, w] of [[.42, .3, .24], [-.68, .24, .2]]) for (const s of [-1, 1]) out.push(piece(new TorusGeometry(r * .7, r * .3, 12, 30), '#15181a', [s * .44, r, z], [0, Math.PI / 2, 0], [1, 1, w / (r * .6)]), piece(pipe(r * .56, w * .8, r * .56, 24), '#d8dcd8', [s * .45, r, z], [0, 0, Math.PI / 2]), piece(pipe(r * .2, w * .92, r * .2, 14), '#59646a', [s * .45, r, z], [0, 0, Math.PI / 2]));
    // overhead guard, seat, wheel
    for (const s of [-1, 1]) out.push(bend([[s * .42, .9, .58], [s * .42, 1.5, .44], [s * .4, 2.02, .22], [s * .4, 2.08, .1], [s * .4, 2.08, -.7], [s * .41, 1.95, -.84], [s * .42, 1.0, -.92]], .032, '#2b3238'));
    for (let i = 0; i < 7; i++) out.push(piece(box(.8, .03, .035), '#2b3238', [0, 2.09, .1 - i * .135]));
    out.push(piece(box(.46, .1, .46, .04), '#1c2124', [0, .8, -.18]), piece(box(.44, .5, .1, .04), '#1c2124', [0, 1.1, -.42], [-.14, 0, 0]), piece(pipe(.025, .5, .025, 10), DARK, [0, .98, .36], [-.5, 0, 0]), piece(new TorusGeometry(.15, .016, 8, 28), DARK, [0, 1.2, .24], [1.07, 0, 0]));
    // mast, chains, carriage, load guard, forks
    for (const s of [-1, 1]) {
        out.push(piece(box(.07, 2.1, .12, .008), '#39424a', [s * .3, 1.14, .8]), piece(box(.05, 2.0, .08, .006), '#59646a', [s * .23, 1.14 + lift * .4, .8]), piece(pipe(.03, 1.7, .03, 12), '#c8cfd2', [s * .15, 1.0, .78]), piece(new BoxGeometry(.02, 1.5, .012), '#22282c', [s * .08, 1.2, .83]));
        out.push(piece(box(.11, .48, .05, .006), '#22282c', [s * .24, lift + .22, .93]), piece(box(.11, .04, 1.08, .006), '#22282c', [s * .24, lift, 1.45]));
    }
    out.push(piece(box(.68, .07, .1), '#39424a', [0, 2.16, .8]), piece(box(.7, .07, .1), '#39424a', [0, .2, .8]), piece(box(.84, .08, .04), '#22282c', [0, lift + .4, .89]), piece(box(.84, .08, .04), '#22282c', [0, lift + .12, .89]));
    for (let i = 0; i < 7; i++) out.push(piece(box(.022, .5, .022), '#22282c', [-.39 + i * .13, lift + .68, .89])); out.push(piece(box(.84, .035, .03), '#22282c', [0, lift + .94, .89]));
    for (const s of [-1, 1]) out.push(piece(pipe(.07, .06, .06, 20), '#e9edee', [s * .36, 1.86, .52], [Math.PI / 2, 0, 0])); out.push(piece(pipe(.05, .1, .05, 16), '#e8862a', [0, 2.17, -.6]), piece(box(.4, .12, .01), '#f4f2e6', [0, .72, -1.155]));
    return join(out);
}

/** A wooden pallet of cold boxes, three by two and `tiers` high, strapped, each with its label. */
export function buildColdPallet(tiers = 4) {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 7; i++) out.push(piece(box(.13, .022, 1.0, .003), i % 2 ? '#c49a62' : '#b98d56', [-.535 + i * .178, .133, 0]));
    for (const z of [-.44, 0, .44]) { out.push(piece(box(1.2, .022, .1, .003), '#a87e4a', [0, .111, z]), piece(box(1.2, .02, .1, .003), '#a87e4a', [0, .012, z])); for (const x of [-.53, 0, .53]) out.push(piece(box(.14, .078, .1, .003), '#a87e4a', [x, .061, z])); }
    for (let t = 0; t < tiers; t++) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) {
        const x = (i - 1) * .392, z = (k - .5) * .49, y = .146 + t * .36 + .178, s = k ? 1 : -1;
        out.push(piece(box(.386, .352, .484, .012), t % 2 ? '#eef1f0' : '#e6eae9', [x, y, z]), piece(box(.39, .05, .488, .006), BLUE, [x, y + .11, z]));
        out.push(piece(new BoxGeometry(.17, .11, .004), '#ffffff', [x + .06, y - .05, z + s * .2435]), piece(new BoxGeometry(.05, .05, .004), '#2a8fc0', [x - .11, y - .05, z + s * .2435]));
        for (let q = 0; q < 6; q++) out.push(piece(new BoxGeometry(q % 2 ? .008 : .014, .04, .005), DARK, [x + .0 + q * .022, y - .07, z + s * .244]));
        if (i !== 1) out.push(piece(new BoxGeometry(.004, .12, .17), '#ffffff', [x + (i - 1) * .1945, y - .04, z]));
    }
    for (const x of [-.39, .39]) out.push(piece(new BoxGeometry(.02, tiers * .36 + .01, .99), '#2b3f4c', [x, .146 + tiers * .18, 0]));
    return join(out);
}

/** A loading dock let into the wall: rubber cushions, a rolled-up door and the back of a cold truck. Faces +z. */
export function buildDock() {
    const out: BufferGeometry[] = [piece(box(3.1, .5, .3, .02), '#39424a', [0, 3.35, .5]), piece(box(3.0, .26, .9, .01), '#4a545a', [0, .06, .2])];
    for (const s of [-1, 1]) {
        out.push(piece(box(.42, 3.1, .4, .06), '#22282c', [s * 1.32, 1.56, .5]), piece(box(.16, .9, .18, .02), YELLOW, [s * 1.66, .45, .82]), piece(box(.05, 2.9, 1.0), '#dfe5e6', [s * 1.09, 1.6, 0]));
        for (let i = 0; i < 4; i++) out.push(piece(box(.165, .09, .185), DARK, [s * 1.66, .14 + i * .24, .82])); for (let i = 0; i < 6; i++) out.push(piece(box(.02, 2.8, .03), '#c4cdd1', [s * 1.06, 1.6, -.42 + i * .16]));
    }
    for (let i = 0; i < 9; i++) out.push(piece(box(.23, 2.9, .03), i % 2 ? '#e6eaea' : '#d3dadb', [-1 + i * .25, 1.6, -.46]));
    out.push(piece(box(2.2, .05, 1.0), '#e6eaea', [0, 3.0, 0]), piece(pipe(.16, 2.3, .16, 20), '#b4bec3', [0, 3.0, .36], [0, 0, Math.PI / 2])); for (let i = 0; i < 8; i++) out.push(piece(new CylinderGeometry(.163, .163, .012, 20), '#8d999e', [-1 + i * .285, 3.0, .36], [0, 0, Math.PI / 2]));
    out.push(piece(box(.2, .46, .1, .02), DARK, [1.7, 2.1, .55]), piece(new SphereGeometry(.01, 6, 4), DARK));
    return join(out);
}
