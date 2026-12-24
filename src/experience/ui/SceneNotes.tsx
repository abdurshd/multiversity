import { BookOpen, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SiteDialog from '../../components/common/SiteDialog';
import { useExperience } from '../store';
import './journal.css';

export function SceneNotes({
    reading,
    setReading,
    result,
}: {
    result?: boolean;
    reading: boolean;
    setReading: (open: boolean) => void;
}) {
    const { t, i18n } = useTranslation('components-experience');
    const script = useExperience((s) => s.script);
    const decisions = useExperience((s) => s.decisions);
    const beatId = useExperience((s) => s.beatId);
    if (!script) return null;
    const opening = 'experience-' + script.chapterId + ':journal.';
    const current = opening + 'scenes.' + beatId + '.';
    const onLocation = !result && i18n.exists(current + 'place');
    const prefix = onLocation ? current : opening;
    if (!i18n.exists(prefix + 'place')) return null;
    const hypothetical = ['ai-revolution', 'future-earth'].includes(script.chapterId);
    const origin = (historical?: boolean) =>
        t(
            hypothetical || historical === undefined
                ? 'journal.model'
                : historical
                  ? 'journal.record'
                  : 'journal.alternate',
        );
    return (
        <>
            {result ? (
                <button
                    type="button"
                    className="decision-origin"
                    onClick={() => setReading(true)}
                    aria-haspopup="dialog"
                >
                    <BookOpen size={15} aria-hidden /> {origin(decisions[decisions.length - 1]?.historical)} ·{' '}
                    {t('journal.choices')}
                </button>
            ) : (
                <div className="chronicle-ribbon scene-ribbon">
                    {(onLocation || beatId === script.startBeat || decisions.length > 0) && (
                        <span>
                            {onLocation || beatId === script.startBeat
                                ? t(prefix + 'place')
                                : t('journal.choices') + ' · ' + decisions.length}
                        </span>
                    )}
                    <button type="button" onClick={() => setReading(true)} aria-haspopup="dialog">
                        <BookOpen size={16} aria-hidden />
                        {t('journal.notes')}
                    </button>
                </div>
            )}
            {reading && (
                <SiteDialog title={t(prefix + 'place')} onClose={() => setReading(false)}>
                    <section className="chronicle-study scene-study" onKeyDown={(e) => e.stopPropagation()}>
                        <h3>{t(hypothetical ? 'journal.future' : 'journal.context')}</h3>
                        <p>{t(prefix + 'context')}</p>
                        <details>
                            <summary>{t(prefix + 'question')}</summary>
                            <p>{t(prefix + 'answer')}</p>
                        </details>
                        {decisions.length > 0 && <h3>{t('journal.choices')}</h3>}
                        {decisions
                            .slice()
                            .reverse()
                            .map(({ beatId, optionId, historical }, i) => {
                                const beat = script.beats[beatId];
                                if (beat?.kind !== 'choice') return null;
                                const option = beat.options.find((o) => o.id === optionId);
                                return (
                                    <article key={i}>
                                        <small>{origin(historical)}</small>
                                        <strong>{option?.label}</strong>
                                        {option?.description}
                                    </article>
                                );
                            })}
                        <small>{t('journal.scale')}</small>
                        <a target="_blank" rel="noreferrer" href={t(prefix + 'url')}>
                            {t(prefix + 'source')} <ExternalLink size={14} />
                        </a>
                    </section>
                </SiteDialog>
            )}
        </>
    );
}
