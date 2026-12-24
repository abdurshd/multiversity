/* What lies beyond the glass: clouds of gas and stars, a ringed giant and the Sun seen from close by. */
import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
    AdditiveBlending, BackSide, Color, DoubleSide, HalfFloatType, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial, WebGLRenderTarget,
} from 'three';
import type { Vec3 } from '../../types';
import { softSprite } from '../textures';

export const NOISE = `
    float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1., 0., 0.)), f.x), mix(hash(i + vec3(0., 1., 0.)), hash(i + vec3(1., 1., 0.)), f.x), f.y),
                   mix(mix(hash(i + vec3(0., 0., 1.)), hash(i + vec3(1., 0., 1.)), f.x), mix(hash(i + vec3(0., 1., 1.)), hash(i + 1.), f.x), f.y), f.z); }
    float fbm(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 11.3; a *= .5; } return s; }`;

/** A sky of gas and stars, painted once by the graphics card. `tones`: the empty dark, the cold cloud, the warm cloud, the bright heart. */
export function Cosmos({ tones, thick = 1, turn = 0, dim = 1 }: { tones: [string, string, string, string]; thick?: number; turn?: number; dim?: number }) {
    const gl = useThree(s => s.gl);
    const [dark, cold, warm, heart] = tones;
    const target = useMemo(() => new WebGLRenderTarget(1400, 1400, { type: HalfFloatType, wrapS: RepeatWrapping, minFilter: LinearFilter, depthBuffer: false }), []);
    useEffect(() => () => target.dispose(), [target]);
    useLayoutEffect(() => {
        const scene = new Scene(), lens = new OrthographicCamera(-1, 1, 1, -1, 0, 1), plate = new PlaneGeometry(2, 2);
        const paint = new ShaderMaterial({
            depthTest: false, depthWrite: false,
            uniforms: { dark: { value: new Color(dark) }, cold: { value: new Color(cold) }, warm: { value: new Color(warm) }, heart: { value: new Color(heart) }, thick: { value: thick } },
            vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
            fragmentShader: `${NOISE} uniform vec3 dark, cold, warm, heart; uniform float thick; varying vec2 vUv;
                void main() {
                    float a = vUv.x * 6.2831853, b = (vUv.y - .5) * 3.14159265;
                    vec3 d = vec3(cos(b) * cos(a), sin(b), cos(b) * sin(a));
                    vec3 w = vec3(fbm(d * 2.1), fbm(d * 2.1 + 5.2), fbm(d * 2.1 + 9.7)) - .5;
                    float gas = fbm(d * 2.4 + w * 2.6), veil = fbm(d * 4.6 - w * 1.8 + 3.), dust = fbm(d * 6.5 + w * 3.2 + 20.);
                    float band = exp(-pow(dot(d, normalize(vec3(.32, .86, .4))) * 2.6 + (gas - .5) * .8, 2.));
                    float body = smoothstep(.36, .78, gas) * (.4 + band) * thick;
                    vec3 c = dark * (.5 + .5 * gas);
                    c += cold * body * 1.1 * smoothstep(.3, .7, veil) + warm * pow(smoothstep(.42, .82, veil) * body, 1.5) * 1.9;
                    c += heart * pow(max(0., body * band * gas * 1.5 - .3), 2.2) * 1.8;
                    c *= 1. - .72 * smoothstep(.5, .72, dust) * band;
                    for (int i = 0; i < 3; i++) {
                        float k = 90. + float(i) * 95.; vec3 g = d * k, cell = floor(g); float h = hash(cell + float(i) * 31.);
                        vec3 off = fract(g) - .5 - (vec3(hash(cell + 1.7), hash(cell + 3.1), hash(cell + 5.9)) - .5) * .5;
                        float star = step(.976 - band * .02, h) * (1. - smoothstep(.0, .26, length(off)));
                        c += mix(vec3(1., .82, .62), vec3(.72, .84, 1.), hash(cell + 8.)) * star * star * (2.6 - float(i) * .7);
                    }
                    gl_FragColor = vec4(c, 1.);
                }`,
        });
        scene.add(new Mesh(plate, paint));
        const before = gl.getRenderTarget();
        gl.setRenderTarget(target); gl.render(scene, lens); gl.setRenderTarget(before);
        plate.dispose(); paint.dispose();
    }, [gl, target, dark, cold, warm, heart, thick]);
    const tone = useMemo(() => new Color().setScalar(dim), [dim]);
    return <mesh rotation-y={turn} renderOrder={-2}><sphereGeometry args={[700, 48, 32]} /><meshBasicMaterial map={target.texture} color={tone} side={BackSide} fog={false} depthWrite={false} toneMapped={false} /></mesh>;
}

/** A giant of gas with its rings, lit from one side. */
export function Giant({ at, size, tones, light, tilt = .42, rings = true }: { at: Vec3; size: number; tones: [string, string, string]; light: Vec3; tilt?: number; rings?: boolean }) {
    const [one, two, three] = tones, [lx, ly, lz] = light;
    const [ball, disc] = useMemo(() => {
        const common = { a: { value: new Color(one) }, b: { value: new Color(two) }, c: { value: new Color(three) }, light: { value: [lx, ly, lz] }, time: { value: 0 } };
        const vertexShader = 'varying vec3 vP, vN, vV; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }';
        return [new ShaderMaterial({
            uniforms: common, vertexShader,
            fragmentShader: `${NOISE} uniform vec3 a, b, c, light; uniform float time; varying vec3 vP, vN, vV;
                void main() {
                    vec3 p = normalize(vP); float curl = fbm(vec3(p.x * 3., p.y * 9., p.z * 3. + time * .01)) - .5;
                    float lat = p.y * 9. + curl * 1.5, bands = .5 + .5 * sin(lat * 2.) * sin(lat * .77 + 1.), fine = fbm(vec3(p.xz * 5., lat * 3.));
                    vec3 tone = mix(mix(a, b, bands), c, smoothstep(.45, .8, fine) * .7);
                    float day = smoothstep(-.12, .75, dot(vN, normalize(light))), rim = pow(1. - max(0., dot(vN, vV)), 3.);
                    gl_FragColor = vec4(tone * (day * 1.15 + .012) + mix(b, vec3(1.), .4) * rim * (day * .9 + .03), 1.);
                    #include <colorspace_fragment>
                }`,
        }), new ShaderMaterial({
            uniforms: common, transparent: true, side: DoubleSide, depthWrite: false,
            vertexShader: 'varying vec2 vR; void main() { vR = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
            fragmentShader: `${NOISE} uniform vec3 a, b, c; varying vec2 vR;
                void main() {
                    float r = length(vR), n = noise(vec3(r * 34., 1., 1.)) * .6 + noise(vec3(r * 110., 4., 1.)) * .4;
                    float gap = smoothstep(.0, .02, abs(r - 1.92)) * smoothstep(1.3, 1.42, r) * (1. - smoothstep(2.25, 2.4, r));
                    gl_FragColor = vec4(mix(b, c, n) * (.5 + n), gap * (.18 + n * .75));
                    #include <colorspace_fragment>
                }`,
        })] as const;
    }, [one, two, three, lx, ly, lz]);
    useEffect(() => () => { ball.dispose(); disc.dispose(); }, [ball, disc]);
    useFrame(({ clock }) => { ball.uniforms.time.value = clock.elapsedTime; });
    return <group position={at} rotation={[tilt, 0, tilt * .6]} scale={size}>
        <mesh material={ball}><sphereGeometry args={[1, 72, 48]} /></mesh>
        {rings && <mesh material={disc} rotation-x={-Math.PI / 2}><ringGeometry args={[1.3, 2.4, 128, 1]} /></mesh>}
    </group>;
}

/** The Sun from close by: seething cells, dark spots and a crown of light. `power` below 1 is a sun behind mirrors. */
export function NearSun({ at, size, power = 1 }: { at: Vec3; size: number; power?: number }) {
    const paint = useMemo(() => new ShaderMaterial({
        uniforms: { time: { value: 0 }, power: { value: 1 } },
        vertexShader: 'varying vec3 vP, vN, vV; void main() { vP = position; vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
        fragmentShader: `${NOISE} uniform float time, power; varying vec3 vP, vN, vV;
            void main() {
                vec3 p = normalize(vP); float t = time * .03;
                float cells = fbm(p * 9. + fbm(p * 5. + t) * 1.6 + t), grain = noise(p * 58. + t * 6.), spot = smoothstep(.68, .74, fbm(p * 2.6 + 4.)), edge = pow(max(0., dot(vN, vV)), .55);
                vec3 c = mix(vec3(1.25, .3, .04), vec3(1.7, 1.15, .52), smoothstep(.28, .72, cells * .75 + grain * .28));
                c = mix(c, vec3(.35, .07, .01), spot * .8) * (.42 + .8 * edge) + vec3(1., .36, .08) * pow(1. - edge, 2.);
                gl_FragColor = vec4(c * power, 1.);
                #include <colorspace_fragment>
            }`,
    }), []);
    useEffect(() => () => paint.dispose(), [paint]);
    useEffect(() => { paint.uniforms.power.value = power; }, [paint, power]);
    useFrame(({ clock }) => { paint.uniforms.time.value = clock.elapsedTime; });
    return <group position={at}>
        <mesh material={paint} scale={size}><sphereGeometry args={[1, 72, 48]} /></mesh>
        {([[3.2, '#ffb050', .7], [5.4, '#ff7a30', .24], [8.5, '#a8481c', .09]] as const).map(([k, tone, o]) => <sprite key={k} scale={size * k} renderOrder={-1}><spriteMaterial map={softSprite()} color={tone} opacity={o * power} transparent depthWrite={false} blending={AdditiveBlending} fog={false} /></sprite>)}
    </group>;
}
