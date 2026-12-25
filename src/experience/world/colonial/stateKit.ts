/* What stands in the great rooms of 1776 to 1787: the Assembly Room in Philadelphia, the King's audience room in London
   and the King's cabinet at Versailles. In metres; fronts to +z. */
import {
    BoxGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, LatheGeometry, PlaneGeometry, RepeatWrapping, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry,
    TubeGeometry, Vector2, Vector3, type BufferGeometry,
} from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';
import type { Laid } from '../floors';
import { candelabrum, flames } from '../revolution/hallKit';

const FLAT: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const box = (w: number, h: number, d: number, tone: string, at: Triple, turn?: Triple) => piece(new BoxGeometry(w, h, d), tone, at, turn);
const turned = (points: [number, number][], sides = 18) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
const bent = (points: Triple[], r: number, n = 12) => new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), n, r, 7);
const put = (parts: BufferGeometry[], at: Triple, turn = 0) => parts.map(g => g.rotateY(turn).translate(...at));
const GILT = '#c39a48', BRASS = '#b08a45', LINEN = '#efe5cc', GREEN = '#3f5d49';

/** Cloth that covers a table to the floor, in soft folds. */
function baize(long: number, deep: number, high: number, tone: string, dark: string) {
    const out: BufferGeometry[] = [box(long + .04, .03, deep + .04, tone, [0, high, 0])];
    for (const [wide, x, z, turn] of [[long, 0, deep / 2 + .02, 0], [long, 0, -deep / 2 - .02, Math.PI], [deep, long / 2 + .02, 0, Math.PI / 2], [deep, -long / 2 - .02, 0, -Math.PI / 2]] as const) {
        const g = new PlaneGeometry(wide, high - .06, Math.ceil(wide * 22), 5), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const down = .5 - p.getY(i) / (high - .06); p.setZ(i, (Math.sin(p.getX(i) * 21) * .022 + Math.sin(p.getX(i) * 8.3 + 1) * .02) * down + down * .035); }
        g.computeVertexNormals();
        out.push(piece(g, Math.abs(turn) === Math.PI / 2 ? dark : tone, [x, high / 2 + .03, z], [0, turn, 0]));
    }
    return out;
}

/** An inkstand with two quills. */
const inkstand = (at: Triple, metal = '#b9bcbc') => [box(.24, .018, .14, metal, [at[0], at[1] + .01, at[2]]), ...[-.07, .07].map(x => piece(turned([[.028, 0], [.032, .03], [.018, .045], [.022, .055]], 12), metal, [at[0] + x, at[1] + .018, at[2]])),
    ...[-.07, .07].map((x, i) => piece(new CapsuleGeometry(.004, .2, 2, 5), LINEN, [at[0] + x + (i ? .03 : -.03), at[1] + .15, at[2]], [.12, 0, i ? -.35 : .4], [1, 1, 3.4]))];
/** Loose written sheets. */
function sheets(at: Triple, n: number, seed: number, spread = .2) {
    const random = mulberry32(seed * 37), out: BufferGeometry[] = [];
    for (let i = 0; i < n; i++) {
        const x = at[0] + (random() - .5) * spread, z = at[2] + (random() - .5) * spread, t = (random() - .5) * 1.1, y = at[1] + .004 + i * .0035, c = Math.cos(t), s = Math.sin(t);
        out.push(box(.21, .003, .3, ['#efe6cf', '#e6dabd', '#f5eedb'][i % 3], [x, y, z], [0, t, 0]));
        if (i > n - 3) for (let k = 0; k < 8; k++) { const d = -.11 + k * .029; out.push(box(.15 - (k % 3) * .02, .001, .005, '#5b4b3b', [x + s * d, y + .002, z + c * d], [0, t, 0])); }
    }
    return out;
}
const book = (at: Triple, tone: string, turn = 0) => put([box(.17, .05, .24, tone, [0, .025, 0]), box(.165, .036, .232, '#e9dcbe', [.006, .025, 0])], at, turn);
/** A round hat laid down, its brim turned up on three sides. */
const tricorne = (at: Triple, turn = 0) => put([piece(new SphereGeometry(.1, 14, 8, 0, 6.3, 0, 1.6), '#1c1b1d', [0, .02, 0], [0, 0, 0], [1, 1, 1.1]), ...[0, 1, 2].map(i => piece(new BoxGeometry(.3, .075, .012), '#232225', [Math.sin(i * 2.094) * .115, .045, Math.cos(i * 2.094) * .115], [-.25, i * 2.094, 0]))], at, turn);

/** A Windsor chair: saddle seat, splayed legs, a bow with nine spindles. */
export function buildWindsor() {
    const paint = '#2f4038', worn = '#4a5b4b', out: BufferGeometry[] = [piece(new CapsuleGeometry(.2, .06, 4, 16).rotateZ(Math.PI / 2), worn, [0, .44, 0], [0, 0, 0], [1.05, .13, 1])];
    for (const x of [-1, 1]) for (const z of [-1, 1]) out.push(piece(turned([[.012, 0], [.018, .1], [.011, .14], [.022, .27], [.014, .32], [.016, .43]], 8), paint, [x * .2, 0, z * .17], [z * -.16, 0, x * .16]));
    for (const x of [-1, 1]) out.push(piece(pipe(.01, .3, .01, 6), paint, [x * .165, .19, 0], FLAT)); out.push(piece(pipe(.01, .32, .01, 6), paint, [0, .19, 0], ACROSS));
    out.push(piece(bent([[-.21, .45, -.13], [-.225, .72, -.2], [-.16, .93, -.26], [0, .99, -.275], [.16, .93, -.26], [.225, .72, -.2], [.21, .45, -.13]], .012, 26), paint));
    for (let i = -4; i <= 4; i++) { const x = i * .04, high = .53 * Math.sqrt(1 - (i / 5.6) ** 2); out.push(piece(pipe(.0055, high, .0045, 5), paint, [x * 1.08, .45 + high / 2, -.2], [-.14, 0, -x * .25])); }
    return join(out);
}

/** A delegate's table under green cloth, with the day's papers. `n` varies what lies on it. */
export function buildDelegateTable(n: number) {
    const random = mulberry32(n * 71 + 9), out = baize(1.5, .72, .76, GREEN, '#365040');
    out.push(...sheets([-.42, .775, .06], 4 + n % 3, n), ...sheets([.4, .775, .08], 3 + n % 4, n + 20), ...inkstand([0, .775, -.12]), ...candelabrum([n % 2 ? .66 : -.66, .775, -.22], 1, BRASS));
    if (n % 3 !== 1) out.push(...book([.12, .775, .16], ['#5c2a22', '#2c4135', '#6d5a38'][n % 3], random()), ...book([.13, .825, .15], ['#33304a', '#7a6a4c'][n % 2], random() * 2));
    if (n % 2) out.push(...tricorne([-.12, .775, .2], random() * 6)); else out.push(piece(pipe(.026, .3, .026, 9), LINEN, [.3, .8, .3], [0, .5, Math.PI / 2]));
    return join(out);
}
export const tableFlame = (n: number): Triple[] => flames([n % 2 ? .66 : -.66, .775, -.22], 1);

/** The east wall of the Assembly Room: the President's platform and tabernacle between two chimneypieces. z = 0 at the wall. */
export function buildTabernacle() {
    const paint = '#cfd3c6', deep = '#b9bfb0', shade = '#a9b0a2', walnut = '#5a3a26', out: BufferGeometry[] = [];
    // the platform
    for (let i = 0; i < 3; i++) out.push(box(4.7 - i * .5, .16, 3 - i * .34, i % 2 ? '#7d5c3c' : '#8a6643', [0, .08 + i * .16, 1.5 - i * .17]), box(4.74 - i * .5, .03, 3.04 - i * .34, '#9b7650', [0, .165 + i * .16, 1.5 - i * .17]));
    // fluted pilasters, entablature, a broken pediment with a shell
    for (const s of [-1, 1]) {
        out.push(box(.46, 3.5, .18, paint, [s * 1.35, 2.2, .1]), box(.58, .22, .26, deep, [s * 1.35, .6, .13]), box(.6, .1, .28, paint, [s * 1.35, 3.92, .14]), box(.54, .16, .24, deep, [s * 1.35, 3.8, .12]));
        for (let i = 0; i < 5; i++) out.push(box(.035, 2.95, .02, shade, [s * 1.35 - .15 + i * .075, 2.2, .195]));
        out.push(piece(new BoxGeometry(1.5, .14, .34), paint, [s * .94, 4.66, .17], [0, 0, -s * .33]), piece(new BoxGeometry(1.4, .08, .4), '#e2e3d8', [s * .94, 4.75, .2], [0, 0, -s * .33]), piece(new TorusGeometry(.12, .045, 7, 18), paint, [s * .27, 4.86, .3]));
    }
    out.push(box(3.36, .34, .28, paint, [0, 4.16, .14]), box(3.52, .09, .4, '#e2e3d8', [0, 4.38, .2]), box(3.44, .06, .34, deep, [0, 4.0, .17]), box(2.24, 3.2, .05, '#c3c9ba', [0, 2.3, .03]), box(1.8, 2.7, .03, '#cfd3c6', [0, 2.35, .06]));
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8); out.push(piece(new CapsuleGeometry(.03, .24, 3, 6), '#e2e3d8', [Math.cos(a) * .19, 4.62 + Math.sin(a) * .19, .2], [0, 0, a - Math.PI / 2])); }
    // chimneypieces of dark marble with a painted overmantel
    for (const s of [-1, 1]) {
        const x = s * 4.35, stone = '#5e6a70';
        out.push(box(1.06, 1.02, .06, '#141210', [x, .51, .05]));
        for (const e of [-1, 1]) out.push(box(.2, 1.12, .16, stone, [x + e * .62, .56, .08]), box(.22, 3.2, .12, paint, [x + e * .92, 2.7, .06]), box(.05, .86, .36, '#241f1b', [x + e * .5, .43, .02]));
        out.push(box(1.44, .22, .18, stone, [x, 1.16, .09]), box(1.78, .07, .36, '#e2e3d8', [x, 1.33, .18]), box(1.7, .06, .3, paint, [x, 1.27, .15]), box(1.5, 2.1, .06, deep, [x, 2.65, .03]), box(1.24, 1.84, .05, paint, [x, 2.65, .07]), box(2.24, .14, .34, '#e2e3d8', [x, 4.3, .17]), box(2.1, .16, .22, paint, [x, 4.17, .11]), box(1.6, .05, .5, '#6b6257', [x, .025, .4]));
        for (let i = 0; i < 4; i++) out.push(piece(pipe(.045, .56, .04, 8), i % 2 ? '#4a3527' : '#33251b', [x, .13 + i * .06, .08], [0, i * .4 - .6, Math.PI / 2]));
        for (const e of [-1, 1]) out.push(piece(turned([[.045, 0], [.045, .03], [.018, .05], [.018, .28], [.04, .33], [0, .4]], 12), BRASS, [x + e * .34, .05, .34]), ...candelabrum([x + e * .7, 1.365, .2], 1, BRASS));
    }
    // the President's table and the chair with half a sun on its crest
    out.push(...put(baize(1.9, .8, .78, GREEN, '#365040'), [0, .48, 1.95]), ...inkstand([0, 1.275, 1.8], '#cfd2d0'), ...sheets([-.5, 1.275, 2], 6, 5), ...sheets([.42, 1.275, 2.02], 4, 8, .1), ...candelabrum([-.82, 1.275, 1.75], 1, '#c9cccb'), ...candelabrum([.82, 1.275, 1.75], 1, '#c9cccb'));
    const chair: BufferGeometry[] = [box(.62, .08, .56, walnut, [0, .44, 0]), box(.56, .07, .5, '#4a2f2a', [0, .5, 0]), box(.6, .1, .06, walnut, [0, 1.62, -.28])];
    for (const e of [-1, 1]) { chair.push(box(.055, 1.24, .055, walnut, [e * .28, 1.06, -.27]), piece(bent([[e * .3, .82, -.26], [e * .33, .84, 0], [e * .32, .78, .2], [e * .3, .5, .22]], .02), walnut)); for (const z of [-.24, .24]) chair.push(box(.055, .42, .055, walnut, [e * .27, .21, z])); }
    for (let i = 0; i < 5; i++) chair.push(box(.045, .98, .02, walnut, [-.16 + i * .08, 1.04, -.27]));
    chair.push(piece(new CylinderGeometry(.13, .13, .03, 20, 1, false, -Math.PI / 2, Math.PI), GILT, [0, 1.68, -.27], FLAT));
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; chair.push(box(.012, .09, .015, '#dcb65c', [Math.cos(a) * .19, 1.68 + Math.sin(a) * .19, -.27], [0, 0, a - Math.PI / 2])); }
    out.push(...put(chair, [0, .48, 1.1]));
    return join(out);
}
export const TABERNACLE_FLAMES: Triple[] = [...[-1, 1].flatMap(s => [-1, 1].flatMap(e => flames([s * 4.35 + e * .7, 1.365, .2], 1))), ...flames([-.82, 1.275, 1.75], 1), ...flames([.82, 1.275, 1.75], 1)];

/** Crimson silk woven with large flowers, for the walls of a palace. White with darker figures: the wall gives the colour. */
let silk: Laid | undefined;
export function damask(): Laid {
    if (silk) return silk;
    const sheet = (paint: boolean) => {
        const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512;
        const c = canvas.getContext('2d')!;
        c.fillStyle = paint ? '#ffffff' : '#808080'; c.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 512; i += 2) { c.fillStyle = `rgba(0,0,0,${i % 4 ? .035 : .0})`; c.fillRect(0, i, 512, 1); }
        c.fillStyle = paint ? 'rgba(60,10,12,.30)' : '#a8a8a8';
        const flower = (x: number, y: number, k: number) => {
            for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .42; c.beginPath(); c.ellipse(x + Math.cos(a) * 34 * k, y + Math.sin(a) * 38 * k, 28 * k, 10 * k, a, 0, 7); c.fill(); }
            c.beginPath(); c.ellipse(x, y + 10 * k, 15 * k, 20 * k, 0, 0, 7); c.fill();
            for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y + 26 * k); c.bezierCurveTo(x + s * 74 * k, y + 34 * k, x + s * 84 * k, y - 34 * k, x + s * 52 * k, y - 66 * k); c.bezierCurveTo(x + s * 68 * k, y - 26 * k, x + s * 52 * k, y + 8 * k, x, y + 40 * k); c.fill(); c.beginPath(); c.ellipse(x + s * 34 * k, y + 66 * k, 30 * k, 9 * k, s * .7, 0, 7); c.fill(); }
        };
        flower(128, 140, 1); flower(384, 396, 1); flower(384, 128, .5); flower(128, 392, .5);
        const t = new CanvasTexture(canvas); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8;
        return t;
    };
    const map = sheet(true); map.colorSpace = SRGBColorSpace;
    return silk = { map, bump: sheet(false), span: 3.4 };
}

/** A chair of state under its canopy. z = 0 at the wall. */
export function buildThrone() {
    const red = '#8c1c26', dark = '#6d1119', out: BufferGeometry[] = [];
    for (let i = 0; i < 2; i++) out.push(box(3.2 - i * .5, .15, 2 - i * .34, '#7a2029', [0, .075 + i * .15, 1 - i * .17]), box(3.22 - i * .5, .025, 2.02 - i * .34, GILT, [0, .14 + i * .15, 1 - i * .17]));
    // the back cloth hangs in folds from the tester
    const fall = new PlaneGeometry(2.3, 3.7, 60, 4), p = fall.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 19) * .035);
    fall.computeVertexNormals(); out.push(piece(fall, red, [0, 2.1, .07]));
    out.push(box(2.7, .26, 1.3, dark, [0, 4.1, .65]), box(2.8, .08, 1.4, GILT, [0, 4.25, .7]), box(2.76, .05, 1.36, GILT, [0, 3.96, .68]));
    for (let i = 0; i < 13; i++) out.push(piece(new CylinderGeometry(.105, .105, .02, 14, 1, false, -Math.PI / 2, Math.PI), i % 2 ? red : dark, [-1.29 + i * .215, 3.95, 1.33], [-Math.PI / 2, 0, 0]), piece(new SphereGeometry(.025, 8, 6), GILT, [-1.29 + i * .215, 3.82, 1.33]));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) out.push(piece(new CylinderGeometry(.105, .105, .02, 12, 1, false, -Math.PI / 2, Math.PI), i % 2 ? red : dark, [s * 1.35, 3.95, .12 + i * .215], [-Math.PI / 2, 0, s * Math.PI / 2]));
    // the crowned arms
    out.push(piece(slab([[0, -.36], [.26, -.14], [.28, .28], [-.28, .28], [-.26, -.14]], .06, .015), '#e4d2a4', [0, 2.95, .16], [0, Math.PI / 2, 0]), box(.23, .23, .03, '#a92c30', [-.125, 3.08, .2]), box(.23, .23, .03, '#24408f', [.125, 3.08, .2]), box(.23, .2, .03, '#24408f', [-.125, 2.84, .2]), box(.23, .2, .03, '#a92c30', [.125, 2.84, .2]));
    out.push(piece(new TorusGeometry(.17, .03, 7, 20), GILT, [0, 3.36, .18], [1.2, 0, 0]), piece(new TorusGeometry(.15, .018, 6, 16, Math.PI), GILT, [0, 3.38, .18]), piece(new SphereGeometry(.035, 9, 7), GILT, [0, 3.56, .18]));
    for (const s of [-1, 1]) out.push(piece(bent([[s * .42, 2.6, .14], [s * .52, 2.86, .18], [s * .4, 3.08, .16], [s * .47, 3.3, .18]], .045), GILT));
    // the chair, gilt and velvet
    const seat: BufferGeometry[] = [box(.74, .1, .66, GILT, [0, .44, 0]), piece(new CapsuleGeometry(.12, .42, 4, 12).rotateZ(Math.PI / 2), red, [0, .53, .02], [0, 0, 0], [1, .8, 2.3]), box(.6, .86, .07, red, [0, 1.1, -.28], [-.08, 0, 0]), box(.72, .08, .1, GILT, [0, 1.58, -.32]), piece(new TorusGeometry(.12, .035, 7, 18), GILT, [0, 1.7, -.32])];
    for (const e of [-1, 1]) { seat.push(box(.07, 1.1, .07, GILT, [e * .33, 1.06, -.29], [-.08, 0, 0]), box(.08, .06, .5, GILT, [e * .37, .8, -.02]), piece(new SphereGeometry(.06, 10, 8), GILT, [e * .37, .81, .25]), box(.05, .3, .05, GILT, [e * .37, .64, .2])); for (const z of [-.26, .26]) seat.push(piece(turned([[.05, 0], [.055, .06], [.025, .12], [.04, .3], [.05, .4]], 12), GILT, [e * .3, 0, z])); }
    out.push(...put(seat, [0, .3, .82]));
    return join(out);
}

/** A flat writing desk with bronze mounts, y = 0 at the floor. */
function bureau(leather = '#3f5a46') {
    const veneer = '#7a4a2c', dark = '#5b351f', out: BufferGeometry[] = [box(2, .05, .96, dark, [0, .76, 0]), box(1.86, .012, .82, leather, [0, .79, 0]), box(2.04, .025, 1, GILT, [0, .765, 0]), box(1.8, .16, .78, veneer, [0, .66, 0])];
    for (const s of [-1, 1]) for (const z of [-1, 1]) out.push(piece(bent([[s * .86, .72, z * .36], [s * .93, .52, z * .41], [s * .86, .2, z * .37], [s * .92, .02, z * .42]], .034, 14), veneer), piece(new SphereGeometry(.035, 9, 7), GILT, [s * .92, .03, z * .42]), piece(new SphereGeometry(.05, 9, 7), GILT, [s * .91, .62, z * .4], [0, 0, 0], [.8, 1.5, .8]));
    for (const x of [-.58, 0, .58]) out.push(box(.5, .11, .02, dark, [x, .66, .4]), piece(new TorusGeometry(.035, .008, 6, 14), GILT, [x, .65, .42]));
    return out;
}

/** The table on which a treaty is signed: the parchment with its seals, wax, a sand caster and two candelabra. */
export function buildTreatyDesk(leather: string) {
    const top = .8, out = bureau(leather);
    out.push(box(.56, .006, .72, '#f1e4c2', [0, top + .003, .05]), box(.5, .004, .1, '#6d4a2c', [0, top + .007, -.24]));
    for (let k = 0; k < 15; k++) out.push(box(.42 - (k % 4) * .03, .002, .007, '#4f4032', [-(k % 4) * .012, top + .008, -.14 + k * .027]));
    for (const s of [-1, 1]) out.push(piece(new CylinderGeometry(.032, .032, .012, 16), '#a5282c', [s * .13, top + .012, .33]), box(.03, .002, .15, s > 0 ? '#2b4b86' : '#efe6d0', [s * .13, top + .009, .42]));
    out.push(...inkstand([.45, top, -.12], '#cdb26a'), piece(pipe(.012, .14, .012, 8), '#a5282c', [.4, top + .012, .16], [0, .5, Math.PI / 2]), piece(turned([[.03, 0], [.035, .03], [.02, .06], [.03, .07]], 12), BRASS, [.62, top, .1]));
    out.push(...sheets([-.6, top, .12], 6, 3), ...book([-.62, top, -.24], '#5c2a22', .3), ...book([-.6, top + .05, -.24], '#2c4135', -.1), ...candelabrum([-.86, top, -.3], 3, GILT), ...candelabrum([.86, top, -.3], 3, GILT));
    return join(out);
}
export const TREATY_FLAMES: Triple[] = [...flames([-.86, .8, -.3], 3), ...flames([.86, .8, -.3], 3)];

/** A gilt side table under a marble top, with a clock, a vase or a model ship on it. Back at z = 0. */
export function buildConsole(kind: 0 | 1 | 2) {
    const out: BufferGeometry[] = [box(1.5, .05, .46, '#cfc3b4', [0, .92, .24]), box(1.4, .1, .4, GILT, [0, .84, .23])];
    for (const s of [-1, 1]) out.push(piece(bent([[s * .62, .8, .38], [s * .7, .6, .42], [s * .44, .3, .28], [s * .5, .03, .34]], .035, 16), GILT), piece(bent([[s * .5, .3, .3], [s * .25, .2, .24], [0, .26, .24]], .022), GILT));
    out.push(piece(new SphereGeometry(.07, 10, 8), GILT, [0, .28, .24]), ...candelabrum([-.56, .945, .2], 3, GILT), ...candelabrum([.56, .945, .2], 3, GILT));
    if (kind === 0) out.push(box(.34, .06, .16, '#2b2320', [0, .975, .22]), box(.24, .3, .13, GILT, [0, 1.15, .22]), piece(pipe(.08, .02, .08, 24), '#f1ead6', [0, 1.18, .29], FLAT), piece(new SphereGeometry(.06, 12, 8), GILT, [0, 1.34, .22]), box(.012, .05, .006, '#22201e', [0, 1.2, .303]), box(.04, .01, .006, '#22201e', [.015, 1.18, .303]));
    else if (kind === 1) out.push(piece(turned([[.08, 0], [.09, .03], [.05, .07], [.13, .2], [.15, .3], [.09, .4], [.06, .45], [.1, .5]], 24), '#2f5f8a', [0, .945, .22]), ...Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = .05 + (i % 5) * .035; return piece(new SphereGeometry(.045, 7, 6), ['#d9737a', '#efe4d2', '#e0b04c', '#5f7d4a', '#7a9a5c'][i % 5], [Math.cos(a) * r, 1.52 + (i % 7) * .035, .22 + Math.sin(a) * r * .8]); }));
    else {
        out.push(box(.7, .03, .16, '#5a3a26', [0, .96, .22]), piece(slab([[.3, .2], [.24, .08], [-.24, .08], [-.31, .24], [-.16, .18], [.16, .17]], .12, .02), '#6b4328', [0, .945, .22], [0, Math.PI / 2, 0]));
        for (const [x, h] of [[-.17, .42], [.02, .54], [.19, .44]] as const) { out.push(piece(pipe(.006, h, .004, 6), '#4a3322', [x, 1.1 + h / 2, .22])); for (let k = 0; k < 3; k++) out.push(piece(new CylinderGeometry(.3, .3, .1 - k * .015, 12, 1, true, -.22 + k * .03, .44 - k * .06), '#efe6cf', [x, 1.2 + k * h * .28, -.06])); }
    }
    return join(out);
}
export const CONSOLE_FLAMES: Triple[] = [...flames([-.56, .945, .2], 3), ...flames([.56, .945, .2], 3)];

/** A brass telescope on three legs, tilted at the sky, for a King who built himself an observatory. */
export function buildTelescope() {
    const out = [piece(pipe(.045, 1, .055, 16), BRASS, [0, 1.36, .1], [Math.PI / 2 - .5, 0, 0]), piece(pipe(.03, .3, .03, 12), '#5a3a26', [0, 1.06, -.45], [Math.PI / 2 - .5, 0, 0]), piece(pipe(.06, .05, .06, 16), '#8d6f3a', [0, 1.6, .53], [Math.PI / 2 - .5, 0, 0]), piece(pipe(.03, .14, .03, 10), BRASS, [0, 1.24, 0])];
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; out.push(piece(pipe(.024, 1.24, .016, 8), '#6b4429', [Math.cos(a) * .2, .6, Math.sin(a) * .2], [Math.sin(a) * .33, 0, -Math.cos(a) * .33])); }
    return join(out);
}

/** A long-case clock. */
export function buildLongClock() {
    const wood = '#5a3320', out = [box(.54, .5, .34, wood, [0, .25, .17]), box(.38, 1.1, .26, '#69402a', [0, 1.05, .17]), box(.54, .58, .34, wood, [0, 1.88, .17]), box(.6, .06, .38, '#7a4c30', [0, 2.2, .18]), piece(new CylinderGeometry(.27, .27, .3, 20, 1, false, -Math.PI / 2, Math.PI), wood, [0, 2.2, .17], FLAT), box(.26, .86, .02, '#7a4c30', [0, 1.05, .305]), piece(pipe(.19, .02, .19, 26), '#eee4c8', [0, 1.9, .345], FLAT), piece(new TorusGeometry(.2, .014, 7, 28), GILT, [0, 1.9, .35])];
    for (const s of [-1, 1]) out.push(piece(new SphereGeometry(.045, 9, 7), GILT, [s * .25, 2.29, .17]), piece(pipe(.018, .54, .018, 8), GILT, [s * .24, 1.88, .33]));
    out.push(piece(new SphereGeometry(.05, 9, 7), GILT, [0, 2.52, .17]), box(.012, .13, .008, '#1f1c1a', [.02, 1.95, .362], [0, 0, -.4]), box(.012, .09, .008, '#1f1c1a', [-.03, 1.88, .362], [0, 0, 1.2]));
    return join(out);
}

/** A settee of the reign of Louis XVI, or in London of George III. */
export function buildSettee(cloth: string) {
    const out: BufferGeometry[] = [box(1.8, .08, .6, GILT, [0, .38, 0]), piece(new CapsuleGeometry(.1, 1.5, 4, 12).rotateZ(Math.PI / 2), cloth, [0, .46, .02], [0, 0, 0], [1.04, .8, 2.7]), box(1.66, .44, .06, cloth, [0, .78, -.27], [-.12, 0, 0])];
    out.push(piece(bent([[-.88, .5, -.24], [-.88, .92, -.3], [-.4, 1.04, -.32], [0, 1.09, -.33], [.4, 1.04, -.32], [.88, .92, -.3], [.88, .5, -.24]], .032, 30), GILT));
    for (const s of [-1, 1]) out.push(piece(bent([[s * .88, .74, -.26], [s * .92, .76, .02], [s * .9, .7, .2], [s * .87, .42, .24]], .026), GILT), box(.05, .05, .3, cloth, [s * .91, .78, -.04]));
    for (const x of [-.8, 0, .8]) for (const z of [-.24, .24]) out.push(piece(turned([[.016, 0], [.03, .28], [.036, .34]], 10), GILT, [x, 0, z]));
    return join(out);
}

/** Gilt garlands and trophies carved over the panels of a white room: one for each panel, middle at the origin. */
export function buildTrophy() {
    const out: BufferGeometry[] = [piece(new TorusGeometry(.2, .022, 7, 24), GILT, [0, 0, .03]), piece(new SphereGeometry(.075, 10, 7), '#dcb65c', [0, 0, .03], [0, 0, 0], [1, 1, .4])];
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; out.push(piece(new SphereGeometry(.03, 7, 5), GILT, [Math.cos(a) * .2, Math.sin(a) * .2, .04], [0, 0, 0], [1, 1, .6]), box(.012, .1, .015, '#dcb65c', [Math.cos(a) * .13, Math.sin(a) * .13, .03], [0, 0, a - Math.PI / 2])); }
    for (const s of [-1, 1]) {
        out.push(piece(bent([[s * .2, .1, .02], [s * .42, .02, .03], [s * .46, -.3, .02], [s * .4, -.62, .02]], .018, 14), GILT));
        for (let i = 0; i < 9; i++) out.push(piece(new SphereGeometry(.035, 6, 5), i % 2 ? GILT : '#dcb65c', [s * (.44 - Math.abs(i - 4) * .012), .02 - i * .075, .035], [0, 0, s * .5], [.55, 1.2, .5]));
    }
    out.push(piece(pipe(.007, .5, .007, 5), GILT, [0, .42, .02]), piece(new TorusGeometry(.07, .014, 6, 16), GILT, [0, .72, .02]), ...[-1, 1].map(s => piece(new TorusGeometry(.05, .012, 6, 14), GILT, [s * .09, .68, .02], [0, 0, s * .6])));
    return join(out);
}

/** The royal crown of France over three lilies, for the top of a looking-glass. */
export function buildLilies() {
    const lily = (x: number, y: number, k: number) => [piece(new SphereGeometry(.05 * k, 8, 7), GILT, [x, y + .05 * k, .04], [0, 0, 0], [.55, 1.9, .5]), ...[-1, 1].map(s => piece(new TorusGeometry(.045 * k, .014 * k, 6, 12, Math.PI * 1.1), GILT, [x + s * .05 * k, y + .01 * k, .04], [0, 0, s > 0 ? -.4 : .4])), piece(new BoxGeometry(.14 * k, .022 * k, .03), '#dcb65c', [x, y - .03 * k, .04])];
    const oval = new Shape(); oval.absellipse(0, 0, .26, .33, 0, 6.3, false);
    return join([piece(new ExtrudeGeometry(oval, { depth: .03, bevelEnabled: false, curveSegments: 20 }), '#2b4b86'), piece(new TorusGeometry(.3, .035, 7, 28), GILT, [0, 0, .02], [0, 0, 0], [.92, 1.14, 1]), ...lily(-.1, .06, 1), ...lily(.1, .06, 1), ...lily(0, -.14, 1), piece(new TorusGeometry(.14, .025, 7, 18), GILT, [0, .42, .04], [1.2, 0, 0]), piece(new TorusGeometry(.12, .016, 6, 14, Math.PI), GILT, [0, .43, .04])]);
}
