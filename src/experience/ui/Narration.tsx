/* The name of a place, shown for a moment when the story arrives there. */
import { useEffect, useRef, useState, type RefObject } from 'react';
import { useStreetBeat } from '../walk/streets';

/** "MUNICH · 9 NOVEMBER 1923": shown for a few seconds whenever the story moves somewhere new. */
export function PlaceTitle({ told }: { /** The opening title has just named this place. */ told?: RefObject<boolean> }) {
    const beat = useStreetBeat();
    const place = beat && beat.kind !== 'ending' ? beat.place : undefined;
    const key = place ? `${place.title}|${place.subtitle ?? ''}` : '';
    const shown = useRef('');
    const [card, setCard] = useState<{ key: string; title: string; subtitle?: string } | null>(null);

    useEffect(() => {
        if (!place) { setCard(null); return; }
        if (shown.current !== key) {
            shown.current = key;
            if (told?.current) { told.current = false; return; }
            setCard({ key, ...place });
        }
        const timer = window.setTimeout(() => setCard((current) => (current?.key === key ? null : current)), 4200);
        return () => window.clearTimeout(timer);
        // `place` is a fresh object every render; the key carries its content
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    if (!card) return null;
    if(beat?.kind==='cinematic'&&beat.environment==='covid-hospital'&&beat.id==='intro')return null;
    return (
        <div className="mv-place-card" key={card.key} role="status">
            <strong>{card.title}</strong>
            {card.subtitle && <span>{card.subtitle}</span>}
        </div>
    );
}
