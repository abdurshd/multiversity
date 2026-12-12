import { useTranslation } from 'react-i18next';
import { Coach } from '../ui/Coach';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, FileText, Flag, Landmark, LampDesk } from 'lucide-react';
import { useCurrentBeat, useExperience } from '../store';
import { Evidence, ReviewSources } from '../story/FieldNotes';
import { articleFlag, articleRounds, newNegotiation, negotiationOutcome, propose, PROPOSALS, reviseProposal, sealsBefore } from './negotiation';
import { useRussiaStaging } from './staging';
import { useRussiaText } from './text';
import { useNarrate } from '../ui/useNarrate';
import './russia.css';

const stationIcons = { monument: Landmark, regiments: Flag, documents: FileText, room: LampDesk };

export function RussianEmpireOverlay() {
    const beat = useCurrentBeat();
    if (beat?.kind === 'explore') return <SquareEvidence />;
    if (beat?.kind === 'choice' && beat.id === 'negotiation') return <Negotiation />;
    return null;
}

function SquareEvidence() {
    const t = useRussiaText();
    const beat = useCurrentBeat();
    const activeId = useExperience(s => s.activeHotspotId);
    const open = useExperience(s => s.openHotspot);
    const visit = useExperience(s => s.visitHotspot);
    const visited = useExperience(s => s.visitedHotspots);
    const choose = useExperience(s => s.choose);
    const close = useRef<HTMLButtonElement>(null);
    const last = useRef<string | null>(null);
    useEffect(() => {
        if (activeId) close.current?.focus({ preventScroll: true });
        else if (last.current) document.getElementById(`russia-${last.current}`)?.focus({ preventScroll: true });
        last.current = activeId;
    }, [activeId]);
    useEffect(() => {
        if (!activeId) return;
        const dismiss = (event: KeyboardEvent) => { if (event.key === 'Escape') open(null); };
        window.addEventListener('keydown', dismiss);
        return () => window.removeEventListener('keydown', dismiss);
    }, [activeId, open]);
    useNarrate(beat?.kind === 'explore' ? beat.hotspots.find(spot => spot.id === activeId)?.description : undefined);
    if (beat?.kind !== 'explore') return null;
    const station = beat.hotspots.find(spot => spot.id === activeId);

    return <section className="russia-dock" aria-label={t.evidence}>
        {station ? <article className="russia-lore russia-sheet" aria-labelledby="russia-evidence-heading">
            <h2 id="russia-evidence-heading">{station.title}</h2>
            <p>{station.description}</p>
            <div className="russia-actions">
                <button ref={close} className={station.advancesTo ? 'russia-quiet' : 'russia-primary'} onClick={() => open(null)}><ArrowLeft /> {t.back}</button>
                {station.advancesTo && <button className="russia-primary" onClick={() => {
                    if (station.advancesTo) choose(undefined, undefined, station.advancesTo);
                }}>{t.start} <ArrowRight /></button>}
            </div>
        </article> : <div className="russia-stations">
            {beat.hotspots.map(hotspot => {
                const Icon = stationIcons[hotspot.id as keyof typeof stationIcons] ?? Landmark;
                return <button id={`russia-${hotspot.id}`} key={hotspot.id}
                    className={hotspot.advancesTo ? 'russia-primary' : 'russia-station'}
                    data-visited={visited.includes(hotspot.id)}
                    onClick={() => { visit(hotspot.id); open(hotspot.id); }}>
                    <Icon aria-hidden="true" /> {hotspot.label}
                </button>;
            })}
        </div>}
    </section>;
}

function Negotiation() {
    const t = useRussiaText();
    const beat = useCurrentBeat();
    const choose = useExperience(s => s.choose);
    const [draft, setDraft] = useState<{ deal: ReturnType<typeof newNegotiation>; carried: readonly (string | undefined)[] }>({ deal: newNegotiation(), carried: [] });
    const [editing, setEditing] = useState<number | null>(null);
    const [selection, setSelection] = useState<number | null>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const body = useRef<HTMLDivElement>(null);
    const submitted = useRef(false);
    const { deal, carried } = draft;
    const { t: translate } = useTranslation('components-experience');
    const outcome = negotiationOutcome(deal);
    const round = editing ?? deal.round;
    const reviewing = editing === null && outcome !== null;

    useEffect(() => {
        body.current?.scrollTo({ top: 0 });
        heading.current?.focus({ preventScroll: true });
    }, [round, reviewing]);

    useEffect(() => {
        useRussiaStaging.setState({ round, selection });
        return () => useRussiaStaging.setState({ round: 0, selection: null });
    }, [round, selection]);

    const labels = [[t.standDown, t.guarded], [t.civic, t.officers], [t.abolition, t.defer]];
    const descriptions = [[t.standDownText, t.guardedText], [t.civicText, t.officersText], [t.abolitionText, t.deferText]];
    const result = beat?.kind === 'choice' ? beat.options.find(option => option.id === outcome) : undefined;
    // the voice reads the accord's result, the proposal being weighed, or the task before the first pick
    useNarrate(reviewing ? result && `${result.label}. ${result.description}`
        : selection !== null && labels[round]?.[selection] ? `${labels[round][selection]}. ${descriptions[round][selection]}`
            : beat?.kind === 'choice' && deal.round === 0 && editing === null ? beat.prompt : undefined);

    if (beat?.kind !== 'choice') return null;
    const articles = [t.round1, t.round2, t.round3];
    const budget = sealsBefore(deal, round);
    const replacing = editing === null && carried.length > round && deal.round < PROPOSALS.length;

    const revise = (index: number) => {
        setEditing(index);
        setSelection(PROPOSALS[index].findIndex(proposal => proposal.id === deal.choices[index]));
    };
    const advance = () => {
        if (selection === null || (PROPOSALS[round]?.[selection]?.cost ?? Infinity) > budget) return;
        setDraft(editing === null && !carried.length
            ? { deal: propose(deal, round, selection), carried: [] }
            : reviseProposal(deal, carried, round, selection));
        setEditing(null);
        setSelection(null);
    };
    const send = () => {
        if (!result || submitted.current) return;
        submitted.current = true;
        choose(result.effects, [...(result.flags ?? []), ...deal.choices.map(articleFlag)], result.next, result.id);
    };

    return <section className="russia-negotiation" aria-label={t.negotiationTitle}>
        <div className="russia-sheet russia-panel">
            <div className="russia-panel-body" ref={body}>
                <Coach topic="seals"/>{round===0 && !replacing && <ReviewSources/>}
                <div className="russia-heading-line">
                    <h2 tabIndex={-1} ref={heading}>{reviewing ? t.review : articles[round]}</h2>
                    {!reviewing && <span className="russia-budget">{budget === 1 ? t.oneRemaining : t.remaining.replace('{count}', String(budget))}</span>}
                </div>
                {reviewing ? <>
                    <p className="russia-result"><strong>{result?.label}</strong> {result?.historical && <small>◆ {translate('dispatch.history')}</small>} {result?.description}{result && <Evidence option={result.id}/>}</p>
                    <ul className="russia-review">{articleRounds.map(index => {
                        const picked = PROPOSALS[index].findIndex(proposal => proposal.id === deal.choices[index]);
                        return <li key={index}><span>{labels[index][picked]}</span>
                            <button className="russia-quiet" aria-label={`${t.revise} · ${articles[index]}`} onClick={() => revise(index)}>{t.edit}</button>
                        </li>;
                    })}</ul>
                </> : <>
                    {replacing && <p className="russia-notice" role="status">{t.reviseNotice}</p>}
                    <fieldset className="russia-proposals">
                        <legend className="sr-only">{articles[round]}</legend>
                        {PROPOSALS[round]?.map((proposal, index) => {
                            const unavailable = proposal.cost > budget;
                            return <label key={proposal.id} className="russia-option" data-selected={selection === index} data-unavailable={unavailable}>
                                <input type="radio" name="russia-article" checked={selection === index} disabled={unavailable} onChange={() => setSelection(index)} />
                                <span><strong>{labels[round][index]}</strong><span>{descriptions[round][index]}</span>
                                    {unavailable && <small>{t.insufficient}</small>}
                                </span>
                            </label>;
                        })}
                    </fieldset>
                </>}
            </div>
            <div className="russia-actions russia-panel-actions">
                {editing !== null ? <button className="russia-quiet" onClick={() => { setEditing(null); setSelection(null); }}>{t.review}</button>
                    : deal.round > 0 && <button className="russia-quiet" onClick={() => { setDraft({ deal: newNegotiation(), carried: [] }); setSelection(null); }}>{t.reset}</button>}
                {reviewing ? <button className="russia-primary" onClick={send}>{t.submit} <ArrowRight /></button>
                    : <button className="russia-primary" disabled={selection === null} onClick={advance}>{t.next} <ArrowRight /></button>}
            </div>
        </div>
    </section>;
}
