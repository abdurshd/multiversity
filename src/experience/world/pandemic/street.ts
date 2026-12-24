/* Street things of Wuhan and of an Italian town in the winter of 2020, in metres. */
import { BoxGeometry, BufferGeometry, CanvasTexture, CylinderGeometry, Float32BufferAttribute, LatheGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import type { Vec3 } from '../../types';

const ACROSS: Triple = [0, 0, Math.PI / 2], AHEAD: Triple = [Math.PI / 2, 0, 0];
const lathe = (points: [number, number][], sides = 20) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);

/** A paper lantern hanging from its hook at y = 0: ribbed body, gilt collars, a tassel. */
export function buildLantern() {
    const out: BufferGeometry[] = [], n = 14;
    const body: [number, number][] = Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI; return [.07 + Math.sin(t) * .16, -.14 - (1 - Math.cos(t)) * .15]; });
    const shell = lathe(body, 24), p = shell.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - .05 * Math.abs(Math.cos(a * 12)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    shell.computeVertexNormals();
    out.push(piece(shell, '#d3281c'));
    for (const y of [-.13, -.45]) out.push(piece(new CylinderGeometry(.085, .085, .045, 18), '#e0a93a', [0, y, 0]));
    out.push(piece(pipe(.006, .13, .006, 5), '#5a3a22', [0, -.06, 0]), piece(new SphereGeometry(.022, 8, 6), '#e0a93a', [0, -.5, 0]));
    for (let i = 0; i < 7; i++) out.push(piece(pipe(.004, .2, .006, 4), '#e8b43c', [Math.sin(i * .9) * .014, -.62, Math.cos(i * .9) * .014]));
    return join(out);
}

function wheel(out: BufferGeometry[], x: number, z: number, r: number, w: number) {
    out.push(piece(pipe(r, w, r, 22), '#1d1f21', [x, r, z], ACROSS), piece(pipe(r * .62, w + .02, r * .6, 16), '#aab0b3', [x, r, z], ACROSS), piece(pipe(r * .2, w + .05, r * .16, 10), '#5e6467', [x, r, z], ACROSS));
}

/** A twelve-metre city bus, low floor, big windows, a lit number over the windscreen. */
export function buildCityBus(paint = '#2f8f6a', upper = '#eef1ee') {
    const out: BufferGeometry[] = [], glass = '#22303a', dark = '#15191c';
    out.push(piece(slab([[5.9, .32], [5.98, 1.1], [5.86, 2.5], [5.66, 3.05], [-5.7, 3.05], [-5.94, 2.8], [-5.98, .32]], 2.5, .08), upper));
    out.push(piece(slab([[6, .3], [6.03, 1.12], [-6.02, 1.12], [-6.02, .3]], 2.54, .05), paint), piece(slab([[5.98, 1.12], [2.2, 1.12], [-3.4, 3.08], [-5.6, 3.08], [-6, 2.8], [-6.02, 1.12]], 2.515, .01), paint));
    out.push(piece(new BoxGeometry(2.3, 1.55, .05), glass, [0, 1.95, 5.93], [-.085, 0, 0]), piece(new BoxGeometry(2.1, .3, .06), '#ffb03a', [0, 2.88, 5.79], [-.34, 0, 0]), piece(new BoxGeometry(2.1, .9, .04), glass, [0, 2.1, -5.99]));
    for (const s of [-1, 1]) {
        out.push(piece(new BoxGeometry(.03, 1.12, 10.6), glass, [s * 1.262, 1.98, .1]));
        for (let i = 0; i < 9; i++) out.push(piece(new BoxGeometry(.045, 1.12, .05), dark, [s * 1.262, 1.98, 4.6 - i * 1.18]));
        if (s > 0) for (const z of [4.9, .2]) { out.push(piece(new BoxGeometry(.05, 2.2, 1.24), dark, [1.262, 1.5, z])); for (const k of [-.3, .3]) out.push(piece(new BoxGeometry(.06, 1.95, .5), glass, [1.27, 1.55, z + k])); }
        for (const z of [3.4, -3.1]) { out.push(piece(new CylinderGeometry(.62, .62, .06, 22), dark, [s * 1.255, .5, z], ACROSS)); wheel(out, s * 1.13, z, .48, .28); }
        out.push(piece(pipe(.12, .06, .12, 16), '#fff6dc', [s * .95, .75, 6.03], AHEAD), piece(new BoxGeometry(.2, .42, .04), '#a8281f', [s * 1.05, .95, -6.02]), piece(new BoxGeometry(.05, .42, .22), dark, [s * 1.45, 2.15, 5.9]));
    }
    out.push(piece(new BoxGeometry(1.9, .24, 3.4), '#d3d8d6', [0, 3.16, -2.6]), piece(new BoxGeometry(1.7, .2, 1.6), '#c4cac8', [0, 3.14, 2.2]), piece(new BoxGeometry(2.4, .22, .1), dark, [0, .42, 6.03]), piece(new BoxGeometry(.6, .16, .03), '#e4e8ea', [0, .62, 6.09]));
    return join(out);
}

/** A family saloon of the 2010s; as a taxi it carries a lamp on the roof. */
export function buildCar(paint = '#c9ccd0', taxi = false, band = '#e0a92e') {
    const out: BufferGeometry[] = [], glass = '#1f2a32', dark = '#15181a';
    out.push(piece(slab([[2.25, .3], [2.33, .58], [2.18, .8], [1.15, .95], [.35, 1.42], [-.95, 1.45], [-1.7, 1.02], [-2.2, .96], [-2.3, .62], [-2.22, .3]], 1.74, .11), paint));
    out.push(piece(slab([[1.05, .97], [.32, 1.36], [-.92, 1.39], [-1.55, 1.02]], 1.765, .02), glass), piece(new BoxGeometry(1.42, .56, .03), glass, [0, 1.18, .76], [-1.03, 0, 0]), piece(new BoxGeometry(1.38, .6, .03), glass, [0, 1.22, -1.32], [1.06, 0, 0]));
    if (taxi) out.push(piece(slab([[2.3, .5], [2.3, .68], [-2.28, .68], [-2.28, .5]], 1.755, .02), band), piece(new BoxGeometry(.62, .16, .2), '#ffe9a8', [0, 1.55, -.2]));
    for (const s of [-1, 1]) {
        for (const z of [1.4, -1.38]) { out.push(piece(new CylinderGeometry(.38, .38, .05, 20), dark, [s * .865, .34, z], ACROSS)); wheel(out, s * .78, z, .32, .2); }
        out.push(piece(new BoxGeometry(.42, .13, .08), '#fff3d4', [s * .6, .66, 2.24], [0, -s * .22, 0]), piece(new BoxGeometry(.36, .15, .06), '#b0261d', [s * .62, .74, -2.26]), piece(new BoxGeometry(.05, .5, .035), dark, [s * .885, 1.18, -.25]), piece(new BoxGeometry(.16, .11, .1), paint, [s * .98, 1, .72]));
        out.push(piece(new BoxGeometry(.02, .025, 3.2), dark, [s * .885, .92, -.2]));
    }
    out.push(piece(new BoxGeometry(1.5, .12, .05), dark, [0, .45, 2.3]), piece(new BoxGeometry(.5, .13, .03), '#dfe4ea', [0, .42, 2.34]), piece(new BoxGeometry(.5, .13, .03), '#dfe4ea', [0, .6, -2.31]));
    return join(out);
}

/** An electric scooter on its stand, as they line every pavement in Wuhan. */
export function buildScooter(paint = '#c9362c') {
    const out: BufferGeometry[] = [], dark = '#1b1d1f', steel = '#9aa0a3';
    for (const z of [.62, -.62]) out.push(piece(new TorusGeometry(.2, .055, 8, 20), dark, [0, .25, z], [0, Math.PI / 2, 0]), piece(pipe(.13, .06, .13, 12), steel, [0, .25, z], ACROSS));
    out.push(piece(slab([[.42, .3], [.3, .42], [-.18, .42], [-.36, .72], [-.86, .78], [-.9, .55], [-.6, .3]], .3, .05), paint), piece(slab([[.58, .36], [.5, .98], [.42, .98], [.36, .36]], .34, .05), paint), piece(new BoxGeometry(.27, .09, .66), dark, [0, .8, -.5]));
    out.push(piece(pipe(.022, .62, .022, 8), steel, [0, .66, .56], [-.24, 0, 0]), piece(pipe(.018, .6, .018, 8), dark, [0, 1.02, .46], ACROSS), piece(new SphereGeometry(.07, 10, 8), '#fff2cf', [0, .93, .56], [0, 0, 0], [1, 1, .5]));
    for (const s of [-1, 1]) out.push(piece(pipe(.03, .11, .03, 8), dark, [s * .28, 1.02, .46], ACROSS), piece(pipe(.006, .2, .006, 5), dark, [s * .24, 1.12, .5], [0, 0, -s * .3]), piece(new CylinderGeometry(.05, .05, .012, 10), steel, [s * .3, 1.21, .5], AHEAD));
    out.push(piece(new BoxGeometry(.36, .28, .32), '#2f6ea8', [0, .98, -.86]), piece(new BoxGeometry(.06, .03, .4), steel, [.12, .06, -.1], [0, 0, .4]));
    // the quilted wind apron riders use in winter
    out.push(piece(new BoxGeometry(.62, .72, .05), '#4a5f86', [0, .76, .66], [.14, 0, 0]));
    return join(out);
}

/** The breakfast stall: a steel counter on wheels, two towers of bamboo steamers, a wok, a big umbrella. */
export function buildStall() {
    const out: BufferGeometry[] = [], steel = '#b7bdbf', dark = '#2a2c2d';
    out.push(piece(new BoxGeometry(2, .06, .82), steel, [0, .86, 0]), piece(new BoxGeometry(1.94, .62, .76), '#c3372a', [0, .52, 0]), piece(new BoxGeometry(1.96, .1, .78), '#f0c14a', [0, .7, 0]));
    for (const x of [-.8, .8]) for (const z of [-.3, .3]) out.push(piece(pipe(.09, .05, .09, 12), dark, [x, .1, z], ACROSS));
    for (const [x, n] of [[-.6, 5], [-.12, 4]] as const) for (let i = 0; i < n; i++) out.push(piece(lathe([[.21, 0], [.215, .1], [.2, .1]], 22), i % 2 ? '#c89a58' : '#b98a49', [x, .89 + i * .105, 0]), piece(new TorusGeometry(.212, .012, 5, 24), '#8f6432', [x, .98 + i * .105, 0], AHEAD));
    for (const [x, y] of [[-.6, 1.42], [-.12, 1.31]]) out.push(piece(lathe([[.21, 0], [.13, .06], [.02, .08], [0, .08]], 22), '#c89a58', [x, y, 0]));
    out.push(piece(lathe([[0, -.1], [.14, -.07], [.26, .02], [.24, .02], [0, -.08]], 22), '#26282a', [.55, .98, 0]), piece(pipe(.16, .14, .18, 14), '#5a4a3c', [.55, .9, 0]));
    out.push(piece(pipe(.03, 2.6, .03, 8), steel, [.95, 1.35, -.36]));
    const top = lathe([[.04, 2.78], [.9, 2.52], [1.42, 2.24], [1.44, 2.12]], 8), q = top.attributes.position;
    for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) + .5);
    top.computeVertexNormals();
    out.push(piece(top, '#b8402f'));
    for (let i = 0; i < 4; i++) out.push(piece(pipe(.13, .26, .12, 12), ['#e9e4d6', '#d8b04a', '#e9e4d6', '#7f9a5a'][i], [1.35 + i * .02, .13, -.5 + i * .34]));
    out.push(piece(new BoxGeometry(.34, .44, .34), '#4f7fa6', [-1.35, .22, .2]), piece(new BoxGeometry(.34, .44, .34), '#a8483a', [-1.4, .22, -.3]));
    return join(out);
}

/** A cast-iron grate round the foot of a street tree. */
export function buildGrate() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(1.7, .03, 1.7), '#3b3a37', [0, .012, 0]), piece(new CylinderGeometry(.34, .34, .05, 18), '#5a4632', [0, .012, 0])];
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; out.push(piece(new BoxGeometry(.05, .02, .42), '#6b6a64', [Math.sin(a) * .58, .032, Math.cos(a) * .58], [0, a, 0])); }
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(1.74, .05, .05), '#77756d', [0, .025, s * .86]), piece(new BoxGeometry(.05, .05, 1.74), '#77756d', [s * .86, .025, 0]));
    return join(out);
}

/** A rolled-down steel shutter one metre square, its foot at y = 0. */
export function buildRoller() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 16; i++) out.push(piece(new BoxGeometry(1, .058, .05), i % 2 ? '#8d9599' : '#7c8589', [0, .03 + i * .0625, 0]));
    out.push(piece(new BoxGeometry(1, .05, .07), '#5d666a', [0, .025, .01]), piece(new BoxGeometry(.1, .03, .05), '#2b2f31', [0, .1, .04]));
    return join(out);
}

/** The bell tower and the dome behind the roofs of an Italian town. */
export function buildSkyline() {
    const out: BufferGeometry[] = [], stone = '#d2bd97', pale = '#e6dac0', slate = '#7f8b84', brick = '#b97a56';
    const box = (size: Triple, at: Triple, colour: string) => out.push(piece(new BoxGeometry(...size), colour, at));
    // campanile
    box([5.4, 34, 5.4], [-19, 17, 0], brick);
    for (const s of [-1, 1]) for (const t of [-1, 1]) box([.7, 34, .7], [-19 + s * 2.6, 17, t * 2.6], stone);
    for (const y of [9, 18, 27, 34]) box([6.2, .6, 6.2], [-19, y, 0], pale);
    for (const s of [-1, 1]) for (const t of [-1, 1]) box([1, 6.4, 1], [-19 + s * 2.3, 37.4, t * 2.3], pale);
    box([.6, 6.4, .6], [-19, 37.4, 2.4], pale); box([4.6, 5, .5], [-19, 37.2, -1.6], '#3a342e'); out.push(piece(lathe([[0, 38], [.9, 36.4], [1.15, 35.6], [0, 35.6]], 16), '#7a6136', [-19, 1.2, .6]));
    box([6.4, .7, 6.4], [-19, 41, 0], pale); out.push(piece(new CylinderGeometry(.1, 4.2, 7, 4), slate, [-19, 44.8, 0], [0, Math.PI / 4, 0]), piece(new SphereGeometry(.5, 12, 8), '#d8ae54', [-19, 48.6, 0]));
    // dome on its drum
    out.push(piece(new CylinderGeometry(9.4, 9.4, 9, 24), stone, [13, 20, -8]), piece(new CylinderGeometry(9.9, 9.9, .7, 24), pale, [13, 24.6, -8]));
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; out.push(piece(new BoxGeometry(.9, 8, .9), pale, [13 + Math.sin(a) * 9.4, 20, -8 + Math.cos(a) * 9.4], [0, a, 0]), piece(new BoxGeometry(1.5, 4, .3), '#4a443c', [13 + Math.sin(a + .196) * 9.3, 20.4, -8 + Math.cos(a + .196) * 9.3], [0, a + .196, 0])); }
    out.push(piece(lathe(Array.from({ length: 13 }, (_, i): [number, number] => { const t = i / 12 * Math.PI / 2; return [9.4 * Math.cos(t) + .5, 25 + 10.5 * Math.sin(t)]; }), 28), slate, [13, 0, -8]));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; for (let k = 0; k < 8; k++) { const t = (k + .5) / 8 * Math.PI / 2; out.push(piece(new BoxGeometry(.5, 2.2, .4), pale, [13 + Math.sin(a) * (9.5 * Math.cos(t) + .5), 25 + 10.5 * Math.sin(t), -8 + Math.cos(a) * (9.5 * Math.cos(t) + .5)], [0, a, 0])); } }
    out.push(piece(new CylinderGeometry(1.7, 1.9, 4, 12), pale, [13, 37.4, -8]), piece(new CylinderGeometry(.05, 2, 2.4, 12), slate, [13, 40.6, -8]), piece(new SphereGeometry(.45, 12, 8), '#d8ae54', [13, 42, -8]));
    // gable of the nave and roofs round it
    box([17, 17, 14], [13, 8.5, 2], stone); out.push(piece(slab([[-8.8, 0], [0, 5], [8.8, 0]], 14.6, .1), '#a8684a', [13, 17, 2], [0, Math.PI / 2, 0]));
    for (const [x, w, h] of [[-38, 14, 17], [-52, 13, 15], [36, 15, 16], [51, 13, 18]]) { box([w, h, 11], [x, h / 2, 0], w > 13.5 ? '#d9b98a' : '#c99f78'); out.push(piece(slab([[-6, 0], [0, 2.8], [6, 0]], w + .8, .08), '#a8684a', [x, h, 0])); }
    return join(out);
}

export interface Board { text: string; at: Vec3; turn: number; wide: number; high: number; ink: string; paper: string; upright?: boolean }

/** Shop signs and paper cuttings on one sheet, drawn once and hung as a single mesh. */
export function hangSigns(boards: Board[]) {
    const canvas = document.createElement('canvas'), size = 2048, columns = 4, rows = Math.ceil(boards.length / columns), cell = size / columns, tall = Math.min(256, size / rows);
    canvas.width = size; canvas.height = Math.ceil(tall * rows);
    const c = canvas.getContext('2d')!, sheets: BufferGeometry[] = [];
    c.textAlign = 'center'; c.textBaseline = 'middle';
    boards.forEach(({ text, at, turn, wide, high, ink, paper, upright }, i) => {
        const x = i % columns * cell, y = Math.floor(i / columns) * tall, glyphs = [...text];
        // an upright board is drawn lying down and turned with its texture
        c.save(); c.translate(x, y); c.fillStyle = paper; c.fillRect(0, 0, cell, tall);
        const shine = c.createLinearGradient(0, 0, 0, tall); shine.addColorStop(0, 'rgba(255,255,255,.18)'); shine.addColorStop(.5, 'rgba(255,255,255,0)'); shine.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = shine; c.fillRect(0, 0, cell, tall);
        c.strokeStyle = ink; c.lineWidth = 6; c.strokeRect(9, 9, cell - 18, tall - 18); c.fillStyle = ink;
        const aspect = upright ? high / wide : wide / high, room = cell / glyphs.length * .86, glyph = Math.min(tall * .68, room * tall / cell * aspect);
        glyphs.forEach((g, k) => { c.save(); c.translate(cell * (k + .5) / glyphs.length, tall / 2); c.scale(cell / tall / aspect, 1); if (upright) c.rotate(-Math.PI / 2); c.font = `bold ${glyph}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", "WenQuanYi Zen Hei", sans-serif`; c.fillText(g, 0, tall * .02); c.restore(); });
        c.restore();
        const g = new BufferGeometry(), s = Math.sin(turn), o = Math.cos(turn), u0 = x / size, u1 = (x + cell) / size, v1 = 1 - y / canvas.height, v0 = 1 - (y + tall) / canvas.height;
        const corner = (p: number, q: number) => [at[0] + o * p * wide / 2, at[1] + q * high / 2, at[2] - s * p * wide / 2];
        const place = ([p, q]: number[]) => upright ? [q > 0 ? u0 : u1, p > 0 ? v1 : v0] : [p > 0 ? u1 : u0, q > 0 ? v1 : v0];
        const spots = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
        g.setAttribute('position', new Float32BufferAttribute(spots.flatMap(([p, q]) => corner(p, q)), 3)); g.setAttribute('normal', new Float32BufferAttribute(spots.flatMap(() => [s, 0, o]), 3)); g.setAttribute('uv', new Float32BufferAttribute(spots.flatMap(place), 2));
        sheets.push(g);
    });
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
    const shape = mergeGeometries(sheets)!; sheets.forEach(g => g.dispose());
    return { shape, map };
}
