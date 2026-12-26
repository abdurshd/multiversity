/* Contact shadows: the soft dark where two things meet. Worked out at half the width and height, smoothed twice and laid over the
   picture. Smoke, glass and decals are left alone, so it also asks how thick those are at every point. */
import { Pass } from 'postprocessing';
import {
    Color, DepthTexture, FloatType, Fog, FogExp2, GLSL3, HalfFloatType, NearestFilter, RedFormat, ShaderMaterial, Uniform, UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderTarget,
    type IUniform, type Material, type Mesh, type Object3D, type PerspectiveCamera, type Scene, type Texture, type WebGLRenderer,
} from 'three';
import { evenly } from './evenly';

/** How far away something still darkens what it stands on, in scene units, and how thick things are taken to be. */
const REACH = 2.4, THICK = REACH * .2;
/** Points looked at around each place, and how far the smoothing goes, in places. */
const SMOOTH = 8, SPREAD = 6;
const TINT = '#1c2129', DEEP = 1.9;

const HEAD = /* glsl */`
    precision highp float;
    precision highp sampler2D;
    /* the lens: how much it widens, how far it is shifted */
    uniform vec4 lens;
    /* where the picture begins and ends */
    uniform vec2 range;
    /* the full picture and one of its points */
    uniform vec4 full;
    const float NOWHERE = 1e6;
    float away(float depth) { return depth >= 1. ? NOWHERE : range.x * range.y / (range.y - depth * (range.y - range.x)); }
    /* a point of the picture as it lies before the eye */
    vec3 spot(vec2 at, float far) { return vec3((at * 2. - 1. + lens.zw) * far / lens.xy, -far); }`;

const NOISE = /* glsl */`
    uniform sampler2D noise;
    float chance(ivec2 shift) { return texelFetch(noise, (ivec2(gl_FragCoord.xy) + shift) & 63, 0).r; }`;

const VERTEX = 'void main() { gl_Position = vec4(position.xy, 1., 1.); }';

const own = () => ({ lens: new Uniform(new Vector4()), range: new Uniform(new Vector2()), full: new Uniform(new Vector4()) });

function step(name: string, uniforms: Record<string, IUniform>, fragmentShader: string) {
    return new ShaderMaterial({ name, glslVersion: GLSL3, depthTest: false, depthWrite: false, toneMapped: false, uniforms, vertexShader: VERTEX, fragmentShader });
}

/** One place out of four, by turns the nearest and the farthest, and the way its surface faces. */
const shrink = (shared: ReturnType<typeof own>) => step('ContactShrink', { ...shared, depths: new Uniform(null) }, /* glsl */`${HEAD}
    uniform sampler2D depths;
    layout(location = 0) out vec4 far;
    layout(location = 1) out vec4 faces;
    float at(ivec2 p) { return texelFetch(depths, p, 0).x; }
    void main() {
        ivec2 corner = ivec2(gl_FragCoord.xy) * 2, p = corner;
        float c = at(corner), sign = ((int(gl_FragCoord.x) + int(gl_FragCoord.y)) & 1) == 0 ? 1. : -1.;
        for (int i = 1; i < 4; i++) {
            ivec2 q = corner + ivec2(i & 1, i >> 1);
            float d = at(q);
            if (d * sign < c * sign) { c = d; p = q; }
        }
        if (c >= 1.) { far = vec4(NOWHERE); faces = vec4(.5, .5, 1., 1.); return; }
        /* across an edge the side that goes on straight is the right one */
        float l1 = at(p - ivec2(1, 0)), r1 = at(p + ivec2(1, 0)), b1 = at(p - ivec2(0, 1)), t1 = at(p + ivec2(0, 1));
        bool left = abs(2. * l1 - at(p - ivec2(2, 0)) - c) < abs(2. * r1 - at(p + ivec2(2, 0)) - c);
        bool below = abs(2. * b1 - at(p - ivec2(0, 2)) - c) < abs(2. * t1 - at(p + ivec2(0, 2)) - c);
        vec2 here = (vec2(p) + .5) * full.zw;
        vec3 mid = spot(here, away(c));
        vec3 x = left ? mid - spot(here - vec2(full.z, 0.), away(l1)) : spot(here + vec2(full.z, 0.), away(r1)) - mid;
        vec3 y = below ? mid - spot(here - vec2(0., full.w), away(b1)) : spot(here + vec2(0., full.w), away(t1)) - mid;
        far = vec4(away(c));
        faces = vec4(normalize(cross(x, y)) * .5 + .5, 1.);
    }`);

/** How much of the half ball over each place is free. */
const search = (shared: ReturnType<typeof own>, count: number) => step('ContactSearch', { ...shared, far: new Uniform(null), faces: new Uniform(null), noise: new Uniform(null), ball: new Uniform(ball(count)) }, /* glsl */`${HEAD}${NOISE}
    uniform sampler2D far, faces;
    uniform vec3 ball[${count}];
    out vec4 free;
    void main() {
        ivec2 p = ivec2(gl_FragCoord.xy);
        float c = texelFetch(far, p, 0).x;
        vec4 face = texelFetch(faces, p, 0);
        if (c >= NOWHERE) { free = vec4(1., face.xyz); return; }
        vec3 n = normalize(face.xyz * 2. - 1.), mid = spot(gl_FragCoord.xy * 2. * full.zw, c);
        float turn = chance(ivec2(0)) * 6.2831853, s = sin(turn), k = cos(turn), go = chance(ivec2(37, 17));
        vec3 u = normalize(cross(abs(n.y) > .99 ? vec3(1., 0., 0.) : vec3(0., 1., 0.), n)), v = cross(n, u);
        mat3 turned = mat3(u * k + v * s, v * k - u * s, n);
        float hidden = 0., seen = 0.;
        for (int i = 0; i < ${count}; i++) {
            vec3 there = mid + turned * ball[i] * (${REACH.toFixed(2)} * fract(go + float(i) * ${(1 / count).toFixed(6)}));
            float d = -there.z;
            vec2 at = (there.xy * lens.xy / d - lens.zw) * .5 + .5;
            if (d < range.x || any(greaterThan(abs(at - .5), vec2(.5)))) continue;
            ivec2 q = ivec2(at * full.xy * .5);
            float found = texelFetch(far, q, 0).x;
            ivec2 apart = q - p;
            hidden += found < d && any(greaterThan(abs(apart * 2 - 1), ivec2(1))) ? smoothstep(0., 1., ${THICK.toFixed(3)} / (d - found)) : 0.;
            seen++;
        }
        free = vec4(1. - hidden / max(seen, 1.), face.xyz);
    }`);

/** Neighbours on the same surface even each other out. */
const smooth = (shared: ReturnType<typeof own>) => step('ContactSmooth', { ...shared, far: new Uniform(null), free: new Uniform(null), noise: new Uniform(null), ring: new Uniform(ring(SMOOTH)), shift: new Uniform(new Vector2()) }, /* glsl */`${HEAD}${NOISE}
    uniform sampler2D far, free;
    uniform vec2 ring[${SMOOTH}], shift;
    out vec4 even;
    void main() {
        vec2 dot2 = full.zw * 2., here = gl_FragCoord.xy * dot2;
        ivec2 p = ivec2(gl_FragCoord.xy);
        vec4 mine = texelFetch(free, p, 0);
        float c = texelFetch(far, p, 0).x;
        if (c >= NOWHERE) { even = mine; return; }
        vec3 n = mine.gba * 2. - 1., mid = spot(here, c);
        float turn = chance(ivec2(shift)) * 6.2831853, s = sin(turn), k = cos(turn), sum = mine.r, weight = 1.;
        for (int i = 0; i < ${SMOOTH}; i++) {
            vec2 at = here + mat2(k, -s, s, k) * ring[i] * dot2 * ${SPREAD.toFixed(1)};
            vec4 other = textureLod(free, at, 0.);
            float w = exp(-abs(dot(spot(at, textureLod(far, at, 0.).x) - mid, n)) * ${(1 / THICK).toFixed(4)}) * max(dot(n, other.gba * 2. - 1.), 0.);
            sum += other.r * w;
            weight += w;
        }
        even = vec4(sum / weight, mine.gba);
    }`);

/** Laid over the picture at its full size: each point asks the four places around it that lie on its own surface. */
const lay = (shared: ReturnType<typeof own>) => step('ContactLay', {
    ...shared, seen: new Uniform(null), depths: new Uniform(null), far: new Uniform(null), free: new Uniform(null), thin: new Uniform(null), solid: new Uniform(null), solidDepths: new Uniform(null), covers: new Uniform(false),
    tint: new Uniform(new Color(TINT)), mist: new Uniform(new Vector3()),
}, /* glsl */`${HEAD}
    uniform sampler2D seen, depths, far, free, thin, solid, solidDepths;
    uniform bool covers;
    uniform vec3 tint, mist;
    out vec4 result;
    void main() {
        ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(far, 0) - 1;
        result = texelFetch(seen, p, 0);
        float depth = texelFetch(depths, p, 0).x;
        if (depth >= 1.) return;
        vec2 here = gl_FragCoord.xy * full.zw, at = gl_FragCoord.xy * .5 - .5, part = fract(at);
        vec3 mid = spot(here, away(depth));
        ivec2 low = ivec2(floor(at));
        float sum = 0., weight = 0.;
        for (int i = 0; i < 4; i++) {
            ivec2 step2 = ivec2(i & 1, i >> 1), q = clamp(low + step2, ivec2(0), last);
            vec4 other = texelFetch(free, q, 0);
            vec2 share = mix(1. - part, part, vec2(step2));
            float w = share.x * share.y * (exp(-abs(dot(spot((vec2(q) * 2. + 1.) * full.zw, texelFetch(far, q, 0).x) - mid, other.gba * 2. - 1.)) * 1.6) + 1e-4);
            sum += other.r * w;
            weight += w;
        }
        float open = pow(sum / weight, ${DEEP.toFixed(2)}), dist = length(mid), over = textureLod(thin, here, 0.).a;
        if (covers && texelFetch(solidDepths, p, 0).x == depth) over = max(over, 1. - texelFetch(solid, p, 0).a);
        over = max(over, mist.x > 0. ? 1. - exp(-mist.x * mist.x * dist * dist) : mist.z > 0. ? smoothstep(mist.y, mist.z, dist) : 0.);
        result.rgb = mix(tint, result.rgb, mix(open, 1., over));
    }`);

/** Fills the depth of a smaller picture with that of the large one. */
const carry = () => step('ContactCarry', { depths: new Uniform(null), scale: new Uniform(1) }, /* glsl */`
    precision highp float;
    precision highp sampler2D;
    uniform sampler2D depths;
    uniform float scale;
    out vec4 nothing;
    void main() { nothing = vec4(0.); gl_FragDepth = texelFetch(depths, ivec2(gl_FragCoord.xy * scale), 0).x + 1e-5; }`);

function ball(count: number) {
    return Array.from({ length: count }, (_, i) => {
        const r = Math.sqrt((i + .5) / count), turn = 2.399963 * i;
        return new Vector3(r * Math.cos(turn), r * Math.sin(turn), Math.sqrt(1 - r * r));
    });
}

function ring(count: number) {
    return Array.from({ length: count }, (_, i) => {
        const r = ((i + 1) / count) ** .75, turn = 2 * Math.PI * 11 / count * i;
        return new Vector2(r * Math.cos(turn), r * Math.sin(turn));
    });
}

const clear = new Color(0, 0, 0), before = new Color();
const pair = (options: ConstructorParameters<typeof WebGLRenderTarget>[2]) => new WebGLRenderTarget(1, 1, { depthBuffer: false, ...options });

export class Contact extends Pass {
    private readonly shared = own();
    private readonly noise = evenly();
    private readonly shrink = shrink(this.shared);
    private readonly search: ShaderMaterial;
    private readonly smooth = smooth(this.shared);
    private readonly lay = lay(this.shared);
    private readonly carry = carry();
    /** Half the picture: how far away each place is and how it faces, and twice how free it is. */
    private readonly small = pair({ count: 2, minFilter: NearestFilter, magFilter: NearestFilter });
    private free = pair({});
    private spare = pair({});
    /** See-through things in front of which the depth goes on, and those that end it. */
    private readonly thinTarget = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
    private readonly solidTarget = new WebGLRenderTarget(1, 1, { type: HalfFloatType, minFilter: NearestFilter, magFilter: NearestFilter, depthTexture: new DepthTexture(1, 1, UnsignedIntType) });
    private readonly thin: Object3D[] = [];
    private readonly solid: Object3D[] = [];
    private readonly rest: Object3D[] = [];
    private depths: Texture | null = null;
    private covers = false;

    constructor(private readonly place: Scene, private readonly eye: PerspectiveCamera, count: number) {
        super('Contact');
        this.needsDepthTexture = true;
        this.search = search(this.shared, count);
        const [far] = this.small.textures;
        far.format = RedFormat;
        far.type = FloatType;
        this.search.uniforms.noise.value = this.smooth.uniforms.noise.value = this.noise;
    }

    override setDepthTexture(depths: Texture) { this.depths = depths; }

    override setSize(width: number, height: number) {
        const w = Math.max(1, width >> 1), h = Math.max(1, height >> 1);
        this.shared.full.value.set(width, height, 1 / width, 1 / height);
        for (const target of [this.small, this.free, this.spare, this.thinTarget]) target.setSize(w, h);
        this.solidTarget.setSize(this.covers ? width : 1, this.covers ? height : 1);
    }

    override dispose() {
        // the depth belongs to the composer
        this.depths = null;
        super.dispose();
    }

    private paint(gl: WebGLRenderer, material: ShaderMaterial, target: WebGLRenderTarget | null, values: Record<string, unknown>) {
        for (const [name, value] of Object.entries(values)) material.uniforms[name].value = value;
        this.fullscreenMaterial = material;
        gl.setRenderTarget(target);
        gl.render(this.scene, this.camera);
    }

    /** Everything stands where the picture has just been drawn, and so do the shadows: only the see-through things are drawn again. */
    private veil(gl: WebGLRenderer) {
        const { place, eye, thin, solid, rest } = this;
        thin.length = solid.length = rest.length = 0;
        place.traverseVisible(o => {
            const material = (o as Mesh).material as Material | Material[] | undefined;
            if (!material) return;
            if (Array.isArray(material) || !material.transparent) rest.push(o); else (material.depthWrite ? solid : thin).push(o);
        });
        if (solid.length > 0 !== this.covers) {
            this.covers = !this.covers;
            this.setSize(this.shared.full.value.x, this.shared.full.value.y);
        }
        const { background, matrixWorldAutoUpdate } = place, { autoClearDepth } = gl, shadows = gl.shadowMap.autoUpdate, alpha = gl.getClearAlpha();
        gl.getClearColor(before);
        place.background = null;
        place.matrixWorldAutoUpdate = gl.shadowMap.autoUpdate = gl.autoClearDepth = false;
        gl.setClearColor(clear, 0);
        for (const o of rest) o.visible = false;
        for (const [target, seen, others, scale] of [[this.thinTarget, thin, solid, 2], [this.solidTarget, solid, thin, 1]] as const) {
            gl.setRenderTarget(target);
            gl.clear();
            if (!seen.length) continue;
            this.paint(gl, this.carry, target, { depths: this.depths, scale });
            for (const o of others) o.visible = false;
            gl.render(place, eye);
            for (const o of others) o.visible = true;
        }
        for (const o of rest) o.visible = true;
        gl.setClearColor(before, alpha);
        gl.autoClearDepth = autoClearDepth;
        gl.shadowMap.autoUpdate = shadows;
        place.matrixWorldAutoUpdate = matrixWorldAutoUpdate;
        place.background = background;
    }

    override render(gl: WebGLRenderer, inputBuffer: WebGLRenderTarget, outputBuffer: WebGLRenderTarget) {
        const { shared, depths, eye, place: { fog } } = this, [far, faces] = this.small.textures, lens = eye.projectionMatrix.elements;
        this.veil(gl);
        shared.lens.value.set(lens[0], lens[5], lens[8], lens[9]);
        shared.range.value.set(eye.near, eye.far);
        this.paint(gl, this.shrink, this.small, { depths });
        this.paint(gl, this.search, this.free, { far, faces });
        for (const [x, y] of [[11, 47], [53, 29]]) {
            [this.free, this.spare] = [this.spare, this.free];
            this.smooth.uniforms.shift.value.set(x, y);
            this.paint(gl, this.smooth, this.free, { far, free: this.spare.texture });
        }
        const mist = this.lay.uniforms.mist.value as Vector3;
        if (fog instanceof FogExp2) mist.set(fog.density, 0, 0); else if (fog instanceof Fog) mist.set(0, fog.near, fog.far); else mist.set(0, 0, 0);
        this.paint(gl, this.lay, this.renderToScreen ? null : outputBuffer, {
            seen: inputBuffer.texture, depths, far, free: this.free.texture, thin: this.thinTarget.texture, solid: this.solidTarget.texture, solidDepths: this.solidTarget.depthTexture, covers: this.covers,
        });
    }
}
