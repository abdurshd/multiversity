import { Effect, EffectAttribute, BlendFunction } from 'postprocessing';
import { Color, Uniform, Vector2 } from 'three';

/** Light that streams past roofs, trees and masts when the sun stands behind them. */
export class SunBeams extends Effect {
    constructor() {
        super('SunBeams', /* glsl */ `
            uniform vec2 at;
            uniform vec3 colour;
            uniform float power;
            void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
                outputColor = inputColor;
                if (power < .002) return;
                float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
                vec2 reach = (at - uv) * .9;
                float open = 0., weight = 1., sum = 0.;
                for (int i = 0; i < 26; i++) {
                    vec2 p = uv + reach * ((float(i) + dither) / 26.);
                    float sky = p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1. ? .35 : step(.99995, readDepth(p));
                    open += sky * weight;
                    sum += weight;
                    weight *= .955;
                }
                vec2 off = (uv - at) * vec2(aspect, 1.);
                float near = exp(-dot(off, off) * 2.1);
                outputColor.rgb += colour * (open / sum) * near * power * (depth > .99995 ? .35 : 1.);
            }
        `, {
            attributes: EffectAttribute.DEPTH,
            blendFunction: BlendFunction.NORMAL,
            uniforms: new Map<string, Uniform<unknown>>([['at', new Uniform(new Vector2())], ['colour', new Uniform(new Color('#ffe2b4'))], ['power', new Uniform(0)]]),
        });
    }

    aim(x: number, y: number, power: number, colour?: string) {
        (this.uniforms.get('at') as Uniform<Vector2>).value.set(x, y);
        (this.uniforms.get('power') as Uniform<number>).value = power;
        if (colour) (this.uniforms.get('colour') as Uniform<Color>).value.set(colour);
    }
}
