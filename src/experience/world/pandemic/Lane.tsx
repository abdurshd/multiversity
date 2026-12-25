/* Peace Lane, Hankou, January 2020: sixty-two doors, a noodle shop, washing overhead and a gate that is about to be shut. Later the same lane with its tables out in the spring, or full of people one night too early. */
import { useEffect, useMemo } from 'react';
import { MeshStandardMaterial, RepeatWrapping } from 'three';
import { Mood } from '../../look/Mood';
import { Crowd, type Member } from '../../people/Crowd';
import { Extra } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { Steam } from '../../walk/DeedScene';
import { Many } from '../helix/Many';
import type { Spot } from '../helix/poses';
import { Towers } from '../helix/Towers';
import { Sign } from '../helix';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { Puddles } from '../Puddles';
import { canvasTexture } from '../textures';
import { buildBay, buildFolded, buildLaneBarrier, buildLaneGate, buildLaneThings, buildList, buildNoodleShop, buildOverhead, buildShopGlow, buildTable, buildVegetableCart } from './laneKit';
import { buildCar, buildLantern, buildScooter } from './street';

const M = 3.04, HERE: Spot[] = [{ at: [0, 0, 0] }], MORNING: Vec3 = [9, 66, 62], HAN = 'bold 150px "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
const BRICK = ['#8f7a6a', '#9a5f4c', '#a59a88', '#8a8f8c', '#a8745c', '#b0a48c'];
/** Brick houses shoulder to shoulder; the gap on the left is the noodle shop. */
const DOORS: House[] = ([[-1, 24.3, 6.2], [-1, 18, 6.2], [-1, 11.6, 6.4], [-1, 5.2, 6.2], [-1, .1, 3.9], [-1, -10.4, 5.8], [-1, -16.2, 5.6], [1, 24, 6], [1, 17.8, 6.2], [1, 11.4, 6.4], [1, 5, 6.2], [1, -1.2, 6], [1, -7.4, 6.2], [1, -13.4, 5.6], [1, -17.9, 3.2]] as const).map(([s, z, wide], i): House => ({
    at: [s * 6.4 * M, 0, z * M], turn: s > 0 ? -Math.PI / 2 : Math.PI / 2, wide, deep: 7, floors: 1 + (i * 7 % 5 < 2 ? 1 : 0), wall: BRICK[(i * 5 + 2) % 6], trim: '#c9c0ae', roof: '#4b5254', pitched: i % 3 !== 1, flat: i % 3 === 1, balconies: i % 4 === 3, seed: 90 + i,
}));
const SHOP_ABOVE: House[] = [{ at: [-6.4 * M, 3.6 * M, -4.9 * M], turn: Math.PI / 2, wide: 5.2, deep: 7, floors: 0, wall: '#9a5f4c', trim: '#c9c0ae', roof: '#4b5254', pitched: true, seed: 131 }];
const ACROSS: House[] = Array.from({ length: 5 }, (_, i): House => ({ at: [(i - 2) * 11 * M, 0, -44 * M], wide: 10.4, deep: 9, floors: 4 + (i * 3 % 4), wall: ['#b9a68e', '#cfc8b6', '#9aa7a6', '#c2a892', '#aeb0a4'][i], shop: ['#7a2f28', '#3a4a52'][i % 2], balconies: i % 2 === 0, flat: true, seed: 150 + i }));
const CITY: [number, number, number, number][] = Array.from({ length: 13 }, (_, i) => [-150 + i * 25, -215 - (i * 37 % 70), 17, 78 + (i * 41 % 70)]);
const LANTERNS: Spot[] = [15.4, 9, 3.6, -2.2, -8.2, -12, -16.4].flatMap((z, i) => [-1.5, 0, 1.5].map(x => ({ at: [x + (i % 2) * .3, 5.15 - Math.abs(x) * -.12, z] as Vec3, size: 1.25 }))).concat([{ at: [-2.05, 3.4, -20], size: 1.7 }, { at: [2.05, 3.4, -20], size: 1.7 }]);
const SCOOTERS: Spot[] = [{ at: [2.2, 0, 14.6], turn: .3, tint: '#ffffff' }, { at: [2.3, 0, -5.1], turn: 2.9 }, { at: [-2.2, 0, 13.4], turn: -.2 }, { at: [4.6, 0, -24.6], turn: 1.5 }];
const CARS: Spot[] = [{ at: [-7, 0, -30], turn: 1.57, tint: '#c9d2d8' }, { at: [6.8, 0, -36], turn: -1.57, tint: '#8a3a30' }];
const FOLDED: Spot[] = [{ at: [2.35, 0, -8.2], turn: 0 }, { at: [2.3, 0, -10.2], turn: .1 }];
const TABLES: Spot[] = [[.95, .4], [1, 3.1], [-1.2, 1.4], [1, -7.6], [-.9, -9.7], [1, -10.8], [-1, -12.6], [.9, -14], [-.9, -15.6], [.9, -17]].map(([x, z], i) => ({ at: [x, 0, z], turn: i * .5 }));
const POOLS = [[.8, 9, 1.6, 2.4], [-1.2, 1.2, 1.3, 2.2], [.3, -8.4, 2, 1.6], [-.6, -16, 1.8, 2.6], [1.5, 15, 1.4, 1.8]] as const;

const KINDS = ['wuhan-man', 'wuhan-woman', 'wuhan-woman-2', 'modern-boy', 'wuhan-man', 'wuhan-woman', 'modern-girl'], COATS = ['#7a3a34', '#3f5f78', '#8a8f92', '#5a4a6a', '#a8743a', '#3f6a5a', '#c9b48a', '#2f3a4a'];
const one = (i: number, x: number, z: number, facing: number, clip: Member['clip'], y = 0): Member => ({ kind: KINDS[i % 7], position: [x, y, z], facing, clip, phase: i * 1.31, tint: COATS[(i * 3) % 8] });
/** Whoever is grown up wears a mask out of doors. */
const covered = (people: Member[]) => people.map(m => m.kind.startsWith('wuhan') ? { ...m, kind: `${m.kind}-mask` } : m);
/** The last evening: few people, and none of them close to another. */
const EVENING: Member[] = covered([one(0, -2.1, -8.4, 1.4, 'wait'), one(1, 2.2, -.6, -1.7, 'look'), one(4, -.9, -12.2, 2.8, 'walk'), one(2, -2.2, 2.4, 1.6, 'listen'), one(5, 1.7, -23.4, 3, 'trudge'), one(1, -1.4, -24.8, 2.9, 'trudge'), one(4, 3.4, -26.6, 2.6, 'wait')]);
const DINERS: Member[] = TABLES.flatMap(({ at: [x, , z], turn = 0 }, t) => Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 6.283 + .3 + turn; return one(t * 5 + i, x + Math.sin(a) * .98, z + Math.cos(a) * .98, a + Math.PI, 'sit', .02); }).filter((_, i) => (t * 3 + i) % 7 !== 2));
const SERVING: Member[] = [one(1, -.3, -6.6, 2.2, 'carry'), one(4, 2.2, -4.6, -1.6, 'cheer'), one(3, .1, 5.4, 2.4, 'run'), one(6, -.5, 6, 2.8, 'run'), one(5, -2.1, 3.9, 1.2, 'clap')].map((m, i) => i < 2 ? covered([m])[0] : m);
const REVEL: Member[] = (() => {
    const random = mulberry32(2020), out: Member[] = [];
    for (let i = 0; i < 46; i++) { const row = Math.floor(i / 3), z = 6.4 - row * 1.72 + random() * .6, x = (i % 3 - 1) * 1.55 + (random() - .5) * .5; if (z < -7 && z > -14.4 && Math.abs(x) < 1) continue; out.push(one(i, x, z, i % 4 ? Math.PI + (random() - .5) * 1.2 : random() * 6, (['walk', 'cheer', 'talk', 'clap', 'talk2', 'look', 'stroll'] as const)[i % 7])); }
    return out;
})();

/** Granite slabs worn hollow in the middle, a gutter on both sides. */
const paving = () => { const t = canvasTexture('hankou-slabs', 1024, (ctx, s) => {
    const random = mulberry32(12); ctx.fillStyle = '#5a5651'; ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < 16; r++) for (let x = -(r % 2) * 40; x < s;) { const w = 90 + random() * 110, g = 112 + random() * 34; ctx.fillStyle = `rgb(${g},${g - 4},${g - 11})`; ctx.fillRect(x + 2, r * 64 + 2, w - 4, 60); ctx.fillStyle = `rgba(255,250,240,${random() * .1})`; ctx.fillRect(x + 4, r * 64 + 4, w - 8, 10); x += w; }
    for (let i = 0; i < 5200; i++) { ctx.fillStyle = `rgba(${random() < .5 ? '30,28,26' : '210,204,192'},${random() * .13})`; ctx.fillRect(random() * s, random() * s, 1 + random() * 5, 1 + random() * 4); }
    for (const x of [0, s - 46]) { ctx.fillStyle = '#403d3a'; ctx.fillRect(x, 0, 46, s); ctx.fillStyle = 'rgba(20,20,20,.6)'; ctx.fillRect(x + 16, 0, 14, s); }
}); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1, 7.4); return t; };

export function HankouLane() {
    const { id } = useStage(), spring = id === 'spring-lane', feast = id === 'new-year-lane', dusk = !spring && !feast, open = !dusk;
    const ground = useMemo(() => new MeshStandardMaterial({ map: paving(), roughness: .72 }), []);
    useEffect(() => () => ground.dispose(), [ground]);
    return <group>
        {spring && <Mood top="#5f93cc" horizon="#e6ecec" sun="#fff0d2" cover={.24} sunAt={MORNING} film="clear" power={3} />}
        {feast && <Mood top="#141d33" horizon="#54404a" sun="#a9b8d8" night cover={.4} film="night" power={.3} />}
        <Houses list={DOORS} metre={M} lit={spring ? .08 : .62} day={spring ? 1 : .15} />
        <Houses list={SHOP_ABOVE} metre={M} lit={spring ? .1 : .8} day={spring ? 1 : .1} /><Houses list={ACROSS} metre={M} lit={spring ? .1 : .6} day={spring ? 1 : .1} goods />
        <Towers spots={CITY} lit={!spring} seed={12} metre={1.6} />
        <mesh rotation-x={-Math.PI / 2} position={[0, .045, 3 * M]} material={ground} receiveShadow><planeGeometry args={[5.9 * M, 46 * M]} /></mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, .035, -29.5 * M]} receiveShadow><planeGeometry args={[70 * M, 19 * M]} /><meshStandardMaterial color="#4b4d50" roughness={.7} /></mesh>
        <group scale={M}>
            {!spring && <Puddles pools={POOLS} height={.03} color="#4a4f5c" opacity={.7} />}
            <group position={[-2.92, 0, -4.9]} rotation-y={Math.PI / 2}>
                <Model build={buildNoodleShop} roughness={.6} metalness={.08} grain="none" /><Many build={buildShopGlow} spots={HERE} glow={spring ? .8 : 1.8} shadow={false} />
                <Sign text="热干面" at={[0, 3.55, .37]} width={3.2} height={.72} color="#ffd98a" background="#4a1c16" lit={!spring} font={HAN} />
                <Steam at={[-1.85, 1.38, .05]} wide={.34} high={1.1} /><Steam at={[-1.05, 1.38, .05]} wide={.28} high={.9} />
            </group>
            <group position={[0, 0, -20]}><Model build={buildLaneGate} roughness={.75} metalness={0} grain="none" /><Sign text="平安里" at={[0, 4.1, .19]} width={2.7} height={.74} color="#f0cf7a" background="#7a2a20" lit={false} font={HAN} /></group>
            {!open && <Model build={buildLaneBarrier} position={[0, 0, -19.1]} roughness={.6} metalness={.1} grain="none" />}
            <Model build={buildOverhead} roughness={.9} metalness={0} grain="none" both /><Model build={buildLaneThings} roughness={.9} metalness={0} grain="none" />
            <group position={[2.35, 0, 11.4]} rotation-y={-1.15}><Model build={buildList} roughness={.9} metalness={0} grain="none" /><Sign text="登记处" at={[0, 2.24, .05]} width={1.1} height={.26} color="#fff3d8" background="#b3261e" lit={false} font={HAN} /></group>
            <Model build={buildBay} position={[-2.82, 5.05, 9.4]} rotation={[0, Math.PI / 2, 0]} roughness={.85} metalness={0} grain="none" />
            <Extra kind="wuhan-woman-2" at={[-2.62, 4.22, 9.45]} facing={1.75} clip={spring ? 'clap' : 'look'} tint="#8a5a6a" />
            {!spring && <Model build={buildVegetableCart} position={[1.95, 0, 4.95]} rotation={[0, 1.45, 0]} roughness={.8} metalness={0} grain="none" />}
            {dusk && <Many build={buildFolded} spots={FOLDED} roughness={.6} metalness={0} grain="none" />}
            {spring && <Many build={buildTable} spots={TABLES} roughness={.55} metalness={.05} grain="none" />}
            <Many build={buildLantern} spots={LANTERNS} roughness={.6} metalness={0} grain="none" /><Many build={buildLantern} spots={LANTERNS} glow={spring ? .12 : feast ? .85 : .5} shadow={false} />
            <Many build={buildScooter} spots={SCOOTERS} roughness={.45} metalness={.15} grain="none" /><Many build={buildCar} spots={CARS} roughness={.35} metalness={.3} />
            <Crowd key={id === 'spring-lane' ? 'spring' : feast ? 'feast' : 'dusk'} members={spring ? DINERS : feast ? REVEL : EVENING} detail={18} />
            {spring && <Crowd members={SERVING} detail={22} />}
        </group>
        <hemisphereLight args={['#dfeaf6', '#a89a86', 1]} intensity={spring ? .95 : 0} />
        <pointLight position={[-3.1 * M, 2.5 * M, -4.6 * M]} color="#ffc98a" intensity={spring ? 40 : 210} distance={36} decay={1.8} />
        <pointLight position={[0, 4.4 * M, 9.6 * M]} color="#ff9a6a" intensity={spring ? 0 : feast ? 340 : 190} distance={40} decay={1.75} />
        <pointLight position={[0, 4.2 * M, -15 * M]} color="#ffb07c" intensity={spring ? 0 : feast ? 360 : 230} distance={40} decay={1.75} />
        <pointLight position={[.4 * M, 4.4 * M, 2.4 * M]} color="#ffa878" intensity={spring ? 0 : feast ? 300 : 130} distance={36} decay={1.8} />
    </group>;
}
