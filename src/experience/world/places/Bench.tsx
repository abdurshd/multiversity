import { SetPieces, SetMesh } from './Street';
function panels() {
    const s = new SetPieces(),
        oak = '#79492e',
        nut = '#55382a',
        edge = '#a97546',
        brass = '#cd9b55';
    for (let x = -14; x <= 14; x += 2) {
        s.box(oak, [1.84, 4.9, 0.12], [x, 3.2, -9.69]);
        s.box(nut, [1.49, 4.4, 0.15], [x, 3.2, -9.61]);
        s.box('#6b412d', [1.34, 4.22, 0.15], [x, 3.2, -9.56]);
    }
    for (const y of [0.5, 5.82]) s.box(edge, [30, 0.12, 0.17], [0, y, -9.66]);
    for (const x of [-16, -5.33, 5.33, 16]) {
        for (const dx of [-2.4, 0, 2.4]) s.box(nut, [0.15, 9.3, 0.14], [x + dx, 15, -15.58]);
        for (let i = 0; i < 5; i++) s.box(nut, [5, 0.15, 0.18], [x, 10.5 + i * 2.25, -15.56]);
        s.box(edge, [5.6, 0.34, 0.82], [x, 10.3, -15.52]);
    }
    for (let x = -21; x <= 21; x += 10.5) {
        s.box(oak, [1.8, 22, 0.58], [x, 11, -15.4]);
        for (const dx of [-0.61, 0.61]) s.box(edge, [0.1, 21, 0.14], [x + dx, 10.5, -15.04]);
        for (const y of [10, 20, 20.7]) s.box(nut, [2.32, 0.42, 0.8], [x, y, -15.24]);
    }
    s.box(nut, [49, 8.6, 0.45], [0, 4.3, -15.61]);
    s.box(edge, [49, 0.22, 0.62], [0, 8.65, -15.52]);
    for (const x of [-8, -4, 0, 4, 8]) {
        s.box(oak, [2.66, 4.96, 0.5], [x, 6.9, -13.75]);
        s.box('#702d28', [2.2, 4.65, 0.3], [x, 6.9, -13.44]);
        for (let i = 0; i < 4; i++)
            s.box(i % 2 ? '#ded2ad' : '#675640', [1.72, 0.083, 1.12], [x, 6.51 + i * 0.085, -10], [0, 0.06 * i, 0]);
    }
    for (const x of [-11, 11]) {
        s.cylinder(brass, 0.37, 0.53, 0.2, [x, 6.58, -10]);
        s.cylinder(brass, 0.065, 0.09, 1.08, [x, 7.19, -10]);
        s.orb('#346051', [1, 0.4, 0.51], [x, 7.85, -10]);
        s.orb('#fff3bc', [0.76, 0.18, 0.39], [x, 7.65, -10]);
    }
    return s.finish();
}
export function Bench() {
    return (
        <>
            <SetMesh build={panels} shadows />
            {[-11, 11].map((x) => (
                <pointLight key={x} position={[x, 7.29, -9.44]} color="#ffca72" distance={10} intensity={13} />
            ))}
        </>
    );
}
