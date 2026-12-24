/* Anything on wheels that the player drives: the body leans and nods on its springs, the wheels turn and steer. */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshStandardMaterial, type BufferGeometry, type Group } from 'three';
import { useRun } from './run';

export interface Axle { x: number; y: number; z: number; steers?: number }

export function Vehicle({ body, wheel, wheels, radius, sway = 1, roughness = .5, metalness = .25, children }: {
    body: () => BufferGeometry; wheel: () => BufferGeometry; wheels: readonly Axle[]; radius: number;
    /** How soft the springs are. */
    sway?: number; roughness?: number; metalness?: number; children?: ReactNode;
}) {
    const run = useRun(), frame = useRef<Group>(null), box = useRef<Group>(null), feet = useRef<Group>(null), bounce = useRef({ y: 0, v: 0, last: 0 });
    const [shape, round, paint] = useMemo(() => {
        const paint = new MeshStandardMaterial({ vertexColors: true, roughness, metalness });
        paint.userData.grain = 'metal';
        return [body(), wheel(), paint] as const;
    }, [body, wheel, roughness, metalness]);
    useEffect(() => () => { shape.dispose(); round.dispose(); paint.dispose(); }, [shape, round, paint]);
    useFrame((_, delta) => {
        const { going: go, track } = run, g = frame.current, b = bounce.current, dt = Math.min(delta, .1);
        if (!g || !box.current || !feet.current) return;
        g.position.set(go.x, go.y, go.z);
        g.rotation.set(-go.pitch, go.head, 0, 'YXZ');
        // ruts and stones reach the body through the springs
        const rough = (track.rough(go.x * 1.7, go.z * 1.7, 2) * (.05 + go.wild * .13) * Math.min(1, go.speed / 6) + (go.air ? .12 : 0)) * sway, hit = run.blows.reduce((sum, h) => sum + h.force, 0);
        for (let i = 0; i < 4; i++) { b.v += ((rough - b.y) * 160 - b.v * 11) * dt / 4; b.y += b.v * dt / 4; }
        b.v += hit * 1.1;
        const push = run.still ? 0 : (go.speed - b.last) / Math.max(dt, .001);
        b.last = go.speed;
        box.current.position.y = run.still ? 0 : Math.max(-.12, Math.min(.2, b.y));
        box.current.rotation.set(Math.max(-.05, Math.min(.05, -push * .004)) + b.v * .015, 0, -go.lean + track.rough(go.z * .9, 4, 2) * .03 * sway * Math.min(1, go.speed / 6), 'YXZ');
        feet.current.children.forEach((w, i) => {
            const { steers = 0, x, y, z } = wheels[i];
            w.position.set(x, y + (go.air ? -.08 : track.ground(go.x + Math.sin(go.head) * z + Math.cos(go.head) * x, go.z + Math.cos(go.head) * z - Math.sin(go.head) * x) - go.y - Math.sin(go.pitch) * z), z);
            w.rotation.set(go.gone / radius, go.steer * .5 * steers, 0, 'YXZ');
        });
    });
    return <group ref={frame}>
        <group ref={box}><mesh geometry={shape} material={paint} castShadow receiveShadow />{children}</group>
        <group ref={feet}>{wheels.map((w, i) => <mesh key={i} geometry={round} material={paint} castShadow position={[w.x, w.y, w.z]} />)}</group>
    </group>;
}

/** The light that a pair of headlamps throws on the road ahead. It hangs higher than the lamps, or it would only graze the ground. */
export function Headlamps({ at, colour, power, reach, open = .42 }: { at: [number, number, number]; colour: string; power: number; reach: number; open?: number }) {
    const run = useRun(), aim = useRef<Group>(null), lamp = useRef<Group>(null);
    useFrame(() => {
        const spot = lamp.current?.children[0];
        if (spot && 'target' in spot && aim.current) spot.target = aim.current;
        aim.current?.position.set(run.going.steer * reach * .1, -at[1], reach * .5);
    });
    return <group position={at}>
        <group ref={lamp}><spotLight color={colour} intensity={power} distance={reach * run.course.metre * 1.6} angle={open} penumbra={.85} decay={1.4} /></group>
        <group ref={aim} />
    </group>;
}
