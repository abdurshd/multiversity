/* Berlin three years after the war, in metres: tenements with and without their roofs, heaps of brick, the hall of Tempelhof airport. One painted sheet serves every house. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, RepeatWrapping, SphereGeometry, SRGBColorSpace } from 'three';
import { join, piece, pipe, type Triple } from '../battle/machines';
import { dice } from './track';

const S = 1024;
type Patch = readonly [u: number, v: number, w: number, h: number];
/** Places on the sheet, from the lower left corner. */
const WHOLE: Patch = [0, .5, .5, .5], BURNT: Patch = [.5, .5, .5, .5], TILES: Patch = [.01, .26, .23, .23], PLAIN: Patch = [.27, .27, .2, .2], BRICK: Patch = [.51, .01, .48, .48], BLIND: Patch = [.01, .01, .48, .23];

/** Fronts, ruins, roofs and rubble on one sheet; the windows of the ruins are holes. */
export function citySheet() {
    const canvas = document.createElement('canvas'), random = dice(1945);
    canvas.width = canvas.height = S;
    const ctx = canvas.getContext('2d')!, H = S / 2;
    const speckle = (x: number, y: number, w: number, h: number, n: number, tones: string[], size: number) => { for (let i = 0; i < n; i++) { ctx.globalAlpha = .12 + random() * .3; ctx.fillStyle = tones[Math.floor(random() * tones.length)]; const s = size * (.3 + random()); ctx.fillRect(x + random() * (w - s), y + random() * (h - s), s, s * (.4 + random())); } ctx.globalAlpha = 1; };
    const front = (x: number, burnt: boolean) => {
        ctx.fillStyle = burnt ? '#b7ab98' : '#d8cfbe';
        ctx.fillRect(x, 0, H, H);
        speckle(x, 0, H, H, 700, burnt ? ['#7a5a48', '#8d6a54', '#d0c6b4', '#6b6259'] : ['#b9ae9b', '#efe7d8', '#a59a88'], burnt ? 44 : 26);
        const cols = 6, rows = 5, w = H / cols, h = H / rows;
        for (let r = 0; r < rows; r++) {
            ctx.fillStyle = burnt ? '#9b8f7d' : '#c2b7a4';
            ctx.fillRect(x, r * h, H, 7);
            for (let c = 0; c < cols; c++) {
                const shop = r === rows - 1, wx = x + c * w + w * .26, wy = r * h + h * (shop ? .2 : .24), ww = w * .48, wh = h * (shop ? .8 : .56);
                if (burnt) {
                    // soot above every opening
                    const soot = ctx.createLinearGradient(0, wy - h * .3, 0, wy + 6);
                    soot.addColorStop(0, 'rgba(30,24,20,0)'); soot.addColorStop(1, 'rgba(30,24,20,.75)');
                    ctx.fillStyle = soot; ctx.fillRect(wx - 5, wy - h * .3, ww + 10, h * .3 + 6);
                    ctx.fillStyle = '#5b4a3e'; ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
                    ctx.clearRect(wx, wy, ww, wh);
                } else {
                    ctx.fillStyle = '#eee6d6'; ctx.fillRect(wx - 7, wy - 9, ww + 14, wh + 14);
                    ctx.fillStyle = '#c0b5a2'; ctx.fillRect(wx - 9, wy - 14, ww + 18, 6);
                    // many panes are still boarded up
                    const boards = random() < .3;
                    ctx.fillStyle = boards ? ['#7b6a55', '#6e7470', '#85735c'][Math.floor(random() * 3)] : ['#27323a', '#1f282f', '#35434c'][Math.floor(random() * 3)];
                    ctx.fillRect(wx, wy, ww, wh);
                    ctx.fillStyle = boards ? '#5c4f40' : '#d9d2c4';
                    if (!shop) { ctx.fillRect(wx + ww / 2 - 1.5, wy, 3, wh); ctx.fillRect(wx, wy + wh * .34, ww, 3); }
                }
            }
        }
    };
    front(0, false); front(H, true);
    ctx.fillStyle = '#7d5c50'; ctx.fillRect(0, H, H / 2, H / 2);
    for (let y = 0; y < 22; y++) { ctx.fillStyle = y % 2 ? 'rgba(40,20,14,.28)' : 'rgba(205,170,150,.12)'; ctx.fillRect(0, H + y * H / 44, H / 2, 4); }
    speckle(0, H, H / 2, H / 2, 260, ['#57433b', '#96786a', '#4b4947'], 18);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(H / 2, H, H / 2, H / 2);
    ctx.fillStyle = '#8a8178'; ctx.fillRect(H, H, H, H);
    for (const [n, size] of [[900, 34], [3800, 9]]) speckle(H, H, H, H, n, ['#95685a', '#b9aa99', '#5c5550', '#7f5a4d', '#d0c8bb', '#3c3937', '#76726b'], size);
    ctx.fillStyle = '#948075'; ctx.fillRect(0, H * 1.5, H, H / 2);
    for (let y = 0; y < 60; y++) { ctx.fillStyle = 'rgba(214,196,176,.28)'; ctx.fillRect(0, H * 1.5 + y * H / 120, H, 1); }
    speckle(0, H * 1.5, H, H / 2, 500, ['#7c6155', '#bfb0a3', '#5f554e', '#b5aea4'], 34);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    return map;
}

/** Collects painted faces that carry their place on the sheet. */
class Sheets {
    at: number[] = []; uv: number[] = []; tone: number[] = [];
    private c = new Color();
    tri(p: Triple[], q: [number, number][], [u, v, w, h]: Patch, colour: string) {
        this.c.set(colour);
        p.forEach((a, i) => { this.at.push(...a); this.uv.push(u + q[i][0] * w, v + q[i][1] * h); this.tone.push(this.c.r, this.c.g, this.c.b); });
    }
    /** Corners against the clock, seen from outside. */
    quad(a: Triple, b: Triple, c: Triple, d: Triple, patch: Patch, colour = '#ffffff', [s, t, w, h]: Patch = [0, 0, 1, 1]) {
        this.tri([a, b, c], [[s, t], [s + w, t], [s + w, t + h]], patch, colour);
        this.tri([a, c, d], [[s, t], [s + w, t + h], [s, t + h]], patch, colour);
    }
    done() {
        const g = new BufferGeometry();
        g.setAttribute('position', new BufferAttribute(new Float32Array(this.at), 3));
        g.setAttribute('uv', new BufferAttribute(new Float32Array(this.uv), 2));
        g.setAttribute('color', new BufferAttribute(new Float32Array(this.tone), 3));
        g.computeVertexNormals();
        return g;
    }
}
const W = 9, D = 6.5, TOP = 18.6;

/** A tenement of five storeys with its roof on. */
export function buildTenement() {
    const s = new Sheets(), ridge = TOP + 4.4;
    s.quad([-W, 0, D], [W, 0, D], [W, TOP, D], [-W, TOP, D], WHOLE); s.quad([W, 0, -D], [-W, 0, -D], [-W, TOP, -D], [W, TOP, -D], WHOLE, '#c9c4ba');
    for (const k of [-1, 1]) { const a: Triple = [k * W, 0, k * D], b: Triple = [k * W, 0, -k * D]; s.quad(a, b, [k * W, TOP, -k * D], [k * W, TOP, k * D], BLIND, '#e6ded2'); s.tri([[k * W, TOP, k * D], [k * W, TOP, -k * D], [k * W, ridge, 0]], [[0, .7], [1, .7], [.5, 1]], BLIND, '#e6ded2'); }
    const e = .7; s.quad([-W, TOP - .3, D + e], [W, TOP - .3, D + e], [W, ridge, 0], [-W, ridge, 0], TILES); s.quad([W, TOP - .3, -D - e], [-W, TOP - .3, -D - e], [-W, ridge, 0], [W, ridge, 0], TILES, '#d8d2cc');
    for (const [x, z] of [[-6, 1.6], [2.4, -1.4], [7.6, 1]]) for (const [dx, dz, nx, nz] of [[-.8, .5, .8, .5], [.8, -.5, -.8, -.5], [.8, .5, .8, -.5], [-.8, -.5, -.8, .5]]) s.quad([x + dx, TOP + 1.5, z + dz], [x + nx, TOP + 1.5, z + nz], [x + nx, ridge + 1.6, z + nz], [x + dx, ridge + 1.6, z + dz], BLIND, '#b9a698', [0, 0, .1, .3]);
    return s.done();
}

/** Four walls with the sky in their windows, floors and roof burnt out, brick up to the first storey. */
export const buildShell = (seed: number) => () => {
    const random = dice(seed), s = new Sheets();
    const wall = (from: [number, number], to: [number, number], patch: Patch, tops: number[], tint: string) => tops.slice(0, -1).forEach((h, i) => {
        const n = tops.length - 1, a = i / n, b = (i + 1) / n, at = (t: number, y: number): Triple => [from[0] + (to[0] - from[0]) * t, y, from[1] + (to[1] - from[1]) * t];
        s.tri([at(a, 0), at(b, 0), at(b, tops[i + 1])], [[a, 0], [b, 0], [b, tops[i + 1] / TOP]], patch, tint);
        s.tri([at(a, 0), at(b, tops[i + 1]), at(a, h)], [[a, 0], [b, tops[i + 1] / TOP], [a, h / TOP]], patch, tint);
    });
    const jag = (n: number, low: number) => { let h = TOP * (low + random() * (1 - low)); return Array.from({ length: n }, () => { if (random() < .55) h = TOP * (low + random() * (1 - low)); return h; }); };
    wall([-W, D], [W, D], BURNT, jag(13, .72), '#ffffff'); wall([W, -D], [-W, -D], BURNT, jag(13, seed % 2 ? .3 : .6), '#e2dacd');
    wall([-W, -D], [-W, D], BLIND, jag(6, .7), '#e8dfd2'); wall([W, D], [W, -D], BLIND, jag(6, .5), '#e8dfd2'); wall([-1, -D], [-1, D], BLIND, jag(6, .35), '#c9bcae');
    mound(s, W * .98, D * .98, 3.4, random, 7);
    return s.done();
};
function mound(s: Sheets, wide: number, deep: number, high: number, random: () => number, n: number, flat = 0) {
    const hs = Array.from({ length: (n + 1) ** 2 }, (_, i) => { const x = (i % (n + 1)) / n * 2 - 1, z = Math.floor(i / (n + 1)) / n * 2 - 1, r = Math.min(1, Math.hypot(x, z)); return Math.max(0, (1 - r ** 1.6) + flat) * high * (.6 + random() * .8) + .1; });
    const at = (i: number, j: number): Triple => [(i / n * 2 - 1) * wide, hs[j * (n + 1) + i], (j / n * 2 - 1) * deep];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) s.quad(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j), BRICK, random() < .3 ? '#d6cabd' : '#ffffff', [i / n, j / n, 1 / n, 1 / n]);
}
/** What is left of a house that was hit: a hill of brick and one corner of wall. */
export function buildHeap() {
    const random = dice(77), s = new Sheets();
    mound(s, W * 1.15, D * 1.4, 5.4, random, 9);
    for (const [x, z, u, w, h] of [[-W, D, -W + 6, D, 11], [-W, D, -W, D - 7, 14], [4, -D, 9, -D, 7]]) { const cut = h * (.4 + random() * .4); s.quad([x, 0, z], [u, 0, w], [u, cut, w], [x, h, z], BURNT, '#efe6da', [0, 0, .33, h / TOP]); }
    return s.done();
}
export const citySheets = { tenement: buildTenement, shell: buildShell(5), shellToo: buildShell(8), heap: buildHeap };

/** A block of flats beside the approach, with balconies that people stand on. */
export function buildFlats() {
    const s = new Sheets();
    const g = [-1, 0, 1].flatMap(k => { const t = buildTenement(); return [t.translate(k * 18, 0, 0)]; });
    for (const t of g) { s.at.push(...t.attributes.position.array); s.uv.push(...t.attributes.uv.array); s.tone.push(...t.attributes.color.array); t.dispose(); }
    for (let k = -1; k <= 1; k++) for (let r = 1; r < 5; r++) for (const x of [-4.5, 4.5]) {
        const y = r * 3.72 + .3, cx = k * 18 + x, z = D, a = 1.5;
        s.quad([cx - a, y, z + 1.3], [cx + a, y, z + 1.3], [cx + a, y + 1, z + 1.3], [cx - a, y + 1, z + 1.3], PLAIN, '#b7ab97'); s.quad([cx - a, y, z], [cx - a, y, z + 1.3], [cx - a, y + 1, z + 1.3], [cx - a, y + 1, z], PLAIN, '#a39885'); s.quad([cx + a, y, z + 1.3], [cx + a, y, z], [cx + a, y + 1, z], [cx + a, y + 1, z + 1.3], PLAIN, '#a39885');
        s.quad([cx - a, y, z], [cx + a, y, z], [cx + a, y, z + 1.3], [cx - a, y, z + 1.3], PLAIN, '#6e675c');
    }
    return s.done();
}

/** Streets, pavements, yards and strewn brick of one block and the half of the streets round it. */
export const BLOCK = [96, 132] as const;
export function streetSheet() {
    const canvas = document.createElement('canvas'), random = dice(12), w = 768, h = 1056, k = 8;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#7f7a71'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { ctx.globalAlpha = .1 + random() * .14; ctx.fillStyle = random() < .5 ? '#5e5a54' : '#a29c90'; const s = 2 + random() * 9; ctx.fillRect(random() * w, random() * h, s, s); }
    ctx.globalAlpha = 1; ctx.fillStyle = '#aaa396'; ctx.fillRect(7.4 * k, 7.4 * k, w - 14.8 * k, h - 14.8 * k);
    ctx.fillStyle = '#8b7c69'; ctx.fillRect(11 * k, 11 * k, w - 22 * k, h - 22 * k);
    for (let i = 0; i < 5200; i++) { ctx.globalAlpha = .14 + random() * .3; ctx.fillStyle = ['#a56a52', '#c3b29b', '#5f564c', '#6f7450', '#8d4f3c', '#59603f'][Math.floor(random() * 6)]; const s = 2 + random() * 13, x = 10 * k + random() * (w - 22 * k), y = 10 * k + random() * (h - 22 * k); ctx.fillRect(x, y, s, s * .7); }
    // tram lines down the long street, and the paths people have cleared
    ctx.globalAlpha = .75; ctx.fillStyle = '#4a4743'; for (const x of [2.2, 3.7]) { ctx.fillRect(x * k, 0, 2, h); ctx.fillRect(w - x * k, 0, 2, h); }
    ctx.globalAlpha = .5; ctx.fillStyle = '#b4a994'; for (let i = 0; i < 5; i++) ctx.fillRect(14 * k + random() * 60 * k, 12 * k, 10, h - 24 * k);
    ctx.globalAlpha = 1;
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace; map.wrapS = map.wrapT = RepeatWrapping; map.anisotropy = 8;
    return map;
}

const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
/** Seventeen bays of the airport on a curve of `radius` metres round the origin, with the great roof over the apron. */
export function buildHall(radius: number) {
    const out: BufferGeometry[] = [], stone = '#cfc5ae', pale = '#ddd5c1', dark = '#2f3a41', iron = '#59646a', bays = 21, open = 1.9;
    for (let i = 0; i < bays; i++) {
        const a = (i - (bays - 1) / 2) / bays * open, wide = radius * open / bays * 1.02, parts: BufferGeometry[] = [], middle = Math.abs(i - 10) < 3, z = 22;
        const put = (...g: BufferGeometry[]) => parts.push(...g);
        // offices behind, hangar doors in front, a roof that reaches forty metres out over the aircraft
        put(box(stone, [wide, middle ? 25 : 19, 16], [0, (middle ? 25 : 19) / 2, z + 8]), box(pale, [wide, 1, 17], [0, middle ? 25.4 : 19.4, z + 8]));
        if (!middle) put(box(iron, [wide - 1, 11, .6], [0, 5.5, z - .4]), ...[0, 1, 2, 3, 4, 5].map(k => box(dark, [wide / 7.4, 4.2, .2], [(k - 2.5) * wide / 6.4, 7.6, z - .8])));
        put(box('#8b8f8c', [wide, 1.3, 46], [0, 14.2, z - 20], [.05, 0, 0]), box('#c9c6ba', [wide, 1.9, .8], [0, 15.4, z - 43]), box('#43494a', [.8, 2.4, 44], [wide / 2, 12.9, z - 19], [.05, 0, 0]));
        for (let r = 0; r < (middle ? 2 : 1); r++) for (let k = 0; k < 5; k++) put(box(dark, [wide / 9, 2.4, .3], [(k - 2) * wide / 5.4, 17.4 + r * 4.2, z - .1]));
        if (i % 3 === 0) put(box(pale, [7, middle ? 31 : 26, 9], [wide / 2, (middle ? 31 : 26) / 2, z + 10]), box(stone, [7.6, 1, 9.6], [wide / 2, middle ? 31 : 26, z + 10]));
        for (const g of parts) out.push(g.translate(0, 0, radius - z).rotateY(a));
    }
    return join(out);
}

/** A lamp on a trestle that shows the way to the runway. */
export const buildBeacon = () => join([...[-1, 1].flatMap(s => [piece(pipe(.06, 5, .05, 6), '#7d7a70', [s * .9, 2.4, 0], [0, 0, s * .2]), box('#6a675e', [1.6, .07, .07], [0, 1.4 + (s + 1) * .8, 0])]), box('#b8492f', [2.2, .16, .4], [0, 4.9, 0]), box('#e8e2d2', [.7, .18, .42], [0, 4.9, 0])]);
export const buildBeaconLight = () => join([-.8, 0, .8].map(x => piece(new SphereGeometry(.26, 10, 8), '#fff2cc', [x, 5.2, 0])));
/** A cross, a small stone, a bare hedge: the churchyard under the approach. */
export const buildGraves = () => { const r = dice(4), out: BufferGeometry[] = []; for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * 3.2 + r(), z = (Math.floor(i / 3) - 1) * 3.4; out.push(i % 3 ? box(['#8f8c84', '#a7a297'][i % 2], [.8, 1, .16], [x, .5, z], [0, r() * .4, 0]) : join([box('#4a4740', [.12, 1.5, .1], [x, .75, z]), box('#4a4740', [.7, .12, .1], [x, 1.1, z])]), box('#5d6a43', [1, .16, 1.9], [x, .08, z + 1.1])); } return join(out); };
/** The airfield fence, one length of it. */
export const buildFence = () => join([...[-4, -2, 0, 2, 4].map(x => box('#8a8880', [.12, 2.5, .12], [x, 1.25, 0])), ...[.3, .8, 1.3, 1.8, 2.3].map(y => box('#9a988f', [8.2, .025, .025], [0, y, 0])), ...Array.from({ length: 12 }, (_, i) => box('#a3a198', [.02, 2.1, .02], [-4 + i * .7, 1.2, 0]))]);
/** The striped car that shows a pilot where to go. */
export const buildSign = () => { const out: BufferGeometry[] = [box('#22241f', [1.5, .8, .08], [0, 2.2, -1.2])]; for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) out.push(box((i + k) % 2 ? '#e8c23a' : '#1f2320', [.25, .22, .02], [-.62 + i * .25, 1.9 + k * .22, -1.25])); return join(out); };
/** The rubble hill by the fence, for children who want to see the pilots' faces. */
export function buildHill() {
    const g = new SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position, random = dice(3);
    const uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + Math.sin(x * 7 + z * 3) * .06 + Math.sin(z * 11) * .05; p.setXYZ(i, x * 21 * k, y ** 1.5 * 6.4 * (1 + Math.sin(x * 9 + 2) * .06) - .1, z * 15 * k); uv.setXY(i, .52 + (x * .5 + .5) * .46, .02 + (z * .5 + .5) * .46); }
    const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(.78 + random() * .22, i * 3, i * 3 + 3);
    g.setAttribute('color', new BufferAttribute(c, 3)); g.computeVertexNormals();
    return g;
}
/** Beams, bricks and bent iron lying on it. */
export const buildScree = () => { const r = dice(21), out: BufferGeometry[] = []; for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 2.4; out.push(box(['#8f4f3c', '#a9654d', '#b7ab98', '#6d5f52', '#7c3f30'][i % 5], [.3 + r() * .7, .18 + r() * .3, .25 + r() * .3], [Math.cos(a) * d, .1 + r() * .16, Math.sin(a) * d], [r(), r() * 6, r()])); } out.push(piece(pipe(.08, 3.4, .07, 6), '#5a4636', [.4, .7, .3], [1.1, .5, .2]), piece(new CylinderGeometry(.05, .05, 2.6, 6), '#6b4634', [-1, .5, -.6], [.9, 2, .5])); return join(out); };
