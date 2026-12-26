/* The last pass: brings a picture that was drawn smaller back to the full size, with edges as crisp as they were drawn. */
import { Pass, type EffectComposer } from 'postprocessing';
import { ShaderMaterial, Uniform, Vector2, Vector4, type Texture, type WebGLRenderer, type WebGLRenderTarget } from 'three';

const paint = () => new ShaderMaterial({
    name: 'Enlarge', depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { seen: new Uniform<Texture | null>(null), size: new Uniform(new Vector4(1, 1, 1, 1)), keen: new Uniform(0) },
    vertexShader: 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: /* glsl */`
        uniform sampler2D seen;
        uniform vec4 size;
        uniform float keen;
        varying vec2 vUv;
        // judged as the eye does, not as light adds up
        vec3 look(vec2 at) { return sqrt(clamp(textureLod(seen, at, 0.).rgb, 0., 1.)); }
        void main() {
            vec3 c;
            if (keen <= 0.) c = textureLod(seen, vUv, 0.).rgb;
            else {
                // Catmull-Rom in five reads, the corners left out
                vec2 at = vUv * size.xy, mid = floor(at - .5) + .5, f = at - mid;
                vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
                vec2 w = w1 + w2, middle = (mid + w2 / w) * size.zw, low = (mid - 1.) * size.zw, high = (mid + 2.) * size.zw;
                vec3 m = look(middle), n = look(vec2(middle.x, low.y)), s = look(vec2(middle.x, high.y)), e = look(vec2(high.x, middle.y)), v = look(vec2(low.x, middle.y));
                float wm = w.x * w.y, wn = w.x * w0.y, ws = w.x * w3.y, we = w3.x * w.y, wv = w0.x * w.y;
                vec3 sum = (m * wm + n * wn + s * ws + e * we + v * wv) / (wm + wn + ws + we + wv);
                // nothing may come out darker or lighter than what lies around it: no halos along a roof
                vec3 a = look(mid * size.zw), b = look((mid + vec2(1., 0.)) * size.zw), d = look((mid + vec2(0., 1.)) * size.zw), g = look((mid + 1.) * size.zw);
                vec3 dark = min(min(a, b), min(d, g)), light = max(max(a, b), max(d, g)), room = (light - dark) * .12;
                vec3 round = (n + s + e + v) * .25;
                sum = clamp(sum + (sum - round) * keen, dark - room, light + room);
                c = max(sum, 0.); c *= c;
            }
            gl_FragColor = vec4(c, 1.);
            #include <colorspace_fragment>
            gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
        }`,
});

export class Enlarge extends Pass {
    private composer: EffectComposer | null = null;
    private share = 1;
    private readonly full = new Vector2();

    constructor() {
        super('Enlarge');
        this.fullscreenMaterial = paint();
    }

    /** From here on every pass of the composer but this one is drawn at the share of the width and height. */
    lead(composer: EffectComposer, share: number) {
        if (this.composer !== composer) {
            const { setSize, addPass } = composer;
            composer.setSize = (...size) => { setSize.apply(composer, size); this.fit(); };
            composer.addPass = (...added) => { addPass.apply(composer, added); this.fit(); };
        } else if (this.share === share) return;
        this.composer = composer;
        this.share = share;
        this.fit();
    }

    private fit() {
        const { composer, share, full } = this;
        if (!composer) return;
        composer.getRenderer().getDrawingBufferSize(full);
        const width = Math.max(1, Math.round(full.x * share)), height = Math.max(1, Math.round(full.y * share));
        composer.inputBuffer.setSize(width, height);
        composer.outputBuffer.setSize(width, height);
        for (const pass of composer.passes) if (pass !== this) pass.setSize(width, height);
        const { size, keen } = (this.fullscreenMaterial as ShaderMaterial).uniforms;
        (size.value as Vector4).set(width, height, 1 / width, 1 / height);
        // the more is missing, the more it is sharpened
        keen.value = share < .999 ? .25 + (1 - share) * .9 : 0;
    }

    override render(renderer: WebGLRenderer, inputBuffer: WebGLRenderTarget, outputBuffer: WebGLRenderTarget) {
        (this.fullscreenMaterial as ShaderMaterial).uniforms.seen.value = inputBuffer.texture;
        renderer.setRenderTarget(this.renderToScreen ? null : outputBuffer);
        renderer.render(this.scene, this.camera);
    }
}
