/* The screen while walking. The picture stays free: one warm sign leads on, faint ones show what else is near, and the
   one thing that can be done now says so beside itself. The goal is written once and fades; Tab brings it back. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Footprints, Map as Plan } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { sound } from '../audio/sound';
import { dispatches } from '../dispatches';
import { useExperience } from '../store';
import { finishLesson, useLesson } from '../tutorial';
import { actKey, beginWork, openActs, stopWork, takeUp, useDeeds, work, type Act } from '../walk/deeds';
import { Glasses } from '../walk/Glasses';
import { signs, useReveal } from '../walk/marks';
import { pastimesOf, signOf, useLeisure, type Pastime } from '../walk/pastimes';
import { leave, take } from '../walk/leisure';
import { metreOf, streets, useStreetBeat, useStreetView } from '../walk/streets';
import { useWalkHud, walkTo } from '../walk/walkState';
import type { ExploreBeat, Hotspot, Vec3 } from '../types';
import { useNarrate } from './useNarrate';

/** Seconds the goal stays on the screen, and those for which every place tells its name. */
const TOLD = 8, NAMED = 9;
/** The keys are explained in the first minute of the first walk, and never again. */
const TEACH = 60;

/** The name without the trade or the article that goes with it: "Karl · baker" is spoken to as Karl. */
const nameOf = (label: string) => label.split(' · ')[0];

interface Look { id: string; at: Vec3; seen: number; leads?: boolean }

/** Hangs one element at its place in the scene for as long as it is mounted. */
function useSign({ id, at: [x, y, z], seen, leads = false }: Look) {
    const el = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!el.current) return;
        signs.set(id, { el: el.current, at: [x, y, z], seen, leads });
        return () => { signs.delete(id); };
    }, [id, x, y, z, seen, leads]);
    return el;
}

function PlaceSign({ spot, look, near, clue }: { spot: Hotspot; look: Look; near: boolean; clue: boolean }) {
    const { t } = useTranslation('components-experience');
    const visited = useExperience(s => s.visitedHotspots.includes(spot.id));
    const el = useSign(look);
    const name = near && spot.speaker && !spot.deed ? t('walk.talk_to', { name: nameOf(spot.label) }) : spot.label;
    return <button ref={el} type="button" className="mv-mark" data-stop={spot.id} data-kind={spot.advancesTo ? 'goal' : 'look'} data-near={near} data-visited={visited} data-clue={clue}
        aria-label={name} onClick={() => {
            if (!near) { walkTo(spot.position[0], spot.position[2], spot.id); return; }
            sound.cue(spot.advancesTo ? 'choose' : 'tap');
            useExperience.getState().visitHotspot(spot.id);
            useExperience.getState().openHotspot(spot.id);
        }}>
        <i aria-hidden="true" /><kbd aria-hidden="true">E</kbd>
        <span className="mv-mark-name">{name}</span>
        <small data-far aria-hidden="true" />
    </button>;
}

/** Tap for a quick deed, hold for one that takes a moment: the ring round the key closes while the hands are busy. */
function ActSign({ act, look, near }: { act: Act; look: Look; near: boolean }) {
    const el = useSign(look);
    useEffect(() => {
        if (!near) return;
        let frame = 0;
        const draw = () => {
            el.current?.style.setProperty('--mv-work', `${Math.round(work.done * 360)}deg`);
            frame = requestAnimationFrame(draw);
        };
        draw();
        return () => cancelAnimationFrame(frame);
    }, [near, el]);
    return <button ref={el} type="button" className="mv-mark" data-kind={act.step === 'give' ? 'goal' : 'act'} data-near={near} aria-label={act.verb}
        onPointerDown={() => { if (near) { sound.cue('tap'); takeUp(act); } }}
        onPointerUp={() => stopWork()} onPointerLeave={() => stopWork()}
        onClick={event => {
            if (!near) walkTo(act.at[0], act.at[2], undefined, false, actKey(act)!);
            else if (!event.detail) beginWork(act, true);
        }}>
        <i aria-hidden="true" /><kbd aria-hidden="true">E</kbd>
        <span className="mv-mark-name">{act.verb}</span>
        <small data-far aria-hidden="true" />
    </button>;
}

function PastimeSign({ pastime, metre, floor, near }: { pastime: Pastime; metre: number; floor: number; near: boolean }) {
    const { t } = useTranslation('components-experience');
    // a cart is wherever it was left
    const at = signOf(pastime, metre, floor);
    const el = useSign({ id: `rest:${pastime.id}`, at, seen: 9 });
    const verb = t(`walk.rest.${pastime.kind}`);
    return <button ref={el} type="button" className="mv-mark" data-kind="rest" data-near={near} aria-label={verb} onClick={() => take(pastime)}>
        <i aria-hidden="true" /><kbd aria-hidden="true">E</kbd><span className="mv-mark-name">{verb}</span>
    </button>;
}

/** What somebody says when the thing is in their hands. It never stops the player. */
function Answer() {
    const answer = useDeeds(s => s.answer);
    const character = useExperience(s => answer?.speaker ? s.script?.characters?.[answer.speaker] : undefined);
    useNarrate(answer?.reply, answer?.speaker);
    if (!answer) return null;
    return <div className="mv-caption-dock">
        <div className="mv-subtitle mv-subtitle-lore" role="status">
            <p className="mv-kicker">{character?.name ?? answer.name}</p>
            <p className="mv-narration">{answer.reply}</p>
        </div>
    </div>;
}

/** The goal in one line, and the few words about the keys while they are new. */
function Aim({ text, goal }: { text: string; goal?: Hotspot }) {
    const { t } = useTranslation('components-experience');
    const [told, setTold] = useState(true);
    const revealed = useReveal(s => s.shown);
    const fresh = useLesson('walk'), [teach, setTeach] = useState(fresh);
    const moved = useWalkHud(s => s.moved);
    useEffect(() => {
        setTold(true);
        const timer = window.setTimeout(() => setTold(false), TOLD * 1000);
        return () => window.clearTimeout(timer);
    }, [text]);
    useEffect(() => {
        if (!teach) return;
        const timer = window.setTimeout(() => { setTeach(false); finishLesson('walk'); finishLesson('talk'); }, (moved ? 7 : TEACH) * 1000);
        return () => window.clearTimeout(timer);
    }, [teach, moved]);
    const coarse = useMemo(() => window.matchMedia('(pointer: coarse)').matches, []);
    return <>
        {(told || revealed) && <button key={text} type="button" className="mv-aim" onClick={() => goal && walkTo(goal.position[0], goal.position[2], goal.id)}><span role="status">{text}</span></button>}
        {teach && <p className="mv-keys" role="status">{t(coarse ? 'guide.walkTouch' : 'guide.walk')}</p>}
    </>;
}

/** Two small buttons in the corner for whoever plays with the mouse alone. */
export function WalkTools() {
    const { t } = useTranslation('components-experience');
    const beat = useStreetBeat(), ready = useWalkHud(s => s.ready), open = useExperience(s => s.activeHotspotId), shown = useReveal(s => s.shown);
    // the overview belongs to this visit, never to the next city
    useEffect(() => () => useStreetView.setState({ overhead: false }), []);
    if (beat?.kind !== 'explore' || open || beat.walk && !ready) return null;
    const street = streets[beat.environment];
    if (!street && !beat.walk) return null;
    const view = t(beat.walk ? 'walk.overview' : 'walk.on_foot');
    return <div className="mv-walk-tools">
        {beat.walk && <button type="button" aria-pressed={shown} aria-keyshortcuts="Tab" title={t('walk.reveal')} aria-label={t('walk.reveal')} onClick={() => useReveal.setState({ shown: !shown })}><Compass aria-hidden="true" /></button>}
        {street && <button type="button" title={view} aria-label={view} onClick={() => useStreetView.setState({ overhead: !!beat.walk })}>{beat.walk ? <Plan aria-hidden="true" /> : <Footprints aria-hidden="true" />}</button>}
    </div>;
}

function Signs({ beat, open }: { beat: ExploreBeat; open: boolean }) {
    const nearId = useWalkHud(s => s.nearId);
    const { near: act, carrying } = useDeeds();
    const flags = useExperience(s => s.flags);
    const visited = useExperience(s => s.visitedHotspots);
    const entry = useExperience(s => s.script && !s.decisions.length ? dispatches[s.script.chapterId] : null);
    const { near: rest, on } = useLeisure();
    const revealed = useReveal(s => s.shown);
    const zone = beat.walk!, metre = metreOf(zone.player, beat.environment), floor = zone.start[1];
    const acts = useMemo(() => openActs(beat.deeds, flags, carrying), [beat.deeds, flags, carrying]);
    return <div className="mv-marks" data-named={revealed} data-quiet={open || !!on}>
        {beat.hotspots.map(spot => {
            const [x, y, z] = spot.position, clue = spot.id === entry?.evidence && !visited.includes(spot.id);
            return <PlaceSign key={spot.id} spot={spot} near={nearId === spot.id && !act && !rest} clue={clue}
                look={{ id: spot.id, at: [x, Math.min(floor + metre * 3, Math.max(y, floor + metre * 2.12)), z], seen: clue ? 400 : 17, leads: !!spot.advancesTo && !carrying }} />;
        })}
        {acts.map(a => <ActSign key={actKey(a)} act={a} near={actKey(a) === actKey(act)} look={{ id: `act:${actKey(a)}`, at: [a.at[0], Math.max(a.at[1], floor) + metre * (a.step === 'give' ? 2 : .75), a.at[2]], seen: 14, leads: a.step === 'give' }} />)}
        {!carrying && pastimesOf(beat.environment).map(p => <PastimeSign key={p.id} pastime={p} metre={metre} floor={floor} near={rest?.id === p.id && !act} />)}
    </div>;
}

/** Screen for scenes the player walks through. */
export function WalkScreen() {
    const { t } = useTranslation('components-experience');
    const beat = useStreetBeat();
    const script = useExperience(s => s.script);
    const activeId = useExperience(s => s.activeHotspotId);
    const open = useExperience(s => s.openHotspot);
    const visit = useExperience(s => s.visitHotspot);
    const choose = useExperience(s => s.choose);
    const on = useLeisure(s => s.on);
    const explore = beat?.kind === 'explore' && beat.walk ? beat : null;
    const hotspot = explore?.hotspots.find(item => item.id === activeId);
    const speaker = hotspot?.speaker ? script?.characters?.[hotspot.speaker] : undefined;
    useNarrate(hotspot?.description, speaker?.id, undefined, true);

    const revealed = useReveal(s => s.shown);
    useEffect(() => {
        if (!revealed) return;
        const timer = window.setTimeout(() => useReveal.setState({ shown: false }), NAMED * 1000);
        return () => window.clearTimeout(timer);
    }, [revealed]);
    useEffect(() => () => useReveal.setState({ shown: false }), []);

    const act = useCallback(() => {
        const { near: deed } = useDeeds.getState(), { near, on: busy } = useLeisure.getState();
        if (busy) { leave(); return true; }
        if (deed) { sound.cue('tap'); takeUp(deed); return true; }
        if (near) { take(near); return true; }
        const id = useWalkHud.getState().nearId;
        if (!id) return false;
        sound.cue('tap');
        visit(id);
        open(id);
        return true;
    }, [open, visit]);

    useEffect(() => {
        if (!explore) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
            const state = useExperience.getState(), target = event.target as HTMLElement | null;
            if (event.key === 'Escape') { if (state.activeHotspotId) open(null); else if (useLeisure.getState().on) leave(); }
            // Tab still moves through the buttons for whoever has begun to
            if (event.key === 'Tab' && !event.shiftKey && !state.activeHotspotId && (!target || target === document.body)) {
                event.preventDefault();
                useReveal.setState({ shown: !useReveal.getState().shown });
                return;
            }
            if (!['e', 'E', 'Enter', ' '].includes(event.key)) return;
            if (target && target.closest('button, a, select, input, summary') && !(event.key.toLowerCase() === 'e' && target.closest('.mv-marks, .mv-walk-tools, .mv-aim'))) return;
            const current = explore.hotspots.find(item => item.id === state.activeHotspotId);
            if (current) {
                if (current.advancesTo) choose(current.effects, undefined, current.advancesTo);
                else open(null);
            } else if (act()) event.preventDefault();
        };
        const release = (event: KeyboardEvent) => { if (['e', 'E', 'Enter', ' '].includes(event.key)) stopWork(); };
        window.addEventListener('keydown', onKey);
        window.addEventListener('keyup', release);
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('keyup', release);
        };
    }, [explore, open, act, choose]);

    if (!explore) return null;
    const goal = explore.hotspots.find(item => item.advancesTo);

    return <>
        <Signs beat={explore} open={!!hotspot} />
        {hotspot?.glasses && <Glasses />}
        {!hotspot && <Aim text={explore.prompt} goal={goal} />}
        {!hotspot && <Answer />}
        {!hotspot && on && <button type="button" className="mv-leave" onClick={leave}><kbd aria-hidden="true">E</kbd>{t(`walk.leave.${on.kind}`)}</button>}
        {hotspot && <div className="mv-caption-dock">
            <div className="mv-subtitle mv-subtitle-lore">
                <p className="mv-kicker">{speaker ? speaker.name : hotspot.title}</p>
                <p className="mv-narration">{hotspot.description}
                    {script?.chapterId === 'timur-legacy' && ['registan', 'mosque', 'council'].includes(hotspot.id) &&
                        <span className="timur-annotation">{t('experience-timur-legacy:fieldNotes.' + hotspot.id)}</span>}
                </p>
                <div className="mv-subtitle-actions">
                    {hotspot.advancesTo ? <>
                        <button type="button" className="mv-quiet" onClick={() => open(null)}>{t('walk.stay')}</button>
                        <button type="button" className="mv-primary" autoFocus onClick={() => {
                            sound.cue('choose');
                            choose(hotspot.effects, undefined, hotspot.advancesTo!);
                        }}>{t('cinematic.next')} →</button>
                    </> : <button type="button" className="mv-primary" autoFocus onClick={() => open(null)}>{t('walk.back')}</button>}
                </div>
            </div>
        </div>}
    </>;
}
