import { useExperience } from '../store';

/** The episode's name and its first place, over the first moving picture. */
export function OpeningTitle() {
    const title = useExperience(s => s.script?.title);
    const place = useExperience(s => {
        const beat = s.script?.beats[s.beatId];
        return beat && beat.kind !== 'ending' ? beat.place : undefined;
    });
    const era = useExperience(s => s.script?.era);
    return <div className="mv-opening" role="status">
        <strong>{title}</strong>
        <span>{place ? [place.title, place.subtitle].filter(Boolean).join(' · ') : era}</span>
    </div>;
}
