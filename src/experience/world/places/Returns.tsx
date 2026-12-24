import { Building } from '../Building';
import { buildStores } from '../civilwar/buildings';
import { Street, SetMesh, SetPieces, Inscription, Drift } from './Street';
function block() {
    const s = new SetPieces();
    for (let i = -5; i <= 5; i++) {
        s.box('#755038', [0.95, 0.36, 2.1], [15 + i, 0.18, -7]);
        s.box('#b38859', [0.91, 0.083, 2.1], [15 + i, 0.37, -7]);
    }
    for (const x of [9.4, 20.6]) {
        s.box('#613929', [0.48, 7, 0.6], [x, 3.51, -7.45]);
        for (let i = 0; i < 7; i++) s.box('#b39664', [0.57, 0.14, 0.67], [x, 1 + i * 0.7, -7.45]);
        s.rod('#493730', [x, 5.4, -7.4], [x, 6.12, -6.27], 0.058);
        s.box('#ffce72', [0.45, 0.674, 0.45], [x, 5.42, -6.36]);
        for (const y of [5, 5.83]) s.box('#30212a', [0.69, 0.13, 0.69], [x, y, -6.36]);
    }
    for (const x of [16.4, 17.4, 18.4])
        for (let i = 0; i < 6; i++)
            s.box('#eee1ba', [0.94, 0.04, 0.65], [x, 2.71 + i * 0.048, -9.6], [0, i * 0.07, 0]);
    for (let i = 0; i < 14; i++) s.box('#533423', [12, 0.084, 0.085], [15, 0.86 + i * 0.4, -14.31]);
    for (const z of [-8, -7.6]) s.box('#deae72', [12.94, 0.16, 0.28], [15, 8.86, z]);
    return s.finish();
}
type Lanes = Parameters<typeof Street>[0]['lanes'];
const BUSY: Lanes = [[3, -5, 1.57, 8, 3], [21, -4, 1.57, 14, 5], [2, -1, 1.57, 15, 3, 2.42]];
/** In the opening the lens comes down the pavement to the office door; nobody walks across it. */
const CLEAR: Lanes = [[0, -5, 1.57, 5, 3]];
const CORNER = buildStores(1, 5), PARADE = buildStores(4, 8);
export function Returns({ opening }: { opening: boolean }) {
    return (
        <>
            <SetMesh build={block} shadows />
            {opening && <Building build={CORNER} at={[2, 0, -15.8]} lit={.7} />}
            <Building build={PARADE} at={[41, 0, -15.8]} lit={.6} />
            {opening && (
                <Inscription
                    lines={['DRY GOODS']}
                    at={[2, 5.25, -8.2]}
                    size={[6.4, .62]}
                    paper="#244040"
                    ink="#edd298"
                />
            )}
            <Inscription lines={['BOOKS  &  STATIONERY']} at={[27.6, 5.25, -8.2]} size={[7, .62]} />
            {opening && <Drift at={[5, 13, -14]} width={3.3} />}
            <Street
                height={5.12}
                floor={0.12}
                dress="victorian"
                lanes={opening ? CLEAR : BUSY}
            />
            {[9.4, 20.6].map((x) => (
                <pointLight key={x} position={[x, 5.46, -5.7]} color="#ffab51" intensity={28} distance={10} />
            ))}
        </>
    );
}
