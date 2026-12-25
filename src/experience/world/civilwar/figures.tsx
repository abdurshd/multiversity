import type { Vec3 } from '../../types';
import type { ClipName } from '../../people/clips';
import { Extra, Notable } from '../../people/Figures';

type Person = 'lincoln' | 'lincoln-indoors' | 'douglass' | 'lee' | 'grant' | 'escort' | 'visitor';
type Gesture = 'listen' | 'speak' | 'sign' | 'oath' | 'walk' | 'rest';

const motions: Record<Gesture, ClipName> = { listen: 'listen', speak: 'talk', sign: 'think', oath: 'present', walk: 'stroll', rest: 'breathe' };

export function PeriodFigure({ person, position, facing = 0, scale = 1, gesture = 'listen' }: {
    person: Person; position: Vec3; facing?: number; scale?: number; gesture?: Gesture;
}) {
    const metre = 3.05 * scale, clip = motions[gesture];
    if (person === 'escort') return <Extra kind="civilwar" at={position} facing={facing} metre={metre} clip={gesture === 'walk' ? 'march' : 'breathe'} tint="#3d5570" />;
    if (person === 'visitor') return <Extra kind="victorian-man" at={position} facing={facing} metre={metre} clip={clip} tint="#4a3a44" />;
    return <Notable model={person} at={position} facing={facing} metre={metre} clip={clip} talking={gesture === 'speak' || gesture === 'oath'} watch={gesture !== 'walk'} />;
}
