import { Column } from '../../people/Column';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { Mood } from '../../look/Mood';
import { BoxGeometry } from 'three';
import { buildFieldGun, join, piece } from '../../battle/machines';
import { mulberry32 } from '../parts';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import { Building } from '../Building';
import { buildBrandenburg, buildSchloss, SANDSTONE } from '../europe/palaces';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Batch, Grove, Surface, type Placement } from './scenery';
import { Model } from '../Model';
import { buildLorry } from '../ww2/army';
import { Plume } from '../ww2/atmosphere';
import { Many, type Placed } from '../ww2/Many';
import { buildBag, buildMarkFour } from './frontKit';
import { buildBlackTourer, buildLandau, buildWineTourer } from './motors';
import { ForeignOffice, KaiserStudy, Spa, Wilhelmstrasse } from './rooms';


/** Blocks of flats and ministries along the avenue. */
const AVENUE: House[] = [-1, 1].flatMap((side) => ['#c3b294', '#d3c2a3', '#b3b4a4', '#cbb08c', '#bfb6a0', '#d2bf9c', '#b9a88c'].map((wall, i): House => ({
    at: [side * 43, 0, -27 + i * 16.9], turn: -side * Math.PI / 2, wide: 13, deep: 12.1, floors: 3 + (i + (side > 0 ? 1 : 0)) % 2, wall, trim: '#e0d3b8', roof: i % 3 ? '#596066' : '#66594f', balconies: i % 2 === 0, shop: i % 3 === 1 ? '#3b3f3a' : undefined, seed: i * 3 + side,
})));
const GATE = buildBrandenburg();

function Palace({ occupation }: { occupation: boolean }) {
    return <>
        <Building build={buildSchloss} at={[0, 0, -90]} courses={SANDSTONE} day={1} />
        {!occupation && <Flag position={[0, 41.2, -77]} kind="german-empire" height={4} size={0.54} />}
    </>;
}

function Gate() {
    return <group position={[0, 0, 112]} rotation={[0, Math.PI, 0]} scale={0.95}><Building build={GATE} /></group>;
}

const lorry = () => buildLorry('#6a6447', '#8c8262'), fieldGun = () => buildFieldGun('#6d7460');

const avenueTrees: Vec3[] = Array.from({ length: 10 }, (_, i): Vec3[] => [[-16.5, 0, -34 + i * 13], [16.5, 0, -31 + i * 13]]).flat();

function Avenue() {
    const beds: Placement[] = avenueTrees.map(([x, , z]) => ({ at: [x, 0.1, z], size: [4.45, 0.18, 6.25], color: '#7e7958' }));
    for (const side of [-1, 1]) {
        for (let z = -63; z < 110; z += 2.3) {
            beds.push({ at: [side * 12, 0.12, z], size: [0.32, 0.2, 2.26], color: '#aaa18d' });
        }
        for (let z = -54; z < 104; z += 25) {
            beds.push(
                { at: [side * 11.8, 1.35, z], size: [0.14, 2.64, 0.13], color: '#454845' },
                { at: [side * 11.8, 2.78, z], size: [0.31, 0.4, 0.3], color: '#c0ad84' },
                { at: [side * 11.8, 3.02, z], size: [0.43, 0.13, 0.41], color: '#41483f' },
            );
        }
    }
    return (
        <>
            <Surface at={[0, 0.061, 25]} size={[23.6, 195]} kind="setts" tile={10} />
            <Surface at={[-17.8, 0.08, 25]} size={[11.5, 192]} kind="limestone" />
            <Surface at={[17.8, 0.08, 25]} size={[11.5, 192]} kind="limestone" />
            <Surface at={[0, 0.081, -50]} size={[84, 24.1]} kind="limestone" tile={9} />
            <Batch items={beds} shadow />
            <Grove positions={avenueTrees} seed={18} />
        </>
    );
}

/** Units to the metre out on the avenue. */
const STREET = 1.72;
const MOTORS: Placed[] = [{ at: [8.6, .1, -34], turn: Math.PI, size: STREET }, { at: [-8.4, .1, 6], turn: .04, size: STREET }, { at: [8.4, .1, 44], turn: Math.PI, size: STREET }];
const CARRIAGES: Placed[] = [{ at: [-8.4, .1, -26], turn: .03, size: STREET }, { at: [8.5, .1, 12], turn: Math.PI - .03, size: STREET }];
const TEAMS: Member[] = CARRIAGES.flatMap(({ at: [x, y, z], turn = 0 }) => [-.5, .5].map((s, i): Member => ({ kind: i ? 'horse-dark' : 'horse', position: [x + s * STREET + Math.sin(turn) * 3.1 * STREET, y, z + Math.cos(turn) * 3.1 * STREET], facing: turn, clip: 'idle', phase: i + x })));
const AUDIENCE: Member[] = [
    { kind: 'victorian-gent', position: [2.3, .1, -54.6], facing: -2.2, clip: 'present', tint: '#4a4238' },
    { kind: 'staff-1914', position: [-1.6, .1, -59.4], facing: .5, clip: 'wait', phase: 2, tint: '#6c7262' }, { kind: 'officer-1914', position: [4.8, .1, -58], facing: -.9, clip: 'talk', phase: 1, tint: '#5f6c78' },
    { kind: 'officer-1914', position: [-9.4, .1, -51.6], facing: .9, clip: 'wait', phase: 3, tint: '#6c7262' }, { kind: 'coat-man', position: [-3.4, .1, -51.8], facing: -1.4, clip: 'wait', phase: 4, tint: '#4b4038' },
    ...[-13.5, -10.5, 10.5, 13.5].map((x, i): Member => ({ kind: 'pickelhaube', position: [x, .1, -66], facing: 0, clip: 'wait', phase: i, tint: '#5c6b7c' })),
    ...[-6, -4.2, 6.4, 8.2, 9.8].map((x, i): Member => ({ kind: ['victorian-woman', 'victorian-gent', 'coat-man', 'victorian-woman-2', 'boy'][i], position: [x, .1, -40.5 + i % 2], facing: Math.PI + (x > 0 ? .3 : -.3), clip: i % 2 ? 'talk' : 'look', phase: i * 1.3, tint: ['#e2d3c0', '#4c4640', '#5a5148', '#a9b4c0', '#6b5a4a'][i] })),
];

/** The forecourt on 5 July: the Kaiser hears Count Hoyos beside his car, with sentries at the gate. */
function Forecourt() {
    return <>
        <Model build={buildWineTourer} position={[-6.4, .1, -55]} rotation={[0, .5, 0]} scale={STREET} roughness={.4} />
        <Notable model="kaiser" at={[-.4, .1, -57]} facing={.7} metre={1.8} clip="talk" />
        <Crowd metre={STREET} members={AUDIENCE} />
    </>;
}
const RESERVISTS: Member[] = [
    ...Array.from({ length: 13 }, (_, i): Member => ({ kind: ['cap-man', 'coat-man', 'suit-man', 'cap-worker', 'suit-hat'][(i * 3) % 5], position: [9.4 + (i % 3) * 1.5 + Math.sin(i * 4) * .3, .1, 1 + Math.floor(i / 3) * 1.7], facing: -1.4 + (i % 4) * .5, clip: (['wait', 'talk', 'look', 'listen', 'breathe'] as const)[i % 5], phase: i * 1.3, tint: ['#5a5148', '#4b5058', '#6b5f4c', '#4c4640'][i % 4] })),
    { kind: 'officer-1914', position: [8.2, .1, 8.8], facing: 1.2, clip: 'present', phase: 2, tint: '#6c7262' }, { kind: 'headscarf-woman', position: [8.6, .1, -1.4], facing: .6, clip: 'look', phase: 1, tint: '#6d5f56' }, { kind: 'girl', position: [7.6, .1, -1.6], facing: .7, clip: 'wait', phase: 4, tint: '#a08a7c' },
    { kind: 'staff-1914', position: [-11, .1, -23.6], facing: 1.1, clip: 'present', phase: 1, tint: '#6c7262' }, { kind: 'officer-1914', position: [-9.4, .1, -24.6], facing: -.6, clip: 'listen', phase: 3, tint: '#5f6c78' }, { kind: 'officer-1914', position: [-12.4, .1, -25.2], facing: .7, clip: 'think', phase: 5, tint: '#6c7262' },
    { kind: 'staff-1914', position: [10.2, .1, -45], facing: -1.1, clip: 'think', phase: 1, tint: '#5f6b66' }, { kind: 'officer-1914', position: [6.6, .1, -51.6], facing: -.4, clip: 'wait', phase: 2, tint: '#6c7262' },
    ...[-2.6, 2.4].map((x, i): Member => ({ kind: 'pickelhaube', position: [x, .1, -59], facing: 0, clip: 'wait', phase: i, tint: '#5c6b7c' })),
];
/** Empty boxes for the clothes that the reservists will post home. */
const PARCELS: Placed[] = Array.from({ length: 12 }, (_, i): Placed => ({ at: [9.9 + (i % 3) * 1.5 + Math.sin(i * 4) * .3, .1, 1.5 + Math.floor(i / 3) * 1.7], size: STREET, turn: i * .7 }));
const parcel = () => join([piece(new BoxGeometry(.44, .24, .32), '#a98a5c', [0, .12, 0]), piece(new BoxGeometry(.45, .012, .03), '#d9ccaa', [0, .246, 0]), piece(new BoxGeometry(.03, .012, .33), '#d9ccaa', [0, .246, 0])]);
const NIGHT_LAMPS: Vec3[] = [[8, 6.4, 4], [-9, 6.4, -23], [7, 6.4, -47], [0, 7, -58]];
/** 1 August 1914 after dark: men with boxes, the railway section under a lamp, the palace door lit. */
function LastEvening({ on }: { on: boolean }) {
    return <>
        {on && <><Mood top="#101a33" horizon="#3b4766" sun="#a9bce6" night cover={.5} power={.42} film="night" />
            <Many build={parcel} items={PARCELS} /><Crowd metre={STREET} members={RESERVISTS} />
            {NIGHT_LAMPS.map(at => <mesh key={at[0]} position={at}><sphereGeometry args={[.3, 14, 10]} /><meshBasicMaterial color="#ffe0a0" toneMapped={false} /></mesh>)}</>}
        {NIGHT_LAMPS.map(at => <pointLight key={at[2]} position={at} color="#ffd08a" intensity={on ? 330 : 0} distance={38} decay={1.6} />)}
    </>;
}
function Traffic() {
    return <>
        <Many build={buildBlackTourer} items={MOTORS} roughness={.45} metalness={.15} />
        <Many build={buildLandau} items={CARRIAGES} roughness={.6} />
        <Crowd metre={STREET} members={TEAMS} />
    </>;
}

const TANKS: Placed[] = [{ at: [-4.6, .1, -40], turn: Math.PI - .12, size: 1.5 }, { at: [5.4, .1, -27], turn: Math.PI + .1, size: 1.5 }, { at: [-6.4, .1, -10], turn: Math.PI, size: 1.5 }, { at: [6.4, .1, 6], turn: Math.PI, size: 1.5 }];
const LORRIES: Placed[] = [{ at: [-6, .1, 14], turn: Math.PI, size: 1.5 }, { at: [6, .1, 24], turn: Math.PI, size: 1.5 }];
const BAGS: Placed[] = [-1, 1].flatMap(side => Array.from({ length: 42 }, (_, i): Placed => {
    const row = i < 18 ? 0 : i < 32 ? 1 : 2, n = i - [0, 18, 32][row];
    return { at: [side * (5.4 + row * .4 + n * .92), .28 + row * .42, -62 + Math.sin(n * .7) * .3], size: 1.05, turn: (n % 3 - 1) * .12, tint: ['#ffffff', '#ece2cc', '#dcd2bc'][i % 3] };
}));
const GUNS: Placed[] = [{ at: [-10, .1, -57.5], turn: .5, size: 1.7 }, { at: [11, .1, -56], turn: -2.4, size: 1.7, lean: [.12, 0, .1] }];
const RUINS: Placed[] = Array.from({ length: 34 }, (_, i): Placed => ({ at: [(i % 2 ? 1 : -1) * (13 + (i * 7.3) % 13), .1, -52 + (i * 11.7) % 84], size: .7 + (i * 3.1) % 1.1, turn: i * 1.9, tint: ['#a49a86', '#8f8473', '#b3a78f'][i % 3] }));
const BERLINERS: Member[] = Array.from({ length: 64 }, (_, i): Member => {
    const side = i % 2 ? 1 : -1, n = Math.floor(i / 2);
    return { kind: ['coat-man', 'coat-woman', 'cap-worker', 'headscarf-woman', 'elder-coat', 'victorian-woman-3', 'boy', 'cap-man'][(i * 5 + n) % 8], position: [side * (13.2 + (i * 1.7) % 3.4), .12, -49 + n * 1.9 + (i * .7) % 1], facing: -side * (Math.PI / 2 + .2 - (i % 5) * .08), clip: (['wait', 'look', 'think', 'listen', 'wait'] as const)[i % 5], phase: i * .83, tint: ['#5a5148', '#474c56', '#6b5a4a', '#54584c', '#6a4a44', '#7b715f', '#3f4048'][(i * 3 + n) % 7], size: .95 + (i % 4) * .03 };
});
const SURRENDER: Member[] = [
    { kind: 'staff-1914', position: [-1, .1, -57.4], facing: .1, clip: 'present', tint: '#6c7262' }, { kind: 'staff-1914', position: [-3, .1, -58.6], facing: .2, clip: 'wait', phase: 1, tint: '#656c60' }, { kind: 'staff-1914', position: [1.2, .1, -58.8], facing: -.1, clip: 'wait', phase: 2, tint: '#6c7262' },
    { kind: 'officer-1914', position: [-.8, .1, -52.6], facing: Math.PI, clip: 'wait', phase: 1, tint: '#8a7a58' }, { kind: 'officer-1914', position: [1.4, .1, -52.2], facing: Math.PI + .1, clip: 'talk', phase: 2, tint: '#6d86a8' }, { kind: 'officer-1914', position: [3.4, .1, -52.8], facing: Math.PI + .3, clip: 'wait', phase: 3, tint: '#837850' },
    ...Array.from({ length: 14 }, (_, i): Member => ({ kind: i < 7 ? 'adrian' : 'brodie', position: [(i < 7 ? -1 : 1) * (4.6 + (i % 7) * 1.25), .1, -53.8], facing: Math.PI, clip: 'wait', phase: i * .3, tint: i < 7 ? '#7f97b5' : '#8f8158' })),
];
const rubble = () => {
    const random = mulberry32(41);
    return join(Array.from({ length: 16 }, () => piece(new BoxGeometry(.2 + random() * .5, .14 + random() * .3, .2 + random() * .4), ['#ffffff', '#d8cbb8', '#c08a70'][Math.floor(random() * 3)], [(random() - .5) * 2.4, random() * .38, (random() - .5) * 2], [random(), random() * 3, random()])));
};

/** Spring 1919: Allied tanks and infantry on the avenue, and the last staff officers coming out to them. */
function Occupied() {
    return <>
        <Many build={buildMarkFour} items={TANKS} roughness={.8} />
        <Many build={lorry} items={LORRIES} roughness={.8} />
        <Many build={buildBag} items={BAGS} />
        <Many build={fieldGun} items={GUNS} roughness={.7} />
        <Many build={rubble} items={RUINS} />
        <Column kind="brodie" from={[2.6, 34]} to={[2.6, -48]} files={3} ranks={18} metre={STREET} tint="#8f8158" />
        <Column kind="adrian" from={[-1.8, 40]} to={[-1.8, -46]} files={3} ranks={16} metre={STREET} tint="#7f97b5" />
        <Crowd metre={STREET} members={BERLINERS} />
        <Crowd metre={STREET} members={SURRENDER} />
        <Flag position={[-8.4, 0, -55]} kind="france" height={8.4} size={.9} />
        <Flag position={[8.2, 0, -55]} kind="uk" height={8.4} size={.9} />
        <Flag position={[0, 41.2, -77]} kind="us-1917" height={4} size={.7} />
        <Plume position={[-26, 14, -96]} height={56} width={1.5} color="#3b3634" />
        <Plume position={[38, 12, -70]} height={46} width={1.3} color="#4a4442" delay={.4} />
        <Plume position={[-50, 10, -20]} height={40} width={1.2} color="#453f3c" delay={.7} />
    </>;
}

/** What the scene shows: the avenue, or one of the rooms. In the films it changes with the line. */
function useStage() {
    const beat = useExperience(s => s.beatId), line = useExperience(s => s.narrationIndex), ending = useExperience(s => s.ending?.id);
    if (beat === 'conference') return line < 2 ? 'london' : 'study';
    if (beat === 'ending') return ending === 'long-peace-belgrade' ? 'london' : ending === 'total-defeat' ? 'occupied' : 'avenue';
    if (beat === 'july-crisis') return line < 1 ? 'avenue' : 'study';
    return beat === 'crisis-choice' || beat === 'trains-choice' ? 'study' : beat === 'zimmermann-choice' ? 'ministry' : beat === 'armistice-choice' ? 'spa' : beat === 'last-stand' ? 'occupied' : 'avenue';
}

export function BerlinSet() {
    const beat = useExperience(s => s.beatId);
    const stage = useStage();
    const outside = stage === 'avenue' || stage === 'occupied', film = beat === 'july-crisis' || beat === 'conference';
    return (
        <group>
            <Houses list={AVENUE} metre={1.3} lit={.1} day={1} />
            {!outside && <Surface at={[0, .03, 0]} size={[90, 90]} kind="setts" tile={10} />}
            {(outside || beat === 'july-crisis') && <group visible={outside}>
                <Palace occupation={stage === 'occupied'} />
                <Gate />
                <Avenue />
                {stage !== 'occupied' && <>{beat !== 'explore-night-wires' && <Forecourt />}<Traffic /><LastEvening on={beat === 'explore-night-wires'} /></>}
                {stage === 'occupied' && <Occupied />}
            </group>}
            {stage === 'london' && <ForeignOffice />}
            {(stage === 'study' || film) && <group visible={stage === 'study'}><KaiserStudy alone={beat === 'conference'} /></group>}
            {stage === 'ministry' && <Wilhelmstrasse />}
            {stage === 'spa' && <Spa />}
        </group>
    );
}
