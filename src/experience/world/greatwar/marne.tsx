import { useMemo } from 'react';
import * as THREE from 'three';
import type { BufferGeometry } from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { mulberry32 } from '../parts';
import { buildFieldGun, join, piece, type Triple } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { Table } from '../Furniture';
import { MapSheet, type Drawing } from '../MapSheet';
import { buildMarquee, buildNet } from '../ww2/army';
import { Many, type Placed } from '../ww2/Many';
import { buildHeadquartersTable } from './roomKit';
import { Quarter, type Plot } from '../../look/Quarter';
import { SADDLE } from '../../people/casting';
import { Column } from '../../people/Column';
import { Model } from '../Model';
import { buildCart, buildFieldTourer, buildTaxi } from './motors';
import { buildTower } from './tower';
import { MarneFields } from './MarneFields';
import { Batch, Grove, Surface, type Placement } from './scenery';

import { marneRoad as roadZ } from '../../battle/landforms';

function Road({ offset, width, height, color }: { offset: number; width: number; height: number; color: string }) {
    const geometry = useMemo(() => {
        const g = new THREE.PlaneGeometry(241, width, 70, 1);
        g.rotateX(-Math.PI / 2);
        const positions = g.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            positions.setXYZ(i, x, 0, positions.getZ(i) + roadZ(x) + offset);
        }
        g.computeVertexNormals();
        return g;
    }, [offset, width]);
    return (
        <mesh geometry={geometry} position={[0, height, 0]} receiveShadow>
            <meshStandardMaterial color={color} roughness={0.92} />
        </mesh>
    );
}

/** Paris on the horizon. The haze between makes up for the real distance. */
const PARIS: Plot[] = (() => {
    const random = mulberry32(30);
    return Array.from({ length: 150 }, (_, i) => ({
        x: -290 + (i % 38) * 14 + random() * 5, z: -268 - Math.floor(i / 38) * 19 - random() * 9,
        wide: 7 + random() * 6, deep: 8 + random() * 5, high: 6 + random() * 7, turn: (random() - .5) * .5,
    }));
})();
const rise = (x: number, z: number) => Math.max(0, Math.hypot(x, z) - 140) * .05;

function Paris() {
    return <>
        <Quarter plots={PARIS} style="stone" height={rise} shadow={false} />
        <Model build={buildTower} position={[-68, 5, -300]} rotation={[0, .2, 0]} scale={.24} roughness={.9} metalness={0} grain="none" />
    </>;
}

/** Units to the metre for houses, carts and people in the valley. */
const M = 1.5;
/** The way the road runs at x, as a turn about the vertical for something facing along it. */
const along = (x: number) => Math.atan2(1, (roadZ(x + .1) - roadZ(x)) * 10);
const VILLAGE: House[] = Array.from({ length: 14 }, (_, i): House => {
    const side = i % 2 ? 1 : -1, x = 24 + Math.floor(i / 2) * 8.4 + (side > 0 ? 2.6 : 0), turn = along(x) - Math.PI / 2;
    return { at: [x + Math.sin(turn) * side * 9.6, 0, roadZ(x) + Math.cos(turn) * side * 9.6 - (side > 0 ? 0 : .4)], turn: turn + (side > 0 ? Math.PI : 0), wide: 4.9 + i % 3 * .5, deep: 5.4, floors: i % 4 === 0 ? 0 : 1,
        wall: ['#e2d9c5', '#dcd2bd', '#d9d3c6', '#e6dcc8'][i % 4], plinth: '#8f877a', trim: '#cfc4ad', roof: ['#8a5340', '#7a4c3c', '#96604a'][i % 3], shutters: ['#6d8272', '#74859a', '#8a5a48'][i % 3], pitched: true, seed: i + 60 };
}).filter((_, i) => i !== 6);

/** The village church: nave, buttresses, a square tower and a slate spire. Metres, door to +z. */
function buildChurch() {
    const stone = '#d8d0c0', trim = '#c2b8a4', slate = '#5c636b', out: BufferGeometry[] = [];
    const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => out.push(piece(new THREE.BoxGeometry(...size), colour, at, turn));
    box([7, 6, 14], [0, 3, -9], stone); box([7.3, .7, 14.3], [0, .35, -9], '#8f877a');
    const gable = new THREE.Shape([new THREE.Vector2(-3.9, 0), new THREE.Vector2(3.9, 0), new THREE.Vector2(0, 4.4)]);
    out.push(piece(new THREE.ExtrudeGeometry(gable, { depth: 14.4, bevelEnabled: false }), slate, [0, 5.9, -16.2]));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -3.8 - i * 3.6; box([.7, 4.6, .6], [s * 3.8, 2.3, z], trim); box([.06, 2.6, 1], [s * 3.52, 3.4, z - 1.8], '#33404a'); box([.1, .14, 1.3], [s * 3.54, 2, z - 1.8], trim); out.push(piece(new THREE.CylinderGeometry(.5, .5, .06, 16), '#33404a', [s * 3.52, 4.7, z - 1.8], [0, 0, Math.PI / 2])); }
    box([4.2, 12, 4.2], [0, 6, 0], stone); for (const y of [4.4, 8.4, 11.9]) box([4.5, .24, 4.5], [0, y, 0], trim);
    for (const x of [-1, 1]) for (const z of [-1, 1]) box([.7, 8.4, .7], [x * 2.1, 4.2, z * 2.1], trim);
    box([1.7, 2.9, .2], [0, 1.45, 2.12], '#4a3626'); box([2.3, .3, .5], [0, 3, 2.2], trim); out.push(piece(new THREE.CylinderGeometry(.7, .7, .1, 20), '#2c3440', [0, 6.2, 2.12], [Math.PI / 2, 0, 0]));
    for (const a of [0, 1, 2, 3]) for (const x of [-.75, .75]) { const c = Math.cos(a * Math.PI / 2), n = Math.sin(a * Math.PI / 2); box([.8, 2.1, .1], [x * c + 2.12 * n, 10, 2.12 * c - x * n], '#3b352e', [0, a * Math.PI / 2, 0]); }
    out.push(piece(new THREE.CylinderGeometry(.42, .42, .08, 20), '#ece4cf', [0, 8.0, 2.14], [Math.PI / 2, 0, 0]), piece(new THREE.ConeGeometry(3.1, 8.6, 8), slate, [0, 16.3, 0], [0, Math.PI / 8, 0]));
    box([.09, 1.4, .09], [0, 21.1, 0], '#4b4a45'); box([.7, .09, .09], [0, 21.3, 0], '#4b4a45');
    return join(out);
}

function Village() {
    return <>
        <Surface at={[47, 0.04, -56]} size={[52, 36]} kind="gravel" tile={12} softEdge />
        <Houses list={VILLAGE} metre={M} lit={.05} day={1} />
        <Model build={buildChurch} position={[41, 0, -76]} rotation={[0, .16, 0]} scale={M} roughness={.9} metalness={0} grain="none" />
    </>;
}

const roadsideTrees: Vec3[] = Array.from({ length: 24 }, (_, i): Vec3 => {
    const x = -102 + i * 8.5;
    return [x, 0, roadZ(x) - 6.2 - (i % 3) * 1.43];
});

function WheatField() {
    const wheat = useMemo(() => {
        const items: Placement[] = [];
        const random = mulberry32(19);
        for (let i = 0; i < 45; i++) {
            const x = -64 + Math.floor(i / 7) * 6.37 + random() * 3;
            const z = 0 + (i % 7) * 5.7 + random() * 3;
            const scale = 0.71 + random() * 0.45;
            for (let n = 0; n < 7; n++) {
                const angle = n * 0.9;
                items.push({ at: [x + Math.sin(angle) * 0.37, 0.57 * scale, z + Math.cos(angle) * 0.34],
                    size: [0.28 * scale, (0.83 + random() * 0.57) * scale, 0.34 * scale],
                    rotation: [Math.cos(angle) * 0.34, angle, Math.sin(angle) * 0.34], color: ['#b5985d', '#c3a365', '#a18450'][n % 3] });
            }
            items.push({ at: [x, 0.82 * scale, z], size: [0.74 * scale, 0.1, 0.8 * scale], color: '#8a7449' });
        }
        return items;
    }, []);
    return <><Surface at={[-43, 0.06, 19]} size={[49, 44]} kind="stubble" tile={10} /><Batch items={wheat} shape="bag" shadow /></>;
}

const ROUTES: Drawing = {
    routes: [{ colour: '#a5342a', points: [[.62, .12], [.6, .32], [.5, .5], [.42, .62]] }, { colour: '#26466e', points: [[.56, .12], [.4, .3], [.24, .5], [.28, .72]] }],
    rings: [{ colour: '#26466e', at: [.3, .58], r: .06 }],
};
const HQ = 60.4;
const PLANNERS: Member[] = [
    { kind: 'staff-1914', position: [-2.1, .1, HQ - 1.7], facing: .7, clip: 'present', tint: '#6c7262' }, { kind: 'staff-1914', position: [2.9, .1, HQ - .4], facing: -1.4, clip: 'think', phase: 2, tint: '#737a68' },
    { kind: 'officer-1914', position: [-3.3, .1, HQ + .6], facing: 1.5, clip: 'wait', phase: 1, tint: '#656c60' }, { kind: 'officer-1914', position: [5.6, .1, HQ - 4.6], facing: -2.4, clip: 'talk', phase: 3, tint: '#6c7262' }, { kind: 'officer-1914', position: [4.2, .1, HQ - 6], facing: .7, clip: 'listen', phase: 1, tint: '#5f6c78' },
    { kind: 'staff-1914', position: [-9.4, .1, HQ - 5.8], facing: 2.6, clip: 'talk2', phase: 2, tint: '#6c7262' }, { kind: 'staff-1914', position: [-11.6, .1, HQ - 6.4], facing: 2.9, clip: 'think', phase: 4, tint: '#737a68' },
    { kind: 'pickelhaube', position: [-6.8, .1, HQ + 1.6], facing: .4, clip: 'wait', phase: 2, tint: '#6f7565' }, { kind: 'pickelhaube', position: [8.4, .1, HQ + .2], facing: -.4, clip: 'wait', phase: 4, tint: '#6f7565' },
    { kind: 'pickelhaube', position: [-5.2, .1, HQ - 12.6], facing: 2.4, clip: 'wait', phase: 1, tint: '#6f7565' }, { kind: 'pickelhaube', position: [13.2, .1, HQ - 6.6], facing: -1, clip: 'talk', phase: 5, tint: '#6f7565' },
];
const PICKET: Member[] = Array.from({ length: 6 }, (_, i): Member => ({ kind: ['horse', 'horse-dark', 'horse-light', 'horse', 'horse-dark', 'horse-grey'][i], position: [-28 + i * 1.75, .05, HQ - 7 + (i % 2) * .3], facing: Math.PI + (i % 3 - 1) * .12, clip: 'idle', phase: i * 1.1 }));
const HQ_CARS: Placed[] = [{ at: [11.6, .1, HQ - 2.2], turn: -2.3, size: M }, { at: [15.4, .1, HQ + 2.2], turn: -2.1, size: M }];
const HQ_CARTS: Placed[] = [{ at: [-15.4, .1, HQ - 2.6], turn: .7, size: M }];
const SHADE: Vec3[] = [[-13.6, 0, 46.4], [-18.6, 0, 54.6], [-19.4, 0, 65], [-26, 0, 45], [20.6, 0, 55.4], [22, 0, 66]];
const marquee = () => buildMarquee('#c9bfa2'), forage = () => buildCart(2), flight = () => buildCart(0), sacks = () => buildCart(1);
const desk = () => buildHeadquartersTable(3.4), net = () => buildNet(['#77804f', '#8d8a58', '#5f6b45']);
const gun = () => buildFieldGun('#6d7565');

/** Headquarters in the field: a map on a table under the trees, a tent with telephones, cars, and horses on a picket line. */
function Headquarters() {
    return <>
        <Grove positions={SHADE} seed={31} />
        <Model build={marquee} position={[-11.4, .05, HQ - 11.4]} rotation={[0, .32, 0]} scale={M * 1.15} roughness={.95} metalness={0} grain="none" both />
        <Model build={net} position={[13.4, .05, HQ]} rotation={[0, .8, 0]} scale={M * .95} roughness={.95} metalness={0} grain="none" both />
        <Table at={[0, .08, HQ]} long={5.4} deep={2.7} high={1.24} scale={M * 1.06} wood="#7a5a3c" />
        <MapSheet region="champagne" at={[0, 1.345, HQ]} size={[4.7, 2.3]} drawing={ROUTES} faded={.35} />
        <Table at={[-10.4, .08, HQ - 7.4]} turn={.32} long={5.4} deep={1.9} high={1.2} scale={M * 1.06} wood="#7a5a3c" />
        <Model build={desk} position={[-10.4, 1.29, HQ - 7.4]} rotation={[0, .32, 0]} scale={M} roughness={.6} metalness={.1} grain="none" />
        <Many build={buildFieldTourer} items={HQ_CARS} roughness={.6} />
        <Many build={forage} items={HQ_CARTS} />
        <Notable model="kaiser" at={[.9, .1, HQ - 2.1]} facing={-.2} metre={M * 1.06} clip="think" />
        <Crowd metre={M * 1.06} members={PLANNERS} />
        <Crowd metre={M * 1.06} members={PICKET} />
        <Flag position={[-6.2, 0, HQ - 5]} kind="german-empire" height={6.4} size={.62} />
    </>;
}

/** Six hundred Paris cabs took part of a division to the front. Here they wait in line along the road while the men climb in. */
const CABS: Placed[] = [-19, -26, -33.5, -41, -49, -55.5, -63, -71, -79, -87, -95].map((x, i) => ({ at: [x, .1, roadZ(x) - 1 - i % 2 * .5], turn: along(x) + (i % 3 - 1) * .05, size: M }));
const POILUS: Member[] = CABS.slice(0, 7).flatMap(({ at: [x, , z] }, i) => [0, 1, 2, 3].map((k): Member => ({ kind: 'soldier-1914', position: [x + 2.1 + k * 1.05, .1, z + 2.6 + (k * 7 + i) % 3 * .5], facing: k < 2 ? Math.PI + .5 : 2.2 + k, clip: (['wait', 'talk', 'listen', 'look'] as const)[(k + i) % 4], phase: k * 1.3 + i, tint: '#5a6f98' })))
    .concat(CABS.slice(0, 7).map(({ at: [x, , z] }, i): Member => ({ kind: 'cap-man', position: [x - .4, .1, z + 2.3], facing: 1.2, clip: 'wait', phase: i, tint: '#4a4038' })));

/** Families from the north with what fits on a cart. */
const FLIGHT_X = [9, 20.5, 33, 45.5, 58];
const cartsOf = (odd: number): Placed[] => FLIGHT_X.filter((_, i) => i % 2 === odd).map(x => ({ at: [x, .1, roadZ(x) + 1.8], turn: along(x) + Math.PI, size: M }));
const HOUSEHOLDS = cartsOf(0), HARVEST = cartsOf(1);
const REFUGEES: Member[] = FLIGHT_X.flatMap((x, i): Member[] => {
    const turn = along(x) + Math.PI, ahead = (d: number, side: number): [number, number, number] => [x + Math.sin(turn) * d + Math.cos(turn) * side, .1, roadZ(x) + 1.8 + Math.cos(turn) * d - Math.sin(turn) * side];
    return [{ kind: 'draught', position: ahead(4.3, 0), facing: turn, clip: 'idle', phase: i },
        ...(['headscarf-woman', 'elder-coat', 'girl', 'coat-woman', 'boy', 'cap-man'] as const).map((kind, k): Member => ({ kind, position: ahead([2.6, 4.6, -.6, -3.4, -4.4, -4.9][k], [1.9, 1.5, 2, .5, 1.2, -.7][k]), facing: turn + (k % 3 - 1) * .2, clip: k % 2 ? 'look' : 'wait', phase: k + i * 1.7, tint: ['#8c5f52', '#575048', '#b7a48c', '#6d6458', '#7a6a55', '#4e4f55'][k] }))];
});
/** A patrol of the right wing has come within sight of Paris. */
const PATROL: [number, number, number][] = [[1.4, -96, .25], [-2.6, -99, .5], [-6.6, -95.4, .1], [5.2, -100.6, .4], [9, -97, -.1]];
const PATROL_HORSES: Member[] = PATROL.map(([x, z, a], i) => ({ kind: i % 2 ? 'horse-dark' : 'horse', position: [x, .05, z], facing: Math.PI + a, clip: 'idle', phase: i * 1.3 }));
const PATROL_RIDERS: Member[] = PATROL.map(([x, z, a], i) => ({ kind: i ? 'pickelhaube' : 'officer-1914', position: [x, .05 + SADDLE[i % 2 ? 'horse-dark' : 'horse'] * M, z], facing: Math.PI + a, clip: 'ride', phase: i * .8, tint: '#6f7565' }));
const GUNS: Placed[] = [{ at: [-6.4, .05, 17], turn: Math.PI, size: M * 1.2 }, { at: [-6.6, .05, 2], turn: Math.PI, size: M * 1.2 }];

function Traffic() {
    return <>
        <Many build={buildTaxi} items={CABS} roughness={.5} metalness={.1} />
        <Many build={flight} items={HOUSEHOLDS} />
        <Many build={sacks} items={HARVEST} />
        <Crowd metre={M} members={POILUS} />
        <Crowd metre={M} members={REFUGEES} />
    </>;
}

/** The German right wing on the march. */
function Advance() {
    return <>
        <Column kind="pickelhaube" from={[-1, 48]} to={[3, -30]} ranks={20} metre={M} tint="#7d8170" />
        <Column kind="pickelhaube" from={[8.6, 44]} to={[12, -30]} ranks={14} metre={M} tint="#767b6a" />
        <Column kind="officer-1914" mount="horse-dark" from={[-9.6, 46]} to={[-7, -30]} files={2} ranks={7} gap={3.1} abreast={1.6} metre={M} tint="#6f7565" />
        <Many build={gun} items={GUNS} roughness={.6} />
        <Crowd metre={M} members={PATROL_HORSES} />
        <Crowd metre={M} members={PATROL_RIDERS} />
    </>;
}

const STUBBLE: Vec3 = [-40, .06, 19], STUBBLE_SIZE: [number, number] = [56, 48];

export function MarneSet() {
    const beat = useExperience((s) => s.beatId);
    const battle = beat === 'marne-wheel' || beat === 'marne-encircle';
    const council = ['explore-marne', 'schlieffen-choice', 'guns-of-august'].includes(beat);
    return (
        <group>
            <Surface at={[0, 0.031, 12]} size={[262, 189]} kind="pasture" tile={23} softEdge />
            <Surface at={[67, 0.038, 17]} size={[79, 60]} kind="stubble" tile={17} />
            <Surface at={[-41, 0.039, -55]} size={[70, 30]} kind="stubble" tile={15} />
            <Road offset={0} width={9.3} height={0.078} color="#978564" />
            <Road offset={0} width={6.8} height={0.085} color="#b2a184" />
            <Road offset={-1.7} width={0.37} height={0.095} color="#8d805f" />
            <Road offset={1.7} width={0.44} height={0.095} color="#968469" />
            <Grove positions={roadsideTrees} style="poplar" seed={45} />
            {beat === 'explore-marne' ? <><Surface at={STUBBLE} size={STUBBLE_SIZE} kind="stubble" tile={10} /><MarneFields /></> : <WheatField />}
            <Village />
            <Paris />
            {battle ? <Many build={buildTaxi} items={CABS} roughness={.5} metalness={.1} /> : <Traffic />}
            {council && <Headquarters />}
            {battle && <Flag position={[-29, 0.1, 49]} kind="german-empire" height={6.7} size={0.63} />}
            {beat === 'guns-of-august' && <Advance />}
            {beat === 'explore-marne' && <Column kind="pickelhaube" from={[27, 56]} to={[24, -24]} ranks={16} metre={M} tint="#7d8170" />}
            <Flag position={[-11, 0.1, -56]} kind="france" height={6.4} size={0.62} />
            <Flag position={[31, 0.1, -43]} kind="uk" height={6} size={0.57} />
            <hemisphereLight args={['#d5dece', '#857052', 0.37]} />
        </group>
    );
}
