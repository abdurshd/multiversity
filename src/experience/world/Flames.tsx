/* Fire and smoke for every scene. Each fire is two draw calls, its logs and one cloud of flame, sparks and smoke, and each
   column of smoke is one. Everything moves in the shader, so a burning street costs no more script time than a dark one. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
    Color, CustomBlending, CylinderGeometry, DodecahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor,
    PlaneGeometry, ShaderMaterial, Sphere, UniformsLib, UniformsUtils, Vector3, type PointLight,
} from 'three';
import { join, piece } from '../battle/machines';
import { PUFF, PUFF_AT, puffSheet, smokeLight } from '../look/puffs';
import { breeze, GUST, wind } from '../look/gust';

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
export function SmokeColumn({ at, height = 30, color = '#4a4644', spread = 1, count = 14, strength = .62 }: { at: Spot; height?: number; color?: string; spread?: number; count?: number; strength?: number }) {
    const [x, , z] = at;
    const [shape, material] = useMemo(() => {
        const puffs: number[] = [];
        // more, smaller clouds make one body; far ones first keeps the column whole
        const many = Math.round(count * 1.8);
        for (let i = 0; i < many; i++) puffs.push(0, i / many, chance(i + x * 13 + z * 7) - .5, chance(i * 3.7 + x));
        return [cloud(puffs, new Vector3(height * .35, height * .5, 0), height * 1.05 + 4 * spread), new ShaderMaterial({
            transparent: true, depthWrite: false, fog: true, premultipliedAlpha: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
            uniforms: { ...UniformsUtils.clone(UniformsLib.fog), wind, breeze, time: clock, puffs: { value: puffSheet() }, ...smokeLight, paint: { value: new Color(color) }, tall: { value: height }, spread: { value: spread }, strength: { value: strength } },
            vertexShader: /* glsl */ `attribute vec4 puff; uniform float time, tall, spread; varying vec2 vUv, vTurn; varying float vLife, vSeed; varying vec3 vEye;\n${GUST}
                #ifdef USE_FOG
                    varying float vFogDepth;
                #endif
                void main() {
                    float life = fract(puff.y + time * .075), big = length(modelMatrix[1].xyz), t = time * .35 + puff.w * 9.; vLife = life; vSeed = puff.w * 40.;
                    // it climbs fast and narrow, then bends over in the wind and spreads
                    float up = 1. - pow(1. - life, 1.7);
                    vec2 lee = normalize(vec2(dot(modelMatrix[0].xz, breeze.xy), dot(modelMatrix[2].xz, breeze.xy)) + 1e-5), over = lee * life * life * tall * (.16 + .62 * min(1.3, breeze.z));
                    vec4 eye = modelViewMatrix * vec4(puff.z * up * tall * .2 + over.x + sin(t) * up * spread, up * tall * (1. - .22 * min(1.3, breeze.z)), puff.z * 3. * up * spread + cos(t * .8) * up * spread + over.y, 1.);
                    float a = puff.w * 6.28 + life * puff.z * 1.4, s = sin(a), c = cos(a);
                    vTurn = vec2(c, s); vUv = uv;
                    vec2 q = position.xy * (1.7 + pow(life, .8) * tall * .42) * spread * big;
                    eye.xy += vec2(q.x * c - q.y * s, q.x * s + q.y * c);
                    vEye = eye.xyz;
                    #ifdef USE_FOG
                        vFogDepth = -eye.z;
                    #endif
                    gl_Position = projectionMatrix * eye;
                }`,
            fragmentShader: `uniform vec3 paint; uniform float time, strength; varying vec2 vUv, vTurn; varying float vLife, vSeed; varying vec3 vEye;\n#include <fog_pars_fragment>\n${PUFF}\n${PUFF_AT}` + /* glsl */ `
                void main() {
                    vec4 lump = texture2D(puffs, puffAt(vUv, vSeed));
                    float rub = vLife * .8 - .32, a = lump.a * smoothstep(rub, rub + .4, lump.b) * smoothstep(0., .05, vLife) * pow(1. - vLife, .9) * 1.32 * strength;
                    if (a < .004) discard;
                    vec3 tone = paint * (.8 + vLife * .5) * puffLight(lump, vEye, vTurn, 1. - a) + vec3(.9, .3, .06) * exp(-vLife * 26.) * lump.b;
                    gl_FragColor = vec4(tone * a, a);
                    ${VEIL}
                }`,
        })] as const;
    }, [x, z, height, color, spread, count, strength]);
    useEffect(() => () => { shape.dispose(); material.dispose(); }, [shape, material]);
    useFrame(state => { clock.value = state.clock.elapsedTime; });
    return <mesh position={at} geometry={shape} material={material} renderOrder={2} userData={AIRY} />;
}
