import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera, type Group, type SpotLight } from 'three';
import type { Vec3 } from '../../types';
import { beam, box, piece, Scenery, type Piece } from './geometry';
import { Actor, Formation } from './people';
import { Standard } from './field';
import { Chairs, Table, type Place } from '../Furniture';
import { Model } from '../Model';
import { buildUrn } from '../joinery';
import { Building } from '../Building';
import { herringbone, planks, rug } from '../floors';
import { Chandelier, Drapes, Room as Hall, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { buildTerraces, type Row } from './buildings';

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
    const pieces: Piece[] = [];

    if (civic) {
        const convention = kind === 'convention';
        pieces.push(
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
        pieces.push(
            ...documents(kind === 'dominion' ? 1.58 : -0.25, 0.64, 2.34),
            ...[-1, 1].flatMap(s => [
                box([s * 10.55, 0.23, -5.6], [2.7, 0.46, 2.4], walnut),
            ]),
        );
        desk([0, 0.1, 0.56], 5.15, 2.7);
        seat([-2.38, 0.11, -2.95], 0.4);
        seat([2.38, 0.11, -2.68], -0.45);
    }
    return { pieces, seats, tables };
}

const urns = { versailles: () => buildUrn('#2f5f8a'), london: () => buildUrn('#8b3a34') };

const COURT_WINDOWS: Opening[] = [-13.6, -6.8, 0, 6.8, 13.6].map(at => ({ at, y: .5, w: 3.9, h: 9.3 }));
const HALL_WINDOWS: Opening[] = [-13.4, -6.7, 0, 6.7, 13.4].map(at => ({ at, y: 3.2, w: 3.1, h: 6.6 }));
const STREET: Row[] = [{ at: [0, -1.6, -38], turn: 0, count: 15 }];
const street = () => buildTerraces(STREET, 'philadelphia', 1.35), mall = () => buildTerraces(STREET, 'london', 1.35);

function chamberLook(kind: Chamber): RoomLook {
    if (kind === 'versailles') return { wall: '#e6dfcd', ceiling: '#f0ead9', trim: '#c9a25a', floor: herringbone('#8a5c38', 9), polish: .28, panels: 'full', dado: '#ded5bf' };
    if (kind === 'assembly' || kind === 'convention') return { wall: '#b7bcae', ceiling: '#e6e1d1', trim: '#cfd0c1', floor: planks('#85623f', 9, 10), polish: .6, panels: 'full', dado: '#a9afa1' };
    return { wall: '#7d2f34', ceiling: '#e9dfc8', trim: '#c4a062', floor: herringbone('#6e4830', 9), polish: .34, panels: 'full', dado: '#e0d5bd' };
}

/** The panelled chamber itself, its tall windows looking out on the court or the street. */
function ChamberShell({ kind }: { kind: Chamber }) {
    const look = useMemo(() => chamberLook(kind), [kind]);
    const court = kind === 'versailles', civic = kind === 'assembly' || kind === 'convention', windows = court ? COURT_WINDOWS : HALL_WINDOWS;
    const sun = useRef<SpotLight>(null);
    useEffect(() => { const light = sun.current; if (light) { light.target.position.set(1, 0, 2); light.target.updateMatrixWorld(); } }, []);
    return <group>
        <group position-y={-.17}>
            <Hall width={34} depth={24} height={civic ? 12.4 : 13.4} look={look} back={windows} />
            {windows.map(({ at, y, w, h }) => <group key={at}>
                <Sash at={[at, y, -12]} w={w} h={h} cols={court ? 2 : 4} rows={6} frame={court ? '#e9e1cc' : '#e4e0d0'} />
                <Drapes at={[at, y - (court ? .2 : 1), -11.7]} w={w} h={h + (court ? .4 : 1)} cloth={court ? '#2c4a78' : civic ? '#4f6a52' : '#8a2f34'} />
            </group>)}
            <Rug at={[0, .18, -.2]} w={civic ? 12 : 15} d={civic ? 15 : 16} pattern={court ? rug('#29436b', '#8a6a34', '#dcc38a') : civic ? rug('#4e5d4c', '#6c5138', '#c3b48c', true) : rug('#6c2730', '#2d3a4b', '#cfae6d')} />
            {!civic && <Chandelier at={[0, 13.4, -2.4]} scale={3.3} />}
        </group>
        {!court && <Building build={civic ? street : mall} />}
        <spotLight ref={sun} position={[-15, 27, -40]} angle={.55} penumbra={.25} decay={0} intensity={civic ? 5 : 4.4} color="#ffe6bd" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-.0004} shadow-camera-near={10} shadow-camera-far={80} />
    </group>;
}

export function MeetingRoom({ kind }: { kind: Chamber }) {
    const room = useMemo(() => chamberDecor(kind), [kind]);
    const civic = kind === 'assembly' || kind === 'convention';
    return (
        <group>
            <ChamberShell kind={kind} />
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
