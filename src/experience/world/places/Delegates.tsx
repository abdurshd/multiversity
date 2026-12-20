import { Street, SetMesh, SetPieces } from './Street';
function minutes() {
    const s = new SetPieces();
    for (const x of [-2.54, -0.58, 1.52]) {
        s.box('#6b3028', [0.74, 0.073, 0.486], [x, 1.123, -4.04]);
        for (const z of [-4.16, -3.93]) s.box('#cbbb87', [0.77, 0.018, 0.067], [x, 1.164, z]);
        s.box('#e2cea0', [0.47, 0.31, 0.05], [x, 1.23, -4.72], [-0.28, 0, 0]);
        for (let i = 0; i < 3; i++)
            s.box('#5a4033', [0.38, 0.021, 0.022], [x, 1.29 - 0.056 * i, -4.699 + i * 0.016], [-0.28, 0, 0]);
        s.cylinder('#243041', 0.077, 0.091, 0.149, [x + 0.52, 1.139, -4.11]);
        s.rod('#774223', [x + 0.52, 1.206, -4.11], [x + 0.67, 1.533, -4.18], 0.016);
    }
    for (const x of [-3.24, 2.88]) {
        s.box('#543524', [1.1, 1.63, 0.69], [x, 0.854, -10]);
        for (let i = 0; i < 12; i++) {
            const y = 1.77 + i * 0.095;
            s.box(i % 4 ? '#d4c194' : '#67281c', [1.07, 0.091, 0.742], [x, y, -10], [0, 0.03 * (i % 4), 0]);
        }
    }
    return s.finish();
}
export function Delegates() {
    return (
        <>
            <SetMesh build={minutes} shadows />
            <Street
                height={1.85}
                dress="coat"
                floor={0.028}
                lanes={[
                    [-6.3, -8.22, 1.57, 6.21, 6],
                    [-6.83, -7.2, 0, 6.18, 7],
                ]}
            />
        </>
    );
}
