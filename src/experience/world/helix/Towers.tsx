/* Glass towers of a modern city: curtain walls that catch the sky, bands, fins, roof gardens and crowns, all in two draw calls. */
import { useEffect, useMemo } from 'react';
import { BoxGeometry, BufferGeometry, CanvasTexture, Float32BufferAttribute, MeshStandardMaterial, RepeatWrapping, SphereGeometry, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { join, piece, pipe } from '../../battle/machines';
import { mulberry32 } from '../parts';

type Plan = [number, number][];
interface Level { y: number; k: number; turn?: number; dx?: number }
const PANE = 1.5, FLOOR = 3.6, CELLS = 16;

/** A plan of half size 1: a rectangle with cut or rounded corners, or a circle. */
function plan(kind: number, deep: number): Plan {
    if (kind === 2) return Array.from({ length: 30 }, (_, i) => [Math.sin(i / 30 * Math.PI * 2), Math.cos(i / 30 * Math.PI * 2) * deep]);
    const cut = kind === 1 ? .3 : .07, out: Plan = [];
    for (const [sx, sz, from] of [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]]) for (let i = 0; i <= 4; i++) { const a = (from + i / 4) * Math.PI / 2; out.push([sx * (1 - cut) + Math.sin(a) * cut, (sz * (1 - cut) + Math.cos(a) * cut) * deep]); }
    return out;
}
/** Walls between levels of one plan, measured so that every pane has the same size. */
function shaft(points: Plan, half: number, levels: Level[], metre: number, shift: [number, number]) {
    const at: number[] = [], uv: number[] = [], n = points.length;
    const spot = (i: number, { y, k, turn = 0, dx = 0 }: Level) => { const [x, z] = points[i % n], c = Math.cos(turn), s = Math.sin(turn); return [(x * c + z * s) * half * k + dx, y, (z * c - x * s) * half * k]; };
    for (let l = 0; l + 1 < levels.length; l++) {
        let run = 0; const low = levels[l], high = levels[l + 1];
        for (let i = 0; i < n; i++) {
            const a = spot(i, low), b = spot(i + 1, low), c = spot(i + 1, high), d = spot(i, high), wide = Math.hypot(b[0] - a[0], b[2] - a[2]);
            const u = run / metre / PANE / CELLS + shift[0], w = (run + wide) / metre / PANE / CELLS + shift[0], v = low.y / metre / FLOOR / CELLS + shift[1], t = high.y / metre / FLOOR / CELLS + shift[1];
            at.push(...a, ...b, ...c, ...a, ...c, ...d); uv.push(u, v, w, v, w, t, u, v, w, t, u, t); run += wide;
        }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(at, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}

function panes(night: boolean) {
    const make = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; return c; };
    const day = make(), glow = make(), c = day.getContext('2d')!, e = glow.getContext('2d')!, random = mulberry32(41), s = 1024 / CELLS;
    c.fillStyle = '#39454f'; c.fillRect(0, 0, 1024, 1024); e.fillStyle = '#000'; e.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < CELLS; y++) {
        const office = random();
        for (let x = 0; x < CELLS; x++) {
            const l = 40 + random() * 13, g = c.createLinearGradient(0, y * s, 0, y * s + s);
            g.addColorStop(0, `hsl(${205 + random() * 10} 26% ${l + 9}%)`); g.addColorStop(1, `hsl(208 30% ${l - 8}%)`); c.fillStyle = g; c.fillRect(x * s + 2, y * s + 3, s - 4, s - 17);
            if (random() < .2) { c.fillStyle = `rgba(226,226,214,${.25 + random() * .35})`; c.fillRect(x * s + 3, y * s + 3, s - 6, (s - 18) * (.2 + random() * .7)); }
            c.fillStyle = '#6b7882'; c.fillRect(x * s, y * s + s - 13, s, 11); c.fillStyle = '#9aa7ae'; c.fillRect(x * s, y * s, 2.4, s); c.fillRect(x * s, y * s + s - 14, s, 2);
            if (random() < (office > .6 ? .62 : .16)) { e.fillStyle = random() > .25 ? '#ffd9a0' : '#d9ecff'; e.globalAlpha = .4 + random() * .6; e.fillRect(x * s + 3, y * s + 4, s - 6, s - 20); e.globalAlpha = 1; }
        }
    }
    const [map, light] = [day, glow].map(k => { const t = new CanvasTexture(k); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t; });
    const paint = new MeshStandardMaterial({ map, emissiveMap: light, emissive: '#ffffff', emissiveIntensity: night ? 1.1 : .1, metalness: .58, roughness: .2 });
    paint.userData.grain = 'none';
    return paint;
}

/** `spots` are x, z, width and height in scene units; `green` plants the terraces and roofs. */
export function Towers({ spots, lit = false, seed = 1, metre = 1.6, green = false, frame = '#c3ccd0' }: { spots: [number, number, number, number][]; lit?: boolean; seed?: number; metre?: number; green?: boolean; frame?: string }) {
    const [glass, solid] = useMemo(() => {
        const random = mulberry32(seed), walls: BufferGeometry[] = [], out: BufferGeometry[] = [];
        spots.forEach(([x, z, w, h], n) => {
            const kind = Math.floor(random() * 3), deep = .8 + random() * .24, points = plan(kind, deep), face = (random() - .5) * .3, half = w / 2, mode = Math.floor(random() * 4), shift: [number, number] = [Math.floor(random() * CELLS) / CELLS, Math.floor(random() * CELLS) / CELLS];
            const levels: Level[] = [], steps = 12;
            if (mode === 0) for (let i = 0; i <= steps; i++) levels.push({ y: i / steps * h, k: 1 - (i / steps) ** 2 * .3 });
            else if (mode === 1) for (let i = 0; i <= 26; i++) levels.push({ y: i / 26 * h, k: 1 - i / 26 * .12, turn: i / 26 * (n % 2 ? 1.1 : -1.1) });
            else levels.push({ y: 0, k: 1 }, { y: h * .46, k: 1 }, { y: h * .46, k: .84 }, { y: h * .78, k: .84 }, { y: h * .78, k: .62 }, { y: h, k: .62 });
            const own: BufferGeometry[] = [], garden: [number, number][] = [];
            // slab: a thin wide plate that follows the plan at one height
            const slab = (y: number, k: number, tall: number, tone: string, turn = 0) => {
                const g = shaft(points, half, [{ y, k, turn }, { y: y + tall, k, turn }], metre, [0, 0]); own.push(piece(g.deleteAttribute('uv'), tone));
                const top: number[] = []; for (let i = 0; i < points.length; i++) { const [ax, az] = points[i], [bx, bz] = points[(i + 1) % points.length], c = Math.cos(turn), s = Math.sin(turn), r = half * k; top.push(0, y + tall, 0, (ax * c + az * s) * r, y + tall, (az * c - ax * s) * r, (bx * c + bz * s) * r, y + tall, (bz * c - bx * s) * r); }
                const lid = new BufferGeometry(); lid.setAttribute('position', new Float32BufferAttribute(top, 3)); lid.computeVertexNormals(); own.push(piece(lid, tone));
            };
            const glassed = shaft(points, half, levels, metre, shift);
            const last = levels[levels.length - 1];
            if (mode < 2) for (let i = 1; i < 6; i++) { const y = h * i / 6, l = levels[Math.round(i / 6 * (levels.length - 1))]; slab(y, l.k * 1.025, metre * .5, frame, l.turn); if (green) garden.push([y + metre * .5, l.k * 1.02]); }
            else for (const [y, k] of [[h * .46, 1.03], [h * .78, .87]]) { slab(y - metre * .3, k, metre * .9, frame); garden.push([y + metre * .6, k * .93]); }
            slab(h, last.k * 1.03, metre * 1.1, frame, last.turn); garden.push([h + metre, last.k * .8]);
            // podium with a tall lobby
            slab(metre * 4.6, 1.16, metre * .5, frame); slab(0, 1.2, metre * .4, '#a8adac');
            for (let i = 0; i < points.length; i += kind === 2 ? 2 : 5) { const [px, pz] = points[i]; own.push(piece(pipe(metre * .28, metre * 4.6, metre * .28, 10), frame, [px * half * 1.1, metre * 2.3, pz * half * 1.1])); }
            // fins up the straight walls, plant rooms, a mast
            if (mode === 2 || mode === 3 && kind < 2) for (let i = 0; i < points.length; i += 5) for (const j of [0, 4]) { const [px, pz] = points[(i + j) % points.length]; own.push(piece(new BoxGeometry(metre * .3, h * .46, metre * .3), frame, [px * half * 1.012, h * .23, pz * half * 1.012])); }
            const cap = half * last.k; own.push(piece(new BoxGeometry(cap * .9, metre * 3, cap * .7), '#7d888e', [0, h + metre * 2.4, 0], [0, last.turn ?? 0, 0]), piece(new BoxGeometry(cap * .4, metre * 1.6, cap * .4), '#5f6a70', [cap * .3, h + metre * 4.6, 0]));
            if (n % 2) own.push(piece(pipe(metre * .16, metre * 14, metre * .04, 8), '#aab4b8', [0, h + metre * 10, 0]), piece(pipe(metre * .5, metre * .8, metre * .5, 12), '#c8d0d2', [0, h + metre * 7, 0]));
            if (green) for (const [y, k] of garden) for (let i = 0; i < 26; i++) { const [px, pz] = points[Math.floor(random() * points.length)], q = .93 + random() * .07, s = metre * (.7 + random() * 1.1); own.push(piece(new SphereGeometry(s, 6, 5), ['#3f6a34', '#5a8a42', '#2f5630', '#7a9a4a'][Math.floor(random() * 4)], [px * half * k * q, y + s * .4, pz * half * k * q], [0, random() * 6, 0], [1.2, .8 + random() * .6, 1])); }
            walls.push(glassed.rotateY(face).translate(x, 0, z)); out.push(join(own).rotateY(face).translate(x, 0, z));
        });
        const rest = mergeGeometries(out)!; out.forEach(g => g.dispose());
        const all = mergeGeometries(walls)!; walls.forEach(g => g.dispose());
        return [all, rest];
    }, [spots, seed, metre, green, frame]);
    const paint = useMemo(() => panes(lit), [lit]);
    useEffect(() => () => { glass.dispose(); solid.dispose(); }, [glass, solid]);
    useEffect(() => () => { paint.map?.dispose(); paint.emissiveMap?.dispose(); paint.dispose(); }, [paint]);
    return <group>
        <mesh geometry={glass} material={paint} castShadow receiveShadow />
        <mesh geometry={solid} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.55} metalness={.2} userData-grain="none" /></mesh>
    </group>;
}
