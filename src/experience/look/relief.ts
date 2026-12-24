import { type Texture, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat, RepeatWrapping, SRGBColorSpace, UnsignedByteType } from 'three';
import { photographed } from './photo';

/** Smooth noise that repeats after `cells`, sampled for a whole square at once. */
function layer(size: number, cells: number, seed: number) {
    const lattice = new Float32Array(cells * cells);
    let a = seed * 7919 + 1;
    for (let i = 0; i < lattice.length; i++) {
        a = Math.imul(a ^ (a >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0;
        lattice[i] = ((a ^ (a >>> 13)) >>> 0) / 4294967296;
    }
    const out = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
        const v = y / size * cells, j = Math.floor(v), t = v - j, ty = t * t * (3 - 2 * t);
        const a0 = j % cells * cells, a1 = (j + 1) % cells * cells;
        for (let x = 0; x < size; x++) {
            const u = x / size * cells, i = Math.floor(u), s = u - i, tx = s * s * (3 - 2 * s);
            const i0 = i % cells, i1 = (i + 1) % cells;
            const top = lattice[a0 + i0] + (lattice[a0 + i1] - lattice[a0 + i0]) * tx;
            const low = lattice[a1 + i0] + (lattice[a1 + i1] - lattice[a1 + i0]) * tx;
            out[y * size + x] = top + (low - top) * ty;
        }
    }
    return out;
}

export function fractal(size: number, start: number, octaves: number, seed: number, gain = .5) {
    const sum = new Float32Array(size * size);
    let weight = 1, total = 0;
    for (let o = 0; o < octaves; o++) {
        const noise = layer(size, start << o, seed + o * 13);
        for (let i = 0; i < sum.length; i++) sum[i] += noise[i] * weight;
        total += weight;
        weight *= gain;
    }
    for (let i = 0; i < sum.length; i++) sum[i] /= total;
    return sum;
}

let detail: DataTexture | undefined;

/** Weathered surface, tiling: the slope in red and green, fine grain in blue, large stains in alpha. */
export function detailTexture() {
    if (detail) return detail;
    const size = 512;
    const rough = fractal(size, 8, 6, 3, .62), stain = fractal(size, 4, 5, 41, .55), pits = fractal(size, 48, 2, 77);
    const height = rough.map((h, i) => h - Math.max(0, pits[i] - .62) * 1.1);
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const dx = height[y * size + (x + 1) % size] - height[y * size + (x + size - 1) % size];
        const dy = height[(y + 1) % size * size + x] - height[(y + size - 1) % size * size + x];
        data[i * 4] = Math.max(0, Math.min(255, 128 - dx * 900));
        data[i * 4 + 1] = Math.max(0, Math.min(255, 128 - dy * 900));
        data[i * 4 + 2] = Math.max(0, Math.min(255, 128 + (height[i] - .47) * 520));
        data[i * 4 + 3] = Math.max(0, Math.min(255, 128 + (stain[i] - .5) * 620));
    }
    detail = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
    detail.wrapS = detail.wrapT = RepeatWrapping;
    detail.minFilter = LinearMipmapLinearFilter;
    detail.magFilter = LinearFilter;
    detail.generateMipmaps = true;
    detail.colorSpace = NoColorSpace;
    detail.anisotropy = 8;
    detail.needsUpdate = true;
    return detail;
}

let soil: Texture | undefined;
let lawn: Texture | undefined;
/** Bare soil in greys, to be tinted by the ground's own colours. */
/** The skin of open land, to be multiplied with its colour. Grassland gets the grass photo. */
export function soilTexture(grassy = false) {
    if (grassy) lawn ??= photographed('grass', '#e6e8dc', [3.5, 3.5], { contrast: .9 }) ?? undefined;
    if (grassy && lawn) return lawn;
    if (soil) return soil;
    const photo = photographed('dirt', '#ebe6dc', [3.5, 3.5], { contrast: .8 });
    if (photo) return soil = photo;
    const size = 256, a = fractal(size, 6, 5, 23), b = fractal(size, 40, 2, 51), data = new Uint8Array(size * size * 4);
    for (let i = 0; i < a.length; i++) {
        const k = 235 * (.72 + a[i] * .34 + b[i] * .16);
        data.set([Math.min(255, k * 1.02), Math.min(255, k), Math.min(255, k * .96), 255], i * 4);
    }
    const drawn = new DataTexture(data, size, size);
    soil = drawn;
    soil.wrapS = soil.wrapT = RepeatWrapping;
    soil.colorSpace = SRGBColorSpace;
    soil.magFilter = LinearFilter;
    soil.minFilter = LinearMipmapLinearFilter;
    soil.generateMipmaps = true;
    soil.anisotropy = 8;
    soil.needsUpdate = true;
    return soil;
}
