/* The road to the Ourcq, night of 6 September 1914: a column of Paris cabs with their lamps low, infantry on the verge, carts coming the other way, gunfire below the horizon. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, type Group, type Mesh, type MeshBasicMaterial } from 'three';
import { sound } from '../audio/sound';
import { photographed } from '../look/photo';
import { Wood, type Planted } from '../look/Wood';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { SADDLE } from '../people/casting';
import { Fire } from '../world/parts';
import { AXLES, TREAD, buildCab, buildCarWheel, buildCart, buildTaxi } from '../world/greatwar/motors';
import { Houses } from '../world/Houses';
import type { House } from '../world/houseKit';
import { Model } from '../world/Model';
import { canvasTexture, softSprite } from '../world/textures';
import { Drift, Puffs, Trail } from './Air';
import { CARTS, COLUMN, MARCHERS, RETURNING } from './courses';
import { place, type Thing } from './drive';
import { Land, type Soil } from './Land';
import { buildBarrier, buildChurch, buildFallen, buildFlame, buildKit, buildLantern, buildMilestone, buildStook, buildTail, buildTelegraph } from './marneKit';
import { Ridge } from './Ridge';
import { useRun, type Run } from './run';
import { Movers, Scatter, Stage, type Pose, type Spot } from './Scatter';
import { buildGrass } from './steppeKit';
import { dice, smooth, type Track } from './track';
import { Headlamps, Vehicle, type Axle } from './Vehicle';

const STUBBLE = new Color('#94835c'), CLOVER = new Color('#5b604e'), PLOUGH = new Color('#5c4a38');
const SOIL: Soil = {
    patch: 5, roughness: .95, print: () => photographed('grass', '#ffffff', [1, 1], { contrast: .8 }),
    paint: (out, x, z, off, _slope, track) => {
        // long fields side by side, with a green verge along the road
        const strip = Math.floor(z / 74 + (off > 0 ? 3 : 0)), field = (strip * 7 + (off > 0 ? 2 : 0)) % 3, worn = track.rough(x / 6, z / 6, 2) * .12;
        out.copy([STUBBLE, CLOVER, PLOUGH][Math.abs(field)]).lerp(CLOVER, 1 - smooth(Math.abs(off), 8, 10)).multiplyScalar(.8 + worn);
    },
    road: {
        patch: 3.2, roughness: .85, print: () => photographed('gravel', '#ffffff', [1, 1], { contrast: .8 }),
        paint: (out, z, across, track) => {
            const a = Math.abs(across), rut = smooth(1 - Math.abs(a - .4) / .16, 0, 1), worn = track.rough(across * 2, z / 9, 3);
            out.setRGB(.4 + rut * .1 + worn * .08, .37 + rut * .09 + worn * .07, .32 + rut * .08 + worn * .06);
            return 1 - smooth(a + worn * .12, .88, 1.1);
        },
    },
};

function sow(track: Track) {
    const random = dice(track.lay.seed + 1), out = { grass: [] as Spot[], stooks: [] as Spot[], stones: [] as Spot[], poles: [] as Spot[] };
    const put = (z: number, off: number, extra: Partial<Spot> = {}): Spot => { const slope = track.turn(z), k = Math.sqrt(1 + slope * slope), x = track.x(z) + off / k, at = z - off * slope / k; return { x, y: track.ground(x, at), z: at, turn: random() * 6.28, ...extra }; };
    for (let z = -50; z < track.long + 90; z += .34) { const s = random() < .5 ? -1 : 1; out.grass.push(put(z, s * (track.half + .5 + random() ** 1.6 * 9), { size: .55 + random() * .7, tint: random() < .5 ? '#757a62' : '#8f8a6c' })); }
    for (let z = -40; z < track.long + 160; z += 1) for (const s of [-1, 1]) {
        const strip = Math.floor(z / 74 + (s > 0 ? 3 : 0)), field = Math.abs((strip * 7 + (s > 0 ? 2 : 0)) % 3);
        if (field === 0 && z % 9 === 0) for (let r = 0; r < 6; r++) out.stooks.push(put(z + random() * 1.5, s * (15 + r * 9 + random() * 1.4), { size: .9 + random() * .25 }));
    }
    for (let z = 60; z < track.long; z += 200) out.stones.push(put(z, -(track.half + .9), { turn: Math.atan(track.turn(z)) }));
    for (let z = -30; z < track.long - 30; z += 42) out.poles.push(put(z, 10.4, { turn: Math.atan(track.turn(z)), lean: (random() - .5) * .05 }));
    return out;
}

/** Poplars on both sides, in stretches that are only there while the cab is near. */
const STRETCH = 130;
function Avenue() {
    const { track, going } = useRun(), group = useRef<Group>(null);
    const stretches = useMemo(() => {
        const random = dice(33), out: Planted[][] = [];
        for (let z = -60; z < track.long - 40; z += 11.5) for (const s of [-1, 1]) {
            if (random() < .12 || (z > 560 && z < 760 && s > 0) || Math.abs(z - 640) < 8) continue;
            const x = track.x(z) + s * (8.8 + random() * .5), n = Math.floor((z + 60) / STRETCH);
            (out[n] ??= []).push({ at: [x, track.ground(x, z) - .1, z], tall: 12.5 + random() * 4.5, species: 'poplar', leaf: ['#3d423e', '#454a45', '#4b4e48'][Math.floor(random() * 3)], bark: '#6d6458', girth: .85 + random() * .2 });
        }
        return out;
    }, [track]);
    useFrame(() => group.current?.children.forEach((child, n) => { const from = n * STRETCH - 60; child.visible = from + STRETCH > going.z - 16 && from < going.z + 215; }));
    return <group ref={group}>{stretches.map((trees, n) => <group key={n}><Wood trees={trees} shadow={false} /></group>)}</group>;
}

const WALLS = ['#a9a08c', '#b3a994', '#9d9584', '#b8ad97'], ROOFS = ['#5d3f34', '#684639', '#4b4b50'];
/** Two dark villages: the one with the sentries and the one where the cabs unload. */
function street(track: Track, from: number, count: number, step: number, back: number): House[] {
    return Array.from({ length: count }, (_, i): House => {
        const s = i % 2 ? 1 : -1, z = from + Math.floor(i / 2) * step + (s > 0 ? 4 : 0), wide = 7 + i % 3 * 1.2, x = track.x(z) + s * back;
        return { at: [x, track.ground(x, z) - .1, z], turn: Math.atan(track.turn(z)) - s * Math.PI / 2, wide, deep: 7.4, floors: i % 4 === 1 ? 0 : 1, wall: WALLS[i % 4], plinth: '#6f675b', trim: '#9c927f', roof: ROOFS[i % 3], shutters: ['#46554b', '#4a5663', '#5c4038'][i % 3], pitched: true, seed: i + from };
    });
}

/** Cabs, their lamps and the red lights behind. */
function Column() {
    const run = useRun(), { track, course } = run;
    const broken = useMemo(() => course.things.filter(t => t.id === 'broken'), [course]);
    const cabs = useMemo(() => [...COLUMN, ...RETURNING, ...broken], [broken]);
    const poses = useMemo(() => {
        const pose = (thing: Thing, p: Pose) => {
            const { going } = run, [x, z] = place(thing, going.time, track);
            if (z > going.z + 300 || z < going.z - 30) return false;
            const back = (thing.pace ?? 0) < 0, slope = Math.atan(track.turn(z)), [u, w] = place(thing, going.time + .4, track), rolling = Math.hypot(u - x, w - z) > .4;
            p.x = x; p.z = z; p.y = track.ground(x, z);
            p.turn = rolling ? Math.atan2(u - x, w - z) : slope + (back ? Math.PI : thing.id === 'broken' ? .5 : 0);
            p.pitch = (track.y(z + 1) - track.y(z - 1)) / 2 * (back ? -1 : 1);
            p.roll = rolling ? Math.sin(run.clock * 5 + z * .3) * .008 : 0;
            return true;
        };
        const lamp = (dx: number, dy: number, dz: number) => (i: number, p: Pose) => {
            const thing = cabs[Math.floor(i / 2)];
            if (thing.id === 'broken' || !pose(thing, p)) return false;
            const s = i % 2 ? dx : -dx, sin = Math.sin(p.turn), cos = Math.cos(p.turn);
            p.x += cos * s + sin * dz; p.z += -sin * s + cos * dz; p.y += dy + (p.pitch ?? 0) * dz;
            return true;
        };
        return { body: (i: number, p: Pose) => pose(cabs[i], p), front: lamp(.5, .98, 2.12), rear: (i: number, p: Pose) => i % 2 === 1 && lamp(.6, .86, -2.38)(i, p) };
    }, [run, track, cabs]);
    // every pair of lamps leaves a pool of light on the road in front of it
    const pools = useRef<Group>(null);
    useFrame(() => pools.current?.children.forEach((pool, i) => {
        const p: Pose = { x: 0, y: 0, z: 0, turn: 0 };
        pool.visible = poses.body(i, p);
        const x = p.x + Math.sin(p.turn) * 6.4, z = p.z + Math.cos(p.turn) * 6.4;
        pool.position.set(x, track.ground(x, z) + .09, z);
        pool.rotation.set(-Math.PI / 2 - Math.atan(track.y(z + 1) - track.y(z - 1)) * .5, 0, p.turn, 'YXZ');
    }));
    return <>
        <Movers build={buildTaxi} count={cabs.length} pose={poses.body} roughness={.45} />
        <Movers build={buildFlame} count={cabs.length * 2} pose={poses.front} glow grain="none" />
        <Movers build={buildTail} count={cabs.length * 2} pose={poses.rear} glow grain="none" />
        <group ref={pools}>{cabs.slice(0, -1).map(c => <mesh key={c.id} renderOrder={3}><planeGeometry args={[4.4, 9]} /><meshBasicMaterial map={softSprite()} color="#c98f45" transparent opacity={.2} blending={AdditiveBlending} depthWrite={false} fog={false} /></mesh>)}</group>
    </>;
}

// ─── Those on foot ─────────────────────────────────────────────────────────
const RANKS = 9, BLUE = ['#5a6f98', '#53678e', '#62779f'];
const FOOT: Member[] = MARCHERS.flatMap((_, g) => Array.from({ length: RANKS * 2 }, (_, i): Member => ({ kind: 'soldier-1914', position: [0, 0, 0], clip: 'march', phase: (i % 2) * .1 + g, tint: BLUE[(i * 7 + g) % 3] })));
const FAMILY: Member[] = [{ kind: 'draught', position: [0, 0, 0], clip: 'walk', size: 1 }, { kind: 'elder-coat', position: [0, 0, 0], clip: 'walk', tint: '#4d4a45' }, { kind: 'victorian-woman-2', position: [0, 0, 0], clip: 'walk', phase: .7, tint: '#5f4a4d' }, { kind: 'girl', position: [0, 0, 0], clip: 'walk', phase: .3, size: .72 }];
/** Where each of them walks beside the cart: aside and ahead of its middle. */
const PLACES = [[0, 3.1], [1.15, 2.2], [1.25, -1.2], [1.2, -2.3]];
const WAGONS: Member[] = [...CARTS, null].flatMap((_, c) => FAMILY.map((m): Member => ({ ...m, phase: (m.phase ?? 0) + c * .4 })));

function Walkers() {
    const run = useRun(), { track, course } = run, wagon = useMemo(() => course.things.filter(t => t.id === 'wagon'), [course]), carts = useMemo(() => [...CARTS, ...wagon], [wagon]);
    const near = (z: number) => z > run.going.z - 25 && z < run.going.z + 170;
    const troops = (live: Live[]) => live.forEach((l, i) => {
        const group = MARCHERS[Math.floor(i / RANKS / 2)], n = i % (RANKS * 2), [, mid] = place(group, run.going.time, track), z = mid + (Math.floor(n / 2) - (RANKS - 1) / 2) * 2.2, off = group.off + (n % 2 - .5) * 1.1;
        l.hidden = !near(z);
        l.x = track.x(z) + off;
        l.z = z;
        l.y = track.ground(l.x, z);
        l.facing = Math.atan(track.turn(z));
    });
    const families = (live: Live[]) => live.forEach((l, i) => {
        const cart = carts[Math.floor(i / FAMILY.length)], [aside, ahead] = PLACES[i % FAMILY.length], way = Math.sign(cart.pace ?? 1), [x, z] = place(cart, run.going.time, track), turn = Math.atan(track.turn(z)) + (way < 0 ? Math.PI : 0);
        l.hidden = !near(z) || (way > 0 && i % FAMILY.length > 1);
        l.x = x + Math.cos(turn) * -aside + Math.sin(turn) * ahead;
        l.z = z + Math.sin(turn) * aside + Math.cos(turn) * ahead;
        l.y = track.ground(l.x, l.z);
        l.facing = turn;
    });
    const pose = (list: Thing[]) => (i: number, p: Pose) => {
        const [x, z] = place(list[i], run.going.time, track);
        if (!near(z)) return false;
        const way = Math.sign(list[i].pace ?? 1);
        p.x = x; p.z = z; p.y = track.ground(x, z); p.turn = Math.atan(track.turn(z)) + (way < 0 ? Math.PI : 0); p.pitch = (track.y(z + 1) - track.y(z - 1)) / 2 * way; p.roll = Math.sin(run.clock * 2.6 + i) * .012;
        return true;
    };
    return <>
        <Crowd members={FOOT} drive={troops} detail={14} />
        <Crowd members={WAGONS} drive={families} detail={14} />
        <Movers build={household} count={CARTS.length} pose={pose(CARTS)} grain="none" roughness={.9} metalness={0} />
        <Movers build={sacks} count={wagon.length} pose={pose(wagon)} grain="none" roughness={.9} metalness={0} />
    </>;
}
const household = () => buildCart(0), sacks = () => buildCart(1);

const glare = () => canvasTexture('ride-glare', 128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${(Math.cos(i / 10 * Math.PI) * .5 + .5) ** 2.4})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
});

/** Guns beyond the horizon: the clouds light up, the sound comes later. */
const GUNS = [[-150, 11], [-60, 7], [40, 13], [130, 8], [230, 10]] as const;
function Gunfire() {
    const run = useRun(), group = useRef<Group>(null), due = useRef<number[]>([]);
    useFrame(() => {
        const g = group.current;
        if (!g) return;
        g.position.set(run.track.x(run.going.z) * .5, 0, run.going.z + 470);
        g.children.forEach((flash, i) => {
            const beat = run.clock * (.42 + i * .07) + i * 3.7, n = Math.floor(beat), t = beat - n, fires = Math.abs(Math.sin(n * 12.9 + i * 78.2)) > .52;
            const light = fires ? Math.max(0, 1 - t * 9) + Math.max(0, 1 - Math.abs(t - .16) * 14) * .7 : 0;
            ((flash as Mesh).material as MeshBasicMaterial).opacity = (run.still ? Math.min(light, .3) : light) * (.26 + run.going.done * .24);
            if (fires && t < .05 && due.current[i] !== n) { due.current[i] = n; if (i % 2 === 0) sound.drum(.18 + run.going.done * .3); }
        });
    });
    return <group ref={group}>{GUNS.map(([x, y], i) => <mesh key={x} position={[x, y, 0]} rotation-y={Math.PI} renderOrder={-4}><planeGeometry args={[300 - i * 14, 190]} /><meshBasicMaterial map={glare()} color={i % 2 ? '#ffb469' : '#ffd9a0'} transparent opacity={0} blending={AdditiveBlending} depthWrite={false} fog={false} /></mesh>)}</group>;
}

// ─── The end of the drive ──────────────────────────────────────────────────
function crew(run: Run) {
    const { track } = run, { long } = track, always: Member[] = [], early: Member[] = [], late: Member[] = [];
    const put = (list: Member[], kind: string, z: number, off: number, facing: number, clip: Member['clip'], tint?: string) => { const x = track.x(long + z) + off; list.push({ kind, position: [x, track.ground(x, long + z), long + z], facing, clip, phase: z * 1.3 + off, tint }); };
    put(always, 'officer-1914', 14.6, 1.7, Math.PI - .25, 'urge', '#4d5f86'); put(always, 'soldier-1914', 15.6, 3.1, Math.PI + .3, 'wait', BLUE[1]);
    put(always, 'coat-man', 20, 3.2, 2.4, 'talk', '#51483c'); put(always, 'coat-man', 21.2, 4.3, 5.4, 'listen', '#474d52'); put(always, 'elder-coat', 4, -7.2, 1.2, 'look', '#4c4741'); put(always, 'headscarf-woman', 5, -7.6, 1.5, 'wait', '#5b4a4c');
    // in good time a platoon stands ready; too late there are only the men who have come back
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) put(early, 'soldier-1914', 11 + i * .95, 5.6 + r * 1.4, -Math.PI / 2, r ? 'wait' : 'idle', BLUE[(i + r) % 3]);
    for (const [z, off, clip] of [[11, 5.8, 'kneel'], [12.6, 6.2, 'crouch'], [14.2, 5.9, 'kneel'], [17.6, 6.4, 'crouch'], [9.4, 6.6, 'wait'], [19, 6.2, 'look']] as const) put(late, 'soldier-1914', z, off, -Math.PI / 2, clip, '#66718a');
    return { always, early, late };
}
const BARRIER_LIGHTS = [[706, -2.6], [728, 2.6]] as const;
function Goal() {
    const run = useRun(), { track, course } = run, { long } = track;
    const { always, early, late } = useMemo(() => crew(run), [run]);
    const near = useMemo(() => street(track, 676, 10, 13, 13.4), [track]), far = useMemo(() => street(track, long - 34, 14, 12.4, 12.6).filter((_, i) => i !== 7 && i !== 9), [track, long]);
    const spots = useMemo(() => {
        const at = (z: number, off: number, extra: Partial<Spot> = {}): Spot => { const x = track.x(z) + off; return { x, y: track.ground(x, z), z, turn: Math.atan(track.turn(z)), ...extra }; };
        const lanterns = [at(long + 7, 3.6), at(long + 13, 5.4), at(long + 24, 5), at(long + 5, -6.2), at(708, -4.7), at(726, 4.7)];
        return { barriers: BARRIER_LIGHTS.map(([z, off]) => at(z, off)), fallen: [at(640, -3.4)], lanterns, flames: [...lanterns.map(l => ({ ...l, y: l.y + 1.69, z: l.z + .12, size: 1.1 })), ...BARRIER_LIGHTS.map(([z, off]) => { const b = at(z, off); return { ...b, x: b.x + 1.35, y: b.y + 1.12, z: b.z + .12 }; })] };
    }, [track, long]);
    const sentries = useMemo(() => ([[709, -4.2, Math.PI + .3, 'urge'], [712, -5, Math.PI, 'wait'], [729, 4.3, Math.PI - .3, 'wait']] as const).map(([z, off, facing, clip], i): Member => { const x = track.x(z) + off; return { kind: 'soldier-1914', position: [x, track.ground(x, z), z], facing: facing + Math.atan(track.turn(z)), clip, phase: i * 2, tint: BLUE[i] }; }), [track]);
    const x = track.x(long), light = (z: number, off: number) => [x + off, track.ground(x + off, long + z) + 2.4, long + z] as [number, number, number];
    const show = (list: 'early' | 'late') => (live: Live[]) => { const ok = (run.going.time <= course.par) === (list === 'early') && run.going.z > long - 170; for (const l of live) l.hidden = !ok; };
    return <>
        <Houses list={near} lit={.3} />
        <Houses list={far} lit={.5} />
        <Model build={buildChurch} position={[x + 19, track.ground(x + 19, long + 40), long + 40]} rotation={[0, Math.PI + .62, 0]} roughness={.92} metalness={0} grain="none" />
        <Scatter build={buildBarrier} spots={spots.barriers} />
        <Scatter build={buildFallen} spots={spots.fallen} />
        <Scatter build={buildLantern} spots={spots.lanterns} />
        <Scatter build={buildFlame} spots={spots.flames} glow={3} shadow={false} />
        <Crowd members={sentries} />
        <Crowd members={always} />
        <Crowd members={early} drive={show('early')} />
        <Crowd members={late} drive={show('late')} />
        <pointLight position={light(8, 3.4)} color="#ffb868" intensity={46} distance={34} decay={1.5} />
        <pointLight position={light(4.6, -5.6)} color="#ffb868" intensity={44} distance={34} decay={1.5} />
    </>;
}

// ─── The cab ───────────────────────────────────────────────────────────────
const WHEELS: Axle[] = AXLES.flatMap(z => [-1, 1].map((s): Axle => ({ x: s * TREAD, y: .52, z, steers: z > 0 ? 1 : 0 })));
const CREW: Member[] = [{ kind: 'cap-man', position: [.3, .76, .12], clip: 'sit', tint: '#4b4136', phase: 1 }, { kind: 'soldier-1914', position: [-.32, .76, .1], clip: 'sit', tint: BLUE[0], phase: 4 }];
function Cab() {
    const run = useRun();
    useFrame(() => {
        const { going: go } = run;
        // dust from the back wheels and a little smoke from the pipe
        if (go.speed > 3 && run.random() < go.speed * .045) { const s = run.random() < .5 ? .8 : -.8, sin = Math.sin(go.head), cos = Math.cos(go.head); run.puff({ x: go.x - sin * 2 + cos * s, y: go.y + .12, z: go.z - cos * 2 - sin * s, vx: sin * go.speed * .3, vy: .5, vz: cos * go.speed * .3, size: .4, grow: 1.3 + go.wild, life: 1.1, dense: .1 + go.wild * .12 }); }
    });
    return <Vehicle body={buildCab} wheel={buildCarWheel} wheels={WHEELS} radius={.52} roughness={.42}>
        <Model build={buildKit} metalness={0} roughness={.9} grain="none" />
        <Crowd members={CREW} detail={40} />
        {[-.5, .5].map(s => <mesh key={s} position={[s, .98, 2.12]}><sphereGeometry args={[.085, 10, 8]} /><meshBasicMaterial color="#ffdca0" /></mesh>)}
        <mesh position={[.6, .86, -2.38]}><sphereGeometry args={[.05, 8, 6]} /><meshBasicMaterial color="#ff4a30" /></mesh>
        <Headlamps at={[0, 3.4, 1.4]} colour="#ffca84" power={620} reach={32} open={.4} />
        <Beams />
    </Vehicle>;
}

/** Dust hangs over the road, so that the lamps of the cab cut two warm shafts out of the dark. */
const shaft = () => canvasTexture('ride-shaft', 128, (ctx, s) => {
    const image = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const along = y / s, across = Math.abs(x / s * 2 - 1), k = (y * s + x) * 4; image.data[k] = image.data[k + 1] = image.data[k + 2] = 255; image.data[k + 3] = 255 * (1 - smooth(across, .1, 1)) * along ** 1.7 * (1 - smooth(along, .96, 1) * .4); }
    ctx.putImageData(image, 0, 0);
});
/** A flat fan from the lamp at z 0 to `long` metres ahead, seen from above and from the side. */
function fan(long: number, open: number) {
    const at: number[] = [], uv: number[] = [];
    for (const [ux, uy] of [[1, 0], [0, 1], [.7, .7], [.7, -.7]]) for (const [z, s, v] of [[0, -1, 1], [0, 1, 1], [long, -1, 0], [long, -1, 0], [0, 1, 1], [long, 1, 0]]) { const w = .07 + (z ? open : 0); at.push(ux * s * w, uy * s * w - (z ? .5 : 0), z); uv.push(s * .5 + .5, v); }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    return g;
}
/** Two soldiers against the lamp inside, seen through the little window at the back. */
const inside = () => canvasTexture('ride-window', 128, (ctx, s) => {
    const g = ctx.createRadialGradient(s * .5, s * .3, 4, s * .5, s * .4, s * .75);
    g.addColorStop(0, '#ffd595'); g.addColorStop(1, '#a5622a'); ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#2b1c16';
    for (const x of [.29, .72]) { ctx.beginPath(); ctx.ellipse(s * x, s * .98, s * .2, s * .3, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(s * x, s * .62, s * .095, s * .17, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#4a1f1a'; ctx.fillRect(s * (x - .1), s * .34, s * .2, s * .17); ctx.fillStyle = '#2b1c16'; ctx.fillRect(s * (x - .1), s * .47, s * .2, s * .05); }
});
/** Where the light of our own lamps lies on the gravel: how far ahead, how wide, how long, how bright. */
const POOLS = [[6.4, 5.4, 8, .5], [12.5, 10.5, 14, .55], [22, 14, 20, .36]] as const;
export function Beams({ cab = true }: { cab?: boolean }) {
    const shape = useMemo(() => fan(17, 2.3), []);
    useEffect(() => () => shape.dispose(), [shape]);
    const run = useRun(), pools = useRef<Group>(null);
    useFrame(() => pools.current?.children.forEach((pool, i) => {
        // the lamps look the way the front wheels do; the light follows the ground, not the springs of the cab
        const { going: go, track } = run, [ahead] = POOLS[i], turn = go.steer * .16, x = Math.sin(turn) * ahead, z = Math.cos(turn) * ahead, wx = go.x + Math.cos(go.head) * x + Math.sin(go.head) * z, wz = go.z - Math.sin(go.head) * x + Math.cos(go.head) * z;
        pool.position.set(x, track.ground(wx, wz) - go.y - Math.sin(go.pitch) * z + .1 + i * .02, z);
        pool.rotation.set(-Math.PI / 2 - Math.atan((track.y(wz + 2) - track.y(wz - 2)) / 4) + go.pitch, 0, turn, 'YXZ');
    }));
    return <>
        <group ref={pools}>{POOLS.map(([ahead, wide, long, dense]) => <mesh key={ahead} renderOrder={3}><planeGeometry args={[wide, long]} /><meshBasicMaterial map={softSprite()} color="#f0a34e" transparent opacity={dense} blending={AdditiveBlending} depthWrite={false} fog={false} /></mesh>)}</group>
        {cab && <mesh position={[0, 1.73, -2.352]} rotation={[0, Math.PI, 0]}><planeGeometry args={[.58, .28]} /><meshBasicMaterial map={inside()} /></mesh>}
        {cab && [-.86, .86].map(x => <mesh key={x} position={[x, 1.72, -.42]}><boxGeometry args={[.1, .14, .145]} /><meshBasicMaterial color="#ffc56e" /></mesh>)}
        {[-.5, .5].map(s => <mesh key={s} geometry={shape} position={[s, .98, 2.16]} rotation={[0, s * .1, 0]} renderOrder={4}><meshBasicMaterial map={shaft()} color="#ffc37a" transparent opacity={.3} blending={AdditiveBlending} side={DoubleSide} depthWrite={false} fog={false} /></mesh>)}
        {[-.5, .5].map(s => <sprite key={s} position={[s, .98, 2.2]} scale={.8}><spriteMaterial map={softSprite()} color="#ffc37a" transparent opacity={.5} blending={AdditiveBlending} depthWrite={false} /></sprite>)}
    </>;
}

// ─── Halts beside the road ─────────────────────────────────────────────────
/** Men who have marched all day sit round small fires; the light shows their faces. */
const HALTS = [[92, -9.6], [262, 10.4], [486, -10.2]] as const;
function Halts() {
    const { track } = useRun();
    const halts = useMemo(() => HALTS.map(([z, off], h) => {
        const x = track.x(z) + off, y = track.ground(x, z), men = Array.from({ length: 7 }, (_, i): Member => { const a = i / 7 * 6.28 + h, r = i % 3 === 2 ? 2.3 : 1.55, mx = x + Math.cos(a) * r, mz = z + Math.sin(a) * r; return { kind: i === 5 ? 'officer-1914' : 'soldier-1914', position: [mx, track.ground(mx, mz), mz], facing: Math.atan2(x - mx, z - mz), clip: (['crouch', 'kneel', 'wait', 'crouch', 'talk', 'listen', 'crouch'] as const)[i], phase: i * 1.7 + h, tint: BLUE[i % 3] }; });
        return { x, y, z, men };
    }), [track]);
    return <>{halts.map(({ x, y, z, men }) => <Stage key={z} from={z - 190} to={z + 24}>
        <Fire position={[x, y, z]} scale={.34} />
        <Crowd members={men} detail={24} />
        <pointLight position={[x, y + 1.3, z]} color="#ff9f4e" intensity={34} distance={16} decay={1.4} />
    </Stage>)}</>;
}

/** Cavalry goes up on the other verge at a trot. */
const SQUAD = 7, HORSEMEN: Member[] = [...Array.from({ length: SQUAD }, (_, i): Member => ({ kind: i % 2 ? 'horse-dark' : 'horse', position: [0, 0, 0], clip: 'trot', phase: i * .27, size: 1.02 })), ...Array.from({ length: SQUAD }, (_, i): Member => ({ kind: 'soldier-1914', position: [0, 0, 0], clip: 'ride', phase: i * .5, tint: BLUE[i % 3] }))];
function Horsemen() {
    const run = useRun();
    return <Crowd members={HORSEMEN} detail={20} drive={live => live.forEach((l, n) => {
        const i = n % SQUAD, rides = n >= SQUAD, z = 344 + run.going.time * 3.6 + i * 4.1, beat = Math.sin((run.clock + i * .27) * 8);
        l.hidden = z < run.going.z - 24 || z > run.going.z + 170 || z > 640;
        l.x = run.track.x(z) + 5.4 + (i % 2) * .7; l.z = z; l.y = run.track.ground(l.x, z) + (rides ? SADDLE.horse * 1.02 + beat * .03 : 0); l.facing = Math.atan(run.track.turn(z));
    })} />;
}

const TYRES = [-.84, .84], TREADS: [number, number] = [.2, 1], AIR: [number, number, number] = [.4, -.05, .2];

export function Marne() {
    const { track } = useRun(), land = useMemo(() => sow(track), [track]);
    return <>
        <Land soil={SOIL} />
        <Ridge high={34} haze="#2a3850" rock="#16202e" />
        <Gunfire />
        <Scatter build={buildGrass} spots={land.grass} sways={8} both ahead={62} behind={8} shadow={false} />
        <Scatter build={buildStook} spots={land.stooks} ahead={150} />
        <Scatter build={buildMilestone} spots={land.stones} />
        <Scatter build={buildTelegraph} spots={land.poles} ahead={240} />
        <Avenue />
        <Column />
        <Walkers />
        <Halts />
        <Horsemen />
        <Stage from={track.long - 300}><Goal /></Stage>
        <Cab />
        <Trail step={.62} sides={TYRES} size={TREADS} colour="#15130f" dense={.3} count={300} back={1.7} />
        <Drift count={240} colour="#8fa0bd" size={.022} wind={AIR} dense={.4} />
        <Puffs colour="#9a917f" dark="#3b3a3c" />
    </>;
}
