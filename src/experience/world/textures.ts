/* Textures by the square: a tinted photo where one is loaded, a drawn pattern cached by key otherwise. */
import * as THREE from 'three';
import { groundPhoto, photographed, type Photo } from '../look/photo';

const cache = new Map<string, THREE.Texture>();

export function canvasTexture(
    key: string,
    size: number,
    draw: (ctx: CanvasRenderingContext2D, size: number) => void,
    opts?: { repeat?: [number, number] }
): THREE.Texture {
    const cacheKey = `${key}|${opts?.repeat?.join(',') ?? ''}`;
    const hit = cache.get(cacheKey);
    if (hit) return hit;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    draw(ctx, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (opts?.repeat) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(opts.repeat[0], opts.repeat[1]);
    }
    tex.anisotropy = 4;
    cache.set(cacheKey, tex);
    return tex;
}

/** Deterministic PRNG so textures are stable across reloads. */
function rng(seed: number) {
    let a = seed >>> 0;
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function mineralGrain(ctx: CanvasRenderingContext2D, size: number, rand: () => number, strength: number) {
    for (let i = 0; i < size * 19; i++) {
        const light = rand() > 0.46;
        const opacity = strength * (0.08 + rand() * 0.92);
        ctx.fillStyle = light ? `rgba(248,235,209,${opacity})` : `rgba(60,47,44,${opacity})`;
        ctx.fillRect(rand() * size, rand() * size, 0.5 + rand() * 3.5, 0.6 + rand() * 1.8);
    }
}

/** Tileable value noise for strata, snow drift and grit at different scales. */
function tileNoise(size: number, rand: () => number) {
    const values = Array.from({ length: size * size }, rand);
    const sample = (x: number, y: number) => values[(y % size) * size + x % size];
    return (u: number, v: number) => {
        const x = u * size;
        const y = v * size;
        const ix = Math.floor(x);
        const iy = Math.floor(y);
        const fx = THREE.MathUtils.smoothstep(x - ix, 0, 1);
        const fy = THREE.MathUtils.smoothstep(y - iy, 0, 1);
        const top = THREE.MathUtils.lerp(sample(ix, iy), sample(ix + 1, iy), fx);
        const bottom = THREE.MathUtils.lerp(sample(ix, iy + 1), sample(ix + 1, iy + 1), fx);
        return THREE.MathUtils.lerp(top, bottom, fy);
    };
}

// ─── Soft round sprite for particles (snow/dust/smoke) ─────────────────────
export function softSprite(): THREE.Texture {
    return canvasTexture('soft', 64, (ctx, s) => {
        const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.4, 'rgba(255,255,255,0.7)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
    });
}

// ─── Sun-baked brick ───────────────────────────────────────────────────────
export function brickTexture(base: string, mortar: string, repeat: [number, number], seed = 3): THREE.Texture {
    const photo = photographed('brick', base, repeat);
    if (photo) return photo;
    return canvasTexture(`brick-${base}-${mortar}-${seed}`, 256, (ctx, s) => {
        const rand = rng(seed);
        ctx.fillStyle = mortar;
        ctx.fillRect(0, 0, s, s);
        const rows = 10;
        const bh = s / rows;
        const baseColor = new THREE.Color(base);
        for (let r = 0; r < rows; r++) {
            const offset = (r % 2) * (s / 8);
            for (let cx = -1; cx < 5; cx++) {
                const bw = s / 4;
                const x = cx * bw + offset;
                const c = baseColor.clone();
                c.offsetHSL((rand() - 0.5) * 0.02, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.07);
                ctx.fillStyle = `#${c.getHexString()}`;
                ctx.fillRect(x + 1.5, r * bh + 1.5, bw - 3, bh - 3);
                const firing = ctx.createLinearGradient(0, r * bh, 0, (r + 1) * bh);
                firing.addColorStop(0, 'rgba(253,232,195,0.21)');
                firing.addColorStop(0.24, 'rgba(253,232,195,0)');
                firing.addColorStop(0.82, 'rgba(63,42,35,0.02)');
                firing.addColorStop(1, 'rgba(63,42,35,0.27)');
                ctx.fillStyle = firing;
                ctx.fillRect(x + 1.5, r * bh + 1.5, bw - 3, bh - 3);
            }
        }
        mineralGrain(ctx, s, rand, 0.2);
    }, { repeat });
}

// ─── Timurid tile mosaic (lapis / turquoise / gold geometric) ──────────────
export function mosaicTexture(repeat: [number, number], seed = 7): THREE.Texture {
    return canvasTexture(`mosaic-${seed}`, 256, (ctx, s) => {
        const rand = rng(seed);
        ctx.fillStyle = '#173d51';
        ctx.fillRect(0, 0, s, s);
        const count = 24;
        const tile = s / count;
        const palette = ['#215675', '#2d6d82', '#367f87', '#3e8f90', '#c3a267', '#d9c8a3'];
        for (let y = 0; y < count; y++) {
            for (let x = 0; x < count; x++) {
                const dx = Math.abs(x % 12 - 5.5);
                const dy = Math.abs(y % 12 - 5.5);
                const diamond = dx + dy;
                const diamondEdge = diamond === 6 || diamond === 2;
                const arms = Math.min(dx, dy) < 1 && Math.max(dx, dy) > 3;
                const index = diamondEdge ? (diamond === 6 ? 4 : 5) : arms ? 2 : diamond < 6 ? 3 : 0;
                const c = new THREE.Color(palette[index]);
                c.offsetHSL(0, (rand() - 0.5) * 0.03, (rand() - 0.5) * 0.07);
                ctx.fillStyle = `#${c.getHexString()}`;
                ctx.fillRect(x * tile + 0.45, y * tile + 0.45, tile - 0.9, tile - 0.9);
                ctx.fillStyle = 'rgba(255,245,213,0.12)';
                ctx.fillRect(x * tile + 1, y * tile + 1, tile - 2, 1);
            }
        }
        mineralGrain(ctx, s, rand, 0.1);
    }, { repeat });
}

// ─── Dome glaze: turquoise with subtle tile seams ──────────────────────────
export function domeTexture(base: string, repeat: [number, number]): THREE.Texture {
    return canvasTexture(`dome-${base}`, 256, (ctx, s) => {
        const rand = rng(11);
        const baseColor = new THREE.Color(base);
        const n = 12;
        const cell = s / n;
        for (let y = 0; y < n; y++) {
            for (let x = 0; x < n; x++) {
                const c = baseColor.clone();
                c.offsetHSL((rand() - 0.5) * 0.015, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.07);
                ctx.fillStyle = `#${c.getHexString()}`;
                ctx.fillRect(x * cell, y * cell, cell, cell);
                ctx.fillStyle = 'rgba(231,244,226,0.12)';
                ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, 1.3);
                ctx.strokeStyle = 'rgba(10,25,40,0.25)';
                ctx.strokeRect(x * cell + 0.5, y * cell + 0.5, cell - 1, cell - 1);
            }
        }
        mineralGrain(ctx, s, rand, 0.12);
    }, { repeat });
}

// ─── Plaza paving ──────────────────────────────────────────────────────────
export function pavingTexture(repeat: [number, number]): THREE.Texture {
    const photo = photographed('paving', '#b0a48d', repeat, { contrast: .8 });
    if (photo) return photo;
    return canvasTexture('paving', 256, (ctx, s) => {
        const rand = rng(17);
        ctx.fillStyle = '#a39680';
        ctx.fillRect(0, 0, s, s);
        const rowHeight = s / 8;
        for (let y = 0; y < 8; y++) {
            const offset = (y % 2) * s / 10;
            for (let x = -1; x < 5; x++) {
                const edge = x * s / 5 + offset;
                const c = new THREE.Color('#b9ad95').offsetHSL((rand() - 0.5) * 0.025, 0, (rand() - 0.5) * 0.105);
                ctx.fillStyle = `#${c.getHexString()}`;
                ctx.fillRect(edge + 1, y * rowHeight + 1, s / 5 - 2, rowHeight - 2);
                ctx.fillStyle = 'rgba(255,244,223,0.16)';
                ctx.fillRect(edge + 1.5, y * rowHeight + 1.5, s / 5 - 3, 1);
                ctx.fillStyle = 'rgba(53,45,35,0.13)';
                ctx.fillRect(edge + 1, (y + 1) * rowHeight - 3, s / 5 - 2, 1.5);
            }
        }
        mineralGrain(ctx, s, rand, 0.26);
    }, { repeat });
}

// ─── Ground noise (subtle mottling for terrain) ────────────────────────────
export function groundNoise(tint: string, repeat: [number, number], seed = 23, kind: Photo = groundPhoto(tint)): THREE.Texture {
    const photo = photographed(kind, tint, repeat, { contrast: .85 });
    if (photo) return photo;
    return canvasTexture(`ground-${tint}-${seed}`, 256, (ctx, s) => {
        const rand = rng(seed);
        const color = new THREE.Color(tint).getRGB(new THREE.Color(), THREE.SRGBColorSpace);
        const ridges = tileNoise(5, rand);
        const grit = tileNoise(24, rand);
        const pixels = ctx.createImageData(s, s);
        for (let y = 0; y < s; y++) {
            for (let x = 0; x < s; x++) {
                const broad = ridges(x / s, y / s);
                const chips = grit(x / s, y / s);
                const value = 0.8 + broad * 0.24 + chips * 0.12 + (rand() - 0.5) * 0.075;
                const index = (y * s + x) * 4;
                pixels.data[index] = 255 * color.r * value;
                pixels.data[index + 1] = 255 * color.g * value;
                pixels.data[index + 2] = 255 * color.b * value;
                pixels.data[index + 3] = 255;
            }
        }
        ctx.putImageData(pixels, 0, 0);
    }, { repeat });
}

/** Narrow stained boards laid across a flight deck. Repeats by the unit. */
export const deckPlanks = () => canvasTexture('deck-planks', 512, (ctx, s) => {
    const random = rng(767), rows = 32, tall = s / rows;
    for (let r = 0; r < rows; r++) {
        let x = -random() * s * .5;
        while (x < s) {
            const long = s * (.4 + random() * .4), tone = 186 + random() * 52;
            ctx.fillStyle = `rgb(${tone},${tone - 5},${tone - 13})`; ctx.fillRect(x, r * tall, long, tall);
            for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgba(${random() < .5 ? '60,52,44' : '255,250,240'},.09)`; ctx.fillRect(x, r * tall + random() * tall, long, 1); }
            ctx.fillStyle = 'rgba(44,40,38,.6)'; ctx.fillRect(x + long - 1, r * tall, 1.6, tall);
            x += long;
        }
        ctx.fillStyle = 'rgba(44,40,38,.62)'; ctx.fillRect(0, r * tall, s, 1.5);
    }
    for (let i = 0; i < 26; i++) {
        const x = random() * s, y = random() * s, r = 10 + random() * 46, blot = ctx.createRadialGradient(x, y, 0, x, y, r);
        blot.addColorStop(0, 'rgba(40,36,34,.2)'); blot.addColorStop(1, 'rgba(40,36,34,0)');
        ctx.fillStyle = blot; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
}, { repeat: [.1, .1] });

// ─── Felt / fabric for yurts ───────────────────────────────────────────────
export function feltTexture(base: string, repeat: [number, number]): THREE.Texture {
    return canvasTexture(`felt-${base}`, 128, (ctx, s) => {
        const rand = rng(29);
        const baseColor = new THREE.Color(base);
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, s, s);
        const weave = 4;
        ctx.fillStyle = 'rgba(46,35,28,0.075)';
        for (let y = 0; y < s; y += weave) ctx.fillRect(0, y, s, 1);
        ctx.fillStyle = 'rgba(255,248,228,0.13)';
        for (let x = 0; x < s; x += weave) ctx.fillRect(x, 0, 1, s);
        for (let i = 0; i < 500; i++) {
            const c = baseColor.clone();
            c.offsetHSL(0, 0, (rand() - 0.5) * 0.06);
            ctx.fillStyle = `#${c.getHexString()}`;
            ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 4, 1 + rand() * 2);
        }
    }, { repeat });
}

export function bannerTexture(color: string): THREE.Texture {
    return canvasTexture(`banner-${color}`, 128, (ctx, size) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = 'rgba(32,23,19,0.34)';
        ctx.lineWidth = 4;
        ctx.strokeRect(3, 3, size - 6, size - 6);
        ctx.strokeStyle = 'rgba(247,227,180,0.34)';
        ctx.lineWidth = 1.3;
        ctx.strokeRect(7, 7, size - 14, size - 14);
        mineralGrain(ctx, size, rng(31), 0.14);
    });
}

// Eight-point rosettes with interlaced straps. The same repeat is used at
// architectural scale in glazed brick and at a finer scale in woven silk.
export function rosette(base:string, leaf:string, thread:string, repeat:[number,number]) {
    return canvasTexture('samarqand'+base+leaf+thread,512,(c,size)=>{
        c.fillStyle=base;
        c.fillRect(0,0,size,size);
        c.lineJoin='round';
        for(const [x,y] of [[0,0],[512,0],[0,512],[512,512],[256,256]]){
            c.save();
            c.translate(x,y);
            for(let i=0;i<8;i++){
                c.rotate(Math.PI/4);
                c.beginPath(); c.moveTo(0,56); c.lineTo(59,137); c.lineTo(0,207); c.lineTo(-59,137); c.closePath();
                c.fillStyle=leaf; c.fill(); c.lineWidth=7; c.strokeStyle=thread; c.stroke();
                c.beginPath(); c.moveTo(0,85); c.quadraticCurveTo(51,131,0,180); c.quadraticCurveTo(-51,131,0,85);
                c.fillStyle=base; c.fill(); c.lineWidth=3; c.stroke();
                c.beginPath(); c.arc(0,133,10,0,Math.PI*2); c.fillStyle=thread;c.fill();
            }
            for(const r of [112,88,49]){
                c.beginPath();
                for(let i=0;i<16;i++){
                    const a=i*Math.PI/8, radius=r*(i%2?.62:1);
                    c.lineTo(radius*Math.cos(a),radius*Math.sin(a));
                }
                c.closePath(); c.fillStyle=r===88?base:leaf;c.fill();c.lineWidth=6;c.stroke();
            }
            c.restore();
        }
        mineralGrain(c,size,rng(143),.28);
    },{repeat});
}

/** The board over the gate of Jiayuguan, read from right to left. */
export const passName = () => canvasTexture('pass-name', 512, (ctx, s) => {
    ctx.fillStyle = '#1d3348';
    ctx.fillRect(0, 0, s, s);
    ctx.save();
    ctx.scale(1, 4.4);
    ctx.fillStyle = '#e0b85c';
    ctx.font = '700 104px "Noto Serif CJK SC", "Songti SC", SimSun, "Noto Serif KR", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    [...'嘉峪關'].reverse().forEach((sign, i) => ctx.fillText(sign, s * (.2 + i * .3), s / 8.8));
    ctx.restore();
}, { repeat: [1, 1] });
