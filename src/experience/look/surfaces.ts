/* Every plain-coloured wall, plank and stone gets grain, stains and a soft relief.
   The pattern sits in the object's own space, so it stays put on things that move. */
import { MeshStandardMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import { detailTexture } from './relief';

const VERTEX_HEAD = /* glsl */ `
    varying vec3 vGrainAt;
    varying vec3 vGrainNormal;
    varying float vGrainHeight;
    varying float vGrainFine;
`;

const VERTEX_BODY = /* glsl */ `
    {
        vec3 grainSize = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
        vec3 grainShift = vec3(0.);
        vec4 grainWorld = vec4(transformed, 1.);
        vec3 grainStretch = vec3(1.);
        vGrainFine = 0.;
        #ifdef USE_INSTANCING
            grainSize *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
            grainShift = instanceMatrix[3].xyz * .37;
            grainWorld = instanceMatrix * grainWorld;
            // beams and planks: the grain runs along the wood, and small things are smoother than walls
            float longest = max(grainSize.x, max(grainSize.y, grainSize.z));
            float slim = grainSize.x + grainSize.y + grainSize.z - longest - min(grainSize.x, min(grainSize.y, grainSize.z));
            vGrainFine = 1. - smoothstep(1.1, 2.6, slim);
            vec3 along = vec3(equal(grainSize, vec3(longest)));
            float beam = vGrainFine * smoothstep(1.4, 2.2, longest / max(slim, 1e-3));
            grainStretch = mix(vec3(1.), mix(vec3(2.6), vec3(.16), along), beam);
        #endif
        vGrainAt = position * grainSize * grainStretch + grainShift;
        vGrainNormal = normal / max(grainSize, vec3(1e-4));
        vGrainHeight = (modelMatrix * grainWorld).y;
    }
`;

const FRAGMENT_HEAD = /* glsl */ `
    varying vec3 vGrainAt;
    varying vec3 vGrainNormal;
    varying float vGrainHeight;
    varying float vGrainFine;
    uniform sampler2D grainMap;
    uniform float grainWear;
    uniform mat3 normalMatrix;
    vec4 grainFine;
    vec4 grainBroad;
    vec3 grainSlope;
    void readGrain() {
        vec3 w = abs(normalize(vGrainNormal));
        w = w * w * w * w;
        w /= w.x + w.y + w.z;
        vec4 x = texture2D(grainMap, vGrainAt.zy * GRAIN_SCALE);
        vec4 y = texture2D(grainMap, vGrainAt.xz * GRAIN_SCALE);
        vec4 z = texture2D(grainMap, vGrainAt.xy * GRAIN_SCALE);
        grainFine = x * w.x + y * w.y + z * w.z;
        grainSlope = vec3(0., x.g - .5, x.r - .5) * w.x + vec3(y.r - .5, 0., y.g - .5) * w.y + vec3(z.r - .5, z.g - .5, 0.) * w.z;
        // broad stains run down walls and spread over floors
        vec2 flat2 = mix(vec2(vGrainAt.x + vGrainAt.z, vGrainAt.y * .45), vGrainAt.xz, w.y);
        grainBroad = texture2D(grainMap, flat2 * GRAIN_SCALE * .17 + .37);
    }
`;

const COLOUR = /* glsl */ `
    readGrain();
    diffuseColor.rgb *= 1. + ((grainFine.b - .5) * GRAIN_TONE + (grainBroad.a - .5) * GRAIN_STAIN) * GRAIN_WEAR;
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
    roughnessFactor = clamp(roughnessFactor + (grainBroad.a - .5) * .22 + (grainFine.b - .5) * .16, .04, 1.);
`;

const NORMAL = /* glsl */ `
    #include <normal_fragment_maps>
    normal = normalize(normal + normalMatrix * grainSlope * GRAIN_RELIEF * GRAIN_WEAR * (1. - vGrainFine * .72));
`;

/** Set `userData.grain` to 'none' to keep a material clean, or to 'ground' for open land. */
type Grain = 'none' | 'plain' | 'mapped' | 'ground' | 'metal';

function grainOf(material: MeshStandardMaterial): Grain {
    const asked = material.userData.grain as Grain | undefined;
    if (asked) return asked;
    const glow = material.emissiveIntensity * (material.emissive.r + material.emissive.g + material.emissive.b);
    if (material.userData.finished || material.normalMap || material.alphaMap || material.alphaTest > 0 || (material.transparent && material.opacity < .95) || glow > .5 || material.roughness < .3 && material.metalness < .4) return 'none';
    if (material.metalness > .45) return 'metal';
    return material.map ? 'mapped' : 'plain';
}

const STRENGTH: Record<Exclude<Grain, 'none'>, string> = {
    plain: '#define GRAIN_SCALE .19\n#define GRAIN_TONE .34\n#define GRAIN_STAIN .3\n#define GRAIN_RELIEF 1.1\n#define GRAIN_WEAR grainWear\n#define GRAIN_GROUNDED',
    mapped: '#define GRAIN_SCALE .19\n#define GRAIN_TONE .2\n#define GRAIN_STAIN .24\n#define GRAIN_RELIEF .8\n#define GRAIN_WEAR grainWear\n#define GRAIN_GROUNDED',
    ground: '#define GRAIN_SCALE .115\n#define GRAIN_TONE .5\n#define GRAIN_STAIN .42\n#define GRAIN_RELIEF 1.5\n#define GRAIN_WEAR 1.',
    metal: '#define GRAIN_SCALE .12\n#define GRAIN_TONE .08\n#define GRAIN_STAIN .2\n#define GRAIN_RELIEF .12\n#define GRAIN_WEAR 1.',
};

/** How weathered everything built looks: 1 for old brick and timber, less for clean modern rooms. */
export const wear = { value: 1 };

function weather(this: MeshStandardMaterial, shader: WebGLProgramParametersWithUniforms) {
    const grain = grainOf(this);
    if (grain === 'none') return;
    shader.uniforms.grainMap = { value: detailTexture() };
    shader.uniforms.grainWear = wear;
    shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${VERTEX_HEAD}`)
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
        return this.onBeforeCompile === weather ? `grain-${grainOf(this)}` : this.onBeforeCompile.toString();
    };
}
