import { crates } from './crates';
import { Street, Transit, SetMesh, SetPieces, Inscription } from './Street';
import { Truck } from '../coldwar/props';
function depot() {
    const s = new SetPieces();
    for (const x of [-74, -56, -39, 19, 35, 51, 67]) {
        for (const z of [-8, 8, 24]) s.box('#dbc791', [0.173, 0.03, 14], [x, 0.103, z]);
        for (let i = 0; i < 6; i++) s.box('#d0b673', [1.61, 0.043, 0.295], [x + 2.7 * i, 0.112, 32]);
    }
    for (const x of [-58, -39, 27, 51]) {
        crates(s, x, 0.131, -4, 6);
        for (let i = 0; i < 12; i++) {
            const a = x - 2.67 + (i % 4) * 1.41,
                y = 0.52 + Math.floor(i / 4) * 0.79;
            s.orb(i % 2 ? '#b8a47a' : '#d7c6a5', [0.873, 0.487, 0.684], [a, y, 2]);
            s.box('#6e644c', [0.124, 0.714, 1.08], [a, y, 2]);
        }
    }
    for (const x of [-12, 12]) {
        s.box('#655b51', [1.14, 17, 1.42], [x, 8.5, -36]);
        for (let i = 0; i < 7; i++) s.box(i % 2 ? '#f5e1c2' : '#943e29', [1.19, 0.77, 1.47], [x, 13 + i * 0.83, -36]);
    }
    for (let i = -16; i <= 16; i++) {
        s.box('#3f5055', [3, 1.56, 1.04], [i * 3.1, 13.43, -37 + Math.abs(i) * 0.67]);
    }
    return s.finish();
}
export function Apron() {
    return (
        <>
            <SetMesh build={depot} shadows />
            <Inscription
                lines={['TEMPELHOF']}
                at={[0, 13.46, -36.22]}
                size={[18, 1.59]}
                paper="#374347"
                ink="#edd298"
            />
            <Street
                height={2.48}
                floor={0.12}
                dress="crew"
                lanes={[
                    [-11, -2, 1.57, 9, 5],
                    [-52, 5, 1.57, 43, 12, 2.1],
                    [-29, -9, 1.57, 14, 7],
                    [6, -4, 1.57, 17, 7],
                    [37, -11, 0, 20, 6, 2.27],
                ]}
            />
            <Street
                height={2.54}
                floor={0.12}
                dress="coat"
                lanes={[
                    [22, 17, 1.57, 13, 9],
                    [23, 20, 1.57, 12, 8],
                ]}
            />
            <Transit from={[-148, 0, 39]} to={[104, 0, 39]} seconds={27}>
                <Truck at={[0, 0.08, 0]} heading={Math.PI / 2} />
            </Transit>
        </>
    );
}
