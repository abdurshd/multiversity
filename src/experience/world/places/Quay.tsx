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
    for (const x of [-51, -30, 1, 23]) {
        for (let i = 0; i < 13; i++) {
            const color = i % 2 ? '#eadfc9' : x > 0 ? '#344d47' : '#854232';
            s.box(color, [0.92, 0.1, 2.24], [x + i * 0.92 - 5.5, 4.06, -14.5], [-0.27, 0, 0]);
            s.box(color, [0.92, 0.46, 0.085], [x + i * 0.92 - 5.5, 3.54, -15.58]);
        }
        for (let i = -2; i <= 2; i++) {
            const a = x + i * 2.7;
            s.box('#473534', [2.66, 0.214, 1.422], [a, 5.56, -14.38]);
            for (let j = 0; j < 7; j++)
                s.rod('#2b3232', [a - 1.21 + j * 0.404, 5.58, -15.02], [a - 1.21 + j * 0.404, 6.59, -15.02], 0.037);
            s.box('#333234', [2.78, 0.09, 0.09], [a, 6.62, -15.02]);
        }
    }
    for (const x of [-86, -70, 43, 61, 79]) {
        const h = 10 + (Math.abs(x) % 5);
        s.box(x % 2 ? '#bc9378' : '#d7c6a9', [16, h, 15], [x, h / 2, -7]);
        s.box('#8d4433', [16.23, 1.64, 15], [x, h, -7]);
        for (let i = 0; i < 6; i++)
            for (let j = 0; j < 3; j++)
                s.box('#574940', [1.28, 1.94, 0.27], [x + i * 2.5 - 6.2, j * 3 + 2.34, -14.53]);
    }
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
