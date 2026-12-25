/* Life on the flight deck off Midway: aircraft spotted aft with their engines turning, one after another running
   forward and lifting off, plane handlers, ordnance men and gun crews. The bow points to -z. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { paintedMetal } from '../../battle/machines';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { walker } from '../../walk/walkState';
import { Model } from '../Model';
import { buildDauntless } from '../vehicles';
import { buildBombCart, buildDeckClutter, buildGunTub, buildPlatformAft, buildTug, buildWire } from './deckKit';
import { Many, type Placed } from './Many';

/** Height of the planking, and scene units in a metre for aircraft and gear. */
const Y = 8.5, M = 1.5;

/** Jersey colours told the trades apart: yellow directs, blue pushes, red arms, green arrests, brown readies. */
const YELLOW = '#d8b23e', BLUE = '#4f74a8', RED = '#b04436', GREEN = '#5f8454', BROWN = '#7a5a3c', WHITE = '#dcd9cc';

// the planks between 30 and 60 stay free: that is where the visitor comes aboard
const PARKED: [number, number, number, boolean][] = [
    [-7.4, -53, .5, false], [6, -42, -.42, false], [-7, -29, .46, false], [5.6, -17, -.4, false],
    [-7.4, 24, .2, true], [5.8, 67, -.12, true], [-5.6, 80, .08, true],
];

/** A shaded disc in place of blades that turn too fast to see. */
function Airscrew({ at, turn }: { at: [number, number, number]; turn: number }) {
    return <mesh position={at} rotation={[-.135, turn, 0]}><circleGeometry args={[1.62 * M, 30]} /><meshBasicMaterial color="#8c949a" transparent opacity={.24} depthWrite={false} side={THREE.DoubleSide} /></mesh>;
}

function Aircraft() {
    const plane = useMemo(() => ({ shape: buildDauntless(), paint: paintedMetal() }), []);
    useEffect(() => () => { plane.shape.dispose(); plane.paint.dispose(); }, [plane]);
    const runner = useRef<THREE.Group>(null);
    const clock = useRef(6);
    useFrame((_, delta) => {
        if (!runner.current) return;
        // nobody is waved off while the visitor stands on the planks ahead
        const { x, z } = walker.position, fouled = walker.active && Math.abs(x) < 11 && z < 24 && z > -96;
        if (!fouled || clock.current > 1.2) clock.current = (clock.current + Math.min(delta, .1) * .92) % 15;
        else clock.current = 0;
        // twelve seconds from the start of the run to a speck ahead of the ship
        const t = clock.current, run = Math.min(t, 5), along = 14 - 4.4 * run * run * .5 * 1.55 - Math.max(0, t - 5) * 34, up = Math.max(0, t - 4.6);
        runner.current.position.set(Math.sin(t * .4) * .25, Y + (up < .5 ? 0 : -.6 * Math.sin(Math.min(1, (up - .5) / 1.6) * Math.PI)) + Math.max(0, up - 1.2) ** 1.5 * 2.1, along);
        runner.current.rotation.set(t > 1.8 ? .135 + Math.min(.1, up * .04) : t / 1.8 * .135, Math.PI, up > 2.4 ? Math.min(.35, (up - 2.4) * .12) : 0, 'YXZ');
    });
    return <>
        {PARKED.map(([x, z, turn, running]) => <group key={z}>
            <mesh geometry={plane.shape} material={plane.paint} castShadow receiveShadow position={[x, Y, z]} rotation={[0, Math.PI + turn, 0]} scale={M} />
            {running && <Airscrew at={[x - Math.sin(turn) * 3.05 * M, Y + 2.34 * M, z - Math.cos(turn) * 3.05 * M]} turn={Math.PI + turn} />}
        </group>)}
        <group ref={runner} position={[0, Y, 14]} scale={M}>
            <mesh geometry={plane.shape} material={plane.paint} castShadow receiveShadow />
            <mesh position={[0, 2.34, 3.05]} rotation={[-.135, 0, 0]}><circleGeometry args={[1.62, 30]} /><meshBasicMaterial color="#8c949a" transparent opacity={.24} depthWrite={false} side={THREE.DoubleSide} /></mesh>
        </group>
    </>;
}

const tubs: Placed[] = [-70, -52, 48, 66].flatMap((z): Placed[] => [{ at: [-17.6, Y - 1.4, z], size: M, turn: -Math.PI / 2 }, { at: [17.6, Y - 1.4, z], size: M, turn: Math.PI / 2 }]).concat([{ at: [-17.6, Y - 1.4, -8], size: M, turn: -Math.PI / 2 }, { at: [-17.6, Y - 1.4, 10], size: M, turn: -Math.PI / 2 }]);
const wires: Placed[] = Array.from({ length: 7 }, (_, i) => ({ at: [0, Y, 32 + i * 8.6], size: 1 }));
const carts: Placed[] = [[-11.4, -47, .4], [10.4, -36, 1.9], [-11.6, -22, .2], [9.6, 21, 2.8], [11.6, 23.4, 2.4]].map(([x, z, turn]) => ({ at: [x, Y, z], size: M, turn }));
const deckWire = () => buildWire(26);

function Crew() {
    const men = useMemo<Member[]>(() => {
        const out: Member[] = [];
        const add = (x: number, z: number, facing: number, clip: ClipName, tint: string, y = Y) => out.push({ kind: 'sailor', position: [x, y, z], facing, clip, tint, phase: (x * 3.1 + z * 1.7 + 200) % 9, size: .97 + Math.abs(Math.sin(x * z)) * .07 });
        // directors ahead of the turning aircraft, handlers lying ready at the wheels
        for (const [x, z, , running] of PARKED) {
            const s = Math.sign(x);
            if (running) { add(x - s * 3.6, z - 9.4, .2 * s, 'urge', YELLOW); add(x - 2.7, z + .6, Math.PI, 'crouch', BLUE); add(x + 2.7, z + .8, Math.PI, 'crouch', BLUE); }
            else { add(x + s * 3.4, z + 3.4, -s * 1.6, 'talk', BROWN); add(x - s * 4.6, z - 3, s * 2.2, 'kneel', RED); add(x - s * 5.6, z - 1.4, s * 1.4, 'present', RED); }
        }
        add(-9.6, 14, .4, 'cheer', YELLOW); add(-11.4, 17.6, 1.3, 'look', GREEN); add(-11.8, 20.4, 1.5, 'wait', GREEN);
        add(9.2, -2, -1.7, 'talk2', WHITE); add(9.4, -4.4, -.4, 'listen', BLUE); add(9.6, 12.4, -1.8, 'clap', BLUE); add(9.4, 14.6, -1.4, 'cheer', BROWN);
        for (const { at: [x, y, z] } of tubs) { const s = Math.sign(x); add(x - s * .9, z - 1.2, s * Math.PI / 2, 'look', '#6f7f8c', y); add(x - s * 1.1, z + 1.3, s * Math.PI / 2 + .4, 'aim', '#6f7f8c', y); }
        return out;
    }, []);
    // handlers walk the deck edge between jobs
    const walkers = useMemo<Member[]>(() => Array.from({ length: 10 }, (_, i): Member => ({ kind: 'sailor', position: [i % 2 ? 11.8 : -12.6, Y, i * 14 - 70], clip: i % 3 ? 'walk' : 'run', tint: [BLUE, GREEN, RED, YELLOW, BROWN][i % 5], phase: i * .7 })), []);
    const drive = useMemo(() => (live: Live[], time: number) => live.forEach((m, i) => {
        const way = i % 4 < 2 ? 1 : -1, pace = i % 3 ? 1.7 : 4.3, span = 118, d = (time * pace + i * 27) % span;
        const z = way > 0 ? -60 + d : 58 - d;
        // the island stands in the way on the starboard side
        Object.assign(m, { x: i % 2 ? 11.8 - (z > -9 && z < 21 ? 3.2 : 0) : -12.7 + Math.sin(z * .1) * .5, y: Y, z, facing: way > 0 ? 0 : Math.PI, rate: 1 });
    }), []);
    return <><Crowd members={men} metre={1.42} /><Crowd members={walkers} metre={1.42} drive={drive} /></>;
}

export function DeckLife() {
    return <>
        <Aircraft />
        <Many build={buildGunTub} items={tubs} grain="metal" roughness={.7} metalness={.2} />
        <Many build={deckWire} items={wires} grain="metal" roughness={.6} metalness={.3} shadow={false} />
        <Many build={buildBombCart} items={carts} grain="metal" roughness={.7} metalness={.2} />
        <Model build={buildTug} position={[9.4, Y, -24]} rotation={[0, 2.7, 0]} scale={M} roughness={.6} metalness={.1} />
        <Model build={buildTug} position={[-11.4, Y, 34]} rotation={[0, .3, 0]} scale={M} roughness={.6} metalness={.1} />
        <Model build={buildDeckClutter} position={[-10.6, Y, -37]} rotation={[0, .6, 0]} scale={M} roughness={.8} metalness={.05} grain="none" />
        <Model build={buildDeckClutter} position={[10.8, Y, -9]} rotation={[0, 2.2, 0]} scale={M} roughness={.8} metalness={.05} grain="none" />
        <Model build={buildPlatformAft} position={[-16.6, Y, 84]} rotation={[0, Math.PI, 0]} scale={M} roughness={.8} metalness={.05} grain="none" />
        <Crew />
    </>;
}
