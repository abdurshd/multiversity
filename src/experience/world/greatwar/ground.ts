/* The churned ground of the Western Front: two trench lines cut into it, and shell holes between them. */
import * as THREE from 'three';
import { mulberry32 } from '../parts';

/** Scene units in one metre. */
export const METRE = 1.55;
/** Both front lines run along x, this far from the middle. */
export const LINE = 52;
export const FLOOR = -2.4;
export const STEP = -1.72;
/** The ground made here ends at this distance; the wider country begins there. */
const EDGE = 157;

/** How far a trench strays from its straight line. */
export const bend = (x: number) => Math.sin(x * .13) * 2.6 + Math.sin(x * .31) * 1.12;
export const bendAngle = (x: number) => -Math.atan((bend(x + .1) - bend(x)) * 10);

/** A cut through a trench: distance behind its middle (the enemy is on the minus side) and height. */
const CUT: [number, number][] = [
    [-9, 0], [-6.6, .02], [-5.2, .12], [-4.4, .34], [-3.6, .62], [-2.9, .86], [-2.4, .94], [-2, .9], [-1.75, .84], [-1.58, .55], [-1.5, STEP], [-.95, STEP - .02], [-.9, FLOOR],
    [0, FLOOR - .03], [1.35, FLOOR], [1.43, .24], [1.7, .4], [2.1, .4], [2.6, .22], [3.4, .05], [4.6, 0], [6.6, 0], [9, 0],
];

function cut(d: number) {
    for (let i = 1; i < CUT.length; i++) if (d <= CUT[i][0]) {
        const [a, low] = CUT[i - 1], [b, high] = CUT[i];
        return low + (high - low) * (d - a) / (b - a);
    }
    return 0;
}

export interface Hole { x: number; z: number; r: number; deep: number; wet: boolean }

/** Tanks need a way through. */
const LANES: [number, number][] = [[-17, 5], [12.5, 5], [-27, 5]];

export function shellHoles(fresh: boolean): Hole[] {
    const random = mulberry32(113), out: Hole[] = [];
    for (let i = 0; i < 1500 && out.length < (fresh ? 16 : 250); i++) {
        const x = (random() - .5) * 270, z = (random() - .5) * 260, r = 1.5 + random() ** 2.6 * 6.4;
        if (Math.hypot(x, z) > 138 - r || Math.abs(Math.abs(z - bend(x)) - LINE) < 5.5 + r * .9 || Math.abs(z) > LINE + 5 && random() < .45) continue;
        if (z > 54 - r && z < 80 + r && Math.abs(x) < 47 + r || Math.hypot(x, z - 46) < 9 + r) continue;
        if (z < -28 && LANES.some(([lane, half]) => Math.abs(x - lane) < half + r)) continue;
        if (out.some(o => Math.hypot(o.x - x, o.z - z) < (o.r + r) * .72)) continue;
        out.push({ x, z, r, deep: r * (.34 + random() * .12), wet: r > 2.3 && random() < .62 });
    }
    return out;
}

const roll = (x: number, z: number) => Math.sin(x * .19 + Math.sin(z * .13) * 2) * Math.cos(z * .23 + 1.1) * .2 + Math.sin(x * .61 + z * .37) * Math.sin(z * .71 - x * .22) * .1;
const { smoothstep } = THREE.MathUtils;

/** Height of the ground at a spot. */
export function frontHeight(holes: Hole[], x: number, z: number) {
    let h = 0;
    for (const o of holes) {
        const dx = x - o.x, dz = z - o.z, reach = o.r * 1.7;
        if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
        const angle = Math.atan2(dz, dx);
        const t = Math.hypot(dx, dz) / (o.r * (1 + Math.sin(angle * 3 + o.x) * .06 + Math.sin(angle * 5 + o.z) * .045));
        if (t < 1) h -= o.deep * (1 - t * t) ** 1.25;
        h += o.deep * .3 * Math.exp(-(((t - 1.04) / .24) ** 2));
    }
    h = Math.max(h, -2.7);
    const parade = smoothstep(z, 54, 57) * (1 - smoothstep(Math.abs(x), 46, 60)) * (1 - smoothstep(z, 78, 90));
    const meeting = 1 - smoothstep(Math.hypot(x, (z - 46) * 1.25), 6, 13);
    h = (h + roll(x, z)) * (1 - parade) * (1 - meeting);
    for (const side of [1, -1]) {
        const d = (z - side * LINE - bend(x)) * side;
        if (d < -9 || d > 9) continue;
        const wall = cut(d);
        h = h * smoothstep(Math.abs(d), 3.4, 9) + (wall > 0 && d < 0 ? wall * (1 - meeting * (side > 0 ? .85 : 0)) : wall);
    }
    const r = Math.hypot(x, z);
    return h * (1 - smoothstep(r, 132, 148)) + .05 - smoothstep(r, 148, EDGE) * .6;
}

export function groundShape(holes: Hole[], fresh: boolean) {
    // rows follow the trenches, so that their walls stay sharp
    const rows: { z: number; follow: number }[] = [];
    for (let z = -160; z < -62; z += 1.6) rows.push({ z, follow: smoothstep(z, -84, -62) });
    for (const [d] of [...CUT].reverse()) rows.push({ z: -LINE - d, follow: 1 });
    for (let z = -42; z <= 42; z += 1) rows.push({ z, follow: smoothstep(Math.abs(z), 26, 42) });
    for (const [d] of CUT) rows.push({ z: LINE + d, follow: 1 });
    for (let z = 62; z <= 160; z += 1.6) rows.push({ z, follow: 1 - smoothstep(z, 62, 84) });
    const step = .85, across = Math.ceil(320 / step) + 1;
    const at = new Float32Array(rows.length * across * 3), uv = new Float32Array(rows.length * across * 2), paint = new Float32Array(rows.length * across * 3), index: number[] = [];
    const mud = new THREE.Color('#7c6a55'), wet = new THREE.Color('#4a3f35'), dry = new THREE.Color('#9a8870'), grass = new THREE.Color(fresh ? '#7d7d4e' : '#6f6b47'), c = new THREE.Color();
    rows.forEach(({ z: line, follow }, i) => {
        for (let j = 0; j < across; j++) {
            const x = -160 + j * step, z = line + bend(x) * follow, y = frontHeight(holes, x, z), n = i * across + j;
            at.set([x, y, z], n * 3);
            uv.set([x / 9, (z + (y < -.3 ? y * 1.4 : 0)) / 9], n * 2);
            const patch = Math.sin(x * .11 + Math.sin(z * .09) * 2.4) + Math.sin(z * .17 + x * .05) * .7;
            c.copy(mud).lerp(dry, THREE.MathUtils.clamp(y * .75, 0, .8)).lerp(wet, THREE.MathUtils.clamp(-y * .55, 0, .85));
            const green = fresh ? 1.1 : smoothstep(Math.abs(z), 58, 104) * .8 + smoothstep(Math.abs(x), 90, 140) * .3;
            if (y > -.25 && y < .5) c.lerp(grass, THREE.MathUtils.clamp(green * (.62 + patch * .4), 0, .9));
            c.multiplyScalar(.93 + Math.sin(x * 1.9 + z * 2.3) * .05).toArray(paint, n * 3);
            if (i && j) { const p = n - across; index.push(p - 1, n - 1, p, p, n - 1, n); }
        }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(at, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(paint, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
}

/** Rain standing in the deeper holes. */
export function poolShape(holes: Hole[]) {
    const at: number[] = [], sides = 26;
    for (const o of holes) {
        if (!o.wet) continue;
        const y = Math.max(-o.deep, -2.7) * .56 + .05, reach = o.r * .86;
        for (let i = 0; i < sides; i++) {
            const a = i / sides * Math.PI * 2, b = (i + 1) / sides * Math.PI * 2;
            at.push(o.x, y, o.z, o.x + Math.cos(b) * reach, y, o.z + Math.sin(b) * reach, o.x + Math.cos(a) * reach, y, o.z + Math.sin(a) * reach);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.computeVertexNormals();
    return g;
}
