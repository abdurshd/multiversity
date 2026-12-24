import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Street, SetMesh, SetPieces, Inscription } from './Street';
/** Houses closing the square on both sides of the loggia. */
const BEHIND: House[] = [-1, 1].flatMap((side) => ['#c4a68a', '#d0c0a2', '#aca188', '#d6ba88'].map((wall, i): House => ({
    at: [side * (31 + 16.4 * i), 0, -70 - (i % 2) * 8], wide: 12.1, deep: 9.6, floors: 3 + (i + (side > 0 ? 1 : 0)) % 2, wall, trim: '#e8dcc2', roof: '#875041', shutters: i % 2 ? '#5f6f5c' : undefined, pitched: true, seed: i * 4 + side,
})));

function stalls() {
    const s = new SetPieces();
    for (const x of [-28, 28])
        for (const z of [-24, 1, 25]) {
            s.box('#574436', [6, 0.39, 3.1], [x, 2.65, z]);
            for (const dx of [-2.64, 2.64]) s.box('#553926', [0.24, 6.88, 0.24], [x + dx, 3.49, z]);
            for (let i = 0; i < 11; i++)
                s.box(i % 2 ? '#e1c48b' : '#773932', [0.62, 0.16, 4.22], [x - 3.1 + i * 0.62, 6.91, z], [0.19, 0, 0]);
            for (let i = 0; i < 6; i++) s.box('#ded29d', [0.91, 0.236, 1.6], [x - 2.51 + i, 2.973, z]);
        }
    return s.finish();
}
export function Odeon({ open }: { open: boolean }) {
    return (
        <>
            <Houses list={BEHIND} metre={1.35} lit={0.08} />
            <SetMesh build={stalls} shadows />
            <Inscription lines={['ZEITUNGEN']} size={[5.2, 1.16]} at={[-28, 5.86, 3]} paper="#53271c" ink="#edd298" />
            {open && (
                <Street
                    height={4.92}
                    floor={0.12}
                    dress="coat"
                    lanes={[
                        [-15, 33, Math.PI, 51, 13, 2.4],
                        [16, -26, 0, 56, 12, 2.67],
                        [-23, -23, 0, 45, 17],
                        [21, 25, Math.PI, 43, 16],
                    ]}
                />
            )}
        </>
    );
}
