import { SetMesh, SetPieces, Street, Inscription } from './Street';
function dock() {
    const s = new SetPieces();
    for (const x of [-16, 16]) {
        for (const sign of [-1, 1]) {
            s.box('#415364', [0.3, 9, 0.36], [x + sign * 3.4, 4.55, -2.36]);
            s.box('#efb343', [0.51, 2.4, 0.52], [x + sign * 3.4, 1.24, -2.36]);
        }
        s.box('#273d51', [7.28, 2.4, 0.42], [x, 9.43, -2.36]);
        for (let i = 0; i < 5; i++) s.box('#917554', [6, 0.39, 0.69], [x, 0.38, 0.26 + i * 0.94]);
        for (let i = 0; i < 7; i++) s.box('#e2bd82', [0.68, 0.22, 4.44], [x - 2.7 + i * 0.9, 0.67, 2.12]);
    }
    for (let x = -15; x <= 15; x += 2.5) s.box('#e4ae40', [0.12, 1.48, 0.14], [x, 6.03, -8.19]);
    return s.finish();
}
function freight() {
    const s = new SetPieces();
    for (let row = 0; row < 3; row++)
        for (const dx of [-1.46, 1.46])
            for (const z of [1, 3.06]) {
                const y = 1.77 + row * 2.02;
                s.box('#b7c8ce', [2.8, 1.91, 2], [dx, y, z]);
                s.box('#e5eeec', [2.84, 0.34, 2.01], [dx, y + 0.8, z]);
                for (const sign of [-1, 1]) s.box('#276783', [0.17, 1.99, 2.06], [dx + sign * 0.94, y, z]);
                s.box('#ffefda', [1.48, 1.06, 0.04], [dx, y, z + 1.01]);
                for (let i = 0; i < 11; i++)
                    s.box('#35475b', [i % 3 ? 0.04 : 0.092, 0.47, 0.03], [dx - 0.56 + i * 0.11, y - 0.09, z + 1.05]);
            }
    return s.finish();
}
export function FreightBays({ shipped, shared }: { shipped: boolean; shared: boolean }) {
    return (
        <>
            <SetMesh build={dock} shadows />
            {[-16, 16].map((x) => (
                <group position-x={x} key={x}>
                    {(!shipped || (!shared && x < 0)) && <SetMesh build={freight} shadows />}
                    <Inscription
                        lines={[x < 0 ? 'B' : 'A']}
                        at={[-2.2, 9.41, -2.1]}
                        size={[1.8, 1.86]}
                        paper="#305275"
                        ink="#effffe"
                    />
                    {[0, 1, 2].map((n) => (
                        <mesh key={n} position={[-0.2 + n, 9.42, -2.08]}>
                            <sphereGeometry args={[0.27, 8, 6]} />
                            <meshBasicMaterial color={shipped && (x > 0 || shared) ? '#63efc4' : '#ffb431'} />
                        </mesh>
                    ))}
                </group>
            ))}
            <Street
                dress="medic"
                height={6.2}
                floor={0.2}
                lanes={[
                    [-15, -4.75, 1.57, 7, 1],
                    [4, -4.5, 1.57, 11, 2, 1.5],
                ]}
            />
        </>
    );
}
