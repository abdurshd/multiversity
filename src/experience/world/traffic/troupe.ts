import type { ClipName } from '../../people/clips';
import type { Live, Member } from '../../people/Crowd';
import type { Hands } from './hands';
import type { Stock } from './stock';
import type { Puffs } from './puffs';
import type { Ground } from '../../audio/sound';
import type { Mover } from '../../walk/walkState';

export interface Setting {
    metre: number; floor: number;
    stock: Stock; puffs: Puffs;
    ground: Ground;
    /** Hands of a kind of figure in a motion; null until the figure is there. */
    hands: (kind: string, clip: ClipName) => Hands | null;
}

/** People and things that act together. All troupes of a street are drawn as one crowd and one stock. */
export interface Troupe {
    members: Member[];
    clips?: ClipName[];
    /** What the player cannot walk through. */
    movers?: Mover[];
    /** Kinds and motions whose hands hold something. */
    holds?: [string, ClipName][];
    run: (live: Live[], first: number, now: number, dt: number) => void;
}
