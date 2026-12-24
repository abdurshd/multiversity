/* The ground of a ride: one grid along the whole road, dense beside it and coarse far off, with the road and the ice laid on top. */
import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, Color, Float32BufferAttribute, MeshStandardMaterial, Sphere, Vector3, type Texture } from 'three';
import { useRun } from './run';
import { smooth, type Track } from './track';

export interface Soil {
    /** Colour of the ground at a place: `off` metres from the road, `slope` from 0 (level) to 1. */
    paint: (out: Color, x: number, z: number, off: number, slope: number, track: Track, bed: number) => void;
    print: () => Texture | null;
    /** Metres for one print. */
    patch: number;
    road: { paint: (out: Color, z: number, across: number, track: Track) => number; print: () => Texture | null; patch: number; roughness: number };
    ice?: { colour: string; snow: string };
    roughness: number;
}

const ROW = 2, CHUNK = 90, BEFORE = 140, AFTER = 400;
const side = [0, .8, 1.6, 2.4, 3.2, 4, 4.8, 5.6, 6.5, 7.6, 9, 11, 13.5, 16.5, 20, 25, 31, 38, 47, 58, 72, 90, 112, 140, 176, 222, 280, 352, 440, 560];
const COLUMNS = [...side.slice(1).reverse().map(v => -v), ...side];

export function Land({ soil }: { soil: Soil }) {
    const { track } = useRun();
    const { ground, road, ice, paints } = useMemo(() => {
        const wide = COLUMNS.length, rows = Math.ceil((BEFORE + track.long + AFTER) / ROW) + 1;
        const at = new Float32Array(rows * wide * 3), normal = new Float32Array(rows * wide * 3), uv = new Float32Array(rows * wide * 2), tone = new Float32Array(rows * wide * 3), beds = new Float32Array(rows * wide);
        for (let j = 0; j < rows; j++) {
            const z = j * ROW - BEFORE, mid = track.x(z);
            for (let i = 0; i < wide; i++) {
                const n = j * wide + i, x = mid + COLUMNS[i];
                at.set([x, track.ground(x, z), z], n * 3);
                uv.set([x / soil.patch, z / soil.patch], n * 2);
                beds[n] = track.bed(x, z);
            }
        }
        const u = new Vector3(), v = new Vector3(), colour = new Color();
        for (let j = 0; j < rows; j++) for (let i = 0; i < wide; i++) {
            const n = j * wide + i, l = (j * wide + Math.max(0, i - 1)) * 3, r = (j * wide + Math.min(wide - 1, i + 1)) * 3, d = (Math.max(0, j - 1) * wide + i) * 3, f = (Math.min(rows - 1, j + 1) * wide + i) * 3;
            u.set(at[r] - at[l], at[r + 1] - at[l + 1], at[r + 2] - at[l + 2]);
            v.set(at[f] - at[d], at[f + 1] - at[d + 1], at[f + 2] - at[d + 2]);
            v.cross(u).normalize();
            normal.set([v.x, v.y, v.z], n * 3);
            const x = at[n * 3], z = at[n * 3 + 2];
            soil.paint(colour, x, z, track.off(x, z), 1 - v.y, track, beds[n]);
            tone.set([colour.r, colour.g, colour.b], n * 3);
        }
        const shared = { position: new BufferAttribute(at, 3), normal: new BufferAttribute(normal, 3), uv: new BufferAttribute(uv, 2), color: new BufferAttribute(tone, 3) };
        const cut = (from: number, to: number, first: number, last: number, extra?: Record<string, BufferAttribute>, keep?: (n: number) => boolean) => {
            const index: number[] = [];
            for (let j = from; j < to; j++) for (let i = first; i < last; i++) {
                const a = j * wide + i, b = a + 1, c = a + wide, d = c + 1;
                if (keep && ![a, b, c, d].some(keep)) continue;
                index.push(a, c, b, b, c, d);
            }
            const g = new BufferGeometry();
            for (const [name, attribute] of Object.entries({ ...shared, ...extra })) g.setAttribute(name, attribute);
            g.setIndex(index);
            const z = ((from + to) / 2) * ROW - BEFORE;
            g.boundingSphere = new Sphere(new Vector3(track.x(z), track.y(z), z), Math.hypot(COLUMNS[last], (to - from) * ROW / 2) * 1.05 + 30);
            return index.length ? g : null;
        };
        const ground: BufferGeometry[] = [], road: BufferGeometry[] = [], ice: BufferGeometry[] = [];
        // the road: the same grid, painted with an alpha that frays at the edges
        const film = new Float32Array(rows * wide * 4), print = new Float32Array(rows * wide * 2), wet = new Float32Array(rows * wide * 4), shine = new Color(soil.ice?.colour ?? '#fff'), crust = new Color(soil.ice?.snow ?? '#fff');
        for (let n = 0; n < rows * wide; n++) {
            const x = at[n * 3], z = at[n * 3 + 2], off = track.off(x, z);
            if (Math.abs(off) < 14) {
                const alpha = soil.road.paint(colour, z, off / track.half, track);
                film.set([colour.r, colour.g, colour.b, alpha * (1 - beds[n])], n * 4);
                print.set([off / soil.road.patch, z / soil.road.patch], n * 2);
            }
            if (beds[n] > 0) {
                const swept = smooth(track.rough(x / 9 + 3, z / 5, 3), -.12, .3);
                colour.copy(shine).lerp(crust, swept * .8);
                wet.set([colour.r, colour.g, colour.b, beds[n]], n * 4);
            }
        }
        const edge = COLUMNS.findIndex(c => c >= -track.half - 2.8), beside = COLUMNS.length - 1 - edge;
        const surface = { color: new Float32BufferAttribute(film, 4), uv: new Float32BufferAttribute(print, 2) }, glaze = { color: new Float32BufferAttribute(wet, 4) };
        for (let j = 0; j < rows - 1; j += CHUNK) {
            const end = Math.min(rows - 1, j + CHUNK);
            ground.push(cut(j, end, 0, wide - 1)!);
            road.push(cut(j, end, edge, beside, surface)!);
            if (soil.ice) { const sheet = cut(j, end, 0, wide - 1, glaze, n => beds[n] > 0); if (sheet) ice.push(sheet); }
        }
        const earth = new MeshStandardMaterial({ vertexColors: true, map: soil.print(), roughness: soil.roughness, metalness: 0 });
        const way = new MeshStandardMaterial({ vertexColors: true, map: soil.road.print(), roughness: soil.road.roughness, metalness: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
        const glass = new MeshStandardMaterial({ vertexColors: true, roughness: .16, metalness: .05, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
        for (const m of [earth, way]) m.userData.grain = 'ground';
        glass.userData.grain = 'none';
        return { ground, road, ice, paints: [earth, way, glass] as const };
    }, [track, soil]);
    useEffect(() => () => { for (const g of [...ground, ...road, ...ice]) g.dispose(); for (const m of paints) m.dispose(); }, [ground, road, ice, paints]);
    return <>
        {ground.map(g => <mesh key={g.uuid} geometry={g} material={paints[0]} receiveShadow />)}
        {ice.map(g => <mesh key={g.uuid} geometry={g} material={paints[2]} receiveShadow renderOrder={-2} />)}
        {road.map(g => <mesh key={g.uuid} geometry={g} material={paints[1]} receiveShadow renderOrder={-1} />)}
    </>;
}
