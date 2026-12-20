import { Street, SetMesh, SetPieces, Inscription } from './Street';
function promenade() {
    const s = new SetPieces();
    const tile = ['#184569', '#19958e', '#e99538', '#f5d378'];
    for (const side of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
            const x = side * (21.9 + Math.sin(k * 2) * 2),
                z = 18 - 15 * k;
            s.cylinder('#d3ded5', 0.34, 0.73, 10, [x, 5, z]);
            s.cylinder('#166078', 0.91, 0.73, 2, [x, 1, z]);
            for (let i = 0; i < 12; i++) {
                const a = (i * Math.PI) / 6,
                    dx = Math.sin(a),
                    dz = Math.cos(a);
                s.rod('#d6d9cd', [x, 7.1, z], [x + 5 * dx, 10.4, z + 5 * dz], 0.136);
                s.box(tile[(i + k) % 4], [3.21, 0.23, 5.9], [x + 3.33 * dx, 10.14, z + 3.33 * dz], [-0.117, a, 0]);
                s.box('#1d4764', [2.75, 0.21, 2.21], [x + 4.62 * dx, 10.374, z + 4.62 * dz], [-0.117, a, 0]);
            }
            s.cylinder('#476771', 2, 0.58, 0.67, [x, 10, z]);
        }
        for (const z of [-35, -12, 9, 24]) {
            const x = side * 30;
            s.cylinder('#25797f', 1.72, 1.72, 6, [x, 3, z]);
            for (let i = 0; i < 6; i++) s.cylinder(i === 4 ? '#d89333' : '#e3dfc5', 1.86, 1.89, 0.26, [x, i + 1, z]);
            s.rod('#74a7aa', [x, 5, z], [x, 5, z - 12], 0.42);
        }
        for (let i = 0; i < 40; i++) {
            const x = side * (5 + i * 1.41);
            s.box(tile[i % 4], [1.07, 1.07, 0.23], [x, 21.65, -60.93], [0, 0, 0.785]);
            s.box('#1c4d5b', [0.5, 0.5, 0.16], [x, 21.65, -60.74], [0, 0, 0.785]);
        }
        for (let i = 0; i < 18; i++) {
            const x = side * (4.4 + (i % 2) * 0.84),
                z = 23 - i * 2.35;
            s.box(tile[i % 4], [1.27, 0.05, 1.27], [x, 0.102, z], [0, 0.785, 0]);
        }
    }
    for (const x of [-36, -24, -12, 0, 12, 24, 36]) {
        s.box('#297679', [0.48, 18.42, 0.19], [x, 10, -60.48]);
        for (let i = 0; i < 9; i++) s.box('#ffb537', [1.61, 0.14, 0.23], [x, 2 + i * 2, -60.27]);
    }
    return s.finish();
}
export function Lagoon() {
    return (
        <>
            <SetMesh build={promenade} shadows />
            <Inscription
                lines={['L A G O S']}
                at={[0, 21.62, -60.45]}
                size={[11, 3.8]}
                ink="#f1d8a3"
                paper="#145361"
            />
            <Street
                height={4.76}
                floor={0.1}
                dress="future"
                lanes={[
                    [-11, 33, Math.PI, 50, 10, 2.54],
                    [11, -24, 0, 57, 12, 2.16],
                    [-26, 26, Math.PI, 18, 6],
                    [24, -9, 0, 30, 8],
                    [-15, -17, 1.57, 10, 4],
                    [5, -17, 1.57, 11, 5],
                ]}
            />
        </>
    );
}
