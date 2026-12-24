/* eslint-disable react-refresh/only-export-components */
/* Open water. The sky's own light is what it mirrors, so the sea always matches the weather. */
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, MeshStandardMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import { Mirror } from './Mirror';
import { mirror } from './reflection';
import { detailTexture } from './relief';
import { useTier } from './tier';

const WAVES = /* glsl */ `
    uniform float seaTime;
    uniform float seaSwell;
    varying vec3 vSea;
    const mat2 SEA_TURN = mat2(.782, .623, -.623, .782);
    /** Height in x, slope along world x and z in yz. Short waves vanish where a pixel spans them. */
    vec3 seaWaves(vec2 p, float blur) {
        vec3 sum = vec3(0.);
        vec2 way = vec2(.86, .51);
        float k = .13, tall = .62;
        for (int i = 0; i < 7; i++) {
            float phase = dot(way, p) * k + seaTime * sqrt(9.8 * k) * .62 + float(i) * 1.9;
            float keep = 1. - smoothstep(.7, 2.4, k * blur);
            // sharper at the top than in the trough
            float s = exp(sin(phase) - 1.);
            sum += vec3(s * tall, way * (s * cos(phase) * tall * k)) * keep;
            p += way * s * cos(phase) * tall * .8;
            way = SEA_TURN * way;
            k *= 1.62;
            tall *= .6;
        }
        return sum;
    }
`;

const NORMAL = /* glsl */ `
    float seaFar = length(cameraPosition - vSea);
    float seaBlur = length(fwidth(vSea.xz));
    vec3 seaWave = seaWaves(vSea.xz, seaBlur) * vec3(1., vec2(seaSwell));
    vec2 seaDrift = vec2(seaTime * .021, seaTime * .013);
    vec4 seaChop = texture2D(seaDetail, vSea.xz * .017 + seaDrift), seaRipple = texture2D(seaDetail, vSea.zx * .071 - seaDrift * 1.7);
    vec2 seaSlope = seaWave.yz * 1.25 + (seaChop.rg - .5) * .5 * seaSwell + (seaRipple.rg - .5) * .34;
    seaSlope *= mix(1., .42, smoothstep(60., 700., seaFar));
    normal = normalize((viewMatrix * vec4(normalize(vec3(-seaSlope.x, 1., -seaSlope.y)), 0.)).xyz);
`;

/* On strong machines the water shows what stands over it, not only the sky. */
const SHOWN = /* glsl */ `
    #ifdef SEA_MIRROR
        if (seaMirrorMode > .5) {
            vec3 seaEye = normalize(cameraPosition - vSea);
            vec4 seaSpot = seaMirrorMatrix * vec4(vSea.x, seaLevel, vSea.z, 1.);
            vec2 seaAt = seaSpot.xy / seaSpot.w - seaSlope * vec2(.11, .2) * (1. - smoothstep(40., 500., seaAway) * .8);
            vec3 seaShown = textureLod(seaMirrorMap, clamp(seaAt, .002, .998), smoothstep(20., 400., seaAway) * 1.5).rgb;
            float seaGraze = pow(1. - max(dot(seaEye, normalize(vec3(-seaSlope.x, 1.6, -seaSlope.y))), 0.), 4.);
            outgoingLight = mix(outgoingLight, seaShown, clamp((.05 + seaGraze * .9) * (1. - seaFoam), 0., .92));
        }
    #endif
    #include <opaque_fragment>
`;

const COLOUR = /* glsl */ `
    float seaAway = length(cameraPosition - vSea);
    vec3 seaTop = seaWaves(vSea.xz, length(fwidth(vSea.xz)));
    vec4 seaPatch = texture2D(seaDetail, vSea.xz * .0043 + seaTime * .0012);
    // light passes through the thin top of a wave
    diffuseColor.rgb *= .5 + seaPatch.a * .32 + seaTop.x * .3;
    diffuseColor.rgb += vec3(.0, .055, .052) * smoothstep(.5, 1.2, seaTop.x) * seaSwell;
    float seaSpeckle = texture2D(seaDetail, vSea.xz * .19 + vec2(seaTime * .03, 0.)).b * .7 + texture2D(seaDetail, vSea.zx * .053).b * .6;
    float seaFoam = smoothstep(1.02, 1.5, seaTop.x * .78 + seaSpeckle * .5 + (seaSwell - 1.) * .34) * smoothstep(.42, .62, seaPatch.a + (seaSwell - .9) * .3) * (1. - smoothstep(240., 900., seaAway));
    #ifdef SEA_SHORE
        float seaBank = 76. + 4. * sin(vSea.x * .035) + 2. * sin(vSea.x * .087);
        float seaIn = vSea.z - seaBank - 1.6 * sin(seaTime * .7 + vSea.x * .022) - .8 * sin(seaTime * 1.1 + vSea.x * .13);
        if (seaIn < 0.) discard;
        float shallow = 1. - smoothstep(2., 58., seaIn);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.19, .36, .33), shallow * .72);
        // rollers come in one behind the other and break over the last forty metres
        float roller = sin(seaIn * .26 + seaTime * .95 + sin(vSea.x * .05) * 1.3 + seaSpeckle * .8);
        float broken = smoothstep(.55, .98, roller + (seaSpeckle - .65) * .5) * (1. - smoothstep(10., 62., seaIn));
        float wash = 1. - smoothstep(.2, 7. + 4. * sin(vSea.x * .11 + seaTime * .3), seaIn);
        seaFoam = max(seaFoam, max(broken * .95, wash * smoothstep(.42, .72, seaSpeckle + wash * .3)));
    #endif
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .86, .87), clamp(seaFoam, 0., .93));
`;

interface Water {
    color: string;
    shore?: boolean;
    /** A gale, or sheltered water in a harbour or river. */
    rough?: boolean;
    calm?: boolean;
}

/** Water for any surface. Only a wide sheet heaves; a river's own shape is left alone. */
export function useWater({ color, shore = false, rough = false, calm = false }: Water, heave = false, level?: number) {
    const [material, time] = useMemo(() => {
        const clock = { value: 0 };
        const water = new MeshStandardMaterial({ color: new Color(color), roughness: .12, metalness: 0, envMapIntensity: level === undefined ? 1.15 : .7 });
        water.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
            shader.uniforms.seaTime = clock;
            shader.uniforms.seaSwell = { value: rough ? 1.7 : calm ? .3 : .85 };
            Object.assign(shader.uniforms, { seaMirrorMap: mirror.map, seaMirrorMatrix: mirror.matrix, seaMirrorMode: mirror.mode, seaLevel: { value: level ?? 0 } });
            shader.uniforms.seaDetail = { value: detailTexture() };
            shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${WAVES}`)
                .replace('#include <begin_vertex>', `#include <begin_vertex>
                    vSea = (modelMatrix * vec4(position, 1.)).xyz;
                    ${heave ? 'transformed.z += seaWaves(vSea.xz, 7.).x * seaSwell * 1.5;' : ''}`);
            shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${shore ? '#define SEA_SHORE' : ''}\n${level === undefined ? '' : '#define SEA_MIRROR'}\nuniform sampler2D seaDetail, seaMirrorMap;\nuniform mat4 seaMirrorMatrix;\nuniform float seaMirrorMode, seaLevel;\n${WAVES}`)
                .replace('#include <color_fragment>', `#include <color_fragment>\n#ifdef SEA_MIRROR\nif (seaMirrorMode > 1.5) discard;\n#endif\n${COLOUR}`)
                .replace('#include <opaque_fragment>', SHOWN)
                .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor + smoothstep(40., 900., seaAway) * .26, .9, clamp(seaFoam, 0., 1.));')
                .replace('#include <normal_fragment_maps>', NORMAL);
        };
        water.customProgramCacheKey = () => `sea-${shore}-${heave}-${level !== undefined}`;
        return [water, clock];
    }, [color, shore, rough, calm, heave, level]);
    useEffect(() => () => material.dispose(), [material]);
    useFrame(({ clock }) => { time.value = clock.elapsedTime; });
    return material;
}

export function Sea({ x = 0, y, z, size, depth = size, ...water }: Water & { x?: number; y: number; z: number; size: number; depth?: number }) {
    const mirrors = useTier(s => s.tier) === 'ultra';
    const material = useWater(water, true, mirrors ? y : undefined);
    return <>
        {mirrors && <Mirror y={y} />}
        <mesh position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} material={material} receiveShadow>
            <planeGeometry args={[size, depth, 150, 150]} />
        </mesh>
    </>;
}
