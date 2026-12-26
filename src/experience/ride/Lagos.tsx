/* The run through the drowned streets of old Lagos, 2100: a storm at night, eleven children in an old ferry launch, a wall with one gate still open, and behind the boat more and more lamps. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, DirectionalLight, Sprite, SpriteMaterial, type Group, type PointLight } from 'three';
import { sound } from '../audio/sound';
import { Crowd, type Live, type Member } from '../people/Crowd';
import {
    buildBridgeHalf, buildCrate, buildDeadLamp, buildDrowned, buildDrownedLights, buildFallenRoad, buildHyacinth, buildStilts, buildStiltsLight, buildSunkBus, roofOf,
} from '../world/future/drowned';
import { SeaWall } from '../world/future/SeaGate';
import { buildCanoe, buildLantern, buildLaunch, buildLaunchLamp } from '../world/future/seaGate';
import { Towers } from '../world/helix/Towers';
import { Model } from '../world/Model';
import { softSprite } from '../world/textures';
import { Drift, Puffs, Smoke } from './Air';
import { CAUSEWAY, BUSES, CANOES, COURSES, CRATES, HOUSES, MATS, POSTS, RUINS } from './courses';
import { SHORE } from './craft';
import { place, type Thing } from './drive';
import { Swell, Wakes } from './Omaha';
import { useRun, type Run } from './run';
import { Movers, Scatter, type Pose, type Spot } from './Scatter';
import { swell } from './swell';
import { dice } from './track';

const LONG = COURSES.lagoon.lay.long, WATER = LONG + SHORE, GATE = LONG + 27, KINDS = [0, 1, 2, 3];
const tide = (run: Run) => run.going.time + run.going.rest;
const drowned = KINDS.map(k => () => buildDrowned(k)), lights = KINDS.map(k => () => buildDrownedLights(k));

// ─── Our boat ──────────────────────────────────────────────────────────────
/** Eleven children on three benches, Ife in the bow, the Steward at the wheel. */
const ABOARD: Member[] = [
    ...Array.from({ length: 10 }, (_, i): Member => ({ kind: i % 3 === 1 ? 'lagos-boy' : 'lagos-girl', position: [[-.78, .02, .8, -.4][i % 4] + (i > 7 ? .3 : 0), .07, [2.4, .6, -1.2][Math.floor(i / 4)]], facing: (i % 3 - 1) * .5, clip: 'sit', phase: i * 1.1, tint: ['#e0a53a', '#d8cdb4', '#c8452f', '#6fa0b0', '#e8d9a8'][i % 5] })),
    { kind: 'lagos-girl', position: [.1, .08, 3.45], facing: .1, clip: 'look', tint: '#e0a53a' },
];
const PILOT: Member[] = [{ kind: 'steward', position: [0, .08, -3.25], facing: 0, clip: 'desk' }];

function Boat() {
    const run = useRun(), boat = useRef<Group>(null), lamp = useRef<PointLight>(null);
    const halo = useMemo(() => { const s = new Sprite(new SpriteMaterial({ map: softSprite(), color: '#ffdca0', blending: AdditiveBlending, transparent: true, opacity: .22, depthWrite: false, fog: false })); s.position.set(0, 3.6, 4.4); s.scale.setScalar(3); return s; }, []);
    useFrame(() => {
        const { going: go, random } = run, g = boat.current;
        if (!g) return;
        g.position.set(go.x, go.y, go.z); g.rotation.set(-go.pitch, go.head, -go.lean, 'YXZ');
        const sin = Math.sin(go.head), cos = Math.cos(go.head), throwUp = (side: number, force: number) => run.puff({
            x: go.x + cos * side * 1.5 + sin * 4.9, y: go.y + .3 + random() * .4, z: go.z - sin * side * 1.5 + cos * 4.9, vx: cos * side * (1.6 + random() * 3) * force + sin * go.speed * .5, vy: (1.6 + random() * 3) * force, vz: -sin * side * 2 + cos * go.speed * .5, size: .3 + random() * .5 * force, grow: 1.6, life: .8 + random() * .5, dense: .5, light: 1,
        });
        if (!go.over && go.speed > 3) for (const side of [-1, 1]) if (random() < .4 + go.pitch * -2) throwUp(side, .8);
        for (const hit of run.blows) for (let i = 0; i < (hit.blow === 'wave' ? 28 : 12); i++) throwUp(random() * 2 - 1, 1 + (hit.blow === 'wave' ? hit.force * 3 : 0));
        if (lamp.current) lamp.current.intensity = 150 + Math.sin(run.clock * 11) * 9;
    });
    return <group ref={boat}>
        <Model build={buildLaunch} roughness={.6} metalness={.05} grain="none" />
        <Movers build={buildLaunchLamp} count={1} pose={still} glow />
        <primitive object={halo} />
        <pointLight ref={lamp} position={[0, 4, 5.6]} color="#ffd9a0" intensity={150} distance={62} decay={1.55} />
        <pointLight position={[0, 2.5, -1.4]} color="#ffc48a" intensity={16} distance={12} decay={1.8} />
        <Crowd members={ABOARD} detail={30} /><Crowd members={PILOT} detail={40} />
    </group>;
}
const still = (_: number, p: Pose) => { p.x = p.y = p.z = 0; p.turn = 0; return true; };

// ─── The others on the water ───────────────────────────────────────────────
const BEHIND = 26, FAMILIES = CANOES.length + 6;
/** Canoes that turn out of the side streets once our lamp has passed, and follow it. */
function trailing(run: Run, i: number): [x: number, z: number, way: number] | null {
    const { going: go, track } = run, sets = 330 + i * 9, gone = go.z - sets - 34;
    if (gone < 0) return null;
    const z = Math.min(sets + gone * .86 + 8, go.z - 15 - (i % 6) * 3), into = Math.min(1, gone / 40), side = i % 2 ? 1 : -1, off = side * (20 - into * (20 - 2 - (i * 5 % 9)));
    return [track.x(z) + off, z, Math.atan(track.turn(z)) + (1 - into) * -side * .8];
}
function Flotilla() {
    const run = useRun(), count = CANOES.length + BEHIND;
    const where = (i: number): [number, number, number] | null => { if (i >= CANOES.length) return trailing(run, i - CANOES.length); const [x, z] = place(CANOES[i], run.going.time, run.track); return [x, z, Math.atan(run.track.turn(z))]; };
    const afloat = (i: number, p: Pose) => {
        const at = where(i); if (!at) return false;
        const t = tide(run); [p.x, p.z, p.turn] = at; p.y = swell(p.x, p.z, t, WATER) + .02; p.pitch = Math.sin(t * 1.3 + i) * .05; p.roll = Math.sin(t * 1.1 + i * 2) * .07;
        return Math.abs(p.z - run.going.z) < 260;
    };
    const members = useMemo<Member[]>(() => Array.from({ length: FAMILIES * 2 }, (_, i) => ({ kind: ['lagos-man', 'lagos-woman', 'lagos-woman', 'lagos-girl', 'lagos-man', 'lagos-boy'][i % 6], position: [0, 0, 0], clip: 'sit', phase: i * .9, tint: ['#c8452f', '#e0a53a', '#6fa0b0', '#d8cdb4'][i % 4] })), []);
    const row = (live: Live[]) => { const t = tide(run); for (const [i, l] of live.entries()) { const at = where(Math.floor(i / 2)); l.hidden = !at; if (!at) continue; const ahead = i % 2 ? -1.5 : 1.4; l.x = at[0] + Math.sin(at[2]) * ahead; l.z = at[1] + Math.cos(at[2]) * ahead; l.y = swell(at[0], at[1], t, WATER) + .1; l.facing = at[2]; } };
    return <>
        <Movers build={buildCanoe} count={count} pose={afloat} roughness={.85} metalness={0} grain="none" /><Movers build={buildLantern} count={count} pose={afloat} glow />
        <Crowd members={members} drive={row} detail={16} />
    </>;
}

// ─── The city ──────────────────────────────────────────────────────────────
function City() {
    const run = useRun(), { track } = run;
    const spots = useMemo(() => {
        const random = dice(2100), at = (z: number, off: number, more: Partial<Spot> = {}): Spot => ({ x: track.x(z) + off, y: 0, z, turn: Math.atan(track.turn(z)), ...more });
        const own = (list: Thing[], more: (i: number) => Partial<Spot> = () => ({})) => list.map((t, i) => at(t.z, t.off, more(i)));
        const front = KINDS.map(kind => HOUSES.filter(h => h.kind === kind).map(h => at(h.z, h.off, { lean: (random() - .5) * .03, turn: Math.atan(track.turn(h.z)) + (h.off < 0 ? Math.PI : 0) })));
        // the streets behind, less and less of them in the rain
        for (let i = 0; i < 74; i++) { const z = -20 + i * 9.4 + random() * 5, side = i % 2 ? 1 : -1, off = side * (46 + (i * 7 % 3) * 21 + random() * 8); if (Math.abs(z - CAUSEWAY.z) < 18 || z > 676) continue; front[(i * 3) % 4].push(at(z, off, { turn: random() < .5 ? 0 : Math.PI / 2, size: 1 + random() * .25 })); }
        const stilts: Spot[] = []; for (let i = 0; i < 13; i++) { const z = 24 + i * 47 + random() * 12, side = i % 2 ? 1 : -1; if (Math.abs(z - CAUSEWAY.z) > 20) stilts.push(at(z + 6, side * (17.2 + random() * 1.6), { turn: side * -1.57 + (random() - .5) * .4 })); }
        const lamps = own(POSTS, i => ({ lean: .1 + (i % 3) * .07, turn: i * 2.1 })); for (let i = 0; i < 20; i++) lamps.push(at(30 + i * 31, (i % 2 ? -1 : 1) * 15.6, { lean: (random() - .3) * .24, turn: i % 2 ? 0 : Math.PI }));
        const mats = own(MATS, i => ({ turn: i })); for (let i = 0; i < 60; i++) { const side = i % 2 ? 1 : -1; mats.push(at(12 + i * 11 + random() * 6, side * (13.6 + random() * 4), { turn: random() * 6, size: .5 + random() * .6 })); }
        return {
            front, stilts, lamps, mats, buses: [...own(BUSES, i => ({ lean: [-.1, .06, .13][i], turn: [.3, -.5, 1.1][i] })), at(214, 15, { lean: .2, turn: .8 }), at(236, -15.4, { lean: -.15, turn: 2 })], crates: own(CRATES, i => ({ turn: i })),
            roads: own(RUINS.slice(2), i => ({ turn: i * 1.4 })), left: [at(CAUSEWAY.z, 0)], right: [at(CAUSEWAY.z, 0, { turn: Math.atan(track.turn(CAUSEWAY.z)) + Math.PI })],
            smoke: [[118, 25], [300, -27], [520, 27]].map(([z, off]) => { const p = at(z, off); return { x: p.x, y: 11, z: p.z }; }),
        };
    }, [track]);
    const people = useMemo(() => {
        const out: Member[] = [], random = dice(8);
        HOUSES.forEach((h, i) => { const n = i % 3 === 0 ? 3 : i % 3 === 1 ? 1 : 0, inner = -Math.sign(h.off); for (let k = 0; k < n; k++) { const z = h.z - 3 + k * 2.2 + random(), x = track.x(h.z) + h.off + inner * 5.7; out.push({ kind: ['lagos-woman', 'lagos-man', 'lagos-boy', 'lagos-girl', 'lagos-woman-2'][(i + k) % 5], position: [x, roofOf(h.kind) + .1, z], facing: inner * 1.57 + (random() - .5), clip: (['cheer', 'look', 'wait', 'talk'] as const)[(i + k) % 4], phase: random() * 8, tint: ['#e0a53a', '#c8452f', '#d8cdb4', '#6fa0b0'][(i * 2 + k) % 4] }); } });
        return out;
    }, [track]);
    return <>
        {KINDS.map(k => <group key={k}><Scatter build={drowned[k]} spots={spots.front[k]} ahead={330} behind={50} roughness={.9} /><Scatter build={lights[k]} spots={spots.front[k]} ahead={420} behind={50} glow={2.1} shadow={false} /></group>)}
        <Scatter build={buildStilts} spots={spots.stilts} ahead={260} roughness={.95} /><Scatter build={buildStiltsLight} spots={spots.stilts} ahead={330} glow={2.3} shadow={false} />
        <Scatter build={buildDeadLamp} spots={spots.lamps} ahead={220} /><Scatter build={buildHyacinth} spots={spots.mats} ahead={180} shadow={false} />
        <Scatter build={buildSunkBus} spots={spots.buses} ahead={240} roughness={.45} metalness={.2} /><Scatter build={buildCrate} spots={spots.crates} ahead={200} />
        <Scatter build={buildFallenRoad} spots={spots.roads} ahead={260} /><Scatter build={buildBridgeHalf} spots={spots.left} ahead={420} behind={60} /><Scatter build={buildBridgeHalf} spots={spots.right} ahead={420} behind={60} />
        <Crowd members={people} detail={16} />
        <Smoke from={spots.smoke} colour="#7d868a" dark="#38342f" tall={15} size={2.2} lean={[1.4, .5]} dense={.4} />
    </>;
}

/** The wall of the living city, with its towers behind it, and the only light in the world that is not a small one. */
const SKYLINE: [number, number, number, number][] = Array.from({ length: 22 }, (_, i) => [-330 + i * 31 + (i * 17 % 13), 120 + (i * 53 % 150), 20 + (i * 7 % 3) * 6, 62 + (i * 37 % 90)]);
function Wall() {
    const run = useRun(), { track } = run, storm = useRef<DirectionalLight>(null), clap = useRef(-1);
    const [x, turn] = useMemo(() => [track.x(LONG), Math.atan(track.turn(LONG))], [track]);
    useFrame(() => {
        const t = run.clock % 13, n = Math.floor(run.clock / 13);
        if (storm.current) storm.current.intensity = run.still ? 0 : Math.max(0, 1 - Math.abs(t - 6) * 7) * 2.2 + Math.max(0, 1 - Math.abs(t - 6.4) * 4) * 1.2;
        if (t > 7.4 && clap.current !== n) { clap.current = n; sound.bump('mine', .12); }
    });
    return <group position={[x + Math.sin(turn) * 27, 1.2, GATE]} rotation-y={turn}>
        <group rotation-y={Math.PI}><SeaWall open lit={2.4} /></group>
        {[-1, 1].map(s => <mesh key={s} position={[s * 40, 9, 2]}><boxGeometry args={[62, 28, 3]} /><meshStandardMaterial color="#6f7674" roughness={.9} /></mesh>)}
        <Towers spots={SKYLINE} lit metre={1.5} seed={21} />
        <mesh position={[0, -1.9, 22]}><boxGeometry args={[60, 2.4, 1]} /><meshStandardMaterial color="#5d6664" roughness={.9} /></mesh>
        <pointLight position={[0, 13, 9]} color="#ffdcae" intensity={900} distance={130} decay={1.6} /><pointLight position={[0, 19, -13]} color="#d6e8f6" intensity={1100} distance={150} decay={1.6} />
        <directionalLight ref={storm} position={[-60, 120, -200]} color="#c4d6f4" intensity={0} />
    </group>;
}

const ALONE: Thing[] = [];
const RAIN: [number, number, number] = [-3.4, -15, -5], SEA = `#${new Color('#26383d').getHexString()}`;
export function Lagos() {
    return <>
        <City /><Wall />
        <Swell shore={WATER} colour={SEA} /><Wakes shore={WATER} others={ALONE} />
        <Flotilla /><Boat />
        <Drift count={1500} colour="#b9cbd6" size={.02} wind={RAIN} dense={.55} />
        <Puffs colour="#c6d2d4" dark="#4b443c" />
    </>;
}
