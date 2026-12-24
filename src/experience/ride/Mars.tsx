/* From Olympus Station to the mass driver, 2150: lava plain and mesas, a line of lights, a wall of dust that catches up with the rover, and a rail with a rock on it. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, Color, CylinderGeometry, DoubleSide, ShaderMaterial, SphereGeometry, type Group, type Mesh, type MeshBasicMaterial } from 'three';
import { join, piece, pipe } from '../battle/machines';
import { photographed } from '../look/photo';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { buildBollard, buildBollardLight, buildDerrick, buildDomeFrame, buildIce, buildPanel, buildRailBay, buildRover, buildRoverWheel, buildTrestle, buildTunnel, buildWaterTank } from '../world/mars/colony';
import { Model } from '../world/Model';
import { softSprite } from '../world/textures';
import { Drift, Puffs, Trail } from './Air';
import { DEVILS } from './courses';
import { place } from './drive';
import { Land, type Soil } from './Land';
import { Ridge } from './Ridge';
import { buildBrokenRock } from './rockKit';
import { useRun, type Run } from './run';
import { Movers, Scatter, Stage, type Spot } from './Scatter';
import { dice, smooth, type Track } from './track';
import { Headlamps, Vehicle, type Axle } from './Vehicle';

const SAND = new Color('#b0714e'), DUST = new Color('#c99572'), DARK = new Color('#74483a'), BANDS = ['#84452f', '#a55c3c', '#6f3b2a', '#b8734c', '#8b4c35', '#c2835a'].map(c => new Color(c));
const SOIL: Soil = {
    patch: 6, roughness: 1, print: () => photographed('sand', '#ffffff', [1, 1], { contrast: .9 }),
    paint: (out, x, z, off, slope, track) => {
        const y = track.ground(x, z), layer = (y * .36 + track.rough(x / 60, z / 60, 2) * 2 + 60) % BANDS.length, n = Math.floor(layer), patch = track.rough(x / 21, z / 21, 3);
        out.copy(SAND).lerp(DUST, smooth(patch, -.1, .4)).lerp(DARK, smooth(-patch, .12, .5) * .5);
        // where the ground is steep the layers of lava show
        const wall = new Color().copy(BANDS[n]).lerp(BANDS[(n + 1) % BANDS.length], smooth(layer - n, .3, .7));
        out.lerp(wall, smooth(slope, .05, .26) * smooth(Math.abs(off), 10, 26));
    },
    road: {
        patch: 4, roughness: 1, print: () => photographed('gravel', '#ffffff', [1, 1], { contrast: .6 }),
        paint: (out, z, across, track) => {
            const a = Math.abs(across), rut = smooth(1 - Math.min(Math.abs(a - .16), Math.abs(a - .52)) / .1, 0, 1), worn = track.rough(across * 2, z / 8, 3);
            // rolled hard and pale, with four dark ruts in it
            out.setRGB(.68 - rut * .42 + worn * .12, .43 - rut * .29 + worn * .08, .29 - rut * .2 + worn * .06);
            return (1 - smooth(a + worn * .16, .84, 1.1)) * .9;
        },
    },
};

const rocks = [3, 8, 14].map(seed => buildBrokenRock(seed, false)), boulders = [21, 34, 55].map(seed => buildBrokenRock(seed)), face = () => photographed('rock', '#ffffff', [1, 1], { contrast: 1.1 });
function sow(track: Track) {
    const random = dice(track.lay.seed + 1), stones: Spot[][] = [[], [], []], posts: Spot[] = [], panels: Spot[] = [];
    const put = (z: number, off: number, extra: Partial<Spot> = {}): Spot => { const slope = track.turn(z), k = Math.sqrt(1 + slope * slope), x = track.x(z) + off / k, at = z - off * slope / k; return { x, y: track.ground(x, at), z: at, turn: random() * 6.28, ...extra }; };
    for (let z = -80; z < track.long + 160; z += .62) {
        const off = (random() < .5 ? -1 : 1) * (track.half + .8 + random() ** 2 * 80), size = .1 + random() ** 5 * (Math.abs(off) > 13 ? 3.4 : .7);
        if (z > track.long - 20 && Math.abs(off) < 34) continue;
        stones[Math.floor(random() * 3)].push(put(z, off, { size, tint: random() < .3 ? '#d9b8a4' : '#ffffff' }));
    }
    for (let z = 6; z < track.long + 6; z += 22) for (const s of [-1, 1]) posts.push(put(z, s * (track.half + .9), { size: 1.35 }));
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) panels.push(put(20 + i * 8.4, 20 + r * 7.4, { turn: -.55 }));
    return { stones, posts, lights: posts.map(p => ({ ...p })), panels };
}

/** A crate that has burst open on the road. */
const buildCrate = () => join([
    piece(new BoxGeometry(1.5, .95, 1.1), '#d8d1c2', [0, .48, 0], [0, .2, .06]), piece(new BoxGeometry(1.54, .1, 1.14), '#c2703a', [0, .3, 0], [0, .2, .06]), piece(new BoxGeometry(1.54, .1, 1.14), '#c2703a', [0, .74, 0], [0, .2, .06]),
    piece(new BoxGeometry(1.5, .07, 1.1), '#b9b2a4', [.5, .1, 1.05], [.08, .5, 0]), ...[0, 1, 2, 3].map(i => piece(new CylinderGeometry(.14, .14, .5, 12), i % 2 ? '#4f8a96' : '#e4dfd4', [-.6 + i * .42, .14, -.95 - (i % 2) * .3], [Math.PI / 2, 0, i * .8])),
]);

function Hazards() {
    const run = useRun(), { track, course } = run;
    const print = useMemo(face, []);
    const { spots, crates } = useMemo(() => {
        const spots: Spot[][] = [[], [], []], crates: Spot[] = [];
        for (const [i, thing] of course.things.entries()) {
            const [x, z] = place(thing, 0, track), spot: Spot = { x, y: track.ground(x, z) + 0, z, turn: i * 2.1, size: thing.radius * .98 };
            if (thing.id.startsWith('rock')) spots[i % 3].push(spot); else if (thing.id.startsWith('crate')) crates.push({ ...spot, size: 1.15 });
        }
        return { spots, crates };
    }, [course, track]);
    const hauler = useMemo(() => course.things.filter(t => t.id === 'hauler'), [course]);
    /** `ahead` metres from the middle of the train: the tractor in front, the sledge with the ice behind it. */
    const pose = (ahead: number) => (_: number, p: { x: number; y: number; z: number; turn: number; pitch?: number }) => {
        const [, mid] = place(hauler[0], run.going.time, track), z = mid + ahead;
        if (Math.abs(z - run.going.z) > 260) return false;
        const slope = track.turn(z), k = Math.sqrt(1 + slope * slope);
        p.x = track.x(z) + hauler[0].off / k; p.z = z - hauler[0].off * slope / k; p.y = track.ground(p.x, p.z) + (ahead < 0 ? .1 : 0); p.turn = Math.atan(slope); p.pitch = (track.y(z + 1) - track.y(z - 1)) / 2;
        return true;
    };
    return <>
        {spots.map((spots, i) => <Scatter key={i} build={boulders[i]} spots={spots} roughness={1} map={print} />)}
        <Scatter build={buildCrate} spots={crates} roughness={.7} />
        <Movers build={haulerBody} count={1} pose={pose(2.6)} />
        <Movers build={sledge} count={1} pose={pose(-3.6)} grain="none" roughness={.25} metalness={.05} />
    </>;
}
const haulerBody = buildRover('#d98a4a'), sledge = () => buildIce().rotateY(Math.PI / 2);

/** Whirls of dust that wander beside the road. */
function Devils() {
    const run = useRun(), group = useRef<Group>(null);
    useFrame(() => group.current?.children.forEach((devil, d) => {
        const { z, off } = DEVILS[d], t = run.still ? 3 : run.clock;
        devil.visible = Math.abs(z - run.going.z) < 260;
        const at = z + Math.sin(t * .11 + d) * 26, x = run.track.x(at) + off + Math.sin(t * .17 + d * 2) * 13;
        devil.position.set(x, run.track.ground(x, at), at);
        devil.children.forEach((s, i) => { const h = i / WHIRL, a = t * 3.2 + i * 1.9, r = .5 + h * 3.4; s.position.set(Math.cos(a) * r + Math.sin(t * .8 + h * 3) * h * 4, h * 26 + 1, Math.sin(a) * r); s.scale.setScalar(2.4 + h * 7.4); });
    }));
    return <group ref={group}>{DEVILS.map(({ id }) => <group key={id}>{Array.from({ length: WHIRL }, (_, i) => <sprite key={i}><spriteMaterial map={softSprite()} color="#d59a70" transparent opacity={.3 - i * .012} depthWrite={false} /></sprite>)}</group>)}</group>;
}
const WHIRL = 15;

/** The front of the storm: a cliff of rolling dust that comes nearer until the rover is inside it. */
function Front() {
    const run = useRun(), wall = useRef<Mesh>(null);
    const [shape, paint] = useMemo(() => [new CylinderGeometry(1, 1, 1, 64, 12, true, -1.9, 2.9), new ShaderMaterial({
        transparent: true, depthWrite: false, side: DoubleSide,
        uniforms: { time: { value: 0 }, dense: { value: 1 }, pale: { value: new Color('#e0a677') }, dark: { value: new Color('#8a4f33') } },
        vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: /* glsl */`
            varying vec2 at; uniform float time, dense; uniform vec3 pale, dark;
            float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
            float cloud(vec2 p) { float s = 0., k = .5; for (int i = 0; i < 5; i++) { s += noise(p) * k; p = p * 2.07 + 3.1; k *= .5; } return s; }
            void main() {
                vec2 p = vec2(at.x * 17., at.y * 3.4 - time * .05);
                float roll = cloud(p + cloud(p * 1.7 + time * .04) * 1.3), top = .5 + cloud(vec2(at.x * 9. + time * .01, 2.)) * .5;
                float lit = smoothstep(.25, .8, roll + (at.y - .4) * .4);
                float a = smoothstep(top, top - .22 - roll * .16, at.y + (roll - .5) * .3) * smoothstep(0., .14, at.x) * smoothstep(1., .86, at.x) * dense;
                gl_FragColor = vec4(mix(dark, pale, lit), a);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    })] as const, []);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useFrame(() => {
        const { going, clock } = run, near = smooth(going.done, .02, .5), far = 430 - near * 330, high = 90 + near * 40;
        wall.current?.scale.set(far, high, far);
        wall.current?.position.set(going.x, going.y + high / 2 - 9, going.z);
        paint.uniforms.time.value = run.still ? 0 : clock;
        paint.uniforms.dense.value = .96 * (1 - smooth(going.done, .4, .56));
        if (wall.current) wall.current.visible = paint.uniforms.dense.value > .01;
    });
    return <mesh ref={wall} geometry={shape} material={paint} renderOrder={2} frustumCulled={false} />;
}

/** Inside the storm there is no sky any more, only brown light. */
function Pall() {
    const run = useRun(), dome = useRef<Mesh>(null);
    useFrame(() => {
        const thick = smooth(run.going.done, .3, .58);
        if (!dome.current) return;
        dome.current.visible = thick > .01;
        dome.current.position.set(run.going.x, 0, run.going.z);
        (dome.current.material as MeshBasicMaterial).opacity = thick * .93;
    });
    return <mesh ref={dome} geometry={moon} scale={1200} renderOrder={-6}><meshBasicMaterial color="#b9805a" transparent opacity={0} side={DoubleSide} depthWrite={false} fog={false} /></mesh>;
}

/** The station one leaves: three glass domes over the first streets. */
const DOMES = [[-6, -118, 46], [70, -96, 30], [-78, -90, 26]] as const;
const frames = DOMES.map(([, , r]) => buildDomeFrame(r, r > 40 ? 7 : 5, .16)), tunnel = buildTunnel(8);
const buildBlocks = () => { const random = dice(19); return join(Array.from({ length: 60 }, (_, i) => { const [x, z, r] = DOMES[i % 3], a = random() * 6.28, d = Math.sqrt(random()) * r * .74, h = 3 + random() * 8 * (1 - d / r); return piece(new BoxGeometry(4 + random() * 4, h, 4 + random() * 3), ['#e8dcc6', '#d9c4a6', '#c98f66', '#7f9a58'][Math.floor(random() * 4)], [x + Math.sin(a) * d, h / 2, z + Math.cos(a) * d], [0, random() * 3, 0]); })); };
function Station() {
    const { going, track } = useRun(), group = useRef<Group>(null), y = track.ground(0, -40);
    useFrame(() => { if (group.current) group.current.visible = going.z < 260; });
    return <group ref={group} position={[0, y - .4, 0]}>
        {DOMES.map(([x, z, r], i) => <group key={x} position={[x, 0, z]}><Model build={frames[i]} roughness={.5} metalness={.3} grain="none" /><mesh><sphereGeometry args={[r - .2, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#cfe6f2" transparent opacity={.17} roughness={.05} metalness={.3} depthWrite={false} side={DoubleSide} userData-grain="none" /></mesh></group>)}
        <Model build={buildBlocks} metalness={0} roughness={.85} grain="none" />
        <Model build={tunnel} position={[-1, 0, -64]} rotation={[0, 0, 0]} scale={1.5} metalness={.1} grain="none" />
    </group>;
}

// ─── The mass driver ───────────────────────────────────────────────────────
const BAYS = 26, CLIMB = .13;
const buildGlow = () => join([piece(new CylinderGeometry(1.86, 1.86, .22, 34, 1, true), '#ff9a4a', [0, 1.5, 0], [Math.PI / 2, 0, 0])]);
const buildFlood = () => join([piece(pipe(.09, 6, .07, 8), '#8c9297', [0, 3, 0]), piece(new BoxGeometry(1.1, .5, .16), '#4d5458', [0, 6, .1], [.5, 0, 0])]);
const buildFloodGlass = () => join([piece(new BoxGeometry(1, .4, .04), '#fff2d8', [0, 5.95, .2], [.5, 0, 0])]);
const trestles = [6, 10, 15].map(buildTrestle), goalRock = buildBrokenRock(77);
function crew(run: Run): Member[] {
    const { track } = run, { long } = track, out: Member[] = [];
    const put = (z: number, off: number, facing: number, clip: Member['clip'], tint: string) => { const x = track.x(long + z) + off; out.push({ kind: 'spacesuit', position: [x, track.ground(x, long + z), long + z], facing, clip, phase: z + off, tint }); };
    put(16.4, 1.4, Math.PI - .1, 'talk', '#e8a45c'); put(17.6, 3.2, Math.PI + .3, 'listen', '#e9e4da'); put(18.4, -2.2, Math.PI - .5, 'wait', '#c9d6da'); put(21, 8.4, 2.4, 'look', '#e9e4da'); put(25, 9.8, 1.2, 'talk2', '#c9d6da'); put(26, 11.4, 4.4, 'listen', '#e0b48c'); put(12, -9, 1.9, 'idle', '#e9e4da');
    return out;
}
function Goal() {
    const run = useRun(), { track, course } = run, { long } = track, x = track.x(long), people = useMemo(() => crew(run), [run]);
    const base = useMemo(() => { const railX = x + 13; return { x: railX, z: long + 6, y: track.ground(railX, long + 6) + 3.2 }; }, [track, long, x]);
    const spots = useMemo(() => {
        const at = (z: number, off: number, extra: Partial<Spot> = {}): Spot => ({ x: x + off, y: track.ground(x + off, long + z), z: long + z, ...extra });
        const bays = Array.from({ length: BAYS }, (_, i): Spot => ({ x: base.x, y: base.y + i * 9 * Math.sin(CLIMB), z: base.z + i * 9 * Math.cos(CLIMB), lean: -CLIMB }));
        const legs: Spot[][] = [[], [], []];
        for (let i = 1; i < BAYS; i += 2) { const high = bays[i].y - 2.4 - track.ground(base.x, bays[i].z), kind = high < 8 ? 0 : high < 13 ? 1 : 2; legs[kind].push({ ...bays[i], lean: 0, y: bays[i].y - 2.4 - high, tall: high / [6, 10, 15][kind] }); }
        const floods = [at(31, -15, { turn: .9 }), at(27, 5.4, { turn: Math.PI - .4 }), at(4, 8.4, { turn: .3 }), at(-26, -9.5, { turn: .4 })];
        return { bays, legs, floods, tanks: [at(20, -15), at(25, -18.5), at(30, -15)], ice: [at(9, -13, { turn: .5 }), at(36, -8, { turn: 1.3 })] };
    }, [track, long, x, base]);
    // the coils cool down once the news is here; the rock is on the rail, or already beside it
    const heat = useRef(1), rock = useRef<Group>(null), lamp = useRef<Group>(null);
    useFrame((_, dt) => {
        const { going } = run, early = going.time <= course.par;
        if (going.over && going.rest > 1.5) heat.current = Math.max(0, heat.current - Math.min(dt, .1) * .16);
        const mesh = lamp.current?.children[0];
        if (mesh && 'material' in mesh) (mesh.material as MeshBasicMaterial).opacity = heat.current * (.5 + Math.sin(run.clock * 2.2) * .12) * smooth(going.done, .7, .9);
        const lift = early && going.over ? smooth(going.rest, 2, 9) : 0;
        rock.current?.position.set(base.x - lift * 5.4, base.y + 1.5 + Math.sin(lift * Math.PI) * 2.2 - lift * (base.y + .5 - track.ground(base.x - 5.4, base.z + 4)), base.z + 4);
    });
    const light = (z: number, off: number): [number, number, number] => [x + off, track.ground(x + off, long + z) + 5.6, long + z];
    return <>
        <Scatter build={buildRailBay} spots={spots.bays} ahead={420} behind={40} roughness={.45} metalness={.3} grain="metal" />
        {spots.legs.map((legs, i) => <Scatter key={i} build={trestles[i]} spots={legs} ahead={420} behind={40} roughness={.5} metalness={.3} />)}
        <Scatter build={buildGlow} spots={spots.bays} ahead={420} behind={40} glow={2.2} shadow={false} both />
        <group ref={lamp}><mesh position={[base.x, base.y + 14, base.z + 104]} rotation={[-CLIMB, -Math.PI / 2, 0]} renderOrder={3}><planeGeometry args={[250, 46]} /><meshBasicMaterial map={softSprite()} color="#ff8a3c" transparent opacity={0} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} fog={false} /></mesh></group>
        <group ref={rock}><Model build={goalRock} scale={1.55} roughness={1} metalness={0} grain="none" /></group>
        <Scatter build={buildFlood} spots={spots.floods} metalness={.3} />
        <Scatter build={buildFloodGlass} spots={spots.floods} glow={3.4} shadow={false} />
        <Scatter build={buildWaterTank} spots={spots.tanks} roughness={.7} ahead={300} />
        <Scatter build={buildIce} spots={spots.ice} roughness={.25} ahead={300} />
        <Model build={buildDerrick} position={[x - 26, track.ground(x - 26, long + 14), long + 14]} rotation={[0, .6, 0]} metalness={.3} />
        <Crowd members={people} drive={LIVELY} />
        <pointLight position={light(14, -5)} color="#ffe2b4" intensity={130} distance={46} decay={1.5} />
        <pointLight position={light(22, 7)} color="#ffe2b4" intensity={120} distance={46} decay={1.5} />
    </>;
}
/** Slow, wide movements in a third of the weight. */
const LIVELY = (live: Live[]) => { for (const l of live) l.rate = .8; };

// ─── The rover ─────────────────────────────────────────────────────────────
const WHEELS: Axle[] = [-1.75, 0, 1.75].flatMap(z => [-1, 1].map((s): Axle => ({ x: s * 1.42, y: .52, z, steers: z > 1 ? 1 : z < -1 ? -.6 : 0 })));
const body = buildRover('#e8e0d0', false);
function Rover() {
    const run = useRun();
    useFrame(() => {
        const { going: go } = run;
        if (go.speed < 3 || go.air || go.over || run.random() > go.speed * .055) return;
        // the wheels throw the dust high, and it falls slowly
        const s = run.random() < .5 ? 1.4 : -1.4, sin = Math.sin(go.head), cos = Math.cos(go.head), deep = 1 + go.wild * .7;
        run.puff({ x: go.x - sin * 2.2 + cos * s, y: go.y + .2, z: go.z - cos * 2.2 - sin * s, vx: sin * go.speed * .4 + (run.random() - .5) * 2, vy: 1.4 + run.random() * 1.6, vz: cos * go.speed * .4 + (run.random() - .5) * 2, size: .5 * deep, grow: 2.2 * deep, life: 1.5 + run.random() * .8, dense: .2 * deep });
    });
    return <Vehicle body={body} wheel={buildRoverWheel} wheels={WHEELS} radius={.52} sway={1.8} roughness={.5}>
        {[-.62, .62].map(s => <mesh key={s} position={[s, 1.28, 2.5]}><sphereGeometry args={[.13, 12, 8]} /><meshBasicMaterial color="#fff0cc" /></mesh>)}
        {[-.7, .7].map(s => <mesh key={s} position={[s, 1.35, -2.42]}><boxGeometry args={[.28, .12, .03]} /><meshBasicMaterial color="#ff4a34" /></mesh>)}
        <Headlamps at={[0, 4.4, 1.6]} colour="#fff0d0" power={300} reach={38} open={.36} />
    </Vehicle>;
}

const TYRES = [-1.42, 1.42], TREADS: [number, number] = [.5, 1.1], GRIT: [number, number, number] = [-15, -.4, -9], VEIL: [number, number, number] = [-19, .3, -8], WIDE: [number, number, number] = [70, 22, 90];
const moon = new SphereGeometry(1, 20, 14);

export function Mars() {
    const print = useMemo(face, []);
    const { track } = useRun(), land = useMemo(() => sow(track), [track]);
    return <>
        <Land soil={SOIL} />
        <Ridge high={120} haze="#c98f66" rock="#7d4530" mesas />
        <Station />
        <Front />
        <Pall />
        {land.stones.map((spots, i) => <Scatter key={i} build={rocks[i]} spots={spots} roughness={1} map={print} ahead={140} behind={12} />)}
        <Scatter build={buildPanel} spots={land.panels} roughness={.3} metalness={.4} />
        <Scatter build={buildBollard} spots={land.posts} ahead={150} behind={10} />
        <Scatter build={buildBollardLight} spots={land.lights} ahead={260} behind={10} glow={3.4} shadow={false} />
        <Hazards />
        <Devils />
        <Stage from={track.long - 420}><Goal /></Stage>
        <Rover />
        <mesh geometry={moon} position={[-420, 330, 900]} scale={9}><meshBasicMaterial color="#e0b698" fog={false} /></mesh>
        <Trail step={.7} sides={TYRES} size={TREADS} colour="#3d1c10" dense={.42} count={320} back={1.75} />
        <Drift count={900} colour="#f0bd92" size={.05} wind={GRIT} />
        <Drift count={120} colour="#d39a70" size={5.2} wind={VEIL} box={WIDE} dense={.1} />
        <Puffs colour="#dba57c" dark="#7d4a32" />
    </>;
}
