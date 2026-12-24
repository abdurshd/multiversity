import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Vec3 } from '../types';

export interface Drawing {
    /** Arrows as lists of points; 0 to 1 across and down the sheet. */
    routes?: { colour: string; points: [number, number][] }[];
    /** Rings round places that matter. */
    rings?: { colour: string; at: [number, number]; r: number }[];
}

/** A printed staff map made from the real relief of a region, with grid, frame and pencilled routes. Lies face up unless turned. */
export function MapSheet({ region, at, rotation = [0, 0, 0], size, crop = [0, 0, 1, 1], drawing, paper = '#e9dcb8', faded = .5 }: {
    region: string; at: Vec3; rotation?: Vec3; size: [number, number];
    /** Part of the region to show: left, top, width and height, 0 to 1. */
    crop?: [number, number, number, number]; drawing?: Drawing; paper?: string; faded?: number;
}) {
    const [wide, tall] = size, shown = crop.join(), lines = JSON.stringify(drawing ?? {});
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 1536; canvas.height = Math.round(1536 * tall / wide);
        const map = new CanvasTexture(canvas);
        map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
        return map;
    }, [wide, tall]);
    useEffect(() => {
        const canvas = texture.image as HTMLCanvasElement, brush = canvas.getContext('2d')!, w = canvas.width, h = canvas.height, rim = 46;
        const { routes = [], rings = [] } = JSON.parse(lines) as Drawing;
        const draw = (relief?: HTMLImageElement) => {
            brush.globalAlpha = 1; brush.setLineDash([]);
            brush.fillStyle = paper; brush.fillRect(0, 0, w, h);
            if (relief) {
                const [x, y, cw, ch] = shown.split(',').map(Number);
                brush.filter = 'saturate(.7) contrast(1.08) brightness(1.22)';
                brush.globalAlpha = 1 - faded * .45;
                brush.drawImage(relief, x * relief.width, y * relief.height, cw * relief.width, ch * relief.height, rim, rim, w - rim * 2, h - rim * 2);
                brush.filter = 'none'; brush.globalAlpha = 1;
                brush.globalCompositeOperation = 'multiply'; brush.globalAlpha = .55; brush.fillStyle = paper; brush.fillRect(rim, rim, w - rim * 2, h - rim * 2);
                brush.globalAlpha = 1; brush.globalCompositeOperation = 'source-over';
            }
            brush.strokeStyle = 'rgba(40,34,28,.32)'; brush.lineWidth = 1.4;
            for (let x = rim; x < w - rim; x += 88) { brush.beginPath(); brush.moveTo(x, rim); brush.lineTo(x, h - rim); brush.stroke(); }
            for (let y = rim; y < h - rim; y += 88) { brush.beginPath(); brush.moveTo(rim, y); brush.lineTo(w - rim, y); brush.stroke(); }
            brush.strokeStyle = '#3a3128'; brush.lineWidth = 3; brush.strokeRect(rim, rim, w - rim * 2, h - rim * 2);
            brush.lineWidth = 1.5; brush.strokeRect(rim - 12, rim - 12, w - rim * 2 + 24, h - rim * 2 + 24);
            // folds in the paper
            for (const k of [1 / 4, 1 / 2, 3 / 4]) { brush.fillStyle = 'rgba(255,250,232,.28)'; brush.fillRect(w * k - 2, 0, 3, h); brush.fillStyle = 'rgba(60,46,30,.22)'; brush.fillRect(w * k + 1, 0, 3, h); }
            brush.fillStyle = 'rgba(255,250,232,.25)'; brush.fillRect(0, h / 2 - 2, w, 3); brush.fillStyle = 'rgba(60,46,30,.2)'; brush.fillRect(0, h / 2 + 1, w, 3);
            brush.lineCap = 'round'; brush.lineJoin = 'round';
            for (const { colour, at: [x, y], r } of rings) { brush.strokeStyle = colour; brush.lineWidth = 6; brush.beginPath(); brush.ellipse(x * w, y * h, r * w, r * w * .8, -.2, .2, 6.6); brush.stroke(); }
            for (const { colour, points } of routes) {
                brush.strokeStyle = brush.fillStyle = colour; brush.lineWidth = 9;
                const p = points.map(([x, y]) => [x * w, y * h]), n = p.length;
                brush.beginPath(); brush.moveTo(p[0][0], p[0][1]);
                for (let i = 1; i < n - 1; i++) brush.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
                brush.lineTo(p[n - 1][0], p[n - 1][1]); brush.stroke();
                const a = Math.atan2(p[n - 1][1] - p[n - 2][1], p[n - 1][0] - p[n - 2][0]);
                brush.beginPath(); brush.moveTo(p[n - 1][0] + Math.cos(a) * 26, p[n - 1][1] + Math.sin(a) * 26);
                for (const s of [2.4, -2.4]) brush.lineTo(p[n - 1][0] + Math.cos(a + s) * 28, p[n - 1][1] + Math.sin(a + s) * 28);
                brush.fill();
            }
            texture.needsUpdate = true;
        };
        draw();
        const relief = new Image();
        relief.onload = () => draw(relief);
        relief.src = `/atlas/${region}.webp`;
        return () => { relief.onload = null; };
    }, [texture, region, shown, lines, paper, faded]);
    useEffect(() => () => texture.dispose(), [texture]);
    return <group position={at} rotation={rotation}>
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
            <planeGeometry args={size} />
            <meshStandardMaterial map={texture} roughness={.9} userData-grain="none" />
        </mesh>
    </group>;
}
