import { SetMesh, SetPieces, Drift, Street } from './Street';
import { Fire } from '../parts';
function post() {
    const s = new SetPieces();
    for (const x of [-7.54, 6.7]) {
        for (const z of [-8, 9]) {
            s.cylinder('#4e4540', 0.62, 0.39, 1.08, [x, 0.89, z]);
            for (let i = 0; i < 11; i++) {
                const t = i * 0.571;
                s.rod(
                    '#322c2e',
                    [x + 0.5 * Math.sin(t), 0.27, z + 0.5 * Math.cos(t)],
                    [x + 0.724 * Math.sin(t), 1.69, z + 0.724 * Math.cos(t)],
                    0.051,
                );
                s.box(
                    i % 2 ? '#de5526' : '#fa963c',
                    [0.38, 0.22, 0.46],
                    [x + 0.34 * Math.sin(t), 1.49, z + 0.34 * Math.cos(t)],
                    [t, t, 0],
                );
            }
            s.cylinder('#493637', 0.76, 0.75, 0.084, [x, 1.61, z]);
        }
    }
    for (const x of [-15, 15]) {
        for (let i = 0; i < 13; i++) {
            const z = 11 - i * 2.7;
            s.cylinder('#393839', 0.102, 0.154, 1.42, [x, 0.92, z]);
            s.orb('#cfb78e', [0.17, 0.19, 0.17], [x, 1.64, z]);
            for (let k = 0; k < 6; k++)
                s.rod(
                    '#4d4947',
                    [x, 1.48 - 0.26 * Math.sin(k * 0.524), z - k * 0.45],
                    [x, 1.48 - 0.26 * Math.sin((k + 1) * 0.524), z - (k + 1) * 0.45],
                    0.04,
                );
        }
    }
    for (let i = 0; i < 39; i++)
        for (const x of [-5.7, 5.6])
            s.orb(
                '#b2bec6',
                [0.146, 0.017, 0.31],
                [x + Math.sin(i * 0.27) * 0.62 + (i % 2) * 0.34, 0.221, 17 - i * 0.87],
                [0, 0.17, 0],
            );
    return s.finish();
}
export function WinterWatch() {
    return (
        <>
            <SetMesh build={post} shadows />
            <Street
                height={3.5}
                floor={0.23}
                dress="coat"
                lanes={[
                    [-14, -19, 1.57, 27, 17],
                    [-14, -23, 1.57, 28, 8, 1.5],
                    [-13, -11, 0, 20, 7],
                    [13, 10, Math.PI, 19, 6],
                ]}
            />
            {[-7.54, 6.7].flatMap((x) =>
                [-8, 9].map((z) => (
                    <group key={x + ',' + z} position={[x, 1.59, z]}>
                        <Fire position={[0, 0, 0]} scale={0.62} />
                        <Drift at={[0, 0.42, 0]} width={1.44} color="#595059" strength={0.34} />
                        <pointLight color="#ff9b38" intensity={27} distance={7} position={[0, 0.6, 0]} />
                    </group>
                )),
            )}
        </>
    );
}
