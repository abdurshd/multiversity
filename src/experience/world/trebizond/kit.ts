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
/** The hill behind the bay and the headland across it. */
export function buildCoast() {
    const g = new PlaneGeometry(900, 620, 150, 100).rotateX(-HALF).translate(0, 0, -240), p = g.attributes.position, paint = new Float32Array(p.count * 3), c = new Color(), green = new Color('#5c7a45'), wood = new Color('#3f5f3c'), rock = new Color('#8d8878'), sand = new Color('#b7a98a'), r = mulberry32(4);
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), left = Math.max(0, (-x - 52 - Math.max(0, z + 30) * .1) / 70), far = Math.max(0, (-z - 260 + x * .32) / 120), n = Math.sin(x * .05 + z * .03) + Math.sin(x * .021 - z * .043 + 2) + Math.sin(x * .11 + z * .09) * .35;
        const lift = Math.min(1, left) ** 1.3 * (34 + n * 9) + Math.min(1, far) ** 1.2 * (62 + n * 17) - 6; p.setY(i, lift); c.copy(lift < 1 ? sand : green).lerp(wood, Math.min(1, Math.max(0, .4 + n * .3)) * (lift < 1 ? 0 : 1)); if (n > 1.5) c.lerp(rock, .5); c.multiplyScalar(.9 + r() * .14).toArray(paint, i * 3);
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
/** A round-bellied merchant ship with one square sail, furled. */
export function buildRoundShip(cloth = '#d9cdb0') {
    const long = 21, deck = (s: number) => 2.3 + Math.max(0, .24 - s) * 7 + Math.max(0, s - .76) * 6, out: BufferGeometry[] = [], body = hull({ long, beam: 7, deck, entry: .62, stern: .62, flare: .3, side: '#6d4a30', below: '#47382b', planks: '#a98a5e', band: '#3b2f27' }); out.push(body.shape);
    out.push(piece(pipe(.3, 17, .16, 14), '#6b4a2e', [0, 9.6, 0]), piece(pipe(.13, 12, .13, 9), '#7a573a', [0, 13.6, .3], [0, 0, HALF]), piece(new CylinderGeometry(.42, .42, 11, 14).scale(1, 1, .8), cloth, [0, 13.15, .35], [0, 0, HALF])); for (let i = 0; i < 9; i++) out.push(piece(new TorusGeometry(.44, .03, 6, 14), '#8f7a52', [-4.8 + i * 1.2, 13.15, .35], [0, HALF, 0]));
    out.push(piece(pipe(1, 1.2, 1.15, 14), '#5e4128', [0, 16.4, 0])); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -2.6 + i * 1.1; out.push(piece(pipe(.025, Math.hypot(3.1, 13.2, z), .025, 5), '#2b2521', [s * 1.6, 9.2, z / 2], [Math.atan2(-z, 13.2), 0, s * .23])); }
    out.push(box([3.6, 1.5, 3], [0, 3.6, -8], '#7a573a'), box([.12, .9, 4.4], [2.6, 3.4, -.4], '#6b4a2e'), box([.12, .9, 4.4], [-2.6, 3.4, -.4], '#6b4a2e')); return join(out);
}
/** A boat for horses: low, broad, with a door in the stern that lets down on the quay. */
export function buildHorseBoat(ribs = false) {
    const out: BufferGeometry[] = [], plank = ['#8b6b4a', '#836343', '#927251'], long = 14, half = (z: number) => 2.3 * Math.sqrt(Math.max(.04, 1 - (Math.max(0, -z - 2) / 5.4) ** 2.4)), rows = ribs ? 3 : 7;
    for (let k = 0; k < 28; k++) { const z = -long / 2 + (k + .5) * long / 28, w = half(z), next = half(z + .5), a = Math.atan2(next - w, .5); for (const s of [-1, 1]) { for (let r = 0; r < rows; r++) out.push(box([.09, .29, .56], [s * w * (.72 + .28 * Math.min(1, (r + 1) / 4)), -.5 + r * .29, z], plank[(Math.floor((k + r * 5) / 9) + r) % 3], [0, s * a, 0])); if (k % 2 === 0) out.push(box([.12, 2.4, .14], [s * (w - .12), .4, z], '#7d5836', [0, 0, s * -.08])); } if (k % 2 === 0) out.push(box([w * 1.5, .14, .16], [0, -.62, z], '#7d5836')); else if (!ribs) out.push(box([w * 1.7, .06, 1.02], [0, -.42, z], '#b58d5c')); }
    out.push(box([.24, .3, long], [0, -.78, 0], '#6b4a2e'), box([.26, 2.9, .3], [0, .5, -long / 2 - .1], '#6b4a2e', [-.25, 0, 0]));
    if (!ribs) { for (const z of [-2.4, .4, 3.2]) out.push(box([3.9, .1, .1], [0, 1.05, z], '#8a6540')); out.push(box([2.7, .1, 3], [0, .02, long / 2 + 1.2], '#a4774a', [.12, 0, 0])); for (let i = 0; i < 6; i++) out.push(box([2.6, .06, .08], [0, .12 - (i - 2) * .06, long / 2 + .1 + i * .46], '#7d5836', [.12, 0, 0])); }
    return join(out);
}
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
