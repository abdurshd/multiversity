import { CanvasTexture, SRGBColorSpace } from 'three';
import { mulberry32 } from '../parts';

/** A raised floor of dark panels, some of them grilles. `count` is the number of panels along one side of the picture. */
export function floorPlan(count = 26) {
    const canvas = document.createElement('canvas'), size = 2048, tile = size / count;
    canvas.width = canvas.height = size;
    const c = canvas.getContext('2d')!, random = mulberry32(14);
    c.fillStyle = '#414a54'; c.fillRect(0, 0, size, size);
    for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) {
        c.fillStyle = `hsl(210 ${8 + random() * 5}% ${32 + random() * 5}%)`; c.fillRect(x * tile + 1.5, y * tile + 1.5, tile - 3, tile - 3);
        if (random() < .1) { c.fillStyle = 'rgba(8,12,16,.7)'; for (let i = 0; i < 6; i++) c.fillRect(x * tile + 10, y * tile + 10 + i * (tile - 20) / 6, tile - 20, 4); }
    }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${random() < .5 ? '255,255,255' : '0,0,0'},.03)`; c.fillRect(random() * size, random() * size, 20 + random() * 90, 1.5); }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
    return map;
}
