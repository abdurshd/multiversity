import { Street, SetMesh, SetPieces, Inscription } from './Street';
function arcade() {
    const s = new SetPieces();
    for (const side of [-1, 1])
        for (let n = 0; n < 4; n++) {
            const x = side * (30 + 16 * n),
                h = 19 + ((n * 4) % 9),
                z = -73 - (n % 2) * 9;
            s.box(['#b59981', '#c7b59d', '#9c9078', '#d1b281'][n], [16, h, 15], [x, h / 2, z]);
            s.box('#786153', [16.6, 2.4, 16], [x, h + 0.74, z]);
            s.box('#635143', [14.6, 1.4, 13], [x, h + 2.6, z]);
            for (let y = 3; y < h - 1; y += 5) {
                s.box('#e2c7a6', [16.2, 0.35, 0.76], [x, y - 1.6, z + 7.5]);
                for (let i = 0; i < 4; i++) {
                    const a = x - 6 + i * 4;
                    s.box('#564c49', [2.33, 3, 0.32], [a, y, z + 7.56]);
                    s.box('#ceb398', [0.13, 3, 0.12], [a, y, z + 7.79]);
                    s.box('#ceb398', [2.33, 0.16, 0.12], [a, y + 0.5, z + 7.79]);
                }
            }
        }
    for (const x of [-19, -6.6, 6.6, 19]) {
        for (const y of [2.4, 3.8, 15.8, 16.3, 17.4, 23.1, 25.9]) s.box('#b99f7c', [4.08, 0.44, 4.87], [x, y, -46]);
        for (const dx of [-1.17, 1.17]) s.cylinder('#d7bc96', 0.235, 0.32, 13, [x + dx, 9.52, -43.96]);
    }
    for (const x of [-12.8, 0, 12.8]) {
        for (let i = 0; i < 21; i++) {
            const a = (i * Math.PI) / 20;
            s.box(
                i % 2 ? '#b59872' : '#d0b38b',
                [0.856, 0.83, 0.5],
                [x + 5.1 * Math.cos(a), 17.26 + 5.1 * Math.sin(a), -43.76],
                [0, 0, a],
            );
        }
        s.box('#746251', [8.2, 10.8, 0.56], [x, 10.8, -54.4]);
        for (let k = 0; k < 8; k++) s.box('#a9906d', [5.3 - (k % 2), 0.19, 0.09], [x, 13 - k * 0.68, -54.09]);
    }
    for (const z of [-58, -22]) {
        for (const y of [6, 14, 24, 33, 39, 48]) {
            s.box('#ffe2a1', [10.2, 0.73, 10.3], [50, y, z]);
            s.box('#b68138', [10.36, 0.19, 10.37], [50, y + 0.54, z]);
        }
        for (const y of [10, 19, 29, 36, 43]) {
            s.box('#433934', [0.24, 4.68, 2.7], [44.92, y, z]);
            s.box('#433934', [2.7, 4.68, 0.24], [50, y, z + 5.09]);
            for (let i = 0; i < 6; i++) s.box('#766448', [0.4, 0.15, 2.9], [44.76, y + i * 0.7 - 1.7, z]);
        }
        for (const dx of [-4, 4])
            for (const dz of [-4, 4]) s.cylinder('#f4c578', 1.22, 1.4, 49, [50 + dx, 24.5, z + dz]);
    }
    for (const x of [-28, 28])
        for (const z of [-24, 1, 25]) {
            s.box('#574436', [6, 0.39, 3.1], [x, 2.65, z]);
            for (const dx of [-2.64, 2.64]) s.box('#553926', [0.24, 6.88, 0.24], [x + dx, 3.49, z]);
            for (let i = 0; i < 11; i++)
                s.box(i % 2 ? '#e1c48b' : '#773932', [0.62, 0.16, 4.22], [x - 3.1 + i * 0.62, 6.91, z], [0.19, 0, 0]);
            for (let i = 0; i < 6; i++) s.box('#ded29d', [0.91, 0.236, 1.6], [x - 2.51 + i, 2.973, z]);
        }
    return s.finish();
}
export function Odeon({ open }: { open: boolean }) {
    return (
        <>
            <SetMesh build={arcade} shadows />
            <Inscription lines={['ZEITUNGEN']} size={[5.2, 1.16]} at={[-28, 5.86, 3]} paper="#53271c" ink="#edd298" />
            {open && (
                <Street
                    height={4.92}
                    floor={0.12}
                    dress="coat"
                    lanes={[
                        [-15, 33, Math.PI, 51, 13, 2.4],
                        [16, -26, 0, 56, 12, 2.67],
                        [-23, -23, 0, 45, 17],
                        [21, 25, Math.PI, 43, 16],
                    ]}
                />
            )}
        </>
    );
}
