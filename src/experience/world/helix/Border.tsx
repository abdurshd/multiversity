/* Valmora, two winters after the machines were switched off here: a street that works by hand, a border, a lit city on the other side of the valley, and the cellar where one of them is awake again. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, type Group, type PointLight } from 'three';
import { Mood } from '../../look/Mood';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import { Extra } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { Steam } from '../../walk/DeedScene';
import { buildArmyTruck } from '../coldwar/machines';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Model } from '../Model';
import { Lamps, useStage } from '../modern/kit';
import { mulberry32, Particles } from '../parts';
import { canvasTexture } from '../textures';
import {
    buildBarrier, buildBoard, buildCart, buildCellar, buildClinicGlow, buildExchange, buildExchangeGlow, buildFlame, buildHut, buildPole, buildSet, buildTownClinic, buildWires,
} from './borderKit';
import { buildRack } from './fit';
import { RackLamps } from './Glow';
import { Many } from './Many';
import type { Spot } from './poses';
import { Towers } from './Towers';

const M = 3.04, EARLY: Vec3 = [-70, 34, -60], HERE: Spot[] = [{ at: [0, 0, 0] }];
const TONES = ['#c9a27a', '#b98a72', '#a9b0a0', '#d6c8a6', '#9fa8b0', '#c4937f'];
/** Old town houses under snow, on both sides of the street; the gaps are for the exchange and the clinic. */
const TOWN: House[] = ([[-1, 26.5, 9], [-1, 15.4, 9.6], [-1, -9.4, 9.4], [-1, -19.2, 9], [1, 27, 9.4], [1, 17.2, 9.6], [1, 7.4, 9.6], [1, -2, 8.6], [1, -21, 8], [-1, 36.5, 9.6], [1, 37, 9.6]] as const).map(([s, z, wide], i): House => ({
    at: [s * 12.1 * M, 0, z * M], turn: s > 0 ? -Math.PI / 2 : Math.PI / 2, wide, deep: 9, floors: 1 + (i * 5 % 3 ? 1 : 0), wall: TONES[i % 6], trim: '#ece6d8', roof: '#e9eef5', shutters: ['#5f7a78', '#7a4a3a', '#4f5f78'][i % 3], pitched: true, shop: i === 1 || i === 6 ? '#4a5a4e' : undefined, seed: 60 + i,
}));
const POLES: Spot[] = [30, 19, 8, -3, -14].map(z => ({ at: [-6.7, 0, z] })), WIRES: Spot[] = [19, 8, -3, -14].map(z => ({ at: [-6.7, 0, z] }));
const STREETLAMPS: Vec3[] = [[-5.9, 0, 21], [5.9, 0, 13.4], [-5.9, 0, -6.6], [5.9, 0, -17]].map(([x, y, z]) => [x * M, y, z * M]);
const TREES: Planted[] = (() => {
    const random = mulberry32(71), out: Planted[] = [];
    for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, z = 40 - random() * 110, x = side * ((z > -25 ? 21 : 13 + Math.max(0, -z - 40) * .3) + random() * 40); out.push({ at: [x * M, -.4, z * M], tall: 22 + random() * 22, species: random() < .8 ? 'spruce' : 'bare', leaf: ['#5f7672', '#4f6a62', '#7d928e'][i % 3] }); }
    return out;
})();
/** The city that kept its machines, across the valley. */
const CITY: [number, number, number, number][] = Array.from({ length: 24 }, (_, i) => [-250 + i * 22 + (i * 13 % 9), -430 - (i * 47 % 120), 15 + (i * 7 % 4) * 3, 52 + (i * 31 % 74) + (Math.abs(i - 12) < 5 ? 46 : 0)]);

const COATS = ['#5f6a78', '#7a4a3a', '#8a7a5a', '#4f5f52', '#6b4a5a', '#9a8a70'];
const folk = (list: readonly (readonly [kind: string, x: number, z: number, facing: number, clip: NonNullable<Member['clip']>])[]): Member[] => list.map(([kind, x, z, facing, clip], i) => ({ kind, position: [x, 0, z], facing, clip, phase: i * 1.4, tint: COATS[i % 6] }));
const STREET = folk([
    ['winter-woman', -5.4, 13.6, -1.7, 'look'], ['winter-man', -5.2, 15, -1.4, 'think'], ['winter-man-2', -4.4, 6.8, 2.6, 'talk'], ['winter-woman', -3.8, 6, -.7, 'listen'], ['winter-man', 3.6, -1.4, .2, 'carry'],
    ['modern-boy', -3.2, -8.6, .9, 'cheer'], ['modern-girl', -2.1, -8, -1.8, 'idle'], ['winter-woman', 4.9, 14.6, -2, 'wait'], ['winter-man-2', -4.6, -12, .4, 'wait'], ['winter-man', -2.4, -21.6, .3, 'look'], ['winter-man-2', 5.2, .6, -1.2, 'talk2'], ['winter-woman', 4.3, -.2, 1.6, 'nod'],
]);
/** At the switchboard, with their backs to the street, and one who has a cup of tea. */
const OPERATORS: Member[] = [0, 1, 2, 3, 4].map(k => ({ kind: ['modern-woman-2', 'modern-man-3', 'modern-woman-5', 'modern-woman-3', 'modern-man-6'][k], position: [-4 + k * 1.4, .07, -2.75], facing: Math.PI, clip: 'desk' as const, phase: k * 1.7 }));
const CLERKS: Member[] = [{ kind: 'modern-woman-6', position: [4.4, .07, -2.5], facing: 0, clip: 'desk', phase: 2 }, { kind: 'modern-man-5', position: [2.8, .07, -1.6], facing: -.6, clip: 'talk', phase: 3 }];
const lorry = () => buildArmyTruck('#3f6680', '#cfc8b4'), shut = () => buildBarrier(false), raised = () => buildBarrier(true);
const TRACKS = () => canvasTexture('valmora-street', 1024, (ctx, s) => {
    ctx.clearRect(0, 0, s, s); const random = mulberry32(3);
    for (let i = 0; i < 2600; i++) { const x = s / 2 + (random() + random() + random() - 1.5) * s * .3, y = random() * s, g = 150 + random() * 60; ctx.fillStyle = `rgba(${g},${g + 5},${g + 14},.16)`; ctx.beginPath(); ctx.ellipse(x, y, 4 + random() * 16, 8 + random() * 34, 0, 0, 7); ctx.fill(); }
    for (const x of [.36, .47, .55, .66]) for (let y = 0; y < s; y += 3) { ctx.fillStyle = `rgba(112,116,126,${.25 + random() * .3})`; ctx.fillRect(x * s + Math.sin(y * .012 + x * 20) * 9, y, 15 + random() * 5, 3); }
    for (let i = 0; i < 260; i++) { ctx.fillStyle = 'rgba(104,110,124,.5)'; ctx.beginPath(); ctx.ellipse(s * (.14 + random() * .72), random() * s, 3, 5.5, random(), 0, 7); ctx.fill(); }
});

export function BorderTown() {
    const { id, line } = useStage(), morning = id === 'border-morning' || id === 'over-the-pass' && line >= 2, away = id === 'over-the-pass' && line >= 1, truck = useRef<Group>(null);
    const street = useMemo(() => new MeshStandardMaterial({ map: TRACKS(), transparent: true, depthWrite: false, roughness: .85, polygonOffset: true, polygonOffsetFactor: -2 }), []);
    useEffect(() => () => street.dispose(), [street]);
    const driven = useRef(0);
    useFrame((_, dt) => { driven.current = away ? driven.current + Math.min(dt, .1) : 0; if (truck.current) { truck.current.position.set(away ? 1.4 : 4.4, 0, away ? -34 - driven.current * 4 : 7); truck.current.rotation.y = away ? Math.PI : 0; } });
    return <group>
        {morning && <Mood top="#7fa3cc" horizon="#f3d3b4" sun="#ffd9ae" night={false} cover={.3} sunAt={EARLY} clouds="mackerel" film="winter" power={1.15} />}
        <Houses list={TOWN} metre={M} lit={morning ? .12 : .55} day={morning ? 1 : .2} goods />
        <mesh rotation-x={-Math.PI / 2} position={[0, .05, -20]} receiveShadow material={street}><planeGeometry args={[15 * M, 110 * M]} /></mesh>
        <Wood trees={TREES} />
        <Towers spots={CITY} lit={!morning} seed={5} metre={1.6} />
        <Lamps points={STREETLAMPS} height={4.6 * M} lit={!morning} pools={.09} />
        <Particles count={900} area={130} height={44} color="#f4f8ff" size={.2} speed={1.6} snow />
        <group scale={M}>
            <group position={[-7.5, 0, 3]} rotation-y={Math.PI / 2}>
                <Model build={buildExchange} roughness={.85} metalness={0} grain="none" /><Many build={buildExchangeGlow} spots={HERE} glow={1.5} shadow={false} />
                <Crowd members={OPERATORS} detail={24} /><Crowd members={CLERKS} detail={24} />
            </group>
            <group position={[7.7, 0, -11.4]} rotation-y={-Math.PI / 2}><Model build={buildTownClinic} roughness={.85} metalness={0} grain="none" /><Many build={buildClinicGlow} spots={HERE} glow={morning ? .7 : 1.4} shadow={false} /></group>
            <Model build={buildBoard} position={[-6.35, 0, 14.2]} rotation={[0, Math.PI / 2, 0]} roughness={.9} metalness={0} grain="none" />
            <Many build={buildPole} spots={POLES} roughness={.9} metalness={0} grain="none" /><Many build={buildWires} spots={WIRES} roughness={.6} metalness={.2} shadow={false} />
            <Model key={away ? 'raised' : 'shut'} build={away ? raised : shut} position={[0, 0, -26]} roughness={.6} metalness={.1} grain="none" />
            <Model build={buildHut} position={[-5, 0, -13.2]} rotation={[0, .9, 0]} roughness={.85} metalness={0} grain="none" />
            <group ref={truck}><Model build={lorry} roughness={.6} metalness={.12} /></group>
            <Model build={buildCart} position={[2.5, 0, 3.2]} rotation={[0, .15, 0]} roughness={.85} metalness={0} grain="none" />
            <Crowd key={morning ? 'morning' : 'dusk'} members={morning ? STREET.slice(0, 5) : STREET} detail={22} />
            {!morning && <Extra kind="winter-man-2" at={[6.05, 0, -13.5]} facing={-1.2} clip="wait" tint="#4f6a66" />}
        </group>
        <pointLight position={[-9.6 * M, 3.2 * M, 3 * M]} color="#ffcf96" intensity={morning ? 90 : 420} distance={44} decay={1.8} />
        <pointLight position={[5.4 * M, 3.2 * M, -10.6 * M]} color="#ffd6a0" intensity={morning ? 20 : 260} distance={36} decay={1.8} />
        <pointLight position={[3.2 * M, 3.4 * M, 4.4 * M]} color="#ffca8c" intensity={morning ? 0 : 190} distance={32} decay={1.8} />
    </group>;
}

// ─── The cellar ────────────────────────────────────────────────────────────
/** The voice, as an old screen shows it: bars that rise when it speaks. */
function Voice({ speaks }: { speaks: boolean }) {
    const BARS = 25, spot = useMemo(() => new Object3D(), []), still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const mesh = useMemo(() => new InstancedMesh(new PlaneGeometry(.012, 1), new MeshBasicMaterial({ color: new Color('#7ff0d0').multiplyScalar(1.7), toneMapped: false }), BARS), []);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshBasicMaterial).dispose(); mesh.dispose(); }, [mesh]);
    useFrame(({ clock }) => {
        const t = still ? 1 : clock.elapsedTime;
        for (let i = 0; i < BARS; i++) { const k = Math.exp(-(((i - 12) / 7) ** 2)), v = Math.abs(Math.sin(t * 7.3 + i * 1.9) * Math.sin(t * 3.1 + i * .7)) * k; spot.position.set((i - 12) * .0185, .72, .218); spot.scale.set(1, .012 + v * (speaks ? .28 : .05), 1); spot.updateMatrix(); mesh.setMatrixAt(i, spot.matrix); }
        mesh.instanceMatrix.needsUpdate = true;
    });
    return <primitive object={mesh} />;
}
const RACK: Spot[] = [{ at: [-1.3, 0, -2.5], turn: .12 }], SHUT = ['#7ff0d0', '#ffb765'] as [string, string];

export function ClinicCellar() {
    const { id, line } = useStage(), speaks = id === 'cellar-voice' && line === 1 || id === 'one-night' && line !== 1, busy = id === 'one-night', candle = useRef<PointLight>(null);
    useFrame(({ clock }) => { const t = clock.elapsedTime; if (candle.current) candle.current.intensity = 62 + Math.sin(t * 9.1) * 4 + Math.sin(t * 23) * 3; });
    return <group>
        <group scale={M}>
            <Model build={buildCellar} roughness={.95} metalness={0} grain="none" />
            <Many build={buildRack} spots={RACK} roughness={.45} metalness={.5} /><RackLamps spots={RACK} tones={SHUT} rate={busy ? 3 : 1} power={busy ? 1.7 : 1.1} />
            <group position={[-.42, .2, -2.45]} rotation-y={-.1}><Model build={buildSet} roughness={.5} metalness={.2} grain="none" /><Voice speaks={speaks} /></group>
            <Many build={buildFlame} spots={HERE} glow={2.6} shadow={false} />
            <Steam at={[1.72, .92, -2.5]} wide={.06} high={.22} />
        </group>
        <pointLight ref={candle} position={[2.4 * M, 1.4 * M, -2 * M]} color="#ffb86a" intensity={62} distance={26} decay={1.7} />
        <pointLight position={[-.9 * M, 1.4 * M, -1.6 * M]} color="#7fe6d0" intensity={busy ? 46 : 32} distance={20} decay={1.7} />
        <pointLight position={[2.6 * M, 2.3 * M, 1.6 * M]} color="#ffcf98" intensity={64} distance={26} decay={1.7} />
        <pointLight position={[-1.6 * M, 2.1 * M, 2.2 * M]} color="#cfd6e0" intensity={26} distance={22} decay={1.7} />
    </group>;
}
