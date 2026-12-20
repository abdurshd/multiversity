import { Street, SetMesh, SetPieces } from './Street';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import { InstancedBoxes, b } from '../modern/kit';
function campus() {
    const s = new SetPieces();
    for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
            const x = side * (11 + i * 5);
            s.box('#38506d', [0.31, 18, 3], [x, 9, -38.5]);
            s.box('#405675', [0.72, 1.3, 1.3], [x, 19, -39.2]);
        }
        for (let i = 0; i < 9; i++) {
            const x = side * (13 + 9 * i),
                h = 19 + ((i * 19 + side * 7) % 27);
            s.box('#222b44', [8, h, 9], [x, h / 2, -106 + (i % 3) * 12]);
            s.box('#596877', [6, 3, 7], [x, h, -106 + (i % 3) * 12]);
        }
        for (let i = 0; i < 6; i++) {
            const x = side * (5.2 + i * 0.49),
                h = 1.6 + i * 0.8;
            s.box('#28415c', [0.37, h, 23], [x, h / 2, -16]);
        }
    }
    for (let i = -5; i <= 5; i++) {
        s.box('#424658', [0.29, 8, 0.35], [i * 1.23, 4, -39.5]);
    }
    return s.finish();
}
export function Lattice() {
    const ring = useRef<Group>(null);
    const still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => {
        if (ring.current && !still) ring.current.rotation.y = clock.elapsedTime * 0.28;
    });
    const luminous = useMemo(() => {
        const lights = [];
        for (const side of [-1, 1]) {
            for (let i = 0; i < 7; i++)
                lights.push(b(side * (11 + i * 5), 9, -36.96, 0.14, 18, 0.11, i % 2 ? '#1999da' : '#84dbfc'));
            for (let i = 0; i < 9; i++)
                for (let j = 0; j < 19 + ((i * 19 + side * 7) % 27); j += 3) {
                    lights.push(
                        b(side * (13 + 9 * i), j, -101 + (i % 3) * 12, 6, 0.47, 0.12, j % 4 ? '#3269a6' : '#f59063'),
                    );
                }
            for (const z of [-29, -22, -15, -8, -1, 6, 13, 20, 27, 34]) {
                lights.push(b(side * 6, 0.26, z, 0.22, 0.186, 6.7, '#3bddd7'));
            }
            for (let i = 0; i < 6; i++)
                lights.push(b(side * (5.2 + i * 0.49), 1.6 + i * 0.8, -16, 0.28, 0.117, 23, '#52d9f3'));
        }
        return lights;
    }, []);
    return (
        <>
            <SetMesh build={campus} shadows />
            <InstancedBoxes glow={2.2} items={luminous} />
            <group position={[13, 14, -16]} ref={ring}>
                {[0, 1, 2].map((i) => (
                    <mesh key={i} rotation={[0.7, i * 1.047, 0.18]}>
                        <torusGeometry args={[6.33, 0.092, 8, 90]} />
                        <meshBasicMaterial color={i === 2 ? '#ff8b67' : '#5eefff'} toneMapped={false} />
                    </mesh>
                ))}
                <mesh>
                    <icosahedronGeometry args={[2, 1]} />
                    <meshBasicMaterial color="#8beaff" wireframe />
                </mesh>
            </group>
            <pointLight color="#67dcff" intensity={560} distance={39} position={[13, 11, -14]} />
            <pointLight color="#709dff" intensity={360} distance={42} position={[0, 13, 31]} />
            <Street
                height={5.3}
                floor={0.08}
                dress="modern"
                lanes={[
                    [-15, 20, 1.57, 29, 5, 2.4],
                    [2.3, -34, 0, 45, 5, 2.1],
                ]}
            />
        </>
    );
}
