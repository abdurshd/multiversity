/* One sky for the whole scene. It is painted once into a cube, then used as the backdrop
   and as the light that every surface reflects, so the ground and the clouds agree. */
import { useEffect, useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import {
    BackSide, BoxGeometry, Color, CubeCamera, HalfFloatType, MathUtils, Mesh, PMREMGenerator, Scene, ShaderMaterial, Vector3, Vector4, WebGLCubeRenderTarget, NoToneMapping,
} from 'three';
import { setAir } from './air';

/** Size of the clouds, how far the wind draws them out, how tall they stand, how crisp their edges are, and the way of the wind. */
const CLOUDS = {
    fair: [1, 1, 1, 1, .4],
    puffs: [1.75, 1, 1.25, 1.35, .9],
    towers: [.72, 1, 1.75, 1.5, 2.1],
    bank: [.62, .42, .8, .72, .25],
    streaks: [1.3, .2, .6, .55, 1.2],
    mackerel: [3.1, .62, .62, .8, .7],
} as const;
export type Clouds = keyof typeof CLOUDS;

/** 1 when the sun stands on the horizon, 0 once it is well up. */
const duskOf = (at: readonly [number, number, number]) => 1 - MathUtils.smoothstep(at[1] / Math.hypot(...at), .12, .56);
/** The horizon on the side away from the sun: cooler, and at sunset the blue shadow of the earth. */
const counterHorizon = (horizon: string, top: string, dusk: number) => new Color(horizon).lerp(new Color(top), .22 + dusk * .3);
const counterShare = (dusk: number, night: boolean) => night ? .35 : .4 + dusk * .5;

export interface SkyLook {
    top: string;
    horizon: string;
    ground: string;
    sun: string;
    sunAt: readonly [number, number, number];
    /** 0 is a clear sky, 1 is closed cloud. */
    cover: number;
    /** The kind of cloud. */
    clouds?: Clouds;
    /** Ice cloud far above, 0 to 1. */
    high?: number;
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
    uniform float high;
    uniform vec4 form;
    uniform vec2 wind;
    uniform vec4 counter;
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
        p.xz = vec2(p.x * wind.x - p.z * wind.y, (p.x * wind.y + p.z * wind.x) * form.y) * form.x;
        // a tall cloud thins out towards its top, a low one is a slab
        shelf *= mix(1., smoothstep(0., 1., noise(p * vec3(.9, 0., .9) + 11.) * 1.9 - (p.y - 1.) * 2.4 / form.z), min(1., form.z - .5));
        float least = noise(p * .42 + 4.) * .34 - .17 - mix(.72, .36, cover);
        // the first octave alone already rules out most of a clear sky
        float body = noise(p * vec3(1.25, 1.7, 1.25)) * .5;
        if (body + .5 + least < 0.) return 0.;
        return clamp((billow(p * vec3(1.25, 1.7, 1.25), octaves) + least) * 5.5 * form.w, 0., 1.) * shelf;
    }

    void main() {
        vec3 ray = normalize(vRay);
        float up = max(ray.y, 0.);
        float facing = max(dot(ray, sun), 0.);
        // thin air overhead, thick air along the horizon
        float air = pow(1. - up, 3.4);
        float side = dot(normalize(ray.xz + 1e-5), normalize(sun.xz + 1e-5)) * .5 + .5;
        vec3 rimmed = mix(horizon, counter.rgb, counter.a * (1. - side));
        vec3 colour = mix(zenith, rimmed, clamp(air * 1.02, 0., 1.));
        colour = mix(colour, rimmed, exp(-up * 16.) * .7);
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

        if (high > .01 && ray.y > .02) {
            // combed ice cloud, lit from behind
            vec2 at = ray.xz / (ray.y + .06);
            at = vec2(at.x * wind.x + at.y * wind.y, at.y * wind.x - at.x * wind.y);
            at += (billow(vec3(at * .5, 3.), 3) - .4) * vec2(.8, .5);
            float strand = billow(vec3(at.x * .42, at.y * 2.6, 7.), 5) + billow(vec3(at.x * 1.7, at.y * 6.5, 1.), 3) * .3;
            float field = smoothstep(.34, .62, noise(vec3(at * .23, 5.)));
            float veil = smoothstep(.5, .86, strand) * field * high * smoothstep(.02, .22, ray.y);
            vec3 ice = mix(mix(zenith, horizon, .5) * 1.05, sunColour, .34 + pow(facing, 3.) * .5) * mix(1.12, .22, night);
            colour = mix(colour, ice, veil * .72);
        }
        if (cover > .01 && ray.y > .015) {
            float near = 1. / ray.y, far = 1.5 / ray.y;
            float reach = (far - near) / float(STEPS);
            float through = 1.;
            vec3 light = vec3(0.);
            float at = near + reach * hash(ray * 913.);
            vec3 shade = mix(zenith, rimmed, .55) * mix(.8, .46, cover) + ground * .06;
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
        vec3 land = mix(ground * .55, rimmed * .9, exp(ray.y * 14.));
        colour = ray.y < 0. ? mix(land, colour, exp(ray.y * 90.)) : colour;
        gl_FragColor = vec4(max(colour, vec3(0.)), 1.);
    }
`;

export function Sky({ look, light = 1, fine = true }: { look: SkyLook; light?: number; fine?: boolean }) {
    const gl = useThree(s => s.gl);
    const scene = useThree(s => s.scene);
    const invalidate = useThree(s => s.invalidate);
    const { top, horizon, ground, sun, cover, disc = 1.3, night = false, clouds = 'fair', high = 0 } = look;
    const [x, y, z] = look.sunAt;

    useLayoutEffect(() => {
        const [size, stretch, tall, crisp, wind] = CLOUDS[clouds], dusk = duskOf([x, y, z]), far = counterHorizon(horizon, top, dusk);
        setAir([x, y, z], sun, (1 - cover * .55) * (night ? .35 : 1), far, counterShare(dusk, night));
        const target = new WebGLCubeRenderTarget(fine ? 1024 : 512, { type: HalfFloatType });
        const material = new ShaderMaterial({
            side: BackSide, depthWrite: false, depthTest: false, toneMapped: false, fog: false,
            defines: { STEPS: fine ? 18 : 9, OCTAVES: fine ? 5 : 4 },
            uniforms: {
                zenith: { value: new Color(top) }, horizon: { value: new Color(horizon) }, ground: { value: new Color(ground) },
                sunColour: { value: new Color(sun) }, sun: { value: new Vector3(x, y, z).normalize() },
                cover: { value: cover }, disc: { value: disc }, night: { value: night ? 1 : 0 },
                high: { value: high }, form: { value: new Vector4(size, stretch, tall, crisp) }, wind: { value: [Math.cos(wind), Math.sin(wind)] },
                counter: { value: new Vector4(far.r, far.g, far.b, counterShare(dusk, night)) },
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
        // what surfaces mirror is blurred by their own roughness: beyond this size only one smoother than glass would show more
        const small = new WebGLCubeRenderTarget(256, { type: HalfFloatType });
        new CubeCamera(.1, 20, small).update(gl, stage);
        const maker = new PMREMGenerator(gl);
        const glow = maker.fromCubemap(small.texture);
        maker.dispose();
        small.dispose();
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
    }, [gl, scene, invalidate, fine, top, horizon, ground, sun, x, y, z, cover, disc, night, clouds, high]);
    useEffect(() => { scene.environmentIntensity = light; }, [scene, light]);
    return null;
}
