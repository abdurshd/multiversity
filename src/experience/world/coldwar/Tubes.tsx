/* What shines at Serpukhov-15: the tubes of the consoles and the great wall map with the tracks of the missiles. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, CanvasTexture, LinearFilter, Matrix3, PlaneGeometry, RepeatWrapping, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec3 } from '../../types';
import type { Lit } from '../helix/fit';
import { mulberry32 } from '../parts';

let book: CanvasTexture | undefined;
/** Four pictures: 0 a table of readings, 1 the satellites on their tracks, 2 an empty radar disc, 3 the dim edge of the Earth. */
function pictures() {
    if (book) return book;
    const canvas = document.createElement('canvas'), W = 512, H = 352;
    canvas.width = W * 2; canvas.height = H * 2;
    const c = canvas.getContext('2d')!, random = mulberry32(1983);
    const page = (n: number, draw: () => void) => { c.save(); c.translate(n % 2 * W, Math.floor(n / 2) * H); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); draw(); c.restore(); };
    const ink = (v: number) => `rgb(${v},${v},${v})`;
    page(0, () => {
        c.font = 'bold 21px "Courier New", monospace'; c.fillStyle = ink(255); c.fillText('ОКО · КОСМОС-1382', 22, 34); c.fillStyle = ink(150);
        for (let i = 0; i < 11; i++) c.fillText(`${String(i + 1).padStart(2, '0')}  ${(random() * 9000 + 1000).toFixed(0)}  ${(random() * 90).toFixed(2)}  ${i % 4 === 2 ? 'ОБРАБ' : 'НОРМА'}`, 22, 70 + i * 25);
        c.fillStyle = ink(230); c.fillRect(400, 330, 14, 18);
    });
    page(1, () => {
        c.strokeStyle = ink(60); for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, H); c.stroke(); } for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke(); }
        for (let k = 0; k < 4; k++) { c.strokeStyle = ink(170); c.lineWidth = 2.5; c.beginPath(); for (let x = 0; x <= W; x += 6) c.lineTo(x, 176 + Math.sin(x / 82 + k * 1.5) * 118); c.stroke(); const x = 70 + k * 118; c.fillStyle = ink(255); c.beginPath(); c.arc(x, 176 + Math.sin(x / 82 + k * 1.5) * 118, 8, 0, 7); c.fill(); }
    });
    page(2, () => {
        c.strokeStyle = ink(90); c.lineWidth = 2; for (let r = 36; r < 170; r += 33) { c.beginPath(); c.arc(256, 176, r, 0, 7); c.stroke(); }
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(256, 176); c.lineTo(256 + Math.cos(a) * 168, 176 + Math.sin(a) * 168); c.stroke(); }
    });
    page(3, () => {
        const g = c.createRadialGradient(180, 420, 120, 180, 420, 420); g.addColorStop(0, ink(10)); g.addColorStop(.72, ink(26)); g.addColorStop(.84, ink(170)); g.addColorStop(.87, ink(70)); g.addColorStop(1, ink(4)); c.fillStyle = g; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 420; i++) { c.fillStyle = ink(40 + random() * 120); c.fillRect(random() * W, random() * H, 1.6, 1.6); }
    });
    book = new CanvasTexture(canvas); book.colorSpace = SRGBColorSpace; book.anisotropy = 4;
    return book;
}

/** Green phosphor pictures on many tubes in one draw call. `list` must not change between renders. */
export function Tubes({ list, alarm }: { list: Lit[]; alarm: number }) {
    const [shape, paint] = useMemo(() => {
        const all = mergeGeometries(list.map(({ at, turn = 0, lean = 0, w, h, page }) => new PlaneGeometry(w, h).rotateX(lean).rotateY(turn).translate(...at).setAttribute('page', new BufferAttribute(new Float32Array(4).fill(page), 1))));
        const material = new ShaderMaterial({
            uniforms: { book: { value: pictures() }, time: { value: 0 }, alarm: { value: 0 } },
            vertexShader: 'attribute float page; varying vec2 vUv; varying float vPage; void main() { vUv = uv; vPage = page; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
            fragmentShader: `uniform sampler2D book; uniform float time, alarm; varying vec2 vUv; varying float vPage;
                void main() {
                    float p = floor(vPage + .5);
                    vec2 bent = (vUv - .5) * (1. + .1 * dot(vUv - .5, vUv - .5)) + .5;
                    float v = texture2D(book, (vec2(mod(p, 2.), 1. - floor(p / 2.)) + clamp(bent, .01, .99)) * .5).r;
                    if (p > 1.5 && p < 2.5) {
                        vec2 q = (vUv - .5) * vec2(1.45, 1.);
                        float a = atan(q.y, q.x), sweep = fract((a + time * 1.5) / 6.2832);
                        v += pow(sweep, 7.) * .75 * step(length(q), .48);
                    }
                    v *= .82 + .18 * sin(vUv.y * 520.) ;
                    v *= 1. - 1.1 * pow(length(vUv - .5), 3.);
                    v = v * (.94 + .06 * sin(time * 31. + p)) + .035;
                    vec3 green = mix(vec3(.12, .95, .42), vec3(.85, 1., .8), smoothstep(.75, 1.15, v));
                    vec3 red = vec3(1., .16, .07);
                    float warn = p < 1.5 ? step(.5, alarm) * step(.86, vUv.y) * step(.5, fract(time * 1.4)) : 0.;
                    gl_FragColor = vec4(mix(green * v * 1.35, red * 1.3, warn), 1.);
                    #include <colorspace_fragment>
                }`,
        });
        return [all, material] as const;
    }, [list]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useFrame(({ clock }) => { paint.uniforms.time.value = clock.elapsedTime; paint.uniforms.alarm.value = alarm; });
    return <mesh geometry={shape} material={paint} />;
}

// ─── The wall map ──────────────────────────────────────────────────────────

const on = (lat: number, lon: number) => { const a = lat * Math.PI / 180, o = lon * Math.PI / 180; return new Vector3(Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)); };
/** The world seen from above the way from Montana to Moscow, which runs straight across the middle. */
const VIEW = (() => {
    const from = on(47.5, -111), to = on(55.7, 37.6), middle = from.clone().add(to).normalize();
    const right = to.clone().sub(from).normalize(), up = middle.clone().cross(right);
    return new Matrix3().set(right.x, up.x, middle.x, right.y, up.y, middle.y, right.z, up.z, middle.z);
})();

/** How many missiles the satellites report, each with the time at which it was seen; `war` fills the sky both ways. */
export function WallMap({ at, wide, high, count, war = false }: { at: Vec3; wide: number; high: number; count: number; war?: boolean }) {
    const seen = useRef<number[]>([-1, -1, -1, -1, -1]), since = useRef(-1);
    const paint = useMemo(() => {
        const earth = new TextureLoader().load('/geo/earth.webp');
        earth.wrapS = RepeatWrapping; earth.minFilter = LinearFilter; earth.generateMipmaps = false;
        return new ShaderMaterial({
            uniforms: { earth: { value: earth }, view: { value: VIEW }, span: { value: [2.62, 2.62 * high / wide] }, time: { value: 0 }, run: { value: [0, 0, 0, 0, 0] }, war: { value: 0 } },
            vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
            fragmentShader: `uniform sampler2D earth; uniform mat3 view; uniform vec2 span; uniform float time, war; uniform float run[5]; varying vec2 vUv;
                float land(vec2 p) {
                    float r = length(p); vec2 d = r > 0. ? p / r : vec2(0.);
                    vec3 s = view * vec3(d * sin(r), cos(r));
                    vec3 c = texture2D(earth, vec2(atan(s.y, s.x) / 6.28318 + .5, asin(clamp(s.z, -1., 1.)) / 3.14159 + .5)).rgb;
                    return smoothstep(.012, .05, max(c.r, c.g) - .004);
                }
                float track(vec2 p, vec2 a, vec2 b, float bow, float done, out float head) {
                    float s = clamp((p.x - a.x) / (b.x - a.x), 0., 1.), y = mix(a.y, b.y, s) + bow * 4. * s * (1. - s);
                    float slope = (b.y - a.y) / abs(b.x - a.x) + bow * 4. * (1. - 2. * s) / abs(b.x - a.x);
                    float gap = abs(p.y - y) / sqrt(1. + slope * slope);
                    vec2 tip = vec2(mix(a.x, b.x, done), mix(a.y, b.y, done) + bow * 4. * done * (1. - done));
                    head = exp(-pow(length(p - tip) / .017, 2.)) * step(.001, done);
                    return (exp(-pow(gap / .0045, 2.)) + .35 * exp(-gap / .018)) * step(s, done) * step(.002, done) * smoothstep(-.002, .004, (p.x - a.x) * sign(b.x - a.x));
                }
                float hash(float n) { return fract(sin(n * 91.7) * 4375.85); }
                void main() {
                    vec2 p = (vUv - .5) * span;
                    float l = land(p), e = .0042;
                    float coast = clamp(abs(land(p + vec2(e, 0.)) - l) + abs(land(p + vec2(0., e)) - l), 0., 1.);
                    float r = length(p); vec3 s = view * vec3(r > 0. ? p / r * sin(r) : vec2(0.), cos(r));
                    float lat = asin(clamp(s.z, -1., 1.)) * 57.2958, lon = atan(s.y, s.x) * 57.2958;
                    float grid = max(smoothstep(.5, .1, abs(mod(lat + 5., 10.) - 5.)) , smoothstep(.5, .1, abs(mod(lon + 7.5, 15.) - 7.5) * cos(lat / 57.2958)));
                    vec3 c = mix(vec3(.006, .03, .042), vec3(.02, .14, .12), l) + vec3(.03, .12, .12) * grid * .5 + vec3(.12, .62, .5) * coast;
                    vec2 cell = fract(vUv * span * 60.) - .5; c *= .86 + .14 * smoothstep(.5, .3, max(abs(cell.x), abs(cell.y)));
                    float red = 0., h, white = 0.;
                    vec2 a = vec2(-.64, 0.);
                    red += track(p, a, vec2(.64, 0.), .06, run[0], h); white += h;
                    red += track(p, a + vec2(.012, .02), vec2(.72, .1), .15, run[1], h); white += h;
                    red += track(p, a - vec2(.01, .02), vec2(.6, -.1), -.08, run[2], h); white += h;
                    red += track(p, a + vec2(-.02, .03), vec2(.83, .03), .24, run[3], h); white += h;
                    red += track(p, a + vec2(.02, -.03), vec2(.68, -.17), -.17, run[4], h); white += h;
                    if (war > 0.) for (int i = 0; i < 26; i++) {
                        float n = float(i), k = hash(n + 3.), away = step(.5, hash(n + 40.));
                        vec2 u = vec2(-.62 + (hash(n) - .5) * .5, (hash(n + 9.) - .5) * .5), v = vec2(.7 + (hash(n + 17.) - .5) * .7, (hash(n + 23.) - .5) * .55);
                        red += track(p, away > .5 ? u : v, away > .5 ? v : u, (k - .5) * .5, clamp(war * .16 - hash(n + 31.) * .8, 0., 1.), h) * .8; white += h * .8;
                    }
                    float ring = abs(length(p - a) - .03 - .02 * fract(time * .8)); red += step(.001, run[0]) * exp(-ring / .003) * (1. - fract(time * .8));
                    c += vec3(1., .12, .05) * red * 1.25 + vec3(1., .8, .62) * white * 1.3;
                    gl_FragColor = vec4(c * 1.3, 1.);
                    #include <colorspace_fragment>
                }`,
        });
    }, [wide, high]);
    useEffect(() => () => { (paint.uniforms.earth.value as { dispose(): void }).dispose(); paint.dispose(); }, [paint]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        paint.uniforms.time.value = t;
        const run = paint.uniforms.run.value as number[];
        for (let i = 0; i < 5; i++) {
            if (i >= count) seen.current[i] = -1; else if (seen.current[i] < 0) seen.current[i] = t;
            // the first of them have already come a long way by the time the last is seen
            run[i] = seen.current[i] < 0 ? 0 : Math.min(.93, .07 + (count - 1 - i) * .1 + (1 - Math.exp(-(t - seen.current[i]) / 95)) * .62);
        }
        if (!war) since.current = -1; else if (since.current < 0) since.current = t;
        paint.uniforms.war.value = war ? 1.2 + t - since.current : 0;
    });
    return <mesh position={at}><planeGeometry args={[wide, high]} /><primitive object={paint} attach="material" /></mesh>;
}
