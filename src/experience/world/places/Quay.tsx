import { Street, SetMesh, SetPieces, Inscription, Drift } from './Street';
function embankment() {
    const s = new SetPieces();
    for (const x of [-55, -30, 2, 24, 46, 68]) {
        for (const z of [-29.87, -17.07]) {
            s.cylinder('#2d3936', 0.062, 0.135, 5.7, [x, 2.95, z]);
            s.cylinder('#2d3936', 0.153, 0.288, 1.3, [x, 0.73, z]);
            s.orb('#eee2be', [0.336, 0.476, 0.336], [x, 6.14, z]);
            s.cylinder('#2e3732', 0.093, 0.486, 0.312, [x, 6.66, z]);
        }
        for (const z of [-30, -17]) s.rod('#49413c', [x, 5.6, z], [x, 5.92, -22.3], 0.043);
    }
    for (const z of [-22.3, -21, -23.6]) s.box('#49413c', [142, 0.041, 0.045], [0, z === -22.3 ? 5.93 : 0.106, z]);
    return s.finish();
}
export function Quay({ quiet }: { quiet: boolean }) {
    return (
        <>
            <SetMesh build={embankment} shadows />
            <Inscription
                lines={['SARAJEVO']}
                size={[7, 0.89]}
                at={[1, 4.96, -14.63]}
                yaw={Math.PI}
                paper="#214440"
                ink="#edd298"
            />
            {!quiet && (
                <Street
                    height={3.24}
                    floor={0.154}
                    dress="coat"
                    calm
                    lanes={[
                        [6, -28, 1.57, 52, 16],
                        [-65, -28, 1.57, 38, 12],
                        [8, -18, 1.57, 41, 12],
                        [-66, -17, 1.57, 29, 9],
                        [-52, -26, 1.57, 27, 5, 1.78],
                        [12, -25.5, 1.57, 28, 5, 1.86],
                    ]}
                />
            )}
            <Drift at={[33, 12, -4]} width={3.6} />
        </>
    );
}
