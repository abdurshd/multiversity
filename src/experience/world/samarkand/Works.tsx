/* The great mosque of Samarkand in 1404, still a building site: a pit for the second gate, elephants, marble cutters, tile cutters. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CylinderGeometry, MeshStandardMaterial, type Group } from 'three';
import { join, piece } from '../../battle/machines';
import { Mood } from '../../look/Mood';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { useCurrentBeat } from '../../store';
import type { Vec3 } from '../../types';
import { Taker, Thing } from '../../walk/DeedScene';
import { useSettled } from '../../walk/deeds';
import { gravel } from '../floors';
import { Model } from '../Model';
import { SmokeColumn } from '../modern/kit';
import { Fire } from '../parts';
import { SetPieces, TimurSet } from '../TimurSet';
import { Elephant } from './Elephant';
import { skins } from './skins';
import { buildBenches, buildCourt, buildHeaps, buildKiln, buildLitter, buildPlanTable, buildWorks, PIT } from './building';

/** Scene units in a metre, and the height of the court above the plain. */
const M = 1.8, FLOOR = 2.7;

const CLOTH = ['#a98a5c', '#7d6a4c', '#8d5a3c', '#5d6f6a', '#b7a27a', '#6d4a3a', '#93805c'];
const man = (x: number, z: number, facing: number, clip: Member['clip'], i: number, kind = 'timurid-man', y = 0): Member => ({ kind, position: [x, y, z], facing, clip, phase: i * 1.37, tint: CLOTH[i % CLOTH.length], size: .97 + i % 4 * .02 });

const DIGGERS: Member[] = [[-12.6, -5.2, .6], [-11, -4.4, -2.4], [-9.4, -6.4, 1.9], [-7.6, -5, -.8], [-8.6, -8, 2.7], [-12.8, -7, 1.2], [-6.6, -7.4, -1.9], [-10.4, -7.8, .2]]
    .map(([x, z, f], i) => man(x, z, f, (['crouch', 'carry', 'kneel', 'crouch', 'talk', 'crouch', 'carry', 'kneel'] as const)[i], i, i % 3 ? 'timurid-man' : 'timurid-man-b', -PIT.deep));
const HANDS: Member[] = [
    // round the pit and at the baskets
    man(-15.2, -.6, 2.6, 'carry', 1), man(-4.6, -9.6, -1.2, 'look', 4, 'timurid-man-b'),
    // the tile cutters on the ground beside their low tables
    man(9.1, 5.1, .1, 'kneel', 2), man(11.7, 5.4, -.4, 'kneel', 5, 'timurid-man-b'), man(9.9, 8.6, 2.8, 'kneel', 3), man(13.1, 6.2, -1.2, 'talk2', 6, 'timurid-elder'),
    // masons and carriers
    man(16.6, -7.7, -2.7, 'crouch', 0), man(14.9, -7.9, 2.2, 'carry', 6), man(18.7, 8.6, -2, 'kneel', 5), man(15.3, 7.2, 1.2, 'crouch', 2, 'timurid-man-b'), man(-17.6, 6.6, 1.4, 'carry', 3),
    man(-1.6, -15.7, .2, 'talk', 1, 'timurid-man-b'), man(-.4, -15.9, -.5, 'listen', 5), man(6.6, -40.5, 3, 'look', 2), man(-7.4, -40, 2.8, 'carry', 6), man(-3, -39, .4, 'talk', 4),
    man(-24.4, -4, 1.3, 'look', 0, 'timurid-elder'), man(-23.6, -14, 1.7, 'carry', 2), man(23.4, 3, -1.4, 'crouch', 3), man(23, -9, -1.6, 'look', 1, 'timurid-man-b'), man(-23, 9, 1.1, 'talk', 5), man(-22.2, 9.6, -2.1, 'listen', 0),
    // the guards of the Emir
    man(-4.6, -3.4, -1.4, 'breathe', 1, 'timurid-spear'), man(-4.2, -8.6, -1.7, 'breathe', 4, 'timurid-spear'), man(-1, -8.3, -1.2, 'wait', 6, 'timurid-elder'),
];
/** Porters going up to the scaffold and back with bricks. */
const PORTERS: Member[] = Array.from({ length: 6 }, (_, i) => man(0, 0, 0, 'walk', i, i % 2 ? 'timurid-man' : 'timurid-man-b'));
const carry = (live: Live[], now: number) => live.forEach((l, i) => {
    const u = (now * .035 + i / 6) % 1, back = u > .5, k = back ? 2 - u * 2 : u * 2, side = back ? 1.1 : -1.1;
    l.x = 17.6 + (12.6 - 17.6) * k + side; l.z = -12 - 30 * k; l.facing = back ? .17 : Math.PI + .17; l.clip = back ? 'walk' : 'carry'; l.hidden = false;
});

/** Those who may leave, walking out through the open gate with what they own; behind the lens the city begins. */
const LEAVERS: Member[] = Array.from({ length: 16 }, (_, i) => ({ ...man(-2.4 + (i % 3) * 1.9 + i % 2 * .4, 0, 0, 'walk', i, ['timurid-man', 'timurid-man-b', 'timurid-elder', 'timurid-woman', 'boy'][i % 5 === 4 && i > 9 ? 1 : i % 4]) }));
const leave = (live: Live[], now: number) => live.forEach((l, i) => { l.z = -10 + ((now * 1.05 + i * 2.05) % 32); l.facing = 0; l.clip = i % 3 ? 'walk' : 'carry'; l.hidden = false; });

const PAID: Member[] = Array.from({ length: 13 }, (_, i) => man(2.5 + i * .92 + (i % 2) * .1, -8.6 + Math.sin(i * .7) * .35, -Math.PI / 2 - .08, (['wait', 'look', 'talk', 'listen', 'wait'] as const)[i % 5], i, i % 4 === 2 ? 'timurid-elder' : i % 2 ? 'timurid-man' : 'timurid-man-b'));

const LOOP = { x: 1, z: -27, wide: 15, deep: 7.4 };
function buildSledge() {
    const wood = '#6b4a2e', out = [-.5, .5].map(x => piece(new CylinderGeometry(.13, .13, 3.8, 10), wood, [x, .13, 0], [Math.PI / 2, 0, 0]));
    for (const z of [-1.3, 0, 1.3]) out.push(piece(new CylinderGeometry(.09, .09, 1.5, 9), '#7a5538', [0, .32, z], [0, 0, Math.PI / 2]));
    out.push(piece(new CylinderGeometry(.36, .42, 4.4, 20), '#e4ddcc', [0, .78, -.1], [Math.PI / 2, 0, 0]));
    for (const z of [-1.1, 1.2]) out.push(piece(new CylinderGeometry(.46, .46, .09, 18, 1, true), '#a98d5e', [0, .76, z], [Math.PI / 2, 0, 0]));
    for (const x of [-.44, .44]) out.push(piece(new CylinderGeometry(.025, .025, 3.6, 6), '#a98d5e', [x, .74, 3.5], [Math.PI / 2 - .21, 0, 0]));
    return join(out);
}

/** An elephant draws a marble pillar on a sledge slowly round the far court. */
function Haul() {
    const beast = useRef<Group>(null), sledge = useRef<Group>(null);
    useFrame(({ clock }) => {
        const place = (g: Group | null, a: number) => {
            if (!g) return;
            const x = LOOP.x + Math.cos(a) * LOOP.wide, z = LOOP.z + Math.sin(a) * LOOP.deep;
            g.position.set(x, 0, z);
            g.rotation.y = Math.atan2(-Math.sin(a) * LOOP.wide, Math.cos(a) * LOOP.deep);
        };
        const a = clock.elapsedTime * .055 + 1.1;
        place(beast.current, a); place(sledge.current, a - .47);
    });
    return <>
        <group ref={beast}><Elephant pace={.8} cloth="#1f5a6a" /></group>
        <group ref={sledge}><Model build={buildSledge} roughness={.7} metalness={0} grain="none" /></group>
    </>;
}

const awning = () => {
    const s = new SetPieces();
    for (const x of [-3.2, 3.6]) for (const z of [-1.9, 3.6]) s.cylinder('#7a5538', .05, .06, z < 0 ? 3.1 : 2.6, [x, z < 0 ? 1.55 : 1.3, z], 9);
    for (let i = 0; i < 8; i++) s.box(i % 2 ? '#d9cba8' : '#b5673f', [.86, .035, 5.8], [-2.82 + i * .86, 2.86, .85], [.09, 0, 0]);
    return s.finish();
};
const paytable = () => {
    const s = new SetPieces();
    s.box('#7a5538', [1, .06, 2.1], [0, .74, 0]); for (const z of [-.95, .95]) s.box('#5b3d29', [.9, .72, .08], [0, .36, z]);
    s.box('#8c2f2b', [1.02, .02, 1.3], [0, .78, 0]); s.box('#ecdfc0', [.42, .03, .56], [-.1, .8, .55], [0, .1, 0]);
    for (let i = 0; i < 14; i++) s.cylinder('#cfd2d2', .055, .055, .02 + (i % 4) * .022, [.1 + (i % 3) * .14, .8 + (i % 4) * .011, -.7 + Math.floor(i / 3) * .17], 12);
    s.box('#5b3d29', [.5, .34, .8], [-1, .17, -.6]); s.box('#c79a45', [.52, .04, .1], [-1, .35, -.6]);
    return s.finish();
};
const ring = (at: Vec3): Vec3 => [at[0], at[1], at[2]];

export function MosqueWorks() {
    const beat = useCurrentBeat()?.id ?? 'mosque-site';
    const free = beat === 'crafts-free', wages = beat === 'crafts-wages', night = beat === 'crafts-kept', settled = useSettled('tiles', 'tiles-brought');
    const parts = useMemo(buildWorks, []), paints = useMemo(() => skins(false), []);
    const [court, earth] = useMemo(() => {
        const laid = gravel('#c8a877', 9), material = new MeshStandardMaterial({ map: laid.map, bumpMap: laid.bump, bumpScale: 1.1, roughness: .97 });
        return [buildCourt(laid.span), material] as const;
    }, []);
    useEffect(() => () => { parts.forEach(p => p.geometry.dispose()); Object.values(paints).forEach(m => m.dispose()); court.dispose(); earth.dispose(); }, [parts, paints, court, earth]);
    const hands = useMemo(() => free ? HANDS.slice(0, 2) : wages ? [...HANDS.slice(0, 2), ...HANDS.slice(6)] : HANDS, [free, wages]);
    return <>
        {night && <Mood top="#0d1528" horizon="#3a3a4c" sun="#8ea6d8" cover={.12} night power={.35} />}
        <group position={[0, FLOOR, 0]} scale={M}>
            <mesh geometry={court} material={earth} receiveShadow />
            {parts.map(({ finish, geometry }) => <mesh key={finish} geometry={geometry} material={paints[finish]} castShadow={finish !== 'glow'} receiveShadow />)}
            <Model build={buildHeaps} roughness={.97} metalness={0} grain="none" both />
            <group position={[9.4, 0, 6]}><Model build={buildBenches} roughness={.6} metalness={0} grain="none" /><TimurSet build={awning} shadows /></group>
            <group position={[14.4, 0, -2.6]} rotation-y={-.5}>
                <Model build={buildKiln} roughness={.95} metalness={0} grain="none" />
                <pointLight position={[0, .8, 2.3]} color="#ff8a3c" intensity={night ? 60 : 16} distance={14} decay={2} />
            </group>
            <group position={[-2.9, 0, -6]} rotation-y={-Math.PI / 2}><Model build={buildLitter} roughness={.72} metalness={.05} grain="none" /></group>
            <group position={[1.6, 0, -13.4]}><Model build={buildPlanTable} roughness={.8} metalness={0} grain="none" /></group>
            {!free && !night && <Haul />}
            {!free && <Elephant at={[8.6, 0, -10.8]} facing={-1.9} />}
            <Crowd members={DIGGERS} metre={1} />
            <Crowd members={hands} metre={1} />
            {!free && <Crowd members={PORTERS} metre={1} clips={['walk', 'carry']} drive={carry} />}
            {free && <Crowd members={LEAVERS} metre={1} clips={['walk', 'carry']} drive={leave} />}
            {wages && <><group position={[1, 0, -8.6]}><TimurSet build={paytable} shadows /></group><Crowd members={PAID} metre={1} /><Crowd members={[man(-.1, -8.3, Math.PI / 2, 'sit', 3, 'timurid-elder'), man(-.2, -9.6, 1.2, 'nod', 5)]} metre={1} /></>}
            {[[-15.6, .2, -1.2], [-3.4, 0, -10.6], [6.4, 0, -13.6]].map(at => <group key={at[0]}>
                {night && <Fire position={ring([at[0], .1, at[2]])} scale={.55} />}
                <pointLight position={[at[0], 1.9, at[2]]} color="#ff9a4a" intensity={night ? 130 : 0} distance={24} decay={2} />
            </group>)}
            <pointLight position={[14.6, 21, -43]} color="#ffae62" intensity={night ? 420 : 0} distance={44} decay={2} />
        </group>
        {!night && <Notable model="timur" at={[-2.95 * M, FLOOR + .06 * M, -6 * M]} facing={-Math.PI / 2} metre={M} clip="sit" />}
        <Notable model="c-timurid-elder" tint="#5d6f6a" at={[.7 * M, FLOOR, -14.7 * M]} facing={.25} metre={M} clip="think" />
        <Taker deed="tiles" flag="tiles-brought" thing="tiles" model="c-timurid-man-b" tint="#5d6f6a" at={[5.4 * M, FLOOR, 7.2 * M]} facing={-1.2} metre={M} before="wait" after="nod" />
        {settled && <group position={[6.6 * M, FLOOR, 8.2 * M]} scale={M}><Thing id="tiles" /></group>}
        {!night && <SmokeColumn at={[14.4 * M, FLOOR + 2.8 * M, -2.6 * M]} height={12} color="#b9aea0" spread={.25} count={8} />}
    </>;
}
