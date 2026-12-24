/* Where the shops of the great market stand, shared by the buildings and the people who trade in them. */
export interface Bay { x: number; z: number; turn: number; goods: number }

const STEP = 6.52;
const row = (x: number, z: number, turn: number, from: number, count: number, skip = -1): Bay[] => Array.from({ length: count }, (_, i) => ({ i, u: from + i * STEP }))
    .filter(({ i }) => i !== skip)
    .map(({ i, u }) => ({ x: x + Math.cos(turn) * u, z: z - Math.sin(turn) * u, turn, goods: (i * 7 + Math.round(Math.abs(x + z))) % 5 }));

/** North side with the gate in the middle, west side, east side, and one shop at each end of the way to the mosque. */
export const BAYS: Bay[] = [
    ...row(0, -31, 0, -4 * STEP, 7, 4),
    ...row(-31, -2, Math.PI / 2, -3.5 * STEP, 8),
    ...row(31, 6, -Math.PI / 2, -2.5 * STEP, 6),
    ...row(23.5, -23.5, -Math.PI / 4, -7.05, 1),
    ...row(23.5, -23.5, -Math.PI / 4, 7.05, 1),
];
export const GATE = { x: 0, z: -31 };
export const MOSQUE = { x: 43, z: -43, turn: -Math.PI / 4 };
export const TOMB = { x: -48, z: 42, turn: Math.PI * .72 };
