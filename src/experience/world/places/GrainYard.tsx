import { crates } from './crates';
import { Street, SetMesh, SetPieces, Drift, Inscription } from './Street';
function freight() {
    const s = new SetPieces();
    for (const x of [-3.6, 6.6])
        for (const z of [-19, -6, 7]) {
            s.cylinder('#363b39', 0.114, 0.159, 7.2, [x, 3.7, z]);
            s.rod('#494a48', [x, 5.55, z], [1.45, 7, z], 0.05);
            s.rod('#464646', [x, 7, z], [1.45, 7, z], 0.058);
            s.cylinder('#413934', 0.145, 0.481, 0.23, [x, 5.96, z]);
            s.orb('#f1c778', [0.195, 0.217, 0.195], [x, 5.83, z]);
        }
    for (const x of [1.46, 2.1]) s.box('#272624', [0.035, 0.035, 61], [x, 7.03, -4]);
    for (const z of [-14, -8]) {
        crates(s, 9, 0.14, z, 5);
        for (let i = 0; i < 7; i++) {
            const x = 8.5 + (i % 4) * 0.76,
                y = 0.62 + Math.floor(i / 4) * 1.03;
            s.orb('#c6ad7d', [0.483, 0.552, 0.491], [x, y, z + 1.33]);
            s.cylinder('#967948', 0.158, 0.085, 0.187, [x, y + 0.536, z + 1.33]);
        }
    }
    for (const x of [-10.2, 21.1])
        for (let i = 0; i < 5; i++) {
            s.box('#514940', [1.18, 0.21, 2.31], [x, 3.75, 3 - i * 5], [0, 0, x < 0 ? 0.21 : -0.21]);
        }
    return s.finish();
}
export function GrainYard({ empty }: { empty: boolean }) {
    return (
        <>
            <SetMesh build={freight} shadows />
            <Inscription
                lines={['ТОВАРНАЯ', 'СТАНЦIЯ']}
                at={[9.8, 1.53, -7.24]}
                size={[2.98, 1.46]}
                paper="#782c25"
                ink="#edd298"
            />
            <Drift at={[18.4, 3.6, -7.42]} width={3} color="#7c7062" strength={0.34} />
            <Drift at={[22, 14, -26]} width={5} color="#625b58" strength={0.38} />
            <Street
                height={2.23}
                floor={0.13}
                dress="coat"
                lanes={[
                    [4.8, 11, Math.PI, 28, empty ? 2 : 9, 1.35],
                    [-6, -18, 0, 20, 7, 1.29],
                    [14, 2, Math.PI, 21, empty ? 2 : 8],
                    [-7, -23, 1.57, 19, 12],
                ]}
            />
            <pointLight color="#ffae66" position={[6.6, 5.34, 7]} intensity={16} distance={9} />
        </>
    );
}
