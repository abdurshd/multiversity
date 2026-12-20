import { SceneNotes } from "./SceneNotes";
import { Evidence, ReviewSources } from '../story/FieldNotes';
import { Coach } from './Coach';
import { finishLesson } from '../tutorial';
import { HistoryGauge } from './DispatchScene';
import { useEffect, useRef, useState } from 'react';
import { Aperture, ArrowRight, Check, FileText, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCurrentBeat, useExperience } from '../store';
import { unionChoose, unionContinue, unionNarration, useUnionCamera } from './unionActions';
import { useNarrateLines } from './useNarrate';
import './union.css';

const causes: Record<string, string[]> = {
    compact: ['association', 'supply', 'rights', 'coordination'],
    protected: ['sovereign', 'supply', 'rights', 'coordination'],
    fragmented: ['local', 'defer', 'rival'],
};

const replies: Record<string, string[]> = {
    distribution: ['supply', 'local'],
    december: ['rights', 'defer'],
    safety: ['sovereign', 'association'],
    departure: ['coordination', 'rival'],
};

export function UnionOverlay() {
    const { t } = useTranslation('experience-ussr-collapse');
    const beat = useCurrentBeat();
    const s = useExperience();
    const request = useUnionCamera(state => state.request);
    const [reading,setReading]=useState(false);
    const [selection, setSelection] = useState<{ beatId: string; optionId: string }>();
    const [replyHeard, setReplyHeard] = useState<string>();
    const heading = useRef<HTMLHeadingElement>(null);
    const scroll = useRef<HTMLDivElement>(null);
    const reportButtons = useRef<Record<string, HTMLButtonElement | null>>({});
    const lastReport = useRef<string | null>(null);
    const reports = beat?.kind === 'explore' ? beat.hotspots.filter(h => !h.advancesTo) : [];
    const report = reports.find(h => h.id === s.activeHotspotId);
    const reportId = report?.id;
    useEffect(() => {
        scroll.current?.scrollTo(0, 0);
        if (s.phase === 'explore' && !reportId && lastReport.current) {
            (reportButtons.current[lastReport.current] ?? heading.current)?.focus({ preventScroll: true });
        } else {
            heading.current?.focus({ preventScroll: true });
        }
        lastReport.current = reportId ?? null;
    }, [s.beatId, s.phase, s.narrationIndex, reportId]);

    const selected = beat?.kind === 'choice' && selection?.beatId === beat.id
        ? beat.options.find(option => option.id === selection.optionId)
        : undefined;
    const reply = (replies[beat?.id ?? ''] ?? []).find(flag => s.flags.includes(flag));
    const replyText = reply ? t(`ui.consequences.${reply}`) : undefined;
    // the voice first tells what the last decision led to, then reads what is on the page
    const page = !beat ? undefined
        : s.phase === 'cinematic' && beat.kind === 'cinematic' ? beat.narration[s.narrationIndex]?.text
            : s.phase === 'explore' ? report?.description
                : s.phase === 'choice' && beat.kind === 'choice' ? (selected ? `${selected.label}. ${selected.description}` : beat.prompt)
                    : undefined;
    const opensBeat = !selected && !report && s.narrationIndex === 0 && replyHeard !== beat?.id;
    const spoken = [opensBeat && s.phase !== 'ending' && s.phase !== 'loading' ? replyText : undefined, page]
        .filter((line): line is string => Boolean(line));
    useNarrateLines(!reading && spoken.length ? spoken : undefined);

    if (!s.script || !beat) return null;

    const closeReport = () => {
        s.openHotspot(null);
    };
    const title = report?.title ?? (
        s.phase === 'loading' ? s.script.title
            : s.phase === 'ending' ? s.ending?.title
                : beat.kind === 'cinematic' ? t(`ui.headings.${beat.id}.${s.narrationIndex}`)
                    : beat.kind === 'choice' ? beat.title : beat.kind === 'explore' ? beat.prompt : s.script.title
    );
    const date = s.phase === 'ending' ? t(s.ending?.id === 'record' ? 'ui.historical' : 'ui.dates.departure')
        : s.phase === 'loading' ? t('ui.dates.opening') : t(`ui.dates.${beat.id}`);
    const outcomeFlags = (causes[s.ending?.id ?? ''] ?? []).filter(flag => s.flags.includes(flag));

    return <div className="union-ui">
        {(s.phase === 'choice' || s.phase === 'explore') && !report && <details key={beat.id} className="union-camera-tools">
            <summary aria-label={t('ui.camera')} title={t('ui.camera')}><Aperture aria-hidden="true" /></summary>
            <nav aria-label={t('ui.camera')}>
                {(['left', 'right', 'in', 'out', 'overview'] as const).map((control, index) =>
                    <button key={control} type="button" onClick={() => request(control)} aria-label={t(`ui.${control}`)}
                        title={t(`ui.${control}`)}>{['↶', '↷', '+', '−', '⌂'][index]}</button>)}
            </nav>
        </details>}
        <section
            className={`union-panel union-${s.phase}${report ? ' union-reading' : ''}`}
            onKeyDown={event => { if (event.key === 'Escape' && report) { event.preventDefault(); closeReport(); } }}
            aria-labelledby="union-scene-heading"
        >
            <div className="union-content" ref={scroll}>
                {(s.phase==="cinematic" || (beat.id==="winter" && !report)) && <SceneNotes reading={reading} setReading={setReading}/>}
                <header className="union-header">
                    <span className="union-eyebrow">{report ? t('ui.dispatch') : date}</span>
                    <h1 id="union-scene-heading" ref={heading} tabIndex={-1}>{title}</h1>
                </header>
                {s.phase === 'loading' && <p>{t('ui.intro')}</p>}
                {s.phase === 'cinematic' && beat.kind === 'cinematic' && <p>{beat.narration[s.narrationIndex]?.text}</p>}
                {replyText && <p className="union-reply">{replyText}</p>}
                {s.phase === 'explore' && (report ? <p className="union-report-copy">{report.description}</p> : <>
                    <p className="union-muted">{t('ui.inspect')}</p>
                    <div className="union-reports">
                        {reports.map(h => <button key={h.id} ref={node => { reportButtons.current[h.id] = node; }} type="button"
                            onClick={() => { setReplyHeard(beat.id); s.visitHotspot(h.id); s.openHotspot(h.id); }}>
                            {s.visitedHotspots.includes(h.id) ? <Check aria-label={t('ui.reviewed')} /> : <FileText aria-hidden="true" />}
                            {h.label}
                        </button>)}
                    </div>
                </>)}
                {s.phase === 'choice' && beat.kind === 'choice' && <>
                    <Coach topic={beat.options.some(o=>o.historical) ? 'choice' : 'fictional'}/>
                    <p className="union-question">{beat.prompt}</p>
                    <ReviewSources/><fieldset className="union-options" aria-label={beat.prompt}>
                        {beat.options.map(o => <label key={o.id} className={o.id === 'record' ? 'union-record' : undefined}>
                            <input type="radio" name={`union-${beat.id}`} value={o.id} checked={selected?.id === o.id}
                                onChange={() => { setReplyHeard(beat.id); setSelection({ beatId: beat.id, optionId: o.id }); }} />
                            <span><strong>{o.label}</strong>{o.historical && <small>◆ {t('components-experience:dispatch.history')}</small>}<small>{o.description}</small><Evidence option={o.id}/></span>
                        </label>)}
                    </fieldset>
                </>}
                {s.phase === 'ending' && s.ending && <>
                    <HistoryGauge/><Coach topic="ending" paths/>
                    <p className="union-subtitle">{s.ending.subtitle}</p>
                    {s.ending.id === 'fragmented' && outcomeFlags.length === 0
                        ? <p>{t('ui.endingWithoutChoices')}</p>
                        : s.ending.epilogue.map((line, i) => <p key={i}>{line.text}</p>)}
                    {outcomeFlags.length > 0 && <ul className="union-outcomes">
                        {outcomeFlags.map(flag => <li key={flag}>{t(`ui.consequences.${flag}`)}</li>)}
                    </ul>}
                    {s.decisions.length > 0 && <details>
                        <summary onClick={()=>finishLesson('ending')}>{t('ui.decisions')}</summary>
                        <ul className="union-trail">{s.decisions.map(decision => {
                            const choice = s.script?.beats[decision.beatId];
                            if (choice?.kind !== 'choice') return null;
                            const option = choice.options.find(item => item.id === decision.optionId);
                            if (!option) return null;
                            const checkpoint = s.checkpoints.findIndex(item => item.beatId === decision.beatId);
                            return <li key={decision.beatId}>{checkpoint < 0 ? option.label : <button type="button"
                                onClick={() => { setSelection(undefined); s.rewindTo(checkpoint); }}>
                                {t('ui.revisit', { decision: option.label })}
                            </button>}</li>;
                        })}</ul>
                    </details>}
                    <details><summary>{t('ui.sources')}</summary><ul>
                        <li><a href="https://www.refworld.org/legal/legislation/cis/1991/150189" target="_blank" rel="noreferrer">{t('ui.alma')}</a></li>
                        <li><a href="https://www.rada.gov.ua/en/print/230954.html" target="_blank" rel="noreferrer">{t('ui.ukraine')}</a></li>
                        <li><a href="https://history.state.gov/departmenthistory/short-history/berlinwall" target="_blank" rel="noreferrer">{t('ui.resignation')}</a></li>
                        <li><a href="https://www.imf.org/external/pubs/ft/ar/archive/pdf/ar1992.pdf" target="_blank" rel="noreferrer">{t('ui.economy')}</a></li>
                    </ul></details>
                </>}
            </div>
            <footer className="union-actions">
                {s.phase === 'loading' && <button className="union-primary" onClick={() => { if (useExperience.getState().phase === 'loading') s.begin(); }}>{t('ui.begin')} <ArrowRight /></button>}
                {s.phase === 'cinematic' && <button className="union-primary" onClick={() => unionNarration(beat.id, s.narrationIndex)}>{t('ui.next')} <ArrowRight /></button>}
                {s.phase === 'explore' && (report
                    ? <button className="union-primary" onClick={closeReport}><X /> {t('ui.close')}</button>
                    : <button className="union-primary" onClick={() => unionContinue(beat.id)}>{t('ui.meeting')} <ArrowRight /></button>)}
                {s.phase === 'choice' && <button className="union-primary" disabled={!selected}
                    onClick={() => { if (selected && unionChoose(beat.id, selected.id)) setSelection(undefined); }}>
                    {t(selected?.id === 'record' ? 'ui.openRecord' : 'ui.confirm')} <ArrowRight />
                </button>}
                {s.phase === 'ending' && <button className="union-primary" onClick={() => { setSelection(undefined); s.reset(); }}>{t('ui.replay')} <ArrowRight /></button>}
            </footer>
        </section>
    </div>;
}
