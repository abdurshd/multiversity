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

/** Walls and roofs for a set of footprints, outside the clear circle and following the hills. */
export function blockMesh(blocks: Block[], map: { height(x: number, z: number): number }, style: CityStyle, turn: number, clear: number, limit: number) {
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
    let built = 0;
    for (const { outline, height } of blocks) {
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
                }
            }`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .16, pane * .8);')
            .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1., .66, .3) * pane * step(1. - lamps, paneHash) * (.5 + fract(paneHash * 91.));');
    };
    material.customProgramCacheKey = () => `facade-${style}`;
    return material;
}
