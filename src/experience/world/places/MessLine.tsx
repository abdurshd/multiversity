import { Street, Drift, SetMesh, SetPieces } from './Street';
function provisions() {
    const s = new SetPieces();
    for (const x of [-3.84, -1.16]) s.rod('#493121', [x, 0.08, 12], [x, 2.52, 12], 0.108);
    s.rod('#38291f', [-4, 2.42, 12], [-1, 2.42, 12], 0.13);
    s.rod('#2b2723', [-2.5, 2.42, 12], [-2.5, 1.73, 12], 0.045);
    s.orb('#342d2a', [0.68, 0.56, 0.67], [-2.5, 1.21, 12]);
    s.cylinder('#80614a', 0.58, 0.65, 0.085, [-2.5, 1.54, 12]);
    for (const x of [-12, 11, 18]) {
        for (let i = 0; i < 15; i++) {
            const a = x + (i % 5) * 0.59,
                b = 0.35 + Math.floor(i / 5) * 0.51;
            s.rod('#593c27', [a, b, 6], [a, b, 8], 0.31);
            s.rod('#ae7f53', [a, b, 8], [a, b, 8.05], 0.235);
        }
        s.box('#dfeced', [3, 0.137, 2.06], [x + 1.18, 1.686, 7]);
    }
    for (let i = 0; i < 29; i++)
        for (const x of [3, -6]) s.orb('#8f9698', [0.126, 0.04, 0.32], [x + 0.34 * (i % 2), 0.052, i * 0.82 - 2]);
    return s.finish();
}
export function MessLine() {
    return (
        <>
            <SetMesh build={provisions} shadows />
            <Street
                height={3.86}
                floor={0.075}
                dress="colonial"
                lanes={[
                    [-19, 12, 1.57, 13, 6],
                    [-21, 7, 1.57, 8, 4, 1.2],
                    [9, 9, 1.57, 16, 7, 1.35],
                    [-2, -16, 0, 20, 7, 1.14],
                ]}
            />
            <Drift at={[-2.5, 1.65, 12]} width={1.2} strength={0.3} />
        </>
    );
}
