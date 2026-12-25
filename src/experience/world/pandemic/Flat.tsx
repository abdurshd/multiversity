/* Lin Mei's flat on the ninth floor, days of closed doors: a bed, a map, a telephone, a door with twenty-seven temperatures on it, and a balcony before a city of lit windows. Metres. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, DynamicDrawUsage, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, type Mesh, type SpriteMaterial } from 'three';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { Many } from '../helix/Many';
import type { Spot } from '../helix/poses';
import { Model } from '../Model';
import { Lamps, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { canvasTexture, softSprite } from '../textures';
import { buildFacade, buildFacadeGlow, buildFlat, buildFlatGlow, buildShape, buildSlabBlock } from './laneKit';
import { buildCar } from './street';

const M = 3.04, HERE: Spot[] = [{ at: [0, 0, 0] }], GROUND = -26;
/** The blocks across the court: x and z of the middle of the front, and how far they are turned. */
const BLOCKS: Spot[] = [{ at: [-13, GROUND, -40.2], turn: .04 }, { at: [14.5, GROUND, -42], turn: -.07 }, { at: [44, GROUND, -36], turn: -.5 }, { at: [-44, GROUND, -36], turn: .5 }, { at: [2, GROUND - 6, -92], turn: 0 }];
const CARS: Spot[] = [[-11, -20, 0], [-7.4, -20.2, 0], [-3, -20, 0], [5, -19.8, 0], [9, -20.1, 0], [16, -12, 1.57]].map(([x, z, turn], i) => ({ at: [x, GROUND, z], turn, tint: ['#c9d2d8', '#8a3a30', '#39424c', '#d8d4c8', '#4a5a74', '#a8adb0'][i] }));
const LAMPS: Vec3[] = [[-16, 0, -15], [-4, 0, -15], [8, 0, -15], [20, 0, -15]].map(([x, , z]) => [x * M, GROUND * M, z * M]);

interface Pane { at: Vec3; turn: number; tone: string; soul: boolean; phase: number }
const PANES: Pane[] = (() => {
    const random = mulberry32(127), out: Pane[] = [], tones = ['#ffcf94', '#ffdcae', '#f6b878', '#ffe6c4', '#a9c4e8', '#ffc27a'];
    BLOCKS.forEach(({ at: [bx, by, bz], turn = 0 }, b) => { for (let f = 0; f < 28; f++) for (let i = 0; i < 8; i++) { if (random() > (b === 4 ? .5 : .74)) continue; const x = -10.5 + i * 3 + (random() - .5) * .3, c = Math.cos(turn), s = Math.sin(turn), z = 6.06; out.push({ at: [bx + x * c + z * s, by + f * 2.95 + 1.35, bz - x * s + z * c], turn, tone: tones[Math.floor(random() * 6)], soul: random() < .42 && b < 2, phase: random() * 9 }); } });
    return out;
})();
const SOULS: Spot[] = PANES.filter(p => p.soul).map(({ at: [x, y, z], turn }, i) => ({ at: [x + (i % 5 - 2) * .22, y - .95, z + .06], turn, size: 1.25 }));
/** Torches and telephones that people hold up when the shouting begins. */
const TORCHES = PANES.filter(p => p.soul).flatMap((p, i) => i % 2 ? [] : [{ at: [p.at[0] + .5, p.at[1] + .1, p.at[2] + .5] as Vec3, phase: p.phase }]);

function Windows() {
    const mesh = useMemo(() => {
        const m = new InstancedMesh(new PlaneGeometry(2, 1.72), new MeshBasicMaterial({ color: new Color().setScalar(1.15), toneMapped: false }), PANES.length), o = new Object3D(), c = new Color();
        PANES.forEach((p, i) => { o.position.set(...p.at); o.rotation.set(0, p.turn, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p.tone).multiplyScalar(p.soul ? 1 : .5 + (i % 4) * .14)); });
        m.frustumCulled = false; return m;
    }, []);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshBasicMaterial).dispose(); mesh.dispose(); }, [mesh]);
    return <primitive object={mesh} />;
}
function Torches({ on }: { on: boolean }) {
    const spot = useMemo(() => new Object3D(), []), still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const mesh = useMemo(() => { const m = new InstancedMesh(new PlaneGeometry(1.1, 1.1), new MeshBasicMaterial({ map: softSprite(), color: new Color('#eaf4ff').multiplyScalar(1.8), transparent: true, depthWrite: false, toneMapped: false, fog: false }), TORCHES.length); m.instanceMatrix.setUsage(DynamicDrawUsage); m.frustumCulled = false; return m; }, []);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshBasicMaterial).dispose(); mesh.dispose(); }, [mesh]);
    useFrame(({ clock }) => {
        const t = still ? 0 : clock.elapsedTime;
        TORCHES.forEach((p, i) => { const swing = Math.sin(t * 2.1 + p.phase); spot.position.set(p.at[0] + swing * .5, p.at[1] + Math.abs(Math.cos(t * 2.1 + p.phase)) * .3, p.at[2]); spot.scale.setScalar(on ? .8 + .4 * Math.abs(swing) : .001); spot.updateMatrix(); mesh.setMatrixAt(i, spot.matrix); });
        mesh.instanceMatrix.needsUpdate = true;
    });
    return <primitive object={mesh} />;
}
/** The boy across the court: three flashes, a pause. Once he has been answered he waves the light about for joy. */
const BOY: Vec3 = [-5.6, 5.2, -33.6];
function Boy({ answered }: { answered: boolean }) {
    const glow = useRef<SpriteMaterial>(null);
    useFrame(({ clock }) => { const t = clock.elapsedTime % 4.4, lit = answered ? .7 + .3 * Math.sin(clock.elapsedTime * 5) : [0, .7, 1.4].some(at => t > at && t < at + .34) ? 1 : .06; if (glow.current) glow.current.opacity = lit; });
    return <group position={BOY}>
        <mesh position={[0, -.1, -.12]}><planeGeometry args={[2.1, 1.8]} /><meshBasicMaterial color="#ffd9a0" toneMapped={false} /></mesh>
        <sprite scale={3.4}><spriteMaterial ref={glow} map={softSprite()} color="#f4faff" transparent depthWrite={false} fog={false} toneMapped={false} opacity={.06} /></sprite>
    </group>;
}
/** The only thing in the street that still works by itself. */
function TrafficLight() {
    const lamps = useRef<(Mesh | null)[]>([]);
    useFrame(({ clock }) => { const t = clock.elapsedTime % 12, on = t < 5 ? 0 : t < 6 ? 1 : 2; lamps.current.forEach((m, i) => { if (m) (m.material as MeshBasicMaterial).color.set(['#ff3a28', '#ffc23a', '#4fe08a'][i]).multiplyScalar(i === on ? 2 : .12); }); });
    return <group position={[-5.4, GROUND, -26]}>
        <mesh position-y={2.6}><cylinderGeometry args={[.09, .12, 5.2, 10]} /><meshStandardMaterial color="#39414a" /></mesh><mesh position={[0, 5.4, 0]}><boxGeometry args={[.5, 1.5, .4]} /><meshStandardMaterial color="#20262c" /></mesh>
        {[5.86, 5.4, 4.94].map((y, i) => <mesh key={y} ref={m => { lamps.current[i] = m; }} position={[0, y, .22]}><circleGeometry args={[.17, 16]} /><meshBasicMaterial toneMapped={false} /></mesh>)}
    </group>;
}

const TEMPERATURES = ['36.5', '36.7', '36.4', '36.8', '36.6', '36.9', '36.5', '37.0', '36.8', '36.6', '37.1', '36.9', '36.7', '36.5', '36.6', '36.8', '36.4', '36.7', '36.5', '36.6', '36.9', '36.6', '36.5', '36.7', '36.4', '36.6', '36.5'];
/** The wall with the front door, seen from the room only: whoever films from the stairs looks through it. */
const doorWall = () => canvasTexture('flat-door', 2048, (ctx, s) => {
    const u = s / 6; ctx.fillStyle = '#d9d2c0'; ctx.fillRect(0, 0, s, s); const y = (m: number) => s - m / 2.75 * s, h = (m: number) => m / 2.75 * s, random = mulberry32(5);
    for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(120,108,90,${random() * .05})`; ctx.fillRect(random() * s, random() * s, 20 + random() * 90, 10 + random() * 60); }
    ctx.fillStyle = '#b8ad96'; ctx.fillRect(0, y(.12), s, h(.12));
    const x = 3.42 * u, w = 1.16 * u; ctx.fillStyle = '#5a3a28'; ctx.fillRect(x - 40, y(2.2), w + 80, h(2.2)); ctx.fillStyle = '#8a4a34'; ctx.fillRect(x, y(2.1), w, h(2.1));
    ctx.strokeStyle = 'rgba(40,20,12,.5)'; ctx.lineWidth = 7; ctx.strokeRect(x + 34, y(.95), w - 68, h(.75)); ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(x + 42, y(1.02), 15, 0, 7); ctx.fill(); ctx.fillStyle = '#23201e'; ctx.beginPath(); ctx.arc(x + w / 2, y(1.86), 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#c8261c'; ctx.save(); ctx.translate(x + w / 2, y(2.0) + 12); ctx.fillRect(-w * .36, -34, w * .72, 40); ctx.restore();
    // three rows of nine, by hand, in blue
    ctx.fillStyle = '#e9e2cf'; TEMPERATURES.forEach((t, i) => { ctx.save(); ctx.translate(x + 62 + (i % 3) * w * .31, y(1.72) + Math.floor(i / 3) * 62); ctx.rotate((random() - .5) * .08); ctx.font = `italic 600 ${48 + random() * 5}px "Segoe Print", "Comic Sans MS", cursive`; ctx.fillText(t, 0, 0); ctx.restore(); });
    // coat hooks and a calendar with the days crossed out
    ctx.fillStyle = '#7a5a42'; ctx.fillRect(1.2 * u, y(1.8), 1.3 * u, 26); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#c9a24a'; ctx.fillRect((1.36 + i * .32) * u, y(1.8) + 20, 14, 40); }
    ctx.fillStyle = '#3f5a62'; ctx.fillRect(1.62 * u, y(1.76), .34 * u, h(.9)); ctx.fillStyle = '#c8b48a'; ctx.fillRect(2.02 * u, y(1.74), .2 * u, h(.5));
    ctx.fillStyle = '#f6f1e4'; ctx.fillRect(4.98 * u, y(1.95), .5 * u, h(.62)); ctx.fillStyle = '#c8261c'; ctx.fillRect(4.98 * u, y(1.95), .5 * u, h(.13)); for (let i = 0; i < 28; i++) { const cx = (5.02 + (i % 7) * .064) * u, cy = y(1.72) + Math.floor(i / 7) * 62; ctx.strokeStyle = i < 14 ? '#c8261c' : '#8a8478'; ctx.lineWidth = 4; ctx.strokeRect(cx, cy, 16, 30); if (i < 14) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 16, cy + 30); ctx.stroke(); } }
});

export function QuarantineFlat() {
    const { id, line } = useStage(), answered = useDone('lamp-answered'), shouting = id !== 'flat-intro' || line >= 2;
    const door = useMemo(() => new MeshStandardMaterial({ map: doorWall(), roughness: .85 }), []);
    useEffect(() => () => door.dispose(), [door]);
    return <group>
        <group scale={M}>
            <Model build={buildFlat} roughness={.8} metalness={0} grain="none" /><Many build={buildFlatGlow} spots={HERE} glow={1.6} shadow={false} />
            <mesh position={[0, 1.375, 2.66]} rotation-y={Math.PI} material={door} receiveShadow><planeGeometry args={[6, 2.75]} /></mesh>
            <Model build={buildFacade} roughness={.85} metalness={0} grain="none" /><Many build={buildFacadeGlow} spots={HERE} glow={.75} shadow={false} />
            <Many build={buildSlabBlock} spots={BLOCKS} roughness={.9} metalness={0} grain="none" shadow={false} /><Windows />
            <Many build={buildShape} spots={SOULS} roughness={1} metalness={0} grain="none" shadow={false} /><Torches on={shouting} /><Boy answered={answered} /><TrafficLight />
            <mesh position={[0, GROUND - .02, -30]} rotation-x={-Math.PI / 2}><planeGeometry args={[180, 120]} /><meshStandardMaterial color="#3a3f46" roughness={.85} /></mesh>
            <mesh position={[0, GROUND + .01, -25.4]} rotation-x={-Math.PI / 2}><planeGeometry args={[180, 8]} /><meshStandardMaterial color="#2a2d33" roughness={.6} /></mesh>
            {ZEBRA.map(x => <mesh key={x} position={[x, GROUND + .03, -25.4]} rotation-x={-Math.PI / 2}><planeGeometry args={[.45, 3.4]} /><meshStandardMaterial color="#c9cdd2" roughness={.8} /></mesh>)}
            <Many build={buildCar} spots={CARS} roughness={.35} metalness={.3} shadow={false} />
        </group>
        <Lamps points={LAMPS} height={6 * M} lit pools={.12} />
        <pointLight position={[0, 1.95 * M, -.4 * M]} color="#ffd8a6" intensity={120} distance={26} decay={1.7} />
        <pointLight position={[2.4 * M, 1.4 * M, -2.4 * M]} color="#ffcf90" intensity={30} distance={11} decay={1.7} />
        <pointLight position={[-.5 * M, 1.8 * M, -5.6 * M]} color="#a9c0e6" intensity={26} distance={22} decay={1.6} />
    </group>;
}
const ZEBRA = [-4.4, -3.5, -2.6, -1.7, -.8, .1];
