import { SetMesh, SetPieces, Street, Inscription } from './Street';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh } from 'three';
function stations() {
    const s = new SetPieces();
    for (const x of [-23, -17, -11, -5, 1, 7]) {
        s.box('#295961', [3, 0.67, 0.22], [x, 10.26, -4.59]);
        for (const z of [-3.6, -4.08]) s.box('#c3dad7', [5.91, 0.094, 0.084], [x, 14.95, z]);
        for (let i = 0; i < 5; i++) s.box('#2c7d7a', [0.56, 0.227, 0.122], [x - 2 + i, 4.76, -4.83]);
    }
    for (const x of [-17, 7]) {
        const z = 1.5;
        s.cylinder('#739094', 0.074, 0.095, 9.52, [x, 4.8, z]);
        for (let i = -1; i < 2; i += 2) {
            s.rod('#739294', [x, 9.4, z], [x + i * 1.03, 9.39, z], 0.05);
            s.box('#b4d7da', [0.64, 1.56, 0.383], [x + i * 0.68, 8.52, z]);
            s.box('#56808e', [0.56, 0.48, 0.071], [x + i * 0.68, 8.54, z + 0.19]);
            s.cylinder('#398a82', 0.074, 0.074, 0.29, [x + i * 0.68, 7.65, z]);
            s.rod('#ccdfdf', [x + i * 0.68, 7.6, z], [x + i * 0.79, 4.6, z - 0.156], 0.025);
        }
        for (let j = 0; j < 4; j++)
            s.rod('#899ba4', [x, 0.47, z], [x + Math.sin(j * 1.57), 0.22, z + Math.cos(j * 1.57)], 0.069);
    }
    for (let i = 0; i < 10; i++) {
        const x = -25 + 5.57 * i;
        s.box('#426568', [5.52, 0.185, 0.27], [x, 15.86, -4.55]);
        s.box('#437b7e', [5.52, 0.148, 0.269], [x, 1.44, -4.55]);
    }
    for (const x of [-24, 10]) {
        for (let j = 0; j < 12; j++)
            s.box(j % 2 ? '#34737a' : '#659c98', [0.21, 7.9, 0.27], [x + j * 0.19, 6.42, -5.56 + (j % 2) * 0.18]);
    }
    return s.finish();
}
export function Ward() {
    const scan = useRef<Mesh>(null);
    useFrame(({ clock }) => {
        if (scan.current) scan.current.position.x = -18.7 - ((clock.elapsedTime * 1.2) % 2.46);
    });
    return (
        <>
            <SetMesh build={stations} shadows />
            {[-23, -17, -11, -5, 1, 7].map((x, i) => (
                <Inscription
                    key={x}
                    lines={['A  ·  0' + (i + 1)]}
                    size={[2.78, 0.612]}
                    at={[x, 10.27, -4.43]}
                    paper="#244c58"
                    ink="#e4f6e8"
                />
            ))}
            <mesh ref={scan} position={[-20, 5.51, 6.44]}>
                <boxGeometry args={[0.044, 1.52, 0.044]} />
                <meshBasicMaterial color="#207368" />
            </mesh>
            <Street height={6.41} floor={0.104} dress="medic" lanes={[[-23, -2.61, 1.57, 33, 3, 2.1]]} />
        </>
    );
}
