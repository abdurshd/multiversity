/* The page over a crossing by night: one line at the start, the few keys there are, what is said on the way, and the choice when somebody stops him. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCurrentBeat, useExperience } from '../store';
import type { SneakBeat } from '../types';
import { DecisionPanel } from '../ui/Decision';
import { useNarrate } from '../ui/useNarrate';
import { mark, press, show, stoop, useSneakView } from './stage';

/** Seconds of play after which the long way round is offered. */
const PATIENCE = 24;

/** What somebody says while the player goes on. It leaves by itself. */
function Said() {
    const line = useSneakView(s => s.line);
    useNarrate(line?.text, line?.speaker);
    useEffect(() => {
        if (!line) return;
        const timer = window.setTimeout(() => { if (useSneakView.getState().line === line) show({ line: null }); }, 2400 + line.text.length * 55);
        return () => window.clearTimeout(timer);
    }, [line]);
    if (!line) return null;
    return <p className="ride-call" key={line.text} aria-live="polite">{line.speaker && <span className="mv-kicker">{line.speaker}</span>}{line.text}</p>;
}

function WorkButton({ verb }: { verb: string }) {
    const cap = useRef<HTMLElement>(null);
    useEffect(() => {
        let frame = 0;
        const draw = () => {
            cap.current?.style.setProperty('--mv-work', `${Math.round(press.done * 100)}%`);
            frame = requestAnimationFrame(draw);
        };
        draw();
        return () => { cancelAnimationFrame(frame); press.work = false; };
    }, []);
    const stop = () => { press.work = false; };
    return <button type="button" className="mv-interact mv-act" onPointerDown={() => { press.work = true; }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
        // a press that is no touch and no mouse holds until it is done
        onClick={event => { if (!event.detail) press.work = true; }}>
        <kbd ref={cap} aria-hidden="true">E</kbd><span>{verb}</span>
    </button>;
}

function Stopped({ beat }: { beat: SneakBeat }) {
    const used = useSneakView(s => s.used), dark = useSneakView(s => s.dark);
    // a trick works once; running always does
    const options = useMemo(() => beat.answers.filter(a => a.to === 'back' || !used.includes(a.id)).map(a => ({ ...a, effects: {}, icon: a.icon ?? '', next: '' })), [beat, used]);
    const alone = options.length === 1;
    useEffect(() => { if (alone) { const timer = window.setTimeout(() => { press.answer = beat.answers.find(a => a.to === 'back') ?? null; }, 2600); return () => window.clearTimeout(timer); } }, [alone, beat]);
    if (dark) return null;
    if (alone) return <p className="ride-call"><span className="mv-kicker">{beat.halt.speaker}</span>{beat.halt.text}</p>;
    return <div className="mv-decision-dock">
        <DecisionPanel prompt={beat.halt.text} options={options} onPick={option => { press.answer = beat.answers.find(a => a.id === option.id) ?? null; }} />
    </div>;
}

export function SneakOverlay() {
    const { t } = useTranslation('components-experience');
    const beat = useCurrentBeat(), slip = useExperience(s => s.slipAway);
    const { goal, beside, caught, times, low, hush, moved, crept, clock, line, dark, over } = useSneakView();
    const [read, setRead] = useState(false);
    useNarrate(beat?.kind === 'sneak' && !line && !caught && !read ? beat.prompt : null);
    // the first line stays until he has set off, and does not come back
    useEffect(() => {
        if (!moved && !times) return;
        const timer = window.setTimeout(() => setRead(true), times ? 0 : 7000);
        return () => window.clearTimeout(timer);
    }, [moved, times]);
    if (beat?.kind !== 'sneak') return null;
    const { verb, label } = beat.goals[goal] ?? {}, playing = !caught && !over && !dark;
    return <>
        {playing && (clock >= PATIENCE || times > 0) && <button type="button" onClick={() => slip(beat.around)} className="experience-skip mv-secondary">{t('sneak.around')}</button>}
        {caught ? <Stopped beat={beat} /> : line ? <Said /> : !read && !beside && <p className="ride-call">{beat.prompt}</p>}
        {playing && !beside && label && <span className="mv-place-label sneak-aim" data-next="true" ref={el => { mark.el = el; }}>{label}</span>}
        {playing && beside && verb && <div className="mv-interact-dock"><WorkButton key={goal} verb={verb} /></div>}
        {playing && <div className="sneak-keys" data-learnt={moved && crept || undefined}>
            {!moved && <span className="sneak-key"><kbd>W A S D</kbd>{t('sneak.walk')}</span>}
            <button type="button" className="sneak-key" aria-pressed={hush} onClick={() => { press.hush = !press.hush; }}><kbd>Shift</kbd>{t('sneak.hush')}</button>
            <button type="button" className="sneak-key" aria-pressed={low} onClick={() => stoop()}><kbd>C</kbd>{t('sneak.low')}</button>
        </div>}
        <div className="sneak-dark" data-on={dark || undefined} aria-hidden="true" />
    </>;
}
