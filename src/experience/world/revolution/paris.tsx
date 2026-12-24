import { RueDuPain } from '../places/RueDuPain';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { Vec3 } from '../../types';
import { Sea } from '../../look/Sea';
import { mulberry32 } from '../parts';
import { useExperience } from '../../store';
import { Arch, Batch, Beam, Block, People, Standard, Surface, Torch, Wall } from './scenery';
import { bourbon, crowd, gold, iron, oak, piece, slate, stone, tricolor, trim } from './sceneData';

export function Frontage({ village = false, plaza = false, distant = false }: {
    village?: boolean; plaza?: boolean; distant?: boolean;
}) {
    const buildings = useMemo(() => {
        const walls: ReturnType<typeof piece>[] = [];
        const roofs: typeof walls = [];
        const gables: typeof walls = [];
        const details: typeof walls = [];
        const glass: typeof walls = [];
        const rand = mulberry32(village ? 78 : 33);
        const palette = village ? ['#89735d', '#9d7959', '#aa9275', '#776c62'] : ['#b9a589', '#a99483', '#baa98b', '#a68e76', '#c5aa87'];
        const radius = village ? 11 : distant ? 88 : plaza ? 32 : 26;
        for (const side of [-1, 1]) {
            for (let i = 0; i < (village ? 9 : 16); i++) {
                const x = side * (radius + rand() * 2);
                const z = 48 - i * (village ? 10 : 11);
                const w = (village ? 8 : 10.6) - rand();
                const d = 7 + rand() * 3;
                const h = (village ? 5.8 : 10) + rand() * (village ? 2.6 : 6.4);
                const roof = village ? (i % 2 ? '#58434a' : '#694836') : (i % 3 ? slate : '#55534f');
                const front = x - side * d / 2;
                const turn = [0, -side * Math.PI / 2, 0] as Vec3;
                const add = (parts: typeof walls, y: number, u: number, width: number, height: number, color: string, offset = 0.11) =>
                    parts.push(piece([front - side * offset, y, z + u], [width, height, 0.2], color, turn));
                walls.push(piece([x, h / 2, z], [d, h, w], palette[i % palette.length]));
                const roofHeight = 2.6 + (i % 3) * 0.5;
                const roofPool = village || i % 3 === 1 ? gables : roofs;
                roofPool.push(piece([x, h + roofHeight / 2 - 0.02, z], [d * 1.1, roofHeight, w * 1.04], roof));
                if (i % 2 === 0) {
                    for (const u of [-w * 0.25, w * 0.25]) {
                        details.push(piece([front + side * 0.65, h + 0.54, z + u], [1.65, 1.3, 1.36], '#93816e'));
                        glass.push(piece([front - side * 0.11, h + 0.62, z + u], [0.12, 0.62, 0.66], '#42474c'));
                        gables.push(piece([front + side * 0.65, h + 1.34, z + u], [1.55, 0.55, 1.83], roof, [0, Math.PI / 2, 0]));
                    }
                }
                details.push(piece([x + side, h + 3.1, z - w * 0.27], [0.8, 3.2, 1.15], '#7c5745'));
                details.push(piece([x, h - 0.05, z], [d * 1.05, 0.42, w * 1.04], trim));
                add(details, 0.3, 0, w, 0.6, stone);
                add(details, 1.58, 0.3, 1.75, 3.2, '#68584b');
                add(glass, 1.45, 0.3, 1.19, 2.65, i % 2 ? '#443330' : '#334540', 0.27);
                for (let y = 3.95; y < h - 0.85; y += 2.65) {
                    for (const u of [-w * 0.31, 0, w * 0.31]) {
                        add(details, y, u, 1.22, 1.64, trim);
                        add(glass, y, u, 0.83, 1.22, village && i % 3 === 0 ? '#b37d44' : '#40474b', 0.24);
                        add(details, y - 0.74, u, 1.46, 0.16, '#a59275', 0.29);
                        if ((i + Math.round(u)) % 3 !== 1) {
                            add(details, y, u - 0.65, 0.37, 1.31, i % 2 ? '#566055' : '#624940', 0.22);
                            add(details, y, u + 0.65, 0.37, 1.31, i % 2 ? '#566055' : '#624940', 0.22);
                        }
                    }
                }
                if (i % 3 === 0) {
                    add(details, 2.92, -2.4, 3.05, 0.28, oak);
                    add(glass, 1.73, -2.5, 2.4, 1.62, '#383632');
                }
            }
        }
        return { walls, roofs, gables, details, glass };
    }, [village, plaza, distant]);
    return (
        <>
            <Batch pieces={buildings.walls} shadows />
            <Batch pieces={buildings.roofs} shape="roof" shadows />
            <Batch pieces={buildings.gables} shape="gable" shadows />
            <Batch pieces={buildings.details} />
            <Batch pieces={buildings.glass} />
        </>
    );
}

export function Roofscape({ radius = 43 }: { radius?: number }) {
    const blocks = useMemo(() => {
        const walls = [];
        const roofs = [];
        const rand = mulberry32(1167);
        for (const side of [-1, 1]) {
            for (let row = 0; row < 3; row++) {
                for (let col = 0; col < 10; col++) {
                    const x = side * (radius + row * 12.1 + rand() * 2.5);
                    const z = 49 - col * 16.9 + rand() * 3.4;
                    const h = 8.5 + rand() * 8.6;
                    const w = 8.8 + rand() * 1.9;
                    const d = 10 + rand() * 4.6;
                    walls.push(piece([x, h / 2, z], [w, h, d], ['#9e8f7e', '#a99b83', '#a58e76', '#b0a08b'][col % 4]));
                    walls.push(piece([x, h + 1.35, z - d * 0.27], [0.78, 3.56, 0.7], '#8d6954'));
                    roofs.push(piece([x, h + 1.6, z], [w * 1.05, 3.2, d * 1.04], ['#57545b', '#565d64', '#686160', '#594e4c'][col % 4]));
                }
            }
        }
        return { walls, roofs };
    }, [radius]);
    return <><Batch pieces={blocks.walls} /><Batch pieces={blocks.roofs} shape="gable" /></>;
}

export function ParisRoad({ wide = false }: { wide?: boolean }) {
    const width = wide ? 144 : 64;
    return (
        <>
            <Surface at={[0, 0.019, -36]} size={[wide ? 236 : 171, 178]} color="#a49886" style="dirt" repeat={[17, 17]} />
            <Surface at={[0, 0.046, -34]} size={[width, 186]} color="#ac9b89" style="cobbles" repeat={[wide ? 14 : 7, 17]} />
            <Surface at={[0, 0.061, -34]} size={[11, 184]} color="#978979" style="cobbles" repeat={[1, 17]} />
            <Batch pieces={[-1, 1].flatMap((side) => [
                piece([side * (width / 2 - 3), 0.1, -28], [5, 0.2, 168], '#a39584'),
                piece([side * (width / 2 - 5.65), 0.17, -28], [0.44, 0.3, 168], '#b7a78e'),
                piece([side * 6, 0.063, -34], [0.24, 0.03, 182], '#706257'),
            ])} />
        </>
    );
}

function BastilleTowers({ occupied }: { occupied: boolean }) {
    const groups = useMemo(() => {
        const rounds: ReturnType<typeof piece>[] = [];
        const blocks: typeof rounds = [];
        const rand = mulberry32(75);
        for (const z of [-9, 9]) {
            for (const [index, x] of [-22, -8.3, 8.3, 22].entries()) {
                const h = 23.4 + index % 2;
                const diameter = 8.9;
                rounds.push(piece([x, h / 2, z], [diameter, h, diameter], '#918271'));
                for (let j = 0; j < 14; j++) {
                    const shade = ['#857765', '#a2937e', '#968672', '#9d8d78'][Math.floor(rand() * 4)];
                    rounds.push(piece([x, j * 1.62 + 0.85, z], [diameter + 0.07, 1.5, diameter + 0.07], shade));
                }
                rounds.push(piece([x, h - 0.35, z], [10.1, 1.17, 10.1], stone));
                rounds.push(piece([x, 0.7, z], [10.35, 1.5, 10.35], '#655c50'));
                for (let i = 0; i < 12; i++) {
                    const a = i * Math.PI / 6;
                    blocks.push(piece([x + Math.cos(a) * 4.65, h + 0.63, z + Math.sin(a) * 4.65], [1.4, 1.23, 0.95], trim, [0, Math.PI / 2 - a, 0]));
                    blocks.push(piece([x + Math.cos(a) * 4.49, h - 1.21, z + Math.sin(a) * 4.49], [0.63, 0.85, 0.64], '#776a59', [0, Math.PI / 2 - a, 0]));
                }
                for (const y of [6.5, 12.6, 18.8]) {
                    blocks.push(piece([x, y, z + 4.49], [0.52, 1.62, 0.17], '#373331'));
                    blocks.push(piece([x, y - 0.87, z + 4.55], [0.84, 0.2, 0.31], '#b6a386'));
                }
            }
        }
        for (let i = 0; i < 15; i++) blocks.push(piece([-22 + i * 3.2, 20, 9], [1.75, 1.4, 1.05], stone));
        return { rounds, blocks };
    }, []);
    return (
        <>
            <Wall at={[0, 9.7, -9]} size={[46, 19.4, 1.9]} color="#bbb1a0" courses={[5, 2]} />
            <Wall at={[-11.6, 9.7, 9]} size={[17, 19.4, 2.4]} color="#b0a698" />
            <Wall at={[11.6, 9.7, 9]} size={[17, 19.4, 2.4]} color="#b0a698" />
            <Wall at={[0, 13.8, 9]} size={[8, 11.2, 2.4]} color="#b6ab97" />
            <Wall at={[-23, 9.7, 0]} size={[1.9, 19.4, 18]} color="#a09582" />
            <Wall at={[23, 9.7, 0]} size={[1.9, 19.4, 18]} color="#a09582" />
            <Batch shape="round" pieces={groups.rounds} shadows />
            <Batch pieces={groups.blocks} shadows />
            {occupied && <People people={[-22, -8.3, 8.3, 22].flatMap((x) =>
                [-1.8, 0, 1.8].map((offset) => ({ at: [x + offset, 23.8, 11.8], angle: 0, coat: '#e3d5b9', gesture: 'guard' }))
            )} />}
        </>
    );
}

function Bridge({ state }: { state: 'closed' | 'open' | 'battle' }) {
    const deck = useRef<Group>(null);
    const chains = useRef<Group>(null);
    const cut = useExperience((s) => s.flags.includes('bastille-chains-cut'));
    const ends: Vec3[] = [[-2.78, 7.4, 0.12], [2.78, 7.4, 0.12]];
    useFrame((_, dt) => {
        if (!deck.current || !chains.current) return;
        const lowered = state === 'open' || (state === 'battle' && cut);
        const angle = lowered ? 0 : -1.29;
        deck.current.rotation.x += (angle - deck.current.rotation.x) * (1 - Math.exp(-dt * 3.3));
        ends.forEach(([x, y, z], index) => {
            const link = chains.current?.children[index];
            if (!link || !deck.current) return;
            const endY = 0.48 - 9.8 * Math.sin(deck.current.rotation.x);
            const endZ = 9.8 * Math.cos(deck.current.rotation.x);
            link.position.set(x, y, z);
            link.rotation.x = Math.atan2(endZ - z, endY - y);
            link.scale.y = Math.hypot(endY - y, endZ - z);
        });
    });
    return (
        <>
            <group ref={deck} position={[0, 0.48, 0]} rotation={[state === 'open' ? 0 : -1.29, 0, 0]}>
                <Batch pieces={Array.from({ length: 14 }, (_, i) => piece([-2.8 + i * 0.43, 0, 4.95], [0.415, 0.42, 10.2], i % 3 ? '#715037' : '#846046'))} shadows />
                <Batch pieces={[1, 4.5, 8.7].flatMap((z) => [
                    piece([0, 0.26, z], [6.1, 0.13, 0.31], iron),
                    piece([0, -0.25, z], [6.1, 0.12, 0.22], iron),
                ])} />
            </group>
            <group ref={chains}>
                {ends.map(([x]) => <group key={x}><mesh position={[0, 0.5, 0]}><boxGeometry args={[0.12, 1, 0.12]} /><meshStandardMaterial color={iron} /></mesh></group>)}
            </group>
        </>
    );
}

function Bastille({ beat }: { beat: string }) {
    const surrendered = beat === 'bastille-falls';
    const defeat = beat === 'bastille-massacre';
    const battle = beat === 'bastille-battle';
    return (
        <group position={[0, 0, battle ? -98 : -57]}>
            <BastilleTowers occupied={!surrendered} />
            <group position={[0, 0, 10.47]}>
                <Arch radius={3.25} spring={4.65} width={0.84} depth={0.68} />
                <Batch pieces={[-3.61, 3.61].map((x) => piece([x, 2.33, 0], [0.8, 4.65, 0.66], trim))} />
                <Block at={[0, 3.52, -1.1]} size={[6.75, 7.4, 0.14]} color="#2c2727" />
                <Bridge state={surrendered ? 'open' : battle ? 'battle' : 'closed'} />
            </group>
            <Sea y={0.073} z={15} size={62} depth={11.7} color="#4c625c" calm />
            <Batch pieces={[
                piece([0, 0.27, 21.03], [62, 0.47, 0.68], '#746858'),
                piece([0, 0.19, 9.03], [62, 0.32, 0.52], '#625b50'),
                piece([-31, 0.26, 15], [0.68, 0.47, 12], '#746858'),
                piece([31, 0.26, 15], [0.68, 0.47, 12], '#746858'),
            ]} />
            <Standard at={[defeat ? -20 : -8.3, 24.8, 8]} height={8} colors={surrendered ? ['#eee9d7'] : bourbon} royal={!surrendered} />
            {surrendered && (
                <>
                    <People people={[-5, -3.2, 3.2, 5].map((x) => ({ at: [x, 0.1, 22.7], angle: x > 0 ? -0.4 : 0.4, coat: '#d7c9ad' }))} />
                    <Batch pieces={[-4, -3.3, 3.3, 4].map((x, i) => piece([x, 0.19, 24 + i % 2], [0.17, 0.16, 2.36], oak, [0, x * 0.05, 0]))} />
                </>
            )}
        </group>
    );
}

export function Wheel({ at, radius, color = oak }: { at: Vec3; radius: number; color?: string }) {
    return (
        <group position={at} scale={radius * 2.23}>
            <Batch shape="disk" pieces={[piece([0, 0, 0], [1, 1, 1], iron), piece([0, 0, 0.01], [0.88, 0.88, 1.12], color)]} />
            <Batch pieces={Array.from({ length: 6 }, (_, i) => piece([0, 0, 0.015], [0.034, 0.87, 0.048], color, [0, 0, i * Math.PI / 6]))} />
            <Batch shape="oval" pieces={[piece([0, 0, 0], [0.18, 0.18, 0.2], iron)]} />
        </group>
    );
}

export function Cart({ at, turn = 0, tipped = false }: { at: Vec3; turn?: number; tipped?: boolean }) {
    return (
        <group position={at} rotation={[tipped ? -0.21 : 0, turn, tipped ? 0.9 : 0]}>
            <Batch pieces={[
                piece([0, 1.1, 0], [2.3, 0.23, 3.35], oak),
                piece([-1.15, 1.56, 0], [0.16, 0.78, 3.4], '#97734f'),
                piece([1.15, 1.56, 0], [0.16, 0.78, 3.4], '#97734f'),
                piece([0, 1.55, -1.65], [2.3, 0.7, 0.18], '#856344'),
                ...[-0.82, 0.82].map((x) => piece([x, 0.91, 2.15], [0.17, 0.18, 4.4], oak, [0.12, 0, 0])),
            ]} shadows />
            {[-1.27, 1.27].map((x) => <group key={x} rotation={[0, Math.PI / 2, 0]}><Wheel at={[0.2, 1.03, x]} radius={1.02} /></group>)}
        </group>
    );
}

export function CannonProp({ at, turn = 0 }: { at: Vec3; turn?: number }) {
    return (
        <group position={at} rotation={[0, turn, 0]}>
            <Batch pieces={[
                piece([-0.4, 1, 0], [0.26, 1.05, 2], '#746045', [0.24, 0, 0]),
                piece([0.4, 1, 0], [0.26, 1.05, 2], '#746045', [0.24, 0, 0]),
                piece([0, 0.47, 1.25], [0.46, 0.3, 2.1], oak, [0.28, 0, 0]),
            ]} />
            <Batch shape="round" pieces={[
                piece([0, 1.51, -0.57], [0.65, 2.83, 0.65], '#3e4337', [1.77, 0, 0]),
                piece([0, 1.76, -1.92], [0.76, 0.19, 0.76], '#555847', [1.77, 0, 0]),
                piece([0, 1.77, -2.03], [0.43, 0.08, 0.43], iron, [1.77, 0, 0]),
            ]} />
            {[-0.78, 0.78].map((x) => <group key={x} rotation={[0, Math.PI / 2, 0]}><Wheel at={[0, 0.91, x]} radius={0.91} /></group>)}
        </group>
    );
}

function Barricade({ scattered = false }: { scattered?: boolean }) {
    return (
        <group position={[0, 0, -17]}>
            <Cart at={[-6.2, scattered ? 1.2 : 0, 0]} turn={1.4} tipped={scattered} />
            <Cart at={[6.5, 0, -0.2]} turn={-1.2} />
            <Batch pieces={[-10, -8.5, -3.8, 4.1, 9, 10.3].flatMap((x, i) => [
                piece([x, 0.65, i % 2 - 0.5], [1.2, 1.26, 1.17], i % 2 ? '#997252' : '#795c43'),
                piece([x, 0.71, i % 2 + 0.11], [1.58, 0.18, 0.08], '#ae8863', [0, 0, i % 2 ? 0.66 : -0.66]),
            ])} />
            <Batch shape="round" pieces={[-9.4, -4.1, 5.1, 9.6].flatMap((x, i) => [
                piece([x, 0.7, 1.3 - i % 2], [1, 1.4, 1], '#8b6746'),
                ...[0.32, 1.08].map((y) => piece([x, y, 1.3 - i % 2], [1.04, 0.15, 1.04], iron)),
            ])} />
            <CannonProp at={[0, 0.08, 2.15]} turn={-0.09} />
        </group>
    );
}

function Market() {
    return (
        <>
            <group position={[-12, 0, 5]}>
                <Batch pieces={[
                    piece([0, 1.25, 0], [5.6, 0.24, 1.7], oak),
                    piece([0, 0.58, 0], [5.2, 1.02, 1.5], '#8c613e'),
                    ...[-2.6, 2.6].flatMap((x) => [-1, 1].map((z) => piece([x, 1.94, z], [0.15, 3.74, 0.15], oak))),
                    ...Array.from({ length: 9 }, (_, i) => piece([-2.6 + i * 0.65, 3.75, 0], [0.66, 0.11, 2.7], i % 2 ? '#c5ad87' : '#963e34', [0.14, 0, 0])),
                ]} shadows />
                <Batch shape="oval" pieces={Array.from({ length: 16 }, (_, i) => piece([-2.2 + (i % 8) * 0.63, 1.49, -0.35 + Math.floor(i / 8) * 0.69], [0.58, 0.27, 0.42], i % 3 ? '#ba743e' : '#c88b4e', [0, i * 0.4, 0]))} />
                <People people={[
                    ...Array.from({ length: 8 }, (_, i) => ({ at: [-2.4 + i * 0.38, 0.08, 2.2 + i * 1.12] as Vec3, angle: Math.PI + i * 0.07, coat: ['#705c50', '#485854', '#826347', '#725160'][i % 4], hat: i % 3 ? 'bonnet' as const : 'cap' as const })),
                    { at: [-0.5, 0, -1.6], angle: 0, coat: '#9b7852', hat: 'bonnet' },
                ]} />
            </group>
            <group position={[12, 0, 4]}>
                <Batch pieces={[
                    piece([0, 0.83, 0], [3.4, 1.55, 1.5], oak),
                    piece([0, 1.64, 0], [3.55, 0.19, 1.7], '#a38363'),
                    ...tricolor.map((color, i) => piece([-0.8 + i * 0.8, 1.75, 0.19], [0.68, 0.08, 1.2], color, [0, i * 0.13, 0])),
                ]} />
                <Standard at={[1.5, 0, -0.6]} colors={tricolor} height={5.75} />
                <People people={crowd(0, 2.7, 7, 4, 5.4, 2.6, Math.PI)} />
            </group>
        </>
    );
}

export function BastilleDistrict({ beat }: { beat: string }) {
    const battle = beat === 'bastille-battle';
    const defeat = beat === 'bastille-massacre';
    const surrender = beat === 'bastille-falls';
    const retreat = useRef<Group>(null);
    const column = useRef<Group>(null);
    const movement = useRef(0);
    const people = useMemo(() => crowd(0, 1, 20, 187, 15, 12, 0.1), []);
    useFrame((_, dt) => {
        if (!retreat.current || !column.current) {
            movement.current = 0;
            return;
        }
        movement.current += Math.min(dt, 0.25);
        retreat.current.position.z = movement.current * 1.42;
        column.current.position.z = movement.current * 0.8;
    });
    return (
        <>
            <ParisRoad wide={battle} />
            <Frontage distant={battle} />
            <Roofscape radius={battle ? 103 : 40} />
            <Bastille beat={beat} />
            {!battle && <RueDuPain market={['intro','explore-paris'].includes(beat)}/>}
            {!battle && <Barricade scattered={defeat || surrender} />}
            {['intro', 'explore-paris'].includes(beat) && <Market />}
            {defeat ? (
                <>
                    <group ref={retreat}><People people={people} walking /></group>
                    <group ref={column}>
                        <People walking people={[-2, 1, 4].flatMap((z) => Array.from({ length: 10 }, (_, i) =>
                            ({ at: [-9 + i * 2, 0.08, z - 15] as Vec3, angle: 0, coat: '#8b362e', gesture: 'guard' as const }))
                        )} />
                    </group>
                    <Standard at={[-7.4, 0, -16]} colors={bourbon} royal height={7} />
                    <Torch at={[8, 0, -12]} />
                </>
            ) : !battle && (
                <People people={[
                    ...crowd(-6.4, surrender ? -31 : -6, 17, 77, 6, 10, Math.PI),
                    ...crowd(6.4, surrender ? -32 : -5, 18, 57, 7, 10, Math.PI),
                    ...crowd(0, surrender ? -26 : -16, 11, 52, 9, 2.9, Math.PI),
                ]} />
            )}
            {surrender && (
                <group position={[13, 0, -35]}>
                    <Batch pieces={Array.from({ length: 16 }, (_, i) => piece([(i % 4) * 1.05, 0.27 + Math.floor(i / 12) * 0.6, -Math.floor(i / 4) * 0.7], [1.0, 0.5, 0.62], i % 2 ? '#a09280' : '#bcaa93', [0, i * 0.09, i * 0.03]))} />
                    <CannonProp at={[6, 0, -4]} turn={-0.5} />
                    <Beam from={[0, 0.06, 0.3]} to={[4, 0.9, -2.2]} width={0.16} color={oak} />
                </group>
            )}
            {(battle || defeat) && <directionalLight position={[-32, 14, 12]} color={defeat ? '#dc8552' : '#d4d9e5'} intensity={defeat ? 0.85 : 0.45} />}
            <pointLight position={[0, 5, battle ? -82 : -40]} color={gold} intensity={55} distance={22} />
        </>
    );
}
