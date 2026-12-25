/* The elephants Timur's army brought back from Delhi, on a battlefield: a driver on the neck, two archers in the castle on the back.
   The beasts are in metres; the field has its own scale. */
import { useCallback, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, Vector3, type Group } from 'three';
import { Crowd, type Live, type Member } from '../people/Crowd';
import type { ClipName } from '../people/clips';
import type { BattleSide } from '../types';
import { Model } from '../world/Model';
import { buildCastle, buildElephant, buildLeg, LEGS } from '../world/samarkand/beast';
import type { BattleState } from './battleSim';
import { beastOf, escorts, guideOf } from './beasts';
import { FIELD_METRE } from './scale';

const SIZE = FIELD_METRE * 1.12;
/** Metres a second; an elephant does not hurry after a man who runs. */
const PACE = 4.2;

const CREW: { kind: string; seat: [number, number, number]; turn: number; clip: ClipName; tint: string }[] = [
    { kind: 'timurid-man', seat: [0, 2.13, 1.12], turn: 0, clip: 'sit', tint: '#d9c9a4' },
    { kind: 'timurid-archer', seat: [-.27, 2.52, -.02], turn: .25, clip: 'draw', tint: '#7a2430' },
    { kind: 'timurid-archer', seat: [.27, 2.52, -.62], turn: -.5, clip: 'look', tint: '#7a2430' },
];

interface Beast { x: number; z: number; heading: number; stride: number; swing: number; seen: boolean; placed: boolean }

export function WarElephants({ sim, side }: { sim: BattleState; side: BattleSide }) {
    const files = useMemo(() => escorts(sim, side), [sim, side]);
    const herd = useMemo<Beast[]>(() => files.map(() => ({ x: 0, z: 0, heading: 0, stride: 0, swing: 0, seen: true, placed: false })), [files]);
    const crew = useMemo<Member[]>(() => files.flatMap((_, i) => CREW.map(({ kind, clip, tint }, j) => ({ kind, clip, tint, position: [0, -40, 0] as const, phase: i * 1.7 + j * .9 }))), [files]);
    const bodies = useRef<(Group | null)[]>([]), legs = useRef<(Group | null)[]>([]);
    const seat = useMemo(() => new Vector3(), []);

    useFrame((_, dt) => herd.forEach((beast, i) => {
        const guide = guideOf(files[i]), body = bodies.current[i];
        beast.seen = !!guide;
        if (!body) return;
        body.visible = beast.seen;
        if (!guide) return;
        const [x, z] = beastOf(guide), dx = x - beast.x, dz = z - beast.z, far = Math.hypot(dx, dz);
        const step = beast.placed ? Math.min(far, Math.min(PACE * FIELD_METRE, far * 1.4) * dt) : far;
        if (far > 1e-4) { beast.x += dx / far * step; beast.z += dz / far * step; }
        const speed = beast.placed && dt > 0 ? step / dt / FIELD_METRE : 0;
        beast.heading = beast.placed ? beast.heading + Math.atan2(Math.sin(guide.heading - beast.heading), Math.cos(guide.heading - beast.heading)) * Math.min(1, dt * 1.1) : guide.heading;
        beast.placed = true;
        beast.swing = MathUtils.damp(beast.swing, Math.min(.34, speed * .2), 5, dt);
        beast.stride += dt * (.5 + Math.min(speed, PACE) * 1.7);
        const roll = Math.sin(beast.stride);
        body.position.set(beast.x, (sim.deployment?.elevation?.(beast.x, beast.z) ?? 0) + Math.abs(roll) * beast.swing * .12 * SIZE, beast.z);
        body.rotation.set(0, beast.heading, roll * (.008 + beast.swing * .06), 'YXZ');
        LEGS.forEach(([, , phase], k) => { const leg = legs.current[i * 4 + k]; if (leg) leg.rotation.x = Math.sin(beast.stride + phase) * beast.swing; });
    }));

    const ride = useCallback((live: Live[]) => herd.forEach((beast, i) => {
        const body = bodies.current[i];
        CREW.forEach(({ seat: at, turn }, j) => {
            const man = live[i * CREW.length + j];
            man.hidden = !beast.seen || !body;
            if (!body) return;
            seat.set(...at).multiplyScalar(SIZE).applyEuler(body.rotation).add(body.position);
            Object.assign(man, { x: seat.x, y: seat.y, z: seat.z, facing: beast.heading + turn, fixed: true });
        });
    }), [herd, seat]);

    return <>
        {files.map((_, i) => <group key={i} ref={g => { bodies.current[i] = g; }} scale={SIZE}>
            <Model build={buildElephant} roughness={.94} metalness={0} grain="none" />
            <Model build={buildCastle} roughness={.8} metalness={.04} grain="none" both />
            {LEGS.map(([x, z], k) => <group key={k} ref={g => { legs.current[i * 4 + k] = g; }} position={[x, 1.62, z]}><Model build={buildLeg} roughness={.94} metalness={0} grain="none" /></group>)}
        </group>)}
        <Crowd members={crew} metre={FIELD_METRE} drive={ride} />
    </>;
}
