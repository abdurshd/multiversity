import { Chairs, Table, type Place } from '../Furniture';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { resting } from '../../people/casting';
import { Crowd, type Member } from '../../people/Crowd';
import { useExperience } from '../../store';
import { Building } from '../Building';
import { buildTerraces } from '../colonial/buildings';
import { planks, rug } from '../floors';
import { buildFireplace } from '../joinery';
import { MapSheet } from '../MapSheet';
import { Model } from '../Model';
import { Bookcase, Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { Blocks, LandmarkSign, WindowBay, type Block } from './details';
import { civilTexture } from './textures';
import { PeriodFigure } from './figures';
import { whiteHouseScenes } from './useLincolnScene';

export function TelegraphOffice({ label }: { label: string }) {
    const signal = useRef<THREE.MeshStandardMaterial>(null);
    useFrame(({ clock }) => {
        if (signal.current) {
            const t = clock.elapsedTime;
            signal.current.emissiveIntensity = 0.48 + Math.max(0, Math.sin(t * 4.2)) ** 8 * 0.7;
        }
    });
    return <group position={[15, 0, -12]}>
        <Blocks pieces={[
            { position: [0, 4.22, -2.6], size: [12, 8.44, 0.45], color: '#937457' },
            { position: [-6, 4.22, 0.7], size: [0.45, 8.44, 6.6], color: '#a18360' },
            { position: [6, 4.22, 0.7], size: [0.45, 8.44, 6.6], color: '#947657' },
            { position: [0, 8.62, 0.7], size: [13, 0.54, 8.6], color: '#4b3b37' },
            { position: [0, 7.79, 4], size: [12, 1.18, 0.42], color: '#8e7058' },
            { position: [0, 7.13, 4.2], size: [12.3, 0.23, 0.42], color: '#c49e6e' },
            { position: [0, 0.19, 2.6], size: [12.5, 0.36, 6.6], color: '#543b2f' },
            { position: [0, 2.55, 2.18], size: [8.6, 0.28, 1.86], color: '#6d4a34' },
            { position: [0, 1.42, 2.07], size: [8.05, 2.1, 0.46], color: '#5c3f32' },
            { position: [1.1, 2.78, 2.16], size: [1.25, 0.15, 0.64], color: '#2e2827' },
            { position: [1.2, 3.05, 2.18], size: [0.11, 0.4, 0.12], color: '#af8959' },
            { position: [1.17, 3.16, 2.22], size: [0.74, 0.13, 0.12], color: '#302b29' },
            { position: [-1.05, 2.71, 2.35], size: [1.57, 0.04, 0.84], color: '#e3c794', yaw: 0.2 },
            { position: [-1.28, 2.76, 2.15], size: [1.2, 0.045, 0.53], color: '#d6b383', yaw: -0.3 },
            ...[-5.8, 5.8].map((x): Block => ({ position: [x, 3.54, 4.13], size: [0.38, 7.08, 0.43], color: '#c5a47c' })),
        ]}/>
        <LandmarkSign label={label} position={[0, 7.80, 4.231]} width={7.9} height={0.91} />
        <group position={[-3.38, 3.9, -2.31]}><WindowBay glow /></group>
        <group position={[3.38, 3.9, -2.31]}><WindowBay glow /></group>
        <mesh position={[-2.48, 3.48, 2.0]}>
            <cylinderGeometry args={[0.23, 0.33, 0.54, 12]} />
            <meshStandardMaterial ref={signal} color="#ffc681" emissive="#f09a47" />
        </mesh>
        <pointLight position={[-2.2, 4.45, 3.75]} color="#ffb267" intensity={31} distance={18} />
    </group>;
}

const LINCOLN_WINDOWS: Opening[] = [-10.4, -5.4, 5.4, 10.4].map(at => ({ at, y: 2.8, w: 2.7, h: 7 }));
const hearth = () => buildFireplace('#dcd4c4');
const LAFAYETTE = () => buildTerraces([{ at: [0, -3.4, -33], turn: 0, count: 13 }], 'philadelphia', 1.35);
const CABINET: Place[] = [{ at: [-2.8, 0, -3.4] }, { at: [2.6, 0, -3.5] }, { at: [-6.6, 0, .4], turn: 1.4 }, { at: [6.7, 0, .2], turn: -1.7 }];

export function CouncilTable({ document, interior = false }: {
    document: 'contract' | 'dispatch' | 'draft' | 'signed' | 'closed' | 'breakfast'; interior?: boolean;
}) {
    const look = useMemo<RoomLook>(() => ({ wall: '#59705f', ceiling: '#e2dac6', trim: '#d6cbb0', floor: planks('#6e4a31', 9, 10), polish: .5, panels: 'low', dado: '#4b3426' }), []);
    const sun = useRef<THREE.SpotLight>(null);
    useEffect(() => {
        // the lamp aims through the windows at the table, wherever the room stands
        const light = sun.current;
        if (!light) return;
        light.parent!.updateWorldMatrix(true, false);
        light.target.position.set(1, 0, 2).applyMatrix4(light.parent!.matrixWorld);
        light.target.updateMatrixWorld();
    }, [interior]);
    const paper = document !== 'closed' && document !== 'breakfast';
    const top = useMemo<Block[]>(() => [
        ...(document === 'closed' ? [
            { position: [0.31, 2.85, 0.18] as Vec3, size: [2.2, 0.14, 1.5] as Vec3, yaw: -0.11, color: '#52615a' },
            { position: [0.27, 2.94, 0.18] as Vec3, size: [0.13, 0.04, 1.5] as Vec3, yaw: -0.11, color: '#b99c68' },
        ] : []),
        ...(paper ? [
            { position: [-0.56, 2.8, 0.05] as Vec3, size: [2.6, 0.045, 1.65] as Vec3, color: document === 'dispatch' ? '#caae7e' : '#f4dfae' },
            ...Array.from({ length: 8 }, (_, i): Block => ({
                position: [-0.63 - (i % 2) * 0.04, 2.826, -0.65 + 0.15 * i],
                size: [1.98 - (i % 3) * 0.16, 0.007, 0.027], color: '#9f8469',
            })),
            ...(document === 'signed' ? [
                { position: [-0.49, 2.84, 0.58] as Vec3, size: [1.26, 0.008, 0.046] as Vec3, yaw: -0.09, color: '#39373e' },
                { position: [0, 2.85, 0.78] as Vec3, size: [0.27, 0.035, 0.23] as Vec3, color: '#813c35' },
            ] : []),
        ] : []),
    ], [document, paper]);
    return <group>
        {interior && <>
            <group position-y={-.17}>
            <Room width={32} depth={19} height={12.6} look={look} back={LINCOLN_WINDOWS} />
            {LINCOLN_WINDOWS.map(({ at, y, w, h }) => <group key={at}>
                <Sash at={[at, y, -9.5]} w={w} h={h} cols={3} rows={6} frame="#e3dac4" />
                <Drapes at={[at, y - 1, -9.2]} w={w} h={h + 1} cloth="#6d2a2c" />
            </group>)}
            <Rug at={[0, .18, 1]} w={21} d={14} pattern={rug('#41523f', '#6d3a2c', '#c9b27c')} />
            <Model build={hearth} position={[0, .2, -9.4]} scale={3.4} roughness={.4} metalness={.05} grain="none" />
            <mesh position={[0, 7.4, -9.2]}>
                <boxGeometry args={[3.3, 3.5, .22]} />
                <meshStandardMaterial color="#9a7743" metalness={.5} roughness={.42} userData-grain="none" />
            </mesh>
            <mesh position={[0, 7.4, -9.07]}>
                <planeGeometry args={[2.7, 2.9]} />
                <meshStandardMaterial map={civilTexture('portrait')} roughness={0.9} />
            </mesh>
            <Bookcase at={[-15.1, .2, -3.4]} turn={Math.PI / 2} w={9} h={9} wood="#4a2f20" seed={4} />
            <MapSheet region="potomac" at={[15.8, 6.6, -2.6]} rotation={[Math.PI / 2, 0, Math.PI / 2]} size={[8.4, 4.8]} />
            <Chandelier at={[0, 12.6, .6]} scale={3} />
            </group>
            <Building build={LAFAYETTE} />
            <spotLight ref={sun} position={[-13, 24, -36]} angle={.5} penumbra={.25} decay={0} intensity={4.6} color="#ffe2b6" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-.0004} shadow-camera-near={10} shadow-camera-far={80} />
            <pointLight position={[3, 6.0, 5]} color="#ffcd91" intensity={68} distance={23} />
        </>}
        <Table at={[0, 0, 0]} long={9.2} deep={3.75} high={2.73} scale={3.3} wood="#6b4530" inset={interior ? '#3e5246' : undefined} />
        {interior && <Chairs style="georgian" cloth="#5b3034" scale={3.2} places={CABINET} />}
        <Blocks pieces={top} />
        <mesh position={[2.8, 2.95, -0.26]}>
            <cylinderGeometry args={[0.21, 0.24, 0.33, 10]} />
            <meshStandardMaterial color={document === 'breakfast' ? '#d3bd98' : '#293738'} roughness={0.39} />
        </mesh>
        {document === 'breakfast' && <>
            <mesh position={[0, 2.8, -0.32]}>
                <cylinderGeometry args={[0.75, 0.54, 0.08, 24]} />
                <meshStandardMaterial color="#d7d6bc" roughness={0.42} />
            </mesh>
            <mesh position={[0, 2.91, -0.32]} scale={[0.4, 0.12, 0.3]}>
                <sphereGeometry args={[1, 16, 10]} />
                <meshStandardMaterial color="#f2dca2" />
            </mesh>
        </>}
        <group position={[-3.55, 2.79, -0.6]}>
            <mesh position={[0, 0.08, 0]}>
                <cylinderGeometry args={[0.43, 0.51, 0.15, 12]} />
                <meshStandardMaterial color="#73563a" metalness={0.55} roughness={0.51} />
            </mesh>
            <mesh position={[0, 0.71, 0]}>
                <cylinderGeometry args={[0.069, 0.12, 1.22, 8]} />
                <meshStandardMaterial color="#957147" metalness={0.4} roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.24, 0]} scale={[0.26, 0.46, 0.26]}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshStandardMaterial color="#ffd7a1" emissive="#d47e32" emissiveIntensity={0.86} />
            </mesh>
        </group>
    </group>;
}

/** Guests on the platform, a line of General Scott's soldiers and the crowd below, on 4 March 1861. */
const INAUGURATION: Member[] = (() => {
    const rand = mulberry32(1861), out: Member[] = [], men = ['victorian-gent', 'victorian-man', 'victorian-man-2'], women = ['victorian-woman', 'victorian-woman-2', 'victorian-woman-3'];
    const coats = ['#33323a', '#4a3f38', '#3b4450', '#51463f', '#5a5148'], gowns = ['#6d4d5c', '#4f6a78', '#7a6a4a', '#5c6b56', '#8a5b4f'];
    const stand = (x: number, y: number, z: number, facing: number) => {
        const lady = rand() < .3, n = out.length;
        out.push({ kind: (lady ? women : men)[n % 3], position: [x + (rand() - .5) * .7, y, z + (rand() - .5) * .7], facing: facing + (rand() - .5) * .3, clip: rand() < .12 ? 'clap' : resting(n), phase: rand() * 9, size: (lady ? .94 : 1) * (.96 + rand() * .08), tint: (lady ? gowns : coats)[n % 5] });
    };
    for (const z of [-4.4, -6.3]) for (let x = -13; x <= 13; x += 1.9) if (z < -5 || Math.abs(x) > 4.6) stand(x, 1.8, z, -x * .03);
    for (let x = -15.6; x <= 15.7; x += 2.6) out.push({ kind: 'civilwar', position: [x, 0, 4.5], facing: 0, clip: 'breathe', phase: rand() * 9, tint: '#33456f' });
    // where the camera passes over their heads
    const lens = [[5.2, 19], [3.4, 16.5], [1.6, 14], [-.7, 12.5], [-3, 11], [-.2, 11], [2.6, 11]];
    for (let row = 0; row < 9; row++) for (let x = -20 + row % 2; x <= 20; x += 2.1) { const z = 7 + row * 2.2; if (lens.every(([a, b]) => Math.hypot(x - a, z - b) > 2.3)) stand(x, 0, z, Math.PI + x * .025); }
    return out;
})();

export function WashingtonAction({ id }: { id: string }) {
    const line = useExperience(s => s.narrationIndex);
    if (id.startsWith('buyout') || id === 'peaceful-abolition') {
        const refused = id === 'buyout-refused';
        const accepted = id === 'buyout-success' || id === 'peaceful-abolition';
        return <group position={[0, 0, -49]}>
            <CouncilTable interior document={refused ? 'dispatch' : accepted ? 'signed' : 'contract'} />
            <PeriodFigure person="lincoln" position={[-2.8, 0, -1.68]} facing={0.45} gesture={refused ? 'sign' : 'listen'} />
            {!refused && <PeriodFigure person="douglass" position={[2.56, 0, -1.72]} facing={-0.56}
                gesture={accepted && line < 2 ? 'listen' : 'speak'} />}
        </group>;
    }
    if (id === 'inauguration') return <group position={[0, 0, -56]}>
        <Crowd members={INAUGURATION} metre={3.05} />
        <group scale={[1, 0.548, 1]}><Blocks pieces={Array.from({ length: 8 }, (_, i): Block => ({
            position: [0, 0.17 + i * 0.21, -i * 0.52], size: [35 - i * 0.64, 0.35 + i * 0.42, 7.3], color: i % 2 ? '#aea595' : '#c4b59e',
        }))} /></group>
        <Blocks pieces={[
            { position: [0, 2.65, 0.4], size: [1.9, 2.0, 0.85], color: '#6b4c36' },
            { position: [0, 3.71, 0.4], size: [2.2, 0.18, 1.02], color: '#997147' },
            { position: [0.31, 3.82, 0.40], size: [0.73, 0.14, 0.4], color: '#ddd0ab' },
        ]} />
        <PeriodFigure person="lincoln" position={[-0.42, 1.8, -1.3]} facing={0.14} gesture={line === 0 ? 'oath' : 'speak'} />
        <PeriodFigure person="visitor" position={[2.7, 1.8, -1.28]} facing={-0.55} scale={0.87} />
    </group>;
    if (whiteHouseScenes.has(id)) {
        const staying = id === 'stayed-home' || id === 'lincoln-survives';
        const signing = id === 'proclamation';
        const delay = id === 'delay-cinematic';
        return <group position={[-55, 0, 93]}>
            <CouncilTable interior document={staying ? 'breakfast' : delay ? 'closed' : signing && line >= 1 ? 'signed' : 'draft'} />
            <PeriodFigure person="lincoln" position={[signing ? -1.57 : -2.45, 0, -1.64]} facing={0.29}
                gesture={staying ? 'rest' : signing && line === 0 ? 'sign' : 'listen'} />
            {!staying && <PeriodFigure person="douglass" position={[2.39, 0, -1.75]} facing={-0.60}
                gesture={delay || signing && line === 1 ? 'speak' : 'listen'} />}
        </group>;
    }
    return null;
}

export function MarchingRanks({ position, columns = 5, rows = 3, retreat = false, angle = 0, confederate = false }: {
    position: Vec3; columns?: number; rows?: number; retreat?: boolean; angle?: number; confederate?: boolean;
}) {
    const motion = useRef<THREE.Group>(null);
    const members = useMemo(() => {
        const rand = mulberry32(71);
        const cloth = confederate ? ['#8d8878', '#9a917c', '#7f7a6c', '#a08c6c'] : ['#3d5373', '#445b7c', '#394d6b'];
        return Array.from({ length: columns * rows }, (_, i): Member => ({
            kind: 'civilwar',
            position: [
                (i % columns - (columns - 1) / 2) * 1.75 + (rand() - .5) * (retreat ? 1.2 : .25), 0,
                Math.floor(i / columns) * 2.3 + (rand() - .5) * (retreat ? 2.6 : .3),
            ],
            facing: (retreat ? 0 : Math.PI) + (rand() - .5) * (retreat ? .7 : .16),
            size: .95 + rand() * .1,
            clip: retreat ? 'walk' : resting(i, true),
            phase: rand() * 9,
            tint: cloth[i % cloth.length],
        }));
    }, [columns, rows, retreat, confederate]);
    useFrame(({ clock }) => {
        if (motion.current && retreat) motion.current.position.z = Math.min(26, clock.elapsedTime * .9);
    });
    return <group position={position} rotation={[0, angle, 0]}>
        <group ref={motion}><Crowd members={members} metre={2} /></group>
    </group>;
}

export function LincolnEndingCamera({ position, target }: { position: Vec3; target: Vec3 }) {
    const width = useThree(s => s.size.width);
    const height = useThree(s => s.size.height);
    useFrame(({ camera }) => {
        if (!(camera instanceof THREE.PerspectiveCamera)) return;
        camera.position.set(...position);
        camera.lookAt(...target);
        const fov = width < height ? 64 : 49;
        if (camera.fov !== fov) {
            camera.fov = fov;
            camera.updateProjectionMatrix();
        }
    });
    return null;
}
