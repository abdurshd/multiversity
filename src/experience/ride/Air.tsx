/* What flies about on a ride: snow or dust in the wind, spray from hooves and wheels, and the marks they leave behind. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
    AdditiveBlending, BufferAttribute, Color, DoubleSide, DynamicDrawUsage, InstancedMesh, MeshStandardMaterial, NormalBlending, Object3D, PlaneGeometry, Points, ShaderMaterial, BufferGeometry, type Mesh, type MeshBasicMaterial, type Vector3,
} from 'three';
import { picture } from '../look/pace';
import { softSprite } from '../world/textures';
import { useRun, type Run } from './run';

const TAIL = /* glsl */`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
`;

/** Flakes or grains in a box that travels with the camera. `wind` is metres a second. */
export function Drift({ count, colour, size, wind, box = [44, 18, 60], dense = .8 }: { count: number; colour: string; size: number; wind: [number, number, number]; box?: [number, number, number]; dense?: number }) {
    const run = useRun(), camera = useThree(s => s.camera), view = useThree(s => s.gl.domElement);
    const points = useMemo(() => {
        const g = new BufferGeometry(), seeds = new Float32Array(count * 3);
        for (let i = 0; i < seeds.length; i++) seeds[i] = run.random();
        g.setAttribute('position', new BufferAttribute(seeds, 3));
        const m = new ShaderMaterial({
            transparent: true, depthWrite: false, toneMapped: true,
            uniforms: { blown: { value: [0, 0, 0] }, centre: { value: [0, 0, 0] }, box: { value: box }, size: { value: size }, tint: { value: new Color(colour) }, dense: { value: dense }, map: { value: softSprite() } },
            vertexShader: /* glsl */`
                uniform vec3 blown, centre, box; uniform float size; varying float fade;
                void main() {
                    vec3 p = position * box + blown + vec3(sin(position.y * 90. + blown.y * 1.3), 0., cos(position.x * 80. + blown.y * 1.1)) * .3;
                    p = mod(p - centre, box) - box * .5 + centre;
                    vec4 seen = viewMatrix * modelMatrix * vec4(p, 1.);
                    gl_Position = projectionMatrix * seen;
                    gl_PointSize = size * (.5 + position.x) / max(1., -seen.z);
                    vec3 edge = abs(p - centre) / box * 2.;
                    fade = (1. - smoothstep(.75, 1., max(edge.x, edge.z))) * smoothstep(1.2, 4., -seen.z);
                }`,
            fragmentShader: /* glsl */`uniform sampler2D map; uniform vec3 tint; uniform float dense; varying float fade;
                void main() { float a = texture2D(map, gl_PointCoord).a * fade * dense; if (a < .01) discard; gl_FragColor = vec4(tint, a); ${TAIL} }`,
        });
        const points = new Points(g, m);
        points.frustumCulled = false;
        points.renderOrder = 6;
        return points;
    }, [count, colour, size, box, dense, run]);
    useEffect(() => () => { points.geometry.dispose(); (points.material as ShaderMaterial).dispose(); }, [points]);
    const blown = useRef([0, 0, 0]);
    useFrame((_, dt) => {
        const { uniforms } = points.material as ShaderMaterial, metre = run.course.metre, step = run.still ? 0 : Math.min(dt, .1);
        blown.current = blown.current.map((v, i) => v + wind[i] * step);
        uniforms.blown.value = blown.current;
        uniforms.centre.value = [camera.position.x / metre, camera.position.y / metre, camera.position.z / metre];
        uniforms.size.value = size * metre * view.height * picture.share;
    });
    return <primitive object={points} />;
}

/** Air so thick that it hides the sky: `level` is 0 when it is clear and 1 when nothing can be seen above the fog. */
export function Veil({ colour, level }: { colour: string; level: (run: Run) => number }) {
    const run = useRun(), dome = useRef<Mesh>(null);
    useFrame(() => {
        const thick = level(run), d = dome.current;
        if (!d) return;
        d.visible = thick > .01;
        d.position.set(run.going.x, run.going.y, run.going.z);
        (d.material as MeshBasicMaterial).opacity = thick;
    });
    return <mesh ref={dome} visible={false} renderOrder={-6}><sphereGeometry args={[1100, 20, 14]} /><meshBasicMaterial color={colour} transparent opacity={0} side={DoubleSide} depthWrite={false} fog={false} /></mesh>;
}

/** The clouds that `run.puff` throws up. */
export function Puffs({ colour, dark = '#5b5248', additive = false }: { colour: string; dark?: string; additive?: boolean }) {
    const run = useRun(), view = useThree(s => s.gl.domElement);
    const points = useMemo(() => {
        const g = new BufferGeometry(), n = run.puffs.length;
        g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage));
        g.setAttribute('look', new BufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage));
        const m = new ShaderMaterial({
            transparent: true, depthWrite: false, blending: additive ? AdditiveBlending : NormalBlending,
            uniforms: { tall: { value: 700 }, pale: { value: new Color(colour) }, dark: { value: new Color(dark) }, map: { value: softSprite() } },
            vertexShader: /* glsl */`attribute vec3 look; uniform float tall; varying vec2 v;
                void main() { vec4 seen = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * seen; gl_PointSize = min(tall * .9, look.x * tall / max(.6, -seen.z)); v = vec2(look.y * smoothstep(1., 3.5, -seen.z), look.z); }`,
            fragmentShader: /* glsl */`uniform sampler2D map; uniform vec3 pale, dark; varying vec2 v;
                void main() { float a = texture2D(map, gl_PointCoord).a; a *= a * v.x; if (a < .005) discard; gl_FragColor = vec4(mix(dark, pale, v.y), a); ${TAIL} }`,
        });
        const points = new Points(g, m);
        points.frustumCulled = false;
        points.renderOrder = 5;
        return points;
    }, [run, colour, dark, additive]);
    useEffect(() => () => { points.geometry.dispose(); (points.material as ShaderMaterial).dispose(); }, [points]);
    useFrame((_, delta) => {
        const dt = Math.min(delta, .1), at = points.geometry.attributes.position as BufferAttribute, look = points.geometry.attributes.look as BufferAttribute;
        run.puffs.forEach((p, i) => {
            p.age += dt;
            const t = p.age / p.life;
            if (t >= 1) { look.setXYZ(i, 0, 0, 0); at.setXYZ(i, 0, -999, 0); return; }
            p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
            const drag = Math.exp(-dt * 2.2);
            p.vx *= drag; p.vz *= drag; p.vy = p.vy * drag - .5 * dt;
            at.setXYZ(i, p.x, p.y, p.z);
            look.setXYZ(i, p.size + p.grow * p.age, p.dense * Math.min(1, t * 9) * (1 - t) ** 1.4, p.light);
        });
        at.needsUpdate = look.needsUpdate = true;
        (points.material as ShaderMaterial).uniforms.tall.value = view.height * picture.share * run.course.metre * 1.1;
    });
    return <primitive object={points} />;
}

/** Hoofprints or wheel tracks: flat marks laid behind the mount, the oldest taken up again. */
export function Trail({ step, sides, size, colour, dense, count = 260, back = 0 }: { step: number; sides: number[]; size: [number, number]; colour: string; dense: number; count?: number; back?: number }) {
    const { going, track } = useRun();
    const mesh = useMemo(() => {
        const mark = new PlaneGeometry(size[0], size[1]).rotateX(-Math.PI / 2);
        const m = new InstancedMesh(mark, new MeshStandardMaterial({ map: softSprite(), color: colour, transparent: true, opacity: dense, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), count);
        (m.material as MeshStandardMaterial).userData.grain = 'none';
        m.frustumCulled = false;
        m.count = 0;
        m.instanceMatrix.setUsage(DynamicDrawUsage);
        return m;
    }, [size, colour, dense, count]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshStandardMaterial).dispose(); mesh.dispose(); }, [mesh]);
    const state = useRef({ gone: 0, next: 0, side: 0 }), spot = useMemo(() => new Object3D(), []);
    useFrame(() => {
        const s = state.current;
        if (going.gone - s.gone > step * 8) s.gone = going.gone - step;
        while (going.gone - s.gone >= step) {
            s.gone += step;
            if (going.air) continue;
            // wheels leave all their marks at once, feet take turns
            const lines = step < 1 ? sides : [sides[s.side++ % sides.length]];
            const late = going.gone - s.gone;
            for (const aside of lines) {
                const x = going.x + Math.cos(going.head) * aside - Math.sin(going.way) * (late + back), z = going.z - Math.sin(going.head) * aside - Math.cos(going.way) * (late + back);
                spot.position.set(x, track.ground(x, z) + .02, z);
                spot.rotation.set(-Math.atan(track.ground(x, z + .5) - track.ground(x, z - .5)), going.way, 0, 'YXZ');
                spot.updateMatrix();
                mesh.setMatrixAt(s.next, spot.matrix);
                s.next = (s.next + 1) % count;
                mesh.count = Math.min(count, mesh.count + 1);
            }
            mesh.instanceMatrix.needsUpdate = true;
        }
    });
    return <primitive object={mesh} />;
}

/** Smoke that rises from a few fixed places: hearths, stoves and engines. */
export function Smoke({ from, colour, dark, tall = 9, size = 1.6, lean = [.5, .2], dense = .5, count = 12 }: { from: Pick<Vector3, 'x' | 'y' | 'z'>[]; colour: string; dark?: string; tall?: number; size?: number; lean?: [number, number]; dense?: number; count?: number }) {
    const run = useRun(), view = useThree(s => s.gl.domElement);
    const points = useMemo(() => {
        const g = new BufferGeometry(), at: number[] = [], seed: number[] = [];
        for (const p of from) for (let i = 0; i < count; i++) { at.push(p.x, p.y, p.z); seed.push(i / count + run.random() * .05, run.random(), run.random()); }
        g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
        g.setAttribute('seed', new BufferAttribute(new Float32Array(seed), 3));
        const m = new ShaderMaterial({
            transparent: true, depthWrite: false,
            uniforms: { clock: { value: 0 }, high: { value: 700 }, tall: { value: tall }, size: { value: size }, lean: { value: lean }, pale: { value: new Color(colour) }, dark: { value: new Color(dark ?? colour) }, dense: { value: dense }, map: { value: softSprite() } },
            vertexShader: /* glsl */`attribute vec3 seed; uniform float clock, tall, size, high; uniform vec2 lean; varying vec2 v;
                void main() { float t = fract(seed.x + clock * .1); vec3 p = position + vec3(lean.x * t * t * tall + sin(t * 6. + seed.y * 6.) * .3 * t * size, t * tall, lean.y * t * t * tall + cos(t * 5. + seed.z * 6.) * .3 * t * size);
                    vec4 seen = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * seen; gl_PointSize = size * (.4 + t * 2.4) * high / max(1., -seen.z); v = vec2(min(1., t * 8.) * (1. - t) * (1. - t), t); }`,
            fragmentShader: /* glsl */`uniform sampler2D map; uniform vec3 pale, dark; uniform float dense; varying vec2 v;
                void main() { float a = texture2D(map, gl_PointCoord).a; a *= a * v.x * dense; if (a < .005) discard; gl_FragColor = vec4(mix(dark, pale, min(1., v.y * 1.6)), a); ${TAIL} }`,
        });
        const points = new Points(g, m);
        points.frustumCulled = false;
        points.renderOrder = 4;
        return points;
    }, [from, colour, dark, tall, size, lean, dense, count, run]);
    useEffect(() => () => { points.geometry.dispose(); (points.material as ShaderMaterial).dispose(); }, [points]);
    useFrame(() => {
        const { uniforms } = points.material as ShaderMaterial;
        uniforms.clock.value = run.still ? 3 : run.clock;
        uniforms.high.value = view.height * picture.share * run.course.metre * 1.1;
    });
    return <primitive object={points} />;
}
