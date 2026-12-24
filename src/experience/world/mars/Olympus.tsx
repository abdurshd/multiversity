/* Olympus Station, Mars, 2150: a town with a park under one great dome, and outside the glass the ice works, the solar fields, the ships and the mass driver. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, Color, DoubleSide, Group, MeshStandardMaterial, ShaderMaterial, SRGBColorSpace, Vector3, type Mesh } from 'three';
import { Mood } from '../../look/Mood';
import { Wood, type Planted } from '../../look/Wood';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { Crowd, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { groundNoise, softSprite } from '../textures';
import {
    buildBollard, buildBollardLight, buildCruiser, buildCruiserFire, buildDerrick, buildDish, buildDishFoot, buildDomeFrame, buildGreenhouse, buildGrowLamps, buildIce, buildLander, buildMesaRing, buildMoon, buildPanel, buildPod,
    buildRailBay, buildRock, buildRover, buildTown, buildTrestle, buildTunnel, buildVaultGlass, buildWaterTank,
} from './colony';

const REACH = 92, RISE = .66, M = 2.5;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLONISTS = ['future-man', 'future-woman', 'modern-woman-2', 'modern-man-3', 'future-woman', 'modern-man-2', 'modern-girl', 'future-man', 'modern-boy'];
const DRESS = ['#a8563a', '#d8c0a0', '#6e8a7a', '#e8e2d6', '#c98a4a', '#5f7484'], SUITS = ['#f0eee8', '#e2a060', '#dfe6e8', '#f0eee8'];
const plain = { roughness: .8, metalness: .05, grain: 'none' } as const, metal = { roughness: .42, metalness: .35, grain: 'none' } as const;

/** Panes that show themselves only where one looks along them, with the sun's glint. */
function Glass({ radius, tone = '#cfe6f2', dusk }: { radius: number; tone?: string; dusk: boolean }) {
    const paint = useMemo(() => new ShaderMaterial({
        transparent: true, depthWrite: false, side: DoubleSide,
        uniforms: { tone: { value: new Color(dusk ? '#7fa6d6' : tone) }, sun: { value: new Vector3(...(dusk ? DUSK : DAY)).normalize() } },
        vertexShader: 'varying vec3 vAt; varying vec3 vNormalAt; void main() { vec4 w = modelMatrix * vec4(position, 1.); vAt = w.xyz; vNormalAt = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: /* glsl */ `
            uniform vec3 tone; uniform vec3 sun; varying vec3 vAt; varying vec3 vNormalAt;
            void main() {
                vec3 eye = normalize(cameraPosition - vAt), n = normalize(vNormalAt) * (gl_FrontFacing ? 1. : -1.);
                float rim = pow(1. - abs(dot(eye, n)), 3.), glint = pow(max(dot(reflect(-eye, n), sun), 0.), 90.);
                gl_FragColor = vec4(tone * (.8 + glint * 3.), clamp(.035 + rim * .5 + glint * .7, 0., .85));
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    }), [tone, dusk]);
    useEffect(() => () => paint.dispose(), [paint]);
    return <mesh material={paint} renderOrder={3}><sphereGeometry args={[radius, 72, 28, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>;
}
const DAY: Vec3 = [-60, 60, 50], DUSK: Vec3 = [-46, 13, -120];

/** The plan of the park: lawns, beds of flowers, a ring road, radiating paths and a square of pale tiles. */
function parkPlan(square: boolean) {
    const canvas = document.createElement('canvas'), s = 2048; canvas.width = canvas.height = s;
    const c = canvas.getContext('2d')!, random = mulberry32(31), mid = s / 2, r = mid;
    c.fillStyle = '#b98a66'; c.fillRect(0, 0, s, s); c.translate(mid, mid);
    const disc = (radius: number, tone: string) => { c.fillStyle = tone; c.beginPath(); c.arc(0, 0, radius, 0, 7); c.fill(); };
    disc(r * .69, '#dcc7a8'); disc(r * .63, '#5d8a45');
    for (let i = 0; i < 26000; i++) { const a = random() * 6.3, d = Math.sqrt(random()) * r * .628; c.fillStyle = ['rgba(120,160,80,.35)', 'rgba(52,92,44,.35)', 'rgba(150,176,96,.25)'][i % 3]; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 3, 5); }
    for (let i = 0; i < 90; i++) { const a = random() * 6.3, d = (.42 + random() * .18) * r, tone = ['#e2574a', '#f0c75a', '#b65fa8', '#f4efe2'][i % 4]; for (let k = 0; k < 60; k++) { c.fillStyle = tone; c.beginPath(); c.arc(Math.cos(a) * d + (random() - .5) * 56, Math.sin(a) * d + (random() - .5) * 38, 2.4, 0, 7); c.fill(); } }
    const path = (a: number, wide: number) => { c.save(); c.rotate(a); c.fillStyle = '#cdb594'; c.fillRect(-wide / 2 - 5, 0, wide + 10, r); c.fillStyle = '#e4d2b6'; c.fillRect(-wide / 2, 0, wide, r); c.strokeStyle = 'rgba(120,90,60,.3)'; c.lineWidth = 2; for (let y = 0; y < r; y += 26) { c.beginPath(); c.moveTo(-wide / 2, y); c.lineTo(wide / 2, y); c.stroke(); } c.restore(); };
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) path(a, 150); for (const a of [.8, 2.35, -.8, -2.35]) path(a, 62);
    // the square: hexagonal tiles round a rust-red compass
    const hall = r * (square ? .33 : .2); disc(hall + 10, '#a9714c'); disc(hall, '#e7d7bd'); c.save(); c.beginPath(); c.arc(0, 0, hall, 0, 7); c.clip();
    for (let y = -26; y <= 26; y++) for (let x = -24; x <= 24; x++) { const px = (x + (y & 1) / 2) * 32, py = y * 27.7; c.fillStyle = `hsl(${30 + random() * 6} ${28 + random() * 12}% ${74 + random() * 9}%)`; c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(px + Math.sin(k * Math.PI / 3) * 17.4, py + Math.cos(k * Math.PI / 3) * 17.4); c.fill(); }
    c.strokeStyle = '#b5603a'; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, hall * .74, 0, 7); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, hall * .68, 0, 7); c.stroke();
    for (let k = 0; k < 16; k++) { c.save(); c.rotate(k * Math.PI / 8); c.fillStyle = k % 2 ? '#cf9a6c' : '#b5603a'; c.beginPath(); c.moveTo(0, hall * (k % 2 ? .4 : .64)); c.lineTo(hall * .07, 0); c.lineTo(-hall * .07, 0); c.fill(); c.restore(); }
    c.restore();
    for (let i = 0; i < 14000; i++) { c.fillStyle = random() > .5 ? 'rgba(255,240,220,.07)' : 'rgba(80,40,20,.08)'; c.fillRect((random() - .5) * s, (random() - .5) * s, 4, 4); }
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; return map;
}

/** Paving, houses, windows and glass of one dome. `clear` leaves out the houses at three sides so that one can see out. */
function Dome({ at = [0, 0, 0], radius, metre, seed, cells, rise = 1, dusk, square = false, far = false }: { at?: Vec3; radius: number; metre: number; seed: number; cells: number; rise?: number; dusk: boolean; square?: boolean; far?: boolean }) {
    const plan = useMemo(() => parkPlan(square), [square]), frame = useMemo(() => buildDomeFrame(radius, cells, radius * (far ? .0035 : .0022) + .04), [radius, cells, far]);
    const [town, paint, glow] = useMemo(() => {
        const paint = new MeshStandardMaterial({ vertexColors: true, roughness: .86 }), glow = new MeshStandardMaterial({ vertexColors: true, emissive: '#ffcf8c', emissiveIntensity: dusk ? 1.5 : .16, roughness: .3 });
        paint.userData.grain = glow.userData.grain = 'none';
        return [buildTown(radius, metre, seed, square), paint, glow] as const;
    }, [radius, metre, seed, square, dusk]);
    useEffect(() => () => plan.dispose(), [plan]);
    useEffect(() => () => { town.solid.dispose(); town.lit.dispose(); paint.dispose(); glow.dispose(); }, [town, paint, glow]);
    const trees = useMemo(() => {
        const random = mulberry32(seed * 7), out: Planted[] = [], n = square ? 46 : far ? 22 : 26;
        for (let i = 0; out.length < n && i < n * 8; i++) {
            const a = random() * Math.PI * 2, r = (square ? .44 + random() * .16 : .12 + random() * .5) * radius, x = Math.sin(a) * r, z = Math.cos(a) * r;
            // the avenue in front of the square stays open to the eye
            if (square && z > 0 && Math.abs(x) < 21) continue;
            if (Math.min(Math.abs(x), Math.abs(z)) < radius * .07 || out.some(t => Math.hypot(t.at[0] - x, t.at[2] - z) < radius * .07)) continue;
            const kind = Math.floor(random() * 5);
            out.push({ at: [x, 0, z], tall: metre * ([7, 5.4, 6.4, 7.6, 5][kind] + random() * 2), species: (['palm', 'linden', 'cypress', 'palm', 'oak'] as const)[kind], leaf: kind === 1 && random() < .5 ? '#d98a9c' : undefined });
        }
        return out;
    }, [seed, radius, metre, square, far]);
    return <group position={at}>
        <mesh rotation-x={-Math.PI / 2} position-y={.08} receiveShadow><circleGeometry args={[radius - .3, 96]} /><meshStandardMaterial map={plan} roughness={.9} userData-grain="none" /></mesh>
        <mesh geometry={town.solid} material={paint} castShadow receiveShadow /><mesh geometry={town.lit} material={glow} />
        <Wood trees={trees} far={far} shadow={!far} />
        <group scale={[1, rise, 1]}><Model build={frame} roughness={.5} metalness={.3} grain="none" /><Glass radius={radius - .05} dusk={dusk} /></group>
    </group>;
}

/** The first tree of Mars, a hundred years old, with lanterns in its branches and a bench round its trunk. */
const ELDER: Planted[] = [{ at: [-15, 0, -47], tall: 43, species: 'oak', girth: 1.25, leaf: '#6f9a45' }];
const LANTERNS: Spot[] = Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 5 + (i * 7 % 11) * 1.25; return { at: [-15 + Math.sin(a) * r, 13 + (i * 5 % 9) * 1.5, -47 + Math.cos(a) * r], size: 1.5 }; });
const BOLLARDS: Spot[] = [30, 37, 44, 51, 58].flatMap(d => [-1, 1].flatMap(s => [{ at: [s * 5.4, .08, d] as Vec3, size: M }, { at: [d, .08, s * 5.4] as Vec3, size: M }, { at: [-d, .08, s * 5.4] as Vec3, size: M }]));

function Park({ dusk, feast }: { dusk: boolean; feast: boolean }) {
    return <>
        <Wood trees={ELDER} shadow />
        <Many build={buildBollardLight} spots={LANTERNS} glow={dusk ? 2.6 : 1.1} shadow={false} />
        <mesh position={[-15, .5, -47]} castShadow receiveShadow><torusGeometry args={[6.2, .55, 8, 48]} /><meshStandardMaterial color="#e6d5bb" roughness={.8} /></mesh>
        <mesh position={[-15, .1, -47]} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[6, 40]} /><meshStandardMaterial color="#5a3d2c" roughness={1} /></mesh>
        {/* the pond, which every child on the planet has paddled in */}
        <mesh position={[34, .3, -36]} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[11.6, 64]} /><meshStandardMaterial color="#2c7f8e" roughness={.06} metalness={.25} userData-grain="none" /></mesh>
        <mesh position={[34, .25, -36]} rotation-x={Math.PI / 2} castShadow receiveShadow><torusGeometry args={[11.9, .62, 8, 64]} /><meshStandardMaterial color="#d9b48e" roughness={.8} /></mesh>
        <Many build={buildBollard} spots={BOLLARDS} {...plain} /><Many build={buildBollardLight} spots={BOLLARDS} glow={dusk ? 2.4 : 1} shadow={false} />
        <Model build={roverTaxi} position={[36, .08, 27]} rotation={[0, -2.2, 0]} scale={M} {...metal} />
        <Many build={podWhite} spots={PODS} {...plain} />
        <Model build={buildIce} position={[-36, .08, 19]} rotation={[0, .5, 0]} scale={2.1} roughness={.22} metalness={.05} grain="none" />
        {feast && <pointLight position={[0, 14, 4]} color="#ffc98a" intensity={420} distance={60} />}
        {dusk && <><pointLight position={[-13, 15, -38]} color="#ffbf78" intensity={620} distance={62} /><pointLight position={[8, 9, -4]} color="#ffd7a6" intensity={240} distance={42} /><pointLight position={[40, 12, 30]} color="#ffc288" intensity={260} distance={50} /></>}
    </>;
}
const roverTaxi = buildRover('#e2a05c'), roverWhite = buildRover(), podWhite = buildPod('#e9e4da');
const PODS: Spot[] = [{ at: [-42, .08, 8], turn: .3, size: 2.1 }, { at: [-44, .08, 16], turn: 1.2, size: 2.1, tint: '#e0a878' }, { at: [42, .08, 14], turn: -.4, size: 2.1, tint: '#a9c4cc' }];

// ─── Outside the glass ─────────────────────────────────────────────────────

const RIG: Vec3 = [-132, .05, 34];
const TANKS: Spot[] = [0, 1, 2].map(i => ({ at: [-120 + i * 9.4, .05, 52 + i * 2.4], turn: 1.2, size: M }));
const ICE: Spot[] = [[-118, 28, .4], [-113, 34, .9], [-141, 50, -.3]].map(([x, z, turn]) => ({ at: [x, .05, z], turn, size: M }));
const PANELS: Spot[] = Array.from({ length: 54 }, (_, i) => ({ at: [-196 + i % 9 * 16.5 + Math.floor(i / 9) * 3, .05, 100 + Math.floor(i / 9) * 13], turn: -.55, size: M }));
const VAULTS: Spot[] = [[-30, 122, .1], [-8, 126, 0], [14, 125, -.08]].map(([x, z, turn]) => ({ at: [x, .05, z], turn, size: M }));
const rocks = [3, 8, 14].map(buildRock);
const STONES: Spot[][] = [0, 1, 2].map(k => { const random = mulberry32(60 + k); return Array.from({ length: 60 }, () => { const a = random() * 6.3, r = 108 + random() ** .7 * 130, s = .5 + random() ** 4 * 5; return { at: [Math.sin(a) * r, 0, Math.cos(a) * r] as Vec3, turn: random() * 6, size: s }; }).filter(({ at: [x, , z] }) => !(x > 104 && Math.abs(z - 10) < 40) && !(x < -100 && z > 10 && z < 170)); });

/** Rovers on the road round the station, each with a tail of dust. */
function Traffic({ from, count }: { from: number; count: number }) {
    const cars = useRef<Group>(null), stop = useMemo(still, []);
    useFrame(({ clock }) => cars.current?.children.forEach((car, i) => { const a = from + i * Math.PI * 2 / count + (stop ? 0 : clock.elapsedTime * .035); car.position.set(Math.sin(a) * 111, .05, Math.cos(a) * 111); car.rotation.y = a + Math.PI / 2; }));
    return <group ref={cars}>{Array.from({ length: count }, (_, i) => <group key={i}>
        <Model build={i % 2 ? roverTaxi : roverWhite} scale={M} {...metal} />
        {[1, 2, 3, 4].map(k => <sprite key={k} position={[0, .8 + k * .7, -7 - k * 4]} scale={[5 + k * 3, 3 + k * 1.6, 1]}><spriteMaterial map={softSprite()} color="#dca074" opacity={.34 - k * .06} transparent depthWrite={false} /></sprite>)}
    </group>)}</group>;
}

/** The rail that throws cargo into orbit. While `firing`, its coils light one after another behind a glowing rock. */
function MassDriver({ start, end, firing }: { start: Vec3; end: Vec3; firing: boolean }) {
    const { mid, yaw, pitch, bays, feet, long } = useMemo(() => {
        const a = new Vector3(...start), way = new Vector3(...end).sub(a), long = way.length(), n = Math.floor(long / (9 * 2)), yaw = Math.atan2(way.x, way.z), pitch = Math.asin(way.y / long);
        const bays: Spot[] = Array.from({ length: n }, (_, i) => ({ at: [0, 0, (i + .5) * 18], size: 2 }));
        const feet = Array.from({ length: 6 }, (_, i) => { const p = a.clone().addScaledVector(way, (i + .8) / 6.4); return { at: [p.x, 0, p.z] as Vec3, high: p.y - 4.6 }; });
        return { mid: a.toArray() as Vec3, yaw, pitch, bays, feet, long };
    }, [start, end]);
    const rock = useRef<Mesh>(null), stop = useMemo(still, []);
    useFrame(({ clock }) => { if (rock.current) { const t = stop ? .5 : clock.elapsedTime * .42 % 1; rock.current.position.set(0, 3, t * t * long * 1.5); rock.current.visible = firing; } });
    return <>
        <group position={mid} rotation={[0, yaw, 0]}><group rotation={[-pitch, 0, 0]}>
            <Many build={buildRailBay} spots={bays} {...metal} />
            <mesh ref={rock}><icosahedronGeometry args={[2.6, 1]} /><meshStandardMaterial color="#ffb060" emissive="#ff7a2a" emissiveIntensity={3.4} /><pointLight color="#ff9a4a" intensity={900} distance={70} /></mesh>
        </group></group>
        {feet.map(({ at, high }) => <Trestle key={at[2]} at={at} high={high} turn={yaw} />)}
    </>;
}
function Trestle({ at, high, turn }: { at: Vec3; high: number; turn: number }) {
    const build = useMemo(() => buildTrestle(high / 2), [high]);
    return high > 3 ? <Model build={build} position={at} rotation={[0, turn, 0]} scale={2} {...metal} /> : null;
}

function Moons() {
    return <>
        <group position={[-250, 250, -470]} scale={17} rotation={[.2, .5, .3]}><Model build={buildMoon} roughness={1} metalness={0} grain="none" /></group>
        <mesh position={[140, 285, -560]}><sphereGeometry args={[4.4, 20, 14]} /><meshStandardMaterial color="#d8c8b4" emissive="#8a7a68" emissiveIntensity={.5} fog={false} /></mesh>
    </>;
}

/** Whirls of dust that wander over the plain. */
function DustDevil({ at, high }: { at: Vec3; high: number }) {
    const group = useRef<Group>(null), stop = useMemo(still, []);
    useFrame(({ clock }) => { const g = group.current; if (!g) return; const t = stop ? 3 : clock.elapsedTime; g.position.set(at[0] + Math.sin(t * .05) * 40, 0, at[2] + Math.cos(t * .04) * 24); g.children.forEach((s, i) => { const h = i / 19, a = t * 2.6 + i * 1.9, r = 1.5 + h * 7; s.position.set(Math.cos(a) * r + Math.sin(t * .6 + h * 3) * h * 8, h * high + 2, Math.sin(a) * r); s.scale.setScalar(7 + h * 17); }); });
    return <group ref={group}>{Array.from({ length: 20 }, (_, i) => <sprite key={i}><spriteMaterial map={softSprite()} color="#e0a67c" transparent opacity={.24 - i * .006} depthWrite={false} /></sprite>)}</group>;
}

const FLEET: Spot[] = [{ at: [-74, 118, -170], turn: 1.1, size: .95 }, { at: [30, 136, -210], turn: 1.25, size: 1.15 }, { at: [118, 112, -190], turn: 1.0, size: .9 }, { at: [-20, 176, -330], turn: 1.2, size: 1 }];

/** Dust that the engines drive out over the ground. */
const BLAST = Array.from({ length: 16 }, (_, i) => ({ x: Math.sin(i * 2.4) * (7 + i * 1.5), z: Math.cos(i * 2.4) * (7 + i * 1.5), size: 16 + i * 1.3 }));

/** A ship climbing on a white flame. */
function Departure({ at }: { at: Vec3 }) {
    const ship = useRef<Group>(null), stop = useMemo(still, []);
    useFrame(({ clock }) => { if (ship.current) { const t = stop ? 5 : Math.max(0, clock.elapsedTime % 22 - 2); ship.current.position.set(at[0], at[1] + t * t * .8, at[2]); } });
    return <>
        <group ref={ship} position={at}><Model build={landerRed} scale={M} {...metal} />
            <mesh position={[0, -7, 0]} rotation-x={Math.PI}><coneGeometry args={[4, 26, 20, 1, true]} /><meshBasicMaterial color={[2.4, 2, 1.7]} transparent opacity={.75} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} /></mesh>
            <pointLight position={[0, -8, 0]} color="#ffd9b0" intensity={2600} distance={160} />
        </group>
        {BLAST.map(({ x, z, size }) => <sprite key={x} position={[at[0] + x, size * .16, at[2] + z]} scale={[size, size * .42, 1]}><spriteMaterial map={softSprite()} color="#c99a7c" transparent opacity={.3} depthWrite={false} /></sprite>)}
    </>;
}
const landerWhite = buildLander('#2f5d8a'), landerRed = buildLander();
const tunnel = buildTunnel(8);

const RAIL = { start: [124, 7, 22] as Vec3, end: [170, 74, -190] as Vec3 }, RAIL_FIELD = { start: [70, 7, -34] as Vec3, end: [120, 78, -250] as Vec3 };

export function Mars2150() {
    const { id, ending } = useStage();
    const conquered = id === 'mars-taken' || ending === 'sol-hegemony', firing = id === 'rocks-fall' || ending === 'silent-earth-mars', battle = id === 'mars-battle', twin = id === 'twin-worlds';
    const dusk = conquered || firing || twin, blockade = battle || conquered || id === 'blockade' || id === 'mars-choice', town: Vec3 = battle ? [-30, 0, -235] : [0, 0, 0];
    const soil = useMemo(() => groundNoise('#c98f62', [44, 44]), []);
    return <group>
        {dusk && <Mood top="#3a3540" horizon="#8c7067" sun="#4796ff" cover={0} sunAt={DUSK} />}
        <mesh receiveShadow position={[0, .03, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[182, 72]} /><meshStandardMaterial map={soil} color="#dca67c" roughness={1} /></mesh>
        <Model build={buildMesaRing} position={[0, -.2, 0]} roughness={1} metalness={0} grain="none" />
        <Moons /><DustDevil at={[-250, 0, -120]} high={70} /><DustDevil at={[190, 0, 170]} high={46} />
        <group position={town}>
            <Dome radius={REACH} metre={M} rise={RISE} seed={5} cells={9} dusk={dusk} square />
            <Park dusk={dusk} feast={twin} />
            {([[0, 94, 0], [94, 0, Math.PI / 2], [-94, 0, -Math.PI / 2]] as const).map(([x, z, turn]) => <Model key={`${x}`} build={tunnel} position={[x, .05, z]} rotation={[0, turn + Math.PI / 2, 0]} scale={M} {...plain} />)}
        </group>
        {battle ? <>
            <Dome at={[-150, 0, -160]} radius={40} metre={1.7} seed={11} cells={5} dusk={false} far />
            <Model build={landerWhite} position={[-84, 0, 70]} scale={M} {...metal} /><Model build={landerWhite} position={[92, 0, 58]} rotation={[0, .5, 0]} scale={M} {...metal} />
        </> : <>
            <Dome at={[-158, 0, -66]} radius={46} metre={1.7} seed={11} cells={5} dusk={dusk} far />
            <Dome at={[-64, 0, -168]} radius={58} metre={1.9} seed={23} cells={6} dusk={dusk} far />
            <Dome at={[58, 0, -176]} radius={44} metre={1.7} seed={37} cells={5} dusk={dusk} far />
            {/* the ice works */}
            <Model build={buildDerrick} position={RIG} rotation={[0, .5, 0]} scale={M} {...metal} />
            <Many build={buildWaterTank} spots={TANKS} {...plain} /><Many build={buildIce} spots={ICE} roughness={.2} metalness={.05} grain="none" />
            <Model build={roverWhite} position={[-108, .05, 62]} rotation={[0, 2.3, 0]} scale={M} {...metal} />
            <Crowd spots={ICE_CREW} palette={SUITS} kinds={['spacesuit']} seed={12} scale={4.5} />
            <Many build={buildPanel} spots={PANELS} roughness={.3} metalness={.4} grain="none" />
            <Many build={buildGreenhouse} spots={VAULTS} {...plain} both /><Many build={buildGrowLamps} spots={VAULTS} glow={1.6} shadow={false} />
            {VAULTS.map(({ at, turn }) => <VaultGlass key={at[0]} at={at} turn={turn ?? 0} />)}
            <Model build={buildDishFoot} position={[52, .05, 118]} scale={M * 1.3} {...plain} /><Model build={buildDish} position={[52, 13.6, 118]} rotation={[0, .9, 0]} scale={M * 1.3} roughness={.5} metalness={.1} grain="none" both />
            <Traffic from={2.3} count={4} />
            {twin ? <Departure at={[128, 0, 128]} /> : <Model build={landerRed} position={[128, 0, 128]} rotation={[0, .6, 0]} scale={M} {...metal} />}
            <Model build={conquered ? landerWhite : landerRed} position={[82, 0, 160]} rotation={[0, -.4, 0]} scale={M} {...metal} />
            <Crowd spots={PAD_CREW} palette={SUITS} kinds={['spacesuit']} seed={18} scale={4.5} stroll={12} />
            {STONES.map((spots, i) => <Many key={i} build={rocks[i]} spots={spots} roughness={1} metalness={0} grain="none" />)}
            <Flag position={[11, 0, -21]} kind={conquered ? 'earth' : 'mars'} height={13} size={1.4} />
            {(twin || conquered) && <Flag position={[-7, 0, -21]} kind="earth" height={13} size={1.4} />}
            {conquered ? <Crowd spots={MARINES} palette={['#9aa6b4', '#8793a4']} kinds={['spacesuit-armed']} seed={41} scale={4.6} /> : <Crowd spots={firing ? FEW : twin ? DANCE : HEARERS} palette={DRESS} kinds={COLONISTS} seed={121} scale={4.4} festive={twin} />}
            {!conquered && !firing && <Crowd spots={WALKERS} palette={DRESS} kinds={COLONISTS} seed={71} scale={4.4} stroll={20} />}
        </>}
        <MassDriver {...(battle ? RAIL_FIELD : RAIL)} firing={firing || battle} />
        {blockade && <><Many build={buildCruiser} spots={FLEET} roughness={.45} metalness={.3} grain="none" shadow={false} /><Many build={buildCruiserFire} spots={FLEET} glow={2.4} shadow={false} /></>}
        <hemisphereLight args={dusk ? ['#7c8fb8', '#5a3428', .5] : ['#f0c8a8', '#7a4a30', .5]} />
    </group>;
}
const ICE_CREW: { at: Vec3; count: number; spread: number; facing: number }[] = [{ at: [-122, .05, 34], count: 6, spread: 12, facing: .4 }, { at: [-136, .05, 48], count: 4, spread: 8, facing: 2 }];
const PAD_CREW = [{ at: [112, .05, 118] as Vec3, count: 5, spread: 10, facing: .8 }, { at: [70, .05, 142] as Vec3, count: 4, spread: 9, facing: 2 }];
const HEARERS = [{ at: [-10, .05, -7] as Vec3, count: 11, spread: 13, facing: 2.5 }, { at: [16, .05, -8] as Vec3, count: 11, spread: 12, facing: -2.5 }, { at: [2, .05, 11] as Vec3, count: 12, spread: 20, facing: Math.PI }, { at: [-24, .05, -34] as Vec3, count: 5, spread: 9, facing: .7 }, { at: [30, .05, -21] as Vec3, count: 5, spread: 10, facing: 2.7 }];
const DANCE = [{ at: [-9, .05, -6] as Vec3, count: 14, spread: 15, facing: .6 }, { at: [16, .05, -4] as Vec3, count: 14, spread: 15, facing: -.6 }, { at: [2, .05, 14] as Vec3, count: 14, spread: 24, facing: Math.PI }], FEW = [{ at: [-12, .05, -10] as Vec3, count: 7, spread: 12, facing: 1.2 }, { at: [18, .05, 0] as Vec3, count: 5, spread: 12, facing: -.6 }];
const MARINES = [{ at: [-10, .05, -20] as Vec3, count: 6, spread: 9, facing: .1 }, { at: [16, .05, -20] as Vec3, count: 6, spread: 9, facing: -.1 }, { at: [-26, .05, -6] as Vec3, count: 6, spread: 10, facing: .8 }];
const WALKERS = [{ at: [-34, .05, -4] as Vec3, count: 5, spread: 8, facing: 1.5 }, { at: [30, .05, 6] as Vec3, count: 5, spread: 8, facing: 0 }, { at: [2, .05, 42] as Vec3, count: 4, spread: 7, facing: 0 }];

function VaultGlass({ at, turn }: { at: Vec3; turn: number }) {
    const shape = useMemo(buildVaultGlass, []); useEffect(() => () => shape.dispose(), [shape]);
    return <mesh geometry={shape} position={at} rotation-y={turn} scale={M}><meshStandardMaterial color="#ffd9ee" transparent opacity={.17} roughness={.05} metalness={.3} side={DoubleSide} depthWrite={false} userData-grain="none" /></mesh>;
}
