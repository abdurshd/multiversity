/* The night of 27 October 1962 in the Sargasso Sea: B-59 comes up between American destroyers, into their searchlights.
   On the stern of the nearest one a band is playing, as the submariners told it later. Laid out in metres; the boat's bow is at +z. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CylinderGeometry, DoubleSide, type Group, Quaternion, ShaderMaterial, SphereGeometry, Vector3 } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Mood } from '../../look/Mood';
import { Sea } from '../../look/Sea';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { hose } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { b, InstancedBoxes, useStage } from '../modern/kit';
import { buildDestroyer, buildSubmarine } from '../ships';
import { Wake } from '../ww2/naval';
import { MushroomCloud } from './Blast';
import { buildBass, buildClarinet, buildDrums, buildTrombone, buildTrumpet } from './band';

const S = 2.2;
/** The nearest destroyer lies alongside, her stern abreast of the tower. */
const SHIPS: Spot[] = [{ at: [31, 0, -36], turn: Math.PI }, { at: [-74, 0, 34], turn: .5 }, { at: [-40, 0, -120], turn: 1.9 }, { at: [52, 0, 118], turn: -2.2 }];
const LAMPS: { from: Vec3; to: Vec3 }[] = [{ from: [31, 17, -47], to: [0, 7, 7] }, { from: [31, 9.4, -9], to: [0, 3, 22] }, { from: [-68, 16, 45], to: [0, 6, 4] }, { from: [-30, 16, -117], to: [0, 5, -18] }, { from: [45, 16, 110], to: [1, 6, 12] }];

/** The light of one lamp in the damp air: bright at the glass, gone at the far end, soft along its sides. */
function Beam({ from, to, i }: { from: Vec3; to: Vec3; i: number }) {
    const ref = useRef<Group>(null);
    const [shape, paint, turn] = useMemo(() => {
        const a = new Vector3(...from), way = new Vector3(...to).sub(a), long = way.length() * 1.12;
        const material = new ShaderMaterial({
            transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: { reach: { value: long } },
            vertexShader: 'varying float along; varying vec3 vN, vP; uniform float reach; void main() { along = position.y / reach; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
            fragmentShader: 'varying float along; varying vec3 vN, vP; void main() { float face = abs(dot(normalize(vN), normalize(vP))); float f = pow(face, 2.6) * (pow(max(0., 1. - along), 1.6) * .3 + .02) * smoothstep(1.5, 24., length(vP)); gl_FragColor = vec4(vec3(.8, .89, 1.) * f, 1.); }',
        });
        return [new CylinderGeometry(long * .05, .42, long, 48, 1, true).translate(0, long / 2, 0), material, new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.normalize())] as const;
    }, [from, to]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useFrame(({ clock }) => { const t = clock.elapsedTime * .5 + i * 2; ref.current?.rotation.set(Math.sin(t) * .012, Math.cos(t * .8) * .016, 0); });
    return <group ref={ref} position={from}><group quaternion={turn}>
        <mesh geometry={shape} material={paint} />
        <mesh><sphereGeometry args={[.5, 16, 12]} /><meshBasicMaterial color="#ffffff" toneMapped={false} fog={false} /></mesh>
    </group></group>;
}

/** Plates round the open bridge, so that the men on the tower stand behind something. */
const BRIDGE = [b(0, 8.55, 10.1, 2.7, 1.15, .1, '#1e2123'), ...[-1, 1].map(s => b(s * 1.32, 8.55, 7.9, .1, 1.15, 4.4, '#1e2123')), b(0, 9.14, 10.12, 2.9, .07, .2, '#3b4144'), ...[-1, 1].map(s => b(s * 1.32, 9.14, 7.9, .18, .07, 4.4, '#3b4144')), b(0, 8.05, 7.9, 2.5, .06, 4.2, '#2a2d2e')];
const HANDS: Member[] = [
    { kind: 'modern-man-4', position: [.7, 2.62, 14.4], facing: 1.2, clip: 'breathe', phase: 1 }, { kind: 'modern-man-4', position: [-.7, 2.64, 15.3], facing: 1.9, clip: 'look', phase: 3 }, { kind: 'modern-man-6', position: [.9, 2.68, 17.2], facing: 1.4, clip: 'breathe', phase: 5 },
    { kind: 'modern-man-6', position: [-.3, 2.7, 18.6], facing: 1.7, clip: 'sit', phase: 2 }, { kind: 'modern-man-4', position: [.8, 2.74, 20.3], facing: 1.5, clip: 'wait', phase: 4 }, { kind: 'modern-man-4', position: [-.9, 2.74, 21], facing: 1, clip: 'crouch', phase: 1.6 },
    { kind: 'modern-man-4', position: [.2, 2.5, -9.5], facing: 1.5, clip: 'look', phase: 6 }, { kind: 'modern-man-6', position: [-.6, 2.48, -11], facing: 1.8, clip: 'breathe', phase: 2.5 },
];

// ─── The band ──────────────────────────────────────────────────────────────

const DECK = 3.66, WHITE = '#f4f2ea', FACE = -Math.PI / 2;
/** A place on the stern of the nearest ship: across the deck towards the boat, and along it. */
const aft = (toward: number, along: number, up = 0): Vec3 => [31 - toward, DECK + up, 12.4 + along];
const PLAYERS: Member[] = [
    { kind: 'modern-man-4', position: aft(1.1, -1.5), facing: FACE, clip: 'aim', phase: 1, tint: WHITE }, { kind: 'modern-man-4', position: aft(1.3, -.3), facing: FACE, clip: 'aim', phase: 3, tint: WHITE }, { kind: 'modern-man-4', position: aft(1.1, .9), facing: FACE, clip: 'aim', phase: 5, tint: WHITE },
    { kind: 'modern-man-4', position: aft(-.62, -.5), facing: FACE, clip: 'desk', phase: 2, tint: WHITE }, { kind: 'modern-man-4', position: aft(-.3, 1.75), facing: FACE, clip: 'listen', phase: 4, tint: WHITE },
];
const CREW: Member[] = [
    [2.4, -4.2, 'clap'], [2.9, -5.1, 'look'], [1.6, -5.4, 'cheer'], [2.6, 3.6, 'clap'], [1.7, 4.4, 'wait'], [2.2, 5.4, 'look'], [-1.8, -4.4, 'clap'], [-2, 3.8, 'clap'], [-1.2, 5, 'talk'], [.4, -6.2, 'talk2'],
].map(([toward, along, clip], i): Member => ({ kind: 'modern-man-4', position: aft(Number(toward), Number(along)), facing: i < 6 ? FACE : FACE + (i % 2 ? .7 : -.7), clip: clip as Member['clip'], phase: i * 1.3, tint: i % 4 === 3 ? '#d9d2b4' : '#9db6d2' }));
/** Bulbs on a wire over the stern. */
const wire = (i: number): Vec3 => [31 + Math.sin(i * .52) * .5, DECK + 3.1 - Math.sin(i / 12 * Math.PI) * .42, 6 + i * 1.04];
const BULBS: Spot[] = Array.from({ length: 13 }, (_, i) => { const [x, y, z] = wire(i); return { at: [x, y - .1, z] }; });
const buildBulb = () => join([piece(new SphereGeometry(.075, 14, 10), '#ffd28a', [0, 0, 0], [0, 0, 0], [1, 1.25, 1])]);
const buildWire = () => hose(Array.from({ length: 13 }, (_, i) => wire(i)), .012, '#1b1d1e', 5, 60);
const POLES = [...[5.6, 18.8].map(z => b(31, DECK + 1.6, z, .07, 3.2, .07, '#4d585c')), ...Array.from({ length: 12 }, (_, i) => b(28.05, DECK + .55, 6 + i * 1.15, .035, 1.1, .035, '#9aa5a8')), b(28.05, DECK + 1.08, 12.4, .03, .03, 13, '#c6cdcd'), b(28.05, DECK + .6, 12.4, .02, .02, 13, '#c6cdcd')];

/** The round white cap of an American sailor. */
const buildCap = () => join([piece(pipe(.098, .05, .104, 26), '#fbfaf4', [0, .03, 0]), piece(new SphereGeometry(.095, 22, 9, 0, Math.PI * 2, 0, Math.PI / 2), '#fbfaf4', [0, .04, 0], [0, 0, 0], [1, .55, 1])]);
const CAPS: Spot[] = [...PLAYERS, ...CREW].map(({ position: [x, y, z], facing = 0, clip }) => ({ at: [x + Math.sin(facing) * .02, y + (clip === 'desk' ? 1.33 : 1.73), z + Math.cos(facing) * .02] }));

function Band() {
    const horns = useRef<(Group | null)[]>([]);
    useFrame(({ clock }) => horns.current.forEach((h, i) => { if (h) h.rotation.x = -.12 + Math.sin(clock.elapsedTime * 3.4 + i * 1.3) * .07; }));
    return <group>
        <InstancedBoxes items={POLES} clean /><Model build={buildWire} grain="none" /><Many build={buildBulb} spots={BULBS} glow={2.1} shadow={false} />
        {[buildTrumpet, buildTrombone, buildClarinet].map((build, i) => { const p = PLAYERS[i].position; return <group key={i} position={[p[0], p[1] + 1.56, p[2]]} rotation-y={FACE}><group ref={h => { horns.current[i] = h; }} position={[-.02, 0, .15]}><Model build={build} roughness={.22} metalness={.75} grain="none" scale={1.12} /></group></group>; })}
        <Model build={buildDrums} position={aft(0, -.5)} rotation={[0, FACE, 0]} roughness={.35} metalness={.3} grain="none" />
        <Model build={buildBass} position={aft(.12, 1.6)} rotation={[0, FACE, .05]} roughness={.35} metalness={.05} grain="none" scale={1.02} />
        <Crowd members={PLAYERS} /><Crowd members={CREW} />
        <Many build={buildCap} spots={CAPS} roughness={.9} metalness={0} grain="none" shadow={false} />
    </group>;
}

export function Surfaced() {
    const { id } = useStage(), flash = id === 'b59-flash';
    const boat = useRef<Group>(null);
    useFrame(({ clock }) => { const t = clock.elapsedTime; boat.current?.position.set(0, Math.sin(t * .8) * .16, 0); boat.current?.rotation.set(Math.sin(t * .6) * .005, 0, Math.sin(t * .7) * .012); });
    if (flash) return <group>
        <Mood top="#2a1a1a" horizon="#8a4a2a" cover={.6} night />
        <Sea color="#1a2c3c" y={0} z={0} size={2400} />
        <MushroomCloud at={[30, 0, -620]} size={1.25} />
        <hemisphereLight args={['#ffb27a', '#1a2430', .5]} />
    </group>;
    return <group>
        <Mood top="#0a1322" horizon="#27364a" sun="#9db4d8" cover={.45} night />
        <Sea color="#122536" y={0} z={0} size={2200} />
        <group scale={S}>
            <group ref={boat}>
                <Model build={buildSubmarine} roughness={.32} metalness={.35} />
                <InstancedBoxes items={BRIDGE} shadow clean />
                <Crowd members={HANDS} />
                <Notable model="savitsky" at={[.55, 8.08, 9.1]} facing={1.25} clip="look" mood="stern" />
                <Notable model="arkhipov" at={[-.55, 8.08, 8.7]} facing={1.15} clip="breathe" mood="calm" />
            </group>
            <Many build={buildDestroyer} spots={SHIPS} roughness={.6} metalness={.2} />
            <Band />
            {LAMPS.map((l, i) => <Beam key={i} {...l} i={i} />)}
        </group>
        <Wake position={[0, .12, -20]} length={90} width={12} angle={0} />
        <pointLight position={[13 * S, 13 * S, 13 * S]} intensity={900} distance={110} decay={1.5} color="#dfeaff" />
        <pointLight position={[-9 * S, 7 * S, -9 * S]} intensity={300} distance={64} decay={1.5} color="#cfdcf2" />
        <pointLight position={[-12 * S, 10 * S, 8 * S]} intensity={420} distance={80} decay={1.5} color="#c3d6f4" />
        <pointLight position={[29 * S, 6.6 * S, 12.4 * S]} intensity={95} distance={34} decay={1.6} color="#ffcf8a" />
        <pointLight position={[26 * S, 6.2 * S, 13 * S]} intensity={60} distance={26} decay={1.6} color="#ffe0ad" />
        <hemisphereLight args={['#6f88ab', '#101a26', .55]} />
    </group>;
}
