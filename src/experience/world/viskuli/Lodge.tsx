/* Inside the lodge at Viskuli, 8 December 1991: a hearth, antlers, snow at the windows, one typist, two fax machines and a table with a white cloth. */
import { useMemo } from 'react';
import { Mood } from '../../look/Mood';
import { SNOWED } from '../../look/foliage';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { useSettled } from '../../walk/deeds';
import { buildCarafe, buildFiles, buildPapers, buildShadeLamp, buildTelephone, buildTypewriter } from '../deskware';
import { planks, rug } from '../floors';
import { Chairs, type Place } from '../Furniture';
import { gather } from '../gather';
import { buildDoors, buildFireplace } from '../joinery';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { Fire } from '../parts';
import { Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { FarWall, SnowOutside } from '../union1991/night';
import { buildAntlers, buildDesk, buildFax, buildLogs, buildSigning, buildSmallTable } from './kit';

const M = 1.75, SIZE = .97, HALF = Math.PI / 2, PI = Math.PI, W = 17, D = 12, H = 6;
const BAYS = [-5.7, -1.9, 1.9, 5.7], WINDOWS: Opening[] = BAYS.map(x => ({ at: x * M, y: 2.35 * M, w: 1.7 * M, h: 2.7 * M }));
const TREES: Planted[] = Array.from({ length: 26 }, (_, i) => ({ at: [-19 + i * 1.5 + Math.sin(i * 5) * .6, -.8, -13 - Math.abs(Math.sin(i * 2.7)) * 11], tall: 9 + i * 7 % 6, species: i % 6 === 4 ? 'bare' : 'spruce', leaf: SNOWED[i % 3] }));
const lamp = () => buildShadeLamp('#6d4a2c'), phone = () => buildTelephone('#7b2b25'), black = () => buildTelephone(), doors = () => buildDoors('#6a4429'), hearth = () => buildFireplace('#8c7a68');
/** Where things stand: the typist's desk, the machines, the round table with the draft, the hearth and the door. */
const DESK: Vec3 = [5.2, 0, -3.2], FAX: Vec3 = [.4, 0, -5.1], DRAFT: Vec3 = [-1.9, 0, .4], HEARTH: Vec3 = [-8.3, 0, -1.2];
const EASY: Place[] = [[-6.1, .7, -1.9], [-6.2, -3.1, -1.2], [-2.9, .9, 1.1], [-1.6, 1.6, PI], [-.8, -.1, -1.3], [DESK[0], DESK[2] - .75, 0]].map(([x, z, turn]) => ({ at: [x, 0, z], turn }));
const HEADS: { at: Vec3; turn: number; size: number }[] = [[-3.8, 3.35, -5.94, 0, .9], [0, 3.4, -5.94, 0, 1.15], [3.8, 3.35, -5.94, 0, .9], [8.45, 3, -3.6, -HALF, 1], [8.45, 3, -.4, -HALF, 1], [-8.45, 3, 2.4, HALF, 1], [-8.45, 3, -4.6, HALF, .9]].map(([x, y, z, turn, size]) => ({ at: [x, y, z], turn, size }));

const TYPIST: Member[] = [{ kind: 'suit-woman', position: [DESK[0], .02, DESK[2] - .72], facing: 0, clip: 'desk', tint: '#5c4a5e', phase: 1 }];
const WORKING: Member[] = [
    { kind: 'suit-man', position: [FAX[0] - .5, .02, FAX[2] + .85], facing: PI - .2, clip: 'present', tint: '#3b414a' }, { kind: 'modern-man-7', position: [FAX[0] + 1, .02, FAX[2] + .8], facing: PI + .3, clip: 'read', tint: '#4a4540', phase: 2 },
    { kind: 'suit-elder', position: [-2.9, .02, .85], facing: 1.1, clip: 'sit', tint: '#3a3f47', phase: 3 }, { kind: 'suit-broad', position: [-.8, .02, -.1], facing: -1.4, clip: 'sit', tint: '#4b443c', phase: 1 }, { kind: 'suit-man', position: [-2.1, .02, -.85], facing: .1, clip: 'argue', tint: '#565049', phase: 5 },
    { kind: 'cap-man', position: [-6.6, .02, -2.1], facing: -1.1, clip: 'warm', tint: '#4c5a40', phase: 2 }, { kind: 'suit-man', position: [2.6, .02, -4.5], facing: .7, clip: 'phone', tint: '#2f3640', phase: 4 }, { kind: 'winter-man-2', position: [-7.7, .02, 4.6], facing: 1.9, clip: 'wait', tint: '#3a434c', phase: 1 },
];
/** The six who sign, two for each republic; Yeltsin is the second from the left. */
const SIGNING: Member[] = ['suit-man', '', 'suit-elder', 'suit-broad', 'suit-man', 'suit-elder'].flatMap((kind, i): Member[] => kind ? [{ kind, position: [-2.9 + i * 1.16, .02, -3.02], facing: 0, clip: i % 2 ? 'read' : 'desk', tint: ['#3b414a', '', '#3a3f47', '#4b443c', '#2f3640', '#454049'][i], phase: i * 1.7 }] : []);
const BEHIND = gather([{ at: [0, -4.5], count: 11, wide: 9, deep: 1, facing: 0 }], 12, ['suit-man', 'suit-broad', 'suit-woman', 'modern-man-7', 'suit-elder'], ['#3b414a', '#4a4540', '#2f3640', '#565049']);
const PRESS = gather([{ at: [-4.4, .6], count: 5, wide: 2.6, deep: 1.6, facing: 2.6, clip: 'look' }, { at: [4.9, .4], count: 5, wide: 2.6, deep: 1.6, facing: -2.6, clip: 'look' }], 31, ['modern-man-7', 'modern-man-2', 'suit-woman', 'modern-man-6'], ['#4f6b7c', '#54604f', '#5c4a5e', '#6b5a48']);
const SIGNERS: Place[] = Array.from({ length: 6 }, (_, i) => ({ at: [-2.9 + i * 1.16, 0, -3.05], turn: 0 }));
const CALLING: Member[] = [{ kind: 'suit-elder', position: [5.2, .02, -2.1], facing: -.5, clip: 'phone', tint: '#3a3f47', phase: 2 }, { kind: 'suit-man', position: [3.9, .02, -3.2], facing: .8, clip: 'listen', tint: '#3b414a' }];
const ALONE: Member[] = [{ kind: 'suit-woman', position: [DESK[0] - 1.2, .02, DESK[2] + .6], facing: -.4, clip: 'folded', tint: '#5c4a5e', phase: 1 }, { kind: 'cap-man', position: [-5.6, .02, 1.6], facing: -2, clip: 'look', tint: '#4c5a40', phase: 2 }];

export function Lodge() {
    const { id, line } = useStage(), walking = id === 'viskuli-hall', signed = id === 'viskuli-signed', evening = id === 'copy-choice' || id === 'copy-fire', typing = useSettled('typewriter', 'carried-typewriter') || !walking;
    const look = useMemo<RoomLook>(() => ({ wall: '#d8bb8c', ceiling: '#d7c3a0', trim: '#6a4429', floor: planks('#a88660', 8, 9), boards: planks('#dcc096', 9, 9), polish: .4, panels: 'none', beams: '#5f3d25' }), []);
    return <>
        <Mood top={evening ? '#1c2a42' : '#8c9cad'} horizon={evening ? '#46566e' : '#d8dcdf'} sun="#f1e6d2" cover={.85} night={evening} />
        <Room width={W * M} depth={D * M} height={H * M} look={look} back={WINDOWS} /><FarWall z={19} width={W * M} height={H * M} wall="#d0ad78" wood="#6a4429" />
        {WINDOWS.map(({ at, y, w, h }) => <group key={at}><Sash at={[at, y, -D / 2 * M - .1]} w={w} h={h} cols={2} rows={3} frame="#efe6d2" /><Drapes at={[at, y - .3, -D / 2 * M + .24]} w={w} h={h + .5} cloth="#7f3d31" /></group>)}
        <Rug at={[-1.2 * M, .02, -.3 * M]} w={7.4 * M} d={4.6 * M} pattern={rug('#5d2a26', '#24362f', '#cdb078')} />
        {[-3.6, 3.6].map(x => <Chandelier key={x} at={[x * M, H * M - .3, -.6 * M]} scale={2} />)}
        {[-3.6, 3.6].map(x => <pointLight key={x} position={[x * M, 3.1 * M, .2 * M]} color="#ffd9a0" intensity={evening ? 74 : 92} distance={24} decay={2} />)}
        <group scale={M}>
            <group position={HEARTH} rotation-y={HALF}><Model build={hearth} scale={1.35} roughness={.8} metalness={0} grain="none" /><group position={[0, .12, .02]}><Fire scale={.42} /></group><Model build={buildAntlers} position={[0, 2.5, .04]} scale={1.7} roughness={.8} grain="none" /><Model build={buildLogs} position={[1.9, 0, .4]} roughness={.95} grain="none" /></group>
            <pointLight position={[-7.2, .9, -1.2]} color="#ff9a4a" intensity={evening ? 34 : 18} distance={10} decay={1.8} />
            {HEADS.map(({ at, turn, size }) => <Model key={at.join()} build={buildAntlers} position={at} rotation={[0, turn, 0]} scale={size} roughness={.8} grain="none" />)}
            <Model build={doors} position={[W / 2 - .02, 0, 3.4]} rotation={[0, -HALF, 0]} scale={1.1} roughness={.5} grain="none" />
            <Wood trees={TREES} shadow={false} /><mesh position={[0, -.8, -30]} rotation-x={-HALF}><planeGeometry args={[120, 46]} /><meshStandardMaterial color="#dfe7ee" roughness={.95} /></mesh>
            <Chairs style="leather" cloth="#5c3d2c" frame="#4a2f1e" scale={1} places={signed ? SIGNERS : EASY} />
            <Model build={buildDesk} position={DESK} roughness={.55} grain="none" /><Model build={lamp} position={[DESK[0] + .62, .775, DESK[2] - .1]} roughness={.5} grain="none" /><Model build={buildPapers} position={[DESK[0] - .55, .775, DESK[2]]} roughness={.9} grain="none" />
            {typing && <Model build={buildTypewriter} position={[DESK[0], .775, DESK[2]]} rotation={[0, PI, 0]} scale={1.15} roughness={.5} metalness={.2} grain="none" />}<pointLight position={[DESK[0] + .5, 1.5, DESK[2] + .3]} color="#ffdc9e" intensity={9} distance={6} decay={2} />
            {!signed && <><Model build={buildDesk} position={FAX} scale={[1.15, 1, .85]} roughness={.55} grain="none" /><Model build={buildFax} position={[FAX[0] - .45, .775, FAX[2]]} roughness={.5} grain="none" /><Model build={buildFax} position={[FAX[0] + .5, .775, FAX[2]]} roughness={.5} grain="none" /></>}
            {!signed && <Model build={buildSmallTable} position={DRAFT} roughness={.6} grain="none" />}
            <Model build={buildDesk} position={[7.6, 0, -.6]} rotation={[0, -HALF, 0]} roughness={.55} grain="none" /><Model build={black} position={[7.6, .775, -.9]} rotation={[0, -HALF, 0]} roughness={.35} grain="none" /><Model build={phone} position={[7.6, .775, -.3]} rotation={[0, -HALF, 0]} roughness={.35} grain="none" /><Model build={buildPapers} position={[7.45, .775, .12]} rotation={[0, -HALF, 0]} roughness={.9} grain="none" /><Model build={buildCarafe} position={[7.8, .775, -1.3]} roughness={.2} grain="none" /><Model build={buildFiles} position={[3.4, 0, -5.4]} roughness={.8} grain="none" />
            {!signed && !evening && <><Crowd metre={SIZE} members={TYPIST} /><Crowd metre={SIZE} members={WORKING} /></>}
            {signed && <><Model build={buildSigning} position={[0, 0, -2.3]} roughness={.75} grain="none" /><Crowd metre={SIZE} members={SIGNING} /><Notable model="yeltsin" at={[-1.74, .02, -3.02]} facing={0} metre={SIZE} clip="desk" /><Crowd metre={SIZE} members={BEHIND} />{line < 2 ? <Crowd metre={SIZE} members={PRESS} /> : <Crowd metre={SIZE} members={CALLING} />}</>}
            {evening && <Crowd metre={SIZE} members={ALONE} />}
            <SnowOutside z={-6.4} wide={26} />
        </group>
    </>;
}
