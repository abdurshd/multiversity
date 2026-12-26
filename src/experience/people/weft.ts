/* Value noise for folds and wool, worked out once and kept in a small block of numbers. One read gives all eight corners of a cell. */
import { Data3DTexture, NearestFilter, RGBAIntegerFormat, RepeatWrapping, UnsignedIntType } from 'three';

/** Cells the block holds along each side, and the first of them: a figure with its arms, and some room. Beyond that it repeats. */
const WIDE = 64, TALL = 64, DEEP = 32, LEFT = -40, LOW = -8, BACK = -16;
let block: Data3DTexture | undefined;

const { fround } = Math, part = (n: number) => fround(n - Math.floor(n));
/** The same sum the graphics card would do for every point, with its own rounding. */
const fold = (n: number) => fround(part(fround(fround(n * fround(.3183)) + fround(.1))) * 17);
const line = (long: number, first: number) => Float32Array.from({ length: long }, (_, i) => fold(first + (i - first) % long));

export function weft() {
    if (block) return block;
    const xs = line(WIDE, LEFT), ys = line(TALL, LOW), zs = line(DEEP, BACK), size = WIDE * TALL;
    const corners = new Uint16Array(size * DEEP), data = new Uint32Array(corners.length * 4);
    for (let i = 0; i < corners.length; i++) {
        const a = xs[i % WIDE], b = ys[Math.floor(i / WIDE) % TALL], c = zs[Math.floor(i / size)];
        corners[i] = Math.round(part(fround(fround(fround(a * b) * c) * fround(fround(a + b) + c))) * 65535);
    }
    // each cell holds its own corners: x + 1 in the upper half of a number, y + 1 one number on, z + 1 two
    for (let z = 0, at = 0; z < DEEP; z++) for (let y = 0; y < TALL; y++) for (let x = 0; x < WIDE; x++) for (let k = 0; k < 4; k++) {
        const row = (z + (k >> 1)) % DEEP * size + (y + (k & 1)) % TALL * WIDE;
        data[at++] = (corners[row + x] | corners[row + (x + 1) % WIDE] << 16) >>> 0;
    }
    block = new Data3DTexture(data, WIDE, TALL, DEEP);
    block.format = RGBAIntegerFormat;
    block.type = UnsignedIntType;
    block.internalFormat = 'RGBA32UI';
    block.minFilter = block.magFilter = NearestFilter;
    block.wrapS = block.wrapT = block.wrapR = RepeatWrapping;
    block.unpackAlignment = 4;
    block.needsUpdate = true;
    return block;
}

/** -.5 to .5, smooth, one step a cell. */
export const WEFT = /* glsl */`
    uniform highp usampler3D clothCells;
    float clothNoise(vec3 p) {
        vec3 whole = floor(p), f = p - whole;
        f = f * f * (3. - 2. * f);
        uvec4 seen = texelFetch(clothCells, ivec3(whole) & ivec3(${WIDE - 1}, ${TALL - 1}, ${DEEP - 1}), 0);
        vec2 a = unpackUnorm2x16(seen.x), b = unpackUnorm2x16(seen.y), c = unpackUnorm2x16(seen.z), d = unpackUnorm2x16(seen.w);
        vec4 row = vec4(a.x, b.x, c.x, d.x);
        row += (vec4(a.y, b.y, c.y, d.y) - row) * f.x;
        vec2 slice = row.xz + (row.yw - row.xz) * f.y;
        return slice.x + (slice.y - slice.x) * f.z - .5;
    }
`;
