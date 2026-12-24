/* Billowing smoke for every scene: four clouds modelled once from many round lumps, kept as slope, thickness and cover,
   so that sun, sky and fire can light each puff like a body and not like a flat stain. */
import { ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat, UnsignedByteType } from 'three';
import { fractal } from './relief';

let sheet: DataTexture | undefined;

/** Two by two puffs: the slope of the surface in red and green, thickness with fine grain in blue, cover in alpha. */
export function puffSheet() {
    if (sheet) return sheet;
    const one = 160, size = one * 2, data = new Uint8Array(size * size * 4);
    let a = 4711;
    const rand = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    const grain = fractal(one, 5, 5, 11, .56), edge = fractal(one, 4, 4, 29, .6);
    for (let tile = 0; tile < 4; tile++) {
        const high = new Float32Array(one * one).fill(-.4), thick = new Float32Array(one * one);
        for (let n = 0; n < 64; n++) {
            // a few great lumps in the middle, many small ones on their backs
            const big = n < 9, turn = rand() * 6.283, far = big ? rand() * .17 : .1 + Math.sqrt(rand()) * .25, r = big ? .14 + rand() * .1 : .035 + rand() * .075;
            const cx = .5 + Math.cos(turn) * far, cy = .5 + Math.sin(turn) * far * .92, cz = big ? 0 : (.3 - far) * .55 * rand();
            const x0 = Math.max(0, Math.floor((cx - r) * one)), x1 = Math.min(one - 1, Math.ceil((cx + r) * one)), y0 = Math.max(0, Math.floor((cy - r) * one)), y1 = Math.min(one - 1, Math.ceil((cy + r) * one));
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
                const dx = (x + .5) / one - cx, dy = (y + .5) / one - cy, left = r * r - dx * dx - dy * dy;
                if (left <= 0) continue;
                const z = Math.sqrt(left), i = y * one + x;
                high[i] = Math.max(high[i], cz + z);
                thick[i] += z * (big ? 1 : .6);
            }
        }
        // lumps melt into each other
        for (let round = 0; round < 3; round++) {
            const from = high.slice();
            for (let y = 1; y < one - 1; y++) for (let x = 1; x < one - 1; x++) {
                const i = y * one + x;
                high[i] = from[i] * .4 + (from[i - 1] + from[i + 1] + from[i - one] + from[i + one]) * .15;
            }
        }
        const left = tile % 2 * one, top = (tile >> 1) * one;
        for (let y = 0; y < one; y++) for (let x = 0; x < one; x++) {
            const i = y * one + x, at = ((top + y) * size + left + x) * 4, g = grain[i], u = (x + .5) / one - .5, v = (y + .5) / one - .5;
            const h = (dx: number, dy: number) => { const k = Math.min(one - 1, Math.max(0, y + dy)) * one + Math.min(one - 1, Math.max(0, x + dx)); return high[k] + (grain[k] - .5) * .07; };
            const rim = 1 - Math.min(1, Math.max(0, (Math.hypot(u, v) - .33 + (edge[i] - .5) * .2) / .15));
            data[at] = 128 + Math.max(-127, Math.min(127, (h(-2, 0) - h(2, 0)) * 1500));
            data[at + 1] = 128 + Math.max(-127, Math.min(127, (h(0, -2) - h(0, 2)) * 1500));
            data[at + 2] = 255 * Math.min(1, Math.max(0, thick[i] * 1.35 + (g - .5) * .95 + .12));
            data[at + 3] = 255 * Math.max(0, 1 - Math.exp(-Math.max(0, thick[i] + (g - .5) * .16) * 9)) * rim * rim * (3 - 2 * rim);
        }
    }
    sheet = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
    sheet.wrapS = sheet.wrapT = ClampToEdgeWrapping;
    sheet.minFilter = LinearMipmapLinearFilter;
    sheet.magFilter = LinearFilter;
    sheet.generateMipmaps = true;
    sheet.colorSpace = NoColorSpace;
    sheet.needsUpdate = true;
    return sheet;
}

/** What falls on smoke: the sun, the sky, and the brightest fire near by. All in linear light. Shared by reference. */
export const smokeLight = {
    sunWay: { value: new Float32Array([-.7, .55, -.45]) }, sunTone: { value: new Float32Array([1.05, .92, .74]) }, skyTone: { value: new Float32Array([.34, .39, .46]) },
    /** Place of the fire in the scene and its strength. */
    blaze: { value: new Float32Array(4) },
};

/** Shading of one puff. Needs `vEye`, the place seen from the lens, and `vTurn`, the cosine and sine it was turned by. */
export const PUFF = /* glsl */ `
    uniform sampler2D puffs;
    uniform vec3 sunWay, sunTone, skyTone;
    uniform vec4 blaze;
    vec3 puffLight(vec4 lump, vec3 eye, vec2 turn, float thin) {
        vec2 lean = lump.rg * 2. - 1.;
        lean = vec2(lean.x * turn.x - lean.y * turn.y, lean.x * turn.y + lean.y * turn.x);
        vec3 n = normalize(vec3(lean, .62)), sun = (viewMatrix * vec4(sunWay, 0.)).xyz, up = vec3(viewMatrix[1][0], viewMatrix[1][1], viewMatrix[1][2]);
        float lit = clamp(dot(n, sun) * .62 + .38, 0., 1.);
        // the thick parts shade themselves; the thin rim lets the sun through when it stands behind
        float behind = pow(max(dot(normalize(eye), sun), 0.), 5.);
        vec3 light = sunTone * (lit * lit * mix(1., .72, lump.b) + behind * (1.1 - lump.a * .8) + thin * .16) + skyTone * (.5 + .62 * (dot(n, up) * .5 + .5));
        vec3 way = (viewMatrix * vec4(blaze.xyz, 1.)).xyz - eye;
        float near = dot(way, way);
        light += vec3(1., .5, .17) * blaze.w * (.45 + .55 * max(dot(n, way / sqrt(near + .01)), 0.)) / (1. + near * .011);
        return light;
    }
`;
/** Corner of one of the four puffs on the sheet. */
export const PUFF_AT = /* glsl */ `vec2 puffAt(vec2 at, float seed) { float n = floor(fract(seed * 7.31) * 4.); return (clamp(at, .004, .996) + vec2(mod(n, 2.), floor(n * .5))) * .5; }`;
