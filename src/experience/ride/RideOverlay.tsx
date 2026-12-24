/* The page over a ride: one line at the start, a few words on the way, and what is said on arrival. */
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCurrentBeat, useExperience } from '../store';
import type { RideBeat } from '../types';
import { useNarrate } from '../ui/useNarrate';
import { useRideView } from './run';

function Arrival({ beat }: { beat: RideBeat }) {
    const { t } = useTranslation('components-experience');
    const index = useExperience(s => s.narrationIndex), time = useExperience(s => s.rideTime), advance = useExperience(s => s.advanceNarration);
    const lines = time ? beat.arrivals[time].narration : [], line = lines[index];
    const timer = useRef<number | null>(null);
    const spoken = useNarrate(line?.text, line?.speaker, () => { timer.current = window.setTimeout(() => useExperience.getState().advanceNarration(), 650); });
    useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, [index]);
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return;
            const target = event.target as HTMLElement | null;
            if (target?.closest('button, a, select, input')) return;
            event.preventDefault();
            useExperience.getState().advanceNarration();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);
    if (!line) return null;
    return <div className="mv-caption-dock">
        <button type="button" className="mv-subtitle" key={index} onClick={() => advance()} aria-label={t('cinematic.next')} aria-describedby="mv-current-line">
            <span aria-hidden="true" className="line-meter" style={{ width: (index + 1) / lines.length * 100 + '%' }} />
            <span className="mv-subtitle-copy" id="mv-current-line" aria-live="polite">
                {line.speaker && <span className="mv-kicker">{line.speaker}</span>}
                <span className="mv-narration">{line.text}</span>
            </span>
            <span className="mv-subtitle-next" data-speaking={spoken === 'speaking'} aria-hidden="true">{spoken === 'speaking' ? <i /> : '▸'}</span>
        </button>
    </div>;
}

/** Words heard on the way; they come and go by themselves. */
function Call({ beat }: { beat: RideBeat }) {
    const n = useRideView(s => beat.calls.filter(call => call.at <= s.done).length - 1), line = beat.calls[n];
    const [gone, setGone] = useState(-1);
    useNarrate(line?.text, line?.speaker);
    useEffect(() => {
        if (!line) return;
        const timer = window.setTimeout(() => setGone(n), 2800 + line.text.length * 55);
        return () => window.clearTimeout(timer);
    }, [n, line]);
    if (!line || gone >= n) return null;
    return <p className="ride-call" key={n} aria-live="polite">{line.speaker && <span className="mv-kicker">{line.speaker}</span>}{line.text}</p>;
}

export function RideOverlay() {
    const { t } = useTranslation('components-experience');
    const beat = useCurrentBeat(), arrived = useExperience(s => s.rideTime !== null), skip = useExperience(s => s.skipRide), steered = useRideView(s => s.steered);
    const [read, setRead] = useState(false);
    // the first line stays until the player has the reins, but not for ever
    useEffect(() => {
        const timer = window.setTimeout(() => setRead(true), steered ? 2600 : 11000);
        return () => window.clearTimeout(timer);
    }, [steered]);
    if (beat?.kind !== 'ride') return null;
    return <>
        <button type="button" onClick={skip} className="experience-skip mv-secondary">{t('cinematic.skip_ride')}</button>
        {arrived ? <Arrival beat={beat} /> : read ? <Call beat={beat} /> : <p className="ride-call">{beat.prompt}</p>}
    </>;
}
