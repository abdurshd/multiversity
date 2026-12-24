import { useEffect, useMemo } from 'react';
import { CanvasTexture, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';

const SPRAY = ['#d8372f', '#2f6fd0', '#f0c63c', '#3da862', '#dd6cc6', '#f4f4f0', '#1d1d20', '#f08a2c', '#49bcd0'];
const WORDS = ['FREIHEIT', 'WARUM?', '9.11.89', 'BERLIN', 'FRIEDEN', 'AUF!', 'WIR SIND EIN VOLK', 'LIEBE'];

/** Years of spray paint: block letters with outlines, faces, hearts, tags on top of tags, and drips. */
function paint() {
    const canvas = document.createElement('canvas'), W = canvas.width = 4096, c = canvas.getContext('2d')!, random = mulberry32(1989);
    canvas.height = 512;
    const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)];
    c.lineCap = c.lineJoin = 'round';
    const mist = (x: number, y: number, r: number, colour: string, strength: number) => {
        const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, `${colour}00`);
        c.globalAlpha = strength; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
    };
    for (let i = 0; i < 70; i++) mist(random() * W, 120 + random() * 380, 40 + random() * 130, pick(SPRAY), .25 + random() * .4);
    for (let i = 0; i < 90; i++) {
        // quick tags in one stroke
        let x = random() * W, y = 90 + random() * 380;
        c.strokeStyle = pick(SPRAY); c.lineWidth = 4 + random() * 7; c.globalAlpha = .85; c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 7; k++) { const u = x + 14 + random() * 26, v = y + (random() - .5) * 70; c.quadraticCurveTo(x + random() * 30, y - 40 * random(), u, v); x = u; y = v; }
        c.stroke();
    }
    c.globalAlpha = 1;
    WORDS.forEach((word, i) => {
        const size = 130 + random() * 60, x = (i + .5) * W / WORDS.length, y = 290 + (random() - .5) * 130, fill = SPRAY[i % 6], edge = i % 2 ? '#1d1d20' : '#f4f4f0';
        c.save(); c.translate(x, y); c.rotate((random() - .5) * .12); c.font = `900 ${size * (word.length > 10 ? .55 : 1)}px Arial Black, Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 26; c.strokeStyle = edge; c.strokeText(word, 0, 0, W / WORDS.length * .96); c.lineWidth = 9; c.strokeStyle = SPRAY[(i + 3) % 9]; c.strokeText(word, 7, 8, W / WORDS.length * .96); c.fillStyle = fill; c.fillText(word, 0, 0, W / WORDS.length * .96);
        c.restore();
        for (let k = 0; k < 7; k++) { const u = x + (random() - .5) * 380, v = y + size * .3; c.fillStyle = fill; c.fillRect(u, v, 4, 20 + random() * 80); }
    });
    for (let i = 0; i < 12; i++) {
        const x = (i + .1 + random() * .5) * W / 12, y = 120 + random() * 60, r = 32 + random() * 22, ink = pick(SPRAY);
        c.strokeStyle = ink; c.lineWidth = 9; c.beginPath();
        if (i % 3 === 0) { c.moveTo(x, y + r); c.bezierCurveTo(x - r * 2, y - r * .2, x - r * .8, y - r * 1.4, x, y - r * .4); c.bezierCurveTo(x + r * .8, y - r * 1.4, x + r * 2, y - r * .2, x, y + r); c.fillStyle = '#d8372f'; c.fill(); }
        else if (i % 3 === 1) { c.arc(x, y, r, 0, 7); c.moveTo(x, y - r); c.lineTo(x, y + r); c.moveTo(x, y); c.lineTo(x - r * .7, y + r * .7); c.moveTo(x, y); c.lineTo(x + r * .7, y + r * .7); }
        else { c.ellipse(x, y, r * .75, r * 1.15, 0, 0, 7); c.moveTo(x - r * .3, y - r * .3); c.lineTo(x - r * .2, y - r * .3); c.moveTo(x + r * .2, y - r * .3); c.lineTo(x + r * .3, y - r * .3); c.moveTo(x - r * .4, y + r * .4); c.quadraticCurveTo(x, y + r * .9, x + r * .4, y + r * .4); }
        c.stroke();
    }
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.wrapS = RepeatWrapping; map.anisotropy = 8;
    return map;
}

/** Painted stretch of the Wall, `long` units of it; the picture repeats every 64. */
export function Graffiti({ at, long, high, shift = 0 }: { at: Vec3; long: number; high: number; shift?: number }) {
    const map = useMemo(paint, []);
    const sheet = useMemo(() => { const g = new PlaneGeometry(long, high), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * long / 64 + shift); return g; }, [long, high, shift]);
    useEffect(() => () => map.dispose(), [map]);
    useEffect(() => () => sheet.dispose(), [sheet]);
    return <mesh geometry={sheet} position={at} receiveShadow><meshStandardMaterial map={map} transparent roughness={.85} polygonOffset polygonOffsetFactor={-1} /></mesh>;
}
