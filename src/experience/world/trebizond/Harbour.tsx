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
import { mulberry32 } from '../parts';
import { useStage } from '../modern/kit';
import { buildGalley } from '../ships';
import { buildAwning } from '../timur/camp';
import { TimurSet } from '../TimurSet';
import { buildCoast, coastAt, buildCounting, buildGoods, buildHorseBoat, buildQuay, buildRamp, buildRoundShip, buildSpan, buildWalls, buildYard, SEA, STONE } from './kit';

const M = 1.8, PI = Math.PI, HALF = PI / 2, CLOTH = ['#a98a5c', '#7d6a4c', '#8d5a3c', '#5d6f6a', '#b7a27a', '#6d4a3a', '#4f6277', '#93805c'];
const man = (x: number, z: number, facing: number, clip: Member['clip'], i: number, kind = 'pontic-man', y = 0): Member => ({ kind, position: [x, y + .09, z], facing, clip, phase: i * 1.37, tint: CLOTH[i % CLOTH.length], size: .97 + i % 4 * .02 });
const BOAT: Vec3 = [4.6, 0, -11.6], TABLE: Vec3 = [-1.2, 0, 1.2], YARD: Vec3 = [15.4, 0, 4.4], NUTS: Vec3 = [-6.6, 0, 5.4];
const HORSE: Member[] = [{ kind: 'horse', position: [4.5, .09, .8], facing: PI, clip: 'wait' }], ABOARD: Member[] = [{ kind: 'horse', position: [4.6, -.36, -9.6], facing: PI, clip: 'wait' }], HERD: Member[] = [[7.6, 8.6, -.4], [9.2, 9.6, .3], [6.2, 10.6, 2.6], [10.6, 8.2, 1.9]].map(([x, z, facing], i) => ({ kind: i % 2 ? 'horse' : 'horse-dark', position: [x, .09, z], facing, clip: 'wait', phase: i * 2.2 }));
const PEOPLE: Member[] = [
    { ...man(TABLE[0] - 1.6, TABLE[2] - .9, 1, 'talk', 1, 'genoese-b'), tint: '#3a4a66' }, { ...man(TABLE[0], TABLE[2] - .85, 0, 'read', 2, 'pontic-man-b'), tint: '#3f4f63' },
    { ...man(NUTS[0] + .4, NUTS[2] - .4, .5, 'present', 3, 'pontic-woman'), tint: '#b5653a' }, man(3.4, .5, 1.2, 'urge', 4, 'genoese'), man(12.8, 2.4, 1.1, 'crouch', 5, 'genoese'), man(17.6, 6.2, -1.7, 'kneel', 6), { ...man(12.6, 5.6, 1.3, 'think', 0, 'pontic-man-b'), tint: '#93805c' },
    man(-13.6, 3, 1.2, 'talk', 2, 'timurid-elder'), man(-12.4, 3.2, -1.4, 'listen', 5), man(-19, 1.4, .4, 'wait', 1), man(8.4, 7.4, .3, 'wait', 6, 'timurid-spear'), man(4.4, 11, 2.8, 'talk', 0, 'timurid-archer'),
];
const TOWN = gather([{ at: [-14, 9], count: 8, wide: 7, deep: 4, facing: .4 }, { at: [-24, 5], count: 6, wide: 6, deep: 5, facing: .8 }, { at: [21, 10], count: 6, wide: 6, deep: 4, facing: -.6 }], 40, ['pontic-man', 'pontic-woman', 'genoese', 'pontic-man-b', 'pontic-woman-b', 'timurid-man', 'genoese-b'], CLOTH);
const LOADERS: Member[] = Array.from({ length: 7 }, (_, i) => man(0, 0, 0, 'carry', i, i % 2 ? 'pontic-man' : 'genoese'));
const load = (live: Live[], now: number) => live.forEach((l, i) => { const u = (now * .04 + i / 7) % 1, back = u > .5, k = back ? 2 - u * 2 : u * 2; l.x = -26 + 13 * k; l.z = .4 + (back ? .9 : 0) + Math.sin(k * 3) * .5; l.facing = back ? -HALF : HALF; l.clip = back ? 'walk' : 'carry'; l.hidden = false; });
/** The army goes over the hulls, four abreast. */
const RIDERS: Member[] = Array.from({ length: 28 }, (_, i) => man(0, 0, 0, 'walk', i, ['timurid-spear', 'timurid-man', 'timurid-archer', 'timurid-spear'][i % 4]));
const cross = (live: Live[], now: number) => live.forEach((l, i) => { const z = 6 - ((now * 1.1 + Math.floor(i / 2) * 3.6) % 62); l.x = 4.6 + (i % 2 - .5) * 1.5; l.y = .09 + 1.12 * Math.min(1, Math.max(0, (1.2 - z) / 4.8)) + (z < -4 ? Math.sin(now * .9 + z * .2) * .05 : 0); l.z = z; l.facing = PI; l.hidden = false; });

const HOUSES: House[] = Array.from({ length: 22 }, (_, i) => { const row = Math.floor(i / 11), x = -52 + (i % 11) * 10.4 + row * 4, z = 31 + row * 13; return { at: [x * M, 0, z * M] as Vec3, turn: PI + (i % 3 - 1) * .06, wide: 8 + i % 3, deep: 8, floors: 1 + i % 2, wall: ['#d8cdb2', '#c9b896', '#b9a585', '#d2bfa0'][i % 4], trim: '#8a6a48', roof: ['#a4553a', '#9a4e35', '#b06445'][i % 3], pitched: true, seed: i + 11 }; });
const SLOPE: House[] = Array.from({ length: 16 }, (_, i) => { const x = -58 - (i * 17 % 46), z = -22 - (i * 23 % 40), y = coastAt(x, z) - .8; return { at: [x * M, y * M, z * M] as Vec3, turn: .5 + i % 3 * .1, wide: 7, deep: 7, floors: 1, wall: ['#d8cdb2', '#c9b896', '#bfa987'][i % 3], trim: '#8a6a48', roof: ['#a4553a', '#b06445'][i % 2], pitched: true, seed: i + 60 }; });
const TREES: Planted[] = (() => {
    const r = mulberry32(31), out: Planted[] = [];
    while (out.length < 420) {
        const near = out.length < 230, x = near ? -54 - r() * 150 : -150 + r() * 420, z = near ? 14 - r() * 190 : -270 - r() * 110, y = coastAt(x, z);
        if (y < 1 || Math.hypot(x + 92, z + 44) < 13 || Math.sin(x * .05 + z * .03) + Math.sin(x * .021 - z * .043 + 2) < r() * 1.6 - 1.2) continue;
        out.push({ at: [x, y - .5, z], tall: near ? 6 + r() * 6 : 9 + r() * 8, species: r() < .2 ? 'cypress' : r() < .6 ? 'linden' : 'bush', leaf: ['#5f7f48', '#6f8c4e', '#4c6b42', '#58763f'][Math.floor(r() * 4)] });
    }
    return out;
})();
const STALLS: { at: Vec3; turn: number }[] = [{ at: [-8, 0, 7.4], turn: PI }, { at: [-19.6, 0, 8], turn: PI }];
const FLEET: { at: Vec3; turn: number; kind: 'round' | 'galley' }[] = [{ at: [-10.5, SEA, -7.4], turn: HALF, kind: 'round' }, { at: [34, SEA, -8], turn: -HALF, kind: 'round' }, { at: [-36, SEA, -36], turn: .7, kind: 'galley' }, { at: [30, SEA, -42], turn: -.9, kind: 'galley' }, { at: [2, SEA, -74], turn: 1.8, kind: 'round' }];
/** The thirty galleys that were hired, as many of them as the bay shows at once. */
const HIRED: typeof FLEET = [[-16, -30, 2.5], [6, -34, 2.7], [22, -26, 2.6], [-30, -52, 2.4], [-6, -60, 2.6], [18, -58, 2.8], [44, -66, 2.7]].map(([x, z, turn]) => ({ at: [x, SEA, z], turn, kind: 'galley' }));
const goods = () => buildGoods(), boat = () => buildHorseBoat(), pontoon = () => buildHorseBoat(false, true), ribs = () => buildHorseBoat(true), round = () => buildRoundShip(), sail = () => buildGalley('#e6dabb');
const BRIDGE: Spot[] = Array.from({ length: 7 }, (_, i) => ({ at: [4.6, -.4, -6.4 - i * 8.2], turn: HALF, tint: i % 2 ? '#e8e0d0' : '#ffffff' })), SPANS: Spot[] = Array.from({ length: 7 }, (_, i) => ({ at: [4.6, 1.13, -7.6 - i * 8.2] })), NEW: Spot[] = [[4.6, -11.6], [11.4, -12.4], [18.2, -11.8]].map(([x, z]) => ({ at: [x, -.35, z], turn: 0 }));

function Fleet({ hired }: { hired: boolean }) {
    const list = hired ? [...FLEET, ...HIRED] : FLEET, group = useRef<Group>(null), calm = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => { const t = calm ? 0 : clock.elapsedTime; group.current?.children.forEach((s, i) => { if (!list[i]) return; const { at, turn, kind } = list[i], out = hired && kind === 'galley' ? t * .55 % 60 : 0; s.position.set(at[0] + Math.sin(turn) * out, at[1] + Math.sin(t * .8 + i) * .09, at[2] + Math.cos(turn) * out); s.rotation.set(Math.sin(t * .7 + i) * .01, turn, Math.sin(t * .6 + i * 2) * .018); }); });
    return <group ref={group}>{list.map(({ kind }, i) => <group key={i}><Model build={kind === 'round' ? round : sail} scale={kind === 'round' ? .92 : .9} roughness={.85} /></group>)}</group>;
}

export function Harbour() {
    const { id } = useStage(), built = id === 'harbour-built', bridge = id === 'harbour-bridge', hired = id === 'harbour-hired', settled = useSettled('oats', 'horse-aboard'), aboard = settled || built;
    const coast = useMemo(buildCoast, []); useEffect(() => () => coast.dispose(), [coast]);
    return <>
        {bridge && <Mood top="#4a5f86" horizon="#f0c39a" sun="#ffc58c" cover={.22} night={false} />}
        <Sea y={SEA * M} z={-190 * M} size={760 * M} depth={376 * M} color="#2f6f7c" calm />
        <Houses list={HOUSES} metre={M} lit={.06} /><Houses list={SLOPE} metre={M} lit={.04} />
        <group scale={M}>
            <mesh geometry={coast} receiveShadow><meshStandardMaterial vertexColors roughness={.97} userData-grain="none" /></mesh>
            <Building build={buildWalls} courses={STONE} lit={0} /><Wood trees={TREES} far shadow={false} />
            <Model build={buildQuay} roughness={.92} grain="none" /><Fleet hired={hired} />
            {bridge ? <><Model build={buildRamp} position={[4.6, .02, 1.2]} roughness={.85} /><Many build={pontoon} spots={BRIDGE} roughness={.85} /><Many build={buildSpan} spots={SPANS} roughness={.85} /><Crowd members={RIDERS} metre={1} drive={cross} clips={['walk']} /></>
                : built ? <Many build={boat} spots={NEW} roughness={.85} /> : <Model build={boat} position={[BOAT[0], -.35, -9.9]} roughness={.85} />}
            <group position={YARD} rotation-y={.12}><Model build={buildYard} roughness={.9} />{!built && <Model build={ribs} position={[0, 1.4, 0]} scale={.82} roughness={.85} />}</group>
            {STALLS.map(({ at, turn }) => <group key={at[0]} position={at} rotation-y={turn} scale={.6}><TimurSet build={buildAwning} shadows /></group>)}
            <Model build={goods} position={[NUTS[0], 0, NUTS[2]]} roughness={.8} grain="none" /><Model build={goods} position={[-20, 0, 5]} rotation={[0, .5, 0]} roughness={.8} grain="none" /><Model build={buildCounting} position={TABLE} roughness={.6} metalness={.1} grain="none" />
            {!bridge && <Crowd members={PEOPLE} metre={1} />}<Crowd members={TOWN} metre={1} /><Crowd members={HERD} metre={1} />{!bridge && <Crowd key={String(aboard)} members={aboard ? ABOARD : HORSE} metre={1} />}<Crowd members={LOADERS} metre={1} clips={['walk', 'carry']} drive={load} />
        </group>
    </>;
}
