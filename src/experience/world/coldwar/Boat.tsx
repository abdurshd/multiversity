/* B-59 in the Sargasso Sea, 27 October 1962: torpedo room, control room and crew space of a Foxtrot submarine, laid out in metres,
   with the bow at -z. Depth charges for practice go off round the hull, five at a time. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BackSide, BufferAttribute, CircleGeometry, Color, CylinderGeometry, type Group, type InstancedMesh, MeshStandardMaterial, Object3D, type PointLight, type Sprite } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sound } from '../../audio/sound';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { Taker } from '../../walk/DeedScene';
import { walker } from '../../walk/walkState';
import { Chairs, Table, type Place } from '../Furniture';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import {
    buildBezel, buildBulb, buildBulkhead, buildBunks, buildCage, buildCradle, buildHatchway, buildHelm, buildLadder, buildLeak, buildListening, buildPeriscope, buildPipes, buildRib, buildSpecial,
    buildTorpedo, buildTube, buildValves, buildWater, CHART, DIALS, FRAMES, HULL, PLATES, STERN,
} from './foxtrot';

const M = 4.5, LONG = FRAMES.stern - FRAMES.bow, MID = (FRAMES.stern + FRAMES.bow) / 2;

// ─── The bangs outside ─────────────────────────────────────────────────────

/** The last bang: when it came (clock time) and how near it was. */
const bang = { at: -99, force: 0 };
const ring = (now: number) => { const t = now - bang.at; return t < 0 || t > 2.6 ? 0 : bang.force * Math.exp(-t * 2.1); };

/** Five bangs and a pause, again and again, as long as the boat is held down. */
function useBangs(on: boolean, near: number) {
    const next = useRef(-1), count = useRef(0);
    useFrame(({ clock }) => {
        const now = clock.elapsedTime;
        if (!on) { next.current = -1; return; }
        if (next.current < 0) { next.current = now + 2.2; count.current = 0; }
        if (now < next.current) return;
        const last = count.current % 5 === 4;
        bang.at = now; bang.force = near * (.62 + .38 * Math.abs(Math.sin(count.current * 2.3)));
        sound.drum(1.2 * bang.force); sound.thud();
        count.current++;
        next.current = now + (last ? 8.5 : 1.35);
    });
}

// ─── The shell ─────────────────────────────────────────────────────────────

/** The vault, cream above and green below, seen from inside. */
function vault() {
    const shape = new CylinderGeometry(HULL.r, HULL.r, LONG, 56, 24, true).rotateX(Math.PI / 2), p = shape.attributes.position, tones = new Float32Array(p.count * 3), c = new Color(), random = mulberry32(59);
    for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) + HULL.y, damp = .84 + random() * .16;
        c.set(y > 1.02 ? '#c4c3ab' : y > .9 ? '#4e5a52' : '#74877b').multiplyScalar(damp * (y > 2.6 ? .9 : 1));
        tones.set([c.r, c.g, c.b], i * 3);
    }
    shape.setAttribute('color', new BufferAttribute(tones, 3));
    return shape;
}
function Shell() {
    const [shape, paint, deck] = useMemo(() => {
        const map = PLATES().clone(); map.wrapS = map.wrapT = 1000; map.repeat.set(4.4, LONG / 1.2);
        const material = new MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .12, side: BackSide });
        return [vault(), material, map] as const;
    }, []);
    useEffect(() => () => { shape.dispose(); paint.dispose(); deck.dispose(); }, [shape, paint, deck]);
    return <>
        <mesh geometry={shape} material={paint} position={[0, HULL.y, MID]} receiveShadow />
        <mesh rotation-x={-Math.PI / 2} position={[0, .004, MID]} receiveShadow><planeGeometry args={[HULL.r * 2, LONG]} /><meshStandardMaterial map={deck} roughness={.38} metalness={.45} userData-grain="none" /></mesh>
        <mesh position={[0, HULL.y, FRAMES.bow]}><circleGeometry args={[HULL.r, 48]} /><meshStandardMaterial color="#a9a993" roughness={.5} metalness={.1} /></mesh>
        <mesh position={[0, HULL.y, FRAMES.stern]} rotation-y={Math.PI}><circleGeometry args={[HULL.r, 48]} /><meshStandardMaterial map={STERN()} roughness={.55} metalness={.1} userData-grain="none" /></mesh>
    </>;
}
const RIBS: Spot[] = Array.from({ length: 36 }, (_, i) => ({ at: [0, 0, FRAMES.bow + .4 + i * .82] }));

/** A steel wall with an opening. It steps out of the picture when it would stand between the lens and the player. */
function Divider({ z }: { z: number }) {
    const plate = useRef<Group>(null);
    useFrame(({ camera }) => {
        if (!plate.current) return;
        const eye = camera.position.z / M, man = walker.position.z / M;
        plate.current.visible = !(walker.active && (eye > z - .25 && man < z + .5 || eye < z + .25 && man > z - .5));
    });
    return <group position-z={z}><group ref={plate}><Model build={buildBulkhead} roughness={.5} metalness={.1} grain="none" /></group><Model build={buildHatchway} roughness={.5} metalness={.25} grain="none" /></group>;
}

// ─── Dials ─────────────────────────────────────────────────────────────────

interface Dial { at: Vec3; turn: number; r: number; page: number }
/** A place on a fitting that stands against a wall: along it, up, and out from it. */
const on = (base: Vec3, turn: number, [x, y, z]: Vec3): Vec3 => [base[0] + x * Math.cos(turn) + z * Math.sin(turn), base[1] + y, base[2] - x * Math.sin(turn) + z * Math.cos(turn)];
const STAR = -Math.PI / 2, PORT = Math.PI / 2;
const HELM: Vec3 = [2.3, 0, .7], VALVES: Vec3 = [-2.24, 0, .7], EARS: Vec3 = [2.28, 0, -4.2], WATER: Vec3 = [2.32, 0, 6.5], LEAK: Vec3 = [2.32, 0, 9.3];
const DIAL_LIST: Dial[] = [
    ...[-.62, .62].map((x, i): Dial => ({ at: on(HELM, STAR, [x, 1.76, .13]), turn: STAR, r: .36, page: i ? 3 : 1 })),
    ...[-1.12, 0, 1.12].flatMap(x => [1.42, 2.08].map((y): Dial => ({ at: on(HELM, STAR, [x, y, .13]), turn: STAR, r: .13, page: 0 }))),
    ...Array.from({ length: 9 }, (_, i): Dial => ({ at: on(VALVES, PORT, [-1.6 + i * .4, 2.08 - (i % 2) * .02, .17]), turn: PORT, r: .15, page: i === 4 ? 1 : 0 })),
    { at: on(EARS, STAR, [-.32, 1.42, .39]), turn: STAR, r: .15, page: 3 },
    { at: [2.36, 1.72, 11.2], turn: STAR, r: .27, page: 2 },
    ...[7.9, 12.4].map((z): Dial => ({ at: [2.36, 1.75, z], turn: STAR, r: .13, page: 0 })), ...[6.1, 11.7].map((z): Dial => ({ at: [-2.36, 1.75, z], turn: PORT, r: .13, page: 0 })),
    ...[-7, -14.2].flatMap(z => [-1, 1].map((s): Dial => ({ at: [s * 2.3, 1.95, z], turn: -s * Math.PI / 2, r: .15, page: 0 }))),
];
const BEZELS: Spot[] = DIAL_LIST.map(({ at, turn, r }) => ({ at, turn, size: r }));
function Dials() {
    const shape = useMemo(() => mergeGeometries(DIAL_LIST.map(({ at, turn, r, page }) => {
        const g = new CircleGeometry(r * .93, 30), uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (page % 2 + .03 + uv.getX(i) * .94) / 2, (1 - Math.floor(page / 2) + .03 + uv.getY(i) * .94) / 2);
        return g.translate(0, 0, r * .07 + .004).rotateY(turn).translate(...at);
    })), []);
    useEffect(() => () => shape.dispose(), [shape]);
    return <>
        <Many build={buildBezel} spots={BEZELS} roughness={.4} metalness={.3} grain="none" />
        <mesh geometry={shape}><meshStandardMaterial map={DIALS()} emissiveMap={DIALS()} emissive="#ffedc8" emissiveIntensity={.42} roughness={.3} userData-grain="none" /></mesh>
    </>;
}

// ─── Lamps ─────────────────────────────────────────────────────────────────

const WHITE: Spot[] = [-13.6, -10.6, -7.6, -4.3, 2.6, 6.6, 9.4, 12.2].map((z, i) => ({ at: [i % 2 ? .52 : -.52, 2.98, z] }));
const REDS: Spot[] = [[-1.5, 2.62, -2.7], [1.5, 2.62, -.9], [-1.5, 2.62, 3], [1.5, 2.62, 3.4], [0, 2.86, -14.7]].map(at => ({ at: at as Vec3 }));
const LIGHTS: { at: Vec3; colour: string; power: number; far: number }[] = [
    { at: [-.3, 2.35, 9.3], colour: '#ffdca6', power: 225, far: 34 },
    { at: [0, 2.3, 1.1], colour: '#ff4a2c', power: 250, far: 34 },
    { at: [.1, 2.35, -4], colour: '#ffe3b4', power: 120, far: 22 },
    { at: [1.1, 2.2, .7], colour: '#ffe9c6', power: 46, far: 13 },
    { at: [-.1, 2.35, -10.4], colour: '#dfe9d2', power: 230, far: 36 },
];
function Lamps({ alarm }: { alarm: boolean }) {
    const lights = useRef<(PointLight | null)[]>([]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime, hit = ring(t);
        // tired batteries: the light breathes, and drops with every bang
        const breath = .93 + .05 * Math.sin(t * 1.7) + .02 * Math.sin(t * 13), drop = hit > .04 ? 1 - Math.min(.82, hit * 1.1) * (.55 + .45 * Math.sin(t * 47)) : 1;
        lights.current.forEach((l, i) => { if (l) l.intensity = LIGHTS[i].power * breath * (i === 1 ? alarm ? 1.35 + .35 * Math.sin(t * 5) : 1 : drop * (alarm ? .72 : 1)); });
    });
    return <>{LIGHTS.map(({ at, colour, power, far }, i) => <pointLight key={i} ref={l => { lights.current[i] = l; }} position={[at[0] * M, at[1] * M, at[2] * M]} color={colour} intensity={power} distance={far} decay={1.55} />)}</>;
}
/** The one lamp that hangs free, over the chart, and shows how the boat moves. */
function Swinging() {
    const arm = useRef<Group>(null);
    useFrame(({ clock }) => { const t = clock.elapsedTime; arm.current?.rotation.set(Math.sin(t * 1.9) * .05 + Math.sin(t * 5.2) * ring(t) * .55, 0, Math.cos(t * 1.6) * .06 + Math.cos(t * 4.6) * ring(t) * .7); });
    return <group ref={arm} position={[-1.35, 2.7, -4.1]}>
        <mesh position-y={-.3}><cylinderGeometry args={[.008, .008, .6, 6]} /><meshStandardMaterial color="#1b1d1d" /></mesh>
        <mesh position-y={-.62} castShadow={false}><coneGeometry args={[.17, .15, 24, 1, true]} /><meshStandardMaterial color="#3f5a4c" side={2} roughness={.4} userData-grain="none" /></mesh>
        <mesh position-y={-.67}><sphereGeometry args={[.05, 12, 9]} /><meshBasicMaterial color="#ffe9bd" toneMapped={false} /></mesh>
    </group>;
}

// ─── Water, dust and steam ─────────────────────────────────────────────────

/** Sweat of the steel: drops that gather on the pipes and fall, and flakes of paint and cork that every bang shakes loose. */
function Drops() {
    const water = useRef<InstancedMesh>(null), dust = useRef<InstancedMesh>(null), o = useMemo(() => new Object3D(), []);
    const spots = useMemo(() => { const r = mulberry32(1962); return Array.from({ length: 150 }, () => { const x = (r() * 2 - 1) * 1.7; return { x, y: HULL.y + Math.sqrt(HULL.r ** 2 - x * x) - .18, z: FRAMES.bow + .6 + r() * (LONG - 1.2), t: r() * 7, w: r() }; }); }, []);
    useFrame(({ clock, camera }) => {
        const now = clock.elapsedTime, since = now - bang.at, near = camera.position.z / M;
        spots.slice(0, 64).forEach(({ x, y, z, t, w }, i) => {
            const age = (now + t * 3) % (2.4 + w * 4), fall = 4.9 * Math.max(0, age - .9) ** 2, up = y - fall;
            o.position.set(x, up, z); o.rotation.set(0, 0, 0); o.scale.set(1, 1 + Math.min(5, fall * 3), 1).multiplyScalar(up < .02 || Math.abs(z - near) < 1.5 ? 0 : Math.min(1, age * 1.4)); o.updateMatrix(); water.current?.setMatrixAt(i, o.matrix);
        });
        spots.forEach(({ x, y, z, t, w }, i) => {
            const age = since - w * .35, up = y - .55 * age - .16 * age * age;
            o.position.set(x + Math.sin(now * 2 + t) * .05 * age, up, z + Math.cos(now * 1.6 + t) * .05 * age); o.rotation.set(now * 3 + t, now * 2, t); o.scale.setScalar(age < 0 || age > 3.4 || up < .02 || Math.abs(z - near) < 1.2 ? 0 : (.5 + w) * Math.min(1, bang.force * 1.6)); o.updateMatrix(); dust.current?.setMatrixAt(i, o.matrix);
        });
        if (water.current) water.current.instanceMatrix.needsUpdate = true;
        if (dust.current) dust.current.instanceMatrix.needsUpdate = true;
    });
    return <>
        <instancedMesh ref={water} args={[undefined, undefined, 64]} frustumCulled={false}><sphereGeometry args={[.008, 6, 5]} /><meshStandardMaterial color="#dfeef0" roughness={.05} metalness={.1} transparent opacity={.75} userData-grain="none" /></instancedMesh>
        <instancedMesh ref={dust} args={[undefined, undefined, 150]} frustumCulled={false}><boxGeometry args={[.026, .004, .02]} /><meshStandardMaterial color="#e2ddc6" roughness={1} userData-grain="none" /></instancedMesh>
    </>;
}

/** The leak: a fan of water out of the flange, until somebody has turned the wheel. */
function Spray() {
    const mesh = useRef<InstancedMesh>(null), mist = useRef<Sprite>(null), o = useMemo(() => new Object3D(), []), shut = useDone('b59-valve'), force = useRef(1);
    const jets = useMemo(() => { const r = mulberry32(9); return Array.from({ length: 240 }, () => ({ a: (r() - .5) * 1.9, v: 1.5 + r() * 1.5, up: .3 + r() * 1.3, t: r() })); }, []);
    useFrame(({ clock }, dt) => {
        force.current += ((shut ? 0 : 1) - force.current) * (1 - Math.exp(-dt * 3));
        jets.forEach(({ a, v, up, t }, i) => {
            const age = (clock.elapsedTime * 1.5 + t) % 1, run = age * .72, f = force.current;
            o.position.set(-Math.cos(a) * v * run * f, up * run * f - 4.9 * run * run, Math.sin(a) * v * run * f);
            o.rotation.set(0, a, Math.atan2(up * f - 9.8 * run, -v * f) + Math.PI); o.scale.set(6.5, 1, 1).multiplyScalar(f < .04 || o.position.y < -1.62 ? 0 : .6 + t); o.updateMatrix(); mesh.current?.setMatrixAt(i, o.matrix);
        });
        if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
        if (mist.current) mist.current.material.opacity = .2 * force.current;
    });
    return <group position={[2.02, 1.66, LEAK[2]]}>
        <instancedMesh ref={mesh} args={[undefined, undefined, 240]} frustumCulled={false}><sphereGeometry args={[.006, 6, 4]} /><meshStandardMaterial color="#e6f3f4" roughness={.05} transparent opacity={.7} userData-grain="none" /></instancedMesh>
        <sprite ref={mist} position={[-.5, -.35, 0]} scale={[1.7, 1.5, 1]}><spriteMaterial map={softSprite()} color="#d9e6e4" transparent depthWrite={false} opacity={.2} /></sprite>
        <mesh rotation-x={-Math.PI / 2} position={[-.95, -1.648, .1]} scale={[1.5, 1.15, 1]}><circleGeometry args={[.8, 30]} /><meshStandardMaterial color="#26302f" roughness={.04} metalness={.35} transparent opacity={.62} userData-grain="none" /></mesh>
    </group>;
}

/** Hot wet air that hangs in layers under the lamps. */
function Haze() {
    const wisps = useRef<Group>(null);
    useFrame(({ clock }) => wisps.current?.children.forEach((s, i) => {
        const t = clock.elapsedTime * .07 + i * 2.1;
        s.position.set(Math.sin(t) * .7, 1.9 + (i % 3) * .3 + Math.sin(t * 1.3) * .1, -13.6 + i * 2.05 + Math.cos(t) * .5);
        (s as Sprite).material.opacity = .075 + .03 * Math.sin(t * 2.1);
    }));
    return <group ref={wisps}>{Array.from({ length: 13 }, (_, i) => <sprite key={i} scale={[3.8, 1.1, 1]}><spriteMaterial map={softSprite()} color="#d6cfb8" transparent depthWrite={false} opacity={.07} /></sprite>)}</group>;
}

// ─── People and loose things ───────────────────────────────────────────────

const TUBES: Spot[] = [-.56, .56].flatMap(x => [.62, 1.45, 2.28].map(y => ({ at: [x, y, FRAMES.bow + .12] as Vec3 })));
const CRADLES: Spot[] = [{ at: [0, 0, -10.6] }, { at: [0, 0, -10.6], turn: Math.PI }];
const FISH: Spot[] = [{ at: [-1.5, .82, -10.6] }, { at: [-1.5, 1.58, -10.6] }, { at: [1.5, .82, -10.6] }];
const BUNKS: Spot[] = [{ at: [-1.86, 0, 7] }, { at: [-1.86, 0, 9.3] }, { at: [1.86, 0, 12.4], turn: Math.PI }];
const SEATS: Place[] = [{ at: on(HELM, STAR, [-.62, 0, 1.12]), turn: PORT }, { at: on(HELM, STAR, [.62, 0, 1.12]), turn: PORT }, { at: on(EARS, STAR, [0, 0, 1]), turn: PORT }];

const MEN = ['modern-man-4', 'modern-man-6', 'modern-man-4'];
const SHIRTS = ['#e8e4d6', '#c9d2d6', '#d8cfb8', '#b9c4c6'];
function crew(torpedo: 'rack' | 'tube', tended: boolean): Member[] {
    const out: Member[] = [
        { kind: MEN[1], position: [SEATS[0].at[0], 0, SEATS[0].at[2]], facing: PORT, clip: 'desk', phase: 1 },
        { kind: MEN[2], position: [SEATS[1].at[0], 0, SEATS[1].at[2]], facing: PORT, clip: 'desk', phase: 5 },
        { kind: MEN[0], position: [-1.28, 0, .2], facing: -PORT, clip: 'look', phase: 2 },
        { kind: MEN[1], position: [-1.05, 0, 3.7], facing: 2.4, clip: 'look', phase: 4 },
        // the crew space: men on the bunks and on the floor, trying not to use up the air
        { kind: MEN[0], position: [-1.42, .14, 7.3], facing: PORT, clip: 'sit', phase: 3 },
        { kind: MEN[1], position: [-1.42, .14, 9.5], facing: PORT, clip: 'sit', phase: 6 },
        { kind: MEN[2], position: [-1.5, 0, 11.3], facing: 1.2, clip: 'crouch', phase: 1.4 },
    ];
    // the torpedo room
    const tubeSide = torpedo !== 'rack';
    out.push(
        { kind: MEN[1], position: tubeSide ? [1.05, 0, -13.5] : [.72, 0, -8.6], facing: tubeSide ? -2.4 : 1.2, clip: tubeSide ? 'listen' : 'wait', phase: 2.2 },
        { kind: MEN[0], position: tubeSide ? [-.9, 0, -12.9] : [-.86, 0, -11.9], facing: tubeSide ? 2.4 : 1.7, clip: tended ? 'look' : 'wait', phase: 5.1 },
    );
    return out.map((m, i) => ({ ...m, tint: SHIRTS[i % 4] }));
}

/** Everything that depends on the moment of the story. */
function useMoment() {
    const { id, line, ending } = useStage();
    const armed = id === 'b59-ready' || id === 'b59-last' || id === 'b59-fired';
    return { id, line, ending, armed, calm: !!ending || id === 'b59-fired' && line > 0, gone: id === 'b59-fired' && line > 0, near: armed || id === 'b59-deep' ? 1 : .82 };
}

export function Boat() {
    const { id, armed, calm, gone, near } = useMoment();
    const boat = useRef<Group>(null);
    useBangs(!calm, near);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime, hit = ring(t);
        boat.current?.position.set(Math.sin(t * 31) * .05 * hit, Math.sin(t * 43) * .09 * hit, 0);
        if (boat.current) boat.current.rotation.set(0, 0, Math.sin(t * .5) * .004 + Math.sin(t * 17) * .011 * hit);
    });
    const watered = useDone('b59-water');
    const people = useMemo(() => crew(armed ? 'tube' : 'rack', watered), [armed, watered]);
    const walking = id === 'explore-b59';
    return <group>
        <group ref={boat}>
            <group scale={M}>
                <Shell />
                <Many build={buildRib} spots={RIBS} roughness={.5} metalness={.15} grain="none" shadow={false} />
                <Model build={buildPipes} roughness={.42} metalness={.3} grain="none" />
                <Divider z={FRAMES.fore} /><Divider z={FRAMES.aft} />
                <Dials />
                <Many build={buildCage} spots={[...WHITE, ...REDS]} roughness={.5} metalness={.4} grain="none" shadow={false} />
                <Many build={buildBulb} spots={WHITE} glow={1.9} shadow={false} /><Many build={buildBulb} spots={REDS_LIT} glow={2.2} shadow={false} />
                {/* the control room */}
                <Model build={buildValves} position={VALVES} rotation={[0, PORT, 0]} roughness={.4} metalness={.3} grain="none" />
                <Model build={buildHelm} position={HELM} rotation={[0, STAR, 0]} roughness={.45} metalness={.25} grain="none" />
                <Model build={buildPeriscope} position={[0, 0, -2.3]} roughness={.28} metalness={.6} grain="none" />
                <Model build={buildListening} position={EARS} rotation={[0, STAR, 0]} roughness={.5} metalness={.2} grain="none" />
                <Model build={buildLadder} position={[-1.15, 0, 4.1]} roughness={.4} metalness={.5} grain="none" />
                <Table at={[-1.72, 0, -4.1]} turn={PORT} long={1.5} deep={.95} high={.86} legs="drawers" wood="#5b4433" scale={1} />
                <mesh position={[-1.7, .872, -4.1]} rotation={[-Math.PI / 2, 0, PORT]}><planeGeometry args={[1.3, .84]} /><meshStandardMaterial map={CHART()} roughness={.9} userData-grain="none" /></mesh>
                <Swinging />
                <Chairs style="plain" cloth="#3b3a34" frame="#4d5653" scale={.92} places={SEATS} />
                {/* the torpedo room */}
                <Many build={buildTube} spots={TUBES} roughness={.32} metalness={.45} grain="none" />
                <Many build={buildCradle} spots={CRADLES} roughness={.5} metalness={.3} grain="none" />
                <Many build={buildTorpedo} spots={FISH} roughness={.35} metalness={.4} grain="none" />
                {!gone && <group position={armed ? [.56, 1.45, -12.1] : [1.5, 1.58, -10.6]}><Model build={buildSpecial} roughness={.26} metalness={.25} grain="none" /></group>}
                {/* the crew space */}
                <Many build={buildBunks} spots={BUNKS} roughness={.75} metalness={.1} grain="none" />
                <Model build={buildWater} position={WATER} rotation={[0, STAR, 0]} roughness={.3} metalness={.4} grain="none" />
                <Model build={buildLeak} position={LEAK} rotation={[0, STAR, 0]} roughness={.4} metalness={.3} grain="none" /><Spray />
                <Drops /><Haze />
                <Crowd members={people} />
                {!walking && <Crowd members={LISTENER} />}
            </group>
        </group>
        {walking && <>
            <Taker deed="water" flag="b59-water" thing="mug" model="c-modern-man-4" at={[EARS_AT[0], 0, EARS_AT[2]]} facing={PORT} metre={M} before="desk" thanks="nod" after="desk" />
            <Notable model="savitsky" at={[-.95 * M, 0, -1.5 * M]} facing={.75} metre={M} clip="urge" mood="stern" />
            <Notable model="c-soviet-officer" at={[-.72 * M, 0, -3.5 * M]} facing={.5} metre={M} clip="think" />
        </>}
        <Lamps alarm={armed} />
        <hemisphereLight args={['#cbbfa4', '#2c2a26', .42]} />
    </group>;
}
const REDS_LIT: Spot[] = REDS.map(s => ({ ...s, tint: '#ff3a20' }));
const EARS_SEAT = SEATS[2].at, EARS_AT: Vec3 = [EARS_SEAT[0] * M, 0, EARS_SEAT[2] * M];
const LISTENER: Member[] = [{ kind: 'modern-man-4', position: EARS_SEAT, facing: PORT, clip: 'desk', phase: 2 }];
