/* The coach on its way: six horses in three pairs, a postilion on every second near-side horse, and behind them the green berline, which follows its team round the bends. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, type Group } from 'three';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { SADDLE } from '../people/casting';
import type { ClipName } from '../people/clips';
import { Model } from '../world/Model';
import { softSprite } from '../world/textures';
import { useExperience } from '../store';
import { buildBar, buildBerlineBody, buildChaise, buildChaiseFore, buildChaiseHind, buildForeWheel, buildHarness, buildHindWheel, buildRidden } from './coachKit';
import { useRun } from './run';
import { Movers, type Pose } from './Scatter';
import { Headlamps } from './Vehicle';

interface Rig {
    /** Distance from the bars to the middle of the body, and from there back to the hind axle. */
    hitch: number; back: number;
    pairs: number;
    wheels: { x: number; z: number; r: number; fore: boolean }[];
    /** Lamps on the body, and the people who ride outside. */
    lamps: [number, number, number][];
    outside: Member[];
}
const sides = [-1, 1];
const HEAVY: Rig = {
    hitch: 2.05, back: 1.4, pairs: 3, wheels: sides.flatMap(s => [{ x: s * .947, z: -1.4, r: .787, fore: false }, { x: s * .947, z: 1.433, r: .547, fore: true }]),
    lamps: sides.map(s => [s * .92, 2, 1.08]),
    // two of the bodyguards dressed as couriers, in yellow jackets, on the box
    outside: [{ kind: 'colonial-worker', position: [.34, 1.36, 1.42], clip: 'sit', tint: '#c79a3c', phase: 1.4 }, { kind: 'colonial-worker', position: [-.36, 1.36, 1.42], clip: 'sit', tint: '#b98a30', phase: 4 }],
};
const LIGHT: Rig = {
    hitch: 2.1, back: 1.1, pairs: 2, wheels: sides.flatMap(s => [{ x: s * .76, z: -1.1, r: .7, fore: false }, { x: s * .7, z: 1.35, r: .5, fore: true }]),
    lamps: sides.map(s => [s * .74, 1.86, .82]),
    outside: [{ kind: 'colonial-worker', position: [0, 1.2, 1.46], clip: 'sit', tint: '#c79a3c', phase: 1.4 }],
};
const COATS = ['draught', 'horse-dark', 'horse', 'draught', 'horse-dark', 'horse'], SIZE = 1.03, GAITS: ClipName[] = ['idle', 'walk', 'trot', 'run'];
/** Metres from the bars to the wheelers, and from one pair to the next. */
const FIRST = 1.55, GAP = 2.85, APART = .52;

export function Team({ lamplight }: { /** 0 by day, 1 at night. */ lamplight: number }) {
    const run = useRun(), light = useExperience(s => s.flags.includes('light-carriages')), rig = light ? LIGHT : HEAVY, count = rig.pairs * 2;
    const coach = useRef<Group>(null), body = useRef<Group>(null), rollers = useRef<Group>(null), pools = useRef<Group>(null);
    const state = useRef({ tail: null as [number, number] | null, turn: 0, gait: 'trot' as ClipName, at: 0, bounce: 0, fall: 0 });
    const poses = useMemo(() => Array.from({ length: 6 }, () => ({ x: 0, y: 0, z: 0, turn: 0, pitch: 0, lift: 0 })), []);
    const members = useMemo<Member[]>(() => [
        ...COATS.slice(0, count).map((kind, i): Member => ({ kind, position: [0, 0, 0], clip: 'trot', phase: i * .23, size: SIZE })),
        // the leaders and the wheelers are ridden; sky-blue jackets with red collars, the dress of the royal post
        ...[count - 1, 1].map((_, i): Member => ({ kind: 'colonial-man', position: [0, 0, 0], clip: 'ride', phase: i * .6, tint: i ? '#3c5a86' : '#47679a' })),
    ], [count]);
    const ridden = useMemo(() => [count - 1, 1], [count]);

    // where everybody is: the leaders turn first, the wheelers later, the coach last of all
    useFrame((_, delta) => {
        const { going: go, track } = run, s = state.current, dt = Math.min(delta, .1), gait: ClipName = go.speed < .3 ? 'idle' : go.speed < 2.6 ? 'walk' : go.speed < 8.8 ? 'trot' : 'run';
        if (gait !== s.gait) { s.gait = gait; s.at = 0; }
        s.at += dt * (gait === 'idle' ? 1 : gait === 'walk' ? go.speed / 1.5 : gait === 'trot' ? .55 + go.speed / 8 : .55 + go.speed / 14);
        let x = go.x, z = go.z, turn = go.way * .4 + go.head * .6;
        for (let p = 0; p < 3; p++) {
            const step = p ? GAP : FIRST;
            x += Math.sin(turn) * step; z += Math.cos(turn) * step;
            for (const side of sides) {
                const i = p * 2 + (side > 0 ? 1 : 0), h = poses[i], beat = Math.sin((s.at + i * .23) * (gait === 'run' ? 9.6 : 12));
                h.x = x + Math.cos(turn) * side * APART; h.z = z - Math.sin(turn) * side * APART;
                h.y = track.ground(h.x, h.z); h.turn = turn + go.steer * .04 * p;
                h.lift = gait === 'idle' || gait === 'walk' ? 0 : beat * (gait === 'run' ? .045 : .03);
                h.pitch = Math.atan2(track.ground(x + Math.sin(turn), z + Math.cos(turn)) - track.ground(x - Math.sin(turn), z - Math.cos(turn)), 2);
            }
            turn += (go.steer * .07 + Math.max(-.12, Math.min(.12, Math.atan(track.turn(z + GAP)) - turn)) * .5) * Math.min(1, go.speed / 4);
        }
        // the hind axle is dragged along behind the bars
        const long = rig.hitch + rig.back;
        s.tail ??= [go.x - Math.sin(go.head) * long, go.z - Math.cos(go.head) * long];
        const dx = go.x - s.tail[0], dz = go.z - s.tail[1], d = Math.hypot(dx, dz) || 1;
        s.tail = [go.x - dx / d * long, go.z - dz / d * long];
        s.turn = Math.atan2(dx, dz);
        const sin = Math.sin(s.turn), cos = Math.cos(s.turn), cx = go.x - sin * rig.hitch, cz = go.z - cos * rig.hitch, high = (a: number, b: number) => track.ground(cx + sin * b + cos * a, cz + cos * b - sin * a);
        const front = high(0, 1.4), rear = high(0, -1.4), left = high(.9, 0), right = high(-.9, 0);
        coach.current?.position.set(cx, (front + rear) / 2, cz);
        coach.current?.rotation.set(-Math.atan2(front - rear, 2.8), s.turn, Math.atan2(left - right, 1.8), 'YXZ');
        // a tall body on long straps: it sways like a boat
        const rough = (track.rough(go.x * 1.3, go.z * 1.3, 2) * (.07 + go.wild * .14) * Math.min(1, go.speed / 6)), hit = run.blows.reduce((sum, h) => sum + h.force, 0);
        s.fall += ((rough - s.bounce) * 90 - s.fall * 7) * dt + hit * .9;
        s.bounce = Math.max(-.12, Math.min(.18, s.bounce + s.fall * dt));
        if (body.current && !run.still) {
            body.current.position.y = s.bounce;
            body.current.rotation.set(Math.sin(run.clock * 2.3) * .008 * Math.min(1, go.speed / 5), 0, -go.lean * 1.5 + track.rough(go.z * .6, 4, 2) * .05 * Math.min(1, go.speed / 6), 'YXZ');
        }
        rollers.current?.children.forEach((w, i) => { const { r, fore } = rig.wheels[i]; w.rotation.set(go.gone / r, fore ? Math.max(-.5, Math.min(.5, go.head - s.turn + go.steer * .1)) : 0, 0, 'YXZ'); });
        pools.current?.children.forEach((pool, i) => { const [ahead] = POOLS[i], px = go.x + Math.sin(go.head) * ahead, pz = go.z + Math.cos(go.head) * ahead; pool.position.set(px, track.ground(px, pz) + .1 + i * .02, pz); pool.rotation.set(-Math.PI / 2 - Math.atan((track.y(pz + 2) - track.y(pz - 2)) / 4), 0, go.head, 'YXZ'); });
        // chalk dust from twenty-four hooves and four iron tyres
        if (go.speed > 3) {
            if (run.random() < go.speed * .035) { const h = poses[Math.floor(run.random() * count)]; run.puff({ x: h.x, y: h.y + .1, z: h.z, vx: (run.random() - .5) * 1.4, vy: .5 + run.random() * .5, vz: Math.cos(go.way) * go.speed * .25, size: .3, grow: 1.3 + go.wild, life: .8, dense: .15 }); }
            if (run.random() < go.speed * .05) { const w = rig.wheels[Math.floor(run.random() * 4)]; run.puff({ x: cx + cos * w.x + sin * (w.z - .5), y: high(w.x, w.z) + .12, z: cz - sin * w.x + cos * (w.z - .5), vx: sin * go.speed * .2 + (run.random() - .5), vy: .5, vz: cos * go.speed * .2, size: .5, grow: 1.7 + go.wild, life: 1.3, dense: .15 + go.wild * .08 }); }
        }
        if (run.clock % .5 < dt && track.bed(go.x, go.z) > .5) for (let i = 0; i < 26; i++) { const a = run.random() * 6.28; run.puff({ x: go.x + (run.random() - .5) * 2.4, y: track.ground(go.x, go.z) + .1, z: go.z + (run.random() - .3) * 9, vx: Math.cos(a) * 2, vy: 1.6 + run.random() * 1.6, vz: Math.sin(a) * 2, size: .14, grow: .9, life: .7, dense: .5 }); }
    });
    const drive = useMemo(() => (live: Live[], time: number) => {
        const s = state.current;
        live.forEach((l, i) => {
            l.fixed = true;
            const rider = i - count, h = poses[rider < 0 ? i : ridden[rider]];
            l.x = h.x; l.z = h.z; l.facing = h.turn;
            if (rider < 0) { l.y = h.y; l.clip = s.gait; l.since = time - s.at; l.pitch = -h.pitch; return; }
            l.y = h.y + SADDLE.horse * SIZE + h.lift; l.pitch = .06 + h.lift * .8;
        });
    }, [count, poses, ridden]);
    const tack = useMemo(() => {
        const on = (pick: (i: number) => number) => (i: number, p: Pose) => { const h = poses[pick(i)]; p.x = h.x; p.z = h.z; p.y = h.y + h.lift * .7; p.turn = h.turn; p.pitch = h.pitch; p.size = SIZE; return true; };
        const plain = Array.from({ length: count }, (_, i) => i).filter(i => !ridden.includes(i));
        return {
            plain, bare: on(i => plain[i]), ridden: on(i => ridden[i]),
            bar: (i: number, p: Pose) => { const a = poses[i * 2], b = poses[i * 2 + 1], t = (a.turn + b.turn) / 2; p.x = (a.x + b.x) / 2 - Math.sin(t) * 1.55; p.z = (a.z + b.z) / 2 - Math.cos(t) * 1.55; p.y = (a.y + b.y) / 2; p.turn = t; p.pitch = a.pitch; return true; },
        };
    }, [count, poses, ridden]);
    return <>
        <Crowd members={members} clips={GAITS} drive={drive} />
        <Movers build={buildHarness} count={tack.plain.length} pose={tack.bare} grain="none" roughness={.6} metalness={.05} />
        <Movers build={buildRidden} count={ridden.length} pose={tack.ridden} grain="none" roughness={.6} metalness={.05} />
        <Movers build={buildBar} count={rig.pairs} pose={tack.bar} grain="none" roughness={.8} metalness={0} />
        <group ref={coach}>
            <group ref={body}>
                <Model build={light ? buildChaise : buildBerlineBody} roughness={.34} metalness={.12} grain="none" />
                <Crowd members={rig.outside} />
                {rig.lamps.map(at => <group key={at[0]} position={at}>
                    <mesh><sphereGeometry args={[.09, 12, 9]} /><meshBasicMaterial color="#ffdc9c" toneMapped={false} /></mesh>
                    <sprite scale={.7 + lamplight * .7}><spriteMaterial map={softSprite()} color="#ffbe6e" transparent opacity={.35 + lamplight * .35} blending={AdditiveBlending} depthWrite={false} /></sprite>
                </group>)}
            </group>
            <group ref={rollers}>{rig.wheels.map(w => <group key={`${w.x}|${w.z}`} position={[w.x, w.r, w.z]}><Model build={light ? w.fore ? buildChaiseFore : buildChaiseHind : w.fore ? buildForeWheel : buildHindWheel} roughness={.5} metalness={.1} grain="none" /></group>)}</group>
            <Headlamps at={[0, 3.6, .8]} colour="#ffc27a" power={40 + lamplight * 620} reach={34} open={.52} />
            {lamplight > .5 && <pointLight position={[0, 2.7, 3.4]} color="#ffb765" intensity={26} distance={16} decay={1.5} />}
        </group>
        <group ref={pools}>{POOLS.map(([ahead, wide, deep, dense]) => <mesh key={ahead} renderOrder={3}><planeGeometry args={[wide, deep]} /><meshBasicMaterial map={softSprite()} color="#e59b4a" transparent opacity={dense * lamplight} blending={AdditiveBlending} depthWrite={false} fog={false} /></mesh>)}</group>
    </>;
}
/** Where the light of our own lamps lies on the road: how far ahead, how wide, how long, how bright. */
const POOLS = [[4, 7, 11, .34], [13, 9.5, 12, .26]] as const;
