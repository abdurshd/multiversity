/* Every plain-coloured wall, plank and stone gets grain, stains and a soft relief.
   The pattern sits in the object's own space, so it stays put on things that move. */
import { MeshStandardMaterial, ShaderChunk, type WebGLProgramParametersWithUniforms } from 'three';
import { detailTexture } from './relief';
import { mapFine } from './pace';
import { detailPhotos, LAYER } from './photo';

const VERTEX_HEAD = /* glsl */ `
    #ifdef GRAIN_JOINED
        attribute vec3 grainAt, grainOut;
    #endif
    varying vec3 vGrainAt;
    varying vec3 vGrainNormal;
    varying vec3 vGrainAlong;
    varying float vGrainHeight;
`;

const VERTEX_BODY = /* glsl */ `
    {
        vec3 grainSize = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
        vec3 grainShift = vec3(0.);
        vec4 grainWorld = vec4(transformed, 1.);
        vGrainAlong = vec3(0.);
        #ifdef USE_INSTANCING
            grainSize *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
            grainShift = instanceMatrix[3].xyz * .37;
            grainWorld = instanceMatrix * grainWorld;
            // the grain of a beam or a plank runs along it
            float longest = max(grainSize.x, max(grainSize.y, grainSize.z));
            vGrainAlong = grainSize.x == longest ? vec3(1., 0., 0.) : grainSize.y == longest ? vec3(0., 1., 0.) : vec3(0., 0., 1.);
        #endif
        #ifdef GRAIN_JOINED
            vGrainAt = grainAt;
            vGrainNormal = grainOut;
        #else
            vGrainAt = position * grainSize + grainShift;
            vGrainNormal = normal / max(grainSize, vec3(1e-4));
        #endif
        vGrainHeight = (modelMatrix * grainWorld).y;
    }
`;

const FRAGMENT_HEAD = /* glsl */ `
    varying vec3 vGrainAt;
    varying vec3 vGrainNormal;
    varying vec3 vGrainAlong;
    varying float vGrainHeight;
    uniform sampler2D grainMap;
    uniform highp sampler2DArray grainPhotos;
    uniform vec2 grainFine;
    uniform float grainWear;
    uniform float grainDepth;
    uniform mat3 normalMatrix;
    float grainTone;
    vec4 grainBroad;
    vec3 grainSlope;
    float grainWood;
    /** Browns between brick red and straw are timber. */
    float isWood(vec3 linear) {
        vec3 c = sqrt(max(linear, vec3(0.)));
        float span = c.r - c.b, hue = (c.g - c.b) / max(span, 1e-3);
        return step(c.b, c.g) * step(.27, hue) * step(hue, .72) * step(.26, span / max(c.r, 1e-3)) * step(c.r, .84);
    }
    vec3 grainPhoto(vec2 at, float turned, float layer) {
        vec3 seen = texture(grainPhotos, vec3((turned > .5 ? at.yx : at) * (layer == 1. ? .27 : GRAIN_SCALE), layer), grainFine.x).xyz - .5;
        return turned > .5 ? seen.yxz : seen;
    }
    void readGrain(vec3 paint) {
        vec3 w = abs(normalize(vGrainNormal));
        // broad stains run down walls and spread over floors
        vec2 flat2 = mix(vec2(vGrainAt.x + vGrainAt.z, vGrainAt.y * .45), vGrainAt.xz, w.y * w.y);
        grainBroad = texture2D(grainMap, flat2 * .0323 + .37);
        grainTone = 0.;
        grainSlope = vec3(0.);
        grainWood = 0.;
        #ifndef GRAIN_IN_PHOTO
            w = w * w * w * w;
            w /= w.x + w.y + w.z;
            #ifdef GRAIN_TIMBER
                grainWood = isWood(paint);
            #endif
            float layer = grainWood > .5 ? 1. : GRAIN_LAYER;
            vec3 along = dot(vGrainAlong, vGrainAlong) > .5 ? vGrainAlong : w.y > .5 ? vec3(1., 0., 0.) : vec3(0., 1., 0.);
            along *= grainWood;
            vec3 x = grainPhoto(vGrainAt.zy, along.y, layer);
            vec3 y = grainPhoto(vGrainAt.xz, along.z, layer);
            vec3 z = grainPhoto(vGrainAt.xy, along.y, layer);
            grainTone = x.z * w.x + y.z * w.y + z.z * w.z;
            grainSlope = vec3(0., x.y, x.x) * w.x + vec3(y.x, 0., y.y) * w.y + vec3(z.x, z.y, 0.) * w.z;
        #endif
    }
`;

const COLOUR = /* glsl */ `
    readGrain(diffuseColor.rgb);
    diffuseColor.rgb *= 1. + (grainTone * mix(GRAIN_TONE, 2.3, grainWood) + (grainBroad.a - .5) * GRAIN_STAIN) * GRAIN_WEAR;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, .99, .9), clamp((grainBroad.b - .45) * 1.6, 0., 1.) * GRAIN_STAIN * GRAIN_WEAR);
    #ifdef GRAIN_GROUNDED
    {
        // dust and damp gather where a wall meets the ground
        float standing = 1. - abs(normalize(vGrainNormal).y);
        float low = 1. - smoothstep(-.1, 2.2 + grainBroad.a * 1.6, vGrainHeight);
        diffuseColor.rgb *= 1. - standing * low * .3 * GRAIN_WEAR;
    }
    #endif
`;

const ROUGH = /* glsl */ `
    #include <roughnessmap_fragment>
    roughnessFactor = clamp(roughnessFactor + (grainBroad.a - .5) * .22 + grainTone * .3, .04, 1.);
`;

const NORMAL = /* glsl */ `
    #include <normal_fragment_maps>
    #ifdef GRAIN_IN_PHOTO
    {
        // the photo carries its height in the alpha channel
        float at = texture2D(map, vMapUv, grainFine.x).a;
        vec2 rise = vec2(texture2D(map, vMapUv + dFdx(vMapUv), grainFine.x).a - at, texture2D(map, vMapUv + dFdy(vMapUv), grainFine.x).a - at) * grainDepth;
        vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx);
        float det = dot(dx, r1);
        // seen edge on, the slope has no meaning and would spread as a black stain
        vec3 tilted = abs(det) * normal - sign(det) * (rise.x * r1 + rise.y * r2);
        if (dot(tilted, tilted) > 1e-16) normal = normalize(tilted);
    }
    #else
        normal = normalize(normal + normalMatrix * grainSlope * mix(GRAIN_RELIEF, .55, grainWood) * GRAIN_WEAR);
    #endif
`;

/** One pixel without a value would spread through the glow and blacken the whole picture. */
const VALUED = 'if (!(dot(outgoingLight, outgoingLight) < 4e9)) outgoingLight = vec3(.05);\n';
if (!ShaderChunk.opaque_fragment.startsWith(VALUED)) ShaderChunk.opaque_fragment = VALUED + ShaderChunk.opaque_fragment;

/** Set `userData.grain` to 'none' to keep a material clean, or to 'ground' for open land. */
type Grain = 'none' | 'plain' | 'mapped' | 'photo' | 'ground' | 'metal';

function grainOf(material: MeshStandardMaterial): Grain {
    const asked = material.userData.grain as Grain | undefined;
    if (asked === 'none') return asked;
    if (material.map?.userData.relief) return 'photo';
    if (asked) return asked;
    const glow = material.emissiveIntensity * (material.emissive.r + material.emissive.g + material.emissive.b);
    if (material.userData.finished || material.normalMap || material.alphaMap || material.alphaTest > 0 || (material.transparent && material.opacity < .95) || glow > .5 || material.roughness < .3 && material.metalness < .4) return 'none';
    if (material.metalness > .45) return 'metal';
    return material.map ? 'mapped' : 'plain';
}

const decimal = (n: number) => Number.isInteger(n) ? `${n}.` : String(n);
const define = (layer: number, scale: number, tone: number, stain: number, relief: number, wear: string) =>
    Object.entries({ LAYER: decimal(layer), SCALE: decimal(scale), TONE: decimal(tone), STAIN: decimal(stain), RELIEF: decimal(relief), WEAR: wear }).map(([name, value]) => `#define GRAIN_${name} ${value}\n`).join('');

const STRENGTH: Record<Exclude<Grain, 'none'>, string> = {
    plain: define(LAYER.plaster, .21, .5, .3, .62, 'grainWear') + '#define GRAIN_GROUNDED\n#define GRAIN_TIMBER\n',
    mapped: define(LAYER.plaster, .21, .3, .24, .4, 'grainWear') + '#define GRAIN_GROUNDED\n',
    photo: define(LAYER.plaster, .21, 0, .3, 0, '1.') + '#define GRAIN_IN_PHOTO\n',
    ground: define(LAYER.stone, .13, .8, .42, 1.1, '1.') + '#define SOAK_SOIL\n',
    metal: define(LAYER.plaster, .12, .1, .2, .1, '1.'),
};

/** How weathered everything built looks: 1 for old brick and timber, less for clean modern rooms. */
export const wear = { value: 1 };

function weather(this: MeshStandardMaterial, shader: WebGLProgramParametersWithUniforms) {
    const grain = grainOf(this);
    if (grain === 'none') return;
    shader.uniforms.grainMap = { value: detailTexture() };
    shader.uniforms.grainFine = { value: mapFine };
    shader.uniforms.grainWear = wear;
    shader.uniforms.grainPhotos = detailPhotos;
    shader.uniforms.grainDepth = { value: Number(this.map?.userData.relief ?? 0) };
    shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${this.userData.joined ? '#define GRAIN_JOINED\n' : ''}${VERTEX_HEAD}`)
        .replace('#include <project_vertex>', `#include <project_vertex>\n${VERTEX_BODY}`);
    shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${STRENGTH[grain]}\n${FRAGMENT_HEAD}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n${COLOUR}`)
        .replace('#include <roughnessmap_fragment>', ROUGH)
        .replace('#include <normal_fragment_maps>', NORMAL);
}

/** Applies to every standard material that has no shader code of its own. */
export function installSurfaces() {
    const proto = MeshStandardMaterial.prototype;
    if (proto.onBeforeCompile === weather) return;
    proto.onBeforeCompile = weather;
    proto.customProgramCacheKey = function (this: MeshStandardMaterial) {
        return this.onBeforeCompile === weather ? `grain-${grainOf(this)}${this.userData.joined ? '-joined' : ''}` : this.onBeforeCompile.toString();
    };
}
