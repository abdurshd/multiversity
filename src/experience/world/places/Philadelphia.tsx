import { crates } from './crates';
import { Street, Inscription, SetMesh, SetPieces, Drift } from './Street';
function yard() {
    const s = new SetPieces();
    for (const x of [-9, 9]) {
        const z = x < 0 ? 6 : 15;
        for (const a of [-4, 4])
            for (const b of [-1.8, 1.8]) {
                s.box('#543829', [0.18, 7.2, 0.18], [x + a, 3.6, z + b]);
                s.box('#604633', [0.32, 2.4, 0.32], [x + a, 1.2, z + b]);
            }
        for (let i = 0; i < 11; i++) {
            const c = i % 2 ? '#eed39b' : x < 0 ? '#874131' : '#32555b';
            s.box(c, [0.84, 0.12, 5], [x - 4.2 + i * 0.84, 6.94, z], [0.19, 0, 0]);
            s.box(c, [0.84, 0.72, 0.12], [x - 4.2 + i * 0.84, 6.18, z + 2.42]);
        }
        s.box('#895335', [8.9, 0.26, 3.9], [x, 2.46, z]);
        for (let i = -3; i <= 3; i++) {
            s.box('#e9cfa0', [0.97, 0.2 + 0.06 * i, 1.45], [x + i, 2.7, z + 0.61]);
            for (let l = 0; l < 7; l++)
                s.box('#66503a', [0.7, 0.014, 0.051], [x + i, 2.805 + 0.03 * i, z + 0.2 + l * 0.13]);
        }
        crates(s, x - 2, 0.07, z, 3);
        for (let i = 0; i < 9; i++) {
            const dx = (i - 4) * 2;
            s.box('#675039', [0.23, 2.62, 0.23], [x * 1.88 + dx, 1.31, 24]);
        }
        for (const y of [0.7, 2]) s.box('#815a3d', [16, 0.21, 0.25], [x * 1.88, y, 24]);
    }
    for (const x of [-4.95, 4.95])
        for (let i = 0; i < 28; i++) s.box('#c8aa82', [0.36, 0.16, 1.94], [x, 0.102, 33 - i * 2]);
    return s.finish();
}
export function PrintYard({ visiting }: { visiting: boolean }) {
    return (
        <>
            <SetMesh build={yard} shadows />
            <Inscription lines={['PHILADELPHIA', 'GAZETTE']} at={[-9, 4.79, 7.99]} size={[5.2, 1.96]} />
            <Street
                height={4.45}
                floor={0.075}
                dress="colonial"
                lanes={[
                    [1.89, -14, 0, visiting ? 27 : 48, visiting ? 4 : 7, 2.93],
                    [-2, visiting ? 13 : 34, Math.PI, visiting ? 26 : 47, visiting ? 4 : 7, 3.2],
                    [-27, 29, 1.571, 51, visiting ? 0 : 10, 3.3],
                    [6, 12.4, 1.57, 6, 3],
                    [6, 18.3, 1.57, 7, 3],
                    [-13, 9.3, 1.57, 8, 4],
                    [-14, -8, 0, 9, 4],
                    [12, -9, 0, 15, 5],
                ]}
            />
            <Drift at={[-34, 21, -24]} width={4.5} />
            <Drift at={[36, 18, -23]} width={5} />
        </>
    );
}
