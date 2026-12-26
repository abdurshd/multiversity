/* The winter road from the capital to Vasilkov, December 1825: moonlight on snow, a sledge full of gendarmes to be passed, a river that carries only where the ferrymen have set branches, wolves, and in the end the lights of the town. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, type Group } from 'three';
import { sound } from '../audio/sound';
import { photographed } from '../look/photo';
import { SNOWED } from '../look/foliage';
import type { Planted } from '../look/Wood';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { Notable } from '../people/Figures';
import type { ClipName } from '../people/clips';
import { Model } from '../world/Model';
import { Fire } from '../world/parts';
import { buildBelfry, buildCathedral, buildKhata, buildKhataGlow, buildSentryBox, buildSmallKhata, buildVerst, buildWattle } from '../world/russia/southKit';
import { softSprite } from '../world/textures';
import { Drift, Puffs, Smoke, Trail } from './Air';
import { Trees } from './Coach';
import { buildHarness, buildMill, buildSails } from './coachKit';
import { CARTERS, GENDARMES, ICEWAY } from './courses';
import { place } from './drive';
import { Land, type Soil } from './Land';
import { buildFlame, buildLantern } from './marneKit';
import { Ridge } from './Ridge';
import { useRun, type Run } from './run';
import { Movers, Scatter, Stage, type Pose, type Spot } from './Scatter';
import { Wolves } from './Steppe';
import { buildBoulder, buildDrift, buildFloes, buildReeds, buildThinIce } from './steppeKit';
import { dice, smooth, type Track } from './track';
import { buildBank, buildBranch, buildDuga, buildLoadedSledge, buildTroika, LANTERN } from './troikaKit';
import { Headlamps } from './Vehicle';

const DEEP = new Color('#28425e'), STUBBLE = new Color('#9aa0a0');
const NIGHT: Soil = {
    patch: 5, roughness: .74, print: () => photographed('snow', '#ffffff', [1, 1], { contrast: .8 }),
    paint: (out, x, z, off, slope, track, bed) => {
        const wind = track.rough(x / 7, z / 4, 2) * .04, bare = smooth(track.rough(x / 19, z / 25, 3), .24, .5) * smooth(Math.abs(off), 7, 16);
        out.setRGB(.84 + wind, .88 + wind, .95 + wind).lerp(STUBBLE, bare * .4 + smooth(slope, .2, .6) * .2).lerp(DEEP, bed * .8);
    },
    road: {
        patch: 3.4, roughness: .5, print: () => photographed('snow', '#ffffff', [1, 1], { contrast: 1 }),
        paint: (out, z, across, track) => {
            // packed hard and polished by runners, with straw and dung along the middle
            const a = Math.abs(across), rut = smooth(1 - Math.abs(a - .24) / .07, 0, 1) + smooth(1 - Math.abs(a - .52) / .06, 0, 1), worn = track.rough(across * 2, z / 7, 3);
            out.setRGB(.57 - rut * .17 + worn * .16, .62 - rut * .15 + worn * .15, .71 - rut * .12 + worn * .14);
            return Math.min(1, (1 - smooth(a + worn * .2, .7, 1.12)) * .96);
        },
    },
    ice: { colour: '#2b4a66', snow: '#a9bfd4' },
};

const beside = (track: Track, z: number, off: number, extra: Partial<Spot> = {}): Spot => {
    const slope = track.turn(z), k = Math.sqrt(1 + slope * slope), x = track.x(z) + off / k, at = z - off * slope / k;
    return { x, y: track.ground(x, at), z: at, turn: Math.atan(slope), ...extra };
};
const VILLAGE = 176, MILL = { z: 700, off: 46 };

function sow(track: Track) {
    const random = dice(track.lay.seed + 2), side = () => random() < .5 ? -1 : 1, L = track.long, trees: Planted[] = [], out = { banks: [] as Spot[], versts: [] as Spot[], branches: [] as Spot[], reeds: [] as Spot[], big: [] as Spot[], small: [] as Spot[], fences: [] as Spot[] };
    const built = (z: number) => Math.abs(z - VILLAGE) < 40 || z > L - 74, river = (z: number) => Math.abs(z - ICEWAY) < 34;
    // a birch avenue, planted by order of Catherine, then a fir wood after the river
    for (let z = -60; z < 350; z += 9.4) for (const s of [-1, 1]) { if (built(z) || random() < .14) continue; const { x, y } = beside(track, z, s * (8 + random())); trees.push({ at: [x, y - .1, z], tall: 9 + random() * 4.5, species: 'bare', bark: '#cfcbc6', girth: .5 + random() * .16 }); }
    for (let z = ICEWAY + 34; z < L - 150; z += 1.05) { const s = side(), off = s * (8.6 + random() ** 1.5 * 54), { x, y } = beside(track, z, off); if (s > 0 && (Math.abs(z - MILL.z) < 40 || (z > 506 && z < 690 && off < 44))) continue; trees.push({ at: [x, y - .15, z], tall: 8 + random() * 11, species: random() < .8 ? 'spruce' : 'bare', leaf: SNOWED[Math.floor(random() * 3)], bark: '#cfcac0', girth: .8 + random() * .3 }); }
    for (let i = 0; i < 120; i++) { const z = -40 + random() * 390, s = side(), { x, y } = beside(track, z, s * (24 + random() * 80)); if (!river(z)) trees.push({ at: [x, y - .15, z], tall: 6 + random() * 9, species: random() < .5 ? 'spruce' : 'bare', leaf: SNOWED[i % 3], girth: .9 }); }
    for (let z = -50; z < L - 60; z += 6.4) for (const s of [-1, 1]) if (!river(z) && random() < .8) out.banks.push(beside(track, z + random() * 2, s * (track.half + 1.5 + random() * .7), { size: .62 + random() * .4 }));
    for (let z = 40; z < L - 40; z += 106) if (!river(z)) out.versts.push(beside(track, z, -(track.half + 1.1)));
    // the branches run in two crooked rows, and the good ice lies between them
    for (const z of [-24, -17, -10, -3, 4, 11, 18, 25]) for (const s of [-1, 1]) { const mid = safe(ICEWAY + z); out.branches.push(beside(track, ICEWAY + z, mid + s * 2.7, { turn: random() * 6, size: .9 + random() * .25 })); }
    for (let i = 0; i < 420; i++) { const off = side() * (track.half + 1 + random() ** 1.4 * 74), s = beside(track, ICEWAY + side() * (25 + random() * 6), off, { turn: random() * 6.28, size: .7 + random() * .5, tint: random() < .5 ? '#cfc7ae' : '#b7b4a8' }); out.reeds.push(s); }
    for (const [from, count, step, back] of [[VILLAGE - 30, 8, 16, 13.4], [L - 62, 14, 14.4, 13]] as const) for (let i = 0; i < count; i++) {
        const s = i % 2 ? 1 : -1, z = from + Math.floor(i / 2) * step + (s > 0 ? 5 : 0), spot = beside(track, z, s * (back + (i * 5 % 3)));
        (i % 3 === 2 ? out.small : out.big).push({ ...spot, turn: (spot.turn ?? 0) - s * Math.PI / 2 + (random() - .5) * .2 });
        for (const d of [-3.8, -1.3]) out.fences.push({ ...beside(track, z + step / 2 + d, s * (back - 4)), turn: (spot.turn ?? 0) + Math.PI / 2 });
    }
    return { ...out, trees };
}
/** Metres from the middle of the road to the middle of the ice that carries. */
const safe = (z: number) => Math.sin((z - ICEWAY) / 13) * 2.1;

// ─── The troika ────────────────────────────────────────────────────────────
const GAITS: ClipName[] = ['idle', 'walk', 'trot', 'run'], TEAM: Member[] = ['horse', 'horse-grey', 'horse-dark'].map((kind, i): Member => ({ kind, position: [0, 0, 0], clip: 'run', phase: i * .37, size: 1.05 }));
const FIRST = 1.7, BACK = 2.35, AXLE = 1.5, DRIVER: Member[] = [{ kind: 'yamshchik', position: [0, .54, .78], clip: 'sit', tint: '#6b3f30', phase: 2 }];
function Team() {
    const run = useRun(), sledge = useRef<Group>(null), body = useRef<Group>(null), duga = useRef<Group>(null), pool = useRef<Group>(null), beat = useRef(0);
    const state = useRef({ tail: null as [number, number] | null, turn: 0, at: 0, gait: 'trot' as ClipName, slide: 0 }), poses = useMemo(() => Array.from({ length: 3 }, () => ({ x: 0, y: 0, z: 0, turn: 0, pitch: 0, lift: 0 })), []);
    useFrame((_, delta) => {
        const { going: go, track } = run, s = state.current, dt = Math.min(delta, .1), gait: ClipName = go.speed < .3 ? 'idle' : go.speed < 2.6 ? 'walk' : go.speed < 6.4 ? 'trot' : 'run';
        if (gait !== s.gait) { s.gait = gait; s.at = 0; }
        s.at += dt * (gait === 'idle' ? 1 : gait === 'walk' ? go.speed / 1.5 : gait === 'trot' ? .55 + go.speed / 8 : .6 + go.speed / 16);
        const turn = go.way * .3 + go.head * .7 + go.steer * .05, sin = Math.sin(turn), cos = Math.cos(turn);
        poses.forEach((h, i) => {
            const side = i - 1, ahead = FIRST - Math.abs(side) * .24, stride = Math.sin((s.at + i * .29) * 9.6);
            h.x = go.x + sin * ahead + cos * side * 1.3; h.z = go.z + cos * ahead - sin * side * 1.3; h.y = track.ground(h.x, h.z);
            // the outer horses gallop with their heads turned away, the one in the middle trots
            h.turn = turn + side * .13 * Math.min(1, go.speed / 6); h.lift = gait === 'run' && side ? stride * .05 : gait === 'idle' || gait === 'walk' ? 0 : stride * .02;
            h.pitch = Math.atan2(track.ground(h.x + sin, h.z + cos) - track.ground(h.x - sin, h.z - cos), 2);
        });
        const mid = poses[1];
        duga.current?.position.set(mid.x, mid.y + mid.lift * .6, mid.z);
        duga.current?.rotation.set(-mid.pitch, turn, Math.sin(run.clock * 11) * .012 * Math.min(1, go.speed / 5), 'YXZ');
        // the sledge has no wheels to hold it: it swings out in the bends
        const long = BACK + AXLE;
        s.tail ??= [go.x - Math.sin(go.head) * long, go.z - Math.cos(go.head) * long];
        const dx = go.x - s.tail[0], dz = go.z - s.tail[1], d = Math.hypot(dx, dz) || 1;
        s.tail = [go.x - dx / d * long, go.z - dz / d * long];
        s.slide += ((-go.steer * go.speed * .013) - s.slide) * Math.min(1, dt * 2.4);
        s.turn = Math.atan2(dx, dz) + s.slide;
        const a = Math.sin(s.turn), b = Math.cos(s.turn), cx = go.x - Math.sin(s.turn - s.slide) * BACK - b * s.slide * 1.2, cz = go.z - Math.cos(s.turn - s.slide) * BACK + a * s.slide * 1.2, high = (u: number, v: number) => track.ground(cx + a * v + b * u, cz + b * v - a * u);
        const front = high(0, 1.4), rear = high(0, -1.4), left = high(.7, 0), right = high(-.7, 0);
        sledge.current?.position.set(cx, (front + rear) / 2, cz);
        sledge.current?.rotation.set(-Math.atan2(front - rear, 2.8), s.turn, Math.atan2(left - right, 1.4), 'YXZ');
        if (body.current && !run.still) { const rough = track.rough(go.x * 1.3, go.z * 1.3, 2) * (.05 + go.wild * .14) * Math.min(1, go.speed / 6); body.current.position.y = Math.max(-.02, rough); body.current.rotation.set(rough * .4, 0, s.slide * .5 + rough * .5); }
        if (pool.current) { const px = go.x + Math.sin(go.head) * 5.4, pz = go.z + Math.cos(go.head) * 5.4; pool.current.position.set(px, track.ground(px, pz) + .1, pz); pool.current.rotation.set(-Math.PI / 2 - Math.atan((track.y(pz + 2) - track.y(pz - 2)) / 4), 0, go.head, 'YXZ'); }
        // snow thrown up by the hooves and by the runners in a bend
        if (go.speed > 4 && !go.over) {
            if (run.random() < .34) { const h = poses[Math.floor(run.random() * 3)]; run.puff({ x: h.x, y: h.y + .08, z: h.z - .5, vx: (run.random() - .5) * 1.6, vy: 1 + run.random() * 1.3, vz: go.speed * .3, size: .16, grow: .9, life: .7, dense: .42 }); }
            if (Math.abs(go.steer) > .4 && run.random() < .6) run.puff({ x: cx - b * Math.sign(go.steer) * -.7, y: go.y + .1, z: cz, vx: Math.cos(s.turn) * go.steer * -3.4, vy: 1.2 + run.random(), vz: go.speed * .4, size: .3, grow: 1.8, life: .8, dense: .5 });
        }
        const step = Math.floor(go.gone / (go.speed > 6.4 ? .92 : .6));
        if (step !== beat.current && go.speed > .4) { beat.current = step; sound.hoof(track.bed(go.x, go.z) > .5 ? 'ice' : 'snow', .24 + go.speed / 22); }
    }, -1);
    const drive = (live: Live[]) => live.forEach((l, i) => { const h = poses[i], s = state.current; l.x = h.x; l.y = h.y + h.lift; l.z = h.z; l.facing = h.turn; l.pitch = -h.pitch + h.lift * .4; l.clip = i === 1 && s.gait === 'run' ? 'trot' : s.gait; l.rate = s.gait === 'idle' ? 1 : s.gait === 'walk' ? run.going.speed / 1.5 : s.gait === 'trot' ? .55 + run.going.speed / 8 : .6 + run.going.speed / (i === 1 ? 11 : 16); });
    const tack = (i: number, p: Pose) => { const h = poses[i]; p.x = h.x; p.z = h.z; p.y = h.y + h.lift * .7; p.turn = h.turn; p.pitch = h.pitch; p.size = 1.05; return true; };
    return <>
        <Crowd members={TEAM} clips={GAITS} drive={drive} />
        <Movers build={buildHarness} count={3} pose={tack} grain="none" roughness={.6} metalness={.05} />
        <group ref={duga} scale={1.05}><Model build={buildDuga} roughness={.5} metalness={.1} grain="none" /></group>
        <group ref={sledge}>
            <group ref={body}>
                <Model build={buildTroika} roughness={.6} metalness={.05} grain="none" />
                <Crowd members={DRIVER} />
                <Notable model="courier-1825" at={[.02, .5, -.72]} metre={1} clip="sit" watch={false} />
                <group position={LANTERN}><mesh><sphereGeometry args={[.07, 10, 8]} /><meshBasicMaterial color="#ffdc9c" toneMapped={false} /></mesh><sprite scale={1.3}><spriteMaterial map={softSprite()} color="#ffbe6e" transparent opacity={.55} blending={AdditiveBlending} depthWrite={false} /></sprite></group>
            </group>
            <Headlamps at={[.4, 3, 1.2]} colour="#ffc27a" power={420} reach={30} open={.56} />
            <pointLight position={[.5, 2.3, .4]} color="#ffb765" intensity={13} distance={9} decay={1.6} />
        </group>
        <group ref={pool}><mesh renderOrder={3}><planeGeometry args={[9, 13]} /><meshBasicMaterial map={softSprite()} color="#d9964c" transparent opacity={.26} blending={AdditiveBlending} depthWrite={false} fog={false} /></mesh></group>
    </>;
}

// ─── Who else is on the road ───────────────────────────────────────────────
const ESCORT: Member[] = [{ kind: 'horse-dark', position: [0, 0, 0], clip: 'run', size: 1.04 }, { kind: 'horse-dark', position: [0, 0, 0], clip: 'run', phase: .4, size: 1.04 }, { kind: 'yamshchik', position: [0, 0, 0], clip: 'sit', tint: '#4b4038' }, { kind: 'officer-1825', position: [0, 0, 0], clip: 'sit', tint: '#6f93ad', phase: 1 }, { kind: 'officer-1825', position: [0, 0, 0], clip: 'sit', tint: '#6f93ad', phase: 3 }];
const SEATS: [number, number, number][] = [[.55, 0, 3.7], [-.55, 0, 3.7], [0, .54, .78], [.3, .5, -.72], [-.3, .5, -.72]];
/** Gendarmes with an order for the arrest of Muravyov-Apostol, and a red lantern at the back of their sledge. */
function Gendarmes() {
    const run = useRun(), glow = useRef<Group>(null);
    const at = () => { const [x, z] = place(GENDARMES, run.going.time, run.track); return { x, z, y: run.track.ground(x, z), turn: Math.atan(run.track.turn(z)), near: z > run.going.z - 34 && z < run.going.z + 240, done: z >= (GENDARMES.until ?? Infinity) - .1 }; };
    useFrame(() => { const g = glow.current; if (!g) return; const s = at(); g.visible = s.near; g.position.set(s.x - Math.sin(s.turn) * 1.6, s.y + 1.5, s.z - Math.cos(s.turn) * 1.6); if (s.near && !s.done && run.random() < .3) run.puff({ x: s.x, y: s.y + .1, z: s.z + 3, vx: (run.random() - .5) * 1.8, vy: 1 + run.random(), vz: 3, size: .2, grow: 1, life: .8, dense: .4 }); });
    return <>
        <Crowd members={ESCORT} detail={34} drive={live => { const s = at(); live.forEach((l, i) => { const [dx, dy, dz] = SEATS[i]; l.hidden = !s.near; l.x = s.x + Math.sin(s.turn) * dz + Math.cos(s.turn) * dx; l.z = s.z + Math.cos(s.turn) * dz - Math.sin(s.turn) * dx; l.y = (i < 2 ? run.track.ground(l.x, l.z) : s.y) + dy; l.facing = s.turn; l.clip = i < 2 ? s.done ? 'idle' : 'run' : 'sit'; }); }} clips={['idle', 'run', 'sit']} />
        <Movers build={buildTroika} count={1} grain="none" roughness={.7} metalness={0} pose={(_, p) => { const s = at(); if (!s.near) return false; p.x = s.x; p.y = s.y; p.z = s.z; p.turn = s.turn; p.roll = Math.sin(run.clock * 3) * .012; return true; }} />
        <group ref={glow}><mesh><sphereGeometry args={[.09, 10, 8]} /><meshBasicMaterial color="#ffb070" toneMapped={false} /></mesh><sprite scale={3}><spriteMaterial map={softSprite()} color="#ff8a3c" transparent opacity={.6} blending={AdditiveBlending} depthWrite={false} /></sprite><pointLight color="#ff9a4c" intensity={16} distance={11} decay={1.6} /></group>
    </>;
}
const HAUL: Member[] = CARTERS.flatMap((_, i): Member[] => [{ kind: 'draught', position: [0, 0, 0], clip: 'walk', phase: i * .7 }, { kind: i % 2 ? 'muzhik' : 'muzhik-2', position: [0, 0, 0], clip: 'walk', phase: i * .5, tint: ['#6b5846', '#5d5148', '#74503f'][i % 3] }]);
/** Carters with grain for the capital, walking beside their horses. */
function Carters() {
    const run = useRun(), { track } = run, near = (z: number) => z > run.going.z - 24 && z < run.going.z + 180;
    return <>
        <Crowd members={HAUL} detail={22} drive={live => live.forEach((l, n) => { const [x, z] = place(CARTERS[n >> 1], run.going.time, track), turn = Math.atan(track.turn(z)) + Math.PI, ahead = n % 2 ? 2.6 : 3, aside = n % 2 ? 1.1 : 0; l.hidden = !near(z); l.x = x + Math.sin(turn) * ahead - Math.cos(turn) * aside; l.z = z + Math.cos(turn) * ahead + Math.sin(turn) * aside; l.y = track.ground(l.x, l.z); l.facing = turn; })} />
        <Movers build={buildLoadedSledge} count={CARTERS.length} grain="none" roughness={.95} metalness={0} pose={(i, p) => { const [x, z] = place(CARTERS[i], run.going.time, track); if (!near(z)) return false; p.x = x; p.z = z; p.y = track.ground(x, z); p.turn = Math.atan(track.turn(z)) + Math.PI; return true; }} />
    </>;
}

/** What lies in the way, drawn where the rules say it is. */
function Hazards() {
    const run = useRun(), things = run.course.things, thin = useMemo(() => things.filter(t => t.blow === 'ice'), [things]);
    const spots = useMemo(() => { const at = (id: string, extra: (i: number) => Partial<Spot> = () => ({})) => things.filter(t => t.id.startsWith(id)).map((t, i): Spot => { const [x, z] = place(t, 0, run.track); return { x, y: run.track.ground(x, z), z, turn: Math.atan(run.track.turn(z)) + i * .7, ...extra(i) }; }); return { ice: at('ice', i => ({ size: thin[i].radius })).map(s => ({ ...s, y: s.y + .03 })), drifts: at('drift', i => ({ turn: Math.PI / 2 + (i % 2 ? .3 : -.3) })), stones: at('stone', () => ({ size: .8 })) }; }, [run, things, thin]);
    return <>
        <Scatter build={buildThinIce} spots={spots.ice} roughness={.95} shadow={false} />
        <Scatter build={buildDrift} spots={spots.drifts} roughness={.7} />
        <Scatter build={buildBoulder} spots={spots.stones} />
        <Movers build={buildFloes} count={thin.length} grain="none" roughness={.25} pose={(i, p) => { if (!run.going.struck.has(thin[i].id)) return false; const s = spots.ice[i]; p.x = s.x; p.y = s.y + .02; p.z = s.z; p.turn = i; p.size = thin[i].radius * .8; return true; }} />
    </>;
}

function Mill() {
    const run = useRun(), sails = useRef<Group>(null), at = useMemo(() => beside(run.track, MILL.z, MILL.off), [run]);
    useFrame(() => { if (sails.current && !run.still) sails.current.rotation.z = run.clock * .42; });
    return <group position={[at.x, at.y - .3, at.z]} rotation-y={-2.3}><Model build={buildMill} roughness={.9} metalness={0} grain="none" /><group ref={sails} position={[0, 8.6, 2.95]}><Model build={buildSails} roughness={.9} metalness={0} grain="none" /></group></group>;
}

// ─── Vasilkov before daybreak ──────────────────────────────────────────────
const garrison = (run: Run): Member[] => {
    const { track } = run, L = track.long, out: Member[] = [], put = (kind: string, z: number, off: number, facing: number, clip: Member['clip'], tint = '#3f5a4a') => { const s = beside(track, L + z, off); out.push({ kind, position: [s.x, s.y, s.z], facing, clip, tint, phase: out.length * 1.3 }); };
    put('guard-1825', 9, 5.4, 3.5, 'breathe'); put('guard-1825', 9, -5.4, 2.8, 'breathe'); put('guard-1825', 13, 2.2, 3.1, 'urge'); put('guard-1825', 14.2, -2, 3.2, 'look');
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; put('guard-1825', 20 + Math.cos(a) * 2, 7.4 + Math.sin(a) * 2, Math.atan2(-Math.sin(a), -Math.cos(a)), (['listen', 'talk', 'wait', 'breathe'] as const)[i % 4]); }
    for (let i = 0; i < 24; i++) put('guard-1825', 30 + Math.floor(i / 8) * 1.4, -6.4 + i % 8 * 1.2, 3.1, 'breathe');
    put('headscarf-woman', -9, 7.4, 4, 'look', '#7a4038'); put('muzhik', -10.4, 7.9, 3.8, 'talk', '#6b5846'); put('muzhik-2', -26, -7.4, 1.4, 'look', '#5d5148');
    return out;
};
function Goal() {
    const run = useRun(), { track } = run, L = track.long, people = useMemo(() => garrison(run), [run]), church = beside(track, L + 74, 1), tower = beside(track, L + 66, -19), box = beside(track, L + 10, 7), fire = beside(track, L + 20, 7.4), far = beside(track, L + 2, -7.4), lamps = useMemo(() => [beside(track, L - 4, 5.8), beside(track, L + 14, -5.8)], [track, L]);
    return <>
        <Model build={buildCathedral} position={[church.x, church.y - .3, church.z]} rotation={[0, Math.PI + (church.turn ?? 0), 0]} roughness={.8} metalness={.05} grain="none" />
        <Model build={buildBelfry} position={[tower.x, tower.y - .2, tower.z]} rotation={[0, Math.PI, 0]} roughness={.8} metalness={.05} grain="none" />
        <Model build={buildSentryBox} position={[box.x, box.y, box.z]} rotation={[0, Math.PI, 0]} roughness={.8} metalness={0} grain="none" />
        <Scatter build={buildLantern} spots={lamps} /><Scatter build={buildFlame} spots={lamps.map(l => ({ ...l, y: l.y + 1.69, z: l.z + .12, size: 1.3 }))} glow={3} shadow={false} />
        <Crowd members={people} />
        <Fire position={[fire.x, fire.y, fire.z]} scale={.4} /><Fire position={[far.x, far.y, far.z]} scale={.34} />
        <pointLight position={[church.x, church.y + 9, church.z - 15]} color="#ffc27a" intensity={90} distance={34} decay={1.6} />
    </>;
}

const RUNNERS = [-.56, .56], TYRE: [number, number] = [.12, 1], AIR: [number, number, number] = [1.6, -.9, -1.4];
export function Troika() {
    const { track } = useRun(), land = useMemo(() => sow(track), [track]);
    const smoke = useMemo(() => [...land.big, ...land.small].filter((_, i) => i % 2 === 0).map(s => ({ x: s.x, y: s.y + 5.6, z: s.z })), [land]), panes = useMemo(() => land.big.filter((_, i) => i % 3 !== 1), [land]);
    return <>
        <Land soil={NIGHT} />
        <Ridge high={36} haze="#3d5074" rock="#2c3c58" snow="#7f93b4" />
        <Trees list={land.trees} />
        <Scatter build={buildBank} spots={land.banks} ahead={150} roughness={.75} shadow={false} />
        <Scatter build={buildVerst} spots={land.versts} />
        <Scatter build={buildBranch} spots={land.branches} ahead={200} roughness={.9} />
        <Scatter build={buildReeds} spots={land.reeds} sways={3} both ahead={150} />
        <Scatter build={buildKhata} spots={land.big} ahead={230} behind={40} roughness={.92} />
        <Scatter build={buildSmallKhata} spots={land.small} ahead={230} behind={40} roughness={.92} />
        <Scatter build={buildKhataGlow} spots={panes} ahead={230} behind={40} glow={2} shadow={false} />
        <Scatter build={buildWattle} spots={land.fences} ahead={150} roughness={.95} />
        <Smoke from={smoke} colour="#8d9cb4" dark="#4b5870" tall={11} size={1.1} dense={.34} count={7} />
        <Hazards />
        <Mill />
        <Gendarmes />
        <Carters />
        <Wolves />
        <Stage from={track.long - 330}><Goal /></Stage>
        <Team />
        <Trail step={.62} sides={RUNNERS} size={TYRE} colour="#6e86a6" dense={.5} count={320} back={3.6} />
        <Drift count={620} colour="#e8f0ff" size={.05} wind={AIR} />
        <Puffs colour="#dfe9f7" dark="#7f93b2" />
    </>;
}
