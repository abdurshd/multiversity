import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { build, makeModel } from './model';
import { coatColor, figure, skinColor, type Role } from './people';
import { Scenery } from './scenery';

export function Actor({ position, facing, role, variation, animate, action }: {
    position: Vec3; facing: number; role: Role; variation: number; animate: boolean;
    action: 'wait' | 'exchange' | 'walk' | 'watch';
}) {
    const ref = useRef<THREE.Group>(null);
    const elapsed = useRef(0);
    const leftArm = useRef<THREE.Group>(null);
    const rightArm = useRef<THREE.Group>(null);
    const leftLeg = useRef<THREE.Group>(null);
    const rightLeg = useRef<THREE.Group>(null);
    const model = useMemo(() => {
        const model = makeModel();
        figure(build(model), [0, 0, 0], 0, role, variation, false, true);
        return model;
    }, [role, variation]);
    useFrame((_, delta) => {
        if (!ref.current || !animate) return;
        elapsed.current += Math.min(delta, .05);
        const t = elapsed.current;
        const walk = action === 'walk' ? THREE.MathUtils.smoothstep(t, .25, 4.2) : 0;
        const gait = walk > 0 && walk < 1 ? Math.sin(t * 8) * .29 : 0;
        if (leftLeg.current) leftLeg.current.rotation.x = gait;
        if (rightLeg.current) rightLeg.current.rotation.x = -gait;
        if (leftArm.current) leftArm.current.rotation.x = -gait * .71 - .09;
        if (rightArm.current) {
            const gesture = action === 'exchange' ? -.54 - .46 * Math.sin(t * 1.52) : -.09;
            rightArm.current.rotation.x = gesture + gait * .71;
        }
        ref.current.position.set(position[0] + Math.sin(facing) * walk * 3.15,
            position[1] + (walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * .045 : 0),
            position[2] + Math.cos(facing) * walk * 3.15);
        ref.current.rotation.y = facing + (action === 'exchange' ? Math.sin(t * 1.52) * .23 : Math.sin(t * .91 + variation) * .09);
        ref.current.rotation.z = Math.sin(t * 1.13 + variation) * .018;
    });
    const coat = coatColor(role, variation);
    const skin = skinColor(variation);
    return <group ref={ref} position={position} rotation={[0, facing, 0]}>
        <Scenery model={model} />
        {[-1, 1].map((side) => <group key={side}>
            <group ref={side < 0 ? rightArm : leftArm} position={[side * .238, 1.36, .02]}
                rotation={[action === 'exchange' && side < 0 ? -.56 : -.09, 0, side * .13]}>
                <mesh position={[0, -.187, 0]}>
                    <capsuleGeometry args={[.078, .25, 3, 8]} />
                    <meshStandardMaterial color={coat} />
                </mesh>
                <mesh position={[0, -.407, .014]}>
                    <sphereGeometry args={[.063, 8, 6]} />
                    <meshStandardMaterial color={skin} />
                </mesh>
            </group>
            <group ref={side < 0 ? rightLeg : leftLeg} position={[side * .132, .745, .01]}>
                <mesh position={[0, -.37, 0]}>
                    <cylinderGeometry args={[.091, .075, .7, 8]} />
                    <meshStandardMaterial color="#45423d" />
                </mesh>
                <mesh position={[0, -.658, .07]}>
                    <boxGeometry args={[.174, .172, .31]} />
                    <meshStandardMaterial color="#282525" />
                </mesh>
            </group>
        </group>)}
    </group>;
}

const leninFace = '/images/chapters/lenin-revolution/faces/vladimir-lenin.webp';

export function LeninSpeaker({ animate }: { animate: boolean }) {
    const map = useLoader(THREE.TextureLoader, leninFace, (loader) => loader.setCrossOrigin('anonymous'));
    const armRef = useRef<THREE.Group>(null);
    const headRef = useRef<THREE.Group>(null);
    const body = useMemo(() => {
        const model = makeModel();
        const b = build(model);
        b.taper([0, 1.11, 0], [.57, .67, .38], '#393634');
        b.head([0, 1.38, 0], [.58, .29, .36], '#3c3937');
        b.box([0, 1.38, .173], [.20, .265, .055], '#e0cfb4');
        b.box([0, 1.33, .209], [.059, .255, .035], '#633738');
        for (const side of [-1, 1]) {
            b.box([side * .122, 1.36, .197], [.089, .32, .049], '#55504c', [0, 0, side * .29]);
            b.pole([side * .133, .39, 0], [.18, .71, .19], '#3e3a3a');
            b.box([side * .133, .085, .08], [.18, .17, .31], '#292524');
        }
        b.pole([.258, 1.17, .03], [.146, .48, .154], '#393634', [-.12, 0, .13]);
        b.head([.26, .921, .08], [.133, .16, .135], '#c59878');
        return model;
    }, []);
    useLayoutEffect(() => {
        map.colorSpace = THREE.SRGBColorSpace;
        map.needsUpdate = true;
    }, [map]);
    useFrame(({ clock }) => {
        if (!animate) return;
        if (armRef.current) armRef.current.rotation.x = -.73 - .32 * Math.sin(clock.elapsedTime * 1.6);
        if (headRef.current) headRef.current.rotation.y = .15 * Math.sin(clock.elapsedTime * .97);
    });
    return <group position={[0, .39, -11.14]} rotation={[0, -.12, 0]}>
        <Scenery model={body} />
        <group ref={headRef} position={[0, 1.67, 0]}>
            <mesh scale={[1, 1.22, .96]}>
                <sphereGeometry args={[.18, 16, 12]} />
                <meshStandardMaterial color="#c69678" />
            </mesh>
            <mesh position={[0, -.002, .172]}>
                <planeGeometry args={[.272, .375]} />
                <meshStandardMaterial map={map} transparent alphaTest={.2} roughness={.94} />
            </mesh>
        </group>
        <group ref={armRef} position={[-.253, 1.36, 0]} rotation={[-.7, 0, -.23]}>
            <mesh position={[0, -.21, 0]}>
                <capsuleGeometry args={[.075, .33, 4, 8]} />
                <meshStandardMaterial color="#393634" />
            </mesh>
            <mesh position={[0, -.43, 0]}>
                <sphereGeometry args={[.076, 10, 8]} />
                <meshStandardMaterial color="#c59878" />
            </mesh>
        </group>
    </group>;
}
