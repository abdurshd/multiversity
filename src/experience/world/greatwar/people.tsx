import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Batch, type Placement } from './scenery';
import type { Vec3 } from '../../types';

type Wardrobe = 'civilian' | 'driver' | 'archduke' | 'sophie' | 'kaiser' | 'diplomat' | 'soldier';
type Pose = 'stand' | 'seated' | 'reach' | 'recoil' | 'lean';

const shoes = '#272523';
const gold = '#b3995d';

export function PeriodFigure({ at, wardrobe = 'civilian', coat = '#54504b', facing = 0, scale = 1, pose = 'stand', gesture = 0 }: {
    at: Vec3;
    wardrobe?: Wardrobe;
    coat?: string;
    facing?: number;
    scale?: number;
    pose?: Pose;
    gesture?: number;
}) {
    const torso = useRef<THREE.Group>(null);
    const seated = pose === 'seated' || wardrobe === 'archduke' || wardrobe === 'sophie' || wardrobe === 'driver';
    const uniform = wardrobe === 'archduke' || wardrobe === 'kaiser' || wardrobe === 'soldier';
    const skin = wardrobe === 'driver' ? '#b78360' : '#c79573';
    const hat = wardrobe === 'sophie' ? '#ab9474' : uniform ? '#272a2c' : '#383230';
    const coatColor = wardrobe === 'archduke' ? '#507d9c' : wardrobe === 'sophie' ? '#d6bca5' : coat;
    const waist = seated ? 0.49 : 0.96;
    const bend = pose === 'lean' ? 0.26 : pose === 'recoil' ? -0.18 : 0;
    const clothes: Placement[] = [
        { at: [0, 0.06, 0.01], size: [0.48, 0.3, 0.36], color: coatColor },
        { at: [0, 0.58, 0.16], size: [0.22, 0.11, 0.12], color: uniform ? '#963f35' : '#d5c4ad' },
        { at: [0, 0.73, 0.171], size: [0.055, 0.067, 0.064], color: skin },
        ...(uniform ? [-1, 1].map((side): Placement => ({ at: [side * 0.26, 0.54, 0], size: [0.15, 0.043, 0.32], color: gold })) : []),
        ...Array.from({ length: 4 }, (_, i): Placement => ({ at: [0, 0.16 + i * 0.105, 0.186], size: [0.023, 0.025, 0.015], color: uniform ? gold : '#aa9a86' })),
    ];
    const limbs: Placement[] = [];
    for (const side of [-1, 1]) {
        const reach = pose === 'reach' && side > 0 || wardrobe === 'driver';
        limbs.push(
            { at: [side * 0.13, seated ? 0.26 : 0.46, seated ? 0.21 : 0], size: [0.21, seated ? 0.55 : 0.88, 0.23], color: '#403b35', rotation: seated ? [-1.18, 0, 0] : [0, 0, side * 0.05] },
            { at: [side * 0.15, 0.095, seated ? 0.52 : 0.06], size: [0.19, 0.17, 0.31], color: shoes },
        );
        clothes.push(
            { at: [side * 0.106, 0.46, 0.187], size: [0.065, 0.24, 0.044], color: uniform ? '#717258' : '#7d6c5f', rotation: [0, 0, -side * 0.36] },
            { at: [side * 0.074, 0.78, 0.158], size: [0.04, 0.025, 0.02], color: '#493e35' },
            { at: [side * 0.33, reach ? 0.34 : 0.24, reach ? 0.22 : 0.05], size: [0.19, reach ? 0.59 : 0.58, 0.21], color: coatColor, rotation: [reach ? -1.02 : -0.14, 0, side * (pose === 'recoil' ? 0.55 : 0.18)] },
            { at: [side * (pose === 'recoil' ? 0.54 : 0.38), reach ? 0.2 : -0.09, reach ? 0.49 : 0.09], size: [0.13, 0.13, 0.13], color: skin },
        );
    }
    if (wardrobe === 'archduke' || wardrobe === 'kaiser') {
        for (const side of [-1, 1]) clothes.push({ at: [side * 0.075, 0.68, 0.178], size: [0.16, 0.042, 0.035], color: '#4a3425', rotation: [0, 0, side * 0.21] });
    }
    useFrame(({ clock }, delta) => {
        if (!torso.current) return;
        const t = clock.elapsedTime + at[0] * 0.31;
        torso.current.rotation.x = THREE.MathUtils.damp(torso.current.rotation.x, bend + Math.sin(t * 1.25) * 0.028 + gesture, 5, delta);
        torso.current.rotation.z = Math.sin(t * 0.8) * (pose === 'recoil' ? 0.07 : 0.018);
    });
    return (
        <group position={at} rotation={[0, facing, 0]} scale={scale}>
            <Batch items={limbs} />
            <group ref={torso} position={[0, waist, 0]} rotation={[bend + gesture, 0, 0]}>
                <Batch items={clothes} />
                <mesh position={[0, 0.31, 0]} scale={[1, 1, 0.59]} castShadow>
                    <cylinderGeometry args={[0.299, 0.24, 0.57, 8]} />
                    <meshStandardMaterial color={coatColor} roughness={0.93} />
                </mesh>
                <mesh position={[0, 0.765, 0.025]} scale={[0.15, 0.185, 0.143]}>
                    <sphereGeometry args={[1, 12, 8]} />
                    <meshStandardMaterial color={skin} roughness={0.84} />
                </mesh>
                <mesh position={[0, 0.89, 0.012]} scale={[wardrobe === 'sophie' ? 0.29 : 0.185, 0.07, wardrobe === 'sophie' ? 0.26 : 0.195]}>
                    <sphereGeometry args={[1, 12, 6]} />
                    <meshStandardMaterial color={hat} roughness={0.83} />
                </mesh>
                {wardrobe === 'archduke' && (
                    <mesh position={[0, 1.04, -0.025]} rotation={[0.35, 0, -0.18]} scale={[0.19, 0.21, 0.095]}>
                        <sphereGeometry args={[1, 10, 7]} />
                        <meshStandardMaterial color="#777f62" roughness={0.9} />
                    </mesh>
                )}
                {wardrobe === 'kaiser' && (
                    <mesh position={[0, 0.99, 0.01]}>
                        <coneGeometry args={[0.052, 0.17, 8]} />
                        <meshStandardMaterial color={gold} metalness={0.5} roughness={0.45} />
                    </mesh>
                )}
            </group>
        </group>
    );
}

export function DispatchTable({ at, papers = 5, width = 5, rotation = 0 }: { at: Vec3; papers?: number; width?: number; rotation?: number }) {
    const furniture: Placement[] = [
        { at: [0, 1.5, 0], size: [width, 0.18, 2.2], color: '#4d3429' },
        { at: [0, 1.61, 0], size: [width - 0.2, 0.04, 1.94], color: '#4f6354' },
    ];
    for (const x of [-1, 1]) for (const z of [-1, 1]) furniture.push({ at: [x * (width / 2 - 0.33), 0.75, z * 0.88], size: [0.15, 1.5, 0.15], color: '#503a2c' });
    const documents: Placement[] = Array.from({ length: papers }, (_, i) => ({
        at: [Math.cos(i * 2.4) * (width * 0.33), 1.65 + i * 0.01, Math.sin(i * 2.4) * 0.55],
        size: [0.77, 0.035, 0.52], color: i % 3 ? '#e6d4aa' : '#c2a874', rotation: [0, i * 0.38, 0],
    }));
    documents.push(
        { at: [-0.27, 1.67, 0.14], size: [0.78, 0.045, 0.64], color: '#e7d5ac', rotation: [0, -0.13, 0] },
        { at: [-0.38, 1.70, 0.11], size: [0.35, 0.01, 0.025], color: '#9a795b' },
        { at: [-0.5, 1.70, 0.24], size: [0.19, 0.024, 0.095], color: '#933f31' },
        { at: [0.83, 1.68, 0.36], size: [0.44, 0.035, 0.04], color: '#292b29', rotation: [0, 0.44, 0] },
        { at: [1.14, 1.71, 0.53], size: [0.15, 0.15, 0.15], color: '#343937' },
    );
    return <group position={at} rotation={[0, rotation, 0]}><Batch items={furniture} shadow /><Batch items={documents} /></group>;
}
