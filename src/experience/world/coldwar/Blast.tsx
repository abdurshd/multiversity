/* A nuclear cloud on the horizon: a volume of smoke lit from inside, marched on the graphics card. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';

const VERTEX = /* glsl */ `
    varying vec3 vAt;
    varying vec3 vEye;
    void main() {
        vAt = position;
        vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
`;

/* The box is 2 wide and 2 tall. The cap is a rolling ring, the stem flares at the foot. */
const FRAGMENT = /* glsl */ `
    uniform float age, seed, haze, dark;
    uniform vec3 sun, air;
    varying vec3 vAt;
    varying vec3 vEye;
    float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
    }
    float billow(vec3 p) { return abs(noise(p) - .5) + abs(noise(p * 2.1 + 3.7) - .5) * .5 + abs(noise(p * 4.3 + 9.1) - .5) * .25; }
    float body(vec3 p, bool fine) {
        float r = length(p.xz), top = mix(-.75, .52, age), wide = mix(.12, .5, age);
        vec2 ring = vec2(r - wide * .92, (p.y - top) * 1.25);
        float cap = min(length(ring) - wide * .66, length(vec2(r * .8, (p.y - top - .07) * 1.35)) - wide * .92);
        float stem = max(r - mix(.13, .17, smoothstep(-.4, -.95, p.y)) - .16 * smoothstep(top - .34, top, p.y) - .25 * pow(max(-p.y - .55, 0.) / .45, 3.), p.y - top);
        float foot = length(vec2(max(r - .5 * age, 0.), (p.y + .97) * 2.2)) - .2 * age;
        float skirt = length(vec2(r - .25 * age, (p.y - top + .5) * 4.)) - .07 * age;
        float d = min(min(cap, stem), min(foot, skirt));
        if (d > .2) return -d;
        // the ring turns over itself as it climbs
        float roll = atan(ring.y, ring.x) + age * 2.4;
        vec3 q = p.y > top - wide * .7 && r > .1 ? vec3(atan(p.z, p.x) * 2.6, roll * 1.1, length(ring) * 4.) : vec3(p.x, p.y - age * 1.4, p.z) * 7.;
        q = mix(q, p * 6.5 + vec3(0., -age * 2., 0.), .55);
        float lumps = billow(q + seed) * .24;
        if (fine) lumps += billow(p * 17. + seed - vec3(0., age * 3., 0.)) * .06;
        return -d + lumps - .1;
    }
    void main() {
        vec3 ray = normalize(vAt - vEye);
        vec3 a = (-1. - vEye) / ray, b = (1. - vEye) / ray;
        vec3 lo = min(a, b), hi = max(a, b);
        float near = max(max(max(lo.x, lo.y), lo.z), 0.), far = min(min(hi.x, hi.y), hi.z);
        if (far <= near) discard;
        float hop = (far - near) / 76., at = near + hop * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        float through = 1.;
        vec3 light = vec3(0.);
        float heat = exp(-age * 2.1), top = mix(-.75, .52, age);
        for (int i = 0; i < 76; i++) {
            if (at > far) break;
            vec3 p = vEye + ray * at;
            float d = body(p, true);
            if (d > 0.) {
                float thick = 1. - exp(-min(d * 90., 14.) * hop * 9.);
                float shade = clamp(d - body(p + sun * .09, false), -.09, .09) / .09;
                float lit = .5 + shade * .5;
                vec3 smoke = mix(vec3(.05, .036, .034), vec3(.5, .31, .2), lit * lit) * mix(.7, 1.05, smoothstep(-1., .7, p.y)) * dark;
                // fire shows through the folds, strongest under the cap and in the young cloud
                float core = exp(-length(vec2(length(p.xz) * 1.5, p.y - top + .12)) * 4.2) + .5 * exp(-length(p.xz) * 9.) * smoothstep(.6, -.7, p.y);
                float crack = smoothstep(.1, .015, d) * .35 + smoothstep(.02, .11, d);
                smoke += vec3(3.2, .92, .2) * core * crack * (.8 + heat * 5.);
                light += through * thick * smoke;
                through *= 1. - thick;
                if (through < .02) break;
            }
            // nothing near: stride on
            at += max(hop, d < -.2 ? -d - .26 : 0.);
        }
        if (through > .985) discard;
        light = mix(light, air * (1. - through), haze);
        gl_FragColor = vec4(light, 1. - through);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }
`;

/** A detonation that climbs and rolls once the scene opens. */
export function MushroomCloud({ at, size = 1, delay = 0, haze = .3, dark = 1 }: { at: Vec3; size?: number; delay?: number; haze?: number; /** 1 stands in evening light, less in the dark of its own smoke. */ dark?: number }) {
    const scene = useThree(s => s.scene);
    const [x, , z] = at;
    const born = useRef<number | null>(null);
    const glow = useRef<THREE.PointLight>(null);
    const [mesh, smoke] = useMemo(() => {
        const material = new THREE.ShaderMaterial({
            vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.BackSide, transparent: true, depthWrite: false, premultipliedAlpha: true,
            blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
            uniforms: {
                age: { value: 0 }, seed: { value: Math.abs(x * 1.7 + z) % 17 }, haze: { value: haze }, dark: { value: dark },
                sun: { value: new THREE.Vector3(.5, .55, .67).normalize() }, air: { value: new THREE.Color('#c98a5c') },
            },
        });
        const box = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), material);
        return [box, material] as const;
    }, [x, z, haze, dark]);
    useEffect(() => () => { mesh.geometry.dispose(); smoke.dispose(); }, [mesh, smoke]);
    useFrame(({ clock }) => {
        born.current ??= clock.elapsedTime;
        const t = Math.max(0, clock.elapsedTime - born.current + 2.2 - delay);
        smoke.uniforms.age.value = 1 - Math.exp(-t * .2);
        mesh.visible = t > .05;
        if (scene.fog) smoke.uniforms.air.value.copy(scene.fog.color);
        if (glow.current) glow.current.intensity = t > .05 ? 60000 * Math.exp(-t * .8) : 0;
    });
    const high = 74 * size;
    return <group position={at}>
        <primitive object={mesh} position={[0, high * .97, 0]} scale={[high, high, high]} />
        <pointLight ref={glow} position={[0, high * .5, 0]} color="#ffb070" distance={900} decay={1.4} intensity={0} />
    </group>;
}
