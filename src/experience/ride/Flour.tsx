/* The winter road from Kingisepp to Narva, five in the morning of a December day in 1991: spruce forest, blown snow, empty lorries coming the other way, and at the end
   the lorries that have stood at the new border since Sunday. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, type Group } from 'three';
import { SNOWED } from '../look/foliage';
import { photographed } from '../look/photo';
import { Wood, type Planted } from '../look/Wood';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { Fire } from '../world/parts';
import { GlowBoxes, Sign } from '../world/helix';
import { Building } from '../world/Building';
import { Houses } from '../world/Houses';
import type { House } from '../world/houseKit';
import { Model } from '../world/Model';
import { b } from '../world/modern/kit';
import { buildIvangorod, LIMESTONE } from '../world/narva/fortress';
import { buildDrum, buildLampPost, buildRoadSign } from '../world/narva/kit';
import { buildFlourLorry, buildGreenLorry, buildGreyLorry, buildLorryWheel, buildRedLorry, LORRY } from '../world/narva/lorry';
import { softSprite } from '../world/textures';
import { buildSledge } from '../world/traffic/carts';
import { Drift, Puffs, Trail } from './Air';
import { EMPTIES, SLEDGE, WAITING } from './courses';
import { place, type Thing } from './drive';
import { Land, type Soil } from './Land';
import { Beams } from './Marne';
import { buildFlame, buildTail, buildTelegraph } from './marneKit';
import { Ridge } from './Ridge';
import { useRun, type Run } from './run';
import { Movers, Scatter, Stage, type Pose, type Spot } from './Scatter';
import { buildDrift, buildThinIce } from './steppeKit';
import { dice, smooth, type Track } from './track';
import { Headlamps, Vehicle, type Axle } from './Vehicle';

const SOIL: Soil = {
    patch: 5, roughness: .82, print: () => photographed('snow', '#ffffff', [1, 1], { contrast: .8 }),
    paint: (out, x, z, off, slope, track) => { const dune = track.rough(x / 7, z / 5, 2) * .05, under = smooth(Math.abs(off), 12, 22) * .12; out.setRGB(.82 + dune - under, .86 + dune - under, .93 + dune - under).multiplyScalar(1 - smooth(slope, .2, .6) * .2); },
    road: {
        patch: 3.6, roughness: .66, print: () => photographed('mud', '#ffffff', [1, 1], { contrast: .4 }),
        paint: (out, z, across, track) => {
            // two dark wheel tracks to a lane, with trodden snow between them
            const a = Math.abs(across), rut = Math.max(smooth(1 - Math.abs(a - .24) / .13, 0, 1), smooth(1 - Math.abs(a - .7) / .13, 0, 1)), worn = track.rough(across * 2, z / 8, 3), white = 1 - rut * (.86 + worn * .3);
            out.setRGB(.2 + white * .38, .22 + white * .4, .25 + white * .44);
            return 1 - smooth(a + worn * .1, .9, 1.12);
        },
    },
};
const at = (track: Track, z: number, off: number, extra: Partial<Spot> = {}): Spot => { const x = track.x(z) + off; return { x, y: track.ground(x, z), z, turn: Math.atan(track.turn(z)), ...extra }; };
const pick = (run: Run, id: string) => run.course.things.filter(t => t.id.startsWith(id));

/** Spruce on both sides, close to the road, with two clearings through which the wind comes. */
const STRETCH = 90;
function Forest() {
    const { track, going } = useRun(), group = useRef<Group>(null);
    const stretches = useMemo(() => {
        const random = dice(47), out: Planted[][] = [];
        for (let z = -50; z < track.long - 70; z += 2.5) for (const s of [-1, 1]) for (const row of [0, 1, 2]) {
            const open = (z > 268 && z < 318 && s > 0) || (z > 575 && z < 640 && s < 0) || Math.abs(z - 430) < 5 || z > 690 && row === 0;
            if (random() < (row ? .35 : .5) || open) continue;
            const zz = z + random() * 2.2, x = track.x(zz) + s * (9.6 + row * 6.5 + random() * 4), n = Math.floor((zz + 50) / STRETCH);
            (out[n] ??= []).push({ at: [x, track.ground(x, zz) - .15, zz], tall: 9 + random() * 8 + row * 1.6, species: random() < .8 ? 'spruce' : random() < .6 ? 'pine' : 'bare', leaf: ['#33443f', SNOWED[2], '#2f403d'][Math.floor(random() * 3)] });
        }
        return out;
    }, [track]);
    useFrame(() => group.current?.children.forEach((child, n) => { const from = n * STRETCH - 50; child.visible = from + STRETCH > going.z - 14 && from < going.z + 165; }));
    return <group ref={group}>{stretches.map((trees, n) => <group key={n}><Wood trees={trees} shadow={false} /></group>)}</group>;
}

/** Lorries with their lamps lit, coming the other way. */
function Oncoming() {
    const run = useRun(), { track } = run, pools = useRef<Group>(null);
    const poses = useMemo(() => {
        const body = (i: number, p: Pose) => { const { going } = run, [x, z] = place(EMPTIES[i], going.time, track); if (z > going.z + 300 || z < going.z - 30) return false; p.x = x; p.z = z; p.y = track.ground(x, z); p.turn = Math.atan(track.turn(z)) + Math.PI; p.pitch = -(track.y(z + 1) - track.y(z - 1)) / 2; p.roll = Math.sin(run.clock * 5 + z * .3) * .008; return true; };
        const lamp = (dz: number, y: number) => (i: number, p: Pose) => { if (!body(Math.floor(i / 2), p)) return false; const s = i % 2 ? .78 : -.78, sin = Math.sin(p.turn), cos = Math.cos(p.turn); p.x += cos * s + sin * dz; p.z += -sin * s + cos * dz; p.y += y; return true; };
        return { body, front: lamp(2.95, .95), rear: lamp(-3.9, .9) };
    }, [run, track]);
    useFrame(() => pools.current?.children.forEach((g, i) => { const p: Pose = { x: 0, y: 0, z: 0, turn: 0 }; g.visible = poses.body(i, p); g.position.set(p.x, p.y, p.z); g.rotation.y = p.turn; }));
    return <><Movers build={buildEmpty} count={EMPTIES.length} pose={poses.body} roughness={.5} /><Movers build={buildFlame} count={EMPTIES.length * 2} pose={poses.front} glow grain="none" /><Movers build={buildTail} count={EMPTIES.length * 2} pose={poses.rear} glow grain="none" />
        <group ref={pools}>{EMPTIES.map(t => <group key={t.id}><mesh position={[0, .12, 8]} rotation-x={-Math.PI / 2} renderOrder={3}><planeGeometry args={[6.5, 13]} /><meshBasicMaterial map={softSprite()} color="#e8bd78" transparent opacity={.34} blending={AdditiveBlending} depthWrite={false} fog={false} /></mesh>{[-.78, .78].map(x => <sprite key={x} position={[x, .95, 3.1]} scale={2.2}><spriteMaterial map={softSprite()} color="#ffe0a8" transparent opacity={.62} blending={AdditiveBlending} depthWrite={false} fog={false} /></sprite>)}</group>)}</group></>;
}
const buildEmpty = () => buildGreyLorry();

/** The parked ones, the one in the ditch and the broken tree. */
function Standing() {
    const run = useRun(), { track } = run;
    const spots = useMemo(() => {
        const of = (list: Thing[], extra: (i: number) => Partial<Spot> = () => ({})) => list.map((t, i) => at(track, t.z, t.off, { ...extra(i) }));
        const all = of(WAITING, i => ({ turn: Math.atan(track.turn(WAITING[i].z)) + (i % 3 - 1) * .02 }));
        return { green: all.filter((_, i) => i % 3 === 0), red: all.filter((_, i) => i % 3 === 1), grey: all.filter((_, i) => i % 3 === 2), tails: all.flatMap(s => [-.8, .8].map(x => ({ ...s, x: s.x + x, y: s.y + .9, z: s.z - 3.92 }))).filter((_, i) => i % 5 < 2), ditched: of(pick(run, 'ditched'), () => ({ turn: .55, lean: -.2 })), drifts: of(pick(run, 'drift'), i => ({ turn: Math.PI / 2 + (i % 2 ? .3 : -.3), size: .9 })), ice: of(pick(run, 'ice'), i => ({ turn: i * 1.3, size: 1.9 })).map(s => ({ ...s, y: s.y + .05 })) };
    }, [run, track]);
    const spruce = useMemo(() => pick(run, 'spruce').map(t => at(track, t.z, t.off - 3.2)), [run, track]);
    return <>
        <Scatter build={buildGreenLorry} spots={spots.green} roughness={.5} /><Scatter build={buildRedLorry} spots={[...spots.red, ...spots.ditched]} roughness={.5} /><Scatter build={buildGreyLorry} spots={spots.grey} roughness={.5} />
        <Scatter build={buildTail} spots={spots.tails} glow={2} shadow={false} /><Scatter build={buildDrift} spots={spots.drifts} roughness={.7} /><Scatter build={buildThinIce} spots={spots.ice} roughness={.3} shadow={false} />
        {spruce.map(s => <group key={s.z} position={[s.x, s.y + .5, s.z]} rotation={[0, .25, -1.44]}><Wood trees={FALLEN} /></group>)}
    </>;
}
const FALLEN: Planted[] = [{ at: [0, 0, 0], tall: 8.4, species: 'spruce', leaf: SNOWED[2] }];

/** A horse with a sledge full of firewood: for a farmer the lorries are too dear. */
const TEAM: Member[] = [{ kind: 'horse-dark', position: [0, 0, 0], clip: 'walk', size: 1 }, { kind: 'winter-man', position: [0, 0, 0], clip: 'sit', tint: '#4a4438' }];
function Farmer() {
    const run = useRun(), { track } = run, where = () => place(SLEDGE, run.going.time, track);
    return <><Movers build={buildSledge} count={1} grain="none" metalness={0} pose={(_, p) => { const [x, z] = where(); p.x = x; p.z = z; p.y = track.ground(x, z); p.turn = Math.atan(track.turn(z)); return z > run.going.z - 30; }} />
        <Crowd members={TEAM} detail={30} drive={live => live.forEach((l, i) => { const [x, z] = where(), t = Math.atan(track.turn(z)), d = i ? .66 : 2.6; l.x = x + Math.sin(t) * d; l.z = z + Math.cos(t) * d; l.y = track.ground(l.x, l.z) + (i ? .34 : 0); l.facing = t; l.hidden = z < run.going.z - 25; })} /></>;
}

/** Drivers who warm themselves between the lorries. */
const HALTS = [716, 762, 806] as const, KINDS = ['winter-man', 'winter-man-2', 'winter-man', 'cap-man'], COATS = ['#3d4654', '#5b4538', '#4a5548', '#6b5a48', '#454552'];
function Halts() {
    const { track } = useRun();
    const halts = useMemo(() => HALTS.map((z, h) => { const c = at(track, z, -6.6), men = Array.from({ length: 5 }, (_, i): Member => { const a = i / 5 * 6.28 + h, x = c.x + Math.cos(a) * 1.35, mz = c.z + Math.sin(a) * 1.35; return { kind: KINDS[(i + h) % 4], position: [x, track.ground(x, mz), mz], facing: Math.atan2(c.x - x, c.z - mz), clip: (['warm', 'talk', 'warm', 'listen', 'wait'] as const)[i], tint: COATS[(i + h * 2) % 5], phase: i + h }; }); return { c, men }; }), [track]);
    return <>{halts.map(({ c, men }) => <Stage key={c.z} from={c.z - 170} to={c.z + 24}><group position={[c.x, c.y, c.z]}><Model build={buildDrum} roughness={.8} grain="none" /><group position-y={.62}><Fire scale={.42} /></group></group><Crowd members={men} detail={26} /><pointLight position={[c.x, c.y + 1.6, c.z]} color="#ff9f4e" intensity={40} distance={18} decay={1.5} /></Stage>)}</>;
}

/** The end of the road: Ivangorod with its fortress, the lamps of the bridge and those who have waited. */
function Goal() {
    const run = useRun(), { track, course } = run, { long } = track, x = track.x(long);
    const houses = useMemo(() => Array.from({ length: 9 }, (_, i): House => { const s = i % 2 ? 1 : -1, z = long - 58 + Math.floor(i / 2) * 17 + (s > 0 ? 5 : 0), hx = track.x(z) + s * 14.5; return { at: [hx, track.ground(hx, z) - .1, z], turn: Math.atan(track.turn(z)) - s * Math.PI / 2, wide: 11, deep: 8, floors: 1 + i % 2, wall: ['#a89a82', '#94958a', '#b1a283'][i % 3], trim: '#c6bfad', roof: '#cfd8e0', pitched: true, seed: i * 7 + 91 }; }), [track, long]);
    const lamps = useMemo(() => [-46, -22, 2, 26].map((z, i) => at(track, long + z, i % 2 ? 6.4 : -6.4, { turn: i % 2 ? Math.PI : 0 })), [track, long]);
    const heads = useMemo(() => lamps.map(l => b(l.x - Math.sign(l.x - track.x(l.z)) * 1.6, l.y + 7.58, l.z, .7, .05, .24, '#ffe2ae')), [lamps, track]);
    const people = useMemo(() => {
        const put = (kind: string, z: number, off: number, facing: number, clip: Member['clip'], i: number): Member => { const px = track.x(long + z) + off; return { kind, position: [px, track.ground(px, long + z), long + z], facing, clip, tint: COATS[i % 5], phase: i * 1.3 }; };
        return { always: [put('winter-man-2', 12.5, 1.5, Math.PI, 'urge', 0), put('winter-man', 15, -4.6, 2.6, 'wait', 1), put('winter-man-2', 16, -5.8, 1.9, 'talk', 3)], early: [put('winter-man', 11, 4.4, -2.4, 'clap', 2), put('winter-woman', 12, 5.2, -2.3, 'cheer', 1), put('cap-man', 13.2, 4.6, -2.6, 'wait', 4)], late: [put('winter-man', 12, 5, -2.2, 'folded', 2), put('winter-woman', 13.4, 5.4, -2.4, 'rest', 1)] };
    }, [track, long]);
    const show = (list: 'early' | 'late') => (live: Live[]) => { const ok = (run.going.time <= course.par) === (list === 'early') && run.going.z > long - 150; for (const l of live) l.hidden = !ok; };
    const y = track.ground(x, long);
    return <>
        <Houses list={houses} lit={.28} />
        <Scatter build={buildLampPost} spots={lamps} roughness={.5} /><GlowBoxes items={heads} boost={2.4} />
        {lamps.slice(1).map(l => <pointLight key={l.z} position={[l.x - Math.sign(l.x - track.x(l.z)) * 1.6, l.y + 6.6, l.z]} color="#ffc272" intensity={120} distance={34} decay={1.7} />)}
        <Building build={buildIvangorod} at={[x - 62, y - .4, long + 66]} turn={-Math.PI / 2 - .3} courses={LIMESTONE} lit={.05} />
        <group position={[x + 7.2, y, long + 17]} rotation-y={Math.PI - .2}><Model build={buildRoadSign} roughness={.5} grain="none" /><Sign text="NARVA · НАРВА" at={[0, 2.72, .04]} width={2.9} height={.46} color="#f2f4f4" background="#2b5a8c" lit={false} /><Sign text="TALLINN 212" at={[0, 2.22, .04]} width={1.9} height={.34} color="#f2f4f4" background="#2b5a8c" lit={false} /></group>
        <Crowd members={people.always} /><Crowd members={people.early} drive={show('early')} /><Crowd members={people.late} drive={show('late')} />
    </>;
}

const WHEELS: Axle[] = [LORRY.front, LORRY.rear].flatMap(z => [-1, 1].map((s): Axle => ({ x: s * LORRY.tread, y: LORRY.radius, z, steers: z > 0 ? 1 : 0 })));
function Lorry() {
    const run = useRun();
    useFrame(() => { const { going: go } = run; if (go.speed > 3 && run.random() < go.speed * .06) { const s = run.random() < .5 ? .9 : -.9, sin = Math.sin(go.head), cos = Math.cos(go.head); run.puff({ x: go.x - sin * 2.4 + cos * s, y: go.y + .12, z: go.z - cos * 2.4 - sin * s, vx: sin * go.speed * .3, vy: .6, vz: cos * go.speed * .3, size: .4, grow: 1.6 + go.wild, life: 1.2, dense: .12 + go.wild * .14 }); } });
    return <Vehicle body={buildFlourLorry} wheel={buildLorryWheel} wheels={WHEELS} radius={LORRY.radius} roughness={.45}>
        {[-.8, .8].map(x => <mesh key={x} position={[x, .92, -3.95]}><sphereGeometry args={[.07, 8, 6]} /><meshBasicMaterial color="#ff4a30" /></mesh>)}
        <Headlamps at={[0, 3.6, 2.4]} colour="#ffdca2" power={760} reach={36} open={.42} />
        <group position={[0, -.03, .8]} scale={[1.5, 1, 1]}><Beams cab={false} /></group>
    </Vehicle>;
}

const TYRES = [-.92, .92], TREADS: [number, number] = [.26, 1], AIR: [number, number, number] = [1.5, -.75, -1.2];
export function Flour() {
    const { track } = useRun(), poles = useMemo(() => Array.from({ length: 18 }, (_, i) => at(track, -20 + i * 40, 7.9)), [track]);
    return <>
        <Land soil={SOIL} />
        <Ridge high={30} haze="#2c3d57" rock="#18222f" snow="#5d7291" />
        <Scatter build={buildTelegraph} spots={poles} ahead={220} />
        <Forest /><Standing /><Oncoming /><Farmer /><Halts />
        <Stage from={track.long - 230}><Goal /></Stage>
        <Lorry />
        <Trail step={.62} sides={TYRES} size={TREADS} colour="#2b3648" dense={.4} count={300} back={1.9} />
        <Drift count={900} colour="#dfe8f4" size={.06} wind={AIR} dense={.75} />
        <Puffs colour="#c3cede" dark="#49535f" />
    </>;
}
