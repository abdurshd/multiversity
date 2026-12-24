import { OpeningTitle } from './Opening';
import { useOpening } from './useOpening';
import { SceneNotes } from './SceneNotes';
import { TimurHistory } from './TimurHistory';
import { Coach } from './Coach';
import { finishLesson, useLesson } from '../tutorial';
import { Evidence, FieldNotes, ReviewSources } from '../story/FieldNotes';
import { useMuster } from '../story/forces';
import { useVisit } from '../story/visit';
import { HistoryTrail, HistoryGauge } from './DispatchScene';
import { TheaterMap } from '../../components/theater/TheaterMap';
import { Wayfinder } from './Wayfinder';
import { useStreetBeat } from '../walk/streets';
/* DOM overlay for the 3D experience: narration, choices, battle HUD, endings. */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useCurrentBeat, useExperience } from '../store';
import type { BattleEra, ExperienceChoice, OrderSet, TacticalOption } from '../types';
import { ABILITIES, type AbilityId, applyModifier, triggerAbility, useBattleHud } from '../battle/battleSim';
import { battleColors, simRef } from '../battle/BattleView';
import { beckon, changeView } from '../battle/leadership';
import { battleDeployment } from '../battle/deployment';
import { DeploymentMap } from '../battle/DeploymentMap';
import { RussianEmpireOverlay } from '../russia/RussianEmpireOverlay';
import { TimurExplore } from './TimurExplore';
import { RideOverlay } from '../ride/RideOverlay';
import { MultiversePanel, SoundDirector, SoundToggle, WorldsFoundLine } from './GameLayer';
import { sound } from '../audio/sound';
import { voice } from '../audio/voice';
import { PlaceTitle, WalkExplore } from './Narration';
import { useNarrate, useNarrateLines } from './useNarrate';

// ─── Loading / title screen ───────────────────────────────────────────────
function StartScreen() {
    const { t } = useTranslation(['components-experience', 'pages-chapters-list']);
    const script = useExperience((s) => s.script);
    const begin = useExperience((s) => s.begin);
    if (!script) return null;
    const roleKey = `pages-chapters-list:chapters.${script.chapterId.replace(/-/g, '_')}.role`;
    return (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/55">
            <p className="text-amber-300/80 tracking-[0.4em] uppercase text-xs mb-4">{script.era}</p>
            <h1 className="text-4xl md:text-6xl font-bold text-amber-50 text-center px-6" style={{ fontFamily: 'Georgia, serif' }}>
                {script.title}
            </h1>
            <p className="text-slate-100 mt-5 max-w-xl text-center px-6 text-base md:text-xl">
                {t(roleKey, { defaultValue: t('start.tagline') })}
            </p>
            <WorldsFoundLine />
            <button
                onClick={() => {
                    sound.unlock();
                    sound.cue('choose');
                    begin();
                }}
                autoFocus
                className="mv-primary mt-7 px-10"
            >
                ▶ {t('start.enter')}
            </button>
        </div>
    );
}

// ─── Cinematic narration ───────────────────────────────────────────────────
/** Film-style subtitles. With sound on, a voice reads each line and the scene moves on by itself. */
function CinematicOverlay() {
    const { t } = useTranslation('components-experience');
    const beat = useCurrentBeat();
    const narrationIndex = useExperience((s) => s.narrationIndex);
    const advance = useExperience((s) => s.advanceNarration);
    const skip = useExperience((s) => s.skipCinematic);
    const lines = beat?.kind === 'cinematic' ? beat.narration.length : 0;
    const line = beat?.kind === 'cinematic' ? beat.narration[narrationIndex] : undefined;
    const timer = useRef<number | null>(null);
    const timur = useExperience(s => s.script?.chapterId === 'timur-legacy');
    const [reading, setReading] = useState(false);
    const spoken = useNarrate(reading ? undefined : line?.text, line?.speaker, () => {
        // a short breath after the voice, then the next line
        timer.current = window.setTimeout(() => useExperience.getState().advanceNarration(), 650);
    });
    useEffect(() => () => {
        if (timer.current) window.clearTimeout(timer.current);
    }, [narrationIndex, reading]);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (reading || event.repeat || (event.key !== ' ' && event.key !== 'Enter' && event.key !== 'ArrowRight')) return;
            const target = event.target as HTMLElement | null;
            if (target && target.closest('button, a, select, input')) return;
            event.preventDefault();
            useExperience.getState().advanceNarration();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [reading]);

    if (!line) return null;
    return (
        <>
            <button type="button" onClick={skip} className="experience-skip mv-secondary">
                {t('cinematic.skip')}
            </button>
            <div className="mv-caption-dock">
                {!timur && <SceneNotes reading={reading} setReading={setReading}/>}
                {timur && beat && <TimurHistory beat={beat.id} reading={reading} setReading={setReading} />}
                <button type="button" className="mv-subtitle" key={narrationIndex} onClick={() => advance()}
                    aria-label={t('cinematic.next')} aria-describedby="mv-current-line">
                    <span aria-hidden="true" className="line-meter" style={{ width: ((narrationIndex + 1) / lines * 100) + '%' }}/>
                    <span className="mv-subtitle-copy" id="mv-current-line" aria-live="polite">
                        {line.speaker && <span className="mv-kicker">{line.speaker}</span>}
                        <span className="mv-narration">{line.text}</span>
                    </span>
                    <span className="mv-subtitle-next" data-speaking={spoken === 'speaking'} aria-hidden="true">
                        {spoken === 'speaking' ? <i /> : '▸'}
                    </span>
                </button>
            </div>
        </>
    );
}

// ─── Explore mode ──────────────────────────────────────────────────────────
function ExploreOverlay() {
    const { t } = useTranslation('components-experience');
    const beat = useStreetBeat();
    const activeHotspotId = useExperience((s) => s.activeHotspotId);
    const openHotspot = useExperience((s) => s.openHotspot);
    const choose = useExperience((s) => s.choose);
    const visited = useExperience((s) => s.visitedHotspots);
    const visit = useExperience((s) => s.visitHotspot);
    const closeButton = useRef<HTMLButtonElement>(null);
    const previousHotspot = useRef<string | null>(null);
    useEffect(() => {
        if (activeHotspotId) closeButton.current?.focus({ preventScroll: true });
        else if (previousHotspot.current) {
            document.getElementById(`mv-landmark-${previousHotspot.current}`)?.focus({ preventScroll: true });
        }
        previousHotspot.current = activeHotspotId;
    }, [activeHotspotId]);

    useEffect(() => {
        if (!activeHotspotId) return;
        const escape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') openHotspot(null);
        };
        window.addEventListener('keydown', escape);
        return () => window.removeEventListener('keydown', escape);
    }, [activeHotspotId, openHotspot]);

    const speakable = beat?.kind === 'explore' && !beat.walk ? beat.hotspots.find((h) => h.id === activeHotspotId) : undefined;
    useNarrate(speakable?.description, speakable?.speaker);
    if (beat?.kind !== 'explore') return null;
    if (beat.walk) return <WalkExplore />;
    const hotspot = beat.hotspots.find((h) => h.id === activeHotspotId);
    // the one place that moves the story becomes the main button; the rest are optional looks
    const next = beat.hotspots.find((h) => h.advancesTo);
    const optional = beat.hotspots.filter((h) => !h.advancesTo);

    return (
        <>
            <div className="experience-prompt absolute top-[4.5rem] left-1/2 -translate-x-1/2 z-30 w-max max-w-[min(92vw,42rem)] px-5 py-2 rounded-2xl bg-slate-950/70 backdrop-blur border border-amber-200/15 text-amber-100/90 text-sm text-center leading-snug pointer-events-none">
                {beat.prompt}
            </div>
            {!hotspot && (
                <div className="experience-explore-bar absolute bottom-5 inset-x-0 z-30 flex flex-col items-center gap-3 px-4">
                    {optional.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-2">
                            {optional.map((h) => (
                                <button
                                    key={h.id}
                                    id={`mv-landmark-${h.id}`}
                                    type="button"
                                    onClick={() => {
                                        sound.cue('tap');
                                        visit(h.id);
                                        openHotspot(h.id);
                                    }}
                                    className={`min-h-11 rounded-full border px-3.5 py-1.5 text-sm backdrop-blur transition-colors ${
                                        visited.includes(h.id)
                                            ? 'border-slate-500/40 bg-slate-900/60 text-slate-400'
                                            : 'border-amber-200/30 bg-slate-950/70 text-amber-50 hover:bg-slate-800/80'
                                    }`}
                                >
                                    {h.icon} {h.label}
                                    {visited.includes(h.id) && ' ✓'}
                                </button>
                            ))}
                        </div>
                    )}
                    {next && (
                        <button
                            id={`mv-landmark-${next.id}`}
                            type="button"
                            onClick={() => {
                                sound.cue('choose');
                                visit(next.id);
                                openHotspot(next.id);
                            }}
                            className="rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-8 py-3.5 text-lg font-bold text-slate-950 shadow-xl shadow-orange-900/30 hover:brightness-110"
                        >
                            {next.label} →
                        </button>
                    )}
                </div>
            )}
            {hotspot && (
                <div className="mv-lore-dock">
                    <div className="mv-panel mv-lore">
                        <div className="flex items-start justify-between gap-4">
                            <h3 className="text-amber-200 text-lg font-semibold" style={{ fontFamily: 'Georgia, serif' }}>
                                {hotspot.icon} {hotspot.title}
                            </h3>
                            <button
                                ref={closeButton}
                                type="button"
                                onClick={() => openHotspot(null)}
                                className="mv-secondary min-w-11 text-xl"
                                aria-label={t('explore.close', { defaultValue: 'Close' })}
                            >
                                ×
                            </button>
                        </div>
                        <p className="text-slate-200/85 text-sm mt-2 leading-relaxed">{hotspot.description}</p>
                        {hotspot.advancesTo && (
                            <button
                                onClick={() => {
                                    sound.cue('choose');
                                    choose(hotspot.effects, undefined, hotspot.advancesTo!);
                                }}
                                className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-semibold hover:brightness-110"
                            >
                                {t('explore.continue', { defaultValue: 'Continue ➤' })}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

// ─── Choice mode ───────────────────────────────────────────────────────────
function DecisionPanel<T extends ExperienceChoice | TacticalOption>({
    title, prompt, options, action, onConfirm,
}: {
    title: string;
    prompt: string;
    options: T[];
    action: string;
    onConfirm: (option: T) => void;
}) {
    const { t } = useTranslation('components-experience');
    const timur = useExperience(s => s.script?.chapterId === 'timur-legacy');
    const decisionNumber = useExperience(s => s.decisions.length + 1);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const setFocus = useExperience((s) => s.setFocus);
    const characters = useExperience((s) => s.script?.characters);
    const selected = options.find((option) => option.id === selectedId);
    const speakerOf = (option: T | undefined) => (option && 'speaker' in option ? option.speaker : undefined);
    // the question is read aloud first; picking an option reads that option's case
    useNarrate(selected ? `${selected.label}. ${selected.description}` : prompt, speakerOf(selected));
    useEffect(() => () => setFocus(null), [setFocus]);

    return (
        <div className="mv-panel mv-decision">
            <header>
                <p className="mv-kicker">{options.some(o => 'next' in o) && <b>{t('common-nav:atlas.decision',{number:decisionNumber})} · </b>}{title}</p>
                {options.some(o => 'historical' in o) && <HistoryGauge/>}
                <h2>{prompt}</h2>
                {options.some(o=>'next' in o) && <ReviewSources/>}
                {options.some(o=>'next' in o) && <Coach topic={options.some(o=>'historical' in o && o.historical) ? 'choice' : 'fictional'}/>}
            </header>
            <div className="mv-choice-options" style={{ '--option-count': options.length } as CSSProperties}>
                {options.map((option, index) => {
                    const speaker = speakerOf(option);
                    const who = speaker ? characters?.[speaker] : undefined;
                    return (
                        <button
                            key={option.id}
                            type="button"
                            className="mv-option"
                            aria-pressed={selectedId === option.id}
                            onClick={() => {
                                if (selectedId === option.id) {
                                    voice.stop();
                                    onConfirm(option);
                                    return;
                                }
                                sound.cue('tap');
                                setSelectedId(option.id);
                                setFocus(speaker ?? null);
                            }}
                        >
                            <span className="mv-option-head">
                                <span aria-hidden="true" className="option-mark">{selectedId === option.id ? '✓' : String(index + 1).padStart(2,'0')}</span>
                                <strong>{option.label}</strong>
                                {'historical' in option && option.historical && <small className="text-teal-200">◆ {t('dispatch.history')}</small>}
                                {timur && 'next' in option && !('historical' in option && option.historical) &&
                                    <small className="text-amber-200">{t('experience-timur-legacy:fieldNotes.fiction')}</small>}
                            </span>
                            {who && <span className="mv-option-who">{who.name}</span>}
                            <span className="mv-option-detail">{option.description}</span>
                            {'next' in option && <Evidence option={option.id}/>}
                        </button>
                    );
                })}
            </div>
            <button type="button" className="mv-primary mv-confirm" disabled={!selected}
                onClick={() => {
                    if (!selected) return;
                    voice.stop();
                    onConfirm(selected);
                }}>
                {selected ? `${action}: ${selected.label}` : action} <span aria-hidden="true">→</span>
            </button>
        </div>
    );
}

function ChoiceOverlay() {
    const { t } = useTranslation('components-experience');
    const beat = useCurrentBeat();
    const choose = useExperience((s) => s.choose);
    if (beat?.kind !== 'choice') return null;
    return (
        <div className="mv-decision-dock">
            <DecisionPanel key={beat.id} title={beat.title} prompt={beat.prompt}
                options={beat.options} action={t('decision.confirm')}
                onConfirm={(option) => {
                    sound.cue('choose');
                    choose(option.effects, option.flags, option.next, option.id);
                }} />
        </div>
    );
}

// ─── Battle HUD ────────────────────────────────────────────────────────────
function LineStatus({ name, color, side, value }: {
    name: string;
    color: string;
    side: 'player' | 'enemy';
    value: number;
}) {
    const { t } = useTranslation('components-experience');
    const condition = value < (side === 'player' ? 0.18 : 0.22) ? 'routing'
        : value < 0.45 ? 'shaken' : value < 0.75 ? 'pressured' : 'steady';
    return (
        <div className="mv-line" style={{ '--army-color': color } as CSSProperties}>
            <span className="mv-line-color" aria-hidden="true" />
            <div>
                <strong>{name}</strong>
                <span aria-hidden="true" className="mv-strength"><i style={{ width: `${100 * value}%` }} /></span>
                <span>{t(`battle.side.${side}`)} · {t(`battle.condition.${condition}`)}</span>
            </div>
        </div>
    );
}

function BattleOverlay() {
    const chapter = useExperience(s => s.script?.chapterId);
    const learningMap=useLesson('map');
    const [stage, setStage] = useState<'map' | 'flight' | 'brief'>('map');
    const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const { t } = useTranslation('components-experience');
    const beat = useCurrentBeat();
    const hud = useBattleHud();
    const applyEffects = useExperience((s) => s.applyEffects);
    const addFlags = useExperience((s) => s.addFlags);
    const finishBattle = useExperience((s) => s.finishBattle);
    const retryBattle = useExperience((s) => s.retryBattle);
    const begin = useRef<HTMLButtonElement>(null);
    const [showTable, setShowTable] = useState(false);
    const [reading, setReading] = useState(false);
    const descend = useCallback(() => {
        if (reduced) setStage('brief');
        else {
            useBattleHud.setState({ descentAt: performance.now() });
            setStage('flight');
        }
    }, [reduced]);
    useEffect(() => {
        if (!hud.intro || !hud.ready) return;
        if (stage === 'brief') {
            begin.current?.focus({ preventScroll: true });
            return;
        }
        if (stage === 'flight') {
            const timer = window.setTimeout(() => setStage('brief'), 2020);
            return () => window.clearTimeout(timer);
        }
        if (reading) return;
        const timer = window.setTimeout(descend, learningMap ? 10000 : 5200);
        return () => window.clearTimeout(timer);
    }, [stage, hud.intro, hud.ready, reading, descend, learningMap]);
    const original = beat?.kind === 'battle' ? beat.battle : null;
    const forces=useMuster(original);
    const battle = forces?.config ?? original;
    const colors = useMemo(() => battle && battleColors(battle), [battle]);
    if (!battle || !colors || beat?.kind !== 'battle') return null;
    const field = battleDeployment(beat);
    const { era, icons } = orderStyle(battle.era, battle.orders);
    const outcome = hud.outcome;
    const units = chapter === 'timur-legacy' &&
        <small className="timur-units">{t('experience-timur-legacy:fieldNotes.units')}</small>;

    const pickTactic = (opt: TacticalOption) => {
        const sim = simRef.state;
        if (!sim || !useBattleHud.getState().event) return;
        sound.cue('choose');
        applyModifier(sim, opt.mod);
        if (opt.effects) applyEffects(opt.effects);
        if (opt.flags?.length) addFlags(opt.flags);
        useBattleHud.setState({ paused: false, event: null, tactic: opt.label, order: null });
    };

    const continueBattle = () => {
        const sim = simRef.state;
        if (!outcome || !sim || useBattleHud.getState().outcome !== outcome) return;
        useBattleHud.setState({ outcome: null });
        const uses = Object.values(sim.abilities).reduce((count, ability) => count + ability.uses, 0);
        addFlags([
            `${battle.id}:${outcome}`,
            ...(outcome !== 'defeat' ? [`${battle.id}:won`] : []),
            ...(uses >= 3 ? [`${battle.id}:commanded`] : []),
        ]);
        finishBattle(outcome, outcome === 'defeat' ? battle.onDefeat : battle.onVictory);
    };

    return (
        <>
            <div className="mv-battle-status">
                {!hud.intro && (
                    <div className="mv-lines">
                        <LineStatus side="player" name={battle.player.name} color={colors.player} value={hud.playerMorale} />
                        <LineStatus side="enemy" name={battle.enemy.name} color={colors.enemy} value={hud.enemyMorale} />
                    </div>
                )}
            </div>
            {!hud.intro && !hud.event && !outcome && !hud.targeting && <details className="mv-battle-mission" onToggle={event => setShowTable(event.currentTarget.open)}>
                <summary>{t('battle.field')}</summary>
                <div className="mv-panel mv-mission-card">
                    <p>{battle.objective}</p>
                    {hud.manualView && <button className="mv-primary mb-2 min-h-11" type="button" onClick={event => {
                        useBattleHud.setState({ manualView: false });
                        const details = event.currentTarget.closest('details');
                        if (details) details.open = false;
                    }}>{t('components-simulation:atlas.follow')}</button>}
                    {showTable && <DeploymentMap live battle={battle} field={field} colors={colors} />}
                </div>
            </details>}

            {hud.ground && <Peril hurt={hud.hurt} />}
            {!hud.intro && !hud.event && !outcome && <AbilityBar era={era} icons={icons} />}

            {hud.intro && stage !== 'brief' && chapter && (
                <section className={'mv-map-intro' + (stage === 'flight' ? ' is-flying' : '')}
                    onPointerDown={() => setReading(true)} onFocus={() => setReading(true)} onWheel={() => setReading(true)}>
                    <TheaterMap battle={battle} colors={colors} />
                    <header><h2>{battle.name}</h2></header>
                    <footer>
                        {stage==='map' && <Coach topic="map"/>}
                        <span style={{color:colors.player}}>{battle.player.name}</span>
                        <button type="button" className="mv-primary" disabled={!hud.ready || stage === 'flight'} onClick={()=>{ finishLesson('map'); descend(); }}>
                            {t('components-simulation:atlas.descend')}
                        </button>
                        <span style={{color:colors.enemy}}>{battle.enemy.name}</span>
                    </footer>
                </section>
            )}
            {hud.intro && stage === 'brief' && (
                <div className="mv-brief-dock">
                    <section className="mv-panel mv-brief mv-deployment-brief" aria-labelledby="mv-battle-name">
                        <header><h2 id="mv-battle-name">{battle.name}</h2></header>
                        <div className="mv-brief-body" tabIndex={0}>
                            <div className="mv-brief-overview">
                                <div className="mv-brief-mission">
                                    <h3>{t('battle.objective_label')}</h3>
                                    <p className="mv-brief-objective">{battle.objective}</p>
                                    {units}
                                    {!!forces?.delta && <strong>{t('street.reinforcements',{change:(forces.delta>0?'+':'')+forces.delta})}</strong>}
                                </div>
                                <DeploymentMap battle={battle} field={field} colors={colors} />
                            </div>
                            <ul className="mv-order-preview">
                                {ABILITY_ORDER.map((id) => (
                                    <li key={id}>
                                        <span aria-hidden="true">{icons[id]}</span>
                                        <div>
                                            <strong>{t(`battle.abilities.${era}${id}.label`)}</strong>
                                            <p>{t(`battle.abilities.${era}${id}.description`)}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <footer>
                            <button ref={begin} type="button" className="mv-primary" disabled={!hud.ready} onClick={() => {
                                sound.cue('order');
                                finishLesson('map');
                                useBattleHud.setState({ intro: false, paused: false });
                            }}>
                                {!hud.ready ? t('battle.preparing') : t('battle.sound_drums')}
                            </button>
                        </footer>
                    </section>
                </div>
            )}

            {hud.event && (
                <div className="mv-decision-dock mv-tactical">
                    <DecisionPanel key={hud.event.id} title={hud.event.title} prompt={hud.event.prompt}
                        options={hud.event.options} action={t('battle.issue_order')} onConfirm={pickTactic} />
                </div>
            )}

            {outcome && (
                <div className="mv-brief-dock">
                    <section className="mv-panel mv-brief mv-result" aria-labelledby="mv-battle-outcome">
                        <div role="status">
                            <p className="mv-kicker">{battle.name}</p>
                            <h2 id="mv-battle-outcome">{t(`battle.result.${outcome}`)}</h2>
                            {hud.resolution && <p>{t(`battle.reason.${hud.resolution}`)}</p>}
                            {hud.tactic && <p>{t('battle.last_tactic', { tactic: hud.tactic })}</p>}
                        </div>
                        <div className="mv-result-actions">
                            <button type="button" className="mv-secondary" onClick={() => {
                                sound.cue('choose');
                                useBattleHud.setState({ intro: true, ready: false, outcome: null });
                                retryBattle();
                            }}>{t('battle.retry')}</button>
                            <button type="button" className="mv-primary" onClick={continueBattle}>{t('cinematic.next')} →</button>
                        </div>
                    </section>
                </div>
            )}
        </>
    );
}

// ─── Commander abilities ───────────────────────────────────────────────────
const ABILITY_ICONS: Record<AbilityId, string> = { rally: '🚩', strike: '🎯', charge: '🐎' };
const MUSKET_ICONS: Record<AbilityId, string> = { rally: '🥁', strike: '💥', charge: '🗡️' };
const MODERN_ICONS: Record<AbilityId, string> = { rally: '📯', strike: '💥', charge: '🪖' };
const WW2_ICONS: Record<AbilityId, string> = { rally: '⛑️', strike: '✈️', charge: '🛡️' };
const STREET_ICONS: Record<AbilityId, string> = { rally: '🛡️', strike: '🎯', charge: '🚔' };
const FUTURE_ICONS: Record<AbilityId, string> = { rally: '🔰', strike: '🛰️', charge: '🚀' };
const ABILITY_ORDER: AbilityId[] = ['rally', 'strike', 'charge'];

function orderStyle(era: BattleEra | undefined, orders?: OrderSet) {
    if (orders === 'street') return { era: 'street.', icons: STREET_ICONS };
    if (orders === 'future') return { era: 'future.', icons: FUTURE_ICONS };
    if (era === 'ww2') return { era: 'ww2.', icons: WW2_ICONS };
    if (era === 'modern') return { era: 'modern.', icons: MODERN_ICONS };
    if (era === 'musket') return { era: 'musket.', icons: MUSKET_ICONS };
    return { era: '', icons: ABILITY_ICONS };
}

/** Dirt and dark at the edges of the picture, closing in as the danger does. */
function Peril({ hurt }: { hurt: number }) {
    return <div className="mv-peril" aria-hidden="true" style={{ opacity: Math.min(1, hurt * 1.25) }}><i style={{ opacity: hurt > .45 ? 1 : 0 }} /></div>;
}

/** One button and the V key: down to the men, and back up the hill. */
function ViewSwitch() {
    const { t } = useTranslation('components-experience');
    const { ground, tended, follow } = useBattleHud();
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.code === 'KeyV') changeView();
            if (event.code === 'KeyF') beckon();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);
    return <>
        {!ground && tended > 0 && <p className="mv-order-feedback" role="status">{t('battle.ground.carried')}</p>}
        {ground && <Coach topic="field"/>}
        <div className="mv-view-switch">
            {ground && <button type="button" className="mv-interact" aria-keyshortcuts="F" data-next={follow < 0} onClick={beckon}>
                <kbd>F</kbd>{t(follow < 0 ? 'battle.ground.follow' : 'battle.ground.stay')}
            </button>}
            <button type="button" className="mv-interact" aria-keyshortcuts="V" disabled={!ground && tended > 0} onClick={changeView}>
                <kbd>V</kbd>{t(ground ? 'battle.ground.hill' : 'battle.ground.join')}
                {!ground && tended > 0 && <span className="mv-order-meta">{t('battle.cooldown', { seconds: tended })}</span>}
            </button>
        </div>
    </>;
}

function AbilityBar({ era, icons }: { era: string; icons: Record<AbilityId, string> }) {
    const { t } = useTranslation('components-experience');
    const { abilityCooldowns, abilityActive, targeting, aim, order, tactic, ground } = useBattleHud();

    const cancel = () => useBattleHud.setState({ targeting: null, aim: null });
    const fire = (id: AbilityId, target?: { x: number; z: number }) => {
        const sim = simRef.state;
        const hud = useBattleHud.getState();
        if (!sim || hud.paused || sim.abilities[id].cooldown > 0) return;
        if (id === 'strike' && !target) {
            sound.cue('tap');
            if (hud.targeting === 'strike') cancel();
            else useBattleHud.setState({ targeting: 'strike', aim: null });
            return;
        }
        if (triggerAbility(sim, id, target)) {
            finishLesson('orders');
            sound.cue('order');
            const a = sim.abilities;
            useBattleHud.setState({
                order: id,
                targeting: null,
                aim: null,
                abilityCooldowns: { rally: a.rally.cooldown, strike: a.strike.cooldown, charge: a.charge.cooldown },
                abilityActive: { rally: a.rally.active > 0, strike: false, charge: a.charge.active > 0 },
            });
        }
    };
    const fireRef = useRef(fire);
    fireRef.current = fire;

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.key === 'Escape') cancel();
            const id = ABILITY_ORDER.find((key) => ABILITIES[key].hotkey === event.key);
            if (id) fireRef.current(id);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const targetingStatus = aim && simRef.state?.units.some((unit) => unit.side === 'enemy' && unit.state !== 'dead'
        && (unit.x - aim.x) ** 2 + (unit.z - aim.z) ** 2 < 13 ** 2) ? 'enemyInRange' : 'emptyTarget';

    return (
        <div className="mv-order-dock" data-ground={ground}>
            {targeting ? (
                <div className="mv-panel mv-target">
                    <p role="status">{t(aim ? `battle.${targetingStatus}` : 'battle.aim')}</p>
                    <div>
                        <button type="button" className="mv-secondary" onClick={cancel}>{t('battle.cancel_aim')}</button>
                        <button type="button" className="mv-primary" disabled={!aim}
                            onClick={() => aim && fire('strike', aim)}>{t('battle.issue_order')}</button>
                    </div>
                </div>
            ) : (
                <>
                    {(order || tactic) && <p className="mv-order-feedback" role="status">
                        {order ? t('battle.order_sent', { order: t(`battle.abilities.${era}${order}.label`) }) : tactic}
                    </p>}
                    {!ground && <Coach topic="orders"/>}
                    <ViewSwitch />
                    <div className="mv-orders">
                        {ABILITY_ORDER.map((id) => {
                            const cd = abilityCooldowns[id];
                            const ready = cd <= 0;
                            const label = t(`battle.abilities.${era}${id}.label`);
                            return (
                                <button key={id} type="button" onClick={() => fire(id)} disabled={!ready}
                                    data-active={abilityActive[id]}
                                    aria-keyshortcuts={ABILITIES[id].hotkey}
                                    aria-describedby={`mv-order-${id}`}>
                                    <span className="mv-order-icon" aria-hidden="true">{icons[id]}</span>
                                    <strong>{label}</strong>
                                    <span id={`mv-order-${id}`} className="mv-order-meta">
                                        {abilityActive[id] ? t('battle.active')
                                            : ready ? t(`battle.abilities.${era}${id}.description`)
                                                : t('battle.cooldown', { seconds: Math.ceil(cd) })}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

// ─── Ending screen ─────────────────────────────────────────────────────────
function EndingOverlay() {
    const { t } = useTranslation('components-experience');
    const ending = useExperience((s) => s.ending);
    const script = useExperience((s) => s.script);
    const reset = useExperience((s) => s.reset);
    const decision = useExperience((s) => s.decisions[s.decisions.length - 1]);
    const canRewind = useExperience((s) => s.checkpoints.length > 0);
    const record = useRef<HTMLDialogElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [ending?.id]);
    if (!ending || !script) return null;
    const decisionBeat = decision && script.beats[decision.beatId];
    const lastChoice = decisionBeat?.kind === 'choice'
        ? decisionBeat.options.find((option) => option.id === decision.optionId)
        : undefined;

    return (
        <section className="experience-ending mv-ending" aria-labelledby="mv-ending-title">
            <div className="mv-ending-dock">
                <div className="mv-ending-title">
                    <div className="engraving">{t('common-nav:atlas.outcome')}</div>
                    <h1 id="mv-ending-title" ref={heading} tabIndex={-1}>{ending.title}</h1>
                    <p>{ending.subtitle}</p>
                </div>
                {lastChoice && <p className="mv-ending-last-choice">
                    <span>{t('ending.decision_log')}</span> <strong>{lastChoice.label}</strong>
                </p>}
                <div className="mv-epilogue" tabIndex={0}>
                    <HistoryTrail/>
                    {ending.epilogue.map((line, index) => <p key={index}>{line.text}</p>)}
                </div>
                <Coach topic="ending"/>
                <div className="mv-ending-actions">
                    <button type="button" className="mv-secondary" aria-haspopup="dialog" onClick={() => { finishLesson('ending');record.current?.showModal(); }}>
                        {t(canRewind ? 'ending.rewind_title' : 'ending.record_title')}
                    </button>
                    {ending.linkedTimelineId ? (
                        <Link to={`/timeline/${script.chapterId}/${ending.linkedTimelineId}`} className="mv-primary">
                            {t('ending.explore_reality')}
                        </Link>
                    ) : <button type="button" onClick={reset} className="mv-primary">{t('ending.rewrite')}</button>}
                </div>
                <Link className="ending-library" to="/chapters">{t('common-nav:atlas.collection')} →</Link>
            </div>
            <dialog ref={record} className="mv-ending-dialog" aria-labelledby="mv-ending-record-title">
                <header>
                    <h2 id="mv-ending-record-title">{t(canRewind ? 'ending.decision_log' : 'ending.record_title')}</h2>
                    <button type="button" className="mv-secondary" onClick={() => record.current?.close()}>
                        {t('explore.close')}
                    </button>
                </header>
                <MultiversePanel ending={ending} script={script} close={() => record.current?.close()} />
                {ending.linkedTimelineId && <button type="button" className="mv-secondary" onClick={reset}>
                    {t('ending.rewrite')}
                </button>}
            </dialog>
        </section>
    );
}

/** Reads the epilogue aloud once the story reaches an ending, whichever layout shows it. */
function EndingVoice() {
    const ending = useExperience((s) => (s.phase === 'ending' ? s.ending : null));
    const lines = useMemo(() => ending?.epilogue.map((line) => line.text), [ending]);
    useNarrateLines(lines);
    return null;
}

// ─── Root overlay ──────────────────────────────────────────────────────────
export function ExperienceOverlay({ ready }: { ready: boolean }) {
    const russia = useExperience((s) => s.script?.chapterId === 'russian-empire');
    // the talks in the hut and the first look at the square have their own panels; the rest of the story uses the common ones
    const accord = useExperience((s) => s.script?.chapterId === 'russian-empire' && (s.beatId === 'negotiation' || s.beatId === 'square'));
    const battleRunKey = useExperience(s => s.battleRunKey);
    const timur = useExperience((s) => s.script?.chapterId === 'timur-legacy');
    const phase = useExperience((s) => s.phase);
    const beatId = useExperience((s) => s.beatId);
    const routed = useStreetBeat();
    const visit = useVisit();
    const record = useExperience(s=>s.recordOpen);
    const opening = useOpening(ready);
    const opened = useRef(false);
    useEffect(() => { opened.current = opening; }, [opening]);
    if (visit && !record) return <><SoundDirector ready={ready}/><SoundToggle/><FieldNotes key={visit+beatId}/></>;
    return (
        <div className="absolute inset-0 pointer-events-none [&>*]:pointer-events-auto">
            <SoundDirector ready={ready} />
            <SoundToggle />
            <EndingVoice />
            {opening ? <OpeningTitle /> : ready && phase !== 'loading' && <PlaceTitle told={opened} />}
            {phase === 'loading' && <StartScreen />}
            {phase === 'cinematic' && ready && !opening && <CinematicOverlay key={beatId} />}
            {phase === 'ride' && ready && <RideOverlay key={beatId} />}
            {phase === 'explore' && <Wayfinder key={beatId} />}
            {phase === 'explore' && (accord && routed?.kind === 'explore' && !routed.walk ? <RussianEmpireOverlay key="russia" /> : timur && routed?.kind === 'explore' && !routed.walk ? <TimurExplore /> : <ExploreOverlay />)}
            {phase === 'choice' && (accord ? <RussianEmpireOverlay key="russia" /> : <ChoiceOverlay />)}
            {phase === 'battle' && <BattleOverlay key={beatId + String(battleRunKey)} />}
            {!russia && phase === 'ending' && <EndingOverlay key={beatId} />}
        </div>
    );
}
