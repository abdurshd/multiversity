import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import { gableGeometry } from '../colonial';
import { mulberry32 } from '../parts';
import { DispatchTable, PeriodFigure } from './people';
import { Motorcar } from './sarajevo';
import { Batch, Box, Grove, Surface, type Placement } from './scenery';

const roadZ = (x: number) => -31 - Math.sin((x + 4) * 0.032) * 18 - 0.26 * x;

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

function ParisTower() {
    const framework = useMemo(() => {
        const items: Placement[] = [];
        const post = (from: Vec3, to: Vec3, width: number, color: string) => {
            const direction = new THREE.Vector3(...to).sub(new THREE.Vector3(...from));
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
            const r = new THREE.Euler().setFromQuaternion(q);
            items.push({ at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2],
                size: [width, direction.length(), width], rotation: [r.x, r.y, r.z], color });
        };
        const frames = [[0, 9.8], [8, 7.65], [15, 6.1], [22, 4.9], [29, 3.85], [37, 2.65], [45, 1.65], [52, 0.92], [56, 0.62]];
        for (let ring = 0; ring < frames.length - 1; ring++) {
            const [y, radius] = frames[ring];
            const [top, smaller] = frames[ring + 1];
            for (const side of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) {
                const [x, z] = side;
                const [xx, zz] = z === x ? [-x, z] : [x, -z];
                post([x * radius, y, z * radius], [x * smaller, top, z * smaller], radius * 0.11, '#665a4c');
                if (ring > 0) {
                    post([x * radius, y, z * radius], [xx * smaller, top, zz * smaller], 0.24, '#786a56');
                    post([xx * radius, y, zz * radius], [x * smaller, top, z * smaller], 0.23, '#786a56');
                    post([x * radius, y, z * radius], [xx * radius, y, zz * radius], 0.31, '#7f6e59');
                }
            }
        }
        return items;
    }, []);
    return (
        <group position={[-54, 9, -190]} rotation={[0, 0.2, 0]}>
            <Batch items={framework} />
            {[[15, 13], [29, 8.7], [55.5, 2.65]].map(([y, width]) => <Box key={y} at={[0, y, 0]} size={[width, y < 30 ? 0.79 : 0.66, width]} color="#796752" />)}
            {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((angle) => (
                <mesh key={angle} rotation={[0, angle, 0]} position={[Math.sin(angle) * 7.8, 1.7, Math.cos(angle) * 7.8]} scale={[1, 0.86, 1]}>
                    <torusGeometry args={[8.45, 0.39, 6, 18, Math.PI]} />
                    <meshStandardMaterial color="#77634f" roughness={0.8} />
                </mesh>
            ))}
            <Box at={[0, 57.2, 0]} size={[0.8, 2.5, 0.8]} color="#75644e" />
        </group>
    );
}

function ParisSkyline() {
    const city = useMemo(() => {
        const random = mulberry32(30);
        const blocks: Placement[] = [];
        for (let row = 0; row < 4; row++) {
            for (let i = 0; i < 36; i++) {
                const x = -168 + i * 6.4 + random() * 3 + row * 2.5;
                const z = -170 - row * 17 - random() * 8;
                const w = 4.4 + random() * 3;
                const y = 3.6 + random() * 7;
                const ground = Math.max(0, Math.hypot(x, z) - 140) * 0.102;
                const color = ['#998b77', '#afa389', '#aa9782', '#b2a68e'][Math.floor(random() * 4)];
                blocks.push({ at: [x, ground + y / 2, z], size: [w, y, 5.8], color });
                blocks.push({ at: [x, ground + y + 0.6, z], size: [w * 0.83, 1.22, 4.4], color: '#7e7165' });
                blocks.push({ at: [x + w * 0.24, ground + y + 1.38, z + 0.9], size: [0.56, 1.84, 0.55], color: '#847163' });
            }
        }
        return blocks;
    }, []);
    return <Batch items={city} />;
}

const villageBuildings: [number, number, number][] = [
    [27, -42, 5.4], [35, -47, 5.8], [46, -44, 5.45], [54, -50, 6.2], [36, -59, 4.5], [61, -58, 5.7], [48, -58, 4.8],
];

function Village() {
    const roof = useMemo(() => gableGeometry(7, 2.5, 7), []);
    const windows: Placement[] = villageBuildings.flatMap(([x, z, y]) => [-1, 1].flatMap((side): Placement[] => [
        { at: [x + side * 1.45, y * 0.64, z + 3.27], size: [1, 1.25, 0.16], color: '#58645e' },
        { at: [x + side * 1.45, y * 0.64 - 0.65, z + 3.4], size: [1.3, 0.12, 0.36], color: '#cdbb9e' },
    ]));
    return (
        <group>
            <Surface at={[45, 0.04, -49]} size={[44, 36]} kind="gravel" tile={12} />
            {villageBuildings.map(([x, z, height], i) => (
                <group key={x} position={[x, 0, z]}>
                    <Box at={[0, height / 2, 0]} size={[6.5, height, 6.4]} color={['#aa9577', '#c0ad8d', '#bc9d7d'][i % 3]} shadow />
                    <mesh geometry={roof} position={[0, height, 0]} castShadow><meshStandardMaterial color={i % 2 ? '#874e3c' : '#6b6357'} roughness={0.9} /></mesh>
                    <Box at={[1.58, height + 1.05, 0.42]} size={[0.49, 2.4, 0.63]} color="#9a7864" shadow />
                </group>
            ))}
            <Batch items={windows} />
            <Box at={[43, 5, -50]} size={[4, 10, 4.3]} color="#ad9f83" shadow />
            <Box at={[43, 9.2, -47.83]} size={[1.04, 1.8, 0.12]} color="#5c6257" />
            <mesh position={[43, 11.8, -50]} rotation={[0, Math.PI / 4, 0]} castShadow>
                <coneGeometry args={[3.25, 4.6, 4]} />
                <meshStandardMaterial color="#686d66" roughness={0.85} />
            </mesh>
        </group>
    );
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

function RouteTable() {
    const routes: Placement[] = useMemo(() => {
        const segments: Placement[] = [];
        const path = (points: [number, number][], color: string) => {
            const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 1.73, z)));
            for (let i = 0; i < 12; i++) {
                const point = curve.getPoint(i / 12);
                const tangent = curve.getTangent(i / 12);
                segments.push({ at: [point.x, point.y, point.z], size: [0.12, 0.05, 0.14], rotation: [0, Math.atan2(tangent.x, tangent.z), 0], color });
            }
            const tip = curve.getPoint(1);
            segments.push({ at: [tip.x, tip.y, tip.z], size: [0.25, 0.075, 0.25], rotation: [0, Math.PI / 4, 0], color });
        };
        path([[-0.2, 0.63], [1.1, 0.42], [1.25, -0.06], [0.85, -0.45]], '#a75c4d');
        path([[-0.24, 0.63], [-1.2, 0.54], [-1.45, -0.14], [-0.8, -0.64]], '#4d7481');
        return segments;
    }, []);
    return (
        <group position={[0, 0.1, 61]}>
            <DispatchTable at={[0, 0, 0]} width={5.8} papers={0} />
            <Box at={[0, 1.705, -0.04]} size={[3.62, 0.042, 1.88]} color="#c9b387" />
            <Batch items={routes} />
            <Batch items={Array.from({ length: 11 }, (_, i): Placement => ({
                at: [Math.sin(i * 1.7) * 0.53, 1.75, -0.24 + Math.cos(i * 1.21) * 0.22],
                size: [0.12, 0.07 + (i % 3) * 0.035, 0.14], color: '#85745c',
            }))} />
            <PeriodFigure at={[1.65, 0, -1.65]} wardrobe="kaiser" pose="reach" coat="#5a604b" scale={1.45} facing={-0.38} />
            <PeriodFigure at={[-1.87, 0, -1.57]} wardrobe="soldier" coat="#676951" pose="lean" scale={1.44} facing={0.41} />
            <Flag position={[-4, 0, -1]} kind="german-empire" height={4.6} size={0.59} />
        </group>
    );
}

function Convoy() {
    const convoy = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        convoy.current?.children.forEach((car, i) => {
            const shift = Math.sin(clock.elapsedTime * 0.21) * 1.7;
            const x = -20 - i * 7.4 + shift;
            car.position.set(x, 0.11, roadZ(x) - 0.55 - (i % 2) * 1.05);
            car.rotation.y = Math.atan2(1, (roadZ(x + 0.1) - roadZ(x)) * 10);
        });
    });
    const tail: Placement[] = Array.from({ length: 7 }, (_, i) => {
        const x = -49 - i * 6.7;
        const z = roadZ(x) - 1.21 - (i % 2) * 0.33;
        const angle = Math.atan2(1, (roadZ(x + 0.1) - roadZ(x)) * 10);
        return [
            { at: [x, 1.02, z] as Vec3, size: [1.48, 1.42, 3.82] as Vec3, rotation: [0, angle, 0] as Vec3, color: '#853f35' },
            { at: [x - 0.48, 1.91, z + 0.04] as Vec3, size: [1.62, 0.19, 2.27] as Vec3, rotation: [0, angle, 0] as Vec3, color: '#3e362d' },
        ];
    }).flat();
    return (
        <>
            <group ref={convoy}>
                {[0, 1, 2].map((i) => (
                    <group key={i} position={[-20 - i * 7.4, 0.1, roadZ(-20 - i * 7.4)]}>
                        <Motorcar at={[0, 0, 0]} taxi scale={i === 0 ? 1.17 : 1} />
                    </group>
                ))}
            </group>
            <Batch items={tail} shadow />
        </>
    );
}

function March({ occupation = false }: { occupation?: boolean }) {
    const column = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (column.current) column.current.position.z = Math.sin(clock.elapsedTime * 0.48) * 1.35;
    });
    return (
        <group ref={column}>
            {Array.from({ length: 10 }, (_, i) => (
                <PeriodFigure key={i} at={[(i % 2 ? 1 : -1) * (1.08 + (i % 3) * 0.16), 0.11, (occupation ? -65 : 13) + Math.floor(i / 2) * 2.6]}
                    wardrobe="soldier" coat={i % 2 ? '#626b55' : '#77725d'} facing={Math.PI} scale={1.18 + (i % 4) * 0.055} pose={i % 3 ? 'lean' : 'stand'} />
            ))}
        </group>
    );
}

export function MarneSet() {
    const beat = useExperience((s) => s.beatId);
    const ending = useExperience((s) => s.ending?.id);
    const occupation = beat === 'paris-falls' || beat === 'ending' && ending === 'german-victory';
    const battle = beat === 'marne-wheel' || beat === 'marne-encircle';
    const showTable = ['explore-marne', 'schlieffen-choice', 'guns-of-august'].includes(beat);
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
            <WheatField />
            <Village />
            <ParisSkyline />
            <ParisTower />
            <Convoy />
            {showTable && <RouteTable />}
            {battle && <Flag position={[-29, 0.1, 49]} kind="german-empire" height={6.7} size={0.63} />}
            {beat === 'guns-of-august' && <March />}
            {!occupation && <Flag position={[-11, 0.1, -56]} kind="france" height={6.4} size={0.62} />}
            {!occupation && <Flag position={[31, 0.1, -43]} kind="uk" height={6} size={0.57} />}
            {occupation && (
                <>
                    <March occupation />
                    <Flag position={[-4, 0, -66]} kind="german-empire" height={8.4} size={0.84} />
                    <Flag position={[6.4, 0, -66]} kind="german-empire" height={8.15} size={0.83} />
                </>
            )}
            <hemisphereLight args={['#d5dece', '#857052', 0.37]} />
        </group>
    );
}
