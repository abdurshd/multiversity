import { Street, SetMesh, SetPieces, Inscription } from './Street';
function palace() {
    const s = new SetPieces();
    for (let i = 0; i < 22; i++) {
        const x = -71 + i * 6;
        for (const dx of [-2.4, 2.4]) {
            s.box('#c3ad84', [0.28, 19.5, 1.3], [x + dx, 9.76, -24]);
            s.cylinder('#d5b986', 0, 0.46, 3.8, [x + dx, 20.56, -24], 5);
        }
        for (const y of [5.1, 10.03, 14.68, 17.41]) {
            s.box('#ebd1a5', [6, 0.12, 0.87], [x, y, -23.67]);
            for (let j = 0; j < 4; j++) s.box('#917449', [0.44, 0.37, 0.45], [x - 2.24 + j * 1.49, y - 0.23, -23.53]);
        }
        s.box('#564f47', [2.45, 1.68, 1.26], [x, 21, -27]);
        s.box('#d0b38b', [2.88, 0.28, 1.64], [x, 21.94, -27]);
    }
    for (const x of [62, 70])
        for (const z of [-28, -36]) {
            s.box('#a08659', [0.76, 16, 0.76], [x, 53, z]);
            s.cylinder('#b19356', 0.06, 0.836, 5, [x, 63, z]);
        }
    for (let x = -53; x <= 84; x += 12) {
        s.cylinder('#232831', 0.127, 0.211, 7.8, [x, 3.93, -13]);
        s.cylinder('#363434', 0.308, 0.45, 1.48, [x, 0.79, -13]);
        s.orb('#f9e3b2', [0.541, 0.69, 0.541], [x, 8.35, -13]);
        s.cylinder('#242731', 0, 0.592, 0.519, [x, 9, -13]);
    }
    for (const x of [-43, 32]) {
        s.box('#a72120', [2.36, 5.17, 2.13], [x, 2.61, 12]);
        for (let i = 0; i < 6; i++)
            for (let j = -1; j < 2; j++)
                s.box('#4c4340', [0.527, 0.565, 0.12], [x + j * 0.633, 0.78 + i * 0.682, 13.07]);
        s.orb('#9d1c17', [1.61, 0.511, 1.52], [x, 5.16, 12]);
    }
    return s.finish();
}
export function Whitehall({ day }: { day: boolean }) {
    return (
        <>
            <SetMesh build={palace} shadows />
            {[-43, 32].map((x) => (
                <Inscription key={x} lines={['TELEPHONE']} size={[2, 0.45]} at={[x, 4.76, 13.104]} />
            ))}
            {day && (
                <Street
                    height={4.9}
                    floor={0.106}
                    dress="coat"
                    lanes={[
                        [48, -17, -1.571, 73, 15, 2.71],
                        [28, 14, 1.57, 48, 13],
                        [-44, 14, 1.57, 44, 12, 2.35],
                        [-39, -13, 1.57, 25, 11],
                    ]}
                />
            )}
        </>
    );
}
