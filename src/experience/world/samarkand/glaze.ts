/* The glazed skins of Timurid Samarkand, drawn once: star mosaic, flowering vine, lettered bands and patterned brick. */
import { Color, type Texture } from 'three';
import { canvasTexture } from '../textures';
import { mulberry32 } from '../parts';

const LAPIS = '#1c3a78', NIGHT = '#132852', TURQUOISE = '#1f9aa8', PALE = '#7cc8c6', BONE = '#eae3cf', OCHRE = '#c8923f';
type Brush = CanvasRenderingContext2D;

/** Every tile was cut and fired by hand: no two pieces share quite the same glaze. */
function firing(c: Brush, size: number, seed: number, cell: number, strength = .16) {
    const rand = mulberry32(seed);
    for (let y = 0; y < size; y += cell) for (let x = 0; x < size; x += cell) {
        const v = rand();
        c.fillStyle = v > .5 ? `rgba(255,250,232,${(v - .5) * strength})` : `rgba(14,16,30,${(.5 - v) * strength * 1.3})`;
        c.fillRect(x, y, cell, cell);
    }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(188,160,118,${.25 + rand() * .4})`; c.fillRect(rand() * size, rand() * size, 1 + rand() * 4, 1 + rand() * 3); }
}

function star(c: Brush, x: number, y: number, r: number, inner: number, points: number, fill: string, edge?: string, wide = 0, turn = 0) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
        const a = turn + i * Math.PI / points, q = i % 2 ? r * inner : r;
        c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath(); c.fillStyle = fill; c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = wide; c.lineJoin = 'miter'; c.stroke(); }
}

/** Eight-pointed stars and crosses with bone-white straps. */
export const girih = (): Texture => canvasTexture('sam-girih', 512, (c, s) => {
    c.fillStyle = LAPIS; c.fillRect(0, 0, s, s);
    const p = s / 2;
    for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) {
        const x = i * p, y = j * p;
        star(c, x, y, p * .54, .765, 8, TURQUOISE, BONE, 7, 0);
        star(c, x, y, p * .4, .74, 8, NIGHT, BONE, 4, Math.PI / 8);
        star(c, x, y, p * .25, .55, 8, PALE, NIGHT, 2);
        star(c, x, y, p * .1, .6, 8, OCHRE);
        star(c, x + p / 2, y + p / 2, p * .27, .42, 4, OCHRE, BONE, 5, Math.PI / 4);
        star(c, x + p / 2, y + p / 2, p * .14, .5, 4, NIGHT, undefined, 0, Math.PI / 4);
        for (let k = 0; k < 4; k++) star(c, x + Math.cos(k * Math.PI / 2 + Math.PI / 4) * p * .33, y + Math.sin(k * Math.PI / 2 + Math.PI / 4) * p * .33, p * .045, .5, 4, BONE);
    }
    firing(c, s, 41, 16);
}, { repeat: [1, 1] });

/** White and turquoise tendrils with gold blossoms on lapis. */
export const vine = (): Texture => canvasTexture('sam-vine', 512, (c, s) => {
    c.fillStyle = LAPIS; c.fillRect(0, 0, s, s);
    c.lineCap = 'round';
    const curl = (x: number, y: number, r: number, from: number, dir: number, colour: string, wide: number) => {
        c.strokeStyle = colour; c.lineWidth = wide; c.beginPath();
        for (let i = 0; i <= 40; i++) { const t = i / 40, a = from + dir * t * 5.4, q = r * (1 - t * .82); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
        c.stroke();
        for (let i = 2; i < 9; i++) {
            const t = i / 10, a = from + dir * t * 5.4, q = r * (1 - t * .82) + 9;
            c.save(); c.translate(x + Math.cos(a) * q, y + Math.sin(a) * q); c.rotate(a + dir * .8);
            c.beginPath(); c.ellipse(0, 0, 13, 5.5, 0, 0, 7); c.fillStyle = i % 2 ? TURQUOISE : PALE; c.fill(); c.restore();
        }
    };
    const h = s / 4;
    for (const [ox, oy] of [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]]) for (const k of [-1, 1]) for (const l of [-1, 1]) {
        curl(ox + k * h * .98, oy + l * h * .5, h * .5, k > 0 ? Math.PI : 0, k * l, BONE, 5);
        curl(ox + k * h * .42, oy + l * h * 1.02, h * .38, -l * Math.PI / 2, -k * l, TURQUOISE, 5);
    }
    for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]]) {
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.save(); c.translate(x + Math.cos(a) * 25, y + Math.sin(a) * 25); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 19, 10, 0, 0, 7); c.fillStyle = i % 2 ? BONE : OCHRE; c.fill(); c.restore(); }
        star(c, x, y, 15, .6, 8, NIGHT); star(c, x, y, 7, .7, 8, OCHRE);
    }
    for (const [x, y] of [[s / 2, 0], [s / 2, s], [0, s / 2], [s, s / 2]]) { star(c, x, y, 36, .55, 6, TURQUOISE, BONE, 4); star(c, x, y, 15, .6, 6, OCHRE); }
    firing(c, s, 43, 14);
}, { repeat: [1, 1] });

/** A long band of knotted straps between turquoise fillets; one repeat is twice as long as it is high. */
export const band = (): Texture => canvasTexture('sam-band', 512, (c, s) => {
    c.fillStyle = NIGHT; c.fillRect(0, 0, s, s);
    const t = s * .075;
    for (const y of [0, s - t]) { c.fillStyle = TURQUOISE; c.fillRect(0, y, s, t); }
    for (const y of [t, s - t - 6]) { c.fillStyle = BONE; c.fillRect(0, y, s, 7); }
    c.lineJoin = 'miter';
    // tall square letters that lock into each other, in the manner of the brick inscriptions
    const g = s / 16, row = (y: number) => s * .15 + y * s * .7 / 9;
    const line = (points: [number, number][], colour: string, wide: number) => { c.strokeStyle = colour; c.lineWidth = wide; c.beginPath(); points.forEach(([x, y]) => c.lineTo(x * g, row(y))); c.stroke(); };
    for (const shift of [0, 8]) {
        const at = (points: [number, number][]): [number, number][] => points.map(([x, y]) => [x + shift, y]);
        const w = g * .5;
        line(at([[.5, 8.5], [7.5, 8.5]]), BONE, w); line(at([[1, .5], [1, 8.5]]), BONE, w); line(at([[2.2, .5], [2.2, 6.5], [4.4, 6.5], [4.4, 4.2], [3.3, 4.2], [3.3, 8.5]]), BONE, w);
        line(at([[5.6, 8.5], [5.6, .5], [6.7, .5], [6.7, 6.6]]), BONE, w); line(at([[3.4, .5], [4.6, .5], [4.6, 2.6], [3.4, 2.6], [3.4, .3]]), PALE, w * .8);
        line(at([[7.7, .8], [7.7, 6.4]]), OCHRE, w * .7);
        star(c, (shift + 6.15) * g, row(7.5), 11, .5, 8, OCHRE);
    }
    firing(c, s, 47, 12, .14);
}, { repeat: [1, 1] });

/** Buff brick with glazed headers laid in lozenges: 32 courses a repeat. */
export const banna = (): Texture => canvasTexture('sam-banna', 1024, (c, s) => {
    const rand = mulberry32(53), n = 32, k = s / n, tone = new Color();
    c.fillStyle = '#a58c68'; c.fillRect(0, 0, s, s);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = Math.min(x, n - x), dy = Math.min(y, n - y), away = dx + dy, back = Math.abs(x - 16) + Math.abs(y - 16);
        const colour = away === 16 || back === 0 ? '#1d8f9e' : away === 13 || away === 19 ? '#1c3a78' : away < 4 && away !== 2 ? '#1c3a78' : back < 4 && back !== 2 ? '#1d8f9e' : null;
        tone.set(colour ?? '#cdb48a').offsetHSL(0, (rand() - .5) * .05, (rand() - .5) * (colour ? .07 : .1));
        c.fillStyle = `#${tone.getHexString()}`;
        c.fillRect(x * k + 1.2, y * k + 2, k - 2.4, k - 4);
        c.fillStyle = colour ? 'rgba(255,255,255,.2)' : 'rgba(255,240,210,.18)'; c.fillRect(x * k + 2, y * k + 2, k - 4, 3);
        c.fillStyle = 'rgba(50,34,20,.2)'; c.fillRect(x * k + 2, (y + 1) * k - 5, k - 4, 3);
    }
}, { repeat: [1, 1] });

/** Hand-woven cotton in undyed thread; colour comes from the model. */
export const cotton = (): Texture => canvasTexture('sam-cotton', 256, (c, s) => {
    const rand = mulberry32(59);
    c.fillStyle = '#f3ede0'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < s; i += 2) { const v = rand(); c.fillStyle = `rgba(80,60,40,${v * .13})`; c.fillRect(0, i, s, 1); c.fillStyle = `rgba(80,60,40,${rand() * .12})`; c.fillRect(i, 0, 1, s); }
    for (const x of [18, 30, 146, 158]) { c.fillStyle = 'rgba(60,34,22,.3)'; c.fillRect(x, 0, 6, s); }
    for (let i = 0; i < 26; i++) { const x = rand() * s, y = rand() * s, r = 14 + rand() * 40, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(96,72,46,.14)'); g.addColorStop(1, 'rgba(96,72,46,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); }
}, { repeat: [1, 1] });

/** A knotted carpet, borders and all, one to a picture. */
export const carpet = (): Texture => canvasTexture('sam-carpet', 512, (c, s) => {
    const red = '#7d2628', deep = '#451a22', cream = '#d9c294', blue = '#23415c';
    c.fillStyle = deep; c.fillRect(0, 0, s, s);
    const frame = (at: number, colour: string) => { c.fillStyle = colour; c.fillRect(at, at, s - at * 2, s - at * 2); };
    frame(12, cream); frame(18, blue);
    for (let i = 0; i < 16; i++) for (const e of [40, s - 40]) for (const flip of [0, 1]) { const q = 32 + i * 30; star(c, flip ? e : q, flip ? q : e, 12, .5, 4, i % 2 ? cream : '#b5532f'); }
    frame(62, cream); frame(68, red);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
        const cx = 145 + x * 111, cy = 112 + y * 72;
        star(c, cx, cy, 44, .72, 8, deep, cream, 3, Math.PI / 8); star(c, cx, cy, 27, .7, 8, (x + y) % 2 ? blue : '#b5532f', cream, 2); star(c, cx, cy, 10, .5, 4, cream);
        if (x < 2 && y < 4) star(c, cx + 55, cy + 36, 13, .45, 4, '#c98d45');
    }
    const rand = mulberry32(61);
    for (let i = 0; i < s; i += 2) { c.fillStyle = `rgba(20,8,8,${rand() * .22})`; c.fillRect(0, i, s, 1); }
}, { repeat: [1, 1] });
