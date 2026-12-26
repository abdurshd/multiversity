/* The sea gate of Lagos on the night of the storm, in metres: the basin behind the wall, the lower camp, and beyond the opening the old city that lives on its roofs. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
    AdditiveBlending, BufferAttribute, BufferGeometry, Color, ConeGeometry, DirectionalLight, DoubleSide, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, PointsMaterial, RepeatWrapping, type Group, type Points,
} from 'three';
import { Mood } from '../../look/Mood';
import { Sea } from '../../look/Sea';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { Extra } from '../../people/Figures';
import { foam } from '../../ride/omahaKit';
import type { Vec3 } from '../../types';
import { Many } from '../helix/Many';
import type { Spot } from '../helix/poses';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { Puddles } from '../Puddles';
import { canvasTexture, softSprite } from '../textures';
import { Told } from '../../look/Told';
import { buildDrowned, buildDrownedLights, buildStilts, buildStiltsLight } from './drowned';
import {
    buildCanoe, buildGateLeaf, buildLantern, buildLaunch, buildLaunchLamp, buildLeverDesk, buildMast, buildMastGlow, buildQuayGlow, buildQuayThings, buildRopes, buildSeaWall, buildShelter, buildShelterLamp, buildWallLights, buildWinch,
} from './seaGate';

const M = 3.04, EARLY: Vec3 = [-60, 26, -90], GATE = -22, WATER = -1.2, still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const drowned = [0, 1, 2, 3].map(kind => () => buildDrowned(kind)), lights = [0, 1, 2, 3].map(kind => () => buildDrownedLights(kind));

/** The wall with its gate; the opening is the origin. Also stands at the end of the ride. */
export function SeaWall({ open, lit = 1.5 }: { open: boolean; lit?: number }) {
    const low = open ? 13.4 : -4.4;
    return <>
        <Model build={buildSeaWall} roughness={.9} metalness={0} grain="none" />
        <Model build={buildGateLeaf} roughness={.6} metalness={.4} position={[0, low, 0]} />
        <Model build={buildRopes} roughness={.5} metalness={.5} position={[0, low + 18, 0]} scale={[1, Math.max(.6, 29 - low - 18), 1]} />
        <Many build={buildWallLights} spots={HERE} glow={lit} shadow={false} />
    </>;
}
const HERE: Spot[] = [{ at: [0, 0, 0] }];

// ─── Outside ───────────────────────────────────────────────────────────────
const STREET: { at: Vec3; turn: number }[][] = (() => {
    const random = mulberry32(44), out: { at: Vec3; turn: number }[][] = [[], [], [], []];
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, row = Math.floor(i / 4); out[(i * 3 + row) % 4].push({ at: [side * (i % 4 < 2 ? 17 : 41 + random() * 6), WATER, -56 - row * 24 - random() * 5], turn: (i % 3 - 1) * .08 + (i % 4 < 2 ? 0 : Math.PI / 2) }); }
    return out;
})();
const STILTS: Spot[] = [[-30, -40, .4], [31, -42, -.5], [-9, -118, .2], [27, -96, 1.2], [-58, -62, .8]].map(([x, z, turn]) => ({ at: [x, WATER, z], turn }));
function OldCity({ dawn }: { dawn: boolean }) {
    return <>
        {STREET.map((spots, kind) => <group key={kind}>
            <Many build={drowned[kind]} spots={spots} roughness={.9} metalness={0} grain="none" />
            <Many build={lights[kind]} spots={spots} glow={dawn ? .5 : 1.3} shadow={false} />
        </group>)}
        <Many build={buildStilts} spots={STILTS} roughness={.95} metalness={0} grain="none" /><Many build={buildStiltsLight} spots={STILTS} glow={dawn ? .5 : 1.4} shadow={false} />
    </>;
}

type Afloat = (i: number, t: number) => { x: number; z: number; turn: number; y?: number };
/** Canoes on the water; `crew` of them carry two people each. */
function Canoes({ count, where, crew = 0, lamps = true, level }: { count: number; where: Afloat; crew?: number; lamps?: boolean; level: number }) {
    const [boats, lights] = useMemo(() => {
        const wood = new MeshStandardMaterial({ vertexColors: true, roughness: .85 }), glow = new MeshBasicMaterial({ vertexColors: true, color: new Color().setScalar(2.2), toneMapped: false });
        wood.userData.grain = 'none';
        const out = [new InstancedMesh(buildCanoe(), wood, count), new InstancedMesh(buildLantern(), glow, count)];
        for (const m of out) m.frustumCulled = false;
        out[0].castShadow = true;
        return out;
    }, [count]);
    useEffect(() => () => { for (const m of [boats, lights]) { m.geometry.dispose(); (m.material as MeshBasicMaterial).dispose(); m.dispose(); } }, [boats, lights]);
    const spot = useMemo(() => new Object3D(), []);
    const members = useMemo<Member[]>(() => Array.from({ length: crew * 2 }, (_, i) => ({ kind: ['lagos-woman', 'lagos-man', 'lagos-girl', 'lagos-man', 'lagos-woman', 'lagos-boy'][i % 6], position: [0, 0, 0], clip: 'sit', phase: i * .7, tint: ['#c8452f', '#e0a53a', '#2f6b86', '#d8cdb4'][i % 4] })), [crew]);
    const place = (i: number, t: number) => { const p = where(i, t); return { ...p, y: p.y ?? level + Math.sin(t * .9 + i * 1.7) * .09 }; };
    useFrame(({ clock }) => {
        for (let i = 0; i < count; i++) { const p = place(i, clock.elapsedTime); spot.position.set(p.x, p.y, p.z); spot.rotation.set(Math.sin(clock.elapsedTime + i) * .03, p.turn, Math.sin(clock.elapsedTime * .8 + i * 2) * .05); spot.updateMatrix(); boats.setMatrixAt(i, spot.matrix); lights.setMatrixAt(i, spot.matrix); }
        boats.instanceMatrix.needsUpdate = lights.instanceMatrix.needsUpdate = true;
    });
    const row = (live: Live[], time: number) => { for (const [i, l] of live.entries()) { const p = place(Math.floor(i / 2), time), ahead = i % 2 ? -1.5 : 1.4; l.x = p.x + Math.sin(p.turn) * ahead; l.z = p.z + Math.cos(p.turn) * ahead; l.y = p.y + .08; l.facing = p.turn; } };
    return <><primitive object={boats} /><primitive object={lights} visible={lamps} />{crew > 0 && <Crowd members={members} drive={row} detail={14} />}</>;
}

// ─── Water in the air ──────────────────────────────────────────────────────
type Jet = (i: number, random: () => number) => [x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number];
function Spray({ count, jet, size = 1.1, dense = .5 }: { count: number; jet: Jet; size?: number; dense?: number }) {
    const points = useRef<Points>(null), kit = useMemo(() => {
        const random = mulberry32(9), g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
        return { g, random, drops: Array.from({ length: count }, (_, i) => ({ from: jet(i, random), age: random() * 2 })), m: new PointsMaterial({ map: softSprite(), color: '#c9d6da', size: size * M, transparent: true, opacity: dense, depthWrite: false }) };
    }, [count, jet, size, dense]);
    useEffect(() => () => { kit.g.dispose(); kit.m.dispose(); }, [kit]);
    useFrame((_, delta) => {
        const at = kit.g.attributes.position as BufferAttribute;
        kit.drops.forEach((d, i) => { d.age += Math.min(delta, .05); if (d.age > d.from[6]) { d.age = 0; d.from = jet(i, kit.random); } const [x, y, z, vx, vy, vz] = d.from, t = d.age; at.setXYZ(i, x + vx * t, y + vy * t - 4.6 * t * t, z + vz * t); });
        at.needsUpdate = true;
    });
    return <points ref={points} geometry={kit.g} material={kit.m} frustumCulled={false} />;
}
/** Water forced through the slits beside the closed gate, and thrown over its foot. */
const leaking: Jet = (i, r) => i % 3 ? [(i % 2 ? -1 : 1) * 7.4, r() * 11 - 1, GATE + .8, (i % 2 ? 1 : -1) * r() * 3, 1 + r() * 3, 4 + r() * 8, .6 + r() * .9] : [(r() - .5) * 15, -1, GATE + 1, (r() - .5) * 2, 3 + r() * 4, 2 + r() * 4, .5 + r() * .6];
const crest: Jet = (_, r) => [(r() - .5) * 15, 1.6 + r() * .8, -.4 + r() * 1.6, (r() - .5) * 2, 1.6 + r() * 3.6, 1.4 + r() * 3, .4 + r() * .8];

/** The surge itself: it comes in through the gate and runs away down the basin, and there is another behind it. */
function Wave() {
    const g = useRef<Group>(null), from = useRef(-1);
    const [shape, water, white] = useMemo(() => {
        const s = new PlaneGeometry(15.4, 20, 26, 40).rotateX(-Math.PI / 2), p = s.attributes.position;
        for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i), k = z > 2 ? Math.max(0, 1 - (z - 2) / 2.6) ** 1.6 : Math.max(0, 1 + (z - 2) / 12) ** 2; p.setY(i, k * 3.3 * (1 + Math.sin(x * .9) * .08 + Math.sin(x * 2.3 + z) * .04)); }
        s.computeVertexNormals();
        return [s, new MeshStandardMaterial({ color: '#3a555a', roughness: .16, side: DoubleSide }), new MeshStandardMaterial({ map: foam(), color: '#dfe8ea', transparent: true, depthWrite: false, roughness: .9 })] as const;
    }, []);
    useEffect(() => () => { shape.dispose(); water.dispose(); white.dispose(); }, [shape, water, white]);
    useFrame(({ clock }) => { if (from.current < 0) from.current = clock.elapsedTime; const t = (clock.elapsedTime - from.current) % 13; if (g.current) { g.current.position.z = -38 + t * 4.4; g.current.position.y = -.5 - Math.max(0, t - 9) * .6; g.current.visible = t < 12.4; } });
    return <group ref={g} position={[0, -.5, -34]}><mesh geometry={shape} material={water} /><mesh geometry={shape} material={white} position={[0, .06, .05]} /><Spray count={150} jet={crest} size={2.6} dense={.24} /></group>;
}

/** What a lamp makes of rain. */
const ray = () => canvasTexture('gate-ray', 64, (ctx, s) => { const g = ctx.createLinearGradient(0, 0, 0, s); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, s, s); });
const BEAMS: [Vec3, Vec3, string][] = [[[-12, 13.6, -13], [.25, 0, .5], '#dcebf6'], [[12.6, 13.6, -4], [.1, 0, -.5], '#dcebf6'], [[-2.4, 21.8, GATE + 4], [-.35, 0, .05], '#e8f1f8'], [[2.4, 21.8, GATE + 4], [-.35, 0, -.05], '#e8f1f8']];
function Beams() {
    const [cone, paint] = useMemo(() => [new ConeGeometry(4.4, 16, 28, 1, true).translate(0, -8, 0), new MeshBasicMaterial({ map: ray(), color: '#cfe0ec', transparent: true, opacity: .045, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false })] as const, []);
    useEffect(() => () => { cone.dispose(); paint.dispose(); }, [cone, paint]);
    return <>{BEAMS.map(([at, turn], i) => <mesh key={i} geometry={cone} material={paint} position={at} rotation={turn} />)}</>;
}
/** Far lightning over the sea: soft, and never for those who asked for a still picture. */
function Lightning() {
    const light = useRef<DirectionalLight>(null), off = useMemo(still, []);
    useFrame(({ clock }) => { const t = clock.elapsedTime % 11; if (light.current) light.current.intensity = off ? 0 : Math.max(0, 1 - Math.abs(t - 4) * 6) * 1.6 + Math.max(0, 1 - Math.abs(t - 4.5) * 3) * .9; });
    return <directionalLight ref={light} position={[60, 130, -300]} color="#c4d6f4" intensity={0} />;
}

/** Quay slabs of poured concrete: joints, oil, tyre marks and what the rain leaves standing. */
const slabs = () => { const t = canvasTexture('gate-quay', 1024, (ctx, s) => {
    const random = mulberry32(61); ctx.fillStyle = '#7d807b'; ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const g = 112 + random() * 26; ctx.fillStyle = `rgb(${g},${g + 2},${g - 3})`; ctx.fillRect(c * 256 + 3, r * 256 + 3, 250, 250); }
    for (let i = 0; i < 260; i++) { const x = random() * s, y = random() * s, r = 12 + random() * 70, g = ctx.createRadialGradient(x, y, 0, x, y, r), dark = random() < .6; g.addColorStop(0, dark ? 'rgba(34,36,36,.3)' : 'rgba(196,196,184,.2)'); g.addColorStop(1, 'rgba(60,60,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 9000; i++) { ctx.fillStyle = `rgba(${random() < .5 ? '24,26,26' : '220,220,208'},${random() * .16})`; ctx.fillRect(random() * s, random() * s, 1 + random() * 3, 1 + random() * 3); }
    ctx.strokeStyle = 'rgba(30,32,32,.45)'; for (let i = 0; i < 14; i++) { ctx.lineWidth = 1 + random() * 1.6; let x = random() * s, y = random() * s; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (random() - .5) * 60; y += random() * 34; ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.fillStyle = 'rgba(26,28,28,.16)'; for (const x of [300, 356, 700, 752]) for (let y = 0; y < s; y += 7) ctx.fillRect(x + Math.sin(y * .008) * 22, y, 20, 4);
}); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(4, 5); return t; };
const QUAY_POOLS = [[9.6, -1.4, 2.6, 1.6], [12.6, .8, 3.4, 2], [10.4, 5.6, 2, 3], [15.4, -5.4, 3, 1.7], [9.2, -8.2, 1.4, 2.2], [13.6, 7.6, 2.8, 1.6]] as const, CAMP_POOLS = [[-9.2, -8, 1.6, 4], [-9.6, 2, 1.4, 3], [-14, -10.6, 4, 1.3], [-9, 9, 1.4, 3.4]] as const;

// ─── Inside ────────────────────────────────────────────────────────────────
const LOWER = -.62, CAMP: Spot[] = (() => { const random = mulberry32(17), out: Spot[] = []; for (let i = 0; i < 24; i++) out.push({ at: [-11.4 - (i % 4) * 5.6 - random(), LOWER, -14 + Math.floor(i / 4) * 6.4 + random() * 1.4], turn: Math.PI / 2 + (random() - .5) * .3 }); return out; })();
const ADRIFT: Spot[] = CAMP.map(({ at: [x, , z] }, i) => ({ at: [x + 3 + (i % 3) * 1.4, -.52, z + 4 + (i * 7) % 5], turn: i * 1.3, size: [1, .8, 1] }));
const MASTS: Spot[] = [{ at: [-12, LOWER, -14], turn: 1.2 }, { at: [12.8, 0, -4], turn: -1.4 }, { at: [-14, LOWER, 16], turn: 2.2 }, { at: [22, 0, 14], turn: -2 }];
const LAMPS: Vec3[] = [[12.2, 4.6, -11.4], [8.4, 4.4, -2.4], [14.6, 4.4, 4.6], [-13, 3.4, -3]];
const lagos = (at: Vec3, i: number, clip: Member['clip'], facing: number): Member => ({ kind: ['lagos-woman', 'lagos-man', 'lagos-boy', 'lagos-woman', 'lagos-woman-2', 'lagos-girl', 'lagos-man'][i % 7], position: at, facing, clip, phase: i * 1.3, tint: ['#b4532f', '#e0a53a', '#2f6b86', '#d8cdb4', '#5f7a4a'][i % 5] });
const TENTED: Member[] = CAMP.slice(0, 16).map(({ at: [x, y, z] }, i) => lagos([x + 3 + (i % 2) * .5, y, z + 1.2 - (i % 3)], i, (['wait', 'talk', 'look', 'carry', 'listen', 'idle'] as const)[i % 6], 1.4 + (i % 5) * .3));
/** After the wave: they stand on the high quay and look at what is left. */
const WASHED: Member[] = Array.from({ length: 16 }, (_, i) => lagos([11.6 + (i % 5) * 1.5 + (i % 2) * .3, 0, 9.4 + Math.floor(i / 5) * 1.6], i, (['wait', 'look', 'listen', 'idle', 'think'] as const)[i % 5], -2 + (i % 4) * .2));
const HANDS: Member[] = [{ kind: 'lagos-man', position: [14.6, 0, -11.2], facing: -1.7, clip: 'listen', tint: '#d8cdb4' }, { kind: 'lagos-woman-2', position: [9, 0, 4.4], facing: -2, clip: 'wait', tint: '#2f6b86' }, { kind: 'lagos-man', position: [16.8, 0, -1.4], facing: -1.9, clip: 'carry', tint: '#5f7a4a' }];
const SAVED: Member[] = [[12.4, -3.1, 0], [13, -2.4, 1], [13.2, -3.6, 0], [12.7, -1.5, 1], [13.8, -2.9, 0]].map(([x, z, k], i) => ({ kind: k ? 'lagos-boy' : 'lagos-girl', position: [x, 0, z], facing: -1.7 + i * .2, clip: (['idle', 'look', 'wait'] as const)[i % 3], phase: i, tint: ['#e0a53a', '#d8cdb4', '#b4532f'][i % 3] }));

const waiting: Afloat = (i, t) => { const row = Math.floor(i / 4); return { x: ((i * 37) % 19) - 9.5 + Math.sin(t * .2 + i) * .4, z: -42 - row * 8.6 - (i * 13 % 7) + Math.min(6, t * .02), turn: (i % 5 - 2) * .14 }; };
const coming: Afloat = (i, t) => { const z = 13 - ((i * 2.45 + (i * 7 % 5) * .5 + 400 - t * 1.05) % 102); return { x: ((i * 5 + 2) % 7 - 3) * 1.9 - (z > -14 ? 1.6 : 0) + Math.sin(t * .3 + i) * .3, z, turn: Math.sin(i * 1.9) * .2 }; };
const tied: Afloat = i => { const side = i % 2 ? 1 : -1, row = Math.floor(i / 4); return { x: side * (9.4 - (i % 4 > 1 ? .4 : 0)), z: -52 - row * 12 - (i % 4 > 1 ? 7 : 0), turn: side * .05 }; };
const empty: Afloat = (i, t) => ({ x: ((i * 5 + 1) % 7 - 3) * 1.9 + Math.sin(t * .15 + i) * .5, z: -49 - i * 4.4, turn: i * 2.4 + Math.sin(t * .1 + i) * .2 });

export function SeaGate2100() {
    const { id, line } = useStage(), shut = id === 'gate-shut-night', held = id === 'gate-open-night', dawn = shut && line === 1, before = id === 'storm-warning' || id === 'ride-lagoon';
    const water = held ? -.42 : WATER, quay = useMemo(() => new MeshStandardMaterial({ map: slabs(), roughness: .62 }), []);
    useEffect(() => () => quay.dispose(), [quay]);
    return <group>
        {dawn && <Mood top="#6f8aa6" horizon="#e2b9a0" sun="#ffd0a4" night={false} cover={.55} sunAt={EARLY} clouds="mackerel" film="clear" power={1.5} />}
        <Sea y={water * M} z={-340} size={1500} depth={1100} color={dawn ? '#4a6a70' : '#24383e'} calm={dawn || held} rough={!dawn && !held} />
        {dawn && <Told wet={.9} pools={.4} way={10} wind={.5} />}
        <Lightning />
        <group scale={M}>
            <group position={[0, 0, GATE]}><SeaWall open={!shut} /></group>
            {/* the two quays: the high one with the winch, the low one with the camp */}
            <mesh position={[38, -4, 13]} receiveShadow><boxGeometry args={[61, 8, 66]} /><meshStandardMaterial color="#6b706e" roughness={.72} /></mesh>
            <mesh position={[-38, -4 + LOWER, 13]} receiveShadow><boxGeometry args={[61, 8, 66]} /><meshStandardMaterial color="#5d5f59" roughness={.78} /></mesh>
            <mesh position={[38, .012, 13]} rotation-x={-Math.PI / 2} material={quay} receiveShadow><planeGeometry args={[60, 65.6]} /></mesh><mesh position={[-38, LOWER + .012, 13]} rotation-x={-Math.PI / 2} material={quay} receiveShadow><planeGeometry args={[60, 65.6]} /></mesh>
            <Puddles pools={QUAY_POOLS} height={.03} color="#55636c" opacity={.75} />{!held && <Puddles pools={CAMP_POOLS} height={LOWER + .03} color="#4a5558" opacity={.75} />}
            <Model build={buildQuayThings} roughness={.75} metalness={.08} grain="none" /><Many build={buildQuayGlow} spots={HERE} glow={1.5} shadow={false} />
            <Model build={buildWinch} position={[11.9, 0, -13.6]} roughness={.5} metalness={.4} /><Model build={buildLeverDesk} position={[12.4, 0, -12.2]} rotation={[0, Math.PI, 0]} roughness={.5} metalness={.3} />
            <Many build={buildMast} spots={MASTS} roughness={.5} metalness={.4} /><Many build={buildMastGlow} spots={MASTS} glow={dawn ? 1 : 2.4} shadow={false} />
            <Many key={held ? 'adrift' : 'camp'} build={buildShelter} spots={held ? ADRIFT : CAMP} roughness={.8} metalness={0} grain="none" />
            <Many key={held ? 'dark' : 'lamps'} build={buildShelterLamp} spots={held ? ADRIFT.slice(0, 3) : CAMP} glow={1.3} shadow={false} />
            <group position={[5.5, water + .42, -3]} rotation={[0, Math.PI, 0]}><Model build={buildLaunch} roughness={.6} metalness={.05} grain="none" /><Many build={buildLaunchLamp} spots={HERE} glow={2.2} shadow={false} /></group>
            <OldCity dawn={dawn} />
            {id === 'gate-choice' && <Canoes key="waiting" count={41} where={waiting} level={water} crew={5} />}
            {held && line > 0 && <Canoes key="coming" count={41} where={coming} level={water} crew={20} />}
            {shut && <><Canoes key="tied" count={22} where={tied} level={water} lamps={!dawn} /><Canoes key="empty" count={19} where={empty} level={water} lamps={false} /></>}
            {held && line === 0 && <Wave />}
            {shut && line !== 1 && <Spray count={520} jet={leaking} size={2.1} dense={.17} />}
            {!dawn && <Beams />}
            <Crowd key={held ? 'washed' : 'tented'} members={held ? WASHED : TENTED} detail={16} />
            <Crowd members={HANDS} detail={24} />
            {!before && <Crowd members={SAVED} detail={26} />}
            {(held || shut) && <Extra kind="lagos-girl" at={[10.75, 0, -4.35]} facing={-.9} clip={shut ? 'wait' : 'idle'} tint="#e0a53a" />}
        </group>
        {LAMPS.map(([x, y, z], i) => <pointLight key={i} position={[x * M, y * M, z * M]} color={i === 1 ? '#ffd2a0' : '#ffbe7c'} intensity={dawn ? 30 : [520, 460, 460, 380][i]} distance={62} decay={1.9} />)}
        <pointLight position={[0, 17 * M, (GATE + 9) * M]} color="#cfe2f2" intensity={dawn ? 100 : 2600} distance={190} decay={1.75} />
    </group>;
}
