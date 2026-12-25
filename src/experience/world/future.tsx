import { buildCampTent } from './helix/capital';
import { Many, type Spot } from './helix/Many';
import { Towers } from './helix/Towers';
import { buildCanopy, buildMast, buildPavilion, buildRotor, buildSeawall } from './future/lagos';
import { buildRuins } from './future/ruin';
import { buildMissile, buildShip } from './future/rockets';
import { Rockets, type Flight } from './future/Exhaust';
import { Model } from './Model';
import { Mood } from '../look/Mood';
import { MushroomCloud } from './coldwar/Blast';
import { Lagoon } from './places/Lagoon';
/* Future Earth worlds: the Lagos summit behind the seawall (2100), Olympus Station on Mars
   (2150), the Swarm's station beside the Sun (2200) and the Galactic Council (3000). */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Wood, type Planted } from '../look/Wood';
import type { Vec3 } from '../types';
import { Flag } from './civilwar';
import { Sea } from '../look/Sea';
import { mulberry32, Particles } from './parts';
import type { Placement } from './greatwar/scenery';
import { b, Crowd, InstancedBoxes, Lamps, SmokeColumn, useStage } from './modern/kit';

const citizens = ['#e8e2d6', '#2f6d8a', '#d9a441', '#7a3a52', '#3e7a5a', '#c45a3a', '#4a4e6a'];

/** Slowly spinning group (holograms, rings, collector swarms). */
function Spin({ speed, axis = 'y', children, position, rotation }: { speed: number; axis?: 'x' | 'y' | 'z'; children: ReactNode; position?: Vec3; rotation?: Vec3 }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => { if (ref.current) ref.current.rotation[axis] += dt * speed; });
    return <group position={position} rotation={rotation}><group ref={ref}>{children}</group></group>;
}

function Glow({ at, radius, color, intensity = 2, opacity = 1 }: { at: Vec3; radius: number; color: string; intensity?: number; opacity?: number }) {
    return (
        <mesh position={at}>
            <sphereGeometry args={[radius, 24, 16]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} transparent={opacity < 1} opacity={opacity} fog={false} />
        </mesh>
    );
}

/** Air taxis shuttling across the sky. */
function AirTraffic({ count, height, span, seed }: { count: number; height: number; span: number; seed: number }) {
    const group = useRef<THREE.Group>(null);
    const lanes = useMemo(() => {
        const random = mulberry32(seed);
        return Array.from({ length: count }, () => ({ z: -80 + random() * 100, y: height + random() * 20, speed: (random() > 0.5 ? 1 : -1) * (14 + random() * 10), phase: random() * span }));
    }, [count, height, span, seed]);
    useFrame(({ clock }) => {
        group.current?.children.forEach((c, i) => {
            const l = lanes[i];
            const x = ((clock.elapsedTime * l.speed + l.phase) % span + span) % span - span / 2;
            c.position.set(x, l.y, l.z);
            c.rotation.y = l.speed > 0 ? Math.PI / 2 : -Math.PI / 2;
        });
    });
    return (
        <group ref={group}>
            {lanes.map((_, i) => (
                <group key={i}>
                    <mesh scale={[1.2, 0.7, 3]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#f2f4f6" metalness={0.5} roughness={0.3} /></mesh>
                    <mesh position={[0, -0.2, -2.6]}><boxGeometry args={[0.6, 0.3, 0.3]} /><meshStandardMaterial color="#64c8ff" emissive="#64c8ff" emissiveIntensity={2} /></mesh>
                </group>
            ))}
        </group>
    );
}

// ─── Lagos, 2100 ───────────────────────────────────────────────────────────

const TOWERS: [number, number][] = [[-70, -30], [-92, 0], [-64, 30], [-110, -40], [-120, 20], [74, -34], [96, -4], [70, 34], [118, -30], [124, 16], [40, -110], [-40, -120], [0, -140]];

const GARDEN_CITY = (() => { const random = mulberry32(101); return TOWERS.map(([x, z]): [number, number, number, number] => [x, z, 17 + random() * 9, 56 + random() * 74]); })();

/** What a fire has left of the towers. */
const FALLEN = (() => { const random = mulberry32(101); return TOWERS.map(([x, z]): [number, number, number, number] => [x, z, 15 + random() * 8, 44 + random() * 60]); })();
const ruins = () => buildRuins(FALLEN);

function Ruins() {
    return <>
        <Model build={ruins} roughness={.94} metalness={.02} />
        {[[-92, 0], [74, -34], [-40, -120]].map(([x, z]) => <SmokeColumn key={x} at={[x, 30, z]} height={60} color="#2a2624" spread={2} />)}
    </>;
}
/** In the battle the ground on the camera's side of the field is open. */
const FAR_SIDE = GARDEN_CITY.filter(([, z]) => z < -25);

const MASTS: Spot[] = [-120, -70, 70, 120].map(x => ({ at: [x, 22, -66] }));
function Turbines() {
    const blades = useRef<THREE.Group>(null);
    useFrame((_, dt) => { blades.current?.children.forEach((c) => { c.rotation.z += dt * 0.9; }); });
    const xs = [-120, -70, 70, 120];
    return (
        <group>
            <Many build={buildMast} spots={MASTS} roughness={.4} metalness={.1} grain="none" />
            <group ref={blades}>
                {xs.map((x) => <group key={x} position={[x, 68, -64.4]}><Model build={buildRotor} roughness={.36} grain="none" /></group>)}
            </group>
        </group>
    );
}

const PAVILION = [buildPavilion(false), buildPavilion(true)] as const, SEAWALL = [buildSeawall(false), buildSeawall(true)] as const;

/** The council pavilion: a woven timber roof with the planet turning at its back. */
function Pavilion({ dark }: { dark: boolean }) {
    const panes = useMemo(buildCanopy, []);
    useEffect(() => () => panes.dispose(), [panes]);
    return (
        <group>
            <Model key={String(dark)} build={PAVILION[+dark]} position={[0, 0, -32]} roughness={.62} metalness={.06} grain="none" />
            {!dark && <mesh geometry={panes} position={[0, 0, -32]}><meshStandardMaterial color="#d8f0f4" transparent opacity={.2} roughness={.06} metalness={.35} side={THREE.DoubleSide} depthWrite={false} userData-grain="none" /></mesh>}
            <mesh position={[0, 0.42, -32]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[6.4, 6.6, 64]} />
                <meshStandardMaterial color="#64c8ff" emissive="#64c8ff" emissiveIntensity={dark ? 0 : 1.6} />
            </mesh>
            {!dark && <pointLight position={[0, 9, -33]} color="#ffdca8" intensity={130} distance={30} decay={1.6} />}
            {/* the planet model the three plans are argued over */}
            {!dark && <Spin speed={0.3} position={[0, 7.4, -40.5]}>
                <mesh><sphereGeometry args={[3.4, 24, 16]} /><meshStandardMaterial color="#8fdcff" emissive="#3aa0ff" emissiveIntensity={1.5} wireframe /></mesh>
                <mesh><sphereGeometry args={[3.1, 24, 16]} /><meshStandardMaterial color="#2a7ab8" emissive="#2a7ab8" emissiveIntensity={0.7} transparent opacity={0.4} /></mesh>
            </Spin>}
        </group>
    );
}

/** A glass stretch of the seawall: the ocean stands higher than the street. */
function SeaWindow({ silent }: { silent: boolean }) {
    const fish = useRef<THREE.Group>(null);
    const school = useMemo(() => {
        const random = mulberry32(57);
        return Array.from({ length: 18 }, () => ({ y: 3 + random() * 13, speed: 1.6 + random() * 2.4, phase: random() * 72, size: 0.5 + random() * 0.7 }));
    }, []);
    useFrame(({ clock }) => {
        fish.current?.children.forEach((child, i) => {
            const f = school[i];
            child.position.set(((clock.elapsedTime * f.speed + f.phase) % 72) - 36, f.y + Math.sin(clock.elapsedTime * 0.7 + f.phase) * 0.5, -63.4);
        });
    });
    const frame = useMemo(() => [
        b(0, 21.6, -64, 72, 4.8, 6, '#b8b4aa'), b(0, 0.6, -61.6, 72, 1.2, 1.6, '#8e8a80'),
        ...[-36, -24, -12, 0, 12, 24, 36].map((x) => b(x, 10, -61.2, 0.9, 19, 1.1, '#e8ecee')),
    ], []);
    return (
        <group>
            <InstancedBoxes shadow items={frame} />
            <mesh position={[0, 9.8, -65.4]}>
                <boxGeometry args={[72, 18.4, 3.4]} />
                <meshStandardMaterial color={silent ? '#28383a' : '#1b6f96'} emissive={silent ? '#0a1414' : '#0d4a6e'} emissiveIntensity={0.55} roughness={0.3} />
            </mesh>
            {!silent && <group ref={fish}>
                {school.map((f, i) => (
                    <mesh key={i} scale={[f.size * 2.2, f.size * 0.7, 0.2]}>
                        <sphereGeometry args={[0.6, 8, 6]} />
                        <meshStandardMaterial color="#bfe9f5" emissive="#7fd0ea" emissiveIntensity={0.5} />
                    </mesh>
                ))}
            </group>}
            <mesh position={[0, 10, -61.4]}>
                <boxGeometry args={[71, 19, 0.5]} />
                <meshStandardMaterial color="#bfe8f7" transparent opacity={0.2} roughness={0.03} metalness={0.3} />
            </mesh>
            {/* waterline mark: how high the sea stands outside */}
            {!silent && <mesh position={[0, 18.2, -61.05]}>
                <boxGeometry args={[71, 0.22, 0.2]} />
                <meshStandardMaterial color="#ffffff" emissive="#bfefff" emissiveIntensity={1.4} />
            </mesh>}
        </group>
    );
}

/** Raised beds with shade trees: the city grew green when it stopped burning fuel. */
function Planters({ spots, dead }: { spots: [number, number][]; dead: boolean }) {
    const trees = useMemo(() => spots.map(([x, z], i): Planted => ({ at: [x, 1.4, z], tall: 12 + i % 3 * 1.6, species: dead ? 'bare' : i % 4 === 0 ? 'palm' : 'oak' })), [spots, dead]);
    return (
        <group>
            <InstancedBoxes shadow items={spots.flatMap(([x, z]) => [
                b(x, 0.7, z, 5, 1.4, 5, dead ? '#5c5852' : '#eef1f2'), b(x, 1.42, z, 4.4, 0.1, 4.4, dead ? '#3b3530' : '#3f6b3a'),
            ])} />
            <Wood trees={trees} />
        </group>
    );
}

/** The missiles of the silo field leave one after another. */
const SILO_FLIGHTS: Flight[] = [[-30, 2.6], [-10, .9], [10, 1.8], [30, 3.4]].map(([x, delay]) => ({ at: [x, .8, -50], delay, lean: [x * .0016, -.05] }));
/** The answer of the other blocs, rising behind the city. */
const FAR_FLIGHTS: Flight[] = [[-150, -300, 4.4], [-88, -340, 5.6], [-30, -390, 4.9], [46, -330, 6.2], [104, -370, 5.2], [170, -310, 6.8]].map(([x, z, delay]) => ({ at: [x, 20, z], delay, lean: [-x * .0012, .03] }));
const SHIP_FLIGHT: Flight[] = [{ at: [92, 2, -150], delay: 1.4, lean: [-.05, 0] }];

const LAGOS_PLANTERS: [number, number][] = [[-16, 30], [16, 30], [-18, 6], [18, -2], [-50, -34], [50, -30], [-34, -44], [52, 34], [-56, 38]];

/** Paving of pale stone with bands of indigo and ochre, after the starch-dyed cloth of the Yoruba. */
function adirePaving() {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1024;
    const c = canvas.getContext('2d')!, random = mulberry32(88), s = 128;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        c.fillStyle = `hsl(${38 + random() * 8} ${10 + random() * 6}% ${72 + random() * 7}%)`; c.fillRect(x * s, y * s, s, s); c.strokeStyle = 'rgba(90,88,80,.4)'; c.lineWidth = 2; c.strokeRect(x * s, y * s, s, s);
        const band = x === 0 || y === 0; if (!band) continue;
        c.fillStyle = '#48608a'; c.fillRect(x * s + 3, y * s + 3, s - 6, s - 6); c.save(); c.translate(x * s + 64, y * s + 64); c.strokeStyle = c.fillStyle = '#d6d2c2'; c.lineWidth = 5;
        if ((x + y) % 3 === 0) { c.fillStyle = '#c98f45'; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(18, 34); c.lineTo(0, 52); c.lineTo(-18, 34); c.fill(); } }
        else if ((x + y) % 3 === 1) for (const r of [14, 30, 46]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
        else for (let i = -2; i <= 2; i++) { c.beginPath(); for (let k = 0; k <= 12; k++) c.lineTo(-52 + k * 8.7, i * 20 + (k % 2 ? 7 : -7)); c.stroke(); }
        c.restore();
    }
    for (let i = 0; i < 9000; i++) { c.fillStyle = random() > .5 ? 'rgba(255,255,255,.1)' : 'rgba(60,56,48,.1)'; c.fillRect(random() * 1024, random() * 1024, 2.4, 2.4); }
    const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(300 / 36, 120 / 36); map.anisotropy = 8;
    return map;
}

const SHELTERS: Spot[] = Array.from({ length: 16 }, (_, i) => ({ at: [-53 + i % 4 * 6 + Math.sin(i * 5) * .6, 0, 6 + Math.floor(i / 4) * 6 + Math.cos(i * 3) * .5], turn: .6 + Math.sin(i * 9) * .5, size: 2.1, tint: i % 3 ? '#e6e2d6' : '#a9c4cf' }));

/** Eleven years on and more: brown daylight, ash that falls like snow, and one lamp. The tide comes and goes in the square. */
function Later({ id }: { id: string }) {
    const tide = useRef<THREE.Group>(null), far = useRef<THREE.PointLight>(null);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        if (tide.current) tide.current.position.y = (id === 'empty-shore' ? .5 : -.35) + Math.sin(t * .35) * .22;
        if (far.current) far.current.intensity = id === 'the-lamp' ? 210 + Math.sin(t * 7.3) * 9 : 0;
    });
    return <>
        <Mood top="#494a4e" horizon="#9c8d7e" sun="#e8cfae" cover={.94} clouds="bank" power={1.7} />
        <Particles count={520} area={90} height={34} color="#d6cfc4" size={.16} speed={.7} snow />
        <group ref={tide}><Sea color="#3f4a48" y={0} z={-6} size={300} depth={112} calm /></group>
        {id === 'eleven-years' && <Glow at={[3, 27.2, -66]} radius={1.1} color="#ffd9a0" intensity={3} />}
        {id === 'the-lamp' && <group position={[2.6, 0, 3.4]}>
            <mesh position-y={3.6} castShadow><cylinderGeometry args={[.12, .17, 7.2, 10]} /><meshStandardMaterial color="#5a4636" roughness={.9} /></mesh>
            <mesh position={[-.75, 7, 0]}><boxGeometry args={[1.7, .14, .14]} /><meshStandardMaterial color="#5a4636" roughness={.9} /></mesh>
            <mesh position={[-1.4, 6.05, 0]}><cylinderGeometry args={[.32, .4, .9, 14]} /><meshBasicMaterial color="#ffd08a" toneMapped={false} /></mesh>
            {[5.55, 6.56].map(y => <mesh key={y} position={[-1.4, y, 0]}><cylinderGeometry args={[.42, .46, .14, 14]} /><meshStandardMaterial color="#7a5a34" metalness={.6} roughness={.4} /></mesh>)}
        </group>}
        <pointLight ref={far} position={[1.2, 5.6, 4.4]} color="#ffc27a" intensity={0} distance={46} decay={1.7} />
    </>;
}

/** After the missiles, and in all the years behind them. */
const SILENT = new Set(['great-silence', 'eleven-years', 'the-lamp', 'empty-shore']);
export function Earth2100() {
    const { id, ending } = useStage();
    const silent = SILENT.has(id) || (ending?.startsWith('silent-earth') ?? false);
    const later = silent && id !== 'great-silence';
    const federation = id === 'federation-born';
    const upload = id === 'upload';
    const battle = id === 'coup-battle';
    const coup = id === 'raskin-moves';
    const launching = id === 'launch';
    const tents = useMemo(() => {
        const out: Placement[] = [];
        // the water point every family queues at
        out.push(b(-33, 3, 28, 3.4, 6, 3.4, '#3f8fb8'), b(-33, 6.3, 28, 3.8, 0.5, 3.8, '#e8ecee'), b(-33, 1.2, 25.8, 1.6, 0.3, 1, '#9aa0a8'));
        return out;
    }, []);
    const panels = useMemo(() => {
        const out: Placement[] = [];
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
            out.push(b(33 + c * 4.8, 1.5, 4 + r * 5.2, 4.2, 0.18, 3.2, '#1e3a66', [-0.5, 0, 0]));
            out.push(b(33 + c * 4.8, 0.6, 4.6 + r * 5.2, 0.3, 1.2, 0.3, '#aab2b8'));
        }
        return out;
    }, []);
    const paving = useMemo(adirePaving, []);
    useEffect(() => () => paving.dispose(), [paving]);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.05, -10]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 120]} />
                <meshStandardMaterial map={paving} color={silent ? '#5f5b55' : '#c9c7be'} roughness={0.8} userData={{ grain: 'mapped' }} />
            </mesh>
            {!silent && <InstancedBoxes glow={1.5} items={[b(-3.2, 0.1, 9, 0.28, 0.04, 56, '#64c8ff'), b(3.2, 0.1, 9, 0.28, 0.04, 56, '#64c8ff')]} />}
            {/* the seawall, with the raised sea behind it */}
            {[-103, 103].map(x => <Model key={`${x}-${silent}`} build={SEAWALL[+silent]} position={[x, 0, -61]} roughness={.8} metalness={.04} />)}
            <InstancedBoxes shadow items={[b(0, 24.6, -64, 72, 1.2, 7, silent ? '#4a4640' : '#8e8a80')]} />
            <SeaWindow silent={silent} />
            {!silent && !battle && <Lagoon/>}
            <Sea color={silent ? '#3a4a4a' : '#2a6a8a'} y={18} z={-380} size={900} depth={620} rough={silent} />
            {silent ? <Ruins /> : <Towers spots={battle ? FAR_SIDE : GARDEN_CITY} seed={12} metre={1.5} green lit={battle} frame="#e6ebe8" />}
            {!silent && <Turbines />}
            {/* the silo field the general wants to use */}
            <InstancedBoxes shadow items={[-30, -10, 10, 30].flatMap((x) => [b(x, 0.3, -50, 9, 0.6, 9, '#8a8a84'), b(x + 3.4, 1.2, -50, 1, 1.8, 1, '#c8432a')])} />
            {!launching && [-30, -10, 10, 30].map((x) => (
                <mesh key={x} position={[x, 0.7, -50]}><cylinderGeometry args={[3.2, 3.2, 0.4, 24]} /><meshStandardMaterial color="#52565a" metalness={0.6} roughness={0.4} /></mesh>
            ))}
            {launching && <>
                <Rockets build={buildMissile} flights={SILO_FLIGHTS} metre={1.7} power={.62} spread={.4} ground={11} trail={40} />
                <Rockets build={buildMissile} flights={FAR_FLIGHTS} metre={3} power={1.1} trail={34} ground={6} />
            </>}
            <Pavilion dark={silent} />
            <Planters spots={LAGOS_PLANTERS} dead={silent} />
            {!battle && !silent && <>
                <InstancedBoxes shadow items={tents} />
                <Many build={buildCampTent} spots={SHELTERS} roughness={.86} metalness={0} grain="none" />
                <InstancedBoxes items={panels} metal={0.5} />
                <Crowd spots={[{ at: [-42, 0, 32], count: 14, spread: 7, facing: 0.4 }, { at: [-40, 0, 2], count: 8, spread: 6, facing: 1.2 }, { at: [16, 0, 22], count: 5, spread: 4, facing: -1 }]} palette={citizens} seed={111} />
                <AirTraffic count={6} height={38} span={320} seed={7} />
                {[-17, 17].map((x) => <Flag key={x} position={[x, 0, -22]} kind="un" height={14} size={1.5} />)}
                <Lamps lit points={[[-9, 0, 18], [9, 0, 18], [-9, 0, -4], [9, 0, -4], [-30, 0, -14], [30, 0, -14]]} height={8} color="#e8ecee" />
            </>}
            {(coup || launching) && <Crowd spots={[{ at: [0, 0, -46], count: 26, spread: 26, facing: 0 }]} palette={['#3a3f46', '#2c3036', '#4a4f56']} seed={131} scale={4.4} />}
            {federation && <>
                {[-40, -28, 28, 40].map((x) => <Flag key={x} position={[x, 0, -18]} kind="earth" height={16} size={1.6} />)}
                <Crowd spots={[{ at: [0, 0, 14], count: 50, spread: 26, facing: Math.PI }]} palette={citizens} seed={113} />
                <Rockets build={buildShip} flights={SHIP_FLIGHT} metre={1.7} power={.5} width={2.4} trail={60} ground={50} />
            </>}
            {upload && <>
                {[-26, 26].map((x) => (
                    <group key={x}>
                        <InstancedBoxes glow={1.2} items={[b(x, 30, -40, 6, 60, 6, '#e8f6ff')]} />
                        <Glow at={[x, 64, -40]} radius={3} color="#64c8ff" intensity={3} />
                    </group>
                ))}
                <Crowd spots={[{ at: [-26, 0, -8], count: 30, spread: 6, facing: Math.PI }, { at: [26, 0, -8], count: 30, spread: 6, facing: Math.PI }]} palette={citizens} seed={117} march={1.6} />
            </>}
            {silent && !later && <>
                <Mood top="#3b2f36" horizon="#a8704e" sun="#ffae78" cover={.78} burnt />
                <MushroomCloud at={[-160, 0, -460]} size={1.3} />
                <MushroomCloud at={[140, 0, -560]} size={1.1} delay={3} />
                <SmokeColumn at={[-70, 60, -30]} height={50} color="#2e2a28" />
                <SmokeColumn at={[96, 50, -4]} height={50} color="#2e2a28" />
            </>}
            {later && <Later id={id} />}
            <hemisphereLight args={silent ? ['#b07a5a', '#2a201a', 0.35] : ['#eef4f6', '#6a7a6a', 0.2]} />
        </group>
    );
}
