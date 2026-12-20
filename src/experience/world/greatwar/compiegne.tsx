import { Signals } from '../places/Signals';
import { useMemo } from 'react';
import { Flag } from '../civilwar';
import { mulberry32 } from '../parts';
import type { Vec3 } from '../../types';
import { DispatchTable, PeriodFigure } from './people';
import { Batch, Box, Grove, Surface, type Placement } from './scenery';
import { MotorWheel } from './sarajevo';

function Carriage({ at, dining = false }: { at: Vec3; dining?: boolean }) {
    const body = dining ? '#65463a' : '#3f4a4e';
    const trim = dining ? '#b89a64' : '#929384';
    const { trimPieces, lamps } = useMemo(() => {
        const trimPieces: Placement[] = [];
        const lamps: Placement[] = [];
        for (const side of [-1, 1]) {
            trimPieces.push(
                { at: [side * 1.79, 2.27, 0], size: [0.09, 0.085, 19.83], color: trim },
                { at: [side * 1.81, 3.99, 0], size: [0.07, 0.105, 20], color: trim },
                { at: [side * 1.82, 1.88, 0], size: [0.075, 0.16, 20], color: '#292f31' },
            );
            for (let i = 0; i < 9; i++) {
                const z = -8.9 + i * 2.17;
                const open = dining && side > 0 && i >= 5 && i <= 7;
                if (!open) {
                    trimPieces.push(
                        { at: [side * 1.73, 3.0, z + 0.8], size: [0.16, 1.91, 0.54], color: body },
                        { at: [side * 1.8, 3.14, z - 0.09], size: [0.07, 1.36, 1.55], color: '#51473a' },
                        { at: [side * 1.87, 3.14, z - 0.09], size: [0.045, 0.98, 1.31], color: i % 3 ? '#887a63' : '#605d55' },
                    );
                    lamps.push({ at: [side * 1.9, 3.15, z - 0.09], size: [0.043, 0.94, 1.28], color: i % 3 ? '#c49c67' : '#998b76' });
                    trimPieces.push({ at: [side * 1.94, 3.14, z - 0.09], size: [0.045, 0.97, 0.07], color: body });
                }
                trimPieces.push({ at: [side * 1.803, 2.1, z], size: [0.065, 0.26, 1.76], color: dining ? '#6c4f3d' : '#495759' });
            }
            for (const z of [-8.9, 8.9]) {
                trimPieces.push(
                    { at: [side * 1.84, 3.0, z], size: [0.1, 2.1, 1.44], color: body },
                    { at: [side * 1.9, 3.36, z], size: [0.09, 0.73, 0.68], color: '#9c845e' },
                    { at: [side * 1.93, 2.8, z - 0.38], size: [0.09, 0.065, 0.19], color: trim },
                );
                for (let step = 0; step < 3; step++) {
                    trimPieces.push({ at: [side * (1.96 + step * 0.13), 1.65 - step * 0.24, z], size: [0.39, 0.11, 1.25], color: '#514338' });
                }
            }
        }
        for (const z of [-9.99, 9.99]) {
            trimPieces.push(
                { at: [0, 2.94, z], size: [3.46, 2.22, 0.21], color: body },
                { at: [0, 2.96, z + Math.sign(z) * 0.13], size: [1.15, 2.18, 0.19], color: '#373739' },
                { at: [-1.16, 1.49, z + Math.sign(z) * 0.23], size: [0.49, 0.18, 0.6], color: '#4a433b' },
                { at: [1.16, 1.49, z + Math.sign(z) * 0.23], size: [0.49, 0.18, 0.6], color: '#4a433b' },
            );
        }
        return { trimPieces, lamps };
    }, [body, dining, trim]);
    return (
        <group position={at}>
            <Box at={[0, 1.99, 0]} size={[3.57, 0.69, 20.01]} color={body} shadow />
            <Box at={[0, 1.71, 0]} size={[3.08, 0.28, 19.51]} color="#382d29" shadow />
            <mesh position={[0, 3.98, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 0.34]} castShadow>
                <cylinderGeometry args={[1.97, 1.97, 20.24, 24, 1, false, -Math.PI / 2, Math.PI]} />
                <meshStandardMaterial color="#393b37" roughness={0.92} />
            </mesh>
            <Batch items={trimPieces} shadow />
            <Batch items={lamps} glow={dining ? 0.24 : 0.11} />
            {[-6.6, 6.55].map((z) => (
                <group key={z} position={[0, 0, z]}>
                    <Box at={[0, 0.76, 0]} size={[2.27, 0.44, 2.77]} color="#3d3934" shadow />
                    {[-1, 1].map((side) => [-0.83, 0.83].map((distance) => (
                        <MotorWheel key={`${side}:${distance}`} at={[side * 0.98, 0.59, distance]} railway radius={0.51} />
                    )))}
                </group>
            ))}
            {dining && (
                <group position={[0, 2.19, 3.87]}>
                    <group scale={[1, 0.66, 1]}>
                        <DispatchTable at={[0, 0, 0]} width={3.72} papers={6} rotation={Math.PI / 2} />
                    </group>
                    <PeriodFigure at={[-1.0, 0.39, -0.76]} wardrobe="soldier" coat="#546575" facing={0.87} pose="seated" scale={0.97} />
                    <PeriodFigure at={[-0.97, 0.21, 1.0]} wardrobe="soldier" coat="#68674f" facing={1.26} pose="reach" scale={0.9} />
                    <PeriodFigure at={[0.9, 0.38, -0.93]} wardrobe="diplomat" coat="#704e43" facing={-0.91} pose="seated" scale={0.94} />
                    <Box at={[-1.28, 0.49, -0.8]} size={[0.55, 0.86, 0.63]} color="#574133" />
                    <Box at={[-1.28, 0.49, 0.95]} size={[0.55, 0.86, 0.63]} color="#574133" />
                    <Box at={[1.2, 0.49, -0.91]} size={[0.55, 0.86, 0.63]} color="#574133" />
                    <pointLight position={[1.3, 1.36, 2.13]} intensity={16} color="#f7bb78" distance={7} decay={2} />
                </group>
            )}
        </group>
    );
}

const forest: Vec3[] = (() => {
    const random = mulberry32(93);
    return Array.from({ length: 94 }, (_, i): Vec3 => {
        const side = i % 2 ? -1 : 1;
        const z = -115 + random() * 185;
        const x = side * (13.5 + random() * 79);
        return [x, Math.max(0, Math.hypot(x, z) - 140) * 0.089, z];
    });
})();

function ForestTracks() {
    const sleepers = useMemo(() => {
        const rand = mulberry32(22);
        const details: Placement[] = [];
        for (const x of [-5.6, 6.6]) {
            for (let z = -95; z < 68; z += 1.37) {
                details.push({ at: [x, 0.14, z], size: [2.65 + rand() * 0.23, 0.17, 0.32], rotation: [0, (rand() - 0.5) * 0.08, 0], color: ['#665743', '#745f49', '#554b3e'][Math.floor(rand() * 3)] });
                for (const rail of [-0.92, 0.92]) {
                    details.push({ at: [x + rail, 0.245, z], size: [0.25, 0.072, 0.22], color: '#655244' });
                }
            }
        }
        return details;
    }, []);
    return (
        <>
            <Surface at={[0, 0.038, -4]} size={[204, 182]} kind="forest" tile={24} softEdge />
            {[-5.6, 6.6].map((x) => (
                <group key={x}>
                    <Surface at={[x, 0.067, -14]} size={[4.3, 166]} kind="gravel" tile={8} />
                    <Box at={[x - 0.92, 0.25, -14]} size={[0.103, 0.115, 165]} color="#877e73" metalness={0.49} />
                    <Box at={[x + 0.92, 0.25, -14]} size={[0.103, 0.115, 165]} color="#877e73" metalness={0.49} />
                </group>
            ))}
            <Batch items={sleepers} />
            <Grove positions={forest} style="forest" seed={66} />
        </>
    );
}

export function CompiegneSet() {
    return (
        <group>
            <ForestTracks />
            <Signals/>
            <Carriage at={[-5.6, 0.22, -4.7]} dining />
            <Carriage at={[6.6, 0.22, -22]} />
            <Flag position={[-11.3, 0, 1.7]} kind="france" height={6.75} size={0.64} />
            <Flag position={[10.1, 0, -12.5]} kind="german-empire" height={5.93} size={0.59} />
            <PeriodFigure at={[-1.6, 0.1, 4.18]} wardrobe="soldier" coat="#566b74" facing={-1.13} pose="reach" scale={1.31} />
            <PeriodFigure at={[0.45, 0.1, 3.65]} wardrobe="diplomat" coat="#685241" facing={-1.37} scale={1.28} />
            <PeriodFigure at={[2.2, 0.1, 2.94]} wardrobe="diplomat" coat="#464b48" facing={-1.18} pose="lean" scale={1.32} />
            <PeriodFigure at={[-9.4, 0.1, 3.63]} wardrobe="soldier" coat="#657060" facing={0.77} scale={1.28} />
            <hemisphereLight args={['#dad1bc', '#4a4d41', 0.52]} />
        </group>
    );
}
