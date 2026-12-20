import { SetMesh, SetPieces, Street } from './Street';
import { useFrame } from '@react-three/fiber';
import { useRef, useMemo } from 'react';
import type { Group } from 'three';
function tender() {
    const s = new SetPieces();
    for (let n = -9; n <= 9; n++) {
        const beam = 2.27 * (1 - (n / 10) ** 2);
        s.box('#624833', [0.67, 0.43, beam * 2], [n * 0.63, 0.42, 0]);
        for (const side of [-1, 1]) {
            s.box('#53362b', [0.81, 0.92, 0.28], [n * 0.63, 1.08, side * beam]);
            s.box('#b38c5c', [0.78, 0.105, 0.36], [n * 0.63, 1.57, side * beam]);
        }
    }
    for (const x of [-3, -1, 1, 3]) {
        s.box('#986d42', [0.75, 0.16, 3.8 - 0.13 * x * x], [x, 1.32, 0]);
        for (const side of [-1, 1]) s.rod('#b28e61', [x + 0.5, 1.81, side * 0.6], [x - 1, 0.16, side * 4.68], 0.083);
    }
    for (let i = 0; i < 6; i++)
        s.orb('#ccae7c', [0.58, 0.44, 0.49], [-3.4 + (i % 3) * 1.14, 1.69, Math.floor(i / 3) * 1.04 - 0.5]);
    return s.finish();
}
export function Relief({ departing }: { departing: boolean }) {
    const reduce = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)'), []);
    const ref = useRef<Group>(null);
    useFrame(({ clock }) => {
        if (ref.current && !reduce.matches) ref.current.rotation.x = 0.066 * Math.sin(clock.elapsedTime * 1.6);
    });
    return (
        <>
            <hemisphereLight args={['#9cb9ce', '#a58563', 0.64]} />
            <group ref={ref} position={[departing ? -21 : -13, 0.17, 34]} rotation-y={-0.52}>
                <SetMesh build={tender} shadows />
                <Street dress="crew" height={2.56} floor={0.66} lanes={[[0.2, 0, 1.57, 3.84, 2]]} />
            </group>
            <pointLight position={[-11, 8, 36]} intensity={193} color="#ffca86" distance={19} />
            <pointLight position={[0, 10, 26]} intensity={167} color="#ffb982" distance={26} />
        </>
    );
}
