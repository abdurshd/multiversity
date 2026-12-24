import { StudyDay } from './europe/StudyDay';
import { Chairs, Table, type Place } from './Furniture';
import { Model } from './Model';
import { buildBankerLamp, buildDoors } from './joinery';
import { Bookcase, Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from './Rooms';
import { herringbone, planks, rug } from './floors';
import { Painting } from './modern/Painting';
import { Wood, type Planted } from '../look/Wood';
import { Bench } from './places/Bench';
import { Odeon } from './places/Odeon';
import { NewsStand } from './LivingSets';
import { LooseNotes } from './Dispatches';
/* Rise of Hitler worlds: Odeonsplatz in Munich (1923), three interiors (the 1924 courtroom,
   the Reich President's study, the Wolf's Lair briefing hut) and Berlin (Reichstag 1933,
   Bendlerblock 1944). No Nazi symbols appear anywhere, by design. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, CapsuleGeometry, ConeGeometry, DoubleSide, LatheGeometry, Object3D, SphereGeometry, TorusGeometry, Vector2, type InstancedMesh, type PointLight } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec3 } from '../types';
import { Flag } from './civilwar';
import { Fire } from './parts';
import { Building } from './Building';
import { Houses } from './Houses';
import { mason } from './mason';
import type { House } from './houseKit';
import { buildLoggia, buildReichstag, buildResidenz, buildTheatiner, CUPOLA, CUPOLA_FOOT, REICHSTAG_METRE, SANDSTONE } from './europe/palaces';
import { Facade } from './greatwar';
import { Batch, Grove, Surface, type Placement } from './greatwar/scenery';
import { DispatchTable, PeriodFigure } from './greatwar/people';
import { buildSaloon } from './coldwar/machines';
import { Truck } from './coldwar/props';
import { buildBendler } from './europe/bendler';
import { BendlerCourt } from './europe/BendlerCourt';
import { groundNoise, pavingTexture } from './textures';
import { b, Crowd, InstancedBoxes, Lamps, SmokeColumn, TextPlate, useStage } from './modern/kit';

const civilians = ['#3d3a36', '#58504a', '#6b5d4c', '#2f3338', '#7a6f5f', '#4a4e44'];
const policeGreen = '#3f5b4d';
const brownShirts = ['#7a5a36', '#6e5233', '#82603a'];

// ─── Munich, Odeonsplatz, November 1923 ────────────────────────────────────

function Feldherrnhalle() {
    return (
        <group>
            <Building build={buildLoggia} at={[0, 0, -46]} />
            <Flag position={[-12, 29, -46]} kind="bavaria" height={8} size={1.4} />
            <Flag position={[12, 29, -46]} kind="weimar" height={8} size={1.4} />
        </group>
    );
}

function BanknoteCart({ at }: { at: Vec3 }) {
    const items = useMemo(() => {
        const list: Placement[] = [b(0, 1.5, 0, 3, 0.3, 4.6, '#6a4a32'), b(-1.5, 2.3, 0, 0.2, 1.6, 4.6, '#6a4a32'), b(1.5, 2.3, 0, 0.2, 1.6, 4.6, '#6a4a32'), b(0, 2.3, 2.3, 3, 1.6, 0.2, '#6a4a32'), b(0, 2.3, -2.3, 3, 1.6, 0.2, '#6a4a32')];
        for (let i = 0; i < 26; i++) list.push(b(-0.9 + (i % 3) * 0.9, 1.9 + Math.floor(i / 9) * 0.45, -1.7 + (Math.floor(i / 3) % 3) * 1.6, 0.85, 0.42, 1.5, i % 2 ? '#c9b98e' : '#a7b28c', [0, (i % 5) * 0.05, 0]));
        list.push(b(0, 0.8, 3.4, 0.2, 0.2, 3, '#5a3e2a', [0.5, 0, 0]));
        return list;
    }, []);
    return (
        <group position={at} rotation={[0, 0.5, 0]}>
            <LooseNotes />
        <Batch items={items} shadow />
            {[-1.8, 1.8].map((x) => (
                <mesh key={x} position={[x, 1, -0.8]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <torusGeometry args={[0.9, 0.12, 6, 16]} />
                    <meshStandardMaterial color="#3a2c22" roughness={0.9} />
                </mesh>
            ))}
            <PeriodFigure at={[1.2, 0, 3.8]} coat="#5b4c3d" facing={Math.PI} scale={2.3} pose="lean" />
        </group>
    );
}

function PoliceCordon({ z = -32, width = 30, scale = 2.4 }: { z?: number; width?: number; scale?: number }) {
    const xs = useMemo(() => Array.from({ length: 13 }, (_, i) => -width / 2 + (i * width) / 12), [width]);
    return (
        <group>
            {xs.map((x, i) => <PeriodFigure key={x} at={[x, 0, z + (i % 2) * 0.8]} wardrobe="soldier" coat={policeGreen} facing={0} scale={scale} />)}
        </group>
    );
}

/** Hitler's followers came in coats, caps and old steel helmets. */
const MARCHERS = ['cap-man', 'coat-man', 'stahlhelm', 'cap-worker', 'coat-man'];

/** The three-arched Siegestor that closes Ludwigstrasse in the north. */
const buildSiegestor = () => {
    const m = mason(23), wall = '#d5c9ae', trim = '#e6dcc6', W = 24, D = 8, f = D / 2;
    for (const x of [-10.4, -4.6, 4.6, 10.4]) m.wall([x * x > 50 ? 3.2 : 2.6, 11, D], [x, 5.5, 0], wall);
    m.wall([W, 2.6, D], [0, 12, 0], wall); m.wall([W - 1, 3.6, D - .8], [0, 15.2, 0], wall);
    m.cornice(W, D, 13.6, [0, 0], trim); m.cornice(W - 1, D - .8, 17.3, [0, 0], trim);
    for (const [x, r] of [[0, 3.3], [-7.4, 1.6], [7.4, 1.6]]) for (const z of [f, -f]) m.add(new TorusGeometry(r, .3, 6, 24, Math.PI), trim, [x, r > 3 ? 7.4 : 6, z]);
    for (const x of [-7.4, 7.4]) m.wall([3.2, 3.3, D - .2], [x, 9.4, 0], wall);
    for (const x of [-11.2, -5.2, 5.2, 11.2]) for (const z of [f + .7, -f - .7]) { m.column([x, .9, z], 11, .5, trim, 'ionic'); m.box([1.5, .9, 1.5], [x, .45, z], trim); m.box([.7, 2.4, .6], [x, 14.8, z * .94], '#cfc3a8'); }
    // Bavaria in her chariot drawn by four lions
    m.box([5.4, .8, 4.4], [0, 17.7, 0], trim);
    for (const x of [-2, -.7, .7, 2]) { m.add(new CapsuleGeometry(.4, 1.4, 5, 12), '#3f5148', [x, 19, f - 2.2], [Math.PI / 2, 0, 0]); m.add(new SphereGeometry(.5, 12, 9), '#3f5148', [x, 19.6, f - 1]); for (const z of [-2.9, -1.6]) m.box([.2, 1, .2], [x, 18.4, f + z], '#3f5148'); }
    m.add(new ConeGeometry(.9, 2.6, 12), '#3f5148', [0, 19.4, -.8]); m.add(new SphereGeometry(.42, 12, 9), '#3f5148', [0, 21, -.8]); m.box([.09, 3.6, .09], [.9, 20, -.6], '#3f5148');
    return m.done(2.1);
};

/** Both sides of the street the column comes down, north of the square. */
const LUDWIGSTRASSE: House[] = [-1, 1].flatMap(side => [0, 1, 2, 3].map((i): House => ({
    at: [side * 41, 0, 63 + i * 24.2], turn: -side * Math.PI / 2, wide: 11.5, deep: 9, floors: 2 + (i + (side > 0 ? 1 : 0)) % 2, wall: ['#d8c7a4', '#cbb48e', '#dfd2b6', '#c9bfa8'][(i + (side > 0 ? 2 : 0)) % 4], trim: '#ece3cf', roof: '#7d4b3c', pitched: true, seed: 40 + i * 3 + side,
})));

export function Munich1923() {
    const { id, ending } = useStage();
    const police = ['intro', 'explore-munich', 'putsch-approach', 'putsch-choice', 'early-arrest', 'putsch-fails'].includes(id);
    const column = id === 'putsch-approach' || id === 'putsch-choice' || id === 'putsch-wins' || ending === 'beer-hall-open';
    const victory = id === 'putsch-wins';
    const battle = id === 'odeon-battle';
    const paving = useMemo(() => pavingTexture([10, 12]), []);
    const lamps = useMemo<Vec3[]>(() => [[-24, 0, -20], [24, 0, -20], [-24, 0, 10], [24, 0, 10], [-24, 0, 40], [24, 0, 40]], []);
    return (
        <group>
            <mesh receiveShadow position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[140, 170]} />
                <meshStandardMaterial map={paving} color="#9a907f" roughness={0.95} />
            </mesh>
            <Surface at={[0, 0.05, 20]} size={[22, 100]} kind="setts" tile={6} />
            <Feldherrnhalle />
            {!battle&&<Odeon open={!column}/>}
            {!battle && !column && <NewsStand munich/>}
            <Building build={buildResidenz} at={[-48, 0, 10]} turn={Math.PI / 2} lit={.06} />
            <Building build={buildTheatiner} at={[52, 0, -40]} turn={-Math.PI / 2} />
            {[-6, 20].map((z, i) => (
                <Facade key={z} position={[54, 0, z + 6]} rotation={-Math.PI / 2} width={24} height={20 + (i % 2) * 4} depth={14} color={['#d9c8a8', '#cdbb98', '#e0d2b4'][i]} roof="#8b5240" cols={6} tiled />
            ))}
            <Houses list={LUDWIGSTRASSE} metre={2.1} />
            <Building build={buildSiegestor} at={[0, 0, 178]} turn={Math.PI} courses={SANDSTONE} />
            <Lamps points={lamps} height={8} />
            {!battle && !column && <Crowd spots={[{at:[-11,.1,12],count:4,spread:3,facing:0},{at:[14,.1,-6],count:3,spread:3,facing:0}]}
                palette={civilians} seed={132} stroll={16} scale={4.5}/>}
            {!battle && <BanknoteCart at={[-16, 0, -3]} />}
            {!battle && <Crowd spots={[
                { at: [-22, 0, 22], count: 18, spread: 10, facing: 0.6 },
                { at: [24, 0, 8], count: 22, spread: 12, facing: -0.9 },
                { at: [26, 0, -14], count: 14, spread: 8, facing: -1.2 },
                { at: [-20, 0, -18], count: 10, spread: 6, facing: 0.9 },
            ]} palette={civilians} seed={23} />}
            {battle && <Crowd spots={[{ at: [-30, 0, 30], count: 14, spread: 6, facing: 1.2 }, { at: [32, 0, 20], count: 14, spread: 6, facing: -1.3 }]} palette={civilians} seed={29} />}
            {police && <PoliceCordon />}
            {police && <group>
                <PeriodFigure at={[-3, 0, -36]} wardrobe="soldier" coat="#2f463b" facing={0} scale={2.5} />
                <Model build={cityCar} position={[-26, .05, -29]} rotation={[0, .5, 0]} scale={2.4} roughness={.35} metalness={.25} grain="none" />
            </group>}
            {column && <Crowd spots={[
                { at: [-5, 0, victory ? -20 : 36], count: 30, spread: 9, facing: Math.PI },
                { at: [5, 0, victory ? -10 : 46], count: 30, spread: 9, facing: Math.PI },
                { at: [0, 0, victory ? 4 : 58], count: 30, spread: 12, facing: Math.PI },
            ]} palette={['#5f5a47', '#6d6650', '#4f4c3f', '#3a3832']} kinds={MARCHERS} seed={41} march={victory ? 2.2 : 0.9} />}
            {victory && <>
                <Flag position={[-10, 0, -8]} kind="bavaria" height={9} size={1.3} />
                <Model build={cityCar} position={[12, .05, -28]} rotation={[0, 2.7, 0]} scale={2.4} roughness={.35} metalness={.25} grain="none" />
            </>}
            <hemisphereLight args={['#dfe3e6', '#6a6258', 0.24]} />
        </group>
    );
}

// ─── Interiors: the courtroom, the President's study, the Wolf's Lair ─────

const COURT_WINDOWS: Opening[] = [-16, -5.33, 5.33, 16].map(at => ({ at, y: 10.4, w: 4.75, h: 9.2 }));
const courtLook = (): RoomLook => ({ wall: '#d3c8ae', ceiling: '#e4dcc8', trim: '#4a3224', floor: planks('#6b4c36', 8, 10), polish: .5, panels: 'low', dado: '#573a29' });
const PARK: Planted[] = [[-30, -52, 20], [-12, -46, 24], [8, -58, 22], [24, -44, 21], [40, -60, 26], [-46, -66, 25], [1, -78, 27]].map(([x, z, tall], i) => ({ at: [x, 0, z], tall, species: i % 2 ? 'oak' : 'linden' }));

function Courtroom() {
    const look = useMemo(courtLook, []);
    const items = useMemo(() => [
        b(0, 2.2, -12.5, 30, 4.4, 5, '#4a3324'),
        b(0, 3.1, -10, 30, 6.2, 0.5, '#5a3e2b'),
        b(0, 6.3, -10, 30.6, 0.3, 1.2, '#6d4c34'),
        b(-15, 2, -1, 9, 4, 0.4, '#5a3e2b'),
        b(-19.4, 2, 1.5, 0.4, 4, 5, '#5a3e2b'),
        ...[6, 10, 14].flatMap((z) => [b(-8, 1.6, z, 14, 0.4, 2, '#5c4330'), b(10, 1.6, z, 14, 0.4, 2, '#5c4330'), ...[-8, 10].flatMap((x) => [
            b(x, 2.5, z + 1, 14, 2, 0.2, '#543a29'), b(x, 3.62, z + 1, 14.4, 0.22, 0.5, '#7a5338'), b(x, 1.5, z + 1.06, 14, 0.24, 0.3, '#6a4731'),
            ...[-7, -3.5, 0, 3.5, 7].map((d) => b(x + d, 2, z + 1.06, 0.3, 3.4, 0.32, '#6a4731')), b(x - 7.1, 1.9, z + 0.1, 0.3, 3.6, 2.4, '#6a4731'), b(x + 7.1, 1.9, z + 0.1, 0.3, 3.6, 2.4, '#6a4731'),
        ])]),
    ], []);
    // the middle chair stays empty: the player is the presiding judge
    const judges: Vec3[] = [[-8, 4.4, -12.6], [-4, 4.4, -12.6], [4, 4.4, -12.6], [8, 4.4, -12.6]];
    return (
        <group>
            <Room width={50} depth={32} height={26} look={look} back={COURT_WINDOWS} />
            <Wood trees={PARK} shadow />
            <Model build={oakDoors} position={[25, .2, 8]} rotation={[0, -Math.PI / 2, 0]} scale={4.2} roughness={.5} metalness={.05} grain="none" />
            <Model build={oakDoors} position={[-25, .2, 10]} rotation={[0, Math.PI / 2, 0]} scale={4.2} roughness={.5} metalness={.05} grain="none" />
            <Chandelier at={[-9, 26, 4]} scale={6} />
            <Chandelier at={[9, 26, 4]} scale={6} />
            <Batch items={items} shadow />
            {judges.map((at, i) => <PeriodFigure key={i} at={at} coat="#1d1e22" pose="seated" facing={0} scale={3} />)}
            <Bench/>
            {[-17, -14].map((x) => <PeriodFigure key={x} at={[x, 0.2, 1.4]} coat="#3a3631" facing={0.35} scale={3} />)}
            {[[-12, 6], [-6, 6], [4, 6], [12, 10], [-4, 14], [8, 14], [-12, 14]].map(([x, z], i) => (
                <PeriodFigure key={i} at={[x, 0.2, z]} coat={civilians[i % civilians.length]} pose="seated" facing={Math.PI} scale={3} />
            ))}
            <DispatchTable at={[8, 0.2, -3]} width={8} papers={6} />
            <TextPlate text="VOLKSGERICHT MÜNCHEN I" at={[0, 22.4, -15.6]} width={15} height={1.8} color="#4a3224" />
            <directionalLight position={[0, 24, -10]} intensity={0.9} color="#fff3dc" />
            <hemisphereLight args={['#f4e7cf', '#4b3a2c', 0.65]} />
        </group>
    );
}

/** Reichstag election results on the study wall: the Nazi share rises to July 1932, then falls. */
const ELECTION_SHARES = [2.6, 18.3, 37.3, 33.1];

function ElectionChart() {
    const items = useMemo(() => [
        b(22.5, 9.5, 7, 0.3, 8.4, 10.4, '#4b3427'),
        b(22.3, 9.5, 7, 0.1, 7.6, 9.6, '#efe6d0'),
        b(22.2, 6.3, 7, 0.1, 0.12, 8.4, '#3a3530'),
        ...ELECTION_SHARES.map((share, i) => b(22.2, 6.4 + share * 0.075, 10 - i * 2, 0.12, share * 0.15, 1.2, i === 3 ? '#9a3a30' : '#5a5148')),
    ], []);
    return <InstancedBoxes items={items} />;
}

const oakDoors = () => buildDoors('#5c3d2a');
const STUDY_WINDOW: Opening = { at: 0, y: 4.9, w: 8.4, h: 14.4 };
const studyLook = (): RoomLook => ({ wall: '#3e5b4b', ceiling: '#e2d8c2', trim: '#4e3527', floor: herringbone('#6f4a30'), polish: .32, panels: 'full', dado: '#4b3326' });
const STUDY: Place[] = [{ at: [0, 0.2, -9.2] }, { at: [-13, 0.2, 3.5], turn: 1.9 }, { at: [13.5, 0.2, 2.5], turn: -1.7 }];

function PresidentStudy() {
    const look = useMemo(studyLook, []);
    return (
        <group>
            <Room width={46} depth={30} height={24} look={look} back={[STUDY_WINDOW]} />
            <StudyDay />
            <Chandelier at={[0, 24, 3]} scale={5} />
            <Sash at={[0, STUDY_WINDOW.y, -15]} w={STUDY_WINDOW.w} h={STUDY_WINDOW.h} cols={4} rows={6} frame="#e6dcc4" />
            <Drapes at={[0, 3.4, -14.7]} w={STUDY_WINDOW.w} h={16.2} cloth="#74302a" />
            <Bookcase at={[-21.9, .2, -5.6]} turn={Math.PI / 2} w={14} h={15.5} seed={2} />
            <Bookcase at={[21.9, .2, -5.6]} turn={-Math.PI / 2} w={14} h={15.5} seed={3} />
            <Rug at={[0, .18, 2]} w={27} d={18} pattern={rug('#7a2f28', '#26333a', '#d2b27c')} />
            <Model build={oakDoors} position={[-23, .2, 9]} rotation={[0, Math.PI / 2, 0]} scale={4.6} roughness={.45} metalness={.05} grain="none" />
            <Painting at={[-11.4, 13, -14.7]} size={[6, 6.6]} seed={6} />
            <Painting at={[11.4, 13, -14.7]} size={[6, 6.6]} seed={11} />
            <Table at={[0, 0.2, -4]} long={13} deep={6.2} high={3.48} legs="drawers" wood="#4f3424" inset="#33473a" scale={4.5} />
            <Chairs style="leather" cloth="#5a2a24" frame="#3a2418" scale={4.4} places={STUDY} />
            <Model build={buildBankerLamp} position={[4.6, 3.7, -4.6]} rotation={[0, Math.PI, 0]} scale={5} roughness={0.35} metalness={0.2} grain="none" />
            <Flag position={[-15, 0.2, -11]} kind="weimar" height={15} size={1.7} />
            <ElectionChart />
            <directionalLight position={[0, 20, -18]} intensity={1.1} color="#fff0d6" />
            <pointLight position={[4.8, 7, -4]} intensity={18} distance={20} color="#ffd59a" />
            <pointLight position={[-6, 15, 8]} intensity={150} distance={44} color="#ffe3b8" />
            <hemisphereLight args={['#f6ead2', '#6a5442', 0.95]} />
        </group>
    );
}

const HUT_LEFT: Opening[] = [-10, -2, 6].map(at => ({ at, y: 4.6, w: 4.8, h: 6 }));
const HUT_BACK: Opening[] = [-12, 12].map(at => ({ at, y: 4.6, w: 5.4, h: 6 }));
const hutLook = (): RoomLook => ({ wall: '#f4ecdc', ceiling: '#c9bda4', trim: '#7b6146', floor: planks('#8a6d4e', 8, 9), polish: .62, boards: planks('#b9a486', 12, 9.6), cornice: false, beams: '#8d7253' });
const hutChairs: Place[] = [{ at: [-17, .2, -13], turn: .2 }, { at: [17.4, .2, -12.4], turn: -.5 }, { at: [19.6, .2, 2], turn: -1.6 }, { at: [19.6, .2, 6], turn: -1.5 }];

function BriefingHut({ blast }: { blast: 'none' | 'shielded' | 'full' }) {
    const look = useMemo(hutLook, []);
    const table = useMemo(() => {
        const items: Placement[] = [
            b(-6.5, 1.75, -2, 0.7, 3.5, 5.6, '#5b3d25'),
            b(6.5, 1.75, -2, 0.7, 3.5, 5.6, '#5b3d25'),
            b(-4, 4.04, -2.4, 9, 0.06, 5.6, '#cdbf8e', [0, 0.04, 0]),
            b(5, 4.06, -1.8, 8, 0.06, 5, '#b8c298', [0, -0.06, 0]),
            b(0, 4.1, -1, 1.2, 0.05, 0.8, '#ece2cc'),
        ];
        if (blast !== 'full') items.push(b(blast === 'shielded' ? 9.6 : 3.2, 0.95, blast === 'shielded' ? -1 : 1, 2.4, 1.6, 0.8, '#4a2f1f'));
        if (blast !== 'none') items.push(b(2, 0.6, 4, 6, 0.4, 1.5, '#6e4b2e', [0.2, 0.6, 0.3]), b(-8, 0.4, 6, 4, 0.3, 1.2, '#6e4b2e', [0, -0.8, 0.2]));
        return items;
    }, [blast]);
    const officers: [number, number, number][] = [[-9, -7, 0], [-4, -7, 0], [0, -7.2, 0], [4, -7, 0], [9, -7, 0], [-12, -2, 1.3], [12, -2, -1.3], [-7, 3, Math.PI], [-1, 3.4, Math.PI]];
    return (
        <group>
            <Room width={44} depth={32} height={15.4} look={look} back={HUT_BACK} left={HUT_LEFT} />
            {HUT_BACK.map(({ at, y, w, h }) => <Sash key={at} at={[at, y, -16]} w={w} h={h} cols={2} rows={3} frame="#7a6248" open />)}
            {HUT_LEFT.map(({ at, y, w, h }) => <Sash key={at} at={[-22, y, at]} turn={Math.PI / 2} w={w} h={h} cols={2} rows={3} frame="#7a6248" open />)}
            <Chairs style="plain" cloth="#5b4a36" frame="#7a5a3c" scale={3.2} places={hutChairs} />
            <Model build={hutDoors} position={[22, .2, 12]} rotation={[0, -Math.PI / 2, 0]} scale={3.3} roughness={.7} metalness={.03} grain="none" />
            <Batch items={table} shadow />
            <Table at={[0, 0, -2]} long={26} deep={7.4} high={3.96} wood="#6e4b2e" scale={4.6} />
            {officers.map(([x, z, f], i) => (
                <PeriodFigure key={i} at={[x, 0.2, z]} wardrobe="soldier" coat={i === 2 ? '#56594b' : '#62664f'} facing={f} scale={3}
                    pose={blast === 'none' ? (i === 2 ? 'lean' : 'stand') : i % 3 === 0 ? 'recoil' : 'stand'} />
            ))}
            <Grove positions={[[-34, 0, -14], [-40, 0, 0], [-36, 0, 14], [-12, 0, -34], [10, 0, -36], [26, 0, -32], [-28, 0, -30]]} style="forest" seed={17} />
            {blast !== 'none' && <>
                <SmokeColumn at={[1, 2, -2]} height={22} color="#5b5550" spread={1.6} />
                <Fire position={[2, 0.4, 1]} scale={1.6} />
            </>}
            <directionalLight position={[-30, 26, 10]} intensity={1.3} color="#fff4d8" />
            <hemisphereLight args={['#f2ecd6', '#4f4232', 0.6]} />
        </group>
    );
}

export function WeimarRoom({ room }: { room: 'court' | 'study' | 'hut' }) {
    const { id, line } = useStage();
    if (room === 'court') return <Courtroom />;
    if (room === 'study') return <PresidentStudy />;
    const blast = id === 'bomb-fails' ? (line > 0 ? 'shielded' : 'none') : id === 'bomb-kills' ? 'full' : 'none';
    return <BriefingHut blast={blast} />;
}

// ─── Berlin: the Reichstag (1933) and the Bendlerblock (1944) ─────────────

const hutDoors = () => buildDoors('#8a6c4a', '#55524c');

/** `imperial` flies the black-white-red flag the regime brought back in March 1933. */
function Reichstag({ burning, imperial = false }: { burning: boolean; imperial?: boolean }) {
    const dome = useMemo(() => {
        const shell = new LatheGeometry(CUPOLA.map(([r, y]) => new Vector2(r * Math.SQRT2 * REICHSTAG_METRE, y * REICHSTAG_METRE)), 4).toNonIndexed();
        shell.computeVertexNormals();
        return shell;
    }, []);
    useEffect(() => () => dome.dispose(), [dome]);
    return (
        <group>
            <Building key={burning ? 'fire' : 'day'} build={buildReichstag} at={[0, 0, -90]} courses={SANDSTONE} lit={burning ? 0.85 : 0.08} />
            <TextPlate text="DEM DEUTSCHEN VOLKE" at={[0, 24.2, -56.95]} width={22} height={1.8} color="#4a4336" />
            {/* the glass of the dome; its iron ribs belong to the building */}
            <mesh geometry={dome} position={[0, CUPOLA_FOOT * REICHSTAG_METRE, -90]} rotation={[0, Math.PI / 4, 0]}>
                <meshStandardMaterial color={burning ? '#ff9b3d' : '#7d9aa0'} emissive={burning ? '#ff6a1a' : '#000000'} emissiveIntensity={burning ? 1.4 : 0} roughness={0.12} metalness={0.35} transparent opacity={burning ? 0.92 : 0.62} side={DoubleSide} />
            </mesh>
            {[-41, 41].map((x) => <Flag key={x} position={[x, 39.2, -67]} kind={imperial ? 'german-empire' : 'weimar'} height={7} size={1.3} />)}
            {burning && <>
                {/* through the crown of the dome, round its foot and out of the windows */}
                <Fire position={[0, 49, -88]} scale={8} />
                <Fire position={[-8, 40, -77.5]} scale={5} />
                <Fire position={[7, 42, -78]} scale={5.5} />
                <Fire position={[13, 38, -84]} scale={4} />
                <Fire position={[-26.2, 13, -66]} scale={2.6} />
                <Fire position={[31.4, 13, -66]} scale={2.3} />
                <Fire position={[-41, 13, -57.8]} scale={2.4} />
                <SmokeColumn at={[0, 54, -90]} height={90} color="#2a2422" spread={3.4} count={20} />
                {/* the fire lights its own smoke and facade, and throws a fading glow over the lawn */}
                <Blaze />
            </>}
        </group>
    );
}

function Blaze() {
    const near = useRef<PointLight>(null), far = useRef<PointLight>(null);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime, flare = 1 + Math.sin(t * 7.3) * .07 + Math.sin(t * 11.9 + 1) * .06 + Math.sin(t * 2.1) * .08;
        if (near.current) near.current.intensity = 1500 * flare;
        if (far.current) far.current.intensity = 3900 * (2 - flare);
    });
    return <>
        <pointLight ref={near} position={[0, 50, -74]} intensity={1500} distance={95} color="#ff7a2a" />
        <pointLight ref={far} position={[4, 34, -34]} intensity={3900} distance={135} color="#ff8f45" />
    </>;
}

/** Hipped roof over a wing, its ridge along the longer side. */
function wingRoof(x: number, z: number, wide: number, deep: number, base: number, rise: number) {
    const w = wide / 2, d = deep / 2, along = wide > deep, inset = Math.min(w, d);
    const ridge: Vec3[] = along ? [[x - w + inset, base + rise, z], [x + w - inset, base + rise, z]] : [[x, base + rise, z - d + inset], [x, base + rise, z + d - inset]];
    const [p, q, r, s]: Vec3[] = [[x - w, base, z - d], [x + w, base, z - d], [x + w, base, z + d], [x - w, base, z + d]], [m, n] = ridge;
    const faces = along ? [[p, m, n], [p, n, q], [r, n, m], [r, m, s], [s, m, p], [q, n, r]] : [[p, m, q], [q, m, n], [q, n, r], [r, n, s], [s, n, m], [s, m, p]];
    const shape = new BufferGeometry();
    shape.setAttribute('position', new BufferAttribute(new Float32Array(faces.flat(2)), 3));
    shape.computeVertexNormals();
    return shape;
}

const saloonCar = () => buildSaloon('#4a1f22'), staffCar = () => buildSaloon('#3c4038'), cityCar = () => buildSaloon('#2c3a34', true);
const buildBendlerRoofs = () => mergeGeometries([
    wingRoof(0, -80, 100, 22, 27.8, 7.5), wingRoof(-40, -49, 20, 48, 27.8, 6.5), wingRoof(40, -49, 20, 48, 27.8, 6.5),
]);

/** The rest of the street and the blocks behind it: tenements in grey and ochre, four and five storeys, with gaps where bombs fell. */
const TIERGARTEN: House[] = [
    ...[-1, 1].flatMap(side => [0, 1, 2, 4, 5, 6].map((i): House => ({ at: [side * (63 + i * 19.6), 0, -30 - (i % 3) * 1.4], wide: 14.2, deep: 11, floors: 3 + (i + (side > 0 ? 1 : 0)) % 2, wall: ['#a89c86', '#978f82', '#b3a48a', '#8f8a80'][(i + (side > 0 ? 2 : 0)) % 4], trim: '#c4baa4', roof: '#54504d', balconies: i % 2 === 0, seed: i * 3 + side }))),
    ...[-4, -3, -2, -1, 0, 2, 3, 4].map((i): House => ({ at: [i * 26, 0, -128 - Math.abs(i % 3) * 5], wide: 18.6, deep: 12, floors: 4, wall: ['#9c9280', '#a69a86', '#8d877c'][Math.abs(i) % 3], trim: '#bdb39e', roof: '#4e4a48', seed: 40 + i })),
];

function Bendlerblock() {
    // bricks shaken loose by the bombing, swept into heaps against the walls
    const rubble = useMemo(() => [[-26, 24, 6], [31, 32, 7], [45, -22, 5], [-29, -30, 4]].flatMap(([x, z, wide], heap) => Array.from({ length: 70 }, (_, i) => {
        const roll = (n: number) => { const v = Math.sin(heap * 91.7 + i * 12.9 + n * 78.2) * 43758.5; return v - Math.floor(v); };
        const away = Math.sqrt(roll(1)) * wide, turn = roll(2) * 6.28, size = 0.5 + roll(3) * 0.9;
        return b(x + Math.cos(turn) * away, 0.15 + (1 - away / wide) * 1.7 * roll(4), z + Math.sin(turn) * away * 0.7, size * 1.4, size * 0.7, size, ['#8a5a48', '#7b746a', '#97897a', '#6f6b62'][i % 4], [roll(5), roll(6) * 3, roll(7)]);
    })), []);
    return (
        <group>
            <Building build={buildBendler} courses={SANDSTONE} lit={.12} />
            <Batch items={rubble} shadow />
            <Model build={buildBendlerRoofs} roughness={0.9} metalness={0} grain="none" both paint="#5a4f4c" />
            <Surface at={[0, 0.05, -45]} size={[64, 44]} kind="setts" tile={6} />
            <Grove positions={[[-19, 0, -56], [19, 0, -56], [-19, 0, -38], [19, 0, -38]]} seed={44} />
            <Model build={staffCar} position={[-24, .05, -22]} rotation={[0, .5, 0]} scale={2.3} roughness={.35} metalness={.25} grain="none" />
            <Model build={staffCar} position={[24, .05, -46]} rotation={[0, -1.5, 0]} scale={2.3} roughness={.35} metalness={.25} grain="none" />
            <Truck at={[24, .05, -31]} heading={-.25} color="#5b5f52" canvas="#6d6c58" />
            <Truck at={[-25, .05, -52]} heading={.1} color="#5b5f52" canvas="#6d6c58" />
            <Houses list={TIERGARTEN} metre={1.35} lit={.05} day={1} />
            <SmokeColumn at={[-70, 0, -160]} height={60} color="#4b4746" spread={2.2} />
            <SmokeColumn at={[122, 0, -70]} height={50} color="#59534e" spread={2} />
        </group>
    );
}

/** Torches carried above the marching column on the night of 30 January 1933. */
function Torches() {
    const spots = useMemo<Vec3[]>(() => Array.from({ length: 26 }, (_, i) => [-30 + i * 2.6 + (i % 3) * 0.5, 7.1 + (i % 4) * 0.25, 8 + (i % 5) * 2.6]), []);
    const poles = useMemo(() => spots.flatMap(([x, y, z]) => [b(x, y - 1.7, z, 0.13, 3.4, 0.13, '#3a2c20'), b(x, y - 0.12, z, 0.3, 0.5, 0.3, '#231a14')]), [spots]);
    const flames = useRef<InstancedMesh>(null), cores = useRef<InstancedMesh>(null);
    const tongue = useMemo(() => new LatheGeometry([[0, 0], [0.2, 0.1], [0.27, 0.32], [0.22, 0.62], [0.12, 0.95], [0.04, 1.25], [0, 1.4]].map(([r, y]) => new Vector2(r, y)), 9), []);
    useEffect(() => () => tongue.dispose(), [tongue]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime, o = new Object3D();
        spots.forEach(([x, y, z], i) => {
            const beat = Math.sin(t * 11 + i * 2.3) * 0.16 + Math.sin(t * 17.3 + i * 5.1) * 0.12;
            for (const [mesh, size] of [[flames.current, 1], [cores.current, 0.56]] as const) {
                o.position.set(x, y, z);
                o.rotation.set(0.12 * Math.sin(t * 7 + i), i, 0.2 + 0.14 * Math.sin(t * 5.7 + i * 1.7));
                o.scale.set(size * (1 - beat * 0.5), size * (1 + beat), size * (1 - beat * 0.5));
                o.updateMatrix();
                mesh?.setMatrixAt(i, o.matrix);
            }
        });
        for (const mesh of [flames.current, cores.current]) if (mesh) mesh.instanceMatrix.needsUpdate = true;
    });
    return (
        <group>
            <InstancedBoxes items={poles} />
            <instancedMesh ref={flames} args={[tongue, undefined, spots.length]} frustumCulled={false}><meshBasicMaterial color={[3.2, 0.95, 0.16]} transparent opacity={0.62} depthWrite={false} blending={AdditiveBlending} /></instancedMesh>
            <instancedMesh ref={cores} args={[tongue, undefined, spots.length]} frustumCulled={false}><meshBasicMaterial color={[4, 2.5, 0.9]} transparent opacity={0.9} depthWrite={false} blending={AdditiveBlending} /></instancedMesh>
            {[-22, 2, 26].map((x) => <pointLight key={x} position={[x, 10, 13]} intensity={620} distance={62} color="#ff9a44" />)}
        </group>
    );
}

export function Berlin({ variant }: { variant: '1933' | 'fire' | '1944' }) {
    const { id, ending } = useStage();
    const lawn = useMemo(() => groundNoise('#748656', [10, 8]), []);
    const lamps = useMemo<Vec3[]>(() => [[-30, 0, -36], [30, 0, -36], [-30, 0, -4], [30, 0, -4], [-30, 0, 28], [30, 0, 28]], []);
    const torchlight = id === 'torchlight';
    const marching = id === 'dictatorship' || torchlight;
    const burning = variant === 'fire' && !torchlight;
    const peaceful = ['golden-years', 'quiet-years', 'republic-holds', 'sa-crushed'].includes(id) || ending === 'republic-endures' || ending === 'republic-defended';
    const troops = id === 'army-rule' || ending === 'generals' || ending === 'generals-decree';
    if (variant === '1944') {
        const victory = id === 'valkyrie-wins' || ending === 'valkyrie';
        return (
            <group>
                <mesh receiveShadow position={[0, 0.03, -10]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[150, 150]} />
                    <meshStandardMaterial map={pavingTexture([30, 30])} color="#b3b1a8" roughness={0.95} />
                </mesh>
                <Surface at={[0, 0.045, 6]} size={[150, 22]} kind="setts" tile={6} />
                <Surface at={[0, 0.05, 40]} size={[20, 48]} kind="setts" tile={6} />
                <Bendlerblock />
                <Lamps points={lamps} height={8} />
                {id === 'bendler-battle' && <BendlerCourt />}
                {id !== 'bendler-battle' && id !== 'war-years' && <Crowd spots={[{ at: [-12, 0, -40], count: 14, spread: 10, facing: 0 }, { at: [14, 0, -36], count: 14, spread: 10, facing: 0 }]}
                    palette={victory ? ['#666b55', '#5d6150', '#707560'] : ['#34383b', '#2d3133', '#3f4346']} seed={63} troops />}
                {victory && <Flag position={[0, 26, -72]} kind="weimar" height={9} size={1.5} />}
                <hemisphereLight args={['#d7dade', '#5a5650', 0.22]} />
            </group>
        );
    }
    return (
        <group>
            <mesh receiveShadow position={[0, 0.04, -10]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[120, 90]} />
                <meshStandardMaterial map={lawn} color="#dfe6cc" roughness={1} />
            </mesh>
            <Surface at={[0, 0.07, -16]} size={[14, 76]} kind="gravel" tile={6} />
            <Surface at={[0, 0.06, -46]} size={[110, 12]} kind="gravel" tile={6} />
            <Reichstag burning={burning} imperial={(marching && !torchlight) || troops} />
            <Grove positions={[[-58, 0, -40], [-62, 0, -18], [-58, 0, 6], [-62, 0, 30], [58, 0, -40], [62, 0, -18], [58, 0, 6], [62, 0, 30], [-74, 0, -70], [76, 0, -72]]} seed={31} />
            <Lamps points={lamps} height={8} lit={variant === 'fire'} pools={variant === 'fire' ? .11 : undefined} />
            {burning && <>
                <Crowd spots={[{ at: [-18, 0, -20], count: 26, spread: 14, facing: Math.PI }, { at: [20, 0, -16], count: 26, spread: 14, facing: Math.PI }]} palette={civilians} seed={77} />
                <Model build={cityCar} position={[-9, .05, -40]} rotation={[0, .2, 0]} scale={2.4} roughness={.35} metalness={.25} grain="none" />
                <Model build={saloonCar} position={[10, .05, -42]} rotation={[0, -.3, 0]} scale={2.4} roughness={.35} metalness={.25} grain="none" />
            </>}
            {peaceful && <>
                <Crowd spots={[{ at: [-20, 0, -6], count: 16, spread: 14, facing: 0.4 }, { at: [18, 0, 4], count: 16, spread: 14, facing: -0.5 }, { at: [0, 0, 20], count: 10, spread: 10, facing: Math.PI }]} palette={civilians} seed={88} />
                <Model build={saloonCar} position={[-22, .05, -44]} rotation={[0, Math.PI / 2, 0]} scale={2.4} roughness={.35} metalness={.25} grain="none" />
                {id !== 'golden-years' && id !== 'quiet-years' && <Flag position={[0, 0.1, -30]} kind="weimar" height={14} size={1.8} />}
            </>}
            {troops && <Crowd spots={[{ at: [-10, 0, -34], count: 24, spread: 10, facing: 0 }, { at: [10, 0, -34], count: 24, spread: 10, facing: 0 }]} palette={['#5d6150', '#62664f']} seed={91} />}
            {marching && <Crowd spots={[{ at: [-6, 0, 10], count: 34, spread: 6, facing: Math.PI / 2 }, { at: [6, 0, 18], count: 34, spread: 6, facing: Math.PI / 2 }]} palette={brownShirts} seed={95} march={2.4} />}
            {torchlight && <Torches />}
            <hemisphereLight args={variant === 'fire' ? ['#6f80ad', '#23222a', 0.42] : ['#e4e7e6', '#5b5a4c', 0.2]} />
        </group>
    );
}
