/* Juno's control room: a wall of light, a stage under a crown of coils, desks with people at work and server aisles behind glass. */
import { useEffect, useMemo } from 'react';
import { BackSide } from 'three';
import { Extra } from '../../people/Figures';
import type { Placement } from '../greatwar/scenery';
import { GlowBoxes, JunoOrb, Sign, TODAY_PEOPLE } from '../helix';
import { Model } from '../Model';
import { b, Crowd, InstancedBoxes, useStage } from '../modern/kit';
import { buildSwitch, buildSwitchDown } from '../modern/offSwitch';
import { buildCrown, buildDais, buildDesk, buildLectern, buildRack, buildTaskChair, deskScreens, type Lit } from './fit';
import { floorPlan } from './floor';
import { LedWall, RackLamps, Screens, type WallMood } from './Glow';
import { Many, type Spot } from './Many';

/** Scene units in a metre. */
const M = 4.4;
const HIGH = 6.1, SIDE = 6.5, BACK = -6.6, FRONT = 8.4;

interface Post extends Spot { pages: [number, number, number]; kind?: string; tint?: string }
/** Every desk: where its sitter is and which way they look. The last one holds the night log. */
const POSTS: Post[] = [
    { at: [-2.75, 0, -2.9], turn: 2.72, pages: [3, 4, 0], kind: 'modern-woman-1', tint: '#8fa3b4' }, { at: [2.75, 0, -2.9], turn: -2.72, pages: [1, 2, 5], kind: 'modern-man-3', tint: '#6b7f92' },
    { at: [-4.75, 0, -1.1], turn: 2.36, pages: [2, 5, 7], kind: 'modern-man-2', tint: '#b9a58a' }, { at: [4.75, 0, -1.1], turn: -2.36, pages: [0, 3, 6], kind: 'modern-woman-4', tint: '#a3727a' },
    { at: [-5.2, 0, 3.1], turn: -1.75, pages: [4, 1, 2], kind: 'modern-woman-2', tint: '#7a8f86' },
    { at: [3.32, 0, 1.91], turn: 2.3, pages: [1, 1, 4] },
];
const DESKS: Spot[] = POSTS.map(({ at, turn }) => ({ at, turn }));
const CHAIRS: Spot[] = POSTS.slice(0, 5).map(({ at, turn }) => ({ at, turn }));

function placed(list: Lit[], { at, turn = 0 }: Spot): Lit[] {
    const c = Math.cos(turn), s = Math.sin(turn);
    return list.map(l => ({ ...l, at: [at[0] + c * l.at[0] + s * l.at[2], l.at[1], at[2] - s * l.at[0] + c * l.at[2]], turn: (l.turn ?? 0) + turn }));
}
const ROOM_SCREENS = POSTS.slice(0, 5).flatMap(p => placed(deskScreens(p.pages), p));
const LOG_SCREENS = placed(deskScreens(POSTS[5].pages), POSTS[5]);

/** Cabinets in two rows behind the glass on either side. */
const RACKS: Spot[] = [-1, 1].flatMap(side => [0, 1].flatMap(row => Array.from({ length: 17 }, (_, i): Spot => ({ at: [side * (SIDE + 1.25 + row * 2.2), .02, -3.2 + i * .66], turn: -side * Math.PI / 2 }))));

function shell() {
    const items: Placement[] = [], frame = '#5a6673', dark = '#1d242c', wall = '#2e3945';
    // behind the wall of light and beside it
    items.push(b(0, HIGH / 2, BACK - .3, 15, HIGH, .3, dark), b(0, HIGH + .15, .9, 22, .3, 15.6, '#171d24'));
    for (const s of [-1, 1]) {
        items.push(b(s * 11, HIGH / 2, .9, .2, HIGH, 15.6, dark), b(s * 8.8, HIGH / 2, BACK + 2.4, 4.6, HIGH, .3, wall), b(s * 8.8, HIGH / 2, FRONT - .1, 4.6, HIGH, .3, wall));
        // glazed front of the aisle: plinth, header and posts
        items.push(b(s * SIDE, .12, 2.1, .24, .24, 12.4, frame), b(s * SIDE, 3.35, 2.1, .3, .3, 12.4, frame), b(s * SIDE, 4.8, 2.1, .2, 2.7, 12.4, wall));
        for (let i = 0; i < 9; i++) items.push(b(s * SIDE, 1.75, -4 + i * 1.53, .1, 3.2, .07, frame));
        // panels and slats above the glass
        for (let i = 0; i < 44; i++) items.push(b(s * (SIDE - .16), 4.75, -4 + i * .285, .16, 2.3, .07, i % 11 === 5 ? '#8a6a48' : '#6d553d'));
        // the way round to the wall of light
        items.push(b(s * 6.1, HIGH / 2, -4.35, .5, HIGH, .5, '#3d4955'));
    }
    // rails and a lighting bridge under the ceiling
    for (const z of [-3.4, -.2, 3, 6.2]) items.push(b(0, HIGH - .22, z, 13, .3, .22, '#333e4a'), b(0, HIGH - .5, z, 13, .06, .3, '#465361'));
    for (const x of [-4.6, 4.6]) items.push(b(x, HIGH - .4, 1, .5, .12, 13, '#2a333d'));
    // the wall behind the visitor: a panelled wall with a pair of steel doors
    for (let i = 0; i < 9; i++) items.push(b(-5.9 + i * 1.475, HIGH / 2, FRONT + .1, 1.43, HIGH, .16, i % 2 ? '#34404c' : '#2f3a45'));
    items.push(b(0, 1.35, FRONT - .02, 2.5, 2.7, .12, frame), b(-.56, 1.28, FRONT - .1, 1.08, 2.5, .08, '#7d8995'), b(.56, 1.28, FRONT - .1, 1.08, 2.5, .08, '#7d8995'), b(-.56, 1.6, FRONT - .15, .3, 1, .03, '#0d1419'), b(.56, 1.6, FRONT - .15, .3, 1, .03, '#0d1419'));
    return items;
}

function lamps(off: boolean) {
    const items: Placement[] = [], cool = off ? '#141a20' : '#d5e8f6', warm = off ? '#141a20' : '#ffd9a2';
    for (const x of [-4.6, 4.6]) for (let i = 0; i < 4; i++) items.push(b(x, HIGH - .47, -3.6 + i * 3.1, .2, .03, 2.5, cool));
    for (const s of [-1, 1]) {
        items.push(b(s * (SIDE - .1), 3.56, 2.1, .04, .05, 12.3, warm), b(s * (SIDE - .06), .27, 2.1, .03, .03, 12.3, off ? '#141a20' : '#4fb4e8'));
        for (const z of [-1.8, 1.4, 4.6]) items.push(b(s * 8.85, 5.5, z, .3, .05, 2.2, off ? '#141a20' : '#9fd0ea'));
    }
    items.push(b(0, 2.78, FRONT - .12, 2.4, .05, .05, off ? '#7a2018' : '#8fd8a8'));
    return items;
}
const RED: Placement[] = [-1, 1].flatMap(s => [...Array.from({ length: 8 }, (_, i) => b(s * (SIDE - .1), 3.56, -3.6 + i * 1.6, .05, .07, .8, '#ff4a30')), ...Array.from({ length: 14 }, (_, i) => b(s * 5.4, .02, -3 + i * .75, .05, .02, .22, '#ffb060'))]);

/** Yellow and black round the red handle, and lines that lead to the stage. */
const HAZARD: Placement[] = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2; return b(-4.09 + Math.sin(a) * .72, .012, 1.36 + Math.cos(a) * .72, .115, .012, .16, i % 2 ? '#d2a51f' : '#15181b', [0, a + .5, 0]); });
const INLAY: Placement[] = [
    ...Array.from({ length: 64 }, (_, i) => { const a = i / 64 * Math.PI * 2; return b(Math.sin(a) * 1.72, .012, -1.82 + Math.cos(a) * 1.72, .125, .01, .03, '#4fb4e8', [0, a, 0]); }),
    ...[-1, 1].flatMap(s => [b(s * .62, .012, 3.6, .02, .01, 7.4, '#3f93c4'), b(s * 3.1, .012, .5, 3.4, .01, .02, '#3f93c4')]),
];

function bars() {
    const items: Placement[] = [];
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; items.push(b(Math.sin(a) * 1.36, 1.86, -1.82 + Math.cos(a) * 1.36, .045, 3.3, .045, '#8d99a5', [0, a, 0])); }
    for (const y of [.3, 1.2, 2.5, 3.45]) for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * Math.PI * 2; items.push(b(Math.sin(a) * 1.36, y, -1.82 + Math.cos(a) * 1.36, .34, .09, .07, y > 1 && y < 3 ? '#b5483a' : '#59636e', [0, a, 0])); }
    return items;
}

export function ControlRoom() {
    const { id, line } = useStage();
    // the storm cuts the power, and only the copy on the hospital line still speaks
    const copy = id === 'the-copy' && line < 4, off = copy || id === 'shutdown-outcome', whole = id === 'merge-outcome', caged = id === 'contain-outcome', open = id === 'talk-outcome';
    const wall: WallMood = off ? 'off' : whole ? 'white' : caged ? 'alarm' : 'calm';
    const items = useMemo(shell, []), lit = useMemo(() => lamps(off), [off]), cage = useMemo(bars, []);
    const floor = useMemo(() => floorPlan(26), []);
    useEffect(() => () => floor.dispose(), [floor]);
    return <group>
        <group scale={M}>
            <mesh rotation-x={-Math.PI / 2} position={[0, .005, .9]} receiveShadow>
                <planeGeometry args={[22, 15.6]} /><meshStandardMaterial map={floor} roughness={.3} metalness={.35} userData-grain="none" />
            </mesh>
            <InstancedBoxes items={items} shadow clean />
            {/* only there for eyes inside the room, so that a camera can stand behind it */}
            <mesh position={[0, HIGH / 2, 9]}><boxGeometry args={[22, HIGH, .8]} /><meshStandardMaterial color="#28323c" side={BackSide} userData-grain="none" /></mesh>
            {[-1, 1].map(s => <mesh key={s} position={[s * SIDE, 1.72, 2.1]} rotation-y={Math.PI / 2}>
                <planeGeometry args={[12.3, 3]} /><meshStandardMaterial color="#a9cfe0" transparent opacity={.13} roughness={.04} metalness={.4} depthWrite={false} side={2} userData-grain="none" />
            </mesh>)}
            <LedWall at={[0, 0, 1.25]} radius={7.35} low={.95} high={5.35} reach={1.9} mood={wall} />
            <Many build={buildRack} spots={RACKS} roughness={.45} metalness={.5} />
            <RackLamps spots={RACKS} tones={caged ? ['#ff7a4a', '#ffd0a0'] : ['#4fd0ff', '#ffb45c']} power={off ? .1 : 1} rate={off ? .1 : 1} />
            <GlowBoxes items={lit} boost={off ? .8 : 1.15} />
            <InstancedBoxes items={HAZARD} clean /><GlowBoxes items={INLAY} boost={off ? .12 : 1} />
            <Model build={buildDais} position={[0, 0, -1.82]} scale={.66} roughness={.36} metalness={.6} />
            <Model build={buildCrown} position={[0, HIGH - .95, -1.82]} roughness={.34} metalness={.65} />
            <mesh position={[0, HIGH - .5, -1.82]}><cylinderGeometry args={[.42, .42, 1, 32]} /><meshStandardMaterial color="#39434e" roughness={.4} metalness={.5} /></mesh>
            <Many build={buildDesk} spots={DESKS} roughness={.5} metalness={.15} grain="none" />
            <Many build={buildTaskChair} spots={CHAIRS} roughness={.6} metalness={.15} grain="none" />
            <Screens list={ROOM_SCREENS} state={off ? 'off' : whole ? 'white' : caged ? 'alarm' : 'on'} />
            <Screens list={LOG_SCREENS} state={off && !copy ? 'off' : whole ? 'white' : 'on'} />
            <Model build={buildLectern} position={[0, .06, -.55]} roughness={.4} metalness={.4} />
            <mesh position={[0, 1.205, -.531]} rotation={[-1.18, 0, 0]}><planeGeometry args={[.5, .34]} /><meshBasicMaterial color={off ? '#10171d' : caged ? '#d8643a' : '#5fb6dc'} toneMapped={false} /></mesh>
            <Model build={off && !copy ? buildSwitchDown : buildSwitch} position={[-4.09, .01, 1.36]} rotation={[0, .85, 0]} scale={.95} roughness={.42} metalness={.55} />
            {caged && <InstancedBoxes items={cage} shadow metal={.6} clean />}
            {off && <GlowBoxes items={RED} boost={1.7} />}
            {POSTS.map(({ at, turn, kind, tint }) => kind && !(copy && at[2] < 0) && <Extra key={kind} kind={kind} at={at} facing={turn} clip="desk" tint={tint} />)}
            <Extra kind="suit-woman" at={[-2.4, 0, -4.4]} facing={2.8} clip="think" tint="#4a5562" />
            <Extra kind="modern-man-7" at={[5.3, 0, 4.4]} facing={-2.2} clip="talk" tint="#7f94a6" /><Extra kind="modern-woman-6" at={[4.6, 0, 4.0]} facing={1.1} clip="listen" tint="#c9b9a0" />
            <Extra kind="modern-man-8" at={[-7.7, 0, .4]} facing={-1.5} clip="look" tint="#e2e6e8" />
        </group>
        <Sign text={off ? 'JUNO · OFFLINE' : 'JUNO · ONLINE'} at={[0, 5.62 * M, (BACK + .55) * M]} width={13} height={1.5} color={off ? '#8b95a1' : '#cdeeff'} />
        <JunoOrb at={[0, 8.6, -8]} mood={off ? 'dark' : caged ? 'alarm' : 'calm'} size={open || whole ? 1.15 : 1} />
        {(copy || id === 'copy-choice') && <JunoOrb at={[17.6, 7, 5.3]} mood="calm" size={.24} />}
        {copy && <pointLight position={[15.6, 7.4, 7.6]} intensity={120} distance={20} decay={1.6} color="#9fd8ff" />}
        {open && <Crowd spots={VISITORS} palette={TODAY_PEOPLE} seed={73} scale={7.8} />}
        {off ? <>
            {EMERGENCY.map(([x, y, z]) => <pointLight key={`${x}${z}`} position={[x, y, z]} intensity={330} distance={50} decay={1.7} color="#ff5a3c" />)}
            <pointLight position={[-11, 12, 14]} intensity={260} distance={34} decay={1.5} color="#cfe0ff" />
        </> : <>
            <pointLight position={[-15.5, 7, 8]} intensity={30} distance={16} color="#ff5040" />
            <pointLight position={[0, 21, 13]} intensity={420} distance={70} decay={1.5} color="#ffe9cf" />
            {[-1, 1].map(s => <pointLight key={s} position={[s * 17, 17, 0]} intensity={260} distance={48} decay={1.6} color="#cfe4f6" />)}
            <pointLight position={[0, 14, -24]} intensity={190} distance={34} decay={1.6} color={caged ? '#ff7a50' : whole ? '#ffffff' : '#4fb4ff'} />
        </>}
        {[-1, 1].map(s => <pointLight key={s} position={[s * 34, 15, 6]} intensity={off ? 40 : 230} distance={42} decay={1.6} color={off ? '#ff5a3c' : '#8fd0f2'} />)}
        <hemisphereLight args={off ? ['#7f95b8', '#3a2c30', .9] : ['#c2d4ea', '#39424c', .75]} />
    </group>;
}
const EMERGENCY: [number, number, number][] = [[-21, 14, -4], [21, 14, -4], [-21, 14, 16], [21, 14, 16]];
const VISITORS = [{ at: [-10, 0, 12] as [number, number, number], count: 6, spread: 9, facing: Math.PI }, { at: [11, 0, 13] as [number, number, number], count: 6, spread: 9, facing: Math.PI }];
