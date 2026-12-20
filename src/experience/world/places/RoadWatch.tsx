import { SetPieces, SetMesh, Street, Inscription } from './Street';
function watch() {
    const s = new SetPieces();
    for (const x of [-3.1, -0.8, 1.3, 3.2]) {
        s.box('#473120', [0.27, 3.03, 0.22], [x, 1.5, -18]);
        s.rod('#776149', [x, 0.08, -16.23], [x, 2.4, -18], 0.099);
    }
    for (const y of [0.7, 1.87]) s.box('#97583c', [7.3, 0.27, 0.25], [0, y, -18]);
    for (const x of [-3.1, 3.1]) s.orb('#ffd490', [0.19, 0.33, 0.2], [x, 3.27, -18]);
    for (const x of [-1, 1]) {
        s.box('#4c3122', [0.207, 5.3, 0.207], [x * 4.48, 2.65, -8]);
        for (const y of [2.4, 3.8, 4.87]) s.cylinder('#d7a464', 0.15, 0.15, 0.13, [x * 4.48, y, -8]);
    }
    return s.finish();
}
function baggage() {
    const s = new SetPieces();
    for (const z of [-1.4, 0.15]) {
        s.box('#6d3926', [1.91, 0.73, 1.21], [0, 4.52, z]);
        s.box('#ba8849', [1.964, 0.066, 1.24], [0, 4.72, z]);
        for (const x of [-0.61, 0.61]) s.box('#392620', [0.125, 0.78, 1.285], [x, 4.54, z]);
    }
    for (const x of [-1.17, -0.28, 0.28, 1.17]) {
        s.rod('#3b2822', [x, 1.34, 1.44], [x, 1.74, 4.95], 0.039);
        s.rod('#dec293', [x, 1.74, 4.94], [x, 2.59, 4.75], 0.039);
    }
    for (const x of [-1.59, 1.59])
        for (const z of [-1.5, -0.4, 0.68]) s.box('#784526', [0.11, 0.94, 0.13], [x, 3.18, z]);
    return s.finish();
}
export function RoadWatch() {
    return (
        <>
            <SetMesh build={watch} shadows />
            <group position={[1.4, 0.08, -1.8]} rotation-y={-0.96}>
                <SetMesh build={baggage} shadows />
            </group>
            <Inscription lines={['VARENNES']} at={[4.48, 5.23, -7.86]} size={[3.1, 0.79]} />
            <Street dress="worker" height={2.25} floor={0.08} lanes={[[-2.81, -14, 1.57, 5.66, 5]]} />
            <pointLight color="#ff9f4f" intensity={62} distance={13} position={[1, 4, -14]} />
        </>
    );
}
