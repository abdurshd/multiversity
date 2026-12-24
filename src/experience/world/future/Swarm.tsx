/* The Swarm in 2200: a deck of dark glass beside the Sun, a cloud of mirrors, and Mercury being taken apart. */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, LatheGeometry, MathUtils, Object3D, ShaderMaterial, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, type Group, type InstancedMesh } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Wood, type Planted } from '../../look/Wood';
import type { Vec3 } from '../../types';
import { box } from '../helix/fit';
import { RackLamps } from '../helix/Glow';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { Cosmos, NearSun, NOISE } from './Cosmos';

const SUN: Vec3 = [0, 120, -600], SUN_SIZE = 86, MIDDLE = -10;

/** Mirrors on tilted rings round the Sun, each plate turned to face it. */
function Mirrors({ closing }: { closing: boolean }) {
    const rings = useRef<Group>(null), count = closing ? 620 : 300;
    const bands = useMemo(() => {
        const random = mulberry32(17);
        return Array.from({ length: closing ? 9 : 5 }, (_, k) => ({ tilt: [(random() - .5) * 1.1 + (k % 2 ? .35 : -.3), 0, (k / 9 - .4) * 2.6] as Vec3, r: (closing ? 108 : 150) + k * (closing ? 7 : 19), speed: (.012 + random() * .02) * (k % 2 ? -1 : 1) }));
    }, [closing]);
    const place = useCallback((mesh: InstancedMesh | null) => {
        if (!mesh) return;
        const random = mulberry32(mesh.id), o = new Object3D(), c = new Color(), r = mesh.userData.r as number;
        for (let i = 0; i < mesh.count; i++) {
            const lane = i % 4, a = (Math.floor(i / 4) + (lane % 2) * .5) / (mesh.count / 4) * Math.PI * 2, out = r + (random() - .5) * 3;
            o.position.set(Math.cos(a) * out, (lane - 1.5) * 7.2 + (random() - .5), Math.sin(a) * out); o.lookAt(mesh.parent!.localToWorld(new Vector3(0, o.position.y * .8, 0)).sub(mesh.parent!.getWorldPosition(new Vector3())));
            o.rotation.set(0, -a + Math.PI / 2, 0); o.scale.setScalar(random() < .07 ? .01 : .9 + random() * .3); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
            mesh.setColorAt(i, c.set(random() > .5 ? '#f2c878' : '#caa050').multiplyScalar(.7 + random() * .7));
        }
        mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }, []);
    useFrame((_, dt) => { rings.current?.children.forEach((g, i) => { g.children[0].rotation.y += dt * bands[i].speed; }); });
    return <group ref={rings} position={SUN}>
        {bands.map(({ tilt, r }, k) => <group key={`${k}-${r}`} rotation={tilt}><group>
            <instancedMesh ref={place} userData-r={r} args={[undefined, undefined, count]} frustumCulled={false}>
                <circleGeometry args={[4.1, 6]} /><meshStandardMaterial side={DoubleSide} metalness={.55} roughness={.3} emissive="#ff9a3a" emissiveIntensity={.34} fog={false} userData-grain="none" />
            </instancedMesh>
            <mesh rotation-x={Math.PI / 2}><torusGeometry args={[r, .28, 5, 180]} /><meshBasicMaterial color="#8a6a3a" fog={false} /></mesh>
        </group></group>)}
    </group>;
}

/** Mercury: craters on the whole side, terraces and fire on the side that has been dug away. */
function Mercury({ healed }: { healed: boolean }) {
    const spin = useRef<Group>(null);
    const paint = useMemo(() => new ShaderMaterial({
        side: DoubleSide, uniforms: { time: { value: 0 }, heat: { value: healed ? .12 : 1 } },
        vertexShader: 'varying vec3 vP, vN, vV; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `${NOISE} uniform float time, heat; varying vec3 vP, vN, vV;
            float dish(vec3 p, float k) { vec3 g = p * k, i = floor(g); float best = 0.; for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) for (int z = 0; z < 2; z++) { vec3 c = i + vec3(float(x), float(y), float(z)); vec3 at = c + (vec3(hash(c), hash(c + 3.), hash(c + 7.)) - .5) * .7; float r = .18 + .3 * hash(c + 11.), d = length(g - at) / r; best += (1. - smoothstep(1., 1.25, d)) * smoothstep(.75, 1., d) * .8 - (1. - smoothstep(.3, .95, d)) * .5; } return best; }
            void main() {
                vec3 p = normalize(vP);
                float bite = dot(p, normalize(vec3(.62, .22, .75))) + (fbm(p * 4.) - .5) * .34, step_ = floor(bite * 22.) / 22.;
                if (bite > .72) discard;
                vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
                float relief = dish(p, 4.5) + dish(p, 10.) * .6 + dish(p, 21.) * .35;
                float day = max(0., dot(n, normalize(vec3(.75, .35, -.2))) * .9 + relief * .13);
                vec3 rock = mix(vec3(.2, .175, .155), vec3(.5, .45, .4), fbm(p * 7.)) * (1. + relief * .28);
                vec3 c = rock * (day * 1.7 + .13);
                float cut = smoothstep(.34, .4, bite), lip = 1. - smoothstep(.0, .03, abs(fract(bite * 22.) - .5) - .42);
                c = mix(c, vec3(.17, .11, .085) * (.6 + hash(vec3(step_)) * .8), cut);
                float seam = smoothstep(.42, .72, bite) * pow(noise(p * 16. + time * .05), 1.6);
                c += vec3(1.5, .5, .1) * heat * (seam * 1.3 + cut * lip * .45 * step(.4, noise(vec3(step_ * 90., p.x * 26., p.y * 26.))));
                if (!gl_FrontFacing) c = vec3(1.1, .3, .05) * heat * (.35 + .8 * noise(p * 9. + time * .1)) + vec3(.05, .03, .025);
                gl_FragColor = vec4(c, 1.);
                #include <colorspace_fragment>
            }`,
    }), [healed]);
    // the iron heart, cracked and glowing
    const core = useMemo(() => new ShaderMaterial({
        uniforms: { time: { value: 0 }, heat: { value: healed ? .25 : 1 } },
        vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `${NOISE} uniform float time, heat; varying vec3 vP;
            void main() { vec3 p = normalize(vP); float a = fbm(p * 4. + time * .02), crack = 1. - smoothstep(.0, .09, abs(a - .5)); gl_FragColor = vec4(mix(vec3(.16, .05, .025), vec3(1.6, .62, .14), clamp(crack + smoothstep(.55, .75, a) * .5, 0., 1.)) * heat, 1.);
                #include <colorspace_fragment>
            }`,
    }), [healed]);
    useEffect(() => () => { paint.dispose(); core.dispose(); }, [paint, core]);
    useFrame(({ clock }) => { paint.uniforms.time.value = core.uniforms.time.value = clock.elapsedTime; if (spin.current) spin.current.rotation.y = clock.elapsedTime * .012; });
    return <group position={[-90, 30, -190]}>
        <mesh material={paint} scale={40}><sphereGeometry args={[1, 96, 64]} /></mesh>
        <mesh material={core} scale={15}><sphereGeometry args={[1, 48, 32]} /></mesh>
        <group ref={spin}><Model build={buildScaffold} roughness={.4} metalness={.6} grain="none" /></group>
        {!healed && <sprite scale={92} position={[20, 8, 24]}><spriteMaterial map={softSprite()} color="#ff8a3a" opacity={.24} transparent depthWrite={false} blending={AdditiveBlending} fog={false} /></sprite>}
    </group>;
}
/** Hoops and lifts that hold the open half together. */
function buildScaffold() {
    const out: BufferGeometry[] = [];
    for (const [r, x, y] of [[43, 1.35, .2], [45, 1.2, .5], [47, .2, .75]]) out.push(piece(new TorusGeometry(r, .42, 6, 120), '#8d99a5', [0, 0, 0], [x, y, 0]));
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, v = new Vector3(Math.cos(a) * 45, Math.sin(a) * 45, 0).applyAxisAngle(new Vector3(1, 0, 0), 1.2).applyAxisAngle(new Vector3(0, 1, 0), .5); out.push(piece(box(2.6, 1.3, 1.3), i % 3 ? '#c9a24f' : '#59646f', [v.x, v.y, v.z], [0, a, a])); }
    return join(out);
}

/** Rock and metal on its way from Mercury to the mirrors, with tugs among it. */
function Stream() {
    const rocks = useRef<InstancedMesh>(null), n = 520;
    const [curve, bits, o] = useMemo(() => {
        const random = mulberry32(9);
        return [new CatmullRomCurve3([new Vector3(-66, 38, -168), new Vector3(-30, 72, -190), new Vector3(20, 128, -290), new Vector3(60, 150, -430), new Vector3(20, 130, -520)]),
            Array.from({ length: n }, () => ({ p: random(), off: new Vector3(random() - .5, random() - .5, random() - .5).multiplyScalar(4 + random() * 9), s: Math.pow(random(), 3) * 2.1 + .22, w: random() * 6 })), new Object3D()] as const;
    }, []);
    useFrame(({ clock }) => {
        const m = rocks.current; if (!m) return;
        bits.forEach(({ p, off, s, w }, i) => { const t = (p + clock.elapsedTime * .012) % 1; curve.getPoint(t, o.position).addScaledVector(off, .5 + t * 1.6); o.rotation.set(w + clock.elapsedTime * .3, w * 2, 0); o.scale.setScalar(s * (.8 + t)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
        m.instanceMatrix.needsUpdate = true;
    });
    return <instancedMesh ref={rocks} args={[undefined, undefined, n]} frustumCulled={false}><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#9a8a78" emissive="#ff7a2a" emissiveIntensity={.24} flatShading roughness={.8} fog={false} userData-grain="none" /></instancedMesh>;
}

/** The deck, its hull below, the rail and three hoops overhead. */
function buildDeck() {
    const out: BufferGeometry[] = [piece(new LatheGeometry([[0, -22], [2, -20], [5, -13], [16, -8], [36, -4.6], [45, -2.4], [47, -1.2], [47.4, .1], [46.6, .5], [45.4, .5], [45.2, -.05], [0, -.05]].map(([r, y]) => new Vector2(r, y)), 96), '#39424e', [0, 0, MIDDLE])];
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); out.push(piece(box(.3, 3.3, .5, .1), '#8d99a5', [s * 46, 2, MIDDLE + c * 46], [0, a, 0]), piece(new BoxGeometry(1.2, .5, 7), i % 2 ? '#4a5563' : '#2f3742', [s * 41, -3.7, MIDDLE + c * 41], [.12, a, 0])); }
    out.push(piece(new TorusGeometry(46, .24, 8, 128), '#c9a24f', [0, 3.7, MIDDLE], [Math.PI / 2, 0, 0]));
    // great hoops that carry the shade and the feeds
    for (const [z, r] of [[-54, 50], [-30, 57], [34, 57]]) {
        const h = new TorusGeometry(r, 1.25, 8, 90, Math.PI * 1.16); out.push(piece(h, '#59646f', [0, -4, z], [0, 0, -Math.PI * .08]), piece(new TorusGeometry(r - 1.7, .22, 6, 90, Math.PI * 1.16), '#c9a24f', [0, -4, z], [0, 0, -Math.PI * .08]));
        for (let i = 0; i < 13; i++) { const a = -Math.PI * .04 + i / 12 * Math.PI * 1.08; out.push(piece(box(4, 1.6, 2.6, .2), i % 2 ? '#2f3742' : '#7d8995', [Math.cos(a) * r, -4 + Math.sin(a) * r, z], [0, 0, a + Math.PI / 2])); }
    }
    for (const a of [.62, 1.14, 2.0, 2.52]) out.push(piece(new TubeGeometry(new CatmullRomCurve3([new Vector3(Math.cos(a) * 50, -4 + Math.sin(a) * 50, -54), new Vector3(Math.cos(a) * 57, -4 + Math.sin(a) * 57, -30), new Vector3(Math.cos(a) * 57, -4 + Math.sin(a) * 57, 34)]), 40, .5, 6), '#4a5563'));
    return join(out);
}

function deckMap() {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 2048;
    const c = canvas.getContext('2d')!, random = mulberry32(6), r = 46, h = r * Math.sqrt(3);
    c.fillStyle = '#10151c'; c.fillRect(0, 0, 2048, 2048);
    for (let q = 0; q < 34; q++) for (let k = 0; k < 28; k++) {
        const x = q * r * 1.5, y = k * h + (q % 2) * h / 2, d = Math.hypot(x - 1024, y - 1024);
        c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos(i * Math.PI / 3) * (r - 2), y + Math.sin(i * Math.PI / 3) * (r - 2)); c.closePath();
        const l = 17 + random() * 7; c.fillStyle = random() < .1 ? '#46505c' : `hsl(214 16% ${l}%)`; c.fill();
        if (random() < .16) { c.strokeStyle = d < 600 ? '#6fc4ee' : '#c9a24f'; c.lineWidth = 3; c.stroke(); }
    }
    for (const [d, w, t] of [[300, 5, '#6fc4ee'], [316, 2, '#6fc4ee'], [700, 6, '#c9a24f'], [990, 12, '#c9a24f']] as const) { c.strokeStyle = t; c.lineWidth = w; c.beginPath(); c.arc(1024, 1024, d, 0, 7); c.stroke(); }
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
    return map;
}

/** A tower where a million copied minds live: a twisted stack of plates round a shaft. */
function buildMind() {
    const out: BufferGeometry[] = [piece(pipe(2.2, .6, 2.6, 6), '#2f3742', [0, .3, 0]), piece(pipe(.6, 17, .9, 6), '#141a21', [0, 9, 0])];
    for (let i = 0; i < 30; i++) { const t = i / 29, r = 1.75 - Math.sin(t * Math.PI) * .55; out.push(piece(new CylinderGeometry(r, r, .26, 6), i % 5 ? '#59646f' : '#c9a24f', [0, 1 + i * .54, 0], [0, i * .11, 0])); }
    out.push(piece(new CylinderGeometry(.05, .5, 5, 6), '#8d99a5', [0, 19.6, 0]));
    return join(out);
}
const buildMindLight = () => join(Array.from({ length: 29 }, (_, i) => piece(new CylinderGeometry(1.1, 1.1, .1, 6), i % 7 === 3 ? '#ffc27a' : '#8fdcff', [0, 1.27 + i * .54, 0], [0, i * .11, 0])));
const MINDS: Spot[] = [[-35, -34, 1], [35, -36, 1], [-40, -6, .82], [41, -4, .82], [-37, 22, .7], [38, 23, .7]].map(([x, z, size], i) => ({ at: [x, 0, z], turn: i, size }));
const SHELVES: Spot[] = [-1, 1].flatMap(s => Array.from({ length: 9 }, (_, i): Spot => { const a = s * (1.02 + i * .062); return { at: [Math.sin(a) * 42.6, 0, MIDDLE - Math.cos(a) * 42.6], turn: -a, size: 3.6 }; }));

const TREES: Planted[] = [{ at: [-24, 3.1, 12], tall: 7.4, species: 'oak' }];
/** The archive: the last garden, under a bell of glass. */
function buildBed() {
    const out: BufferGeometry[] = [piece(new LatheGeometry([[0, 0], [4.6, 0], [4.8, .5], [4.1, 1.1], [3.9, 2.2], [4.5, 2.7], [4.5, 3], [4.15, 3], [4.05, 2.8], [0, 2.8]].map(([r, y]) => new Vector2(r, y)), 48), '#59646f')], random = mulberry32(4);
    out.push(piece(new SphereGeometry(4, 28, 12, 0, 6.3, 0, 1.57), '#4a3626', [0, 2.6, 0], [0, 0, 0], [1, .2, 1]));
    for (let i = 0; i < 90; i++) { const a = random() * 6.28, r = Math.sqrt(random()) * 3.7, k = .16 + random() * .32, y = 2.6 + .8 * Math.sqrt(1 - (r / 4) ** 2); out.push(piece(new SphereGeometry(k, 7, 5), ['#4f7a3a', '#6b9a44', '#3c6433', '#8aa84e'][i % 4], [Math.cos(a) * r, y, Math.sin(a) * r], [0, a, 0], [1.3, .8, 1])); if (i % 6 === 0) out.push(piece(new SphereGeometry(.09, 6, 5), ['#e8d35a', '#e8e2ee', '#d8607a'][i % 3], [Math.cos(a) * r, y + k * .8, Math.sin(a) * r])); }
    for (let i = 0; i < 7; i++) { const a = 1 + i * .3, r = 2.6 + (i % 2) * .5; out.push(piece(new SphereGeometry(.4, 7, 5), '#8b8f8c', [Math.cos(a) * r, 2.95, Math.sin(a) * r], [i, i, 0], [1.2, .7, .9])); }
    for (let i = 0; i < 3; i++) out.push(piece(new TorusGeometry(4.35, .07, 6, 40, Math.PI), '#c9a24f', [0, 3, 0], [0, i * Math.PI / 3, 0], [1, 1.78, 1]));
    return join(out);
}

/** Small craft with lights, passing between the mirrors and the deck. */
function Tugs() {
    const all = useRef<Group>(null);
    useFrame(({ clock }) => { all.current?.children.forEach((g, i) => { const t = clock.elapsedTime * (.05 + i * .007) + i * 1.9, r = 92 + i * 13; g.position.set(Math.cos(t) * r, 24 + i * 8 + Math.sin(t * 2) * 7, -70 + Math.sin(t) * r * .7); g.rotation.set(0, -t, Math.sin(t) * .2); }); });
    return <group ref={all}>{[0, 1, 2, 3, 4, 5].map(i => <group key={i}><Model build={buildTug} roughness={.35} metalness={.5} grain="none" /><mesh position={[0, 0, -6.2]}><sphereGeometry args={[.8, 10, 8]} /><meshBasicMaterial color="#8fdcff" toneMapped={false} /></mesh></group>)}</group>;
}
function buildTug() {
    const out: BufferGeometry[] = [piece(new LatheGeometry([[0, -5], [1.1, -4.6], [1.5, -2], [1.4, 1.6], [.8, 4], [0, 5]].map(([r, y]) => new Vector2(r, y)), 18), '#d5dade', [0, 0, 0], [Math.PI / 2, 0, 0]), piece(box(1.5, .5, 1.6, .2), '#1c2a36', [0, .95, 2.4], [.3, 0, 0])];
    for (const s of [-1, 1]) out.push(piece(box(5, .12, 2.4, .05), '#27406a', [s * 4.2, 0, -.6]), piece(pipe(.55, 3.4, .75, 14), '#8d99a5', [s * 1.5, -.5, -3.6], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 4; i++) out.push(piece(box(1.5, 1.3, 1.7, .08), i % 2 ? '#b5703a' : '#9a8a78', [0, -1.9, -2.7 + i * 1.8]));
    return join(out);
}

export function Space2200() {
    const { id, ending } = useStage();
    const closing = ending === 'dyson-swarm' || id === 'devoured', garden = ending === 'garden-of-minds' || id === 'garden';
    const floor = useMemo(deckMap, []), beam = useRef<Group>(null);
    useEffect(() => () => floor.dispose(), [floor]);
    useFrame(({ clock }) => { if (beam.current) beam.current.children.forEach((m, i) => { m.scale.setScalar(1 + MathUtils.smoothstep(Math.sin(clock.elapsedTime * 1.4 + i), .2, 1) * .22); }); });
    return <group>
        <Cosmos tones={['#04050b', '#1c2c52', '#6a3a22', '#ffd2a0']} thick={.7} turn={2.1} />
        <NearSun at={SUN} size={SUN_SIZE} power={ending === 'dyson-swarm' ? .55 : 1} />
        <Mirrors closing={closing} />
        {ending !== 'dyson-swarm' && <Mercury healed={garden} />}
        {!garden && <Stream />}
        <Tugs />
        <Model build={buildDeck} roughness={.4} metalness={.55} grain="none" />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0, MIDDLE]} receiveShadow><circleGeometry args={[45.4, 96]} /><meshStandardMaterial map={floor} roughness={.74} metalness={.12} userData-grain="none" /></mesh>
        <mesh position={[0, 1.9, MIDDLE]}><cylinderGeometry args={[46, 46, 3, 96, 1, true]} /><meshStandardMaterial color="#bfe0f2" transparent opacity={.1} roughness={.05} metalness={.4} side={DoubleSide} depthWrite={false} userData-grain="none" /></mesh>
        <mesh position={[0, .56, MIDDLE]} rotation-x={Math.PI / 2}><torusGeometry args={[45.4, .1, 6, 128]} /><meshBasicMaterial color="#6fd0ff" toneMapped={false} /></mesh>
        <Many build={buildMind} spots={MINDS} roughness={.3} metalness={.6} grain="none" />
        <Many build={buildMindLight} spots={MINDS} glow={1.5} shadow={false} />
        <Many build={buildShelf} spots={SHELVES} roughness={.4} metalness={.5} grain="none" />
        <RackLamps spots={SHELVES} tones={['#7fe0ff', '#ffc27a']} />
        <Model build={buildBed} position={[-24, 0, 12]} roughness={.6} metalness={.15} grain="none" />
        <Wood trees={TREES} />
        <mesh position={[-24, 3, 12]} scale={[1, 1.78, 1]}><sphereGeometry args={[4.4, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#d8f0ff" transparent opacity={.13} roughness={.03} metalness={.3} depthWrite={false} userData-grain="none" /></mesh>
        <pointLight position={[-24, 9.4, 12]} color="#fff0cc" intensity={150} distance={22} decay={1.7} />
        {/* the light Aura speaks from */}
        <group ref={beam} position={[2, 0, -20]}>{[5.4, 7.4, 9.6].map((r, i) => <mesh key={r} position-y={7 + i} rotation={[.3 * i, .5 * i, .2]}><torusGeometry args={[r, .05, 6, 80]} /><meshBasicMaterial color={i === 1 ? '#ffc27a' : '#8fdcff'} transparent opacity={.7} toneMapped={false} /></mesh>)}</group>
        <pointLight position={[2, 11, -4]} color="#cfe8ff" intensity={260} distance={44} decay={1.6} />
        <pointLight position={[0, 26, 30]} color="#9fc4e8" intensity={420} distance={90} decay={1.5} />
        <pointLight position={[-52, 40, -130]} color="#ff8a3a" intensity={garden ? 100 : 1500} distance={160} decay={1.4} />
        <hemisphereLight args={['#a8c0e0', '#1a1e28', .6]} />
    </group>;
}
const buildShelf = () => {
    const out: BufferGeometry[] = [piece(box(.66, 2.2, .7), '#20272f', [0, 1.1, .12])];
    for (const s of [-1, 1]) out.push(piece(box(.04, 2.24, .08), '#c9a24f', [s * .31, 1.12, .5]));
    for (let i = 0; i < 20; i++) out.push(piece(new BoxGeometry(.56, .012, .03), '#4a5563', [0, .16 + i * .1, .49]));
    return join(out);
};
