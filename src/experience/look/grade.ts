import { BlendFunction, Effect } from 'postprocessing';
import { Color, SRGBColorSpace, Uniform, Vector3 } from 'three';

export interface Grade {
    /** Brightness before the film curve; above 1 opens a night up. */
    expose?: number;
    /** 0 is grey, 1 is as painted. */
    colour?: number;
    /** 0 is soft, 1 is a full S-curve. */
    contrast?: number;
    /** Tint of the shadows and of the highlights, and how strongly each is applied. */
    shade?: string; light?: string; split?: number;
    /** Lifts the deepest black. */
    lift?: number;
}

/** Light before it falls on the film. */
export class Expose extends Effect {
    constructor() {
        super('Expose', 'uniform float power; void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) { outputColor = vec4(inputColor.rgb * power, inputColor.a); }', {
            blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, Uniform<unknown>>([['power', new Uniform(1)]]),
        });
    }
}

/** The film stock of a period: contrast, colour, tinted shadows and highlights. */
export class Film extends Effect {
    constructor() {
        super('Film', /* glsl */ `
            uniform float colour;
            uniform float curve;
            uniform float lift;
            uniform vec3 shade;
            uniform vec3 light;
            void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
                vec3 c = sqrt(clamp(inputColor.rgb, 0., 1.));
                float y = dot(c, vec3(.2126, .7152, .0722));
                c = max(mix(vec3(y), c, colour), 0.);
                c = mix(c, c * c * (3. - 2. * c), curve);
                y = dot(c, vec3(.2126, .7152, .0722));
                c += shade * (1. - y) * (1. - y) * smoothstep(0., .12, y + .03) + light * y * y;
                c = lift + c * (1. - lift);
                // a breath of grain, so that a night sky has no steps in it
                c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * .006;
                c = clamp(c, 0., 1.);
                outputColor = vec4(c * c, inputColor.a);
            }
        `, {
            blendFunction: BlendFunction.NORMAL,
            uniforms: new Map<string, Uniform<unknown>>([['colour', new Uniform(1)], ['curve', new Uniform(0)], ['lift', new Uniform(0)], ['shade', new Uniform(new Vector3())], ['light', new Uniform(new Vector3())]]),
        });
    }

    load({ colour = 1, contrast = .1, shade = '#808080', light = '#808080', split = 1, lift = 0 }: Grade) {
        const tint = (name: string, hex: string) => {
            const { r, g, b } = new Color(hex).getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace), y = r * .2126 + g * .7152 + b * .0722;
            (this.uniforms.get(name) as Uniform<Vector3>).value.set(r - y, g - y, b - y).multiplyScalar(split * .5);
        };
        (this.uniforms.get('colour') as Uniform<number>).value = colour;
        (this.uniforms.get('curve') as Uniform<number>).value = contrast;
        (this.uniforms.get('lift') as Uniform<number>).value = lift;
        tint('shade', shade);
        tint('light', light);
    }
}
