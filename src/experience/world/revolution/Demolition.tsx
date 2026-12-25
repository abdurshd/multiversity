/* Summer 1789: eight hundred workmen under the builder Palloy take the Bastille down stone by stone. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, CylinderGeometry, type BufferGeometry, type Group } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Building } from '../Building';
import { Model } from '../Model';
import { mulberry32, Particles } from '../parts';
import { BASTILLE_STONE, BROKEN, buildRuin } from './bastille';

const POLE = '#8a6a45', PLANK = '#a5825a', ROPE = '#c2a873', STONES = ['#a89a83', '#b9ab93', '#9d8f79'];
/** Lifts of the scaffold before the gate towers: x from, x to, its top. */
const LIFTS: [number, number, number][] = [[-14, -2.8, 15.4], [2.8, 14, 11.8]];
const FACE = 14.7;

const beam = (from: Triple, to: Triple, r: number, colour: string) => {
    const [x, y, z] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], long = Math.hypot(x, y, z), flat = Math.hypot(x, z);
    return piece(pipe(r, long, r * .85, 6).rotateX(Math.atan2(flat, y)).rotateY(Math.atan2(x, z)), colour, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]);
};

function scaffolds() {
    const out: BufferGeometry[] = [], random = mulberry32(1789);
    for (const [from, to, top] of LIFTS) {
        const n = 5, gap = (to - from) / (n - 1);
        for (let i = 0; i < n; i++) for (const z of [FACE, FACE + 2]) out.push(beam([from + i * gap, 0, z], [from + i * gap + (random() - .5) * .2, top + 1.5 + random() * 1.1, z], .12, POLE));
        for (let y = 3.7; y <= top + .1; y += (top - 3.7) / 3) {
            for (const z of [FACE, FACE + 2]) out.push(beam([from - .7, y - .12, z], [to + .7, y - .12, z], .09, POLE));
            for (let k = 0; k < 4; k++) out.push(piece(new BoxGeometry(to - from + 1 + random() * .7, .09, .46), k % 2 ? PLANK : '#94734c', [(from + to) / 2 + (random() - .5) * .3, y, FACE + .28 + k * .48]));
            out.push(beam([from - .5, y + 1.35, FACE + 2.05], [to + .5, y + 1.35, FACE + 2.05], .06, POLE));
            for (let i = 0; i < n - 1; i++) if (random() < .6) out.push(beam([from + i * gap, y, FACE + 2.06], [from + (i + 1) * gap, Math.min(y + 3, top), FACE + 2.06], .06, POLE));
        }
        // ladders from lift to lift
        for (let i = 0, y = 0; y < top - 1; i++) { const next = i ? y + (top - 3.7) / 3 : 3.7, x = from + 1.4 + i * 2.6; for (const s of [-.24, .24]) out.push(beam([x + s, y, FACE + 1.7], [x + .9 + s, next + .9, FACE + 1.2], .05, PLANK)); for (let k = 1; k < 9; k++) { const t = k / 9; out.push(beam([x - .24 + .9 * t, y + (next + .9 - y) * t, FACE + 1.7 - .5 * t], [x + .24 + .9 * t, y + (next + .9 - y) * t, FACE + 1.7 - .5 * t], .03, PLANK)); } y = next; }
    }
    // a gin pole on the lower tower and another on the gate wall
    for (const [x, y, z, reach] of [[8.3, BROKEN[1][2] - .3, 10.5, 7.6], [-22, BROKEN[1][0], 11, 7]] as const) {
        out.push(beam([x - 1.5, y, z - 1], [x, y + 6, z + 1.4], .16, POLE), beam([x + 1.5, y, z - 1], [x, y + 6, z + 1.4], .16, POLE), beam([x, y, z + 1], [x, y + 7.2, z + reach], .17, POLE), beam([x, y + 5.9, z + 1.3], [x, y + 7.1, z + reach - .2], .04, ROPE));
        out.push(piece(new CylinderGeometry(.34, .34, 2.4, 12).rotateZ(Math.PI / 2), PLANK, [x, y + 1.2, z - .6]));
    }
    // fallen stone on both sides of the causeway, sorted blocks, and beams from the roofs
    for (let i = 0; i < 260; i++) { const s = i % 2 ? 1 : -1, x = s * (4.6 + random() * 15), z = 10 + 11.6 + random() * 5, pile = Math.max(0, 1.7 - Math.abs(Math.abs(x) - 11) * .24 - Math.abs(z - 24) * .3); out.push(piece(new BoxGeometry(.6 + random() * .8, .45 + random() * .4, .5 + random() * .5), STONES[i % 3], [x, .2 + random() * pile * 1.4, z], [random() * .8, random() * 3, random() * .8])); }
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) out.push(piece(new BoxGeometry(1.1, .62, .74), STONES[(i + row) % 3], [-9.4 + i * 1.14 + row * .55, .31 + row * .63, 29.4], [0, (random() - .5) * .1, 0]));
    for (let i = 0; i < 5; i++) out.push(piece(new BoxGeometry(.34, .34, 6.4), '#5d4631', [16 + i * .42, .2 + (i % 2) * .3, 29], [0, .3 + i * .05, 0]));
    return join(out);
}

/** A two-wheeled dray loaded with squared stones; the shafts point along -x. */
function dray() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(3.9, .16, 1.9), PLANK, [0, 1.25, 0])];
    for (const s of [-1, 1]) {
        out.push(beam([-5.2, 1.3, s * .55], [2, 1.15, s * .75], .08, POLE), piece(new BoxGeometry(3.9, .3, .09), POLE, [0, 1.46, s * .93]));
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; out.push(piece(new BoxGeometry(.62, .16, .16).rotateZ(a + Math.PI / 2), '#5a4029', [.2 + Math.cos(a) * 1.06, 1.1 + Math.sin(a) * 1.06, s * 1.12]), piece(new BoxGeometry(1, .07, .07).translate(.5, 0, 0).rotateZ(a), '#6d5034', [.2, 1.1, s * 1.12])); }
        out.push(piece(new CylinderGeometry(.18, .18, .4, 12).rotateX(Math.PI / 2), '#4a3524', [.2, 1.1, s * 1.14]));
    }
    for (const [x, y, z, t] of [[-1.2, 1.65, -.3, .1], [0, 1.65, .25, -.1], [1.2, 1.62, -.2, .2], [-.5, 2.2, 0, .3], [.7, 2.16, .1, -.2]]) out.push(piece(new BoxGeometry(1.1, .56, .8), STONES[Math.abs(Math.round(x)) % 3], [x, y, z], [0, t, 0]));
    return join(out);
}
const load = () => join([beam([0, 0, 0], [0, 7.4, 0], .035, ROPE), piece(new BoxGeometry(1.2, .7, .8), STONES[1], [0, -.4, 0]), beam([-.55, -.75, 0], [0, .5, 0], .03, ROPE), beam([.55, -.75, 0], [0, .5, 0], .03, ROPE)]);

const HANDS: Member[] = (() => {
    const random = mulberry32(178907), out: Member[] = [], kinds = ['sansculotte', 'colonial-worker', 'sansculotte-2', 'colonial-worker'], coats = ['#7d6a4e', '#5f6f7a', '#8a5a42', '#6b6a55', '#97815c'];
    const hand = (x: number, y: number, z: number, facing: number, clip: Member['clip']) => out.push({ kind: kinds[out.length % 4], position: [x, y, z], facing, clip, phase: random() * 9, tint: coats[out.length % 5], size: .97 + random() * .06 });
    // on the broken towers, swinging and levering
    BROKEN[1].forEach((top, i) => { for (let k = 0; k < 4; k++) { const a = -.9 + k * .62; hand([-22, -8.3, 8.3, 22][i] + Math.sin(a) * 2.2, top - 1.55, 9 + Math.cos(a) * 1.9, a + (k % 2 ? 2.6 : .3), (['slash', 'crouch', 'thrust', 'argue'] as const)[(k + i) % 4]); } });
    for (const [from, to, top] of LIFTS) for (let lift = 0; lift < 4; lift++) for (let k = 0; k < 2; k++) hand(from + 1.6 + (to - from - 3) * ((k * .55 + lift * .23) % 1), 3.75 + lift * (top - 3.7) / 3, FACE + .9, k ? Math.PI : 1.4, (['slash', 'look', 'thrust', 'talk'] as const)[(lift + k) % 4]);
    // below: loading, carrying, sorting
    ([[-6.4, 27.8, 1.2, 'crouch'], [-4.9, 28.6, -1.4, 'present'], [6.6, 27.6, -1.2, 'crouch'], [9.4, 28.4, 2.4, 'slash'], [12.2, 27, .8, 'crouch'], [-12.2, 27.2, 2, 'slash'], [-14.4, 28.6, 1.1, 'crouch'], [4.7, 30.4, -1.9, 'urge'], [-10.6, 31, .3, 'talk'], [1.1, 23.5, .1, 'walk'], [-1.1, 26.4, 3.0, 'walk'], [14.6, 30.4, -.6, 'look']] as const).forEach(([x, z, f, clip]) => hand(x, .1, z, f, clip));
    // the builder with his plan, and people who came to watch
    out.push({ kind: 'colonial-man', position: [2.4, .1, 32.4], facing: 2.9, clip: 'present', tint: '#4d5a72', phase: 2 }, { kind: 'colonial-man-2', position: [3.9, .1, 32.9], facing: -2.6, clip: 'nod', tint: '#6b4a3c', phase: 4 }, { kind: 'colonial-woman', position: [-3.6, .1, 33.6], facing: 3, clip: 'look', tint: '#7a5f70', phase: 1 }, { kind: 'colonial-woman-2', position: [-4.8, .1, 34], facing: 2.8, clip: 'talk', tint: '#5f7466', phase: 3 });
    out.push({ kind: 'draught', position: [-1.6, .1, 30.6], facing: -Math.PI / 2, clip: 'idle', phase: 2 }, { kind: 'draught', position: [15.4, .1, 33.6], facing: -Math.PI / 2 + .3, clip: 'idle', phase: 6 });
    return out;
})();

export function Demolition() {
    const hoist = useRef<Group>(null), dust = useMemo(() => [[-8.3, 18, 14], [8.3, 14, 14], [0, 3, 24]] as const, []);
    useFrame(({ clock }) => {
        if (!hoist.current) return;
        const t = (clock.elapsedTime % 16) / 16;
        hoist.current.position.y = BROKEN[1][2] - 1.2 - (1 - Math.cos(t * Math.PI * 2)) * 3.4;
        hoist.current.rotation.y = Math.sin(clock.elapsedTime * .5) * .5;
    });
    return <>
        <Building build={buildRuin} courses={BASTILLE_STONE} />
        <Model build={scaffolds} roughness={.85} metalness={0} grain="none" />
        <group ref={hoist} position={[8.3, 12, 18.1]}><Model build={load} roughness={.9} metalness={0} grain="none" /></group>
        <Model build={dray} position={[2.9, 0, 30.6]} roughness={.85} metalness={0} grain="none" />
        <Model build={dray} position={[19.6, 0, 35]} rotation={[0, .3, 0]} roughness={.85} metalness={0} grain="none" />
        <Crowd members={HANDS} metre={1.72} />
        {dust.map(([x, y, z]) => <group key={x} position={[x, y, z]}><Particles count={26} area={9} height={6} color="#d8c9ac" size={.3} speed={.35} /></group>)}
    </>;
}
