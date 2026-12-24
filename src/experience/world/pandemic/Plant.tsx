/* A vaccine plant in December 2020: tanks, a filling line, freezers at seventy below, and the first pallets at the dock. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, Object3D, SRGBColorSpace, type Group, type InstancedMesh } from 'three';
import { Extra } from '../../people/Figures';
import { buildPipeRun } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { GlowBoxes, Sign } from '../helix';
import { Model } from '../Model';
import { b, InstancedBoxes, RoomShell, useStage } from '../modern/kit';
import { buildColdPallet, buildDock, buildFiller, buildForklift, buildFreezer, buildGantry, buildNeedles, buildReactor, buildVialCap, buildVialGlass } from './fillingLine';

/** Scene units in a metre: the size of the cast here. */
const M = 4.56, u = (v: number) => v / M;
const steel = { roughness: .24, metalness: .82, grain: 'none' } as const, paint = { roughness: .45, metalness: .12, grain: 'none' } as const;
const SIDEWAYS: [number, number, number] = [0, Math.PI / 2, 0];
const LINE_X = -5.62, LINE_Z = .7, TANKS: Spot[] = [-2.75, 0, 2.75].map(x => ({ at: [x, 0, -3.25] }));
const FREEZERS: Spot[] = [-2.75, -1.6, -.45, .7].map(z => ({ at: [6.5, 0, z], turn: -Math.PI / 2 }));
const truck = () => buildForklift(.12), pallet = () => buildColdPallet(4), low = () => buildColdPallet(3), main = buildPipeRun(14, .07, '#b4bec3', 1.75), feed = buildPipeRun(14, .045, '#2f6f9c', 1.75);

/** What an operator watches: a tank, its temperature, and a line that stays where it should. */
function process() {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 340; const c = canvas.getContext('2d')!;
    c.fillStyle = '#0b1c26'; c.fillRect(0, 0, 512, 340); c.fillStyle = '#17384a'; c.fillRect(0, 0, 512, 36); c.fillStyle = '#e6f4f8'; c.font = '600 20px sans-serif'; c.fillText('mRNA · LOT 001', 16, 25); c.fillStyle = '#4fe0a0'; c.fillRect(458, 11, 38, 14);
    c.strokeStyle = '#8fd0e8'; c.lineWidth = 4; c.beginPath(); c.roundRect(40, 70, 110, 210, 40); c.stroke(); c.fillStyle = '#2f8fb8'; c.beginPath(); c.roundRect(46, 140, 98, 134, 34); c.fill(); c.beginPath(); c.moveTo(95, 70); c.lineTo(95, 220); c.moveTo(66, 220); c.lineTo(124, 220); c.stroke();
    c.fillStyle = '#e6f4f8'; c.font = '700 42px sans-serif'; c.fillText('37.0°', 190, 110); c.font = '700 42px sans-serif'; c.fillText('pH 7.1', 340, 110);
    c.strokeStyle = '#234b5e'; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(190, 150 + i * 36); c.lineTo(490, 150 + i * 36); c.stroke(); }
    c.lineWidth = 4; for (const [tone, y, k] of [['#4fe0a0', 196, 9], ['#f0c45a', 250, 5]] as const) { c.strokeStyle = tone; c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(190 + i * 5, y + Math.sin(i * .5 + k) * k - Math.exp(-i * .12) * -30); c.stroke(); }
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; return map;
}

/** Bottles by the hundred, sliding under the needles. */
function Vials() {
    const glass = useRef<InstancedMesh>(null), caps = useRef<InstancedMesh>(null), needles = useRef<Group>(null), n = 108;
    const [body, cap, o] = useMemo(() => [buildVialGlass(), buildVialCap(), new Object3D()] as const, []);
    useEffect(() => () => { body.dispose(); cap.dispose(); }, [body, cap]);
    useFrame(({ clock }) => {
        const beat = clock.elapsedTime * .42, step = Math.floor(beat) + Math.min(1, (beat % 1) * 2.4), run = step * .48;
        for (let i = 0; i < n; i++) { const z = (i * .06 + run) % (n * .06); o.position.set((i % 2 ? .045 : -.045), .852, z - 3.1); o.scale.setScalar(1.35); o.updateMatrix(); glass.current?.setMatrixAt(i, o.matrix); caps.current?.setMatrixAt(i, o.matrix); }
        for (const m of [glass.current, caps.current]) if (m) m.instanceMatrix.needsUpdate = true;
        if (needles.current) needles.current.position.y = .95 + Math.max(0, Math.cos((beat % 1) * Math.PI * 2)) * .16;
    });
    return <group position={[LINE_X, 0, LINE_Z]}>
        <instancedMesh ref={glass} args={[body, undefined, n]} frustumCulled={false}><meshStandardMaterial color="#e6f6fb" transparent opacity={.55} roughness={.06} metalness={.2} userData-grain="none" /></instancedMesh>
        <instancedMesh ref={caps} args={[cap, undefined, n]} frustumCulled={false}><meshStandardMaterial vertexColors roughness={.4} userData-grain="none" /></instancedMesh>
        <group ref={needles} position={[0, 1, .3]}><Model build={buildNeedles} {...steel} /></group>
    </group>;
}

export function VaccinePlant() {
    const { id } = useStage(), shipped = id === 'protect-outcome' || id === 'waive-outcome';
    const watch = useMemo(process, []);
    useEffect(() => () => watch.dispose(), [watch]);
    const stock = useMemo((): Spot[] => shipped ? [{ at: [u(17), 0, u(11)] }] : [{ at: [u(17), 0, u(11)] }, { at: [u(17.6), 0, u(16.4)], turn: Math.PI / 2 }, { at: [u(23), 0, u(13)], turn: .1 }], [shipped]);
    const floor = useMemo(() => [
        ...[-3.9, 1.15].map(x => b(x, .004, 1.2, .07, .006, 6.6, '#e2b23a')), b(3.7, .004, 2.02, 5.1, .006, .07, '#e2b23a'), b(-1.4, .004, -1.35, 5, .006, .07, '#3f7fb0'),
        ...Array.from({ length: 14 }, (_, i) => b(3.0 + i * .28, .004, 1.86, .12, .006, .3, i % 2 ? '#e2b23a' : '#2b3238', [0, .6, 0])),
        // ceiling: cable tray and beams
        ...[-2.6, .2, 3].map(z => b(0, 4.62, z, 14, .3, .16, '#a9b6ba')), b(-3.4, 4.2, 1.4, .5, .06, 9, '#7f8b90'), b(3.4, 4.2, 1.4, .5, .06, 9, '#7f8b90'),
        // clean-room wall behind the tanks
        ...Array.from({ length: 11 }, (_, i) => b(-6.6 + i * 1.32, 2.3, -4.3, .03, 4.6, .04, '#9fb0b4')), b(0, 1.1, -4.31, 14, .04, .05, '#2f6f9c'),
    ], []);
    const lamps = useMemo(() => [
        ...[-4.4, -1.5, 1.5, 4.4].flatMap(x => [-1.4, 1.9].map(z => b(x, 4.44, z, 1.5, .05, .22, '#ffffff'))),
        ...FREEZERS.map(({ at }) => b(6.03, 1.94, at[2] + .2, .012, .09, .26, '#7fd0ff')), b(LINE_X, 1.86, LINE_Z + .8, .5, .025, 4.4, '#eaf8ff'),
        b(6.24, 2.22, 3.22 - 1.7, .02, .1, .1, shipped ? '#1f3f34' : '#ff6a3a'), b(6.24, 2.02, 3.22 - 1.7, .02, .1, .1, shipped ? '#5fffc0' : '#1f3f34'),
    ], [shipped]);
    return <group>
        <RoomShell width={64} depth={40} height={22} floor="#7f9199" wall="#bfcbcd" ceiling="#dfe6e4" trim="#2f6f9c" />
        <group scale={M} position-y={.2}>
            <mesh rotation-x={-Math.PI / 2} position={[0, .002, 1.4]} receiveShadow><planeGeometry args={[14, 11.6]} /><meshStandardMaterial color="#8fa3a9" roughness={.16} metalness={.08} userData-grain="none" /></mesh>
            <InstancedBoxes items={floor} clean />
            <GlowBoxes items={lamps} boost={1.1} />
            <Many build={buildReactor} spots={TANKS} {...steel} />
            {TANKS.map(({ at }) => <mesh key={at[0]} position={[at[0] - .98 - .018, 1.79, at[2] + .703]} rotation-y={-.2}><planeGeometry args={[.4, .27]} /><meshBasicMaterial map={watch} toneMapped={false} /></mesh>)}
            <Model build={buildGantry} position={[0, 0, -2.02]} {...paint} />
            <Model build={main} position={[0, 3.86, -3.15]} rotation={SIDEWAYS} {...steel} />
            <Model build={feed} position={[0, 3.56, -3.35]} rotation={SIDEWAYS} {...steel} />
            <Model build={buildFiller} position={[LINE_X, 0, LINE_Z]} {...steel} />
            <mesh position={[LINE_X + .43, 1.38, LINE_Z + .78]} rotation-y={Math.PI / 2}><planeGeometry args={[4.65, 1]} /><meshStandardMaterial color="#d6eef6" transparent opacity={.12} roughness={.04} metalness={.3} depthWrite={false} userData-grain="none" /></mesh>
            <mesh position={[LINE_X + .735, 1.46, LINE_Z + .8]} rotation-y={Math.PI / 2}><planeGeometry args={[.45, .3]} /><meshBasicMaterial map={watch} toneMapped={false} /></mesh>
            <Vials />
            <Many build={buildFreezer} spots={FREEZERS} {...paint} />
            <Model build={truck} position={[2.0, 0, u(16.2)]} rotation={[0, Math.PI / 2, 0]} {...paint} />
            <Many key={String(shipped)} build={pallet} spots={stock} {...paint} />
            <Model build={buildDock} position={[6.5, 0, 3.22]} rotation={[0, -Math.PI / 2, 0]} {...paint} />
            <Model build={low} position={[6.5, .2, 3.22]} rotation={[0, .04, 0]} {...paint} />
            {/* people at work */}
            <Extra kind="suited" at={[-4.55, 0, .2]} facing={-Math.PI / 2} clip="desk" tint="#eef4f4" />
            <Extra kind="suited" at={[-4.5, 0, 2.6]} facing={-Math.PI / 2 - .2} clip="think" tint="#eef4f4" />
            <Extra kind="doctor-woman" at={[-1.0, 1.15, -2.0]} facing={Math.PI} clip="desk" />
            <Extra kind="doctor" at={[1.9, 1.15, -2.05]} facing={2.6} clip="think" />
            <Extra kind="doctor-woman" at={[5.2, 0, -.6]} facing={Math.PI / 2} clip="listen" />
            <Extra kind="modern-man-3" at={[4.9, 0, 3.75]} facing={2.4} clip="think" tint="#e2882a" />
            <Extra kind="modern-man-6" at={[4.3, 0, 1.55]} facing={-.4} clip="desk" tint="#d8c23a" />
        </group>
        <Sign lit={false} text="−70 °C" at={[27.9, 12.2, -4.6]} rotation={[0, -Math.PI / 2, 0]} width={8} height={1.6} color="#2f6f9c" />
        <Sign lit={false} text="A" at={[27.6, 16.4, 14.7]} rotation={[0, -Math.PI / 2, 0]} width={2.2} height={2.2} color="#ffffff" background="#2f6f9c" />
        <pointLight position={[0, 18, 8]} intensity={90} distance={80} decay={1.4} color="#fff3e2" />
        <pointLight position={[LINE_X * M + 1, 9.4, 8]} intensity={46} distance={20} decay={1.5} color="#dff4ff" />
        <pointLight position={[-6, 13, -8]} intensity={60} distance={30} decay={1.5} color="#dff1ff" />
        <hemisphereLight args={['#f4f8f8', '#7f8f98', .36]} />
    </group>;
}
