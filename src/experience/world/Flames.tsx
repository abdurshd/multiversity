/* Fire and smoke for every scene. Each fire is two draw calls, its logs and one cloud of flame, sparks and smoke, and each
   column of smoke is one. Everything moves in the shader, so a burning street costs no more script time than a dark one. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
    Color, CustomBlending, CylinderGeometry, DodecahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor,
    PlaneGeometry, ShaderMaterial, Sphere, UniformsLib, UniformsUtils, Vector3, type PointLight,
} from 'three';
import { join, piece } from '../battle/machines';

type Spot = [number, number, number];
/** Seconds, shared by all flames. */
const clock = { value: 0 };

const NOISE = /* glsl */ `
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.3) * .28 + noise(p * 4.3 + 1.7) * .17; }
`;
/** Haze for colours already multiplied by their cover. */
const VEIL = /* glsl */ `
    #ifdef USE_FOG
        #ifdef FOG_EXP2
            float veil = 1. - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
        #else
            float veil = smoothstep(fogNear, fogFar, vFogDepth);
        #endif
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * gl_FragColor.a, veil);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>`;

/** Quads for the shader to place: `puff` holds the kind, a place in its cycle and two chances. */
function cloud(puffs: number[], centre: Vector3, reach: number) {
    const quad = new PlaneGeometry(1, 1), g = new InstancedBufferGeometry();
    g.index = quad.index;
    g.setAttribute('position', quad.attributes.position);
    g.setAttribute('uv', quad.attributes.uv);
    g.setAttribute('puff', new InstancedBufferAttribute(new Float32Array(puffs), 4));
    g.instanceCount = puffs.length / 4;
    g.boundingSphere = new Sphere(centre, reach);
    return g;
}

const chance = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

let hearth: ReturnType<typeof makeHearth> | null = null;
function makeHearth() {
    const logs = join([
        ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2, r = .12 + chance(i) * .05; return piece(new DodecahedronGeometry(r, 0), i % 3 ? '#6e675c' : '#585249', [Math.cos(a) * .66, .08, Math.sin(a) * .66], [i, i * 2, 0]); }),
        ...[.4, 1.5, 2.5, 3.6].map((a, i) => piece(new CylinderGeometry(.06, .085, 1.05, 7), i % 2 ? '#33251a' : '#40301f', [0, .15 + i * .02, 0], [.12, a, Math.PI / 2.3])),
        piece(new CylinderGeometry(.44, .5, .06, 12), '#1f1a17', [0, .03, 0]),
    ]);
    const puffs: number[] = [];
    for (let i = 0; i < 4; i++) puffs.push(2, i / 4, chance(i + 40), chance(i + 50));
    for (let i = 0; i < 4; i++) puffs.push(0, chance(i), i ? (i - 2) * .2 : 0, i ? .62 + chance(i + 5) * .22 : 1);
    for (let i = 0; i < 14; i++) puffs.push(1, i / 14, chance(i + 20), chance(i + 60));
    const flame = new ShaderMaterial({
        transparent: true, depthWrite: false, fog: true, premultipliedAlpha: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
        uniforms: { ...UniformsUtils.clone(UniformsLib.fog), time: clock },
        vertexShader: /* glsl */ `attribute vec4 puff; uniform float time; varying vec2 vUv; varying vec4 vPuff; varying float vLife, vSeed;
            #ifdef USE_FOG
                varying float vFogDepth;
            #endif
            void main() {
                vUv = uv; vPuff = puff;
                float big = length(modelMatrix[1].xyz), seed = fract(modelMatrix[3].x * .137 + modelMatrix[3].z * .311) * 17.; vSeed = seed + puff.y * 9.;
                vec3 at; vec2 size;
                if (puff.x < .5) { vLife = 0.; at = vec3(puff.z, .08, puff.z * .4); size = vec2(1.25, 2.1) * puff.w; }
                else if (puff.x < 1.5) {
                    vLife = fract(time * (.34 + puff.z * .3) + puff.y + seed);
                    float a = time * 2.2 + puff.y * 40. + seed;
                    at = vec3(sin(a) * (.12 + vLife * .4), .25 + vLife * 3.1, cos(a * .8) * (.12 + vLife * .4)); size = vec2(.045 + puff.w * .03) * (1. - vLife * .6);
                } else {
                    vLife = fract(time * .2 + puff.y + seed);
                    at = vec3(sin(time * .6 + puff.z * 9.) * .3 + vLife * vLife * .9, 1.5 + vLife * 3.8, puff.w * .4 - .2); size = vec2(.8 + vLife * 2.1);
                }
                vec4 eye = modelViewMatrix * vec4(at, 1.);
                vec2 corner = position.xy * size * big;
                // flames stand upright, sparks and smoke face the lens
                if (puff.x < .5) { vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz; eye.xyz += vec3(corner.x, 0., 0.) + up * (position.y + .5) * size.y * big; }
                else eye.xy += corner;
                #ifdef USE_FOG
                    vFogDepth = -eye.z;
                #endif
                gl_Position = projectionMatrix * eye;
            }`,
        fragmentShader: `uniform float time; varying vec2 vUv; varying vec4 vPuff; varying float vLife, vSeed;\n#include <fog_pars_fragment>\n${NOISE}` + /* glsl */ `
            void main() {
                vec2 q = vUv * 2. - 1.;
                if (vPuff.x < .5) {
                    float y = vUv.y, n = fbm(vec2(q.x * 1.5 + vSeed, y * 2.1 - time * 1.9)), fine = noise(vec2(q.x * 5. - vSeed, y * 5. - time * 3.6));
                    float x = q.x + (n - .5) * 1.1 * y + (fine - .5) * .28 * y;
                    float wide = .66 * pow(min(1., y * 5. + .35), .6) * (1. - y * .72);
                    float body = smoothstep(0., .55, 1. - abs(x) / wide) * smoothstep(1., .5, y + (n - .45) * .75) * smoothstep(0., .06, y);
                    if (body < .01) discard;
                    float heat = body * (1.25 - y * 1.05);
                    vec3 tone = mix(vec3(1.7, .2, .03), vec3(3.1, 1.02, .14), smoothstep(.12, .55, heat));
                    tone = mix(tone, vec3(3.9, 2.7, 1.05), smoothstep(.55, 1.05, heat));
                    gl_FragColor = vec4(tone * body, body * .35);
                } else if (vPuff.x < 1.5) {
                    float dot_ = smoothstep(1., .2, length(q)) * (1. - vLife);
                    gl_FragColor = vec4(vec3(4., 1.5, .35) * dot_, dot_ * .4);
                } else {
                    float n = fbm(q * 1.6 + vSeed + time * .06), a = smoothstep(1., .1, length(q) + (n - .5) * .8) * smoothstep(0., .18, vLife) * (1. - vLife) * .36;
                    if (a < .004) discard;
                    gl_FragColor = vec4(mix(vec3(.07, .065, .062), vec3(.16, .155, .15), vUv.y * n * 1.6) * a, a);
                }
                ${VEIL}
            }`,
    });
    return { logs, bed: new MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }), cloud: cloud(puffs, new Vector3(0, 2.6, 0), 3.8), flame };
}

/** Logs in a ring of stones, tongues of flame, sparks, a little smoke and a flickering light. */
export function Fire({ position = [0, 0, 0], scale = 1 }: { position?: Spot; scale?: number }) {
    const light = useRef<PointLight>(null);
    const parts = hearth ??= makeHearth();
    const beat = position[0] * 1.7 + position[2] * .9;
    useFrame(state => {
        clock.value = state.clock.elapsedTime;
        const t = clock.value * 9 + beat;
        if (light.current) light.current.intensity = 16 * scale * (1 + Math.sin(t) * .16 + Math.sin(t * 2.7) * .1);
    });
    return <group position={position}>
        <group scale={scale}>
            <mesh geometry={parts.logs} material={parts.bed} dispose={null} />
            <mesh geometry={parts.cloud} material={parts.flame} dispose={null} renderOrder={2} userData={AIRY} />
        </group>
        <pointLight ref={light} position={[0, 1.3 * scale, 0]} color="#ff9a3d" intensity={16 * scale} distance={26 * scale} decay={2} />
    </group>;
}
const AIRY = { airy: true };

/** Smoke rising from something large and leaning with the wind. */
export function SmokeColumn({ at, height = 30, color = '#4a4644', spread = 1, count = 14 }: { at: Spot; height?: number; color?: string; spread?: number; count?: number }) {
    const [x, , z] = at;
    const [shape, material] = useMemo(() => {
        const puffs: number[] = [];
        for (let i = 0; i < count; i++) puffs.push(0, i / count, chance(i + x * 13 + z * 7) - .5, chance(i * 3.7 + x));
        return [cloud(puffs, new Vector3(height * .15, height * .5, 0), height * .85 + 4 * spread), new ShaderMaterial({
            transparent: true, depthWrite: false, fog: true, premultipliedAlpha: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
            uniforms: { ...UniformsUtils.clone(UniformsLib.fog), time: clock, paint: { value: new Color(color) }, tall: { value: height }, spread: { value: spread } },
            vertexShader: /* glsl */ `attribute vec4 puff; uniform float time, tall, spread; varying vec2 vUv; varying float vLife, vSeed;
                #ifdef USE_FOG
                    varying float vFogDepth;
                #endif
                void main() {
                    float life = fract(puff.y + time * .12), big = length(modelMatrix[1].xyz); vLife = life; vSeed = puff.w * 40.;
                    vec4 eye = modelViewMatrix * vec4(puff.z * life * tall * .5 + life * life * tall * .25, life * tall, puff.z * 4., 1.);
                    float a = puff.w * 6.28 + life * (puff.z * 2.4), s = sin(a), c = cos(a);
                    vUv = uv; eye.xy += mat2(c, s, -s, c) * position.xy * (3.4 + life * tall * .48) * spread * big;
                    #ifdef USE_FOG
                        vFogDepth = -eye.z;
                    #endif
                    gl_Position = projectionMatrix * eye;
                }`,
            fragmentShader: `uniform vec3 paint; uniform float time; varying vec2 vUv; varying float vLife, vSeed;\n#include <fog_pars_fragment>\n${NOISE}` + /* glsl */ `
                void main() {
                    vec2 q = vUv * 2. - 1.; float n = fbm(q * 1.5 + vSeed + time * .04);
                    float a = smoothstep(1., .15, length(q) + (n - .5) * .9) * smoothstep(0., .08, vLife) * smoothstep(1., .55, vLife) * .62;
                    if (a < .004) discard;
                    gl_FragColor = vec4(paint * (.62 + n * .85) * a, a);
                    ${VEIL}
                }`,
        })] as const;
    }, [x, z, height, color, spread, count]);
    useEffect(() => () => { shape.dispose(); material.dispose(); }, [shape, material]);
    useFrame(state => { clock.value = state.clock.elapsedTime; });
    return <mesh position={at} geometry={shape} material={material} renderOrder={2} userData={AIRY} />;
}
