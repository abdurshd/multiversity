import { Street, SetMesh, SetPieces, Inscription } from './Street';
function pavement() {
    const s = new SetPieces();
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
            <SetMesh build={pavement} shadows />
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
