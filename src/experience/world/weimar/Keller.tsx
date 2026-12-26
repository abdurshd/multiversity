/* The Bürgerbräukeller, autumn 1939: the hall after midnight, when only a carpenter and a watchman are in it; the same hall on the
   evening of 8 November; and what the blast left of it. No signs of the party are shown. Laid out in metres, the stand at -z. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Group, Object3D, type PointLight, type SpotLight, type Sprite } from 'three';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { walker } from '../../walk/walkState';
import { Explosion } from '../Explosion';
import { planks } from '../floors';
import type { Placement } from '../greatwar/scenery';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { b, InstancedBoxes, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { buildCase } from '../../walk/things';
import { buildChair, buildClocks, buildGlobes, buildLantern, buildOpened, buildPillar, buildRail, buildRing, buildStand, buildStein, buildTrestle, buildUpturned, CLOCK } from './beerhall';

const M = 4.5, WIDE = 12, HIGH = 7.6, BACK = -13, FRONT = 17, EDGE = -8.6, FLOOR = 4.3;

type Hour = 'night' | 'evening' | 'ruin';
function useHour(): { hour: Hour; id: string; line: number; early: boolean } {
    const { id, line, ending } = useStage(), early = id === 'elser-nine' || ending === 'carpenter';
    const hour = ending ? 'ruin' : id === 'elser-blast' || id === 'elser-nine' || id === 'elser-gone' ? 'evening' : 'night';
    return { hour, id, line, early };
}

// ─── The hall ──────────────────────────────────────────────────────────────

const WINDOWS = [-5.5, -.5, 4.5, 9.5, 14.5];
function shell(ruin: boolean): Placement[] {
    const out: Placement[] = [], wall = '#c9b48c', low = '#5a3a22', trim = '#3d2616', beam = '#4a3020';
    out.push(b(0, HIGH / 2, BACK - .2, WIDE * 2 + .8, HIGH, .4, wall), b(0, 1.1, BACK + .06, WIDE * 2, 2.2, .1, low), b(0, 2.24, BACK + .1, WIDE * 2, .09, .2, trim));
    out.push(b(WIDE + .2, HIGH / 2, 2, .4, HIGH, 30.4, wall));
    // the window wall, in pieces round its five tall windows
    const cuts = [BACK, ...WINDOWS.flatMap(z => [z - .85, z + .85]), FRONT];
    for (let i = 0; i < cuts.length; i += 2) out.push(b(-WIDE - .2, HIGH / 2, (cuts[i] + cuts[i + 1]) / 2, .4, HIGH, cuts[i + 1] - cuts[i], wall));
    for (const z of WINDOWS) {
        out.push(b(-WIDE - .2, 1.25, z, .4, 2.5, 1.7, wall), b(-WIDE - .2, 6.95, z, .4, 1.3, 1.7, wall), b(-WIDE + .05, 2.52, z, .34, .09, 1.95, trim));
        for (const s of [-1, 0, 1]) out.push(b(-WIDE - .16, 4.4, z + s * .82, .1, 3.8, .09, trim)); for (let k = 0; k < 5; k++) out.push(b(-WIDE - .16, 2.6 + k * .92, z, .08, .06, 1.7, trim));
    }
    for (const s of [-1, 1]) {
        out.push(b(s * (WIDE - .05), 1.1, 2, .1, 2.2, 30, low), b(s * (WIDE - .1), 2.24, 2, .2, .09, 30, trim), b(s * (WIDE - .1), .12, 2, .2, .24, 30, trim));
        for (let i = 0; i < 20; i++) out.push(b(s * (WIDE - .1), 1.12, BACK + .8 + i * 1.52, .06, 1.6, .1, trim));
        for (let i = 0; i < 6; i++) out.push(b(s * (WIDE - .35), HIGH - .7, BACK + 2.4 + i * 5, .5, 1.4, .3, beam, [0, 0, s * .5]));
    }
    for (let i = 0; i < 16; i++) out.push(b(-WIDE + .8 + i * 1.52, 1.12, BACK + .14, .1, 1.6, .06, trim));
    // the ceiling: boards between heavy beams. After the blast its far half is gone
    const from = ruin ? -1.5 : BACK;
    out.push(b(0, HIGH + .1, (from + FRONT) / 2, WIDE * 2, .2, FRONT - from, '#7c6141'));
    for (let i = 0; i < 6; i++) { const z = BACK + 2.4 + i * 5; if (z > from) out.push(b(0, HIGH - .22, z, WIDE * 2, .44, .36, beam)); }
    for (let i = 0; i < 7; i++) out.push(b(-9 + i * 3, HIGH - .06, (from + FRONT) / 2, .2, .2, FRONT - from, beam));
    if (!ruin) {
        out.push(b(0, FLOOR + .1, (BACK + EDGE) / 2, WIDE * 2, .24, EDGE - BACK + .5, '#5e4027'), b(0, FLOOR - .04, EDGE + .1, WIDE * 2, .42, .34, '#6a4427'), b(0, FLOOR - .28, EDGE + .1, WIDE * 2, .06, .42, trim));
        // doors under the gallery and the boxes piled up in the store above
        for (const x of [-7, 7]) out.push(b(x, 1.15, BACK + .16, 1.5, 2.3, .1, '#4a2f1b'), b(x, 2.34, BACK + .2, 1.8, .14, .16, trim), b(x + .5, 1.1, BACK + .24, .05, .16, .05, '#b08d4a'));
        for (let i = 0; i < 9; i++) out.push(b(-10.6 + i % 5 * .9, FLOOR + .5 + Math.floor(i / 5) * .56, BACK + 1.1 + i % 3 * .3, .74, .54, .6, ['#a88a5c', '#8f7248', '#b59a6a'][i % 3], [0, i * .37, 0]));
    }
    return out;
}
/** Bricks, boards and laths of the fallen ceiling. */
function wreck(): Placement[] {
    const out: Placement[] = [], r = mulberry32(1939);
    for (let i = 0; i < 620; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1, x = Math.cos(a) * d * 7.5, z = -8.4 + Math.sin(a) * d * 4.4, hill = 1.9 * Math.max(0, 1 - Math.hypot(x / 7, (z + 8.8) / 4.2)), kind = r();
        if (kind < .5) out.push(b(x, r() * hill + .06, z, .24, .11, .12, ['#8d8377', '#a59c8c', '#7b4836', '#6b5f52'][i % 4], [r() * 3, r() * 3, r() * 3]));
        else if (kind < .8) out.push(b(x, r() * hill + .08, z, .5 + r() * .7, .07, .4 + r() * .4, ['#b9ad98', '#a3947c', '#8d7f6a'][i % 3], [r() * .9 - .45, r() * 3, r() * .9 - .45]));
        else out.push(b(x, r() * hill + .25, z, .1, .06 + r() * .05, 1.4 + r() * 1.9, ['#4a3020', '#5e4027', '#6a4c30'][i % 3], [r() * 1.3 - .65, r() * 3, r() * .5]));
    }
    // three beams that came down at one end
    out.push(b(-3.6, 2, -7.2, .36, .42, 9, '#3d2616', [.42, .5, .1]), b(3.4, 1.7, -7.8, .36, .42, 8, '#4a3020', [.36, -.62, -.1]), b(.9, 2.6, -9.6, .3, .36, 7.4, '#3d2616', [.62, .12, .2]), b(-6.2, 3.4, -10.9, 6.4, .24, 3.2, '#5e4027', [.3, .1, -.42]), b(7, 3.1, -11, 6, .24, 3, '#5e4027', [.34, -.1, .5]));
    return out;
}

const ROWS = [-3.6, -.4, 2.8, 6, 9.2, 12.4];
const TABLES: Spot[] = ROWS.flatMap(z => [-6.6, 6.6].flatMap(x => [-1.75, 1.75].map(d => ({ at: [x + d, 0, z] as Vec3 }))));
const NEAR = TABLES.filter(({ at }) => at[2] > -1);
const UP: Spot[] = TABLES.flatMap(({ at: [x, , z] }, i) => [-1.2, -.4, .4, 1.2].map((d, k) => ({ at: [x + d, .775, z + (k % 2 ? .06 : -.06)] as Vec3, turn: (i + k) % 2 * Math.PI + (k * .13 - .2) })));
const seats = (tables: Spot[]): Spot[] => tables.flatMap(({ at: [x, , z] }, i) => [-1.15, -.38, .38, 1.15].flatMap((d, k) => [-1, 1].map(s => ({ at: [x + d + (i * k % 3 - 1) * .05, 0, z + s * (.66 + (i + k) % 3 * .09)] as Vec3, turn: s > 0 ? Math.PI + (k - 1.5) * .14 : (k - 1.5) * .14 }))));
const DOWN = seats(TABLES), LEFT_OVER = seats(NEAR);
const STEINS: Spot[] = TABLES.flatMap(({ at: [x, , z] }, i) => Array.from({ length: 6 }, (_, k) => ({ at: [x - 1.35 + k * .52 + (i * k % 4) * .04, .778, z + (k % 2 ? .22 : -.2)] as Vec3, turn: i + k * 1.7 })));
const RAILS: Spot[] = Array.from({ length: 16 }, (_, i) => ({ at: [-11.25 + i * 1.5, FLOOR + .22, EDGE + .1] }));
const PILLARS: Spot[] = [-9, -4.5, 4.5, 9].map(x => ({ at: [x, 0, EDGE] })), MIDDLE: Spot[] = [{ at: [0, 0, EDGE] }];
const RINGS: Spot[] = [-1, 5.4, 11.8].flatMap(z => [-6, 6].map(x => ({ at: [x, 5.5, z] as Vec3 }))), HUNG = RINGS.filter(({ at }) => at[2] > 0);

// ─── Light that people carry ───────────────────────────────────────────────

/** The carpenter's torch, with a blue handkerchief over it. */
function Torch({ walking }: { walking: boolean }) {
    const lamp = useRef<SpotLight>(null), glow = useRef<PointLight>(null), aim = useMemo(() => new Object3D(), []), covered = useDone('elser-torch');
    useFrame((_, dt) => {
        if (!lamp.current || !glow.current) return;
        const { x, z } = walking && walker.active ? walker.position : { x: -1.4 * M, z: -6.6 * M }, face = walking && walker.active ? walker.heading : Math.PI - .5;
        const k = 1 - Math.exp(-dt * 6), dx = Math.sin(face), dz = Math.cos(face);
        lamp.current.position.set(x + dx * 2, 5.6, z + dz * 2);
        aim.position.x += (x + dx * 22 - aim.position.x) * k; aim.position.z += (z + dz * 22 - aim.position.z) * k; aim.position.y = 1.5;
        glow.current.position.set(x + dx * 3.4, 5, z + dz * 3.4);
        // at work the torch leans beside the pillar: behind his back it burned a white spot into his coat
        if (!(walking && walker.active)) { lamp.current.position.set(-6.4, 5.4, -33.8); glow.current.position.set(-2.6, 6.4, -31); }
    });
    const tone = covered ? '#86a8ff' : '#ffe6b8';
    return <><primitive object={aim} /><spotLight ref={lamp} target={aim} color={tone} intensity={covered ? 900 : 1500} distance={95} angle={.5} penumbra={.7} decay={1.35} /><pointLight ref={glow} color={tone} intensity={covered ? 70 : 96} distance={26} decay={1.5} /></>;
}

/** The watchman on his round along the wall, with a lantern. In the choice he has come into the hall. */
function Watchman({ round }: { round: boolean }) {
    const man = useRef<Group>(null), light = useRef<PointLight>(null);
    useFrame(({ clock }) => {
        if (!man.current || !round) return;
        const long = 17, t = clock.elapsedTime * .8 % (long * 2), out = t < long;
        man.current.position.set(10.2, 0, 14 - (out ? t : long * 2 - t)); man.current.rotation.y = out ? Math.PI : 0;
        if (light.current) light.current.intensity = 95 + Math.sin(clock.elapsedTime * 9) * 6;
    });
    return <group ref={man} position={round ? [10.2, 0, 10] : [5.2, 0, 1]} rotation-y={round ? Math.PI : Math.PI + .72}>
        <Notable model="pensioner" at={[0, 0, 0]} clip={round ? 'stroll' : 'look'} watch={!round} />
        <group position={[.36, .72, .16]}><Model build={buildLantern} roughness={.5} metalness={.5} grain="none" /><mesh position-y={.1}><sphereGeometry args={[.045, 12, 9]} /><meshBasicMaterial color="#ffd48a" toneMapped={false} /></mesh></group>
        <pointLight ref={light} position={[.5, .9, .5]} color="#ffb765" intensity={95} distance={46} decay={1.45} />
    </group>;
}

/** Dust: a few motes in the moonlight at night, clouds of it after the blast. */
function Dust({ thick }: { thick: boolean }) {
    const puffs = useRef<Group>(null), n = thick ? 26 : 10;
    useFrame(({ clock }) => puffs.current?.children.forEach((s, i) => {
        const t = clock.elapsedTime * (thick ? .09 : .04) + i * 1.7;
        if (thick) s.position.set(Math.sin(t) * 1.6 + (i % 7 - 3) * 2.6, 1 + i % 4 * 1.3 + Math.sin(t * 1.4) * .4, -10 + Math.floor(i / 7) * 3.1 + Math.cos(t));
        else s.position.set(-9 + Math.sin(t) * 1.2 + i % 2 * 3, 2.4 + Math.sin(t * 1.3 + i), -4 + i * 2 + Math.cos(t));
        (s as Sprite).material.opacity = thick ? .2 + .07 * Math.sin(t * 2) : .045;
    }));
    return <group ref={puffs}>{Array.from({ length: n }, (_, i) => <sprite key={`${thick}${i}`} scale={thick ? [6.5, 4, 1] : [4, 2, 1]}><spriteMaterial map={softSprite()} color={thick ? '#b9ab94' : '#a8bbdc'} transparent depthWrite={false} opacity={0} /></sprite>)}</group>;
}

// ─── People of the evening ─────────────────────────────────────────────────

const STAFF: Member[] = [
    { kind: 'blouse-woman', position: [-1.5, 0, -4.9], facing: 2.5, clip: 'nod', phase: 2, tint: '#2a2724' }, { kind: 'blouse-woman', position: [3.6, 0, -1.6], facing: -2, clip: 'breathe', phase: 4, tint: '#3a322c' },
    { kind: 'suit-man', position: [7.6, 0, -6.6], facing: -1.7, clip: 'talk2', phase: 1, tint: '#6a665e' }, { kind: 'suit-man-b', position: [6.5, 0, -6.9], facing: 1.4, clip: 'listen', phase: 3, tint: '#57544e' },
    { kind: 'cap-man', position: [-6, 0, 1.3], facing: 2.4, clip: 'talk', phase: 5, tint: '#7b7365' }, { kind: 'coat-man', position: [-5, 0, 1.2], facing: -2.2, clip: 'nod', phase: 2, tint: '#5c5a55' },
    { kind: 'coat-man', position: [2.6, 0, 8.2], facing: .2, clip: 'walk', phase: 0, tint: '#4d4a45' }, { kind: 'cap-man', position: [1.5, 0, 10], facing: .1, clip: 'wait', phase: 6, tint: '#5e584d' },
];
const HELPERS: Member[] = [
    { kind: 'cap-worker', position: [-3.6, 0, -2.6], facing: 2.8, clip: 'crouch', phase: 1 }, { kind: 'coat-man', position: [2.9, 0, -2.2], facing: 3.4, clip: 'look', phase: 4, tint: '#5c5a55' }, { kind: 'cap-man', position: [4.1, 0, -2.8], facing: 3.8, clip: 'wait', phase: 2, tint: '#6b6457' }, { kind: 'coat-woman', position: [-6.2, 0, .2], facing: 2.5, clip: 'breathe', phase: 3, tint: '#8a8478' },
];

/** After the blast nobody is on his feet at first; then men come running in from the street. */
function Helpers({ late }: { late: boolean }) {
    const born = useRef<number | null>(null);
    const drive = (live: Live[], time: number) => {
        const group = shown.current;
        let seen = true;
        for (let o: Object3D | null = group; o; o = o.parent) seen &&= o.visible;
        if (!seen) { born.current = null; return; }
        born.current ??= time;
        live.forEach((l, i) => {
            const m = HELPERS[i], [x, , z] = m.position, far = 11 + i % 3 * 2, t = (time - born.current! - 2.6 - i * .35) * 4.2, left = Math.max(0, far - t), side = x < 0 ? -.35 : .35;
            l.hidden = t < 0;
            l.x = x + left * side; l.z = z + left * .92;
            const clip: ClipName = left > 0 ? 'run' : m.clip ?? 'idle';
            if (l.clip !== clip) { l.clip = clip; l.since = time - i; }
            l.facing = left > 0 ? Math.atan2(-side, -.92) : m.facing ?? 0;
        });
    };
    const shown = useRef<Group>(null);
    return <group ref={shown}><Crowd key={late ? 'late' : 'there'} members={HELPERS} clips={late ? ['run'] : undefined} drive={late ? drive : undefined} /></group>;
}

export function Hall({ hour, id, early, late }: { hour: Hour; id: string; early: boolean; late?: boolean }) {
    const night = hour === 'night', ruin = hour === 'ruin', evening = hour === 'evening';
    const items = useMemo(() => shell(ruin), [ruin]), rubble = useMemo(wreck, []);
    const floor = useMemo(() => { const { map, bump, span } = planks('#6f4c30'), m = map.clone(), n = bump.clone(); for (const t of [m, n]) t.repeat.set(WIDE * 2 * M / span, 30 * M / span); return { m, n }; }, []);
    useEffect(() => () => { floor.m.dispose(); floor.n.dispose(); }, [floor]);
    const working = night && id !== 'elser-empty' && id !== 'elser-hide', walking = id === 'explore-keller', swept = useDone('elser-dust');
    return <group>
        <group scale={M}>
            <mesh rotation-x={-Math.PI / 2} position={[0, .004, 2]} receiveShadow><planeGeometry args={[WIDE * 2, 30]} /><meshStandardMaterial map={floor.m} bumpMap={floor.n} bumpScale={.5} roughness={.52} userData-grain="none" /></mesh>
            <InstancedBoxes key={hour} items={items} shadow clean />
            {/* night behind the panes */}
            {WINDOWS.map(z => <mesh key={z} position={[-WIDE - .24, 4.4, z]} rotation-y={Math.PI / 2}><planeGeometry args={[1.64, 3.8]} /><meshBasicMaterial color={night ? '#4a628f' : '#1a2233'} toneMapped={false} /></mesh>)}
            {!ruin && <><Many build={buildPillar} spots={PILLARS} roughness={.5} metalness={.02} grain="none" /><Many build={working ? buildOpened : buildPillar} spots={MIDDLE} roughness={.5} metalness={.02} grain="none" /><Many build={buildRail} spots={RAILS} roughness={.5} metalness={.02} grain="none" /><Model build={buildStand} position={[0, 0, -6.2]} roughness={.45} metalness={.02} grain="none" /></>}
            <Many build={buildTrestle} spots={ruin ? NEAR : TABLES} roughness={.55} metalness={.02} grain="none" />
            {night ? <Many build={buildUpturned} spots={UP} roughness={.6} metalness={.02} grain="none" /> : <Many build={buildChair} spots={ruin ? LEFT_OVER : DOWN} roughness={.6} metalness={.02} grain="none" />}
            {evening && <Many build={buildStein} spots={STEINS} roughness={.35} metalness={.02} grain="none" />}
            <Many build={buildRing} spots={ruin ? HUNG : RINGS} roughness={.5} metalness={.4} grain="none" /><Many build={buildGlobes} spots={ruin ? HUNG : RINGS} glow={night ? .1 : ruin ? .16 : 1.5} shadow={false} />
            <mesh position={[WIDE - .02, 4.6, -3]} rotation-y={-Math.PI / 2}><circleGeometry args={[.5, 40]} /><meshStandardMaterial map={CLOCK(early ? 0 : 7)} roughness={.6} userData-grain="none" /></mesh>
            {working && <>
                <Model build={buildClocks} position={[1.05, 0, -7.4]} rotation={[0, -.3, 0]} roughness={.4} metalness={.35} grain="none" />
                {!swept && <group position={[-.2, .012, -7.5]}>{[[0, 0, 1.5], [.5, .3, .8], [-.6, .1, .9]].map(([x, z, r], i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[x, .002 * i, z]}><planeGeometry args={[r, r * .7]} /><meshBasicMaterial map={softSprite()} color="#c9a878" transparent opacity={.5} depthWrite={false} /></mesh>)}</group>}
                {!walking && <Model build={buildCase} position={[-1.35, 0, -7.2]} rotation={[0, .5, 0]} roughness={.7} metalness={0} grain="none" />}
            </>}
            {ruin && <><InstancedBoxes items={rubble} shadow clean /><Helpers late={id !== 'ending' && !!late} /></>}
            {evening && <Crowd key="s" members={STAFF} />}
            <Dust thick={ruin} />
            {(walking || id === 'elser-round' || id === 'elser-seen') && <Watchman round={walking} />}
        </group>
        {night && <>
            {WINDOWS.slice(0, 4).map((z, i) => <Moon key={z} z={z} i={i} />)}
            {working && <Torch walking={walking} />}
            {id === 'elser-empty' && <><pointLight position={[-2.6 * M, 2.6 * M, -3.4 * M]} color="#ffcb8a" intensity={150} distance={60} decay={1.4} /><Moon z={-6} i={0} /></>}
            <hemisphereLight args={['#8ba4d4', '#382a1e', working ? .5 : 1.15]} />
        </>}
    </group>;
}

const PILLAR: Vec3 = [0, 1.7 * M, EDGE * M], LOW: Vec3 = [-WIDE * M + .5, 0, BACK * M + .5], TALL: Vec3 = [WIDE * M - .5, HIGH * M, 11 * M], QUIET = 1.2;
const PLASTER = ['#8d8377', '#b9ad98', '#7b4836', '#4a3020', '#a3947c'];

export function Keller() {
    const { hour, id, line, early } = useHour(), due = (id === 'elser-blast' || id === 'elser-nine') && line > 1;
    const [struck, strike] = useState(false), born = useRef<number | null>(null), over = hour === 'ruin' || due && struck, lit = hour === 'evening' && !over;
    useFrame(({ clock }) => {
        if (!due) { born.current = null; if (struck) strike(false); return; }
        born.current ??= clock.elapsedTime;
        if (!struck && clock.elapsedTime - born.current > QUIET + .05) strike(true);
    });
    // both halls stand ready from the evening on, and so do their lamps, so that nothing has to be built in the moment of the flash
    return <>
        {hour !== 'ruin' && <group visible={!over}><Hall hour={hour} id={id} early={early} /></group>}
        {hour !== 'night' && <group visible={over}><Hall hour="ruin" id={id} early={early} late={due || hour === 'evening'} /></group>}
        {due && <Explosion at={PILLAR} low={LOW} high={TALL} metre={M} wait={QUIET} puffs={140} splinters={230} papers={26} wood={PLASTER} tone="#b9ab94" shade="#574c40" seed={39} />}
        {hour !== 'night' && <>
            {[[-6, 0], [6, 0], [0, 7.5]].map(([x, z]) => <pointLight key={x} position={[x * M, 5.6 * M, z * M]} color="#ffd59a" intensity={lit ? 620 : 0} distance={92} decay={1.45} />)}
            <pointLight position={[0, 3.4 * M, -5.4 * M]} color="#ffdcae" intensity={lit ? 210 : 0} distance={40} decay={1.5} />
            <pointLight position={[-5 * M, 3.4 * M, -2 * M]} color="#ffd8a0" intensity={lit ? 0 : 420} distance={70} decay={1.5} /><pointLight position={[5 * M, 6 * M, -10 * M]} color="#9fb6e0" intensity={lit ? 0 : 360} distance={70} decay={1.5} />
            <hemisphereLight color={lit ? '#ffe2b8' : '#a7b2c4'} groundColor={lit ? '#5a3f2a' : '#463a2e'} intensity={.55} />
        </>}
    </>;
}

/** Moonlight through one window: a pale beam on the floor. */
function Moon({ z, i }: { z: number; i: number }) {
    return <>
        <mesh position={[(-WIDE + 4.6) * M, .06, (z + 1.2) * M]} rotation={[-Math.PI / 2, 0, -.2]}><planeGeometry args={[5.4 * M, 1.9 * M]} /><meshBasicMaterial map={softSprite()} color="#7f9bd6" transparent opacity={.3} depthWrite={false} toneMapped={false} /></mesh>
        {i % 2 === 0 && <pointLight position={[(-WIDE + 1.6) * M, 4 * M, (z + .4) * M]} color="#86a2de" intensity={210} distance={62} decay={1.5} />}
    </>;
}
