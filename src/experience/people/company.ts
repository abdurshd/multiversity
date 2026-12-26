/* Whom the player has stopped to talk to. When a stop opens, the person standing there is looked for among everyone on the stage;
   he turns to the player and speaks, and the camera goes to his face. Read every frame by Person, Face, Crowd and the camera. */
import type { Vector3 } from 'three';
import type { Face } from './face';

/** Name of whoever stands at the open stop, for lines whose speaker has no name in the script. */
export const COMPANY = 'company';

interface Stop {
    id: string;
    /** Its place in the scene. */
    at: Vector3;
    /** Height of the ground there. */
    floor: number;
    /** Scene units in a metre. */
    metre: number;
    /** How near to it somebody must stand to be the one it is about, in metres. */
    within: number;
    /** What the eye goes to. */
    look: Vector3;
    /** Only a figure of this kind may step out of a crowd. */
    kind?: string;
}

export const company = {
    /** The open stop, null while the player walks. */
    stop: null as Stop | null,
    face: null as Face | null,
    /** Whether he can turn to the player. Whoever sits or writes stays as he is. */
    turns: false,
    /** Nobody stands there: the stop is about a thing. */
    nobody: false,
    /** Somebody out of a crowd may step in, if he stands near enough. The nearest one is taken. */
    asking: false,
    offer: null as { gap: number; step: () => void } | null,
    /** The picture of his face, as long as it stands: nobody out of a crowd walks through it. `wide` is half its width a metre off. */
    view: null as { eye: Vector3; at: Vector3; wide: number } | null,
};

/** How near that is for a stop that names nobody. */
export const BESIDE = .95;

/** The name under which one of a crowd speaks at a stop. */
export const guestOf = (stop: string) => `guest-${stop}`;

/** Offers one of a crowd for the open stop. */
export function offer(gap: number, kind: string, step: () => void) {
    if (company.stop && company.asking && (company.stop.kind ?? kind) === kind && gap < company.stop.within && gap < (company.offer?.gap ?? Infinity)) company.offer = { gap, step };
}

/** `lincoln` and `lincoln-indoors` are both Abraham Lincoln. `names` are parted by spaces. */
export const goesBy = (names: string, who: string) => names.split(' ').some(name => name === who || who.startsWith(`${name}-`) || `-${name}-`.includes(`-${who}-`));
