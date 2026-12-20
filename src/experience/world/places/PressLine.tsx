import { SetMesh, SetPieces, Street } from './Street';
function cameras() {
    const s = new SetPieces();
    s.box('#6d4937', [31, 0.27, 0.39], [0, 6.45, -13.76]);
    for (let x = -15; x <= 15; x += 3) s.box('#795237', [0.19, 6.3, 0.28], [x, 3.18, -13.79]);
    for (let x = -15; x <= 15; x += 0.54) s.box('#604539', [0.15, 0.22, 1.4], [x, 7.12, -13]);
    for (const side of [-1, 1]) {
        s.box('#72523a', [0.21, 5.3, 0.16], [side * 2.35, 3.05, -13.61]);
        s.box('#97765b', [2.15, 4.62, 0.12], [side * 1.12, 3.03, -13.72]);
        for (let i = 0; i < 6; i++) s.box('#664736', [0.041, 4.53, 0.1], [side * (0.21 + i * 0.35), 3.05, -13.62]);
        s.orb('#ccab6d', [0.11, 0.16, 0.13], [side * 0.31, 2.7, -13.5]);
        for (let i = 0; i < 4; i++) {
            const x = side * (4 + i * 3);
            s.cylinder('#5c4634', 0.057, 0.074, 1.93, [x, 0.97, -4]);
            if (i > 0) {
                s.rod('#a78352', [x, 1.81, -4], [x - side * 1.5, 1.56, -4], 0.045);
                s.rod('#a78352', [x - side * 1.5, 1.56, -4], [x - side * 3, 1.81, -4], 0.045);
            }
        }
        for (const x of [side * 6, side * 11]) {
            for (let j = 0; j < 3; j++)
                s.rod(
                    '#574032',
                    [x, 3.55, -2.5],
                    [x + 1.23 * Math.sin(j * 2.094), 0.01, -2.5 + 1.23 * Math.cos(j * 2.094)],
                    0.087,
                );
            s.box('#2b302f', [1.24, 0.92, 1.56], [x, 3.81, -2.5]);
            s.rod('#383634', [x, 3.81, -3.3], [x, 3.81, -3.88], 0.31);
            for (const dz of [-0.4, 0.4])
                s.rod('#484e49', [x - 0.34, 4.57, -2.5 + dz], [x + 0.34, 4.57, -2.5 + dz], 0.39);
        }
    }
    return s.finish();
}
export function PressLine() {
    return (
        <>
            <SetMesh build={cameras} shadows />
            <Street
                height={4.25}
                floor={0.01}
                dress="coat"
                lanes={[
                    [13, -0.32, -1.57, 9, 4],
                    [-4, -0.54, -1.57, 9, 4],
                ]}
            />
            <Street
                height={4.36}
                floor={0.01}
                dress="crew"
                lanes={[
                    [4, -10.65, 1.57, 9, 4],
                    [-12, -11.2, 1.57, 8, 3],
                    [-13, -7.2, 1.57, 26, 3, 1.9],
                ]}
            />
        </>
    );
}
