/* Open snow: drifts combed by the wind, a crust with fine grain close by, and here and there a crystal that catches the sun. */
import { MeshStandardMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import { detailTexture } from './relief';

const HEAD = /* glsl */ `
    #include <common>
    varying vec3 vSnowAt;
    uniform sampler2D snowMap;
    vec3 snowSlope;
    vec4 snowBroad;
    void readSnow() {
        vec2 p = vSnowAt.xz;
        float far = length(cameraPosition - vSnowAt);
        // long dunes, lower ripples across the wind, and the crust underfoot
        vec4 dune = texture2D(snowMap, p * .0047), wave = texture2D(snowMap, vec2(p.x * .011 + p.y * .006, p.y * .034 - p.x * .02) + .3), crust = texture2D(snowMap, p * .11), grain = texture2D(snowMap, p * .63 + .1);
        snowBroad = texture2D(snowMap, p * .0021 + .6);
        snowSlope = vec3(0.);
        snowSlope.xz = (dune.rg - .5) * .55 + (wave.rg - .5) * .5 * (1. - smoothstep(120., 420., far)) + (crust.rg - .5) * .26 * (1. - smoothstep(30., 110., far)) + (grain.rg - .5) * .22 * (1. - smoothstep(8., 40., far));
    }
`;

export function snowMaterial() {
    const snow = new MeshStandardMaterial({ vertexColors: true, roughness: .82 });
    snow.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
        shader.uniforms.snowMap = { value: detailTexture() };
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSnowAt;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSnowAt = (modelMatrix * vec4(position, 1.)).xyz;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', HEAD)
            .replace('#include <color_fragment>', /* glsl */ `
                #include <color_fragment>
                readSnow();
                // wind-packed crests are whiter, hollows keep the blue of the sky
                float snowPile = clamp((snowBroad.a - .5) * 1.5 + .5, 0., 1.);
                diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.86, .93, 1.02), vec3(.93, .95, .97), .35 + snowPile * .5);
            `)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor - (snowBroad.b - .5) * .3, .5, 1.);')
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal - (viewMatrix * vec4(snowSlope, 0.)).xyz);')
            .replace('#include <opaque_fragment>', /* glsl */ `
                {
                    // crystals: one small mirror in each cell, seen only when it is turned the right way
                    vec2 cell = vSnowAt.xz * 9.; vec2 id = floor(cell);
                    vec3 turned = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)))) * 43758.5453) - .5;
                    float away = length(vViewPosition), spark = step(.93, abs(dot(normalize(turned), normalize(vViewPosition)))) * smoothstep(.42, .1, length(fract(cell) - .5 - turned.xy * .4));
                    outgoingLight += outgoingLight * spark * 5. * (1. - smoothstep(14., 48., away));
                }
                #include <opaque_fragment>
            `);
    };
    snow.customProgramCacheKey = () => 'snow';
    return snow;
}
