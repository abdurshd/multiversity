/* Spoken lines, place cards and the walking HUD: the parts of the overlay that make a
   scene read like a game instead of a page of text. */
import { useEffect, useRef, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { useStreetBeat } from '../walk/streets';
import { useExperience } from '../store';
import { useNarrate } from './useNarrate';
import { Coach } from './Coach';
import { useLesson } from '../tutorial';
import { sound } from '../audio/sound';
import { useWalkHud, walkTo } from '../walk/walkState';
import { Glasses } from '../walk/Glasses';
import { beginWork, stopWork, takeUp, useDeeds, work, type Act } from '../walk/deeds';

/** "MUNICH · 9 NOVEMBER 1923": shown for a few seconds whenever the story moves somewhere new. */
export function PlaceTitle({ told }: { /** The opening title has just named this place. */ told?: RefObject<boolean> }) {
    const beat = useStreetBeat();
    const place = beat && beat.kind !== 'ending' ? beat.place : undefined;
    const key = place ? `${place.title}|${place.subtitle ?? ''}` : '';
    const shown = useRef('');
    const [card, setCard] = useState<{ key: string; title: string; subtitle?: string } | null>(null);

    useEffect(() => {
        if (!place) { setCard(null); return; }
        if (shown.current !== key) {
            shown.current = key;
            if (told?.current) { told.current = false; return; }
            setCard({ key, ...place });
        }
        const timer = window.setTimeout(() => setCard((current) => (current?.key === key ? null : current)), 4200);
        return () => window.clearTimeout(timer);
        // `place` is a fresh object every render; the key carries its content
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    if (!card) return null;
    if(beat?.kind==='cinematic'&&beat.environment==='covid-hospital'&&beat.id==='intro')return null;
    return (
        <div className="mv-place-card" key={card.key} role="status">
            <strong>{card.title}</strong>
            {card.subtitle && <span>{card.subtitle}</span>}
        </div>
    );
}

/** Tap for a quick deed, hold for one that takes a moment: the key cap fills while the hands are busy. */
function ActButton({ act }: { act: Act }) {
    const cap = useRef<HTMLElement>(null);
    useEffect(() => {
        let frame = 0;
        const draw = () => {
            cap.current?.style.setProperty('--mv-work', `${Math.round(work.done * 100)}%`);
            frame = requestAnimationFrame(draw);
        };
        draw();
        return () => cancelAnimationFrame(frame);
    }, []);
    return <button type="button" className="mv-interact mv-act"
        onPointerDown={() => { sound.cue('tap'); takeUp(act); }}
        onPointerUp={() => stopWork()} onPointerLeave={() => stopWork()}
        onClick={event => { if (!event.detail) beginWork(act, true); }}>
        <kbd ref={cap} aria-hidden="true">E</kbd>
        <span>{act.verb}</span>
    </button>;
}

/** What somebody says when the thing is in their hands. It never stops the player. */
function Answer({ raised }: { raised: boolean }) {
    const answer = useDeeds(s => s.answer);
    const character = useExperience(s => answer?.speaker ? s.script?.characters?.[answer.speaker] : undefined);
    useNarrate(answer?.reply, answer?.speaker);
    if (!answer) return null;
    return <div className="mv-caption-dock" style={raised ? { marginBottom: 74 } : undefined}>
        <div className="mv-subtitle mv-subtitle-lore" role="status">
            <p className="mv-kicker">{character?.name ?? answer.name}</p>
            <p className="mv-narration">{answer.reply}</p>
        </div>
    </div>;
}

/** Explore HUD for scenes the player walks through. */
export function WalkExplore() {
    const [expanded,setExpanded]=useState(false);
    const { t } = useTranslation('components-experience');
    const beat = useStreetBeat();
    const script = useExperience((s) => s.script);
    const activeId = useExperience((s) => s.activeHotspotId);
    const open = useExperience((s) => s.openHotspot);
    const visit = useExperience((s) => s.visitHotspot);
    const choose = useExperience((s) => s.choose);
    const nearId = useWalkHud((s) => s.nearId);
    const act = useDeeds((s) => s.near);
    const told = useDeeds((s) => s.answer !== null);
    const learningWalk = useLesson('walk');
    const moved = useWalkHud((s) => s.moved);
    const explore = beat?.kind === 'explore' && beat.walk ? beat : null;
    const hotspot = explore?.hotspots.find((item) => item.id === activeId);
    const near = explore?.hotspots.find((item) => item.id === nearId);
    const speaker = hotspot?.speaker ? script?.characters?.[hotspot.speaker] : undefined;
    useNarrate(hotspot?.description, speaker?.id);

    useEffect(() => {
        if (!explore) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.repeat) return;
            const state = useExperience.getState();
            if (event.key === 'Escape' && state.activeHotspotId) open(null);
            if (event.key !== 'e' && event.key !== 'E' && event.key !== 'Enter' && event.key !== ' ') return;
            const target = event.target as HTMLElement | null;
            if (target && target.closest('button, a, select, input, summary')) return;
            const current = explore.hotspots.find((item) => item.id === state.activeHotspotId);
            if (current) {
                if (current.advancesTo) choose(current.effects, undefined, current.advancesTo);
                else open(null);
                return;
            }
            const { near: deed } = useDeeds.getState();
            if (deed) {
                event.preventDefault();
                sound.cue('tap');
                takeUp(deed);
                return;
            }
            const id = useWalkHud.getState().nearId;
            if (id) {
                event.preventDefault();
                sound.cue('tap');
                visit(id);
                open(id);
            }
        };
        const release = (event: KeyboardEvent) => { if (['e', 'E', 'Enter', ' '].includes(event.key)) stopWork(); };
        window.addEventListener('keydown', onKey);
        window.addEventListener('keyup', release);
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('keyup', release);
        };
    }, [explore, open, visit, choose]);

    if (!explore) return null;
    const goal = explore.hotspots.find((item) => item.advancesTo);

    return (
        <>
            <button type="button" className="mv-goal" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
                <span aria-hidden="true">◆</span>
                <span className="mv-objective">{explore.prompt}</span>
                <span aria-hidden="true">{expanded?'▲':'▼'}</span>
            </button>
            {hotspot?.glasses && <Glasses />}
            {!hotspot && <Answer raised={!!(act || near)} />}
            {!hotspot && act && <div className="mv-interact-dock"><ActButton key={act.verb} act={act} /></div>}
            {!hotspot && !near && !act && !told && <Coach topic="walk"/>}
            {!hotspot && !near && !act && !told && !learningWalk && !moved && <div className="mv-interact-dock"><Coach topic="talk"/></div>}
            {!hotspot && near && (
                <div className="mv-interact-dock">
                    {!told && <Coach topic={learningWalk ? "walk" : "talk"}/>}
                    <button
                        type="button"
                        className="mv-interact"
                        data-next={!!near.advancesTo}
                        onClick={() => {
                            sound.cue(near.advancesTo ? 'choose' : 'tap');
                            visit(near.id);
                            open(near.id);
                        }}
                    >
                        <kbd aria-hidden="true">E</kbd>
                        <span>{near.icon} {near.label}</span>
                    </button>
                </div>
            )}
            {!hotspot && !near && !act && !told && goal && moved && (
                <div className="mv-interact-dock">
                    <Coach topic="talk"/>
                    <button type="button" className="mv-goal-jump" onClick={() => walkTo(goal.position[0], goal.position[2], goal.id)}>
                        {t('walk.go_to', { place: goal.label })} →
                    </button>
                </div>
            )}
            {hotspot && (
                <div className="mv-caption-dock">
                    <div className="mv-subtitle mv-subtitle-lore">
                        <p className="mv-kicker">{speaker ? speaker.name : `${hotspot.icon ?? ''} ${hotspot.title}`}</p>
                        <p className="mv-narration">{hotspot.description}
                            {script?.chapterId==='timur-legacy' && ['registan','mosque','council'].includes(hotspot.id) &&
                                <span className="timur-annotation">{t('experience-timur-legacy:fieldNotes.'+hotspot.id)}</span>}
                        </p>
                        <div className="mv-subtitle-actions">
                            {hotspot.advancesTo ? (
                                <>
                                    <button type="button" className="mv-secondary" onClick={() => open(null)}>
                                        {t('walk.stay')}
                                    </button>
                                    <button
                                        type="button"
                                        className="mv-primary"
                                        autoFocus
                                        onClick={() => {
                                            sound.cue('choose');
                                            choose(hotspot.effects, undefined, hotspot.advancesTo!);
                                        }}
                                    >
                                        {t('cinematic.next')} →
                                    </button>
                                </>
                            ) : (
                                <button type="button" className="mv-primary" autoFocus onClick={() => open(null)}>
                                    {t('walk.back')}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
