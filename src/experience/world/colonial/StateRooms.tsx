/* The rooms where the fate of the colonies was argued over: the Assembly Room in Philadelphia, the King's audience room
   in London and the King's cabinet at Versailles, with the people who worked, waited and whispered in them. */
import { useEffect, useMemo, useRef } from 'react';
import type { SpotLight } from 'three';
import type { Triple } from '../../battle/machines';
import type { Vec3 } from '../../types';
import type { ClipName } from '../../people/clips';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { Building } from '../Building';
import { Chairs, type Place } from '../Furniture';
import { herringbone, planks, rug } from '../floors';
import { buildDoors, buildFireplace, buildUrn } from '../joinery';
import { Model } from '../Model';
import { buildGlassFrame, buildGlobe, buildPainting } from '../greatwar/roomKit';
import { Flames } from '../revolution/Chambers';
import { Bookcase, Chandelier, Drapes, Room as Hall, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { buildTerraces, type Row } from './buildings';
import {
    buildConsole, buildDelegateTable, buildLilies, buildLongClock, buildSettee, buildTabernacle, buildTelescope, buildThrone, buildTreatyDesk, buildTrophy, buildWindsor, CONSOLE_FLAMES, damask,
    tableFlame, TABERNACLE_FLAMES, TREATY_FLAMES,
} from './stateKit';

export type Chamber = 'assembly' | 'convention' | 'george' | 'talks' | 'dominion' | 'versailles';

/** Units to the metre, for the furniture and for the people. */
const M = 2.4, FLOOR = .04, WALL = -12;
const wood = { roughness: .55, metalness: .06, grain: 'none' } as const, gilt = { roughness: .42, metalness: .3, grain: 'none' } as const, cloth = { roughness: .92, metalness: 0, grain: 'none', both: true } as const;

const STREET: Row[] = [{ at: [0, -1.6, -38], turn: 0, count: 15 }];
const street = () => buildTerraces(STREET, 'philadelphia', 1.35), mall = () => buildTerraces(STREET, 'london', 1.35);

const who = (kind: string, x: number, z: number, facing: number, clip: ClipName, tint?: string, y = 0, size = 1): Member => ({ kind, position: [x, FLOOR + y, z], facing, clip, tint, size, phase: Math.abs(x * 2.7 + z * 3.3) % 9 });
const BROWN = '#6d4f3a', SLATE = '#4f5b6b', OLIVE = '#666647', PLUM = '#5c3d49', SAND = '#a08a66', BLACK = '#33302f';

/** Sun through the windows, aimed at the middle of the floor. */
function Daylight({ from, power, colour = '#ffe6bd', aim = [1, 0, 1] }: { from: Vec3; power: number; colour?: string; aim?: Vec3 }) {
    const sun = useRef<SpotLight>(null);
    useEffect(() => { const light = sun.current; if (light) { light.target.position.set(...aim); light.target.updateMatrixWorld(); } }, [aim]);
    return <spotLight ref={sun} position={from} angle={.6} penumbra={.25} decay={0} intensity={power} color={colour} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-.0004} shadow-camera-near={10} shadow-camera-far={90} />;
}

// ─── The Assembly Room of the Pennsylvania State House ─────────────────────
const TALL: Opening[] = [-7.6, -1.2, 5.2, 11.6, 18].map(at => ({ at, y: 2.4, w: 3, h: 8 }));
/** Tables in two arcs round the clerk: middle, turn and which one of the four kinds. */
const TABLES: { at: Vec3; turn: number; n: number }[] = [[-6, -5.6, .5], [-10.6, -6.6, .95], [-14.2, -3, 1.25], [-8.4, -.6, .62], [-13, 2.6, .9], [6, -5.6, -.5], [10.6, -6.6, -.95], [14.2, -3, -1.25], [8.4, -.6, -.62], [13, 2.6, -.9]]
    .map(([x, z, turn], i) => ({ at: [x, FLOOR, z], turn, n: i % 4 }));
const CLERK: Vec3 = [0, FLOOR, -1.1];
/** Behind each table sit two men who face the President. */
const BENCH = TABLES.flatMap(({ at: [x, , z], turn }, i) => [-.42, .42].map((u, k) => {
    const back = .62, c = Math.cos(turn), s = Math.sin(turn);
    return { x: x + (u * c + back * s) * M, z: z + (-u * s + back * c) * M, facing: Math.PI + turn, n: i * 2 + k };
}));
const EMPTY = new Set([3, 6, 13, 17]);
const TINTS = [BROWN, SLATE, OLIVE, PLUM, SAND, BLACK, '#5d6f5a'];
const SEATED: Member[] = BENCH.filter(b => !EMPTY.has(b.n)).map(({ x, z, facing, n }) => who(n % 3 === 1 ? 'colonial-man-2' : 'colonial-gent', x, z, facing + (n % 5 - 2) * .06, n % 4 === 1 ? 'desk' : 'sit', TINTS[n % 7], 0, .97 + n % 4 * .02)).map(m => m.kind === 'colonial-man-2' ? { ...m, kind: 'colonial-gent' } : m);
const windsor = buildWindsor, tabernacle = buildTabernacle, desks = [0, 1, 2, 3].map(n => () => buildDelegateTable(n));
const CHAIRS = [...BENCH.map(({ x, z, facing }) => ({ at: [x, FLOOR, z] as Vec3, turn: facing })), { at: [-1.7, FLOOR, -2.8] as Vec3, turn: .1 }, { at: [2.9, FLOOR, .2] as Vec3, turn: -1.9 }];
const TAPERS: Triple[] = [...TABLES.flatMap(({ at: [x, , z], turn, n }) => tableFlame(n).map(([a, y, b]): Triple => [x / M + a * Math.cos(turn) + b * Math.sin(turn), y, z / M - a * Math.sin(turn) + b * Math.cos(turn)])),
    ...TABERNACLE_FLAMES.map(([x, y, z]): Triple => [x, y, z + WALL / M]), ...tableFlame(3).map(([x, y, z]): Triple => [x, y, z + CLERK[2] / M])];

const CONGRESS: Member[] = [
    // the President of Congress in his chair, two secretaries, the committee, and men who cannot sit still in this heat
    who('colonial-gent', 0, WALL + 1.14 * M, 0, 'sit', PLUM, .5 * M), who('colonial-gent', -1.7, -2.75, .1, 'desk', SLATE), who('colonial-gent', 4.1, -3.9, -.8, 'argue', BROWN), who('colonial-gent', 5.2, -2.4, -1.5, 'think', OLIVE),
    who('colonial-gent', -4.6, -3.2, 1.1, 'listen', BLACK), who('colonial-gent', -15.4, -7.4, -Math.PI / 2, 'look', SAND), who('colonial-gent', 15.3, -1.3, 2.2, 'talk', PLUM), who('colonial-gent', 14, 0, -.6, 'nod', BROWN),
    who('colonial-gent', -11.6, -9.6, .7, 'talk2', '#5d6f5a'), who('colonial-gent', -10.2, -9.9, -.7, 'listen', SLATE), who('colonial-man', 11.4, -10, .2, 'wait', '#3d4a63'),
];
const CONVENTION: Member[] = [
    // Madison writes everything down in front; the argument over the small states goes on beside him
    who('colonial-gent', -1.7, -2.75, .1, 'desk', BLACK, 0, .93), who('colonial-gent', 2.7, .1, -1.9, 'desk', BROWN), who('colonial-gent', 4.9, -3.4, -1.1, 'argue', PLUM), who('colonial-gent', -5.2, -2.5, 1.2, 'argue', SLATE),
    who('colonial-gent', 6.4, -2.3, -1.3, 'listen', OLIVE), who('colonial-gent', -6.6, -3.4, 1, 'think', SAND), who('colonial-gent', 15.3, -7.4, Math.PI / 2, 'look', BROWN), who('colonial-gent', -15.2, 1.5, .9, 'talk', '#5d6f5a'),
    who('colonial-gent', -14, .7, -.9, 'nod', BLACK), who('colonial-gent', 11.4, -9.9, -.7, 'talk2', SLATE), who('colonial-gent', 10.2, -9.9, .7, 'listen', PLUM), who('colonial-man', -11.4, -10, .2, 'wait', '#3d4a63'),
];

function Assembly({ late }: { late: boolean }) {
    const look = useMemo<RoomLook>(() => ({ wall: '#b4bcb1', ceiling: '#e8e4d6', trim: '#d6d8ca', floor: planks('#8a6743', 9, 10), polish: .5, panels: 'full', dado: '#a7afa3' }), []);
    return <group>
        <group position-y={-.17}>
            <Hall width={34} depth={24} height={13.6} look={look} left={TALL} right={TALL} />
            {TALL.flatMap(({ at, y, w, h }) => [-1, 1].map(s => <group key={`${s}${at}`}>
                <Sash at={[s * 17, y, at]} turn={-s * Math.PI / 2} w={w} h={h} cols={4} rows={6} frame="#e6e6da" />
                {at < 12 && <Drapes at={[s * 16.75, y - .7, at]} turn={-s * Math.PI / 2} w={w} h={h + .7} cloth="#5d7060" />}
            </group>))}
            <Chandelier at={[0, 13.6, -3.4]} scale={3.6} />
        </group>
        <Building build={street} turn={Math.PI / 2} /><Building build={street} turn={-Math.PI / 2} />
        <Model build={tabernacle} position={[0, FLOOR, WALL]} scale={M} {...wood} both />
        {TABLES.map(({ at, turn, n }, i) => <Model key={i} build={desks[n]} position={at} rotation={[0, turn, 0]} scale={M} {...cloth} />)}
        <Model build={desks[3]} position={CLERK} scale={[M * 1.25, M, M]} {...cloth} />
        {CHAIRS.map(({ at, turn }, i) => <Model key={i} build={windsor} position={at} rotation={[0, turn, 0]} scale={M} {...wood} />)}
        <group scale={M} position-y={FLOOR}><Flames at={TAPERS} /></group>
        <Crowd members={SEATED} metre={M} />
        <Crowd members={late ? CONVENTION : CONGRESS} metre={M} />
        {late ? <>
            <Notable model="washington" at={[0, FLOOR + .5 * M, WALL + 1.14 * M]} metre={M} clip="sit" watch={false} />
            <Notable model="franklin" at={[1.4, FLOOR, -3.5]} facing={-.25} metre={M} clip="talk" talking />
        </> : <>
            <Notable model="jefferson" at={[.5, FLOOR, -3.1]} facing={.1} metre={M} clip="present" talking />
            <Notable model="franklin" at={[2.6, FLOOR, -3.7]} facing={-.5} metre={M} clip="listen" />
        </>}
        <Daylight from={late ? [40, 30, -12] : [-40, 30, -12]} power={5.4} colour={late ? '#fff0d6' : '#ffe2b2'} />
        <pointLight position={[0, 8.6, 4]} color="#ffe0b4" intensity={64} distance={26} decay={1.7} />
        <pointLight position={[0, 7.4, -8.4]} color="#ffd7a4" intensity={52} distance={17} decay={1.7} />
    </group>;
}

// ─── St James's: the King's audience room ──────────────────────────────────
const LONDON_WINDOWS: Opening[] = [-12.4, -6.7, 6.7, 12.4].map(at => ({ at, y: 2.2, w: 3, h: 8 }));
const throne = buildThrone, clock = buildLongClock, telescope = buildTelescope, globe = buildGlobe, hearth = () => buildFireplace('#e9e3d8'), glassOver = () => buildGlassFrame(1.5, 1.9), doors = () => buildDoors('#ece2cc');
const treatyRed = () => buildTreatyDesk('#6d2a30'), treatyGreen = () => buildTreatyDesk('#3f5a46'), consoles = ([0, 1, 2] as const).map(k => () => buildConsole(k)), paintings = [3, 8, 14, 21].map((s, i) => () => buildPainting(i % 2 ? 1.5 : 2.3, i % 2 ? 1.8 : 1.5, s));
const DESK: Vec3 = [0, FLOOR, .5];
const GUARDS = (tint: string): Member[] => [-1, 1].map(s => who('musketeer', 15.7, 3.6 + s * 2.7, -Math.PI / 2, 'breathe', tint));
const RED_COAT = '#a62a33';

const COURTS: Record<'george' | 'talks' | 'dominion', Member[]> = {
    // the news is in: Lord North pleads, a secretary has the Declaration copied, two lords look out at the rain
    george: [who('colonial-gent', 2.5, -1.7, -.85, 'argue', PLUM), who('colonial-gent', 5, -2.7, -1, 'listen', SLATE), who('colonial-gent', 1.6, -1.35, .05, 'desk', BROWN), who('colonial-gent', -6.2, -10.1, Math.PI + .2, 'look', OLIVE), who('colonial-gent', -7.7, -9.8, 2.2, 'talk', BLACK), who('colonial-man', 9.6, 1.6, -1.3, 'wait', '#3d4a63')].filter((_, i) => i !== 2),
    talks: [who('colonial-gent', -5, -2.5, .9, 'talk2', PLUM), who('colonial-gent', -6.4, -1.7, 1.3, 'nod', SLATE), who('colonial-gent', 5, -2.8, -.9, 'listen', BROWN), who('colonial-gent', 6.2, -10.2, Math.PI, 'look', OLIVE), who('colonial-gent', 7.7, -9.7, -2.3, 'talk', BLACK), who('court-lady', -10.6, 1.6, 1.2, 'sit', '#cfd8dc')],
    dominion: [who('colonial-gent', 4.3, -2.2, -.8, 'clap', PLUM), who('colonial-gent', 5.8, -1.4, -1.1, 'nod', SLATE), who('colonial-gent', -4.6, -2.3, .8, 'clap', BROWN), who('colonial-gent', -6.1, -1.2, 1.1, 'listen', OLIVE), who('court-lady', -7.6, -2.6, .9, 'clap', '#cfd8dc'), who('court-lady', 7.4, -3, -.8, 'listen', '#e8d9a8'), who('colonial-gent', 6.3, -10, -.3, 'talk', BLACK), who('colonial-gent', -6.3, -9.9, .5, 'nod', '#5d6f5a')],
};
const LONDON_SEATS: Place[] = [{ at: [-5.6, FLOOR, 3.4], turn: 1.2 }];

function Audience({ kind }: { kind: 'george' | 'talks' | 'dominion' }) {
    const look = useMemo<RoomLook>(() => ({ wall: '#a02d35', ceiling: '#efe6d2', trim: '#cda95f', floor: herringbone('#6e4830', 9), polish: .32, panels: 'none', dado: '#ebe1ca', boards: damask() }), []);
    const signing = kind === 'dominion', people = useMemo(() => [...COURTS[kind], ...GUARDS(RED_COAT)], [kind]);
    return <group>
        <group position-y={-.17}>
            <Hall width={34} depth={24} height={14} look={look} back={LONDON_WINDOWS} />
            {LONDON_WINDOWS.map(({ at, y, w, h }) => <group key={at}>
                <Sash at={[at, y, WALL]} w={w} h={h} cols={4} rows={6} frame="#ece6d6" />
                <Drapes at={[at, y - .8, WALL + .3]} w={w} h={h + .8} cloth="#7d1f29" />
            </group>)}
            <Rug at={[0, .18, .6]} w={18} d={13} pattern={rug('#5e222b', '#2d3a4b', '#cfae6d')} />
            <Chandelier at={[0, 14, -1.4]} scale={3.8} />
            <Bookcase at={[-16.1, .2, 6.4]} turn={Math.PI / 2} w={9.6} h={9.6} wood="#4a2b1c" seed={6} />
        </group>
        <Building build={mall} />
        <Model build={throne} position={[0, FLOOR, WALL]} scale={M} {...gilt} both />
        <Model build={clock} position={[-9.55, FLOOR, WALL + .1]} scale={M * 1.12} {...wood} />
        <Model build={telescope} position={[9.6, FLOOR, -9.4]} rotation={[0, 2.6, 0]} scale={M} roughness={.32} metalness={.6} grain="none" />
        <Model build={globe} position={[-10.4, FLOOR, -4.4]} scale={M * 1.15} {...wood} />
        {/* the chimneypiece with its looking-glass on the left, the door with pictures on the right */}
        <Model build={hearth} position={[-17, FLOOR, -4.2]} rotation={[0, Math.PI / 2, 0]} scale={M * 1.25} {...wood} />
        <Model build={glassOver} position={[-16.95, FLOOR + 1.46 * M * 1.25, -4.2]} rotation={[0, Math.PI / 2, 0]} scale={M * 1.25} {...gilt} />
        <pointLight position={[-14.4, 2.2, -4.2]} color="#ff9a4c" intensity={34} distance={13} decay={1.7} />
        <Model build={doors} position={[16.95, FLOOR, 3.6]} rotation={[0, -Math.PI / 2, 0]} scale={3.3} {...wood} />
        <Model build={paintings[0]} position={[16.95, 8, -5.6]} rotation={[0, -Math.PI / 2, 0]} scale={M} {...gilt} />
        <Model build={consoles[2]} position={[17, FLOOR, -5.6]} rotation={[0, -Math.PI / 2, 0]} scale={M} {...gilt} />
        <Model build={signing ? treatyRed : treatyGreen} position={DESK} scale={M} {...gilt} />
        <group scale={M} position={[DESK[0], DESK[1], DESK[2]]}><Flames at={TREATY_FLAMES} /></group>
        <group scale={M} position={[17, FLOOR, -5.6]} rotation-y={-Math.PI / 2}><Flames at={CONSOLE_FLAMES} /></group>
        <Chairs style="gilt" cloth="#7a2430" frame="#c39a48" scale={M} places={LONDON_SEATS} />
        <Crowd members={people} metre={M} />
        <Notable model="king-george" at={signing ? [-2, FLOOR, -2.1] : [-1.9, FLOOR, -1.6]} facing={signing ? .5 : .55} metre={M} clip={kind === 'george' ? 'talk' : signing ? 'nod' : 'present'} talking={kind !== 'dominion'} />
        {signing && <Chairs style="gilt" cloth="#7a2430" frame="#c39a48" scale={M} places={FRANKLIN_SEAT} />}
        {kind !== 'george' && <Notable model="franklin" at={signing ? [1.1, FLOOR, -1.3] : [2, FLOOR, -1.7]} facing={signing ? -.05 : -.6} metre={M} clip={signing ? 'desk' : 'listen'} />}
        <Daylight from={[-16, 30, -44]} power={4.2} colour="#f4ecdc" />
        <pointLight position={[0, 9, 4]} color="#ffd6a2" intensity={70} distance={26} decay={1.7} />
        <pointLight position={[0, 7, -8]} color="#ffc88c" intensity={42} distance={15} decay={1.7} />
    </group>;
}
const FRANKLIN_SEAT: Place[] = [{ at: [1.1, FLOOR, -1.3], turn: 0 }];

// ─── Versailles, February 1778 ─────────────────────────────────────────────
const GARDEN: Opening[] = [-13.1, -4.55, 4.55, 13.1].map(at => ({ at, y: .5, w: 3.9, h: 9.8 }));
const settee = () => buildSettee('#33507a'), trophy = buildTrophy, lilies = buildLilies, urn = () => buildUrn('#2f5f8a'), pier = () => buildGlassFrame(1.16, 2.5), overDoor = paintings[1];
const VERSAILLES: Member[] = [
    // Vergennes with the draft, a secretary, two ladies on the settee, gentlemen of the chamber, a page
    who('courtier', 4.6, -2.7, -.9, 'talk', '#3a4f7a'), who('colonial-gent', 6.2, -1.9, -1.2, 'listen', PLUM), who('courtier', -5, -2.6, .9, 'nod', '#6a2f3c'), who('court-lady', -9.5, -8.55, .35, 'sit', '#e6cfc0'), who('court-lady', -7.9, -8.55, -.15, 'sit', '#cfd8dc'),
    who('courtier', -11.6, -7.2, 1.2, 'argue', '#4a5a3c'), who('court-lady', 8.2, -8.2, .5, 'talk', '#e8d9a8'), who('courtier', 9.8, -8.6, -.9, 'listen', '#40342c'), who('court-lady', 11.1, -7.4, -1, 'nod', '#d9c2cf'), who('colonial-gent', 4.5, -10.4, Math.PI, 'look', SAND),
    who('courtier', -4.6, -10.4, Math.PI - .3, 'look', '#5a2440'), who('colonial-man', 12.9, 1.2, -1.2, 'wait', '#30497a', 0, .97), who('courtier', -6.6, -1.6, 1.2, 'think', '#7a6a3c'),
];
const COURT_SEATS: Place[] = [{ at: [-12.6, FLOOR, -.4], turn: 1.3 }];

export function KingsCabinet() {
    const look = useMemo<RoomLook>(() => ({ wall: '#efe9da', ceiling: '#f5f0e2', trim: '#d3ad62', floor: herringbone('#94653e', 9), polish: .24, panels: 'full', dado: '#e7dfcb' }), []);
    const people = useMemo(() => [...VERSAILLES, ...GUARDS('#a8343a')], []);
    return <group>
        <group position-y={-.17}>
            <Hall width={34} depth={24} height={14.4} look={look} back={GARDEN} />
            {GARDEN.map(({ at, y, w, h }) => <group key={at}>
                <Sash at={[at, y, WALL]} w={w} h={h} cols={2} rows={6} frame="#f1ebdb" />
                <Drapes at={[at, y - .2, WALL + .3]} w={w} h={h + .3} cloth="#2f558c" />
            </group>)}
            <Rug at={[0, .18, .4]} w={19} d={13} pattern={rug('#29436b', '#8a6a34', '#dcc38a')} />
            {[-6.4, 6.4].map(x => <Chandelier key={x} at={[x, 14.4, -3]} scale={3.6} />)}
        </group>
        {/* looking-glasses and side tables between the windows */}
        {[-8.83, 0, 8.83].map((x, i) => <group key={x}>
            <Model build={pier} position={[x, FLOOR + 1.12 * M, WALL + .02]} scale={M} {...gilt} />
            {i === 1 && <Model build={lilies} position={[x, FLOOR + 4.05 * M, WALL + .2]} scale={M * 1.2} {...gilt} />}
            <Model build={consoles[(i + 2) % 3]} position={[x, FLOOR, WALL + .1]} scale={[M * (i === 1 ? 1 : .92), M, M]} {...gilt} />
            <group scale={M} position={[x, FLOOR, WALL + .1]}><Flames at={CONSOLE_FLAMES} /></group>
        </group>)}
        {[-1, 1].flatMap(s => [-9.4, -1.2, 9].map(z => <Model key={`${s}${z}`} build={trophy} position={[s * 16.86, 8.9, z]} rotation={[0, -s * Math.PI / 2, 0]} scale={M * 1.35} {...gilt} />))}
        <Model build={hearth} position={[-17, FLOOR, -5.2]} rotation={[0, Math.PI / 2, 0]} scale={M * 1.25} {...wood} />
        <Model build={glassOver} position={[-16.95, FLOOR + 1.46 * M * 1.25, -5.2]} rotation={[0, Math.PI / 2, 0]} scale={M * 1.25} {...gilt} />
        <pointLight position={[-14.4, 2.2, -5.2]} color="#ff9a4c" intensity={30} distance={12} decay={1.7} />
        <Model build={doors} position={[16.95, FLOOR, 3.6]} rotation={[0, -Math.PI / 2, 0]} scale={3.4} {...wood} />
        <Model build={overDoor} position={[16.95, 8.4, -5.4]} rotation={[0, -Math.PI / 2, 0]} scale={M * 1.1} {...gilt} />
        <Model build={settee} position={[-8.7, FLOOR, -8.9]} rotation={[0, .08, 0]} scale={M} {...gilt} />
        <Model build={globe} position={[9.9, FLOOR, -3.2]} scale={M * 1.15} {...wood} />
        {[-1, 1].map(s => <Model key={s} build={urn} position={[s * 15.3, FLOOR, -10.4]} scale={M * 1.05} roughness={.22} metalness={.05} grain="none" />)}
        <Model build={treatyGreen} position={DESK} scale={M} {...gilt} />
        <group scale={M} position={[DESK[0], DESK[1], DESK[2]]}><Flames at={TREATY_FLAMES} /></group>
        <Chairs style="gilt" cloth="#33507a" frame="#c39a48" scale={M} places={COURT_SEATS} />
        <Crowd members={people} metre={M} />
        <Notable model="louis" at={[-2, FLOOR, -1.9]} facing={.5} metre={M} clip="present" talking />
        <Notable model="franklin" at={[2.1, FLOOR, -1.8]} facing={-.6} metre={M} clip="listen" />
        <Daylight from={[-15, 29, -40]} power={5} colour="#fff0d2" />
        <pointLight position={[0, 9, 4]} color="#ffe2b8" intensity={74} distance={27} decay={1.7} />
        <pointLight position={[-6.4, 8.6, -3]} color="#ffd9a4" intensity={36} distance={16} decay={1.7} />
        <pointLight position={[6.4, 8.6, -3]} color="#ffd9a4" intensity={36} distance={16} decay={1.7} />
    </group>;
}

export function MeetingRoom({ kind }: { kind: Chamber }) {
    if (kind === 'versailles') return <KingsCabinet />;
    if (kind === 'assembly' || kind === 'convention') return <Assembly late={kind === 'convention'} />;
    return <Audience kind={kind} />;
}
