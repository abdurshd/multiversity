import { useMemo } from 'react';
import { getLikeness, type Likeness } from './profiles';

export function useLikeness(id: string, skin?: string): Likeness {
    return useMemo(() => getLikeness({ id, skin }), [id, skin]);
}
