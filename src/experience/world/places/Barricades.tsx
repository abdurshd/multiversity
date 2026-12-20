import { Street, SetMesh, SetPieces, Inscription } from './Street';
function square() {
    const s = new SetPieces();
    for (const x of [-5.7, 4.3]) {
        for (const z of [-10.26, -9.78]) {
            s.box('#464647', [0.24, 0.19, 2.24], [x, 0.72, z]);
            s.box('#534f47', [0.17, 2.67, 0.17], [x, 1.94, z]);
        }
        for (let i = 0; i < 5; i++)
            s.box(
                i % 2 ? '#a95b37' : '#7e492e',
                [3.4, 0.29, 0.45],
                [x, 1.02 + i * 0.273, -10.2],
                [0, 0, i % 2 ? 0.082 : -0.06],
            );
        for (let i = 0; i < 7; i++) {
            const a = x + ((i % 3) - 1) * 0.52,
                b = 1.07 + 0.24 * Math.floor(i / 3);
            s.box('#a39076', [0.492, 0.229, 0.494], [a, b, -9.45], [0, i * 0.68, 0]);
        }
        s.box('#ddca98', [2.73, 0.65, 0.081], [x, 2.56, -9.49], [0, 0, 0.026]);
        for (let i = 0; i < 6; i++)
            s.rod('#776141', [x + i * 0.19 - 0.62, 0.64, -9.29], [x + i * 0.13 - 0.53, 1.36, -9.25], 0.022);
        for (let i = 0; i < 6; i++)
            s.orb(i % 2 ? '#bc3f31' : '#e9c865', [0.097, 0.094, 0.1], [x + i * 0.13 - 0.53, 1.36, -9.25]);
    }
    for (let i = 0; i < 16; i++) {
        s.box(
            '#dacbb5',
            [0.423, 0.016, 0.321],
            [-7 + 0.41 * i, 0.041, -5.84 + Math.sin(i * 1.25) * 0.41],
            [0, i * 0.663, 0],
        );
    }
    for (const x of [-10, -6.7]) s.box('#36544b', [0.125, 0.611, 0.15], [x, 3.211, -7.25]);
    for (let i = 0; i < 4; i++) {
        s.box('#897a68', [8, 16, 8], [-29, 8, i * 8 - 16]);
        for (let j = 0; j < 20; j++)
            s.box(
                j % 3 ? '#3b4341' : '#c3ab84',
                [0.22, 1.35, 1.25],
                [-24.98, 2 + Math.floor(j / 4) * 2.83, i * 8 - 19 + (j % 4) * 2],
            );
    }
    return s.finish();
}
export function Barricades() {
    return (
        <>
            <SetMesh build={square} shadows />
            <Inscription
                lines={['МОСКВА   •   1991']}
                at={[-8.35, 3.27, -7.14]}
                size={[3.63, 0.546]}
                paper="#24433f"
                ink="#edd298"
            />
            {[-5.7, 4.3].map((x) => (
                <Inscription key={x} lines={['СВОБОДА']} at={[x, 2.56, -9.41]} size={[2.67, 0.596]} ink="#6d211a" />
            ))}
            <Street
                height={1.79}
                floor={0.043}
                dress="modern"
                lanes={[
                    [-10, -7.96, 1.57, 20, 7, 1.17],
                    [6, -6.7, 0, 7, 4],
                ]}
            />
        </>
    );
}
