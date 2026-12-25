/* The ship market of Trebizond: the end of the road from Tabriz, where silk, hazelnuts and hulls change hands, and where horses learn what a gangplank is. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Mood } from '../../look/Mood';
import { Sea } from '../../look/Sea';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { useSettled } from '../../walk/deeds';
import { Building } from '../Building';
import { gather } from '../gather';
import { Many, type Spot } from '../helix/Many';
import { Houses } from '../Houses';
import type { House } from '../houseKit';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { buildGalley } from '../ships';
import { buildAwning } from '../timur/camp';
import { TimurSet } from '../TimurSet';
import { buildCoast, buildCounting, buildGoods, buildHorseBoat, buildQuay, buildRoundShip, buildSpan, buildWalls, buildYard, SEA, STONE } from './kit';

const M = 1.8, PI = Math.PI, HALF = PI / 2, CLOTH = ['#a98a5c', '#7d6a4c', '#8d5a3c', '#5d6f6a', '#b7a27a', '#6d4a3a', '#4f6277', '#93805c'];
const man = (x: number, z: number, facing: number, clip: Member['clip'], i: number, kind = 'timurid-man', y = 0): Member => ({ kind, position: [x, y + .09, z], facing, clip, phase: i * 1.37, tint: CLOTH[i % CLOTH.length], size: .97 + i % 4 * .02 });
const BOAT: Vec3 = [4.6, 0, -11.6], TABLE: Vec3 = [-1.2, 0, 1.2], YARD: Vec3 = [15.4, 0, 4.4], NUTS: Vec3 = [-6.6, 0, 5.4];
const HORSE: Member[] = [{ kind: 'horse', position: [4.5, .09, .8], facing: PI, clip: 'wait' }], ABOARD: Member[] = [{ kind: 'horse', position: [4.6, -.36, -9.6], facing: PI, clip: 'wait' }], HERD: Member[] = [[7.6, 8.6, -.4], [9.2, 9.6, .3], [6.2, 10.6, 2.6], [10.6, 8.2, 1.9]].map(([x, z, facing], i) => ({ kind: i % 2 ? 'horse' : 'horse-dark', position: [x, .09, z], facing, clip: 'wait', phase: i * 2.2 }));
const PEOPLE: Member[] = [
    { ...man(TABLE[0] - 1.6, TABLE[2] - .9, 1, 'talk', 1, 'timurid-man-b'), tint: '#7a2f35' }, { ...man(TABLE[0], TABLE[2] - .85, 0, 'read', 2, 'timurid-elder'), tint: '#3f4f63' },
    { ...man(NUTS[0] + .4, NUTS[2] - .4, .5, 'present', 3, 'timurid-woman'), tint: '#b5653a' }, man(3.4, .5, 1.2, 'urge', 4), man(12.8, 2.4, 1.1, 'crouch', 5), man(17.6, 6.2, -1.7, 'kneel', 6, 'timurid-man-b'), { ...man(12.6, 5.6, 1.3, 'think', 0, 'timurid-elder'), tint: '#93805c' },
    man(-13.6, 3, 1.2, 'talk', 2, 'timurid-elder'), man(-12.4, 3.2, -1.4, 'listen', 5), man(-19, 1.4, .4, 'wait', 1), { ...man(-4.4, 7.4, -2.6, 'look', 3, 'boy'), size: .74 }, man(8.4, 7.4, .3, 'wait', 6, 'timurid-spear'), man(4.4, 11, 2.8, 'talk', 0, 'timurid-archer'),
];
const TOWN = gather([{ at: [-14, 9], count: 8, wide: 7, deep: 4, facing: .4 }, { at: [-24, 5], count: 6, wide: 6, deep: 5, facing: .8 }, { at: [21, 10], count: 6, wide: 6, deep: 4, facing: -.6 }], 40, ['timurid-man', 'timurid-woman', 'timurid-elder', 'timurid-man-b', 'timurid-woman-b'], CLOTH);
const LOADERS: Member[] = Array.from({ length: 7 }, (_, i) => man(0, 0, 0, 'carry', i, i % 2 ? 'timurid-man' : 'timurid-man-b'));
const load = (live: Live[], now: number) => live.forEach((l, i) => { const u = (now * .04 + i / 7) % 1, back = u > .5, k = back ? 2 - u * 2 : u * 2; l.x = -26 + 13 * k; l.z = .4 + (back ? .9 : 0) + Math.sin(k * 3) * .5; l.facing = back ? -HALF : HALF; l.clip = back ? 'walk' : 'carry'; l.hidden = false; });
/** The army goes over the hulls, four abreast. */
const RIDERS: Member[] = Array.from({ length: 28 }, (_, i) => man(0, 0, 0, 'walk', i, ['timurid-spear', 'timurid-man', 'timurid-archer', 'timurid-spear'][i % 4]));
const cross = (live: Live[], now: number) => live.forEach((l, i) => { const z = 6 - ((now * 1.1 + Math.floor(i / 2) * 3.6) % 62); l.x = 4.6 + (i % 2 - .5) * 1.5; l.y = z < -2 ? .5 + Math.sin(now * .9 + z * .2) * .06 : .09; l.z = z; l.facing = PI; l.hidden = false; });

const HOUSES: House[] = Array.from({ length: 22 }, (_, i) => { const row = Math.floor(i / 11), x = -52 + (i % 11) * 10.4 + row * 4, z = 31 + row * 13; return { at: [x * M, 0, z * M] as Vec3, turn: PI + (i % 3 - 1) * .06, wide: 8 + i % 3, deep: 8, floors: 1 + i % 2, wall: ['#d8cdb2', '#c9b896', '#b9a585', '#d2bfa0'][i % 4], trim: '#8a6a48', roof: ['#a4553a', '#9a4e35', '#b06445'][i % 3], pitched: true, seed: i + 11 }; });
const SLOPE: House[] = Array.from({ length: 16 }, (_, i) => { const x = -58 - (i * 17 % 46), z = -22 - (i * 23 % 40), y = Math.max(0, Math.min(1, (-x - 52) / 70)) ** 1.3 * 34 - 5; return { at: [x * M, y * M, z * M] as Vec3, turn: .5 + i % 3 * .1, wide: 7, deep: 7, floors: 1, wall: ['#d8cdb2', '#c9b896', '#bfa987'][i % 3], trim: '#8a6a48', roof: ['#a4553a', '#b06445'][i % 2], pitched: true, seed: i + 60 }; });
const TREES: Planted[] = Array.from({ length: 70 }, (_, i) => { const x = -70 - (i * 31 % 120), z = -12 - (i * 47 % 150); return { at: [x, Math.max(0, Math.min(1, (-x - 52) / 70)) ** 1.3 * 34 - 7, z] as Vec3, tall: 7 + i * 5 % 6, species: i % 4 ? 'linden' as const : 'cypress' as const, leaf: ['#5f7f48', '#6f8c4e', '#4c6b42'][i % 3] }; });
const STALLS: { at: Vec3; turn: number }[] = [{ at: [-8, 0, 7.4], turn: PI }, { at: [-19.6, 0, 8], turn: PI }];
const FLEET: { at: Vec3; turn: number; kind: 'round' | 'galley' }[] = [{ at: [-10.5, SEA, -7.4], turn: HALF, kind: 'round' }, { at: [27, SEA, -8], turn: -HALF, kind: 'round' }, { at: [-36, SEA, -36], turn: .7, kind: 'galley' }, { at: [30, SEA, -42], turn: -.9, kind: 'galley' }, { at: [2, SEA, -74], turn: 1.8, kind: 'round' }];
const goods = () => buildGoods(), boat = () => buildHorseBoat(), ribs = () => buildHorseBoat(true), round = () => buildRoundShip(), sail = () => buildGalley('#e6dabb');
const BRIDGE: Spot[] = Array.from({ length: 7 }, (_, i) => ({ at: [4.6, -.4, -6.4 - i * 8.2], turn: HALF, tint: i % 2 ? '#e8e0d0' : '#ffffff' })), SPANS: Spot[] = Array.from({ length: 7 }, (_, i) => ({ at: [4.6, .45, -4.6 - i * 8.2] })), NEW: Spot[] = [[4.6, -11.6], [11.4, -12.4], [18.2, -11.8]].map(([x, z]) => ({ at: [x, -.35, z], turn: 0 }));

function Fleet({ hired }: { hired: boolean }) {
    const group = useRef<Group>(null), calm = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => { const t = calm ? 0 : clock.elapsedTime; group.current?.children.forEach((s, i) => { const { at, turn, kind } = FLEET[i], out = hired && kind === 'galley' ? 12 : 0; s.position.set(at[0], at[1] + Math.sin(t * .8 + i) * .09, at[2] + out); s.rotation.set(Math.sin(t * .7 + i) * .01, turn, Math.sin(t * .6 + i * 2) * .018); }); });
    return <group ref={group}>{FLEET.map(({ kind }, i) => <group key={i}><Model build={kind === 'round' ? round : sail} scale={kind === 'round' ? .92 : .9} roughness={.85} grain="none" /></group>)}</group>;
}

export function Harbour() {
    const { id } = useStage(), built = id === 'harbour-built', bridge = id === 'harbour-bridge', hired = id === 'harbour-hired', settled = useSettled('oats', 'horse-aboard'), aboard = settled || built;
    const coast = useMemo(buildCoast, []); useEffect(() => () => coast.dispose(), [coast]);
    return <>
        {bridge && <Mood top="#4a5f86" horizon="#f0c39a" sun="#ffc58c" cover={.22} night={false} />}
        <Sea y={SEA * M} z={-190 * M} size={760 * M} depth={376 * M} color="#2f6f7c" calm />
        <Houses list={HOUSES} metre={M} lit={.06} /><Houses list={SLOPE} metre={M} lit={.04} />
        <group scale={M}>
            <mesh geometry={coast} receiveShadow><meshStandardMaterial vertexColors roughness={.97} userData-grain="ground" /></mesh>
            <Building build={buildWalls} courses={STONE} lit={0} /><Wood trees={TREES} far shadow={false} />
            <Model build={buildQuay} roughness={.92} grain="none" /><Fleet hired={hired} />
            {bridge ? <><Many build={boat} spots={BRIDGE} roughness={.85} grain="none" /><Many build={buildSpan} spots={SPANS} roughness={.85} grain="none" /><Crowd members={RIDERS} metre={1} drive={cross} clips={['walk']} /></>
                : built ? <Many build={boat} spots={NEW} roughness={.85} grain="none" /> : <Model build={boat} position={[BOAT[0], -.35, -9.9]} roughness={.85} grain="none" />}
            <group position={YARD} rotation-y={.12}><Model build={buildYard} roughness={.9} grain="none" />{!built && <Model build={ribs} position={[0, 1.4, 0]} scale={.82} roughness={.85} grain="none" />}</group>
            {STALLS.map(({ at, turn }) => <group key={at[0]} position={at} rotation-y={turn} scale={.6}><TimurSet build={buildAwning} shadows /></group>)}
            <Model build={goods} position={[NUTS[0], 0, NUTS[2]]} roughness={.8} grain="none" /><Model build={goods} position={[-20, 0, 5]} rotation={[0, .5, 0]} roughness={.8} grain="none" /><Model build={buildCounting} position={TABLE} roughness={.6} metalness={.1} grain="none" />
            {!bridge && <Crowd members={PEOPLE} metre={1} />}<Crowd members={TOWN} metre={1} /><Crowd members={HERD} metre={1} />{!bridge && <Crowd key={String(aboard)} members={aboard ? ABOARD : HORSE} metre={1} />}<Crowd members={LOADERS} metre={1} clips={['walk', 'carry']} drive={load} />
        </group>
    </>;
}
