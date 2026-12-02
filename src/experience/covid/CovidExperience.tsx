import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { ArrowRight, Check, ChevronLeft, FileText, Minus, Plus, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import type { ExperienceScript } from '../types';
import { localizeScript } from '../localizeScript';
import { useCurrentBeat, useExperience } from '../store';
import { CovidWorld } from './CovidWorld';
import type { CovidEnvironment } from './architecture';
import { CovidCamera } from './CovidCamera';
import {
    advanceCovidScene, allocationFlags, callerDestination, chooseCovidOption, CRATES, DESTINATIONS, DESTINATION_STYLE,
    openCovidManifest, openCovidReport, REQUESTED, shipmentRow, TARGET, totalCrates, useCovidShift,
} from './model';
import { useReducedCovidMotion } from './motion';
import { canRenderCovid3D } from './webgl';
import './covid.css';

const namespace = 'experience-covid-pandemic';

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function Scene() {
    const beat = useCurrentBeat();
    const environment = (beat && 'environment' in beat ? beat.environment : 'covid-briefing') as CovidEnvironment;
    return <><CovidWorld key={environment} environment={environment} /><CovidCamera /></>;
}

function Sources() {
    const { t } = useTranslation(namespace);
    return <details className="covid-sources"><summary>{t('ui.sources')}</summary>
        <p>{t('ui.disclaimer')}</p>
        <a href="https://www.who.int/europe/emergencies/situations/covid-19/" target="_blank" rel="noreferrer">{t('ui.sourceTimeline')}</a>
        <a href="https://www.who.int/news-room/detail/30-03-2020-who-releases-guidelines-to-help-countries-maintain-essential-health-services-during-the-covid-19-pandemic" target="_blank" rel="noreferrer">{t('ui.sourceServices')}</a>
        <a href="https://www.who.int/publications/i/item/risk-communication-and-community-engagement-readiness-and-initial-response-for-novel-coronaviruses" target="_blank" rel="noreferrer">{t('ui.sourceTrust')}</a>
    </details>;
}

function Advance({ children, disabled, onClick }: { children: ReactNode; disabled?: boolean; onClick: () => void }) {
    return <button className="covid-primary" disabled={disabled} onClick={onClick}>{children}<ArrowRight size={17} aria-hidden /></button>;
}

function Manifest() {
    const { t } = useTranslation(namespace);
    const { allocation, adjust, seal } = useCovidShift();
    const remaining = CRATES - totalCrates(allocation);
    return <>
        <div className="covid-scroll">
            <p className="covid-lead">{t('beats.manifest.prompt', { stock: CRATES, requests: totalCrates(REQUESTED) })}</p>
            <div className="covid-allocation">{DESTINATIONS.map(id => {
                const row = shipmentRow(allocation, id);
                return <div className={`covid-destination covid-${id}`} key={id}>
                    <div className="covid-destination-info">
                        <h2><span aria-hidden>{DESTINATION_STYLE[id].symbol}</span>{t(`ui.${id}`)}</h2>
                        <p>{t('ui.requestAndTarget', row)}</p>
                    </div>
                    <div className="covid-stepper">
                        <button disabled={row.sent === 0} onClick={() => adjust(id, -1)} aria-label={`${t('ui.remove')} — ${t(`ui.${id}`)}`}><Minus size={17} aria-hidden /></button>
                        <output aria-label={t(`ui.${id}`)}>{row.sent}</output>
                        <button disabled={remaining === 0} onClick={() => adjust(id, 1)} aria-label={`${t('ui.add')} — ${t(`ui.${id}`)}`}><Plus size={17} aria-hidden /></button>
                    </div>
                    <p className={`covid-balance${row.surplus ? ' covid-surplus' : ''}`}>{row.surplus ? t('ui.surplus', { amount: row.surplus }) : t('ui.short', { amount: row.short })}</p>
                </div>;
            })}</div>
        </div>
        <footer className="covid-footer">
            <p role="status">{t('ui.unassigned', { amount: remaining })}</p>
            <Advance disabled={remaining !== 0} onClick={seal}>{t('ui.confirm')}</Advance>
        </footer>
    </>;
}

function Record() {
    const { t } = useTranslation(namespace);
    const allocation = useCovidShift(s => s.allocation);
    const flags = useExperience(s => s.flags);
    const hasShipment = flags.includes('dispatched');
    const unmet = DESTINATIONS.reduce((sum, id) => sum + shipmentRow(allocation, id).short, 0);
    const missedTargets = DESTINATIONS.filter(id => allocation[id] < TARGET[id]);
    const noDelivery = DESTINATIONS.filter(id => allocation[id] === 0);
    return <div className="covid-record">
        {hasShipment && <table>
            <caption>{t('ui.receipt')}</caption>
            <thead><tr><th scope="col">{t('ui.destination')}</th><th scope="col">{t('ui.requested')}</th><th scope="col">{t('ui.target')}</th><th scope="col">{t('ui.sent')}</th><th scope="col">{t('ui.unmet')}</th></tr></thead>
            <tbody>{DESTINATIONS.map(id => {
                const row = shipmentRow(allocation, id);
                return <tr key={id} className={`covid-${id}`}><th scope="row">{t(`ui.shortNames.${id}`)}</th><td>{row.requested}</td><td>{row.target}</td><td>{row.sent}</td><td className={row.short ? 'covid-gap' : ''}>{row.short}</td></tr>;
            })}</tbody>
        </table>}
        <dl>
            {hasShipment && noDelivery.length > 0 && <><dt>{t('ui.noDelivery')}</dt><dd>{noDelivery.map(id => t(`ui.${id}`)).join(' · ')}</dd></>}
            {hasShipment && missedTargets.length > 0 && <><dt>{t('ui.belowTarget')}</dt><dd>{missedTargets.map(id => <span key={id}>{t(`ui.shortNames.${id}`)} −{TARGET[id] - allocation[id]}</span>)}</dd></>}
            {(flags.includes('continuity') || flags.includes('surge')) && <><dt>{t('ui.staffing')}</dt><dd>{t(flags.includes('continuity') ? 'ui.rosterKept' : 'ui.rosterDeferred')}</dd></>}
            {hasShipment && <><dt>{t('ui.publicRecord')}</dt><dd>{t(flags.includes('uncorrected') ? 'ui.promiseVsDelivery' : flags.includes('corrected') ? 'ui.publicCorrection' : 'ui.publicFacts', { requested: totalCrates(REQUESTED), sent: totalCrates(allocation), unmet })}</dd></>}
        </dl>
    </div>;
}

function Choice() {
    const { t } = useTranslation(namespace);
    const beat = useCurrentBeat();
    const { allocation, preview, select } = useCovidShift();
    if (beat?.kind !== 'choice') return null;
    const selected = preview?.beat === beat.id ? preview.option : null;
    const caller = callerDestination(allocation);
    const row = shipmentRow(allocation, caller);
    return <>
        <div className="covid-scroll">
            {beat.id === 'correction' && <blockquote className="covid-call">
                <p>{t(row.sent === 0 ? 'ui.callNone' : 'ui.callShort', row)}</p>
                <cite>{t(`ui.callers.${caller}`)}</cite>
            </blockquote>}
            <fieldset className="covid-options">
                <legend className="covid-lead">{beat.prompt}</legend>
                {beat.options.map(o => <label key={o.id}>
                    <input type="radio" name={beat.id} checked={selected === o.id} onChange={() => select(beat.id, o.id)} />
                    <span><strong>{o.label}</strong><small>{o.description}</small></span>
                </label>)}
            </fieldset>
        </div>
        <footer className="covid-footer"><Advance disabled={!selected} onClick={() => { if (selected) chooseCovidOption(beat.id, selected); }}>{t(`ui.commit.${beat.id}`)}</Advance></footer>
    </>;
}

function Reports() {
    const { t } = useTranslation(namespace);
    const beat = useCurrentBeat();
    const activeId = useExperience(s => s.activeHotspotId);
    const visited = useExperience(s => s.visitedHotspots);
    const reportHeading = useRef<HTMLHeadingElement>(null);
    const reportButtons = useRef<Record<string, HTMLButtonElement | null>>({});
    const lastReport = useRef<string | null>(null);
    useEffect(() => {
        if (activeId) {
            lastReport.current = activeId;
            reportHeading.current?.focus();
        } else if (lastReport.current) {
            reportButtons.current[lastReport.current]?.focus();
            lastReport.current = null;
        }
    }, [activeId]);
    useEffect(() => {
        if (!activeId) return;
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') { event.preventDefault(); openCovidReport(null); }
        };
        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [activeId]);
    if (beat?.kind !== 'explore') return null;
    const active = beat.hotspots.find(h => h.id === activeId);
    return <>
        <div className="covid-scroll">
            {active ? <article className="covid-report">
                <button className="covid-text-button" onClick={() => openCovidReport(null)}><ChevronLeft size={16} aria-hidden />{t('ui.close')}</button>
                <h2 ref={reportHeading} tabIndex={-1}>{active.title}</h2><p>{active.description}</p>
            </article> : <>
                <p className="covid-lead">{beat.prompt}</p>
                <div className="covid-reports">{beat.hotspots.map(h => <button key={h.id} ref={element => { reportButtons.current[h.id] = element; }} onClick={() => openCovidReport(h.id)}>
                    {visited.includes(h.id) ? <Check size={17} aria-label={t('ui.reviewed')} /> : <FileText size={17} aria-hidden />}{h.label}<ChevronLeft className="covid-report-arrow" size={16} aria-hidden />
                </button>)}</div>
            </>}
        </div>
        <footer className="covid-footer"><Advance onClick={openCovidManifest}>{t('ui.dispatch')}</Advance></footer>
    </>;
}

function CovidOverlay() {
    const { t } = useTranslation(namespace);
    const run = useExperience();
    const beat = useCurrentBeat();
    const heading = useRef<HTMLHeadingElement>(null);
    const sheet = useRef<HTMLElement>(null);
    useEffect(() => {
        heading.current?.focus({ preventScroll: true });
        sheet.current?.querySelector('.covid-scroll')?.scrollTo(0, 0);
    }, [run.beatId, run.phase, run.narrationIndex]);
    if (run.script?.chapterId !== 'covid-pandemic') return null;
    const line = beat?.kind === 'cinematic' ? beat.narration[run.narrationIndex] : null;
    const title = run.phase === 'loading' ? run.script.title
        : run.phase === 'ending' ? run.ending?.title
            : line ? t(`ui.sceneTitles.${beat?.id}`, { defaultValue: '' })
                : beat?.kind === 'choice' ? beat.title
                    : beat?.id === 'manifest' ? t('ui.shipmentTitle') : t('ui.inspectTitle');
    const time = line && run.phase === 'cinematic' && !(beat?.id === 'arrival' && run.narrationIndex === 0) ? line.speaker : null;
    const date = run.beatId === 'handover' || run.beatId === 'end' ? t('ui.midnightDate') : run.script.era;
    return <section ref={sheet} className="covid-sheet" aria-label={title}>
        <div className="covid-heading">
            <p>{[date, time].filter(Boolean).join(' · ')}</p>
            <h1 ref={heading} tabIndex={-1}>{title}</h1>
        </div>
        {run.phase === 'loading' && <>
            <div className="covid-scroll"><p className="covid-lead">{t('ui.intro')}</p><Sources /></div>
            <footer className="covid-footer"><Advance onClick={() => { if (useExperience.getState().phase === 'loading') run.begin(); }}>{t('ui.start')}</Advance></footer>
        </>}
        {run.phase === 'cinematic' && line && <>
            <div className="covid-scroll"><p className="covid-lead">{line.text}</p></div>
            <footer className="covid-footer"><Advance onClick={() => advanceCovidScene(run.beatId, run.narrationIndex)}>{t('ui.next')}</Advance></footer>
        </>}
        {run.phase === 'explore' && beat?.id === 'reports' && <Reports />}
        {run.phase === 'explore' && beat?.id === 'manifest' && <Manifest />}
        {run.phase === 'choice' && <Choice />}
        {run.phase === 'ending' && run.ending && <>
            <div className="covid-scroll">
                <p className="covid-lead">{run.ending.subtitle}</p><Record />
                {run.ending.epilogue.map((l, i) => <p key={i}>{l.text}</p>)}
                <Sources />
            </div>
            <footer className="covid-footer"><Advance onClick={() => { useCovidShift.getState().reset(); run.reset(); }}>{t('ui.replay')}</Advance></footer>
        </>}
    </section>;
}

function previewBeat(script: ExperienceScript, id: string | null) {
    if (!import.meta.env.DEV || !id || !Object.prototype.hasOwnProperty.call(script.beats, id)) return;
    const run = useExperience.getState();
    if (['loading', 'roster', 'briefing', 'correction', 'handover', 'end'].includes(id)) {
        const allocation = { ...TARGET };
        useCovidShift.setState({ allocation, sealed: true });
        run.addFlags(allocationFlags(allocation));
        if (['briefing', 'correction', 'handover', 'end'].includes(id)) run.addFlags(['continuity']);
        if (id === 'correction') run.addFlags(['overpromise']);
        if (id === 'handover' || id === 'end') run.addFlags(['transparent']);
    }
    run.gotoBeat(id);
}

export function CovidExperience({ script }: { script: ExperienceScript }) {
    const { t, i18n } = useTranslation(namespace);
    const [params] = useSearchParams();
    const startBeat = params.get('beat');
    const entry = useRef<{ script: ExperienceScript; startBeat: string | null }>(null);
    const beatId = useExperience(s => s.beatId);
    const phase = useExperience(s => s.phase);
    const activeScript = useExperience(s => s.script?.chapterId);
    const [webglAvailable] = useState(canRenderCovid3D);
    const reducedMotion = useReducedCovidMotion();
    useEffect(() => {
        const localized = localizeScript(script, t);
        if (entry.current?.script !== script || entry.current.startBeat !== startBeat) {
            entry.current = { script, startBeat };
            useCovidShift.getState().reset();
            useExperience.getState().loadScript(localized);
            previewBeat(localized, startBeat);
        } else {
            useExperience.setState(s => ({ script: localized, ending: s.ending ? localized.endings.find(e => e.id === s.ending?.id) ?? null : null }));
        }
    }, [script, t, i18n.language, startBeat]);
    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = previous; };
    }, []);
    const fallback = <p className="covid-webgl-notice" role="status">{t('ui.fallback')}</p>;
    return <div className="covid-experience" lang={i18n.resolvedLanguage} data-beat={beatId} data-phase={phase}>
        <div className="covid-stage">
            <div className="covid-viewport" aria-label={t('ui.view')}>
                {webglAvailable && activeScript === script.chapterId ? <SceneBoundary fallback={fallback}>
                    <Canvas shadows frameloop={reducedMotion ? 'demand' : 'always'} dpr={[1, 1.35]} camera={{ position: [0, 9, 26], fov: 42, near: 0.1, far: 140 }} gl={{ antialias: true, powerPreference: 'low-power' }} fallback={fallback}>
                        <Suspense fallback={null}><Scene /></Suspense>
                    </Canvas>
                </SceneBoundary> : !webglAvailable && fallback}
            </div>
            <header className="covid-toolbar">
                <Link to="/chapters/covid-pandemic"><ChevronLeft size={17} aria-hidden />{t('ui.exit')}</Link>
                <button aria-label={t('ui.overview')} title={t('ui.overview')} onClick={() => useCovidShift.getState().overview()}><RotateCcw size={17} aria-hidden /></button>
                <select aria-label={t('ui.language')} value={i18n.language.split('-')[0]} onChange={e => void i18n.changeLanguage(e.target.value)}><option value="en">EN</option><option value="uz">UZ</option><option value="ko">KO</option></select>
            </header>
        </div>
        <CovidOverlay />
    </div>;
}
