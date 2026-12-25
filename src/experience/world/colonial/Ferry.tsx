/* McConkey's Ferry on the Delaware, Christmas night 1776: boats, guns, horses and an army that waits in the snow for its turn. In metres, inside a scene 1.75 times as large; the river lies to the north. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, type BufferGeometry, type Group } from 'three';
import { join, piece } from '../../battle/machines';
import { Sea } from '../../look/Sea';
import { Wood, type Planted } from '../../look/Wood';
import { Notable } from '../../people/Figures';
import { Crowd, type Member } from '../../people/Crowd';
import { BOAT, buildDurham, buildFloe, buildPole, buildShoreIce, buildSixPounder, buildStaff, girth } from '../../ride/riverKit';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Model } from '../Model';
import { Fire, mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { FerryHouse } from './FerryHouse';
import { Snowfall } from './field';
import { Breath, Spindrift } from './winter';

export const FERRY_METRE = 1.75;
const COATS = ['#46628a', '#6b5842', '#4e5a4a', '#7a6a52', '#54596a'];
/** Where the water begins. */
const EDGE = -9.4;

function Floes({ count = 120 }) {
    const group = useRef<Group>(null), shapes = useMemo(() => [buildFloe(3), buildFloe(8), buildFloe(21)], []);
    const list = useMemo(() => { const random = mulberry32(5); return Array.from({ length: count }, () => ({ x: (random() - .5) * 150, z: EDGE - 5 - random() ** 1.5 * 82, size: .5 + random() ** 1.6 * 2.2, pace: .5 + random() * .5, turn: random() * 6 })); }, [count]);
    useFrame(({ clock }) => group.current?.children.forEach((c, i) => { const f = list[i]; c.position.set(((f.x + clock.elapsedTime * f.pace + 75) % 150 + 150) % 150 - 75, .1 + Math.sin(clock.elapsedTime * .8 + i) * .02, f.z); c.rotation.y = f.turn + clock.elapsedTime * .03; }));
    return <group ref={group}>{list.map((f, i) => <group key={i} scale={f.size}><Model build={shapes[i % 3]} roughness={.5} metalness={0} grain="none" /></group>)}</group>;
}

function Staff({ at, turn = 0, power = 0 }: { at: Vec3; turn?: number; power?: number }) {
    return <group position={at} rotation-y={turn}>
        <Model build={buildStaff} roughness={.8} metalness={0} grain="none" />
        <mesh position={[.4, 2.23, 0]}><sphereGeometry args={[.08, 10, 8]} /><meshBasicMaterial color="#ffd796" toneMapped={false} /></mesh>
        <sprite position={[.4, 2.23, 0]} scale={1.6}><spriteMaterial map={softSprite()} color="#ffb35c" transparent opacity={.55} blending={AdditiveBlending} depthWrite={false} /></sprite>
        {power > 0 && <pointLight position={[.4, 2.5, .2]} color="#ffae5c" intensity={power} distance={30} decay={1.5} />}
    </group>;
}

/** Barrels of flour, chests of cartridges, a sledge track of trodden snow and the planks of the landing. */
function buildLanding() {
    const out: BufferGeometry[] = [], box = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, turn = 0) => out.push(piece(new BoxGeometry(w, h, d), c, [x, y, z], [0, turn, 0]));
    for (let i = 0; i < 26; i++) box(2.9, .09, .3, ['#6b5a45', '#7b6950', '#5d4e3c'][i % 3], 1.4 + (i % 3) * .03, .26 - i * .004, -4.6 - i * .33, (i % 5 - 2) * .008);
    for (const x of [.15, 2.65]) for (let z = -5; z > -13; z -= 2.4) box(.2, 1.5, .2, '#4b3e30', x, .1, z);
    for (const [x, z, t] of [[-4, -4.4, .2], [-4.7, -3.9, -.3], [-4.2, -3.4, .8], [5.6, -5.4, .3]]) { box(.9, .5, .55, '#5a4a37', x, .27, z, t); box(.94, .06, .59, '#8c7a5e', x, .53, z, t); box(.9, .04, .5, '#dfe7ee', x, .58, z, t); }
    return join(out);
}

const ringed = (x: number, z: number, n: number, seed: number): Member[] => { const random = mulberry32(seed); return Array.from({ length: n }, (_, i) => { const a = i / n * 6.28 + random() * .3; return { kind: i % 3 ? 'musketeer' : 'colonial-worker', position: [x + Math.sin(a) * 1.75, 0, z + Math.cos(a) * 1.75], facing: a + Math.PI, clip: (['wait', 'crouch', 'talk', 'breathe', 'listen'] as const)[(i + seed) % 5], tint: COATS[(i + seed) % 5], phase: random() * 9 }; }); };
const ARMY: Member[] = (() => {
    const random = mulberry32(76), out: Member[] = [];
    // a regiment in ranks, each man with his piece under his coat to keep the lock dry
    for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) out.push({ kind: (r + c * 3) % 7 ? 'musketeer' : 'colonial-worker', position: [9.2 + c * 1.06 + random() * .25, 0, -3.4 + r * 1.5 + random() * .3], facing: Math.PI + .3 + (random() - .5) * .5, clip: (['wait', 'breathe', 'look', 'idle'] as const)[(r + c) % 4], tint: COATS[(r * 2 + c) % 5], phase: random() * 9 });
    // men going down the landing
    for (let i = 0; i < 6; i++) out.push({ kind: 'musketeer', position: [.9 + (i % 2) * 1, .3, -5.4 - i * 1.05], facing: Math.PI, clip: i < 3 ? 'wait' : 'look', tint: COATS[i % 5], phase: i * 1.7 });
    out.push(...ringed(-7.6, 4.2, 7, 3), ...ringed(5.4, 8.6, 6, 8));
    return out;
})();
const HORSES: Member[] = [{ kind: 'horse-dark', position: [-3.4, 0, .6], facing: 2.4, clip: 'idle' }, { kind: 'horse', position: [-5, 0, .2], facing: 2.1, clip: 'idle', phase: 2 }, { kind: 'draught', position: [4.3, 0, 1.2], facing: -2.9, clip: 'idle', phase: 4 }, { kind: 'draught', position: [5.5, 0, 1.4], facing: -3.1, clip: 'idle', phase: 1 }];
const HANDS: Member[] = [
    { kind: 'colonial-man-2', position: [3.6, 0, -4], facing: -2.5, clip: 'urge', tint: '#35506e' }, { kind: 'colonial-worker', position: [-1.1, 0, -4.8], facing: 2.4, clip: 'present', tint: '#3d5a78', phase: 2 }, { kind: 'colonial-free', position: [4.7, 0, -2.6], facing: -2.3, clip: 'wait', tint: '#35506e', phase: 4 },
    { kind: 'colonial-man', position: [-3.6, 0, -.6], facing: .6, clip: 'wait', tint: '#5c4a38', phase: 3 }, { kind: 'colonial-gent', position: [1.9, 0, -.9], facing: -2.2, clip: 'argue', tint: '#3e5478', phase: 1 },
];
const CREW: Member[] = [[-3.8, -.6], [-1.4, .6], [2.4, -.66], [4.4, .5]].map(([z, x], i) => ({ kind: i % 2 ? 'colonial-man-2' : 'colonial-worker', position: [x, i % 2 ? BOAT.floor : .84, z], facing: x > 0 ? -1.2 : 1.2, clip: i % 2 ? 'wait' : 'look', tint: '#35506e', phase: i * 2 }));

/** The garrison of Trenton on its way over, two by two between their guards. */
const PRISONERS: Member[] = (() => {
    const random = mulberry32(900), out: Member[] = [], coat = ['#2c3f66', '#26262b', '#2c3f66', '#7c2e2a'];
    for (let i = 0; i < 26; i++) out.push({ kind: i % 7 === 3 ? 'colonial-man-2' : 'hessian', position: [-1.6 + (i % 2) * 1.15 + random() * .3 - Math.floor(i / 2) * .22, 0, 1.2 + Math.floor(i / 2) * 1.25 + random() * .3], facing: Math.PI - .16 + (random() - .5) * .3, clip: (['captive', 'wait', 'captive', 'look'] as const)[i % 4], tint: i % 7 === 3 ? '#b9b2a2' : coat[i % 4], phase: random() * 7 });
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) out.push({ kind: 'musketeer', position: [-1.1 + s * 2 - i * .55, 0, 2.6 + i * 3.1], facing: s > 0 ? -1.5 : 1.5, clip: 'wait', tint: COATS[(i + (s > 0 ? 2 : 0)) % 5], phase: i * 1.9 + s });
    return out;
})();

export function Ferry() {
    const taken = useExperience(s => s.beatId === 'ferry-prisoners');
    const far = useExperience(s => s.beatId.startsWith('jersey')), river = useRef<Group>(null);
    const trees = useMemo((): Planted[] => {
        const random = mulberry32(44), out: Planted[] = [];
        for (let i = 0; i < 90; i++) { const back = i < 46, x = (random() - .5) * 150, z = back ? 15 + random() * 46 : -104 - random() * 30; if (back && Math.abs(x) < 13 && z < 30) continue; out.push({ at: [x, 0, z], tall: 10 + random() * 9, species: random() < .74 ? 'bare' : 'spruce', bark: '#4b4540', leaf: '#5d6f68' }); }
        return out;
    }, []);
    const ice = useMemo(() => { const random = mulberry32(6); return Array.from({ length: 44 }, (_, i) => ({ x: (i - 22) * 3.1 + random(), z: EDGE + (random() - .5) * 1.8, turn: random() - .5, size: .8 + random() * .5 })).filter(s => s.x < -1.4 || s.x > 4.2); }, []);
    useFrame(({ clock }) => { if (river.current) { river.current.position.y = -.02 + Math.sin(clock.elapsedTime * .9) * .035; river.current.rotation.z = Math.sin(clock.elapsedTime * .7) * .014; } });
    return <group scale={FERRY_METRE}>
        <Sea y={-.12} z={EDGE - 47} size={260} depth={92} color="#22343e" calm />
        <Floes />
        <Wood trees={trees} />
        <Model build={buildLanding} roughness={.9} metalness={0} grain="none" />
        {ice.map((s, i) => <group key={i} position={[s.x, .02, s.z]} rotation-y={s.turn} scale={s.size}><Model build={buildShoreIce} roughness={.5} metalness={0} grain="none" /></group>)}
        {!far && <group position={[-15.5, 0, 3]} rotation-y={1.05}><FerryHouse /></group>}
        {/* the boat at the landing, and two more on their way */}
        <group position={[1.4, 0, -16.8]} rotation-y={Math.PI / 2 - .12}><group ref={river}>
            <Model build={buildDurham} roughness={.72} metalness={.04} grain="none" />
            <group position={[0, BOAT.floor, .6]} rotation-y={Math.PI}><Model build={buildSixPounder} roughness={.55} metalness={.2} grain="none" /></group>
            <Crowd members={CREW} />
            {[-3.8, 2.4].map(z => <group key={z} position={[girth(z) * -1.2, 1.4, z]} rotation-z={.12}><Model build={buildPole} roughness={.8} metalness={0} grain="none" /></group>)}
            <Staff at={[-.5, .7, 6]} power={40} />
        </group></group>
        {[[-19, -31, 2.7], [24, -46, 3.4]].map(([x, z, turn], i) => <group key={i} position={[x, 0, z]} rotation-y={turn}><Model build={buildDurham} roughness={.72} metalness={.04} grain="none" /><Crowd members={CREW} detail={30} /><Staff at={[-.5, .7, 6]} /></group>)}
        {[[6.9, .6, 2.6], [8, 9.4, 1.2], [-1.4, 7.8, 2.9]].map(([x, z, turn], i) => <group key={i} position={[x, 0, z]} rotation-y={turn}><Model build={buildSixPounder} roughness={.55} metalness={.2} grain="none" /></group>)}
        <Crowd members={ARMY} />{taken ? <Crowd members={PRISONERS} /> : <Crowd members={HANDS} />}<Crowd members={HORSES} />
        <Notable model="washington" at={[-.6, 0, -1.6]} facing={.75} clip="look" />
        <Fire position={[-7.6, 0, 4.2]} scale={.62} /><Fire position={[5.4, 0, 8.6]} scale={.55} />
        <pointLight position={[-7.6, 1.8, 4.2]} color="#ff9b48" intensity={120} distance={40} decay={1.5} /><pointLight position={[5.4, 1.8, 8.6]} color="#ff9b48" intensity={95} distance={36} decay={1.5} />
        <Staff at={[-.4, 0, -5]} power={70} /><Staff at={[3.4, 0, -6.4]} turn={2.6} /><Staff at={[-3, 0, 8.5]} turn={.6} />
        {[[-52, -101], [-30, -102], [-6, -100], [18, -102], [41, -101]].map(([x, z]) => <sprite key={x} position={[x, 1.6, z]} scale={4.6}><spriteMaterial map={softSprite()} color="#ff9d48" transparent opacity={.65} blending={AdditiveBlending} depthWrite={false} fog={false} /></sprite>)}
        <group scale={1 / FERRY_METRE}><Snowfall center={-6} count={1500} /><Spindrift count={70} /></group>
        <Breath from={BREATHS} />
    </group>;
}
const BREATHS = ARMY.filter((_, i) => i % 4 === 0).slice(0, 14).map(m => ({ at: [m.position[0], 1.55, m.position[2]] as Vec3, facing: m.facing ?? 0 }));
