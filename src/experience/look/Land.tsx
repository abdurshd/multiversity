/* The country around a scene: real hills and colours for each place, its street plan, woods and grass. */
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { EnvironmentId } from '../types';
import { SITES, type CityStyle } from './places';
import { Wood, type Planted } from './Wood';
import type { Species } from './foliage';
import { fractal } from './relief';

/** Scene units in a metre of real ground. */
const SCALE = 1.55;
const CELLS = 161, SPAN = 16000;

interface Ground { heights: Int16Array; colours: Uint8Array }
interface Block { outline: [number, number][]; height: number }

const files = new Map<string, Promise<ArrayBuffer | null>>();
function read(name: string) {
    let file = files.get(name);
    if (!file) {
        file = fetch(`/geo/${name}`).then(r => r.ok && !r.headers.get('content-type')?.includes('html') ? r.arrayBuffer() : null, () => null);
        files.set(name, file);
    }
    return file;
}

function useGround(place: string | undefined) {
    const [ground, setGround] = useState<{ place: string; data: Ground } | null>(null);
    useEffect(() => {
        if (!place) return;
        let live = true;
        void read(`${place}.land`).then(buffer => {
            if (live && buffer) setGround({ place, data: { heights: new Int16Array(buffer, 0, CELLS * CELLS), colours: new Uint8Array(buffer, CELLS * CELLS * 2) } });
        });
        return () => { live = false; };
    }, [place]);
    return ground && ground.place === place ? ground.data : null;
}

function useBlocks(place: string | undefined) {
    const [city, setCity] = useState<{ place: string; blocks: Block[] } | null>(null);
    useEffect(() => {
        if (!place) return;
        let live = true;
        void read(`${place}.city`).then(buffer => {
            if (!live || !buffer) return;
            const view = new DataView(buffer), blocks: Block[] = [];
            let at = 2;
            for (let n = view.getUint16(0, true); n > 0; n--) {
                const count = view.getUint8(at), height = view.getUint8(at + 1), outline: [number, number][] = [];
                at += 2;
                for (let i = 0; i < count; i++, at += 4) outline.push([view.getInt16(at, true), view.getInt16(at + 2, true)]);
                blocks.push({ outline, height });
            }
            setCity({ place, blocks });
        });
        return () => { live = false; };
    }, [place]);
    return city && city.place === place ? city.blocks : null;
}

const smooth = THREE.MathUtils.smoothstep;

/** Height above the scene's floor, and the colour seen from space, at a spot in the scene. */
function survey(ground: Ground | null, lift: number, turn: number, clear: number) {
    const cos = Math.cos(turn), sin = Math.sin(turn), middle = (CELLS - 1) / 2, step = SPAN / (CELLS - 1) * SCALE;
    const cell = (x: number, z: number): [number, number] => [
        THREE.MathUtils.clamp(middle + (x * cos - z * sin) / step, 0, CELLS - 1.001),
        THREE.MathUtils.clamp(middle + (x * sin + z * cos) / step, 0, CELLS - 1.001),
    ];
    const mix = (field: ArrayLike<number>, u: number, v: number, stride = 1, offset = 0) => {
        const i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, at = (a: number, b: number) => field[(b * CELLS + a) * stride + offset];
        return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t;
    };
    const base = ground ? mix(ground.heights, middle, middle) / 10 : 0;
    return {
        height(x: number, z: number) {
            if (!ground || !lift) return 0;
            const r = Math.hypot(x, z);
            if (r < clear) return 0;
            const [u, v] = cell(x, z);
            const rise = mix(ground.heights, u, v) / 10 - base;
            return Math.max(rise, -40) * SCALE * lift * smooth(r, clear, clear + 420);
        },
        colour(x: number, z: number, into: THREE.Color) {
            if (!ground) return into;
            const [u, v] = cell(x, z);
            return into.setRGB(mix(ground.colours, u, v, 3) / 255, mix(ground.colours, u, v, 3, 1) / 255, mix(ground.colours, u, v, 3, 2) / 255, THREE.SRGBColorSpace);
        },
    };
}

// ─── Ground ─────────────────────────────────────────────────────────────────
let soil: THREE.DataTexture | undefined;
function soilTexture() {
    if (soil) return soil;
    const size = 256, a = fractal(size, 6, 5, 23), b = fractal(size, 40, 2, 51), data = new Uint8Array(size * size * 4);
    for (let i = 0; i < a.length; i++) {
        const k = 235 * (.72 + a[i] * .34 + b[i] * .16);
        data.set([Math.min(255, k * 1.02), Math.min(255, k), Math.min(255, k * .96), 255], i * 4);
    }
    soil = new THREE.DataTexture(data, size, size);
    soil.wrapS = soil.wrapT = THREE.RepeatWrapping;
    soil.colorSpace = THREE.SRGBColorSpace;
    soil.magFilter = THREE.LinearFilter;
    soil.minFilter = THREE.LinearMipmapLinearFilter;
    soil.generateMipmaps = true;
    soil.anisotropy = 8;
    soil.needsUpdate = true;
    return soil;
}

/** Painted ground colours are livelier than real soil and grass. */
function earthy(colour: string) {
    const c = new THREE.Color(colour), { h, s, l } = c.getHSL({ h: 0, s: 0, l: 0 });
    return c.setHSL(h, s * .72, l);
}

function groundMesh(map: ReturnType<typeof survey>, base: string, variant: string, winter: boolean, tint: number, clear: number, known: boolean) {
    const rings = [0];
    for (let r = 14; r < 4200; r += r < clear + 60 ? 14 : Math.max(16, r * .042)) rings.push(r);
    const spokes = 144, count = rings.length * (spokes + 1);
    const at = new Float32Array(count * 3), uv = new Float32Array(count * 2), colour = new Float32Array(count * 3), index: number[] = [];
    const a = earthy(base), b = earthy(variant), c = new THREE.Color(), seen = new THREE.Color(), white = new THREE.Color('#e9eff4');
    const wave = (x: number, z: number) => Math.sin(x * .021) * Math.cos(z * .017) + Math.sin(x * .043 + 1.7) * Math.cos(z * .037 + .6) * .5;
    rings.forEach((r, i) => {
        for (let j = 0; j <= spokes; j++) {
            const n = i * (spokes + 1) + j, angle = j / spokes * Math.PI * 2, x = Math.cos(angle) * r, z = Math.sin(angle) * r;
            at[n * 3] = x;
            at[n * 3 + 1] = map.height(x, z);
            at[n * 3 + 2] = z;
            uv[n * 2] = x / 21;
            uv[n * 2 + 1] = z / 21;
            c.copy(a).lerp(b, THREE.MathUtils.clamp((wave(x * 3.1, z * 3.1) + 1.4) / 2.8, 0, 1));
            if (known) c.lerp(map.colour(x, z, seen).multiplyScalar(1.25), smooth(r, clear * .8, clear + 260) * tint);
            if (winter) c.lerp(white, .84);
            c.toArray(colour, n * 3);
            if (i && j < spokes) {
                const p = n - spokes - 1;
                index.push(p, p + 1, n, p + 1, n + 1, n);
            }
        }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(at, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(colour, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
}

// ─── Outskirts ──────────────────────────────────────────────────────────────
const STYLES: Record<CityStyle, { walls: string[]; roofs: string[]; floors: [number, number]; storey: number; pitch: number; glass: number }> = {
    mud: { walls: ['#c9a878', '#b99768', '#d3b78c', '#bfa27a'], roofs: ['#c2a274', '#b08f63'], floors: [1, 2], storey: 3.6, pitch: .02, glass: .28 },
    brick: { walls: ['#8f4c38', '#a25a42', '#7d4636', '#b39a80', '#99705a'], roofs: ['#4b4a50', '#5a4a42', '#6a5a50'], floors: [2, 4], storey: 3.5, pitch: .55, glass: 1 },
    stone: { walls: ['#cdbf9f', '#bcae92', '#d8ccb2', '#c0a98a', '#b7b0a0'], roofs: ['#565d68', '#6b5148', '#4e5560', '#7a4f3f'], floors: [3, 6], storey: 3.9, pitch: .5, glass: 1 },
    timber: { walls: ['#d9d0bc', '#c7b89a', '#b99f80', '#e3dccb', '#a8896a'], roofs: ['#7a4a38', '#5e5148', '#6d5a4a'], floors: [1, 3], storey: 3.3, pitch: .85, glass: .9 },
    hanok: { walls: ['#ded5c2', '#cabb9f', '#b8a283'], roofs: ['#3f444a', '#4a4d50', '#565049'], floors: [1, 1], storey: 3.4, pitch: .95, glass: .5 },
    modern: { walls: ['#b9b4a8', '#a49c90', '#c9c2b2', '#8f8c88', '#bfa88e'], roofs: ['#77756f', '#66645f'], floors: [4, 12], storey: 3.2, pitch: .02, glass: 1.15 },
    tower: { walls: ['#8b9aa6', '#a7b2b8', '#6f8090', '#c4c8c6', '#5f7486'], roofs: ['#7f8a86', '#6f8a66'], floors: [6, 34], storey: 3.6, pitch: .02, glass: 1.5 },
};

function blockMesh(blocks: Block[], map: ReturnType<typeof survey>, style: CityStyle, turn: number, clear: number, limit: number) {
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

function facade(style: CityStyle, lamps: number) {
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

// ─── Grass ──────────────────────────────────────────────────────────────────
function tuft() {
    const at: number[] = [], normal: number[] = [], tone: number[] = [], index: number[] = [];
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4, r = .1 + (i % 3) * .16, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .55 + (i * 37 % 10) / 18, bend = .18 + (i % 4) * .07;
        const dx = Math.cos(a + 1.2) * .045, dz = Math.sin(a + 1.2) * .045, b = at.length / 3;
        at.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x - dx * .6 + Math.cos(a) * bend * .4, h * .6, z - dz * .6 + Math.sin(a) * bend * .4,
            x + dx * .6 + Math.cos(a) * bend * .4, h * .6, z + dz * .6 + Math.sin(a) * bend * .4, x + Math.cos(a) * bend, h, z + Math.sin(a) * bend);
        for (let k = 0; k < 5; k++) normal.push(Math.cos(a) * .3, .95, Math.sin(a) * .3);
        for (const k of [.45, .45, .85, .85, 1.25]) tone.push(k, k, k * .92);
        index.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(tone, 3));
    g.setIndex(index);
    return g;
}

export function Grass({ count, inner, outer, colour, seed = 5, tall = 1.3, height }: {
    count: number; inner: number; outer: number; colour: string; seed?: number; tall?: number; height?: (x: number, z: number) => number;
}) {
    const mesh = useMemo(() => {
        const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: THREE.DoubleSide });
        material.userData.grain = 'none';
        const field = new THREE.InstancedMesh(tuft(), material, count);
        const spot = new THREE.Object3D(), c = new THREE.Color();
        let s = seed * 9973;
        const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        for (let i = 0; i < count; i++) {
            const a = rand() * Math.PI * 2, r = Math.sqrt(inner * inner + rand() * (outer * outer - inner * inner)), x = Math.cos(a) * r, z = Math.sin(a) * r;
            spot.position.set(x, height?.(x, z) ?? 0, z);
            spot.rotation.set(0, rand() * 6.3, 0);
            const k = tall * (.6 + rand() * .9);
            spot.scale.set(k * 1.25, k, k * 1.25);
            spot.updateMatrix();
            field.setMatrixAt(i, spot.matrix);
            field.setColorAt(i, c.set(colour).offsetHSL((rand() - .5) * .04, (rand() - .5) * .12, (rand() - .5) * .08));
        }
        field.receiveShadow = true;
        field.computeBoundingSphere();
        return field;
    }, [count, inner, outer, colour, seed, tall, height]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); mesh.dispose(); }, [mesh]);
    return <primitive object={mesh} />;
}

// ─── Together ───────────────────────────────────────────────────────────────
const COLD = new Set<EnvironmentId>(['chosin-1950', 'winter-march', 'sudeten-1938', 'wolfsschanze-1944']);

export function Land({ environment, base, variant, winter = false, night = false, fine = true }: {
    environment: EnvironmentId; base: string; variant: string; winter?: boolean; night?: boolean; fine?: boolean;
}) {
    const site = SITES[environment];
    const { lift = 0, turn = 0, clear = 150, tint = .8, woods = 0, city } = site ?? {};
    const ground = useGround(site?.place);
    const blocks = useBlocks(city ? site?.place : undefined);
    const map = useMemo(() => survey(ground, lift, turn, clear), [ground, lift, turn, clear]);
    const geometry = useMemo(() => groundMesh(map, base, variant, winter, lift ? tint : 0, clear, !!ground), [map, base, variant, winter, tint, clear, ground, lift]);
    useEffect(() => () => geometry.dispose(), [geometry]);

    const outskirts = useMemo(() => {
        if (!blocks || !city || !ground) return null;
        const mesh = new THREE.Mesh(blockMesh(blocks, map, city, turn, clear, fine ? 2600 : 900), facade(city, night ? .42 : 0));
        mesh.castShadow = fine;
        mesh.receiveShadow = true;
        return mesh;
    }, [blocks, city, map, ground, turn, clear, night, fine]);
    useEffect(() => () => { outskirts?.geometry.dispose(); (outskirts?.material as THREE.Material | undefined)?.dispose(); }, [outskirts]);

    const trees = useMemo<Planted[]>(() => {
        if (!ground || !woods) return [];
        const list: Planted[] = [], c = new THREE.Color(), hsl = { h: 0, s: 0, l: 0 };
        let s = 7919;
        const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        const most = Math.round(woods * (fine ? 26 : 9));
        for (let i = 0; i < most * 5 && list.length < most; i++) {
            const a = rand() * Math.PI * 2, r = clear + 25 + rand() ** 1.7 * 900, x = Math.cos(a) * r, z = Math.sin(a) * r;
            map.colour(x, z, c).getHSL(hsl, THREE.SRGBColorSpace);
            // the picture shows where woods stand: dark and green
            const leafy = hsl.h > .17 && hsl.h < .48 && hsl.l < .36 ? 1 : .22;
            if (rand() > leafy) continue;
            const species: Species = winter ? (rand() < .55 ? 'spruce' : 'bare') : COLD.has(environment) ? (rand() < .7 ? 'spruce' : 'pine')
                : environment === 'cuba-1962' || environment === 'earth-2100' ? (rand() < .4 ? 'palm' : 'oak') : rand() < .7 ? 'oak' : 'linden';
            list.push({ at: [x, map.height(x, z) - .3, z], tall: 13 + rand() * 13, species });
        }
        return list;
    }, [ground, woods, clear, map, fine, winter, environment]);

    return <>
        <mesh geometry={geometry} receiveShadow>
            <meshStandardMaterial vertexColors map={soilTexture()} roughness={1} userData-grain="ground" />
        </mesh>
        {outskirts && <primitive object={outskirts} />}
        {trees.length > 0 && <Wood trees={trees} far />}
    </>;
}
