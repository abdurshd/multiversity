import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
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
        <pointLight position={[-2.2, 4.45, 3.75]} color="#ffb267" intensity={115} distance={18} />
    </group>;
}

export function CouncilTable({ document, interior = false }: {
    document: 'contract' | 'dispatch' | 'draft' | 'signed' | 'closed' | 'breakfast'; interior?: boolean;
}) {
    const floor = civilTexture('timber');
    const paper = document !== 'closed' && document !== 'breakfast';
    const top = useMemo<Block[]>(() => [
        { position: [0, 2.62, 0], size: [9.2, 0.3, 3.75], color: '#795138' },
        { position: [0, 2.4, 0], size: [8.8, 0.19, 3.4], color: '#a37a4f' },
        { position: [0, 2.17, 0], size: [8.5, 0.30, 3.1], color: '#654531' },
        ...[-3.7, 3.7].flatMap(x => [-1.35, 1.35].flatMap(z => [
            { position: [x, 1.10, z] as Vec3, size: [0.42, 2.2, 0.44] as Vec3, color: '#4b3128' },
            { position: [x, 0.22, z] as Vec3, size: [0.56, 0.21, 0.58] as Vec3, color: '#7b563c' },
        ])),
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
            <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[33, 23]} />
                <meshStandardMaterial map={floor} color="#baa88f" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.064, 1.1]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[15, 10]} />
                <meshStandardMaterial color="#535e51" roughness={1} />
            </mesh>
            <Blocks pieces={[
                { position: [0, 5.7, -6.4], size: [32, 11.4, 0.5], color: '#535e58' },
                { position: [0, 11.54, 4.8], size: [32, 0.31, 23], color: '#685b51' },
                ...[-15.8, 15.8].flatMap((x): Block[] => [
                    { position: [x, 5.7, 4.5], size: [0.39, 11.4, 22.5], color: '#61695e' },
                    { position: [x * 0.98, 1.7, 4.5], size: [0.26, 3.4, 22.4], color: '#514034' },
                    { position: [x * 0.976, 3.47, 4.5], size: [0.28, 0.21, 22.5], color: '#b3976a' },
                ]),
                { position: [0, 5.38, -5.36], size: [4.0, 0.24, 0.76], color: '#957654' },
                { position: [0, 1.7, -6.06], size: [32, 3.4, 0.26], color: '#514034' },
                { position: [0, 3.46, -5.89], size: [32, 0.20, 0.28], color: '#b3976a' },
                { position: [0, 10.78, -6.0], size: [32, 0.35, 0.32], color: '#c3a87a' },
                ...Array.from({ length: 13 }, (_, i): Block => ({
                    position: [-15 + i * 2.48, 1.7, -5.91], size: [0.18, 3.4, 0.24], color: '#8f7357',
                })),
                { position: [-6.3, 3.8, -5.77], size: [0.97, 7.6, 0.50], color: '#6c3d3a' },
                { position: [6.3, 3.8, -5.77], size: [0.97, 7.6, 0.50], color: '#6c3d3a' },
                { position: [0, 4.9, -5.73], size: [3.4, 1.1, 0.41], color: '#5d4435' },
                { position: [0, 1.93, -5.49], size: [3.5, 3.85, 0.44], color: '#655444' },
                { position: [0, 1.2, -5.23], size: [2.25, 2.28, 0.17], color: '#2e2827' },
            ]}/>
            <mesh position={[0, 7.13, -5.44]}>
                <boxGeometry args={[2.66, 2.82, 0.19]} />
                <meshStandardMaterial color="#977349" roughness={0.62} />
            </mesh>
            <mesh position={[0, 7.13, -5.33]}>
                <planeGeometry args={[2.28, 2.46]} />
                <meshStandardMaterial map={civilTexture('portrait')} roughness={0.9} />
            </mesh>
            {[-10, -5, 5, 10].map(x => <group key={x} position={[x, 6.4, -5.75]} scale={[1.6, 2.2, 1]}><WindowBay glow /></group>)}
            <pointLight position={[3, 6.0, 5]} color="#ffcd91" intensity={68} distance={23} />
        </>}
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

export function WashingtonAction({ id }: { id: string }) {
    const line = useExperience(s => s.narrationIndex);
    if (id.startsWith('buyout') || id === 'peaceful-abolition') {
        const refused = id === 'buyout-refused';
        const accepted = id === 'buyout-success' || id === 'peaceful-abolition';
        return <group position={[0, 0, -49]}>
            <CouncilTable document={refused ? 'dispatch' : accepted ? 'signed' : 'contract'} />
            <PeriodFigure person="lincoln" position={[-2.8, 0, -1.68]} facing={0.45} gesture={refused ? 'sign' : 'listen'} />
            {!refused && <PeriodFigure person="douglass" position={[2.56, 0, -1.72]} facing={-0.56}
                gesture={accepted && line < 2 ? 'listen' : 'speak'} />}
        </group>;
    }
    if (id === 'inauguration') return <group position={[0, 0, -56]}>
        <Blocks pieces={Array.from({ length: 8 }, (_, i): Block => ({
            position: [0, 0.17 + i * 0.21, -i * 0.52], size: [35 - i * 0.64, 0.35 + i * 0.42, 7.3], color: i % 2 ? '#aea595' : '#c4b59e',
        }))} />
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
    const pieces = useMemo(() => {
        const rand = mulberry32(71);
        const unit: Block[] = [];
        for (let i = 0; i < columns * rows; i++) {
            const x = (i % columns - (columns - 1) / 2) * 1.6 + (rand() - 0.5) * (retreat ? 1.2 : 0.25);
            const z = Math.floor(i / columns) * 2.05 + (rand() - 0.5) * (retreat ? 2.6 : 0.30);
            const coat = confederate ? '#726960' : i % 3 ? '#344c61' : '#395366';
            const cap = confederate ? '#81715b' : '#29394a';
            unit.push(
                { position: [x, 1.24, z], size: [0.61, 0.85, 0.40], color: coat },
                { position: [x, 1.84, z], size: [0.37, 0.40, 0.30], color: i % 4 ? '#af8769' : '#704b38' },
                { position: [x, 2.06, z], size: [0.41, 0.16, 0.42], color: cap },
                { position: [x - 0.17, 0.50, z + 0.12], size: [0.23, 0.74, 0.26], color: '#504e49', pitch: 0.21 },
                { position: [x + 0.17, 0.50, z - 0.12], size: [0.23, 0.74, 0.26], color: '#504e49', pitch: -0.21 },
                { position: [x + 0.34, 1.50, z + 0.16], size: [0.11, 1.91, 0.11], color: '#68543c', pitch: 0.23 },
                { position: [x, 1.37, z - 0.28], size: [0.47, 0.55, 0.23], color: '#776556' },
            );
        }
        return unit;
    }, [columns, rows, retreat, confederate]);
    useFrame(({ clock }) => {
        if (!motion.current || !retreat) return;
        const t = clock.elapsedTime;
        motion.current.position.z = Math.min(16, t * 0.38);
        motion.current.position.y = Math.sin(t * 5) * 0.06;
    });
    return <group position={position} rotation={[0, angle, 0]}>
        <group ref={motion}><Blocks pieces={pieces} /></group>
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
