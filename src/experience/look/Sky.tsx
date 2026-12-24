/* One sky for the whole scene. It is painted once into a cube, then used as the backdrop
   and as the light that every surface reflects, so the ground and the clouds agree. */
import { useEffect, useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import {
    BackSide, BoxGeometry, Color, CubeCamera, HalfFloatType, LinearMipmapLinearFilter, Mesh, PMREMGenerator, Scene, ShaderMaterial, Vector3, WebGLCubeRenderTarget, NoToneMapping,
} from 'three';

export interface SkyLook {
    top: string;
    horizon: string;
    ground: string;
    sun: string;
    sunAt: readonly [number, number, number];
    /** 0 is a clear sky, 1 is closed cloud. */
    cover: number;
    /** Apparent radius of the sun or moon, in degrees. */
    disc?: number;
    night?: boolean;
}

const FRAGMENT = /* glsl */ `
    uniform vec3 zenith;
    uniform vec3 horizon;
    uniform vec3 ground;
    uniform vec3 sunColour;
    uniform vec3 sun;
    uniform float cover;
    uniform float disc;
    uniform float night;
    varying vec3 vRay;

    float hash(vec3 p) {
        p = fract(p * .3183099 + .1);
        p *= 17.;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }
    float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
    }
    float billow(vec3 p, int octaves) {
        float sum = 0., weight = .5;
        for (int i = 0; i < octaves; i++) {
            sum += noise(p) * weight;
            p = p * 2.03 + vec3(1.7, 9.2, 4.1);
            weight *= .5;
        }
        return sum;
    }
    /** The cloud layer lies between heights 1 and 1.5. */
    float density(vec3 p, int octaves) {
        float shelf = smoothstep(1., 1.09, p.y) * (1. - smoothstep(1.16, 1.5, p.y));
        if (shelf < .01) return 0.;
        float least = noise(p * .42 + 4.) * .34 - .17 - mix(.72, .36, cover);
        // the first octave alone already rules out most of a clear sky
        float body = noise(p * vec3(1.25, 1.7, 1.25)) * .5;
        if (body + .5 + least < 0.) return 0.;
        return clamp((billow(p * vec3(1.25, 1.7, 1.25), octaves) + least) * 5.5, 0., 1.) * shelf;
    }

    void main() {
        vec3 ray = normalize(vRay);
        float up = max(ray.y, 0.);
        float facing = max(dot(ray, sun), 0.);
        // thin air overhead, thick air along the horizon
        float air = pow(1. - up, 3.4);
        vec3 colour = mix(zenith, horizon, clamp(air * 1.02, 0., 1.));
        colour = mix(colour, horizon * 1.06, exp(-up * 16.) * .7);
        vec3 glow = sunColour * (pow(facing, 6.) * .16 + pow(facing, 42.) * .3 + pow(facing, 700.) * .9) * mix(1., .35, night);
        colour += glow * (1. - cover * .55);

        if (night > .5 && ray.y > 0.) {
            vec3 cell = floor(ray * 210.);
            float star = step(.9965, hash(cell)) * smoothstep(.62, .1, length(fract(ray * 210.) - .5));
            colour += star * (.35 + hash(cell + 7.) * .9) * smoothstep(.02, .3, ray.y);
        }
        float edge = cos(radians(disc));
        float face = smoothstep(edge - .00012 - (1. - edge) * .06, edge + .00006, dot(ray, sun));
        colour += sunColour * face * mix(9., 1.7, night);

        if (cover > .01 && ray.y > .015) {
            float near = 1. / ray.y, far = 1.5 / ray.y;
            float reach = (far - near) / float(STEPS);
            float through = 1.;
            vec3 light = vec3(0.);
            float at = near + reach * hash(ray * 913.);
            vec3 shade = mix(zenith, horizon, .55) * mix(.86, .5, cover) + ground * .06;
            for (int i = 0; i < STEPS; i++) {
                vec3 p = ray * at;
                p.xz += vec2(3.1, 7.7);
                float d = density(p, OCTAVES);
                if (d > .01) {
                    float towards = density(p + sun * .08, 3) * 1.2 + density(p + sun * .24, 2) * 1.2;
                    float lit = exp(-towards * 1.35);
                    float rim = pow(facing, 9.) * .9;
                    vec3 cloud = shade + sunColour * (lit * (.62 + rim) + .06) * mix(1., .3, night);
                    float take = 1. - exp(-d * reach * mix(9., 13., cover));
                    light += through * take * cloud;
                    through *= 1. - take;
                    if (through < .02) break;
                }
                at += reach;
            }
            // far clouds sink into the haze
            float haze = smoothstep(.02, .2, ray.y);
            colour = mix(colour, colour * through + light, haze);
        }
        vec3 land = mix(ground * .55, horizon * .75, exp(ray.y * 14.));
        colour = ray.y < 0. ? mix(land, colour, exp(ray.y * 90.)) : colour;
        gl_FragColor = vec4(max(colour, vec3(0.)), 1.);
    }
`;

export function Sky({ look, light = 1, fine = true }: { look: SkyLook; light?: number; fine?: boolean }) {
    const gl = useThree(s => s.gl);
    const scene = useThree(s => s.scene);
    const invalidate = useThree(s => s.invalidate);
    const { top, horizon, ground, sun, cover, disc = 1.3, night = false } = look;
    const [x, y, z] = look.sunAt;

    useLayoutEffect(() => {
        const target = new WebGLCubeRenderTarget(fine ? 1024 : 512, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
        const material = new ShaderMaterial({
            side: BackSide, depthWrite: false, depthTest: false, toneMapped: false, fog: false,
            defines: { STEPS: fine ? 18 : 9, OCTAVES: fine ? 5 : 4 },
            uniforms: {
                zenith: { value: new Color(top) }, horizon: { value: new Color(horizon) }, ground: { value: new Color(ground) },
                sunColour: { value: new Color(sun) }, sun: { value: new Vector3(x, y, z).normalize() },
                cover: { value: cover }, disc: { value: disc }, night: { value: night ? 1 : 0 },
            },
            vertexShader: 'varying vec3 vRay; void main() { vRay = (modelMatrix * vec4(position, 0.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
            fragmentShader: FRAGMENT,
        });
        const dome = new Mesh(new BoxGeometry(10, 10, 10), material);
        const stage = new Scene();
        stage.add(dome);
        const before = gl.toneMapping, auto = gl.autoClear;
        gl.toneMapping = NoToneMapping;
        gl.autoClear = true;
        new CubeCamera(.1, 20, target).update(gl, stage);
        const maker = new PMREMGenerator(gl);
        const glow = maker.fromCubemap(target.texture);
        maker.dispose();
        gl.toneMapping = before;
        gl.autoClear = auto;
        dome.geometry.dispose();
        material.dispose();
        const previous = { background: scene.background, environment: scene.environment };
        scene.background = target.texture;
        scene.environment = glow.texture;
        invalidate();
        return () => {
            scene.background = previous.background;
            scene.environment = previous.environment;
            target.dispose();
            glow.dispose();
        };
    }, [gl, scene, invalidate, fine, top, horizon, ground, sun, x, y, z, cover, disc, night]);
    useEffect(() => { scene.environmentIntensity = light; }, [scene, light]);
    return null;
}
