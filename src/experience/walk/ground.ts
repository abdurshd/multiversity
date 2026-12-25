import { groundOf, type Ground } from '../audio/sound';
import type { EnvironmentId } from '../types';

type Patch = (x: number, z: number) => Ground | null;

/** Where the ground changes underfoot: boardwalks, lawns, gravel and steel. */
const patches: Partial<Record<EnvironmentId, Patch>> = {
    springfield: x => Math.abs(x) > 10.5 ? 'wood' : null,
    philadelphia: (x, z) => z < 13 && Math.abs(x) > 5 ? 'grass' : null,
    gettysburg: () => 'grass',
    'marne-1914': (x, z) => Math.abs(x) > 9 && z > -8 ? 'grass' : null,
    'berlin-1914': x => Math.abs(x) > 11 ? 'gravel' : null,
    'berlin-1948': (x, z) => x < -22 && z > 8 ? 'gravel' : null,
    'seoul-1945': x => Math.abs(x) > 10 ? 'gravel' : null,
    'western-front': (_, z) => z < 63 ? 'wood' : null,
    'incheon-1950': () => 'metal',
    'yorktown': () => 'grass',
};

export const groundUnder = (place: EnvironmentId, x: number, z: number): Ground => patches[place]?.(x, z) ?? groundOf(place);
