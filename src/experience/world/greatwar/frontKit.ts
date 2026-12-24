/* What stood on the Western Front, modelled in metres and facing +z. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];

/** A filled sandbag, one unit long and lying along x. */
export function buildBag() {
    const g = new BoxGeometry(1, 1, 1, 5, 2, 3), p = g.attributes.position, v = new Vector3();
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).multiplyScalar(2);
        const round = v.clone().normalize();
        v.lerp(round, .62);
        const tied = 1 - .28 * Math.abs(v.x) ** 6;
        p.setXYZ(i, v.x * .52, v.y * .56 * tied - .05 * (1 - v.x * v.x), v.z * .56 * tied);
    }
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    return g;
}

/** Four metres of coiled wire. */
export function buildCoil() {
    const at = Array.from({ length: 61 }, (_, i) => {
        const a = i / 60 * Math.PI * 12;
        return new Vector3((i / 60 - .5) * 4 + Math.sin(a) * .12, .46 + Math.cos(a) * .46, Math.sin(a) * .46);
    });
    return new TubeGeometry(new CatmullRomCurve3(at), 78, .014, 3).deleteAttribute('uv');
}

/** A tree that shellfire has cut down to a splintered trunk, about six metres tall. */
export function buildStump(seed: number) {
    const random = mulberry32(seed), out: BufferGeometry[] = [], tall = 3.4 + random() * 3.4, sides = 11;
    const trunk = new CylinderGeometry(1, 1, 1, sides, 9, true).translate(0, .5, 0), p = trunk.attributes.position;
    const tear = Array.from({ length: sides }, () => .74 + random() * .3), lean = (random() - .5) * .14;
    for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getZ(i), p.getX(i)), side = ((Math.round(a / Math.PI / 2 * sides) % sides) + sides) % sides, up = p.getY(i);
        const y = up * tall * (up > .85 ? tear[side] : 1), r = (.31 - up * .13 + (up < .12 ? (.12 - up) * 1.5 : 0)) * (1 + Math.sin(a * 4 + up * 3) * .1);
        p.setXYZ(i, Math.cos(a) * r + lean * y + Math.sin(up * 5) * .05, y - .15, Math.sin(a) * r);
    }
    trunk.computeVertexNormals();
    out.push(piece(trunk, '#50463c'));
    for (let i = 0; i < 5; i++) out.push(piece(new CylinderGeometry(.005, .05, .4 + random() * .7, 5), '#a58c69', [lean * tall + (random() - .5) * .16, tall * .95, (random() - .5) * .16], [(random() - .5) * .5, 0, (random() - .5) * .5]));
    for (let i = 0; i < 4; i++) {
        const y = tall * (.4 + random() * .45), a = random() * 6.3, far = .5 + random() * 1.3;
        const branch = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(Math.cos(a) * far * .5, far * .2, Math.sin(a) * far * .5), new Vector3(Math.cos(a + .3) * far, far * .62, Math.sin(a + .3) * far)]);
        out.push(piece(new TubeGeometry(branch, 5, .055, 5), '#564b40', [lean * y, y, 0]));
    }
    return join(out);
}

/** The British Mark IV tank with its guns on the sides. */
export function buildMarkFour() {
    const paint = '#716a4a', low = '#5f583e', dark = '#48432f', iron = '#2b2a27', out: BufferGeometry[] = [];
    const side: [number, number][] = [[4.02, 1.62], [3.72, 2.22], [2.9, 2.47], [-1.6, 2.36], [-3.55, 1.5], [-3.98, .92], [-3.8, .38], [-3.1, .1], [1.4, .1], [2.7, .42], [3.7, 1.1]];
    const inner = side.map(([z, y]): [number, number] => [z * .965, 1.27 + (y - 1.27) * .93]);
    const loop = side.map(([z, y], i) => {
        const [nz, ny] = side[(i + 1) % side.length];
        return { z, y, dz: nz - z, dy: ny - y, long: Math.hypot(nz - z, ny - y) };
    });
    for (const s of [-1, 1]) {
        out.push(piece(slab(inner, .74, .02), paint, [s * 1.28, 0, 0]));
        // track plates all the way round
        for (const e of loop) for (let k = 0, n = Math.round(e.long / .2); k < n; k++) {
            const t = (k + .5) / n, lean = -Math.atan2(e.dy, e.dz);
            out.push(piece(new BoxGeometry(.54, .05, e.long / n - .02), k % 2 ? '#4f4639' : '#574d3e', [s * 1.28, e.y + e.dy * t, e.z + e.dz * t], [lean, 0, 0]));
        }
        out.push(piece(slab([[1.62, 0], [1.05, .74], [-.85, .74], [-1.25, 0]], 1.12, .02), low, [s * 1.63, 1.24, .1], [0, 0, -s * Math.PI / 2]));
        out.push(piece(pipe(.27, 1.02, .27, 16), paint, [s * 2.2, 1.24, 1.15]));
        out.push(piece(pipe(.075, 1.35, .062, 12), iron, [s * 2.24, 1.3, 1.98], AHEAD), piece(pipe(.1, .5, .1, 12), dark, [s * 2.24, 1.3, 1.5], AHEAD), piece(pipe(.045, .02, .045, 10), '#0b0b0b', [s * 2.24, 1.3, 2.66], AHEAD));
        out.push(piece(new BoxGeometry(.02, .1, .42), '#191815', [s * 2.38, 1.55, -.2]), piece(new BoxGeometry(.03, .85, .62), dark, [s * 1.67, 1.2, -1.75]));
        // red and white bars told friend from foe in 1918
        ['#d8d2c0', '#8f3227', '#d8d2c0'].forEach((c, i) => out.push(piece(new BoxGeometry(.015, .74, .24), c, [s * 1.655, 1.56, 2.92 - i * .24])));
        for (let k = 0; k < 17; k++) for (const [y, z] of [[2.13, 2.7 - k * .27], [.36, 1.6 - k * .27]]) out.push(piece(new SphereGeometry(.022, 5, 3), dark, [s * 1.655, y, z]));
        for (const x of [-.55, .55]) if (s > 0) out.push(piece(new BoxGeometry(.07, .07, 6), dark, [x, 2.86, -.35]));
        for (const z of [2.2, .3, -1.6]) out.push(piece(new BoxGeometry(.05, .45, .05), dark, [s * .55, 2.62, z]));
    }
    out.push(piece(slab([[2.75, .62], [2.75, 1.5], [2.5, 2.1], [-2.7, 2.1], [-3.25, 1.3], [-2.9, .5], [2.2, .42]], 1.9), low));
    out.push(piece(slab([[2.72, 2], [2.66, 2.74], [1.35, 2.74], [1.2, 2]], 1.66), paint));
    for (const x of [-.45, .45]) out.push(piece(new BoxGeometry(.42, .24, .05), dark, [x, 2.45, 2.72]), piece(new BoxGeometry(.3, .035, .03), '#0f0f0e', [x, 2.47, 2.755]));
    out.push(piece(new SphereGeometry(.17, 12, 8), dark, [0, 2.2, 2.72]), piece(pipe(.05, .62, .045, 10), iron, [0, 2.2, 3.02], AHEAD));
    out.push(piece(new BoxGeometry(3.7, .24, .3), '#6b5138', [0, 3.02, -2.3]), piece(pipe(.06, 2.4, .06, 8), '#5a4030', [.28, 2.3, -1.7], AHEAD));
    out.push(piece(new BoxGeometry(.75, .08, .6), dark, [-.3, 2.16, -.7]), piece(new BoxGeometry(.9, .4, .5), '#6a5b3f', [.1, 2.32, .2]));
    return join(out);
}

/** An observation balloon: a fat cigar with three air-filled fins, twenty metres long. */
export function buildBalloon() {
    const skin = '#b3a587', seam = '#8f8267', out: BufferGeometry[] = [];
    const shape: [number, number][] = [[0, -9], [.9, -8.7], [2, -7.4], [3.1, -5], [3.85, -1.6], [4, 1.4], [3.7, 4.4], [2.9, 6.9], [1.7, 8.4], [.7, 8.95], [0, 9.05]];
    const curve = new CatmullRomCurve3(shape.map(([r, z]) => new Vector3(r, z, 0))).getPoints(40).map(v => new Vector2(Math.max(0, v.x), v.y));
    out.push(piece(new LatheGeometry(curve, 36), skin, [0, 0, 0], AHEAD));
    for (const at of [5, 11, 17, 23, 29, 34]) out.push(piece(new TorusGeometry(curve[at].x * 1.002, .035, 4, 40), seam, [0, 0, curve[at].y]));
    for (const [x, y, turn] of [[2.9, 1.4, -1.05], [-2.9, 1.4, 1.05], [0, -3.4, Math.PI]] as const) {
        out.push(piece(new SphereGeometry(1, 18, 12), '#a79a7d', [x, y, -6.9], [.22, 0, turn], [.85, 2.1, 2.5]));
    }
    const line = (from: Triple, to: Triple) => piece(new TubeGeometry(new CatmullRomCurve3([new Vector3(...from), new Vector3(...to)]), 1, .03, 4), '#5f574a');
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) out.push(line([s * 3.6, -1.4, 4.6 - i * 1.7], [s * .45, -9.2, .9 - i * .16]));
    for (const s of [-1, 1]) for (const z of [-.4, 1]) out.push(line([s * .5, -9.2, z], [s * .55, -11.6, z]));
    // the basket
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.09, 1.05, 1.5), '#8a6c47', [s * .58, -12.1, .3]), piece(new BoxGeometry(1.2, 1.05, .09), '#80633f', [0, -12.1, .3 + s * .72]), piece(pipe(.05, 1.6, .05, 6), '#b19263', [s * .58, -11.58, .3], AHEAD));
    out.push(piece(new BoxGeometry(1.2, .08, 1.5), '#6b5236', [0, -12.6, .3]), piece(pipe(.05, 1.2, .05, 6), '#b19263', [0, -11.58, -.42], ACROSS), piece(pipe(.05, 1.2, .05, 6), '#b19263', [0, -11.58, 1.02], ACROSS));
    return join(out);
}

/** What is left of a stone house. */
export function buildRuin(seed: number) {
    const random = mulberry32(seed), out: BufferGeometry[] = [], stone = ['#75695a', '#6a5f50', '#7d7060'];
    const wall = (long: number, tall: number, at: Triple, turn: number) => {
        const top: [number, number][] = [];
        // courses of stone break off in steps
        const left = .35 + random() * .3, peak = random() * .8 + .1;
        for (let i = 0; i < 9; i++) {
            const y = Math.round(tall * (left + (1 - left) * Math.max(0, 1 - Math.abs(i / 8 - peak) * 2.1) + random() * .07) / .28) * .28;
            top.push([-long / 2 + long * i / 9, y], [-long / 2 + long * (i + 1) / 9 - .02, y - random() * .12]);
        }
        const outline: [number, number][] = [[long / 2, -.4], ...top.reverse(), [-long / 2, -.4]];
        out.push(piece(slab(outline, .45, 0), stone[Math.floor(random() * 3)], at, [0, turn, 0]));
        for (let z = -long / 2 + 1.5; z < long / 2 - 1; z += 2.4) if (tall * .35 > 1.6) out.push(piece(new BoxGeometry(.5, 1.3, .9), '#29241f', [at[0] + Math.sin(turn) * z, 1.5, at[2] + Math.cos(turn) * z], [0, turn, 0]));
    };
    wall(9, 6.4, [-3.4, 0, 0], 0);
    wall(9, 3.4, [3.4, 0, 0], 0);
    wall(6.8, 8, [0, 0, -4.4], Math.PI / 2);
    wall(6.8, 2.6, [0, 0, 4.4], Math.PI / 2);
    for (let i = 0; i < 46; i++) out.push(piece(new BoxGeometry(.3 + random() * .7, .25 + random() * .4, .3 + random() * .6), random() < .25 ? '#8a4d38' : stone[i % 3], [(random() - .5) * 11, random() ** 3 * .9, (random() - .5) * 13], [random(), random() * 3, random()]));
    for (let i = 0; i < 6; i++) out.push(piece(new BoxGeometry(.18, .2, 4 + random() * 3), '#3d332a', [(random() - .5) * 5, 1 + random() * 1.4, (random() - .5) * 6], [random() * .9 - .4, random() * 3, 0]));
    return join(out);
}
