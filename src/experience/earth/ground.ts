/* Real heights for the globe, read from the open Terrain Tiles on AWS. */
import { CustomHeightmapTerrainProvider, WebMercatorTilingScheme } from '@cesium/engine';

const DEEPEST = 13, SIDE = 256, POSTS = 48;
const tiles = new Map<string, Promise<Float32Array | null>>();

async function decode(url: string) {
    const reply = await fetch(url);
    if (!reply.ok) return null;
    const picture = await createImageBitmap(await reply.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIDE;
    const pen = canvas.getContext('2d', { willReadFrequently: true });
    if (!pen) return null;
    pen.drawImage(picture, 0, 0);
    picture.close();
    const pixels = pen.getImageData(0, 0, SIDE, SIDE).data, heights = new Float32Array(SIDE * SIDE);
    // The sea floor is stored too; the sea should stay level.
    for (let i = 0; i < heights.length; i++) heights[i] = Math.max(0, pixels[i * 4] * 256 + pixels[i * 4 + 1] + pixels[i * 4 + 2] / 256 - 32768);
    return heights;
}

function tile(z: number, x: number, y: number) {
    const key = `${z}/${x}/${y}`;
    let found = tiles.get(key);
    if (!found) {
        found = decode(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${key}.png`).catch(() => null);
        tiles.set(key, found);
    }
    return found;
}

export function realTerrain() {
    return new CustomHeightmapTerrainProvider({
        width: POSTS,
        height: POSTS,
        tilingScheme: new WebMercatorTilingScheme(),
        async callback(x, y, level) {
            const out = new Float32Array(POSTS * POSTS), above = Math.max(0, level - DEEPEST), parts = 2 ** above;
            const source = level < 5 ? null : await tile(level - above, Math.floor(x / parts), Math.floor(y / parts));
            if (!source) return out;
            const left = x % parts / parts, top = y % parts / parts, reach = (SIDE - 1) / parts;
            for (let j = 0; j < POSTS; j++) for (let i = 0; i < POSTS; i++) {
                const u = Math.min(SIDE - 1.001, left * (SIDE - 1) + i / (POSTS - 1) * reach), v = Math.min(SIDE - 1.001, top * (SIDE - 1) + j / (POSTS - 1) * reach);
                const a = Math.floor(u), b = Math.floor(v), s = u - a, t = v - b, at = b * SIDE + a;
                out[j * POSTS + i] = (source[at] * (1 - s) + source[at + 1] * s) * (1 - t) + (source[at + SIDE] * (1 - s) + source[at + SIDE + 1] * s) * t;
            }
            return out;
        },
    });
}
