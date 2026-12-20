import { Street, Inscription, SetMesh, SetPieces, Drift } from './Street';
function shop() {
    const s = new SetPieces();
    for (const z of [-8, 1, 10, 19]) {
        s.box('#352923', [1, 4, 8.85], [-20.8, 2, z]);
        for (let i = 0; i < 8; i++) {
            s.box('#275255', [0.2, 3.8, 0.14], [-20.22, 1.96, z - 4 + i * 1.14]);
            s.box(i % 3 ? '#875e33' : '#bf8146', [0.1, 1.8, 0.91], [-20.28, 1.91, z - 3.49 + i * 1.14]);
            s.box('#183332', [0.3, 0.16, 8.98], [-20.02, i * 0.57, z]);
        }
        for (const y of [4.1, 7.63]) {
            s.box('#78604b', [1.9, 0.26, 9], [-20, y, z]);
            for (let i = 0; i < 22; i++)
                s.rod('#332c2a', [-19.15, y, z - 4.3 + i * 0.41], [-19.15, y + 1, z - 4.3 + i * 0.41], 0.035);
            s.box('#423939', [0.1, 0.09, 9], [-19.15, y + 1, z]);
        }
        s.box('#213e3c', [0.72, 0.87, 8.88], [-19.85, 3.45, z]);
    }
    return s.finish();
}
function stall() {
    const s = new SetPieces(),
        gold = '#b89051';
    for (let i = 0; i < 7; i++) {
        const z = 4 + i * 0.52;
        s.orb(i % 2 ? '#b18c60' : '#d7bc86', [0.43, 0.6, 0.44], [-15.46, 0.63, z]);
        s.cylinder('#806044', 0.19, 0.13, 0.23, [-15.46, 1.19, z]);
    }
    for (let i = 0; i < 12; i++) {
        s.box(i % 2 ? '#f2dfb6' : '#9e4031', [0.488, 0.4, 0.064], [-14.67 + i * 0.486, 3.35, 6.32]);
    }
    s.rod(gold, [-10, 1.32, 5], [-10, 2.4, 5], 0.043);
    s.rod(gold, [-10.56, 2.45, 5], [-9.44, 2.31, 5], 0.035);
    for (const x of [-10.48, -9.52]) {
        for (const z of [4.82, 5.18]) s.rod('#59462d', [x, 2.36, 5], [x, 1.92, z], 0.017);
        s.cylinder(gold, 0.248, 0.096, 0.082, [x, 1.89, 5]);
    }
    s.box('#60432f', [3.7, 0.95, 0.16], [-12.4, 2.96, 6.18]);
    return s.finish();
}
export function RueDuPain({ market }: { market: boolean }) {
    return (
        <>
            <SetMesh build={shop} shadows />
            <Inscription
                lines={['BOULANGERIE']}
                at={[-19.45, 3.45, 10]}
                yaw={Math.PI / 2}
                size={[7, 0.84]}
                ink="#efc283"
                paper="#25403c"
            />
            <Drift at={[-18.6, 2.4, 7]} width={2.2} />
            {market && (
                <>
                    <SetMesh build={stall} shadows />
                    <Inscription
                        lines={['PAIN']}
                        at={[-12.4, 2.94, 6.28]}
                        size={[3.55, 0.86]}
                        paper="#53271c"
                        ink="#edd298"
                    />
                    <Street
                        dress="worker"
                        height={2.5}
                        floor={0.08}
                        lanes={[
                            [-7.6, 16, Math.PI, 18, 5, 1.42],
                            [-17, -8, 0, 23, 6, 1.65],
                            [-10, 8, Math.PI, 5, 2],
                        ]}
                    />
                    <pointLight color="#ffad58" position={[-12, 2.84, 5.68]} intensity={6.6} distance={6} />
                </>
            )}
        </>
    );
}
