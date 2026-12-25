/* The moment of decision: one question and a few light options at the foot of the picture. A press fills an option and takes it. */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useCurrentBeat, useExperience } from '../store';
import type { ExperienceChoice, TacticalOption } from '../types';
import { Evidence, ReviewSources } from '../story/FieldNotes';
import { forget, settle, take, useVerdict } from '../director/verdict';
import { sound } from '../audio/sound';
import { voice } from '../audio/voice';
import { useNarrate } from './useNarrate';
import { asked } from './sentences';

/** While an option fills up it can still be taken back, in milliseconds. */
const PRESS = 720;
/** An option looked at for so long is read aloud. */
const DWELL = 480;

/** What an option may add to its label: a price, or the reason why it cannot be had now. */
interface Terms { price?: ReactNode; refused?: string }

export function DecisionPanel<T extends (ExperienceChoice | TacticalOption) & Terms>({ prompt, lead: before, say = prompt, options, onPick, onWeigh }: {
    prompt: string;
    /** A line above the question; without it the prompt is split into the two. */
    lead?: string;
    /** Read aloud in place of the question; null keeps the voice silent. */
    say?: string | null;
    options: T[];
    onPick: (option: T) => void;
    onWeigh?: (option: T | null, index: number) => void;
}) {
    const { t } = useTranslation('components-experience');
    const [weighed, setWeighed] = useState<string | null>(null);
    const [told, setTold] = useState<string | null>(null);
    const [picked, setPicked] = useState<string | null>(null);
    const row = useRef<HTMLDivElement>(null);
    const opened = useRef(Date.now());
    const done = useRef(false);
    const setFocus = useExperience((s) => s.setFocus);
    const characters = useExperience((s) => s.script?.characters);
    const { lead, question } = useMemo(() => before ? { lead: before, question: prompt } : asked(prompt), [before, prompt]);
    const speakerOf = (option: T | undefined) => (option && 'speaker' in option ? option.speaker : undefined);
    const spoken = options.find((option) => option.id === told), shown = options.find((option) => option.id === (picked ?? weighed));
    // the question is read aloud first; an option that is looked at for a moment has its case read
    useNarrate(spoken ? `${spoken.label}. ${spoken.description}` : say, speakerOf(spoken));

    const latest = useRef({ onPick, onWeigh, options });
    latest.current = { onPick, onWeigh, options };
    const weigh = useCallback((id: string | null) => setWeighed((now) => {
        // the option that is being taken keeps the word
        if (now !== id) {
            const index = latest.current.options.findIndex((option) => option.id === id);
            queueMicrotask(() => latest.current.onWeigh?.(latest.current.options[index] ?? null, index));
        }
        return id;
    }), []);

    useEffect(() => () => setFocus(null), [setFocus]);
    useEffect(() => {
        if (!weighed || weighed === told) return;
        const timer = window.setTimeout(() => {
            setTold(weighed);
            const option = latest.current.options.find((o) => o.id === weighed);
            setFocus(option && 'speaker' in option ? option.speaker ?? null : null);
        }, DWELL);
        return () => window.clearTimeout(timer);
    }, [weighed, told, setFocus]);

    const pick = useCallback((id: string) => {
        if (done.current || latest.current.options.find((option) => option.id === id)?.refused) return;
        weigh(id);
        setPicked((now) => { if (now !== id) sound.cue('tap'); return id; });
    }, [weigh]);

    useEffect(() => {
        if (!picked) return;
        const timer = window.setTimeout(() => {
            const option = latest.current.options.find((o) => o.id === picked);
            if (!option || done.current) return;
            done.current = true;
            voice.stop();
            latest.current.onPick(option);
        }, PRESS);
        // second thoughts: a press beside the options or Escape
        const back = (event: PointerEvent) => { if (!row.current?.contains(event.target as Node)) setPicked(null); };
        window.addEventListener('pointerdown', back);
        return () => { window.clearTimeout(timer); window.removeEventListener('pointerdown', back); };
    }, [picked]);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || done.current) return;
            if (event.key === 'Escape') { setPicked(null); return; }
            // a key meant for the battle or the film before this must not decide anything
            if (Date.now() - opened.current < 450) return;
            const all = latest.current.options, number = Number(event.key);
            if (number >= 1 && number <= all.length) { event.preventDefault(); pick(all[number - 1].id); return; }
            const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
            const buttons = row.current && [...row.current.querySelectorAll('button')];
            if (!step || !buttons?.length) return;
            event.preventDefault();
            const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
            buttons[at < 0 ? (step > 0 ? 0 : buttons.length - 1) : (at + step + buttons.length) % buttons.length].focus({ preventScroll: true });
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [pick]);

    // the mouse has left the options: the picture settles again
    const leaving = useRef(0);
    useEffect(() => () => window.clearTimeout(leaving.current), []);

    return (
        <section className="mv-decision" aria-labelledby="mv-question">
            {lead && <p className="mv-lead-in">{lead}</p>}
            <h2 id="mv-question">{question}</h2>
            <div className="mv-choice-options" ref={row} role="group" aria-labelledby="mv-question" style={{ '--option-count': options.length } as CSSProperties}
                onPointerEnter={() => window.clearTimeout(leaving.current)}
                onPointerLeave={(event) => { if (event.pointerType === 'mouse') leaving.current = window.setTimeout(() => weigh(null), 700); }}>
                {options.map((option, index) => {
                    const historical = 'historical' in option && option.historical;
                    return (
                        <button key={option.id} type="button" className="mv-option" data-weighed={(picked ?? weighed) === option.id} data-picked={picked === option.id || undefined}
                            data-refused={!!option.refused || undefined} aria-disabled={!!option.refused || undefined}
                            data-passed={picked !== null && picked !== option.id || undefined}
                            aria-pressed={picked === option.id} aria-keyshortcuts={String(index + 1)} aria-describedby={`mv-case-${option.id}`}
                            style={{ '--press': `${PRESS}ms`, '--turn': index } as CSSProperties}
                            // a picture that appears under a resting mouse is not a look at an option
                            onPointerMove={(event) => { if (event.pointerType === 'mouse' && (event.movementX || event.movementY)) weigh(option.id); }}
                            onFocus={() => weigh(option.id)}
                            onClick={() => { if (Date.now() - opened.current > 250) pick(option.id); }}>
                            <strong>{option.label}</strong>
                            {option.refused ? <small>{option.refused}</small> : option.price}
                            {historical && <small className="mv-true">◆ {t('dispatch.history')}</small>}
                            <span className="mv-option-detail" id={`mv-case-${option.id}`}>
                                {option.description}
                                {'next' in option && <Evidence option={option.id} />}
                            </span>
                        </button>
                    );
                })}
            </div>
            <div className="mv-weighed" aria-hidden="true">
                {shown && <p key={shown.id}>
                    {speakerOf(shown) && <b>{characters?.[speakerOf(shown)!]?.name}</b>} {shown.description}
                    {'next' in shown && <Evidence option={shown.id} />}
                </p>}
            </div>
        </section>
    );
}

export function ChoiceOverlay() {
    const beat = useCurrentBeat();
    const choose = useExperience((s) => s.choose);
    const taken = useVerdict((s) => s.taken !== null);
    useEffect(() => forget, []);
    useEffect(() => {
        if (!taken) return;
        // nobody has to wait for the reaction
        const from = Date.now();
        const skip = (event: Event) => { if (Date.now() - from > 250 && !(event as KeyboardEvent).repeat) settle(); };
        window.addEventListener('pointerdown', skip);
        window.addEventListener('keydown', skip);
        return () => { window.removeEventListener('pointerdown', skip); window.removeEventListener('keydown', skip); };
    }, [taken]);
    if (beat?.kind !== 'choice') return null;
    return <>
        <div className="mv-tools"><ReviewSources /></div>
        <div className="mv-decision-dock" data-taken={taken || undefined} inert={taken}>
            <DecisionPanel key={beat.id} prompt={beat.prompt} options={beat.options}
                onWeigh={(option, index) => useVerdict.setState({ weighed: option && { id: option.id, index, of: beat.options.length, speaker: option.speaker } })}
                onPick={(option) => {
                    sound.cue('choose');
                    take({ id: option.id, speaker: option.speaker, effects: option.effects }, () => choose(option.effects, option.flags, option.next, option.id));
                }} />
        </div>
        {taken && <div className="mv-bars" aria-hidden="true" />}
    </>;
}
