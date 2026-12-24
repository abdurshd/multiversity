import type { ClipName } from '../../people/clips';
import { Notable } from '../../people/Figures';
import type { Point } from './scenery';

type Officer = 'rhee' | 'kim' | 'truman' | 'macarthur' | 'peng';
type Gesture = 'wait' | 'read' | 'signal';

const motions: Record<Gesture, ClipName> = { wait: 'wait', read: 'think', signal: 'present' };

export function PeriodFigure({ id, at, facing = 0, gesture = 'wait' }: { id: Officer; at: Point; facing?: number; gesture?: Gesture }) {
    return <Notable model={id} at={at} facing={facing} metre={2.8} clip={motions[gesture]} talking={gesture === 'signal'} />;
}
