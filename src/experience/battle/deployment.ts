import { landforms } from './landforms';
import { cemeteryRidge } from '../world/civilwar/ridge';
import type { BattleBeat, BattleDeployment, BattleSide, BattleTerrain, FieldPoint, FormationAnchor } from '../types';
import { coastHeight } from '../world/ww2/coast';

const line = (x: number, z: number, width: number, hold = false): FormationAnchor => ({ at: [x, z], width, hold });
const march = (start: FormationAnchor, ...points: [x: number, z: number, spread?: number][]): FormationAnchor => ({
    ...start,
    route: points.map(([x, z, spread]) => ({ at: [x, z], spread })),
});

function deployment(
    player: FormationAnchor, enemy: FormationAnchor, terrain: BattleTerrain, at: FieldPoint,
    landmark?: FieldPoint[], elevation?: BattleDeployment['elevation'],
): BattleDeployment {
    return { player, enemy, objective: { terrain, at }, landmark, elevation };
}

const presets: Record<string, BattleDeployment> = {
    'wall-battle': deployment(march(line(0, 47, 74), [0, 0, 62], [0, -33, 54]), line(0, -55, 74, true),
        'wall', [0, -70], [[-82, -88], [-41, -80], [-9, -73], [9, -73], [41, -80], [82, -88]]),
    'revolt-battle': deployment(march(line(2, 38, 72), [0, -15, 58]), line(0, -58, 62, true),
        'wall', [0, -77], [[-26, -83], [-11, -79], [11, -79], [26, -83]]),
    'gates-battle': deployment(march(line(-15, 36, 76), [-18, -7, 60], [0, -32, 52]), line(0, -57, 72, true),
        'wall', [0, -77], [[-26, -83], [-11, -79], [11, -79], [26, -83]]),
    'bastille-battle': deployment(march(line(0, -15, 47), [0, -42, 15], [0, -71, 5]), line(0, -91, 45, true),
        'wall', [0, -77], [[-27, -88], [-7, -88], [7, -88], [27, -88]],
        (x, z) => Math.abs(x) < 4 && z < -81 && z > -91 ? 0.7 : Math.abs(x) >= 4 && z <= -88 ? 24.7 : 0),
    'philadelphia-raid': deployment(march(line(0, 45, 84), [0, 30, 80]), line(0, -42, 84),
        'road', [0, 12], [[0, -75], [0, -4], [0, 60]]),
    'antietam-battle': deployment(march(line(0, 33, 88), [-10, -20, 78]), line(-10, -67, 88, true),
        'road', [-10, -61], [[-86, -55], [-10, -63], [63, -71]]),
    'gettysburg-hold': deployment({ ...line(0, 45, 88, true), cover: 1.08 }, march(line(2, -50, 90), [3, 4, 84]),
        'ridge', [-6, 38], [[-70, 42], [-6, 42], [-6, 34], [70, 34]], cemeteryRidge),
    'gettysburg-attack': deployment(march(line(30, 56, 80), [33, 19, 70], [22, 0, 64], [2, -31, 66]), line(-6, -57, 84, true),
        'road', [27, 0], [[-31, -75], [27, 0], [81, 67]], cemeteryRidge),
    'pusan-battle': deployment({ ...line(0, 42, 90, true), cover: 1.38 }, march(line(-8, -58, 80), [-4, -30, 6], [-4, 3, 5], [-4, 20, 60]),
        'river', [-4, -12], [[-112, -15], [-42, -10], [17, -15], [61, -12], [118, -3]],
        (x, z) => Math.abs(x + 4) < 3.9 && Math.abs(z + 12) < 13 ? 0.82 : 0),
    'chosin-battle': deployment(line(5, 46, 80, true), march(line(-1, -56, 76), [6, -25, 64], [0, 14, 60]),
        'road', [0, 14], [[-2, -65], [6, -24], [0, 14], [7, 62], [4, 89]]),
    'marne-wheel': deployment(march(line(-14, 37, 88), [-16, 6, 74]), line(3, -40, 88, true),
        'road', [-25, -12], [[-80, 4], [-25, -12], [21, -47], [70, -62]]),
    'marne-encircle': deployment(march(line(17, 35, 88), [30, 4, 62], [24, -21, 56]), line(3, -40, 88, true),
        'road', [32, -46], [[-80, 4], [-25, -12], [21, -47], [70, -62]]),
    'kaiserschlacht-battle': deployment(march(line(0, 48, 90), [10, 14, 78], [4, -17, 72]), line(0, -51, 90, true),
        'trench', [4, -49], [[-88, -52], [-55, -48], [-24, -51], [0, -49], [32, -52], [81, -48]]),
    'sudeten-battle': deployment({ ...line(4, 62, 92, true), cover: 1.43 }, march(line(6, -37, 88), [6, 14, 72], [6, 40, 60]),
        'trench', [6, 40], [[-88, 32], [-8, 32], [16, 32], [85, 32]]),
    'alamein-battle': deployment(march(line(-4, 43, 94), [6, 12, 78], [12, -17, 64]), line(2, -48, 94, true),
        'minefield', [15, -28], [[-83, -30], [-6, -28], [9, -28], [22, -28], [78, -30]]),
    yorktown: deployment(march(line(0, 39, 86), [6, 7, 78], [1, -33, 70]), line(0, -57, 84, true),
        'trench', [17, -54], [[-53, -70], [-20, -54], [14, -56], [49, -72]]),
    valmy: deployment({ ...line(-28, -23, 78, true), cover: 1.3 }, march(line(35, -64, 80), [17, -44, 66]),
        'ridge', [-42, -31], [[-71, -18], [-52, -36], [-39, -41], [-24, -36], [-15, -26]],
        (x, z) => 5.6 * Math.max(0, 1 - Math.hypot((x + 44) * 0.064, (z + 31 - Math.sin(x * 0.035) * 6) * 0.027)) ** 2),
    marengo: deployment(line(4, -37, 84, true), march(line(-9, -101, 64), [0, -87, 7], [0, -63, 7], [0, -56, 40]),
        'river', [0, -74], [[-95, -74], [95, -74]], (x, z) => Math.abs(x) < 2.35 && Math.abs(z + 74) < 9 ? 0.51 : 0),
    'odeon-battle': deployment({ ...line(0, -21, 40, true), cover: 1.35 }, march(line(0, 50, 42), [0, 14, 38], [0, -10, 38]),
        'road', [0, -24], [[0, 62], [0, 20], [0, -36]]),
    'sa-battle': deployment({ ...line(0, -44, 56, true), cover: 1.3 }, march(line(0, 40, 62), [0, 0, 56], [0, -26, 52]),
        'wall', [0, -54], [[-48, -60], [-18, -58], [18, -58], [48, -60]]),
    'bendler-battle': deployment(march(line(0, 46, 56), [0, 6, 52], [0, -22, 48]), { ...line(0, -49, 52, true), depth: 19 },
        'wall', [0, -60], [[-32, -30], [-32, -71], [32, -71], [32, -30]]),
    'convoy-battle': deployment(march(line(0, 50, 50), [0, 10, 48], [0, -30, 46]), { ...line(0, -48, 58, true), cover: 1.25 },
        'road', [0, -56], [[0, 90], [0, 20], [0, -60]]),
    'cuba-battle': deployment(march(line(0, 52, 90), [0, 26, 82], [0, -18, 72]), { ...line(0, -44, 88, true), cover: 1.3 },
        'beach', [0, -40], [[-90, 30], [-30, 28], [30, 28], [90, 30]]),
    'coup-battle': deployment(march(line(0, 46, 66), [0, 8, 62], [0, -30, 56]), { ...line(0, -44, 58, true), cover: 1.25 },
        'wall', [0, -50], [[-30, -50], [-10, -50], [10, -50], [30, -50]]),
    'mars-battle': deployment(march(line(0, 46, 84), [6, 6, 72], [14, -24, 60]), { ...line(10, -40, 76, true), cover: 1.25 },
        'road', [24, -30], [[34, -4], [38, -60], [42, -120]]),
    omaha: deployment(march(line(9, 49, 90), [10, 27, 78], [10, -10, 66], [9, -45, 50]), line(-9, -67, 84, true),
        'beach', [9, -43], [[-91, -42], [-59, -53], [-21, -57], [13, -45], [58, -47], [90, -57]], coastHeight),
};

const openField = deployment(line(0, 45, 69), line(0, -42, 69), 'field', [0, 0]);

const profiled = new WeakMap<BattleBeat, BattleDeployment>();

export function battleDeployment(beat: BattleBeat): BattleDeployment {
    const cached = profiled.get(beat);
    if (cached) return cached;
    const field = beat.battle.deployment ?? presets[beat.id.replace(/-delayed$/, '')] ?? presets[beat.battle.id] ?? openField;
    const elevation = landforms[beat.battle.id];
    const result = elevation ? { ...field, elevation } : field;
    // The camera and simulation use identity to detect a new field.
    profiled.set(beat,result);
    return result;
}

/** Highlight both starting lines and their terrain objective when framing the field. */
export function deploymentCenter({ player, enemy, objective }: BattleDeployment): FieldPoint {
    return [(player.at[0] + enemy.at[0] + objective.at[0]) / 3,
        (player.at[1] + enemy.at[1] + objective.at[1]) / 3];
}

export function formationHeading(field: BattleDeployment, side: BattleSide): number {
    const { at: [x, z], facing } = field[side];
    const [ox, oz] = field[side === 'player' ? 'enemy' : 'player'].at;
    return facing ?? Math.atan2(ox - x, oz - z);
}

/** A battery behind the player line, shared by the salvo and the rendered guns. */
export function batteryPositions(field: BattleDeployment | undefined, firearms: boolean) {
    const [x, z] = field?.player.at ?? [0, 45];
    const heading = field ? formationHeading(field, 'player') : Math.PI;
    const positions = (firearms ? [-32, -13, 13, 32] : [-32, 32]).map((offset, index): [number, number, number] => {
        const rear = Math.abs(offset) > 20 ? 18 : 23;
        const px = x + offset * Math.cos(heading) - rear * Math.sin(heading);
        const pz = z - offset * Math.sin(heading) - rear * Math.cos(heading);
        const adjusted = field?.objective.terrain === 'beach' ? Math.min(pz, z + 6 + index * 0.5) : pz;
        return [px, field?.elevation?.(px, adjusted) ?? 0, adjusted];
    });
    return { heading, positions };
}
