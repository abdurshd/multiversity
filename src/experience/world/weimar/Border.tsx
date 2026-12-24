/* Konstanz, 8 November 1939, a quarter to nine: a garden behind the last houses, the customs men's lit window, and the fence with
   Switzerland on the other side. Laid out in metres; the fence runs along x at z -6. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, CylinderGeometry, type Group, type Sprite, TorusGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import type { Placement } from '../greatwar/scenery';
import { Surface } from '../greatwar/scenery';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Model } from '../Model';
import { b, InstancedBoxes, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';

const M = 4.5, FENCE = -6;

/** Three metres of fence: posts, wire netting and two strands above it. */
function buildFence() {
    const out = [piece(box(.1, 2, .1, .01), '#5b5044', [-1.5, 1, 0]), piece(new BoxGeometry(3, .05, .03), '#6b5f50', [0, .1, 0])];
    for (let i = 0; i < 15; i++) { out.push(piece(pipe(.004, 1.72, .004, 4), '#8d9492', [-1.4 + i * .2, .95, 0], [0, 0, .5]), piece(pipe(.004, 1.72, .004, 4), '#8d9492', [-1.4 + i * .2, .95, 0], [0, 0, -.5])); }
    for (const y of [.18, 1.72, 1.88]) out.push(piece(pipe(.007, 3, .007, 5), '#9aa19f', [0, y, 0], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 12; i++) out.push(piece(new BoxGeometry(.05, .006, .006), '#9aa19f', [-1.4 + i * .25, 1.88, 0], [i, 0, .8]));
    return join(out);
}
/** The wireless on the window sill, its dial lit. */
const buildWireless = () => join([piece(box(.46, .34, .2, .03), '#5a3620', [0, .17, 0]), piece(box(.2, .22, .02, .01), '#b99c66', [-.09, .18, .1]), piece(box(.12, .05, .02, .006), '#ffd98a', [.12, .24, .1]), ...[-.03, .03].map(x => piece(new CylinderGeometry(.018, .018, .03, 12), '#241a12', [.12 + x, .12, .11], [Math.PI / 2, 0, 0]))]);
const buildBucket = () => join([piece(new CylinderGeometry(.16, .12, .28, 20, 1, true), '#7e8788', [0, .14, 0]), piece(new TorusGeometry(.16, .01, 6, 22), '#959e9e', [0, .28, 0], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.12, .12, .01, 18), '#59605f', [0, .02, 0])]);

const FENCES: Spot[] = Array.from({ length: 18 }, (_, i) => ({ at: [-25.5 + i * 3, 0, FENCE] }));
/** The customs house stands to the right, its window towards the garden. */
function customs(): Placement[] {
    const out: Placement[] = [], wall = '#cfc2a4', trim = '#6a5a44', x = 8.6;
    // the wall that looks to -x, in pieces round its open window
    out.push(b(x, 1.7, -4.3, .3, 3.4, 2.4, wall), b(x, 1.7, 1.5, .3, 3.4, 5, wall), b(x, .55, -1.95, .3, 1.1, 2.3, wall), b(x, 2.95, -1.95, .3, .9, 2.3, wall));
    out.push(b(x + 3.4, 1.7, -5.5, 6.8, 3.4, .3, wall), b(x + 3.4, 1.7, 4, 6.8, 3.4, .3, wall), b(x + 6.7, 1.7, -.75, .3, 3.4, 9.6, '#a98d63'), b(x + 3.4, .01, -.75, 6.8, .06, 9.6, '#5b4330'), b(x + 3.4, 3.42, -.75, 7.4, .16, 10.2, trim));
    for (const s of [-1, 1]) out.push(b(x + 3.4 + s * 1.95, 4.75, -.75, 4.7, .16, 10.6, '#6b3f30', [0, 0, -s * .62]));
    for (const z of [-5.45, 3.95]) for (let i = 0; i < 7; i++) out.push(b(x + 3.4, 3.6 + i * .36, z, 6.5 - i * .95, .37, .26, wall));
    out.push(b(x - .1, 1.13, -1.95, .4, .07, 2.5, trim), b(x - .05, 2.5, -1.95, .3, .07, 2.4, trim)); for (const z of [-3.1, -.8]) out.push(b(x - .05, 1.8, z, .3, 1.4, .08, trim));
    // the two wings of the window, thrown open
    for (const s of [-1, 1]) for (const k of [-1, 1]) out.push(b(x - .55, 1.8, -1.95 + s * 1.17 + k * 0, .05, 1.36, .05, trim), b(x - .3 + k * .26, 1.8, -1.95 + s * 1.2, .05, 1.36, .05, trim), b(x - .3, 1.8 + k * .66, -1.95 + s * 1.2, .55, .05, .05, trim));
    out.push(b(x + 6.45, 1.9, -2, .04, .8, 1.1, '#cfc7a6'), b(x + 2.1, .74, -1.9, 1.3, .06, 1.6, '#6a4427'), ...[-.6, .6].flatMap(d => [-.55, .55].map(e => b(x + 2.1 + d, .37, -1.9 + e * 1.3, .07, .74, .07, '#4a3020'))));
    return out;
}
/** Leaves on the ground, wet and brown. */
const LEAVES = (() => { const r = mulberry32(811); return Array.from({ length: 520 }, (): Placement => b(-20 + r() * 28, .03 + r() * .03, -14 + r() * 22, .1 + r() * .09, .008, .08 + r() * .06, ['#6d4a26', '#8a5f2c', '#57401f', '#7d5a33'][Math.floor(r() * 4)], [r() * .4, r() * 3, r() * .4])); })();
const BEDS = [b(-9, .07, 2.4, 5, .14, 1.4, '#3a2c1f'), b(-9, .07, 4.6, 5, .14, 1.4, '#3a2c1f'), ...Array.from({ length: 12 }, (_, i) => b(-11 + i % 6 * .8, .24, i < 6 ? 2.4 : 4.6, .34, .3, .34, i % 3 ? '#4f6238' : '#5f7044', [0, i, 0]))];
const TREES: Planted[] = [[-5.4, -2.6, 6.5], [-12.4, -3.4, 7.4], [-15.4, 3, 6.2], [4.4, 5.6, 6], [-3, -14, 8.5], [6, -17, 9], [-13, -16, 9.5], [14, -13, 8], [-20, -10, 8]].map(([x, z, tall]) => ({ at: [x * M, 0, z * M], tall: tall * M, species: 'bare' }));
const OVER: House[] = [[-10, -34, .1], [6, -38, -.1]].map(([x, z, turn], i) => ({ at: [x * M, 0, z * M], turn, wide: 11, deep: 9, floors: 2, wall: i ? '#b9ad93' : '#c4b89d', roof: '#5b4034', pitched: true, seed: 8 + i }));
const BEHIND: House[] = [[-14, 17, Math.PI], [0, 19, Math.PI]].map(([x, z, turn], i) => ({ at: [x * M, 0, z * M], turn, wide: 12, deep: 9, floors: 3, wall: i ? '#b5a486' : '#a99c86', roof: '#54382c', pitched: true, seed: 3 + i }));

const LISTENERS: Member[] = [{ kind: 'police', position: [9.9, 0, -2.5], facing: -Math.PI / 2 + .25, clip: 'listen', phase: 1, tint: '#7c8074' }, { kind: 'police', position: [10.1, 0, -1.3], facing: -Math.PI / 2 - .2, clip: 'wait', phase: 4, tint: '#72776c' }];
const CAUGHT: Member[] = [{ kind: 'police', position: [-1.5, 0, -3.5], facing: 1.2, clip: 'urge', phase: 1, tint: '#7c8074' }, { kind: 'police', position: [1.3, 0, -3.2], facing: -1.3, clip: 'listen', phase: 4, tint: '#72776c' }];

/** Mist off the lake, low over the grass. */
function Mist() {
    const wisps = useRef<Group>(null);
    useFrame(({ clock }) => wisps.current?.children.forEach((s, i) => {
        const t = clock.elapsedTime * .05 + i * 1.8;
        s.position.set((i % 5 - 2) * 6.5 + Math.sin(t) * 2, .8 + i % 3 * .5, -17 + Math.floor(i / 5) * 6 + Math.cos(t));
        (s as Sprite).material.opacity = .12 + .04 * Math.sin(t * 2);
    }));
    return <group ref={wisps}>{Array.from({ length: 15 }, (_, i) => <sprite key={i} scale={[11, 2.6, 1]}><spriteMaterial map={softSprite()} color="#9fb0c4" transparent depthWrite={false} opacity={.1} /></sprite>)}</group>;
}

export function Border() {
    const { id } = useStage(), shut = id === 'elser-over' || id === 'elser-newspaper', caught = id === 'elser-caught' || id === 'elser-cell';
    const house = useMemo(customs, []), window = useRef<Group>(null);
    useEffect(() => { if (window.current) window.current.visible = !shut; }, [shut]);
    return <group>
        <Surface at={[0, .03, -14]} size={[240, 170]} kind="pasture" tile={14} softEdge />
        <Wood trees={TREES} />
        <Houses list={OVER} metre={M} lit={.1} /><Houses list={BEHIND} metre={M} lit={.12} />
        <group scale={M}>
            <Many build={buildFence} spots={FENCES} roughness={.6} metalness={.3} grain="none" />
            <InstancedBoxes items={house} shadow clean /><InstancedBoxes items={LEAVES} clean /><InstancedBoxes items={BEDS} shadow clean />
            <mesh position={[11.9, 1.75, -.75]} rotation-y={-Math.PI / 2}><planeGeometry args={[9.2, 3.3]} /><meshBasicMaterial color={shut ? '#17150f' : '#6b4f2c'} /></mesh>
            <group ref={window}><Model build={buildWireless} position={[8.62, 1.17, -2.55]} rotation={[0, -Math.PI / 2, 0]} roughness={.4} metalness={0} grain="none" /></group>
            {shut && <mesh position={[8.4, 1.8, -1.95]} rotation-y={-Math.PI / 2}><planeGeometry args={[2.3, 1.36]} /><meshStandardMaterial color="#2a2f35" roughness={.2} userData-grain="none" /></mesh>}
            <Model build={buildBucket} position={[-6.2, 0, 2]} roughness={.5} metalness={.4} grain="none" />
            {!shut && <Crowd key={caught ? 'c' : 'l'} members={caught ? CAUGHT : LISTENERS} />}
            <Mist />
            {/* a lamp on the Swiss side, and one over the garden door */}
            <mesh position={[-4, 3.4, -24]}><sphereGeometry args={[.13, 12, 9]} /><meshBasicMaterial color="#ffe0a4" toneMapped={false} /></mesh>
            <mesh position={[-4, 1.7, -24]}><cylinderGeometry args={[.05, .06, 3.4, 8]} /><meshStandardMaterial color="#3a3d3c" /></mesh>
        </group>
        <pointLight position={[-4 * M, 3.2 * M, -23.6 * M]} color="#ffd394" intensity={420} distance={90} decay={1.5} />
        {!shut && <pointLight position={[9.6 * M, 2.4 * M, -1.9 * M]} color="#ffc676" intensity={300} distance={44} decay={1.5} />}
        {!shut && <pointLight position={[6.8 * M, 1.9 * M, -1.95 * M]} color="#ffbf6c" intensity={150} distance={42} decay={1.5} />}
        {caught && <pointLight position={[1.6 * M, 1.5 * M, -1.6 * M]} color="#fff0cc" intensity={170} distance={30} decay={1.5} />}
        <pointLight position={[-2 * M, 6 * M, 2 * M]} color="#8fa8d6" intensity={260} distance={80} decay={1.4} />
        <hemisphereLight args={['#7488ab', '#262a22', .55]} />
    </group>;
}
