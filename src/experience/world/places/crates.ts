import type { SetPieces } from '../TimurSet';

export function crates(s: SetPieces, x: number, y: number, z: number, n: number) {
    for (let i = 0; i < n; i++) {
        const a = x + (i % 3) * 1.72,
            b = y + 0.68 + Math.floor(i / 3) * 1.45;
        s.box(i % 2 ? '#99704d' : '#795039', [1.61, 1.35, 1.4], [a, b, z]);
        for (const dx of [-0.64, 0.64]) s.box('#45352e', [0.116, 1.39, 1.44], [a + dx, b, z]);
        s.rod('#b78b59', [a - 0.66, b - 0.59, z + 0.74], [a + 0.66, b + 0.59, z + 0.74], 0.085);
    }
}
