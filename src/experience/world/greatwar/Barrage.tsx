/* Shells landing between the lines: a fountain of earth that falls back, and dust that drifts off. */
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, Float32BufferAttribute, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import { dotShare } from '../../look/pace';
import { mulberry32 } from '../parts';

const SHELLS = 7, GRAINS = 170, ROUND = 5.2;

const VERTEX = /* glsl */`
    uniform float clock;
    uniform float far;
    uniform vec2 dotShare;
    attribute vec4 throwAt;
    attribute vec2 shell;
    varying float vFade;
    varying vec3 vTone;
    varying float vSeed;
    #include <fog_pars_vertex>
    float hash(float n) { return fract(sin(n * 91.17) * 43758.5453); }
    void main() {
        float beat = clock / ${ROUND.toFixed(1)} + shell.x * .37;
        float turn = floor(beat), t = fract(beat) * ${ROUND.toFixed(1)};
        vec2 spot = vec2(hash(turn + shell.x * 7.3) - .5, hash(turn * 1.7 + shell.x * 3.1) - .5) * vec2(96., 42.);
        spot += far * vec2(sign(spot.x) * 24., -14.);
        vSeed = shell.y * 60.;
        float dust = step(.72, shell.y);
        vec3 v = throwAt.xyz * mix(vec3(1.), vec3(1.5, .52, 1.5), dust);
        float drag = (1. - exp(-t * 1.5)) / 1.5;
        vec3 p = vec3(spot.x, 0., spot.y) + v * mix(t, drag, dust) - vec3(0., mix(11., -.5, dust) * t * t * .5, 0.);
        p.x += dust * t * 1.3;
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mvPosition;
        float size = mix(throwAt.w, 1.3 + throwAt.w * 3. + t * 1.5, dust);
        gl_PointSize = clamp(size * 760. / max(3., -mvPosition.z), 1., 260.) * dotShare.x;
        vFade = p.y < -.4 ? 0. : mix(1., .15 * smoothstep(0., .12, t) * (1. - smoothstep(1.2, 4.4, t)), dust);
        float flash = (1. - smoothstep(.0, .16, t)) * dust;
        vTone = mix(mix(vec3(.075, .055, .04), vec3(.15, .13, .11), dust), vec3(3.2, 1.7, .6), flash);
        vFade = max(vFade, flash * .9);
        #include <fog_vertex>
    }
`;
const FRAGMENT = /* glsl */`
    varying float vFade;
    varying vec3 vTone;
    varying float vSeed;
    #include <fog_pars_fragment>
    void main() {
        vec2 p = (gl_PointCoord - .5) * 2.;
        float r = length(p) + sin(p.x * 7. + p.y * 4. + vSeed) * .1 + sin(p.y * 11. - p.x * 6. + vSeed * 2.) * .07;
        gl_FragColor = vec4(vTone, vFade * (1. - smoothstep(.1, .95, r)));
        #include <fog_fragment>
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }
`;

export function Barrage({ far = false }: { far?: boolean }) {
    const [shape, paint] = useMemo(() => {
        const random = mulberry32(904), at: number[] = [], aim: number[] = [], shell: number[] = [];
        for (let s = 0; s < SHELLS; s++) for (let i = 0; i < GRAINS; i++) {
            const a = random() * Math.PI * 2, out = random() ** .7 * 3.4, up = 5 + random() * 10;
            at.push(0, 0, 0);
            aim.push(Math.cos(a) * out, up, Math.sin(a) * out, .08 + random() ** 3 * .5);
            shell.push(s, random());
        }
        const g = new BufferGeometry();
        g.setAttribute('position', new Float32BufferAttribute(at, 3));
        g.setAttribute('throwAt', new Float32BufferAttribute(aim, 4));
        g.setAttribute('shell', new Float32BufferAttribute(shell, 2));
        const m = new ShaderMaterial({
            uniforms: UniformsUtils.merge([UniformsLib.fog, { clock: { value: 0 }, far: { value: 0 }, dotShare: { value: dotShare } }]),
            vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, fog: true,
        });
        return [g, m] as const;
    }, []);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useFrame(({ clock }) => {
        paint.uniforms.clock.value = clock.elapsedTime;
        paint.uniforms.far.value = far ? 1 : 0;
    });
    return <points geometry={shape} material={paint} frustumCulled={false} />;
}
