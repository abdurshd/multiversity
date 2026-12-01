import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
import { mulberry32 } from '../parts';
import { Blocks, type Block } from './details';
import { civilTexture } from './textures';
import { useLincolnScene } from './useLincolnScene';
import { PeriodFigure } from './figures';
import { LincolnEndingCamera } from './staging';

const GOLD = '#af8956';
const WOOD = '#553729';
const RED = '#6d2b37';

function Curtain({ width, height, position, gathered = false }: {
    width: number; height: number; position: [number, number, number]; gathered?: boolean;
}) {
    const geometry = useMemo(() => {
        const geo = new THREE.PlaneGeometry(width, height, Math.ceil(width * 6), 12);
        const vertices = geo.attributes.position;
        for (let i = 0; i < vertices.count; i++) {
            const x = vertices.getX(i);
            const y = vertices.getY(i);
            const ratio = (y / height + 0.5);
            const wave = Math.cos((x / width + 0.5) * Math.PI * 14);
            vertices.setXYZ(i, x * (gathered ? 0.66 + (ratio - 0.3) ** 2 * 0.7 : 1), y, wave * (0.12 + ratio * 0.16));
        }
        geo.computeVertexNormals();
        return geo;
    }, [width, height, gathered]);
    return <mesh geometry={geometry} position={position} castShadow>
        <meshStandardMaterial color={RED} roughness={1} side={THREE.DoubleSide} />
    </mesh>;
}

export function PeriodTheatre({ drape }: { drape: THREE.Texture }) {
    const id = useLincolnScene();
    const narration = useExperience(s => s.narrationIndex);
    const light = useRef<THREE.PointLight>(null);
    const booth = id === 'booth' || id === 'union-restored' || id === 'union-delayed';
    const escort = id === 'grant-comes' || id === 'lincoln-survives-grant';
    const ending = id === 'union-restored' || id === 'union-delayed' || id === 'lincoln-survives-grant';
    useFrame(({ clock }, delta) => {
        if (light.current) {
            const base = booth && (narration > 0 || ending) ? 6 : 35;
            light.current.intensity = THREE.MathUtils.lerp(light.current.intensity, base + Math.sin(clock.elapsedTime * 5) * 1.65, 1 - Math.exp(-delta * 3.5));
        }
    });
    const seats = useMemo(() => {
        const rand = mulberry32(1865);
        const blocks: Block[] = [];
        for (let row = 0; row < 7; row++) {
            for (let column = -7; column <= 7; column++) {
                if (!column) continue;
                const x = column * 1.55;
                const z = 6 + row * 2.0;
                blocks.push(
                    { position: [x, 0.53, z], size: [1.21, 0.26, 1.06], color: '#783944' },
                    { position: [x, 1.04, z + 0.57], size: [1.2, 1.07, 0.19], color: row % 2 ? '#6f343d' : '#62333e', pitch: 0.13 },
                    { position: [x - 0.55, 0.4, z], size: [0.11, 0.77, 1.03], color: WOOD },
                );
                if (rand() < 0.62) blocks.push(
                    { position: [x, 1.2, z - 0.05], size: [0.73, 1, 0.47], color: ['#393b46', '#695652', '#384341'][Math.floor(rand() * 3)] },
                    { position: [x, 1.89, z - 0.11], size: [0.42, 0.57, 0.38], color: rand() < 0.5 ? '#a37d63' : '#b59378' },
                    { position: [x, 2.17, z - 0.11], size: [0.48, 0.21, 0.41], color: '#3e3334' },
                );
            }
        }
        return blocks;
    }, []);
    const trim = useMemo<Block[]>(() => [
        {position: [0, 0.98, -21], size: [26, 1.9, 14], color: WOOD},
        {position: [0, 1.95, -21], size: [26, 0.20, 14], color: '#866043'},
        {position: [0, 1.68, -13.98], size: [26, 0.24, 0.28], color: GOLD},
        {position: [0, 13, -14.02], size: [25, 0.42, 0.70], color: GOLD},
        {position: [0, 13.51, -14.02], size: [25, 0.26, 0.83], color: '#d7ad70'},
        {position: [0, 7, 19.2], size: [35.8, 0.42, 7.1], color: WOOD},
        {position: [0, 7.19, 15.72], size: [35.8, 0.28, 0.44], color: GOLD},
        {position: [0, 8.35, 15.72], size: [35.8, 0.20, 0.30], color: GOLD},
        ...Array.from({ length: 31 }, (_, i): Block => ({
            position: [-17 + i * 1.13, 7.78, 15.72], size: [0.18, 0.99, 0.18], color: i % 2 ? GOLD : '#8c6448',
        })),
        ...[-1, 1].flatMap((side): Block[] => [
            {position: [side * 18, 7.3, -2], size: [0.41, 14.6, 60], color: '#642f39'},
            {position: [side * 17.74, 2, -2], size: [0.27, 3.98, 60], color: '#4e3432'},
            {position: [side * 17.59, 4.11, -2], size: [0.26, 0.20, 60], color: GOLD},
            {position: [side * 17.59, 12.9, -2], size: [0.26, 0.27, 60], color: GOLD},
            {position: [side * 12.2, 7.5, -14.2], size: [1.25, 11, 0.9], color: '#ba9461'},
            ...Array.from({ length: 8 }, (_, i): Block => ({
                position: [side * 17.4, 6.62, -24 + i * 6.5], size: [0.36, 12.03, 0.31], color: '#997347',
            })),
        ]),
    ], []);
    return <group>
        <mesh position={[0, 0.078, -3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[36, 66]} />
            <meshStandardMaterial color="#685143" map={civilTexture('timber')} roughness={0.93} />
        </mesh>
        <Blocks pieces={[
            {position: [0, 7.3, -30.45], size: [36, 14.6, 0.35], color: '#362932'},
            {position: [0, 7.3, 27], size: [36, 14.6, 0.35], color: '#3e2930'},
            {position: [0, 14.75, -2], size: [36, 0.23, 60], color: '#49313b'},
            {position: [0, 0.093, 6.6], size: [2.7, 0.03, 38], color: '#773344'},
        ]}/>
        <Blocks pieces={trim} />
        <Blocks pieces={seats} shadows={false} />
        <mesh position={[0, 7.3, -29.1]}>
            <planeGeometry args={[24, 11.4]} />
            <meshStandardMaterial map={civilTexture('scenery')} roughness={1} />
        </mesh>
        <Curtain width={23} height={1.8} position={[0, 12.01, -13.8]} />
        {[-1, 1].map(side => <Curtain key={side} width={5.9} height={10.8} gathered position={[side * 10.8, 7.3, -13.68]} />)}
        <Blocks pieces={Array.from({ length: 17 }, (_, i): Block => ({
            position: [-11.2 + i * 1.4, 2.19, -13.66], size: [0.55, 0.29, 0.43], color: '#44302a',
        }))}/>
        {Array.from({ length: 17 }, (_, i) => <mesh key={i} position={[-11.2 + i * 1.4, 2.39, -13.70]}>
            <sphereGeometry args={[0.11 + i % 3 * 0.018, 8, 6]} />
            <meshStandardMaterial color="#f5ce91" emissive="#ec9c46" emissiveIntensity={0.9 + i % 4 * 0.14} />
        </mesh>)}
        <group position={[13.6, 4.55, -7.65]}>
            <Blocks pieces={[
                {position: [0, -0.21, 0], size: [7.3, 0.48, 8.4], color: WOOD},
                {position: [0, 0.05, 0], size: [7.1, 0.12, 8.1], color: RED},
                {position: [0, 5.95, 0], size: [7.8, 0.37, 8.55], color: '#49323a'},
                {position: [-3.75, 6.03, 0], size: [0.22, 0.32, 8.55], color: GOLD},
                {position: [-3.61, 0.24, 0], size: [0.23, 0.5, 8.4], color: '#946747'},
                {position: [-3.62, 1.18, 0], size: [0.28, 0.17, 8.46], color: GOLD},
                {position: [-3.65, 0.53, 3.96], size: [0.27, 1.3, 0.29], color: '#bd945e'},
                {position: [-3.65, 3.06, -4.06], size: [0.33, 6.1, 0.33], color: '#bd945e'},
                {position: [-3.75, -0.84, 0], size: [0.19, 1.43, 1.44], color: '#a57a49'},
                {position: [0.12, 0.82, -0.35], size: [1.48, 0.33, 1.20], color: RED},
                {position: [0.55, 1.83, -0.35], size: [0.36, 2.08, 1.27], color: '#75414a'},
                ...Array.from({ length: 11 }, (_, i): Block => ({
                    position: [-3.61, 0.71, -3.72 + i * 0.744], size: [0.16, 0.8, 0.14], color: GOLD,
                })),
            ]}/>
            {[-2.12, 2.0].map(z => <mesh key={z} position={[-3.80, 0.57, z]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[3.62, 1.35, 18, 8]} />
                <meshStandardMaterial color="#ccb09d" map={drape} bumpMap={civilTexture('water')} bumpScale={0.075} roughness={0.96} side={THREE.DoubleSide} />
            </mesh>)}
            <mesh position={[-3.86, -0.84, 0]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[1.16, 1.18]} />
                <meshStandardMaterial map={civilTexture('portrait')} roughness={0.91} />
            </mesh>
            <group position={[-2.1, 0, -3.96]} rotation={[0, -0.4, 0]}>
                <Curtain position={[0, 3.45, 0]} width={2.3} height={5.02} gathered />
            </group>
            <pointLight ref={light} position={[-2.4, 4.4, 0.8]} color="#ffca93" intensity={45} distance={11} decay={1.6} />
            {(booth || escort) && <>
                <PeriodFigure person="lincoln" position={[-1.64, 0, 0.26]} scale={0.67}
                    facing={-1.2} gesture={booth && narration > 0 ? 'rest' : 'listen'} />
                {booth && (narration === 1 || ending) && <PeriodFigure person="visitor" position={[0.47, 0, -2.44]} scale={0.63} facing={-0.4} />}
            </>}
            {escort && <>
                <PeriodFigure person="escort" position={[-1.8, 0, 3.22]} scale={0.65} facing={-0.66} />
                <PeriodFigure person="escort" position={[0.35, 0, 3.29]} scale={0.64} facing={-0.79} />
                <PeriodFigure person="escort" position={[1.85, 0, 2.92]} scale={0.64} facing={-0.91} />
                <PeriodFigure person="escort" position={[2.75, 0, 1.4]} scale={0.63} facing={-0.7} />
                <PeriodFigure person="grant" position={[0.35, 0, -1.2]} scale={0.68} facing={-0.38} gesture={narration > 0 ? 'speak' : 'listen'} />
            </>}
        </group>
        <group position={[0, 12.4, -0.6]}>
            <mesh position={[0, 0.85, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 2.3, 8]} />
                <meshStandardMaterial color={GOLD} metalness={0.45} roughness={0.67} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[2.05, 0.087, 7, 32]} />
                <meshStandardMaterial color={GOLD} metalness={0.45} roughness={0.55} />
            </mesh>
            {Array.from({ length: 9 }, (_, i) => {
                const theta = (i / 9) * Math.PI * 2;
                return <mesh key={i} position={[2.05 * Math.sin(theta), 0.16, 2.05 * Math.cos(theta)]} scale={[1, 1.52, 1]}>
                    <sphereGeometry args={[0.13, 8, 6]} />
                    <meshStandardMaterial color="#ffd599" emissive="#d38944" emissiveIntensity={1.2} />
                </mesh>;
            })}
        </group>
        {(id === 'fords-intro' || id === 'fords-choice') && <>
            <PeriodFigure person="lincoln" position={[4.15, 0, -5.3]} facing={0.38} scale={0.82} />
            <PeriodFigure person="grant" position={[7.11, 0, -6.28]} facing={-0.7} scale={0.80} gesture="speak" />
        </>}
        <pointLight position={[0, 6, -18]} color="#ffd5a5" intensity={103} distance={38} decay={1.65} />
        <pointLight position={[1, 8.8, 0.1]} color="#ffbc80" intensity={62} distance={27} decay={1.65} />
        <pointLight position={[-8, 4.3, 9]} color="#9fa6c4" intensity={26} distance={28} decay={1.45} />
        {ending && <LincolnEndingCamera
            position={escort ? [2, 7.1, 4.9] : [0, 6.7, 9.4]}
            target={escort ? [12.1, 6.95, -5.75] : [10.4, 6.7, -8.3]} />}
    </group>;
}
