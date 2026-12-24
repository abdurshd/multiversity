/* Floors, boards and rugs drawn once and repeated. Every pattern comes with a matching relief. */
import { CanvasTexture, Color, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { mulberry32 } from './parts';

export interface Laid { map: Texture; bump: Texture; /** Scene units covered by one repeat. */ span: number }

const made = new Map<string, Laid>();

function lay(key: string, size: number, span: number, draw: (paint: CanvasRenderingContext2D, relief: CanvasRenderingContext2D, size: number, random: () => number) => void): Laid {
    const known = made.get(key);
    if (known) return known;
    const sheets = [0, 1].map(() => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        return canvas;
    });
    draw(sheets[0].getContext('2d')!, sheets[1].getContext('2d')!, size, mulberry32(key.length * 97 + size));
    const [map, bump] = sheets.map(sheet => {
        const texture = new CanvasTexture(sheet);
        texture.wrapS = texture.wrapT = RepeatWrapping;
        texture.anisotropy = 8;
        return texture;
    });
    map.colorSpace = SRGBColorSpace;
    const out = { map, bump, span };
    made.set(key, out);
    return out;
}

const shift = (c: Color, by: number, warm = 0) => `#${c.clone().offsetHSL(warm, 0, by).getHexString()}`;

/** One wooden board with its grain, knots and bevelled edge. */
function board(paint: CanvasRenderingContext2D, relief: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, tone: Color, random: () => number) {
    const along = w >= h, long = along ? w : h, wide = along ? h : w;
    paint.save();
    paint.beginPath();
    paint.rect(x, y, w, h);
    paint.clip();
    paint.translate(x, y);
    if (!along) { paint.translate(w, 0); paint.rotate(Math.PI / 2); }
    paint.fillStyle = shift(tone, (random() - .5) * .075, (random() - .5) * .014);
    paint.fillRect(0, 0, long, wide);
    const waves = random() * 9, bow = random() * wide * .12;
    for (let i = 0; i < wide * .8; i++) {
        const at = random() * wide;
        paint.strokeStyle = random() < .62 ? `rgba(38,22,10,${.05 + random() * .13})` : `rgba(255,226,180,${.03 + random() * .07})`;
        paint.lineWidth = .4 + random() * 1.1;
        paint.beginPath();
        for (let t = 0; t <= 8; t++) paint.lineTo(long * t / 8, at + Math.sin(t * .8 + waves) * bow);
        paint.stroke();
    }
    if (random() < .07) {
        const kx = long * (.15 + random() * .7), ky = wide * (.3 + random() * .4), r = wide * (.07 + random() * .08);
        for (let i = 4; i > 0; i--) {
            paint.fillStyle = `rgba(44,24,12,${.13 + (4 - i) * .08})`;
            paint.beginPath();
            paint.ellipse(kx, ky, r * i * .75, r * i * .4, 0, 0, 7);
            paint.fill();
        }
    }
    paint.restore();
    paint.strokeStyle = 'rgba(20,11,6,.62)';
    paint.lineWidth = 1.3;
    paint.strokeRect(x, y, w, h);
    const height = 176 + random() * 60;
    relief.fillStyle = `rgb(${height},${height},${height})`;
    relief.fillRect(x, y, w, h);
    relief.strokeStyle = '#1c1c1c';
    relief.lineWidth = 2;
    relief.strokeRect(x, y, w, h);
}

/** Straight boards of random length. */
export const planks = (colour: string, rows = 8, span = 9) => lay(`planks-${colour}-${rows}-${span}`, 1024, span, (paint, relief, size, random) => {
    const tone = new Color(colour), tall = size / rows;
    for (let r = 0; r < rows; r++) {
        const cut = random() * size, half = size * (.38 + random() * .24);
        for (const [from, long] of [[cut, half], [cut + half, size - half]]) for (const wrap of [0, -size]) board(paint, relief, from + wrap, r * tall, long, tall, tone, wrap ? mulberry32(r * 31 + Math.round(long)) : mulberry32(r * 31 + Math.round(long)));
    }
});

/** Oak blocks laid in a herringbone. */
export const herringbone = (colour: string, span = 9.6) => lay(`herringbone-${colour}-${span}`, 1024, span, (paint, relief, size) => {
    const tone = new Color(colour), w = size / 24, long = w * 4;
    for (let i = -28; i < 54; i++) for (let j = -5; j < 6; j++) {
        const x = i * w + j * long * 2, y = i * w, key = (((i % 24) + 24) % 24) * 57 + ((((x / w) % 24) + 24) % 24) * 13;
        if (y < -long || y > size + long || x < -long * 2 || x > size + long) continue;
        board(paint, relief, x, y, long, w, tone, mulberry32(key + 5));
        board(paint, relief, x + long, y - long + w, w, long, tone, mulberry32(key + 9001));
    }
});

/** Smooth stone squares, two tones turn about. */
export const flagstones = (light: string, dark: string, span = 9) => lay(`flags-${light}-${dark}-${span}`, 1024, span, (paint, relief, size, random) => {
    const n = 4, s = size / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        paint.fillStyle = shift(new Color((i + j) % 2 ? dark : light), (random() - .5) * .04);
        paint.fillRect(i * s, j * s, s, s);
        paint.save();
        paint.beginPath(); paint.rect(i * s, j * s, s, s); paint.clip();
        for (let v = 0; v < 7; v++) {
            paint.strokeStyle = random() < .5 ? 'rgba(255,255,255,.13)' : 'rgba(30,26,24,.13)';
            paint.lineWidth = .6 + random() * 2.4;
            paint.beginPath();
            let x = i * s + random() * s, y = j * s;
            paint.moveTo(x, y);
            for (let k = 0; k < 7; k++) { x += (random() - .5) * 70; y += s / 6; paint.lineTo(x, y); }
            paint.stroke();
        }
        paint.restore();
        const h = 190 + random() * 30;
        relief.fillStyle = `rgb(${h},${h},${h})`; relief.fillRect(i * s, j * s, s, s);
        relief.strokeStyle = '#222'; relief.lineWidth = 4; relief.strokeRect(i * s, j * s, s, s);
        paint.strokeStyle = 'rgba(30,26,22,.6)'; paint.lineWidth = 2; paint.strokeRect(i * s, j * s, s, s);
    }
});

/** A hand-knotted rug: a field of small flowers, a medallion and running borders. One repeat is the whole rug. */
export const rug = (ground: string, border: string, light: string, plain = false) => lay(`rug-${ground}-${border}-${light}-${plain}`, 1024, 1, (paint, relief, size, random) => {
    const flower = (x: number, y: number, r: number, petal: string, heart: string, n = 8) => {
        paint.fillStyle = petal;
        for (let i = 0; i < n; i++) {
            const a = i / n * Math.PI * 2;
            paint.beginPath(); paint.ellipse(x + Math.cos(a) * r * .58, y + Math.sin(a) * r * .58, r * .42, r * .2, a, 0, 7); paint.fill();
        }
        paint.fillStyle = heart; paint.beginPath(); paint.arc(x, y, r * .27, 0, 7); paint.fill();
    };
    const band = (inset: number, wide: number, colour: string) => { paint.fillStyle = colour; paint.fillRect(inset, inset, size - inset * 2, size - inset * 2); paint.fillStyle = ground; paint.fillRect(inset + wide, inset + wide, size - (inset + wide) * 2, size - (inset + wide) * 2); };
    paint.fillStyle = ground; paint.fillRect(0, 0, size, size);
    band(10, 10, light); band(28, plain ? 26 : 92, border); band(plain ? 62 : 126, 7, light);
    if (!plain) {
        for (let i = 0; i < 13; i++) for (const [x, y] of [[74 + i * 73, 74], [74 + i * 73, size - 74], [74, 74 + i * 73], [size - 74, 74 + i * 73]]) flower(x, y, i % 2 ? 26 : 34, i % 2 ? light : ground, i % 2 ? ground : light);
        for (let x = 180; x < size - 150; x += 66) for (let y = 180; y < size - 150; y += 66) flower(x + (Math.round(y / 66) % 2) * 33, y, 16, (x + y) % 5 < 2 ? light : border, ground, 6);
        for (const [r, c] of [[210, border], [196, light], [186, ground], [120, border], [110, light], [62, ground]] as const) {
            paint.fillStyle = c; paint.beginPath();
            for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, k = r * (1 + Math.abs(Math.sin(a * 8)) * .16); paint.lineTo(size / 2 + Math.cos(a) * k, size / 2 + Math.sin(a) * k); }
            paint.fill();
        }
        flower(size / 2, size / 2, 52, light, border, 12);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; flower(size / 2 + Math.cos(a) * 154, size / 2 + Math.sin(a) * 154, 22, light, border, 6); }
    }
    // the pile catches light knot by knot
    relief.fillStyle = '#808080'; relief.fillRect(0, 0, size, size);
    for (let i = 0; i < 60000; i++) {
        const x = random() * size, y = random() * size, dark = random() < .5;
        paint.fillStyle = dark ? 'rgba(20,12,10,.09)' : 'rgba(255,240,220,.06)'; paint.fillRect(x, y, 3, 1.4);
        relief.fillStyle = dark ? 'rgba(30,30,30,.4)' : 'rgba(230,230,230,.4)'; relief.fillRect(x, y, 2.4, 2.4);
    }
});
