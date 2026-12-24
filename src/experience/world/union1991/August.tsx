/* The White House on the river, 19 to 21 August 1991, in metres: tanks on the embankment at noon, the barricades in the
   night rain, and the morning after. The building stands to +z, the water and the armour to -z. */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, CircleGeometry, DoubleSide, PlaneGeometry, SRGBColorSpace, type Group, type LineSegments, type Mesh } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Vec3 } from '../../types';
import { Mood } from '../../look/Mood';
import { Sea } from '../../look/Sea';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { Building } from '../Building';
import { Houses } from '../Houses';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { gather, type Knot } from '../gather';
import { Fire, mulberry32 } from '../parts';
import { canvasTexture, groundNoise, softSprite } from '../textures';
import { buildTrolleybus } from '../vehicles';
import { buildFightingVehicle, buildMainTank } from './armour';
import { buildBarricade, buildCampThings, buildFlowers, buildLeaflets, FLAMES, umbrellas } from './barricade';
import { buildBookTower, buildForecourt, buildHotelTower, buildWhiteHouse, MASTS, QUARTER } from './whiteHouse';

const METRE = 1.75, SIZE = .97;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const blueBus = () => buildTrolleybus('#e4dfcd', '#2d5a86'), redBus = () => buildTrolleybus('#e6dcc3', '#8e3630');

// ─── People ─────────────────────────────────────────────────────────────────
const TOWN = ['modern-man-1', 'modern-woman-1', 'modern-man-2', 'modern-woman-6', 'modern-man-6', 'modern-woman-2', 'modern-man-7', 'modern-woman-7', 'modern-man-8', 'cap-man', 'modern-woman-3'];
const CLOTHES = ['#5d7391', '#8a5a4a', '#5f7a66', '#b0925f', '#6a6480', '#93433f', '#8f9396', '#41556b', '#a58a70', '#3f6a70'];
const people = (knots: Knot[], seed: number, clear?: [number, number, number][]) => gather(knots, seed, TOWN, CLOTHES, clear);

/** Shoulder to shoulder in the gap, two rows deep, looking at the armour. */
const CHAIN: Member[] = Array.from({ length: 19 }, (_, i): Member => {
    const back = i > 9;
    return { kind: TOWN[(i * 5 + 1) % 11], position: [2.9 + (i % 10) * .69 + (back ? .34 : 0), .02, -9.7 + (back ? .72 : 0) + Math.sin(i * 1.9) * .07], facing: Math.PI + Math.sin(i * 2.7) * .16, size: .95 + i * 7 % 10 * .011, tint: CLOTHES[i * 3 % 10], clip: i % 4 === 1 ? 'look' : 'breathe', phase: i * 1.37 % 9 };
});
const FIRES: [number, number][] = [[-15, 9], [12, 12], [2, 21]];
const GUARD = people([
    ...FIRES.map(([x, z]): Knot => ({ at: [x, z], count: 7, wide: 5, deep: 5, facing: 0, mood: 'round' })),
    { at: [-4, -5.4], count: 11, wide: 14, deep: 3.4, facing: Math.PI }, { at: [13, -5.6], count: 8, wide: 7, deep: 3.2, facing: Math.PI }, { at: [6, -4.6], count: 7, wide: 6.5, deep: 3, facing: Math.PI },
    { at: [-9, 5.6], count: 5, wide: 3.6, deep: 1.6, facing: Math.PI, mood: 'round' }, { at: [13.6, 5], count: 5, wide: 4, deep: 3, facing: .4, mood: 'round' },
    { at: [-25, 24], count: 12, wide: 12, deep: 12, facing: 2.4 }, { at: [22, 27], count: 12, wide: 14, deep: 10, facing: -2.6 }, { at: [0, 36], count: 14, wide: 26, deep: 8, facing: Math.PI },
], 19);
const KEEPING: Knot[] = [{ at: [-9, 3], count: 2, wide: 1.6, deep: .3, facing: 0, clip: 'present' }];
const NIGHT_FOLK = [...GUARD, ...people(KEEPING, 4)];
const NOON_FOLK = people([
    { at: [0, 5.4], count: 24, wide: 15, deep: 5.4, facing: 0, mood: 'eager' }, { at: [-9.5, 11], count: 13, wide: 6, deep: 9, facing: 1.5, mood: 'eager' }, { at: [7.6, 11], count: 13, wide: 6, deep: 9, facing: -1.5, mood: 'eager' },
    { at: [0, 19], count: 16, wide: 18, deep: 6, facing: Math.PI, mood: 'eager' }, { at: [-20, -3], count: 9, wide: 9, deep: 6, facing: Math.PI }, { at: [18, -2], count: 9, wide: 10, deep: 6, facing: Math.PI },
], 71);
const GLAD_FOLK = people([
    { at: [3, -2], count: 26, wide: 17, deep: 9, facing: Math.PI, mood: 'eager' }, { at: [-13, 3], count: 14, wide: 9, deep: 9, facing: 2.6, mood: 'eager' }, { at: [15, 5], count: 14, wide: 9, deep: 9, facing: -2.6, mood: 'eager' },
    { at: [-1, 14], count: 14, wide: 20, deep: 7, facing: Math.PI, mood: 'eager' }, ...FIRES.map(([x, z]): Knot => ({ at: [x, z], count: 4, wide: 5, deep: 5, facing: 0, mood: 'round' })),
], 38, [[-2.6, -5.8, 2.3], [-4.4, -3, 1.5], [-6, 3.6, 2.6], [-1.5, 12, 3.6]]);
/** They stand quietly by the flowers. */
const MOURNERS = people([{ at: [-2.4, -3.2], count: 5, wide: 3.4, deep: 1, facing: Math.PI, clip: 'breathe' }, { at: [.6, -5.8], count: 3, wide: 1, deep: 2, facing: -1.6, clip: 'breathe' }], 5, [[-4.6, -3, 1.3]]);
const STRIKE_FOLK = people([
    { at: [0, 8], count: 34, wide: 24, deep: 12, facing: Math.PI, mood: 'eager' }, { at: [-18, 0], count: 14, wide: 9, deep: 14, facing: 2.6 }, { at: [18, 2], count: 14, wide: 9, deep: 14, facing: -2.6 }, { at: [0, 24], count: 26, wide: 34, deep: 10, facing: Math.PI, mood: 'eager' },
], 57);
/** Those who did not go home when the way was opened. */
const FEW_FOLK = people([{ at: [-16, 6], count: 8, wide: 6, deep: 8, facing: 1.3 }, { at: [19, 8], count: 6, wide: 5, deep: 8, facing: -1.4 }], 83);
const FILES: Knot[] = [-1, 1].map((s): Knot => ({ at: [s * 17, 52], count: 14, wide: 26, deep: 1.6, facing: Math.PI, kinds: ['soldat-1991'], tints: ['#ffffff'], clip: 'idle' }));
const CORDON = people(FILES, 12);
const CREWS_TALKING: Member[] = [
    { kind: 'soldat-1991', position: [8.4, .02, -15.6], facing: 2.6 + Math.PI, clip: 'listen', size: .97 }, { kind: 'soldat-1991', position: [11, .02, -15.9], facing: -.4, clip: 'think', size: .96, phase: 3 },
    { kind: 'modern-woman-6', position: [8.9, .02, -14.2], facing: Math.PI - .5, tint: '#93433f', clip: 'talk', phase: 1 }, { kind: 'modern-man-6', position: [10.4, .02, -14.1], facing: Math.PI + .2, tint: '#5d7391', clip: 'present', phase: 2 },
    { kind: 'suit-elder', position: [11.8, .02, -14.6], facing: Math.PI + .7, tint: '#8f8a80', clip: 'talk2', phase: 4 }, { kind: 'modern-woman-2', position: [7.5, .02, -15.2], facing: 1.9, tint: '#5f7a66', clip: 'nod', phase: 5 },
];

const COVERS = ['#23262b', '#7a2f35', '#2f4d6a', '#3d5a45', '#8a7a4c', '#51435f'];
const WET: [number, number, string][] = [...GUARD, ...CHAIN.slice(10)].filter((_, i) => i % 4 === 1).map((m, i) => [m.position[0] + .16, m.position[2] + .05, COVERS[i % 6]]);
const covers = umbrellas(WET);

/** Light in wet air: bright in the middle, gone at the edge. */
const halo = () => canvasTexture('halo-1991', 128, (ctx, size) => {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [at, a] of [[0, 1], [.05, .8], [.13, .34], [.3, .12], [.6, .03], [1, 0]]) g.addColorStop(at, `rgba(255,255,255,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
});

// ─── Small things ───────────────────────────────────────────────────────────
/** White, blue and red on a pole, moving in the wind. */
function Tricolour({ at, turn = 0, wide = 2.4, pole = 4.4, lean = 0 }: { at: Vec3; turn?: number; wide?: number; pole?: number; lean?: number }) {
    const cloth = useRef<Mesh>(null), still = useMemo(calm, []);
    const shape = useMemo(() => new PlaneGeometry(wide, wide * .62, 16, 6).translate(wide / 2, 0, 0), [wide]);
    const map = useMemo(() => {
        const c = document.createElement('canvas'); c.width = 96; c.height = 60;
        const g = c.getContext('2d')!;
        ['#e9e9e6', '#3a63a8', '#b52b33'].forEach((fill, i) => { g.fillStyle = fill; g.fillRect(0, i * 20, 96, 20); });
        for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(20,24,34,${.05 + i % 3 * .03})`; g.fillRect(i * 11 + 3, 0, 4, 60); }
        const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
    }, []);
    useEffect(() => () => { shape.dispose(); map.dispose(); }, [shape, map]);
    useFrame(({ clock }) => {
        const p = cloth.current?.geometry.attributes.position; if (!p) return;
        const t = still ? 1 : clock.elapsedTime * 3.4 + at[0];
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = x / wide; p.setZ(i, Math.sin(x * 3.1 - t) * .16 * k * wide * .5 + Math.sin(p.getY(i) * 2 + t * .7) * .06 * k); }
        p.needsUpdate = true; cloth.current?.geometry.computeVertexNormals();
    });
    return <group position={at} rotation={[lean, turn, 0]}>
        <mesh position-y={pole / 2} castShadow><cylinderGeometry args={[.025, .032, pole, 8]} /><meshStandardMaterial color="#7a5b3b" roughness={.7} /></mesh>
        <mesh ref={cloth} geometry={shape} position={[.03, pole - wide * .33, 0]} castShadow><meshStandardMaterial map={map} side={DoubleSide} roughness={.85} /></mesh>
    </group>;
}

/** A painted sheet hung on a bus or carried between two poles. */
function Sheet({ words, at, size, turn = 0, poles = false }: { words: string; at: Vec3; size: [number, number]; turn?: number; poles?: boolean }) {
    const map = useMemo(() => {
        const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * size[1] / size[0]);
        const g = c.getContext('2d')!; g.fillStyle = '#e6e1d3'; g.fillRect(0, 0, c.width, c.height);
        for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(90,80,60,${.03 + i % 4 * .015})`; g.fillRect(i * 77 + 9, 0, 26, c.height); }
        g.fillStyle = '#8f2422'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${Math.round(c.height * .62)}px "Arial Narrow", Arial, sans-serif`; g.fillText(words, 512, c.height * .54, 960);
        const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
    }, [words, size]);
    useEffect(() => () => map.dispose(), [map]);
    return <group position={at} rotation-y={turn}>
        <mesh castShadow><planeGeometry args={size} /><meshStandardMaterial map={map} side={DoubleSide} roughness={.9} /></mesh>
        {poles && [-1, 1].map(s => <mesh key={s} position={[s * size[0] / 2, -.8, -.03]}><cylinderGeometry args={[.022, .026, size[1] + 1.7, 7]} /><meshStandardMaterial color="#7a5b3b" /></mesh>)}
    </group>;
}
const LONG: [number, number] = [6.4, .9], SHORT: [number, number] = [4.2, .8];

/** Two headlamps with their glow and the wet light in front of them. */
function Beams({ wide = .98, y = 1.33, z = 3 }: { wide?: number; y?: number; z?: number }) {
    const glow = halo();
    return <>
        {[-wide, wide].map(x => <group key={x} position={[x, y, z]}>
            <mesh><circleGeometry args={[.11, 16]} /><meshBasicMaterial color="#fff3cf" /></mesh>
            <sprite scale={[3.4, 3.4, 1]} position-z={.12}><spriteMaterial map={glow} color="#ffe6b0" transparent opacity={.85} depthWrite={false} blending={AdditiveBlending} /></sprite>
        </group>)}
        <mesh position={[0, .045, z + 4.2]} rotation-x={-Math.PI / 2}><planeGeometry args={[5, 9]} /><meshBasicMaterial map={softSprite()} color="#ffdf9e" transparent opacity={.2} depthWrite={false} blending={AdditiveBlending} /></mesh>
    </>;
}

/** Something heavy that rolls from one place to another once, then stands. */
function Rolling({ from, to, turn, seconds, children }: { from: Vec3; to: Vec3; turn: number; seconds: number; children: ReactNode }) {
    const body = useRef<Group>(null), start = useRef<number | null>(null), still = useMemo(calm, []);
    useFrame(({ clock }) => {
        if (!body.current) return;
        start.current ??= clock.elapsedTime;
        const k = still ? 1 : Math.min(1, (clock.elapsedTime - start.current) / seconds), e = k * (2 - k);
        body.current.position.set(from[0] + (to[0] - from[0]) * e, k < 1 ? Math.sin(clock.elapsedTime * 21) * .008 : 0, from[2] + (to[2] - from[2]) * e);
    });
    return <group ref={body} position={from} rotation-y={turn}>{children}</group>;
}

function Tank({ lights = false }: { lights?: boolean }) {
    return <><Model build={buildMainTank} roughness={.5} metalness={.16} />{lights && <Beams />}</>;
}
function Carrier({ lights = false }: { lights?: boolean }) {
    return <><Model build={buildFightingVehicle} roughness={.5} metalness={.16} />{lights && <Beams wide={.92} y={1.34} z={2.25} />}</>;
}

/** Rain that falls round the people, and the rings it leaves on the asphalt. */
function Downpour() {
    const still = useMemo(calm, []), lines = useRef<LineSegments>(null);
    const drops = useMemo(() => { const rand = mulberry32(20); return Array.from({ length: 1500 }, () => [rand() * 62 - 31, rand() * 13, rand() * 62 - 26]); }, []);
    const strip = useMemo(() => new Float32Array(drops.length * 6), [drops]);
    useFrame(({ clock }) => {
        const p = lines.current?.geometry.attributes.position; if (!p) return;
        const t = still ? 3 : clock.elapsedTime * 11;
        drops.forEach(([x, h, z], i) => { const y = 13 - (h + t) % 13; strip.set([x + y * .1, y, z, x + y * .1 + .045, y + .42, z], i * 6); });
        p.needsUpdate = true;
    });
    return <lineSegments ref={lines} frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[strip, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#c4d2dc" transparent opacity={.24} depthWrite={false} />
    </lineSegments>;
}

const POOLS = () => {
    const rand = mulberry32(44);
    return mergeGeometries(Array.from({ length: 34 }, () => {
        const g = new CircleGeometry(.7 + rand() * 2.1, 26), p = g.attributes.position, k = rand() * 9;
        for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), f = 1 + Math.sin(a * 2 + k) * .24 + Math.sin(a * 3 + k * 2) * .14; p.setXY(i, p.getX(i) * f * 1.5, p.getY(i) * f * .8); }
        return g.rotateX(-Math.PI / 2).translate(rand() * 60 - 30, 0, rand() * 60 - 32);
    }));
};

const FAR_TREES: Planted[] = Array.from({ length: 26 }, (_, i): Planted => ({ at: [(i % 2 ? 1 : -1) * (40 + i * 5 % 17), 0, -26 + i * 4.2], tall: 8 + i * 3 % 4, species: 'linden' }));

/** Lamps on the masts: a warm head, a halo and a pool on the ground. */
function StreetLight() {
    const glow = halo();
    return <>{MASTS.flatMap(([x, z]) => [-1, 1].map(s => <sprite key={`${x} ${z} ${s}`} position={[x + s * 1.9, 9.1, z]} scale={[5, 5, 1]}><spriteMaterial map={glow} color="#ffcf88" transparent opacity={.8} depthWrite={false} blending={AdditiveBlending} /></sprite>))}</>;
}

type Hour = 'noon' | 'night' | 'dawn' | 'grey' | 'day';
interface Act { hour: Hour; walled: boolean; armour: 'column' | 'waiting' | 'talking' | 'inside' | 'leaving' | 'none'; folk: Member[]; rain: boolean }

/** What the place looks like at each step of the story. */
function act(id: string, line: number, ending: string | null): Act {
    if (ending === 'committee') return { hour: 'grey', walled: false, armour: 'inside', folk: FEW_FOLK, rain: true };
    if (id === 'coup' && line < 2) return { hour: 'noon', walled: false, armour: 'column', folk: NOON_FOLK, rain: false };
    if (id === 'night-crews') return { hour: 'night', walled: true, armour: 'talking', folk: NIGHT_FOLK, rain: true };
    if (id === 'dawn') return { hour: 'dawn', walled: true, armour: 'leaving', folk: GLAD_FOLK, rain: false };
    if (id === 'night-opened') return { hour: 'night', walled: true, armour: 'inside', folk: FEW_FOLK, rain: true };
    if (id === 'morning-choice') return { hour: 'grey', walled: true, armour: 'inside', folk: FEW_FOLK, rain: false };
    if (id === 'strike-bridge') return { hour: 'day', walled: true, armour: 'none', folk: STRIKE_FOLK, rain: false };
    return { hour: 'night', walled: true, armour: 'waiting', folk: NIGHT_FOLK, rain: true };
}

export function August1991() {
    const { id, line, ending } = useStage();
    const { hour, walled, armour, folk, rain } = act(id, line, ending);
    const pools = useMemo(POOLS, []);
    const night = hour === 'night', chain = night && armour !== 'inside';
    const wet = rain || hour === 'dawn' || hour === 'grey';
    return <group scale={METRE}>
        {hour === 'noon' && <Mood top="#5f7f9f" horizon="#c9cfd0" sun="#fff0d2" cover={.62} night={false} />}
        {hour === 'day' && <Mood top="#4f7fae" horizon="#d3d6d0" sun="#fff0d2" cover={.4} night={false} />}
        {hour === 'dawn' && <Mood top="#4c6485" horizon="#edbd92" sun="#ffc993" cover={.45} night={false} />}
        {hour === 'grey' && <Mood top="#59646e" horizon="#a3a9ab" sun="#d9dee0" cover={.92} night={false} />}
        {!night && <directionalLight position={hour === 'dawn' ? [-60, 26, -70] : [-50, 70, -60]} color={hour === 'dawn' ? '#ffc48c' : hour === 'grey' ? '#cfd8df' : '#fff1d8'} intensity={hour === 'grey' ? 1.1 : 2.1} />}
        {!night && <hemisphereLight args={['#cfdbe6', '#77766c', hour === 'grey' ? .7 : .9]} />}
        {night && <hemisphereLight args={['#5a6d92', '#352c27', .8]} />}

        <mesh position={[0, .012, 20]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[250, 122]} /><meshStandardMaterial map={groundNoise(wet ? '#50565a' : '#6e6e6a', [30, 15], 23, 'asphalt')} roughness={wet ? .4 : .88} /></mesh>
        {wet && <mesh geometry={pools} position-y={.024} receiveShadow><meshStandardMaterial color="#1b242c" roughness={.04} transparent opacity={.74} depthWrite={false} userData-grain="none" /></mesh>}
        <Sea color={night ? '#141d28' : '#4d6470'} y={.06} x={0} z={-88} size={300} depth={92} calm />

        <Building build={buildForecourt} />
        <Building build={buildWhiteHouse} at={[0, 0, 88]} turn={Math.PI} lit={night ? .16 : .04} clean />
        <Building build={buildBookTower} at={[-66, 0, 98]} turn={Math.PI - .5} lit={night ? .2 : .05} clean />
        <Building build={buildHotelTower} at={[34, 0, -186]} lit={night ? .5 : .08} />
        <Houses list={QUARTER} metre={METRE} lit={night ? .38 : .08} />
        <Wood trees={FAR_TREES} />
        {night && <StreetLight />}
        {night && <pointLight position={[0, 9, 62]} color="#cfdcff" intensity={2600} distance={120} decay={2} />}
        {night && <pointLight position={[-6, 9, 2]} color="#ffc98a" intensity={760} distance={70} decay={2} />}

        {walled && <>
            <Model build={buildBarricade} position={[0, 0, -10.6]} roughness={.85} metalness={.05} />
            <Model build={blueBus} position={[-15.6, 0, -10.8]} rotation={[0, Math.PI / 2 + .07, .012]} roughness={.4} grain="none" />
            <Model build={redBus} position={[-27.6, 0, -9.6]} rotation={[0, Math.PI / 2 - .12, 0]} roughness={.4} grain="none" />
            <Model build={blueBus} position={[22.6, 0, -10.6]} rotation={[0, -Math.PI / 2 - .1, 0]} roughness={.4} grain="none" />
            <Model build={buildCampThings} roughness={.8} metalness={.05} grain="none" />
            <Sheet words="СОЛДАТЫ, НЕ СТРЕЛЯЙТЕ!" at={[-15.5, 1.05, -9.42]} size={LONG} turn={.07} /><Sheet words="СОЛДАТЫ, НЕ СТРЕЛЯЙТЕ!" at={[-15.7, 1.05, -12.2]} size={LONG} turn={Math.PI + .07} />
            <Sheet words="ПУТЧ НЕ ПРОЙДЁТ" at={[22.6, 1.05, -9.22]} size={LONG} turn={-.1} />
            <Tricolour at={[-9.4, .4, -10.4]} pole={5.2} turn={.3} wide={2.8} /><Tricolour at={[10.4, .6, -10.5]} pole={5} turn={-.2} wide={2.6} />
        </>}
        {hour !== 'noon' && <Model build={buildLeaflets} roughness={.95} metalness={0} grain="none" />}

        {/* the crew that turned its gun away from the building; on the first day the president of Russia speaks from it */}
        {armour !== 'none' && ending !== 'committee' && <group position={[-2, 0, 12]} rotation-y={-Math.PI / 2}><Tank /></group>}
        {walled && armour !== 'inside' && armour !== 'none' && <Tricolour at={[-1.6, 2.1, 11.6]} pole={2.6} wide={1.7} turn={-.5} />}
        {hour === 'noon' && <>
            <Notable model="yeltsin" at={[.5, 1.44, 12]} facing={Math.PI} metre={1.03} clip={line === 1 ? 'urge' : 'talk'} talking={line === 1} watch={false} />
            <Crowd metre={SIZE} members={SPEAKERS} />
            <Tricolour at={[2.6, 1.4, 13]} pole={3.4} wide={2.2} turn={-.4} />
        </>}
        <Crowd key={`${id}-${hour}-${folk.length}`} metre={SIZE} members={folk} />
        {chain && <Crowd metre={SIZE} members={CHAIN} />}
        {chain && <Model build={covers} roughness={.5} metalness={0} grain="none" both />}
        {night && FIRES.slice(0, armour === 'inside' ? 1 : 3).map(([x, z]) => <group key={x} position={[x, .02, z]}><Fire scale={.72} /><pointLight position={[0, 1.5, 0]} color="#ff9b45" intensity={150} distance={26} decay={2} /></group>)}

        {armour === 'column' && <>
            <Rolling from={[5, 0, -52]} to={[5, 0, -13]} turn={.06} seconds={17}><Tank /></Rolling>
            <Rolling from={[4, 0, -66]} to={[4, 0, -23]} turn={0} seconds={18}><Tank /></Rolling>
            <Rolling from={[13, 0, -60]} to={[13, 0, -19]} turn={-.1} seconds={19}><Carrier /></Rolling>
            <group position={[-15, 0, -20]} rotation-y={.5}><Carrier /></group>
        </>}
        {(armour === 'waiting' || armour === 'talking') && <>
            <group position={[9.6, 0, -19.6]} rotation-y={-.12}><Tank lights />{armour === 'talking' && <Crowd metre={SIZE} members={ON_TANK} />}</group>
            <group position={[1.2, 0, -24]} rotation-y={.1}><Carrier lights /></group>
            <group position={[17.6, 0, -25]} rotation-y={-.25}><Carrier lights /></group>
            <group position={[-8, 0, -27]} rotation-y={.3}><Tank lights /></group>
            <pointLight position={[6, 2.2, -14.4]} color="#ffe2ac" intensity={armour === 'talking' ? 150 : 230} distance={34} decay={2} />
        </>}
        {armour === 'talking' && <Crowd metre={SIZE} members={CREWS_TALKING} />}
        {armour === 'inside' && <>
            <Rolling from={[6.2, 0, -17]} to={[6.2, 0, ending || !night ? 25 : 4]} turn={0} seconds={ending || !night ? .1 : 15}><Carrier lights={night} /></Rolling>
            <group position={[-10, 0, 40]}><Carrier lights={night} /></group><group position={[13, 0, 41]} rotation-y={.2}><Carrier /></group>
            <group position={[6.4, 0, -20]}><Tank lights={night} /></group>{!night && <group position={[-13, 0, 24]} rotation-y={2.7}><Tank /></group>}
            <Crowd metre={SIZE} members={CORDON} />
            {night && <pointLight position={[6, 2.4, -11]} color="#ffe2ac" intensity={260} distance={40} decay={2} />}
        </>}
        {armour === 'leaving' && <>
            <Rolling from={[9.6, 0, -19.6]} to={[12, 0, -33]} turn={Math.PI - .16} seconds={16}><Tank /><Tricolour at={[.4, 2.2, -.4]} pole={2.2} wide={1.5} turn={.4} /></Rolling>
            <Rolling from={[1, 0, -23]} to={[-3, 0, -36]} turn={Math.PI + .25} seconds={16}><Carrier /></Rolling>
            <group position={[-2.6, .02, -6.2]} rotation-y={.12}><Model build={buildFlowers} roughness={.8} metalness={0} grain="none" />
                {FLAMES.map((at, i) => <sprite key={i} position={[at[0], at[1] + .05, at[2]]} scale={[.3, .42, 1]}><spriteMaterial map={halo()} color="#ffc06a" transparent depthWrite={false} blending={AdditiveBlending} /></sprite>)}
                <pointLight position={[0, .7, .7]} color="#ffab56" intensity={7} distance={8} decay={2} />
            </group>
            <Tricolour at={[1.6, 0, -2.4]} pole={5.4} wide={3.4} turn={.3} /><Tricolour at={[-13, 0, -4]} pole={4.6} wide={2.4} turn={-.3} /><Crowd metre={SIZE} members={MOURNERS} />
        </>}
        {hour === 'day' && <>
            <Sheet words="ЗАБАСТОВКА" at={[-1.5, 2.9, 3.4]} size={SHORT} turn={Math.PI + .06} poles /><Sheet words="СВОБОДА" at={[6.6, 3, 7]} size={SHORT} turn={Math.PI - .14} poles /><Sheet words="МОСКВА НЕ МОЛЧИТ" at={[-9, 3.1, 9]} size={LONG} turn={Math.PI + .2} poles />
            {[[3, 5], [-6, 6], [11, 11], [-14, 12]].map(([x, z], i) => <Tricolour key={x} at={[x, 0, z]} pole={4.6 + i % 2 * .6} wide={2.5} turn={i * .4 - .5} />)}
        </>}
        {rain && <Downpour />}
    </group>;
}

const SPEAKERS: Member[] = [
    { kind: 'suit-man', position: [1.55, 1.44, 12.4], facing: Math.PI - .3, tint: '#4c5364', clip: 'listen' }, { kind: 'suit-broad', position: [-.5, 1.44, 12.8], facing: Math.PI + .3, tint: '#5a554d', clip: 'look', phase: 3 },
    { kind: 'tanker-1991', position: [-4.4, .02, 9.9], facing: 1.2, clip: 'listen', phase: 2 },
];
const ON_TANK: Member[] = [
    { kind: 'tanker-1991', position: [-.46, 1.32, -.1], facing: .2, clip: 'listen', size: .97 }, { kind: 'modern-boy', position: [.95, 1.44, 1.6], facing: .5, tint: '#5d7391', clip: 'look', size: 1 },
];
