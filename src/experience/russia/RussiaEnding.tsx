import { Coach } from '../ui/Coach';
import { finishLesson } from '../tutorial';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { ArrowRight, ScrollText } from 'lucide-react';
import { useExperience } from '../store';
import { MultiversePanel } from '../ui/GameLayer';
import { articleFlag, PROPOSALS } from './negotiation';
import { HistoryGauge } from '../ui/DispatchScene';
import { useRussiaText } from './text';

export function RussiaEnding() {
    const t = useRussiaText();
    const beatId = useExperience(s => s.beatId);
    const ending = useExperience(s => s.phase === 'ending' && s.recordOpen ? s.ending : null);
    const script = useExperience(s => s.script);
    const flags = useExperience(s => s.flags);
    const reset = useExperience(s => s.reset);
    const heading = useRef<HTMLHeadingElement>(null);
    const record = useRef<HTMLDialogElement>(null);
    useLayoutEffect(() => {
        // A cinematic opened directly can still lead to its matching epilogue.
        if (beatId !== 'charter' && beatId !== 'truce') return;
        const { flags, addFlags } = useExperience.getState();
        const outcome = `russia:${beatId}`;
        if (!flags.includes(outcome)) addFlags([outcome]);
    }, [beatId]);
    useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [ending?.id]);
    if (!ending || !script) return null;
    const labels = [[t.standDown,t.guarded],[t.civic,t.officers],[t.abolition,t.defer]];
    const terms = PROPOSALS.flatMap((article, round) => {
        const index = article.findIndex(proposal => flags.includes(articleFlag(proposal.id)));
        return index < 0 ? [] : [labels[round][index]];
    });
    const close = () => record.current?.close();

    return <section className="russia-ending" data-outcome={ending.id} aria-labelledby="russia-ending-heading">
        <div className="russia-ending-sheet russia-sheet">
            <div className="russia-ending-copy">
                <h1 id="russia-ending-heading" ref={heading} tabIndex={-1}>{ending.title}</h1>
                <HistoryGauge/><Coach topic="ending"/>
                <p className="russia-ending-subtitle">{ending.subtitle}</p>
                {ending.epilogue.map((line, index) => <p key={index}>{line.text}</p>)}
                {terms.length > 0 && <div className="russia-terms">
                    <h2>{t.accordRecord}</h2>
                    <ul>{terms.map(term => <li key={term}>{term}</li>)}</ul>
                </div>}
            </div>
            <div className="russia-actions russia-panel-actions">
                <button className="russia-quiet" type="button" aria-haspopup="dialog" onClick={()=>{finishLesson('ending');record.current?.showModal();}}><ScrollText /> {t.worlds}</button>
                <button className="russia-primary" type="button" onClick={reset}>{t.replay} <ArrowRight /></button>
            </div>
        </div>
        <dialog className="mv-ending-dialog" ref={record} aria-label={t.worlds}>
            <header><h2>{t.worlds}</h2><button type="button" className="russia-quiet" onClick={close}>{t.close}</button></header>
            <MultiversePanel ending={ending} script={script} close={close} />
        </dialog>
    </section>;
}
