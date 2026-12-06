import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { Arch, Batch, Beam, Block, People, Standard, Surface, Torch, Wall } from './scenery';
import { CannonProp, Cart, Frontage, Wheel } from './paris';
import { bourbon, crowd, gold, iron, oak, piece, prussian, slate, stone, tricolor, trim } from './sceneData';

function Horse({ at, coat, seed }: { at: Vec3; coat: string; seed: number }) {
    const head = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (head.current) head.current.rotation.x = Math.sin(clock.elapsedTime * 1.23 + seed) * 0.095 - 0.08;
    });
    return (
        <group position={at}>
            <Batch shape="oval" pieces={[
                piece([0, 1.62, 0], [0.83, 0.91, 2.05], coat),
                piece([0, 1.62, -0.8], [0.78, 0.84, 0.93], coat),
                piece([0, 1.69, 0.74], [0.82, 0.94, 0.93], coat),
                piece([0.01, 1.2, -1.07], [0.18, 1.13, 0.24], '#332825', [-0.24, 0, 0]),
            ]} shadows />
            <Batch pieces={[-0.29, 0.29].flatMap((x) => [-0.73, 0.7].flatMap((z) => [
                piece([x, 0.83, z], [0.19, 1.45, 0.24], coat, [z < 0 ? -0.16 : 0.07, 0, 0]),
                piece([x, 0.13, z + 0.09], [0.23, 0.24, 0.29], iron),
                piece([x * 1.45, 1.62, 0.43], [0.08, 0.71, 0.18], iron),
            ]))} />
            <group ref={head} position={[0, 1.78, 0.74]}>
                <Batch shape="oval" pieces={[
                    piece([0, 0.48, 0.23], [0.5, 1.29, 0.68], coat, [0.36, 0, 0]),
                    piece([0, 0.94, 0.71], [0.43, 0.53, 0.84], coat, [0.56, 0, 0]),
                    piece([0, 0.75, 1.01], [0.44, 0.33, 0.37], '#463a33'),
                    ...[-0.13, 0.13].map((x) => piece([x, 1.24, 0.53], [0.13, 0.33, 0.15], coat, [-0.25, 0, x])),
                    ...[-0.19, 0.19].map((x) => piece([x, 1.04, 0.77], [0.1, 0.084, 0.08], '#181819')),
                    piece([0, 0.72, 0.03], [0.21, 0.86, 0.25], '#352a29', [0.36, 0, 0]),
                ]} />
                <Block at={[0, 0.82, 0.94]} size={[0.47, 0.069, 0.28]} color={iron} rotate={[0.38, 0, 0]} />
            </group>
        </group>
    );
}

export function Berline({ at, turn = 0 }: { at: Vec3; turn?: number }) {
    const lacquer = '#304c3f';
    return (
        <group position={at} rotation={[0, turn, 0]}>
            <Batch pieces={[
                piece([0, 1.06, -0.25], [2.4, 0.3, 5.1], iron),
                piece([0, 2.15, -0.45], [2.65, 1.45, 3.8], lacquer),
                piece([0, 3.34, -0.55], [2.58, 1.05, 3.31], lacquer),
                piece([0, 3.9, -0.55], [2.82, 0.26, 3.75], '#3b302b'),
                piece([0, 4.075, -0.55], [2.62, 0.15, 3.45], '#5e4e3d'),
                piece([0, 2.31, 1.96], [2.1, 0.23, 0.91], '#694337'),
                piece([0, 2.65, 1.67], [2.05, 0.61, 0.2], lacquer),
                ...[-1, 1].flatMap((s) => [
                    piece([s * 1.36, 2.18, -0.53], [0.12, 1.31, 2.7], gold),
                    piece([s * 1.43, 2.19, -0.53], [0.1, 1.17, 2.54], '#355244'),
                    piece([s * 1.33, 3.23, -0.35], [0.16, 0.96, 2.7], gold),
                    piece([s * 1.43, 3.22, -0.35], [0.08, 0.75, 2.47], '#a88250'),
                    piece([s * 1.48, 3.23, -0.61], [0.07, 0.86, 0.11], '#4b3c33'),
                    piece([s * 1.56, 1.29, -0.63], [0.47, 0.14, 1.29], iron),
                    piece([s * 1.53, 3.12, 1.29], [0.33, 0.47, 0.34], gold),
                ]),
            ]} shadows />
            <Batch shape="oval" pieces={[-1, 1].map((s) => piece([s * 1.48, 2.19, -0.55], [0.09, 0.52, 0.44], gold))} />
            {[-1.51, 1.51].flatMap((x) => [-1.9, 1.53].map((z) => (
                <group key={`${x}:${z}`} rotation={[0, Math.PI / 2, 0]}>
                    <Wheel at={[-z, z < 0 ? 1.21 : 0.88, x]} radius={z < 0 ? 1.22 : 0.89} color="#a47d4c" />
                </group>
            )))}
            {[-0.72, 0.72].map((x, i) => (
                <group key={x}>
                    <Horse at={[x, 0, 4.43 + i * 0.24]} coat={i ? '#755546' : '#53403b'} seed={i} />
                    <Beam from={[x, 2.53, 1.67]} to={[x, 2.54, 6.15 + i * 0.24]} width={0.042} color="#392a25" />
                </group>
            ))}
            <Beam from={[0, 1.08, 1.78]} to={[0, 1.18, 5.22]} width={0.14} color={oak} />
            <pointLight position={[0, 3.7, 0.2]} color="#eab477" intensity={19} distance={8} />
        </group>
    );
}

function RoadGate() {
    return (
        <group position={[0, 0, -16]}>
            <Wall at={[-5.46, 4.54, 0]} size={[3.56, 9.08, 4.2]} color="#a69889" />
            <Wall at={[5.46, 4.54, 0]} size={[3.56, 9.08, 4.2]} color="#a69889" />
            <Wall at={[0, 12.4, 0]} size={[14.45, 6.82, 4.2]} color="#a6998e" />
            <Wall at={[0, 16.94, 0]} size={[6.55, 4.4, 4.85]} color="#a89c8a" />
            <group position={[0, 0, 2.12]}>
                <Arch radius={3.7} spring={5.15} width={0.71} depth={0.65} />
                <Batch pieces={[-4.03, 4.03].map((x) => piece([x, 2.53, 0.05], [0.67, 5.12, 0.68], trim))} />
            </group>
            <Batch shape="roof" pieces={[piece([0, 21.05, 0], [7.8, 5.84, 5.93], slate)]} shadows />
            <Batch pieces={[
                piece([0, 14.64, 2.28], [14.9, 0.38, 0.74], '#b3a697'),
                piece([0, 16.84, 2.49], [1.2, 2.34, 0.11], '#403e46'),
                piece([0, 19.14, 0], [7.18, 0.31, 5.21], '#b3a697'),
            ]} />
            <Torch at={[-4.2, 1.3, 2.8]} height={2.7} power={58} />
        </group>
    );
}

export function VillageRoad() {
    return (
        <>
            <Surface at={[0, 0.064, -4]} size={[17.3, 110]} color="#79675f" style="cobbles" repeat={[2, 10]} wet />
            <Batch pieces={[-1, 1].flatMap((side) => [
                piece([side * 2.41, 0.068, -4], [0.42, 0.016, 109], '#4d4442'),
                piece([side * 7.1, 0.074, -4], [1.7, 0.09, 109], '#898075'),
                piece([side * 6.27, 0.14, -4], [0.22, 0.17, 109], '#786b62'),
            ])} />
            <Frontage village />
            <RoadGate />
            <Berline at={[1.4, 0.08, -1.8]} turn={-0.96} />
            <Cart at={[-2, 1.1, -11.8]} turn={1.04} tipped />
            <People people={[
                ...crowd(-5.75, -3.5, 9, 68, 2.5, 5.8, 1.7),
                ...crowd(6.4, 0, 9, 21, 2.3, 5.6, -1.55),
                ...crowd(-1.5, -8.5, 5, 38, 4.3, 1.7, 0),
            ]} />
            <Torch at={[-4.8, 0.16, 5.8]} height={3.15} power={88} />
            <Torch at={[5.6, 0.16, 1.2]} height={3.04} power={57} />
            <directionalLight position={[6, 9, 10]} color="#bac8ef" intensity={0.78} />
            <directionalLight position={[-14, 8, -12]} color="#7e9bc9" intensity={0.88} />
            <Air at={[-5.2, 0.5, 5.4]} area={[3.4, 7.9]} color="#da9d6c" density={13} opacity={0.43} sparks />
        </>
    );
}

export function Air({ at, area, color, density = 10, opacity = 0.2, sparks = false }: {
    at: Vec3; area: [number, number]; color: string; density?: number; opacity?: number; sparks?: boolean;
}) {
    const points = useRef<THREE.Points>(null);
    const base = useMemo(() => {
        const random = mulberry32(7713);
        return Array.from({ length: density * 3 }, (_, i) => i % 3 === 1 ? random() : (random() - 0.5) * area[i % 3 === 0 ? 0 : 1]);
    }, [density, area]);
    const coordinates = useMemo(() => new Float32Array(base), [base]);
    useFrame(({ clock }) => {
        const geometry = points.current?.geometry;
        if (!geometry) return;
        const t = clock.elapsedTime;
        for (let i = 0; i < density; i++) {
            const phase = (base[i * 3 + 1] + t * (sparks ? 0.28 : 0.042)) % 1;
            coordinates[i * 3] = base[i * 3] + Math.sin(phase * 6) * (sparks ? 0.85 : 3.6);
            coordinates[i * 3 + 1] = phase * (sparks ? 6.1 : 2.6);
            coordinates[i * 3 + 2] = base[i * 3 + 2] + phase * (sparks ? 1.5 : 10.3);
        }
        geometry.attributes.position.needsUpdate = true;
    });
    return (
        <points ref={points} position={at} frustumCulled={false}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[coordinates, 3]} />
            </bufferGeometry>
            <pointsMaterial map={softSprite()} color={color} size={sparks ? 0.22 : 12} opacity={opacity} transparent depthWrite={false} />
        </points>
    );
}

type GroveTree = { x: number; y?: number; z: number; h: number; poplar?: boolean };

export function Groves({ trees }: { trees: GroveTree[] }) {
    const groups = useMemo(() => {
        const trunks = [];
        const crowns = [];
        for (const [i, { x, y = 0, z, h, poplar }] of trees.entries()) {
            trunks.push(piece([x, y + h * 0.28, z], [h * 0.065, h * 0.58, h * 0.072], '#62513b', [0, 0, Math.sin(i) * 0.065]));
            const color = ['#52643f', '#68764a', '#5b6e48', '#788052', '#485c41'][i % 5];
            const w = h * (poplar ? 0.31 : 0.67);
            crowns.push(piece([x - w * 0.08, y + h * 0.68, z], [w, h * 0.65, w * 0.85], color, [0, i, Math.sin(i) * 0.09]));
            crowns.push(piece([x + w * 0.25, y + h * 0.63, z + w * 0.12], [w * 0.76, h * 0.48, w * 0.7], ['#617444', '#697e4a', '#75804c'][i % 3], [0, i * 2, 0.12]));
        }
        return { trunks, crowns };
    }, [trees]);
    return <><Batch shape="round" pieces={groups.trunks} /><Batch shape="oval" pieces={groups.crowns} shadows /></>;
}

function Windmill({ at }: { at: Vec3 }) {
    const blades = useRef<THREE.Group>(null);
    const cloth = useMemo(() => Array.from({ length: 13 }, (_, i) => piece([0.79, 1.9 + i * 0.48, -0.06], [1.58, 0.46, 0.075], ['#c2bba0', '#d2c9ae', '#e0d4b8'][i % 3])), []);
    useFrame((_, dt) => {
        if (blades.current) blades.current.rotation.z += Math.min(0.25, dt) * 0.29;
    });
    return (
        <group position={at} rotation={[0, 0.19, 0]}>
            <Batch shape="round" pieces={[
                piece([0, 0.73, 0], [7.2, 1.42, 7.1], '#7e7766'),
                piece([0, 2.13, 0], [5.6, 1.4, 5.55], stone),
            ]} />
            <Wall at={[0, 5.17, 0.15]} size={[4.8, 5.4, 4.9]} color="#a99a82" courses={[1, 1]} />
            <Batch pieces={[
                piece([0, 8.55, 0], [5.24, 2.6, 5.45], oak),
                piece([0, 2.22, 2.68], [1.47, 2.65, 0.35], '#534235'),
                piece([0, 5.55, 2.69], [0.76, 1.1, 0.35], '#4f4238'),
                ...Array.from({ length: 14 }, (_, i) => piece([-2.47 + i * 0.38, 8.58, 2.79], [0.36, 2.52, 0.12], i % 3 === 0 ? '#8c6948' : '#775438')),
            ]} />
            <Batch shape="roof" pieces={[piece([0, 10.83, 0], [6.2, 2.7, 6.2], slate)]} shadows />
            <group ref={blades} position={[0, 8.61, 3.16]} rotation={[0, 0, 0.34]}>
                {[0, 1, 2, 3].map((i) => (
                    <group key={i} rotation={[0, 0, Math.PI * i / 2]}>
                        <Batch pieces={[
                            piece([0, 4.12, 0], [0.25, 8.3, 0.29], oak),
                            piece([1.67, 4.98, 0], [0.13, 6.41, 0.16], oak),
                            ...Array.from({ length: 9 }, (_, k) => piece([0.85, 1.9 + k * 0.78, 0.085], [1.7, 0.09, 0.13], '#75543f')),
                        ]} />
                        <Batch pieces={cloth} />
                    </group>
                ))}
                <Batch shape="round" pieces={[piece([0, 0, 0.18], [0.78, 0.53, 0.78], '#614733', [Math.PI / 2, 0, 0])]} />
            </group>
        </group>
    );
}

function GroundMesh({ style }: { style: 'ridge' | 'alps' | 'farm' }) {
    const mesh = useMemo(() => {
        const alps = style === 'alps';
        const ramp = style === 'ridge';
        const geometry = new THREE.PlaneGeometry(alps ? 1050 : 275, alps ? 155 : 270, alps ? 83 : 52, alps ? 15 : 50);
        geometry.rotateX(-Math.PI / 2);
        const position = geometry.attributes.position;
        const colors = new Float32Array(position.count * 3);
        const peaks = [[-445, 75, 73], [-303, 127, 88], [-216, 97, 74], [-112, 162, 110], [-38, 107, 66], [50, 139, 86], [150, 103, 89], [242, 152, 105], [340, 114, 79], [446, 151, 98]];
        const color = new THREE.Color();
        for (let i = 0; i < position.count; i++) {
            const x = position.getX(i);
            const z = position.getZ(i);
            const variation = Math.sin(x * 0.14 + z * 0.13) * Math.cos(z * 0.21 - x * 0.04);
            let y = 0.016;
            if (alps) {
                const profile = peaks.reduce((p, [px, h, w]) => Math.max(p, h * Math.max(0, 1 - Math.abs(px - x) / w)), 15);
                const depth = Math.max(0, 1 - Math.abs(z + 18 * Math.sin(x * 0.015)) / 76);
                y = profile * depth + variation * 8 * depth + 13 * depth;
                color.set(y > 111 + 9 * variation ? '#d8d9d2' : y > 73 ? '#8b9193' : '#757f86');
            } else if (ramp) {
                const distance = Math.hypot((x + 44) * 0.064, (z + 31 - Math.sin(x * 0.035) * 6) * 0.027);
                const crest = Math.max(0, 1 - distance);
                y += crest * crest * 5.6;
                color.set(crest > 0.21 ? '#7d8452' : z > 19 ? '#8e8a5a' : '#848955');
            } else {
                color.set(Math.sin(x * 0.145) > 0.58 && z > -70 ? '#9d925f' : '#8f975c');
            }
            position.setY(i, y);
            color.multiplyScalar(0.91 + variation * 0.12);
            color.toArray(colors, i * 3);
        }
        geometry.computeVertexNormals();
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return geometry;
    }, [style]);
    useEffect(() => () => mesh.dispose(), [mesh]);
    return (
        <mesh geometry={mesh} position={[0, 0, style === 'alps' ? -345 : 0]} receiveShadow>
            <meshStandardMaterial vertexColors flatShading={style === 'alps'} roughness={1} fog={style !== 'alps'} />
        </mesh>
    );
}

function Fence({ at, spans = 7, turn = 0 }: { at: Vec3; spans?: number; turn?: number }) {
    return (
        <group position={at} rotation={[0, turn, 0]}>
            <Batch pieces={Array.from({ length: spans + 1 }, (_, i) => i === spans ? [
                piece([i * 3.2, 0.92, 0], [0.23, 1.85, 0.24], '#6f5b43'),
            ] : [
                piece([i * 3.2, 0.92, 0], [0.23, 1.85, 0.24], '#6f5b43'),
                piece([i * 3.2 + 1.61, 0.78, 0], [3.26, 0.19, 0.15], '#9a805b', [0, 0, Math.sin(i) * 0.06]),
                piece([i * 3.2 + 1.61, 1.34, 0], [3.26, 0.16, 0.14], '#8e7451'),
            ]).flat()} />
        </group>
    );
}

function Camp({ at, french = false }: { at: Vec3; french?: boolean }) {
    const pieceLayout = useMemo(() => {
        const roofs = [];
        const walls = [];
        for (let i = 0; i < 10; i++) {
            const x = (i % 5) * 8.6 - 17.2;
            const z = Math.floor(i / 5) * 9.8 + (i % 2) * 2.5;
            const h = i % 4 === 0 ? 3.3 : 2.5;
            const w = i % 4 === 0 ? 4.95 : 3.7;
            const shade = ['#c6b89e', '#ded2b6', '#b8ad95'][i % 3];
            const angle = Math.atan2(h, w * 0.5);
            const d = Math.hypot(h, w * 0.5);
            for (const s of [-1, 1]) {
                roofs.push(piece([x + s * w / 4, h / 2 + 0.06, z], [d, 0.13, 5.4], shade, [0, 0, -s * angle]));
                walls.push(piece([x + s * w * 0.48, 0.61, z + 3.0], [0.12, 1.23, 0.14], oak, [0.16, 0, s * 0.28]));
            }
            walls.push(piece([x, h * 0.34, z - 2.56], [w * 0.47, h * 0.65, 0.08], '#a49a87'));
            walls.push(piece([x, h / 2, z + 2.57], [0.14, h, 0.2], oak));
        }
        return { roofs, walls };
    }, []);
    return (
        <group position={at}>
            <Surface at={[0, 0.028, 5]} size={[47, 21]} color="#b4aa86" style="dirt" repeat={[6, 3]} />
            <Batch pieces={pieceLayout.roofs} shadows />
            <Batch pieces={pieceLayout.walls} />
            <Standard at={[0, 0, 5]} colors={french ? tricolor : prussian} height={8.5} turned={0.18} />
        </group>
    );
}

export function ValmyLandscape({ beat }: { beat: string }) {
    const variant = beat === 'valmy-monarchy' ? 'monarchy' : beat === 'valmy-abroad' ? 'abroad' : 'republic';
    return (
        <>
            <GroundMesh style="ridge" />
            <Windmill at={[-40, 3.14, -31]} />
            <Fence at={[-82, 0, 37]} turn={-0.28} />
            <Fence at={[-56, 0, 52]} turn={-0.18} spans={4} />
            <Fence at={[42, 0, -28]} turn={-0.83} />
            <Fence at={[64, 0, -4]} turn={-0.83} spans={5} />
            <Camp at={[28, 0.02, -83]} />
            <Groves trees={[
                ...Array.from({ length: 21 }, (_, i) => ({ x: -104 + i * 9.5, z: -110 + Math.sin(i * 0.53) * 13, h: 6 + i % 5 })),
                ...Array.from({ length: 12 }, (_, i) => ({ x: 83 + Math.cos(i) * 11, z: -53 + i * 8, h: 5 + i % 5, poplar: i % 4 === 0 })),
            ]} />
            <Standard at={[-12, 0.19, 32]} colors={variant === 'monarchy' ? bourbon : tricolor} royal={variant === 'monarchy'} height={8.2} />
            <Standard at={[16, 0.08, -46]} colors={variant === 'abroad' ? bourbon : prussian} royal={variant === 'abroad'} height={8.3} turned={0.3} />
            <Air at={[4, 0.48, -47]} area={[128, 42]} color="#d1d5cb" density={29} opacity={0.16} />
        </>
    );
}

function Crossing({ at }: { at: Vec3 }) {
    return (
        <group position={at}>
            <Surface at={[0, 0.046, 0]} size={[285, 17]} color="#658696" style="water" repeat={[18, 2]} wet />
            <Batch pieces={[-1, 1].flatMap((side) => [
                piece([0, 0.23, side * 8.9], [285, 0.53, 2.89], '#6e7352'),
                piece([0, 0.27, side * 8.56], [285, 0.27, 0.59], '#9e9477'),
                piece([side * 2.3, 0.91, 0], [0.17, 0.25, 18.85], oak),
                ...Array.from({ length: 8 }, (_, i) => piece([side * 2.3, 0.66, -8.7 + i * 2.5], [0.21, 1.18, 0.24], '#786248')),
            ])} />
            <Batch pieces={Array.from({ length: 30 }, (_, i) => piece([0, 0.44, -8.7 + i * 0.6], [4.7, 0.15, 0.58], i % 3 ? '#95784f' : '#ae9365'))} />
        </group>
    );
}

function Farmhouse({ at }: { at: Vec3 }) {
    return (
        <group position={at}>
            <Wall at={[0, 3.19, 0]} size={[14.5, 6.4, 8.1]} color="#b7a084" />
            <Batch shape="roof" pieces={[
                piece([0, 7.23, 0], [15.5, 3.15, 9.3], '#8d5740'),
                piece([8.7, 4.16, -1.6], [6.43, 2.4, 7.85], '#8c5840'),
            ]} shadows />
            <Batch pieces={[
                piece([8.7, 1.88, -1.6], [6.13, 3.77, 7.25], '#9f8a70'),
                piece([3.63, 7.8, -1.36], [1.03, 3, 1.13], '#826349'),
                piece([0, 1.31, 4.14], [2.24, 2.62, 0.17], '#584839'),
                ...[-5.15, -2.4, 2.55, 5.22].flatMap((x) => [
                    piece([x, 4.17, 4.17], [1.3, 1.7, 0.24], trim),
                    piece([x, 4.18, 4.36], [0.78, 1.25, 0.17], '#4b4a42'),
                    piece([x, 3.49, 4.49], [1.47, 0.2, 0.33], '#927b61'),
                ]),
            ]} />
            <Wall at={[-8.1, 0.79, 8]} size={[0.8, 1.63, 13.8]} color="#9c8b6c" />
            <Wall at={[12, 0.82, 9]} size={[0.85, 1.68, 10.5]} color="#9c8b6c" />
            <Cart at={[4.8, 0.08, 8.44]} turn={-0.35} />
        </group>
    );
}

export function MarengoLandscape({ retreat = false, dispatch = false }: { retreat?: boolean; dispatch?: boolean }) {
    const column = useRef<THREE.Group>(null);
    const movement = useRef(0);
    const retreating = useMemo(() => Array.from({ length: 30 }, (_, i) => ({
        at: [(i % 5 - 2) * 1.5 + Math.sin(i) * 0.39, 0.065, -Math.floor(i / 5) * 2.79 - 1] as Vec3,
        angle: Math.PI + Math.sin(i) * 0.23,
        coat: i % 4 ? '#344f76' : '#685444',
        gesture: i % 3 ? 'guard' as const : undefined,
    })), []);
    useFrame((_, dt) => {
        if (!column.current) {
            movement.current = 0;
            return;
        }
        movement.current += Math.min(dt, 0.25);
        column.current.position.z = 17 - movement.current * 1.18;
    });
    return (
        <>
            <GroundMesh style="farm" />
            <GroundMesh style="alps" />
            <Crossing at={[0, 0, -74]} />
            {!dispatch && !retreat && <Standard at={[9.1, 0.34, -66]} height={6.9} colors={bourbon} turned={0.38} />}
            <Surface at={[0, 0.049, -18]} size={[9, 100]} color="#ada17e" style="dirt" repeat={[1, 12]} />
            <Batch pieces={[-1.4, 1.4].map((x) => piece([x, 0.053, -20], [0.25, 0.019, 107], '#887c61'))} />
            <Groves trees={[
                ...Array.from({ length: 21 }, (_, i) => ({ x: 10 + i * 6.4, z: -62 + Math.sin(i * 0.3) * 2, h: 7.6 + (i * 7 % 5), poplar: true })),
                ...Array.from({ length: 16 }, (_, i) => ({ x: -13 - i * 7.1, z: -85 + Math.sin(i * 0.35) * 2, h: 7.4 + i % 4, poplar: true })),
                ...Array.from({ length: 12 }, (_, i) => ({ x: -34 - i * 5.9, z: 26 + Math.sin(i * 0.7) * 6, h: 5.1 + i % 4 })),
            ]} />
            <Farmhouse at={dispatch ? [-8, 0, -6] : [-55, 0, 24]} />
            {!dispatch && <Camp at={[55, 0, 49]} french />}
            {dispatch && <CannonProp at={[5.8, 0, 0.3]} turn={-0.1} />}
            {retreat && (
                <>
                    <group ref={column} position={[0, 0, 17]}>
                        <People people={retreating} walking />
                        <Cart at={[2.12, 0, -17]} turn={Math.PI} />
                    </group>
                    <Standard at={[-5.3, 0.12, -3.7]} colors={tricolor} height={5} turned={0.56} />
                </>
            )}
            <Air at={[5, 0.18, -24]} area={[94, 65]} color="#d2c5a2" density={25} opacity={0.12} />
        </>
    );
}
