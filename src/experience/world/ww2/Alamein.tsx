/* The desert at El Alamein by day: stony flats and drifted sand between two headquarters, the coast railway to the north
   and the sea behind it. Everything beside the generals is built at the size of their figures. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildTank } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { Sea } from '../../look/Sea';
import { Flag } from '../civilwar';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { groundNoise, softSprite } from '../textures';
import { buildJeep } from '../vehicles';
import { Batch, type Placement } from '../greatwar/scenery';
import { buildBurntTank, buildDrum, buildHalfTrack, buildLorry, buildMapTable, buildMarquee, buildNet, buildScissors, buildScrub, buildStores, buildTwentyFive } from './army';
import { Plume } from './atmosphere';
import { Many, type Placed } from './Many';
import { Portrait } from './portraits';
import { buildHalt } from './halt';

/** Scene units in a metre around the camps. */
const M = 2.9;
const BRITISH: [number, number] = [4, 66], GERMAN: [number, number] = [10, -66];
const RAIL = -138;

const { smoothstep, clamp } = THREE.MathUtils;
const swell = (x: number, z: number) => Math.sin(x * .031 + 1.3) * Math.cos(z * .027 - .4) + Math.sin(x * .061 - z * .043) * .5;

/** Crescent ridges: a long back into the wind and a short steep lee. */
function ridge(x: number, z: number) {
    const across = (x * .34 + z * .94 + Math.sin(x * .035) * 12 + Math.sin(x * .013 + 2) * 20) / 58, t = across - Math.floor(across);
    const crest = t < .74 ? smoothstep(t, 0, .74) : 1 - smoothstep(t, .74, 1);
    return crest * clamp(.55 + swell(x * .8, z * .8) * .55, 0, 1.2);
}

function desertHeight(x: number, z: number) {
    const away = Math.min(Math.hypot(x - BRITISH[0], z - BRITISH[1]), Math.hypot(x - GERMAN[0], z - GERMAN[1]));
    const open = smoothstep(away, 26, 74), far = smoothstep(Math.hypot(x, z), 110, 300);
    const railway = smoothstep(Math.abs(z - RAIL), 9, 46), shore = 1 - smoothstep(-z, 190, 262);
    const drift = (Math.sin(x * .23 + Math.sin(z * .19) * 1.6) * Math.cos(z * .29) * .16 + swell(x, z) * .5) * smoothstep(away, 9, 30);
    return .1 + (drift + ridge(x, z) * (3.2 + far * 15) * open) * railway * shore - (1 - shore) * 5.4;
}

function Sand() {
    const geometry = useMemo(() => {
        const cells = 230, g = new THREE.PlaneGeometry(2, 2, cells, cells).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv;
        const paint = new Float32Array(p.count * 3), c = new THREE.Color(), sand = new THREE.Color('#d3b483'), pale = new THREE.Color('#ead2a4'), stone = new THREE.Color('#a48a64'), shell = new THREE.Color('#efe3c8');
        const spread = (s: number) => 620 * (s * .3 + s ** 3 * .7);
        for (let i = 0; i < p.count; i++) {
            const x = spread(p.getX(i)), z = spread(p.getZ(i)), y = desertHeight(x, z);
            p.setXYZ(i, x, y, z);
            uv.setXY(i, x / 13, z / 13);
            const gravel = clamp(.55 + Math.sin(x * .071 + Math.sin(z * .053) * 2) * .5 + Math.sin(x * .19 - z * .15) * .3 - y * .32, 0, 1);
            c.copy(sand).lerp(stone, gravel * .62).lerp(pale, clamp((y - 1.6) * .16, 0, .75)).lerp(shell, smoothstep(-z, 175, 235) * .8);
            c.multiplyScalar(.95 + Math.sin(x * .9 + z * 1.3) * .03).toArray(paint, i * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(paint, 3));
        g.computeVertexNormals();
        return g;
    }, []);
    const map = useMemo(() => groundNoise('#e9e3d8', [1, 1], 163, 'sand'), []);
    useEffect(() => () => { geometry.dispose(); map.dispose(); }, [geometry, map]);
    return <mesh geometry={geometry} receiveShadow><meshStandardMaterial map={map} vertexColors roughness={.97} userData-grain="ground" /></mesh>;
}

/** Ruts pressed into the crust by lorries and tanks. */
const RUTS: { gauge: number; wide: number; points: [number, number][] }[] = [
    { gauge: 1.75, wide: .42, points: [[90, 52], [48, 50], [22, 54], [2, 50], [-30, 44], [-80, 48], [-150, 40]] },
    { gauge: 1.75, wide: .42, points: [[95, 47], [52, 45], [18, 48], [-8, 45], [-36, 38], [-90, 36], [-160, 22]] },
    { gauge: 2.25, wide: .5, points: [[-14, 74], [-18, 55], [-24, 34], [-14, 10], [-20, -12], [-32, -26]] },
    { gauge: 2.25, wide: .5, points: [[30, 78], [28, 52], [36, 28], [30, 4], [40, -18]] },
    { gauge: 1.6, wide: .4, points: [[60, -58], [34, -56], [16, -52], [-10, -50], [-44, -60], [-90, -52]] },
    { gauge: 1.6, wide: .4, points: [[2, -82], [4, -98], [14, -114], [36, -122], [90, -124], [190, -124]] },
];

function Ruts() {
    const [geometry, material] = useMemo(() => {
        const at: number[] = [], uv: number[] = [], index: number[] = [];
        for (const { gauge, wide, points } of RUTS) {
            const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z))), long = curve.getLength(), n = Math.round(long / 1.6);
            for (const side of [-1, 1]) for (let i = 0; i <= n; i++) {
                const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), nx = -t.z, nz = t.x, base = at.length / 3;
                for (const edge of [-1, 1]) {
                    const off = (side * gauge / 2 + edge * wide / 2) * M * .8, x = p.x + nx * off, z = p.z + nz * off;
                    at.push(x, desertHeight(x, z) + .07, z);
                    uv.push(edge > 0 ? 1 : 0, i / n * long / 1.5);
                }
                if (i < n) index.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setIndex(index);
        g.computeVertexNormals();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 64;
        const ctx = canvas.getContext('2d')!;
        const soft = ctx.createLinearGradient(0, 0, 64, 0);
        for (const [stop, alpha] of [[0, 0], [.16, .55], [.5, .4], [.84, .55], [1, 0]]) soft.addColorStop(stop, `rgba(96,72,44,${alpha})`);
        ctx.fillStyle = soft; ctx.fillRect(0, 0, 64, 64);
        ctx.strokeStyle = 'rgba(64,46,28,.5)'; ctx.lineWidth = 5;
        for (let y = -32; y < 96; y += 16) { ctx.beginPath(); ctx.moveTo(10, y + 14); ctx.lineTo(32, y); ctx.lineTo(54, y + 14); ctx.stroke(); }
        const map = new THREE.CanvasTexture(canvas);
        map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8; map.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
        m.userData.grain = 'none';
        return [g, m] as const;
    }, []);
    useEffect(() => () => { geometry.dispose(); material.map?.dispose(); material.dispose(); }, [geometry, material]);
    return <mesh geometry={geometry} material={material} receiveShadow />;
}

const bushes = [4, 9, 23].map(seed => () => buildScrub(seed));

function Growth() {
    const { scrub, stones } = useMemo(() => {
        const random = mulberry32(61), scrub: Placed[][] = [[], [], []], stones: Placement[] = [];
        const clear = (x: number, z: number, r: number) => Math.hypot(x - 2, z - 72) > r && Math.hypot(x - GERMAN[0], z - GERMAN[1] - 2) > r && Math.abs(z - RAIL) > 7;
        for (let i = 0; i < 1500 && scrub.flat().length < 520; i++) {
            const near = i % 3, x = (near ? BRITISH[0] * (near % 2) + (random() - .5) * 170 : (random() - .5) * 420), z = near === 1 ? 70 + (random() - .5) * 110 : near === 2 ? -72 + (random() - .5) * 120 : (random() - .5) * 420;
            if (z < -186 || !clear(x, z, 13) || Math.sin(x * .11) + Math.sin(z * .09 + x * .03) < -.5 + random() * .7) continue;
            scrub[i % 3].push({ at: [x, desertHeight(x, z), z], size: 1.7 + random() * 2.6, turn: random() * 6, tint: ['#ffffff', '#e8e2c8', '#cfd0a8'][i % 3] });
        }
        for (let i = 0; i < 700; i++) {
            const camp = i % 2 ? BRITISH : GERMAN, x = camp[0] + (random() - .5) * 130, z = camp[1] + (random() - .5) * 110, s = .09 + random() ** 4 * .75;
            stones.push({ at: [x, desertHeight(x, z) + s * .15, z], size: [s * 1.4, s * .7, s], rotation: [random(), random() * 6, random()], color: ['#a48d6b', '#8d775a', '#bda681', '#7d6b53'][i % 4] });
        }
        return { scrub, stones };
    }, []);
    return <>{scrub.map((items, i) => <Many key={i} build={bushes[i]} items={items} />)}<Batch items={stones} shape="crown" shadow /></>;
}

/** Sand lifting off the crests and blowing low across the flats. */
function BlowingSand() {
    const group = useRef<THREE.Group>(null);
    const wisps = useMemo(() => {
        const random = mulberry32(18);
        return Array.from({ length: 26 }, (_, i) => ({ z: -120 + random() * 220, y: .7 + random() * 1.6, phase: random(), wide: 26 + random() * 34, rate: .012 + random() * .012, high: 2.4 + random() * 4.4, key: i }));
    }, []);
    const material = useMemo(() => wisps.map(() => new THREE.SpriteMaterial({ map: softSprite(), color: '#e8cf9f', transparent: true, depthWrite: false, opacity: 0 })), [wisps]);
    useEffect(() => () => material.forEach(m => m.dispose()), [material]);
    useFrame(({ clock }) => {
        group.current?.children.forEach((sprite, i) => {
            const w = wisps[i], t = (w.phase + clock.elapsedTime * w.rate) % 1, x = -170 + t * 340;
            sprite.position.set(x, desertHeight(x, w.z) + w.y, w.z);
            sprite.scale.set(w.wide, w.high, 1);
            material[i].opacity = Math.sin(t * Math.PI) * .2;
        });
    });
    return <group ref={group}>{material.map((m, i) => <sprite key={i} material={m} />)}</group>;
}

const canvasTent = () => buildMarquee('#b8a47c'), greyTent = () => buildMarquee('#a39a78');
const sandLorry = () => buildLorry('#b79e6d', '#a08c64'), greenLorry = () => buildLorry('#a08e62', '#8d8159');
const desertJeep = () => buildJeep('#b09968');
const gun = () => buildTwentyFive('#a8925f'), track = () => buildHalfTrack('#b59b66');
const sherman = () => buildTank('#b59d6c', 'brodie'), panzer = () => buildTank('#ab9159', 'stahlhelm');
const burntBritish = () => buildBurntTank('brodie'), burntGerman = () => buildBurntTank('stahlhelm');
const stores = [3, 11].map(seed => () => buildStores(seed));
const sandNet = () => buildNet(['#a8905f', '#8a7b50', '#c2ab7b']);

/** Lorries running along the rear track in their own dust. */
function Supply({ z, from, to, pace, count, build }: { z: (x: number) => number; from: number; to: number; pace: number; count: number; build: () => THREE.BufferGeometry }) {
    const root = useRef<THREE.Group>(null), way = Math.sign(to - from), span = Math.abs(to - from);
    const [shape, paint, dust] = useMemo(() => {
        const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: .1 });
        m.userData.grain = 'metal';
        return [build(), m, Array.from({ length: 6 }, (_, i) => new THREE.SpriteMaterial({ map: softSprite(), color: '#dcc191', transparent: true, depthWrite: false, opacity: .4 - i * .055 }))] as const;
    }, [build]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); dust.forEach(d => d.dispose()); }, [shape, paint, dust]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        root.current?.children.forEach((car, i) => {
            const x = from + way * ((t * pace + i * 34 + span * .42) % span), here = z(x), slope = (z(x + way) - here);
            car.position.set(x, desertHeight(x, here) + .05 + Math.sin(t * 6 + i) * .03, here);
            car.rotation.set(Math.sin(t * 3.1 + i) * .012, Math.atan2(way, slope), Math.sin(t * 2.3 + i * 2) * .018);
            car.children.forEach((puff, k) => {
                if (!k) return;
                const life = (t * .9 + k / 6) % 1, size = 3 + (k + life) * 2.6;
                puff.position.set(Math.sin(k * 5 + i) * .8, 1 + (k + life) * .75, -8 - (k + life) * 4.2);
                puff.scale.set(size * 1.7, size, 1);
            });
        });
    });
    return <group ref={root}>{Array.from({ length: count }, (_, i) => <group key={i}>
        <mesh geometry={shape} material={paint} scale={2.55} castShadow receiveShadow />
        {dust.map((d, k) => <sprite key={k} material={d} />)}
    </group>)}</group>;
}

const on = (x: number, z: number): Vec3 => [x, desertHeight(x, z), z];

/** Montgomery's tactical headquarters: tents, a map table under netting, his tanks and a battery beyond. */
function BritishCamp({ general, still }: { general: boolean; still: boolean }) {
    const men = useMemo<Member[]>(() => [
        { kind: 'brodie', position: on(-4.4, 71.2), facing: 1.2, clip: 'listen', tint: '#b6a27a', phase: 1 },
        { kind: 'brodie', position: on(-5.6, 66.8), facing: .7, clip: 'talk', tint: '#ab976e', phase: 3 },
        { kind: 'brodie', position: on(4.8, 67.6), facing: -.5, clip: 'think', tint: '#b19c72', phase: 5 },
        { kind: 'brodie', position: on(-20, 60.5), facing: 1.9, clip: 'talk2', tint: '#b6a27a', phase: 2 },
        { kind: 'brodie', position: on(-17.2, 60), facing: -1.7, clip: 'wait', tint: '#a8946c', phase: 6 },
        { kind: 'brodie', position: on(17.4, 63), facing: -2.4, clip: 'look', tint: '#b09b71', phase: 4 },
        { kind: 'brodie', position: on(26, 72), facing: -1.6, clip: 'sit', tint: '#b6a27a', phase: 7 },
        ...[-46, -28, -10].flatMap((x, i): Member[] => [
            { kind: 'brodie', position: on(x - 3.6, 31), facing: Math.PI, clip: 'crouch', tint: '#ad9970', phase: i },
            { kind: 'brodie', position: on(x + 3, 33.4), facing: 3.4, clip: 'wait', tint: '#b6a27a', phase: i + 3 },
            { kind: 'brodie', position: on(x + 6.4, 36), facing: -2, clip: 'present', tint: '#a8946c', phase: i + 5 },
        ]),
    ], []);
    const guns = useMemo<Placed[]>(() => [-46, -28, -10].map((x, i) => ({ at: on(x, 29), size: M, turn: Math.PI + (i - 1) * .05 })), []);
    return <group>
        {general && <Portrait officer="montgomery" position={on(0, 73)} facing={.5} gesture={still ? 'rest' : 'papers'} />}
        <group position={on(-1.6, 67.4)} rotation={[0, .16, 0]}><Model build={buildMapTable} scale={M} roughness={.85} metalness={0} grain="none" /></group>
        <group position={on(3.4, 62.4)}><Model build={sandNet} scale={M} roughness={1} metalness={0} grain="none" both /></group>
        <Model build={canvasTent} position={on(24, 58)} rotation={[0, .5, 0]} scale={M} roughness={.95} metalness={0} grain="none" both />
        <Model build={greyTent} position={on(-32, 66)} rotation={[0, 1.1, 0]} scale={M} roughness={.95} metalness={0} grain="none" both />
        <Model build={canvasTent} position={on(44, 70)} rotation={[0, -.4, 0]} scale={M} roughness={.95} metalness={0} grain="none" both />
        <Model build={sherman} position={on(-17, 47)} rotation={[0, 2.5, 0]} scale={2.6} roughness={.78} metalness={.12} />
        <Model build={sherman} position={on(16, 41)} rotation={[0, 3.3, 0]} scale={2.6} roughness={.78} metalness={.12} />
        <Model build={desertJeep} position={on(13.4, 68)} rotation={[0, -2.2, 0]} scale={2.75} roughness={.75} metalness={.1} />
        <Model build={sandLorry} position={on(40, 49)} rotation={[0, 2.2, 0]} scale={2.6} roughness={.8} metalness={.08} />
        <Many build={gun} items={guns} grain="metal" roughness={.75} metalness={.12} />
        <Model build={stores[0]} position={on(8.6, 62)} rotation={[0, -.5, 0]} scale={M} roughness={.85} metalness={.05} />
        <Model build={stores[1]} position={on(-13, 66)} rotation={[0, .9, 0]} scale={M} roughness={.85} metalness={.05} />
        <Flag position={on(-9.5, 63)} kind="uk" height={15} size={1.35} />
        <Crowd members={men} metre={M} />
        <Supply z={x => 50 + Math.sin(x * .03) * 4 - 17} from={-150} to={150} pace={9} count={5} build={greenLorry} />
    </group>;
}

/** Rommel's forward post: his half-track under a net, a table on the sand and panzers waiting behind the rise. */
function GermanPost({ general }: { general: boolean }) {
    const men = useMemo<Member[]>(() => [
        { kind: 'stahlhelm', position: on(5.6, -66.2), facing: .6, clip: 'listen', tint: '#aa9c74', phase: 2 },
        { kind: 'stahlhelm', position: on(14.8, -67.8), facing: -.5, clip: 'talk', tint: '#a3956e', phase: 4 },
        { kind: 'stahlhelm', position: on(22.6, -61.2), facing: 2.5, clip: 'look', tint: '#b0a27a', phase: 1 },
        { kind: 'stahlhelm', position: on(-8, -71), facing: 1, clip: 'crouch', tint: '#a3956e', phase: 3 },
        { kind: 'stahlhelm', position: on(-5.4, -73.2), facing: -.5, clip: 'talk2', tint: '#aa9c74', phase: 6 },
        { kind: 'stahlhelm', position: on(30, -76), facing: -2.4, clip: 'wait', tint: '#b0a27a', phase: 7 },
    ], []);
    return <group>
        {general && <Portrait officer="rommel" position={on(10, -63)} facing={.35} gesture="papers" />}
        <group position={on(10.4, -68.4)} rotation={[0, -.1, 0]}><Model build={buildMapTable} scale={M} roughness={.85} metalness={0} grain="none" /></group>
        <Model build={track} position={on(-1.5, -76)} rotation={[0, .75, 0]} scale={M} roughness={.78} metalness={.12} />
        <group position={on(18, -77)} rotation={[0, .1, 0]}><Model build={sandNet} scale={M} roughness={1} metalness={0} grain="none" both /></group>
        <Model build={greyTent} position={on(37, -82)} rotation={[0, -.35, 0]} scale={M} roughness={.95} metalness={0} grain="none" both />
        <Model build={panzer} position={on(-26, -82)} rotation={[0, .5, 0]} scale={2.6} roughness={.78} metalness={.12} />
        <Model build={panzer} position={on(-46, -70)} rotation={[0, .3, 0]} scale={2.6} roughness={.78} metalness={.12} />
        <Model build={panzer} position={on(56, -70)} rotation={[0, -.4, 0]} scale={2.6} roughness={.78} metalness={.12} />
        <Model build={buildScissors} position={on(21.4, -57.6)} rotation={[0, .2, 0]} scale={M} roughness={.7} metalness={.15} />
        <Model build={stores[1]} position={on(19.4, -70.6)} rotation={[0, -.7, 0]} scale={M} roughness={.85} metalness={.05} />
        <Many build={buildDrum} items={DRUMS} grain="metal" roughness={.7} metalness={.3} />
        <Crowd members={men} metre={M} />
        <Supply z={x => -100 + Math.sin(x * .035) * 5} from={160} to={-160} pace={10} count={4} build={sandLorry} />
    </group>;
}
const DRUMS: Placed[] = [[26, -72.4], [28, -73.2], [27.6, -70.6], [-13, -78], [-11.2, -79.2]].map(([x, z], i) => ({ at: on(x, z), size: M, turn: i }));

/** What the summer's fighting left between the lines. */
function Wrecks({ fresh }: { fresh: boolean }) {
    const british = useMemo<Placed[]>(() => ([[36, 6, .6], [-8, -14, 2.4], [62, -24, 1.1], [-64, 8, 4], ...(fresh ? [[13, -36, .42], [-4, -30, 5.5], [24, -22, 2.8]] : [])] as [number, number, number][]).map(([x, z, turn], i) => ({ at: on(x, z), size: 2.6, turn, lean: [(i % 3 - 1) * .07, 0, (i % 2 ? .09 : -.06)] })), [fresh]);
    const german = useMemo<Placed[]>(() => ([[-26, -6, .8], [14, 17, 3.9], [82, 12, 2]] as [number, number, number][]).map(([x, z, turn], i) => ({ at: on(x, z), size: 2.6, turn, lean: [(i % 2 ? .1 : -.05), 0, i % 2 ? -.05 : .08] })), []);
    return <>
        <Many build={burntBritish} items={british} grain="metal" roughness={.95} />
        <Many build={burntGerman} items={german} grain="metal" roughness={.95} />
        <Plume position={on(-26, -7)} height={46} color="#2f2a28" />
        <Plume position={on(36, 5)} height={36} color="#37312d" delay={.4} />
        <Plume position={on(82, 11)} height={30} color="#403833" />
        {fresh && <><Plume position={on(13, -36)} height={27} color="#25211f" /><Plume position={on(-4, -30)} height={34} color="#2b2624" delay={.6} /></>}
    </>;
}

/** The coast railway, its little white halt and the telegraph line, with the sea beyond. */
function CoastRailway() {
    const { track, poles } = useMemo(() => {
        const track: Placement[] = [], poles: Placement[] = [];
        for (let x = -190; x < 190; x += 1.55) track.push({ at: [x, .42, RAIL], size: [.62, .28, 5.6], color: x % 2 > .7 ? '#5a4836' : '#6b5642', rotation: [0, Math.sin(x * 7) * .03, 0] });
        for (const s of [-1.55, 1.55]) track.push({ at: [0, .68, RAIL + s], size: [620, .3, .16], color: '#7b7066' }, { at: [0, .82, RAIL + s], size: [620, .05, .18], color: '#a7a196' });
        for (let x = -300; x <= 300; x += 30) {
            poles.push({ at: [x, 6.4, RAIL + 8.4], size: [.3, 13, .3], color: '#5d4a37' }, { at: [x, 11.8, RAIL + 8.4], size: [.18, .2, 3.4], color: '#5d4a37' }, { at: [x, 10.9, RAIL + 8.4], size: [.18, .2, 2.6], color: '#5d4a37' });
            for (const z of [-1.4, -.5, .5, 1.4]) poles.push({ at: [x, 12.1, RAIL + 8.4 + z], size: [.14, .34, .14], color: '#d6d8cf' });
        }
        return { track, poles };
    }, []);
    const wires = useMemo(() => {
        const at: number[] = [];
        for (let x = -300; x < 300; x += 30) for (const z of [-1.4, -.5, .5, 1.4]) for (let i = 0; i < 6; i++) {
            const y = (t: number) => 12.3 - 4 * t * (1 - t) * 1.5;
            at.push(x + i * 5, y(i / 6), RAIL + 8.4 + z, x + (i + 1) * 5, y((i + 1) / 6), RAIL + 8.4 + z);
        }
        return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    }, []);
    useEffect(() => () => wires.dispose(), [wires]);
    const waiting = useMemo<Member[]>(() => [
        { kind: 'brodie', position: [22, 1.45, RAIL - 6.4], facing: .4, clip: 'talk', tint: '#b6a27a' }, { kind: 'brodie', position: [24.6, 1.45, RAIL - 6.8], facing: -1.4, clip: 'listen', tint: '#ab976e', phase: 3 },
        { kind: 'brodie', position: [34, 1.45, RAIL - 6.2], facing: 0, clip: 'look', tint: '#b19c72', phase: 5 }, { kind: 'brodie', position: [41, 1.45, RAIL - 7], facing: .8, clip: 'sit', tint: '#b6a27a', phase: 2 },
    ], []);
    return <group>
        <mesh position={[0, .1, RAIL]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[620, 9]} /><meshStandardMaterial color="#a18a68" roughness={1} userData-grain="ground" /></mesh>
        <Batch items={track} shadow />
        <Batch items={poles} shadow />
        <lineSegments geometry={wires}><lineBasicMaterial color="#3d3a35" transparent opacity={.75} /></lineSegments>
        <Model build={buildHalt} position={[30, 0, RAIL - 12]} scale={M} roughness={.9} metalness={0} grain="none" />
        <Crowd members={waiting} metre={M} />
        <Model build={greenLorry} position={on(54, RAIL + 18)} rotation={[0, -1.2, 0]} scale={2.6} roughness={.8} metalness={.08} />
        <Model build={stores[0]} position={on(44, RAIL + 7)} rotation={[0, .3, 0]} scale={M} roughness={.85} metalness={.05} />
        <Sea z={-760} y={-1.4} size={2600} depth={1000} color="#1f7d92" calm />
    </group>;
}

/** Air trembling over the hot stones: a low band that catches the colour of the sky. */
function Mirage() {
    const uniforms = useMemo(() => ({ time: { value: 0 }, sky: { value: new THREE.Color('#dfe6e2') } }), []);
    useFrame(({ clock }) => { uniforms.time.value = clock.elapsedTime; });
    return <mesh position={[0, 1.1, 2]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[520, 90]} />
        <shaderMaterial uniforms={uniforms} transparent depthWrite={false} vertexShader={`
            varying vec3 vAt; varying vec3 vEye;
            void main(){ vec4 w=modelMatrix*vec4(position,1.); vAt=w.xyz; vEye=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }
        `} fragmentShader={`
            varying vec3 vAt; varying vec3 vEye; uniform float time; uniform vec3 sky;
            void main(){
                float low=1.-smoothstep(.02,.14,abs(vEye.y)/length(vEye));
                float wave=.5+.5*sin(vAt.x*.16+sin(vAt.z*.4+time*1.7)*1.6+time*.8)*sin(vAt.z*.9-time*2.3+vAt.x*.05);
                float edge=smoothstep(260.,120.,abs(vAt.x))*smoothstep(47.,20.,abs(vAt.z-2.));
                gl_FragColor=vec4(sky,low*edge*(.12+wave*.34)*smoothstep(40.,110.,length(vEye)));
                #include <colorspace_fragment>
            }
        `} />
    </mesh>;
}

export function DesertByDay({ won, lost }: { won: boolean; lost: boolean }) {
    return <group>
        <Sand />
        <Ruts />
        <Growth />
        <BlowingSand />
        <Mirage />
        <BritishCamp general={!lost} still={won} />
        <GermanPost general={!won} />
        <Wrecks fresh={won || lost} />
        <CoastRailway />
    </group>;
}
