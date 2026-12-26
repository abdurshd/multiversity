/* Panmunjom on 27 July 1953: the hall and its guards outside, the two signing tables within. */
import { useEffect, useMemo } from 'react';
import { DoubleSide, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { Crowd, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { Building } from '../Building';
import { Flag } from '../civilwar';
import { buildArmyTruck, buildSaloon } from '../coldwar/machines';
import { buildCarafe, buildFiles, buildNewsreel, buildPapers } from '../deskware';
import { Chairs, type Place } from '../Furniture';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { buildJeep } from '../vehicles';
import { Grove, MountainChain, Ribbon } from './scenery';
import { ROOM, buildBlueHut, buildClothTable, buildCopies, buildRope, buildTruceHall, buildTrucePanes, buildTruceRoom } from './signing';

/** Scene units to the metre. */
const M = 2.6;
const UN = '#7d7f5c', NORTH = '#a59263', CHINA = '#8d9169';
const plain = { roughness: .85, metalness: .02, grain: 'none' } as const;

// ─── Outside ───────────────────────────────────────────────────────────────
const HILLS: [number, number, number, number, number][] = [[-150, -190, 110, 70, 46], [20, -240, 150, 80, 58], [170, -200, 120, 74, 50], [-60, -330, 200, 80, 92], [150, -350, 190, 90, 84]];
const WOODS: [number, number, number, number][] = [[-30, -72, 70, 16], [40, -76, 80, 18], [-86, -30, 26, 70], [88, -30, 26, 70]];
const HUTS: Vec3[] = [[-31, 0, -24], [31, 0, -24], [-51, 0, -26], [51, 0, -26]];
const ropeRun = buildRope(9), REELS: Spot[] = ([[-10.6, 4, .9], [-11, -5, .6], [11, 1, -.9], [10.8, 9, -1.6]] as const).map(([x, z, turn]) => ({ at: [x, .05, z], turn: Math.PI - turn, size: M }));
const JEEPS: Spot[] = [{ at: [-27, .05, 8], turn: .5, size: M }, { at: [-35, .05, 5], turn: .42, size: M }], unTruck = () => buildArmyTruck(), pobeda = () => buildSaloon('#2d3a33');

/** Two files of guards with the path between them, each looking at the other side. */
const GUARDS: Member[] = [
    ...Array.from({ length: 7 }, (_, i): Member => ({ kind: 'm1', position: [-5, .05, -10 + i * 3.6], facing: Math.PI / 2, tint: UN, clip: 'idle', phase: i * .37 })),
    ...Array.from({ length: 7 }, (_, i): Member => ({ kind: 'east-officer', position: [5, .05, -10 + i * 3.6], facing: -Math.PI / 2, tint: NORTH, clip: 'idle', phase: i * .31 + 2 })),
    ...HUTS.flatMap(([x, , z]): Member[] => [-1, 1].map(s => ({ kind: x < 0 ? 'm1' : 'east-officer', position: [x + s * 3.4, .05, z + 19.4], facing: 0, tint: x < 0 ? UN : NORTH, clip: 'idle', phase: x + s * 2 + 60 }))),
];
const PRESS_KINDS = ['suit-hat', 'suit-man', 'coat-man', 'suit-broad', 'suit-hat', 'cap-man', 'tailored-woman', 'officer'], SUITS = ['#8c8272', '#5c646c', '#b8ab90', '#6e6350', '#9aa0a0', '#c9bda2'];
const PRESS: Member[] = Array.from({ length: 34 }, (_, i): Member => {
    const s = i % 2 ? 1 : -1, row = Math.floor(i / 2) % 3, z = -7 + Math.floor(i / 6) * 4.4 + (i * 7 % 5) * .5;
    return { kind: PRESS_KINDS[i * 5 % 8], position: [s * (9.6 + row * 2.3 + (i * 3 % 4) * .3), .05, z], facing: s * -Math.PI / 2 + Math.PI * .22 * s + (i * 7 % 5 - 2) * .12, size: .95 + (i * 3 % 5) * .025, clip: (['look', 'wait', 'talk', 'listen', 'idle', 'look'] as const)[i * 5 % 6], phase: i * 1.3, tint: SUITS[i * 5 % 6] };
}).filter(p => !REELS.some(({ at }) => Math.hypot(at[0] - p.position[0], at[2] - p.position[2]) < 1.6));
/** Officers of the two delegations, talking in the porch and by the cars. */
const STAFF: Member[] = [
    { kind: 'officer', position: [-3, .8, -12.4], facing: .9, tint: UN, clip: 'talk', phase: 1 }, { kind: 'officer', position: [-1.2, .8, -13], facing: -.9, tint: UN, clip: 'nod', phase: 4 },
    { kind: 'east-officer', position: [3.2, .8, -12.6], facing: -.5, tint: NORTH, clip: 'listen', phase: 2 },
    { kind: 'm1', position: [-23, .05, 12], facing: 1.9, tint: UN, clip: 'wait', phase: 3 }, { kind: 'officer', position: [-22, .05, 6], facing: 1.2, tint: UN, clip: 'talk2', phase: 5 }, { kind: 'officer', position: [-19.8, .05, 6.6], facing: -1.7, tint: '#6f7a86', clip: 'listen', phase: 7 },
    { kind: 'east-officer', position: [24, .05, 8], facing: -1.2, tint: CHINA, clip: 'look', phase: 6 }, { kind: 'east-officer', position: [22, .05, 9.4], facing: 1.9, tint: CHINA, clip: 'talk', phase: 8 },
];

function Outside() {
    return <>
        <MountainChain centers={HILLS} />
        <Grove count={90} seed={51} strips={WOODS} />
        <Ribbon points={PATH} width={9.4} color="#c2b18c" /><Ribbon points={LANE} width={13} color="#a99b78" />
        <Building build={buildTruceHall} at={[0, 0, -27]} clean lit={.5} />
        {HUTS.map(at => <Building key={at[0]} build={buildBlueHut} at={at} clean lit={.2} />)}
        <Flag position={[-14, 0, -11]} kind="un" height={17} size={1.9} />
        {[-1, 1].map(s => <Model key={s} build={ropeRun} position={[s * 7.8, .05, 1]} scale={M} {...plain} />)}
        <Many build={buildNewsreel} spots={REELS} roughness={.5} metalness={.3} grain="none" />
        <Many build={buildJeep} spots={JEEPS} roughness={.68} metalness={.15} />
        <Model build={unTruck} position={[-47, .05, 10]} rotation={[0, .55, 0]} scale={M} roughness={.75} />
        <Model build={pobeda} position={[31, .05, 7]} rotation={[0, -.6, 0]} scale={M} roughness={.35} metalness={.35} />
        <Crowd members={GUARDS} metre={M} /><Crowd members={PRESS} metre={M} /><Crowd members={STAFF} metre={M} />
    </>;
}
const PATH: Vec3[] = [[0, .1, -14], [0, .1, 6], [0, .1, 30], [2, .1, 60]], LANE: Vec3[] = [[-100, .07, 17], [-30, .07, 14], [30, .07, 14], [100, .07, 18]];

// ─── Inside ────────────────────────────────────────────────────────────────
const deskGreen = buildClothTable(2.3, 1.1, '#3f6b4c', '#35593f'), deskMiddle = buildClothTable(3, 1, '#3f6b4c', '#35593f');
const SIGNERS = [-6.6, 6.6], AT = -17.4;
const SEATS: Place[] = [
    ...SIGNERS.map((x): Place => ({ at: [x, 0, AT - 2.1] })),
    ...[-1, 1].flatMap(s => [0, 1, 2].flatMap(r => [0, 1, 2, 3, 4].map((k): Place => ({ at: [s * (5.6 + k * 2.4), 0, -9.4 + r * 3.1], turn: Math.PI - s * .16 })))),
];
const PLACED: Member[] = [
    { kind: 'general', position: [-6.6, 0, AT - 2.1], facing: 0, tint: UN, clip: 'desk', phase: 1 }, { kind: 'east-general', position: [6.6, 0, AT - 2.1], facing: 0, tint: NORTH, clip: 'desk', phase: 4 },
    // aides who carry the copies from one side to the other
    { kind: 'general', position: [-9.4, 0, AT - 1.2], facing: 1.2, tint: UN, clip: 'look', phase: 2 }, { kind: 'general', position: [-3.6, 0, AT - 2.6], facing: -.9, tint: '#6f7a86', clip: 'nod', phase: 3 },
    { kind: 'east-general', position: [9.5, 0, AT - 1.2], facing: -1.2, tint: CHINA, clip: 'look', phase: 5 }, { kind: 'east-general', position: [3.7, 0, AT - 2.7], facing: .9, tint: NORTH, clip: 'listen', phase: 7 },
    // photographers and interpreters along the walls
    ...[-1, 1].flatMap(s => [0, 1, 2, 3].map((i): Member => ({ kind: PRESS_KINDS[(i * 3 + (s > 0 ? 1 : 0)) % 7], position: [s * (17.2 + i % 2 * 1.5), 0, -19.6 + i * 2.9], facing: s * -1.2, tint: SUITS[(i + (s > 0 ? 3 : 0)) % 6], clip: i % 2 ? 'look' : 'wait', phase: i * 2 + s }))),
    ...SEATS.slice(2).map(({ at, turn }, i): Member => ({ kind: at[0] > 0 ? 'east-general' : i % 5 === 3 ? 'suit-man' : 'general', position: at, facing: turn, tint: at[0] < 0 ? [UN, '#6f7a86', '#87815f'][i % 3] : [NORTH, CHINA][i % 2], clip: 'sit', phase: i * 1.7 })),
];
const SHEETS: Spot[] = SIGNERS.map(x => ({ at: [x, .772 * M, AT + .1], turn: Math.PI, size: M })), BUNDLES: Spot[] = [{ at: [-8.7, .772 * M, AT - .3], turn: .3, size: M }, { at: [8.8, .772 * M, AT - .2], turn: -.2, size: M }], WATER: Spot[] = [{ at: [-4.6, .772 * M, AT], size: M }, { at: [4.7, .772 * M, AT], size: M }];
const RAISED = .9;
const LAMPS: Vec3[] = [[-7, 9.2, -12], [7, 9.2, -12], [-7, 9.2, -1], [7, 9.2, -1]];

function Inside() {
    const [room, panes, wood, day] = useMemo(() => {
        const wood = new MeshStandardMaterial({ vertexColors: true, roughness: .82, side: DoubleSide }), day = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
        wood.userData.grain = 'none'; day.color.setScalar(1.25);
        return [buildTruceRoom(), buildTrucePanes(), wood, day] as const;
    }, []);
    useEffect(() => () => { room.dispose(); panes.dispose(); wood.dispose(); day.dispose(); }, [room, panes, wood, day]);
    // the floor stands on blocks, clear of the grass
    return <group position={[0, RAISED, 0]}>
        <mesh position={[0, -.35, -6]}><boxGeometry args={[ROOM.wide * M, .4, 40]} /><meshStandardMaterial color="#4a3825" roughness={1} /></mesh>
        <group scale={M}><mesh geometry={room} material={wood} receiveShadow /><mesh geometry={panes} material={day} /></group>
        {SIGNERS.map(x => <Model key={x} build={deskGreen} position={[x, 0, AT]} scale={M} {...plain} />)}
        <Model build={deskMiddle} position={[0, 0, AT - 2.4]} scale={M} {...plain} /><Model build={buildCopies} position={[0, 0, AT - 2.4]} scale={M} {...plain} />
        <Many build={buildPapers} spots={SHEETS} {...plain} /><Many build={buildFiles} spots={BUNDLES} {...plain} /><Many build={buildCarafe} spots={WATER} roughness={.18} metalness={.1} grain="none" />
        <Chairs style="plain" cloth="#6a5a40" frame="#6f5034" scale={M} places={SEATS} />
        <Crowd members={PLACED} metre={M} />
        <Flag position={[-12.6, 0, ROOM.back * M + 1.4]} kind="un" height={8} size={1} />
        {LAMPS.map(at => <group key={at.join()} position={at}>
            <mesh><coneGeometry args={[.9, .55, 24, 1, true]} /><meshStandardMaterial color="#3f5a4a" side={DoubleSide} roughness={.4} /></mesh>
            <mesh position-y={-.18}><sphereGeometry args={[.27, 14, 10]} /><meshBasicMaterial color="#ffe9bd" /></mesh>
            <mesh position-y={1.3}><cylinderGeometry args={[.03, .03, 2.2, 6]} /><meshStandardMaterial color="#26241f" /></mesh>
        </group>)}
        <pointLight position={[0, 7.4, -6.5]} intensity={70} distance={40} color="#ffe6bd" />
        <directionalLight position={[-14, 12, -30]} intensity={1.1} color="#e6f1f8" />
        <hemisphereLight args={['#f3ecd8', '#7c6445', .9]} />
    </group>;
}

/** `signing`: the camera goes in with the second line, so the hall is filled before it does. */
export function Truce({ interior, signing }: { interior: boolean; signing: boolean }) {
    return <>
        {!interior && <Outside />}
        {signing && <group visible={interior}><Inside /></group>}
    </>;
}
