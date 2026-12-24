/* Soup for the night shift: the bench in the square where the hospital's people eat, and the table that stays when the city closes. */
import { useMemo } from 'react';
import { BoxGeometry, CylinderGeometry, LatheGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { Steam, Taker, Thing } from '../../walk/DeedScene';
import { useDone, useSettled } from '../../walk/deeds';
import type { Vec3 } from '../../types';
import { Model } from '../Model';

const M = 4.3, STEEL = '#9aa4a8';

/** A folding table and two long benches, with the paper cups of the last twenty hours. */
function buildBoard() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(2.1, .035, .72), '#e7e4da', [0, .745, 0]), piece(new BoxGeometry(2.1, .05, .04), STEEL, [0, .71, .34]), piece(new BoxGeometry(2.1, .05, .04), STEEL, [0, .71, -.34])];
    for (const x of [-.88, .88]) for (const s of [-1, 1]) out.push(piece(pipe(.016, .78, .016, 8), STEEL, [x, .37, s * .16], [s * .42, 0, 0]));
    for (const z of [-.78, .78]) {
        for (const d of [-.09, .09]) out.push(piece(new BoxGeometry(2, .035, .15), '#a9794a', [0, .445, z + d]));
        for (const x of [-.8, .8]) out.push(piece(new BoxGeometry(.05, .43, .3), '#5d666b', [x, .215, z]));
    }
    for (const [x, z, a] of [[-.8, .1, 0], [.36, -.2, 0], [.44, -.13, 1.5]]) out.push(piece(new CylinderGeometry(.036, .027, .1, 14), '#f4f1e8', [x, a ? .79 : .813, z], [a, .4, 0]));
    out.push(piece(new BoxGeometry(.24, .07, .15), '#4f9a8f', [-.3, .8, -.14], [0, .3, 0]));
    return join(out);
}

const SEATS: [number, number, number][] = [[-.62, .78, Math.PI], [.1, .78, Math.PI], [-.5, -.78, 0], [.32, -.78, 0]];
function buildBowls() {
    const out: BufferGeometry[] = [], shape = [[0, .01], [.045, 0], [.05, .012], [.088, .06], [.082, .06], [.04, .018]].map(([r, y]) => new Vector2(r, y));
    for (const [x, z] of SEATS) {
        const at: Vec3 = [x, .763, z * .3];
        out.push(piece(new LatheGeometry(shape, 22), '#f6f3ea', at), piece(new CylinderGeometry(.076, .076, .006, 20), '#c8662c', [at[0], at[1] + .046, at[2]]), piece(pipe(.005, .16, .005, 6), STEEL, [x + .06, .835, z * .3], [.5, 0, -.8]));
        out.push(piece(new BoxGeometry(.11, .05, .07), '#c98f4e', [x - .17, .79, z * .34], [0, x * 3, 0]));
    }
    return join(out);
}
/** Crates from the café kitchen with a cloth on them: the pot stands here until somebody carries it. */
function buildCrates() {
    const out: BufferGeometry[] = [];
    for (const [y, turn] of [[.19, .06], [.56, -.05]]) {
        for (const h of [-.12, 0, .12]) for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.66, .09, .02), '#a5763f', [0, y + h, s * .23], [0, turn, 0]), piece(new BoxGeometry(.02, .09, .46), '#946835', [s * .33, y + h, 0], [0, turn, 0]));
        for (const x of [-.31, .31]) for (const z of [-.21, .21]) out.push(piece(new BoxGeometry(.04, .36, .04), '#7c562b', [x, y, z], [0, turn, 0]));
    }
    out.push(piece(new BoxGeometry(.7, .012, .5), '#b5332a', [0, .75, 0]), piece(new BoxGeometry(.7, .16, .008), '#b5332a', [0, .67, .254]));
    for (let i = 0; i < 7; i++) out.push(piece(new BoxGeometry(.05, .165, .01), '#f0e8d6', [-.3 + i * .1, .668, .255]));
    out.push(piece(new TorusGeometry(.05, .012, 6, 14), '#c8a24a', [.26, .77, .12], [Math.PI / 2, 0, 0]));
    return join(out);
}

const WEARY: Member[] = [{ kind: 'nurse', position: [-.62, 0, .8], facing: Math.PI, clip: 'sit', phase: 1, tint: '#8fc7c2' }, { kind: 'doctor', position: [-.5, 0, -.8], facing: 0, clip: 'sit', phase: 4 }];
const EATING: Member[] = [
    { ...WEARY[0], clip: 'desk' }, { ...WEARY[1], clip: 'desk' },
    { kind: 'doctor-woman', position: [.1, 0, .8], facing: Math.PI, clip: 'desk', phase: 6 }, { kind: 'modern-man-2', position: [.32, 0, -.8], facing: 0, clip: 'desk', phase: 2.5, tint: '#d9843a' },
    { kind: 'modern-woman-5', position: [1.5, 0, -1.1], facing: -.9, clip: 'talk', phase: 3, tint: '#d9843a' }, { kind: 'suited', position: [2.1, 0, -.9], facing: -1.1, clip: 'listen', phase: 5 },
];

export function Canteen() {
    const done = useSettled('soup', 'soup-shared');
    return <>
        <group position={[3, 0, 9]} rotation-y={.2} scale={M}>
            <Model build={buildBoard} roughness={.6} metalness={.1} grain="none" />
            <Crowd members={done ? EATING : WEARY} />
            {done && <>
                <Model build={buildBowls} roughness={.4} metalness={0} grain="none" />
                <group position={[.78, .763, 0]}><Thing id="soup" /></group>
                {SEATS.map(([x, z]) => <Steam key={`${x}${z}`} at={[x, .83, z * .3]} wide={.09} high={.3} />)}
                <pointLight position={[.2, 2, .4]} color="#ffcf96" intensity={46} distance={16} decay={1.7} />
            </>}
        </group>
        <Taker deed="soup" flag="soup-shared" thing="soup" model="c-nurse" at={[9.7, 0, 8.1]} facing={-1.4} metre={M} before="wait" after="talk" />
        <Model build={buildCrates} position={[33.2, 0, 17.4]} rotation={[0, -.5, 0]} scale={M} roughness={.8} metalness={0} grain="none" />
    </>;
}

/** The city is shut, and Marco's kitchen cooks for the hospital: only for players who brought the first pot. */
export function KitchenAtTheDoor() {
    const line = useMemo<Member[]>(() => [{ kind: 'nurse', position: [1.3, 0, .9], facing: -2.2, clip: 'listen', phase: 2, tint: '#8fc7c2' }, { kind: 'doctor', position: [2, 0, 1.3], facing: -2.1, clip: 'wait', phase: 5 }], []);
    if (!useDone('soup-shared')) return null;
    return <group position={[8.8, 0, -32]} rotation-y={-.1} scale={M}>
        <Model build={buildCrates} roughness={.8} metalness={0} grain="none" /><Model build={buildCrates} position={[.78, 0, .05]} roughness={.8} metalness={0} grain="none" />
        <group position={[0, .76, 0]}><Thing id="soup" /></group><group position={[.76, .76, .04]} rotation-y={.8}><Thing id="soup" /></group>
        <Notable model="marco" at={[.4, 0, -.62]} facing={-.3} clip="present" watch={false} />
        <Crowd members={line} />
    </group>;
}
