/* A Japanese carrier at 10:25 on 4 June 1942: armed aircraft burning on deck, the planking torn open, crews with hoses. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { join, paintedMetal, piece, pipe, slab, type Triple } from '../../battle/machines';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { buildDauntless } from '../vehicles';
import { Plume } from './atmosphere';
import { buildGunTub } from './deckKit';
import { Bursts, Flames } from './Flames';
import { Many, type Placed } from './Many';

const Y = 8.72, AHEAD: Triple = [Math.PI / 2, 0, 0];
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new THREE.BoxGeometry(...size), colour, at, turn);

/** A carrier attack bomber in dark green with its red discs, ten metres long, facing +z. */
function buildKate() {
    const green = '#39492f', pale = '#8c9288', red = '#a5271f', out: THREE.BufferGeometry[] = [];
    out.push(piece(new THREE.LatheGeometry([[0, -5], [.12, -4.9], [.36, -3], [.62, -.4], [.72, 1.6], [.74, 2.9], [.6, 3.3], [0, 3.3]].map(([r, z]) => new THREE.Vector2(r, z)), 18), green, [0, 1.7, 0], AHEAD, [1, 1, 1.12]), piece(pipe(.7, .5, .72, 18), '#1b1c1d', [0, 1.7, 3], AHEAD));
    out.push(piece(slab([[-3, .8], [-2.2, 1.5], [1.4, 1.5], [2.2, .8]], .7, .16), '#7e98a0', [0, 1.4, 0]), ...[-1.8, -.9, 0, .9].map(z => box(green, [.74, .8, .05], [0, 2.5, z])));
    for (const s of [-1, 1]) {
        out.push(piece(new THREE.SphereGeometry(1, 20, 10), green, [s * 3.7, 1.42 + .28, 1], [0, 0, s * .075], [3.9, .13, 1.15]), piece(new THREE.CylinderGeometry(.72, .72, .02, 22), red, [s * 5.2, 1.94, .95], [0, 0, s * .075]), piece(new THREE.CylinderGeometry(.42, .42, .03, 20), red, [s * .6, 1.75, -2], [0, 0, Math.PI / 2]), piece(new THREE.SphereGeometry(1, 14, 8), green, [s * 1.1, 1.85, -4.3], [0, 0, 0], [1.3, .07, .55]), piece(pipe(.06, 1.2, .06, 8), pale, [s * 1.5, .85, 1.5]), piece(new THREE.TorusGeometry(.24, .11, 7, 14), '#171717', [s * 1.5, .33, 1.5], [0, Math.PI / 2, 0]));
    }
    out.push(piece(slab([[-5, 1.8], [-3.6, 1.9], [-4.3, 3.3], [-4.9, 3.4]], .1, .03), green), box('#d9d2c0', [.13, .22, .7], [0, 2.8, -4.6]), box('#2a2a28', [.16, 3, .06], [0, 1.75, 3.45], [0, 0, .7]), box('#2a2a28', [.16, 3, .06], [0, 1.75, 3.45], [0, 0, 1.75]), piece(new THREE.SphereGeometry(.22, 12, 8), pale, [0, 1.7, 3.45]));
    return join(out);
}

/** The deck torn open: a black pit with its planks and plates bent up round it. */
function buildHole() {
    const random = mulberry32(27), out: THREE.BufferGeometry[] = [piece(new THREE.CylinderGeometry(3.4, 3.4, .05, 22), '#0c0a09', [0, .02, 0], [0, 0, 0], [1, 1, 1.3]), piece(new THREE.CylinderGeometry(5.4, 5.4, .03, 24), '#241d18', [0, .01, 0], [0, 0, 0], [1, 1, 1.35])];
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + random() * .1, r = 3.3 + random() * .7, long = 1 + random() * 2.2; out.push(piece(new THREE.BoxGeometry(.34, .07, long).translate(0, 0, long / 2), ['#3a3029', '#211b17', '#54463a', '#5f6163'][i % 4], [Math.sin(a) * r, .05, Math.cos(a) * r * 1.3], [-.25 - random() * .95, a + (random() - .5) * .5, 0])); }
    for (let i = 0; i < 40; i++) { const a = random() * 6.3, r = 4 + random() * 7; out.push(box(['#2a231e', '#4b3f35', '#6a6c6b'][i % 3], [.2 + random() * .8, .06, .15 + random() * .3], [Math.sin(a) * r, .06, Math.cos(a) * r], [random() * .4, a, random() * .4])); }
    return join(out);
}

const PLANES: Placed[] = ([[-6, -48, 3.3, 0], [5.5, -44, 2.9, 0], [-4, -34, 3.5, .1], [7, -29, 2.5, -.24], [-7, 3, 3.9, .3], [4.5, 9, 2.2, -.12], [-5, 40, 3.3, 0], [5.6, 45, 3, 0], [-4.8, 53, 3.2, 0], [6, 58, 2.9, 0]] as const).map(([x, z, turn, lean], i) => ({ at: [x, Y + (lean ? .5 : 0), z], size: 1.02, turn, lean: [0, 0, lean], tint: lean ? '#4a3a30' : i > 5 ? '#ffffff' : '#8f8478' }));
const HOLES: Placed[] = [{ at: [-1, Y, -13], size: 1.25, turn: .3 }, { at: [5, Y, 20], size: .85, turn: 2 }, { at: [-3, Y, -58], size: .8, turn: 1 }];
const TUBS: Placed[] = [-52, -38, -24, 30, 44, 58].flatMap((z): Placed[] => [{ at: [-17.6, 7.4, z], turn: -Math.PI / 2 }, { at: [17.6, 7.4, z], turn: Math.PI / 2 }]);
const FIRES: [Vec3, number][] = [[[-1, Y, -14], 9], [[-4, Y, -10], 6], [[3, Y, -17], 7], [[5, Y, 20], 6.5], [[7, Y, -29], 5.5], [[-7, Y, 3], 5], [[-4, Y, -34], 5.4], [[-3, Y, -58], 6.4], [[14.4, 5, -20], 5], [[-14.6, 5, -8], 5.4]];

export function DeckAblaze() {
    const crew = useMemo<Member[]>(() => Array.from({ length: 26 }, (_, i): Member => ({ kind: 'sailor', position: [0, Y, 30], clip: i % 3 ? 'run' : 'urge', tint: ['#d9d6c8', '#c9c4b2', '#7d8a6a'][i % 3], phase: i * .77, size: .96 + i % 4 * .02 })), []);
    const drive = useMemo(() => (live: Live[], time: number) => live.forEach((m, i) => {
        if (i % 3 === 0) { Object.assign(m, { x: Math.sin(i * 5) * 10, y: Y, z: 28 + Math.cos(i * 3) * 9, facing: Math.PI + Math.sin(i) * .6 }); return; }
        const span = 44, d = (time * (3 + i % 4 * .4) + i * 9) % (span * 2), out = d < span;
        Object.assign(m, { x: Math.sin(i * 7.7) * 11, y: Y, z: 70 - (out ? d : span * 2 - d), facing: out ? Math.PI : 0, rate: 1 });
    }), []);
    return <>
        <Many build={buildKate} items={PLANES} grain="metal" roughness={.6} metalness={.15} />
        <Many build={buildHole} items={HOLES} roughness={1} />
        <Many build={buildGunTub} items={TUBS} grain="metal" roughness={.7} metalness={.2} />
        <Flames spots={FIRES} />
        <Plume position={[0, 12, -14]} height={92} width={1.5} color="#1f1b1a" />
        <Plume position={[4, 11, -34]} height={70} width={1.4} color="#2b2625" delay={.3} />
        <Plume position={[5, 11, 20]} height={58} width={1.2} color="#3a3331" delay={.6} />
        <pointLight position={[0, 15, -14]} color="#ff6725" intensity={2100} distance={52} />
        <pointLight position={[5, 13, 20]} color="#ff7a35" intensity={700} distance={32} />
        <Crowd members={crew} metre={1.05} drive={drive} />
    </>;
}

const DIVE = new THREE.CatmullRomCurve3([[-96, 138, 96], [-52, 98, 122], [-20, 56, 143], [0, 27, 156], [26, 17, 168], [72, 19, 178], [150, 38, 176]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
const NEAR_MISSES: Vec3[] = [[-30, 1, 138], [28, 1, 186], [-24, 1, 178], [34, 1, 132], [-96, 1, 200], [128, 1, 222], [-6, 1, 90]];

/** Dauntlesses coming down one behind another, pulling out over the wave tops, with the near misses alongside. */
export function DiveBombers() {
    const group = useRef<THREE.Group>(null);
    const plane = useMemo(() => ({ shape: buildDauntless(), paint: paintedMetal() }), []);
    useEffect(() => () => { plane.shape.dispose(); plane.paint.dispose(); }, [plane]);
    const work = useMemo(() => ({ at: new THREE.Vector3(), way: new THREE.Vector3() }), []);
    useFrame(({ clock }) => group.current?.children.forEach((one, i) => {
        const u = (clock.elapsedTime * .085 + i * .165) % 1, side = (i % 3 - 1) * 9;
        DIVE.getPointAt(u, work.at); DIVE.getTangentAt(u, work.way);
        one.position.copy(work.at).add({ x: side * .3, y: i % 2 * 3, z: side } as THREE.Vector3);
        one.rotation.set(-Math.asin(work.way.y), Math.atan2(work.way.x, work.way.z), Math.sin(u * 9 + i) * .2, 'YXZ');
    }));
    return <>
        <group ref={group}>{[0, 1, 2, 3, 4, 5].map(i => <mesh key={i} geometry={plane.shape} material={plane.paint} scale={1.05} castShadow />)}</group>
        <Bursts spots={NEAR_MISSES} water size={1.5} />
    </>;
}
