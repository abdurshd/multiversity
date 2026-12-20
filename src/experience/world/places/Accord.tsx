import { SetMesh, SetPieces } from './Street';
function copies() {
    const s = new SetPieces();
    for (const x of [-2.27, 2.46]) {
        for (let i = 0; i < 3; i++) {
            s.box('#cfb58e', [1.26, 0.085, 0.77], [x, 2.766 + 0.09 * i, 0.54], [0, 0.12 * i, 0]);
        }
        for (const side of [-1, 1]) s.rod('#875335', [x + side * 0.52, 3, 0.24], [x, 3, 0.64], 0.012);
        s.cylinder('#952f25', 0.127, 0.138, 0.064, [x, 3.025, 0.63], 18);
        s.cylinder('#8b602c', 0.09, 0.138, 0.36, [x + 0.44, 2.93, 1.37]);
        s.cylinder('#b98843', 0.18, 0.18, 0.07, [x + 0.44, 2.752, 1.37]);
    }
    return s.finish();
}
export function Accord() {
    return <SetMesh build={copies} shadows />;
}
