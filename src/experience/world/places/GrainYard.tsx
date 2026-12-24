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
    for (const x of [1.46, 2.1]) s.box('#272624', [0.035, 0.035, 45.6], [x, 7.03, 3.7]);
    for (const z of [-14, -8]) {
        crates(s, 9, 0.14, z, 5);
        // sacks of grain: a standing row and a few laid across it
        for (let i = 0; i < 12; i++) {
            const x = 8.3 + (i % 6) * 0.56, row = Math.floor(i / 6);
            s.orb(i % 3 ? '#b9a27a' : '#a99069', [0.27, 0.43, 0.22], [x, 0.5, z + 1.2 + row * 0.46], [0, i, 0.05 * Math.sin(i * 5)]);
            s.cylinder('#967948', 0.1, 0.045, 0.15, [x, 0.95, z + 1.2 + row * 0.46]);
        }
        for (let i = 0; i < 4; i++) s.orb('#b39b72', [0.44, 0.2, 0.27], [8.6 + i * 0.82, 1.02, z + 1.42], [0, 0.3 * i, 0.06]);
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
            <Drift at={[18.4, 4.2, -6.55]} width={3} color="#7c7062" strength={0.34} />
            <Drift at={[22, 14, -26]} width={5} color="#625b58" strength={0.38} />
            <Street
                height={1.43}
                floor={0.13}
                dress="coat"
                lanes={[
                    [4.8, 11, Math.PI, 28, empty ? 2 : 9, 1.35],
                    [-6, -18, 0, 20, 7, 1.29],
                    [14, 2, Math.PI, 21, empty ? 2 : 8],
                    [-7, -23, 1.57, 19, 12],
                ]}
            />
            <pointLight color="#ffae66" position={[6.6, 5.34, 7]} intensity={49} distance={15.8} />
        </>
    );
}
