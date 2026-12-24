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
import { useMemo } from 'react';
import { BufferAttribute, BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec3 } from '../types';
import { Flag } from './civilwar';
import { Fire } from './parts';
import { Facade } from './greatwar';
import { Batch, Grove, Surface, type Placement } from './greatwar/scenery';
import { DispatchTable, PeriodFigure } from './greatwar/people';
import { Motorcar } from './greatwar/sarajevo';
import { groundNoise, pavingTexture } from './textures';
import { b, Column, Crowd, InstancedBoxes, Lamps, SmokeColumn, TextPlate, useStage, windowGrid } from './modern/kit';

const stone = '#d8cbb2';
const stoneDark = '#b9ab92';
const civilians = ['#3d3a36', '#58504a', '#6b5d4c', '#2f3338', '#7a6f5f', '#4a4e44'];
const policeGreen = '#3f5b4d';
const brownShirts = ['#7a5a36', '#6e5233', '#82603a'];

// ─── Munich, Odeonsplatz, November 1923 ────────────────────────────────────

function Feldherrnhalle() {
    const detail = useMemo(() => {
        const items: Placement[] = [];
        // three arches: piers between openings
        for (const x of [-19, -6.6, 6.6, 19]) items.push(b(x, 11, -46, 3.4, 22, 4, stone));
        // arch crowns
        for (const x of [-12.8, 0, 12.8]) {
            for (let i = 0; i < 9; i++) {
                const a = (i / 8) * Math.PI;
                items.push(b(x + Math.cos(a) * 4.6, 18 + Math.sin(a) * 4.2, -46, 1.4, 1.4, 4, stoneDark, [0, 0, a]));
            }
        }
        items.push(b(0, 24, -46, 42, 4, 4.4, stone));
        items.push(b(0, 26.4, -46, 43, 0.8, 5, stoneDark));
        // balustrade on top
        for (let x = -20; x <= 20; x += 1.6) items.push(b(x, 27.6, -45, 0.5, 1.6, 0.5, stone));
        items.push(b(0, 28.6, -45, 42, 0.5, 1, stone));
        // steps
        for (let i = 0; i < 4; i++) items.push(b(0, 0.25 + i * 0.5, -40 - i * 1.3, 44 - i, 0.5, 1.4, i % 2 ? stoneDark : stone));
        // back wall of the loggia
        items.push(b(0, 12, -56, 40, 24, 1.5, '#9c9079'));
        items.push(b(0, 2.2, -50, 40, 2.2, 10, '#c4b79d'));
        // lion plinths
        for (const x of [-15, 15]) items.push(b(x, 3.6, -41.5, 4, 2.4, 6, stoneDark));
        return items;
    }, []);
    return (
        <group>
            <Batch items={detail} shadow />
            {[-15, 15].map((x) => (
                <group key={x} position={[x, 4.8, -41.5]} rotation={[0, 0, 0]}>
                    <mesh castShadow position={[0, 1.4, -0.6]} scale={[1.2, 1.1, 2.4]}>
                        <sphereGeometry args={[1, 12, 8]} />
                        <meshStandardMaterial color="#8a8172" roughness={0.6} metalness={0.2} />
                    </mesh>
                    <mesh castShadow position={[0, 2.6, 1.4]} scale={[1.1, 1.2, 1.1]}>
                        <sphereGeometry args={[1, 12, 8]} />
                        <meshStandardMaterial color="#8a8172" roughness={0.6} metalness={0.2} />
                    </mesh>
                </group>
            ))}
            <Flag position={[-12, 29, -46]} kind="bavaria" height={8} size={1.4} />
            <Flag position={[12, 29, -46]} kind="weimar" height={8} size={1.4} />
        </group>
    );
}

function Residenz() {
    const items = useMemo(() => [
        b(-48, 13, 10, 28, 26, 110, '#d9cdb5'),
        b(-34, 26.5, 10, 1.2, 1, 110, stoneDark),
        b(-34, 1.2, 10, 1.4, 2.4, 110, '#b3a68c'),
        ...windowGrid({ axis: 'x', plane: -34, facing: 1, from: -40, to: 60, cols: 14, rows: 3, y0: 6, rowGap: 7, w: 2.6, h: 4.4, glass: '#5d6a6c', frame: '#ece2cb' }),
    ], []);
    return <Batch items={items} shadow />;
}

function Theatinerkirche() {
    const ochre = '#d6a447';
    const items = useMemo(() => [
        b(52, 17, -40, 22, 34, 30, ochre),
        b(40.6, 30, -40, 1.2, 2, 30, '#e7c37a'),
        b(40.6, 16, -40, 1, 1.2, 30, '#e7c37a'),
        ...[-58, -22].flatMap((z) => [
            b(50, 25, z, 10, 50, 10, ochre),
            b(50, 50.5, z, 11, 1.2, 11, '#e7c37a'),
        ]),
        ...windowGrid({ axis: 'x', plane: 41, facing: -1, from: -50, to: -30, cols: 3, rows: 2, y0: 9, rowGap: 12, w: 3, h: 6, glass: '#5b5148', frame: '#ecd29a' }),
        b(40.8, 5, -40, 0.6, 9, 5, '#5a4232'),
    ], []);
    return (
        <group>
            <Batch items={items} shadow />
            {[-58, -22].map((z) => (
                <group key={z} position={[50, 47, z]}>
                    <mesh castShadow position={[0, 4, 0]}>
                        <sphereGeometry args={[5.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
                        <meshStandardMaterial color="#5f7a69" roughness={0.6} metalness={0.25} />
                    </mesh>
                    <mesh castShadow position={[0, 10, 0]}>
                        <coneGeometry args={[1.2, 5, 10]} />
                        <meshStandardMaterial color="#5f7a69" roughness={0.6} metalness={0.25} />
                    </mesh>
                </group>
            ))}
            <mesh castShadow position={[64, 36, -40]}>
                <cylinderGeometry args={[9, 9, 10, 20]} />
                <meshStandardMaterial color={ochre} roughness={0.8} />
            </mesh>
            <mesh castShadow position={[64, 41, -40]}>
                <sphereGeometry args={[9.4, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#5f7a69" roughness={0.6} metalness={0.25} />
            </mesh>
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
            <Residenz />
            <Theatinerkirche />
            {[-6, 20].map((z, i) => (
                <Facade key={z} position={[54, 0, z + 6]} rotation={-Math.PI / 2} width={24} height={20 + (i % 2) * 4} depth={14} color={['#d9c8a8', '#cdbb98', '#e0d2b4'][i]} roof="#7b4a37" rows={4} cols={6} />
            ))}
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
                <Motorcar at={[-26, 0, -30]} angle={0.4} scale={1.9} />
            </group>}
            {column && <Crowd spots={[
                { at: [-5, 0, victory ? -20 : 36], count: 30, spread: 9, facing: Math.PI },
                { at: [5, 0, victory ? -10 : 46], count: 30, spread: 9, facing: Math.PI },
                { at: [0, 0, victory ? 4 : 58], count: 30, spread: 12, facing: Math.PI },
            ]} palette={['#5f5a47', '#6d6650', '#4f4c3f', '#3a3832']} seed={41} march={victory ? 2.2 : 0.9} />}
            {victory && <>
                <Flag position={[-10, 0, -8]} kind="bavaria" height={9} size={1.3} />
                <Motorcar at={[8, 0, -30]} angle={Math.PI} scale={1.9} />
            </>}
            <hemisphereLight args={['#dfe3e6', '#6a6258', 0.45]} />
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
            <TextPlate text="VOLKSGERICHT MÜNCHEN I" at={[0, 13, -14.9]} width={7.4} height={1.4} color="#e9dcc0" />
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
    const desk = useMemo(() => [
        b(-2, 3.72, -3.4, 2.4, 0.08, 1.7, '#ece2cc', [0, 0.2, 0]),
        b(1.4, 3.72, -3, 2.1, 0.08, 1.5, '#e4d7b8', [0, -0.1, 0]),
        b(4.8, 3.95, -5.4, 0.4, 0.6, 0.4, '#2b2a28'),
    ], []);
    return (
        <group>
            <Room width={46} depth={30} height={24} look={look} back={[STUDY_WINDOW]} />
            <Wood trees={PARK} shadow />
            <Sash at={[0, STUDY_WINDOW.y, -15]} w={STUDY_WINDOW.w} h={STUDY_WINDOW.h} cols={4} rows={6} frame="#e6dcc4" />
            <Drapes at={[0, 3.4, -14.7]} w={STUDY_WINDOW.w} h={16.2} cloth="#74302a" />
            <Bookcase at={[-21.9, .2, -5.6]} turn={Math.PI / 2} w={14} h={15.5} seed={2} />
            <Bookcase at={[21.9, .2, -5.6]} turn={-Math.PI / 2} w={14} h={15.5} seed={3} />
            <Rug at={[0, .18, 2]} w={27} d={18} pattern={rug('#7a2f28', '#26333a', '#d2b27c')} />
            <Model build={oakDoors} position={[-23, .2, 9]} rotation={[0, Math.PI / 2, 0]} scale={4.6} roughness={.45} metalness={.05} grain="none" />
            <Painting at={[-11.4, 13, -14.7]} size={[6, 6.6]} seed={6} />
            <Painting at={[11.4, 13, -14.7]} size={[6, 6.6]} seed={11} />
            <Batch items={desk} shadow />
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
    const glass = burning ? '#ff9b3d' : '#5c6a70';
    const body = useMemo(() => [
        b(0, 14, -90, 96, 28, 46, '#bfb39b'),
        ...[-41, 41].flatMap((x) => [-67, -113].flatMap((z) => [b(x, 19, z, 16, 38, 16, '#b3a78f'), b(x, 38.6, z, 17, 1.2, 17, '#9d927c')])),
        b(0, 28.6, -90, 98, 1.2, 48, '#a99d86'),
        b(0, 1.2, -66, 98, 2.4, 2, '#a99d86'),
        // portico
        b(0, 24.6, -61, 34, 3.2, 8, '#c7bba3'),
        b(0, 1.2, -60, 36, 2.4, 10, '#b5a990'),
        ...Array.from({ length: 6 }, (_, i) => b(0, 0.25 + i * 0.5, -53 + i * 1.1, 36 - i, 0.5, 1.2, i % 2 ? '#a99d86' : '#b8ac93')),
    ], []);
    const windows = useMemo(() => [
        ...windowGrid({ axis: 'z', plane: -67, facing: 1, from: -30, to: -18, cols: 3, rows: 2, y0: 9, rowGap: 9, w: 3, h: 5.4, glass, frame: '#d8cdb4' }),
        ...windowGrid({ axis: 'z', plane: -67, facing: 1, from: 18, to: 30, cols: 3, rows: 2, y0: 9, rowGap: 9, w: 3, h: 5.4, glass, frame: '#d8cdb4' }),
        ...windowGrid({ axis: 'z', plane: -59, facing: 1, from: -41, to: -41, cols: 1, rows: 3, y0: 8, rowGap: 9, w: 3.4, h: 5, glass, frame: '#c8bca3' }),
        ...windowGrid({ axis: 'z', plane: -59, facing: 1, from: 41, to: 41, cols: 1, rows: 3, y0: 8, rowGap: 9, w: 3.4, h: 5, glass, frame: '#c8bca3' }),
    ], [glass]);
    return (
        <group>
            <Batch items={body} shadow />
            <InstancedBoxes items={windows} glow={burning ? 0.9 : 0} />
            {Array.from({ length: 6 }, (_, i) => <Column key={i} at={[-13 + i * 5.2, 2.4, -58]} height={20.6} radius={1.2} color="#cfc4ad" />)}
            <mesh castShadow position={[0, 28.4, -58.6]} rotation={[0, 0, 0]} scale={[17, 5, 1]}>
                <coneGeometry args={[1, 1, 3, 1]} />
                <meshStandardMaterial color="#c7bba3" roughness={0.8} />
            </mesh>
            <TextPlate text="DEM DEUTSCHEN VOLKE" at={[0, 24.4, -56.9]} width={22} height={1.8} color="#4a4336" />
            {/* the glass and iron dome over the plenary hall */}
            <mesh castShadow position={[0, 33, -90]}>
                <boxGeometry args={[26, 8, 26]} />
                <meshStandardMaterial color="#b3a78f" roughness={0.8} />
            </mesh>
            <mesh position={[0, 37, -90]}>
                <sphereGeometry args={[12.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color={glass} emissive={burning ? '#ff6a1a' : '#000000'} emissiveIntensity={burning ? 1.4 : 0} roughness={0.25} metalness={0.4} transparent opacity={burning ? 0.92 : 0.82} />
            </mesh>
            <mesh position={[0, 37, -90]}>
                <sphereGeometry args={[12.7, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#2f3434" wireframe roughness={0.5} />
            </mesh>
            {[-41, 41].map((x) => <Flag key={x} position={[x, 39.2, -67]} kind={imperial ? 'german-empire' : 'weimar'} height={7} size={1.3} />)}
            {burning && <>
                <Fire position={[0, 36, -90]} scale={9} />
                <Fire position={[-8, 34, -84]} scale={5} />
                <Fire position={[9, 34, -86]} scale={5.5} />
                <Fire position={[-24, 19, -66.5]} scale={2.6} />
                <Fire position={[24, 10, -66.5]} scale={2.2} />
                <SmokeColumn at={[0, 46, -90]} height={90} color="#2a2422" spread={3.4} count={20} />
                <pointLight position={[0, 46, -82]} intensity={260} distance={110} color="#ff7a2a" />
            </>}
        </group>
    );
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

const buildBendlerRoofs = () => mergeGeometries([
    wingRoof(0, -80, 100, 22, 27.8, 7.5), wingRoof(-40, -49, 20, 48, 27.8, 6.5), wingRoof(40, -49, 20, 48, 27.8, 6.5),
]);

function Bendlerblock() {
    const stone = '#aaa495', wing = '#a39d8e', trim = '#c2bbaa', glass = '#2f393d';
    const body = useMemo(() => {
        const row = { rows: 4, y0: 6.4, rowGap: 5.6, h: 3.4, glass, frame: trim };
        const courses = [2.9, 9.6, 15.2, 20.8];
        return [
            b(0, 13, -80, 96, 26, 18, stone),
            b(-40, 13, -50, 16, 26, 44, wing),
            b(40, 13, -50, 16, 26, 44, wing),
            // plinth, string courses and cornice run round the whole court
            ...courses.flatMap((y, i) => {
                const out = i ? 0.35 : 0.8, tall = i ? 0.42 : 0.7;
                return [
                    b(0, y, -71 + out / 2, 64, tall, out, trim),
                    ...[-1, 1].flatMap((side) => [
                        b(side * (32 - out / 2), y, -49.5, out, tall, 43, trim),
                        b(side * 40, y, -28 + out / 2, 16 + out * 2, tall, out, trim),
                    ]),
                ];
            }),
            b(0, 26.9, -80, 99.6, 1.8, 21.6, trim), b(-40, 26.9, -49, 19.6, 1.8, 47.6, trim), b(40, 26.9, -49, 19.6, 1.8, 47.6, trim),
            // corner stones, alternately long and short
            ...[-48, -32, 32, 48].flatMap((x) => Array.from({ length: 18 }, (_, i) => b(x, 1.2 + i * 1.42, -28, i % 2 ? 1.5 : 2.3, 1.3, i % 2 ? 2.3 : 1.5, i % 3 ? '#b3ad9d' : '#a8a292'))),
            ...windowGrid({ ...row, axis: 'z', plane: -71, facing: 1, from: -27, to: -9, cols: 4, w: 2.4 }),
            ...windowGrid({ ...row, axis: 'z', plane: -71, facing: 1, from: 9, to: 27, cols: 4, w: 2.4 }),
            ...windowGrid({ ...row, axis: 'z', plane: -71, facing: 1, from: -4.2, to: 4.2, cols: 3, rows: 2, y0: 17.6, w: 2.2 }),
            ...windowGrid({ ...row, axis: 'x', plane: -32, facing: 1, from: -66, to: -32, cols: 7, w: 2.4 }),
            ...windowGrid({ ...row, axis: 'x', plane: 32, facing: -1, from: -66, to: -32, cols: 7, w: 2.4 }),
            ...[-40, 40].flatMap((x) => windowGrid({ ...row, axis: 'z' as const, plane: -28, facing: 1, from: x - 4.7, to: x + 4.7, cols: 3, w: 2.2 })),
            // the portal: steps, pilasters, balcony and tall doors
            b(0, 7.4, -70.4, 13, 14.8, 1.8, '#b5ae9d'), b(0, 6, -69.4, 6.2, 11.4, 0.5, '#241f1b'),
            b(-1.5, 5.6, -69.1, 2.8, 10.4, 0.3, '#4a3a2b'), b(1.5, 5.6, -69.1, 2.8, 10.4, 0.3, '#4a3a2b'),
            ...[-5.2, -3.9, 3.9, 5.2].map((x) => b(x, 6.6, -69.2, 0.9, 13.2, 0.9, trim)),
            b(0, 14.1, -68.6, 14.4, 1.1, 4.2, trim), b(0, 15.9, -66.8, 14, 0.35, 0.4, trim),
            ...Array.from({ length: 15 }, (_, i) => b(-6.65 + i * 0.95, 15.1, -66.8, 0.3, 1.5, 0.3, '#b0a998')),
            ...Array.from({ length: 4 }, (_, i) => b(0, 0.25 + i * 0.32, -65.4 - i * 0.9, 13 - i * 0.8, 0.5 + i * 0.02, 5 - i * 0.6, '#9d978a')),
            // dormers and chimneys
            ...[-26, -13, 0, 13, 26].flatMap((x) => [b(x, 30, -72.6, 3, 3.2, 3.6, '#8f897c'), b(x, 30.1, -70.75, 1.8, 2, 0.12, glass), b(x, 31.8, -72.4, 3.6, 0.4, 4.4, '#4d4a4a')]),
            ...[-34, -7, 7, 34].map((x) => b(x, 35, -81, 1.8, 5.5, 1.4, '#7c4f40')),
            ...[-40, 40].map((x) => b(x, 34, -52, 1.6, 5, 1.4, '#7c4f40')),
        ];
    }, []);
    // bricks shaken loose by the bombing, swept into heaps against the walls
    const rubble = useMemo(() => [[-26, 24, 6], [31, 32, 7], [45, -22, 5], [-29, -30, 4]].flatMap(([x, z, wide], heap) => Array.from({ length: 70 }, (_, i) => {
        const roll = (n: number) => { const v = Math.sin(heap * 91.7 + i * 12.9 + n * 78.2) * 43758.5; return v - Math.floor(v); };
        const away = Math.sqrt(roll(1)) * wide, turn = roll(2) * 6.28, size = 0.5 + roll(3) * 0.9;
        return b(x + Math.cos(turn) * away, 0.15 + (1 - away / wide) * 1.7 * roll(4), z + Math.sin(turn) * away * 0.7, size * 1.4, size * 0.7, size, ['#8a5a48', '#7b746a', '#97897a', '#6f6b62'][i % 4], [roll(5), roll(6) * 3, roll(7)]);
    })), []);
    return (
        <group>
            <Batch items={body} shadow />
            <Batch items={rubble} shadow />
            <Model build={buildBendlerRoofs} roughness={0.9} metalness={0} grain="none" both paint="#5a4f4c" />
            <Surface at={[0, 0.05, -45]} size={[64, 44]} kind="setts" tile={6} />
            <Grove positions={[[-19, 0, -56], [19, 0, -56], [-19, 0, -38], [19, 0, -38]]} seed={44} />
            <Motorcar at={[-24, 0.1, -20]} angle={0.5} scale={1.5} />
            <Motorcar at={[23, 0.1, -44]} angle={-1.6} scale={1.5} />
            <SmokeColumn at={[-70, 0, -110]} height={60} color="#4b4746" spread={2.2} />
            <SmokeColumn at={[90, 0, -40]} height={50} color="#59534e" spread={2} />
        </group>
    );
}

/** Torches carried above the marching column on the night of 30 January 1933. */
function Torches() {
    const flames = useMemo(() => Array.from({ length: 26 }, (_, i) => b(-30 + i * 2.6 + (i % 3) * 0.5, 7.4 + (i % 4) * 0.25, 8 + (i % 5) * 2.6, 0.45, 0.8, 0.45, i % 2 ? '#ffb347' : '#ff8a2a')), []);
    const poles = useMemo(() => flames.map((flame) => b(flame.at[0], 5.6, flame.at[2], 0.14, 3, 0.14, '#3a2c20')), [flames]);
    return (
        <group>
            <InstancedBoxes items={poles} />
            <InstancedBoxes items={flames} glow={2.2} />
            {[-22, 0, 22].map((x) => <pointLight key={x} position={[x, 9, 14]} intensity={90} distance={46} color="#ff9a3c" />)}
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
                    <meshStandardMaterial map={pavingTexture([12, 12])} color="#8d867a" roughness={0.95} />
                </mesh>
                <Bendlerblock />
                <Lamps points={lamps} height={8} />
                {id !== 'bendler-battle' && id !== 'war-years' && <Crowd spots={[{ at: [-12, 0, -40], count: 14, spread: 10, facing: 0 }, { at: [14, 0, -36], count: 14, spread: 10, facing: 0 }]}
                    palette={victory ? ['#666b55', '#5d6150', '#707560'] : ['#34383b', '#2d3133', '#3f4346']} seed={63} />}
                {victory && <Flag position={[0, 26, -72]} kind="weimar" height={9} size={1.5} />}
                <hemisphereLight args={['#d7dade', '#5a5650', 0.45]} />
            </group>
        );
    }
    return (
        <group>
            <mesh receiveShadow position={[0, 0.04, -10]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[120, 90]} />
                <meshStandardMaterial map={lawn} color="#7d8e5c" roughness={1} />
            </mesh>
            <Surface at={[0, 0.07, -16]} size={[14, 76]} kind="gravel" tile={6} />
            <Surface at={[0, 0.06, -46]} size={[110, 12]} kind="gravel" tile={6} />
            <Reichstag burning={burning} imperial={(marching && !torchlight) || troops} />
            <Grove positions={[[-58, 0, -40], [-62, 0, -18], [-58, 0, 6], [-62, 0, 30], [58, 0, -40], [62, 0, -18], [58, 0, 6], [62, 0, 30], [-74, 0, -70], [76, 0, -72]]} seed={31} />
            <Lamps points={lamps} height={8} lit={variant === 'fire'} />
            {burning && <>
                <Crowd spots={[{ at: [-18, 0, -20], count: 26, spread: 14, facing: Math.PI }, { at: [20, 0, -16], count: 26, spread: 14, facing: Math.PI }]} palette={civilians} seed={77} />
                <Motorcar at={[-8, 0, -40]} angle={0.2} scale={2} taxi />
                <Motorcar at={[10, 0, -42]} angle={-0.3} scale={2} taxi />
            </>}
            {peaceful && <>
                <Crowd spots={[{ at: [-20, 0, -6], count: 16, spread: 14, facing: 0.4 }, { at: [18, 0, 4], count: 16, spread: 14, facing: -0.5 }, { at: [0, 0, 20], count: 10, spread: 10, facing: Math.PI }]} palette={civilians} seed={88} />
                <Motorcar at={[-20, 0, -44]} angle={Math.PI / 2} scale={2} moving />
                {id !== 'golden-years' && id !== 'quiet-years' && <Flag position={[0, 0.1, -30]} kind="weimar" height={14} size={1.8} />}
            </>}
            {troops && <Crowd spots={[{ at: [-10, 0, -34], count: 24, spread: 10, facing: 0 }, { at: [10, 0, -34], count: 24, spread: 10, facing: 0 }]} palette={['#5d6150', '#62664f']} seed={91} />}
            {marching && <Crowd spots={[{ at: [-6, 0, 10], count: 34, spread: 6, facing: Math.PI / 2 }, { at: [6, 0, 18], count: 34, spread: 6, facing: Math.PI / 2 }]} palette={brownShirts} seed={95} march={2.4} />}
            {torchlight && <Torches />}
            <hemisphereLight args={variant === 'fire' ? ['#6a5a6e', '#2a1d18', 0.35] : ['#e4e7e6', '#5b5a4c', 0.45]} />
        </group>
    );
}
