import * as THREE from 'three';
import { photographed } from '../../look/photo';
import { mulberry32 } from '../parts';

const textures = new Map<string, THREE.Texture>();

export function civilTexture(kind: 'timber' | 'road' | 'water' | 'scenery' | 'portrait') {
    const cached = textures.get(kind);
    if (cached) return cached;
    const photo = kind === 'timber' ? photographed('boards', '#95704f', [8, 8], { turned: true }) : kind === 'road' ? photographed('dirt', '#9e8d71', [8, 8]) : null;
    if (photo) {
        textures.set(kind, photo);
        return photo;
    }
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const rand = mulberry32(1863);
    if (kind === 'scenery') {
        const sky = ctx.createLinearGradient(0, 0, 0, 256);
        sky.addColorStop(0, '#51676f');
        sky.addColorStop(0.59, '#d5b98b');
        sky.addColorStop(1, '#525741');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, 256, 256);
        for (const [layer, color] of ['#84907b', '#626f5d', '#394b40'].entries()) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(0, 150 + layer * 25);
            for (let x = 0; x <= 256; x += 8) {
                ctx.lineTo(x, 149 + layer * 28 + Math.sin(x / (20 + layer * 8)) * 13 + rand() * 6);
            }
            ctx.lineTo(256, 256);
            ctx.lineTo(0, 256);
            ctx.fill();
        }
        ctx.fillStyle = '#d6be8b';
        ctx.fillRect(149, 125, 49, 47);
        ctx.fillStyle = '#624844';
        ctx.beginPath();
        ctx.moveTo(140, 128); ctx.lineTo(174, 102); ctx.lineTo(207, 128); ctx.fill();
        ctx.fillRect(169, 148, 9, 24);
        ctx.fillRect(155, 137, 8, 10); ctx.fillRect(185, 137, 8, 10);
    } else if (kind === 'portrait') {
        const vignette = ctx.createRadialGradient(126, 100, 30, 128, 128, 170);
        vignette.addColorStop(0, '#97836b');
        vignette.addColorStop(1, '#292323');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, 256, 256);
        const oval = (x: number, y: number, w: number, h: number, fill: string, r = 0) => {
            ctx.fillStyle = fill;
            ctx.beginPath(); ctx.ellipse(x, y, w, h, r, 0, Math.PI * 2); ctx.fill();
        };
        oval(128, 238, 86, 84, '#28313a');
        oval(122, 167, 18, 28, '#e1d4b7', -0.24);
        oval(113, 109, 29, 45, '#ccc4ac', -0.16);
        oval(137, 122, 19, 33, '#b9b4a4', 0.2);
        oval(112, 131, 20, 28, '#bf9276', -0.17);
        oval(97, 124, 9, 8, '#bf9276');
        oval(109, 122, 4, 2, '#433632');
        oval(111, 142, 8, 2, '#835d52');
    } else if (kind === 'water') {
        const pixels = ctx.createImageData(256, 256);
        const turn = Math.PI * 2;
        for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
            const u = x / 256;
            const v = y / 256;
            const curl = Math.sin(turn * (u * 3 + v * 2)) * 1.6;
            const ripple = Math.sin(turn * (v * 13 + u * 2) + curl);
            const chop = Math.sin(turn * (u * 6 - v * 8) + Math.sin(turn * u * 4));
            const swell = Math.cos(turn * (u * 2 - v * 3));
            const n = 127 + ripple * (13 + 8 * swell) + chop * 12 + swell * 21;
            const i = (x + y * 256) * 4;
            pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = n;
            pixels.data[i + 3] = 255;
        }
        ctx.putImageData(pixels, 0, 0);
    } else {
        ctx.fillStyle = kind === 'timber' ? '#95704f' : '#9e8d71';
        ctx.fillRect(0, 0, 256, 256);
        if (kind === 'timber') {
            for (let row = 0; row < 8; row++) {
                ctx.fillStyle = ['#a17e5a', '#927155', '#89664b'][row % 3];
                ctx.fillRect(0, row * 32, 256, 32);
                ctx.fillStyle = '#573f32';
                ctx.fillRect(0, row * 32, 256, 2);
                ctx.fillRect(row * 67 % 256, row * 32, 2, 32);
            }
        }
        for (let i = 0; i < 2700; i++) {
            ctx.fillStyle = rand() < 0.5 ? '#38291c21' : '#ffe0b127';
            ctx.fillRect(rand() * 256, rand() * 256, kind === 'timber' ? 5 + rand() * 50 : 1 + rand() * 5, 1 + rand() * 2);
        }
    }
    const texture = new THREE.CanvasTexture(canvas);
    if (kind !== 'water') texture.colorSpace = THREE.SRGBColorSpace;
    if (kind === 'timber' || kind === 'road' || kind === 'water') {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        const repeat = kind === 'water' ? 18 : 8;
        texture.repeat.set(repeat, repeat);
        texture.anisotropy = 4;
    }
    textures.set(kind, texture);
    return texture;
}

/** Rasterize diegetic lettering from the localized landmark title. */
export function signTexture(label: string) {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#4e3e35';
    ctx.fillRect(0, 0, 384, 64);
    ctx.strokeStyle = '#b18a5d';
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 5, 374, 54);
    ctx.fillStyle = '#e4c494';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 192, 34, 355);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}
