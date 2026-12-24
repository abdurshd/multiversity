/* Leaves the story for a moment to show where on Earth it happened, as the place stands today. */
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { loadExperienceTranslations } from '../../i18n';
import { voice } from '../audio/voice';
import type { Globe, MapStyle } from './globe';
import { PLACES, type PlaceId } from './places';
import './earth.css';

const degrees = (value: number, [positive, negative]: [string, string]) => `${Math.abs(value).toFixed(3)}° ${value < 0 ? negative : positive}`;

export default function RealPlace({ id, onClose }: { id: PlaceId; onClose: () => void }) {
    const { t } = useTranslation('experience-real-places');
    const place = PLACES[id];
    const host = useRef<HTMLDivElement>(null), back = useRef<HTMLButtonElement>(null), globe = useRef<Globe | undefined>(undefined);
    const [words, setWords] = useState(false);
    const [stage, setStage] = useState<'flying' | 'there' | 'failed'>('flying');
    const [style, setStyle] = useState<MapStyle>('satellite');

    useEffect(() => {
        let live = true;
        void loadExperienceTranslations('real-places').then(() => { if (live) setWords(true); });
        return () => { live = false; };
    }, []);

    useEffect(() => {
        const box = host.current;
        if (!box) return;
        let live = true;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const fine = window.innerWidth >= 768 && (navigator.hardwareConcurrency ?? 8) > 4;
        import('./globe')
            .then(({ openGlobe }) => live ? openGlobe(box, place, { still, fine, arrived: () => { if (live) setStage('there'); } }) : undefined)
            .then(opened => {
                if (live) globe.current = opened;
                else opened?.close();
            })
            .catch(() => { if (live) setStage('failed'); });
        return () => {
            live = false;
            globe.current?.close();
            globe.current = undefined;
        };
    }, [place]);

    // The story waits: its voice pauses and its keys stay out of reach.
    useEffect(() => {
        voice.hold(true);
        return () => voice.hold(false);
    }, []);
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
            if (event.key !== 'Tab') event.stopPropagation();
        };
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    }, [onClose]);
    useEffect(() => { if (words) back.current?.focus(); }, [words]);

    const choose = (next: MapStyle) => {
        setStyle(next);
        globe.current?.style(next);
    };

    return (
        <div className="earth" role="dialog" aria-modal="true" aria-label={words ? t('ui.title') : undefined}>
            <div ref={host} className="earth-globe"/>
            {words && <>
                <button ref={back} type="button" className="earth-back" onClick={onClose}><ArrowLeft size={18} aria-hidden="true"/>{t('ui.back')}</button>
                {stage !== 'failed' && <div className="earth-styles" role="group" aria-label={t('ui.layers')}>
                    {(['satellite', 'map'] as const).map(option => (
                        <button key={option} type="button" aria-pressed={style === option} onClick={() => choose(option)}>{t(`ui.${option}`)}</button>
                    ))}
                </div>}
                <div className="earth-card" data-stage={stage} role="status">
                    {stage === 'failed' ? <p>{t('ui.failed')}</p> : <>
                        <h2>{t(`places.${id}.name`)}</h2>
                        {stage === 'there' && <p>{t(`places.${id}.today`)}</p>}
                        <small>{degrees(place.lat, ['N', 'S'])}, {degrees(place.lon, ['E', 'W'])}</small>
                    </>}
                </div>
            </>}
            <p className="earth-credits">
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>, Overture Maps · Copernicus Sentinel-2 · NASA Blue Marble · Terrain Tiles (Mapzen, AWS) · <a href="https://cesium.com/platform/cesiumjs/" target="_blank" rel="noreferrer">CesiumJS</a>
            </p>
        </div>
    );
}
