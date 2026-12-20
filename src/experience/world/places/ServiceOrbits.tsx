import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, Group, Vector3 } from 'three';

function Stream({ index, alarm, still }: { index: number; alarm: boolean; still: boolean }) {
    const ref = useRef<Group>(null);
    const color = alarm ? '#ff643d' : ['#8bffcc', '#ffbc6a', '#ad9cff'][index];
    const { curve, points } = useMemo(() => {
        const path = Array.from({ length: 72 }, (_, k) => {
            const t = (k * Math.PI) / 36,
                r = 7.1 + 0.8 * Math.cos(3 * t + index);
            return new Vector3(Math.cos(t) * r, Math.sin(t * 2 + index) * 1.12, Math.sin(t) * r);
        });
        const curve = new CatmullRomCurve3(path, true);
        return { curve, points: Float32Array.from(curve.getPoints(260).flatMap((v) => v.toArray())) };
    }, [index]);
    useFrame(({ clock }) => {
        if (!ref.current || still) return;
        const t = clock.elapsedTime;
        if (ref.current.parent) ref.current.parent.rotation.y = t * (alarm ? 0.58 : 0.19) * (index === 1 ? -1 : 1);
        ref.current.children.forEach((v, i) => curve.getPoint((t * (alarm ? 0.31 : 0.1) + i / 7) % 1, v.position));
    });
    return (
        <group position={[0, 7.83 + index * 3.86, -14]} rotation={[0.24, 0, (index - 1) * 0.52]}>
            <group ref={ref}>
                {Array.from({ length: 7 }, (_, i) => (
                    <mesh key={i} position={curve.getPoint(i / 7)}>
                        <sphereGeometry args={[i === 0 ? 0.34 : 0.17, 9, 6]} />
                        <meshBasicMaterial color={color} toneMapped={false} />
                    </mesh>
                ))}
            </group>
            <group>
                <mesh>
                    <tubeGeometry args={[curve, 100, 0.045, 5, true]} />
                    <meshBasicMaterial color={color} transparent opacity={0.72} />
                </mesh>
                <points>
                    <bufferGeometry>
                        <bufferAttribute attach="attributes-position" args={[points, 3]} />
                    </bufferGeometry>
                    <pointsMaterial size={0.14} color={color} toneMapped={false} />
                </points>
            </group>
        </group>
    );
}
export function ServiceOrbits({ alarm, still }: { alarm: boolean; still: boolean }) {
    return (
        <>
            {[0, 1, 2].map((index) => (
                <Stream key={index} index={index} alarm={alarm} still={still} />
            ))}
        </>
    );
}
