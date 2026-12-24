/* Everything at Helix that shines: the screens on desks, the great wall of light and the lamps of the server cabinets. */
import { useCallback, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, CanvasTexture, Color, CylinderGeometry, DoubleSide, PlaneGeometry, ShaderMaterial, SRGBColorSpace, type InstancedMesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import type { Lit } from './fit';
import { poses, type Spot } from './poses';

// ─── Screens ───────────────────────────────────────────────────────────────

const COLS = 4, ROWS = 2, PW = 448, PH = 264;
let book: CanvasTexture | undefined;

/** Eight pages that the screens show: 0 code, 1 log, 2 curves, 3 attention map, 4 network, 5 chip load, 6 voice, 7 map of lines. */
function pages() {
    if (book) return book;
    const canvas = document.createElement('canvas');
    canvas.width = COLS * PW; canvas.height = ROWS * PH;
    const c = canvas.getContext('2d')!, random = mulberry32(2031);
    const mono = (px: number) => `${px}px Menlo, Consolas, monospace`;
    const page = (n: number, draw: () => void, title: string) => {
        c.save(); c.translate(n % COLS * PW, Math.floor(n / COLS) * PH); c.beginPath(); c.rect(0, 0, PW, PH); c.clip();
        c.fillStyle = '#08131d'; c.fillRect(0, 0, PW, PH);
        if (title) { c.fillStyle = '#12283a'; c.fillRect(0, 0, PW, 24); c.fillStyle = '#9fd4ee'; c.font = mono(13); c.fillText(title, 10, 17); c.fillStyle = '#ffb35c'; c.fillRect(PW - 20, 8, 9, 9); }
        draw(); c.restore();
    };
    const INK = ['#7fd0ff', '#c8b6ff', '#ffc98a', '#8ae6bc', '#dfe9ef'];
    page(0, () => { for (let i = 0; i < 16; i++) { let x = 12 + Math.floor(random() * 4) * 18; c.fillStyle = '#35505f'; c.fillRect(2, i * 16.5 + 5, 5, 6); while (x < 330) { const w = 14 + random() * 60; c.fillStyle = INK[Math.floor(random() * 5)]; c.fillRect(x, i * 16.5 + 5, w, 6); x += w + 8; if (random() < .18) break; } } }, '');
    page(1, () => { c.font = mono(12); for (let i = 0; i < 16; i++) { c.fillStyle = '#5f8296'; c.fillText(`02:${String(14 + i).padStart(2, '0')}`, 10, i * 16.5 + 13); c.fillStyle = i % 5 === 2 ? '#ffb35c' : '#8ae6bc'; c.fillRect(64, i * 16.5 + 5, 40, 7); c.fillStyle = '#7f9cad'; c.fillRect(116, i * 16.5 + 6, 90 + random() * 220, 5); } }, '');
    page(2, () => {
        c.strokeStyle = '#183345'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(10, 40 + i * 26); c.lineTo(PW - 10, 40 + i * 26); c.stroke(); }
        ['#58c8ff', '#ffb35c', '#8ae6bc'].forEach((tone, k) => { c.strokeStyle = tone; c.lineWidth = 3; c.beginPath(); let y = 226 - k * 20; for (let x = 10; x < PW - 8; x += 6) { y += (random() - .54 - x / PW * .5) * (9 - k * 2); c.lineTo(x, Math.max(36, Math.min(252, y))); } c.stroke(); });
    }, 'LOSS / CAPABILITY');
    page(3, () => { for (let y = 0; y < 14; y++) for (let x = 0; x < 27; x++) { const v = Math.max(0, Math.sin(x * .7 + y * .3) * Math.cos(y * .9 - x * .16) + random() * .5 - (Math.abs(x - y * 2) > 5 ? .35 : -.4)); c.fillStyle = `hsl(${205 - v * 170} 85% ${10 + Math.min(1, v) * 52}%)`; c.fillRect(9 + x * 16, 34 + y * 16, 14, 14); } }, 'ATTENTION · LAYER 412');
    page(4, () => {
        const at = Array.from({ length: 46 }, () => [30 + random() * 390, 42 + random() * 206]);
        c.lineWidth = 1; at.forEach(([x, y], i) => at.forEach(([u, v], j) => { if (j > i && Math.hypot(x - u, y - v) < 74) { c.strokeStyle = 'rgba(110,190,230,.4)'; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); } }));
        at.forEach(([x, y], i) => { c.fillStyle = i % 9 ? '#7fd0ff' : '#ffb35c'; c.beginPath(); c.arc(x, y, i % 9 ? 3.6 : 7, 0, 7); c.fill(); });
    }, 'CIRCUIT MAP');
    page(5, () => { for (let y = 0; y < 11; y++) for (let x = 0; x < 22; x++) { const v = random(); c.fillStyle = v > .93 ? '#ff6a4a' : v > .7 ? '#ffb35c' : v > .12 ? '#2f9f86' : '#1b3a44'; c.fillRect(10 + x * 19.6, 36 + y * 20.4, 16, 17); } }, 'CHIPS · 2 000 000');
    page(6, () => { c.fillStyle = '#7fd8ff'; for (let i = 0; i < 74; i++) { const h = 6 + Math.abs(Math.sin(i * .55) * Math.sin(i * .21)) * 190; c.fillRect(12 + i * 5.8, 144 - h / 2, 3.6, h); } }, 'JUNO · VOICE');
    page(7, () => {
        c.strokeStyle = '#1f4a5e'; c.lineWidth = 1; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(224, 142, 18 + i * 17, 100, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(16, 42 + i * 18); c.lineTo(432, 42 + i * 18); c.stroke(); }
        for (let i = 0; i < 17; i++) { const x = 40 + random() * 370, y = 50 + random() * 180, u = 40 + random() * 370, v = 50 + random() * 180; c.strokeStyle = i % 4 ? '#58c8ff' : '#ffb35c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + u) / 2, Math.min(y, v) - 40, u, v); c.stroke(); c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fillStyle = '#dff4ff'; c.fill(); }
    }, 'OUTSIDE LINES');
    book = new CanvasTexture(canvas);
    book.colorSpace = SRGBColorSpace; book.anisotropy = 4;
    return book;
}

const tick = (material: ShaderMaterial, time: number) => { material.uniforms.time.value = time; };

/** Pictures on many screens in one draw call. `list` must not change between renders. `white` washes them out, `off` leaves black glass. */
export function Screens({ list, state = 'on', bright = 1.35 }: { list: Lit[]; state?: 'on' | 'off' | 'white' | 'alarm'; bright?: number }) {
    const [shape, paint] = useMemo(() => {
        const all = mergeGeometries(list.map(({ at, turn = 0, lean = 0, w, h, page }) => {
            const g = new PlaneGeometry(w, h).rotateX(lean).rotateY(turn).translate(...at);
            return g.setAttribute('page', new BufferAttribute(new Float32Array(4).fill(page), 1));
        }));
        const material = new ShaderMaterial({
            uniforms: { book: { value: pages() }, time: { value: 0 }, power: { value: 1 }, wash: { value: new Color() }, bright: { value: 1 } },
            vertexShader: 'attribute float page; varying vec2 vUv; varying float vPage; void main() { vUv = uv; vPage = page; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
            fragmentShader: `uniform sampler2D book; uniform float time, power, bright; uniform vec3 wash; varying vec2 vUv; varying float vPage;
                void main() {
                    float p = floor(vPage + .5);
                    vec2 l = vUv;
                    if (p < 1.5) l.y = fract(l.y - floor(time * (p < .5 ? 1.6 : 2.4)) / 16.);
                    vec2 cell = vec2(mod(p, 4.), 1. - floor(p / 4.));
                    vec3 c = texture2D(book, (cell + clamp(l, .012, .988)) / vec2(4., 2.)).rgb;
                    c *= bright * (.93 + .07 * sin(time * 7. + p)) * (1. - .35 * pow(length(vUv - .5) * 1.3, 3.));
                    c = mix(c, wash * (.6 + .4 * vUv.y) + c * .2, step(.01, wash.r + wash.g + wash.b));
                    gl_FragColor = vec4(mix(vec3(.004, .007, .01), c, power), 1.);
                    #include <colorspace_fragment>
                }`,
        });
        return [all, material] as const;
    }, [list]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useEffect(() => {
        paint.uniforms.power.value = state === 'off' ? 0 : 1;
        paint.uniforms.bright.value = bright;
        (paint.uniforms.wash.value as Color).set(state === 'white' ? '#f2f7ff' : state === 'alarm' ? '#c02c18' : '#000000');
    }, [paint, state, bright]);
    useFrame(({ clock }) => tick(paint, clock.elapsedTime));
    return <mesh geometry={shape} material={paint} />;
}

// ─── The wall of light ─────────────────────────────────────────────────────

export type WallMood = 'calm' | 'alarm' | 'off' | 'white' | 'storm';
const WALL: Record<WallMood, [string, string, number]> = {
    calm: ['#123a63', '#57c3ff', 1], alarm: ['#4a120c', '#ff6a3c', 1], off: ['#05070a', '#20303c', .16], white: ['#a9c3da', '#ffffff', 1.5], storm: ['#0a1a2c', '#3f7fae', .4],
};

/** What Juno is thinking, drawn as currents and a voice, on a curved wall `reach` radians wide and `radius` away from `at`. */
export function LedWall({ at, radius, low, high, reach, mood }: { at: Vec3; radius: number; low: number; high: number; reach: number; mood: WallMood }) {
    const shape = useMemo(() => new CylinderGeometry(radius, radius, high - low, 72, 1, true, Math.PI - reach / 2, reach), [radius, low, high, reach]);
    const paint = useMemo(() => new ShaderMaterial({
        side: DoubleSide,
        uniforms: { time: { value: 0 }, deep: { value: new Color() }, live: { value: new Color() }, power: { value: 1 }, wide: { value: radius * reach / (high - low) } },
        vertexShader: 'varying vec2 vUv; void main() { vUv = vec2(1. - uv.x, uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform float time, power, wide; uniform vec3 deep, live; varying vec2 vUv;
            float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
            float fbm(vec2 p) { return noise(p) * .56 + noise(p * 2.03 + 7.) * .28 + noise(p * 4.1 + 3.) * .16; }
            void main() {
                vec2 p = vec2((vUv.x - .5) * wide, vUv.y - .5) * 2.;
                float t = time * .05;
                vec2 warp = vec2(fbm(p * 1.1 + t), fbm(p * 1.1 - t + 4.)) - .5;
                float field = fbm(p * .95 + warp * 2.6 + vec2(t, 0.));
                float w = fwidth(field * 11.) + .03, edge = abs(fract(field * 11.) - .5);
                float line = (1. - smoothstep(.02, .02 + w * 1.5, edge)) * smoothstep(.95, .25, abs(p.y));
                float pulse = pow(noise(vec2(field * 20. - time * .9, floor(field * 11.) * 3.7)), 3.) * 2.6;
                vec3 c = deep * (.34 + field * .75 - .16 * abs(p.y));
                c += live * line * (.16 + pulse * .7);
                float env = exp(-p.x * p.x * .16);
                for (int i = 0; i < 3; i++) {
                    float k = float(i), y = env * (.34 - k * .07) * sin(p.x * (3.4 + k * 1.7) + time * (1.7 + k * .6)) * sin(p.x * .7 - time * .45 + k) * (.5 + .7 * noise(vec2(time * 1.7, k)));
                    c += live * .011 / (abs(p.y - y) + .012) * (.5 - k * .12);
                }
                vec2 g = vec2(p.x * 9., vUv.y * 20.);
                float bar = step(fract(g.x), .62) * step(vUv.y, .05 + .1 * noise(vec2(floor(g.x), floor(time * 3.) * .7))) * step(.02, vUv.y);
                c += live * bar * .42;
                float seam = smoothstep(.0, .012, abs(fract(vUv.x * 9. + .5) - .5)) * smoothstep(.0, .012, abs(fract(vUv.y * 3. + .5) - .5));
                c *= power * mix(.72, 1., seam);
                gl_FragColor = vec4(c, 1.);
                #include <colorspace_fragment>
            }`,
    }), [radius, high, low, reach]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useEffect(() => {
        const [deep, live, power] = WALL[mood];
        (paint.uniforms.deep.value as Color).set(deep); (paint.uniforms.live.value as Color).set(live); paint.uniforms.power.value = power;
    }, [paint, mood]);
    useFrame(({ clock }) => tick(paint, clock.elapsedTime));
    return <mesh geometry={shape} material={paint} position={[at[0], at[1] + (low + high) / 2, at[2]]} />;
}

// ─── Lamps on the server cabinets ──────────────────────────────────────────

/** Rows of blinking lamps in front of every cabinet placed by `spots` (see `buildRack`). */
export function RackLamps({ spots, tones, rate = 1, power = 1 }: { spots: Spot[]; tones: [string, string]; rate?: number; power?: number }) {
    const shape = useMemo(() => new PlaneGeometry(.54, 1.98).translate(0, 1.07, .507), []);
    const [one, two] = tones;
    const paint = useMemo(() => new ShaderMaterial({
        transparent: true, depthWrite: false, blending: AdditiveBlending,
        uniforms: { time: { value: 0 }, one: { value: new Color(one) }, two: { value: new Color(two) }, rate: { value: rate }, power: { value: power } },
        vertexShader: 'varying vec2 vUv; varying float vSeed; void main() { vUv = uv; vSeed = fract(dot(instanceMatrix[3].xz, vec2(3.17, 7.31))) * 90.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform float time, rate, power; uniform vec3 one, two; varying vec2 vUv; varying float vSeed;
            float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            void main() {
                vec2 g = vUv * vec2(14., 21.), id = floor(g), f = fract(g) - .5;
                float a = hash(id + vSeed), live = step(.42, a) * step(id.x, 9.);
                float beat = mix(1., step(.35, hash(vec2(floor(time * rate * (2. + a * 9.)), a * 57.))), step(.6, a));
                float dot_ = smoothstep(.34, .2, max(abs(f.x) * .8, abs(f.y) * 1.7));
                float strip = step(12., id.x) * smoothstep(.42, .3, abs(f.y)) * step(id.x, 12.5);
                float haze = .05 * (.4 + hash(vec2(id.y, vSeed)));
                vec3 tone = mix(one, two, step(.82, a));
                gl_FragColor = vec4(tone * (dot_ * live * beat * 1.7 + haze + strip * .5) * power, 1.);
                #include <colorspace_fragment>
            }`,
    }), [one, two, rate, power]);
    useEffect(() => () => shape.dispose(), [shape]);
    useEffect(() => () => paint.dispose(), [paint]);
    const place = useCallback((mesh: InstancedMesh | null) => {
        if (!mesh) return;
        poses(spots).forEach((m, i) => mesh.setMatrixAt(i, m));
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [spots]);
    useFrame(({ clock }) => tick(paint, clock.elapsedTime));
    return <instancedMesh key={spots.length} ref={place} args={[shape, paint, spots.length]} />;
}
