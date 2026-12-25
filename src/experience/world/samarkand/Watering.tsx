/* The caravan of Yusuf's brother rests in the square: three dry camels and an empty trough, until somebody brings water. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, SphereGeometry, type BufferGeometry, type Mesh } from 'three';
import { join, piece } from '../../battle/machines';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { Taker, Thing } from '../../walk/DeedScene';
import { sinceDone, useDone, useSettled } from '../../walk/deeds';
import { Model } from '../Model';

const M = 1.354, X = -10.8, Z = 30.5;

/** A trough hewn from one block of stone, with two bales and a rope beside it. */
function buildTrough() {
    const stone = '#c9b48c', out: BufferGeometry[] = [piece(new BoxGeometry(2.6, .16, .86), stone, [0, .08, 0])];
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(2.6, .5, .13), stone, [0, .33, s * .37]), piece(new BoxGeometry(.13, .5, .62), stone, [s * 1.235, .33, 0]), piece(new BoxGeometry(2.66, .05, .17), '#dccaa4', [0, .59, s * .37]), piece(new BoxGeometry(.17, .05, .6), '#dccaa4', [s * 1.235, .59, 0]));
    for (let i = 0; i < 9; i++) out.push(piece(new SphereGeometry(.05, 6, 5), '#8f7c5a', [-1.1 + i * .27, .17 + (i % 3) * .1, .437], [0, 0, 0], [1.4, .5, .25]));
    for (const [x, z, t] of [[2.1, .5, .3], [2.3, -.35, -.2]]) out.push(piece(new BoxGeometry(.82, .5, .5), '#8a5a3a', [x, .25, z], [0, t, 0]), piece(new BoxGeometry(.05, .52, .52), '#d9c79c', [x - .2, .25, z], [0, t, 0]), piece(new BoxGeometry(.05, .52, .52), '#d9c79c', [x + .2, .25, z], [0, t, 0]));
    return join(out);
}

/** Where each camel waits, and where it drinks. */
const HERD = [{ from: [-16, 35.4], to: [-12.8, 33.4] }, { from: [-11, 38.4], to: [-10.4, 34.2] }, { from: [-6.2, 37.2], to: [-8.1, 33.3] }] as const;
const looks = ([x, z]: readonly [number, number]) => Math.atan2(X - x, Z - z);
const CAMELS: Member[] = HERD.map(({ from }, i) => ({ kind: 'camel', position: [from[0], 0, from[1]], facing: looks(from) + [.5, -.35, .4][i], size: 1 + (i % 2) * .06, phase: i * 1.9 }));

export function Watering() {
    const done = useDone('camels-watered'), settled = useSettled('water', 'camels-watered'), water = useRef<Mesh>(null);
    const drive = useMemo(() => (herd: Live[], now: number) => {
        const since = done ? sinceDone('water', now) : -1;
        herd.forEach((l, i) => {
            const { from, to } = HERD[i], t = since < 0 ? 0 : Math.min(1, Math.max(0, (since - 1.6 - i * .5) / 2.6));
            const x = from[0] + (to[0] - from[0]) * t, z = from[1] + (to[1] - from[1]) * t;
            l.x = x; l.z = z;
            l.facing = t ? looks([x, z]) : looks(from) + [.5, -.35, .4][i];
            l.clip = t > 0 && t < 1 ? 'walk' : 'idle';
            // they bow to the water, and come up again to breathe
            l.pitch = t === 1 ? .1 + Math.max(0, Math.sin(now * .5 + i * 2.1)) * .07 : 0;
        });
    }, [done]);
    useFrame(({ clock }) => {
        if (!water.current) return;
        const t = done ? Math.min(1, Math.max(0, (sinceDone('water', clock.elapsedTime) - .6) / 2.4)) : 0;
        water.current.visible = t > 0;
        water.current.position.y = .17 + t * .33;
    });
    return <>
        <Crowd members={CAMELS} metre={1.32} clips={['walk']} drive={drive} />
        <group position={[X, 0, Z]} scale={M}>
            <Model build={buildTrough} roughness={.92} metalness={0} grain="none" />
            <mesh ref={water} rotation-x={-Math.PI / 2} visible={false}><planeGeometry args={[2.36, .62]} /><meshStandardMaterial color="#3f8fa0" roughness={.06} metalness={.35} userData-grain="none" /></mesh>
            {settled && <group position={[-1.7, 0, -.3]}><Thing id="jar" /></group>}
        </group>
        <Taker deed="water" flag="camels-watered" thing="jar" model="c-timurid-man" at={[X + 1.4, 0, Z - 1.5]} facing={.4} metre={M} before="wait" after="look" />
    </>;
}
