import type { Texture } from 'three';
import { canvasTexture } from '../world/textures';

/** The air round a small flame: bright at the wick and gone long before the edge, so that it never reads as a disc. */
export function halo(): Texture {
    return canvasTexture('sneak-halo', 128, (ctx, s) => {
        const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
        for (let i = 0; i <= 16; i++) {
            const r = i / 16;
            g.addColorStop(r, `rgba(255,255,255,${((1 - r) ** 3 / (1 + 22 * r * r)).toFixed(4)})`);
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
    });
}
