import { LikenessHeadpiece } from '../likeness/Headpiece';
import { LikenessHead } from '../likeness/Head';
import { useLikeness } from '../likeness/useLikeness';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Block, type Point } from './scenery';

type Officer = 'rhee' | 'kim' | 'truman' | 'macarthur' | 'peng';
type Gesture = 'wait' | 'read' | 'signal';

const uniforms = {
    rhee: { skin: '#ad795b', fabric: '#293745', trim: '#50616b', tie: '#713e37' },
    kim: { skin: '#be8762', fabric: '#4c5638', trim: '#6b7047', tie: '#8e3430' },
    truman: { skin: '#cc9a7c', fabric: '#433c3b', trim: '#62504c', tie: '#52687a' },
    macarthur: { skin: '#b78360', fabric: '#9c8a65', trim: '#b8a480', tie: '#60513a' },
    peng: { skin: '#aa7458', fabric: '#656a4b', trim: '#81805d', tie: '#833a31' },
};

function Oval({ at, size, color, pitch = 0, roll = 0, metal = 0 }: { at: Point; size: Point; color: string; pitch?: number; roll?: number; metal?: number }) {
    return <mesh position={at} rotation={[pitch, 0, roll]} scale={size} castShadow>
        <sphereGeometry args={[1, 12, 9]} />
        <meshStandardMaterial color={color} roughness={0.81 - metal * 0.47} metalness={metal} />
    </mesh>;
}

export function PeriodFigure({ id, at, facing = 0, gesture = 'wait' }: { id: Officer; at: Point; facing?: number; gesture?: Gesture }) {
    const torso = useRef<THREE.Group>(null);
    const head = useRef<THREE.Group>(null);
    const hand = useRef<THREE.Group>(null);
    const { skin: costumeSkin, fabric, trim, tie } = uniforms[id];
    const profile = useLikeness(id, costumeSkin);
    const { skin } = profile;
    const civilian = id === 'rhee' || id === 'truman';
    const coat = id === 'peng' ? 1.93 : 1.57;
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        if (torso.current) torso.current.rotation.z = Math.sin(t * 1.06 + facing) * 0.015;
        if (head.current) {
            head.current.rotation.y = Math.sin(t * 0.9 + facing * 2.3) * 0.13;
            head.current.rotation.x = (gesture === 'read' ? 0.13 : -0.035) + Math.sin(t * 1.1) * 0.035;
        }
        if (hand.current) hand.current.rotation.x = (gesture === 'signal' ? -0.96 : gesture === 'read' ? -0.62 : -0.035) + Math.sin(t * 1.7) * 0.1;
    });
    return <group position={at} rotation={[0, facing, 0]}>
        {[-1, 1].map(side => <group key={side} position={[side * 0.36, 0, side * 0.085]}>
            <Oval at={[0, 0.18, 0.26]} size={[0.27, 0.2, 0.47]} color="#262830" />
            <Oval at={[0, 1.12, 0.01]} size={[0.26, 1.11, 0.27]} color={fabric} roll={side * -0.035} />
            <Oval at={[0.08, 0.9, 0.21]} size={[0.09, 0.57, 0.08]} color={trim} />
        </group>)}
        <group ref={torso}>
            <mesh position={[0, 2.75, 0]} scale={[1.02, 1, 0.58]} castShadow receiveShadow>
                <cylinderGeometry args={[0.88, 0.69, coat, 10, 1]} />
                <meshStandardMaterial color={fabric} roughness={0.94} />
            </mesh>
            <Oval at={[0, 3.43, 0]} size={[0.91, 0.37, 0.48]} color={fabric} />
            <Oval at={[0, 3.78, 0.03]} size={[0.28, 0.31, 0.25]} color={skin} />
            <Oval at={[0, 3.4, 0.434]} size={[0.32, 0.44, 0.07]} color={civilian ? '#dfd4be' : trim} />
            <Oval at={[0, 3.32, 0.498]} size={[0.11, 0.34, 0.046]} color={tie} />
            {[-1, 1].map(side => <group key={side}>
                <Oval at={[side * 0.32, 3.32, 0.43]} size={[0.15, 0.43, 0.066]} color={trim} roll={side * -0.37} />
                <Block at={[side * 0.49, 2.54, 0.396]} size={[0.31, 0.12, 0.1]} color={trim} />
                {!civilian && <Block at={[side * 0.7, 3.63, 0.075]} size={[0.39, 0.075, 0.24]} color={trim} />}
                <group position={[side * 0.83, 3.48, 0]} ref={side === 1 ? hand : undefined} rotation={[-0.1, 0, side * 0.12]}>
                    <Oval at={[0, -0.55, 0]} size={[0.255, 0.76, 0.24]} color={fabric} />
                    <Oval at={[0, -1.12, 0.038]} size={[0.213, 0.34, 0.23]} color={trim} />
                    <Oval at={[-side * 0.02, -1.43, 0.09]} size={[0.157, 0.23, 0.15]} color={skin} />
                </group>
            </group>)}
            {[2.29, 2.61, 2.93].map(y => <Oval key={y} at={[0.075, y, 0.455]} size={[0.06, 0.055, 0.033]} color={civilian ? '#252629' : '#b7965d'} metal={0.3} />)}
            {(id === 'macarthur' || id === 'kim') && <Block at={[-0.43, 3.06, 0.469]} size={[0.35, 0.09, 0.06]} color={id === 'kim' ? '#953d34' : '#9e7039'} />}
            {id === 'macarthur' && <Oval at={[0.51, 3.01, 0.46]} size={[0.18, 0.065, 0.038]} color="#b49a62" metal={0.5} />}
            <group ref={head} position={[0, 4.36, 0.02]}>
                <group scale={1.37}>
                    <LikenessHead profile={profile} />
                    {profile.headwear && <LikenessHeadpiece style={profile.headwear} accent={id === 'peng' ? '#973f36' : '#ba9a5d'} hat={fabric} />}
                </group>
            </group>
        </group>
    </group>;
}
