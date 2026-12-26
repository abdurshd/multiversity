/* Cloth in the wind: flags, banners and sheets. The shape is bent on the graphics card, so any number of them costs the script nothing. */
import { DoubleSide, MeshStandardMaterial, PlaneGeometry, type Texture, type WebGLProgramParametersWithUniforms } from 'three';
import { breeze, GUST, wind } from './gust';

/** A sheet held along its left edge. `u` runs from the pole to the free end. */
const FLAG = /* glsl */ `
    vec3 flagAt(vec2 p, float g) {
        float u = clamp(p.x / flagSize.x, 0., 1.), t = wind * (2.2 + g * 5.) + flagSeed * 7., slack = 1. - smoothstep(.12, .95, g);
        // the less it blows the lower the free end hangs, and the deeper the folds that run down from the upper corner
        float fall = slack * 1.22, x = p.x * cos(fall) * (1. - .12 * slack), y = p.y * (1. - .1 * slack * u) - p.x * sin(fall) * (.55 + .45 * u);
        float k = 6.6 / flagSize.x, roll = sin(p.x * k - t + p.y * k * .35) * (.5 + .5 * u) + sin(p.x * k * 2.3 - t * 1.7 + p.y * k * .9) * .28;
        float fold = sin(p.x * k * 2.1 + p.y * k * .8 + flagSeed * 9.) * slack;
        return vec3(x, y, (roll * mix(.035, .085, min(g, 1.)) + fold * .07) * flagSize.x * smoothstep(0., .34, u));
    }
`;

function fly(shader: WebGLProgramParametersWithUniforms, size: [number, number], seed: number) {
    Object.assign(shader.uniforms, { wind, breeze, flagSize: { value: size }, flagSeed: { value: seed } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nuniform vec2 flagSize; uniform float flagSeed;\n${GUST}\n${FLAG}`)
        .replace('#include <beginnormal_vertex>', /* glsl */ `
            float flagGust = gustAt(modelMatrix[3].xz);
            vec3 flagNow = flagAt(position.xy, flagGust), flagRight = flagAt(position.xy + vec2(.02 * flagSize.x, 0.), flagGust) - flagNow, flagUp = flagAt(position.xy + vec2(0., .02 * flagSize.x), flagGust) - flagNow;
            vec3 objectNormal = normalize(cross(flagRight, flagUp));`)
        .replace('#include <begin_vertex>', 'vec3 transformed = flagNow;');
}

/** The sheet of a flag: hoist at x = 0, middle at y = 0. */
export const flagSheet = (long: number, tall: number) => new PlaneGeometry(long, tall, 22, 6).translate(long / 2, 0, 0);

export function flagCloth(map: Texture, long: number, tall: number, seed: number, roughness = .85) {
    const cloth = new MeshStandardMaterial({ map, roughness, side: DoubleSide });
    cloth.userData.grain = 'none';
    cloth.onBeforeCompile = shader => fly(shader, [long, tall], seed - Math.floor(seed));
    cloth.customProgramCacheKey = () => 'flag';
    return cloth;
}

/** Turn of a flag round its pole, so that it streams with the wind. */
export const downwind = () => -Math.atan2(breeze.value[1], breeze.value[0]);
