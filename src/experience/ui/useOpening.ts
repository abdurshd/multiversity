import { useEffect, useRef, useState } from 'react';
import { useExperience } from '../store';

const LENGTH = 4700;

/** True while the episode's name stands over its first picture. Any key or click goes straight to the story. */
export function useOpening(ready: boolean): boolean {
    const phase = useExperience(s => s.phase);
    const first = useExperience(s => s.phase === 'cinematic' && s.beatId === s.script?.startBeat && !s.previousBeatId && s.narrationIndex === 0);
    // a link to one scene goes there without ceremony
    const direct = useRef(new URLSearchParams(window.location.search).has('beat'));
    const [over, setOver] = useState(false);
    if (phase === 'loading' && over) setOver(false);
    const showing = ready && first && !over && !direct.current;
    useEffect(() => {
        if (!showing) return;
        const end = () => setOver(true);
        const key = (event: KeyboardEvent) => {
            if (!['Enter', ' ', 'ArrowRight', 'Escape'].includes(event.key)) return;
            event.preventDefault();
            end();
        };
        const timer = window.setTimeout(end, LENGTH);
        window.addEventListener('keydown', key);
        window.addEventListener('pointerdown', end);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('keydown', key);
            window.removeEventListener('pointerdown', end);
        };
    }, [showing]);
    return showing;
}
