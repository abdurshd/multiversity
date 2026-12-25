/* What happens in Lincoln's office from one moment to the next: who has come, what lies on the table, day or rain. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, CylinderGeometry, Group, LatheGeometry, Light, PointLight, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, type Object3D, type Texture } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Crowd } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { loadFigure } from '../../people/models';
import { buildDoors } from '../joinery';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import type { Moment, Player } from './officeMoments';

/** Units to the metre in the office. */
const METRE = 3.05;
const CALLERS = ['lincoln-indoors', 'douglass', ...['victorian-elder', 'victorian-gent', 'victorian-clerk', 'victorian-free', 'victorian-woman', 'victorian-woman-2', 'civilwar'].map(k => `c-${k}`)];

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
