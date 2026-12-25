/* Christmas night 1776: a loaded Durham boat goes over the Delaware through driving ice, with torches on both banks and a storm coming from the north-east. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, type Group } from 'three';
import { sound } from '../audio/sound';
import { photographed } from '../look/photo';
import { Sea } from '../look/Sea';
import { Wood, type Planted } from '../look/Wood';
import { Notable } from '../people/Figures';
import { Crowd, type Member } from '../people/Crowd';
import { FerryHouse } from '../world/colonial/FerryHouse';
import { Model } from '../world/Model';
import { Fire } from '../world/parts';
import { softSprite } from '../world/textures';
import { Drift, Puffs } from './Air';
import { BANK, FERRY, FLOES } from './courses';
import { place } from './drive';
import { Land, type Soil } from './Land';
import { BOAT, buildDurham, buildFloe, buildPole, buildShoreIce, buildSixPounder, buildStaff, buildStaffFlame, girth } from './riverKit';
import { useRun } from './run';
import { Movers, Scatter, type Pose, type Spot } from './Scatter';
import { dice, smooth, type Track } from './track';

const SNOW = new Color('#c9d4de'), MUD = new Color('#5c5850'), BED = new Color('#2b3a40');
const BANKS: Soil = {
    patch: 6, roughness: .95, print: () => photographed('snow', '#ffffff', [1, 1], { contrast: .8 }),
    paint: (out, x, z, _off, slope, track) => { const d = Math.max(z - BANK, -14 - z), worn = track.rough(x / 5, z / 5, 3); out.copy(BED).lerp(MUD, smooth(d, -3, .5)).lerp(SNOW, smooth(d + worn * 4, 2, 7) * (1 - smooth(slope, .25, .6) * .5)).multiplyScalar(.88 + worn * .14); },
    road: { paint: out => { out.copy(SNOW); return 0; }, print: () => null, patch: 6, roughness: 1 },
};
const COATS = ['#46628a', '#6b5842', '#4e5a4a', '#7a6a52', '#54596a'];

/** Everybody on board: gunners round their piece, tired men on the thwarts, and the General standing where he can see. */
const ABOARD: Member[] = (() => {
    const out: Member[] = [];
    for (const [z, xs] of [[3.7, [-.62, 0, .62]], [2.9, [-.7, .7]], [-2.4, [-.8, -.1, .72]], [-3.2, [-.62, .1, .74]], [-4, [-.66, .6]]] as const) xs.forEach((x, i) => out.push({ kind: (i + Math.round(z)) % 3 ? 'musketeer' : 'colonial-worker', position: [x, z > 0 ? .3 : .3, z], facing: (i - 1) * -.3, clip: z === 2.9 || z === -2.4 ? 'sit' : (['wait', 'breathe', 'look'] as const)[i % 3], tint: COATS[(i * 2 + Math.round(z * 3) + 20) % 5], phase: i * 2.1 + z }));
    out.push({ kind: 'colonial-man-2', position: [.18, .74, -5.4], facing: .1, clip: 'urge', tint: '#3e4d63', phase: 1 });
    return out;
})();
/** Glover's fishermen from Marblehead, in short blue jackets, walk the boards from bow to stern against their poles. */
const POLERS = 6, MARBLEHEAD: Member[] = Array.from({ length: POLERS }, (_, i) => ({ kind: i % 2 ? 'colonial-man-2' : 'colonial-worker', position: [0, 0, 0], clip: 'trudge', tint: ['#35506e', '#3d5a78', '#2f4660'][i % 3], phase: i * .4 }));
const stroke = (i: number, time: number) => { const t = (time * .16 + Math.floor(i / 2) / 3 + (i % 2) * .16) % 1; return { back: t > .74, z: t < .74 ? 4.4 - t / .74 * 8.2 : -3.8 + (t - .74) / .26 * 8.2 }; };

function Boat() {
    const run = useRun(), hull = useRef<Group>(null), staves = useRef<Group>(null), glow = useRef<Group>(null);
    useFrame(() => {
        const { going: go, clock } = run, g = hull.current;
        if (!g) return;
        g.position.set(go.x, go.y, go.z);
        g.rotation.set(-go.pitch, go.head, -go.lean, 'YXZ');
        staves.current?.children.forEach((pole, i) => { const s = i % 2 ? 1 : -1, { back, z } = stroke(i, clock); pole.position.set(s * (girth(z) * .92 + .34), back ? 2.5 : 1.7, z - .12); pole.rotation.set(back ? 1.25 : -.42, 0, s * -.09, 'YXZ'); });
        glow.current?.scale.setScalar(1 + Math.sin(clock * 11) * .05 + Math.sin(clock * 17) * .04);
        if (go.speed > 2 && run.random() < go.speed * .05) { const s = run.random() < .5 ? -1 : 1; run.puff({ x: go.x + Math.sin(go.head) * 6.6 + Math.cos(go.head) * s * .7, y: .1, z: go.z + Math.cos(go.head) * 6.6 - Math.sin(go.head) * s * .7, vx: Math.cos(go.head) * s * 1.2, vy: .6, vz: 0, size: .2, grow: 1.3, life: .8, dense: .28 }); }
    });
    return <group ref={hull}>
        <Model build={buildDurham} roughness={.72} metalness={.04} grain="none" />
        <group position={[0, BOAT.floor, .55]} rotation-y={Math.PI}><Model build={buildSixPounder} roughness={.55} metalness={.2} grain="none" /></group>
        <Crowd members={ABOARD} detail={40} />
        <Notable model="washington" at={[.12, .78, 5.3]} facing={-.35} clip="look" watch={false} />
        <Crowd members={MARBLEHEAD} detail={40} drive={live => live.forEach((l, i) => { const s = i % 2 ? 1 : -1, { back, z } = stroke(i, run.clock); l.fixed = true; l.z = z; l.x = s * girth(z) * .92; l.y = .84 + .42 * Math.abs(z / BOAT.half) ** 3; l.facing = back ? 0 : Math.PI + s * .1; l.pitch = back ? 0 : .3; l.rate = run.going.over ? .3 : 1; })} />
        <group ref={staves}>{MARBLEHEAD.map((_, i) => <group key={i}><Model build={buildPole} roughness={.8} metalness={0} grain="none" /></group>)}</group>
        {[[-.55, .7, 6], [.62, .7, -5.9]].map(([x, y, z], i) => <group key={i} position={[x, y, z]}>
            <Model build={buildStaff} roughness={.8} metalness={0} grain="none" /><mesh position={[.4, 2.23, 0]}><sphereGeometry args={[.08, 10, 8]} /><meshBasicMaterial color="#ffd796" toneMapped={false} /></mesh>
            <sprite position={[.4, 2.23, 0]} scale={1.9}><spriteMaterial map={softSprite()} color="#ffb35c" transparent opacity={.6} blending={AdditiveBlending} depthWrite={false} /></sprite>
        </group>)}
        <group ref={glow}><pointLight position={[-.1, 3.2, 5.6]} color="#ffb15e" intensity={64} distance={34} decay={1.5} /><pointLight position={[.5, 3.4, -4.6]} color="#ffb15e" intensity={58} distance={30} decay={1.5} /></group>
        <mesh position={[0, .06 - BOAT.floor, 5]} rotation-x={-Math.PI / 2} renderOrder={4}><planeGeometry args={[17, 24]} /><meshBasicMaterial map={softSprite()} color="#d08a3e" transparent opacity={.2} blending={AdditiveBlending} depthWrite={false} fog={false} /></mesh>
    </group>;
}

const SHAPES = [buildFloe(3), buildFloe(8), buildFloe(21)], BRASH = 480;
function Ice() {
    const run = useRun(), { track } = run, small = useMemo(() => { const random = dice(77); return Array.from({ length: BRASH }, () => ({ z: -20 + random() * 340, off: (random() - .5) * 130, size: .24 + random() ** 2.4 * 1.5, pace: .7 + random() * .7, turn: random() * 6 })); }, []);
    const big = (n: number) => (i: number, p: Pose) => {
        const f = FLOES[i * 3 + n];
        if (!f) return false;
        const [x, z] = place(f, run.clock, track), hit = run.going.struck.has(f.id);
        if (z < run.going.z - 40 || z > run.going.z + 190) return false;
        p.x = x; p.z = z; p.y = Math.sin(run.clock * .8 + i * 2) * .03 - .02; p.turn = i + run.clock * (hit ? .5 : .05) * (i % 2 ? 1 : -1); p.roll = Math.sin(run.clock * .7 + i) * .03; p.size = f.radius * 1.12;
        return true;
    };
    const bits = (n: number) => (i: number, p: Pose) => {
        const b = small[i * 3 + n], off = ((b.off + b.pace * run.clock + 65) % 130 + 130) % 130 - 65, from = track.x(b.z) + off - run.going.x;
        // thin ice gives way before the bow and slides along the side
        const room = (1.5 + b.size * 1.1) * (1 - smooth(Math.abs(b.z - run.going.z), 7, 17)), x = Math.abs(from) < room ? run.going.x + (from < 0 ? -room : room) : run.going.x + from;
        if (b.z < run.going.z - 40 || b.z > run.going.z + 150) return false;
        p.x = x; p.z = b.z; p.y = Math.sin(run.clock + i) * .02 - .05; p.turn = b.turn + run.clock * .06; p.size = b.size;
        return true;
    };
    return <>{SHAPES.map((shape, n) => <group key={n}><Movers build={shape} count={Math.ceil(FLOES.length / 3)} pose={big(n)} roughness={.5} metalness={0} grain="none" /><Movers build={shape} count={BRASH / 3} pose={bits(n)} roughness={.5} metalness={0} grain="none" /></group>)}</>;
}

/** The boats that have gone before and those that come behind, each with a light. */
const LOAD = 9, OTHERS: Member[] = FERRY.flatMap((_, b) => Array.from({ length: LOAD }, (_, i): Member => ({ kind: i % 3 ? 'musketeer' : 'colonial-worker', position: [0, 0, 0], clip: i > 6 ? 'urge' : i % 2 ? 'wait' : 'breathe', phase: i * 1.3 + b, tint: COATS[(i + b) % 5] })));
function Others() {
    const run = useRun(), { track } = run, at = (b: number) => { const [x, z] = place(FERRY[b], run.clock, track); return { x, z, turn: Math.atan(track.turn(z)) + Math.sin(run.clock * .3 + b) * .03, y: Math.sin(run.clock * .9 + b * 2) * .05 }; };
    const boat = (i: number, p: Pose) => { const s = at(i); p.x = s.x; p.z = s.z; p.y = s.y; p.turn = s.turn; p.roll = Math.sin(run.clock * .7 + i) * .02; return true; };
    const staff = (i: number, p: Pose) => { const s = at(i); p.x = s.x + Math.sin(s.turn) * 5.6; p.z = s.z + Math.cos(s.turn) * 5.6; p.y = s.y + .7; p.turn = s.turn; return true; };
    return <>
        <Movers build={buildDurham} count={FERRY.length} pose={boat} roughness={.72} metalness={.04} grain="none" />
        <Movers build={buildStaff} count={FERRY.length} pose={staff} roughness={.8} metalness={0} grain="none" />
        <Movers build={buildStaffFlame} count={FERRY.length} pose={staff} glow grain="none" />
        <Crowd members={OTHERS} detail={30} drive={live => live.forEach((l, n) => { const s = at(Math.floor(n / LOAD)), i = n % LOAD, z = 4.6 - Math.floor(i / 2) * 2.2, x = i > 6 ? 0 : (i % 2 ? .6 : -.6); l.x = s.x + Math.sin(s.turn) * z + Math.cos(s.turn) * x; l.z = s.z + Math.cos(s.turn) * z - Math.sin(s.turn) * x; l.y = s.y + .3; l.facing = s.turn; })} />
        <Glows spots={() => FERRY.map((_, b) => { const s = at(b); return [s.x + Math.cos(s.turn) * .4, 2.95, s.z + 5.6]; })} count={FERRY.length} size={2.8} />
    </>;
}
/** Halos round small lights; far away they are all that is seen of them. */
function Glows({ spots, count, size }: { spots: () => number[][]; count: number; size: number }) {
    const group = useRef<Group>(null);
    useFrame(() => { const at = spots(); group.current?.children.forEach((c, i) => c.position.set(at[i][0], at[i][1], at[i][2])); });
    return <group ref={group}>{Array.from({ length: count }, (_, i) => <sprite key={i} scale={size}><spriteMaterial map={softSprite()} color="#ffa950" transparent opacity={.6} blending={AdditiveBlending} depthWrite={false} /></sprite>)}</group>;
}

const spot = (track: Track, z: number, off: number, extra: Partial<Spot> = {}): Spot => { const x = track.x(z) + off; return { x, z, y: track.ground(x, z), ...extra }; };
function Shores() {
    const { track } = useRun();
    const set = useMemo(() => {
        const random = dice(31), trees: Planted[] = [], ice: Spot[] = [], staffs: Spot[] = [], guns: Spot[] = [];
        for (let i = 0; i < 74; i++) { const far = i < 40, z = far ? BANK + 13 + random() ** 1.3 * 80 : -34 - random() * 60, off = (random() - .5) * 190; if (Math.abs(off) < (far ? 16 : 24) && Math.abs(z - (far ? BANK : -14)) < 44) continue; const s = spot(track, z, off); trees.push({ at: [s.x, s.y - .2, s.z], tall: 11 + random() * 8, species: random() < .72 ? 'bare' : 'spruce', bark: '#4b4540', leaf: '#5d6f68' }); }
        for (const [z, face] of [[BANK - 3.4, 0], [-10.8, 1]] as const) for (let off = -84; off < 84; off += 3.1) if (Math.abs(off - (face ? 0 : 0)) > 5) ice.push(spot(track, z + (random() - .5) * 2.4, off + random(), { turn: random() * .7 - .35, size: .8 + random() * .5 }));
        for (const [z, off] of [[BANK + 4, -5.4], [BANK + 4, 5.6], [BANK + 13, -9], [BANK + 15, 10], [BANK + 26, -4], [-18, -8], [-17, 9]]) staffs.push(spot(track, z, off, { turn: off > 0 ? 2.6 : .4 }));
        for (const [z, off, turn] of [[BANK + 15, -14, .4], [BANK + 17, -18, .3], [BANK + 12, 16, -.5], [-23, 13, 2.8]]) guns.push(spot(track, z, off, { turn }));
        return { trees, ice, staffs, guns };
    }, [track]);
    const people = useMemo(() => {
        const random = dice(9), out: Member[] = [], at = (z: number, off: number, kind: string, facing: number, clip: Member['clip'], tint?: string) => { const s = spot(track, z, off); out.push({ kind, position: [s.x, s.y, s.z], facing, clip, tint, phase: random() * 8 }); };
        // those already over stand in ranks and round the fires; they have been here for hours
        for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) at(BANK + 19 + r * 1.5 + random() * .3, 8 + c * 1.05 + random() * .3, 'musketeer', Math.PI + (random() - .5) * .6, (['wait', 'breathe', 'look', 'idle'] as const)[(r + c) % 4], COATS[(r * 3 + c) % 5]);
        for (const [z, off] of [[BANK + 13, -7.5], [BANK + 24, -16]]) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .3; at(z + Math.cos(a) * 1.7, off + Math.sin(a) * 1.7, i % 2 ? 'musketeer' : 'colonial-worker', a + Math.PI, i % 3 ? 'wait' : 'crouch', COATS[i % 5]); }
        for (const [z, off, f, clip] of [[BANK + 2.4, -3.3, Math.PI, 'urge'], [BANK + 1.8, 3.4, Math.PI - .2, 'present'], [BANK + 4.6, 1.2, Math.PI, 'look'], [BANK + 7.5, -1.6, 2.7, 'argue']] as const) at(z, off, 'musketeer', f, clip, '#46628a');
        for (const off of [-3.8, 4.6]) at(BANK + 9, off, 'horse-dark', off > 0 ? 2.2 : -2.4, 'idle');
        for (let i = 0; i < 26; i++) at(-17 - random() * 14, (random() - .5) * 34, i % 4 ? 'musketeer' : 'colonial-worker', (random() - .5) * 1.4, (['wait', 'breathe', 'look'] as const)[i % 3], COATS[i % 5]);
        return out;
    }, [track]);
    const fires = [spot(track, BANK + 13, -7.5), spot(track, BANK + 24, -16), spot(track, -20, 13), spot(track, -22, -15)], house = spot(track, -40, 26);
    return <>
        <Wood trees={set.trees} />
        <Scatter build={buildShoreIce} spots={set.ice} ahead={330} behind={60} />
        <Scatter build={buildStaff} spots={set.staffs} ahead={330} behind={60} />
        <Scatter build={buildStaffFlame} spots={set.staffs} glow={3} shadow={false} ahead={330} behind={60} />
        <Glows count={set.staffs.length} size={3} spots={() => set.staffs.map(s => [s.x + Math.cos(s.turn ?? 0) * .4, s.y + 2.23, s.z - Math.sin(s.turn ?? 0) * .4])} />
        <Scatter build={buildSixPounder} spots={set.guns} ahead={330} behind={60} />
        <Crowd members={people} detail={46} />
        {fires.map((f, i) => <group key={i} position={[f.x, f.y, f.z]}><Fire position={[0, 0, 0]} scale={.55} /><pointLight position={[0, 1.8, 0]} color="#ff9b48" intensity={i < 2 ? 120 : 60} distance={46} decay={1.5} /></group>)}
        <group position={[house.x, house.y - .2, house.z]} rotation-y={-.5}><FerryHouse /></group>
        <pointLight position={[set.staffs[0].x, set.staffs[0].y + 3, set.staffs[0].z]} color="#ffac5c" intensity={70} distance={32} decay={1.5} />
    </>;
}

/** Poles on ice, water along the planks. */
function Strokes() {
    const run = useRun(), last = useRef(0);
    useFrame(() => { const beat = Math.floor(run.clock * .48); if (beat === last.current || run.going.over) return; last.current = beat; sound.hoof('ice', .12 + run.going.speed * .03); });
    return null;
}

const STORM: [number, number, number] = [7.5, -3.4, -4.2];
export function Delaware() {
    return <>
        <Land soil={BANKS} />
        <Sea y={-.24} z={150} size={760} depth={560} color="#1d2f38" calm />
        <Ice />
        <Others />
        <Shores />
        <Boat />
        <Strokes />
        <Drift count={1500} colour="#dfe9f4" size={.05} wind={STORM} dense={.9} />
        <Puffs colour="#c6d6de" dark="#566a74" />
    </>;
}
