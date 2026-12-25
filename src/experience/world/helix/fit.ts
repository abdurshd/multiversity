/* Fittings of Helix Labs and of Northgate, in metres and facing +z: desks with their screens, chairs, server cabinets, pumps, pipes and drones. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { join, piece, pipe, type Triple } from '../../battle/machines';

const STEEL = '#8d99a5', DARK = '#1c2127', SHELL = '#d9dee2', GRAPHITE = '#343c45', OAK = '#a98258';
export const box = (w: number, h: number, d: number, r = .012) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const hose = (points: Triple[], radius: number, colour: string, sides = 10, steps = 36) =>
    piece(new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), steps, radius, sides), colour);
const ACROSS: Triple = [0, 0, Math.PI / 2], AHEAD: Triple = [Math.PI / 2, 0, 0];

/** A flat ring segment lying down: from one radius to another, between two angles measured from +z. */
function arc(inner: number, outer: number, half: number, thick: number) {
    const s = new Shape(), at = (r: number, a: number) => new Vector2(Math.sin(a) * r, Math.cos(a) * r);
    s.moveTo(...at(inner, -half).toArray());
    for (let i = 0; i <= 28; i++) s.lineTo(...at(outer, -half + i / 28 * half * 2).toArray());
    for (let i = 0; i <= 28; i++) s.lineTo(...at(inner, half - i / 28 * half * 2).toArray());
    return new ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 4 }).rotateX(Math.PI / 2);
}

/** One picture on a desk or wall: its middle, its turn and lean, its size and which page of the screen book it shows. */
export interface Lit { at: Triple; turn?: number; lean?: number; w: number; h: number; page: number }

const HUB = -1;
/** The three screens of a desk, on arms along its curve. */
export const deskScreens = (pages: [number, number, number]): Lit[] => [-1, 0, 1].map((k): Lit => {
    const a = k * .46;
    return { at: [Math.sin(a) * 1.782, 1.13, HUB + Math.cos(a) * 1.782], turn: a + Math.PI, lean: -.06, w: .66, h: .39, page: pages[k + 1] };
});

/** A curved desk; whoever works at it sits at the origin and looks along +z. */
export function buildDesk() {
    const out: BufferGeometry[] = [];
    const lay = (g: BufferGeometry, colour: string, y: number) => piece(g, colour, [0, y, HUB]);
    out.push(lay(arc(1.37, 2.12, .62, .035), OAK, .755), lay(arc(1.35, 2.14, .625, .02), DARK, .715));
    // the curved front and two legs of steel plate
    for (let i = 0; i < 9; i++) {
        const a = -.56 + i * .14;
        out.push(piece(box(.31, .5, .03), i % 2 ? '#2c343c' : GRAPHITE, [Math.sin(a) * 2.06, .43, HUB + Math.cos(a) * 2.06], [0, a, 0]));
    }
    for (const s of [-1, 1]) out.push(piece(box(.04, .7, .56), STEEL, [Math.sin(s * .58) * 1.78, .36, HUB + Math.cos(.58) * 1.78], [0, s * .58, 0]), piece(box(.07, .03, .66), DARK, [Math.sin(s * .58) * 1.78, .015, HUB + Math.cos(.58) * 1.78], [0, s * .58, 0]));
    // screens on arms from one rail
    for (const k of [-1, 0, 1]) {
        const a = k * .46, r = 1.8, turn: Triple = [.06, a, 0];
        out.push(piece(box(.71, .44, .028, .014), DARK, [Math.sin(a) * r, 1.13, HUB + Math.cos(a) * r], turn));
        out.push(piece(box(.2, .2, .03), '#3b444d', [Math.sin(a) * (r + .025), 1.12, HUB + Math.cos(a) * (r + .025)], turn));
        out.push(piece(pipe(.018, .38, .018, 10), STEEL, [Math.sin(a) * (r + .07), .94, HUB + Math.cos(a) * (r + .07)]), piece(box(.16, .012, .16), STEEL, [Math.sin(a) * (r + .07), .765, HUB + Math.cos(a) * (r + .07)], [0, a, 0]));
    }
    // keyboard with rows of keys, mouse, mug, papers, headset
    out.push(piece(box(.44, .016, .15, .006), '#2a3037', [0, .77, .5]));
    for (let r = 0; r < 4; r++) out.push(piece(box(.41, .008, .026, .003), '#5b6670', [0, .782, .447 + r * .034]));
    out.push(piece(new SphereGeometry(1, 14, 8), '#2a3037', [.32, .775, .5], [0, 0, 0], [.03, .018, .05]));
    out.push(piece(pipe(.037, .09, .032, 18), '#e2e5e4', [-.42, .81, .56]), piece(new TorusGeometry(.026, .006, 6, 14), '#e2e5e4', [-.462, .812, .56]), piece(pipe(.033, .004, .033, 16), '#4a2e1c', [-.42, .852, .56]));
    out.push(piece(box(.21, .008, .297, .002), '#f2f1ea', [.62, .764, .42], [0, .5, 0]), piece(box(.21, .008, .297, .002), '#e6e7e2', [.6, .772, .43], [0, .3, 0]));
    out.push(piece(new TorusGeometry(.075, .009, 7, 20, Math.PI * 1.2), DARK, [-.68, .84, .4], [.4, .5, -.3]));
    return join(out);
}

/** A task chair; the sitter's hips are over the origin and they look along +z. */
export function buildTaskChair() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2;
        out.push(piece(box(.045, .035, .3), STEEL, [Math.sin(a) * .16, .09, Math.cos(a) * .16], [.06, a, 0]), piece(new SphereGeometry(.032, 10, 8), DARK, [Math.sin(a) * .3, .035, Math.cos(a) * .3]));
    }
    out.push(piece(pipe(.026, .3, .026, 12), STEEL, [0, .25, 0]), piece(box(.5, .075, .48, .035), '#2b3a47', [0, .43, 0]));
    out.push(piece(box(.46, .56, .05, .025), '#2b3a47', [0, .86, -.27], [-.12, 0, 0]), piece(box(.06, .4, .03), STEEL, [0, .62, -.3], [-.1, 0, 0]));
    for (const s of [-1, 1]) out.push(piece(box(.035, .2, .04), STEEL, [s * .29, .54, -.04]), piece(box(.07, .03, .28, .014), DARK, [s * .29, .65, .02]));
    return join(out);
}

/** A server cabinet: 0.62 wide, 2.14 high. Its lamps are drawn by `Lamps` in front of the mesh door. */
export function buildRack() {
    const out: BufferGeometry[] = [piece(box(.62, 2.14, 1.02, .01), '#171b20', [0, 1.07, -.02])];
    for (const s of [-1, 1]) out.push(piece(box(.035, 2.12, .05), '#49535d', [s * .295, 1.07, .5]));
    for (const y of [.03, 2.11]) out.push(piece(box(.62, .06, .05), '#49535d', [0, y, .5]));
    for (let i = 0; i < 21; i++) out.push(piece(new BoxGeometry(.54, .072, .02), i % 7 === 3 ? '#2f3942' : '#222930', [0, .12 + i * .0935, .492]), piece(new BoxGeometry(.54, .006, .03), '#3d4750', [0, .165 + i * .0935, .494]));
    out.push(piece(box(.02, .26, .03), '#c5ced6', [.262, 1.1, .53]), piece(box(.62, .05, .3), '#2b333b', [0, 2.17, -.2]));
    return join(out);
}

/** A tall podium with a slanting screen and a microphone. Whoever speaks stands at its +z side. */
export function buildLectern() {
    const profile = new Shape([[-.16, 0], [.2, 0], [.14, .9], [.24, 1.02], [-.2, 1.2], [-.24, 1.14], [-.1, .9]].map(([z, y]) => new Vector2(z, y)));
    const body = new ExtrudeGeometry(profile, { depth: .56, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }).translate(0, 0, -.28).rotateY(-Math.PI / 2);
    return join([
        piece(body, GRAPHITE), piece(box(.74, .04, .6), DARK, [0, .02, .02]), piece(box(.6, .02, .44), '#0e1216', [0, 1.128, .02], [.39, 0, 0]), piece(box(.012, .8, .32), '#9fb2c0', [.3, .5, .02]), piece(box(.012, .8, .32), '#9fb2c0', [-.3, .5, .02]),
        hose([[.2, 1.13, -.06], [.2, 1.3, -.08], [.14, 1.42, 0], [.08, 1.46, .1]], .008, STEEL, 8, 18), piece(new SphereGeometry(.024, 12, 8), DARK, [.076, 1.462, .11], [0, 0, 0], [1, 1, 1.4]),
    ]);
}

/** The round stage Juno floats over: three steps, a grating and the collar of its field coil. */
export function buildDais() {
    const out: BufferGeometry[] = [];
    const ring = (r0: number, r1: number, y0: number, y1: number, colour: string) => out.push(piece(new LatheGeometry([[r0, y0], [r1, y0], [r1, y1 - .02], [r1 - .02, y1], [r0, y1]].map(([r, y]) => new Vector2(r, y)), 72), colour));
    ring(0, 2.2, 0, .1, '#39434e'); ring(0, 1.92, .1, .2, '#303944'); ring(.95, 1.22, .2, .34, '#55616d'); ring(1.0, 1.16, .34, .42, '#a9793f');
    out.push(piece(pipe(.98, .02, .98, 48), '#0c1014', [0, .205, 0]));
    for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2;
        out.push(piece(new BoxGeometry(.02, .015, .98), '#39434e', [Math.sin(a) * .49, .222, Math.cos(a) * .49], [0, a, 0]));
        out.push(piece(box(.07, .16, .12), i % 2 ? '#8d99a5' : '#6c7782', [Math.sin(a) * 1.28, .28, Math.cos(a) * 1.28], [0, a, 0]));
    }
    for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + .39, c = Math.cos(a), s = Math.sin(a);
        out.push(hose([[s * 1.3, .3, c * 1.3], [s * 1.5, .36, c * 1.5], [s * 1.75, .24, c * 1.75], [s * 2.08, .13, c * 2.08], [s * 2.5, .05, c * 2.5]], .035, i % 2 ? '#1c2127' : '#8a5a2c', 8, 20));
    }
    return join(out);
}

/** The machine above it: a lens of coils on struts, hung from the ceiling at the origin, its mouth 1.5 m below. */
export function buildCrown() {
    const out: BufferGeometry[] = [];
    out.push(piece(pipe(.34, .9, .5, 32), '#404a55', [0, -.45, 0]), piece(pipe(.52, .12, .52, 40), '#7d8995', [0, -.94, 0]));
    for (const [r, y, t, c] of [[.6, -1.06, .05, '#a9793f'], [.76, -1.18, .045, '#8d99a5'], [.92, -1.3, .05, '#a9793f'], [1.1, -1.44, .06, '#5a6672']] as const) out.push(piece(new TorusGeometry(r, t, 10, 56), c, [0, y, 0], AHEAD));
    for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        out.push(hose([[s * .4, -.7, c * .4], [s * .7, -1.0, c * .7], [s * 1.1, -1.42, c * 1.1]], .025, '#5a6672', 6, 10));
        if (i % 2) out.push(hose([[s * .3, -.1, c * .3], [s * .9, -.35, c * .9], [s * 1.7, -.2, c * 1.7], [s * 2.6, .1, c * 2.6]], .04, i % 4 === 1 ? '#1c2127' : '#7a4f2a', 8, 18));
    }
    return join(out);
}

/** A cooling pump on its bed: motor, volute, flanges and a gauge. Lies along z. */
export function buildPump() {
    const out: BufferGeometry[] = [piece(box(1, .14, 2.2, .02), '#4a5560', [0, .1, 0])];
    out.push(piece(pipe(.34, .95, .34, 28), '#2f6f9c', [0, .66, -.42], AHEAD), piece(pipe(.36, .1, .36, 28), '#26587c', [0, .66, -.92], AHEAD));
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; out.push(piece(new BoxGeometry(.02, .05, .8), '#26587c', [Math.sin(a) * .35, .66 + Math.cos(a) * .35, -.42], [0, 0, -a])); }
    out.push(piece(pipe(.09, .34, .09, 16), '#c5ced6', [0, .66, .2], AHEAD), piece(new TorusGeometry(.3, .17, 14, 32), '#2f6f9c', [0, .66, .55]), piece(pipe(.3, .3, .3, 28), '#2f6f9c', [0, .66, .55], AHEAD));
    out.push(piece(pipe(.17, .8, .17, 22), '#aab4bd', [.3, 1.2, .55]), piece(pipe(.25, .06, .25, 22), '#7d8995', [.3, 1.58, .55]), piece(pipe(.18, .5, .18, 22), '#aab4bd', [0, .66, .95], AHEAD), piece(pipe(.26, .06, .26, 22), '#7d8995', [0, .66, 1.18], AHEAD));
    for (const z of [-.7, -.15, .5]) for (const s of [-1, 1]) out.push(piece(box(.12, .24, .12), '#4a5560', [s * .26, .26, z]));
    out.push(piece(pipe(.09, .04, .09, 20), '#f0f3f3', [-.22, 1.06, .5], [Math.PI / 2, 0, 0]), piece(pipe(.012, .3, .012, 8), STEEL, [-.22, .92, .48]));
    return join(out);
}

/** A hand wheel on a pipe, its axis along +x. */
export function buildValve() {
    const out: BufferGeometry[] = [piece(new TorusGeometry(.32, .028, 10, 36), '#c8432a', [.3, 0, 0], [0, Math.PI / 2, 0]), piece(pipe(.055, .1, .055, 16), '#c8432a', [.3, 0, 0], ACROSS), piece(pipe(.024, .5, .024, 10), '#c5ced6', [.1, 0, 0], ACROSS), piece(pipe(.13, .2, .1, 18), '#7d8995', [-.12, 0, 0], ACROSS)];
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; out.push(piece(box(.024, .3, .034), '#c8432a', [.3, Math.cos(a) * .16, Math.sin(a) * .16], [a, 0, 0])); }
    return join(out);
}

/** A straight run of insulated pipe along z with flanges and hangers. */
export const buildPipeRun = (long: number, radius: number, colour: string, step = 2.6) => () => {
    const out: BufferGeometry[] = [piece(pipe(radius, long, radius, 22), colour, [0, 0, 0], AHEAD)];
    for (let z = -long / 2 + step / 2; z < long / 2; z += step) out.push(piece(pipe(radius * 1.32, .05, radius * 1.32, 22), '#8d99a5', [0, 0, z], AHEAD), piece(pipe(radius * 1.32, .05, radius * 1.32, 22), '#8d99a5', [0, 0, z + .07], AHEAD));
    return join(out);
};

/** A folded combat drone on its cradle: four ducted rotors, a faceted body and one eye at +z. */
export function buildDrone() {
    const out: BufferGeometry[] = [];
    const body = new Shape([[-.34, .02], [-.26, .13], [.1, .16], [.34, .07], [.38, 0], [.3, -.07], [-.28, -.06]].map(([z, y]) => new Vector2(z, y)));
    out.push(piece(new ExtrudeGeometry(body, { depth: .2, bevelEnabled: true, bevelSize: .035, bevelThickness: .045, bevelSegments: 1 }).translate(0, 0, -.1).rotateY(-Math.PI / 2), '#2b3138'));
    out.push(piece(box(.12, .02, .3), '#4d5863', [0, .185, -.04]), piece(new SphereGeometry(.062, 16, 12), '#0c0e11', [0, -.03, .35]), piece(pipe(.018, .3, .018, 8), '#14171b', [.1, -.12, .22], AHEAD));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const x = sx * .46, z = sz * .34;
        out.push(piece(box(.36, .035, .06), '#3b444d', [sx * .28, .06, sz * .24], [0, -sx * sz * .5, 0]), piece(new TorusGeometry(.2, .022, 8, 28), '#1c2127', [x, .07, z], AHEAD), piece(pipe(.035, .08, .035, 12), '#59646f', [x, .07, z]));
        for (const t of [.4, 1.97]) out.push(piece(box(.36, .008, .03), '#7d8995', [x, .105, z], [.1, t, 0]));
        out.push(piece(pipe(.012, .2, .012, 6), '#59646f', [sx * .14, -.14, sz * .2], [0, 0, sx * .3]));
    }
    return join(out);
}

/** A bay of the drone store: posts, cradles and a charging rail; 1.5 wide, four high. */
export function buildCradle() {
    const out: BufferGeometry[] = [];
    for (const x of [-.75, .75]) for (const z of [-.42, .42]) out.push(piece(box(.06, 4.1, .06), '#59646f', [x, 2.05, z]));
    for (let i = 0; i < 4; i++) {
        const y = .5 + i * 1;
        out.push(piece(box(1.5, .05, .06), '#d2a51f', [0, y - .04, .42]), piece(box(1.5, .05, .06), '#59646f', [0, y - .04, -.42]));
        for (const x of [-.3, .3]) out.push(piece(box(.06, .06, .84), '#3b444d', [x, y, 0]), piece(box(.12, .05, .16), '#1c2127', [x, y + .05, 0]));
        out.push(piece(box(.14, .22, .06), '#2b3138', [.62, y + .16, .4]));
    }
    return join(out);
}

/** Stops a crowd or a machine: a post with a retracting belt. */
export const buildPost = () => join([piece(pipe(.16, .03, .17, 24), DARK, [0, .015, 0]), piece(pipe(.03, .95, .03, 14), SHELL, [0, .49, 0]), piece(pipe(.04, .07, .04, 14), DARK, [0, .97, 0]), piece(new CylinderGeometry(.03, .04, .02, 14), SHELL, [0, 1.01, 0])]);
