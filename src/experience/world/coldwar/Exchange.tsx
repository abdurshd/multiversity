/* The night the missiles fly: first they leave Cuba on pillars of fire, then a northern city burns under the cloud. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
    AdditiveBlending, BoxGeometry, BufferAttribute, Color, ConeGeometry, CustomBlending, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, OneFactor,
    OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Sphere, Vector3, type PointLight,
} from 'three';
import type { Vec3 } from '../../types';
import { join, piece } from '../../battle/machines';
import { jolt } from '../../director/shake';
import { flash } from '../../look/flash';
import { Mood } from '../../look/Mood';
import { Fire, SmokeColumn } from '../Flames';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { MushroomCloud } from './Blast';
import { buildLaunchArm, buildRocket } from './machines';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const NOISE = /* glsl */ `
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.3) * .28 + noise(p * 4.3 + 1.7) * .17; }
`;

/** Height and lean of a missile `t` seconds after it leaves its table: slow at first, then away over the pole. */
const HIGH = 'float high(float t) { return t * t * (.95 + t * .1); }';
const highAt = (t: number) => t * t * (.95 + t * .1);
const TAIL = 190, SPAN = 15;

function buildTrail(seed: number) {
    const quad = new PlaneGeometry(1, 1), g = new InstancedBufferGeometry(), rand = mulberry32(seed), puffs = new Float32Array(TAIL * 4);
    g.index = quad.index;
    g.setAttribute('position', quad.attributes.position);
    g.setAttribute('uv', quad.attributes.uv);
    // moment of birth, two chances, and 1 for the smoke that rolls out over the ground
    for (let i = 0; i < TAIL; i++) puffs.set([i < 46 ? i / 46 * 2.6 : (i - 46) / (TAIL - 46) * SPAN, rand(), rand(), i < 46 ? 1 : 0], i * 4);
    g.setAttribute('puff', new InstancedBufferAttribute(puffs, 4));
    g.instanceCount = TAIL;
    g.boundingSphere = new Sphere(new Vector3(0, 200, -60), 420);
    return g;
}

const trailMaterial = () => new ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { age: { value: 0 }, lean: { value: new Vector3() } },
    vertexShader: /* glsl */ `attribute vec4 puff; uniform float age; uniform vec3 lean; varying vec2 vUv; varying float vOld, vSeed, vGround, vHot, vUp; ${HIGH}
        void main() {
            float old = age - puff.x; vOld = old; vSeed = puff.y * 40.; vGround = puff.w; vUv = uv;
            float up = high(puff.x) * (1. - puff.w); vUp = up;
            vec3 at = vec3(0., up, 0.) + lean * up * up;
            float a = puff.y * 6.283, wide;
            if (puff.w > .5) {
                float out1 = 1. - exp(-max(old, 0.) * .55);
                at += vec3(cos(a), 0., sin(a)) * out1 * (7. + puff.z * 21.); at.y += 1.6 + puff.z * 3. + old * (.35 + puff.z * .7);
                wide = 5. + out1 * 11. + old * .5;
                vHot = exp(-old * 1.1) + .5 * exp(-age * .32) * exp(-out1 * 2.5);
            } else {
                at += vec3(cos(a), sin(a * 3.) * .5, sin(a)) * (.5 + max(old, 0.) * .72) * puff.z; at.x += old * .8;
                wide = 4.6 + pow(max(old, 0.), .72) * 4.6;
                vHot = exp(-old * 3.2) * 1.5;
            }
            vec4 eye = modelViewMatrix * vec4(at, 1.);
            float turn = a + old * (puff.z - .5) * .5, s = sin(turn), c = cos(turn);
            eye.xy += mat2(c, s, -s, c) * position.xy * wide * step(0., old);
            gl_Position = projectionMatrix * eye;
        }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying float vOld, vSeed, vGround, vHot, vUp; uniform float age; ${NOISE}
        void main() {
            if (vOld <= 0.) discard;
            vec2 q = vUv * 2. - 1.;
            float n = fbm(q * 1.7 + vSeed + vOld * .05), body = smoothstep(1., .1, length(q) + (n - .5) * 1.15);
            float a = body * smoothstep(0., .12, vOld) * mix(.78, .42, vGround) * exp(-vOld * .05);
            if (a < .004) discard;
            // the fires below and the engines above light the smoke; what is left over is night
            vec3 smoke = mix(vec3(.028, .026, .032), vec3(.62, .37, .24), smoothstep(.2, .85, n) * (.3 + .7 * exp(-vUp * .01)));
            smoke += vec3(4.2, 1.5, .42) * vHot * smoothstep(.3, .75, n + .2) * (vGround > .5 ? .55 : 1.);
            gl_FragColor = vec4(smoke * a, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
        }`,
});

const flameShape = () => {
    const g = new ConeGeometry(1, 1, 18, 6, true).rotateX(Math.PI).translate(0, -.5, 0), y = g.attributes.position, paint = new Float32Array(y.count * 3);
    for (let i = 0; i < y.count; i++) { const k = 1 + y.getY(i); new Color('#ff8a2a').lerp(new Color('#fff4d8'), k * k).multiplyScalar(k * k * 7).toArray(paint, i * 3); }
    g.setAttribute('color', new BufferAttribute(paint, 3));
    return g;
};

/** One R-12 on its way. `ahead` is how long it had been flying when the scene opens. */
function Launch({ at, heading, ahead, lean, seed }: { at: Vec3; heading: number; ahead: number; lean: Vec3; seed: number }) {
    const body = useRef<Group>(null), fire = useRef<Mesh>(null), lamp = useRef<PointLight>(null), halo = useRef<Mesh>(null);
    const [trail, smoke, flame] = useMemo(() => [buildTrail(seed), trailMaterial(), flameShape()] as const, [seed]);
    useEffect(() => { smoke.uniforms.lean.value.set(...lean); }, [smoke, lean]);
    useEffect(() => () => { trail.dispose(); smoke.dispose(); flame.dispose(); }, [trail, smoke, flame]);
    const born = useRef<number | null>(null);
    useFrame(({ clock, camera }) => {
        born.current ??= clock.elapsedTime;
        const age = clock.elapsedTime - born.current + ahead, t = Math.max(0, age);
        smoke.uniforms.age.value = age;
        const up = highAt(t), rocket = body.current;
        if (!rocket) return;
        rocket.position.set(lean[0] * up * up, up, lean[2] * up * up);
        rocket.rotation.set(Math.atan(2 * lean[2] * up), 0, -Math.atan(2 * lean[0] * up));
        rocket.visible = up < 900;
        const burn = age > 0 ? 1 : 0, flicker = 1 + Math.sin(clock.elapsedTime * 71 + seed) * .12 + Math.sin(clock.elapsedTime * 43) * .1;
        fire.current?.scale.set(1.5 * burn, (11 + Math.min(9, t * 3)) * flicker * burn, 1.5 * burn);
        if (halo.current) { halo.current.quaternion.copy(rocket.quaternion).invert().multiply(camera.quaternion); halo.current.scale.setScalar(burn * (26 + Math.min(20, t * 4)) * flicker); }
        if (lamp.current) { lamp.current.position.set(rocket.position.x, Math.max(5, up - 3), rocket.position.z); lamp.current.intensity = burn * 5200 * flicker * Math.exp(-up * .006); }
        if (age > 0 && age < 5 && !still()) jolt(.012);
    });
    return <group position={at} rotation={[0, heading, 0]}>
        <Model build={buildLaunchArm} scale={1.8} roughness={.6} metalness={.12} />
        <group rotation={[0, -heading, 0]}>
            <group ref={body}>
                <Model build={buildRocket} position={[0, 3, 0]} scale={1.8} roughness={.45} metalness={.2} />
                <mesh ref={fire} geometry={flame} position={[0, 3.4, 0]}><meshBasicMaterial vertexColors transparent blending={AdditiveBlending} depthWrite={false} side={DoubleSide} fog={false} /></mesh>
                <mesh ref={halo} position={[0, 0, 0]}><planeGeometry /><meshBasicMaterial map={softSprite()} color="#ff9a48" transparent opacity={.55} blending={AdditiveBlending} depthWrite={false} fog={false} /></mesh>
            </group>
            <mesh geometry={trail} material={smoke} renderOrder={3} frustumCulled={false} />
            <pointLight ref={lamp} color="#ff9a4a" distance={260} decay={1.5} intensity={0} />
        </group>
    </group>;
}

/** Sparks of others, far beyond the hills, each drawing its thread over the sky. */
function FarLaunches() {
    const group = useRef<Group>(null);
    const [threads, thread] = useMemo(() => {
        const rand = mulberry32(808), list = Array.from({ length: 7 }, (_, i) => ({ x: -420 + i * 135 + rand() * 60, z: -560 - rand() * 260, late: rand() * 9, bend: (rand() - .5) * .5, pace: 12 + rand() * 9 }));
        const ribbon = new PlaneGeometry(1, 1, 1, 30).translate(0, .5, 0);
        return [list, ribbon] as const;
    }, []);
    const paint = useMemo(() => threads.map(() => new ShaderMaterial({
        transparent: true, depthWrite: false, side: DoubleSide, uniforms: { tall: { value: 1 }, bend: { value: 0 } },
        vertexShader: 'uniform float tall, bend; varying vec2 vUv; void main() { vUv = uv; vec3 p = vec3(position.x * (2.2 + (1. - uv.y) * 7.) + bend * uv.y * uv.y * tall, uv.y * tall, 0.); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
        fragmentShader: `varying vec2 vUv; void main() { float edge = smoothstep(0., .5, vUv.x) * smoothstep(1., .5, vUv.x), tip = pow(vUv.y, 26.); vec3 c = mix(vec3(.3, .15, .1), vec3(.62, .34, .2), vUv.y) + vec3(9., 4., 1.4) * tip; gl_FragColor = vec4(c, edge * (.16 + vUv.y * .5 + tip));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
        }`,
    })), [threads]);
    useEffect(() => () => { thread.dispose(); paint.forEach(p => p.dispose()); }, [thread, paint]);
    const born = useRef<number | null>(null);
    useFrame(({ clock }) => {
        born.current ??= clock.elapsedTime;
        const t = clock.elapsedTime - born.current + 7;
        threads.forEach(({ late, bend, pace }, i) => {
            const go = Math.max(.01, t - late);
            paint[i].uniforms.tall.value = Math.min(620, go * pace + go * go * 1.4);
            paint[i].uniforms.bend.value = bend;
        });
    });
    return <group ref={group}>{threads.map(({ x, z }, i) => <mesh key={x} position={[x, 0, z]} geometry={thread} material={paint[i]} frustumCulled={false} renderOrder={1} />)}</group>;
}

const WAY: Vec3 = [.0009, 0, -.0021];

export function MissilesAway() {
    return <>
        <Mood top="#080a12" horizon="#3a2320" sun="#ff8a4a" sunAt={DUSK} glare="#ff9a5c" cover={.82} clouds="bank" high={0} night film="fire" power={.5} />
        <Launch at={[-17, 0, -60]} heading={.22} ahead={1.3} lean={WAY} seed={5} />
        <Launch at={[24, 0, -74]} heading={-.3} ahead={-2.1} lean={WAY} seed={9} />
        <Launch at={[-78, 0, -128]} heading={.4} ahead={4.6} lean={WAY} seed={14} />
        <Launch at={[96, 0, -150]} heading={-.2} ahead={3} lean={WAY} seed={21} />
        <FarLaunches />
    </>;
}
const DUSK: [number, number, number] = [30, 7, -100];

// ─── The city ──────────────────────────────────────────────────────────────

/** Blocks of a northern city, gutted: walls without roofs, empty windows with fire behind them. */
function buildRuins(seed: number) {
    const rand = mulberry32(seed), dark: ReturnType<typeof piece>[] = [], hot: ReturnType<typeof piece>[] = [];
    const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
    for (let row = 0; row < 15; row++) for (let col = -9; col <= 9; col++) {
        const x = col * 34 + (rand() - .5) * 8, z = -34 - row * 38 - (rand() - .5) * 9, near = row < 4;
        // the avenue the picture looks along
        if (Math.abs(col) < 1 || rand() < .07) continue;
        const w = 17 + rand() * 10, d = 15 + rand() * 10, tall = (14 + rand() * 26) * (rand() < .14 ? 1.9 : 1), shade = ['#2a2523', '#332c28', '#231f1f', '#3a312b'][Math.floor(rand() * 4)], side = col < 0 ? 1 : -1;
        if (!near) {
            const cut = 3 + Math.floor(rand() * 3);
            for (let i = 0; i < cut; i++) dark.push(piece(box(w / cut, tall * (.55 + rand() * .45), d), shade, [x - w / 2 + (i + .5) * w / cut, 0, z]).translate(0, tall * .4, 0));
            if (rand() < .5) hot.push(piece(box(.3, 1.6 + rand() * 5, 1.6 + rand() * 6), '#ff6a1c', [x + side * (w / 2 + .05), tall * (.2 + rand() * .5), z + (rand() - .5) * d * .6]));
            continue;
        }
        // near the lens the walls stand open: piers and floors with the burning rooms behind
        const floors = Math.max(3, Math.round(tall / 5)), bays = Math.round(d / 3.6);
        const lost = Array.from({ length: bays + 1 }, (_, i) => Math.max(1, floors - Math.floor(Math.abs(Math.sin(i * 1.7 + col + row * 3)) * floors * .55)));
        for (let b = 0; b <= bays; b++) dark.push(piece(box(1, lost[b] * 5, 1.5), shade, [x + side * w / 2, lost[b] * 2.5, z - d / 2 + b * d / bays]));
        for (let b = 0; b < bays; b++) for (let f = 0; f < Math.min(lost[b], lost[b + 1]); f++) {
            const mid = z - d / 2 + (b + .5) * d / bays;
            dark.push(piece(box(.9, 1.7, d / bays), shade, [x + side * w / 2, f * 5 + 4.4, mid]));
            if (rand() < .34) hot.push(piece(box(.2, 3, d / bays - 1.4), ['#ff7a22', '#ff5a14', '#ffa040'][Math.floor(rand() * 3)], [x + side * (w / 2 - 2.6), f * 5 + 2, mid]));
        }
        dark.push(piece(box(w * .82, tall * .72, d * .96), '#161313', [x - side * w * .12, tall * .36, z]));
        for (let i = 0; i < 9; i++) { const s = 1 + rand() * 2.6; dark.push(piece(box(s * 1.6, s, s), shade, [x + side * (w / 2 + 1 + rand() * 6), s * .3, z + (rand() - .5) * d], [rand(), rand() * 3, rand()])); }
    }
    return [join(dark), join(hot)] as const;
}

/** The front of the blast: a wall of dust that runs out over the roofs towards the lens. */
function Shock({ from }: { from: Vec3 }) {
    const ring = useRef<Mesh>(null), born = useRef<number | null>(null), felt = useRef(false);
    const material = useMemo(() => new ShaderMaterial({
        transparent: true, depthWrite: false, side: DoubleSide, uniforms: { age: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec2 vUv; uniform float age; ${NOISE}
            void main() { float n = fbm(vec2(vUv.x * 90., vUv.y * 2.5 - age * 1.4)); float a = smoothstep(1., .1, vUv.y + (n - .5) * .9) * smoothstep(0., .04, vUv.y) * .8 * exp(-age * .22);
                gl_FragColor = vec4(mix(vec3(.05, .03, .025), vec3(.75, .3, .12), n * n), a);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    }), []);
    useEffect(() => () => material.dispose(), [material]);
    useFrame(({ clock }) => {
        born.current ??= clock.elapsedTime;
        const t = clock.elapsedTime - born.current, wide = 90 + 175 * t;
        material.uniforms.age.value = t;
        ring.current?.scale.set(wide, 34 + t * 5, wide);
        if (ring.current) ring.current.visible = wide < 1500;
        if (!felt.current && wide > Math.hypot(from[0], from[2]) - 40) { felt.current = true; if (!still()) jolt(.85); }
    });
    return <mesh ref={ring} position={from} material={material} renderOrder={4}><cylinderGeometry args={[1, 1, 1, 96, 1, true]} /></mesh>;
}

const FIRES: [number, number, number, number][] = [[-31, -52, 34, 1], [34, -78, 44, 1.2], [-60, -128, 70, 1.7], [66, -160, 84, 1.9], [-36, -210, 90, 2], [120, -270, 130, 2.8], [-150, -300, 140, 3], [40, -330, 120, 2.4], [-250, -210, 120, 2.6], [250, -200, 120, 2.8]];
const GLOWS: Vec3[] = [[-11, 8, -40], [12, 9, -78], [-12, 9, -140], [12, 10, -200]];
const BLAZES: [number, number, number, number][] = [[-17, 0, -30, 5], [19, 0, -62, 6.5], [-20, 0, -104, 7], [22, 0, -150, 9], [14, 0, -20, 3]];
const GROUND_ZERO: Vec3 = [-40, 0, -900], FIREBALL: [number, number, number] = [-40, 21, -900];

export function BurningCity() {
    const [walls, fires] = useMemo(() => buildRuins(77), []);
    const paint = useMemo(() => [new MeshStandardMaterial({ vertexColors: true, roughness: .96 }), new MeshBasicMaterial({ vertexColors: true, color: new Color(2.6, 2.6, 2.6) })] as const, []);
    const embers = useRef<Group>(null);
    useEffect(() => () => { walls.dispose(); fires.dispose(); paint.forEach(p => p.dispose()); }, [walls, fires, paint]);
    useEffect(() => { if (!still()) flash.power = 5; }, []);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        paint[1].color.setScalar(2.3 + Math.sin(t * 7.3) * .4 + Math.sin(t * 17) * .3);
        embers.current?.children.forEach((lamp, i) => { (lamp as PointLight).intensity = 900 + Math.sin(t * (9 + i) + i) * 210; });
    });
    return <group>
        <Mood top="#07060a" horizon="#5c2411" sun="#ff6a26" sunAt={FIREBALL} glare="#ff7a3a" cover={.96} clouds="bank" high={0} night={false} film="ash" power={.85} burnt />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow><planeGeometry args={[7000, 7000]} /><meshStandardMaterial color="#1d1917" roughness={.9} /></mesh>
        <mesh geometry={walls} material={paint[0]} castShadow receiveShadow />
        <mesh geometry={fires} material={paint[1]} />
        <MushroomCloud at={GROUND_ZERO} size={7.2} haze={.05} dark={.42} />
        <MushroomCloud at={[620, 0, -1700]} size={5.4} haze={.42} dark={.6} delay={-3} />
        <MushroomCloud at={[-860, 0, -1500]} size={4.4} haze={.4} dark={.6} delay={1.4} />
        <Shock from={GROUND_ZERO} />
        {FIRES.map(([x, z, tall, wide]) => <SmokeColumn key={x} at={[x, 2, z]} height={tall} spread={wide} color="#1c1513" count={12} />)}
        {BLAZES.map(([x, y, z, scale]) => <Fire key={z} position={[x, y, z]} scale={scale} />)}
        <group ref={embers}>{GLOWS.map(at => <pointLight key={at[2]} position={at} color="#ff7a2c" distance={90} decay={1.7} />)}</group>
    </group>;
}
