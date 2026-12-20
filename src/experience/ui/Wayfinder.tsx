import { useEffect, useRef } from 'react';
import { Footprints, Map, MapPin, Check, Diamond } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useExperience } from '../store';
import { streets, useStreetBeat, useStreetView } from '../walk/streets';
import { dispatches } from '../dispatches';
import { useWalkHud, walkTo } from '../walk/walkState';

export function Wayfinder() {
    const { t } = useTranslation('components-experience');
    const beat = useStreetBeat();
    const ready = useWalkHud(s => s.ready);
    const open = useExperience(s => s.activeHotspotId);
    const visited = useExperience(s => s.visitedHotspots);
    const entry = useExperience(s => s.script && !s.decisions.length ? dispatches[s.script.chapterId] : null);
    const menu = useRef<HTMLDetailsElement>(null);
    // The overview belongs to this visit, never to the next city.
    useEffect(() => () => useStreetView.setState({ overhead: false }), []);
    if (beat?.kind !== 'explore' || open || (beat.walk && !ready)) return null;
    const toggle = streets[beat.environment];
    if (!toggle && !beat.walk) return null;
    const clue = beat.hotspots.find(h=>h.id===entry?.evidence && !visited.includes(h.id));
    const seen = beat.hotspots.filter(h => visited.includes(h.id)).length;
    return <div className="mv-wayfinder">
        {toggle && <button type="button" onClick={() => useStreetView.setState({ overhead: Boolean(beat.walk) })}>
            {beat.walk ? <Map size={17} /> : <Footprints size={17} />}
            {t(beat.walk ? 'walk.overview' : 'walk.on_foot')}
        </button>}
        {beat.walk && clue && <button className="mv-lead" type="button" onClick={()=>walkTo(clue.position[0],clue.position[2],clue.id)}>
            <span aria-hidden="true">{clue.icon}</span>{clue.label} →
        </button>}
        {beat.walk && <details ref={menu} onKeyDown={event => {
            if (event.key === 'Escape') event.currentTarget.open = false;
        }}>
            <summary><MapPin size={16} />{t('walk.places')} · {seen}/{beat.hotspots.length}</summary>
            <div>
                {beat.hotspots.map(spot => <button key={spot.id} type="button" data-next={!!spot.advancesTo}
                    onClick={() => {
                        if (menu.current) menu.current.open = false;
                        walkTo(spot.position[0], spot.position[2], spot.id);
                    }}>
                    {visited.includes(spot.id) ? <Check size={16} /> : spot.advancesTo ? <Diamond size={16} /> : <MapPin size={16} />}
                    {spot.label}
                </button>)}
            </div>
        </details>}
    </div>;
}
