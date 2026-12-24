import { LikenessHead } from '../likeness/Head';
import { useLikeness } from '../likeness/useLikeness';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Batch, type Placement } from './scenery';
import type { Vec3 } from '../../types';

type Wardrobe = 'civilian' | 'driver' | 'archduke' | 'sophie' | 'kaiser' | 'diplomat' | 'soldier';
type Pose = 'stand' | 'seated' | 'reach' | 'recoil' | 'lean';

const motorcadeCast = {
    driver: 'leopold-lojka',
    archduke: 'franz-ferdinand',
    sophie: 'sophie-hohenberg',
    kaiser: 'kaiser',
} as const;

const shoes = '#272523';
const gold = '#b3995d';

export function PeriodFigure({ at, wardrobe = 'civilian', coat = '#54504b', facing = 0, scale = 1, pose = 'stand', gesture = 0, person }: {
    at: Vec3;
    wardrobe?: Wardrobe;
    coat?: string;
    facing?: number;
    scale?: number;
    pose?: Pose;
    gesture?: number;
    person?: 'gavrilo-princip' | 'alexander-hoyos' | 'ferdinand-foch';
}) {
    const torso = useRef<THREE.Group>(null);
    const seated = pose === 'seated' || wardrobe === 'archduke' || wardrobe === 'sophie' || wardrobe === 'driver';
    const uniform = wardrobe === 'archduke' || wardrobe === 'kaiser' || wardrobe === 'soldier';
    const named = person ?? (wardrobe in motorcadeCast ? motorcadeCast[wardrobe as keyof typeof motorcadeCast] : undefined);
    const profile = useLikeness(named ?? wardrobe, wardrobe === 'driver' ? '#b78360' : '#c79573');
    const { skin } = profile;
    const hat = wardrobe === 'sophie' ? '#ab9474' : uniform ? '#272a2c' : '#383230';
    const coatColor = wardrobe === 'archduke' ? '#507d9c' : wardrobe === 'sophie' ? '#d6bca5' : coat;
    const waist = seated ? 0.49 : 0.96;
    const bend = pose === 'lean' ? 0.26 : pose === 'recoil' ? -0.18 : 0;
    const clothes: Placement[] = [
        { at: [0, 0.06, 0.01], size: [0.48, 0.3, 0.36], color: coatColor },
        { at: [0, 0.58, 0.16], size: [0.22, 0.11, 0.12], color: uniform ? '#963f35' : '#d5c4ad' },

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
            { at: [side * 0.33, reach ? 0.34 : 0.24, reach ? 0.22 : 0.05], size: [0.19, reach ? 0.59 : 0.58, 0.21], color: coatColor, rotation: [reach ? -1.02 : -0.14, 0, side * (pose === 'recoil' ? 0.55 : 0.18)] },
            { at: [side * (pose === 'recoil' ? 0.54 : 0.38), reach ? 0.2 : -0.09, reach ? 0.49 : 0.09], size: [0.13, 0.13, 0.13], color: skin },
        );
    }
    if (wardrobe === 'archduke' || wardrobe === 'kaiser') {
        for (const side of [-1, 1]) clothes.push({
            at: [side * .075, .594, .228], size: [.044, .02, .019], color: gold, rotation: [0, 0, side * .21],
        });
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
                {named ? (
                    <>
                        <mesh position={[0, .698, .033]}>
                            <cylinderGeometry args={[.077, .09, .15, 12]} />
                            <meshStandardMaterial color={skin} roughness={.84} />
                        </mesh>
                        <group position={[0, .83, .03]} scale={.41}>
                            <LikenessHead profile={profile} />
                        </group>
                    </>
                ) : (
                    <mesh position={[0, .765, .025]} scale={[.15, .185, .143]}>
                        <sphereGeometry args={[1, 12, 8]} />
                        <meshStandardMaterial color={skin} roughness={.84} />
                    </mesh>
                )}
                {(!person || person === 'ferdinand-foch') && <group position={[0, wardrobe === 'sophie' ? .992 : named ? .961 : .89, .012]}>
                    <mesh scale={[wardrobe === 'sophie' ? .288 : .192, .085, wardrobe === 'sophie' ? .24 : .177]} castShadow>
                        <sphereGeometry args={[1, 24, 14]} />
                        <meshStandardMaterial color={hat} roughness={.83} />
                    </mesh>
                    <mesh position={[0, -.029, .099]} rotation={[-.15, 0, 0]} scale={[wardrobe === 'sophie' ? .307 : .177, .024, .133]}>
                        <sphereGeometry args={[1, 22, 10]} />
                        <meshStandardMaterial color={wardrobe === 'kaiser' ? '#242423' : hat} roughness={.64} />
                    </mesh>
                    {(wardrobe === 'kaiser' || wardrobe === 'archduke') && <mesh position={[0, .016, .17]} scale={[1.35, .86, .20]}>
                        <octahedronGeometry args={[.046]} />
                        <meshStandardMaterial color={gold} metalness={.42} roughness={.43} />
                    </mesh>}
                    {wardrobe === 'sophie' && <mesh position={[-.135, .027, .173]} rotation={[.1, -.56, .21]} scale={[.103, .022, .037]}>
                        <sphereGeometry args={[1, 12, 8]} />
                        <meshStandardMaterial color="#665447" roughness={.94} />
                    </mesh>}
                    {wardrobe === 'archduke' && <group position={[-.011, .13, -.049]} rotation={[.39, .17, -.25]}>
                        {[0, 1, 2].map(index => <mesh key={index} position={[(index - 1) * .047, index === 1 ? .043 : .018, -.014 * index]}
                            rotation={[.10 * index, 0, (index - 1) * -.24]} scale={[.066, .19 - index * .018, .05]}>
                            <sphereGeometry args={[1, 12, 9]} />
                            <meshStandardMaterial color={['#56624b', '#7d8971', '#66765d'][index]} roughness={.95} />
                        </mesh>)}
                    </group>}
                    {wardrobe === 'kaiser' && <>
                        <mesh position={[0, .082, -.013]}>
                            <cylinderGeometry args={[.032, .057, .026, 14]} />
                            <meshStandardMaterial color={gold} metalness={.58} roughness={.43} />
                        </mesh>
                        <mesh position={[0, .14, -.013]}>
                            <cylinderGeometry args={[.005, .035, .12, 12]} />
                            <meshStandardMaterial color={gold} metalness={.58} roughness={.43} />
                        </mesh>
                    </>}
                </group>}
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
