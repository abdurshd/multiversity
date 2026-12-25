/* The rooms where the Revolution was argued over, with the people in them. */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, LatheGeometry, MeshBasicMaterial, SRGBColorSpace, Vector2, type Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Triple } from '../../battle/machines';
import type { ClipName } from '../../people/clips';
import { Crowd, type Member } from '../../people/Crowd';
import { Building } from '../Building';
import { flagstones, planks } from '../floors';
import { Model } from '../Model';
import { mulberry32, Particles } from '../parts';
import {
    buildBenches, buildColour, buildConvention, buildFloorOfTheHouse, buildHoop, buildHoopFlames, buildOrangeTree, buildOrangery, buildTerrace, buildTribune, CHAMBER_METRE, CONVENTION,
    CONVENTION_SEATS, curtain, DOOR_BAY, HOUSE_FLAMES, ORANGERY, ORANGERY_BAYS, ORANGERY_SEATS, swag, TRIBUNE_FLAMES,
} from './hallKit';

const M = CHAMBER_METRE;
const wood = { roughness: .7, metalness: .06, grain: 'none' } as const, cotton = { roughness: .92, metalness: 0, grain: 'none', both: true } as const;
const BLUE = '#2b4584', WHITE = '#efe8d6', RED = '#a83833';

/** Candle flames, unlit and a little unsteady. */
export function Flames({ at }: { at: Triple[] }) {
    const mesh = useRef<Mesh>(null);
    const shape = useMemo(() => {
        const one = new LatheGeometry([[0, 0], [.014, .02], [.016, .05], [.008, .09], [0, .115]].map(([r, y]) => new Vector2(r, y)), 8);
        const all = mergeGeometries(at.map(p => one.clone().translate(...p)));
        one.dispose();
        return all;
    }, [at]);
    useEffect(() => () => shape.dispose(), [shape]);
    useFrame(({ clock }) => { if (mesh.current) (mesh.current.material as MeshBasicMaterial).color.setScalar(1).lerp(WARM, .5).multiplyScalar(1.5 + Math.sin(clock.elapsedTime * 11) * .12 + Math.sin(clock.elapsedTime * 7.3) * .1); });
    return <mesh ref={mesh} geometry={shape}><meshBasicMaterial color="#ffd58c" toneMapped={false} /></mesh>;
}
const WARM = new MeshBasicMaterial({ color: '#ffb256' }).color;

/** Daylight standing in the dusty air behind each window. `sun` is where the light comes from. */
export function Shafts({ x, holes, wide, low, high, sun, power, reach = 99 }: { x: number; holes: number[]; wide: number; low: number; high: number; sun: Triple; power: number; reach?: number }) {
    const shape = useMemo(() => {
        const at: number[] = [], tone: number[] = [], [sx, sy, sz] = sun;
        for (const hole of holes) for (let k = 0; k < 9; k++) {
            const z = hole + (k / 8 - .5) * wide * .86, end = (y: number, t: number): Triple => [x - sx * t, y - sy * t, z - sz * t];
            const n = 7, down = (y: number) => Math.min(y / sy, reach);
            for (let i = 0; i < n; i++) {
                const a = end(high, down(high) * i / n), b = end(high, down(high) * (i + 1) / n), c = end(low, down(low) * i / n), d = end(low, down(low) * (i + 1) / n);
                const f = (1 - i / n) ** 1.3 * power, g = (1 - (i + 1) / n) ** 1.3 * power;
                at.push(...a, ...c, ...b, ...b, ...c, ...d);
                for (const v of [f, f * .6, g, g, f * .6, g * .6]) tone.push(v, v * .9, v * .7);
            }
        }
        const g = new BufferGeometry();
        g.setAttribute('position', new Float32BufferAttribute(at, 3)); g.setAttribute('color', new Float32BufferAttribute(tone, 3));
        return g;
    }, [x, holes, wide, low, high, sun, power, reach]);
    useEffect(() => () => shape.dispose(), [shape]);
    return <mesh geometry={shape} renderOrder={4}><meshBasicMaterial vertexColors transparent blending={AdditiveBlending} depthWrite={false} side={DoubleSide} fog={false} /></mesh>;
}
const MORNING: Triple = [-.545, .636, .545], LONG: Triple = [-.545, .636, .545];

/** A woven hunting park with a border of fruit and flowers. */
function weave(seed: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 640;
    const c = canvas.getContext('2d')!, random = mulberry32(seed * 131);
    const sky = c.createLinearGradient(0, 0, 0, 640);
    sky.addColorStop(0, '#93a196'); sky.addColorStop(.45, '#b5ad86'); sky.addColorStop(.55, '#6f7a50'); sky.addColorStop(1, '#3d4a31');
    c.fillStyle = sky; c.fillRect(0, 0, 512, 640);
    c.fillStyle = '#7f92a0'; c.beginPath(); c.moveTo(0, 340); for (let x = 0; x <= 512; x += 32) c.lineTo(x, 300 + Math.sin(x * .02 + seed) * 26 + random() * 12); c.lineTo(512, 360); c.lineTo(0, 360); c.fill();
    // a white house at the end of an avenue
    const house = 170 + random() * 170; c.fillStyle = '#d3c7a4'; c.fillRect(house, 292, 74, 34); c.fillStyle = '#5c6a72'; c.beginPath(); c.moveTo(house - 5, 293); c.lineTo(house + 37, 268); c.lineTo(house + 79, 293); c.fill();
    c.fillStyle = '#4c5a50'; for (let i = 0; i < 6; i++) c.fillRect(house + 6 + i * 11.5, 300, 5, 12);
    c.fillStyle = '#a4ab93'; c.beginPath(); c.moveTo(house + 20, 330); c.quadraticCurveTo(200, 450, 120, 640); c.lineTo(260, 640); c.quadraticCurveTo(280, 450, house + 52, 330); c.fill();
    const leaves = ['#2d4130', '#3c5638', '#50694a', '#6d7a48', '#8b7e46', '#35504a'];
    for (const [x, foot, high, spread] of [[70, 600, 430, 120], [450, 620, 470, 130], [350, 470, 230, 70], [150, 440, 180, 60]]) {
        c.strokeStyle = '#4b3a29'; c.lineWidth = spread / 9; c.beginPath(); c.moveTo(x, foot); c.bezierCurveTo(x + 14, foot - high * .3, x - 18, foot - high * .5, x + 6, foot - high * .85); c.stroke();
        for (let i = 0; i < 900; i++) { const a = random() * 6.3, r = Math.sqrt(random()); c.fillStyle = leaves[Math.floor(random() * 6)]; c.beginPath(); c.ellipse(x + Math.cos(a) * r * spread, foot - high * .78 + Math.sin(a) * r * spread * .9, 7, 3.4, random() * 3, 0, 7); c.fill(); }
    }
    // riders and a hound
    for (const [x, y, coat] of [[250, 520, '#9a3a32'], [318, 500, '#38527c']] as const) {
        c.fillStyle = '#75543a'; c.beginPath(); c.ellipse(x, y, 32, 14, -.05, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 34, y - 20, 9, 15, .7, 0, 7); c.fill();
        c.lineWidth = 5; c.strokeStyle = '#5d422d'; for (const d of [-22, -12, 14, 24]) { c.beginPath(); c.moveTo(x + d, y + 8); c.lineTo(x + d + 6, y + 38); c.stroke(); }
        c.fillStyle = coat; c.fillRect(x - 9, y - 42, 18, 32); c.fillStyle = '#d9b592'; c.beginPath(); c.arc(x, y - 49, 7, 0, 7); c.fill(); c.fillStyle = '#2c2622'; c.fillRect(x - 11, y - 58, 22, 5);
    }
    c.fillStyle = '#d8ccae'; c.beginPath(); c.ellipse(196, 556, 18, 6, 0, 0, 7); c.fill();
    c.lineWidth = 46; c.strokeStyle = '#5e2f2b'; c.strokeRect(23, 23, 466, 594); c.lineWidth = 3; c.strokeStyle = '#c4a158'; c.strokeRect(5, 5, 502, 630); c.strokeRect(45, 45, 422, 550);
    for (let i = 0; i < 260; i++) {
        const along = random(), side = i % 4, x = side < 2 ? along * 512 : side === 2 ? 23 : 489, y = side < 2 ? (side ? 23 : 617) : along * 640;
        c.fillStyle = ['#c4a158', '#7f8d58', '#b8584a', '#d8c398', '#5d7a72'][i % 5]; c.beginPath(); c.ellipse(x + (random() - .5) * 26, y + (random() - .5) * 26, 6, 4, random() * 3, 0, 7); c.fill();
    }
    // the threads
    c.globalAlpha = .13; for (let y = 0; y < 640; y += 3) { c.fillStyle = y % 2 ? '#000' : '#fff'; c.fillRect(0, y, 512, 1); }
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 6;
    return map;
}

function Tapestry({ z, seed }: { z: number; seed: number }) {
    const map = useMemo(() => weave(seed), [seed]);
    useEffect(() => () => map.dispose(), [map]);
    return <mesh position={[ORANGERY.half - .05, 3.1, z]} rotation-y={-Math.PI / 2} receiveShadow><boxGeometry args={[3, 3.8, .04]} /><meshStandardMaterial map={map} roughness={.95} userData-grain="none" /></mesh>;
}

export function Floor({ half, back, front, tiles }: { half: number; back: number; front: number; tiles: 'stone' | 'boards' }) {
    const laid = useMemo(() => tiles === 'stone' ? flagstones('#c6b79a', '#a5957b', 6) : planks('#7d6248', 9, 4), [tiles]);
    const shape = useMemo(() => {
        const g = new BufferGeometry(), at = [-half, 0, back, -half, 0, front, half, 0, back, half, 0, back, -half, 0, front, half, 0, front], uv: number[] = [];
        for (let i = 0; i < 18; i += 3) uv.push(at[i] / laid.span * 1.6, at[i + 2] / laid.span * 1.6);
        g.setAttribute('position', new Float32BufferAttribute(at, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
        return g;
    }, [half, back, front, laid]);
    useEffect(() => () => shape.dispose(), [shape]);
    return <mesh geometry={shape} position-y={.03} receiveShadow><meshStandardMaterial map={laid.map} bumpMap={laid.bump} bumpScale={.6} roughness={.6} userData-grain="none" /></mesh>;
}

const orangeTree = () => buildOrangeTree(1), orangeTree2 = () => buildOrangeTree(2);
const greatSwag = () => swag(4.4, .95, .5, [BLUE, WHITE, RED]), smallSwag = () => swag(3.4, .5, .22, [BLUE, WHITE, RED]);
const canopy = () => curtain(4.1, 4.9, [BLUE, BLUE, WHITE, WHITE, RED, RED]);
const nationalColour = () => buildColour([BLUE, WHITE, RED]), austrian = () => buildColour(['#d9b34a', '#2b2723']), spanish = () => buildColour([WHITE, '#a8453a', WHITE]);
const hoop = () => buildHoop(), hoopFlames = () => buildHoopFlames();

export function Lustre({ at }: { at: Triple }) {
    return <group position={at}>
        <Model build={hoop} roughness={.4} metalness={.6} grain="none" />
        <Model build={hoopFlames} roughness={1} metalness={0} grain="none" />
    </group>;
}

const ANGRY: ClipName[] = ['argue', 'urge', 'cheer', 'talk2', 'argue', 'urge'];
const man = (i: number) => i % 3 ? 'colonial-man' : 'colonial-man-2';
const GUARD = '#2f4274', SCARLET = ['#a32f2b', '#96302c', '#ad3a30', '#8c2a2a'], SOBER = ['#4b4640', '#5a4a3c', '#3f4650', '#5b5348', '#493a3a', '#3a4238'];

/** Those who sit in rows, some on their feet. */
function seated(places: { x: number; y: number; z: number; turn: number }[], seed: number, coats: string[], unrest: number, empty: number): Member[] {
    const random = mulberry32(seed);
    return places.flatMap((p, i) => {
        if (random() < empty) return [];
        const up = random() < unrest;
        return [{ kind: man(i), position: [p.x, p.y, p.z], facing: p.turn + (random() - .5) * .5, size: .96 + random() * .08, clip: up ? ANGRY[i % 6] : 'sit', phase: random() * 9, tint: coats[Math.floor(random() * coats.length)] }];
    });
}

export function Orangery({ calm = false, children }: { calm?: boolean; children?: ReactNode }) {
    const people = useMemo<Member[]>(() => {
        const red = (i: number) => SCARLET[i % 4], out = seated(ORANGERY_SEATS, 5, [...SCARLET, ...SCARLET, '#4b4640'], .62, .22);
        // the deputies who have left their benches and press round the general
        const ring: [number, number, ClipName][] = [[-1.75, -1.5, 'argue'], [1.65, -1.7, 'urge'], [-2.7, -.45, 'cheer'], [2.6, -.8, 'argue'], [.35, -2.6, 'cheer'], [-.85, -2.75, 'urge'], [-3.4, -1.9, 'talk2'], [3.4, -2.2, 'cheer'], [1.5, -3.2, 'argue'], [-2.2, -3, 'cheer']];
        ring.forEach(([x, z, clip], i) => out.push({ kind: man(i), position: [x, 0, z], facing: Math.atan2(-.1 - x, .2 - z), clip: calm && i % 2 ? 'talk' : clip, phase: i * 1.7, tint: i % 4 === 3 ? '#4b4640' : red(i) }));
        // the president and his clerks on the platform
        out.push({ kind: 'colonial-man-2', position: [0, 1.07, -15.35], facing: 0, clip: 'urge', phase: 2, tint: '#a32f2b' }, { kind: 'colonial-man', position: [-2, 1.07, -14.4], facing: .5, clip: 'argue', phase: 4, tint: '#96302c' }, { kind: 'colonial-man', position: [2.1, 1.07, -14.5], facing: -.4, clip: 'talk', phase: 1, tint: '#4b4640' });
        // grenadiers come in by the inner door
        for (let i = 0; i < 7; i++) out.push({ kind: 'guard-1793', tint: GUARD, position: [5.6 - (i % 2) * .85 + Math.floor(i / 2) * (i < 4 ? .1 : .95), 0, DOOR_BAY - .4 + (i % 2) * .7 + (i < 4 ? (i - 1) * .85 : 0)], facing: -Math.PI / 2 - .2, clip: i % 3 ? 'wait' : 'look', phase: i * 1.3 });
        out.push({ kind: 'guard-1793', tint: GUARD, position: [5.3, 0, 1.7], facing: -1.9, clip: 'wait', phase: 3 }, { kind: 'guard-1793', tint: GUARD, position: [5.35, 0, 3.1], facing: -1.9, clip: 'look', phase: 5 });
        // two deputies have already chosen the window
        out.push({ kind: 'colonial-man', position: [-5.75, 0, -4.1], facing: -Math.PI / 2 - .3, clip: 'look', phase: 1, tint: '#ad3a30' }, { kind: 'colonial-man-2', position: [-8.6, 0, -6.6], facing: -2.2, clip: 'run', phase: 3, tint: '#96302c' });
        return out;
    }, [calm]);
    return <>
        <group scale={M}>
            <Building build={buildOrangery} />
            <Building build={buildTerrace} at={[0, -.02, 0]} />
            <Floor {...ORANGERY} tiles="stone" />
            <Model build={buildTribune} {...wood} />
            <Model build={buildBenches} {...wood} />
            <Model build={canopy} position={[0, 1.6, ORANGERY.back + .32]} {...cotton} />
            <Model build={greatSwag} position={[0, 6.5, ORANGERY.back + .55]} {...cotton} />
            <Model build={smallSwag} position={[0, 1.84, -14.17]} {...cotton} />
            {[-1, 1].map(s => <Model key={s} build={nationalColour} position={[s * 1.9, 1.1, -16.4]} rotation={[.05, s > 0 ? .2 : Math.PI - .2, s * .16]} {...cotton} />)}
            {[-12.5, -8.5, -.5, 3.5].map((z, i) => <Tapestry key={z} z={z} seed={i + 1} />)}
            {([[-5.35, -10.5], [-5.35, -6.5], [-5.35, -2.5], [-5.35, 1.5], [5.3, -10.5], [5.3, 5.3]] as const).map(([x, z], i) => <Model key={`${x}${z}`} build={i % 2 ? orangeTree : orangeTree2} position={[x, 0, z]} rotation={[0, i * 1.1, 0]} scale={.94 + i % 3 * .05} both roughness={.7} metalness={0} grain="none" />)}
            <Lustre at={[0, 7.4, -8.5]} /><Lustre at={[0, 7.4, -.5]} />
            <Flames at={TRIBUNE_FLAMES} />
            <Shafts x={-ORANGERY.half - .3} holes={ORANGERY_BAYS} wide={2.4} low={.5} high={4.5} sun={MORNING} power={.026} />
            <Crowd members={people} detail={17} />
            <mesh rotation-x={-Math.PI / 2} position={[-36, -.03, -6]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#a2946f" roughness={1} userData-grain="ground" /></mesh>
        </group>
        {children}
        <Particles count={70} area={22} height={11} color="#ffe9bd" size={.05} speed={.05} />
        <pointLight position={[0, 3.3 * M, -12.6 * M]} color="#ffc684" intensity={120} distance={28} decay={1.7} />
        <pointLight position={[2.6 * M, 3.4 * M, 3.4 * M]} color="#ffe2bd" intensity={105} distance={30} decay={1.7} />
        <pointLight position={[-3 * M, 2.2 * M, -4 * M]} color="#ffedcf" intensity={60} distance={20} decay={1.8} />
        <pointLight position={[(ORANGERY.half + 2.6) * M, 2.6 * M, DOOR_BAY * M]} color="#ffb673" intensity={40} distance={13} decay={1.8} />
    </>;
}

export function Convention({ uproar = false, bar = false, children }: { uproar?: boolean; bar?: boolean; children?: ReactNode }) {
    const house = useMemo(() => () => buildFloorOfTheHouse(bar), [bar]);
    const people = useMemo<Member[]>(() => {
        const random = mulberry32(93), out = seated(CONVENTION_SEATS, 12, SOBER, uproar ? .66 : .1, .3);
        // the public in the boxes
        const kinds = ['sansculotte', 'colonial-woman', 'sansculotte-2', 'colonial-woman-3', 'colonial-worker', 'colonial-woman-2'];
        for (const s of [-1, 1]) for (const z of [-12.4, -8, -3.6, .8, 5.2]) for (let k = 0; k < 4; k++) out.push({
            kind: kinds[Math.floor(random() * 6)], position: [s * (CONVENTION.half + .55 + (k % 2) * .5), 3.3, z - 1.2 + k * .8], facing: -s * Math.PI / 2 + (random() - .5) * .6, clip: uproar && k % 2 ? 'cheer' : (['look', 'talk', 'listen', 'wait'] as const)[k], phase: random() * 9,
        });
        // the president, his secretaries, and clerks at their table
        out.push({ kind: 'colonial-man-2', position: [0, 1.74, -13.5], facing: 0, clip: uproar ? 'urge' : 'listen', phase: 3, tint: '#4b4640' }, { kind: 'colonial-man', position: [-1.7, 1.74, -13.3], facing: .3, clip: 'think', phase: 1, tint: '#3f4650' }, { kind: 'colonial-man', position: [1.8, 1.74, -13.3], facing: -.3, clip: 'talk', phase: 5, tint: '#5a4a3c' });
        for (const [x, z, t] of [[-1, -8.3, 0], [1, -8.3, -.1], [-1, -6.45, Math.PI]] as const) out.push({ kind: man(x + 3), position: [x, 0, z], facing: t, clip: 'desk', phase: x + z + 12, tint: '#493a3a' });
        // guards at the bar and beside the tribune
        for (const s of [-1, 1]) out.push({ kind: 'guard-1793', tint: GUARD, position: [s * 2.75, 0, -9.9], facing: -s * .3, clip: 'wait', phase: 2 + s });
        if (bar) for (const s of [-1, 1]) out.push({ kind: 'guard-1793', tint: GUARD, position: [s * 1.62, 0, -.55], facing: -s * .25, clip: 'wait', phase: 4 + s });
        if (uproar) {
            const ring: [number, number, ClipName][] = [[-1.7, -3.9, 'cheer'], [1.8, -3.7, 'urge'], [-2.5, -2.5, 'argue'], [2.6, -2.3, 'cheer'], [-.7, -4.9, 'argue'], [.9, -5.1, 'cheer'], [2.9, -.9, 'urge'], [-2.9, -.8, 'cheer']];
            ring.forEach(([x, z, clip], i) => out.push({ kind: man(i), position: [x, 0, z], facing: Math.atan2(-x, -2 - z), clip, phase: i * 1.3, tint: SOBER[i % 6] }));
            for (const s of [-1, 1]) out.push({ kind: 'guard-1793', tint: GUARD, position: [s * 1.15, 0, -2.75], facing: -s * .8, clip: 'look', phase: 6 + s });
        }
        return out;
    }, [uproar, bar]);
    return <>
        <group scale={M}>
            <Building build={buildConvention} />
            <Floor half={CONVENTION.half} back={CONVENTION.back} front={CONVENTION.front} tiles="boards" />
            <Model build={house} {...wood} />
            <Flames at={HOUSE_FLAMES} />
            {[-1, 1].flatMap(s => [[1.95, nationalColour, .3], [2.35, s > 0 ? austrian : spanish, .52], [2.8, s > 0 ? spanish : austrian, .74]].map(([x, build, lean], i) => <Model key={`${s}${i}`} build={build as () => BufferGeometry} position={[s * (x as number), 4.6, CONVENTION.back + .5]} rotation={[.3, s > 0 ? 0 : Math.PI, s > 0 ? -(lean as number) : lean as number]} {...cotton} />))}
            <Lustre at={[0, 9.4, -8]} /><Lustre at={[0, 9.4, -.6]} />
            <Shafts x={-CONVENTION.half - .3} holes={[-12.4, -8, -3.6, .8, 5.2]} wide={1.9} low={7} high={8.3} sun={LONG} power={.021} />
            <Crowd members={people} detail={17} />
        </group>
        {children}
        <Particles count={60} area={24} height={15} color="#ffe6b4" size={.05} speed={.05} />
        <pointLight position={[0, 4 * M, -9.5 * M]} color="#ffcd8c" intensity={190} distance={34} decay={1.7} />
        <pointLight position={[0, 5 * M, 1.6 * M]} color="#ffdcae" intensity={210} distance={38} decay={1.7} />
        <pointLight position={[1.6 * M, 2.2 * M, 4.4 * M]} color="#ffe8cc" intensity={46} distance={18} decay={1.8} />
        {[-1, 1].map(s => <pointLight key={s} position={[s * (CONVENTION.half + .4) * M, 5.8 * M, -4 * M]} color="#ffb06a" intensity={70} distance={24} decay={1.6} />)}
    </>;
}
