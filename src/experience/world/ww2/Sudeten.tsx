/* The Czechoslovak line in the border mountains, autumn 1938: blockhouses on the ridge, light posts and fire trenches
   between them, belts of wire and steel across the valley road, and a Sudeten village on the far side. */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { landforms } from '../../battle/landforms';
import { Column } from '../../people/Column';
import { Crowd, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Mood } from '../../look/Mood';
import { Flag } from '../civilwar';
import { Batch, type Placement } from '../greatwar/scenery';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { groundNoise } from '../textures';
import { buildApron, buildHedgehog, buildLorry, buildSkoda, buildStores } from './army';
import { Plume } from './atmosphere';
import { buildAntiTank, buildBank, buildBlockhouse, buildPillbox, buildVillageChurch } from './fortKit';
import { Many, type Placed } from './Many';
import { Dispatch, PlanningRoom } from './sets';
import { Woodland } from './terrain';

/** Scene units in a metre, the same as the men of the battle. */
const M = 2.13;
const { smoothstep } = THREE.MathUtils;

/** Flat where the armies meet; wooded shoulders rise on both sides. */
function rise(x: number, z: number) {
    const wide = Math.abs(x), up = smoothstep(wide, 64, 128) * (1 - smoothstep(wide, 142, 196));
    const back = smoothstep(z, 96, 150) * (1 - smoothstep(z, 158, 205)) * 8;
    return .06 + Math.max(back, up * (15 + 4 * Math.sin(z * .031 + x * .01) + 2.4 * Math.sin(z * .083)) * (.72 + .28 * smoothstep(Math.abs(z), 0, 90)));
}

const road = (z: number) => 6 + smoothstep(z, 40, 74) * 24 + Math.sin(z * .028) * 5 * (1 - smoothstep(z, 10, 40)) * smoothstep(-z, 20, 60);

function Ground() {
    const [land, way] = useMemo(() => {
        const g = new THREE.PlaneGeometry(400, 410, 130, 130).rotateX(-Math.PI / 2), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) p.setY(i, rise(p.getX(i), p.getZ(i)));
        g.computeVertexNormals();
        // the cart road, worn into two ruts
        const at: number[] = [], tint: number[] = [], index: number[] = [], across = [-3.4, -2.5, -1.7, -.9, 0, .9, 1.7, 2.5, 3.4], c = new THREE.Color();
        const soil = ['#6f6a45', '#8d7c5b', '#75644a', '#8d7c5b', '#7d7850', '#8d7c5b', '#75644a', '#8d7c5b', '#6f6a45'], n = 110;
        for (let i = 0; i <= n; i++) {
            const z = -150 + i * 2.3, x = road(z);
            across.forEach((d, k) => {
                const wander = Math.sin(z * .5 + k) * .16;
                at.push(x + d + wander, rise(x + d, z) + .05 + (k === 2 || k === 6 ? 0 : .03), z);
                c.set(soil[k]).multiplyScalar(.93 + Math.sin(z * 1.7 + k * 2.1) * .07).toArray(tint, tint.length);
                if (i < n && k < across.length - 1) { const a = i * across.length + k, b = a + across.length; index.push(a, b, a + 1, a + 1, b, b + 1); }
            });
        }
        const r = new THREE.BufferGeometry();
        r.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
        r.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
        r.setIndex(index);
        r.computeVertexNormals();
        return [g, r] as const;
    }, []);
    const meadow = useMemo(() => groundNoise('#7c8350', [30, 31], 239, 'grass'), []);
    useEffect(() => () => { land.dispose(); way.dispose(); meadow.dispose(); }, [land, way, meadow]);
    return <>
        <mesh geometry={land} receiveShadow><meshStandardMaterial map={meadow} roughness={.98} /></mesh>
        <mesh geometry={way} receiveShadow><meshStandardMaterial vertexColors roughness={1} userData-grain="ground" /></mesh>
    </>;
}

const whole = () => buildBlockhouse(), broken = () => buildBlockhouse(true);
const FORTS: [number, number, number][] = [[0, 86, 0], [-92, 84, .3], [94, 88, -.26]];
const POSTS: Placed[] = ([[-46, 74, .16], [50, 72, -.2], [-66, 62, .5], [70, 66, -.4]] as const).map(([x, z, turn]) => ({ at: [x, rise(x, z), z], size: M, turn: Math.PI + turn }));
const BANKS: { long: number; at: Vec3; turn: number }[] = [
    { long: 13, at: [-24, 0, 67], turn: .08 }, { long: 9, at: [20.5, 0, 66], turn: -.12 }, { long: 8, at: [46, 0, 62], turn: -.2 },
];
const banks = BANKS.map(({ long }) => () => buildBank(long));

/** Loose rock tipped against the front of each blockhouse to burst shells early. */
const ROCKS: Placement[] = (() => {
    const random = mulberry32(27), out: Placement[] = [];
    for (const [fx, fz, turn] of FORTS) for (let i = 0; i < 130; i++) {
        const x = (random() - .5) * 38, z = -11.6 - random() ** 1.6 * 4.2 - (Math.abs(x) > 14 ? -2.4 : 0), c = Math.cos(turn), s = Math.sin(turn);
        const wx = fx + x * c + z * s, wz = fz - x * s + z * c, size = .3 + random() * .85;
        out.push({ at: [wx, rise(wx, wz) + size * .22 + Math.max(0, 1.1 - (-11.6 - z) * .4) * random(), wz], size: [size * 1.25, size * .8, size], rotation: [random() * 3, random() * 3, random() * 3], color: ['#8a8779', '#767364', '#9a9687', '#6d6d59'][i % 4] });
    }
    return out;
})();

const paintLorry = () => buildLorry('#535c3f', '#6d6b4c'), paintTank = () => buildSkoda('#5c6440'), paintGun = () => buildAntiTank('#59613e');
const store = () => buildStores(7);

const COTTAGES: House[] = ([[-22, -8, .2, 0], [-12, -14, -.15, 1], [-34, -10, .35, 1], [-27, -24, .1, 0], [-41, -22, .5, 0], [2, -12, -.5, 1], [9, -20, -.3, 0], [-8, -29, 0, 1]] as const).map(([x, z, turn, floors], i) => ({
    at: [x, 0, z], turn, wide: 8.4 + i % 3 * 1.2, deep: 6.4, floors, wall: ['#ddd2b8', '#cdb98f', '#d9d3c4', '#c7ad86'][i % 4], trim: '#ece4d0', roof: ['#7d4636', '#6d4236', '#84503c'][i % 3], shutters: ['#4d6352', '#6a4a35', '#455a6b'][i % 3], pitched: true, seed: i + 50,
}));

function Garrison({ mood }: { mood: 'ready' | 'glad' | 'beaten' }) {
    const men = useMemo<Member[]>(() => {
        const random = mulberry32(12), out: Member[] = [], tints = ['#6f7b52', '#67734c', '#788359'];
        const add = (x: number, z: number, facing: number, clip: ClipName) => out.push({ kind: 'adrian', position: [x, rise(x, z), z], facing, clip, tint: tints[out.length % 3], phase: random() * 8, size: .96 + random() * .08 });
        BANKS.forEach(({ long, at: [bx, , bz], turn }, b) => {
            for (let d = -long / 2 + 1; d < long / 2 - .6; d += 1.6 + random() * .8) {
                const x = bx + Math.cos(turn) * d * M, z = bz - Math.sin(turn) * d * M + 1.9;
                if (mood === 'glad') { if (random() < .85) add(x, z - 4 * random(), Math.PI + (random() - .5) * 2.4, random() < .6 ? 'cheer' : random() < .5 ? 'clap' : 'talk'); }
                else if (mood === 'ready') add(x, z, Math.PI + turn + (random() - .5) * .2, random() < .5 ? 'aim' : random() < .5 ? 'kneel' : 'look');
                else if (b && random() < .3) add(x, z, random() * 6, 'sit');
            }
        });
        if (mood === 'beaten') return out;
        for (const [x, z] of [[-8, 60], [32, 57]]) { add(x - 2.2, z + 3, Math.PI, 'crouch'); add(x + 2.4, z + 3.6, Math.PI + .4, 'kneel'); add(x + 4.6, z + 6, Math.PI, 'look'); }
        add(27, 76, -2.4, 'talk'); add(24.6, 74.4, .8, 'listen'); add(25.4, 77.8, 1.6, 'wait'); add(36, 82, 3.4, 'talk2'); add(38.4, 81, -1.2, 'nod');
        add(-3.8, 71.2, Math.PI, 'look'); add(4.4, 71.6, 3.4, 'breathe');
        return out;
    }, [mood]);
    return <Crowd members={men} metre={M} />;
}

export function Sudeten1938() {
    const beat = useExperience(state => state.beatId), fighting = useExperience(state => state.phase === 'battle');
    const lost = beat === 'czech-falls', coup = beat === 'hitler-falls';
    const { hogs, wire } = useMemo(() => {
        const hills = fighting ? landforms.sudeten : undefined, floor = (x: number, z: number) => Math.max(rise(x, z), hills?.(x, z) ?? 0);
        const random = mulberry32(5), hogs: Placed[] = [], wire: Placed[] = [];
        for (const row of [28, 34]) for (let x = -112; x <= 112; x += 6.4) {
            const px = x + (row === 34 ? 3.2 : 0) + random(), z = row + Math.sin(x * .7) * 2.2 + random();
            if (Math.abs(px - road(z)) < 7) continue;
            hogs.push({ at: [px, floor(px, z) - .1, z], size: M * (.86 + random() * .2), turn: random() * 6, lean: [(random() - .5) * .2, 0, (random() - .5) * .2], tint: ['#ffffff', '#d8cfc6', '#b8aca2'][Math.floor(random() * 3)] });
        }
        for (const row of [20, 45]) for (let x = -110; x <= 110; x += 12.6) {
            if (Math.abs(x - road(row)) < 10) continue;
            const z = row + Math.sin(x * .09 + row) * 2.6;
            wire.push({ at: [x, floor(x, z), z], size: M, turn: -Math.atan(Math.cos(x * .09 + row) * .234) });
        }
        return { hogs, wire };
    }, [fighting]);
    const forests = useMemo<Vec3[]>(() => {
        const random = mulberry32(219), out: Vec3[] = [];
        for (let i = 0; i < 900 && out.length < 230; i++) {
            const x = (random() - .5) * 360, z = -170 + random() * 350, ridge = Math.abs(x) > 76 + random() * 22, behind = z > 112 + random() * 14;
            if (!ridge && !behind || FORTS.some(([fx, fz]) => Math.hypot(x - fx, z - fz) < 27) || Math.abs(x) < 118 && z > 40 && z < 84) continue;
            out.push([x, rise(x, z) - .3, z]);
        }
        return out;
    }, []);
    return <group>
        <Mood top="#4d6d8c" horizon={lost ? '#a79f92' : '#c9c1a6'} cover={lost ? .8 : .5} />
        <Ground />
        <Woodland spots={forests} />
        {coup && <group position={[-30, .1, -92]}><PlanningRoom dark region="bohemia" /><Dispatch position={[0, 0, 5.6]} cabinet sealed /></group>}
        {FORTS.map(([x, z, turn], i) => <Model key={x} build={lost && !i ? broken : whole} position={[x, rise(x, z) - .1, z]} rotation={[0, Math.PI + turn, 0]} scale={M} roughness={.95} metalness={0} grain="none" both />)}
        <Batch items={ROCKS} shape="crown" shadow />
        <Many build={buildPillbox} items={POSTS} both />
        {BANKS.map(({ at, turn }, i) => <Model key={i} build={banks[i]} position={at} rotation={[0, Math.PI + turn, 0]} scale={M} roughness={1} metalness={0} grain="none" both />)}
        <Many build={buildHedgehog} items={hogs} grain="metal" roughness={.85} metalness={.15} />
        <Many build={buildApron} items={wire} shadow={false} roughness={.8} />
        {!fighting && <Garrison mood={lost ? 'beaten' : coup ? 'glad' : 'ready'} />}
        {!lost && <Many build={paintGun} items={GUNS} grain="metal" roughness={.75} metalness={.1} />}
        <Model build={paintTank} position={[31, 0, 80]} rotation={[0, Math.PI + .25, 0]} scale={M} roughness={.78} metalness={.12} />
        <Model build={paintTank} position={[-31, 0, 82]} rotation={[0, Math.PI - .2, 0]} scale={M} roughness={.78} metalness={.12} />
        <Model build={paintLorry} position={[39, 0, 92]} rotation={[0, .2, 0]} scale={M} roughness={.8} metalness={.08} />
        <Model build={paintLorry} position={[33.4, 0, 104]} rotation={[0, -.1, 0]} scale={M} roughness={.8} metalness={.08} />
        <Model build={store} position={[24, 0, 82]} rotation={[0, 2.6, 0]} scale={M} roughness={.85} metalness={.05} />
        <Model build={store} position={[-20, 0, 75.4]} rotation={[0, .4, 0]} scale={M} roughness={.85} metalness={.05} />
        <Flag position={[0, 9, 90]} kind="czechoslovakia" height={8} size={1.2} lower={lost} />
        {lost && <>
            <Plume position={[-12, 7, 75]} height={44} color="#2e2a28" />
            <Plume position={[-60, 3, 40]} height={36} color="#3a3532" delay={.5} />
            <Plume position={[66, 6, 66]} height={40} color="#3a3532" delay={.3} />
            <Column kind="adrian" from={[-54, 58]} to={[44, 58]} files={2} ranks={15} gap={1.7} abreast={1.3} metre={M} pace={.8} tint="#6f7b52" />
        </>}
        {/* the way through the belts is closed with a bar across two concrete blocks */}
        <Batch items={BARRIER} shadow />
        {!coup && <group position={[-24, 0, -108]}>
            <Houses list={COTTAGES} metre={1.6} lit={.05} />
            <Model build={buildVillageChurch} position={[-15, 0, -26]} rotation={[0, .12, 0]} scale={1.5} roughness={.92} metalness={0} grain="none" />
        </group>}
    </group>;
}
const GUNS: Placed[] = [{ at: [-8, .06, 60], size: M, turn: Math.PI + .1 }, { at: [32, .06, 57], size: M, turn: Math.PI - .15 }];
const BARRIER: Placement[] = [
    { at: [road(40) - 5, 1.2, 40], size: [2.6, 2.6, 3], color: '#8d897b' }, { at: [road(40) + 5, 1.2, 40], size: [2.6, 2.6, 3], color: '#837f72' }, { at: [road(40), 2.2, 40], size: [9, .34, .34], color: '#c9c3b2' },
    ...[-3, -1, 1, 3].map((x): Placement => ({ at: [road(40) + x, 2.2, 40], size: [1, .36, .36], color: '#8d3428' })),
];
