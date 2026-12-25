/* What the director asks of one person for a moment: a gesture and a look on the face. Read every frame by Person.tsx. */
import type { ClipName } from './clips';
import type { Face, Mood } from './face';

export const acting = {
    face: null as Face | null,
    clip: null as ClipName | null,
    mood: undefined as Mood | undefined,
};

/** Whoever stands with empty hands and nothing to do can make a gesture; a rider, a writer or a sitting man cannot. */
export const AT_EASE = new Set<ClipName>(['idle', 'breathe', 'look', 'wait', 'listen', 'nod', 'think', 'talk', 'talk2', 'present', 'argue', 'urge']);
