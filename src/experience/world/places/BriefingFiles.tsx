import { useExperience } from '../../store';
import { SetMesh, SetPieces, Inscription } from './Street';
function files() {
    const s = new SetPieces(),
        ebony = '#21252b';
    for (const x of [-7, 6.6]) {
        s.box(ebony, [1.38, 0.42, 1.21], [x, 3.54, -1]);
        s.rod(ebony, [x - 0.76, 3.99, -1.34], [x + 0.76, 3.99, -1.34], 0.15);
        for (const side of [-1, 1]) s.cylinder(ebony, 0.21, 0.29, 0.37, [x + side * 0.68, 3.87, -1.34]);
        s.cylinder('#d3bc8e', 0.38, 0.38, 0.04, [x, 3.76, -0.77]);
        for (let i = 0; i < 10; i++)
            s.cylinder(ebony, 0.051, 0.051, 0.045, [
                x + 0.28 * Math.sin(0.63 * i),
                3.78,
                -0.77 + 0.28 * Math.cos(0.63 * i),
            ]);
        for (let j = 0; j < 12; j++)
            s.rod(ebony, [x + 0.91, 3.46, -1.44 + 0.13 * j], [x + 1.09, 3.35, -1.35 + 0.13 * j], 0.04);
    }
    for (const x of [-3.34, -0.61, 2.14]) {
        s.box('#ebe1cb', [2.61, 0.045, 2.6], [x, 3.34, -1.76]);
        s.box('#444642', [2.46, 0.036, 2.42], [x, 3.39, -1.76]);
        for (let i = 0; i < 8; i++) {
            s.box(
                i % 2 ? '#929388' : '#62685d',
                [0.82, 0.028, 0.47],
                [x - 0.58 + (i % 2) * 1.12, 3.41, -2.62 + Math.floor(i / 2) * 0.58],
            );
            s.box(
                '#ecebcd',
                [0.56, 0.024, 0.059],
                [x - 0.63 + (i % 2) * 1.12, 3.437, -2.63 + Math.floor(i / 2) * 0.58],
                [0, 0.32, 0],
            );
        }
        s.box('#a53429', [0.82, 0.03, 0.096], [x + 0.3, 3.47, -1.59], [0, -0.87, 0]);
    }
    for (const x of [-14, 0, 14]) for (const y of [5.66, 11.38]) s.box('#fffae7', [6, 0.12, 0.17], [x, y, -17.67]);
    for (const x of [-11, 10, -3, 3]) {
        s.cylinder('#f9efdf', 0.31, 0.25, 0.58, [x, 3.61, 0]);
        s.cylinder('#4e362c', 0.268, 0.26, 0.02, [x, 3.904, 0]);
    }
    return s.finish();
}
/** The committee sat for thirteen days; the slip on the easel is changed every morning. */
function today({ beatId, flags }: { beatId: string; flags: string[] }) {
    if (beatId === 'black-saturday') return 27;
    if (beatId === 'luna-choice') return flags.includes('strike') ? 30 : 24;
    return 16;
}

export function BriefingFiles() {
    const day = useExperience(today);
    return (
        <>
            <SetMesh build={files} shadows />
            <Inscription
                key={day}
                lines={[`${day} OCT 1962`]}
                size={[5.7, 0.98]}
                paper="#2e373c"
                ink="#eee8d2"
                at={[-14, 9.7, -12]}
                yaw={0.45}
            />
            <pointLight position={[-2, 7, -0.6]} distance={15} intensity={34} color="#ffdcaa" />
        </>
    );
}
