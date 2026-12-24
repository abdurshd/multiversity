/* Rockets under power: the flame below the nozzles, the cloud that rolls out of the pad and the trail they leave. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
    AdditiveBlending, Color, CylinderGeometry, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, MeshStandardMaterial, PlaneGeometry, ShaderMaterial, Vector3,
    type BufferGeometry, type Group, type PointLight,
} from 'three';
import { daylight } from '../../look/subjects';
import { mulberry32 } from '../parts';

export interface Flight {
    at: [number, number, number];
    /** Seconds after the scene opens. */
    delay: number;
    /** Lean of the climb, away from the vertical. */
    lean?: [number, number];
}

/** Metres climbed after so many seconds under power. */
const climb = (t: number, pull: number) => t <= 0 ? 0 : pull * t * t / (1 + t * .035);

const HEAD = /* glsl */ `
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.3) * .28 + noise(p * 4.3 + 1.7) * .17; }
`;

function flameMaterial() {
    return new ShaderMaterial({
        transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: { time: { value: 0 } },
        vertexShader: /* glsl */ `varying vec2 vUv; varying float vRim;
            void main() { vUv = uv; vec4 at = modelViewMatrix * vec4(position, 1.); vRim = abs(dot(normalize(normalMatrix * normal), normalize(-at.xyz))); gl_Position = projectionMatrix * at; }`,
        fragmentShader: `uniform float time; varying vec2 vUv; varying float vRim; ${HEAD}` + /* glsl */ `
            void main() {
                float down = 1. - vUv.y;
                float lick = fbm(vec2(vUv.x * 14., down * 5. - time * 7.));
                float body = smoothstep(1., .1, down + (lick - .5) * .55) * smoothstep(0., .55, vRim);
                // shock diamonds just under the nozzles
                float knots = .75 + .5 * pow(abs(sin(down * 26.)), 6.) * smoothstep(.45, 0., down);
                vec3 hot = mix(vec3(1.5, .34, .05), vec3(3.4, 2.1, .95), smoothstep(.75, 0., down) * vRim);
                gl_FragColor = vec4(hot * body * knots, body);
            }`,
    });
}

/** One cloud for all flights: every puff knows from where and when it was blown out. */
function smoke(flights: Flight[], pull: number, metre: number, trail: number, ground: number, spread: number) {
    const random = mulberry32(2100), n = flights.length * (trail + ground), shape = new InstancedBufferGeometry(), quad = new PlaneGeometry(1, 1);
    shape.index = quad.index;
    shape.setAttribute('position', quad.attributes.position);
    shape.setAttribute('uv', quad.attributes.uv);
    const from = new Float32Array(n * 4), way = new Float32Array(n * 4);
    let i = 0;
    for (const { at, delay, lean = [0, 0] } of flights) {
        for (let k = 0; k < trail; k++, i++) {
            const t = Math.pow(k / trail, .85) * 15, h = climb(t, pull) * metre;
            from.set([at[0] + lean[0] * h, at[1] + h - 1.5 * metre, at[2] + lean[1] * h, delay + t], i * 4);
            way.set([(random() - .5) * 1.4, (random() - .7) * 1.6, (random() - .5) * 1.4, random()], i * 4);
        }
        for (let k = 0; k < ground; k++, i++) {
            const a = random() * Math.PI * 2, speed = (3 + random() * 9) * spread;
            from.set([at[0], at[1] + .6, at[2], delay - 1.1 + random() * 3.4], i * 4);
            way.set([Math.cos(a) * speed, .5 + random() * 1.6, Math.sin(a) * speed, random()], i * 4);
        }
    }
    shape.setAttribute('from', new InstancedBufferAttribute(from, 4));
    shape.setAttribute('way', new InstancedBufferAttribute(way, 4));
    const material = new ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, sun: { value: new Vector3(.4, .8, .4) }, light: { value: new Color('#fff1d6') }, size: { value: metre } },
        vertexShader: /* glsl */ `attribute vec4 from, way; uniform float time, size; varying vec2 vUv; varying float vAge, vSeed, vNear; varying vec3 vRight, vUp, vBack;
            void main() {
                float age = time - from.w; vAge = age; vSeed = way.w; vUv = uv;
                vec3 at = from.xyz + way.xyz * size * .55 * (1. - exp(-max(age, 0.) * .55)) * 1.9 + vec3(.5, .12, .1) * size * max(age, 0.) * .25;
                float wide = size * (1.3 + way.w * .8 + 5.2 * (1. - exp(-max(age, 0.) * .32)));
                float turn = way.w * 6.28 + age * (way.w - .5) * .3; vec2 c = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy;
                vRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vBack = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
                vUv = position.xy + .5; vec4 eye = viewMatrix * vec4(at, 1.); eye.xy += c * wide * step(0., age); vUv = c + .5; vNear = smoothstep(7., 24., -eye.z); gl_Position = projectionMatrix * eye;
            }`,
        fragmentShader: `uniform vec3 sun, light; varying vec2 vUv; varying float vAge, vSeed, vNear; varying vec3 vRight, vUp, vBack; ${HEAD}` + /* glsl */ `
            void main() {
                vec2 q = (vUv - .5) * 2.; float r = dot(q, q);
                float lumps = fbm(q * 1.7 + vSeed * 31. + vAge * .05);
                float thick = smoothstep(1., .25, r + (lumps - .5) * 1.1) * exp(-vAge * .055) * smoothstep(0., .25, vAge) * vNear;
                if (thick < .01) discard;
                vec3 n = normalize(vRight * (q.x + (lumps - .5)) + vUp * (q.y + (lumps - .5)) + vBack * sqrt(max(.05, 1. - r)));
                float day = clamp(dot(n, sun) * .5 + .5, 0., 1.);
                vec3 tone = mix(vec3(.36, .39, .45), light * 1.02, day * day * (.65 + lumps * .5));
                // the youngest smoke still carries the light of the flame
                tone += vec3(2.2, .75, .16) * exp(-vAge * 2.1) * (.35 + .65 * smoothstep(.4, -.8, q.y));
                gl_FragColor = vec4(tone, thick * .78);
            }`,
    });
    return { shape, material, count: n };
}

/** `power` is the climb in metres per second squared, halved. The engines light a moment before anything moves. */
export function Rockets({ build, flights, metre, power = 2.1, width = .62, trail = 54, ground = 34, spread = 1 }: {
    build: () => BufferGeometry; flights: Flight[]; metre: number; power?: number; /** Radius of the flame in metres. */ width?: number; trail?: number; ground?: number;
    /** How far the smoke rolls over the ground, 1 being about twenty metres. */ spread?: number;
}) {
    const fleet = useRef<Group>(null), glow = useRef<PointLight>(null), born = useRef<number | null>(null);
    const parts = useMemo(() => {
        const cloud = smoke(flights, power, metre, trail, ground, spread);
        cloud.shape.instanceCount = cloud.count;
        return { cloud, body: build(), skin: new MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .16, userData: { grain: 'none' } }), flame: flameMaterial(), plume: new CylinderGeometry(width, width * 2.1, 13, 22, 12, true).translate(0, -6.6, 0) };
    }, [build, flights, metre, power, width, trail, ground, spread]);
    useEffect(() => () => { parts.cloud.shape.dispose(); parts.cloud.material.dispose(); parts.body.dispose(); parts.skin.dispose(); parts.flame.dispose(); parts.plume.dispose(); }, [parts]);
    useFrame(({ clock }) => {
        born.current ??= clock.elapsedTime;
        const t = clock.elapsedTime - born.current;
        parts.cloud.material.uniforms.time.value = parts.flame.uniforms.time.value = t;
        parts.cloud.material.uniforms.sun.value.copy(daylight.from);
        flights.forEach(({ at, delay, lean = [0, 0] }, i) => {
            const rocket = fleet.current?.children[i];
            if (!rocket) return;
            const s = t - delay, h = climb(s, power) * metre;
            rocket.position.set(at[0] + lean[0] * h, at[1] + h, at[2] + lean[1] * h);
            rocket.rotation.set(Math.atan(lean[1]) * Math.min(1, Math.max(0, s) * .2), 0, -Math.atan(lean[0]) * Math.min(1, Math.max(0, s) * .2));
            const fire = rocket.children[1];
            fire.visible = s > -.9;
            const burn = Math.min(1, (s + .9) * 1.6) * (1 + Math.sin(t * 47 + i) * .05);
            fire.scale.set(1, burn * (.8 + Math.min(1.6, Math.max(0, s) * .28)), 1);
            if (i === 0 && glow.current) { glow.current.position.set(at[0], at[1] + Math.max(1.5, h - 4 * metre), at[2] + 3); glow.current.intensity = s > -.9 ? 900 * burn : 0; }
        });
    });
    return <group>
        <group ref={fleet}>
            {flights.map(({ at }, i) => <group key={i} position={at} scale={metre}>
                <mesh geometry={parts.body} material={parts.skin} castShadow />
                <mesh geometry={parts.plume} material={parts.flame} visible={false} frustumCulled={false} />
            </group>)}
        </group>
        <mesh geometry={parts.cloud.shape} material={parts.cloud.material} frustumCulled={false} renderOrder={3} />
        <pointLight ref={glow} color="#ffa257" distance={95} decay={1.5} intensity={0} />
    </group>;
}
