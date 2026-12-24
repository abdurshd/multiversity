/* Brick and cut stone drawn by the graphics card, so courses stay sharp close up and melt into an even wall far away. */
import { Color, MeshStandardMaterial } from 'three';
import { detailPhotos } from '../look/photo';

export interface Courses {
    /** Colour of the wall. Leave out for a model that carries colours in its vertices. */
    colour?: string;
    mortar?: string;
    /** Height of one course in scene units, joint included. */
    course?: number;
    /** Length of a full block as a multiple of its height. */
    long?: number;
    /** Turn about of long and short blocks in each course, as in Georgian brickwork. */
    flemish?: boolean;
    /** How much single blocks differ from each other. */
    vary?: number;
    roughness?: number;
    /** Width of a joint as a share of the course. */
    joint?: number;
}

export function brickwork({ colour, mortar = '#b7a78f', course = .19, long = 3, flemish = true, vary = 1, roughness = .92, joint = .09 }: Courses = {}) {
    const material = new MeshStandardMaterial({ color: colour ?? '#ffffff', vertexColors: !colour, roughness });
    material.userData.grain = 'none';
    const size = { value: [course, long, flemish ? 1 : 0, vary] }, tint = { value: new Color(mortar) }, gap = { value: joint };
    material.onBeforeCompile = shader => {
        shader.uniforms.wallSize = size;
        shader.uniforms.wallJoint = tint;
        shader.uniforms.wallGap = gap;
        shader.uniforms.wallPhotos = detailPhotos;
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWallAt; varying vec3 vWallN;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWallAt = position; vWallN = normal;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
            uniform vec4 wallSize; uniform vec3 wallJoint; uniform float wallGap; uniform highp sampler2DArray wallPhotos;
            varying vec3 vWallAt; varying vec3 vWallN;
            vec2 wallSlope; float wallNear;
            float wallHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
            float wallNoise(vec2 p) {
                vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
                return mix(mix(wallHash(i), wallHash(i + vec2(1., 0.)), f.x), mix(wallHash(i + vec2(0., 1.)), wallHash(i + 1.), f.x), f.y);
            }`)
            .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
            {
                vec3 side = abs(vWallN);
                vec2 at = side.y > .7 ? vWallAt.xz : side.x > side.z ? vWallAt.zy : vWallAt.xy;
                float tall = wallSize.x, full = tall * wallSize.y;
                float row = floor(at.y / tall), v = fract(at.y / tall), id, u, wide;
                if (wallSize.z > .5) {
                    // a long and a short block share one step; every other course is shifted by half of it
                    float span = full * 1.5, p = (at.x + mod(row, 2.) * span * .5) / span, cell = floor(p), f = fract(p);
                    bool header = f > .6667;
                    id = cell * 2. + (header ? 1. : 0.); wide = header ? span / 3. : span * .6667; u = header ? (f - .6667) * 3. : f * 1.5;
                } else {
                    float p = at.x / full + mod(row, 2.) * .5;
                    id = floor(p); u = fract(p); wide = full;
                }
                float blur = fwidth(at.y) / tall + fwidth(at.x) / tall * .6;
                wallNear = 1. - smoothstep(.25, 1.1, blur);
                vec2 gap = min(vec2(u, v), 1. - vec2(u, v)) * vec2(wide, tall);
                float edge = min(gap.x, gap.y) / tall, line = smoothstep(wallGap * .5, wallGap * 1.1 + blur * .5, edge);
                float a = wallHash(vec2(id, row) + 3.1), b = wallHash(vec2(id, row) + 17.7);
                float grit = (texture(wallPhotos, vec3(at * .33, 2.)).z - .5) * 1.5, stain = wallNoise(at * .22 / tall * .4) * .6 + wallNoise(at * .07 / tall * .4) * .4;
                vec3 face = diffuseColor.rgb * (1. + ((a - .5) * .5 * wallSize.w + (b > .9 ? -.26 : 0.) * wallSize.w + grit * .3) * mix(.25, 1., wallNear));
                face.r *= 1. + (b - .5) * .12 * wallSize.w * wallNear;
                vec3 seam = wallJoint * (.86 + grit * .3);
                diffuseColor.rgb = mix(mix(face, seam, wallGap * 1.8), mix(seam, face, line), wallNear);
                diffuseColor.rgb *= .8 + stain * .36;
                // rain and soil darken the foot of a wall
                diffuseColor.rgb *= mix(.72, 1., smoothstep(0., tall * 9., at.y + wallNoise(vec2(at.x * .6 / tall * .3, 1.)) * tall * 3.));
                float rise = smoothstep(0., wallGap * 1.7, edge) * min(1., wallGap * 9.) + grit * .5;
                wallSlope = vec2(dFdx(rise), dFdy(rise)) * wallNear;
            }`)
            .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
            {
                vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
                vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
                float det = dot(dx, r1);
                vec3 slope = sign(det) * (wallSlope.x * r1 + wallSlope.y * r2) * wallSize.x * .16;
                normal = normalize(abs(det) * normal - slope);
            }`);
    };
    material.customProgramCacheKey = () => 'brickwork';
    return material;
}
