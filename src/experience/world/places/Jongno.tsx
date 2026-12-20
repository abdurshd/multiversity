import { Street, SetMesh, SetPieces, Inscription } from './Street';
import { Flag } from '../civilwar';
function avenue() {
    const s = new SetPieces();
    for (const side of [-1, 1]) {
        for (const z of [-18, -8, 2, 12, 22]) {
            const x = side * 16.5;
            s.cylinder('#584334', 0.11, 0.162, 8.25, [x, 4.15, z]);
            s.box('#443b34', [2.7, 0.143, 0.151], [x, 7.74, z]);
            for (const dx of [-1, 1]) {
                s.cylinder('#d5c6a9', 0.086, 0.096, 0.21, [x + dx, 7.9, z]);
                s.box('#564b42', [0.038, 0.033, 10], [x + dx, 7.96, z + 5]);
            }
        }
        for (let i = 0; i < 6; i++) {
            const x = side * (21 + i * 9);
            s.box('#cbbb9d', [8.9, 5.63, 6], [x, 2.85, -16]);
            for (const dz of [-1, 1])
                s.box('#393e43', [9.4, 0.51, 4.46], [x, 6.56, -16 + dz * 1.98], [dz * 0.34, 0, 0]);
            for (let j = 0; j < 7; j++) {
                s.box('#613325', [0.174, 4.96, 0.29], [x + j * 1.33 - 4, 2.55, -12.9]);
                s.box('#765842', [1.1, 2.13, 0.14], [x + j * 1.33 - 4, 2.46, -12.8]);
            }
        }
    }
    for (const [length, y, z] of [
        [15, 11, -22.86],
        [10, 15.77, -24.29],
    ]) {
        for (let i = -length; i <= length; i++) {
            s.box('#287766', [0.76, 0.49, 1.56], [30 + i * 0.92, y, z]);
            s.box('#a94730', [0.6, 0.33, 1.36], [30 + i * 0.92, y - 0.34, z]);
            s.cylinder('#c69c55', 0.191, 0.11, 0.24, [30 + i * 0.92, y - 0.592, z + 0.36]);
            s.orb(i % 2 ? '#ddc081' : '#91b782', [0.134, 0.134, 0.055], [30 + i * 0.92, y, z + 0.798]);
        }
    }
    return s.finish();
}
export function Jongno({ celebrate }: { celebrate: boolean }) {
    return (
        <>
            <SetMesh build={avenue} shadows />
            <Inscription
                lines={['光化門']}
                at={[30, 14.61, -24.55]}
                size={[4.38, 1.54]}
                paper="#292b29"
                ink="#edd298"
            />
            {!celebrate && (
                <Street
                    height={3.86}
                    floor={0.157}
                    dress="hanbok"
                    lanes={[
                        [-9, -23, 0, 18, 5, 1.5],
                        [10, -12, 0, 28, 8, 1.9],
                        [8, 1, Math.PI, 21, 6],
                    ]}
                />
            )}
            {celebrate && (
                <>
                    <Street
                        height={3.86}
                        floor={0.157}
                        dress="hanbok"
                        lanes={[
                            [-4.5, -35, 0, 58, 14, 2.3],
                            [5, -42, 0, 63, 16, 2.16],
                            [-8, -37, 0, 38, 12],
                            [10, -5, Math.PI, 33, 12],
                            [-12, -28, 1.57, 37, 11, 2],
                            [-9, -39, 1.57, 55, 18],
                        ]}
                    />
                    {[-1, 1].flatMap((side) =>
                        [-21, -8, 13].map((z) => (
                            <Flag
                                key={side + ',' + z}
                                position={[side * 9.5, 0.15, z]}
                                kind="korea"
                                height={6.41}
                                size={0.79}
                            />
                        )),
                    )}
                </>
            )}
        </>
    );
}
