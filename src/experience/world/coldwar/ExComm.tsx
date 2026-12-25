/* The advisers round the Cabinet Room table in October 1962, with what they have in front of them. */
import { Crowd, type Member } from '../../people/Crowd';
import { buildCarafe, buildFiles, buildPapers, buildShadeLamp, buildTelephone, buildTypewriter } from '../deskware';
import { Chairs, Table, type Place } from '../Furniture';
import { Many, type Spot } from '../helix/Many';
import { Particles } from '../parts';

/** Scene units to the metre, and the height of the table top. */
const M = 4.3, TOP = 3.34, SIDE = .78 * M;
const ARMY = '#5d6146', AIR = '#46536b', NAVY = '#2c3650';
const plain = { roughness: .8, metalness: .03, grain: 'none' } as const;

const ADVISERS: Member[] = [
    // the Joint Chiefs, with their backs to the fireplace end
    { kind: 'general', position: [-12, 0, 3.4], facing: Math.PI, tint: AIR, clip: 'sit', phase: 1 }, { kind: 'general', position: [-8, 0, 3.4], facing: Math.PI, tint: ARMY, clip: 'desk', phase: 3 },
    { kind: 'suit-man', position: [6, 0, 3.4], facing: Math.PI, tint: '#4c525b', clip: 'sit', phase: 5 }, { kind: 'suit-elder', position: [10, 0, 3.4], facing: Math.PI, tint: '#6a625a', clip: 'desk', phase: 2 },
    { kind: 'suit-broad', position: [-12, 0, -5.4], facing: 0, tint: '#5b5752', clip: 'desk', phase: 4 }, { kind: 'general', position: [-8, 0, -5.4], facing: 0, tint: NAVY, clip: 'sit', phase: 6 },
    { kind: 'suit-man', position: [-4, 0, -5.4], facing: 0, tint: '#3f4650', clip: 'desk', phase: 9 }, { kind: 'suit-elder', position: [6, 0, -5.4], facing: 0, tint: '#50555e', clip: 'sit', phase: 7 }, { kind: 'suit-man', position: [10, 0, -5.4], facing: 0, tint: '#6b6459', clip: 'desk', phase: 11 },
    // the photo analyst at his board, an aide with the map, one more by the door
    { kind: 'suit-man', position: [-18.4, 0, -9.6], facing: .9, tint: '#5a6472', clip: 'present', phase: 2 }, { kind: 'general', position: [18.8, 0, -9.4], facing: -.8, tint: ARMY, clip: 'think', phase: 8 },
    { kind: 'suit-man', position: [20.6, 0, 3.6], facing: -1.9, tint: '#42474d', clip: 'listen', phase: 12 },
    // the secretary who keeps the record
    { kind: 'tailored-woman', position: [-20.6, 0, -3.6], facing: 1.57, tint: '#7a5f66', clip: 'desk', phase: 5 },
];
const at = (x: number, z: number, turn = 0, y = TOP): Spot => ({ at: [x, y, z], turn, size: M });
const SHEETS: Spot[] = [at(-12, 1.6, Math.PI), at(-8, 1.6, Math.PI + .1), at(6, 1.6, Math.PI - .12), at(10, 1.5, Math.PI), at(-12, -3.6, .1), at(-8.2, -3.7), at(6.2, -3.7, -.08), at(10, -3.6, .06), at(-19.2, -2.2, 1.57, SIDE)];
const STACKS: Spot[] = [at(-9.9, 1.9, .3), at(3.6, 1.2, -.4), at(12.4, -1, 1.2), at(-10.2, -3.2, .1), at(-19.3, -6.2, 1.5, SIDE)];
const WATER: Spot[] = [at(-5.6, .5), at(4.4, -1.6, 1.4), at(8.2, .2, .5)];
const PHONES: Spot[] = [at(21.4, -1.2, -1.57, SIDE), at(21.4, 1.2, -1.57, SIDE)], LAMPS: Spot[] = [at(21.6, 3.2, 0, SIDE), at(-19.6, -.7, 0, SIDE)], MACHINE: Spot[] = [at(-18.8, -3.8, -1.57, SIDE)];
const SECRETARY: Place[] = [{ at: [-20.7, 0, -3.7], turn: 1.57 }];
const LEAVES = '#b9792f';

export function ExComm() {
    return <>
        <Crowd members={ADVISERS} metre={M * .97} />
        <Table at={[21.6, 0, .6]} turn={Math.PI / 2} long={8} deep={2.6} high={SIDE} legs="turned" wood="#5a3a28" scale={M} />
        <Table at={[-19, 0, -3.4]} turn={Math.PI / 2} long={7.6} deep={2.9} high={SIDE} legs="drawers" wood="#5a3a28" inset="#4d5f4b" scale={M} />
        <Chairs style="plain" cloth="#5c3b32" frame="#4a3022" scale={M} places={SECRETARY} />
        <Many build={buildPapers} spots={SHEETS} {...plain} /><Many build={buildFiles} spots={STACKS} {...plain} />
        <Many build={buildCarafe} spots={WATER} roughness={.16} metalness={.1} grain="none" /><Many build={buildTelephone} spots={PHONES} roughness={.3} metalness={.1} grain="none" />
        <Many build={buildTypewriter} spots={MACHINE} roughness={.45} metalness={.2} grain="none" /><Many build={buildShadeLamp} spots={LAMPS} {...plain} />
        {LAMPS.map(({ at: [x, y, z] }) => <pointLight key={x} position={[x, y + 2.1, z]} intensity={16} distance={16} color="#ffd9a0" />)}
        {/* an October wind takes the leaves off the Rose Garden */}
        <group position={[0, 0, -62]}><Particles count={130} area={62} height={26} color={LEAVES} size={.55} speed={1.1} snow /></group>
    </>;
}
