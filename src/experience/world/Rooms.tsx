/* Rooms with walls that have real openings in them: windows you can see out of and that let the sun in. */
import { useEffect, useMemo } from 'react';
import { BoxGeometry, BufferAttribute, DoubleSide, MeshStandardMaterial, PlaneGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec3 } from '../types';
import type { Placement } from './greatwar/scenery';
import { b, InstancedBoxes } from './modern/kit';
import { buildChandelier, buildShades } from './joinery';
import { Model } from './Model';
import { mulberry32 } from './parts';
import type { Laid } from './floors';

/** A hole in a wall: its middle along the wall, its lower edge, width and height. */
export interface Opening { at: number; y: number; w: number; h: number }

export interface RoomLook {
    wall: string;
    ceiling?: string;
    trim: string;
    floor: Laid;
    /** How shiny the floor is: .3 polished, .8 worn. */
    polish?: number;
    /** Raised frames on the walls. */
    panels?: 'none' | 'low' | 'full';
    /** Colour below the dado rail. */
    dado?: string;
    /** Boards on the walls in place of paint. */
    boards?: Laid;
    cornice?: boolean;
    beams?: string;
}

const THICK = .8;
type Side = 'back' | 'left' | 'right';

/** The solid parts of a wall, as [from, to, bottom, top]. Openings must not overlap along the wall. */
function solid(from: number, to: number, height: number, holes: Opening[]) {
    const out: [number, number, number, number][] = [];
    let at = from;
    for (const o of [...holes].sort((a, c) => a.at - c.at)) {
        const left = o.at - o.w / 2, right = o.at + o.w / 2;
        if (left > at) out.push([at, left, 0, height]);
        if (o.y > 0) out.push([left, right, 0, o.y]);
        if (o.y + o.h < height) out.push([left, right, o.y + o.h, height]);
        at = right;
    }
    if (at < to) out.push([at, to, 0, height]);
    return out;
}

/** Sizes a texture by the scene's units, looking straight at each face. */
function measure(g: BufferGeometry) {
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
        const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
        uv[i * 2] = nx > .5 ? p.getZ(i) : p.getX(i);
        uv[i * 2 + 1] = ny > .5 ? p.getZ(i) : p.getY(i);
    }
    g.setAttribute('uv', new BufferAttribute(uv, 2));
    return g;
}

export function Room({ width, depth, height, look, back = [], left = [], right = [], front = 30 }: {
    width: number; depth: number; height: number; look: RoomLook; back?: Opening[]; left?: Opening[]; right?: Opening[];
    /** How far the side walls run on past the room towards the camera. */
    front?: number;
}) {
    const { wall, ceiling = '#efeadd', trim, floor, polish = .42, panels = 'none', dado, boards, cornice = true, beams } = look;
    const end = depth / 2 + front, start = -depth / 2;
    const text = JSON.stringify([back, left, right]);
    const { walls, joinery } = useMemo(() => {
        const [backHoles, leftHoles, rightHoles] = JSON.parse(text) as Opening[][];
        const blocks: BufferGeometry[] = [], joinery: Placement[] = [];
        const sides: [Side, number, number, Opening[]][] = [['back', -width / 2, width / 2, backHoles], ['left', start, end, leftHoles], ['right', start, end, rightHoles]];
        for (const [side, from, to, holes] of sides) {
            for (const [a0, a1, y0, y1] of solid(from, to, height, holes)) {
                const g = new BoxGeometry(...(side === 'back' ? [a1 - a0, y1 - y0, THICK] : [THICK, y1 - y0, a1 - a0]) as Vec3);
                const mid = (a0 + a1) / 2, off = side === 'right' ? width / 2 + THICK / 2 : -width / 2 - THICK / 2;
                blocks.push(g.translate(...(side === 'back' ? [mid, (y0 + y1) / 2, start - THICK / 2] : [off, (y0 + y1) / 2, mid]) as Vec3));
            }
            /** A piece of moulding: along the wall, up, standing out from it. */
            const strip = (at: number, y: number, long: number, tall: number, out: number, colour = trim) => {
                joinery.push(side === 'back' ? b(at, y, start + out / 2, long, tall, out, colour) : b((side === 'left' ? -1 : 1) * (width / 2 - out / 2), y, at, out, tall, long, colour));
            };
            const long = to - from, mid = (from + to) / 2;
            // pieces of wall between openings that start at the floor
            const runs = solid(from, to, height, holes.filter(o => o.y < 3.6)).filter(([, , y0, y1]) => y0 === 0 && y1 === height);
            for (const [a0, a1] of runs) {
                strip((a0 + a1) / 2, .55, a1 - a0, 1.1, .24);
                strip((a0 + a1) / 2, 1.16, a1 - a0, .14, .32);
                if (panels !== 'none' || dado) {
                    strip((a0 + a1) / 2, 4.42, a1 - a0, .22, .34);
                    strip((a0 + a1) / 2, 4.2, a1 - a0, .16, .2);
                    if (dado) strip((a0 + a1) / 2, 2.7, a1 - a0, 3, .07, dado);
                }
            }
            if (cornice) for (const [drop, tall, out] of [[.22, .44, 1.1], [.62, .36, .8], [.95, .3, .5], [1.24, .28, .28], [2.3, .16, .16]]) strip(mid, height - drop, long, tall, out);
            if (cornice) for (let at = from + .4; at < to; at += .86) strip(at, height - .98, .42, .28, .66);
            if (panels !== 'none') {
                const frame = (a0: number, a1: number, y0: number, y1: number) => {
                    if (a1 - a0 < 1.1 || y1 - y0 < .8) return;
                    for (const [t, out, inset] of [[.16, .16, 0], [.08, .1, .3]]) {
                        const l = a0 + inset, r = a1 - inset, lo = y0 + inset, hi = y1 - inset;
                        strip((l + r) / 2, lo, r - l + t, t, out); strip((l + r) / 2, hi, r - l + t, t, out);
                        strip(l, (lo + hi) / 2, t, hi - lo, out); strip(r, (lo + hi) / 2, t, hi - lo, out);
                    }
                };
                for (const [a0, a1] of runs) {
                    const n = Math.max(1, Math.round((a1 - a0) / 5.4)), step = (a1 - a0) / n;
                    for (let i = 0; i < n; i++) {
                        frame(a0 + i * step + .5, a0 + (i + 1) * step - .5, 1.75, 3.75);
                        if (panels === 'full') frame(a0 + i * step + .5, a0 + (i + 1) * step - .5, 5.2, height - 3.1);
                    }
                }
            }
        }
        if (beams) for (let z = start + 3; z < end; z += 6) joinery.push(b(0, height - .5, z, width, 1, 1, beams));
        const walls = measure(mergeGeometries(blocks));
        blocks.forEach(g => g.dispose());
        return { walls, joinery };
    }, [text, width, height, start, end, trim, panels, dado, cornice, beams]);
    const ground = useMemo(() => {
        const g = new PlaneGeometry(width, end - start).rotateX(-Math.PI / 2).translate(0, .2, (start + end) / 2);
        const uv = g.attributes.uv, p = g.attributes.position;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / floor.span, p.getZ(i) / floor.span);
        return g;
    }, [width, start, end, floor]);
    const boarded = useMemo(() => {
        if (!boards) return null;
        const [map, bump] = [boards.map.clone(), boards.bump.clone()];
        for (const t of [map, bump]) t.repeat.setScalar(1 / boards.span);
        return { map, bump };
    }, [boards]);
    useEffect(() => () => { walls.dispose(); }, [walls]);
    useEffect(() => () => { ground.dispose(); }, [ground]);
    useEffect(() => () => { boarded?.map.dispose(); boarded?.bump.dispose(); }, [boarded]);
    return (
        <group>
            <mesh geometry={ground} receiveShadow>
                <meshStandardMaterial map={floor.map} bumpMap={floor.bump} bumpScale={.55} roughness={polish} userData-grain="none" />
            </mesh>
            <mesh geometry={walls} castShadow receiveShadow>
                <meshStandardMaterial key={boarded ? 'boards' : 'paint'} color={wall} map={boarded?.map} bumpMap={boarded?.bump} bumpScale={2} roughness={.88} userData-grain="none" />
            </mesh>
            <mesh position={[0, height + .4, (start + end) / 2]} castShadow receiveShadow>
                <boxGeometry args={[width + 1.6, .8, end - start]} />
                <meshStandardMaterial color={ceiling} roughness={.92} userData-grain="none" />
            </mesh>
            <InstancedBoxes clean items={joinery} />
        </group>
    );
}

// ─── Windows ───────────────────────────────────────────────────────────────

/** The frame, glazing bars, sill and panes for one opening. Faces +z; `at` is the middle of its lower edge on the room side of the wall. */
export function Sash({ at, turn = 0, w, h, cols = 3, rows = 5, frame = '#f1ede2', open = false }: { at: Vec3; turn?: number; w: number; h: number; cols?: number; rows?: number; frame?: string; open?: boolean }) {
    const items = useMemo(() => {
        const out: Placement[] = [], deep = -.42;
        for (const s of [-1, 1]) {
            out.push(b(s * (w / 2 + .26), h / 2, .1, .52, h + 1, .24, frame), b(s * (w / 2 + .46), h / 2, .16, .14, h + 1, .36, frame));
            out.push(b(s * (w / 2 - .1), h / 2, deep, .2, h, .3, frame));
        }
        out.push(b(0, h + .3, .12, w + 1.2, .6, .3, frame), b(0, h + .66, .2, w + 1.6, .18, .5, frame), b(0, -.14, .26, w + 1.4, .24, .7, frame), b(0, -.4, .1, w + 1, .3, .24, frame));
        out.push(b(0, .1, deep, w, .2, .3, frame), b(0, h - .1, deep, w, .2, .3, frame));
        if (!open) {
            for (let i = 1; i < cols; i++) out.push(b(-w / 2 + w * i / cols, h / 2, deep, .1, h, .16, frame));
            for (let j = 1; j < rows; j++) out.push(b(0, h * j / rows, deep, w, j === Math.floor(rows / 2) ? .2 : .1, .16, frame));
        } else for (const s of [-1, 1]) {
            // casements swung inwards
            const x = s * (w / 2 - .12), reach = w * .46;
            for (const y of [.25, h / 2, h - .25]) out.push(b(x, y, reach / 2, .12, .14, reach, frame));
            for (const z of [.06, reach]) out.push(b(x, h / 2, z, .14, h - .3, .14, frame));
        }
        return out;
    }, [w, h, cols, rows, frame, open]);
    return (
        <group position={at} rotation={[0, turn, 0]}>
            <InstancedBoxes clean shadow items={items} />
            {!open && <mesh position={[0, h / 2, -.44]}>
                <planeGeometry args={[w, h]} />
                <meshStandardMaterial color="#dbe8ec" transparent opacity={.13} roughness={.04} metalness={.1} depthWrite={false} userData-grain="none" />
            </mesh>}
        </group>
    );
}

/** One pair of curtains tied back to the sides of a window, with a gathered pelmet. */
function hang(w: number, h: number) {
    const parts: BufferGeometry[] = [], drop = h + 1.8, each = w * .42;
    for (const s of [-1, 1]) {
        const g = new PlaneGeometry(1, 1, 56, 26), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const u = p.getX(i) + .5, v = p.getY(i) + .5;
            // gathered by a cord a third of the way up
            const tie = Math.exp(-(((v - .36) / .2) ** 2)) * .52 + (v < .36 ? .24 * (1 - v / .36) * .5 : 0);
            const reach = each * (1 - tie), fold = Math.sin(u * Math.PI * 15) * .17 * (1 - tie * .45) + Math.sin(u * 23 + v * 5) * .03;
            p.setXYZ(i, s * (w / 2 + .75 - u * reach), v * drop - .75, .42 + fold);
        }
        g.computeVertexNormals();
        parts.push(g);
    }
    const pelmet = new PlaneGeometry(1, 1, 110, 8), q = pelmet.attributes.position;
    for (let i = 0; i < q.count; i++) {
        const u = q.getX(i) + .5, v = q.getY(i) + .5, swag = Math.abs(Math.sin(u * Math.PI * 3));
        q.setXYZ(i, (u - .5) * (w + 1.9), h + 1.25 - (1 - v) * (.75 + swag * .75), .66 + Math.sin(u * Math.PI * 34) * .06 + (1 - v) * swag * .16);
    }
    pelmet.computeVertexNormals();
    parts.push(pelmet);
    const all = mergeGeometries(parts);
    parts.forEach(g => g.dispose());
    return all;
}

export function Drapes({ at, turn = 0, w, h, cloth }: { at: Vec3; turn?: number; w: number; h: number; cloth: string }) {
    const [shape, paint] = useMemo(() => {
        const material = new MeshStandardMaterial({ color: cloth, roughness: .78, side: DoubleSide });
        material.userData.grain = 'none';
        return [hang(w, h), material] as const;
    }, [w, h, cloth]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    return <mesh geometry={shape} material={paint} position={at} rotation={[0, turn, 0]} castShadow receiveShadow />;
}

// ─── Things that stand in rooms ────────────────────────────────────────────

/** A rug lying on the floor. Its fringe hangs from the short ends. */
export function Rug({ at, w, d, pattern }: { at: Vec3; w: number; d: number; pattern: Laid }) {
    const fringe = useMemo(() => Array.from({ length: Math.round(d / .14) }, (_, i) => i).flatMap(i => [-1, 1].map(s => b(s * (w / 2 + .16), .03, -d / 2 + .07 + i * .14, .36, .03, .05, i % 3 ? '#d8ccb0' : '#c4b797'))), [w, d]);
    return <group position={at}>
        <mesh position-y={.05} receiveShadow>
            <boxGeometry args={[w, .1, d]} />
            <meshStandardMaterial map={pattern.map} bumpMap={pattern.bump} bumpScale={1.2} roughness={.96} userData-grain="none" />
        </mesh>
        <InstancedBoxes clean items={fringe} />
    </group>;
}

const BINDINGS = ['#5c2a22', '#2c4135', '#6d5a38', '#33304a', '#44302a', '#7a6a4c', '#27363f', '#6b3b2a', '#8a7a5c'];

/** A bookcase filled with bound volumes; faces +z. */
export function Bookcase({ at, turn = 0, w, h, deep = 1.7, wood = '#4a3225', seed = 1 }: { at: Vec3; turn?: number; w: number; h: number; deep?: number; wood?: string; seed?: number }) {
    const { frame, books, gilt } = useMemo(() => {
        const random = mulberry32(seed * 71), frame: Placement[] = [], books: Placement[] = [], gilt: Placement[] = [];
        const bays = Math.max(1, Math.round(w / 4.6)), shelves = Math.round((h - 3.4) / 1.95), bay = w / bays, rise = (h - 3.6) / shelves;
        frame.push(b(0, h / 2, -deep / 2 + .06, w, h, .12, wood), b(0, h + .14, .08, w + .7, .28, deep + .5, wood), b(0, h - .2, .02, w + .4, .4, deep + .2, wood), b(0, .3, .04, w + .3, .6, deep + .24, wood));
        for (let i = 0; i <= bays; i++) frame.push(b(-w / 2 + i * bay, h / 2, 0, .3, h, deep, wood), b(-w / 2 + i * bay, h / 2, deep / 2 + .05, .42, h, .12, wood));
        for (let i = 0; i < bays; i++) {
            const mid = -w / 2 + (i + .5) * bay;
            // cupboards below, books above
            frame.push(b(mid, 1.8, deep / 2 - .1, bay - .3, 2.4, .12, wood));
            for (const s of [-1, 1]) for (const [y, tall, x, wide] of [[1.8, 1.8, 0, .08], [.95, .08, 0, bay / 2 - .7], [2.65, .08, 0, bay / 2 - .7]]) frame.push(b(mid + s * bay * .235 + x, y, deep / 2 - .01, wide, tall, .08, '#5d4030'));
            for (let r = 0; r < shelves; r++) {
                const y = 3.2 + r * rise;
                frame.push(b(mid, y, 0, bay, .14, deep, wood));
                let x = mid - bay / 2 + .22, set = BINDINGS[Math.floor(random() * 9)], left = 2 + Math.floor(random() * 7), tall = rise * (.62 + random() * .22);
                while (x < mid + bay / 2 - .42) {
                    if (!left--) { set = BINDINGS[Math.floor(random() * 9)]; left = 1 + Math.floor(random() * 8); tall = rise * (.55 + random() * .3); if (random() < .1) { x += .5; continue; } }
                    const wide = .17 + random() * .17, high = tall * (.96 + random() * .06), lean = random() < .05 ? .12 : 0;
                    books.push(b(x + wide / 2, y + .07 + high / 2, .12 + random() * .1, wide * .93, high, deep * .62, set, [0, 0, lean]));
                    if (random() < .7) for (const k of [.2, .78]) gilt.push(b(x + wide / 2, y + .07 + high * k, .2 + deep * .31 + .02, wide * .8, .035, .02, '#c5a45c'));
                    x += wide;
                }
            }
        }
        return { frame, books, gilt };
    }, [w, h, deep, wood, seed]);
    return <group position={at} rotation={[0, turn, 0]}>
        <InstancedBoxes clean shadow items={frame} /><InstancedBoxes clean items={books} /><InstancedBoxes clean items={gilt} />
    </group>;
}

/** Hangs from the ceiling at `at`, its shades glowing. */
export function Chandelier({ at, scale }: { at: Vec3; scale: number }) {
    const shades = useMemo(buildShades, []);
    useEffect(() => () => shades.dispose(), [shades]);
    return <group position={at} scale={scale}>
        <Model build={buildChandelier} roughness={.3} metalness={.7} grain="none" />
        <mesh geometry={shades}><meshStandardMaterial color="#fff1cf" emissive="#ffdc9a" emissiveIntensity={1.6} roughness={.3} userData-grain="none" /></mesh>
    </group>;
}
