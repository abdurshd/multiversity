import { memo, useEffect, useRef } from 'react';
import type { BattleDeployment } from '../types';

export interface Extent { left: number; top: number; width: number; height: number }

/** A shaded field sketch, cached independently of the moving SVG layer. Use
 * authored elevations at crossings and on the coast. Stylize the outer hills. */
export const Relief = memo(function Relief({ field, id, left, top, width, height }: Extent & {
    field: BattleDeployment; id: string;
}) {
    const canvas = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const ctx = canvas.current?.getContext('2d');
        if (!ctx) return;
        const w = 640, h = Math.round(w * height / width);
        ctx.canvas.width = w;
        ctx.canvas.height = h;
        const image = ctx.createImageData(w, h);
        const snow = id === 'chosin' || id === 'philadelphia-raid';
        const arid = id === 'alamein' || id === 'mars' || id === 'gates-of-europe';
        const base = snow ? [98, 120, 129] : arid ? [133, 95, 62] : [72, 94, 77];
        const heights = new Float32Array(w * h);
        const step = width / w;
        const seed = id.length * 3.47;
        let grain = 914;
        for (let j = 0; j < h; j++) {
            for (let i = 0; i < w; i++) {
                const x = left + i * step, z = top + j * step;
                const rim = Math.abs(i / w - .5) * 2;
                const ridge = Math.sin(.093 * x + seed + Math.sin(z * .047)) * Math.cos(.083 * z)
                    + .42 * Math.sin(x * .2 - z * .07) + .21 * Math.cos(z * .29 + x * .17)
                    + .09 * Math.sin(x * .55 + Math.cos(z * .46));
                heights[j * w + i] = (.45 + rim ** 2 * 4) * ridge + Math.min(12, field.elevation?.(x, z) ?? 0);
            }
        }
        for (let i = 0; i < heights.length; i++) {
            const level = heights[i];
            const slope = (level * 2 - (i % w ? heights[i - 1] : level) - (heights[i - w] ?? level)) / step;
            grain = grain * 16807 % 2147483647;
            const contour = Math.abs(level % 1.4) < .075 ? -10 : 0;
            const shade = Math.min(50, Math.max(-35, slope * 32)) + level * 3 + grain / 2147483647 * 9 + contour;
            const z = top + Math.floor(i / w) * step;
            const sand = field.objective.terrain === 'beach' ? Math.min(1, Math.max(0, (z + 46) / 42)) : 0;
            image.data[i * 4] = base[0] + sand * 88 + shade;
            image.data[i * 4 + 1] = base[1] + sand * 46 + shade;
            image.data[i * 4 + 2] = base[2] + sand * 21 + shade;
            image.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(image, 0, 0);
    }, [field, id, left, top, width, height]);
    return <canvas ref={canvas} aria-hidden="true" />;
});
