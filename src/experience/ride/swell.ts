/* A grey sea with a following swell. The boats and the water on the screen read the same waves, here in numbers and there in GLSL. */
import { smooth } from './track';

/** Way it runs (x, z), waves in a metre times 2π, height in metres, phase. */
export const WAVES = [[.17, .985, .185, .82, 0], [-.42, .907, .33, .43, 1.7], [.66, .751, .57, .2, 3.9], [-.13, .99, 1.02, .085, 5.2]] as const;
const PACE = .86;

/** 1 on the open sea, less where the ground comes up. */
export const depth = (z: number, shore: number) => 1 - smooth(z, shore - 210, shore + 4) * .8;

export function swell(x: number, z: number, t: number, shore: number) {
    let sum = 0;
    for (const [a, b, k, tall, phase] of WAVES) sum += tall * (2 * Math.exp(Math.sin((a * x + b * z) * k - t * Math.sqrt(9.8 * k) * PACE + phase) - 1) - .93);
    return sum * depth(z, shore);
}

const n = (v: number) => v.toFixed(4);
/** The same as GLSL: height in x, slope along x and z in yz. */
export const SWELL = /* glsl */`
    uniform float swellTime, swellShore;
    vec3 swell(vec2 p) {
        vec3 sum = vec3(0.);
        float s, c;
        ${WAVES.map(([a, b, k, tall, phase]) => `c = (${n(a)} * p.x + ${n(b)} * p.y) * ${n(k)} - swellTime * ${n(Math.sqrt(9.8 * k) * PACE)} + ${n(phase)};
        s = 2. * exp(sin(c) - 1.) * ${n(tall)}; sum += vec3(s - ${n(tall * .93)}, vec2(${n(a)}, ${n(b)}) * s * cos(c) * ${n(k)});`).join('\n        ')}
        return sum * (1. - smoothstep(swellShore - 210., swellShore + 4., p.y) * .8);
    }
`;
