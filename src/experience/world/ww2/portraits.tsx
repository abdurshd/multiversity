import type { Vec3 } from '../../types';
import type { ClipName } from '../../people/clips';
import { Notable } from '../../people/Figures';

type Officer = 'churchill' | 'roosevelt' | 'eisenhower' | 'montgomery' | 'rommel';
type Gesture = 'rest' | 'papers' | 'speech';

const motions: Record<Gesture, ClipName> = { rest: 'wait', papers: 'think', speech: 'talk' };

export function Portrait({ officer, position, facing = 0, gesture = 'rest' }: {
    officer: Officer; position: Vec3; facing?: number; gesture?: Gesture;
}) {
    return <Notable model={officer} at={position} facing={facing} metre={2.9} clip={motions[gesture]} talking={gesture === 'speech'} />;
}
