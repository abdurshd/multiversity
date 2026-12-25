import { useLayoutEffect } from 'react';
import { useExperience } from '../store';

/** A cinematic opened directly can still lead to its matching epilogue. The page itself is the common one. */
export function RussiaEnding() {
    const beatId = useExperience(s => s.beatId);
    useLayoutEffect(() => {
        if (beatId !== 'charter' && beatId !== 'truce') return;
        const { flags, addFlags } = useExperience.getState();
        const outcome = `russia:${beatId}`;
        if (!flags.includes(outcome)) addFlags([outcome]);
    }, [beatId]);
    return null;
}
