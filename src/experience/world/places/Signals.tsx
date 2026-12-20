import { Street, SetMesh, SetPieces } from './Street';
function relay() {
    const s = new SetPieces();
    for (let i = 0; i < 7; i++) {
        const z = 4 - 10 * i;
        s.cylinder('#68543a', 0.087, 0.167, 6.21, [-10, 3.14, z]);
        s.box('#403c35', [2.46, 0.17, 0.13], [-10, 5.75, z]);
        for (const x of [-10.91, -9.09]) {
            s.cylinder('#d5c9b3', 0.083, 0.087, 0.23, [x, 5.93, z]);
            s.rod('#42382e', [x, 5.99, z], [x, 5.81, z - 5], 0.024);
            s.rod('#42382e', [x, 5.81, z - 5], [x, 5.99, z - 10], 0.024);
        }
    }
    for (let i = 0; i < 50; i++) {
        const x = (i % 2 ? 1 : -1) * (12 + (i % 7) * 2.7),
            z = 5 - i * 1.4;
        s.cylinder('#493528', 0.165, 0.32, 9, [x, 4.52, z]);
        s.orb(['#71602c', '#65572e', '#584b26', '#6d5229'][i % 4], [2.4, 4.7, 2.4], [x, 8 + (i % 4), z]);
    }
    s.box('#785439', [2.45, 0.14, 1.4], [-3.2, 1.47, 6.15]);
    for (const x of [-4.25, -2.14]) for (const z of [5.66, 6.64]) s.box('#4e3825', [0.11, 1.41, 0.11], [x, 0.73, z]);
    s.box('#352a21', [0.83, 0.703, 0.63], [-3.87, 1.88, 6.12]);
    s.box('#1d2123', [1.04, 0.155, 0.31], [-3.87, 2.31, 6.12]);
    for (const z of [6.24, 6.4]) s.box('#ece0c0', [0.78, 0.03, 0.61], [-2.65, 1.56, z], [0, 0.24, 0]);
    s.cylinder('#f9c481', 0.17, 0.23, 0.49, [-2.52, 1.83, 5.81]);
    return s.finish();
}
export function Signals() {
    return (
        <>
            <SetMesh build={relay} shadows />
            <Street height={2.46} dress="coat" floor={0.12} lanes={[[3.41, -18, 0, 18, 4, 1.33]]} />
            <pointLight color="#ffd18d" intensity={17} distance={6} position={[-2.63, 2.44, 6.1]} />
        </>
    );
}
