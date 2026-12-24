import * as THREE from 'three';
import type { HeadwearForm } from './profiles';

const GOLD = '#bd914e';
const STEEL = '#8f9395';

export function LikenessHeadpiece({ style, accent, hat }: { style: HeadwearForm; accent: string; hat?: string }) {
    if (style === 'bicorne') {
        const silhouette = new THREE.Shape()
            .moveTo(-.73, .025).quadraticCurveTo(-.52, -.11, 0, -.07)
            .quadraticCurveTo(.54, -.12, .72, .05).quadraticCurveTo(.55, .065, .41, .19)
            .quadraticCurveTo(.14, .48, -.10, .42).quadraticCurveTo(-.34, .42, -.48, .19)
            .quadraticCurveTo(-.62, .07, -.73, .025);
        return (
            <group position={[0, .345, -.027]} rotation={[-.08, -.08, -.06]}>
                <mesh scale={[1, .73, .86]}>
                    <sphereGeometry args={[.419, 24, 12]} />
                    <meshStandardMaterial color="#201e21" roughness={.9} />
                </mesh>
                {[1, -1].map((side) => (
                    <mesh key={side} position={[0, 0, side * .19]} rotation={[side * -.37, side === 1 ? 0 : Math.PI, 0]} castShadow>
                        <extrudeGeometry args={[silhouette, { depth: .028, bevelSize: .016, bevelThickness: .014, bevelSegments: 2, steps: 1, curveSegments: 9 }]} />
                        <meshStandardMaterial color={side > 0 ? '#242124' : '#19181a'} roughness={.89} />
                    </mesh>
                ))}
                {[.064, .047, .029].map((radius, i) => (
                    <mesh key={radius} position={[.32, .075, .25 + i * .004]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[radius, radius, .013, 18]} />
                        <meshStandardMaterial color={['#933733', '#ded0b0', '#345474'][i]} roughness={.74} />
                    </mesh>
                ))}
            </group>
        );
    }
    if (style === 'tricorne') {
        const brim = new THREE.Shape()
            .moveTo(-.52, .02).quadraticCurveTo(0, -.11, .52, .02)
            .quadraticCurveTo(.41, .165, .29, .195).quadraticCurveTo(0, .118, -.29, .195)
            .quadraticCurveTo(-.41, .165, -.52, .02);
        return (
            <group position={[0, .397, -.036]} rotation={[-.095, -.13, -.025]}>
                <mesh castShadow position={[0, .044, 0]} scale={[1, .63, .93]}>
                    <sphereGeometry args={[.387, 24, 16]} />
                    <meshStandardMaterial color="#231f21" roughness={.9} />
                </mesh>
                <mesh castShadow>
                    <cylinderGeometry args={[.574, .575, .033, 3]} />
                    <meshStandardMaterial color="#322724" roughness={.85} />
                </mesh>
                {[Math.PI / 3, Math.PI, Math.PI * 5 / 3].map((angle) => (
                    <group key={angle} rotation={[0, angle, 0]}>
                        <mesh position={[0, 0, .288]} rotation={[-.34, 0, 0]} castShadow>
                            <extrudeGeometry args={[brim, { depth: .021, bevelSize: .014, bevelThickness: .01, bevelSegments: 2, steps: 1 }]} />
                            <meshStandardMaterial color="#242124" roughness={.9} />
                        </mesh>
                    </group>
                ))}
                <mesh position={[-.29, .108, .267]} scale={[.92, 1, .28]}>
                    <sphereGeometry args={[.044, 12, 8]} />
                    <meshStandardMaterial color="#453635" roughness={.75} />
                </mesh>
            </group>
        );
    }
    if (style === 'flat-cap') {
        const fabric = hat ?? '#4d4944';
        return (
            <group position={[0, .373, -.019]} rotation={[-.059, 0, -.028]}>
                <mesh position={[0, .036, .006]} scale={[1, .26, .93]} castShadow>
                    <sphereGeometry args={[.429, 32, 16]} />
                    <meshStandardMaterial color={fabric} roughness={.99} />
                </mesh>
                <mesh position={[0, -.035, .202]} rotation={[-.16, 0, 0]} scale={[1, .19, .64]}>
                    <sphereGeometry args={[.361, 28, 12]} />
                    <meshStandardMaterial color="#37322e" roughness={.89} />
                </mesh>
                <mesh position={[0, -.018, -.029]} scale={[1, 1, .9]}>
                    <cylinderGeometry args={[.355, .349, .069, 28]} />
                    <meshStandardMaterial color="#3b3631" roughness={.98} />
                </mesh>
            </group>
        );
    }
    if (style === 'field-cap' || style === 'service-cap') {
        const fabric = hat ?? '#736344';
        const service = style === 'service-cap';
        const brass = style === 'field-cap' && accent ? accent : GOLD;
        return (
            <group position={[0, .345, -.031]} rotation={[-.093, 0, -.028]}>
                <mesh castShadow position={[0, .128, -.024]} scale={[1, .28, .91]}>
                    <sphereGeometry args={[service ? .525 : .473, 32, 14]} />
                    <meshStandardMaterial color={fabric} roughness={.84} />
                </mesh>
                <mesh position={[0, .041, -.023]} scale={[1, 1, .96]}>
                    <cylinderGeometry args={[.427, .386, .142, 30]} />
                    <meshStandardMaterial color={fabric} roughness={.9} />
                </mesh>
                <mesh position={[0, -.013, -.021]} scale={[1, 1, .96]}>
                    <cylinderGeometry args={[.398, .389, .051, 30]} />
                    <meshStandardMaterial color={service ? '#3c3528' : new THREE.Color(fabric).multiplyScalar(.69)} roughness={.86} />
                </mesh>
                <mesh position={[0, -.039, .084]} rotation={[-.22, 0, 0]} scale={[1.08, 1, 1.06]}>
                    <cylinderGeometry args={[.454, .463, .035, 30, 1, false, -1.012, 2.024]} />
                    <meshStandardMaterial color={service ? '#2b2926' : '#493d29'} roughness={.5} metalness={.12} />
                </mesh>
                <mesh position={[0, -.009, .079]} rotation={[-.225, 0, 0]} scale={[1.075, 1, 1.062]}>
                    <cylinderGeometry args={[.45, .455, .011, 26, 1, false, -.99, 1.98]} />
                    <meshStandardMaterial color={brass} roughness={.53} metalness={.36} />
                </mesh>
                <mesh position={[0, .087, .395]} scale={[1.19, .83, .33]}>
                    <octahedronGeometry args={[.059]} />
                    <meshStandardMaterial color={brass} roughness={.45} metalness={.42} />
                </mesh>
                {service && [-1, 1].map(side => <mesh key={side} position={[side * .08, .075, .39]} rotation={[0, side * .14, side * .23]} scale={[.072, .014, .013]}>
                    <sphereGeometry args={[1, 10, 6]} />
                    <meshStandardMaterial color={GOLD} roughness={.5} metalness={.4} />
                </mesh>)}
            </group>
        );
    }

    const turban = style === 'turban';
    const helm = style === 'timurid-helm';
    const cloth = hat ?? (turban ? '#ddd0b1' : helm ? '#30251e' : '#574735');
    return (
        <group position={[0, helm ? .3 : .353, -.019]} rotation={[.035, 0, turban ? -.105 : .01]}>
            <mesh castShadow position={[0, .111, 0]} scale={[1.08, helm ? .66 : .6, 1.03]}>
                <sphereGeometry args={[.397, 28, 16]} />
                <meshStandardMaterial color={helm ? '#514b42' : cloth} roughness={helm ? .53 : .92} metalness={helm ? .31 : 0} />
            </mesh>
            {[0, 1, 2, 3].map((index) => (
                <mesh key={index} castShadow position={[0, -.017 + index * .044, 0]} rotation={[Math.PI / 2 + (turban ? index * .09 : .012), index * .062, 0]} scale={[1, 1.02, turban ? .81 : .66]}>
                    <torusGeometry args={[.39 - index * .012, turban ? .054 : .055, 9, 30]} />
                    <meshStandardMaterial color={index % 2 === 0 ? cloth : new THREE.Color(cloth).multiplyScalar(.81)} roughness={.93} />
                </mesh>
            ))}
            {helm && (
                <>
                    <mesh castShadow position={[0, .319, -.033]}>
                        <cylinderGeometry args={[.019, .084, .157, 12]} />
                        <meshStandardMaterial color={STEEL} metalness={.65} roughness={.43} />
                    </mesh>
                    <mesh position={[0, .397, -.033]}>
                        <sphereGeometry args={[.033, 12, 8]} />
                        <meshStandardMaterial color={GOLD} metalness={.65} roughness={.45} />
                    </mesh>
                    <mesh position={[0, .094, .419]} scale={[.61, 1.16, .35]} rotation={[.18, 0, 0]}>
                        <octahedronGeometry args={[.115]} />
                        <meshStandardMaterial color={accent} metalness={.57} roughness={.43} />
                    </mesh>
                    <mesh position={[0, .095, .456]} scale={[.74, 1.16, .52]}>
                        <octahedronGeometry args={[.054]} />
                        <meshStandardMaterial color="#912e2b" metalness={.24} roughness={.3} />
                    </mesh>
                </>
            )}
        </group>
    );
}
