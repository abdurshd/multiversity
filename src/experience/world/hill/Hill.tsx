/* The boy's hill: Samarkand far below, a circle of lime, a cut that points to noon, and a cauldron of sumalak, because it is the first day of spring. */
import { useEffect, useMemo } from 'react';
import { SphereGeometry } from 'three';
import { Mood } from '../../look/Mood';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { Steam } from '../../walk/DeedScene';
import { useSettled } from '../../walk/deeds';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { Fire, mulberry32 } from '../parts';
import { groundNoise } from '../textures';
import { buildAwning, buildFarCity } from '../timur/camp';
import { TimurSet } from '../TimurSet';
import { piece } from '../../battle/machines';
import { buildCauldron, buildCut, buildInstruments, buildPlan, buildPlumb, buildRing, buildSlab, buildSlopes, buildTop, buildTulip, depth, RING } from './kit';

const M = 1.8, PI = Math.PI, CLOTH = ['#a98a5c', '#7d6a4c', '#8d5a3c', '#5d6f6a', '#b7a27a', '#6d4a3a', '#93805c'];
const man = (x: number, z: number, facing: number, clip: Member['clip'], i: number, kind = 'timurid-man', y = 0): Member => ({ kind, position: [x, y + .02, z], facing, clip, phase: i * 1.37, tint: CLOTH[i % CLOTH.length], size: .97 + i % 4 * .02 });
const SHARE = .3;
const POT: Vec3 = [-10.4, 0, 5.2], PLUMB: Vec3 = [0, 0, 8.2], TENT: Vec3 = [11, 0, 5];
const DIGGERS: Member[] = [-19, -16.6, -13.8, -11, -8, -5].map((z, i) => man(i % 2 ? .5 : -.5, z, i % 2 ? PI + .4 : .3, (['crouch', 'carry', 'kneel', 'crouch', 'carry', 'kneel'] as const)[i], i, i % 3 ? 'timurid-man' : 'timurid-man-b', -depth(z) * SHARE));
const HANDS: Member[] = [man(-2.6, -9, 1.4, 'carry', 1), man(2.7, -13.4, -1.3, 'look', 2, 'timurid-man-b'), man(3, -4, -1.8, 'talk', 3), man(4, -3.4, -2.4, 'listen', 4, 'timurid-elder'), man(-14, -26, .4, 'kneel', 5), man(-9.4, -28.6, .3, 'crouch', 6), man(-17.6, -21.6, .9, 'carry', 0), man(16.4, -24, -.6, 'kneel', 2), man(19.6, 2.6, -1.2, 'wait', 1, 'timurid-spear'), man(-19, 6.4, 1.2, 'breathe', 4, 'timurid-spear')];
const COOKS: Member[] = [{ ...man(POT[0] + 1.35, POT[2] - .5, -1.3, 'present', 1, 'timurid-woman'), tint: '#a8453f' }, { ...man(POT[0] - 1.4, POT[2] - .3, 1.3, 'talk', 2, 'timurid-woman-b'), tint: '#3f7f86' }, { ...man(POT[0] - .5, POT[2] - 1.7, .2, 'clap', 4, 'timurid-woman'), tint: '#c79a3c' }, { ...man(POT[0] - 2.3, POT[2] + .9, 1.9, 'look', 3, 'timurid-woman-b'), tint: '#8a3f5c' }, man(POT[0] - 2.9, POT[2] - .4, 1.5, 'wait', 5, 'timurid-elder')];
/** Baskets of earth go up out of the cut and down again empty. */
const PORTERS: Member[] = Array.from({ length: 8 }, (_, i) => man(0, 0, 0, 'walk', i, i % 2 ? 'timurid-man' : 'timurid-man-b'));
const carry = (live: Live[], now: number) => live.forEach((l, i) => { const u = (now * .03 + i / 8) % 1, back = u > .5, k = back ? 2 - u * 2 : u * 2; l.x = 3.4 + 22 * k; l.z = -11 - 7 * k + (back ? 1 : -1) * .8; l.facing = back ? -1.27 : 1.87; l.clip = back ? 'walk' : 'carry'; l.hidden = false; });
/** Twenty pupils on carpets under an awning over the line, and one of them on his feet, who knows better. */
const PUPILS: Member[] = Array.from({ length: 20 }, (_, i): Member => ({ ...man(-4 + (i % 5) * 1.7 + Math.floor(i / 5) % 2 * .4, 2 + Math.floor(i / 5) * 1.5, PI, i === 7 ? 'argue' : 'heels', i, i % 3 ? 'timurid-boy' : 'timurid-boy-b'), size: .94 + i * 3 % 5 * .025 }));
/** Camels with the marble on its way down to the city wall. */
const CAMELS: Member[] = Array.from({ length: 7 }, (_, i): Member => ({ kind: 'camel', position: [0, 0, 0], clip: 'walk', phase: i * .6 }));
const DRIVERS: Member[] = Array.from({ length: 3 }, (_, i) => man(0, 0, 0, 'walk', i));
const train = (live: Live[], now: number) => live.forEach((l, i) => { const z = 8 - ((now * .8 + i * 4.2) % 38); l.x = 6 + Math.sin(z / 8) * .8; l.z = z; l.facing = PI; l.hidden = false; });
const lead = (live: Live[], now: number) => live.forEach((l, i) => { const z = 8 - ((now * .8 + i * 12.6 + 2.6) % 38); l.x = 4.7 + Math.sin(z / 8) * .8; l.z = z; l.facing = PI; l.hidden = false; });

const TULIPS: Spot[] = (() => { const r = mulberry32(22), out: Spot[] = []; while (out.length < 330) { const a = r() * 6.28, d = 9 + r() * 25, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 2.4 || Math.abs(Math.hypot(x - RING.x, z - RING.z) - RING.r) < 1.4 || Math.hypot(x - POT[0], z - POT[2]) < 3 || Math.hypot(x - TENT[0], z - TENT[2]) < 5 || (x > 2 && x < 28 && z < -9 && z > -20)) continue; out.push({ at: [x, 0, z], turn: r() * 6, size: .8 + r() * .7 }); } return out; })();
const TREES: Planted[] = [[-22, 14, 4.6], [-26, 5, 5.2], [24, 13, 4.8], [28, 2, 5], [-29, -14, 4.6], [21, 20, 5.4]].map(([x, z, tall], i) => ({ at: [x, -.05, z] as Vec3, tall, species: 'linden' as const, leaf: i % 2 ? '#ffb9d2' : '#ffe3ee', bark: '#5b4638' }));
const GROVES: Planted[] = Array.from({ length: 90 }, (_, i) => { const a = 2.2 + i * .043, d = 96 + (i * 37 % 60); return { at: [Math.sin(a) * d, -17, Math.cos(a) * d] as Vec3, tall: 9 + i * 5 % 6, species: i % 3 ? 'poplar' as const : 'bush' as const, leaf: ['#8fa05a', '#a5b06a', '#7f9450'][i % 3] }; });
const HEAPS: Spot[] = Array.from({ length: 9 }, (_, i) => ({ at: [24.6 + (i * 1.9) % 5, -.3, -20 + (i * 2.7) % 7], size: 1.3 + i % 3 * .5, turn: i }));
const heap = () => piece(new SphereGeometry(1, 14, 8, 0, 6.283, 0, PI / 2), '#a88657', [0, 0, 0], [0, 0, 0], [1.5, .8, 1.2]).toNonIndexed();
const SLABS: Spot[] = Array.from({ length: 8 }, (_, i) => ({ at: [4.4 + i % 2 * .75, Math.floor(i / 2) * .13, 11.2], turn: (i % 3 - 1) * .06 }));
const cutBegun = () => buildCut(SHARE, false), cutDone = () => buildCut(1, true), low = () => buildRing(.8, .34, .75), tall = () => buildRing(2.7, .82, .5);

export function Hill() {
    const { id } = useStage(), arc = id === 'hill-arc', school = id === 'hill-school', wall = id === 'hill-wall', laid = useSettled('slab', 'first-degree');
    const [top, slopes, earth] = useMemo(() => [buildTop(), buildSlopes(), groundNoise('#ffffff', [1, 1], 23, 'grass')] as const, []);
    useEffect(() => () => { top.dispose(); slopes.dispose(); }, [top, slopes]);
    return <>
        {(arc || school) && <Mood top="#3f78b4" horizon="#ecd9b4" sun="#ffdba0" cover={.12} night={false} />}
        {wall && <Mood top="#7f8d9c" horizon="#c9c5ba" sun="#e6dccb" cover={.9} night={false} />}
        <group scale={M}>
            <mesh geometry={top} receiveShadow><meshStandardMaterial vertexColors map={earth} roughness={.97} userData-grain="ground" /></mesh><mesh geometry={slopes} receiveShadow><meshStandardMaterial vertexColors map={earth} roughness={.97} userData-grain="ground" /></mesh>
            <Model key={String(arc)} build={arc ? cutDone : cutBegun} roughness={.93} metalness={0} grain="none" />
            <Model build={buildPlan} roughness={.95} metalness={0} grain="none" /><Model key={arc ? 'tall' : 'low'} build={arc ? tall : low} roughness={.93} metalness={0} grain="none" />
            <group position={[-26, -17, -172]} scale={1.5}><TimurSet build={buildFarCity} /></group>
            <Wood trees={GROVES} far shadow={false} /><Wood trees={TREES} />
            {!arc && <Many build={buildTulip} spots={TULIPS} roughness={.8} grain="none" shadow={false} />}
            <Many build={heap} spots={HEAPS} roughness={.97} grain="none" />
            <group position={PLUMB}><Model build={buildPlumb} roughness={.6} metalness={.1} grain="none" /></group>
            {!wall && <Many build={buildSlab} spots={SLABS} roughness={.4} grain="none" />}{laid && !wall && <Model build={buildSlab} position={[0, .02, 7]} roughness={.4} grain="none" />}
            <group position={TENT} rotation-y={-.35} scale={.62}><TimurSet build={buildAwning} shadows /></group><group position={[TENT[0] - .6, 0, TENT[2] + .4]} rotation-y={-.35}><Model build={buildInstruments} roughness={.7} metalness={.05} grain="none" /></group>
            {arc && <mesh position={[.72, .465 - depth(-2.09), -2.09]} rotation-x={-PI / 2}><circleGeometry args={[.17, 24]} /><meshBasicMaterial color="#fff3c4" toneMapped={false} /></mesh>}
            {!arc && !school && !wall && <><group position={POT}><Model build={buildCauldron} roughness={.75} metalness={.1} grain="none" /><group position={[0, .1, .5]}><Fire scale={.34} /></group><Steam at={[0, 1, 0]} wide={.6} high={1.3} /></group><pointLight position={[POT[0], .7, POT[2] + 1.2]} color="#ff9a4a" intensity={8} distance={6} decay={2} /><Crowd members={COOKS} metre={1} /></>}
            {!school && !wall && <><Crowd members={DIGGERS} metre={1} /><Crowd members={PORTERS} metre={1} clips={['walk', 'carry']} drive={carry} /></>}<Crowd members={HANDS} metre={1} />
            {school && <><Crowd members={PUPILS} metre={1} />{[-3, 0, 3].map(x => <mesh key={x} position={[x, .03, 4.4]} rotation-x={-PI / 2} receiveShadow><planeGeometry args={[2.8, 6.4]} /><meshStandardMaterial color={x ? '#8a3a30' : '#2f5168'} roughness={.95} /></mesh>)}</>}
            {wall && <><Crowd members={CAMELS} metre={1} drive={train} clips={['walk']} /><Crowd members={DRIVERS} metre={1} drive={lead} clips={['walk']} /></>}
        </group>
        <Notable model="ulugh-boy" at={(arc ? [1.9, .02, -1.4] : school ? [-.4, .02, -.4] : [1.5, .02, 6.6]).map(n => n * M) as Vec3} facing={arc ? -2.2 : school ? 0 : -1.1} metre={M * .8} clip={school ? 'listen' : wall ? 'folded' : 'present'} />
        <Notable model="c-timurid-elder" tint="#5d6f6a" at={(school ? [1.4, .02, -.2] : [-1.6, .02, 9.4]).map(n => n * M) as Vec3} facing={school ? .2 : 2.2} metre={M} clip={school ? 'talk' : 'think'} />
        {!school && <Notable model="c-timurid-elder" tint="#7a2f35" at={[8.2 * M, .02 * M, 8.6 * M]} facing={-.8} metre={M} clip="read" />}
    </>;
}
