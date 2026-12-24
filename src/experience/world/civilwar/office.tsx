/* What happens in Lincoln's office from one moment to the next: who has come, what lies on the table, day or rain. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, CylinderGeometry, Group, LatheGeometry, Light, PointLight, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, type Object3D, type Texture } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import type { ClipName } from '../../people/clips';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { loadFigure } from '../../people/models';
import { buildDoors } from '../joinery';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import type { Vec3 } from '../../types';

/** Units to the metre in the office. */
const METRE = 3.05;
const CALLERS = ['lincoln-indoors', 'douglass', ...['victorian-elder', 'victorian-gent', 'victorian-clerk', 'victorian-free', 'victorian-woman', 'victorian-woman-2', 'civilwar'].map(k => `c-${k}`)];
interface Player { at: Vec3; facing: number; clip: ClipName; talking?: boolean }
export interface Moment { night?: boolean; rain?: boolean; lincoln?: Player; douglass?: Player; people: Member[]; hat?: boolean }

const BLACK = '#2c2b30', BROWN = '#4a3a30', GREY = '#4d4f55', NAVY = '#2b3346', OLIVE = '#4b4a38';
const who = (kind: string, x: number, z: number, facing: number, clip: ClipName, tint = BLACK, size = 1): Member => ({ kind, position: [x, 0, z], facing, clip, tint, size, phase: Math.abs(x * 2.3 + z * 3.1) % 9 });

/** Secretaries round the table, some seated, some at the window. */
const CABINET: Member[] = [
    who('victorian-elder', 2.7, -3.3, -.1, 'sit', BROWN), who('victorian-gent', 6.5, .2, -1.6, 'sit', GREY), who('victorian-clerk', -6.4, .4, 1.4, 'sit', OLIVE),
    who('victorian-gent', 5.5, -4.6, -.7, 'argue', NAVY), who('victorian-elder', 7.7, -5.6, -.9, 'listen', BLACK), who('victorian-gent', -5.6, -4.8, .8, 'think', BROWN), who('civilwar', -7.6, -5.9, .7, 'wait', '#2f4166'),
];
const CLERK = (x: number, z: number, facing: number): Member => who('victorian-clerk', x, z, facing, 'present', '#3b3a42');
/** Men who have come to enlist, in a line from the door. */
const PETITIONERS: Member[] = [
    who('victorian-free', -7.6, 4.1, 1.2, 'talk', BROWN), who('victorian-free', -9.4, 5.1, 1.2, 'listen', GREY), who('victorian-free', -10.7, 4.1, 1.3, 'look', OLIVE, .97), who('isaac-lady', -11.6, 5.9, 1.2, 'wait', '#6d4d5c', .95),
    who('victorian-free', -13.1, 5.0, 1.3, 'wait', NAVY, 1.03), who('civilwar', -7.4, .3, .1, 'breathe', '#2f4166'), who('victorian-clerk', -4.9, .2 + 2.4, -1.1, 'nod', '#3b3a42'),
].map(m => m.kind === 'isaac-lady' ? { ...m, kind: 'victorian-woman' } : m);
/** News at night: a clerk from the War Department's telegraph, and an officer at the map. */
const NEWS: Moment = {
    night: true, rain: true, hat: true, lincoln: { at: [10.6, 0, -2.6], facing: 1.25, clip: 'think' },
    people: [CLERK(7.2, -4.6, 1.1), who('civilwar', 13.4, 1.6, 2.6, 'talk', '#2f4166'), who('victorian-elder', 4.7, -6.6, 1, 'listen', BLACK), who('victorian-gent', -2.8, -3.3, .3, 'sit', BROWN)],
};
const STANDING: Player = { at: [-2.45, 0, -1.9], facing: .29, clip: 'listen' }, SEATED: Player = { at: [-2.8, 0, -3.25], facing: 0, clip: 'desk' };
const ANSWERS: Player = { at: [2.5, 0, -1.85], facing: -.6, clip: 'talk', talking: true };

export function momentOf(id: string, line: number): Moment {
    switch (id) {
        case 'emancipation-choice': return { lincoln: STANDING, people: CABINET, hat: true };
        case 'proclamation': return ([
            { lincoln: SEATED, hat: true, people: [who('victorian-elder', -5.3, -4.3, .9, 'listen', BLACK), who('victorian-gent', -.1, -4.1, -.7, 'nod', BROWN), who('victorian-gent', 2.6, -3.3, -.1, 'sit', GREY), who('victorian-clerk', 5.1, -2.7, -1, 'wait', '#3b3a42'), who('civilwar', 7.6, -5.4, -.7, 'breathe', '#2f4166')] },
            { night: true, douglass: { at: [1.6, 0, -2.2], facing: -.05, clip: 'talk2', talking: true }, people: [CLERK(-1.4, -2.5, .9), who('victorian-free', 4.4, -3, -.6, 'clap', BROWN), who('victorian-free', 6.2, -2.1, -.9, 'cheer', NAVY), who('victorian-woman-2', 5.6, -4.8, -.6, 'clap', '#6d4d5c', .95), who('victorian-elder', -4.4, -3.6, .8, 'clap', BLACK), who('victorian-woman', -6.1, -4.8, .9, 'listen', '#4f6a78', .95), who('victorian-free', 7.9, -4.6, -.9, 'clap', OLIVE)] },
            { lincoln: { at: [-5.6, 0, 4.4], facing: -1.35, clip: 'present', talking: true }, people: PETITIONERS, hat: true },
            NEWS,
        ] as Moment[])[Math.min(3, Math.max(0, line))];
        case 'delay-cinematic': return line === 0 ? { lincoln: SEATED, douglass: ANSWERS, people: [], hat: true }
            : line === 1 ? { lincoln: { ...STANDING, clip: 'think' }, people: CABINET, hat: true } : NEWS;
        case 'stayed-home': return line === 0
            ? { night: true, hat: true, lincoln: { ...SEATED, clip: 'sit' }, people: [who('victorian-woman-2', 2.6, -3.3, -.15, 'sit', '#6d4d5c', .94)] }
            : { lincoln: SEATED, hat: true, people: [who('victorian-clerk', -6.2, -2.2, 1, 'wait', '#3b3a42')] };
        case 'lincoln-survives': return { lincoln: SEATED, hat: true, people: [who('victorian-elder', 6.5, .2, -1.6, 'sit', BROWN), who('victorian-gent', 4.9, -4.2, -.8, 'talk', NAVY)] };
        case 'buyout-refused': return { night: true, rain: true, hat: true, lincoln: line > 0 ? { ...STANDING, clip: 'think' } : SEATED, people: [CLERK(1.3, -2.4, -1), who('victorian-elder', 6.5, .2, -1.6, 'sit', BROWN), who('victorian-gent', 5.4, -4.7, -.7, 'argue', NAVY)] };
        case 'buyout-success': return line === 0
            ? { lincoln: STANDING, hat: true, people: [who('victorian-gent', -.2, -2.6, 0, 'desk', BROWN), who('victorian-elder', 2.7, -3.3, -.1, 'sit', GREY), who('victorian-gent', 5, -2.7, -.9, 'nod', NAVY), who('victorian-elder', 6.9, -4.9, -.8, 'wait', BLACK), who('victorian-clerk', -6, -4.4, .8, 'listen', '#3b3a42')].filter(m => m.position[0] !== -.2) }
            : line === 1 ? { lincoln: { at: [-5.6, 0, 4.4], facing: -1.35, clip: 'present', talking: true }, hat: true, people: PETITIONERS.map((m, i) => i % 2 && m.kind === 'victorian-free' ? { ...m, kind: 'victorian-gent' } : m) }
                : { lincoln: { ...STANDING, clip: 'listen' }, douglass: ANSWERS, hat: true, people: [] };
        default: // the offer to the border states
            return { lincoln: STANDING, douglass: { ...ANSWERS, at: [.2, 0, -2.3], facing: -.2, clip: 'listen', talking: false }, hat: true, people: [who('victorian-elder', 2.7, -3.3, -.1, 'sit', GREY), who('victorian-gent', 6.5, .2, -1.6, 'sit', BROWN), who('victorian-gent', 5.3, -4.6, -.7, 'argue', NAVY), who('victorian-elder', 7.6, -5.4, -.8, 'listen', BLACK), who('victorian-clerk', -6, -4.4, .8, 'wait', '#3b3a42')] };
    }
}

const lathe = (points: [number, number][], sides = 24) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
/** A brass oil lamp with a milk-glass shade. In metres. */
const oilLamp = () => join([
    piece(lathe([[0, 0], [.085, 0], [.085, .012], [.05, .025], [.025, .05], [.02, .1], [.03, .12], [.07, .15], [.078, .19], [.06, .225], [.03, .235], [.03, .26], [0, .26]]), '#a98143'),
    piece(pipe(.02, .2, .024, 14), '#efe6cf', [0, .37, 0]), piece(new TorusGeometry(.082, .004, 6, 26).rotateX(Math.PI / 2), '#a98143', [0, .292, 0]),
]);
const lampShade = () => join([piece(lathe([[.045, .41], [.07, .385], [.105, .33], [.112, .295]]), '#ffe3b4')]);
/** The tall silk hat with a mourning band. */
const silkHat = () => join([
    piece(lathe([[0, .245], [.088, .245], [.092, .235], [.086, .12], [.088, .01], [.098, .004], [.15, .004], [.158, .012], [.15, .018], [.092, .02]], 32).scale(1, 1, 1.18), '#17171b'), piece(new CylinderGeometry(.0905, .0905, .055, 32, 1, true).scale(1, 1, 1.18), '#08080a', [0, .05, 0]),
]);
const inkstand = () => join([piece(new CylinderGeometry(.07, .08, .02, 20), '#5a3d28', [0, .01, 0]), piece(lathe([[0, 0], [.028, 0], [.03, .03], [.016, .045], [.02, .052]], 14), '#20282c', [-.02, .02, 0]), piece(pipe(.0025, .2, .0045, 5), '#e9e2cf', [.03, .1, 0], [0, 0, -.5]), piece(new SphereGeometry(.012, 8, 6), '#a98143', [.045, .03, .03])]);
const doors = () => buildDoors('#5d4030');

let panes: Texture[] | undefined;
/** The square outside at night, with rain on the glass or without. */
function nightGlass(rain: boolean) {
    if (!panes) panes = [false, true].map(wet => {
        const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 640;
        const c = canvas.getContext('2d')!, random = mulberry32(wet ? 65 : 63), sky = c.createLinearGradient(0, 0, 0, 640);
        sky.addColorStop(0, '#0a1020'); sky.addColorStop(.6, wet ? '#1a2434' : '#1c2946'); sky.addColorStop(1, '#141618'); c.fillStyle = sky; c.fillRect(0, 0, 256, 640);
        if (!wet) for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(230,235,255,${random() * .7})`; c.fillRect(random() * 256, random() * 330, 1.6, 1.6); }
        c.fillStyle = '#0d1014'; for (let x = 0; x < 256; x += 42) c.fillRect(x, 380 + random() * 40, 40, 260);
        for (let i = 0; i < 26; i++) { c.fillStyle = random() < .4 ? '#e8a850' : '#2a2620'; c.fillRect(6 + random() * 240, 430 + random() * 120, 7, 12); }
        for (const x of [60, 190]) { const g = c.createRadialGradient(x, 520, 2, x, 520, wet ? 70 : 44); g.addColorStop(0, '#ffd48a'); g.addColorStop(.25, '#c9853f88'); g.addColorStop(1, '#c9853f00'); c.fillStyle = g; c.fillRect(0, 380, 256, 260); }
        if (wet) { c.lineCap = 'round'; for (let i = 0; i < 240; i++) { const x = random() * 256, y = random() * 640, l = 10 + random() * 52; c.strokeStyle = `rgba(190,210,235,${.08 + random() * .22})`; c.lineWidth = .8 + random() * 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * .12, y + l); c.stroke(); if (random() < .3) { c.fillStyle = 'rgba(225,232,245,.55)'; c.beginPath(); c.arc(x - l * .12, y + l, 1.8, 0, 7); c.fill(); } } }
        const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; return map;
    });
    return panes[rain ? 1 : 0];
}

/** Turns the daylight of the world outside down while it is night in this room. */
function Dusk({ room }: { room: { current: Group | null } }) {
    const scene = useThree(s => s.scene);
    useEffect(() => {
        const before = new Map<Light, number>(), env = scene.environmentIntensity;
        const mine = (o: Object3D | null): boolean => !!o && (o === room.current || mine(o.parent));
        scene.traverse(o => { if (o instanceof Light && !(o instanceof PointLight) && !mine(o)) before.set(o, o.intensity); });
        before.forEach((power, light) => { light.intensity = power * .16; });
        scene.environmentIntensity = env * .2;
        return () => { before.forEach((power, light) => { light.intensity = power; }); scene.environmentIntensity = env; };
    }, [scene, room]);
    return null;
}

export function OfficeLife({ moment, windows }: { moment: Moment; windows: { at: number; y: number; w: number; h: number }[] }) {
    const { night, rain, lincoln, douglass, people, hat } = moment;
    const room = useRef<Group>(null), lamp = useRef<PointLight>(null), glass = useMemo(() => night ? nightGlass(!!rain) : null, [night, rain]);
    useFrame(({ clock }) => { if (lamp.current) lamp.current.intensity = (night ? 50 : 14) * (1 + Math.sin(clock.elapsedTime * 7) * .02 + Math.sin(clock.elapsedTime * 2.3) * .03); });
    // fetch everyone who may come in later, so that nobody appears late
    useEffect(() => { for (const model of CALLERS) void loadFigure(model).catch(() => undefined); }, []);
    const person = (model: string, p: Player) => <Notable model={model} at={p.at} facing={p.facing} metre={METRE} clip={p.clip} talking={p.talking} watch={p.clip === 'listen' || p.talking} />;
    return <group ref={room}>
        {night && <Dusk room={room} />}
        {glass && windows.map(({ at, y, w, h }) => <mesh key={at} position={[at, y + h / 2 - .17, -10.35]}><planeGeometry args={[w + 2, h + 2]} /><meshBasicMaterial map={glass} fog={false} /></mesh>)}
        {lincoln && person('lincoln-indoors', lincoln)}
        {douglass && person('douglass', douglass)}
        <Crowd members={people} metre={METRE} />
        <Model build={doors} position={[-15.95, .03, 5.4]} rotation={[0, Math.PI / 2, 0]} scale={3.4} roughness={.55} metalness={.05} grain="none" />
        <group position={[.75, 2.73, -1.3]} scale={METRE * 1.15}>
            <Model build={oilLamp} roughness={.35} metalness={.55} grain="none" />
            <mesh><primitive object={shade()} attach="geometry" /><meshStandardMaterial color="#ffe6bd" emissive="#ffb45e" emissiveIntensity={night ? 1.5 : .35} roughness={.5} userData-grain="none" /></mesh>
        </group>
        {hat && <Model build={silkHat} position={[3.75, 2.74, .85]} rotation={[0, .5, 0]} scale={METRE * 1.05} roughness={.32} metalness={.08} grain="none" both />}
        <Model build={inkstand} position={[1.45, 2.74, -.75]} scale={METRE * 1.1} roughness={.4} metalness={.2} grain="none" />
        <pointLight ref={lamp} position={[.75, 5.7, 1.1]} color="#ffb562" intensity={night ? 50 : 14} distance={24} decay={1.6} />
        {night && <pointLight position={[0, 2.2, -7.6]} color="#ff8a3c" intensity={46} distance={15} decay={1.7} />}
        {night && <pointLight position={[9.5, 6.6, 1.5]} color="#ffb870" intensity={42} distance={17} decay={1.7} />}
    </group>;
}
let one: ReturnType<typeof lampShade> | undefined;
const shade = () => one ??= lampShade();
