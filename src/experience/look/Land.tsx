/* The country around a scene: real hills and colours for each place, its street plan, woods and grass. */
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { EnvironmentId } from '../types';
import { SITES } from './places';
import { blockMesh, facade, SCALE, type Block } from './city';
import { Wood, type Planted } from './Wood';
import type { Species } from './foliage';
import { fractal } from './relief';

const CELLS = 161, SPAN = 16000;

interface Ground { heights: Int16Array; colours: Uint8Array }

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
