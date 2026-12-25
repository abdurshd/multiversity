/* What feet, hooves, tracks and shells do to standing grass: a small map of trodden ground that the grass reads, and the rings that
   a burst sends through it. Nothing happens where no battle is fought. */
import { DataTexture, LinearFilter, RGFormat, UnsignedByteType, Vector4 } from 'three';

const CELLS = 220, HALF = 110;
/** Trodden in red, burnt in green. */
const map = new Uint8Array(CELLS * CELLS * 2);
const sheet = new DataTexture(map, CELLS, CELLS, RGFormat, UnsignedByteType);
sheet.minFilter = sheet.magFilter = LinearFilter;
sheet.needsUpdate = true;
/** Place, moment and strength of the last three bursts. */
const rings = [new Vector4(0, 0, -99, 0), new Vector4(0, 0, -99, 0), new Vector4(0, 0, -99, 0)];
let next = 0, dirty = false, wait = 0;

export const tread = { treadMap: { value: sheet }, treadRings: { value: rings }, treadNow: { value: 0 } };

function press(x: number, z: number, radius: number, much: number, channel: 0 | 1) {
    const u = x + HALF, v = z + HALF;
    for (let j = Math.max(0, Math.floor(v - radius)); j <= Math.min(CELLS - 1, Math.ceil(v + radius)); j++) for (let i = Math.max(0, Math.floor(u - radius)); i <= Math.min(CELLS - 1, Math.ceil(u + radius)); i++) {
        const far = Math.hypot(i + .5 - u, j + .5 - v) / radius;
        if (far >= 1) continue;
        const k = (j * CELLS + i) * 2 + channel;
        map[k] = Math.min(255, map[k] + 255 * much * Math.min(1, (1 - far) * 2));
    }
    dirty = true;
}
/** Treads down a round patch; `much` is 0 to 1 and adds up. */
export const flatten = (x: number, z: number, radius: number, much: number) => press(x, z, radius, much, 0);
/** Burns a round patch black. */
export const char = (x: number, z: number, radius: number, much: number) => press(x, z, radius, much, 1);

export function shock(x: number, z: number, now: number, strength: number) {
    rings[next++ % rings.length].set(x, z, now, strength);
}

/** Once a frame: the clock of the battle, and new tracks a few times a second. */
export function treadOn(now: number, dt: number) {
    tread.treadNow.value = now;
    wait -= dt;
    if (!dirty || wait > 0) return;
    wait = .25;
    dirty = false;
    sheet.needsUpdate = true;
}

export function growBack() {
    map.fill(0);
    for (const ring of rings) ring.set(0, 0, -99, 0);
    sheet.needsUpdate = true;
}

/** For the vertex shader of the grass. */
export const TREAD = /* glsl */ `
    uniform sampler2D treadMap; uniform vec4 treadRings[3]; uniform float treadNow;
    float trodden(vec2 spot) { vec2 at = spot / ${(HALF * 2).toFixed(1)} + .5; return at.x < 0. || at.y < 0. || at.x > 1. || at.y > 1. ? 0. : textureLod(treadMap, at, 0.).r; }
    /** How hard the blast presses here, and which way. */
    vec3 blast(vec2 spot) {
        vec3 sum = vec3(0.);
        for (int i = 0; i < 3; i++) {
            vec4 ring = treadRings[i];
            float age = treadNow - ring.z;
            if (age < 0. || age > 1.6) continue;
            vec2 off = spot - ring.xy;
            float far = length(off), front = (far - 3. - age * 34.) / (2.2 + age * 5.), push = ring.w * exp(-front * front) * exp(-age * 2.1);
            sum += vec3(off / max(far, .1), 1.) * push;
        }
        return sum;
    }
`;
