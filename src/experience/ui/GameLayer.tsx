import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { useExperience, worldsOf } from '../store';
import { ambienceFor, sound, type Mood } from '../audio/sound';
import type { EndingDef, ExperienceScript } from '../types';

// ─── Sound direction ───────────────────────────────────────────────────────
/** Follows the story and sets the ambience bed and the music mood. Renders nothing. */
export function SoundDirector({ ready = true }: { ready?: boolean }) {
    const phase = useExperience((s) => s.phase);
    const env = useExperience((s) => {
        const beat = s.script?.beats[s.beatId];
        return beat && beat.kind !== 'ending' ? beat.environment : null;
    });
    const ending = useExperience((s) => s.ending);
    const newWorld = useExperience((s) => s.newWorld);
    const echo = useExperience((s) => s.echo);

    // Browsers only allow audio after a gesture: the first click or key anywhere unlocks it.
    useEffect(() => {
        const unlock = () => sound.unlock();
        window.addEventListener('pointerdown', unlock, { once: true });
        window.addEventListener('keydown', unlock, { once: true });
        return () => {
            window.removeEventListener('pointerdown', unlock);
            window.removeEventListener('keydown', unlock);
            sound.stopAll();
        };
    }, []);

    useEffect(() => {
        if (phase === 'loading' || !ready) return;
        if (env) sound.setAmbience(ambienceFor(env));
        const mood: Mood =
            phase === 'battle' ? 'battle' : phase === 'choice' || phase === 'ride' || phase === 'sneak' ? 'tense' : phase === 'ending' ? (ending?.historical ? 'dark' : 'resolve') : 'calm';
        sound.setMood(mood);
    }, [phase, env, ending, ready]);

    useEffect(() => {
        if (!ending) return;
        sound.cue('stinger');
        if (newWorld) {
            const id = window.setTimeout(() => sound.cue('discover'), 900);
            return () => window.clearTimeout(id);
        }
    }, [ending, newWorld]);

    useEffect(() => {
        if (echo && Date.now() - echo.at < 1000) sound.cue(echo.historical ? 'history' : 'diverge');
    }, [echo]);

    return null;
}

function useMuted() {
    return useSyncExternalStore(
        (fn) => sound.subscribe(fn),
        () => sound.muted,
        () => false,
    );
}

export function SoundToggle() {
    const { t } = useTranslation('components-experience');
    const muted = useMuted();
    const label = muted ? t('game.sound_off', { defaultValue: 'Sound off' }) : t('game.sound_on', { defaultValue: 'Sound on' });
    return (
        <button
            type="button"
            onClick={() => {
                sound.unlock();
                sound.setMuted(!muted);
            }}
            aria-label={label}
            title={label}
            aria-pressed={!muted}
            className="experience-sound absolute top-[4.5rem] left-4 z-50 h-[34px] w-[34px] rounded-full bg-slate-950/70 backdrop-blur border border-slate-400/25 text-slate-200 text-sm hover:bg-slate-800/80 flex items-center justify-center"
        >
            {muted ? <VolumeX size={19}/> : <Volume2 size={19}/>}
        </button>
    );
}

// ─── Multiverse panel (ending screen) ──────────────────────────────────────
export function MultiversePanel({ ending, script, close }: { ending: EndingDef; script: ExperienceScript; close: () => void }) {
    const { t } = useTranslation('components-experience');
    const decisions = useExperience((s) => s.decisions);
    const checkpoints = useExperience((s) => s.checkpoints);
    const discovered = useExperience((s) => s.discovered);
    const newWorld = useExperience((s) => s.newWorld);
    const rewindTo = useExperience((s) => s.rewindTo);
    const worlds = worldsOf(script);
    const found = worlds.filter((w) => w.ids.some((id) => discovered.includes(id))).length;
    const currentWorld = worlds.find((world) => world.ids.includes(ending.id));
    const alternateRoute = newWorld && currentWorld?.ids.some((id) => id !== ending.id && discovered.includes(id));
    const choices = decisions.flatMap((decision) => {
        const beat = script.beats[decision.beatId];
        const option = beat?.kind === 'choice' ? beat.options.find((choice) => choice.id === decision.optionId) : undefined;
        return option ? [{ decision, option }] : [];
    });
    const known = decisions.filter((decision) => decision.historical !== undefined);
    const alternate = known.filter((decision) => decision.historical === false).length;

    const labelFor = (beatId: string) => {
        const beat = script.beats[beatId];
        if (beat?.kind === 'choice') return beat.title;
        if (beat?.kind === 'battle') return beat.battle.name;
        return beatId;
    };

    return (
        <div className="mv-ending-record">
            {checkpoints.length > 0 && (
                <div className="mv-ending-rewind">
                    <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400">
                        {t('ending.rewind_title', { defaultValue: 'Rewind to a decision' })}
                    </p>
                    <div className="mt-2 flex flex-wrap justify-center gap-2">
                        {checkpoints.map((cp, index) => ({ cp, index })).reverse().map(({ cp, index: i }) => (
                            <button
                                key={`${cp.beatId}-${i}`}
                                type="button"
                                onClick={() => {
                                    close();
                                    sound.cue('rewind');
                                    rewindTo(i);
                                }}
                                className="max-w-full min-h-11 rounded-lg border border-violet-300/30 bg-violet-950/40 px-3 py-1.5 text-xs text-violet-100 hover:bg-violet-900/60"
                            >
                                ⟲ {labelFor(cp.beatId)}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {newWorld && (
                <p className="mv-kicker text-emerald-200">
                    {t(alternateRoute ? 'ending.new_route' : 'ending.new_world_badge')}
                </p>
            )}

            {choices.length > 0 && (
                <section className="text-left">
                    <ul className="mt-2 grid gap-1.5 text-sm">
                        {choices.map(({ decision, option }, index) => (
                            <li key={index} className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2">
                                <span>{labelFor(decision.beatId)}</span>
                                <strong className="block text-amber-100">{option.label}</strong>
                            </li>
                        ))}
                    </ul>
                    {known.length > 0 && <p className="mt-2 text-xs text-slate-300">
                        {t('ending.comparable', { alternate, total: known.length })}
                    </p>}
                </section>
            )}

            <p className="mv-kicker">
                {t('ending.worlds_found', { defaultValue: '{{found}} of {{total}} worlds discovered', found, total: worlds.length })}
            </p>
            <ul className="mt-3 flex flex-wrap justify-center gap-3">
                {worlds.map((w) => {
                    const isFound = w.ids.some((id) => discovered.includes(id));
                    const isCurrent = w.ids.includes(ending.id);
                    return (
                        <li
                            key={w.title}
                            className={`flex w-[6.5rem] flex-col items-center gap-1.5 text-center ${isCurrent ? 'scale-105' : ''}`}
                            title={isFound ? w.title : t('ending.undiscovered', { defaultValue: 'Undiscovered' })}
                        >
                            <span
                                className={`flex h-12 w-12 items-center justify-center rounded-full border text-xl ${isCurrent ? 'animate-pulse' : ''}`}
                                style={
                                    isFound
                                        ? { borderColor: w.color, background: `radial-gradient(circle at 35% 30%, ${w.color}55, #0f172a 75%)`, boxShadow: isCurrent ? `0 0 22px ${w.color}88` : undefined }
                                        : { borderColor: '#475569', background: '#0f172a' }
                                }
                            >
                                {isFound ? w.icon : <span className="text-slate-500">?</span>}
                            </span>
                            <span className={`text-[11px] leading-tight ${isFound ? 'text-slate-200' : 'text-slate-500'}`}>
                                {isFound ? w.title : t('ending.undiscovered', { defaultValue: 'Undiscovered' })}
                            </span>
                        </li>
                    );
                })}
            </ul>


        </div>
    );
}

/** "3 of 7 worlds discovered" for the start screen; nothing on a first visit. */
export function WorldsFoundLine() {
    const { t } = useTranslation('components-experience');
    const script = useExperience((s) => s.script);
    const discovered = useExperience((s) => s.discovered);
    if (!script || !discovered.length) return null;
    const worlds = worldsOf(script);
    const found = worlds.filter((w) => w.ids.some((id) => discovered.includes(id))).length;
    return (
        <p className="mt-4 text-xs uppercase tracking-[0.3em] text-violet-200/80">
            ✦ {t('start.worlds_found', { defaultValue: '{{found}} of {{total}} worlds discovered', found, total: worlds.length })}
        </p>
    );
}
