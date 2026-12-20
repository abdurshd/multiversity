import { useEffect, useRef } from 'react';
import { ArrowRight, Check, Compass, Landmark, Minus, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCurrentBeat, useExperience } from '../store';
import { useTimurNavigation } from './timurNavigation';
import { useNarrate } from './useNarrate';

export function TimurExplore() {
    const { t } = useTranslation('experience-timur-legacy');
    const beat = useCurrentBeat();
    const activeId = useExperience(s => s.activeHotspotId);
    const visited = useExperience(s => s.visitedHotspots);
    const open = useExperience(s => s.openHotspot);
    const visit = useExperience(s => s.visitHotspot);
    const choose = useExperience(s => s.choose);
    const request = useTimurNavigation(s => s.request);
    const closeRef = useRef<HTMLButtonElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const previousId = useRef<string | null>(null);

    useEffect(() => {
        if (activeId) (closeRef.current ?? headingRef.current)?.focus({ preventScroll: true });
        else if (previousId.current) document.getElementById(`timur-landmark-${previousId.current}`)?.focus({ preventScroll: true });
        previousId.current = activeId;
    }, [activeId]);

    useEffect(() => {
        const dismiss = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && activeId) open(null);
        };
        window.addEventListener('keydown', dismiss);
        return () => window.removeEventListener('keydown', dismiss);
    }, [activeId, open]);

    useNarrate(beat?.kind === 'explore' ? beat.hotspots.find(item => item.id === activeId)?.description : undefined);

    if (beat?.kind !== 'explore') return null;
    const hotspot = beat.hotspots.find(item => item.id === activeId);
    const council = beat.hotspots.find(item => item.advancesTo);
    const destination = hotspot?.advancesTo;
    const openSite = (id: string) => { visit(id); open(id); };

    return <>
        <header className="timur-objective">
            <p>{t('exploration.location')}</p>
            <h2>{t('exploration.objective')}</h2>
        </header>
        <nav className="timur-camera" aria-label={t('exploration.camera')}>
            <button type="button" onClick={() => request('out')} aria-label={t('exploration.zoomOut')}><Minus size={17} /></button>
            <button type="button" onClick={() => { open(null); request('overview'); }} aria-label={t('exploration.overview')}><Compass size={17} /></button>
            <button type="button" onClick={() => request('in')} aria-label={t('exploration.zoomIn')}><Plus size={17} /></button>
        </nav>
        <section className="timur-discovery" aria-label={t('exploration.landmarks')}>
            {hotspot ? <article className="timur-lore" aria-labelledby="timur-lore-title">
                <div className="timur-lore-heading">
                    <h3 id="timur-lore-title" ref={headingRef} tabIndex={-1}>{hotspot.title}</h3>
                    <button type="button" ref={closeRef} onClick={() => open(null)} aria-label={t('exploration.close')}><X size={18} /></button>
                </div>
                <p className="timur-description">{hotspot.description}
                    {['registan','mosque','council'].includes(hotspot.id) &&
                        <span className="timur-annotation">{t('fieldNotes.'+hotspot.id)}</span>}
                </p>
                {destination && <button type="button" className="timur-continue" onClick={() => choose(hotspot.effects, undefined, destination)}>
                    {t('exploration.continue')} <ArrowRight size={19} aria-hidden="true" />
                </button>}
            </article> : <div className="timur-landmarks">
                {beat.hotspots.filter(item => !item.advancesTo).map(item => <button key={item.id} type="button"
                    id={`timur-landmark-${item.id}`} className="timur-landmark" onClick={() => openSite(item.id)}>
                    {visited.includes(item.id) ? <Check size={17} aria-label={t('exploration.visited')} /> : <Landmark size={17} aria-hidden="true" />}
                    <strong>{item.label}</strong>
                </button>)}
                {council && <button type="button" id={`timur-landmark-${council.id}`} className="timur-continue" onClick={() => openSite(council.id)}>
                    {t('exploration.council')} <ArrowRight size={19} aria-hidden="true" />
                </button>}
            </div>}
        </section>
    </>;
}
