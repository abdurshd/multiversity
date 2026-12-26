/* Two harbours of the peace of 1940. Harwich in July rain: the quay where ten thousand children had come ashore, and a list with their
   names. Scapa Flow in May 1941: the Home Fleet at its buoys, with steam up and nowhere to go. In metres on a quay above the water;
   the sea lies towards -z. */
import { useEffect, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Mood } from '../../look/Mood';
import { Sea } from '../../look/Sea';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { callAhead } from '../../people/models';
import type { ClipName } from '../../people/clips';
import { Building } from '../Building';
import { Fire } from '../Flames';
import { Flag } from '../civilwar';
import { Surface } from '../greatwar/scenery';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Model } from '../Model';
import { TextPlate, useStage } from '../modern/kit';
import { Puddles } from '../Puddles';
import { buildDestroyer, buildFreighter } from '../ships';
import { buildLorry, buildStores } from './army';
import { Told } from '../../look/Told';
import { buildBattleship, buildBench, buildCrane, buildEdgeWall, buildFireDrum, buildGangway, buildHills, buildKitbag, buildListTable, buildShed, buildSmack, buildSuitcase, buildTeaStall, buildToy } from './harbourKit';
import { Many, type Placed } from './Many';

/** Scene units for a metre, and the height of the quay in scene units. */
export const M = 2.84;
export const QUAY = 8.5;
const EDGE = -6, WATER = (.7 - QUAY) / M;
/** A constant, so that the sky is set once. */
const LOW: [number, number, number] = [-90, 20, -50];
type Hour = 'grey' | 'evening' | 'night' | 'clear';

const p = (kind: string, x: number, z: number, facing: number, clip: ClipName, tint?: string, phase = 0, y = 0): Member => ({ kind, position: [x, y, z], facing, clip, tint, phase });
const NAVY = '#2f3a52';
const COATS = ['#5a5148', '#46505c', '#6b5a48', '#4d4a46', '#5c5f52', '#6a4f48'];
/** People who came with one suitcase each: children by themselves, mothers, old men, students. */
const WAITING: Member[] = [
    p('girl', -10.6, 3.7, 1.5, 'sit', '#8a5a52', 1), p('boy', -10.6, 4.5, 1.6, 'sit', '#5b6674', 3), p('girl', -10.6, 7.6, 1.5, 'sit', '#5c6f78', 5), p('girl', -10.6, 8.4, 1.4, 'sit', '#93796a', 2),
    ...([[-7.6, 5.4], [-6.7, 4.8], [-7.2, 6.4], [-5.2, 9.6], [-4.3, 9], [-4.6, 10.4], [-7.9, 12.6], [-6.8, 13.2], [-2.2, -.6], [-3.1, -1.2], [-2.9, .3], [-5.6, .5], [-6.4, -.6], [4.4, 14.4], [5.2, 13.6], [11.4, 4.4], [12.2, 5.2], [10.9, 5.7]] as const).map(([x, z], i) =>
        p(['scarf-woman', 'elder-coat', 'girl', 'skirt-woman', 'boy', 'suit-hat', 'utility-woman', 'coat-man', 'girl'][i % 9], x, z, [.7, -1, 2.6, 1, -1.2, 2.9][i % 6], (['wait', 'listen', 'look', 'talk', 'breathe', 'wait'] as const)[i % 6], COATS[(i * 5) % 6], i * 1.7)),
];
const QUEUE = (from: number): Member[] => Array.from({ length: 17 }, (_, i) => p(['girl', 'scarf-woman', 'boy', 'elder-coat', 'girl', 'skirt-woman', 'boy'][i % 7], from + Math.sin(i * 2.1) * .28, -2.4 + i * .92, Math.PI, i % 3 ? 'trudge' : 'wait', COATS[(i * 5) % 6], i * 1.3));
const ABOARD: Member[] = [-5, -2.4, -1.2, 3.6, 5, 6.2, 8, 9.4].map((x, i) => p(['girl', 'boy', 'skirt-woman', 'elder-coat', 'girl', 'scarf-woman', 'boy', 'coat-man'][i], x, -8.5, 0, i % 3 ? 'look' : 'wait', COATS[i % 6], i, 1.72));
const TARS = (n: number, z: number, clip: ClipName): Member[] => Array.from({ length: n }, (_, i) => p('sailor', (i - (n - 1) / 2) * 1.05, z, Math.PI, clip, NAVY, i * .7));

const SCENES: Record<string, { hour: Hour; people: Member[] }> = {
    quay: { hour: 'grey', people: [...WAITING, p('police', 2.4, -2.8, .3, 'wait', '#3c4452', 1), p('police', -12.2, 1, 1.4, 'look', '#3c4452', 4), p('tailored-woman', 9.9, 9.2, -1.6, 'present', '#4e6350', 2), p('sailor', 7.8, -3.6, .2, 'look', NAVY, 3)] },
    // the list is handed in
    names: { hour: 'evening', people: [p('police', .6, 4.4, -1.2, 'present', '#3c4452', 1), p('police', 6.4, 8.6, -2.4, 'wait', '#3c4452', 5), ...Array.from({ length: 9 }, (_, i) => p(['elder-coat', 'suit-hat', 'girl', 'skirt-woman', 'boy', 'coat-man', 'suit-man', 'scarf-woman', 'elder-coat'][i], -3.4 + i * 1.05, 6.2 + Math.sin(i * 2) * .25, 1.3, i % 4 === 1 ? 'look' : 'trudge', COATS[i % 6], i * 1.1))] },
    empty: { hour: 'night', people: [] },
    question: { hour: 'grey', people: [p('police', 11.6, -2, -1, 'wait', '#3c4452', 2)] },
    // the list is lost
    boarding: { hour: 'night', people: [...QUEUE(1), ...ABOARD, p('sailor', 2.2, -3.4, -1.2, 'urge', NAVY, 1), p('coat-man', -.4, -3.2, 1.2, 'nod', '#2e3238', 3)] },
    sailed: { hour: 'night', people: [p('tailored-woman', -1.4, -4.6, Math.PI, 'look', '#4e6350', 2), p('police', 3.2, -4.4, Math.PI - .2, 'breathe', '#3c4452', 1)] },
    ashes: { hour: 'evening', people: [p('police', .6, 5.4, 1.95, 'breathe', '#3c4452', 2)] },
    // ── Scapa Flow ──
    anchorage: { hour: 'clear', people: [p('officer', -2.6, -3.2, 2.8, 'look', '#2b3444', 1), p('officer', -1.4, -3.5, -2.7, 'talk', '#2b3444', 3), p('sailor', 4.4, -3.8, 2.9, 'look', NAVY, 2), p('sailor', 5.3, -3.4, -2.8, 'talk2', NAVY, 5), p('sailor', -7.2, 1.6, 1.2, 'wait', NAVY, 4), p('sailor', 8.9, 3.4, -1.6, 'carry', NAVY, 1)] },
    signal: { hour: 'evening', people: [...TARS(14, -4.4, 'cheer'), p('officer', -8.6, -3.6, 2.6, 'aim', '#2b3444', 1)] },
    convoy: { hour: 'grey', people: [] },
    landfall: { hour: 'clear', people: [...Array.from({ length: 34 }, (_, i) => p(['coat-man', 'utility-woman', 'boy', 'cap-man', 'tailored-woman', 'girl', 'suit-hat', 'scarf-woman'][(i * 3) % 8], -9.5 + (i % 12) * 1.6 + Math.sin(i * 5) * .3, 1.4 + Math.floor(i / 12) * 1.3 + Math.cos(i * 3) * .3, Math.PI + Math.sin(i) * .2, (['cheer', 'clap', 'look', 'cheer', 'talk'] as const)[i % 5], COATS[(i * 5) % 6], i * .8)), ...[-4, -2.6, -1.2, 2.8, 4.2].map((x, i) => p('sailor', x, -3.4 + (i % 2) * .5, .1, i % 2 ? 'walk' : 'cheer', NAVY, i))] },
    ashore: { hour: 'grey', people: [...Array.from({ length: 16 }, (_, i) => p('sailor', (i % 2 - .5) * 1.5, -2.6 + Math.floor(i / 2) * 1.5, .05, 'trudge', NAVY, i * .43)), p('officer', -3.4, 2, 1.5, 'breathe', '#2b3444', 2)] },
    inspectors: { hour: 'grey', people: [p('suit-hat', 1.2, -2.2, 2.6, 'present', '#5e6168', 1), p('suit-hat', 2.4, -2.8, 2.9, 'look', '#6b6a62', 3), p('coat-man', -.4, -4, 2.5, 'think', '#54575c', 5), p('officer', -4.4, -1.4, 1.5, 'breathe', '#2b3444', 2), p('officer', -5.4, -.6, 1.4, 'breathe', '#2b3444', 4), p('sailor', -6.3, .6, 1.4, 'wait', NAVY, 1)] },
    boat: { hour: 'night', people: [p('sailor', 1.4, -8.35, .4, 'urge', NAVY, 1, WATER + 1.1), p('cap-man', 2.8, -8.5, -.3, 'wait', '#4a4a44', 3, WATER + 1.1), p('sailor', 4.8, -8.4, .2, 'crouch', NAVY, 4, WATER + 1.2), p('sailor', 2.2, -4.7, Math.PI, 'crouch', NAVY, 2), p('officer', 3.6, -4.4, Math.PI - .3, 'look', '#2b3444', 5)] },
};
const FILMS: Record<string, string[]> = {
    'list-handed-over': ['names', 'empty', 'question'], 'list-lost': ['boarding', 'sailed', 'ashes'],
    'fleet-sails': ['signal', 'convoy', 'landfall'], 'fleet-stays': ['ashore', 'inspectors', 'boat'],
};

const BENCHES: Placed[] = [4.1, 8, 11.9, 15.8].map(z => ({ at: [-10.7, 0, z], turn: Math.PI / 2 }));
const CASES: Placed[] = [[-9.6, 3.6, .4], [-9.7, 4.6, 1.1], [-9.5, 7.5, .2], [-9.8, 8.6, .9], [-9.6, 11.7, .5], [-7.9, 4.6, 0], [-6.3, 5.6, 1.3], [-5.6, 9.3, .3], [-4.9, 11, 1.8], [-7.5, 13.6, .7], [-2.4, .6, .2], [-3.6, -.6, 1.2], [-6.1, .3, .1], [4.9, 14.6, 2], [11.6, 6.3, .8], [12.8, 4.6, 2.4], [-10.1, 15.6, .4], [-10, 16.2, .5]].map(([x, z, turn], i) => ({ at: [x, 0, z], turn, size: .82 + (i * 7 % 5) * .08, tint: ['#7a5a3c', '#5a4030', '#8a7250', '#43525e', '#6a3a34'][i * 3 % 5] }));
const LEFT: Placed[] = CASES.filter((_, i) => i % 2 === 0 || i > 14);
const BAGS: Placed[] = Array.from({ length: 16 }, (_, i) => ({ at: [(i % 2 - .5) * 1.5 + .38, .55, -2.75 + Math.floor(i / 2) * 1.5], size: .8, tint: '#c9c0a4', lean: [0, 0, -.3] }));
const PILES: Placed[] = [[13.6, 11, .3], [15.4, 12.4, 1.2], [14.2, 13.8, 2.2], [18.8, 9.4, .8], [-6.4, 18.6, 2]].map(([x, z, turn], i) => ({ at: [x, 0, z], turn, size: 1.05 + (i % 2) * .15 }));
const POOLS = [[-2, 8, 2.6, 1.6], [3.4, 5.6, 3, 1.4], [-5, 2.8, 1.8, 1.1], [7.4, 12.4, 2.4, 1.5], [1, 13, 1.7, 1.2], [6.6, -1.6, 2.8, 1], [-8.2, -2, 2.4, 1.2], [12.4, 1.2, 2.2, 1.3]] as const;
const TOWN: House[] = Array.from({ length: 14 }, (_, i): House => ({ at: [(i - 6.5) * 11 * M, 0, (52 + (i % 3) * 1.4) * M], turn: Math.PI, wide: 10.6, deep: 9, floors: 1 + (i % 4 === 1 ? 1 : 0), wall: ['#8a5747', '#a08468', '#7f5546', '#b3a488'][i % 4], trim: '#d8d0bd', roof: '#54504f', pitched: true, seed: 40 + i }));
const LINE: Placed[] = [[-330, -420, .2], [-40, -520, .1], [300, -470, -.15]].map(([x, z, turn]) => ({ at: [x, WATER, z], turn: Math.PI / 2 + turn }));
const SCREEN: Placed[] = [[-170, -200, 1.2], [110, -230, 1.9], [230, -330, 1.4], [-260, -300, 1.7]].map(([x, z, turn]) => ({ at: [x, WATER, z], turn }));
const AT_SEA: Placed[] = [[-60, -230, 0], [-110, -470, .02], [-150, -720, -.02]].map(([x, z, turn]) => ({ at: [x, WATER, z], turn: Math.PI + turn }));
const ESCORT: Placed[] = [[70, -260, .05], [40, -560, 0], [-240, -380, .04], [130, -430, 0]].map(([x, z, turn]) => ({ at: [x, WATER, z], turn: Math.PI + turn }));
const steamer = () => buildFreighter(false), lorry = () => buildLorry('#4c5148', '#6a6c58'), stores = () => buildStores(7), destroyer = () => buildDestroyer();

/** Ships ride the swell a little. */
function Afloat({ children, at, turn = 0, size = 1 }: { children: ReactNode; at: [number, number, number]; turn?: number; size?: number }) {
    const ref = useRef<Group>(null);
    useFrame(({ clock }) => { const t = clock.elapsedTime; if (ref.current) { ref.current.position.y = at[1] + Math.sin(t * .7) * .06; ref.current.rotation.z = Math.sin(t * .5) * .006; } });
    return <group ref={ref} position={at} rotation-y={turn} scale={size}>{children}</group>;
}

export function Harbour1940({ north = false, visiting = false }: { north?: boolean; visiting?: boolean }) {
    const { id, line } = useStage(), moment = FILMS[id]?.[Math.min(line, 2)] ?? (north ? 'anchorage' : 'quay'), { hour, people } = SCENES[moment];
    useEffect(() => callAhead((FILMS[id] ?? []).flatMap(m => SCENES[m].people.map(who => who.kind))), [id]);
    const night = hour === 'night', dark = night || hour === 'evening', wet = !north;
    const sailing = moment === 'convoy' || moment === 'landfall', away = moment === 'sailed' || moment === 'ashes' || moment === 'question';
    const berth = !away && !north;
    const cases = moment === 'quay' || moment === 'names' ? CASES : moment === 'empty' || moment === 'question' ? LEFT : null;
    return <group>
        {night && <Mood top="#0f1826" horizon="#34445a" sun="#9fb6dd" night cover={.6} power={.4} film="night" />}
        {hour === 'evening' && <Mood top="#33425c" horizon="#8d8791" sun="#d9b48c" cover={.62} sunAt={LOW} glare="#d8b08a" film="dusk" power={.75} />}
        <Sea y={.7} z={-900} size={3200} depth={1860} color={north ? '#2f5262' : '#4a5f62'} calm={!north} />
        <group position={[0, QUAY, 0]}>
            <Surface at={[0, 0, 26 * M]} size={[160 * M, 64 * M]} kind={north ? 'gravel' : 'setts'} tile={9} />
            {!north && <Houses list={TOWN} metre={M} lit={dark ? .3 : .06} day={dark ? 0 : 1} />}
            {!visiting && wet && !away && <Told fall="rain" much={.75} wet={1} pools={.46} way={200} wind={1} />}
            <group scale={M}>
                <mesh position={[0, -2.1, 26]}><boxGeometry args={[159.6, 4, 63.6]} /><meshStandardMaterial color="#5b5f5c" /></mesh>
                <group position={[0, 0, EDGE + .9]}><Model build={buildEdgeWall} roughness={.8} metalness={0} grain="none" /></group>
                {wet && <Puddles pools={POOLS} height={.012} color="#66727a" opacity={.75} />}
                <Building build={buildShed} at={[-14, 0, 13]} turn={Math.PI / 2} lit={dark ? .7 : .25} day={dark ? 0 : 1} />
                <TextPlate text={north ? 'LYNESS  ·  NAVAL STORES' : 'HARWICH  ·  PARKESTON QUAY'} at={[-10.46, 4.63, 13]} rotation={[0, Math.PI / 2, 0]} width={9.4} height={.32} color="#22303a" background="#ece6d4" font="600 26px Georgia, serif" />
                <Many build={buildCrane} items={CRANES} roughness={.65} metalness={.2} grain="metal" />
                <Many build={buildBench} items={BENCHES} /><Many build={stores} items={PILES} roughness={.75} />
                {cases && <Many key={moment} build={buildSuitcase} items={cases} roughness={.7} />}
                {(moment === 'quay' || moment === 'names') && <Model build={buildListTable} position={[5.4, 0, 1.4]} rotation={[0, .2, 0]} roughness={.65} metalness={0} grain="none" />}
                {moment === 'quay' && <Model build={buildTeaStall} position={[8.8, 0, 9.2]} rotation={[0, -Math.PI / 2, 0]} roughness={.5} metalness={.15} grain="none" />}
                {(moment === 'empty' || moment === 'question') && <Model build={buildToy} position={[-8.8, 0, 5.4]} rotation={[0, .7, 0]} scale={1.25} roughness={.95} metalness={0} grain="none" />}
                {moment === 'ashes' && <Model build={buildFireDrum} position={[-1.4, 0, 1.8]} roughness={.8} metalness={.1} grain="none" />}
                {!north && <Model build={lorry} position={moment === 'names' ? [8.4, 0, 6] : [17, 0, 16.4]} rotation={[0, moment === 'names' ? Math.PI / 2 : 2.5, 0]} roughness={.7} metalness={.1} />}
                {berth && <><Afloat at={[14, WATER, EDGE - 8.3]} turn={Math.PI / 2} size={.72}><Model build={steamer} roughness={.6} metalness={.1} /></Afloat>
                    <Model build={buildGangway} position={[1, .93, EDGE + .4]} rotation={[.32, 0, 0]} roughness={.75} metalness={0} grain="none" /></>}
                {away && moment !== 'question' && <Afloat at={moment === 'ashes' ? [60, WATER, -170] : [7, WATER, -64]} turn={.9} size={.72}><Model build={steamer} roughness={.6} metalness={.1} /></Afloat>}
                {north && <><Model build={buildHills} roughness={1} metalness={0} grain="none" /><Many key={sailing ? 'sea' : 'buoys'} build={buildBattleship} items={sailing ? AT_SEA : LINE} roughness={.62} metalness={.15} grain="metal" /><Many key={sailing ? 'e' : 's'} build={destroyer} items={sailing ? ESCORT : SCREEN} roughness={.62} metalness={.15} grain="metal" />
                    {moment === 'landfall' && <Afloat at={[14, WATER, EDGE - 8]} turn={Math.PI / 2}><Model build={destroyer} roughness={.62} metalness={.15} /></Afloat>}
                    {(moment === 'boat' || moment === 'anchorage') && <Afloat at={[3.4, WATER, EDGE - 2.8]} turn={Math.PI / 2}><Model build={buildSmack} roughness={.7} metalness={0} grain="none" /></Afloat>}
                    {moment === 'ashore' && <Many build={buildKitbag} items={BAGS} />}</>}
                {!visiting && people.length > 0 && <Crowd key={`people-${moment}`} members={people} />}
                {!visiting && id !== 'explore-harwich' && (moment === 'quay' || moment === 'names') && <Notable model="rathbone" at={moment === 'quay' ? [-1.2, 0, 4.6] : [-4.8, 0, 3.2]} facing={moment === 'quay' ? .3 : .9} clip={moment === 'quay' ? 'wait' : 'look'} />}
                {!visiting && moment === 'question' && <Notable model="rathbone" at={[-8.2, 0, 6.6]} facing={-2.4} clip="think" />}
                {!visiting && moment === 'names' && <Notable model="witness-london-1940" at={[5.1, 0, .5]} facing={-.3} clip="look" />}
                {!visiting && moment === 'boarding' && <Notable model="witness-london-1940" at={[-1, 0, 1.4]} facing={2.2} clip="look" />}
                {!visiting && moment === 'sailed' && <Notable model="rathbone" at={[.2, 0, -4.7]} facing={Math.PI} clip="look" />}
                {!visiting && moment === 'ashes' && <Notable model="witness-london-1940" at={[-.7, 0, 2.5]} facing={-2.3} clip="think" />}
                {LAMPS.map(([x, z]) => <group key={`${x}${z}`} position={[x, 0, z]}><mesh position-y={2.6} castShadow><cylinderGeometry args={[.06, .1, 5.2, 10]} /><meshStandardMaterial color="#353c3e" roughness={.6} /></mesh><mesh position={[0, 5.14, -.42]}><boxGeometry args={[.08, .08, .9]} /><meshStandardMaterial color="#353c3e" /></mesh><mesh position={[0, 5.02, -.84]}><sphereGeometry args={[.17, 14, 10]} /><meshBasicMaterial color={dark ? '#ffe3a8' : '#c2c6bf'} toneMapped={!dark} /></mesh></group>)}
            </group>
            {/* always lit, below the ground until it is needed: a lamp that comes and goes makes every surface compile anew */}
            {wet && <Fire position={moment === 'ashes' ? DRUM : HIDDEN} scale={.62} />}
            {north && moment !== 'convoy' && <Flag position={[-9 * M, 0, -4 * M]} kind="uk" height={9 * M} size={1.5} />}
            <pointLight position={[-4 * M, 4.7 * M, 1.6 * M]} color="#ffd79a" intensity={dark ? 700 : 0} distance={62} decay={1.6} />
            <pointLight position={[6 * M, 4.7 * M, 6 * M]} color="#ffd79a" intensity={dark ? 620 : 0} distance={62} decay={1.6} />
            <pointLight position={[-1.4 * M, 1.4 * M, 1.8 * M]} color="#ff9a4a" intensity={moment === 'ashes' ? 120 : 0} distance={26} decay={1.7} />
        </group>
    </group>;
}
const CRANES: Placed[] = [{ at: [17.4, 0, -1.1] }, { at: [46, 0, -1.1], turn: .3 }, { at: [-34, 0, -1.1], turn: -.2 }];
const DRUM: [number, number, number] = [-1.4 * M, .74 * M, 1.8 * M], HIDDEN: [number, number, number] = [0, -90, 0];
const LAMPS: [number, number][] = [[-4, 2.4], [6, 6.8], [-6, 17], [20, 4], [-24, 2.4], [36, 4]];
