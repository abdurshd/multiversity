import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import { gableGeometry } from '../colonial';
import { mulberry32 } from '../parts';
import { DispatchTable, PeriodFigure } from './people';
import { Quarter, type Plot } from '../../look/Quarter';
import { Column } from '../../people/Column';
import { Model } from '../Model';
import { Motorcar } from './sarajevo';
import { buildTower } from './tower';
import { Batch, Box, Grove, Surface, type Placement } from './scenery';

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
        x: -250 + (i % 38) * 10.5 + random() * 5, z: -205 - Math.floor(i / 38) * 19 - random() * 9,
        wide: 7 + random() * 6, deep: 8 + random() * 5, high: 6 + random() * 7, turn: (random() - .5) * .5,
    }));
})();
const rise = (x: number, z: number) => Math.max(0, Math.hypot(x, z) - 140) * .05;

function Paris() {
    return <>
        <Quarter plots={PARIS} style="stone" height={rise} shadow={false} />
        <Model build={buildTower} position={[-54, 3, -240]} rotation={[0, .2, 0]} scale={.24} roughness={.9} metalness={0} grain="none" />
    </>;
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

export function MarneSet() {
    const beat = useExperience((s) => s.beatId);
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
            <Paris />
            <Convoy />
            {showTable && <RouteTable />}
            {battle && <Flag position={[-29, 0.1, 49]} kind="german-empire" height={6.7} size={0.63} />}
            {beat === 'guns-of-august' && <Column kind="pickelhaube" from={[-1, 52]} to={[3, -44]} ranks={16} metre={1.3} tint="#7d8170" />}
            <Flag position={[-11, 0.1, -56]} kind="france" height={6.4} size={0.62} />
            <Flag position={[31, 0.1, -43]} kind="uk" height={6} size={0.57} />
            <hemisphereLight args={['#d5dece', '#857052', 0.37]} />
        </group>
    );
}
