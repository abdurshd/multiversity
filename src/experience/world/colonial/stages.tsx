import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera, type Group } from 'three';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { beam, box, piece, Scenery, type Piece } from './geometry';
import { Actor, Formation } from './people';
import { Standard } from './field';
import { Chairs, Table, type Place } from '../Furniture';
import { Model } from '../Model';
import { buildUrn } from '../joinery';

type Chamber = 'assembly' | 'convention' | 'george' | 'talks' | 'dominion' | 'versailles';

const ivory = '#e5d6b5';
const walnut = '#503528';
const gold = '#c9a064';
const paper = '#e6d4a9';

const METRE = 2.84;
/** The furniture of a room is collected next to its scenery. */
interface Room { pieces: Piece[]; seats: Place[]; tables: { at: Vec3; long: number; deep: number }[] }

function documents(x: number, z: number, y = 2.24) {
    return [
        box([x, y, z], [1.19, 0.038, 0.9], paper, [0, 0.18, 0]),
        ...Array.from({ length: 5 }, (_, i) => box([x - 0.08, y + 0.025, z - 0.25 + i * 0.087], [0.68 - i * 0.032, 0.01, 0.019], '#957e65', [0, 0.18, 0])),
        piece('post', [x + 0.33, y + 0.03, z + 0.25], [0.16, 0.045, 0.16], '#9e4038'),
        piece('post', [x + 1, y + 0.15, z - 0.25], [0.28, 0.24, 0.28], '#2f3539'),
        beam([x + 1, y + 0.22, z - 0.25], [x + 1.26, y + 0.91, z - 0.19], 0.055, ivory),
    ];
}

function Candles({ at }: { at: Vec3 }) {
    const flame = useRef<Group>(null);
    useFrame(({ clock }) => {
        if (flame.current) flame.current.scale.y = 1 + Math.sin(clock.elapsedTime * 11 + at[0]) * 0.13;
    });
    return (
        <group position={at}>
            <Scenery pieces={[-0.46, 0, 0.46].flatMap((x, i) => [
                piece('post', [x, 0.13, 0], [0.3, 0.22, 0.3], gold),
                piece('post', [x, 0.35 + i * 0.04, 0], [0.14, 0.4 + i * 0.08, 0.14], ivory),
            ])} />
            <group ref={flame}>
                {[-0.46, 0, 0.46].map((x, i) => (
                    <mesh key={x} position={[x, 0.64 + i * 0.08, 0]} scale={[1, 1.7, 1]}>
                        <sphereGeometry args={[0.063, 8, 6]} />
                        <meshBasicMaterial color="#ffca7b" toneMapped={false} />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

function chamberDecor(kind: Chamber): Room {
    const seats: Place[] = [], tables: Room['tables'] = [];
    const desk = (at: Vec3, long: number, deep: number) => { tables.push({ at, long, deep }); };
    const seat = (at: Vec3, turn = 0) => { seats.push({ at, turn }); };
    const civic = kind === 'assembly' || kind === 'convention';
    const french = kind === 'versailles';
    const wall = civic ? '#a7a68a' : french ? '#556c68' : '#744b46';
    const panels = civic ? '#617368' : french ? '#36514e' : '#532e33';
    const trim = civic ? ivory : gold;
    const wood = mulberry32(18);
    const pieces: Piece[] = [
        box([0, -0.12, 1], [34, 0.23, 31], walnut),
        box([0, 11.83, -3.4], [34, 0.34, 17.55], civic ? '#d1c8a9' : '#c3af87'),
        ...[-12, -6, 0, 6, 12].map(x => box([x, 11.57, -3.5], [0.4, 0.31, 17.2], trim)),
        ...(french ? [
            box([0, 1.24, -12.02], [34, 2.48, 0.6], wall),
            box([0, 10.45, -12.02], [34, 2.30, 0.6], wall),
        ] : [box([0, 5.8, -12.02], [34, 11.6, 0.6], wall)]),
        box([0, 1.44, -11.65], [34, 2.88, 0.19], panels),
        box([0, 2.99, -11.48], [34, 0.27, 0.26], trim),
        box([0, 10.95, -11.47], [34, 0.36, 0.43], trim),
        box([0, 11.5, -11.2], [34, 0.41, 0.8], ivory),
        ...Array.from({ length: 33 }, (_, i) => {
            const tints = ['#73513d', '#85614a', '#927156', '#77553e', '#9a7455'];
            return box([i - 16, 0.01, 1], [0.97, 0.055, 30], tints[Math.floor(wood() * tints.length)]);
        }),
        ...[-17, 17].flatMap(x => [
            box([x, 5.8, -6], [0.52, 11.65, 12], wall),
            box([x * 0.98, 1.38, -6], [0.19, 2.76, 12], panels),
            box([x * 0.976, 2.99, -6], [0.31, 0.26, 12], trim),
        ]),
        ...[-14.2, -7.15, 0, 7.15, 14.2].flatMap(x => [
            ...(!french ? [box([x, 6.69, -11.6], [3.59, 6.7, 0.26], trim)] : []),
            ...(french ? [
                box([x - 1.65, 6.69, -11.42], [0.18, 6.4, 0.18], trim),
                box([x + 1.65, 6.69, -11.42], [0.18, 6.4, 0.18], trim),
            ] : [
                box([x, 6.69, -11.44], [3.27, 6.22, 0.19], civic ? '#849e9d' : '#385052'),
                box([x, 5.29, -11.29], [3.19, 3.15, 0.09], civic ? '#b5bc9d' : '#7d9e9a'),
            ]),
            box([x, 7.66, -11.23], [3.22, 0.18, 0.14], trim),
            box([x, 5.65, -11.23], [3.22, 0.14, 0.14], trim),
            ...[-1.04, 0, 1.04].map(dx => box([x + dx, 6.7, -11.23], [0.095, 6.28, 0.13], trim)),
            box([x, 3.39, -11.09], [3.9, 0.23, 0.6], trim),
            ...[-1.76, 1.76].flatMap(dx => [
                box([x + dx, 7.23, -10.97], [0.47, 5.83, 0.63], civic ? '#656c58' : french ? '#294643' : '#813b42', [0, 0, dx * 0.07]),
                box([x + dx, 7.11, -10.56], [0.52, 0.11, 0.17], trim),
            ]),
        ]),
    ];

    if (civic) {
        const convention = kind === 'convention';
        pieces.push(
            box([0, 0.095, -0.5], [11, 0.07, 17], '#46574b'),
            box([0, 0.136, -0.5], [9.9, 0.018, 15.8], convention ? '#59695a' : '#6c6253'),
            ...documents(-0.5, 0.86, 2.34),
            ...[-1, 1].flatMap(s => [...documents(s * 8.8, -3.3), ...documents(s * 8.8, -7.25)]),
        );
        desk([0, 0.1, 0.85], convention ? 7.3 : 5.9, 2.62);
        seat([0, 0.12, -3.78]);
        for (const s of [-1, 1]) {
            desk([s * 8.9, 0, -3.3], 5.3, 2.5);
            desk([s * 8.9, 0, -7.25], 5.3, 2.2);
            for (const x of [-1.32, 1.32]) { seat([s * 8.9 + x, 0, -4.85]); seat([s * 8.9 + x, 0, -8.68]); }
        }
        if (convention) pieces.push(
            piece('oval', [0, 2.89, -4.36], [0.89, 0.7, 0.08], gold),
            ...Array.from({ length: 9 }, (_, i) => {
                const angle = i * Math.PI / 8;
                return beam([Math.cos(angle) * 0.4, 2.83 + Math.sin(angle) * 0.34, -4.31], [Math.cos(angle) * 0.68, 2.83 + Math.sin(angle) * 0.58, -4.31], 0.066, gold);
            }),
        );
    } else {
        const carpet = french ? '#293f5c' : '#6c303c';
        pieces.push(
            box([0, 0.082, 0], [14.2, 0.07, 17], carpet),
            box([0, 0.126, 0], [13.5, 0.025, 16.36], '#ad8656'),
            box([0, 0.148, 0], [13.15, 0.022, 15.95], carpet),
            ...documents(kind === 'dominion' ? 1.58 : -0.25, 0.64, 2.34),
            ...[-1, 1].flatMap(s => [
                box([s * 10.55, 0.23, -5.6], [2.7, 0.46, 2.4], walnut),
                ...Array.from({ length: 6 }, (_, i) => box([s * (5.5 - i * 0.92), 0.17, 6.8], [0.48, 0.016, 0.48], gold, [0, Math.PI / 4, 0])),
            ]),
            piece('ring', [0, 8.6, -2], [3.38, 3.38, 1.34], gold, [Math.PI / 2, 0, 0]),
            beam([0, 8.56, -2], [0, 11.25, -2], 0.11, gold),
            ...Array.from({ length: 8 }, (_, i) => {
                const angle = i * Math.PI / 4;
                const x = Math.cos(angle) * 1.55;
                const z = -2 + Math.sin(angle) * 1.55;
                return piece('post', [x, 8.96, z], [0.13, 0.61, 0.13], ivory);
            }),
        );
        desk([0, 0.1, 0.56], 5.15, 2.7);
        seat([-2.38, 0.11, -2.95], 0.4);
        seat([2.38, 0.11, -2.68], -0.45);
    }
    return { pieces, seats, tables };
}

const urns = { versailles: () => buildUrn('#2f5f8a'), london: () => buildUrn('#8b3a34') };

export function MeetingRoom({ kind }: { kind: Chamber }) {
    const room = useMemo(() => chamberDecor(kind), [kind]);
    const civic = kind === 'assembly' || kind === 'convention';
    return (
        <group>
            <Scenery pieces={room.pieces} shadow />
            <Chairs style={civic ? 'georgian' : 'gilt'} cloth={civic ? '#49604d' : kind === 'versailles' ? '#33507a' : '#7a2f38'}
                frame={civic ? walnut : gold} scale={METRE} places={room.seats} />
            {room.tables.map(({ at, long, deep }) => <Table key={at.join()} at={at} long={long} deep={deep} high={2.12} scale={METRE}
                wood={walnut} inset={civic ? '#40584c' : kind === 'versailles' ? '#37495a' : '#694043'} />)}
            {!civic && [-1, 1].map(s => <Model key={s} build={urns[kind === 'versailles' ? 'versailles' : 'london']} position={[s * 10.55, 0.44, -5.6]} scale={METRE * .95}
                roughness={.22} metalness={.05} grain="none" />)}
            <pointLight position={[0, 6.7, 4]} color={civic ? '#ffd6a0' : '#ffbf85'} intensity={38} distance={19} />
            <Candles at={[-2.15, 2.35, 0.76]} />
            <Candles at={[2, 2.35, 0.8]} />
            {civic ? (
                <>
                    <Formation role="delegate" at={[-8.9, 0.3, -4.82]} count={4} columns={2} seated />
                    <Formation role="delegate" at={[8.9, 0.3, -4.82]} count={4} columns={2} seated />
                    {kind === 'assembly' ? (
                        <>
                            <Actor role="jefferson" at={[-1.76, 0.14, -1]} yaw={0.18} gesture="read" />
                            <Actor role="franklin" at={[1.81, 0.15, -1.1]} yaw={-0.63} gesture="listen" />
                        </>
                    ) : (
                        <>
                            <Actor role="washington" at={[-1.9, 0.13, -0.99]} yaw={0.51} gesture="offer" />
                            <Actor role="franklin" at={[1.78, 0.16, -1.12]} yaw={-0.42} gesture="offer" />
                        </>
                    )}
                </>
            ) : (
                <>
                    <Actor role={kind === 'versailles' ? 'louis' : 'king'} at={[-2.03, 0.12, -1.05]} yaw={0.52}
                        gesture={kind === 'george' ? 'read' : 'offer'} />
                    {kind === 'george' ? (
                        <Actor role="british" at={[2.9, 0.12, -2.1]} yaw={-0.75} gesture="guard" />
                    ) : (
                        <Actor role="franklin" at={[2.04, 0.12, -1.02]} yaw={-0.58} gesture={kind === 'dominion' ? 'sign' : 'listen'} seated={kind === 'dominion'} />
                    )}
                    <Formation role={kind === 'versailles' ? 'french' : 'british'} at={[-10.6, 0.05, -7.4]} count={2} columns={2} />
                    <Formation role={kind === 'versailles' ? 'french' : 'british'} at={[10.6, 0.05, -7.4]} count={2} columns={2} />
                </>
            )}
        </group>
    );
}

type OutcomeScene = 'parliament' | 'charter' | 'states' | 'solo' | 'french' | 'siege-loss' | 'prisoner';

const endingShots: Record<OutcomeScene, { from: Vec3; focal: Vec3 }> = {
    parliament: { from: [-3.9, 5.5, 13.3], focal: [0, 3.35, -0.7] },
    charter: { from: [3.7, 6.7, 12.3], focal: [0, 3.18, -0.45] },
    states: { from: [5.65, 7.4, 13.4], focal: [0, 3.1, -1.3] },
    solo: { from: [-3.3, 5.15, 11.2], focal: [0, 3.3, -1.3] },
    french: { from: [1.2, 5.8, 2.9], focal: [-0.3, 3.3, -15.1] },
    'siege-loss': { from: [-4.5, 6.2, 5.7], focal: [0, 3.25, -14] },
    prisoner: { from: [-5.1, 6.9, -27], focal: [0, 3.43, -48] },
};

export function EndingFrame({ scene }: { scene: OutcomeScene }) {
    const start = useRef<number | null>(null);
    useFrame(({ camera, size, clock }) => {
        if (!(camera instanceof PerspectiveCamera)) return;
        const { from, focal } = endingShots[scene];
        const portrait = size.width < size.height;
        const fov = portrait ? 61 : 47;
        if (camera.view?.enabled || camera.fov !== fov) {
            camera.clearViewOffset();
            camera.fov = fov;
            camera.updateProjectionMatrix();
        }
        const time = clock.elapsedTime;
        start.current ??= time;
        const drift = Math.sin(Math.min((time - start.current) * 0.23, Math.PI / 2));
        camera.position.set(from[0] - drift * 1.4, from[1] + drift * 0.35, from[2] + (portrait ? 3.2 : 0));
        camera.lookAt(focal[0] + (portrait ? 0 : 3.55), focal[1] - (portrait ? 2.75 : 0), focal[2]);
    });
    return null;
}

export function Charter({ variant }: { variant: 'charter' | 'states' | 'solo' }) {
    const records = variant === 'states' ? [-1.7, -0.55, 0.59, 1.72] : [-0.9, 0.28];
    return (
        <>
            <EndingFrame scene={variant} />
            <Scenery pieces={records.flatMap((x, i) => documents(x, 1.28 + i % 2 * 0.18, 2.365))} />
            {variant !== 'states' && <Standard side="continental" at={[-4.1, 0.14, -3.7]} height={7.8} />}
            {variant === 'charter' && <Standard side="continental" at={[3.1, 0.14, -3.7]} height={7.8} />}
        </>
    );
}
