import type { BattleBeat, BattleConfig, BattleDeployment, BattleSide, BattleTerrain, FieldPoint, FormationAnchor } from '../types';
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
    'wall-battle': deployment(march(line(0, 47, 60), [0, 0, 25], [0, -33, 16]), line(0, -55, 62, true),
        'wall', [0, -70], [[-82, -88], [-41, -80], [-9, -73], [9, -73], [41, -80], [82, -88]]),
    'revolt-battle': deployment(march(line(2, 38, 59), [0, -15, 22]), line(0, -58, 50, true),
        'wall', [0, -77], [[-26, -83], [-11, -79], [11, -79], [26, -83]]),
    'gates-battle': deployment(march(line(-15, 36, 65), [-18, -7, 26], [0, -32, 18]), line(0, -57, 66, true),
        'wall', [0, -77], [[-26, -83], [-11, -79], [11, -79], [26, -83]]),
    'bastille-battle': deployment(march(line(0, -15, 47), [0, -42, 15], [0, -71, 5]), line(0, -91, 45, true),
        'wall', [0, -77], [[-27, -88], [-7, -88], [7, -88], [27, -88]],
        (x, z) => Math.abs(x) < 4 && z < -81 && z > -91 ? 0.7 : Math.abs(x) >= 4 && z <= -88 ? 24.7 : 0),
    'philadelphia-raid': deployment(march(line(0, 45, 70), [0, 30, 64]), line(0, -42, 70),
        'road', [0, 12], [[0, -75], [0, -4], [0, 60]]),
    'antietam-battle': deployment(march(line(0, 33, 66), [-10, -20, 28]), line(-10, -67, 69, true),
        'road', [-10, -61], [[-86, -55], [-10, -63], [63, -71]]),
    'gettysburg-hold': deployment({ ...line(0, 45, 63, true), cover: 1.57 }, march(line(2, -50, 62), [3, 4, 34]),
        'ridge', [-6, 38], [[-70, 42], [-6, 42], [-6, 34], [70, 34]]),
    'gettysburg-attack': deployment(march(line(38, 56, 60), [43, 19, 18], [27, 0, 9], [2, -31, 24]), line(-6, -57, 68, true),
        'road', [27, 0], [[-31, -75], [27, 0], [81, 67]]),
    'pusan-battle': deployment({ ...line(-4, 38, 64, true), cover: 1.38 },
        march(line(-8, -53, 35), [-4, -34, 11], [-4, -26, 5.7], [-4, 2, 5.7], [-4, 14, 38]),
        'river', [-4, -12], [[-112, -15], [-42, -10], [17, -15], [61, -12], [118, -3]],
        (x, z) => Math.abs(x + 4) < 3.9 && Math.abs(z + 12) < 13 ? 0.82 : 0),
    'chosin-battle': deployment(line(5, 46, 57, true), march(line(-1, -56, 50), [6, -25, 12], [0, 14, 8]),
        'road', [0, 14], [[-2, -65], [6, -24], [0, 14], [7, 62], [4, 89]]),
    'marne-wheel': deployment(march(line(-22, 37, 62), [-25, 6, 22]), line(3, -40, 63, true),
        'road', [-25, -12], [[-80, 4], [-25, -12], [21, -47], [70, -62]]),
    'marne-encircle': deployment(march(line(25, 35, 62), [44, 4, 18], [28, -21, 14]), line(3, -40, 63, true),
        'road', [32, -46], [[-80, 4], [-25, -12], [21, -47], [70, -62]]),
    'kaiserschlacht-battle': deployment(march(line(0, 48, 64), [10, 14, 28], [4, -17, 24]), line(0, -51, 67, true),
        'trench', [4, -49], [[-88, -52], [-55, -48], [-24, -51], [0, -49], [32, -52], [81, -48]]),
    'sudeten-battle': deployment({ ...line(6, 57, 69, true), cover: 1.43 },
        march(line(6, -31, 39), [6, 13, 29], [6, 22, 12], [6, 36, 12], [6, 44, 42]),
        'trench', [6, 32], [[-88, 32], [-8, 32], [16, 32], [85, 32]]),
    'alamein-battle': deployment(march(line(-8, 43, 69), [12, 12, 23], [15, -17, 23]), line(2, -48, 75, true),
        'minefield', [15, -28], [[-83, -30], [-6, -28], [9, -28], [22, -28], [78, -30]]),
    yorktown: deployment(march(line(0, 39, 67), [8, 7, 34], [1, -33, 32]), line(0, -57, 67, true),
        'trench', [17, -54], [[-53, -70], [-20, -54], [14, -56], [49, -72]]),
    valmy: deployment({ ...line(-28, -23, 61, true), cover: 1.38 }, march(line(35, -64, 61), [17, -44, 20]),
        'ridge', [-42, -31], [[-71, -18], [-52, -36], [-39, -41], [-24, -36], [-15, -26]],
        (x, z) => 5.6 * Math.max(0, 1 - Math.hypot((x + 44) * 0.064, (z + 31 - Math.sin(x * 0.035) * 6) * 0.027)) ** 2),
    marengo: deployment(line(4, -37, 65, true), march(line(-9, -105, 57), [0, -87, 4], [0, -63, 4], [0, -56, 18]),
        'river', [0, -74], [[-95, -74], [95, -74]], (x, z) => Math.abs(x) < 2.35 && Math.abs(z + 74) < 9 ? 0.51 : 0),
    omaha: deployment(march(line(13, 49, 63), [12, 27, 9], [12, -10, 15], [9, -45, 17]), line(-9, -67, 69, true),
        'beach', [9, -43], [[-91, -42], [-59, -53], [-21, -57], [13, -45], [58, -47], [90, -57]], coastHeight),
};

/** Usable width between the bridge rails and between the border obstacles. */
export function crossingBounds(field: BattleDeployment | undefined) {
    if (field === presets['pusan-battle']) return { near: -25, far: 1, left: -7, right: -1 };
    if (field === presets['sudeten-battle']) return { near: 22, far: 35, left: 0, right: 12 };
    return undefined;
}

const openField = deployment(line(0, 45, 69), line(0, -42, 69), 'field', [0, 0]);

export function battleDeployment(beat: BattleBeat): BattleDeployment {
    return beat.battle.deployment
        ?? presets[beat.id.replace(/-delayed$/, '')]
        ?? presets[beat.battle.id]
        ?? openField;
}

/** Highlight both starting lines and their terrain objective when framing the field. */
export function deploymentCenter(field: BattleDeployment): FieldPoint {
    const { player, enemy, objective } = field;
    if (field === presets['pusan-battle']) return [-4, 5];
    if (field === presets['sudeten-battle']) return [6, 30];
    return [(player.at[0] + enemy.at[0] + objective.at[0]) / 3,
        (player.at[1] + enemy.at[1] + objective.at[1]) / 3];
}

export function formationHeading(field: BattleDeployment, side: BattleSide): number {
    const { at: [x, z], facing } = field[side];
    const [ox, oz] = field[side === 'player' ? 'enemy' : 'player'].at;
    return facing ?? Math.atan2(ox - x, oz - z);
}

type FieldGuide = { at: FieldPoint; kind: 'cover' | 'crossing' };

export function fieldGuides(battle: BattleConfig): FieldGuide[] {
    switch (battle.id) {
        case 'philadelphia-raid':
            return [{ at: [0, -62], kind: 'cover' }];
        case 'antietam':
            return [{ at: [91, 18], kind: 'crossing' }];
        case 'chosin':
            return [{ at: [-1, 14], kind: 'crossing' }, { at: [20, 58], kind: 'cover' }];
        case 'yorktown':
            return [[-17.3, -56], [17.3, -59]].map(([x, z]) => ({ at: [x, z], kind: 'cover' }));
        case 'sudeten':
            return [
                { at: [6, 31], kind: 'crossing' },
                ...[-40, 0, 40].map((x): FieldGuide => ({ at: [x, 68], kind: 'cover' })),
            ];
        case 'omaha': {
            const late = battle.enemy.cavalry >= 8;
            const reinforced = late || battle.player.infantry < 140;
            const bunkers: FieldPoint[] = [[4, -48], [-46, -81], [48, -81]];
            if (reinforced) bunkers.push([-28, -47], [29, -48]);
            if (late && battle.player.infantry < 140) bunkers.push([9, -82]);
            return bunkers.map(at => ({ at, kind: 'cover' }));
        }
        default:
            return [];
    }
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
