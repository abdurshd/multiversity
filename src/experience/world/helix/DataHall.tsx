/* Northgate, 2038: a nave of servers two storeys high with Juno's core at its crossing, the cooling plant on the left and the drone store on the right. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BackSide, Color, CylinderGeometry, Object3D, ShaderMaterial, TubeGeometry, CatmullRomCurve3, Vector3, type Group, type InstancedMesh } from 'three';
import { Extra } from '../../people/Figures';
import { join, piece } from '../../battle/machines';
import type { Placement } from '../greatwar/scenery';
import { GlowBoxes, Sign, type OrbMood } from '../helix';
import { Model } from '../Model';
import { b, InstancedBoxes, useStage } from '../modern/kit';
import { ServiceOrbits } from '../places/ServiceOrbits';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { buildCradle, buildCrown, buildDais, buildDrone, buildPipeRun, buildPump, buildRack, buildValve } from './fit';
import { RackLamps } from './Glow';
import { floorPlan } from './floor';
import { Many, type Spot } from './Many';
import { SpareRack } from './SpareRack';

/** Scene units in a metre. */
const M = 4.4;
const HIGH = 7.3, HALF = 8.4, END = -21, FRONT = 8.7, DECK = 2.78;
const CORE: [number, number, number] = [0, 0, -14 / M];

/** Cabinets: two storeys along the nave and two storeys across the front, all with their doors to the light. */
const RACKS: Spot[] = [-1, 1].flatMap(side => [.02, DECK + .06].flatMap(y => [
    ...Array.from({ length: 23 }, (_, i): Spot => ({ at: [side * 3.15, y, -5.2 - i * .66], turn: -side * Math.PI / 2 })),
    ...Array.from({ length: 7 }, (_, i): Spot => ({ at: [side * (3.5 + i * .66), y, -2.9], turn: 0 })),
]));

function structure() {
    const items: Placement[] = [], steel = '#4d5a67', dark = '#1d242c', wall = '#33404c', yellow = '#d2a51f';
    const mid = (END + FRONT) / 2, long = FRONT - END;
    for (const s of [-1, 1]) {
        items.push(b(s * (HALF + .1), HIGH / 2, mid, .2, HIGH, long, wall));
        // wall ribs
        for (let z = -4; z < FRONT; z += 1.9) items.push(b(s * (HALF - .1), HIGH / 2, z, .24, HIGH, .22, '#414e5b'));
        // the upper deck with its rail, kick plate and posts
        items.push(b(s * 5.4, DECK - .08, (END - 2.4) / 2, 6, .16, -2.4 - END, dark), b(s * 5.5, DECK - .1, -2.32, 5.8, .26, .1, steel), b(s * 2.52, DECK - .1, (END - 2.4) / 2, .1, .26, -2.4 - END, steel));
        for (const h of [.55, 1.05]) items.push(b(s * 5.5, DECK + h, -2.3, 5.8, .04, .04, h > 1 ? yellow : steel), b(s * 2.5, DECK + h, (END - 2.4) / 2, .04, .04, -2.4 - END, h > 1 ? yellow : steel));
        for (let x = 2.6; x < 8.4; x += .95) items.push(b(s * x, DECK + .52, -2.3, .04, 1.06, .04, steel));
        for (let z = -3.3; z > END; z -= 1.5) items.push(b(s * 2.5, DECK + .52, z, .04, 1.06, .04, steel), b(s * 2.56, DECK / 2, z - .3, .1, DECK, .1, steel));
        for (let x = 3.17; x < 8; x += 1.98) items.push(b(s * x, DECK / 2, -2.42, .09, DECK, .14, steel));
        // cable trays full of cable above the cabinets
        for (const [x, y] of [[3.3, 2.5], [3.3, 5.45]]) {
            items.push(b(s * x, y, (END - 2.6) / 2, .5, .04, -2.6 - END, steel));
            for (let k = 0; k < 6; k++) items.push(b(s * (x - .19 + k * .075), y + .05, (END - 2.6) / 2, .05, .05, -2.6 - END, ['#c86a2d', '#2f8fae', '#d9dee2', '#c86a2d', '#3f9f7c', '#2f8fae'][k]));
        }
        for (const y of [2.52, 5.45]) { items.push(b(s * 5.5, y, -3.2, 5.6, .04, .4, steel)); for (let k = 0; k < 4; k++) items.push(b(s * 5.5, y + .05, -3.34 + k * .09, 5.6, .05, .05, ['#2f8fae', '#c86a2d', '#d9dee2', '#3f9f7c'][k])); }
    }
    items.push(b(0, HIGH + .1, mid, HALF * 2, .2, long, '#12171d'), b(0, HIGH / 2, END - .1, HALF * 2, HIGH, .2, wall));
    // roof beams with braces
    for (let z = END + 1; z < FRONT; z += 2.4) items.push(b(0, HIGH - .2, z, HALF * 2, .34, .16, '#3b4753'), b(0, HIGH - .75, z, HALF * 2, .08, .12, '#3b4753'), ...[-7, -5, -3, -1, 1, 3, 5, 7].map((x, i) => b(x, HIGH - .48, z, .06, .62, .06, '#3b4753', [0, 0, i % 2 ? .75 : -.75])));
    // the front wall with a goods door
    for (let i = 0; i < 12; i++) items.push(b(-7.7 + i * 1.4, HIGH / 2, FRONT + .05, 1.36, HIGH, .14, i % 2 ? '#34404c' : '#2f3a45'));
    items.push(b(0, 1.7, FRONT - .06, 3.6, 3.4, .1, steel));
    for (let i = 0; i < 10; i++) items.push(b(0, .2 + i * .33, FRONT - .13, 3.3, .29, .06, i % 2 ? '#8d99a5' : '#7d8995'));
    // yellow line in front of the drone store
    items.push(b(6.15, .012, 1.4, .09, .01, 6.4, yellow));
    for (let i = 0; i < 20; i++) items.push(b(6.35, .012, -1.6 + i * .32, .3, .01, .09, i % 2 ? yellow : dark, [0, .7, 0]));
    // stands for the pumps and a control cabinet
    items.push(b(-7.35, .06, 1.35, 1.7, .12, 6.4, '#39434e'), b(-7.9, 1.1, 5.1, .5, 2.2, 1.3, '#7d8995'), b(-7.64, 1.3, 5.1, .03, 1.6, 1.1, '#b4bdc5'));
    return items;
}

const strips = (armed: boolean): Placement[] => {
    const cool = armed ? '#ff7a58' : '#d5e8f6', edge = armed ? '#ff4a2a' : '#4fc0f2', out: Placement[] = [];
    for (const s of [-1, 1]) {
        for (let z = -4.4; z > END + 1; z -= 2.4) out.push(b(s * 2.72, HIGH - .84, z, .12, .03, 1.7, cool));
        for (let i = 0; i < 4; i++) out.push(b(s * 5.4, HIGH - .84, -1 + i * 2.4, 1.6, .03, .16, cool));
        out.push(b(s * 2.46, DECK - .24, (END - 2.4) / 2, .02, .03, -2.4 - END, edge), b(s * 5.5, DECK - .25, -2.26, 5.8, .03, .02, edge));
        out.push(b(s * .62, .012, 2.9, .035, .01, 9.6, edge), b(s * 1.95, .012, -12.6, .035, .01, 15.6, edge));
    }
    for (let i = 0; i < 5; i++) out.push(b(-7.6, 1.15 + i * .2, 5.1 - .3 + (i % 2) * .5, .02, .06, .1, i % 3 ? '#59e0a0' : '#ffb45c'));
    out.push(b(0, 3.6, END + .06, 4.6, 6.2, .02, armed ? '#7a1f12' : '#2a86bd'));
    return out;
};

/** Six pipes along the cooling plant with branches down to every pump. */
const PUMPS: Spot[] = [-1.1, 1.35, 3.8].map(z => ({ at: [-7.35, .1, z] }));
const buildPlant = () => {
    const parts = [];
    for (const [y, x, r, tone] of [[2.75, -7.9, .2, '#2f7fae'], [3.35, -7.9, .2, '#c86a2d'], [4.1, -7.85, .28, '#8d99a5'], [4.9, -7.9, .17, '#2f7fae'], [5.35, -7.9, .17, '#c86a2d']] as const) parts.push(buildPipeRun(12.4, r, tone, 2.4)().translate(x, y, 2.4));
    for (const { at: [x, , z] } of PUMPS) parts.push(
        piece(new CylinderGeometry(.15, .15, 1.4, 18), '#2f7fae', [x + .3, 2.3, z + .55]), piece(new CylinderGeometry(.13, .13, .75, 18), '#2f7fae', [x - .05, 2.9, z + .55], [0, 0, Math.PI / 2]),
        piece(new CylinderGeometry(.13, .13, 2.9, 18), '#c86a2d', [x - .3, 1.9, z + 1.5]), piece(new CylinderGeometry(.13, .13, .5, 18), '#c86a2d', [x - .1, .76, z + 1.36], [Math.PI / 2, 0, 0]));
    // the main with the red wheel
    parts.push(piece(new CylinderGeometry(.17, .17, 3.4, 22), '#2f7fae', [-6.95, 1.7, .9]), piece(new CylinderGeometry(.24, .24, .08, 22), '#8d99a5', [-6.95, 1.95, .9]), piece(new CylinderGeometry(.24, .24, .08, 22), '#8d99a5', [-6.95, 1.2, .9]), piece(new CylinderGeometry(.17, .17, 1, 22), '#2f7fae', [-7.4, 3.4, .9], [0, 0, Math.PI / 2]));
    return join(parts);
};

const BAYS: Spot[] = Array.from({ length: 4 }, (_, i) => ({ at: [7.75, .02, -1 + i * 1.56], turn: -Math.PI / 2 }));
const DRONES: Spot[] = BAYS.flatMap(({ at }) => [0, 1, 2, 3].map((k): Spot => ({ at: [at[0], .76 + k, at[2]], turn: -Math.PI / 2 })));

/** Drones that have left their cradles and hold station over the hall. */
function Swarm() {
    const bodies = useRef<InstancedMesh>(null), eyes = useRef<InstancedMesh>(null), o = useMemo(() => new Object3D(), []);
    const shape = useMemo(buildDrone, []);
    useEffect(() => () => shape.dispose(), [shape]);
    const posts = useMemo(() => { const random = mulberry32(77); return Array.from({ length: 54 }, (_, i) => { const z = 3.2 - Math.floor(i / 6) * 1.9; return { x: (i % 6 - 2.5) * (z < -2 ? .74 : 1.55) + (random() - .5) * .3, y: 3.6 + (i % 3) * .72 + random() * .2, z, p: random() * 6.28 }; }).filter(({ x, z }) => Math.hypot(x, z + 3.2) > 1.9); }, []);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime, up = Math.min(1, t / 4), rise = up * up * (3 - 2 * up);
        posts.forEach(({ x, y, z, p }, i) => {
            o.position.set(x + Math.sin(t * .7 + p) * .05, y * rise + Math.sin(t * 1.9 + p) * .05, z);
            o.rotation.set(Math.sin(t * 1.3 + p) * .04, 0, Math.cos(t * 1.1 + p) * .05); o.scale.setScalar(.8); o.updateMatrix();
            bodies.current?.setMatrixAt(i, o.matrix); eyes.current?.setMatrixAt(i, o.matrix);
        });
        for (const m of [bodies.current, eyes.current]) if (m) m.instanceMatrix.needsUpdate = true;
    });
    return <>
        <instancedMesh ref={bodies} args={[shape, undefined, posts.length]} castShadow frustumCulled={false}><meshStandardMaterial vertexColors roughness={.4} metalness={.5} userData-grain="none" /></instancedMesh>
        <instancedMesh ref={eyes} args={[undefined, undefined, posts.length]} frustumCulled={false}><sphereGeometry args={[.07, 10, 8, 0, 6.3, 0, 1.6]} /><meshBasicMaterial color="#ff3018" toneMapped={false} /></instancedMesh>
    </>;
}

/** The column in which Juno runs: a double helix in glass between the stage and the crown. */
function Core({ mood }: { mood: OrbMood }) {
    const helix = useRef<Group>(null), alive = mood !== 'dark';
    const [strand, rungs] = useMemo(() => {
        const curve = (phase: number) => new CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => { const a = i / 79 * Math.PI * 6 + phase; return new Vector3(Math.cos(a) * .52, .5 + i / 79 * 5.1, Math.sin(a) * .52); }));
        const two = [0, Math.PI].map(p => piece(new TubeGeometry(curve(p), 200, .035, 8), '#ffffff'));
        const bars = Array.from({ length: 54 }, (_, i) => { const t = i / 54, a = t * Math.PI * 6 + .06; return piece(new CylinderGeometry(.013, .013, 1.0, 6), i % 5 ? '#ffffff' : '#ffb45c', [0, .55 + t * 5, 0], [0, -a, Math.PI / 2]); });
        return [join(two), join(bars)];
    }, []);
    const [deep, live] = mood === 'alarm' ? ['#5a140a', '#ff6a3c'] : mood === 'dark' ? ['#0a0e12', '#26323c'] : ['#0d3a66', '#6fd0ff'];
    const flow = useMemo(() => new ShaderMaterial({
        transparent: true, depthWrite: false, blending: AdditiveBlending,
        uniforms: { time: { value: 0 }, deep: { value: new Color(deep) }, live: { value: new Color(live) } },
        vertexShader: 'varying vec2 vUv; varying vec3 vN, vV; void main() { vUv = uv; vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }',
        fragmentShader: `uniform float time; uniform vec3 deep, live; varying vec2 vUv; varying vec3 vN, vV;
            float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            void main() {
                float rim = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.4), a = 0.;
                for (int i = 0; i < 3; i++) { float k = float(i) + 1.; vec2 g = vec2(vUv.x * 40. * k, vUv.y * 5. - time * (.35 + .2 * k)); float h = hash(vec2(floor(g.x), k)); a += step(.62, h) * smoothstep(.8, 1., fract(g.y + h * 7.)) * .5; }
                gl_FragColor = vec4(deep * (.5 + rim * 1.6) + live * (a * .8 + rim * .55), 1.);
                #include <colorspace_fragment>
            }`,
    }), [deep, live]);
    useEffect(() => () => { strand.dispose(); rungs.dispose(); }, [strand, rungs]);
    useEffect(() => () => flow.dispose(), [flow]);
    useFrame(({ clock }, dt) => { flow.uniforms.time.value = alive ? clock.elapsedTime : 0; if (helix.current && alive) helix.current.rotation.y += dt * (mood === 'alarm' ? 1.5 : .45); });
    return <group position={CORE}>
        <Model build={buildDais} scale={.84} roughness={.36} metalness={.6} />
        <Model build={buildCrown} position={[0, HIGH - .2, 0]} roughness={.34} metalness={.65} />
        <group ref={helix}>
            <mesh geometry={strand}><meshBasicMaterial color={live} toneMapped={false} /></mesh>
            <mesh geometry={rungs}><meshBasicMaterial vertexColors color={alive ? '#cfeeff' : '#3a444e'} toneMapped={false} /></mesh>
        </group>
        <mesh material={flow} position-y={3.05}><cylinderGeometry args={[.86, .86, 5.3, 48, 1, true]} /></mesh>
        <mesh position-y={3.05}><cylinderGeometry args={[.92, .92, 5.3, 48, 1, true]} /><meshStandardMaterial color="#cfe9f6" transparent opacity={.12} roughness={.04} metalness={.4} depthWrite={false} userData-grain="none" /></mesh>
        {[.42, 1.9, 3.4, 4.9, 5.7].map(y => <mesh key={y} position-y={y} rotation-x={Math.PI / 2}><torusGeometry args={[.93, .045, 10, 56]} /><meshStandardMaterial color="#8d99a5" roughness={.3} metalness={.7} userData-grain="none" /></mesh>)}
        {alive && [[1.6, 7], [4.2, 9]].map(([y, w]) => <sprite key={y} position-y={y} scale={[w * .6, w * .7, 1]}><spriteMaterial map={softSprite()} color={live} opacity={.2} transparent depthWrite={false} blending={AdditiveBlending} /></sprite>)}
    </group>;
}

export function DataHall() {
    const { id, ending } = useStage();
    const armed = id === 'weapon-outcome', flash = ending === 'flash-war';
    const mood: OrbMood = armed ? (flash ? 'dark' : 'alarm') : 'calm';
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const items = useMemo(structure, []), lit = useMemo(() => strips(armed), [armed]), floor = useMemo(() => floorPlan(30), []);
    const eyes = useMemo(() => DRONES.map(({ at }) => b(at[0] - .4, at[1] - .03, at[2], .03, .09, .09, armed ? '#ff3018' : '#5b7d90')), [armed]);
    const signal = useRef<Group>(null);
    useFrame(({ clock }) => { if (!still && signal.current) signal.current.position.z = 1 - (clock.elapsedTime * (armed ? 1.5 : .7)) % 1.2; });
    const pulses = useMemo(() => [-1, 1].flatMap(s => Array.from({ length: 7 }, (_, i) => b(s * .62, .02, 5.6 - i * 1.2, .1, .012, .34, armed ? '#ff642f' : '#a5f2ff'))), [armed]);
    useEffect(() => () => floor.dispose(), [floor]);
    const gone = flash || ending === 'paperclip', tint = armed ? '#ff8a60' : '#8fd4ff';
    return <group>
        <group scale={M}>
            <mesh rotation-x={-Math.PI / 2} position={[0, .005, (END + FRONT) / 2]} receiveShadow><planeGeometry args={[HALF * 2, FRONT - END]} /><meshStandardMaterial map={floor} roughness={.24} metalness={.4} userData-grain="none" /></mesh>
            <InstancedBoxes items={items} shadow clean metal={.35} />
            <mesh position={[0, HIGH / 2, FRONT + .5]}><boxGeometry args={[HALF * 2, HIGH, .8]} /><meshStandardMaterial color="#28323c" side={BackSide} userData-grain="none" /></mesh>
            <Many build={buildRack} spots={RACKS} roughness={.45} metalness={.5} />
            <SpareRack dark={flash} />
            <RackLamps spots={RACKS} tones={armed ? ['#ff5a34', '#ffc08a'] : ['#4fe0c0', '#58b8ff']} rate={armed ? 2.4 : 1} power={flash ? .12 : 1.1} />
            <GlowBoxes items={lit} boost={flash ? .25 : 1.1} />
            <group ref={signal}><GlowBoxes items={pulses} boost={1.8} /></group>
            <Core mood={mood} />
            <Many build={buildPump} spots={PUMPS} roughness={.4} metalness={.35} />
            <Model build={buildPlant} roughness={.42} metalness={.3} />
            <Model build={buildValve} position={[-6.72, 1.58, .9]} roughness={.4} metalness={.3} />
            <Many build={buildCradle} spots={BAYS} roughness={.5} metalness={.4} />
            {!gone && <Many build={buildDrone} spots={armed ? HALF_EMPTY : DRONES} roughness={.4} metalness={.5} />}
            {!gone && <GlowBoxes items={armed ? eyes.filter((_, i) => i % 3) : eyes} boost={armed ? 1.7 : .8} />}
            {armed && !gone && <Swarm />}
            <sprite position={[0, 3.2, -17]} scale={[9, 8, 1]}><spriteMaterial map={softSprite()} color={armed ? '#ff5a30' : '#58b8f0'} opacity={flash ? .06 : .3} transparent depthWrite={false} blending={AdditiveBlending} /></sprite>
            <Extra kind={armed ? 'police' : 'modern-woman-4'} at={[5.6, 0, 3.6]} facing={1.4} clip="look" tint={armed ? '#4d5a3c' : '#9fb0bd'} />
            <Extra kind={armed ? 'police-armed' : 'modern-man-3'} at={[5.7, 0, -.4]} facing={armed ? 1.2 : 2} clip={armed ? 'breathe' : 'think'} tint={armed ? '#4d5a3c' : '#c9b9a0'} />
            <Extra kind="suited" at={[-6.1, 0, 3.4]} facing={-1.4} clip="look" tint="#d99a52" /><Extra kind="suited" at={[-5.9, 0, -.6]} facing={-1.9} clip="think" tint="#d99a52" />
            <Extra kind="modern-woman-1" at={[2.35, DECK, -8]} facing={-1.5} clip="look" tint="#e2e6e8" /><Extra kind="modern-man-2" at={[-1.3, 0, -9.5]} facing={-1.4} clip="think" tint="#7f94a6" /><Extra kind="modern-man-7" at={[5.2, DECK, -2.06 - .5]} facing={0} clip="look" tint="#8a9aa6" />
        </group>
        {mood !== 'dark' && <ServiceOrbits alarm={armed} still={still} />}
        <Sign text="NORTHGATE · CORE 1" at={[-24.4, (DECK + 2.95) * M, -2.45 * M]} width={13} height={1.2} color={armed ? '#ffb49a' : '#bfe9ff'} />
        <Sign text="HALL A" at={[24.4, (DECK + 2.95) * M, -2.45 * M]} width={6} height={1.2} color={armed ? '#ffb49a' : '#bfe9ff'} />
        <pointLight position={[0, 15, -6]} color={tint} intensity={flash ? 20 : 520} distance={80} decay={1.6} />
        <pointLight position={[0, 27, 18]} intensity={armed ? 260 : 460} distance={90} decay={1.5} color={armed ? '#ff9a80' : '#fff0dc'} />
        <pointLight position={[0, 16, -50]} intensity={flash ? 20 : 480} distance={80} decay={1.5} color={tint} />
        <pointLight position={[-24, 20, 10]} intensity={armed ? 90 : 300} distance={50} decay={1.6} color="#cfe4ff" />
        <pointLight position={[25, 20, 10]} intensity={armed ? 320 : 300} distance={50} decay={1.6} color={armed ? '#ff5040' : '#ffe6c4'} />
        <hemisphereLight args={armed ? ['#e0a898', '#2c343e', .6] : ['#c2d4ea', '#3a4550', .8]} />
    </group>;
}
const HALF_EMPTY = DRONES.filter((_, i) => i % 3);
