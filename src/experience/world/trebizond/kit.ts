/* The harbour of Trebizond, spring 1405: grey walls climbing a green hill, a church with a tent of tiles over its dome, a stone quay and boats of every people of the Black Sea. In metres; the sea is at -z. */
import { BoxGeometry, BufferAttribute, Color, ConeGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';
import { hull } from '../ships';

const box = (size: Triple, at: Triple, colour: string, turn: Triple = [0, 0, 0]) => piece(new BoxGeometry(...size), colour, at, turn), HALF = Math.PI / 2;
export const STONE = { mortar: '#77746a', course: .46, long: 1.9, uneven: .3 };
export const SEA = -1.7;

/** The quay: worn slabs, bollards, a flight of steps down to the water. */
export function buildQuay() {
    const out: BufferGeometry[] = [], r = mulberry32(6), tones = ['#a8a294', '#9d988b', '#b1ab9c', '#958f83'];
    out.push(box([96, 5, 30], [0, -2.52, 13], '#8b867a')); for (let x = -46; x < 46; x += 2.05) for (let k = 0; k < 2; k++) out.push(box([2, .14, 1.02], [x + r() * .05, .01, -1.45 + k * 1.05], tones[Math.floor(r() * 4)], [0, 0, (r() - .5) * .006]));
    for (let x = -46; x < 46; x += 1.65) for (let k = 0; k < 4; k++) out.push(box([1.6, .5, .18], [x + (k % 2) * .8, -.35 - k * .52, -2.04], tones[(k + Math.floor(r() * 4)) % 4]));
    for (let i = 0; i < 9; i++) out.push(piece(new CylinderGeometry(.2, .26, .72, 12), '#77736a', [-34 + i * 8.5, .4, -1.1]), piece(new TorusGeometry(.27, .045, 7, 18), '#b79f6e', [-34 + i * 8.5, .28, -1.1], [HALF, 0, 0])); return join(out);
}
const swell = (x: number, z: number) => Math.sin(x * .05 + z * .03) + Math.sin(x * .021 - z * .043 + 2) + Math.sin(x * .11 + z * .09) * .35;
/** Height of the land: the hill behind the bay and the headland across it. */
export const coastAt = (x: number, z: number) => {
    const left = Math.max(0, (-x - 52 - Math.max(0, z + 30) * .1) / 70), far = Math.max(0, (-z - 260 + x * .32) / 120), n = swell(x, z);
    return Math.min(1, left) ** 1.3 * (34 + n * 9) + Math.min(1, far) ** 1.2 * (62 + n * 17) - 6;
};
export function buildCoast() {
    const g = new PlaneGeometry(900, 620, 180, 124).rotateX(-HALF).translate(0, 0, -240), p = g.attributes.position, paint = new Float32Array(p.count * 3), c = new Color(), green = new Color('#5c7a45'), wood = new Color('#36532f'), rock = new Color('#8d8878'), sand = new Color('#b7a98a'), field = new Color('#8f9a56'), r = mulberry32(4);
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), n = swell(x, z), y = coastAt(x, z), patch = Math.sin(Math.floor(x / 19 + Math.sin(z * .03) * .6) * 7.3 + Math.floor(z / 14 + Math.sin(x * .04) * .5) * 3.1);
        p.setY(i, y + (y > 2 ? (r() - .5) * .9 : 0)); c.copy(y < 1 ? sand : green).lerp(wood, Math.min(1, Math.max(0, .45 + n * .32)) * (y < 1 ? 0 : 1)); if (y > 2 && y < 16 && patch > .5) c.lerp(field, .6); if (n > 1.5) c.lerp(rock, .5); c.multiplyScalar(.82 + r() * .3).toArray(paint, i * 3);
    }
    g.computeVertexNormals(); return g.setAttribute('color', new BufferAttribute(paint, 3));
}
/** City walls with square towers going up the slope on the left, and the church of the Comnenes above them. */
export function buildWalls(): Built {
    const m = mason(1204), wall = '#a3a094', tone = '#94918a';
    const tower = (x: number, y: number, z: number, h: number, w = 6) => { m.wall([w, h, w], [x, y + h / 2, z], wall); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { m.box([.9, 1.1, .8], [x - w / 2 + .6 + i * (w - 1.2) / 3, y + h + .5, z + s * (w / 2 - .4)], tone); m.box([.8, 1.1, .9], [x + s * (w / 2 - .4), y + h + .5, z - w / 2 + .6 + i * (w - 1.2) / 3], tone); } m.box([.5, 1.6, .1], [x, y + h * .66, z + w / 2 + .02], '#2b2a28'); };
    const line: Triple[] = [[-30, -1, -8], [-44, 0, -20], [-58, 3, -36], [-72, 9, -52], [-88, 17, -66], [-106, 26, -80]];
    line.forEach(([x, y, z], i) => { tower(x, y - 3, z, 17); const next = line[i + 1]; if (!next) return; const dx = next[0] - x, dz = next[2] - z, long = Math.hypot(dx, dz), turn = Math.atan2(-dz, dx); m.wall([long, 13, 2.2], [(x + next[0]) / 2, (y + next[1]) / 2 + 2, (z + next[2]) / 2], wall, [0, turn, 0]); for (let k = 0; k < 12; k++) { const u = (k + .5) / 12; m.box([.9, 1, .7], [x + dx * u, y + (next[1] - y) * .5 + 9, z + dz * u], tone, [0, turn, 0]); } });
    // three apses, a drum and a low tiled tent, as they build them on this coast
    const [cx, cy, cz] = [-92, 12, -44]; m.wall([15, 9, 11], [cx, cy + 4.5, cz], '#b9ab8d'); m.roof(15, 11, 3, [cx, cy + 9, cz], '#a4553a', 0, .5); m.wall([5, 7, 13.6], [cx, cy + 6.5, cz], '#b9ab8d'); m.roof(5, 13.6, 2, [cx, cy + 13, cz], '#a4553a', 0, .4);
    m.add(new CylinderGeometry(3.1, 3.1, 4.6, 12), '#c2b495', [cx, cy + 15.6, cz]); m.add(new ConeGeometry(3.8, 2.6, 12), '#a4553a', [cx, cy + 19.2, cz]); m.box([.12, 1.6, .12], [cx, cy + 21.2, cz], '#c9a24a'); m.box([.8, .12, .12], [cx, cy + 21.4, cz], '#c9a24a'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; m.box([.6, 2.2, .1], [cx + Math.sin(a) * 3.08, cy + 15.8, cz + Math.cos(a) * 3.08], '#35332f', [0, a, 0]); }
    return m.done();
}
/** A round-bellied merchant ship of the Black Sea: planked, with castles fore and aft, one square sail that is furled, a side rudder and a boat's worth of rope. */
export function buildRoundShip(cloth = '#d9cdb0') {
    const long = 21, deck = (s: number) => 2.3 + Math.max(0, .24 - s) * 7 + Math.max(0, s - .76) * 6, out: BufferGeometry[] = [], body = hull({ long, beam: 7, deck, entry: .62, stern: .62, flare: .3, side: '#7a5638', below: '#47382b', planks: '#a98a5e', band: '#6d4b31' }); out.push(body.shape);
    const spot = (flank: number, s: number, high: number, out = 1): Triple => [flank * body.half(s, Math.min(1, high / deck(s))) * out, high, (s - .5) * long + Math.max(0, s - .9) * 10 * Math.min(1, high / deck(s)) * .46];
    /** A timber that follows the side from station to station. */
    const strake = (from: number, to: number, n: number, high: (s: number) => number, thick: Triple, colour: (i: number) => string, off = 1.004) => { for (const flank of [-1, 1]) for (let i = 0; i < n; i++) { const u = from + (to - from) * i / n, v = from + (to - from) * (i + 1) / n, a = spot(flank, u, high(u), off), b = spot(flank, v, high(v), off), run = Math.hypot(b[0] - a[0], b[2] - a[2]); out.push(box([thick[0], thick[1], run * 1.03], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], colour(i), [-Math.atan2(b[1] - a[1], run), Math.atan2(b[0] - a[0], b[2] - a[2]), 0])); } };
    // seams between the planks, two thick wales to rub against the quay, and the bulwark with its rail
    for (const k of [.24, .38, .52, .8, .93]) strake(.01, .97, 18, s => deck(s) * k, [.03, .03, 1], () => '#3a2a1e');
    for (const k of [.3, .66]) strake(.01, .98, 20, s => deck(s) * k, [.16, .2, 1], () => '#4d3524');
    const planks = ['#86603f', '#7a5638', '#8f6846'];
    for (const row of [0, 1, 2]) strake(.02, .96, 16, s => deck(s) + .14 + row * .27, [.09, .255, 1], i => planks[(i * 5 + row * 7) % 11 % 3], .985);
    strake(.02, .96, 20, s => deck(s) + .9, [.24, .09, 1], () => '#4d3524', .985);
    for (const flank of [-1, 1]) for (let i = 0; i < 17; i++) { const s = .05 + i * .053, at = spot(flank, s, deck(s), .955); out.push(box([.12, 1, .14], [at[0], at[1] + .42, at[2]], '#5e4128')); }
    // the ends of the deck beams look out of the side
    for (const flank of [-1, 1]) for (const s of [.3, .4, .5, .6, .7]) { const at = spot(flank, s, deck(s) * .82, 1.02); out.push(box([.4, .24, .26], at, '#5e4128')); }
    // the castle over the stern: a cabin with a door and small windows, battlements and a lantern
    out.push(box([4.1, 1.9, 3.5], [0, 4.1, -8], '#7a573a'), box([.9, 1.5, .08], [.6, 3.9, -6.22], '#3b2a1d'), box([4.7, .12, 4.1], [0, 5.1, -8.1], '#a98a5e')); for (let i = 0; i < 8; i++) out.push(box([.05, 1.9, 3.54], [-1.8 + i * .52, 4.1, -8], '#5a3f2a')); for (const x of [-1.2, -.4]) out.push(box([.42, .42, .08], [x, 4.3, -6.22], '#d8b46a'), box([.05, .42, .1], [x, 4.3, -6.21], '#3b2a1d'));
    const wall = (x: number, z: number, wide: number, turn: number, y: number, tone = '#86603f') => { for (let i = 0; i < Math.round(wide / .82); i++) { const d = -wide / 2 + .41 + i * .82; out.push(box([.74, i % 2 ? .5 : .95, .09], [x + Math.cos(turn) * d, y + (i % 2 ? .25 : .47), z - Math.sin(turn) * d], i % 2 ? '#7a5638' : tone, [0, turn, 0])); } };
    wall(0, -6.1, 4.7, 0, 5.16); wall(0, -10.1, 4.7, 0, 5.16); wall(-2.3, -8.1, 4.1, HALF, 5.16); wall(2.3, -8.1, 4.1, HALF, 5.16);
    out.push(piece(pipe(.05, 1.5, .06, 8), '#4d3524', [0, 6, -10.2]), piece(new CylinderGeometry(.2, .16, .42, 8), '#d8b46a', [0, 6.9, -10.2]), piece(new ConeGeometry(.27, .24, 8), '#4d3524', [0, 7.22, -10.2]));
    // the lower castle over the bow, on brackets
    out.push(box([3.5, .14, 3], [0, 4.75, 8.3], '#a98a5e')); wall(0, 9.75, 3.5, 0, 4.82); wall(-1.7, 8.3, 3, HALF, 4.82); wall(1.7, 8.3, 3, HALF, 4.82); for (const s of [-1, 1]) for (const z of [7.1, 9.3]) out.push(box([.16, 1.5, .16], [s * 1.35, 4.1, z], '#5e4128', [0, 0, s * -.2]));
    out.push(piece(pipe(.1, 5.4, .2, 10), '#6b4a2e', [0, 5.7, 12.2], [HALF - .42, 0, 0]));
    // a rudder on the quarter, the way the south still steers, and an anchor on the bow
    for (const s of [-1, 1]) out.push(piece(pipe(.07, 4.4, .09, 8), '#6b4a2e', [s * 2.62, 2.2, -8.8], [-.32, 0, 0]), box([.1, 2.3, .8], [s * 2.62, .1, -9.5], '#6d4b31', [-.32, 0, 0])); out.push(piece(pipe(.05, 2, .05, 8), '#34383a', [2.35, 2.6, 7.6], [.2, 0, .1]), piece(new TorusGeometry(.62, .055, 7, 14, Math.PI), '#34383a', [2.35, 1.85, 7.45], [0, HALF, Math.PI]), box([.12, .12, 1.7], [2.35, 3.45, 7.75], '#6b4a2e'));
    // the mast, its top, the yard with the sail tied up in bights
    out.push(piece(pipe(.2, 17, .34, 14), '#6b4a2e', [0, 9.6, 0]), piece(pipe(.09, 13, .15, 9), '#7a573a', [0, 13.8, .42], [0, 0, HALF])); for (let i = 0; i < 6; i++) out.push(piece(new TorusGeometry(.3, .045, 6, 14), '#8f7a52', [0, 4 + i * 1.9, 0], [HALF, 0, 0]));
    for (let i = 0; i < 10; i++) { const x = -5.4 + i * 1.2; out.push(piece(new SphereGeometry(1, 12, 9), i % 2 ? cloth : '#cfc2a3', [x, 13.4 - (i % 3) * .05, .5], [0, 0, 0], [.74, .42 + (i * 7 % 4) * .035, .4]), piece(new TorusGeometry(.4, .035, 6, 14), '#8f7a52', [x + .6, 13.45, .48], [0, HALF, 0])); }
    out.push(piece(new CylinderGeometry(.98, .72, .95, 14, 1, true), '#5e4128', [0, 16.4, 0]), piece(new CylinderGeometry(.74, .74, .08, 14), '#a98a5e', [0, 16, 0]), piece(new TorusGeometry(.99, .06, 7, 18), '#4d3524', [0, 16.86, 0], [HALF, 0, 0]), box([1.9, .62, .02], [.98, 18.4, 0], '#a83a2c'), piece(pipe(.03, 2, .05, 6), '#6b4a2e', [0, 17.9, 0]));
    const rope = (a: Triple, b: Triple, r = .024) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); out.push(piece(pipe(r, l, r, 5), '#2b2521', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [Math.atan2(d[2], d[1]) , 0, -Math.asin(d[0] / l)])); };
    for (const s of [-1, 1]) { const foot = (i: number): Triple => { const at = spot(s, .36 + i * .052, deck(.5) + .9, 1.0); return at; }; for (let i = 0; i < 6; i++) rope(foot(i), [s * .2, 15.7, 0]); for (let k = 1; k < 13; k++) { const u = k / 17, a = foot(0), b = foot(5), at = (p: Triple): Triple => [p[0] + (s * .2 - p[0]) * u, p[1] + (15.7 - p[1]) * u, p[2] * (1 - u)]; const [l, r] = [at(a), at(b)]; out.push(box([.022, .022, r[2] - l[2]], [(l[0] + r[0]) / 2, l[1], (l[2] + r[2]) / 2], '#2b2521')); } rope([s * 6.2, 13.8, .4], [0, 16, 0], .018); rope([s * 6.2, 13.8, .4], [s * 2.3, 5.2, -7], .018); }
    rope([0, 15.8, 0], [0, 7, 14.2]); rope([0, 15.8, 0], [0, 6, -10]);
    // on deck: a hatch, casks and coils
    out.push(box([2, .26, 2.4], [0, 2.5, 3], '#6b4a2e'), box([1.8, .06, 2.2], [0, 2.65, 3], '#a98a5e')); for (const [x, z] of [[1.6, -3.4], [2.1, -2.7], [1.3, -2.5]]) out.push(piece(new CylinderGeometry(.3, .3, .85, 14), '#8b6239', [x, 2.85, z])); for (const [x, z] of [[-1.7, -3], [-1.9, 4.6]]) for (let i = 0; i < 3; i++) out.push(piece(new TorusGeometry(.42 - i * .05, .06, 6, 18), '#a98f63', [x, 2.5 + i * .1, z], [HALF, 0, 0])); return join(out);
}
/** A boat for horses: low, broad, with a door in the stern that lets down on the quay. On the stocks it is a keel and ribs. */
export function buildHorseBoat(ribs = false, shut = false) {
    const out: BufferGeometry[] = [], plank = ['#8b6b4a', '#836343', '#927251'], long = 14, half = (z: number) => 2.3 * Math.sqrt(Math.max(.04, 1 - (Math.max(0, -z - 2) / 5.4) ** 2.4)), rows = ribs ? 3 : 11, low = ribs ? -.5 : -1.66;
    for (let k = 0; k < 28; k++) { const z = -long / 2 + (k + .5) * long / 28, w = half(z), next = half(z + .5), a = Math.atan2(next - w, .5); for (const s of [-1, 1]) { for (let r = 0; r < rows; r++) out.push(box([.09, .285, .56], [s * w * (ribs ? .72 + .28 * Math.min(1, (r + 1) / 4) : .66 + .34 * Math.min(1, (r + 1) / 8) ** .7), low + r * .29, z], plank[(Math.floor((k + r * 5) / 9) + r) % 3], [0, s * a, 0])); if (k % 2 === 0) out.push(box([.12, shut ? 1.7 : 2.4, .14], [s * (w - .12), shut ? .1 : .4, z], '#7d5836', [0, 0, s * -.08])); } if (k % 2 === 0) out.push(box([w * 1.5, .14, .16], [0, -.62, z], '#7d5836')); if (!ribs) out.push(box([w * 1.8, .06, .5], [0, -.42, z], ['#b58d5c', '#ab8453', '#bd9663'][k * 5 % 7 % 3])); }
    if (!ribs) for (const s of [-1, 1]) for (let k = 0; k < 24; k++) { const z = -long / 2 + 1 + k * .54, w = half(z), next = half(z + .54); out.push(box([.2, .09, .58], [s * (w + next) / 2, low + 10.6 * .29, z + .27], '#6b4a2e', [0, s * Math.atan2(next - w, .54), 0]), box([.14, .14, .58], [s * (w + next) / 2 * 1.01, low + 5.5 * .29, z + .27], '#5e4128', [0, s * Math.atan2(next - w, .54), 0])); }
    out.push(box([.24, .3, long], [0, ribs ? -.78 : -1.75, 0], '#6b4a2e'), box([.26, ribs ? 2.9 : 4, .3], [0, ribs ? .5 : -.1, -long / 2 - .1], '#6b4a2e', [-.25, 0, 0]));
    if (ribs) return join(out);
    out.push(box([4.2, 1.2, .14], [0, -1.05, long / 2], '#7d5836')); for (const s of [-1, 1]) out.push(box([.78, 2.1, .14], [s * 1.86, .5, long / 2], '#836343'), box([.2, 2.5, .2], [s * 1.46, .6, long / 2 + .04], '#5e4128'));
    // stalls: bars and a canvas sling between every two horses
    for (const z of [-2.4, .4, 3.2]) out.push(box([3.9, .1, .1], [0, 1.05, z], '#8a6540'), box([.06, .9, 2], [0, .5, z - 1.3], '#c9b88f')); for (let i = 0; i < 60; i++) out.push(box([.3, .02, .05], [Math.sin(i * 12.9) * 1.7, -.375, -3.6 + (i * .618 % 1) * 9.8], '#d9bf7d', [0, i * 2.4, 0]));
    if (shut) { out.push(box([2.7, 1.9, .1], [0, .5, long / 2 + .02], '#a4774a')); for (const y of [0, .5, 1]) out.push(box([2.6, .12, .06], [0, y, long / 2 + .1], '#7d5836')); return join(out); }
    out.push(box([2.7, .1, 3], [0, .02, long / 2 + 1.2], '#a4774a', [.12, 0, 0])); for (let i = 0; i < 6; i++) out.push(box([2.6, .06, .08], [0, .12 - (i - 2) * .06, long / 2 + .1 + i * .46], '#7d5836', [.12, 0, 0])); for (const s of [-1, 1]) out.push(piece(pipe(.03, 2.9, .03, 6), '#8f7a52', [s * 1.32, .86, long / 2 + 1.2], [HALF + .62, 0, 0]));
    return join(out);
}
/** From the quay up to the first hull of the bridge. */
export const buildRamp = () => { const out: BufferGeometry[] = []; for (let i = 0; i < 10; i++) out.push(box([3.4, .1, .54], [0, .1 + i * .115, -i * .53], ['#b88f5c', '#a87e4c', '#c49c68'][i % 3], [.21, 0, 0])); for (const s of [-1, 1]) for (const i of [3, 7]) out.push(box([.16, .2 + i * .115, .16], [s * 1.4, i * .0575, -i * .53], '#6b4a2e')); return join(out); };
/** Trestles and timber where boats are built on the quay. */
export const buildYard = () => { const out: BufferGeometry[] = []; for (const z of [-4, 0, 4]) for (const s of [-1, 1]) out.push(box([.18, 1.1, .18], [s * 1.6, .5, z], '#7a5a3a', [0, 0, s * .2]), box([.16, .16, 1.2], [s * 2.9, .1, z], '#7a5a3a')); for (let i = 0; i < 14; i++) out.push(box([.3, .09, 6.4], [5 + (i % 5) * .33, .06 + Math.floor(i / 5) * .1, .2 - i * .06], ['#b88f5c', '#a87e4c', '#c49c68'][i % 3], [0, (i % 3 - 1) * .02, 0])); const r = mulberry32(2); for (let i = 0; i < 46; i++) out.push(box([.16, .015, .05], [(r() - .5) * 7, .03, (r() - .5) * 12], '#d9b985', [0, r() * 3, r() * .3])); return join(out); };
/** What lies on the quay for sale and for loading. */
export function buildGoods() {
    const out: BufferGeometry[] = [], r = mulberry32(15), silk = ['#a3372f', '#c79a3c', '#2f6f7a', '#7b3a5c', '#e2d3a8'];
    for (let i = 0; i < 15; i++) { const x = (i % 5) * .5, y = .22 + Math.floor(i / 5) * .42; out.push(piece(new CylinderGeometry(.2, .2, 1.3, 14), silk[i * 7 % 5], [x, y, 0], [HALF, 0, 0]), piece(new CylinderGeometry(.06, .06, 1.42, 8), '#a47a4c', [x, y, 0], [HALF, 0, 0])); }
    for (let i = 0; i < 9; i++) { const x = 4 + (i % 3) * .82, z = Math.floor(i / 3) * .84; out.push(piece(new CylinderGeometry(.33, .33, .95, 16), '#8b6239', [x, .48, z]), piece(new CylinderGeometry(.37, .37, .3, 16), '#7d5631', [x, .48, z])); for (const y of [.12, .32, .66, .86]) out.push(piece(new TorusGeometry(.35, .015, 5, 18), '#3a332c', [x, y, z], [HALF, 0, 0])); }
    // sacks of hazelnuts, open at the top
    for (let i = 0; i < 6; i++) { const x = -3 + (i % 3) * .86, z = 1 + Math.floor(i / 3) * .84; out.push(piece(new CylinderGeometry(.36, .3, .66, 14), '#c2a878', [x, .33, z]), piece(new TorusGeometry(.35, .06, 7, 16), '#d3bb8d', [x, .66, z], [HALF, 0, 0])); for (let k = 0; k < 22; k++) { const a = r() * 6.28, d = r() ** .5 * .3; out.push(piece(new SphereGeometry(.05, 7, 5), k % 3 ? '#a86f3b' : '#8f5a2c', [x + Math.sin(a) * d, .7 + (1 - d / .3) * .08, z + Math.cos(a) * d])); } }
    return join(out);
}
/** A table with the harbour book, a balance and little heaps of silver. */
export const buildCounting = () => { const out: BufferGeometry[] = [box([2.1, .07, .9], [0, .78, 0], '#6b4729'), box([2.12, .02, .92], [0, .82, 0], '#2f5b54'), box([.62, .05, .44], [-.4, .85, .05], '#5e2f24'), box([.29, .02, .4], [-.55, .885, .05], '#efe5c9', [0, 0, .05]), box([.29, .02, .4], [-.25, .885, .05], '#efe5c9', [0, 0, -.05]), piece(pipe(.02, .5, .02, 8), '#c59a3f', [.42, 1.08, -.1]), box([.6, .02, .02], [.42, 1.3, -.1], '#c59a3f', [0, 0, .08])]; for (const x of [-.92, .92]) for (const z of [-.36, .36]) out.push(box([.08, .78, .08], [x, .39, z], '#5a3a22')); for (const s of [-1, 1]) out.push(piece(new CylinderGeometry(.12, .07, .03, 16), '#c59a3f', [.42 + s * .28, 1.02 + s * .02, -.1])); for (let i = 0; i < 7; i++) out.push(piece(new CylinderGeometry(.035, .035, .03 + i % 4 * .025, 12), '#c9ccc9', [.7 + i % 4 * .085, .85, .12 + Math.floor(i / 4) * .09])); return join(out); };
/** A deck of planks laid from hull to hull. */
export const buildSpan = () => { const out: BufferGeometry[] = []; for (let i = 0; i < 14; i++) out.push(box([3.4, .1, .56], [0, 0, -4 + i * .6], ['#b88f5c', '#a87e4c', '#c49c68'][i % 3])); for (const s of [-1, 1]) out.push(piece(pipe(.05, 8.6, .05, 6), '#8f7a52', [s * 1.6, .9, 0], [HALF, 0, 0]), ...[-3.6, 0, 3.6].map(z => box([.1, 1, .1], [s * 1.6, .45, z], '#6b4a2e'))); return join(out); };
