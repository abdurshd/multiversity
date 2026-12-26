/* The bridge between Ivangorod and Narva, December 1991: one town until the autumn, two countries since. A lorry with sixty sacks of
   flour stands at a painted pole, and across the river one yellow window is waiting for it. In metres, inside a scene 1.75 times as large. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, Color, DoubleSide, PlaneGeometry, type Group, type Points } from 'three';
import { SNOWED } from '../../look/foliage';
import { Mood } from '../../look/Mood';
import { Sea } from '../../look/Sea';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { buildFloe } from '../../ride/riverKit';
import type { Vec3 } from '../../types';
import { useSettled } from '../../walk/deeds';
import { Building } from '../Building';
import { Breath, Spindrift } from '../colonial/winter';
import { ChimneySmoke } from '../colonial/field';
import { gather } from '../gather';
import { GlowBoxes, Sign } from '../helix';
import { Many, type Spot } from '../helix/Many';
import { Houses } from '../Houses';
import type { House } from '../houseKit';
import { Model } from '../Model';
import { b, useStage } from '../modern/kit';
import { Fire, mulberry32 } from '../parts';
import { groundNoise, softSprite } from '../textures';
import { buildHermann, buildIvangorod, LIMESTONE } from './fortress';
import { buildArm, buildArmFoot, buildBanks, buildBridge, buildCaravan, buildDrum, buildLampPost, buildLoaves, buildRoadSign, buildSack, buildShop, buildSledge, CARAVAN_GLOW, DECK, LAMPS, SHOP, WATER } from './kit';
import { buildGreenLorry, buildGreyLorry, buildRedLorry, buildWaitingFlour } from './lorry';
import { refold } from '../../look/refold';

const NARVA_METRE = 1.75;
const M = NARVA_METRE, SIZE = .97, HALF = Math.PI / 2, PI = Math.PI;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const DAWN: Vec3 = [60, 20, 150];
type Hour = 'night' | 'sunrise' | 'morning';
interface Act { hour: Hour; open: boolean; chain: boolean; counting: boolean; sharing: boolean; rolling: boolean; shop: 'dark' | 'lit' | 'bread' }
/** What the bridge looks like at each step of the story. */
function act(id: string, line: number): Act {
    const plain: Act = { hour: 'night', open: false, chain: false, counting: false, sharing: false, rolling: false, shop: 'lit' };
    if (id === 'bridge-hands') return { ...plain, hour: line ? 'sunrise' : 'night', chain: true, shop: line ? 'bread' : 'lit' };
    if (id === 'bridge-paper') return { ...plain, hour: line ? 'morning' : 'night', counting: !line, open: line > 0, rolling: line > 0, shop: line > 1 ? 'bread' : 'lit' };
    if (id === 'bridge-stays') return { ...plain, sharing: line === 0, shop: 'dark' };
    return plain;
}

// ─── People ────────────────────────────────────────────────────────────────
const WINTER = ['winter-man', 'winter-woman', 'winter-man-2', 'headscarf-woman', 'winter-man', 'winter-woman', 'cap-man'], MEN = ['winter-man', 'winter-man-2', 'winter-man', 'cap-man'];
const COATS = ['#3d4654', '#5b4538', '#4a5548', '#6b5a48', '#454552', '#6a3f3d', '#565b66'];
const DRUM: [number, number] = [8.2, 7.4];
/** The drivers who have waited since Sunday, round the drum. */
const DRIVERS = gather([{ at: DRUM, count: 5, wide: 3.4, deep: 3.4, facing: 0, mood: 'round', clip: 'warm', kinds: MEN }, { at: [6.2, 24], count: 3, wide: 2, deep: 3, facing: -.6, kinds: MEN }, { at: [5.8, 40], count: 3, wide: 1.6, deep: 4, facing: .4, kinds: MEN }], 14, WINTER, COATS, [[DRUM[0], DRUM[1], .8]]);
const OFFICER: Vec3 = [1.5, .03, -3.6];
const MOTHER: Vec3 = [-5.4, .03, -1.6];
const POST: Member[] = [
    { kind: 'winter-man-2', position: OFFICER, facing: .15, clip: 'read', tint: '#3f4d63', phase: 2 },
    { kind: 'police', position: [5.6, .03, -4.2], facing: -.5, clip: 'wait', tint: '#5d6670', phase: 4 },
];
const HER: Member[] = [{ kind: 'headscarf-woman', position: MOTHER, facing: .7, clip: 'wait', tint: '#6a3f3d', phase: 1 }];
/** Those who cross on foot with their bags: the only traffic the bridge has. */
const WALKERS: Member[] = Array.from({ length: 9 }, (_, i): Member => ({ kind: WINTER[(i * 3 + 1) % 7], position: [i % 2 ? 5.4 : -5.5, .24, -16 - i * 8.6], facing: i % 2 ? 0 : PI, clip: 'walk', tint: COATS[i % 7], phase: i * .7 }));
const pace = (live: Live[], _t: number, dt: number) => live.forEach((l, i) => { const out = i % 2 ? 1 : -1; l.z += out * Math.min(dt, .1) * 1.05; if (l.z > -13) l.z = -92; if (l.z < -92) l.z = -13; });
/** From the lorry to the oven: a hand every two metres. */
const CHAIN: Member[] = Array.from({ length: 50 }, (_, i): Member => ({ kind: WINTER[(i * 5 + 2) % 7], position: [-4.1 + Math.sin(i * 2.3) * .12, .03, 3.4 - i * 2.06], facing: (i % 2 ? 0 : PI) + (i % 2 ? -.5 : .5), clip: i % 5 === 3 ? 'talk' : 'present', tint: COATS[(i * 4 + 1) % 7], phase: i * .83 % 5, size: .95 + i * 7 % 10 * .01 }));
const LINE_X = -3.45, LINE_FROM = 4, LINE_TO = -99;
const COUNTERS: Member[] = [
    { kind: 'winter-man-2', position: [-4.3, .03, 9.6], facing: 1.9, clip: 'read', tint: '#3f4d63' }, { kind: 'cap-man', position: [-1.1, .03, 9.9], facing: PI + .5, clip: 'present', tint: '#5b4538', phase: 2 }, { kind: 'winter-man', position: [-2.6, .03, 11.2], facing: PI, clip: 'talk', tint: '#4a5548', phase: 4 },
    { kind: 'police', position: [-5.4, .03, 11.4], facing: 2.2, clip: 'think', tint: '#5d6670', phase: 1 },
];
const SHARERS = gather([{ at: [-3, 13.6], count: 15, wide: 9, deep: 5, facing: PI, kinds: WINTER }], 62, WINTER, COATS, [[-2.4, 8, 2.4]]);
const HANDING: Member[] = [{ kind: 'cap-man', position: [-1.6, .03, 9.6], facing: .2, clip: 'present', tint: '#5b4538' }, { kind: 'winter-man', position: [-3.4, .03, 9.7], facing: -.3, clip: 'present', tint: '#4a5548', phase: 3 }];
const [SX, , SZ] = SHOP;
/** The queue at the shop on the far bank, there since five. */
const QUEUE: Member[] = Array.from({ length: 17 }, (_, i): Member => ({ kind: ['headscarf-woman', 'winter-woman', 'winter-man', 'headscarf-woman', 'winter-man', 'winter-man-2'][i * 5 % 6], position: [SX + 1.9 - i * .84, .03, SZ + 6.7 + Math.sin(i * .9) * .22], facing: HALF + Math.sin(i * 2.1) * .3, clip: (['wait', 'folded', 'breathe', 'chat', 'look', 'warm'] as const)[i % 6], tint: COATS[(i * 3) % 7], phase: i * 1.1 % 7 }));
const FED: Member[] = [{ kind: 'winter-woman', position: [SX + 4.6, .03, SZ + 6.4], facing: -.4, clip: 'talk', tint: '#6b5a48' }, { kind: 'modern-boy', position: [SX + 5.3, .03, SZ + 6.9], facing: -1.4, clip: 'look', tint: '#6a3f3d', phase: 3 }, { kind: 'elder-coat', position: [SX + 3.4, .03, SZ + 8.4], facing: .6, clip: 'nod', tint: '#4a4a50', phase: 1 }];
const BREATHS = [...POST, ...HER, ...DRIVERS.slice(0, 5)].map(m => ({ at: [m.position[0], 1.55, m.position[2]] as Vec3, facing: m.facing ?? 0 }));

// ─── Things ────────────────────────────────────────────────────────────────
const QUEUE_Z = [2, 13, 22, 31, 40, 49, 58, 67, 76], turned = (z: number, i: number): Spot => ({ at: [2.9 + (i % 3 - 1) * .1, 0, z], turn: PI + (i % 2 ? .015 : -.02) });
const GREEN = QUEUE_Z.filter((_, i) => i % 3 === 0).map(turned), RED = QUEUE_Z.filter((_, i) => i % 3 === 1).map((z, i) => turned(z, i + 1)), GREY = QUEUE_Z.filter((_, i) => i % 3 === 2).map((z, i) => turned(z, i + 2));
const POSTS: Spot[] = LAMPS.map(([x, y, z]) => ({ at: [x, y, z], turn: x > 0 ? PI : 0 }));
const HEADS = LAMPS.map(([x, , z]) => b(x - Math.sign(x) * 1.6, 7.58, z, .7, .05, .24, '#ffe2ae'));
const WARM = CARAVAN_GLOW.map(([x, y, z]) => b(9.7 + x, y, -2.4 + z, .02, .92, 1.22, '#ffcf84'));
const HOUSES: House[] = [[36, -108, 0], [55, -106, 0], [2, -122, 0], [-6, -152, 0], [24, -132, 0], [46, -134, 0], [70, -118, -.1], [-96, -128, .2], [-116, -118, .3]].map(([x, z, turn], i) => ({ at: [x * M, 0, z * M], turn, wide: 15 + i % 3 * 2, deep: 11, floors: 1 + (i * 5) % 3, wall: ['#a39a86', '#b0a184', '#9c9f94', '#a88f78'][i % 4], trim: '#c6bfad', roof: '#cfd8e0', pitched: true, seed: i * 5 + 2 }));
const NEAR: House[] = [[24, 22, -HALF], [25, 42, -HALF], [24, 62, -HALF], [-30, 62, HALF], [-31, 82, HALF]].map(([x, z, turn], i) => ({ at: [x * M, 0, z * M], turn, wide: 14, deep: 9, floors: 1 + i % 2, wall: ['#a89a82', '#94958a', '#b1a283'][i % 3], trim: '#c6bfad', roof: '#cfd8e0', pitched: true, seed: i * 7 + 31 }));
const TREES: Planted[] = (() => { const r = mulberry32(17), out: Planted[] = []; for (let i = 0; i < 64; i++) { const far = i % 2 === 0, x = (r() - .5) * 230, z = far ? -112 - r() * 70 : 14 + r() * 80; if (Math.abs(x) < 13 || (!far && x < -6 && x > -140 && z < 74) || (far && x > -76 && x < 12 && z > -160) || (far && x > 4 && x < 40 && z > -118)) continue; out.push({ at: [x, 0, z], tall: 8 + r() * 6, species: r() < .7 ? 'bare' : 'spruce', leaf: SNOWED[i % 3] }); } return out; })();
const FLOES = [0, 1, 2].map(k => { const r = mulberry32(70 + k); return Array.from({ length: 34 }, (): Spot => ({ at: [(r() - .5) * 190, WATER + .12, -24 - r() * 54], turn: r() * 6, size: .8 + r() * 2.8 })); });
const FLOE = [buildFloe(3), buildFloe(8), buildFloe(15)];
const STACK: Spot[] = Array.from({ length: 20 }, (_, i) => ({ at: [SX - 4.2 + (i % 5) * .92 + (Math.floor(i / 5) % 2) * .2, .03 + Math.floor(i / 5) * .3, SZ + 5.3], turn: (i * 7 % 5 - 2) * .06 }));
const PILE: Spot[] = Array.from({ length: 11 }, (_, i) => ({ at: [-1 + (i % 4) * .9, .03 + Math.floor(i / 4) * .3, 11.4], turn: i * 1.7 % .3 }));

function buildCone() { const g = new PlaneGeometry(1, 1); return g; }
/** Soft pools of lamplight on the snow. */
function Pools() {
    const shape = useMemo(buildCone, []);
    useEffect(() => () => shape.dispose(), [shape]);
    return <>{LAMPS.map(([x, , z]) => <mesh key={z} geometry={shape} position={[x - Math.sign(x) * 1.8, .06, z]} rotation-x={-HALF} scale={[11, 11, 1]} renderOrder={2}><meshBasicMaterial map={softSprite()} color="#ffc272" transparent opacity={.26} depthWrite={false} blending={AdditiveBlending} /></mesh>)}
        {LAMPS.map(([x, , z]) => <sprite key={-z} position={[x - Math.sign(x) * 1.6, 7.5, z]} scale={[2.2, 2.1, 1]}><spriteMaterial map={softSprite()} color="#ffcb80" transparent opacity={.4} depthWrite={false} blending={AdditiveBlending} /></sprite>)}</>;
}

function Barrier({ up, at, turn = 0 }: { up: boolean; at: Vec3; turn?: number }) {
    const arm = useRef<Group>(null), k = useRef(up ? 1 : 0);
    useFrame((_, dt) => { k.current += ((up ? 1 : 0) - k.current) * (1 - Math.exp(-Math.min(dt, .1) * 1.5)); if (arm.current) arm.current.rotation.z = k.current * 1.36; });
    return <group position={at} rotation-y={turn}><Model build={buildArmFoot} roughness={.6} metalness={.1} grain="none" /><group ref={arm} position={[0, 1.15, 0]}><Model build={buildArm} roughness={.5} metalness={.1} grain="none" /></group></group>;
}

/** Blue, black and white over the far end of the bridge. */
function Flag({ at }: { at: Vec3 }) {
    const calm = useMemo(still, []), shape = useMemo(() => {
        const g = new PlaneGeometry(3.3, 2.1, 16, 9).toNonIndexed(), p = g.attributes.position, paint = new Float32Array(p.count * 3), c = new Color();
        for (let i = 0; i < p.count; i += 6) { let y = 0; for (let k = 0; k < 6; k++) y += p.getY(i + k) / 6; c.set(y > .35 ? '#3b78b4' : y > -.35 ? '#15171a' : '#eceae4'); for (let k = 0; k < 6; k++) c.toArray(paint, (i + k) * 3); }
        return g.setAttribute('color', new BufferAttribute(paint, 3)).translate(1.65, 0, 0);
    }, []);
    useEffect(() => () => shape.dispose(), [shape]);
    useFrame(({ clock }) => { const p = shape.attributes.position, t = calm ? 1 : clock.elapsedTime * 3; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 2.1 - t) * .24 * x / 3.3); } p.needsUpdate = true; refold(shape); });
    return <group position={at}><mesh position-y={4} castShadow><cylinderGeometry args={[.05, .07, 8, 8]} /><meshStandardMaterial color="#b9bcbd" roughness={.5} /></mesh><mesh geometry={shape} position={[.05, 6.8, 0]}><meshStandardMaterial vertexColors side={DoubleSide} roughness={.85} /></mesh></group>;
}

/** Sacks that go from hand to hand along the line. */
function Passing() {
    const sacks = useRef<Group>(null), calm = useMemo(still, []);
    useFrame(({ clock }) => sacks.current?.children.forEach((s, i, all) => {
        const long = LINE_FROM - LINE_TO, t = calm ? 0 : clock.elapsedTime * .95, gone = (t + i * long / all.length) % long, hop = gone / 2.06 % 1;
        s.position.set(LINE_X + Math.sin(hop * PI) * .1, .95 + Math.sin(hop * PI) * .13, LINE_FROM - gone - Math.sin(hop * PI * 2) * .2);
        s.rotation.set(Math.sin(hop * PI) * .1, HALF, 0);
    }));
    return <group ref={sacks}>{Array.from({ length: 13 }, (_, i) => <Model key={i} build={buildSack} roughness={.95} metalness={0} grain="none" />)}</group>;
}

function Snow() {
    const cloud = useRef<Points>(null), calm = useMemo(still, []), flakes = useMemo(() => { const r = mulberry32(9), out = new Float32Array(1500 * 3); for (let i = 0; i < out.length; i += 3) { out[i] = r() * 70 - 35; out[i + 1] = r() * 18; out[i + 2] = r() * 90 - 62; } return out; }, []);
    const at = useMemo(() => new Float32Array(flakes), [flakes]);
    useFrame(({ clock }) => { const p = cloud.current?.geometry.attributes.position; if (!p) return; const t = calm ? 5 : clock.elapsedTime; for (let i = 0; i < at.length; i += 3) { at[i] = flakes[i] + Math.sin(t * .8 + i) * .5; at[i + 1] = ((flakes[i + 1] - t * (.9 + i % 7 * .09)) % 18 + 18) % 18; } p.needsUpdate = true; });
    return <points ref={cloud} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[at, 3]} /></bufferGeometry><pointsMaterial size={.055} map={softSprite()} color="#dfe7f0" transparent opacity={.75} depthWrite={false} /></points>;
}

/** The lorry with the flour: at the pole, or on its way over the bridge. */
function Flour({ rolling, load }: { rolling: boolean; load: boolean }) {
    const body = useRef<Group>(null), start = useRef<number | null>(null), calm = useMemo(still, []);
    useFrame(({ clock }) => { if (!body.current) return; if (!rolling) { body.current.position.z = 4; start.current = null; return; } start.current ??= clock.elapsedTime; const t = calm ? 6 : clock.elapsedTime - start.current; body.current.position.z = Math.max(-108, -22 - t * 3.4); body.current.position.y = Math.sin(t * 9) * .012; });
    return <group ref={body} position={[-2.2, 0, 4]} rotation-y={PI}>
        <Model build={buildWaitingFlour} roughness={.5} metalness={.15} />
        {[-.78, .78].map(x => <sprite key={x} position={[x, .93, 2.9]} scale={[1.5, 1.5, 1]}><spriteMaterial map={softSprite()} color="#ffe7b4" transparent opacity={rolling ? .9 : .5} depthWrite={false} blending={AdditiveBlending} /></sprite>)}
        {load && <pointLight position={[0, 2.6, -4.6]} color="#ffd9a0" intensity={26} distance={16} decay={2} />}
    </group>;
}

function Shop({ state, day }: { state: Act['shop']; day: boolean }) {
    const lit = state !== 'dark', glass = useMemo(() => b(-.5, 2.05, 3.12, 4.7, 2.2, .04, '#ffd79a'), []), tubes = useMemo(() => [glass], [glass]);
    return <group position={SHOP}>
        <Building build={buildShop} lit={lit ? .5 : .12} />
        {lit && <GlowBoxes items={tubes} boost={state === 'bread' ? 1.15 : .72} />}
        {state === 'bread' && <Model build={buildLoaves} roughness={.7} metalness={0} grain="none" />}
        <Sign text="LEIB · ХЛЕБ" at={[-.5, 3.48, 4.62]} width={4.4} height={.48} color="#efe6cc" background="#5c3324" lit={false} />
        {state === 'dark' && <Sign text="LEIBA EI OLE · ХЛЕБА НЕТ" at={[-.5, 2, 4.62]} width={2.9} height={.5} color="#2a2422" background="#ded6c2" lit={false} />}
        <pointLight position={[-.5, 2.2, 6.4]} color="#ffc479" intensity={lit ? (day ? 30 : state === 'bread' ? 120 : 70) : 0} distance={34} decay={1.8} />
    </group>;
}
const SMOKE: Vec3[] = [[SX - 4.6, 11.2, SZ - 1], [36, 15, -108], [2, 14, -122]];

export function Narva() {
    const { id, line } = useStage(), now = act(id, line), night = now.hour === 'night', given = useSettled('sack', 'first-sack'), walking = id === 'narva-bridge';
    const road = useMemo(() => groundNoise('#7d858c', [2, 26], 23, 'asphalt'), []), wide = useMemo(() => groundNoise('#ffffff', [90, 90], 23, 'snow'), []);
    return <>
        {now.hour === 'sunrise' && <Mood top="#4d6791" horizon="#f2b58a" sun="#ffb77c" cover={.34} night={false} sunAt={DAWN} />}
        {now.hour === 'morning' && <Mood top="#8795a3" horizon="#c6ccd1" sun="#dfe5ea" cover={.9} night={false} />}
        <Sea y={WATER * M} z={-50 * M} size={760 * M} depth={120 * M} color={night ? '#16232f' : '#4c626e'} calm />
        <Houses list={HOUSES} metre={M} lit={night ? .34 : .12} /><Houses list={NEAR} metre={M} lit={night ? .3 : .1} />
        <group scale={M}>
            {night ? <hemisphereLight args={['#5f78a6', '#3b3a40', .85]} /> : <hemisphereLight args={[now.hour === 'sunrise' ? '#a9b6d6' : '#cfdbe6', '#8d857c', .8]} />}
            {now.hour === 'sunrise' && <directionalLight position={[40, 24, 150]} color="#ffb478" intensity={2.6} />}
            <mesh receiveShadow><primitive object={useBanks()} attach="geometry" /><meshStandardMaterial vertexColors map={wide} roughness={.95} userData-grain="ground" /></mesh>
            <mesh position={[0, .035, 48]} rotation-x={-HALF} receiveShadow><planeGeometry args={[11, 106]} /><meshStandardMaterial map={road} roughness={.72} /></mesh>
            <mesh position={[0, .03, (DECK.from + DECK.to) / 2]} rotation-x={-HALF} receiveShadow><planeGeometry args={[9.6, 92]} /><meshStandardMaterial map={road} roughness={.7} /></mesh>
            <mesh position={[0, .035, -128]} rotation-x={-HALF} receiveShadow><planeGeometry args={[9, 62]} /><meshStandardMaterial map={road} roughness={.72} /></mesh>
            <Model build={buildBridge} roughness={.8} metalness={.08} />
            <Building build={buildHermann} at={[-42, 0, -132]} courses={LIMESTONE} lit={.14} />
            <Building build={buildIvangorod} at={[-79, .6, 12]} turn={PI} courses={LIMESTONE} lit={.05} />
            <Wood trees={TREES} />
            {FLOE.map((build, i) => <Many key={i} build={build} spots={FLOES[i]} roughness={.6} metalness={0} grain="none" shadow={false} />)}
            <Many build={buildLampPost} spots={POSTS} roughness={.5} metalness={.3} grain="none" />{night && <><GlowBoxes items={HEADS} boost={2.4} /><Pools /></>}
            <Many build={buildGreenLorry} spots={GREEN} roughness={.5} metalness={.15} /><Many build={buildRedLorry} spots={RED} roughness={.5} metalness={.15} /><Many build={buildGreyLorry} spots={GREY} roughness={.5} metalness={.15} />
            <Flour rolling={now.rolling} load={night} />
            <Barrier up={now.open} at={[5, 0, -6]} turn={PI} /><Barrier up={now.open} at={[-5, 0, -94]} />
            <Model build={buildCaravan} position={[9.7, 0, -2.4]} roughness={.6} metalness={.12} /><GlowBoxes items={WARM} boost={night ? 1.5 : .8} /><pointLight position={[7.4, 2.1, -2.8]} color="#ffc27a" intensity={night ? 34 : 8} distance={18} decay={2} />
            <group position={[DRUM[0], .03, DRUM[1]]}><Model build={buildDrum} roughness={.8} metalness={.2} grain="none" /><group position-y={.62}><Fire scale={.46} /></group><pointLight position={[0, 1.7, 0]} color="#ff9b45" intensity={night ? 60 : 14} distance={20} decay={2} /></group>
            <group position={[-8.7, 0, 5]} rotation-y={.25}><Model build={buildRoadSign} roughness={.5} metalness={.2} grain="none" /><Sign text="NARVA · НАРВА" at={[0, 2.72, .04]} width={2.9} height={.46} color="#f2f4f4" background="#2b5a8c" lit={false} /><Sign text="TALLINN 212" at={[0, 2.22, .04]} width={1.9} height={.34} color="#f2f4f4" background="#2b5a8c" lit={false} /></group>
            <Flag at={[7.9, 0, -96]} />
            <Shop state={now.shop} day={!night} />
            {/* the castle is lit from below, as it was for visitors */}
            <pointLight position={[-14, 5, -100]} color="#ffbf7a" intensity={night ? 5200 : 0} distance={130} decay={1.9} /><pointLight position={[-7, 4, -4]} color="#ffb870" intensity={night ? 420 : 0} distance={52} decay={2} />
            <Crowd metre={SIZE} members={DRIVERS} />
            {!now.counting && !now.sharing && id !== 'bridge-hands' && <Crowd metre={SIZE} members={POST} />}
            {(walking || id === 'bridge-choice') && <><Crowd metre={SIZE} members={HER} /><Model build={buildSledge} position={[-4.5, .03, -.5]} rotation={[0, .5, 0]} roughness={.6} metalness={.1} grain="none" />{given && <Model build={buildSack} position={[-4.5, .28, -.5]} rotation={[0, .5 + HALF, 0]} roughness={.95} metalness={0} grain="none" />}</>}
            {walking && <Breath from={BREATHS} />}
            {!now.chain && !now.rolling && <Crowd metre={SIZE} members={WALKERS} drive={pace} />}
            {now.chain && <><Crowd metre={SIZE} members={CHAIN} /><Passing /><Many build={buildSack} spots={STACK} roughness={.95} metalness={0} grain="none" /></>}
            {now.counting && <><Crowd metre={SIZE} members={COUNTERS} /><Many build={buildSack} spots={PILE} roughness={.95} metalness={0} grain="none" /></>}
            {now.sharing && <><Crowd metre={SIZE} members={SHARERS} /><Crowd metre={SIZE} members={HANDING} /></>}
            {!walking && <Crowd metre={SIZE} members={QUEUE} />}{now.shop === 'bread' && <Crowd metre={SIZE} members={FED} />}
            <Snow />
            <group scale={1 / M}><ChimneySmoke sources={SMOKE_AT} /><Spindrift count={70} centre={[0, 0, -20]} /></group>
        </group>
    </>;
}
const SMOKE_AT: Vec3[] = SMOKE.map(([x, y, z]) => [x * M, y * M, z * M]);
function useBanks() { const g = useMemo(buildBanks, []); useEffect(() => () => g.dispose(), [g]); return g; }
