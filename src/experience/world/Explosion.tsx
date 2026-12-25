/* One explosion inside a room, seen as it happens: a flash, a wave of dust that fills the place and slowly thins, splinters, and paper that takes its time to come down. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import { sound } from '../audio/sound';
import { jolt } from '../director/shake';
import { mulberry32 } from './parts';
import { softSprite } from './textures';

const VERTEX = /* glsl */ `
    attribute vec4 way;
    attribute vec3 seed;
    uniform float age, metre;
    uniform vec3 at, low, high;
    varying vec2 vAt;
    varying float vLife, vSeed, vHot;
    void main() {
        float t = max(0., age - seed.x * .12), out1 = 1. - exp(-t * (3.4 - seed.y * 1.6)), drift = t * .16;
        vec3 p = at + way.xyz * way.w * metre * out1;
        p += vec3(sin(drift + seed.z * 40.), .35 * sin(drift * 1.3 + seed.y * 30.) - t * .035, cos(drift * .8 + seed.x * 50.)) * metre * .8 * min(1., t * .5);
        // the walls hold it in; it rolls up along them
        vec3 inside = clamp(p, low, high);
        inside.y = min(high.y, inside.y + length(p.xz - inside.xz) * .5);
        float size = metre * (.5 + out1 * (1.7 + seed.y * 1.5) + min(t, 9.) * .09);
        vec4 eye = modelViewMatrix * vec4(inside, 1.);
        // a puff in front of the lens would hide everything
        vLife = smoothstep(0., .05, t) * mix(1., .13, smoothstep(.5, 6.5, t)) * smoothstep(1.2 * metre, 3.4 * metre, -eye.z);
        vHot = exp(-t * 6.);
        vSeed = seed.z * 90.;
        vAt = uv;
        float turn = seed.z * 6.28 + t * (seed.x - .5) * .12, c = cos(turn), s = sin(turn);
        eye.xy += mat2(c, s, -s, c) * position.xy * size;
        gl_Position = projectionMatrix * eye;
    }
`;
const FRAGMENT = /* glsl */ `
    uniform vec3 tone, shade;
    varying vec2 vAt;
    varying float vLife, vSeed, vHot;
    float hash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 97.3); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
    void main() {
        vec2 p = vAt * 2. - 1.;
        float n = noise(vAt * 3.2 + vSeed) * .55 + noise(vAt * 7.1 + vSeed) * .3 + noise(vAt * 15. + vSeed) * .15;
        float body = smoothstep(1., .1, length(p) + (n - .5) * .9);
        float a = body * vLife * .66;
        if (a < .004) discard;
        vec3 colour = mix(shade, tone, clamp(n * .9 + p.y * .28 + .25, 0., 1.));
        colour = mix(colour, vec3(1.9, .86, .3), vHot * .75);
        gl_FragColor = vec4(colour, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }
`;

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const WOOD = ['#6a4a30', '#8a6844', '#4b3522', '#a98a5f', '#c9b48c'];

/** `low` and `high` are the corners of the room. Everything is in scene units; `metre` says how many make one metre. */
export function Explosion({ at, low, high, metre, wait = 1.1, puffs = 110, splinters = 150, papers = 60, tone = '#cbbda2', shade = '#6d6253', wood = WOOD, seed = 5 }: {
    at: Vec3; low: Vec3; high: Vec3; metre: number;
    /** Seconds of quiet before it goes off. */
    wait?: number;
    puffs?: number; splinters?: number; papers?: number; tone?: string; shade?: string; wood?: string[]; seed?: number;
}) {
    const born = useRef<number | null>(null), felt = useRef(false), lamp = useRef<THREE.PointLight>(null), glare = useRef<THREE.Mesh>(null), spot = useRef(new THREE.Object3D());
    const [x, y, z] = at, [lx, ly, lz] = low, [hx, hy, hz] = high;

    const dust = useMemo(() => {
        const random = mulberry32(seed), plane = new THREE.PlaneGeometry(1, 1), shape = new THREE.InstancedBufferGeometry(), way = new Float32Array(puffs * 4), own = new Float32Array(puffs * 3);
        shape.index = plane.index; shape.setAttribute('position', plane.attributes.position); shape.setAttribute('uv', plane.attributes.uv);
        for (let i = 0; i < puffs; i++) {
            const a = random() * Math.PI * 2, up = random() ** 1.4;
            way.set([Math.cos(a) * (1 - up * .5), up * .8, Math.sin(a) * (1 - up * .5), 1 + random() * 6.5], i * 4);
            own.set([random(), random(), random()], i * 3);
        }
        shape.setAttribute('way', new THREE.InstancedBufferAttribute(way, 4)); shape.setAttribute('seed', new THREE.InstancedBufferAttribute(own, 3)); shape.instanceCount = puffs;
        const material = new THREE.ShaderMaterial({
            vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false,
            uniforms: { age: { value: -1 }, metre: { value: metre }, at: { value: new THREE.Vector3(x, y, z) }, low: { value: new THREE.Vector3(lx, ly + metre * .3, lz) }, high: { value: new THREE.Vector3(hx, hy - metre * .4, hz) }, tone: { value: new THREE.Color(tone) }, shade: { value: new THREE.Color(shade) } },
        });
        const mesh = new THREE.Mesh(shape, material);
        mesh.frustumCulled = false; mesh.renderOrder = 4;
        return mesh;
    }, [seed, puffs, metre, x, y, z, lx, ly, lz, hx, hy, hz, tone, shade]);
    useEffect(() => () => { dust.geometry.dispose(); dust.material.dispose(); }, [dust]);

    const flying = useMemo(() => {
        const random = mulberry32(seed + 70), tint = new THREE.Color();
        const chips = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .9 }), splinters);
        const sheets = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .95, side: THREE.DoubleSide, color: '#efe6cf' }), papers);
        const chip = Array.from({ length: splinters }, (_, i) => {
            const a = random() * Math.PI * 2, fast = (2 + random() * 9) * metre, up = (1.5 + random() * 6.5) * metre, long = (.1 + random() ** 3 * .9) * metre;
            chips.setColorAt(i, tint.set(wood[i % wood.length]));
            return { vx: Math.cos(a) * fast, vz: Math.sin(a) * fast, up, size: [long, (.02 + random() * .05) * metre, (.03 + random() * .09) * metre] as Vec3, spin: [random() * 14 - 7, random() * 16 - 8, random() * 14 - 7] as Vec3, lie: random() * 6 };
        });
        const sheet = Array.from({ length: papers }, () => {
            const a = random() * Math.PI * 2, far = (.6 + random() * 4.6) * metre;
            return { dx: Math.cos(a) * far, dz: Math.sin(a) * far, top: (1.4 + random() * 2.3) * metre, sink: (.42 + random() * .4) * metre, sway: random() * 6, wide: (.21 + random() * .12) * metre, turn: random() * 6 };
        });
        for (const m of [chips, sheets]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; }
        return { chips, sheets, chip, sheet };
    }, [seed, splinters, papers, metre, wood]);
    useEffect(() => () => { for (const m of [flying.chips, flying.sheets]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); } }, [flying]);

    useFrame(({ clock, camera }) => {
        born.current ??= clock.elapsedTime;
        const age = clock.elapsedTime - born.current - wait, calm = still();
        dust.material.uniforms.age.value = age;
        dust.visible = flying.chips.visible = flying.sheets.visible = age > 0;
        const flash = age > 0 ? Math.exp(-age * 11) : 0, ember = age > 0 ? Math.exp(-age * 1.5) : 0;
        if (lamp.current) lamp.current.intensity = metre * metre * ((calm ? 60 : 900) * flash + 46 * ember);
        if (glare.current) {
            glare.current.visible = age > 0 && age < .5 && !calm;
            glare.current.quaternion.copy(camera.quaternion);
            glare.current.scale.setScalar(metre * (1.5 + Math.min(1, age * 9) * 9));
            (glare.current.material as THREE.MeshBasicMaterial).opacity = Math.min(1, flash * 1.5);
        }
        if (age <= 0) return;
        if (!felt.current) { felt.current = true; sound.blast(); if (!calm) jolt(1); }
        const d = spot.current, floor = ly, pull = 9.8 * metre;
        if (age < 6) {
            flying.chip.forEach((c, i) => {
                const land = (c.up + Math.sqrt(c.up * c.up + 2 * pull * Math.max(.01, y - floor))) / pull, t = Math.min(age, land), rest = age >= land;
                d.position.set(Math.min(hx, Math.max(lx, x + c.vx * t * .8)), Math.max(floor + c.size[1] / 2 + .01, Math.min(hy, y + c.up * t - pull / 2 * t * t)), Math.min(hz, Math.max(lz, z + c.vz * t * .8)));
                d.rotation.set(rest ? 0 : c.spin[0] * t, c.lie + c.spin[1] * t, rest ? .04 : c.spin[2] * t);
                d.scale.set(...c.size); d.updateMatrix(); flying.chips.setMatrixAt(i, d.matrix);
            });
            flying.chips.instanceMatrix.needsUpdate = true;
        }
        if (age < 16) {
            flying.sheet.forEach((s, i) => {
                const out = 1 - Math.exp(-age * 2.6), high = Math.min(hy - .4, y + s.top * out) - s.sink * Math.max(0, age - .4), rest = high <= floor + .04, t = rest ? 99 : age, k = rest ? 0 : 1;
                d.position.set(Math.min(hx - .3, Math.max(lx + .3, x + s.dx * out + k * Math.sin(t * 1.7 + s.sway) * metre * .16)), rest ? floor + .03 + i * .0012 : high, Math.min(hz - .3, Math.max(lz + .3, z + s.dz * out + k * Math.cos(t * 1.3 + s.sway) * metre * .16)));
                d.rotation.set(-Math.PI / 2 + k * Math.sin(t * 2.3 + s.sway) * .8, k * Math.sin(t * 1.9 + s.sway * 2) * .7, s.turn + k * t * .6);
                d.scale.set(s.wide, s.wide * 1.41, 1); d.updateMatrix(); flying.sheets.setMatrixAt(i, d.matrix);
            });
            flying.sheets.instanceMatrix.needsUpdate = true;
        }
    });
    return <>
        <primitive object={dust} /><primitive object={flying.chips} /><primitive object={flying.sheets} />
        <pointLight ref={lamp} position={[x, y + metre * .6, z]} color="#ffb469" intensity={0} distance={metre * 16} decay={1.6} />
        <mesh ref={glare} position={[x, y + metre * .3, z]} visible={false} renderOrder={5}><planeGeometry /><meshBasicMaterial map={softSprite()} color="#ffdca0" transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
    </>;
}
