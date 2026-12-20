import { SetMesh, SetPieces, Street, Inscription } from './Street';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
function post() {
    const s = new SetPieces();
    for (const a of [-1.12, -0.56, 0, 0.56, 1.12])
        for (const y of [8.6, 11.86]) {
            const x = 7.04 * Math.sin(a),
                z = -26 + 7.04 * Math.cos(a);
            s.box('#ada493', [2.06, 2.72, 0.23], [x, y, z], [0, a, 0]);
            s.box(y > 10 ? '#435161' : '#ac8960', [1.76, 2.46, 0.27], [x, y, z], [0, a, 0]);
            s.box('#ded6c9', [0.09, 2.46, 0.33], [x, y, z], [0, a, 0]);
            s.box('#ded6c9', [1.75, 0.11, 0.34], [x, y, z], [0, a, 0]);
        }
    for (const x of [-15, -9, 9, 15]) {
        s.box('#765448', [2.2, 5, 1.98], [x, 17.4, -34]);
        s.box('#463f39', [2.6, 0.44, 2.4], [x, 19.86, -34]);
        for (const dx of [-0.54, 0.54]) s.cylinder('#a06b53', 0.27, 0.39, 0.87, [x + dx, 20.5, -34]);
    }
    for (const x of [-8, 8]) {
        s.box('#716452', [0.28, 3.8, 0.29], [x, 1.9, 1]);
        for (let i = 0; i < 8; i++)
            s.box(i % 2 ? '#e1d7bc' : '#993930', [1.06, 0.51, 0.28], [x + Math.sign(x) * i * 1.06, 2.41, 1.3]);
        s.box('#4e493a', [1.56, 1, 1.42], [x, 0.56, 1]);
    }
    for (let i = 0; i < 7; i++) {
        const x = -21 + (i % 4) * 2.24,
            y = 0.79 + Math.floor(i / 4) * 1.48;
        s.box('#676549', [2.17, 1.44, 1.8], [x, y, 1]);
        for (const d of [-0.74, 0.74]) s.box('#393e36', [0.17, 1.5, 1.88], [x + d, y, 1]);
    }
    s.cylinder('#615f58', 0.085, 0.18, 12, [15, 6, 0.6]);
    for (const end of [12, 18]) s.rod('#464442', [15, 8.2, 0.6], [end, 0, 2], 0.04);
    return s.finish();
}
function fabric() {
    const s = new SetPieces();
    for (let i = 0; i < 5; i++)
        s.cylinder(i % 2 ? '#e0dbca' : '#b04930', 0.77 - i * 0.095, 0.675 - i * 0.095, 0.92, [0, -0.92 * i, 0]);
    return s.finish();
}
export function WeatherPost({ reduced }: { reduced: boolean }) {
    const ref = useRef<Group>(null);
    useFrame(({ clock }) => {
        if (!ref.current) return;
        const t = clock.elapsedTime;
        ref.current.rotation.z = 1.32 + 0.09 * Math.sin(t * 5) + 0.043 * Math.cos(t * 13);
        ref.current.rotation.y = 0.35 * Math.sin(t * 2.6);
    });
    return (
        <>
            <SetMesh build={post} shadows />
            <group position={[15, 11.38, 0.6]} ref={ref}>
                <SetMesh build={fabric} />
            </group>
            <Inscription lines={['HALT']} size={[3.56, 1.23]} at={[-8, 3.51, 1.24]} paper="#823a2b" ink="#fff6dc" />
            <Street
                dress="crew"
                height={4.8}
                floor={0.08}
                lanes={[
                    [10, -2, 3.14, 17, reduced ? 1 : 3, 2.36],
                    [-11, -18, 0, 12, 2],
                ]}
            />
        </>
    );
}
