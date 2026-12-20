import { SetMesh, SetPieces, Inscription } from './Street';
import { useMemo } from 'react';
import { Vector3 } from 'three';
function ribs() {
    const result: number[] = [];
    const point = (k: number, j: number) =>
        new Vector3().setFromSphericalCoords(1, Math.PI * 0.5 * (1 - k / 6), ((j + k * 0.5) * Math.PI) / 10).toArray();
    for (let k = 0; k < 6; k++)
        for (let j = 0; j < 20; j++) {
            const p = point(k, j);
            for (const q of [point(k, j + 1), point(k + 1, j), point(k + 1, j - 1)]) result.push(...p, ...q);
        }
    return Float32Array.from(result);
}
const domes = [
    [-30, -40, 17],
    [-56, -18, 12],
    [-12, -62, 11],
    [-73, -68, 25],
    [-113, -37, 18],
    [-119, -78, 22],
    [6, -100, 24],
];
function trusses() {
    const s = new SetPieces();
    for (const [x, z, r] of domes) {
        s.cylinder('#495461', r + 0.13, r + 0.46, 0.78, [x, 0.42, z]);
        s.cylinder('#cf8e5a', r + 0.18, r + 0.21, 0.38, [x, 1, z]);
        s.cylinder('#7b8887', 0.96, 2, 0.61, [x, r, z]);
        for (let j = 0; j < 12; j++) {
            const a = (j * Math.PI) / 6,
                dx = x + r * 0.71 * Math.sin(a),
                dz = z + r * 0.71 * Math.cos(a);
            const h = (0.3 + 0.11 * (j % 3)) * r;
            s.box('#9b9c9b', [r * 0.18, h, r * 0.16], [dx, h / 2, dz], [0, a, 0]);
            for (let k = 0; k < 3; k++)
                s.box(
                    k % 2 ? '#a1e5d0' : '#3d515b',
                    [r * 0.184, 0.53, r * 0.166],
                    [dx, h * (0.45 + k * 0.22), dz],
                    [0, a, 0],
                );
        }
    }
    for (const x of [-46, -41.6, -37.2]) {
        for (const y of [0.53, 4.78, 5.62]) s.cylinder(y > 5 ? '#125876' : '#6c777b', 1.85, 1.85, 0.45, [x, y, 18]);
        s.cylinder('#364752', 0.63, 0.88, 0.57, [x, 6.21, 18]);
        s.rod('#42697b', [x, 6.44, 18], [x, 6.44, 14], 0.27);
        s.rod('#42697b', [x, 6.44, 14], [x, 2.1, 14], 0.27);
    }
    s.rod('#416b83', [-46, 2.1, 14], [-37.2, 2.1, 14], 0.44);
    for (const x of [-44, -42]) {
        s.rod('#2b5165', [x, 2.06, 14], [x, 2.06, -16], 0.54);
        for (let z = -14; z < 14; z += 4) {
            s.rod('#b2c7ca', [x, 2.06, z], [x, 2.06, z + 0.52], 0.64);
            s.box('#775648', [0.55, 1.92, 0.52], [x, 0.96, z + 0.25]);
        }
    }
    for (let i = 0; i < 5; i++) {
        const y = 2 + i * 3.23;
        s.box('#604b45', [6, 0.39, 6], [-38, y, 10]);
        for (const sign of [-1, 1])
            s.rod('#c37e4b', [-38 - 2.5 * sign, y, 12.4], [-38 + 2.5 * sign, y + 3.23, 12.4], 0.17);
    }
    return s.finish();
}
export function IceDistrict({ twin, occupied }: { twin: boolean; occupied: boolean }) {
    const grid = useMemo(ribs, []);
    return (
        <>
            <SetMesh build={trusses} shadows />
            {domes.map(([x, z, r], i) => (
                <group key={x} position={[x, 0.1, z]} scale={r}>
                    {i > 2 && (
                        <mesh>
                            <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                            <meshStandardMaterial transparent opacity={0.38} color="#abd6db" />
                        </mesh>
                    )}
                    <lineSegments>
                        <bufferGeometry>
                            <bufferAttribute attach="attributes-position" args={[grid, 3]} />
                        </bufferGeometry>
                        <lineBasicMaterial color="#394957" />
                    </lineSegments>
                    <mesh position-y={0.13} rotation-x={Math.PI / 2}>
                        <torusGeometry args={[0.993, 0.014, 5, 44]} />
                        <meshBasicMaterial color={occupied ? '#ff643c' : twin ? '#6cffff' : '#eec278'} />
                    </mesh>
                </group>
            ))}
            <Inscription
                lines={['H₂O']}
                at={[-38, 13.07, 12.83]}
                size={[6.64, 3.1]}
                paper="#244554"
                ink="#effeff"
                yaw={-0.2}
            />
        </>
    );
}
