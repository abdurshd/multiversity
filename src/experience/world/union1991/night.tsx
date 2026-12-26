/* What makes the hall a place of work: a row of telephones that never stop, and snow on the other side of the glass. In metres. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, SphereGeometry, type BufferGeometry, type Points, type PointLight } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { buildPapers, buildShadeLamp, buildTelephone } from '../deskware';
import { Chairs, type Place } from '../Furniture';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';

const box = (size: Triple, at: Triple, colour: string, turn: Triple = [0, 0, 0]) => piece(new BoxGeometry(...size), colour, at, turn), HALF = Math.PI / 2, PI = Math.PI;

/** Snow that only falls behind a wall: `deep` metres of it, from `z` backwards. */
export function SnowOutside({ z, wide = 34, high = 9, deep = 12, count = 620 }: { z: number; wide?: number; high?: number; deep?: number; count?: number }) {
    const cloud = useRef<Points>(null), calm = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const flakes = useMemo(() => { const r = mulberry32(12), out = new Float32Array(count * 3); for (let i = 0; i < out.length; i += 3) { out[i] = (r() - .5) * wide; out[i + 1] = r() * high; out[i + 2] = z - .3 - r() * deep; } return out; }, [z, wide, high, deep, count]);
    const at = useMemo(() => new Float32Array(flakes), [flakes]);
    useFrame(({ clock }) => { const p = cloud.current?.geometry.attributes.position; if (!p) return; const t = calm ? 3 : clock.elapsedTime; for (let i = 0; i < at.length; i += 3) { at[i] = flakes[i] + Math.sin(t * .7 + i) * .3; at[i + 1] = ((flakes[i + 1] - t * (.55 + i % 7 * .06)) % high + high) % high - 1.4; } p.needsUpdate = true; });
    return <points ref={cloud} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[at, 3]} /></bufferGeometry><pointsMaterial size={.085} map={softSprite()} color="#f1f5fa" transparent opacity={.9} depthWrite={false} /></points>;
}

/** The wall behind the camera, with a double door in it. Its back is not drawn, so the camera may stand outside and still look in. */
export function FarWall({ z, width, height, wall, wood }: { z: number; width: number; height: number; wall: string; wood: string }) {
    const leaves = [-1.55, 1.55];
    return <group position={[0, 0, z]} rotation-y={PI}>
        <mesh position={[0, height / 2, 0]} receiveShadow><planeGeometry args={[width, height]} /><meshStandardMaterial color={wall} roughness={.92} /></mesh>
        <mesh position={[0, 2.2, .05]} receiveShadow><planeGeometry args={[width, 4.4]} /><meshStandardMaterial color={wood} roughness={.6} /></mesh>
        <mesh position={[0, 3.9, .09]}><planeGeometry args={[7, 7.8]} /><meshStandardMaterial color="#efe6d2" roughness={.7} /></mesh>
        {leaves.map(x => <group key={x} position={[x, 3.6, .12]}><mesh receiveShadow><planeGeometry args={[3, 7.2]} /><meshStandardMaterial color={wood} roughness={.5} /></mesh>{[-1.7, 1.6].map(y => <mesh key={y} position={[0, y, .03]}><planeGeometry args={[2.2, 2.7]} /><meshStandardMaterial color={wall} roughness={.6} /></mesh>)}</group>)}
    </group>;
}

/** Two long tables with ten telephones, lists on a board and a samovar for the night shift. They stand along the front left of the hall. */
const EXCHANGE: Triple = [-6.4, 0, 7.4];
function buildTables() {
    const out: BufferGeometry[] = [], wood = '#6f4c34', dark = '#543826';
    for (const z of [0, 2.7]) { out.push(box([5.4, .055, .95], [0, .76, z], wood), box([5.3, .1, .85], [0, .69, z], dark)); for (const x of [-2.5, 0, 2.5]) for (const s of [-.36, .36]) out.push(box([.08, .68, .08], [x, .34, z + s], dark)); for (let i = 0; i < 5; i++) out.push(piece(pipe(.008, 1.0, .008, 5), '#1b1c1d', [-2 + i, .36, z + .5], [-.5, 0, 0])); }
    // the samovar on its stool
    out.push(box([.6, .5, .6], [3.4, .25, 1.4], dark), piece(new SphereGeometry(.2, 18, 14), '#c39a4a', [3.4, .86, 1.4], [0, 0, 0], [1, 1.15, 1]), piece(pipe(.1, .16, .15, 16), '#a88038', [3.4, .58, 1.4]), piece(pipe(.09, .1, .12, 16), '#a88038', [3.4, 1.14, 1.4]), piece(new SphereGeometry(.08, 12, 9), '#ded6c4', [3.4, 1.27, 1.4]), piece(pipe(.015, .12, .015, 6), '#a88038', [3.4, .74, 1.64], [HALF, 0, 0]));
    // a map of the railways, with paper flags where a train is stuck
    out.push(box([3.6, 2.1, .06], [-.2, 2.25, -1.75], '#5a3f2b'), box([3.4, 1.9, .02], [-.2, 2.25, -1.71], '#d9d0b4')); for (const x of [-1.8, 1.4]) out.push(box([.08, 3.2, .08], [x, 1.6, -1.79], dark));
    const r = mulberry32(3); for (let i = 0; i < 16; i++) { const a = r() * 3, x = -1.6 + r() * 2.8, y = 1.55 + r() * 1.4; out.push(box([.5 + r() * .9, .014, .006], [Math.max(-1.3, Math.min(.9, x)), y, -1.695], i % 4 ? '#7d766a' : '#a03a30', [0, 0, a])); } for (let i = 0; i < 12; i++) { const x = -1.7 + r() * 3, y = 1.5 + r() * 1.5; out.push(box([.12, .08, .006], [x, y, -1.67], i % 3 ? '#b5352b' : '#2f6a74'), piece(new SphereGeometry(.02, 6, 5), '#33302a', [x - .06, y - .05, -1.67])); }
    return join(out);
}
const PHONES: Spot[] = [0, 2.7].flatMap((z, r) => Array.from({ length: 5 }, (_, i): Spot => ({ at: [-2.1 + i * 1.05, .79, z + .18], turn: (i % 3 - 1) * .2, tint: ['#ffffff', '#ffd9c9', '#d9e6da'][(i + r) % 3] })));
const LISTS: Spot[] = [0, 2.7].flatMap(z => Array.from({ length: 4 }, (_, i): Spot => ({ at: [-1.6 + i * 1.05, .79, z - .16], turn: (i * 7 % 5 - 2) * .14 })));
const LAMPS: Spot[] = [[-2.45, 0], [1.6, 0], [-1.1, 2.7], [2.45, 2.7]].map(([x, z]) => ({ at: [x, .79, z - .22] }));
const SEATS: Place[] = [0, 2.7].flatMap(z => [-1.9, -.4, 1.1].map((x): Place => ({ at: [x, 0, z - .78], turn: 0 })));
const CALLERS: Member[] = [
    { kind: 'suit-woman', position: [-1.9, .02, -.8], facing: 0, clip: 'desk', tint: '#5c4a5e', phase: 1 }, { kind: 'modern-man-7', position: [-.4, .02, -.8], facing: .1, clip: 'sit', tint: '#4b443c', phase: 3 }, { kind: 'modern-woman-1', position: [1.1, .02, 1.9], facing: 0, clip: 'desk', tint: '#4f6b7c', phase: 2 },
    { kind: 'suit-man', position: [2.5, .02, -.9], facing: -.4, clip: 'phone', tint: '#3b414a', phase: 0 }, { kind: 'suit-elder', position: [-3.1, .02, 1.5], facing: .7, clip: 'phone', tint: '#454049', phase: 4 }, { kind: 'suit-woman', position: [.5, .02, -1.25], facing: PI + .3, clip: 'present', tint: '#3a4a52', phase: 2 }, { kind: 'modern-man-2', position: [3.5, .02, .7], facing: -.3, clip: 'warm', tint: '#54604f', phase: 5 },
];
/** Of an evening only three are left, and one of them has his head on his arms. */
const LATE = [CALLERS[0], CALLERS[3], { ...CALLERS[4], clip: 'rest' as const }, CALLERS[6]];
const lamp = () => buildShadeLamp('#77603a'), phone = () => buildTelephone('#2a2c2e');

export function Exchange({ late = false }: { late?: boolean }) {
    const ring = useRef<PointLight>(null);
    useFrame(({ clock }) => { if (ring.current) ring.current.intensity = Math.sin(clock.elapsedTime * 1.3) > .2 ? 1.6 + Math.sin(clock.elapsedTime * 40) * .5 : 0; });
    return <group position={EXCHANGE}>
        <Model build={buildTables} roughness={.6} metalness={.05} grain="none" /><Many build={phone} spots={PHONES} roughness={.35} grain="none" /><Many build={buildPapers} spots={LISTS} roughness={.9} grain="none" /><Many build={lamp} spots={LAMPS} roughness={.5} grain="none" />
        <Chairs style="plain" cloth="#5b4636" frame="#5a3f2b" scale={1} places={SEATS} /><Crowd members={late ? LATE : CALLERS} />
        {[[-2.2, .1], [1.9, 2.8]].map(([x, z]) => <pointLight key={x} position={[x, 1.75, z]} color="#ffd596" intensity={late ? 22 : 9} distance={11} decay={2} />)}
        <pointLight ref={ring} position={[0, 1.05, -.1]} color="#ff7a55" distance={2.4} decay={2} />
    </group>;
}
