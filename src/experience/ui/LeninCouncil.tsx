import { SceneNotes } from "./SceneNotes";
import { Evidence, ReviewSources } from '../story/FieldNotes';
import { Coach } from './Coach';
import { finishLesson } from '../tutorial';
import { HistoryGauge } from './DispatchScene';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { sound } from '../audio/sound';
import { useCurrentBeat, useExperience } from '../store';
import type { Beat, EndingDef, ExperienceScript } from '../types';
import { useNarrate } from './useNarrate';
import './lenin.css';

export function LeninCouncil() {
    const beat = useCurrentBeat();
    return beat && (beat.kind === 'explore' || beat.kind === 'choice') ? <CouncilSheet key={beat.id} beat={beat} /> : null;
}

function CouncilSheet({ beat }: { beat: Extract<Beat, { kind: 'explore' | 'choice' }> }) {
    const { t } = useTranslation('experience-lenin-revolution');
    const active = useExperience((s) => s.activeHotspotId);
    const visited = useExperience((s) => s.visitedHotspots);
    const [selected, setSelected] = useState<string | null>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const previous = useRef<string | null>(null);
    const openId = active ?? selected;
    const close = (event?: KeyboardEvent<HTMLElement>) => {
        if (event && (event.key !== 'Escape' || !openId)) return;
        if (event) event.stopPropagation();
        if (active) useExperience.getState().openHotspot(null);
        else setSelected(null);
    };

    useEffect(() => {
        if (panel.current) panel.current.scrollTop = 0;
        if (openId) heading.current?.focus({ preventScroll: true });
        else if (previous.current) document.getElementById(`lenin-${previous.current}`)?.focus({ preventScroll: true });
        previous.current = openId;
    }, [openId]);

    const hotspot = beat.kind === 'explore' ? beat.hotspots.find((spot) => spot.id === active) : undefined;
    const option = beat.kind === 'choice' ? beat.options.find((item) => item.id === selected) : undefined;
    const next = hotspot?.advancesTo;
    useNarrate(hotspot?.description ?? (option ? `${option.label}. ${option.description}` : beat.kind === 'choice' ? beat.prompt : undefined),
        hotspot?.speaker);
    const title = beat.kind === 'explore' ? t('ui.places') : beat.title;
    const choose = () => {
        const state = useExperience.getState();
        if (!option || state.beatId !== beat.id) return;
        sound.cue('choose');
        state.choose(option.effects, option.flags, option.next, option.id);
    };
    return <section className="lenin-council" aria-label={title} onKeyDown={close}>
        <div ref={panel} className="lenin-panel">
            {beat.kind==='choice' && <Coach topic={beat.options.some(o=>o.historical) ? 'choice' : 'fictional'}/>}
            {hotspot || option ? <>
                <p className="lenin-eyebrow">{hotspot?.label ?? title}</p>
                <h2 ref={heading} tabIndex={-1}>{hotspot?.title ?? option?.label}</h2>
                <p className="lenin-description">{hotspot?.description ?? option?.description}</p>
                <div className="lenin-actions">
                    <button type="button" className={next || option ? 'lenin-secondary' : 'lenin-primary'} onClick={() => close()}>
                        {hotspot ? t('ui.back') : t('ui.cancel')}
                    </button>
                    {next && <button type="button" className="lenin-primary" onClick={() => useExperience.getState().gotoBeat(next)}>
                        {t('ui.continue')} <span aria-hidden="true">→</span>
                    </button>}
                    {option && <button type="button" className="lenin-primary" onClick={choose}>
                        {t('ui.confirm')} <span aria-hidden="true">→</span>
                    </button>}
                </div>
            </> : <>
                <h2>{title}</h2>
                <p className="lenin-description">{beat.prompt}</p>
                {beat.kind==='choice' && <ReviewSources/>}<div className={beat.kind === 'explore' ? 'lenin-places' : 'lenin-options'}>
                    {beat.kind === 'explore' ? beat.hotspots.map((spot) => {
                        const read = visited.includes(spot.id);
                        return <button type="button" id={`lenin-${spot.id}`} key={spot.id}
                            className={spot.advancesTo ? 'lenin-primary lenin-destination' : 'lenin-place'}
                            onClick={() => {
                                const store = useExperience.getState();
                                store.visitHotspot(spot.id);
                                store.openHotspot(spot.id);
                            }}>
                            <strong>{spot.label}</strong>
                            <span className="lenin-row-end" aria-hidden="true">{spot.advancesTo ? '→' : read ? '✓' : '↗'}</span>
                            {read && <span className="sr-only"> · {t('ui.visited')}</span>}
                        </button>;
                    }) : beat.options.map((item) => <button type="button" id={`lenin-${item.id}`} key={item.id}
                        className="lenin-option" onClick={() => setSelected(item.id)}>
                        <span>
                            <strong>{item.label}</strong>
                            {item.historical && <span className="lenin-historical">◆ {t('ui.historical')}</span>}
                            <span className="lenin-tradeoff">{item.description}</span><Evidence option={item.id}/>
                        </span>
                        <span className="lenin-row-end" aria-hidden="true">→</span>
                    </button>)}
                </div>
            </>}
        </div>
    </section>;
}

function DecisionSummary() {
    const { t } = useTranslation('experience-lenin-revolution');
    const script = useExperience((s) => s.script);
    const decisions = useExperience((s) => s.decisions);
    const labels = decisions.flatMap(({ beatId, optionId }) => {
        const beat = script?.beats[beatId];
        if (beat?.kind !== 'choice') return [];
        const option = beat.options.find((item) => item.id === optionId);
        return option ? [{ id: beatId, label: option.label }] : [];
    });
    if (!labels.length) return null;
    return <div className="lenin-decisions">
        <p className="lenin-eyebrow">{t('ui.commitments')}</p>
        <ul>{labels.map(({ id, label }) => <li key={id}>{label}</li>)}</ul>
    </div>;
}

function Opening({ script }: { script: ExperienceScript }) {
    const { t } = useTranslation('experience-lenin-revolution');
    const button = useRef<HTMLButtonElement>(null);
    useEffect(() => { button.current?.focus({ preventScroll: true }); }, []);
    return <section className="lenin-council lenin-opening" aria-labelledby="lenin-opening-title">
        <div className="lenin-panel">
            <p className="lenin-eyebrow">{script.era}</p>
            <h1 id="lenin-opening-title">{script.title}</h1>
            <p className="lenin-description">{t('ui.start')}</p>
            <button ref={button} type="button" className="lenin-primary" onClick={() => {
                sound.unlock();
                sound.cue('choose');
                useExperience.getState().begin();
            }}>{t('ui.enter')} <span aria-hidden="true">→</span></button>
        </div>
    </section>;
}

function Narration({ beat }: { beat: Extract<Beat, { kind: 'cinematic' }> }) {
    const { t } = useTranslation('experience-lenin-revolution');
    const index = useExperience((s) => s.narrationIndex);
    const heading = useRef<HTMLHeadingElement>(null);
    const [reading,setReading]=useState(false);
    const closing = beat.id === 'reflection';
    useNarrate(reading?undefined:beat.narration[index]?.text, beat.narration[index]?.speaker);
    useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [beat.id]);
    return <section className="lenin-council lenin-narration" aria-labelledby="lenin-caption-title">
        <div className="lenin-panel">
            <SceneNotes reading={reading} setReading={setReading}/>
            <div className="lenin-caption-copy" key={index} aria-live="polite">
                <h2 ref={heading} tabIndex={-1} id="lenin-caption-title">{t(`ui.scenes.${beat.id}.${index}`)}</h2>
                <p className="lenin-description">{beat.narration[index]?.text}</p>
            </div>
            {closing && <DecisionSummary />}
            <button type="button" className="lenin-primary" onClick={() => {
                const state = useExperience.getState();
                if (state.beatId === beat.id && state.narrationIndex === index) state.advanceNarration();
            }}>{t(closing ? 'ui.seeEnding' : 'ui.next')} <span aria-hidden="true">→</span></button>
        </div>
    </section>;
}

function Outcome({ ending, script }: { ending: EndingDef; script: ExperienceScript }) {
    const { t } = useTranslation('experience-lenin-revolution');
    const checkpoints = useExperience((s) => s.checkpoints);
    const discovered = useExperience((s) => s.discovered);
    const first = useRef<HTMLHeadingElement>(null);
    useEffect(() => { first.current?.focus({ preventScroll: true }); }, [ending.id]);
    const nearest = checkpoints.length - 1;
    const nearestBeat = script.beats[checkpoints[nearest]?.beatId];
    return <section className={`lenin-council lenin-outcome lenin-outcome-${ending.id}`} aria-labelledby="lenin-outcome-title">
        <div className="lenin-panel">
            <p className="lenin-eyebrow">{t(`ui.marks.${ending.id}`)}</p>
            <h1 ref={first} tabIndex={-1} id="lenin-outcome-title">{ending.title}</h1>
            <HistoryGauge/><Coach topic="ending" paths/>
                    {ending.epilogue.map((line) => <p className="lenin-description" key={line.text}>{line.text}</p>)}
            <DecisionSummary />
            <button type="button" className="lenin-primary" onClick={() => {
                const state = useExperience.getState();
                finishLesson('ending');
                if (nearest >= 0) state.rewindTo(nearest);
                else state.reset();
            }}>
                {nearestBeat?.kind === 'choice' ? t('ui.rewindTo', { choice: nearestBeat.title }) : t('ui.restart')}
                <span aria-hidden="true">{nearest >= 0 ? '↶' : '→'}</span>
            </button>
            <details className="lenin-replays">
                <summary onClick={()=>finishLesson('ending')}>{t('ui.outcomes')}</summary>
                <ul>{script.endings.filter((item) => discovered.includes(item.id)).map((item) => <li key={item.id}>{item.title}</li>)}</ul>
                {nearest >= 0 && <div className="lenin-replay-links">
                    {checkpoints.slice(0, nearest).map(({ beatId }, i) => {
                        const beat = script.beats[beatId];
                        return beat?.kind === 'choice' && <button type="button" key={beatId} className="lenin-secondary"
                            onClick={() => useExperience.getState().rewindTo(i)}>{t('ui.rewindTo', { choice: beat.title })}</button>;
                    })}
                    <button type="button" className="lenin-secondary" onClick={() => useExperience.getState().reset()}>{t('ui.restart')}</button>
                </div>}
            </details>
        </div>
    </section>;
}

export function LeninStory() {
    const script = useExperience((s) => s.script);
    const phase = useExperience((s) => s.phase);
    const ending = useExperience((s) => s.ending);
    const beat = useCurrentBeat();
    const dispatchPending=useExperience(s=>s.dispatchPending || (s.phase==='choice' && s.survey) || (s.phase==='ending' && !s.recordOpen));
    if (dispatchPending || script?.chapterId !== 'lenin-revolution') return null;
    if (phase === 'loading') return <Opening script={script} />;
    if (phase === 'ending' && ending) return <Outcome key={ending.id} ending={ending} script={script} />;
    if (phase === 'cinematic' && beat?.kind === 'cinematic') return <Narration beat={beat} />;
    if (beat?.id === 'mandate') {
        const lenin = script.characters?.lenin;
        return lenin ? <div className="lenin-cast-name"><strong>{lenin.name}</strong><span>{lenin.role}</span></div> : null;
    }
    return null;
}
