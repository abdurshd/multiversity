/* Two stretches of the King's flight, 21 June 1791: over the white downs of Champagne in the last sun, and through the forest of Argonne down to Varennes by night. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, type Group } from 'three';
import { sound } from '../audio/sound';
import { photographed } from '../look/photo';
import { Wood, type Planted } from '../look/Wood';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { SADDLE } from '../people/casting';
import { Fire } from '../world/parts';
import { Houses } from '../world/Houses';
import type { House } from '../world/houseKit';
import { Model } from '../world/Model';
import { RoadGate } from '../world/revolution/countryside';
import { Cart } from '../world/revolution/paris';
import { Posthouse } from '../world/revolution/Posthouse';
import { softSprite } from '../world/textures';
import { Drift, Puffs, Smoke, Trail } from './Air';
import { buildBough, buildHay, buildHaycock, buildLame, buildMill, buildPoppies, buildRail, buildSacks, buildSails, buildTimber, buildTorch, buildTorchFlame } from './coachKit';
import { BRIDGE, FLOCK, FORD, HARVEST, LATE_CARTS, PATROLS, POLES, REAPERS } from './courses';
import { place, type Thing } from './drive';
import { Land, type Soil } from './Land';
import { buildBarrier, buildChurch, buildFlame, buildLantern, buildMilestone } from './marneKit';
import { Ridge } from './Ridge';
import { useRun, type Run } from './run';
import { Movers, Scatter, Stage, type Pose, type Spot } from './Scatter';
import { buildBoulder, buildGrass, buildReeds } from './steppeKit';
import { Team } from './Team';
import { dice, smooth, type Track } from './track';

/** A spot beside the road: `off` metres from its middle, + on the left. */
const beside = (track: Track, z: number, off: number, extra: Partial<Spot> = {}): Spot => {
    const slope = track.turn(z), k = Math.sqrt(1 + slope * slope), x = track.x(z) + off / k, at = z - off * slope / k;
    return { x, y: track.ground(x, at), z: at, turn: Math.atan(slope), ...extra };
};
const standing = (track: Track, z: number, off: number, kind: string, facing: number, clip: Member['clip'], tint?: string, phase = z * 1.7 + off): Member => {
    const s = beside(track, z, off);
    return { kind, position: [s.x, s.y, s.z], facing: facing + (s.turn ?? 0), clip, tint, phase };
};
const WALLS = ['#c9bd9e', '#bdae8e', '#d2c7aa', '#b5a585'], ROOFS = ['#7a4a36', '#6b4233', '#54504c', '#84523c'], SHUTTERS = ['#5b6b52', '#6a5a4a', '#4f6470', '#7a4a3c'];
/** Houses on both sides of a stretch, fronts to the road. */
const street = (track: Track, from: number, count: number, step: number, back: number, floors = (i: number) => i % 4 === 1 ? 1 : 0): House[] => Array.from({ length: count }, (_, i): House => {
    const s = i % 2 ? 1 : -1, z = from + Math.floor(i / 2) * step + (s > 0 ? step * .35 : 0), x = track.x(z) + s * back;
    return { at: [x, track.ground(x, z) - .1, z], turn: Math.atan(track.turn(z)) - s * Math.PI / 2, wide: step * (.72 + (i * 7 % 5) * .05), deep: 7, floors: floors(i), wall: WALLS[(i * 3) % 4], plinth: '#7d7260', trim: '#a69578', roof: ROOFS[(i * 5) % 4], shutters: SHUTTERS[i % 4], pitched: true, seed: i + from };
});

/** A paved street: setts from house to house, over the ground as it lies. */
function Setts({ from, to, half }: { from: number; to: number; half: number }) {
    const { track } = useRun(), map = useMemo(() => photographed('setts', '#8d877c', [1, 1]), []);
    const shape = useMemo(() => {
        const at: number[] = [], uv: number[] = [], index: number[] = [], across = 8, rows = Math.ceil((to - from) / 2.5);
        for (let j = 0; j <= rows; j++) for (let i = 0; i <= across; i++) {
            const z = from + (to - from) * j / rows, x = track.x(z) + (i / across * 2 - 1) * half, n = j * (across + 1) + i;
            at.push(x, track.ground(x, z) + .05, z); uv.push(x / 3.4, z / 3.4);
            if (i < across && j < rows) index.push(n, n + across + 1, n + 1, n + 1, n + across + 1, n + across + 2);
        }
        const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(at, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(index); g.computeVertexNormals();
        return g;
    }, [track, from, to, half]);
    return <mesh geometry={shape} receiveShadow><meshStandardMaterial map={map} color="#a09686" roughness={.82} /></mesh>;
}

/** Trees in stretches that are only there while the coach is near. */
const STRETCH = 110;
export function Trees({ list, shadow = false, ahead = 215 }: { list: Planted[]; shadow?: boolean; ahead?: number }) {
    const { going } = useRun(), group = useRef<Group>(null);
    const stretches = useMemo(() => { const out: Planted[][] = []; for (const t of list) (out[Math.max(0, Math.floor((t.at[2] + 60) / STRETCH))] ??= []).push(t); return Array.from(out, t => t ?? []); }, [list]);
    useFrame(() => group.current?.children.forEach((child, n) => { const from = n * STRETCH - 60; child.visible = from + STRETCH > going.z - 26 && from < going.z + ahead; }));
    return <group ref={group}>{stretches.map((trees, n) => <group key={n}>{trees.length > 0 && <Wood trees={trees} shadow={shadow} />}</group>)}</group>;
}

/** Waggons with a horse in front and a man beside it, moving as the rules say. */
const PAIR: Member[] = [{ kind: 'draught', position: [0, 0, 0], clip: 'walk' }, { kind: 'colonial-worker', position: [0, 0, 0], clip: 'walk', tint: '#8a7a5c' }];
function Waggons({ things, build }: { things: Thing[]; build: () => ReturnType<typeof buildHay> }) {
    const run = useRun(), { track } = run, near = (z: number) => z > run.going.z - 28 && z < run.going.z + 190;
    const members = useMemo(() => things.flatMap((_, i) => PAIR.map((m): Member => ({ ...m, phase: i * .7, tint: m.tint && ['#8a7a5c', '#6d6a5e', '#7d5f48'][i % 3] }))), [things]);
    const drive = (live: Live[]) => live.forEach((l, i) => {
        const [x, z] = place(things[i >> 1], run.going.time, track), turn = Math.atan(track.turn(z)) + Math.PI, man = i % 2, ahead = man ? 3 : 3.4, aside = man ? 1.15 : 0;
        l.hidden = !near(z);
        l.x = x + Math.sin(turn) * ahead - Math.cos(turn) * aside; l.z = z + Math.cos(turn) * ahead + Math.sin(turn) * aside; l.y = track.ground(l.x, l.z); l.facing = turn;
    });
    return <>
        <Movers build={build} count={things.length} grain="none" roughness={.95} metalness={0} pose={(i, p) => {
            const [x, z] = place(things[i], run.going.time, track);
            if (!near(z)) return false;
            p.x = x; p.z = z; p.y = track.ground(x, z); p.turn = Math.atan(track.turn(z)) + Math.PI; p.pitch = -(track.y(z + 1) - track.y(z - 1)) / 2; p.roll = Math.sin(run.clock * 2.4 + i) * .014;
            return true;
        }} />
        <Crowd members={members} drive={drive} detail={18} />
    </>;
}

/** Hooves on a hard road and the tyres behind them. */
function Hooves() {
    const run = useRun(), last = useRef(0);
    useFrame(() => {
        const { going: go } = run, wet = run.track.bed(go.x, go.z) > .5, beat = Math.floor(go.gone / (go.speed > 8 ? .72 : go.speed > 2.6 ? .56 : .4));
        sound.motor(go.speed < .2 ? null : 'coach', Math.min(1, go.speed / 11 + go.wild * .2));
        if (beat === last.current || go.speed < .4) return;
        last.current = beat;
        sound.hoof(wet ? 'snow' : 'stone', .3 + go.speed / 18);
    });
    return null;
}

// ─── Champagne ─────────────────────────────────────────────────────────────
const WHEAT = new Color('#c2a65e'), BARLEY = new Color('#a9ab66'), CLOVER = new Color('#6f8148'), CHALK = new Color('#d8cdb0');
/** Which crop stands on a strip: 0 wheat, 1 barley, 2 clover, 3 bare chalk. */
const crop = (z: number, left: boolean) => [0, 2, 1, 0, 3, 2, 0, 1][(Math.floor(z / 62 + (left ? 3.4 : 0)) % 8 + 8) % 8];
const DOWNS: Soil = {
    patch: 5, roughness: .95, print: () => photographed('grass', '#ffffff', [1, 1], { contrast: .8 }),
    paint: (out, x, z, off, slope, track, bed) => {
        const worn = track.rough(x / 7, z / 7, 2) * .1;
        out.copy([WHEAT, BARLEY, CLOVER, CHALK][crop(z, off > 0)]).lerp(CLOVER, 1 - smooth(Math.abs(off), 8, 10)).lerp(CHALK, smooth(slope, .05, .3) * .6).multiplyScalar(.86 + worn);
        if (bed) out.lerp(CHALK, bed * .6);
    },
    road: {
        patch: 3.2, roughness: .92, print: () => photographed('gravel', '#ffffff', [1, 1], { contrast: .7 }),
        paint: (out, z, across, track) => {
            const a = Math.abs(across), rut = smooth(1 - Math.abs(a - .36) / .15, 0, 1), worn = track.rough(across * 2, z / 9, 3);
            out.setRGB(.74 - rut * .13 + worn * .1, .66 - rut * .13 + worn * .09, .5 - rut * .12 + worn * .08);
            return 1 - smooth(a + worn * .14, .84, 1.1);
        },
    },
    ice: { colour: '#54726c', snow: '#7d9284' },
};

function sowDowns(track: Track) {
    const random = dice(track.lay.seed + 1), out = { grass: [] as Spot[], corn: [] as Spot[], poppies: [] as Spot[], cocks: [] as Spot[], stones: [] as Spot[], reeds: [] as Spot[] }, trees: Planted[] = [];
    const put = (z: number, off: number, extra: Partial<Spot> = {}) => beside(track, z, off, { turn: random() * 6.28, ...extra }), side = () => random() < .5 ? -1 : 1, town = (z: number) => z > track.long - 58;
    for (let z = -50; z < track.long + 20; z += .3) { const s = put(z, side() * (track.half + .4 + random() ** 1.6 * 5)); if (track.bed(s.x, s.z) < .2 && !town(z)) out.grass.push({ ...s, size: .6 + random() * .7, tint: random() < .5 ? '#a9ac6e' : '#c2b478' }); }
    // standing corn begins behind the ditch
    for (let z = -50; z < track.long - 60; z += .062) {
        const s = side(), off = s * (8.6 + random() ** 1.7 * 26), kind = crop(z, s > 0);
        if (kind > 1) continue;
        const spot = put(z, off);
        if (track.bed(spot.x, spot.z) < .05) out.corn.push({ ...spot, size: 1.25 + random() * .4, tall: 1.2, tint: kind ? '#b9bd78' : random() < .5 ? '#d9b968' : '#c9a552' });
    }
    for (let z = -40; z < track.long - 60; z += 1.5) { const s = put(z + random(), side() * (7 + random() * 3.4)); if (track.bed(s.x, s.z) < .05) out.poppies.push({ ...s, size: .9 + random() * .5 }); }
    for (let z = -30; z < track.long - 70; z += 7) for (const s of [-1, 1]) if (crop(z, s > 0) === 2) for (let r = 0; r < 4; r++) out.cocks.push(put(z + random() * 3, s * (15 + r * 11 + random() * 4), { size: .8 + random() * .25 }));
    for (let z = 60; z < track.long; z += 160) out.stones.push(beside(track, z, -(track.half + .8)));
    for (let i = 0; i < 240; i++) { const off = side() * (4.6 + random() ** 1.4 * 60), z = FORD + (off * .16) + side() * (6.4 + random() * 3), s = put(z, off); if (Math.abs(track.off(s.x, s.z)) > track.half + .8) out.reeds.push({ ...s, size: .55 + random() * .4, tint: random() < .5 ? '#a8b070' : '#c8c186' }); }
    // elms and poplars planted along the king's highway, with gaps where one has been felled
    for (let z = -60; z < track.long - 50; z += 10.5) for (const s of [-1, 1]) {
        if (random() < .15 || (z < -5 && z > -26) || Math.abs(z - FORD) < 16 || (s > 0 && z > 316 && z < 424)) continue;
        const { x, y } = beside(track, z, s * (7.6 + random() * .4));
        trees.push({ at: [x, y - .1, z], tall: 10.5 + random() * 4.5, species: random() < .78 ? 'poplar' : 'linden', girth: .9 + random() * .25 });
    }
    for (let i = 0; i < 26; i++) { const z = FORD + side() * (4 + random() * 16), off = side() * (13 + random() * 46), { x, y } = beside(track, z, off); trees.push({ at: [x, y - .1, z], tall: 6 + random() * 4, species: i % 3 ? 'linden' : 'poplar', leaf: '#8a9a5c', girth: 1.2 }); }
    return { ...out, trees };
}

const MILL = { z: 438, off: 58 };
function Mill() {
    const run = useRun(), sails = useRef<Group>(null), at = useMemo(() => beside(run.track, MILL.z, MILL.off), [run]);
    useFrame(() => { if (sails.current && !run.still) sails.current.rotation.z = run.clock * .5; });
    return <group position={[at.x, at.y - .3, at.z]} rotation-y={-2.2}>
        <Model build={buildMill} roughness={.9} metalness={0} grain="none" />
        <group ref={sails} position={[0, 8.6, 2.95]}><Model build={buildSails} roughness={.9} metalness={0} grain="none" /></group>
    </group>;
}

/** The hussars who were to meet the King have grown tired of waiting and ride home across the fields. */
const TROOP = 9, HUSSARS: Member[] = [...Array.from({ length: TROOP }, (_, i): Member => ({ kind: ['horse-grey', 'horse-light', 'horse'][i % 3], position: [0, 0, 0], clip: 'walk', phase: i * .41, size: 1.02 })), ...Array.from({ length: TROOP }, (_, i): Member => ({ kind: 'hussar', position: [0, 0, 0], clip: 'ride', phase: i * .5, tint: '#5b7f8c' }))];
function Hussars() {
    const run = useRun();
    return <Crowd members={HUSSARS} detail={22} drive={live => live.forEach((l, n) => {
        const i = n % TROOP, z = 226 + Math.floor(i / 2) * 3.4 + run.going.time * .35, off = -15 - run.going.time * .5 - (i % 2) * 1.9, s = beside(run.track, z, off);
        l.hidden = run.going.z < 60 || run.going.z > z + 20;
        l.x = s.x; l.z = s.z; l.y = s.y + (n >= TROOP ? SADDLE.horse * 1.02 : 0); l.facing = -1.15 + Math.sin(i) * .08;
    })} />;
}

const EWES = 17, SHEEP: Member[] = [...Array.from({ length: EWES }, (_, i): Member => ({ kind: 'sheep', position: [0, 0, 0], clip: 'walk', phase: i * .37, size: .92 + (i % 4) * .05 })), { kind: 'colonial-man-2', position: [0, 0, 0], clip: 'walk', tint: '#6d5f4c' }, { kind: 'dog', position: [0, 0, 0], clip: 'walk', phase: .4 }];
const FOLK: Member[] = Array.from({ length: 8 }, (_, i) => ({ kind: ['sansculotte', 'colonial-woman', 'sansculotte-2', 'colonial-woman-3', 'colonial-worker', 'colonial-woman-2'][i % 6], position: [0, 0, 0], clip: 'walk', phase: i * .61, tint: ['#9a8a66', '#a99478', '#7c7460', '#b3a07a', '#8c7a5a', '#9d8f74'][i % 6] }));
function Wayside() {
    const run = useRun(), { track } = run, near = (z: number) => z > run.going.z - 24 && z < run.going.z + 170;
    return <>
        <Crowd members={SHEEP} detail={20} drive={live => live.forEach((l, i) => {
            const [, mid] = place(FLOCK, run.going.time, track), shepherd = i === EWES, dog = i === EWES + 1, z = mid + (shepherd ? -7.6 : dog ? 5.5 : (i * 37 % 13 - 6) * 1.02), hit = run.going.struck.has('flock') ? -1.1 : 0, s = beside(track, z, FLOCK.off + (shepherd ? -.6 : dog ? 2 : (i * 29 % 7 - 3) * .46 + Math.sin(run.clock * .7 + i * 2) * .12) + hit);
            l.hidden = !near(z); l.x = s.x; l.z = s.z; l.y = s.y; l.facing = (s.turn ?? 0) + Math.sin(run.clock * .5 + i) * .15;
        })} />
        <Crowd members={FOLK} detail={20} drive={live => live.forEach((l, i) => {
            const [, mid] = place(REAPERS, run.going.time, track), z = mid + (Math.floor(i / 2) - 1.5) * 2.7 + (i % 2) * .7, s = beside(track, z, REAPERS.off - (i % 2) * 1 + (i % 3) * .1);
            l.hidden = !near(z); l.x = s.x; l.z = s.z; l.y = s.y; l.facing = s.turn ?? 0;
        })} />
    </>;
}

/** The street of Sainte-Menehould: fresh horses before the post-house, dragoons with nothing to do, and a man in a dressing gown who looks at the coach. */
const TOWN = (run: Run): Member[] => {
    const { track } = run, L = track.long, at = (z: number, off: number, kind: string, facing: number, clip: Member['clip'], tint?: string) => standing(track, L + z, off, kind, facing, clip, tint);
    return [
        at(8.4, 5.6, 'colonial-gent', -1.9, 'look', '#7a4f3a'), at(10, 6.4, 'colonial-worker', -1.7, 'wait', '#6d6250'), at(20.6, 2.6, 'colonial-worker', 2.7, 'urge', '#8a7a5c'), at(22.4, -2.4, 'sansculotte-2', -2.8, 'wait', '#7c7460'),
        at(26, .6, 'draught', Math.PI, 'idle'), at(26.4, 2, 'horse-dark', Math.PI, 'idle'), at(29.2, .7, 'horse', Math.PI, 'idle'), at(29.4, 2.1, 'draught', Math.PI, 'idle'),
        at(-14, -6, 'hussar', 1.4, 'talk', '#3f6b4c'), at(-13, -6.8, 'hussar', .4, 'listen', '#3f6b4c'), at(-11.8, -5.9, 'hussar', 2.2, 'look', '#3f6b4c'), at(3, -6.4, 'hussar', 1.3, 'wait', '#3f6b4c'),
        at(-26, 6.2, 'colonial-woman', -1.4, 'look', '#a99478'), at(-24.8, 6.9, 'colonial-woman-2', -1.8, 'talk', '#8f8672'), at(-4, -6.8, 'sansculotte', 1.5, 'look', '#9a8a66'), at(-2.6, -7.2, 'colonial-woman-3', 1.4, 'wait', '#b3a07a'), at(15, -6.3, 'colonial-man-2', 1.8, 'listen', '#6d5f4c'), at(-36, -6, 'sansculotte-2', .7, 'walk', '#8c7a5a'),
        at(-39, 6.4, 'dog', -2, 'idle'),
    ];
};
function SainteMenehould() {
    const run = useRun(), { track } = run, L = track.long, people = useMemo(() => TOWN(run), [run]), row = useMemo(() => street(track, L - 50, 16, 11.6, 12.4).filter((h, i) => !(i % 2 === 1 && h.at[2] > L - 6 && h.at[2] < L + 22)), [track, L]);
    const house = beside(track, L + 8, 12.6), church = beside(track, L + 74, -20);
    const lamps = useMemo(() => [beside(track, L + 2, 6.8), beside(track, L + 18, 6.8), beside(track, L - 20, -7)], [track, L]);
    return <>
        <Setts from={L - 56} to={L + 46} half={9} />
        <Houses list={row} lit={.22} day={.25} />
        <group position={[house.x, house.y - .1, house.z]} rotation-y={(house.turn ?? 0) - Math.PI / 2}><Posthouse /></group>
        <Model build={buildChurch} position={[church.x, church.y, church.z]} rotation={[0, Math.PI + .5, 0]} roughness={.92} metalness={0} grain="none" />
        <Scatter build={buildLantern} spots={lamps} />
        <Scatter build={buildFlame} spots={lamps.map(l => ({ ...l, y: l.y + 1.69, z: l.z + .12, size: 1.2 }))} glow={3} shadow={false} />
        <Crowd members={people} />
        <pointLight position={[lamps[0].x - 1.4, lamps[0].y + 2.4, lamps[0].z + 3]} color="#ffb868" intensity={22} distance={18} decay={1.6} />
    </>;
}

function Obstacles({ kinds }: { kinds: [prefix: string, build: () => ReturnType<typeof buildHay>, turn?: number][] }) {
    const run = useRun();
    const list = useMemo(() => kinds.map(([prefix, build, turn = 0]) => ({ prefix, build, spots: run.course.things.filter(t => t.id.startsWith(prefix)).map((t, i): Spot => { const [x, z] = place(t, 0, run.track); return { x, y: run.track.ground(x, z), z, turn: Math.atan(run.track.turn(z)) + turn + (prefix === 'stone' ? i * 1.3 : 0), size: prefix === 'stone' ? .62 : 1 }; }) })), [kinds, run]);
    return <>{list.map(l => <Scatter key={l.prefix} build={l.build} spots={l.spots} ahead={220} roughness={.95} />)}</>;
}

const DAY_THINGS: [string, () => ReturnType<typeof buildHay>, number?][] = [['stone', buildBoulder], ['broken', buildLame, .25]], NIGHT_THINGS: [string, () => ReturnType<typeof buildHay>, number?][] = [['stone', buildBoulder], ['timber', buildTimber], ['branch', buildBough, .2], ['pole', buildBarrier]];
const FELLOES = [-.95, .95], TYRE: [number, number] = [.1, 1], BREEZE: [number, number, number] = [1.2, .1, -.6];

export function Champagne() {
    const { track } = useRun(), land = useMemo(() => sowDowns(track), [track]);
    return <>
        <Land soil={DOWNS} />
        <Ridge high={42} haze="#d9b79c" rock="#7d7a8c" />
        <Scatter build={buildGrass} spots={land.grass} sways={8} both ahead={66} behind={12} shadow={false} />
        <Scatter build={buildGrass} spots={land.corn} sways={7} both ahead={88} behind={12} shadow={false} />
        <Scatter build={buildPoppies} spots={land.poppies} sways={5} ahead={60} behind={12} shadow={false} />
        <Scatter build={buildHaycock} spots={land.cocks} ahead={190} />
        <Scatter build={buildMilestone} spots={land.stones} />
        <Scatter build={buildReeds} spots={land.reeds} sways={3} both ahead={150} />
        <Trees list={land.trees} shadow />
        <Mill />
        <Obstacles kinds={DAY_THINGS} />
        <Waggons things={HARVEST} build={buildHay} />
        <Wayside />
        <Hussars />
        <Stage from={track.long - 290}><SainteMenehould /></Stage>
        <Team lamplight={.12} />
        <Hooves />
        <Trail step={.62} sides={FELLOES} size={TYRE} colour="#8d7f62" dense={.4} count={300} back={3.4} />
        <Drift count={420} colour="#ffe6b4" size={.03} wind={BREEZE} dense={.55} />
        <Puffs colour="#f4e6cb" dark="#b39f7e" />
    </>;
}

// ─── The Argonne and Varennes ──────────────────────────────────────────────
const MOSS = new Color('#4a5638'), LEAFMOULD = new Color('#5b4c38'), MEADOW = new Color('#4e5a3e');
const FOREST: Soil = {
    patch: 5, roughness: .95, print: () => photographed('grass', '#ffffff', [1, 1], { contrast: .8 }),
    paint: (out, x, z, _off, slope, track) => {
        const open = smooth(z, 262, 330), worn = track.rough(x / 5, z / 5, 3);
        out.copy(MOSS).lerp(LEAFMOULD, smooth(worn, -.2, .3) * (1 - open) + smooth(slope, .1, .4) * .4).lerp(MEADOW, open * .8).multiplyScalar(.85 + worn * .14);
    },
    road: {
        patch: 3.2, roughness: .85, print: () => photographed('gravel', '#ffffff', [1, 1], { contrast: .8 }),
        paint: (out, z, across, track) => {
            const a = Math.abs(across), rut = smooth(1 - Math.abs(a - .38) / .15, 0, 1), worn = track.rough(across * 2, z / 9, 3);
            out.setRGB(.5 - rut * .12 + worn * .1, .46 - rut * .12 + worn * .09, .39 - rut * .1 + worn * .08);
            return 1 - smooth(a + worn * .16, .84, 1.1);
        },
    },
    ice: { colour: '#1f3240', snow: '#2c4350' },
};

function sowForest(track: Track) {
    const random = dice(track.lay.seed + 3), side = () => random() < .5 ? -1 : 1, trees: Planted[] = [], grass: Spot[] = [], ferns: Spot[] = [], rails: Spot[] = [], reeds: Spot[] = [], cocks: Spot[] = [];
    const villages = [[262, 330], [track.long - 70, track.long + 80]], built = (z: number) => villages.some(([a, b]) => z > a && z < b);
    for (let z = -55; z < 268; z += .62) {
        const s = side(), off = s * (7 + random() ** 1.35 * 46), { x, y } = beside(track, z, off);
        trees.push({ at: [x, y - .15, z], tall: 10 + random() * 8, species: random() < .72 ? 'oak' : 'linden', leaf: ['#4c5c3a', '#56663e', '#43533a'][Math.floor(random() * 3)], bark: '#5c5144', girth: .72 + random() * .25 });
    }
    // hedges and orchards in the valley
    for (let z = 336; z < track.long - 74; z += 7.5) { const s = side(), off = s * (7.4 + random() ** 1.5 * 60), { x, y } = beside(track, z, off); if (track.bed(x, z) < .1) trees.push({ at: [x, y - .1, z], tall: 6 + random() * 6, species: random() < .5 ? 'linden' : 'poplar', leaf: '#4f5f40', girth: 1 + random() * .3 }); }
    // hedgerows run away from the road across the meadows
    for (const [z, s] of [[352, 1], [372, -1], [404, 1], [428, -1], [452, 1], [486, -1], [508, 1], [538, -1]]) for (let r = 0; r < 26; r++) { const { x, y } = beside(track, z + r * 1.1 + (random() - .5) * 2, s * (8 + r * 3.1)); if (track.bed(x, z + r) < .1) trees.push({ at: [x, y - .4, z + r * 1.1], tall: r % 7 === 3 ? 7 + random() * 4 : 2.6 + random() * 1.4, species: 'linden', leaf: '#44543a', girth: 1.5 }); }
    for (let i = 0; i < 60; i++) { const z = 340 + random() * 230, s = side(), { x, y } = beside(track, z, s * (11 + random() * 60)); if (track.bed(x, z) < .05) cocks.push({ x, y, z, turn: random() * 6, size: .8 + random() * .3 }); }
    for (let z = -50; z < track.long - 40; z += .32) { const s = beside(track, z, side() * (track.half + .4 + random() ** 1.6 * 6), { turn: random() * 6.28 }); if (track.bed(s.x, s.z) < .2 && !built(z)) grass.push({ ...s, size: .55 + random() * .7, tint: random() < .5 ? '#7d8760' : '#8f8f68' }); }
    for (let z = -50; z < 262; z += .8) ferns.push(beside(track, z, side() * (6 + random() * 14), { turn: random() * 6.28, size: .8 + random() * .6, tint: '#6f8052' }));
    for (const s of [-1, 1]) for (const d of [-7.5, -2.5, 2.5, 7.5]) rails.push(beside(track, BRIDGE + d, s * (track.half + .55)));
    for (let i = 0; i < 200; i++) { const off = side() * (5 + random() ** 1.4 * 60), s = beside(track, BRIDGE - off * .1 + side() * (6 + random() * 3), off, { turn: random() * 6.28 }); reeds.push({ ...s, size: .6 + random() * .4, tint: '#8f9a6a' }); }
    return { trees, grass, ferns, rails, reeds, cocks };
}

/** White mist over the meadows of the Aire. */
function Mist() {
    const run = useRun(), group = useRef<Group>(null), banks = useMemo(() => { const random = dice(8); return Array.from({ length: 34 }, (_, i) => { const s = beside(run.track, 346 + i * 6.6, (i % 2 ? 1 : -1) * (15 + random() * 46)); return { ...s, wide: 26 + random() * 30, tall: 2.4 + random() * 2.4, phase: random() * 6 }; }); }, [run]);
    useFrame(() => group.current?.children.forEach((c, i) => { const b = banks[i]; c.visible = b.z > run.going.z + 6 && b.z < run.going.z + 190; c.position.set(b.x + Math.sin(run.clock * .07 + b.phase) * 4, b.y + b.tall * .34, b.z); }));
    return <group ref={group}>{banks.map((b, i) => <sprite key={i} scale={[b.wide, b.tall * 2.2, 1]}><spriteMaterial map={softSprite()} color="#8fa3c2" transparent opacity={.2} depthWrite={false} /></sprite>)}</group>;
}

/** Somebody else is in a hurry tonight: two riders on farm horses, through the trees with a lantern, and then in front. */
const TWO: Member[] = [{ kind: 'horse-dark', position: [0, 0, 0], clip: 'run', size: 1 }, { kind: 'horse', position: [0, 0, 0], clip: 'run', phase: .3, size: 1 }, { kind: 'colonial-gent', position: [0, 0, 0], clip: 'ride', tint: '#5a4636' }, { kind: 'sansculotte-2', position: [0, 0, 0], clip: 'ride', phase: .4, tint: '#5b5a50' }];
function Drouet() {
    const run = useRun(), glow = useRef<Group>(null);
    const at = (i: number) => { const { z } = run.going, gone = z - 176, ahead = -8 + gone * .5 - i * 3.4, along = z + ahead; return beside(run.track, along, 17 - smooth(gone, 6, 70) * 6 + (i % 2) * 1.2 + Math.sin(along * .08) * 1.2); };
    useFrame(() => { const g = glow.current, z = run.going.z; if (!g) return; g.visible = z > 176 && z < 268; const s = at(0); g.position.set(s.x - .5, s.y + 1.9, s.z); });
    return <>
        <Crowd members={TWO} detail={30} drive={live => live.forEach((l, n) => {
            const i = n % 2, s = at(i), z = run.going.z;
            l.hidden = z < 176 || z > 268;
            l.x = s.x; l.z = s.z; l.y = s.y + (n > 1 ? SADDLE.horse + Math.sin((run.clock + i * .3) * 9.6) * .04 : 0); l.facing = s.turn ?? 0; l.rate = 1.2; if (n > 1) l.pitch = .2;
        })} />
        <group ref={glow} visible={false}><mesh><sphereGeometry args={[.09, 8, 6]} /><meshBasicMaterial color="#ffd894" toneMapped={false} /></mesh><sprite scale={2.4}><spriteMaterial map={softSprite()} color="#ffab55" transparent opacity={.55} blending={AdditiveBlending} depthWrite={false} /></sprite></group>
    </>;
}

/** The bells ring from village to village, and lights come down from the hills. */
const LIGHTS = 46;
function Rising() {
    const run = useRun(), { track } = run, tolled = useRef(0);
    const paths = useMemo(() => { const random = dice(62); return Array.from({ length: LIGHTS }, (_, i) => ({ z: 372 + random() * 230, off: (i % 2 ? 1 : -1) * (26 + random() ** 1.2 * 120), pace: .8 + random() * .9, phase: random() * 9 })); }, []);
    const pose = (i: number, p: Pose) => {
        const { z, off, pace, phase } = paths[i], { going } = run, on = smooth(going.z, 338 + i * 3.6, 352 + i * 3.6);
        if (on <= 0 || z < going.z - 30) return false;
        const way = Math.max(.12, 1 - Math.max(0, going.z - 338) * .0032 * pace), s = beside(track, z + (1 - way) * 60, off * way + Math.sign(off) * 6);
        p.x = s.x; p.z = s.z; p.y = s.y + .72 + Math.abs(Math.sin(run.clock * 3 + phase)) * .06; p.turn = phase; p.size = 1 + Math.sin(run.clock * 9 + phase * 5) * .08;
        return true;
    };
    useFrame(() => { const { going, clock } = run; if (going.z > 336 && !going.over && clock - tolled.current > 1.9) { tolled.current = clock; sound.toll(.12 + smooth(going.z, 336, 640) * .4); } });
    return <><Movers build={buildTorchFlame} count={LIGHTS} pose={pose} glow grain="none" /><Movers build={buildTorch} count={LIGHTS} pose={pose} grain="none" roughness={.9} metalness={0} /></>;
}

/** Citizens with muskets and torches, on foot in the same direction. */
const BAND = 10, GUARDS: Member[] = PATROLS.flatMap((_, g) => Array.from({ length: BAND }, (_, i): Member => ({ kind: ['sansculotte', 'grenadier', 'colonial-worker', 'sansculotte-2', 'grenadier'][(i * 3 + g) % 5], position: [0, 0, 0], clip: 'march', phase: (i % 2) * .5 + i * .07, tint: ['#5f5a4c', '#3b4c78', '#6b5c48', '#54524a', '#3b4c78'][(i * 3 + g) % 5] })));
function Patrols() {
    const run = useRun(), { track } = run, spot = (n: number) => { const g = Math.floor(n / BAND), i = n % BAND, [, mid] = place(PATROLS[g], run.going.time, track); return beside(track, mid + (Math.floor(i / 2) - 2) * 1.75 + (i % 2) * .3, PATROLS[g].off - (i % 2) * .95 + .45); };
    const near = (z: number) => z > run.going.z - 22 && z < run.going.z + 160;
    const torch = (i: number, p: Pose) => { const s = spot(i * 4 + 1); if (!near(s.z)) return false; p.x = s.x - .34; p.z = s.z + .24; p.y = s.y + 1.32; p.turn = i; p.roll = .1; p.size = 1 + Math.sin(run.clock * 11 + i * 3) * .05; return true; };
    return <>
        <Crowd members={GUARDS} detail={22} drive={live => live.forEach((l, i) => { const s = spot(i); l.hidden = !near(s.z); l.x = s.x; l.z = s.z; l.y = s.y; l.facing = s.turn ?? 0; })} />
        <Movers build={buildTorch} count={5} pose={torch} grain="none" roughness={.9} metalness={0} />
        <Movers build={buildTorchFlame} count={5} pose={torch} glow grain="none" />
    </>;
}

/** Clermont, half awake, with a pole across the street. */
function Clermont() {
    const { track } = useRun(), row = useMemo(() => street(track, 270, 10, 11.4, 12.2), [track]);
    const people = useMemo(() => [standing(track, 289, -4.2, 'grenadier', Math.PI, 'urge', '#3b4c78'), standing(track, 291, -5, 'sansculotte', 2.8, 'look', '#6b5c48'), standing(track, 306, 4.3, 'grenadier', Math.PI, 'wait', '#3b4c78'), standing(track, 308, 5.2, 'colonial-woman', 3.4, 'look', '#8f8672'), standing(track, 299, -6.4, 'colonial-man-2', 1.6, 'argue', '#5d5140'), standing(track, 300.4, -5.6, 'sansculotte-2', -1.4, 'talk', '#54524a')], [track]);
    const lamps = useMemo(() => [beside(track, 287.6, -4.7), beside(track, 305, 4.8), beside(track, 297, -6.8)], [track]);
    return <>
        <Setts from={264} to={328} half={7.4} />
        <Houses list={row} lit={.45} />
        <Crowd members={people} />
        <Scatter build={buildLantern} spots={lamps} />
        <Scatter build={buildFlame} spots={[...lamps.map(l => ({ ...l, y: l.y + 1.69, z: l.z + .12, size: 1.2 })), ...POLES.map(p => { const s = beside(track, p.z, p.off); return { ...s, x: s.x + 1.35, y: s.y + 1.12, z: s.z + .12 }; })]} glow={3} shadow={false} />
        <pointLight position={[lamps[2].x + 2, lamps[2].y + 2.6, lamps[2].z]} color="#ffb060" intensity={52} distance={30} decay={1.5} />
    </>;
}

// the scene in Varennes was drawn at one and six tenths; the gate and the cart come from there
const DRAWN = 1 / 1.6;
function Varennes() {
    const run = useRun(), { track, course } = run, L = track.long, gate = beside(track, L + 30, 0);
    const row = useMemo(() => {
        const beyond = street(track, L + 43, 4, 11, 11), side = street(track, L - 62, 16, 11, 11.6, i => i % 3 === 0 ? 1 : 0);
        // the arch goes through the houses, not through a field
        const joined = [-1, 1].map((s, i): House => ({ ...side[i + 3], at: [gate.x + s * 9.1, gate.y - .1, L + 30.6], turn: Math.PI + (gate.turn ?? 0), wide: 8.8, floors: 1 }));
        return [...side, ...joined, ...beyond];
    }, [track, L, gate.x, gate.y, gate.turn]);
    const crowds = useMemo(() => {
        const at = (z: number, off: number, kind: string, facing: number, clip: Member['clip'], tint?: string) => standing(track, L + z, off, kind, facing, clip, tint), kinds = ['sansculotte', 'grenadier', 'colonial-woman', 'sansculotte-2', 'colonial-worker', 'grenadier', 'colonial-woman-3', 'colonial-man-2'], tints = ['#5f5a4c', '#3b4c78', '#8f8672', '#54524a', '#6b5c48', '#3b4c78', '#7d6a58', '#5d5140'];
        return {
            always: [...Array.from({ length: 9 }, (_, i) => at(-30 + i * 6.4, i % 2 ? 5.9 + i % 3 * .5 : -6 - i % 3 * .4, kinds[(i * 3) % 8], i % 2 ? -1.6 : 1.6, (['look', 'wait', 'argue', 'look', 'urge'] as const)[i % 5], tints[(i * 3) % 8])), at(24.4, -1.9, 'colonial-gent', Math.PI - .1, 'urge', '#5a4636')],
            // too late: the whole town stands under the arch. In good time only the first few have come out
            late: Array.from({ length: 20 }, (_, i) => at(23.6 + Math.floor(i / 7) * 1.25 + (i % 3) * .2, (i % 7 - 3) * 1.12 + (Math.floor(i / 7) % 2) * .5, kinds[(i * 5 + 1) % 8], Math.PI + ((i * 13) % 7 - 3) * .06, (['look', 'cheer', 'wait', 'argue', 'urge', 'look'] as const)[i % 6], tints[(i * 5 + 1) % 8])),
            early: [at(25.4, 1.4, 'sansculotte', 2.2, 'urge', '#5f5a4c'), at(27.4, 2.6, 'sansculotte-2', 3.6, 'crouch', '#54524a'), at(27.8, -2.4, 'grenadier', 2.4, 'look', '#3b4c78')],
        };
    }, [track, L]);
    const show = (late: boolean) => (live: Live[]) => { const ok = (run.going.time > course.par) === late; for (const l of live) l.hidden = !ok; };
    const cart = useRef<Group>(null), low = beside(track, L + 27.4, -.6), high = beside(track, L + 28.6, 2.1);
    useFrame(() => { const late = run.going.time > course.par; if (cart.current) cart.current.position.set(late ? low.x : high.x, late ? low.y + .5 : high.y + .1, late ? low.z : high.z); });
    const torches = useMemo(() => [[22.6, 2.9], [23, -3.1], [-8, 6.1], [6, -6.2], [-34, -6], [14, 5.6]].map(([z, off]) => beside(track, L + z, off)), [track, L]);
    return <>
        <Setts from={L - 68} to={L + 62} half={8.2} />
        <Houses list={row} lit={.6} />
        <group position={[gate.x, gate.y - .1, gate.z]} rotation-y={(gate.turn ?? 0) + Math.PI} scale={DRAWN}><group position={[0, 0, 16]}><RoadGate /></group></group>
        <group ref={cart} rotation-y={(gate.turn ?? 0) + 1.25} scale={DRAWN}><Cart at={[0, 0, 0]} tipped /></group>
        <Crowd members={crowds.always} detail={40} />
        <Crowd members={crowds.late} detail={40} drive={show(true)} />
        <Crowd members={crowds.early} detail={40} drive={show(false)} />
        <Scatter build={buildTorch} spots={torches.map(t => ({ ...t, y: t.y + 1.3 }))} />
        <Scatter build={buildTorchFlame} spots={torches.map(t => ({ ...t, y: t.y + 1.3 }))} glow={3} shadow={false} />
        <Fire position={[beside(track, L + 12, -5.9).x, beside(track, L + 12, -5.9).y, L + 12]} scale={.42} />
        <pointLight position={[torches[0].x, torches[0].y + 3, torches[0].z - 1.4]} color="#ff9f4e" intensity={95} distance={40} decay={1.5} />
        <pointLight position={[torches[3].x + 1.4, torches[3].y + 3, torches[3].z]} color="#ffa75a" intensity={70} distance={34} decay={1.5} />
    </>;
}

const NIGHT_AIR: [number, number, number] = [.4, -.04, .2], HEARTHS = (track: Track) => [[276, 13], [297, -13.5], [318, 13], [track.long - 38, 12.4], [track.long - 4, -12.4]].map(([z, off]) => { const s = beside(track, z, off); return { x: s.x, y: s.y + 6.6, z: s.z }; });

export function Argonne() {
    const { track } = useRun(), land = useMemo(() => sowForest(track), [track]), hearths = useMemo(() => HEARTHS(track), [track]);
    useEffect(() => () => sound.motor(null), []);
    return <>
        <Land soil={FOREST} />
        <Ridge high={64} haze="#26344c" rock="#121c2b" />
        <Scatter build={buildGrass} spots={land.grass} sways={8} both ahead={62} behind={12} shadow={false} />
        <Scatter build={buildGrass} spots={land.ferns} sways={5} both ahead={62} behind={12} shadow={false} />
        <Scatter build={buildReeds} spots={land.reeds} sways={3} both ahead={140} />
        <Scatter build={buildRail} spots={land.rails} ahead={140} />
        <Scatter build={buildHaycock} spots={land.cocks} ahead={150} />
        <Mist />
        <Trees list={land.trees} ahead={170} />
        <Obstacles kinds={NIGHT_THINGS} />
        <Waggons things={LATE_CARTS} build={buildSacks} />
        <Drouet />
        <Rising />
        <Patrols />
        <Stage from={120} to={345}><Clermont /></Stage>
        <Stage from={track.long - 290}><Varennes /></Stage>
        <Smoke from={hearths} colour="#4b566a" dark="#2c3444" tall={9} size={1.1} dense={.3} count={7} />
        <Team lamplight={1} />
        <Hooves />
        <Trail step={.62} sides={FELLOES} size={TYRE} colour="#15130f" dense={.3} count={300} back={3.4} />
        <Drift count={240} colour="#9fb0cd" size={.02} wind={NIGHT_AIR} dense={.4} />
        <Puffs colour="#8d8678" dark="#3a3a3e" />
    </>;
}
