import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, FileText, Flag, Landmark, LampDesk } from 'lucide-react';
import { useCurrentBeat, useExperience } from '../store';
import { Evidence, ReviewSources } from '../story/FieldNotes';
import { articleFlag, articleRounds, newNegotiation, negotiationOutcome, propose, PROPOSALS, reviseProposal, sealsBefore } from './negotiation';
import { useRussiaStaging } from './staging';
import { useRussiaText } from './text';
import { DecisionPanel } from '../ui/Decision';
import { forget, take, useVerdict } from '../director/verdict';
import { sound } from '../audio/sound';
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
    const taken = useVerdict(s => s.taken !== null);
    const { deal, carried } = draft;
    const { t: translate } = useTranslation('components-experience');
    const outcome = negotiationOutcome(deal);
    const round = editing ?? deal.round;
    const reviewing = editing === null && outcome !== null;

    useEffect(() => forget, []);
    useEffect(() => {
        useRussiaStaging.setState({ round, selection });
        return () => useRussiaStaging.setState({ round: 0, selection: null });
    }, [round, selection]);

    const labels = [[t.standDown, t.guarded], [t.civic, t.officers], [t.abolition, t.defer]];
    const descriptions = [[t.standDownText, t.guardedText], [t.civicText, t.officersText], [t.abolitionText, t.deferText]];
    const result = beat?.kind === 'choice' ? beat.options.find(option => option.id === outcome) : undefined;
    useNarrate(reviewing && result ? `${result.label}. ${result.description}` : undefined);

    if (beat?.kind !== 'choice') return null;
    const articles = [t.round1, t.round2, t.round3];
    const budget = sealsBefore(deal, round);
    const replacing = editing === null && carried.length > round && deal.round < PROPOSALS.length;
    const sign = (index: number) => {
        sound.cue('choose');
        setDraft(editing === null && !carried.length
            ? { deal: propose(deal, round, index), carried: [] }
            : reviseProposal(deal, carried, round, index));
        setEditing(null);
        setSelection(null);
    };
    const send = () => {
        if (!result || taken) return;
        sound.cue('choose');
        take({ id: result.id, effects: result.effects }, () => choose(result.effects, [...(result.flags ?? []), ...deal.choices.map(articleFlag)], result.next, result.id));
    };

    return <>
        {round === 0 && !replacing && <div className="mv-tools"><ReviewSources /></div>}
        <div className="mv-decision-dock" data-taken={taken || undefined} inert={taken}>
            {reviewing ? <section className="mv-decision" aria-labelledby="russia-accord">
                <p className="mv-lead-in">{t.review}</p>
                <h2 id="russia-accord">{result?.label}</h2>
                {result && <div className="mv-weighed russia-accord"><p>
                    {result.historical && <small className="mv-true">◆ {translate('dispatch.history')}</small>} {result.description}
                    <Evidence option={result.id} />
                </p></div>}
                <ul className="russia-signed">{articleRounds.map(index => {
                    const picked = PROPOSALS[index].findIndex(proposal => proposal.id === deal.choices[index]);
                    return <li key={index}><button type="button" className="mv-quiet" title={t.edit} aria-label={`${labels[index][picked]} · ${t.revise}`} onClick={() => setEditing(index)}>
                        <Seals of={PROPOSALS[index][picked]?.cost ?? 0} /> {labels[index][picked]}
                    </button></li>;
                })}</ul>
                <button type="button" className="mv-primary" autoFocus onClick={send}>{t.submit} <ArrowRight /></button>
            </section> : <>
                <Seals of={newNegotiation().seals} left={budget} asked={selection === null ? 0 : PROPOSALS[round][selection].cost} label={budget === 1 ? t.oneRemaining : t.remaining.replace('{count}', String(budget))} />
                <DecisionPanel key={`${round}:${editing}`} prompt={articles[round]} say={round === 0 && !replacing && editing === null ? beat.prompt : null}
                    lead={replacing ? t.reviseNotice : round === 0 && editing === null ? beat.prompt : undefined}
                    options={PROPOSALS[round].map((proposal, index) => ({
                        id: proposal.id, label: labels[round][index], description: descriptions[round][index], mod: {},
                        price: <Seals of={proposal.cost} />, refused: proposal.cost > budget ? t.insufficient : undefined,
                    }))}
                    onWeigh={(_, index) => setSelection(index < 0 ? null : index)}
                    onPick={option => sign(PROPOSALS[round].findIndex(proposal => proposal.id === option.id))} />
            </>}
        </div>
        {taken && <div className="mv-bars" aria-hidden="true" />}
    </>;
}

/** Wax seals lying in a row: used ones have left their mark, those an article asks for glow. */
function Seals({ of, left = of, asked = 0, label }: { of: number; left?: number; asked?: number; label?: string }) {
    if (!of) return null;
    return <span className={label ? 'russia-seals is-purse' : 'russia-seals'} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
        {Array.from({ length: of }, (_, i) => <i key={i} data-used={i >= left || undefined} data-asked={(i < left && i >= left - asked) || undefined} />)}
    </span>;
}
