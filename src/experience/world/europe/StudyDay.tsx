/* A working morning in the President's study: 28 January 1933, with snow falling on the garden outside. */
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import { buildCarafe, buildFiles, buildPapers, buildShadeLamp, buildTelephone, buildTypewriter } from '../deskware';
import { Chairs, Table, type Place } from '../Furniture';
import { Many, type Spot } from '../helix/Many';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Particles } from '../parts';

const M = 4.4, DESK = 3.72, SIDE = .2 + .78 * M;
const plain = { roughness: .8, metalness: .03, grain: 'none' } as const;

const STAFF: Member[] = [
    // the state secretary with the day's papers, a clerk taking them down, an aide at the door
    { kind: 'suit-elder', position: [-8.6, .2, -7.6], facing: .8, tint: '#4a4642', clip: 'think', phase: 2 },
    { kind: 'suit-man', position: [14.6, .2, -11.6], facing: -.12, tint: '#57504a', clip: 'desk', phase: 4 },
    { kind: 'general', position: [-20, .2, 4.4], facing: 1.4, tint: '#62664f', clip: 'wait', phase: 6 },
];
const at = (x: number, z: number, turn = 0, y = DESK): Spot => ({ at: [x, y, z], turn, size: M });
const SHEETS: Spot[] = [at(-.2, -5.2), at(3.2, -3.2, .3), at(12.6, -9.2, .1, SIDE)], STACKS: Spot[] = [at(-4.9, -5.6, .2), at(-4.8, -3.4, -.3), at(17, -9, .3, SIDE)];
const PHONES: Spot[] = [at(2.6, -5.8, .3), at(-2.9, -5.9, -.2)], WATER: Spot[] = [at(5.4, -2.8, .6)], MACHINE: Spot[] = [at(14.6, -9.5, Math.PI, SIDE)], LAMP: Spot[] = [at(17.2, -10.2, 0, SIDE)];
const CLERK: Place[] = [{ at: [14.6, .2, -11.7] }];
const GARDEN: Planted[] = [[-26, -46, 22], [-13, -40, 19], [-4, -64, 24], [9, -48, 21], [21, -42, 20], [34, -58, 25], [-40, -60, 25], [2, -76, 26]].map(([x, z, tall]) => ({ at: [x, 0, z], tall, species: 'bare' }));
const STREET: House[] = [-3, -2, -1, 0, 1, 2, 3].map(i => ({ at: [i * 6.2, 0, -26], wide: 6.1, deep: 3, floors: 2 + Math.abs(i) % 2, wall: ['#b9ad94', '#a79f8f', '#c4b8a0'][(i + 3) % 3], roof: '#c9d0d4', seed: i + 12 }));

export function StudyDay() {
    return <>
        <Crowd members={STAFF} metre={M} />
        <Table at={[14.8, .2, -9.6]} long={7.4} deep={3.1} high={SIDE - .2} legs="turned" wood="#4f3424" scale={M} />
        <Chairs style="plain" cloth="#5a2a24" frame="#3a2418" scale={M} places={CLERK} />
        <Many build={buildPapers} spots={SHEETS} {...plain} /><Many build={buildFiles} spots={STACKS} {...plain} />
        <Many build={buildTelephone} spots={PHONES} roughness={.3} metalness={.1} grain="none" /><Many build={buildCarafe} spots={WATER} roughness={.16} metalness={.1} grain="none" />
        <Many build={buildTypewriter} spots={MACHINE} roughness={.45} metalness={.2} grain="none" /><Many build={buildShadeLamp} spots={LAMP} {...plain} />
        <pointLight position={[17.2, SIDE + 2.2, -9.9]} intensity={22} distance={18} color="#ffd59a" />
        <mesh position={[0, .12, -66]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[190, 100]} /><meshStandardMaterial color="#e3e9ee" roughness={.95} /></mesh>
        <Wood trees={GARDEN} shadow />
        <Houses list={STREET} metre={3.6} lit={.3} />
        <group position={[0, 0, -58]}><Particles count={620} area={78} height={32} color="#f4f7fa" size={.42} speed={.8} snow /></group>
    </>;
}
