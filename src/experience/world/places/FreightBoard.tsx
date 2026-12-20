import { SetMesh, SetPieces, Inscription } from './Street';
import { useExperience } from '../../store';
function routes(restricted: boolean) {
    const s = new SetPieces();
    s.box('#243e40', [5.3, 1.93, 0.035], [0.4, 2.77, -6.99]);
    for (let i = 0; i < 17; i++) s.box('#365054', [0.012, 1.87, 0.011], [-2 + i * 0.3, 2.77, -6.96]);
    for (let i = 0; i < 6; i++) s.box('#365054', [5.2, 0.012, 0.011], [0.4, 2.06 + i * 0.285, -6.96]);
    const stations = [
        [-1.88, 2.21],
        [-1.48, 3.37],
        [-0.7, 2.75],
        [-0.25, 2.11],
        [0.88, 3.26],
        [1.14, 2.36],
        [1.64, 2.65],
        [2.65, 3.38],
        [2.56, 2.11],
    ];
    for (const [a, b] of [
        [0, 2],
        [1, 2],
        [2, 3],
        [2, 4],
        [2, 5],
        [4, 6],
        [5, 6],
        [6, 7],
        [6, 8],
    ]) {
        const [x, y] = stations[a],
            [u, v] = stations[b];
        const closed = restricted && (a === 2 || a === 6);
        if (!closed) s.rod('#e9c27c', [x, y, -6.94], [u, v, -6.94], 0.028);
        else
            for (const sign of [-1, 1])
                s.rod(
                    '#f27d55',
                    [(x + u) / 2 - 0.11, (y + v) / 2 + sign * 0.09, -6.94],
                    [(x + u) / 2 + 0.11, (y + v) / 2 - sign * 0.09, -6.94],
                    0.025,
                );
    }
    for (const [x, y] of stations) {
        s.orb('#cc6445', [0.108, 0.108, 0.042], [x, y, -6.917]);
        s.orb('#fff3bc', [0.063, 0.063, 0.046], [x, y, -6.9]);
    }
    for (let i = 0; i < 8; i++) s.box('#80664b', [0.96, 0.008, 0.009], [-4.35, 1.166, -2.16 + i * 0.081]);
    for (let i = 0; i < 5; i++) s.box('#88583c', [0.013, 0.008, 0.64], [-4.79 + i * 0.23, 1.168, -1.89]);
    return s.finish();
}
export function FreightBoard({ restricted }: { restricted: boolean }) {
    const active = useExperience((s) => s.activeHotspotId);
    return (
        <>
            <SetMesh build={restricted ? closed : openRoutes} />
            <Inscription
                at={[0.4, 3.91, -6.93]}
                size={[4.74, 0.32]}
                lines={['ГРУЗОВЫЕ ПЕРЕВОЗКИ']}
                paper="#cda665"
                ink="#251c17"
            />
            {active === 'freight' && (
                <pointLight position={[-4.4, 2.08, -1.91]} color="#ffce76" intensity={1.46} distance={2.2} />
            )}
        </>
    );
}
function closed() {
    return routes(true);
}
function openRoutes() {
    return routes(false);
}
