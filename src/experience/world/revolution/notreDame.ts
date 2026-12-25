/* Notre-Dame de Paris hung with crimson for the coronation of 2 December 1804. In metres; the visitor stands
   in the nave near the origin and looks east, towards -z, at the altar. */
import {
    BoxGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, PlaneGeometry, RepeatWrapping, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry,
    TubeGeometry, Vector2, Vector3, type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';
import { chairPieces } from './hallKit';

/** Half the width of the nave to the face of the arcade, the foot of the vault, and where the apse turns. */
export const NAVE = { half: 6.2, spring: 21, front: 12, turn: -18.5 };
const BAY = 5, BAYS = [9.5, 4.5, -.5, -5.5, -10.5, -15.5], PIERS = [12, 7, 2, -3, -8, -13, -18];
const STONE = '#8c8270', PALE = '#a0957f', DARK = '#6d6455', GILT = '#c99d48', CRIMSON = '#86182a';
/** The platform before the altar. */
export const DAIS = { y: .85, foot: -8.9, front: -9.9 };

/** A pointed arch from its right springing over the point to the left one. */
const pointed = (r: number, spring: number, n = 9): Vector2[] => {
    const out: Vector2[] = [];
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 3; out.push(new Vector2(-r + Math.cos(a) * 2 * r, spring + Math.sin(a) * 2 * r)); }
    for (let i = n - 1; i >= 0; i--) { const a = i / n * Math.PI / 3; out.push(new Vector2(r - Math.cos(a) * 2 * r, spring + Math.sin(a) * 2 * r)); }
    return out;
};
const opening = (x: number, r: number, sill: number, spring: number) => new Path([new Vector2(x + r, sill), ...pointed(r, spring).map(p => new Vector2(p.x + x, p.y)), new Vector2(x - r, sill)]);
/** The moulding round a pointed arch. */
const band = (r: number, wide: number, spring: number, deep: number, foot = 0) => new ExtrudeGeometry(new Shape([
    new Vector2(r + wide, spring - foot), ...pointed(r + wide, spring), new Vector2(-r - wide, spring - foot), new Vector2(-r, spring - foot), ...pointed(r, spring).reverse(), new Vector2(r, spring - foot),
]), { depth: deep, bevelEnabled: false });
/** Height of the vault over a point of the nave. */
const over = (x: number) => { const h = NAVE.half; return NAVE.spring + Math.sqrt(Math.max(0, 4 * h * h - (Math.abs(x) + h) ** 2)); };
const rib = (points: Triple[], r = .13) => new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), 26, r, 6);

export function buildNave(): Built {
    const m = mason(1804), { half, spring, front, turn } = NAVE, long = front - turn, middle = (front + turn) / 2;
    for (const s of [-1, 1]) {
        const wall = new Shape([new Vector2(turn, 0), new Vector2(front, 0), new Vector2(front, spring + .3), new Vector2(turn, spring + .3)]);
        for (const z of BAYS) {
            wall.holes.push(opening(z, 1.95, 0, 6.6), opening(z, 1.2, 16.6, 18.4));
            for (const k of [-.95, .95]) wall.holes.push(opening(z + k, .78, 11.6, 13.1));
        }
        const g = new ExtrudeGeometry(wall, { depth: .8, bevelEnabled: false }).rotateY(-Math.PI / 2);
        m.add(g.translate(s * half + (s > 0 ? .8 : 0), 0, 0), STONE);
        for (const z of BAYS) {
            const f = m.face([s * half, 0, z], -s * Math.PI / 2);
            f.put(band(1.95, .22, 6.6, .22), PALE, 0, 0, -.02); f.put(band(2.17, .12, 6.6, .12), STONE, 0, 0, -.02);
            for (const k of [-.95, .95]) f.put(band(.78, .12, 13.1, .16, 1.5), PALE, k, 0, -.02);
            f.put(band(1.9, .16, 13.1, .14, .1), PALE, 0, 0, -.02);
            f.put(band(1.2, .14, 18.4, .16, 1.8), PALE, 0, 0, -.02);
            f.put(new TorusGeometry(.36, .09, 6, 20), PALE, 0, 15.3, .02);
            for (const k of [-1.75, 0, 1.75]) { f.put(pipe(.1, 1.5, .1, 9), PALE, k, 12.35, .05); f.bar(.3, .16, .3, k, 13.14, .05, PALE); f.bar(.3, .14, .3, k, 11.66, .05, PALE); }
        }
        for (const y of [11.15, 15.95]) { m.box([.3, .2, long], [s * (half - .12), y, middle], PALE); m.box([.2, .12, long], [s * (half - .08), y - .16, middle], STONE); }
        for (const z of PIERS) {
            const x = s * (half + .22);
            m.box([1.9, .34, 1.9], [x, .17, z], DARK, [0, Math.PI / 4, 0]); m.add(new CylinderGeometry(.82, .95, .3, 20), DARK, [x, .48, z]); m.add(new TorusGeometry(.76, .09, 7, 24).rotateX(Math.PI / 2), PALE, [x, .7, z]);
            m.add(new CylinderGeometry(.68, .7, 5.5, 26), STONE, [x, 3.4, z]);
            for (let i = 1; i < 6; i++) m.add(new CylinderGeometry(.706, .706, .025, 26), '#8c816d', [x, .6 + i * .92, z]);
            // the capital with its crockets
            m.add(new CylinderGeometry(1.02, .7, .72, 20), PALE, [x, 6.4, z]); m.box([1.95, .22, 1.95], [x, 6.86, z], PALE); m.add(new TorusGeometry(.72, .07, 6, 24).rotateX(Math.PI / 2), PALE, [x, 6.05, z]);
            for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; m.add(new SphereGeometry(.13, 7, 6), '#a89c84', [x + Math.cos(a) * .95, 6.6, z + Math.sin(a) * .95], [0, 0, 0], [1, 1.3, 1]); m.add(new SphereGeometry(.09, 6, 5), '#a89c84', [x + Math.cos(a + .26) * .82, 6.32, z + Math.sin(a + .26) * .82], [0, 0, 0], [1, 1.5, 1]); }
            // three slender shafts run up to the ribs
            for (const [dx, dz, r] of [[.1, 0, .16], [.02, -.27, .1], [.02, .27, .1]] as const) m.add(new CylinderGeometry(r, r, spring - 7, 10), PALE, [s * (half - dx), (spring + 7) / 2, z + dz]);
            for (const y of [11.15, 15.95]) m.box([.42, .22, .84], [s * (half - .12), y, z], PALE);
            m.add(new CylinderGeometry(.42, .2, .5, 12), PALE, [s * (half - .12), spring - .2, z]); m.box([.8, .16, .95], [s * (half - .2), spring + .1, z], PALE);
        }
        // the aisle: a lower wall with its own windows, and the gallery above it
        const aisle = new Shape([new Vector2(turn - 6, 0), new Vector2(front, 0), new Vector2(front, 16), new Vector2(turn - 6, 16)]);
        for (const z of BAYS) aisle.holes.push(opening(z, 1.15, 3.2, 7));
        m.add(new ExtrudeGeometry(aisle, { depth: .5, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(s * (half + 5.4) + (s > 0 ? .5 : 0), 0, 0), DARK);
        m.box([5.4, .5, long + 6], [s * (half + 3.4), 10.7, middle - 3], '#8b806c'); m.box([5.6, .4, long + 6], [s * (half + 3.4), 16, middle - 3], '#7a705e');
        for (const z of BAYS) m.add(band(1.15, .16, 7, .2, 3.6).rotateY(-s * Math.PI / 2), PALE, [s * (half + 5.35), 0, z]);
    }
    // the vault, its cross ribs, diagonals and ridge
    m.add(new ExtrudeGeometry(new Shape([...pointed(half + .5, spring, 16), ...pointed(half, spring, 16).reverse()]), { depth: long, bevelEnabled: false }), '#8f8571', [0, 0, turn]);
    for (const z of [12, 7, 2, -3, -8, -13, -18]) m.add(band(half - .26, .3, spring, .42), PALE, [0, 0, z - .21]);
    for (const z of BAYS) for (const s of [-1, 1]) m.add(rib(Array.from({ length: 13 }, (_, i): Triple => { const u = -1 + i / 6; return [u * (half - .12), over(u * half) - .12, z + s * u * BAY / 2]; })), PALE);
    m.box([.24, .3, long], [0, over(0) - .15, middle], PALE);
    for (const z of BAYS) m.add(new CylinderGeometry(.42, .3, .3, 14), GILT, [0, over(0) - .3, z]);
    // the walls behind the visitor and beyond the choir keep the sun out
    m.box([26, 16.4, .5], [0, 8.2, turn - 6.4], DARK);
    m.box([26, 34, .6], [0, 17, front + .4], DARK);
    // the apse: five faces, each with a tall light
    for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i + .5) * Math.PI / 5, d = half * Math.cos(Math.PI / 10), w = half * Math.sin(Math.PI / 10) + .12;
        const f = m.face([Math.sin(a) * d, 0, turn - Math.cos(a) * d], -a);
        const wall = new Shape([new Vector2(-w, 0), new Vector2(w, 0), new Vector2(w, spring + .3), new Vector2(-w, spring + .3)]);
        wall.holes.push(opening(0, 1.18, 8.6, 16.6));
        f.put(new ExtrudeGeometry(wall, { depth: .5, bevelEnabled: false }).translate(0, 0, -.5), STONE, 0, 0, 0);
        f.put(band(1.18, .2, 16.6, .24, 8), PALE, 0, 0, -.04); f.bar(3, .24, .4, 0, 8.4, .08, PALE); f.bar(3.7, .2, .3, 0, 7.5, .06, PALE);
        f.put(band(1.32, .16, 5, .22, 4.4), PALE, 0, 0, -.02);
        // tracery
        f.bar(.09, 9.6, .14, 0, 13.2, -.2, DARK); for (const y of [11, 13.6, 16.2]) f.bar(2.3, .07, .1, 0, y, -.2, DARK);
        f.put(new TorusGeometry(.42, .06, 6, 20), DARK, 0, 17.4, -.2);
    }
    for (let i = 0; i <= 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, x = Math.sin(a), z = -Math.cos(a), r = half - .1;
        m.add(new CylinderGeometry(.17, .17, spring, 10), PALE, [x * r, spring / 2, turn + z * r]); m.add(new CylinderGeometry(.36, .18, .5, 10), PALE, [x * r, spring - .1, turn + z * r]); m.add(new CylinderGeometry(.34, .4, .7, 10), DARK, [x * r, .35, turn + z * r]);
        m.add(rib(Array.from({ length: 9 }, (_, k): Triple => { const q = 1 - k / 8; return [x * q * r, over(q * half) - .1, turn + z * q * r]; }), .14), PALE);
    }
    const arc = pointed(half + .06, spring, 14).slice(0, 15).map(p => new Vector2(Math.max(.01, p.x), p.y)).reverse();
    m.add(new LatheGeometry(arc, 20, Math.PI / 2, Math.PI), '#8b816d', [0, 0, turn]);
    return m.done();
}

/** Every light of coloured glass, one mesh; each window shows the whole picture. */
export function glassShape() {
    const out: BufferGeometry[] = [], { half, turn } = NAVE;
    const pane = (r: number, sill: number, spring: number, at: Triple, spin: number, flip = false) => {
        const g = new ShapeGeometry(new Shape([new Vector2(r, sill), ...pointed(r, spring), new Vector2(-r, sill)])), p = g.attributes.position, uv = g.attributes.uv, top = spring + r * 1.732;
        for (let i = 0; i < p.count; i++) uv.setXY(i, (flip ? -1 : 1) * p.getX(i) / r / 2 + .5, (p.getY(i) - sill) / (top - sill));
        out.push(g.rotateY(spin).translate(...at));
    };
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i + .5) * Math.PI / 5, d = half * Math.cos(Math.PI / 10) + .3; pane(1.18, 8.6, 16.6, [Math.sin(a) * d, 0, turn - Math.cos(a) * d], -a, i % 2 > 0); }
    for (const s of [-1, 1]) for (const z of BAYS) { pane(1.2, 16.6, 18.4, [s * (half + .4), 0, z], -s * Math.PI / 2); pane(1.15, 3.2, 7, [s * (half + 5.6), 0, z], -s * Math.PI / 2, true); }
    return mergeGeometries(out);
}

/** Medallions of blue, ruby and gold in their leads. */
export function paintGlass() {
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 1024;
    const c = canvas.getContext('2d')!, random = mulberry32(1163), blues = ['#1c3f9c', '#2a56bd', '#173077', '#3c6fd0'], reds = ['#a81c2c', '#c53038', '#8a1426'], golds = ['#e2b23c', '#f0cd6a', '#c98a2a'], pale = ['#dfe3d2', '#5f9a6a', '#7a4a9a'];
    const pick = (from: string[]) => from[Math.floor(random() * from.length)];
    c.fillStyle = '#14203f'; c.fillRect(0, 0, 256, 1024);
    for (let y = 0; y < 1024; y += 16) for (let x = 0; x < 256; x += 16) { c.fillStyle = random() < .74 ? pick(blues) : random() < .7 ? pick(reds) : pick(golds); c.fillRect(x + 1, y + 1, 14, 14); }
    for (let k = 0; k < 8; k++) for (const x of [64, 192]) {
        const y = 66 + k * 128;
        c.fillStyle = '#0c1020'; c.beginPath(); c.arc(x, y, 59, 0, 7); c.fill();
        for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? pick(reds) : pick(golds); c.beginPath(); c.arc(x, y, 56, i / 20 * 6.283 + .02, (i + 1) / 20 * 6.283 - .02); c.arc(x, y, 46, (i + 1) / 20 * 6.283 - .02, i / 20 * 6.283 + .02, true); c.fill(); }
        c.fillStyle = pick(blues); c.beginPath(); c.arc(x, y, 43, 0, 7); c.fill();
        // two or three robed figures
        for (let i = 0, n = 2 + k % 2; i < n; i++) { const fx = x + (i - (n - 1) / 2) * 24, cloth = pick([...reds, ...golds, ...pale]); c.fillStyle = cloth; c.beginPath(); c.moveTo(fx - 10, y + 34); c.lineTo(fx - 6, y - 8); c.lineTo(fx + 6, y - 8); c.lineTo(fx + 10, y + 34); c.fill(); c.fillStyle = '#f0cd6a'; c.beginPath(); c.arc(fx, y - 16, 9, 0, 7); c.fill(); c.fillStyle = '#e8c9a4'; c.beginPath(); c.arc(fx, y - 15, 5.5, 0, 7); c.fill(); }
    }
    c.fillStyle = '#0c1020'; c.fillRect(124, 0, 8, 1024); for (let y = 0; y < 1024; y += 128) c.fillRect(0, y, 256, 4);
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
    return map;
}

/** Crimson velvet sown with gold bees, one metre to the tile. */
export function velvet() {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
    const c = canvas.getContext('2d')!; c.fillStyle = CRIMSON; c.fillRect(0, 0, 256, 256);
    for (const [x, y] of [[64, 64], [192, 64], [128, 192], [0, 192], [256, 192]]) { c.fillStyle = '#dcb257'; c.beginPath(); c.ellipse(x, y + 4, 6, 13, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x, y - 12, 5, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 10, y + 2, 5, 13, -s * .6, 0, 7); c.fill(); } }
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.wrapS = map.wrapT = RepeatWrapping; map.anisotropy = 6;
    return map;
}

/** A hanging of velvet, its folds and its size in metres worked into the shape. */
function hanging(w: number, h: number, at: Triple, turn: number, fold = .05) {
    const g = new PlaneGeometry(w, h, Math.max(10, Math.round(w * 9)), 6), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 11 + p.getY(i) * .3) * fold + Math.sin(x * 4.3) * fold * .6); uv.setXY(i, x / 1.1, p.getY(i) / 1.1); }
    g.computeVertexNormals();
    return g.rotateY(turn).translate(...at);
}
const SIDES = [-1, 1];
export function buildHangings() {
    const out: BufferGeometry[] = [], { half, turn } = NAVE;
    for (const s of SIDES) {
        const t = -s * Math.PI / 2;
        for (const z of [2, -3, -8, -13]) out.push(hanging(1.7, 7.4, [s * (half - .52), 11.2, z], t));
        for (const z of BAYS.slice(1, 5)) { out.push(hanging(3.9, 1.05, [s * (half - .95), 4.35, z], t, .035)); for (const k of SIDES) out.push(hanging(.95, 3.1, [s * (half + .7), 8.05, z + k * 1.4], t)); out.push(hanging(3.2, .9, [s * (half - .06), 11.95, z], t, .03)); }
        out.push(hanging(18.6, .82, [s * 3.35, .75, -.2], t, .03));
    }
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i + .5) * Math.PI / 5, d = half * Math.cos(Math.PI / 10) - .16; out.push(hanging(2.7, 6.6, [Math.sin(a) * d, 4, turn - Math.cos(a) * d], -a, .08)); }
    return mergeGeometries(out);
}

/** Stands for the guests: two rows along the nave and a gilded balcony in every arch. */
export function buildStands() {
    const out: BufferGeometry[] = [], wood = '#6b4a30', { half } = NAVE, box = (w: number, h: number, d: number, colour: string, at: Triple) => out.push(piece(new BoxGeometry(w, h, d), colour, at));
    for (const s of SIDES) {
        box(1.1, .36, 18.8, wood, [s * 3.95, .18, -.2]); box(1.2, .8, 18.8, wood, [s * 5.1, .4, -.2]);
        box(.16, .1, 18.8, GILT, [s * 3.35, 1.2, -.2]); box(.1, .06, 18.8, GILT, [s * 3.34, .38, -.2]);
        for (const z of BAYS.slice(1, 5)) {
            box(2.6, .22, 3.9, wood, [s * (half + .4), 3.75, z]); box(.2, .12, 3.96, GILT, [s * (half - .95), 4.92, z]); box(.12, .1, 3.96, GILT, [s * (half - .98), 3.8, z]);
            for (let i = 0; i < 24; i++) out.push(piece(pipe(.018, .13, .01, 5), '#e0b85c', [s * (half - 1), 3.7, z - 1.9 + i * .165]));
            for (const k of SIDES) box(.18, 3.7, .18, GILT, [s * (half - .8), 1.85, z + k * 1.86]);
        }
        for (const z of [2, -3, -8, -13]) { out.push(piece(new CylinderGeometry(.05, .05, 1.95, 10).rotateX(Math.PI / 2), GILT, [s * (half - .55), 14.94, z])); for (const k of SIDES) out.push(piece(new SphereGeometry(.12, 10, 8), GILT, [s * (half - .55), 14.94, z + k * 1])); box(.05, .18, 1.72, '#e0b85c', [s * (half - .52), 7.45, z]); // a wreath with the letter N
            out.push(piece(new TorusGeometry(.52, .075, 7, 26).rotateY(Math.PI / 2), '#e0b85c', [s * (half - .68), 12.2, z])); for (const k of SIDES) box(.05, .56, .1, '#e0b85c', [s * (half - .68), 12.2, z + k * .19]); out.push(piece(new BoxGeometry(.05, .66, .1).rotateX(s * .6), '#e0b85c', [s * (half - .68), 12.2, z])); }
    }
    return join(out);
}

/** Steps, altar, papal throne and the canopy over it. */
export function buildSanctuary() {
    const out: BufferGeometry[] = [], box = (w: number, h: number, d: number, colour: string, at: Triple, spin?: Triple) => out.push(piece(new BoxGeometry(w, h, d), colour, at, spin));
    for (let i = 0; i < 5; i++) { const front = DAIS.foot - i * .32, y = DAIS.y / 5 * (i + 1); box(9.6 - i * .5, DAIS.y / 5, front + 24, i % 2 ? '#a99c84' : '#b6a98f', [0, y - DAIS.y / 10, (front - 24) / 2]); box(9.64 - i * .5, .03, .06, GILT, [0, y - .02, front + .02]); }
    const y = DAIS.y;
    // three more steps and the high altar
    for (let i = 0; i < 3; i++) box(5.4 - i * .7, .16, 4 - i * .5, '#c2b59b', [0, y + .08 + i * .16, -18 - i * .1]);
    box(3.3, 1.06, 1.05, '#efe7d6', [0, y + 1.01, -18.3]); box(3.46, .09, 1.2, '#d9cdb4', [0, y + 1.56, -18.3]); box(3.36, .16, 1.1, GILT, [0, y + 1.44, -18.3]); box(.95, .8, .04, GILT, [0, y + .98, -17.76]); box(3.1, .5, .4, GILT, [0, y + 1.86, -18.7]);
    box(.1, 1.7, .1, '#e0b85c', [0, y + 2.95, -18.7]); box(.86, .1, .1, '#e0b85c', [0, y + 3.3, -18.7]); out.push(piece(new TorusGeometry(.26, .035, 6, 24), '#e0b85c', [0, y + 3.3, -18.7]));
    for (const [x, , z] of CANDLES) { out.push(piece(new LatheGeometry([[.16, 0], [.15, .05], [.04, .12], [.055, .4], [.035, .5], [.05, .9], [.09, .95]].map(([r, h]) => new Vector2(r, h)), 12), GILT, [x, CANDLES[0][1] - 1.75 + (z > -18 ? -.0 : 0), z])); out.push(piece(pipe(.03, .8, .028, 8), '#f3ead2', [x, CANDLES[0][1] - .4, z])); }
    // the Pope's chair under its canopy, turned a little towards the steps
    const turn = -.62, at: Triple = [3.15, y, -14.4], put = (g: BufferGeometry) => out.push(g.rotateY(turn).translate(...at));
    put(piece(new BoxGeometry(2, .22, 1.9), '#7a1a2a', [0, .11, 0])); for (const g of chairPieces('#f0e6cd', GILT)) put(g.scale(1.25, 1.18, 1.2).translate(0, .22, 0));
    put(piece(new BoxGeometry(1.7, 3.6, .1), '#8c1a2c', [0, 2, -.85])); put(piece(new BoxGeometry(2, .16, 1.6), GILT, [0, 3.86, -.2])); put(piece(new BoxGeometry(1.94, .42, 1.54), '#8c1a2c', [0, 3.62, -.2]));
    for (let i = 0; i < 11; i++) put(piece(new BoxGeometry(.12, .2, .03), i % 2 ? '#e0b85c' : '#8c1a2c', [-.85 + i * .17, 3.34, .57]));
    put(piece(new SphereGeometry(.16, 12, 9), GILT, [0, 4.05, -.2]));
    // a cushion on a stool, where the crown lay
    box(.6, .56, .5, GILT, [1.75, y + .28, -11.6]); box(.66, .14, .56, '#8c1a2c', [1.75, y + .63, -11.6]);
    return join(out);
}
/** Six tall candles on the altar and two by the steps, given by their flames. */
export const CANDLES: Triple[] = [-1.35, -.85, -.42, .42, .85, 1.35].map(x => [x, DAIS.y + 3.86, -18.72]);

/** The Emperor's crown, about 24 cm across, standing on y = 0. */
export function buildCrown() {
    const gold = '#e6b84e', out = [piece(new CylinderGeometry(.12, .115, .055, 28, 1, true), gold, [0, .03, 0]), piece(new TorusGeometry(.12, .012, 6, 28).rotateX(Math.PI / 2), gold, [0, .058, 0]), piece(new TorusGeometry(.115, .012, 6, 28).rotateX(Math.PI / 2), gold, [0, .003, 0])];
    for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        out.push(piece(new TubeGeometry(new CatmullRomCurve3([[.12, .06], [.145, .12], [.11, .18], [.02, .2]].map(([r, y]) => new Vector3(c * r, y, s * r))), 10, .009, 5), gold), piece(new SphereGeometry(.018, 8, 6), i % 2 ? '#b3262f' : '#2c6a4a', [c * .122, .032, s * .122]));
    }
    out.push(piece(new SphereGeometry(.028, 10, 8), gold, [0, .225, 0]), piece(new BoxGeometry(.012, .07, .012), gold, [0, .28, 0]), piece(new BoxGeometry(.045, .012, .012), gold, [0, .285, 0]));
    return join(out);
}

/** A train of velvet lined with ermine, falling from the shoulders and spreading over the steps along +z. */
export function trainShape(long: number, high: number, wide: number) {
    const g = new PlaneGeometry(1, 1, 26, 30), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) * 2, v = p.getY(i) + .5, spread = .24 + (wide / 2 - .24) * Math.min(1, v * 1.25) ** 1.3, fall = high * Math.max(0, 1 - v * 2.6) ** 1.5;
        p.setXYZ(i, u * spread, .035 + fall + (Math.sin(u * 9 + v * 3) * .5 + .5) * .06 * (1 - v * .5) + (1 - u * u) * .02, .1 + v * long - (fall > 0 ? 0 : 0));
        uv.setXY(i, u * spread / 1.1, v * long / 1.1);
    }
    g.computeVertexNormals();
    return g;
}
/** Its white border. */
export function ermineShape(long: number, high: number, wide: number) {
    const all = trainShape(long, high, wide), p = all.attributes.position, out: BufferGeometry[] = [], at = (c: number, r: number) => { const i = r * 27 + c; return new Vector3(p.getX(i), p.getY(i) + .025, p.getZ(i)); };
    for (const c of [0, 26]) out.push(piece(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 31 }, (_, r) => at(c, r))), 40, .075, 7), '#f3efe4'));
    out.push(piece(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 27 }, (_, c) => at(c, 0))), 40, .075, 7), '#f3efe4'));
    all.dispose();
    return join(out);
}
