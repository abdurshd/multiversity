/* Washington in April 1917: the avenue before the Capitol, and the House chamber on the evening Wilson asked for war. */
import { useMemo } from 'react';
import { BoxGeometry, CylinderGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece, type Triple } from '../../battle/machines';
import { Column } from '../../people/Column';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { useExperience } from '../../store';
import { Flag, flagTexture } from '../civilwar';
import { planks } from '../floors';
import { Chairs, type Place } from '../Furniture';
import { Model } from '../Model';
import { Room, type RoomLook } from '../Rooms';
import { Many, type Placed } from '../ww2/Many';
import { buildBlackTourer, buildGreenTourer, buildLandau } from './motors';

const M = 1.7;
const TOWNSFOLK = ['coat-man', 'victorian-woman', 'cap-man', 'victorian-man', 'victorian-woman-2', 'suit-hat', 'boy', 'victorian-woman-2', 'victorian-woman-3', 'cap-worker', 'girl', 'tailored-woman'];
const COATS = ['#4c4640', '#5c5148', '#3f4650', '#6a5546', '#565a4c', '#4a3f3f'];
const SPECTATORS: Member[] = Array.from({ length: 116 }, (_, i): Member => {
    const side = i % 2 ? 1 : -1, n = Math.floor(i / 2), row = n % 3;
    return { kind: TOWNSFOLK[(i * 7 + n) % 12], position: [side * (12.6 + row * 1.7 + (i * .37) % .6), .05, 44 - n * 1.72 + (i * .53) % .8], facing: -side * Math.PI / 2 + ((i * 3) % 5 - 2) * .16 + (side > 0 ? -.25 : .25), clip: (['wait', 'cheer', 'look', 'clap', 'talk', 'wait'] as const)[(i * 5 + row) % 6], phase: i * .71, tint: i % 7 === 3 ? '#cdbfa8' : COATS[(i * 5 + row) % 6] };
});
/** Reporters with notebooks, senators and a guard at the foot of the steps. */
const PRESS: Member[] = [
    ...Array.from({ length: 12 }, (_, i): Member => ({ kind: ['suit-hat', 'coat-man', 'victorian-man', 'cap-man'][i % 4], position: [-6.6 + i * 1.2, .05, -36.4 + (i % 3) * 1.1], facing: Math.PI + (5.5 - i) * .07, clip: (['listen', 'look', 'wait', 'talk2'] as const)[i % 4], phase: i * 1.1, tint: COATS[(i * 2) % 6] })),
    ...Array.from({ length: 8 }, (_, i): Member => ({ kind: ['victorian-gent', 'suit-elder'][i % 2], position: [(i < 4 ? -1 : 1) * (2.6 + (i % 4) * 1.3), .05, -46.4 - (i % 2) * 1.1], facing: (i < 4 ? 1 : -1) * .15, clip: 'wait', phase: i * 1.7, tint: ['#33343b', '#40393a'][i % 2] })),
    ...[-10, -8.4, 8.4, 10].map((x, i): Member => ({ kind: 'brodie', position: [x, .05, -44], facing: 0, clip: 'wait', phase: i, tint: '#8a8055' })),
];
const TOURERS: Placed[] = [{ at: [-9.4, .06, 26], turn: Math.PI, size: M }, { at: [9.4, .06, 6], turn: Math.PI, size: M }, { at: [-9.4, .06, -12], turn: Math.PI, size: M }, { at: [9.4, .06, -30], turn: Math.PI, size: M }];
const GREENS: Placed[] = [{ at: [9.4, .06, 34], turn: Math.PI, size: M }, { at: [2.2, .06, -29], turn: Math.PI - .3, size: M }];
const COACHES: Placed[] = [{ at: [-9.2, .06, 8], turn: Math.PI, size: M }, { at: [9.2, .06, 20], turn: Math.PI, size: M }];
const PAIRS: Member[] = COACHES.flatMap(({ at: [x, , z] }) => [-.5, .5].map((s, i): Member => ({ kind: i ? 'horse-dark' : 'horse', position: [x + s * M, .05, z - 3.1 * M], facing: Math.PI, clip: 'idle', phase: i + x })));

function Avenue() {
    return <>
        <Many build={buildBlackTourer} items={TOURERS} roughness={.45} metalness={.15} />
        <Many build={buildGreenTourer} items={GREENS} roughness={.45} metalness={.15} />
        <Many build={buildLandau} items={COACHES} roughness={.6} />
        <Crowd metre={M} members={PAIRS} />
        <Column kind="officer-1914" mount="horse-dark" from={[-2, 52]} to={[-2, -30]} files={3} ranks={7} gap={3.2} abreast={1.5} metre={M} tint="#8a8055" />
        <Crowd metre={M} members={SPECTATORS} />
        <Crowd metre={M} members={PRESS} />
        <Notable model="wilson" at={[0, .05, -43]} facing={.1} metre={1.85} clip="talk" />
        {[-26, -4, 22].flatMap(z => [-1, 1].map(side => <Flag key={`${side}${z}`} position={[side * 11.6, 0, z]} kind="us-1917" height={8} size={.8} />))}
    </>;
}

/** Units to the metre in the chamber. */
const H = 2.9;
const DESK: Triple = [0, 1.6, -9.6];
const CHAMBER: RoomLook = { wall: '#b9b196', ceiling: '#e9e2cc', trim: '#efe6cc', floor: planks('#5c4632', 9, 11), polish: .6, panels: 'full', dado: '#d9d0b6' };
const SEATS: Place[] = [0, 1, 2, 3, 4].flatMap(row => {
    const r = 9 + row * 2.9, n = 7 + row * 2;
    return Array.from({ length: n }, (_, i): Place => { const a = ((i + .5) / n - .5) * 2.2; return { at: [Math.sin(a) * r, .2, -11 + Math.cos(a) * r], turn: a + Math.PI }; }).filter(({ at: [x] }) => Math.abs(x) > 1.1);
});
const CONGRESS: Member[] = SEATS.map(({ at, turn = 0 }, i) => ({ kind: ['suit-elder', 'victorian-gent', 'suit-man', 'suit-elder'][(i * 5) % 4], position: at, facing: turn, clip: i % 9 === 4 ? 'clap' : 'sit', phase: i * .9, tint: ['#3c3d45', '#4a4440', '#35383f', '#55504a'][i % 4] }));
const CLERKS: Member[] = [
    { kind: 'suit-elder', position: [-1.9, 3.1, -14.4], facing: .1, clip: 'sit', tint: '#35343a' }, { kind: 'victorian-gent', position: [1.9, 3.1, -14.4], facing: -.1, clip: 'sit', phase: 2, tint: '#3d3a3a' },
    { kind: 'suit-man', position: [-6.6, .2, -8.8], facing: .5, clip: 'wait', tint: '#46423f' }, { kind: 'suit-man', position: [6.6, .2, -8.8], facing: -.5, clip: 'wait', phase: 3, tint: '#3d4049' },
    ...[-1, 1].flatMap(s => Array.from({ length: 11 }, (_, i): Member => ({ kind: ['victorian-woman', 'suit-man', 'victorian-gent', 'victorian-woman-2'][(i + (s > 0 ? 1 : 0)) % 4], position: [s * 17.8, 9.9, -13 + i * 2.1], facing: -s * Math.PI / 2 + s * .25, clip: i % 3 ? 'listen' : 'look', phase: i * 1.3, tint: ['#7d6a72', '#4a4642', '#3d4049', '#8c8474', '#5f6a60'][i % 5] }))),
];
const CHAIR: Place[] = [{ at: [-1.9, 3.1, -14.4], turn: 0 }, { at: [1.9, 3.1, -14.4], turn: 0 }];

/** The marble and mahogany rostrum in three steps, and the galleries along both walls. */
function buildRostrum() {
    const out: BufferGeometry[] = [], oak = '#5f3b26', deep = '#4a2d1d', gold = '#c49d4c', marble = '#d8d0bf';
    const box = (size: Triple, at: Triple, colour: string) => out.push(piece(new BoxGeometry(...size), colour, at));
    box([15, 1.4, 8.6], [0, .9, -12.6], marble); box([15.3, .16, 8.9], [0, 1.52, -12.6], '#ece5d6'); box([10, 1.5, 4.6], [0, 2.3, -14.8], oak); box([10.2, .14, 4.8], [0, 3.03, -14.8], '#6f4a30');
    for (const [w, y, z, h] of [[6.6, 1.6, -9, 2.7], [8.6, 3.1, -12.6, 2.4]] as const) {
        box([w, h, .3], [0, y + h / 2, z], oak); box([w + .3, .16, 1.1], [0, y + h, z - .2], '#7a5236'); box([w + .1, .3, .4], [0, y + .15, z], deep);
        for (let i = 0; i < 5; i++) { const x = (i - 2) * w / 5; box([w / 5 - .3, h - .9, .06], [x, y + h / 2 + .05, z + .16], '#74492e'); box([w / 5 - .7, h - 1.3, .05], [x, y + h / 2 + .05, z + .19], deep); }
        for (const s of [-1, 1]) { box([.3, h, 1.2], [s * w / 2, y + h / 2, z - .5], oak); out.push(piece(new CylinderGeometry(.14, .14, h - .3, 12), gold, [s * w / 2, y + h / 2, z + .2])); }
    }
    for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) box([2.2, .46 * (i + 1), .8], [s * 6.3, .2 + .23 * (i + 1), -6.3 - i * .8], marble);
        out.push(piece(new CylinderGeometry(.05, .16, 1.3, 10), gold, [s * 4, 6.2, -12.7]), piece(new SphereGeometry(.34, 16, 12), '#fff0cc', [s * 4, 7, -12.7]));
        // the gallery and its parapet on brackets
        box([4.6, .5, 42], [s * 17.8, 9.6, 4], '#d9cfb5'); box([.34, 2.2, 42], [s * 15.6, 10.6, 4], '#e8dfc8'); box([.6, .2, 42], [s * 15.6, 11.8, 4], oak); box([.42, .16, 42], [s * 15.6, 9.7, 4], gold);
        for (let i = 0; i < 9; i++) { box([.1, 1.2, 3], [s * 15.4, 10.7, -14 + i * 4.6], '#cfc4a6'); box([1.8, 1, .4], [s * 16.6, 8.9, -16 + i * 4.6], '#e8dfc8'); }
    }
    return join(out);
}

/** The joint session of 2 April 1917. */
function Chamber() {
    const stars = useMemo(() => flagTexture('us-1917'), []);
    return <group>
        <Room width={40} depth={34} height={18} look={CHAMBER} front={10} />
        <Model build={buildRostrum} roughness={.5} metalness={.05} grain="none" />
        <mesh position={[0, 10.8, -16.6]}><planeGeometry args={[12.4, 6.9]} /><meshStandardMaterial map={stars} roughness={.9} userData-grain="none" /></mesh>
        <Chairs style="leather" cloth="#5b3524" scale={H} places={SEATS} />
        <Chairs style="leather" cloth="#6d2a28" scale={H} places={CHAIR} />
        <Crowd metre={H} members={CONGRESS} />
        <Crowd metre={H} members={CLERKS} />
        <Notable model="wilson" at={DESK} facing={.1} metre={H} clip="talk" talking />
        <pointLight position={[0, 13, 2]} color="#ffeccb" intensity={420} distance={44} decay={2} />
        <pointLight position={[0, 11, -9]} color="#ffe6bd" intensity={170} distance={24} decay={2} />
        <pointLight position={[-10, 13, 14]} color="#ffeccb" intensity={170} distance={32} decay={2} />
    </group>;
}

/** Whether the film is inside the Capitol. Wilson speaks in the second line. */
const useJointSession = () => useExperience(s => s.beatId === 'america-enters' && s.narrationIndex === 1);

export function WashingtonGoesToWar() {
    const inside = useJointSession();
    return <><group visible={!inside}><Avenue /></group><group visible={inside}><Chamber /></group></>;
}
