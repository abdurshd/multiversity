/* Town blocks: footprints raised into houses with windows and roofs. */
import * as THREE from 'three';
import type { CityStyle } from './places';

/** Scene units in a metre of real ground. */
export const SCALE = 1.55;

/** A footprint in metres east and north, and its height in metres. A height of 0 lets the style decide. */
export interface Block { outline: [number, number][]; height: number }

const STYLES: Record<CityStyle, { walls: string[]; roofs: string[]; floors: [number, number]; storey: number; pitch: number; glass: number }> = {
    mud: { walls: ['#c9a878', '#b99768', '#d3b78c', '#bfa27a'], roofs: ['#c2a274', '#b08f63'], floors: [1, 2], storey: 3.6, pitch: .02, glass: .28 },
    brick: { walls: ['#8f4c38', '#a25a42', '#7d4636', '#b39a80', '#99705a'], roofs: ['#4b4a50', '#5a4a42', '#6a5a50'], floors: [2, 4], storey: 3.5, pitch: .55, glass: 1 },
    stone: { walls: ['#cdbf9f', '#bcae92', '#d8ccb2', '#c0a98a', '#b7b0a0'], roofs: ['#565d68', '#6b5148', '#4e5560', '#7a4f3f'], floors: [3, 6], storey: 3.9, pitch: .5, glass: 1 },
    timber: { walls: ['#d9d0bc', '#c7b89a', '#b99f80', '#e3dccb', '#a8896a'], roofs: ['#7a4a38', '#5e5148', '#6d5a4a'], floors: [1, 3], storey: 3.3, pitch: .85, glass: .9 },
    hanok: { walls: ['#ded5c2', '#cabb9f', '#b8a283'], roofs: ['#3f444a', '#4a4d50', '#565049'], floors: [1, 1], storey: 3.4, pitch: .95, glass: .5 },
    modern: { walls: ['#b9b4a8', '#a49c90', '#c9c2b2', '#8f8c88', '#bfa88e'], roofs: ['#77756f', '#66645f'], floors: [4, 12], storey: 3.2, pitch: .02, glass: 1.15 },
    tower: { walls: ['#8b9aa6', '#a7b2b8', '#6f8090', '#c4c8c6', '#5f7486'], roofs: ['#7f8a86', '#6f8a66'], floors: [6, 34], storey: 3.6, pitch: .02, glass: 1.5 },
};

/** How a street of each period divides a block into houses, in metres. A block nearer than `NEAR` is built house by house. */
const PLOTS: Partial<Record<CityStyle, { wide: number; deep: number; roof: 'gable' | 'mansard' | 'flat' | 'tiled'; chimney: number }>> = {
    brick: { wide: 6.2, deep: 9.5, roof: 'gable', chimney: 1 },
    stone: { wide: 12.4, deep: 11.5, roof: 'mansard', chimney: 2.6 },
    timber: { wide: 9.3, deep: 8.5, roof: 'gable', chimney: .8 },
    hanok: { wide: 9.3, deep: 6.4, roof: 'tiled', chimney: 0 },
    mud: { wide: 9.3, deep: 8, roof: 'flat', chimney: 0 },
};
const NEAR = 680;

/** Walls and roofs for a set of footprints, outside the clear circle and following the hills. `houses` is how many separate houses may be built. */
export function blockMesh(blocks: Block[], map: { height(x: number, z: number): number }, style: CityStyle, turn: number, clear: number, limit: number, houses = 0) {
    const look = STYLES[style], cos = Math.cos(turn), sin = Math.sin(turn);
    const at: number[] = [], normal: number[] = [], face: number[] = [], colour: number[] = [];
    const wall = new THREE.Color(), roof = new THREE.Color();
    const push = (p: [number, number, number][], n: [number, number, number], uv: [number, number][], c: THREE.Color) => {
        for (let i = 0; i < p.length; i++) {
            at.push(...p[i]);
            normal.push(...n);
            face.push(...uv[i]);
            colour.push(c.r, c.g, c.b);
        }
    };
    const chance = (x: number, z: number, k: number) => Math.abs(Math.sin(x * 12.99 + z * 78.2 + k * 31.7) * 43758.5) % 1;
    const plot = houses ? PLOTS[style] : undefined;
    type Flat = [number, number];
    const quad = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number], n: [number, number, number], uv: Flat[], tone: THREE.Color) => push([a, b, c, a, c, d], n, [uv[0], uv[1], uv[2], uv[0], uv[2], uv[3]], tone);
    const BLIND: Flat[] = [[0, -1], [0, -1], [0, -1], [0, -1]], stack = new THREE.Color();
    let raised = 0;
    /** One house: its front runs from `a` to `b`, `n` points to the street, `deep` goes back from it. */
    const house = (a: Flat, b: Flat, n: Flat, deep: number, storeys: number, ends: boolean) => {
        raised++;
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]), t: Flat = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
        const spot = (u: number, back: number, y: number): [number, number, number] => [a[0] + t[0] * u - n[0] * back, y, a[1] + t[1] * u - n[1] * back];
        const mid = spot(long / 2, deep / 2, 0), h = chance(mid[0], mid[2], 1), k = chance(mid[0], mid[2], 2), j = chance(mid[0], mid[2], 3);
        const ground = map.height(mid[0], mid[2]), foot = Math.min(map.height(a[0], a[1]), map.height(b[0], b[1]), ground) - 1;
        const floors = Math.max(1, storeys + (h < .22 ? -1 : h > .86 ? 1 : 0)), top = ground + (floors * look.storey + (style === 'stone' ? 1 : .5)) * SCALE, storey = look.storey * SCALE;
        wall.set(look.walls[Math.floor(k * look.walls.length)]).multiplyScalar(.84 + j * .3);
        roof.set(look.roofs[Math.floor(j * look.roofs.length)]).multiplyScalar(.8 + h * .4);
        const bays = Math.max(1, Math.round(long / SCALE / 3.1)) * 3.1 * SCALE, windows = (w: number): Flat[] => [[0, foot - ground], [w, foot - ground], [w, top - ground], [0, top - ground]];
        const deepBays = Math.max(1, Math.round(deep / SCALE / 3.1)) * 3.1 * SCALE, front: [number, number, number] = [n[0], 0, n[1]], back: [number, number, number] = [-n[0], 0, -n[1]], right: [number, number, number] = [t[0], 0, t[1]], left: [number, number, number] = [-t[0], 0, -t[1]];
        quad(spot(0, 0, foot), spot(long, 0, foot), spot(long, 0, top), spot(0, 0, top), front, windows(bays), wall);
        quad(spot(long, deep, foot), spot(0, deep, foot), spot(0, deep, top), spot(long, deep, top), back, windows(bays), wall);
        quad(spot(long, 0, foot), spot(long, deep, foot), spot(long, deep, top), spot(long, 0, top), right, ends ? windows(deepBays) : BLIND, wall);
        quad(spot(0, deep, foot), spot(0, 0, foot), spot(0, 0, top), spot(0, deep, top), left, ends ? windows(deepBays) : BLIND, wall);
        const kind = plot?.roof ?? 'flat', slates = (down: number): Flat[] => [[down, -2], [down, -2 - long], [0, -2 - long], [0, -2]];
        const slope = (u0: number, u1: number, b0: number, y0: number, b1: number, y1: number, side: 1 | -1, uv = slates(Math.hypot(b1 - b0, y1 - y0)), tone = roof) => {
            const run = Math.abs(b1 - b0), up = y1 - y0, size = Math.hypot(run, up) || 1, m: [number, number, number] = [n[0] * side * up / size, run / size, n[1] * side * up / size];
            if (side > 0) quad(spot(u0, b0, y0), spot(u1, b0, y0), spot(u1, b1, y1), spot(u0, b1, y1), m, uv, tone); else quad(spot(u1, b0, y0), spot(u0, b0, y0), spot(u0, b1, y1), spot(u1, b1, y1), m, uv, tone);
        };
        const gables = (y: number, peak: number) => { push([spot(long, 0, y), spot(long, deep, y), spot(long, deep / 2, peak)], right, [[0, -1], [0, -1], [0, -1]], wall); push([spot(0, deep, y), spot(0, 0, y), spot(0, deep / 2, peak)], left, [[0, -1], [0, -1], [0, -1]], wall); };
        let crest = top;
        if (kind === 'flat') {
            slope(0, long, 0, top - .3, deep, top - .3, 1);
            // a room or a sleeping porch on the roof
            if (h > .55) { const u = long * (j > .5 ? .5 : .04), w = long * .46, d = deep * .55, up = top + storey * .8; for (const [p, q, m] of [[[u, .1], [u + w, .1], front], [[u + w, .1], [u + w, d], right], [[u + w, d], [u, d], back], [[u, d], [u, .1], left]] as [Flat, Flat, [number, number, number]][]) quad(spot(p[0], p[1], top - .4), spot(q[0], q[1], top - .4), spot(q[0], q[1], up), spot(p[0], p[1], up), m, BLIND, wall); slope(u, u + w, .1, up, d, up, 1); }
        } else if (kind === 'mansard') {
            // the steep lower slope carries a row of dormer windows, painted by the same shader as the walls
            const lean = 1.3 * SCALE, up = 2.7 * SCALE, dormers: Flat[] = [[0, 0], [bays, 0], [bays, storey], [0, storey]];
            slope(0, long, -.25, top, lean, top + up, 1, dormers); slope(0, long, deep + .25, top, deep - lean, top + up, -1, dormers);
            crest = top + up + 1.1 * SCALE; slope(0, long, lean, top + up, deep / 2, crest, 1); slope(0, long, deep - lean, top + up, deep / 2, crest, -1);
            stack.copy(wall).multiplyScalar(.92);
            for (const [side, u] of [[right, long], [left, 0]] as const) push([spot(u, u ? 0 : deep, top), spot(u, u ? deep : 0, top), spot(u, deep / 2, crest + .2)], [...side], [[0, -1], [0, -1], [0, -1]], stack);
        } else {
            const over = (kind === 'tiled' ? 1.1 : .45) * SCALE, rise = deep / 2 * look.pitch * (.85 + h * .3); crest = top + rise;
            const drop = over * rise / (deep / 2);
            slope(-(ends ? over * .5 : 0), long + (ends ? over * .5 : 0), -over, top - drop, deep / 2, crest, 1); slope(-(ends ? over * .5 : 0), long + (ends ? over * .5 : 0), deep + over, top - drop, deep / 2, crest, -1);
            gables(top, crest);
        }
        if (plot?.chimney) {
            const w = .75 * SCALE, d = plot.chimney * SCALE, u = j > .5 || !ends ? .1 : long - w - .1, b0 = deep * (kind === 'mansard' ? .5 : .34) - d / 2, y0 = crest - 2.2 * SCALE, y1 = crest + (kind === 'mansard' ? 1 : .9) * SCALE;
            stack.set(kind === 'mansard' ? '#a08a72' : '#7c4636').multiplyScalar(.8 + k * .3);
            for (const [p, q, m] of [[[u, b0], [u + w, b0], front], [[u + w, b0], [u + w, b0 + d], right], [[u + w, b0 + d], [u, b0 + d], back], [[u, b0 + d], [u, b0], left]] as [Flat, Flat, [number, number, number]][]) quad(spot(p[0], p[1], y0), spot(q[0], q[1], y0), spot(q[0], q[1], y1), spot(p[0], p[1], y1), m, BLIND, stack);
            slope(u, u + w, b0, y1, b0 + d, y1, 1, BLIND, stack.multiplyScalar(.6));
        }
    };
    /** Builds a footprint as a row of houses, or as a ring of them round a yard when it is deep enough. */
    const street = (ring: Flat[], storeys: number) => {
        if (!plot) return;
        const wide = plot.wide * SCALE, deep = plot.deep * SCALE;
        let best = 0, t: Flat = [1, 0];
        ring.forEach((q, i) => { const r = ring[(i + 1) % ring.length], d = Math.hypot(r[0] - q[0], r[1] - q[1]); if (d > best) { best = d; t = [(r[0] - q[0]) / d, (r[1] - q[1]) / d]; } });
        const n: Flat = [-t[1], t[0]], u = ring.map(q => q[0] * t[0] + q[1] * t[1]), v = ring.map(q => q[0] * n[0] + q[1] * n[1]);
        const u0 = Math.min(...u), u1 = Math.max(...u), v0 = Math.min(...v), v1 = Math.max(...v);
        const row = (a: Flat, b: Flat, out: Flat, back: number) => {
            const long = Math.hypot(b[0] - a[0], b[1] - a[1]), many = Math.max(1, Math.round(long / wide));
            for (let i = 0; i < many; i++) { const at = (k: number): Flat => [a[0] + (b[0] - a[0]) * k / many, a[1] + (b[1] - a[1]) * k / many]; house(at(i), at(i + 1), out, back, storeys, many === 1); }
        };
        if (v1 - v0 < deep * 2.1 || ring.length < 3) {
            const spot = (x: number, y: number): Flat => [t[0] * x + n[0] * y, t[1] * x + n[1] * y];
            row(spot(u0, v1), spot(u1, v1), n, v1 - v0);
        } else ring.forEach((q, i) => { const r = ring[(i + 1) % ring.length], d = Math.hypot(r[0] - q[0], r[1] - q[1]); if (d > wide * .45) row(q, r, [-(r[1] - q[1]) / d, (r[0] - q[0]) / d], deep); });
    };
    let built = 0;
    const far = (b: Block) => Math.hypot(b.outline[0][0], b.outline[0][1]);
    for (const { outline, height } of plot ? [...blocks].sort((a, b) => far(a) - far(b)) : blocks) {
        if (built >= limit) break;
        // east is +x and north is -z, then the map is turned
        const p = outline.map(([e, n]): [number, number] => [(e * cos + -n * sin) * SCALE, (-e * sin + -n * cos) * SCALE]);
        const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length;
        const nearest = Math.min(...p.map(q => Math.hypot(q[0], q[1])));
        if (nearest < clear) continue;
        built++;
        const h = Math.abs(Math.sin(cx * 12.99 + cz * 78.2) * 43758.5) % 1, k = Math.abs(Math.sin(cx * 3.17 + cz * 9.71) * 917.3) % 1;
        const floors = look.floors[0] + Math.round(h * h * (look.floors[1] - look.floors[0]));
        const tall = (height ? THREE.MathUtils.clamp(height, look.floors[0] * look.storey, look.floors[1] * look.storey * 1.15) : floors * look.storey) * SCALE;
        const low = Math.min(...p.map(q => map.height(q[0], q[1]))) - .5, top = Math.max(low, map.height(cx, cz)) + tall;
        wall.set(look.walls[Math.floor(k * look.walls.length)]).multiplyScalar(.86 + h * .28);
        roof.set(look.roofs[Math.floor(h * look.roofs.length)]).multiplyScalar(.85 + k * .3);
        let around = 0;
        let area = 0;
        p.forEach((q, i) => { const r = p[(i + 1) % p.length]; area += q[0] * r[1] - r[0] * q[1]; });
        const ring = area > 0 ? [...p].reverse() : p;
        // a tower of today stands on many an old plot: its height says nothing about the houses before it
        if (plot && nearest < NEAR && raised < houses) { street(ring, height > look.floors[1] * look.storey ? floors : Math.max(1, Math.round(tall / SCALE / look.storey))); continue; }
        const eaves = look.pitch > .1 ? .6 : 0, small = Math.sqrt(Math.abs(area) / 2);
        const rise = Math.min(small * .5, 9) * look.pitch, inset = look.pitch > .1 ? .72 : 0;
        ring.forEach((q, i) => {
            const r = ring[(i + 1) % ring.length], dx = r[0] - q[0], dz = r[1] - q[1], long = Math.hypot(dx, dz) || 1;
            const n: [number, number, number] = [-dz / long, 0, dx / long];
            push([[q[0], low, q[1]], [r[0], low, r[1]], [r[0], top, r[1]], [q[0], low, q[1]], [r[0], top, r[1]], [q[0], top, q[1]]], n,
                [[around, 0], [around + long, 0], [around + long, top - low], [around, 0], [around + long, top - low], [around, top - low]], wall);
            around += long;
            const out = (s: [number, number]): [number, number, number] => [s[0] + n[0] * eaves, top, s[1] + n[2] * eaves];
            const up = (s: [number, number]): [number, number, number] => [s[0] + (cx - s[0]) * inset, top + rise, s[1] + (cz - s[1]) * inset];
            const slope = rise / Math.max(small * .4, 1), flat = 1 / Math.hypot(1, slope), m: [number, number, number] = [n[0] * slope * flat, flat, n[2] * slope * flat];
            const none: [number, number][] = [[0, -1], [0, -1], [0, -1]];
            if (inset) push([out(q), out(r), up(r), out(q), up(r), up(q)], m, [...none, ...none], roof);
            push([up(q), up(r), [cx, top + rise, cz]], [0, 1, 0], none, roof);
        });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(face, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3));
    return g;
}

/** Rows of windows, cornices and lit rooms, worked out on the graphics card. */
export function facade(style: CityStyle, lamps: number) {
    const look = STYLES[style];
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 });
    // asks three to pass uv through without a texture
    Object.assign(material, { defines: { STANDARD: '', USE_UV: '' } });
    material.onBeforeCompile = shader => {
        shader.uniforms.lamps = { value: lamps };
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
            uniform float lamps;
            float pane; float paneHash;
            float cellHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`)
            .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
            {
                pane = 0.; paneHash = 0.;
                vec2 bay = vUv / vec2(${(SCALE * (style === 'tower' || style === 'modern' ? 2.6 : 3.1)).toFixed(3)}, ${(SCALE * look.storey).toFixed(3)});
                vec2 id = floor(bay), f = fract(bay);
                vec2 soft = fwidth(bay) * 1.2;
                float far = clamp(1. - max(soft.x, soft.y) * 1.4, 0., 1.);
                if (vUv.y > -.5) {
                    vec2 half2 = vec2(${(.17 * Math.sqrt(look.glass)).toFixed(3)}, ${(.27 * Math.sqrt(look.glass)).toFixed(3)});
                    vec2 q = abs(f - vec2(.5, .52));
                    float open = (1. - smoothstep(half2.x - soft.x, half2.x + soft.x, q.x)) * (1. - smoothstep(half2.y - soft.y, half2.y + soft.y, q.y));
                    float frame = (1. - smoothstep(half2.x + .05, half2.x + .05 + soft.x, q.x)) * (1. - smoothstep(half2.y + .05, half2.y + .05 + soft.y, q.y));
                    float bar = 1. - smoothstep(.012, .012 + soft.x, abs(f.x - .5));
                    paneHash = cellHash(id + floor(vColor.rg * 97.));
                    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.22, (frame - open) * far);
                    pane = open * far * (1. - bar * .6);
                    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.035, .045, .06), diffuseColor.rgb * .5, paneHash * .3), pane);
                    // cornice, string courses and a darker foot
                    diffuseColor.rgb *= 1. - .22 * smoothstep(.93, .96, f.y) * far;
                    diffuseColor.rgb *= mix(.68, 1., smoothstep(0., 5., vUv.y));
                } else if (vUv.y < -1.5) {
                    // courses of slates or tiles, no two of quite the same shade
                    vec2 tile = vec2(vUv.x / .62, -vUv.y / .9 + floor(vUv.x / .62) * .5), fine = fwidth(tile);
                    float seen = clamp(1.3 - max(fine.x, fine.y) * 1.6, 0., 1.);
                    diffuseColor.rgb *= 1. + ((cellHash(floor(tile)) - .5) * .34 - .22 * step(.84, fract(tile.x))) * seen;
                    diffuseColor.rgb *= .9 + .2 * cellHash(floor(vUv.xy * vec2(.3, .16)));
                }
            }`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .16, pane * .8);')
            .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1., .66, .3) * pane * step(1. - lamps, paneHash) * (.5 + fract(paneHash * 91.));');
    };
    material.customProgramCacheKey = () => `facade-${style}`;
    return material;
}
