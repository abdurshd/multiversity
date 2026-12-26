/* How the President-elect came through Baltimore: the depot in West Philadelphia at eleven at night, and the inside of the last sleeping car, by night with its curtains drawn or by day in a crowd. In metres, inside a scene 1.75 times as large. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BackSide, type Group } from 'three';
import { photographed } from '../../look/photo';
import { Notable } from '../../people/Figures';
import { Crowd, type Member } from '../../people/Crowd';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Building } from '../Building';
import { mason } from '../mason';
import { Model } from '../Model';
import { softSprite } from '../textures';
import { BAY, bayAt, BAYS, AISLE, buildBunting, buildCar, buildCarPanes, buildCeilingLamp, buildCurtain, buildEngine, buildInside, buildLuggage, buildShed, buildTrack, CAR } from './nightKit';

export const NIGHT_METRE = 1.75;
const sleeper = buildCar(true), day = buildCar(false), drawn = buildCarPanes(true), awake = buildCarPanes(false), rails = () => buildTrack(110), shed = () => buildShed(64, 15.5);

const BRICK = { course: .095, long: 2.7, flemish: false, joint: .11 };
/** The brick front of the depot along the platform, with tall lit windows. */
function depot() {
    const m = mason(1861), L = 58, H = 5.6, brick = '#7a4335', stone = '#a5937a';
    m.wall([.6, H, L], [0, H / 2, 0], brick); m.box([.8, .7, L], [0, .35, 0], stone); m.box([.9, .3, L], [0, H, 0], stone);
    const f = m.face([.3, 0, 0], Math.PI / 2);
    for (let i = 0; i < 11; i++) { const x = -L / 2 + 3 + i * 5.2; if (i === 4 || i === 8) f.door(x, 1.7, 2.7, { paint: '#3f4b3f', trim: stone, steps: 1, pediment: false }); else f.sash(x, 2.6, 1.5, 2.6, { cols: 3, rows: 6, head: 'arch', trim: stone }); f.bar(.5, H, .16, x + 2.6, H / 2, .06, brick); }
    return m.done();
}
function GasLamp({ at, power = 0 }: { at: Vec3; power?: number }) {
    return <group position={at}>
        <mesh position={[0, 1.55, 0]}><cylinderGeometry args={[.035, .06, 3.1, 10]} /><meshStandardMaterial color="#23272a" roughness={.6} metalness={.4} /></mesh>
        <mesh position={[0, 3.3, 0]}><cylinderGeometry args={[.17, .1, .36, 6, 1, true]} /><meshStandardMaterial color="#ffe2ab" emissive="#ffc271" emissiveIntensity={1.7} transparent opacity={.85} /></mesh>
        <mesh position={[0, 3.55, 0]}><coneGeometry args={[.22, .2, 6]} /><meshStandardMaterial color="#23272a" /></mesh>
        <sprite position={[0, 3.3, 0]} scale={2.2}><spriteMaterial map={softSprite()} color="#ffba66" transparent opacity={.5} blending={AdditiveBlending} depthWrite={false} /></sprite>
        {power > 0 && <pointLight position={[.3, 3.2, 0]} color="#ffbf78" intensity={power} distance={30} decay={1.5} />}
    </group>;
}
/** Steam that rolls out from under the cars and hangs under the roof. */
function Steam({ from }: { from: { at: Vec3; size: number; rise: number }[] }) {
    const group = useRef<Group>(null), EACH = 7;
    useFrame(({ clock }) => group.current?.children.forEach((c, n) => {
        const { at, size, rise } = from[Math.floor(n / EACH)], t = (clock.elapsedTime * .13 + (n % EACH) / EACH + n * .017) % 1;
        c.position.set(at[0] - t * 1.6 * size + Math.sin(n * 3) * .3, at[1] + t * rise, at[2] + Math.sin(n * 1.7 + t * 2) * .7);
        c.scale.setScalar(size * (.5 + t * 2.1));
        if ('material' in c) (c.material as { opacity: number }).opacity = Math.sin(t * Math.PI) * .2;
    }));
    return <group ref={group}>{from.flatMap((_, i) => Array.from({ length: EACH }, (_, k) => <sprite key={`${i}|${k}`}><spriteMaterial map={softSprite()} color="#c9c4bd" transparent opacity={.2} depthWrite={false} /></sprite>))}</group>;
}
const VAPOUR = [{ at: [2.2, .5, -3] as Vec3, size: 1.4, rise: 1.6 }, { at: [2.2, .5, -18] as Vec3, size: 1.8, rise: 2 }, { at: [3.8, 3.9, -49] as Vec3, size: 4.4, rise: 6 }, { at: [2.4, .6, -46] as Vec3, size: 2.6, rise: 2.4 }];
const LAMPS: Vec3[] = [[-4.9, .3, 2.6], [-4.9, .3, -7.8], [-4.9, .3, -18.2], [-4.9, .3, -28.6], [-4.9, .3, -39]];
const TRAVELLERS: Member[] = [
    { kind: 'victorian-clerk', position: [1.35, .3, -8.2], facing: 2.6, clip: 'wait', tint: '#3a4152' }, { kind: 'victorian-free', position: [-1.9, .3, -4.4], facing: 2.6, clip: 'urge', tint: '#5b4d3c', phase: 2 }, { kind: 'victorian-man', position: [-3.9, .3, -13], facing: .4, clip: 'look', tint: '#4a4640', phase: 1 },
    { kind: 'victorian-woman-2', position: [-3.1, .3, -13.3], facing: -.3, clip: 'listen', tint: '#5f4a58', phase: 3 }, { kind: 'victorian-gent', position: [-.2, .3, -20], facing: Math.PI, clip: 'walk', tint: '#3f4350', phase: 1 }, { kind: 'worker', position: [1.2, .3, -31], facing: 1.6, clip: 'crouch', tint: '#4b4a44', phase: 4 }, { kind: 'victorian-man-2', position: [-5.05, .3, .3], facing: 1.5, clip: 'sit', tint: '#51493f', phase: 2 },
];

export function NightTrain() {
    const chosen = useExperience(s => s.beatId === 'baltimore-intro' && s.narrationIndex === 0);
    return <group scale={NIGHT_METRE}>
        <mesh rotation-x={-Math.PI / 2} position={[2, .02, -22]} receiveShadow><planeGeometry args={[60, 90]} /><meshStandardMaterial map={GRAVEL()} color="#6b645a" roughness={.95} /></mesh>
        <mesh position={[-2.4, .15, -22]} receiveShadow><boxGeometry args={[8.3, .3, 64]} /><meshStandardMaterial color="#6f5f4c" map={BOARDS()} roughness={.85} /></mesh>
        <mesh position={[1.72, .3, -22]}><boxGeometry args={[.16, .1, 64]} /><meshStandardMaterial color="#8f8470" roughness={.8} /></mesh>
        <Building build={depot} at={[-6.8, 0, -22]} lit={.8} courses={BRICK} />
        <Model build={shed} roughness={.9} metalness={0} grain="none" />
        <group position={[3.8, 0, -30]}><Model build={rails} roughness={.8} metalness={.15} grain="none" /></group>
        <group position={[8.6, 0, -30]}><Model build={rails} roughness={.8} metalness={.15} grain="none" /></group>
        {[0, 1, 2].map(i => <group key={i} position={[3.8, .2, -5.6 - i * 16.3]}><Model build={i ? day : sleeper} roughness={.42} metalness={.08} grain="none" /><Shine build={i ? awake : drawn} power={i ? 1.15 : 1} /></group>)}
        <group position={[3.8, .2, -57]}><Model build={buildEngine} roughness={.4} metalness={.35} grain="none" /></group>
        <sprite position={[3.8, 3.2, -62.6]} scale={9}><spriteMaterial map={softSprite()} color="#ffdf9f" transparent opacity={.75} blending={AdditiveBlending} depthWrite={false} /></sprite>
        <Model build={buildLuggageUp} roughness={.8} metalness={.02} grain="none" />
        {LAMPS.map((at, i) => <GasLamp key={i} at={at} power={i < 2 ? 90 : i === 3 ? 70 : 0} />)}
        <Steam from={VAPOUR} />
        <Crowd members={TRAVELLERS} />
        {/* the detective, the widow who has booked four berths for her sick brother, the friend with two revolvers, and the sick brother */}
        <Crowd members={PARTY} />
        <Notable model="lincoln-indoors" at={chosen ? [-1.2, .3, 1.3] : [-.9, .3, .6]} facing={.7} clip="listen" />
        <pointLight position={[1, 3.4, 3.4]} color="#ffc98c" intensity={46} distance={18} decay={1.5} />
    </group>;
}
const buildLuggageUp = () => buildLuggage().translate(0, .3, 0);
const PARTY: Member[] = [{ kind: 'victorian-gent', position: [.55, .3, 1], facing: -1.1, clip: 'argue', tint: '#3d3a38', phase: 1 }, { kind: 'victorian-woman', position: [1.05, .3, -.35], facing: -.9, clip: 'present', tint: '#2f3440', phase: 2 }, { kind: 'victorian-man-2', position: [-2.05, .3, -.6], facing: .9, clip: 'look', tint: '#4a3a30', phase: 5, size: 1.06 }];
const BOARDS = () => photographed('boards', '#8a7862', [2, 16]), GRAVEL = () => photographed('gravel', '#8a8378', [14, 20]);
/** Panes that shine in their own colours. */
function Shine({ build, power = 1 }: { build: () => ReturnType<typeof buildEngine>; power?: number }) {
    const shape = useMemo(build, [build]);
    return <mesh geometry={shape}><meshBasicMaterial vertexColors color={[power, power, power]} side={2} /></mesh>;
}

// ─── Inside ────────────────────────────────────────────────────────────────
const inside = [buildInside(false), buildInside(true)], shut = () => buildCurtain(BAY - .14, 1.92, '#8a3a34', '#74302c'), half = () => buildCurtain(.62, 1.92, '#8a3a34', '#74302c'), striped = () => buildCurtain(BAY - .14, 1.92, '#4d5a44', '#41503c'), stripedHalf = () => buildCurtain(.62, 1.92, '#4d5a44', '#41503c');
/** Which curtains stand open: the berth of the President-elect and the one across the aisle. */
const OPEN = new Set(['1|1', '2|-1', '3|-1', '5|1']);
function Berths() {
    return <>{Array.from({ length: BAYS + 1 }, (_, i) => [-1, 1].map(s => { const open = OPEN.has(`${i}|${s}`), green = (i + (s > 0 ? 1 : 0)) % 2; return <group key={`${i}|${s}`} position={[s * (AISLE + .06), .05, bayAt(i) + (open ? BAY / 2 - .4 : 0)]}><Model build={open ? green ? stripedHalf : half : green ? striped : shut} roughness={.95} metalness={0} grain="none" /></group>; }))}</>;
}
const NIGHT_FOLK: Member[] = [
    { kind: 'victorian-gent', position: [.1, 0, -4.35], facing: .15, clip: 'wait', tint: '#3d3a38', phase: 1 }, { kind: 'victorian-man-2', position: [.02, 0, -6.6], facing: .05, clip: 'breathe', tint: '#4a3a30', phase: 5, size: 1.06 }, { kind: 'victorian-clerk', position: [-.05, 0, -7.7], facing: .3, clip: 'think', tint: '#3a4152', phase: 3 },
    { kind: 'victorian-woman', position: [-.86, 0, bayAt(3) + .1], facing: 1.45, clip: 'sit', tint: '#2f3440', phase: 2 },
];
const DAY_FOLK: Member[] = [
    ...[[0, 1, .52, Math.PI], [1, -1, -.5, 0], [2, 1, -.5, 0], [2, -1, .5, Math.PI], [3, 1, .5, Math.PI], [4, -1, -.5, 0]].map(([bay, s, dz, facing], i): Member => ({ kind: ['victorian-man', 'victorian-woman', 'victorian-gent', 'victorian-woman-2', 'victorian-elder', 'victorian-boy'][i], position: [s * .96, 0, bayAt(bay) + dz], facing, clip: 'sit', tint: ['#4a4640', '#4b3f58', '#3f4350', '#5f4a58', '#46423c', '#5b4d3c'][i], phase: i * 1.7 })),
    { kind: 'victorian-man-2', position: [.16, 0, -5.9], facing: .1, clip: 'look', tint: '#4a3a30', size: 1.06, phase: 2 }, { kind: 'civilwar', position: [-.1, 0, -7.2], facing: .1, clip: 'breathe', tint: '#3d5570', phase: 4 }, { kind: 'victorian-gent', position: [.2, 0, -4.95], facing: .3, clip: 'argue', tint: '#3d3a38', phase: 1 },
];
/** Calvert Street, half past twelve: faces against the panes, and behind them hats as far as the walls of the station. */
const MOB: Member[] = [2.3, 3.5, 4.7, 5.9].flatMap((far, ring) => Array.from({ length: [34, 26, 22, 18][ring] }, (_, i): Member => {
    const s = i % 2 ? 1 : -1, n = i + ring * 11, step = [.74, .98, 1.16, 1.42][ring];
    return {
        kind: ['victorian-man', 'victorian-gent', 'worker', 'victorian-man-2', 'wide-awake', 'victorian-clerk'][(n * 5) % 6], tint: ['#4a4640', '#3f4350', '#4b4a44', '#51493f', '#3a3a3e', '#5b4d3c'][(n * 3) % 6], phase: n * .83,
        position: [s * (far + (n % 3) * (ring ? .3 : .55) + (n * 7 % 5) * .1), -.24, 3.8 + ring * .5 - Math.floor(i / 2) * step + (n % 3) * .2], facing: -s * Math.PI / 2 + ((n * 13) % 7 - 3) * .1, clip: (['argue', 'cheer', 'look', 'urge', 'cheer', 'look'] as const)[n % 6],
    };
}));
const roof = () => buildShed(24, 17), bunting = () => buildBunting(9, 5.2);
/** The station round the car: brick walls with tall windows, a timber roof, and bunting that was hung up for the day. */
function CalvertStreet() {
    return <group position={[0, -.26, 0]}>
        {[-1, 1].map(s => <group key={s}>
            <Building build={depot} at={[s * 9.4, 0, -2]} turn={s > 0 ? Math.PI : 0} day={.75} lit={.3} courses={BRICK} />
            <group position={[s * 9, 4.35, -2 + s * .4]} rotation-y={s > 0 ? Math.PI : 0}><Model build={bunting} roughness={.95} metalness={0} grain="none" /></group>
            <mesh position={[s * 5.6, -.02, -2]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[7.6, 44]} /><meshStandardMaterial color="#77664f" map={BOARDS()} roughness={.88} /></mesh>
            <spotLight position={[s * 6, 6.6, -1.4]} color="#e6eefb" intensity={230} angle={1.15} penumbra={.9} distance={26} decay={1.4} />
        </group>)}
        <group position={[0, 0, 8]}><Model build={roof} roughness={.9} metalness={0} grain="none" /></group>
        {/* daylight at both ends of the shed */}
        <mesh position={[0, 4, -2]}><boxGeometry args={[34, 16, 52]} /><meshBasicMaterial color="#c3ccd4" side={BackSide} fog={false} /></mesh>
    </group>;
}

export function SleepingCar() {
    const night = useExperience(s => !s.flags.includes('baltimore-open')), sway = useRef<Group>(null), standing = useExperience(s => s.beatId.endsWith('-choice'));
    useFrame(({ clock }) => { const t = clock.elapsedTime, g = sway.current; if (!g) return; const k = standing ? 0 : 1; g.rotation.z = (Math.sin(t * 2.1) * .004 + Math.sin(t * 5.3) * .0016) * k; g.position.y = Math.abs(Math.sin(t * 3.4)) * .006 * k; });
    return <group scale={NIGHT_METRE}><group ref={sway}>
        <Model build={inside[night ? 1 : 0]} roughness={.55} metalness={.05} grain="none" />
        {night ? <Berths /> : null}
        {[1.7, -2, -5.7].map((z, i) => <group key={z} position={[0, 2.86, z]}><Model build={buildCeilingLamp} roughness={.4} metalness={.5} grain="none" /><mesh position={[0, -.33, 0]}><sphereGeometry args={[.055, 10, 8]} /><meshBasicMaterial color="#ffd796" toneMapped={false} /></mesh><pointLight position={[0, -.5, 0]} color={night ? '#ffb463' : '#ffd9a8'} intensity={night ? i === 1 ? 13 : 15 : 6} distance={11} decay={1.6} castShadow={night && i === 0} shadow-mapSize={[512, 512]} shadow-bias={-.003} /></group>)}
        <pointLight position={[.95, .7, -7.1]} color="#ff8a3c" intensity={5} distance={5} decay={1.6} />
        {night && <pointLight position={[.2, 1.6, 0]} color="#ffbe74" intensity={9} distance={4.4} decay={1.5} />}
        {/* what lies behind the panes */}
        {[-1, 1].map(s => <mesh key={s} position={[s * (CAR.wide / 2 + .03), 1.24, .15]} rotation-y={-s * Math.PI / 2}><planeGeometry args={[17.7, .9]} />{night ? <meshPhysicalMaterial color="#0d1420" roughness={.08} metalness={0} envMapIntensity={.5} /> : <meshPhysicalMaterial color="#dfe8ee" roughness={.05} transparent opacity={.07} />}</mesh>)}
        <Crowd members={night ? NIGHT_FOLK : DAY_FOLK} />
        {night ? <Notable model="lincoln-indoors" at={[.92, 0, bayAt(1) + .1]} facing={-1.35} clip="sit" /> : <Notable model="lincoln-indoors" at={[-.1, 0, -4]} facing={.1} clip={standing ? 'think' : 'listen'} />}
        {!night && <><Crowd members={MOB} /><CalvertStreet /></>}
    </group></group>;
}
