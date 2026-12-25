/* Konopiště, Bohemia: the Archduke's rose garden in the July that stayed quiet, and the same garden under snow in December 1916.
   Laid out in metres; the terrace and the castle lie towards -z, the greenhouse to the east, the children's linden to the west. */
import { useEffect, useMemo } from 'react';
import { DoubleSide } from 'three';
import { Mood } from '../../look/Mood';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { callAhead } from '../../people/models';
import type { ClipName } from '../../people/clips';
import { Building } from '../Building';
import { buildChair } from '../joinery';
import { Model } from '../Model';
import { b, InstancedBoxes, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { groundNoise } from '../textures';
import { Many, type Placed } from '../ww2/Many';
import { buildBarrow, buildBasin, buildBrazier, buildBush, buildCastle, buildDrift, buildEdge, buildGreenhouse, buildPots, buildStandard, buildTeaTable, buildTerrace, buildWrapped, buildYew, HOUSE, TERRACE } from './konopisteKit';
import { buildBlackTourer } from './motors';
import { Surface } from './scenery';

/** Scene units for a metre: the usual size of the player's figure. */
export const M = 2.84;
/** A constant, so that the sky is set once. */
const LOW: [number, number, number] = [-90, 26, 60];
type Hour = 'day' | 'night' | 'dusk' | 'snow' | 'blue';

// ── the garden ──
const QUARTERS = [-1, 1].flatMap(sx => [-1, 1].map(sz => [sx * 6.4, sz * 7] as const));
const ROWS = [-3, 0, 3];
const spread = mulberry32(1914);
const BUSHES = QUARTERS.flatMap(([x, z], q) => ROWS.flatMap((dz, row) => Array.from({ length: 11 }, (_, i): Placed & { bed: number } => ({
    at: [x - 3 + i * .6 + (spread() - .5) * .12, .02, z + dz + (i % 2 ? .24 : -.24)], turn: spread() * 6, size: .86 + spread() * .3, bed: (q + row) % 3 }))));
const RED = BUSHES.filter(p => p.bed === 0), PALE = BUSHES.filter(p => p.bed === 1), PINK = BUSHES.filter(p => p.bed === 2);
const TALL: Placed[] = [-1, 1].flatMap(s => [-10.4, -7.8, -5.2, 5.2, 7.8, 10.4, 13].map((z, i): Placed => ({ at: [s * 2.35, 0, z], turn: i * 1.7 + s, size: .95 + (i % 3) * .05 })));
const EDGES: Placed[] = QUARTERS.flatMap(([x, z]) => ROWS.flatMap(dz => [-1, 1].flatMap(s => [
    ...Array.from({ length: 7 }, (_, i): Placed => ({ at: [x - 3 + i, 0, z + dz + s * .74], turn: i % 2 * Math.PI })), { at: [x + s * 3.5, 0, z + dz - .3], turn: Math.PI / 2 }, { at: [x + s * 3.5, 0, z + dz + .3], turn: -Math.PI / 2 },
])));
const YEWS: Placed[] = [[-11.6, -11.4], [11.6, -11.4], [-11.6, 13.6], [11.6, 13.6], [-5.4, -13.4], [5.4, -13.4], [-21, 16], [21, 16]].map(([x, z], i) => ({ at: [x, 0, z], turn: i, size: .95 + (i % 3) * .1 }));
const SOIL = QUARTERS.flatMap(([x, z]) => ROWS.map(dz => b(x, .05, z + dz, 7, .1, 1.4, '#4a3726')));
const DRIFTS: Placed[] = [...QUARTERS.flatMap(([x, z], q) => ROWS.map((dz, i): Placed => ({ at: [x + (i - 1) * .7, .03, z + dz + 1.3], size: 1.5 + ((q + i) % 3) * .4, turn: .1 * (i - q) }))), ...[-20, -12, -6, 6, 12, 20].map((x, i): Placed => ({ at: [x, 0, -16.2], size: 1.6 + (i % 2) * .5, turn: i * .1 }))];
const TREES = (snow: boolean): Planted[] => [
    [-15.6, 4, 9.5], [-24, -4, 13], [-27, 8, 14], [-22.5, 19, 12], [-12, 23, 11], [0, 27, 14], [11, 23, 12], [22, 21, 13], [28, 9, 14], [27, -6, 13], [-31, 16, 15], [33, 18, 15], [-7, 30, 15], [8, 31, 13], [-33, -10, 15], [36, -10, 14], [-20, 28, 14], [20, 29, 15],
].map(([x, z, tall], i) => ({ at: [x * M, 0, z * M], tall: tall * M, species: snow ? (i % 4 === 1 ? 'spruce' : 'bare') : i % 4 === 1 ? 'spruce' : i % 3 ? 'oak' : 'linden' }));
const CHAIRS: Placed[] = [[-14.9, 5.5, 0], [-13.2, 5.5, 0], [-13.8, 7.9, Math.PI]].map(([x, z, turn]) => ({ at: [x, 0, z], turn }));
const chair = () => buildChair('plain', '#e8e2d2', '#e4e0d4');

/** Six iron lamps along the walk; their light only changes its strength, never its number. */
const LAMPS: [number, number][] = [[-3.3, -10.6], [3.3, -10.6], [-3.3, 3.6], [3.3, 3.6]];

// ── the people ──
const p = (kind: string, x: number, z: number, facing: number, clip: ClipName, tint?: string, phase = 0, y = 0): Member => ({ kind, position: [x, y, z], facing, clip, tint, phase });
const CHILDREN = [p('boy', -14.9, 5.7, .1, 'sit', '#c9cfd6', 1), p('boy', -13.2, 5.7, -.1, 'sit', '#d8d2c2', 3)];
const GARDENER = p('cap-worker', 11.2, 3.4, 1.2, 'wait', '#7f7a62', 2);
const SCENES: Record<string, { hour: Hour; people: Member[] }> = {
    walk: { hour: 'day', people: [...CHILDREN, GARDENER, p('staff-1914', 5.2, -11, -1.2, 'think', '#8b98a6', 1), p('officer-1914', 6.4, -10.2, -1.7, 'wait', '#9aa6b2', 4), p('elder-coat', 13.4, -4.6, -1.5, 'sit', '#5b564c', 2), p('headscarf-woman', 9.3, 12.4, 2.4, 'crouch', '#b8a88c', 3)] },
    // the names go to Belgrade in one sealed letter
    letter: { hour: 'night', people: [p('coat-man', -1.1, 10.6, .1, 'wait', '#4a4438', 1), p('officer-1914', -1.7, 8.4, .5, 'idle', '#8b98a6', 3)] },
    leaving: { hour: 'day', people: [p('staff-1914', 1.6, 2.4, .1, 'stroll', '#8b98a6', 1), p('officer-1914', 2.9, 1.4, .1, 'stroll', '#9aa6b2', 2), GARDENER, p('headscarf-woman', -9.3, 12.4, 2.4, 'crouch', '#b8a88c', 3)] },
    august: { hour: 'dusk', people: [p('boy', -1.4, 6.4, 1.2, 'run', '#c9cfd6', 1), p('boy', 1.6, 8.4, -1.9, 'cheer', '#d8d2c2', 3), p('girl', 4.2, 6, -1.4, 'run', '#efe6da', 2), GARDENER, p('blouse-woman', -5.2, 3.2, 1.2, 'look', '#d8cfc0', 1)] },
    // the names go to the newspapers, with a date under them
    orders: { hour: 'day', people: [p('staff-1914', .9, -8.6, .2, 'argue', '#8b98a6', 1), p('officer-1914', -1.3, -7.4, 1.7, 'nod', '#9aa6b2', 2), p('officer-1914', 2.6, -7, -1.8, 'listen', '#8b98a6', 5), p('suit-hat', -2.4, -9.2, 1.3, 'listen', '#4b4a4c', 3)] },
    wires: { hour: 'night', people: [p('officer-1914', -.8, -11.2, .1, 'run', '#8b98a6', 1), p('coat-man', 1.8, -9.6, 3, 'wait', '#4a4438', 3), p('officer-1914', 4.4, 5.8, -2.4, 'talk', '#9aa6b2', 2)] },
    home: { hour: 'dusk', people: [p('soldier-1914', 7.4, 4.4, 1.9, 'wait', '#8d99a5', 1), GARDENER, p('headscarf-woman', 11.8, 4.7, -2.2, 'crouch', '#8f8571', 3)] },
    // ── December 1916 ──
    mourning: { hour: 'blue', people: [p('coat-man', 2.3, 6.6, 3, 'wait', '#33312f', 1), p('officer-1914', -2.6, -9.8, .4, 'idle', '#76828e', 2), p('officer-1914', 2.6, -9.8, -.4, 'idle', '#76828e', 5)] },
    descent: { hour: 'snow', people: [...[-1, 1].flatMap(s => [-9.6, -8, -6.4].map((z, i) => p(i === 1 ? 'staff-1914' : 'officer-1914', s * 2.7, z, -s * Math.PI / 2, 'idle', '#7f8b97', i * 2 + s)))] },
    winter: { hour: 'snow', people: [p('elder-coat', -8.8, .9, 1.9, 'talk', '#4d4a46', 1), p('winter-man', -7.4, -.6, -1, 'listen', '#5a4e3f', 3), p('coat-man', -7, 1.2, -2.2, 'talk2', '#3f434b', 5), p('staff-1914', 7.6, -10.4, -1.3, 'wait', '#7f8b97', 2), p('winter-man-2', 13.8, 9.4, -2.4, 'wait', '#56493a', 4), p('cap-worker', 8.2, 12.6, 2.4, 'crouch', '#6b6350', 1)] },
    signing: { hour: 'snow', people: [p('suit-elder', -2.6, -7.2, 1.7, 'look', '#3a3a40', 1), p('officer-1914', 2.9, -8.4, -1.2, 'idle', '#7f8b97', 4), p('suit-hat', -2.4, -9, 1.2, 'listen', '#33343a', 2)] },
    parting: { hour: 'blue', people: [p('elder-coat', -.9, 6.6, .1, 'stroll', '#4d4a46', 1), p('winter-man', .5, 5.6, -.1, 'stroll', '#5a4e3f', 3), p('coat-man', 1.4, 7, .1, 'stroll', '#3f434b', 2)] },
    thaw: { hour: 'day', people: [p('cap-worker', 4.6, 7.7, 2.8, 'crouch', '#7f7a62', 1), p('headscarf-woman', 7.6, 8, -2.6, 'crouch', '#a99a80', 3)] },
    refusal: { hour: 'snow', people: [p('winter-man-2', 3.4, 9, -2, 'wait', '#56493a', 2), p('officer-1914', -2.8, -8.8, .5, 'look', '#7f8b97', 4)] },
    ballot: { hour: 'blue', people: [p('officer-1914', .7, -10.6, .1, 'run', '#76828e', 1), p('suit-hat', -2.2, -6.4, .6, 'talk', '#33343a', 3), p('staff-1914', 2.9, -7, -.8, 'think', '#76828e', 2)] },
    delegates: { hour: 'snow', people: Array.from({ length: 26 }, (_, i) => { const row = Math.floor(i / 7), x = (i % 7 - 3) * 1.15 + (row % 2) * .5; return p(['winter-man', 'headscarf-woman', 'elder-coat', 'cap-man', 'winter-woman', 'coat-man', 'winter-man-2', 'cap-worker'][(i * 5 + row) % 8], x + Math.sin(i * 7) * .2, 4.8 + row * 1.5 + Math.cos(i * 3) * .25, Math.PI + (-x) * .05, (['listen', 'talk', 'look', 'nod', 'wait'] as const)[i % 5], ['#6a5a48', '#8a7c68', '#4d4a46', '#5c5346', '#7a6455'][i % 5], i * 1.3); }) },
};

/** Which moment the garden shows. In the films it changes with every line. */
const FILMS: Record<string, string[]> = {
    'names-in-a-letter': ['letter', 'leaving', 'august'], 'names-in-the-papers': ['orders', 'wires', 'home'],
    'old-emperor-dies': ['mourning', 'descent', 'winter'], 'oath-sworn': ['signing', 'parting', 'thaw'], 'votes-decreed': ['refusal', 'ballot', 'delegates'],
};
const momentOf = (id: string, line: number, winter: boolean) => FILMS[id]?.[Math.min(line, 2)] ?? (winter ? 'winter' : 'walk');

function Glass() {
    const { long, deep, eaves, ridge } = HOUSE, slope = Math.hypot(deep / 2, ridge - eaves), lean = Math.atan2(ridge - eaves, deep / 2);
    const pane = <meshPhysicalMaterial color="#cfe0dc" transparent opacity={.24} roughness={.06} metalness={0} side={DoubleSide} depthWrite={false} userData-grain="none" />;
    return <group>{[-1, 1].map(s => <group key={s}>
        <mesh position={[0, (eaves + .6) / 2, s * deep / 2]}><planeGeometry args={[long, eaves - .6]} />{pane}</mesh>
        <mesh position={[0, (eaves + ridge) / 2, s * deep / 4]} rotation-x={s * lean + Math.PI / 2}><planeGeometry args={[long, slope]} />{pane}</mesh>
    </group>)}</group>;
}

/** The three children of the couple, the Duchess, and who speaks with whom. */
function Company({ moment, winter }: { moment: string; winter: boolean }) {
    const at = { metre: 1 } as const, sophie = winter ? 'sophie-winter' : 'sophie';
    return <>
        {moment === 'walk' && <Crowd key="girl" members={[p('girl', -12.2, 6.9, -1.4, 'look', '#efe6da', 2)]} />}
        {moment === 'letter' && <Notable model="franz-ferdinand" at={[2.9, 0, 4]} facing={.75} clip="present" {...at} />}
        {moment === 'leaving' && <Notable model="franz-ferdinand" at={[-1.8, 0, -8.4]} facing={.4} clip="wait" {...at} />}
        {moment === 'august' && <><Notable model="franz-ferdinand" at={[-8.6, 0, 1.4]} facing={1.1} clip="look" {...at} /><Notable model={sophie} at={[-7.3, 0, .9]} facing={.8} clip="look" {...at} /></>}
        {moment === 'orders' && <Notable model="franz-ferdinand" at={[-.3, 0, -10.2]} facing={.3} clip="think" {...at} />}
        {moment === 'home' && <Notable model={sophie} at={[8.8, 0, 6.8]} facing={2.3} clip="listen" {...at} />}
        {moment === 'descent' && <><Notable model="franz-ferdinand" at={[-.6, 0, -10.6]} facing={.05} clip="walk" {...at} /><Notable model={sophie} at={[.5, 0, -10.9]} facing={-.05} clip="walk" {...at} /></>}
        {moment === 'signing' && <><Notable model="tisza" at={[-.9, 0, -7]} facing={1.5} clip="listen" {...at} /><Notable model="franz-ferdinand" at={[.7, 0, -7.2]} facing={-1.5} clip="talk" talking {...at} /></>}
        {moment === 'parting' && <Notable model="franz-ferdinand" at={[-1.4, 0, -8.8]} facing={.1} clip="wait" {...at} />}
        {moment === 'thaw' && <Notable model="franz-ferdinand" at={[3, 0, 9.4]} facing={1.9} clip="look" {...at} />}
        {moment === 'refusal' && <><Notable model="tisza" at={[1.4, 0, 6.4]} facing={.25} clip="walk" {...at} /><Notable model="franz-ferdinand" at={[-1.2, 0, -7.6]} facing={.1} clip="wait" {...at} /></>}
        {moment === 'ballot' && <Notable model="franz-ferdinand" at={[.2, 0, -7.6]} facing={-.3} clip="think" {...at} />}
        {moment === 'delegates' && <><Notable model="franz-ferdinand" at={[-.7, 0, 1.4]} facing={.1} clip="talk" talking {...at} /><Notable model={sophie} at={[1.1, 0, .9]} facing={0} clip="listen" {...at} /></>}
    </>;
}

const red = buildBush('#a3202c', '#7a121e', 11), pale = buildBush('#f1e6cf', '#e8cf9a', 12), pink = buildBush('#dc8f98', '#c4606f', 13), tall = buildStandard('#c43442', '#9a1a2a', 14);

export function Konopiste({ winter = false, visiting = false }: { winter?: boolean; visiting?: boolean }) {
    const { id, line } = useStage(), moment = momentOf(id, line, winter), { hour, people } = SCENES[moment];
    useEffect(() => callAhead((FILMS[id] ?? []).flatMap(m => SCENES[m].people.map(who => who.kind))), [id]);
    const night = hour === 'night' || hour === 'blue', snow = winter;
    const trees = useMemo(() => TREES(snow), [snow]);
    const lawn = useMemo(() => groundNoise(snow ? '#e4ebf2' : '#6f8748', [16, 16], 41, 'grass'), [snow]);
    const car = moment === 'letter' ? 1 : winter ? 2 : 0;
    return <group>
        {hour === 'night' && <Mood top="#0f1a34" horizon="#33456a" sun="#a9c0f0" night cover={.3} power={.42} film="night" />}
        {hour === 'blue' && <Mood top="#1b2947" horizon="#5b6c8e" sun="#b4c6ee" night cover={.5} power={.5} film="night" />}
        {hour === 'dusk' && <Mood horizon="#eec48c" sun="#ffcf90" cover={.3} sunAt={LOW} glare="#ffc98a" film="dusk" />}
        <Wood trees={trees} />
        <group scale={M}>
            <mesh rotation-x={-Math.PI / 2} position={[0, .012, 6]} receiveShadow><planeGeometry args={[88, 60]} /><meshStandardMaterial map={lawn} color={snow ? '#f4f7fb' : '#ffffff'} roughness={1} /></mesh>
            {!snow && <><Surface at={[0, .03, 1]} size={[4, 33]} kind="gravel" tile={5} /><Surface at={[0, .026, 0]} size={[31, 3.6]} kind="gravel" tile={5} />
                {[-1, 1].map(s => <Surface key={s} at={[s * 11.6, .022, 1]} size={[2.6, 31]} kind="gravel" tile={5} />)}{[-13.6, 14.6].map(z => <Surface key={z} at={[0, .02, z]} size={[26, 2.8]} kind="gravel" tile={5} />)}</>}
            {/* paths swept down to the frozen gravel */}
            {snow && <>{([[0, 1, 2.8, 32], [0, 0, 27, 2.2], [-11.6, 1, 1.8, 29], [11.6, 1, 1.8, 29], [0, -13.4, 25, 1.9], [0, 14.6, 25, 1.9]] as const).map(([x, z, w, d], i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[x, .018 + i * .003, z]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial color="#b3b0ab" roughness={.95} /></mesh>)}<Many build={buildDrift} items={DRIFTS} roughness={.9} /></>}
            <InstancedBoxes items={SOIL} clean />
            <Many build={buildEdge} items={EDGES} both /><Many build={buildYew} items={YEWS} both />
            {snow ? <Many build={buildWrapped} items={BUSHES} /> : <><Many build={red} items={RED} both roughness={.7} /><Many build={pale} items={PALE} both roughness={.7} /><Many build={pink} items={PINK} both roughness={.7} /><Many build={tall} items={TALL} both roughness={.7} /></>}
            <Model build={buildBasin} roughness={.8} metalness={0} grain="none" />
            <mesh position={[0, .34, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[2.34, 48]} /><meshStandardMaterial color={snow ? '#c3d2dc' : '#3d5c60'} roughness={snow ? .3 : .06} metalness={0} userData-grain="none" /></mesh>
            <Building build={buildTerrace} at={[0, 0, 0]} /><Building build={buildCastle} at={[0, TERRACE - .06, -31]} lit={night ? .62 : .1} day={night ? 0 : 1} />
            <group position={[17.6, 0, 3]} rotation-y={-Math.PI / 2}><Model build={buildGreenhouse} roughness={.6} metalness={.1} grain="none" /><Model build={buildPots} roughness={.8} metalness={0} grain="none" both /><Glass /></group>
            {!snow && <><Model build={buildTeaTable} position={[-14, 0, 6.6]} roughness={.6} metalness={0} grain="none" both /><Many build={chair} items={CHAIRS} /><Model build={buildBarrow} position={[13.3, 0, 5.2]} rotation={[0, 1.2, 0]} roughness={.8} metalness={0} grain="none" both /></>}
            {/* a slatted bench by the greenhouse, and the potting bench */}
            <InstancedBoxes items={BENCHES} shadow clean />
            {car > 0 && <Model build={buildBlackTourer} position={car === 1 ? [.5, 0, 9.6] : [14.2, 0, 11.4]} rotation={[0, car === 1 ? .12 : -2.6, 0]} roughness={.42} metalness={.2} />}
            {snow && <Model build={buildBrazier} position={[-10.2, 0, -8.6]} roughness={.6} metalness={.1} grain="none" />}
            {LAMPS.map(([x, z]) => <group key={`${x}${z}`} position={[x, 0, z]}><mesh position-y={1.25} castShadow><cylinderGeometry args={[.03, .06, 2.5, 8]} /><meshStandardMaterial color="#24282a" roughness={.6} /></mesh><mesh position-y={2.66}><sphereGeometry args={[.15, 14, 10]} /><meshBasicMaterial color={night ? '#ffdf9c' : '#cfd3cc'} toneMapped={!night} /></mesh></group>)}
            {!visiting && <Crowd key={moment} members={people} />}
            {!visiting && <Company moment={moment} winter={winter} />}
        </group>
        <pointLight position={[0, 3 * M, -9.4 * M]} color="#ffd08a" intensity={night ? 170 : 0} distance={52} decay={1.6} />
        <pointLight position={[2.6 * M, 2.8 * M, 5 * M]} color="#ffd08a" intensity={night ? 130 : 0} distance={46} decay={1.6} />
        <pointLight position={[-10.2 * M, 1.4 * M, -8.6 * M]} color="#ff9a4a" intensity={snow ? 90 : 0} distance={20} decay={1.7} />
    </group>;
}
const BENCHES = [...[-5.6, -4.6, -3.6].map(z => b(13.7, .24, z, .5, .48, .06, '#3a3d3a')), ...[0, .15, .3].map(d => b(13.55 + d, .5, -4.6, .11, .04, 2.4, '#e2ddd0')), ...[0, .16, .32].map(d => b(13.95, .72 + d, -4.6, .04, .11, 2.4, '#e2ddd0')),
    b(12.9, .86, 1.4, .8, .06, 1.7, '#8a7656'), ...[-.75, .75].flatMap(z => [-.32, .32].map(x => b(12.9 + x, .42, 1.4 + z, .07, .84, .07, '#77644a')))];
