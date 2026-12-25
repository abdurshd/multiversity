import { readDiscovered, writeLocal } from './progress';
export { readDiscovered } from './progress';
import { finishLesson } from './tutorial';
import { himself, sites } from './story/sites';
import { create } from 'zustand';
import type {
    Beat,
    BattleOutcome,
    CinematicBeat, SneakBeat,
    EndingDef,
    ExperiencePhase,
    ExperienceScript,
    RideTime,
    StatEffects,
    StatKey,
} from './types';

/** A decision the player made at a choice beat. */
export interface Decision {
    beatId: string;
    optionId: string;
    /** true = followed real history, false = broke from it, undefined = no real counterpart. */
    historical?: boolean;
}

/** State captured on arrival at a choice or battle, so the player can rewind to it. */
export interface Checkpoint {
    beatId: string;
    stats: Record<StatKey, number>;
    flags: string[];
    visitedHotspots: string[];
    decisions: number;
}

/** Short-lived banner after a decision: did the player follow history or break from it? */
export interface HistoryEcho {
    historical: boolean;
    at: number;
}

export interface World {
    title: string;
    icon: string;
    color: string;
    ids: string[];
    historical: boolean;
}

/** Endings grouped by title: variants of one world (reached by different roads) count once. */
export function worldsOf(script: ExperienceScript): World[] {
    const byTitle = new Map<string, World>();
    for (const e of script.endings) {
        const w = byTitle.get(e.title);
        if (w) {
            w.ids.push(e.id);
            w.historical ||= !!e.historical;
        } else {
            byTitle.set(e.title, { title: e.title, icon: e.icon, color: e.color, ids: [e.id], historical: !!e.historical });
        }
    }
    return [...byTitle.values()];
}

interface ExperienceState {
    script: ExperienceScript | null;
    phase: ExperiencePhase;
    beatId: string;
    /** Most recent scene, kept for the ending composition. */
    previousBeatId: string;
    stats: Record<StatKey, number>;
    flags: string[];
    /** Index of the narration line currently displayed (cinematics). */
    narrationIndex: number;
    /** Currently open hotspot card (explore mode). */
    activeHotspotId: string | null;
    /** Character the scene is paying attention to (the adviser whose option is selected). */
    focusId: string | null;
    dispatchPending: boolean;
    survey: boolean;
    inspection: number;
    recordOpen: boolean;
    setFocus: (id: string | null) => void;
    visitedHotspots: string[];
    /** Resolved ending (ending phase). */
    ending: EndingDef | null;
    battleOutcome: BattleOutcome | null;
    /** How a ride ended, once the goal is reached; its last lines are being told. */
    rideTime: RideTime | null;
    /** Bumped to force-remount the battle view per battle beat. */
    battleRunKey: number;
    decisions: Decision[];
    checkpoints: Checkpoint[];
    echo: HistoryEcho | null;
    /** Ending ids found in earlier runs (and this one). */
    discovered: string[];
    /** The ending reached this run was new. */
    newWorld: boolean;
    preview: boolean;

    // ── actions ──
    loadScript: (script: ExperienceScript) => void;
    begin: () => void;
    gotoBeat: (beatId: string) => void;
    advanceNarration: () => void;
    skipCinematic: () => void;
    arrive: (time: RideTime) => void;
    skipRide: () => void;
    /** The far side of a crossing by night is reached, or gone round. */
    slipAway: (flag?: string) => void;
    openHotspot: (id: string | null) => void;
    visitHotspot: (id: string) => void;
    choose: (effects: StatEffects | undefined, flags: string[] | undefined, next: string, optionId?: string) => void;
    applyEffects: (effects?: StatEffects) => void;
    addFlags: (flags: string[]) => void;
    finishBattle: (outcome: BattleOutcome, next: string) => void;
    retryBattle: () => void;
    resolveEnding: () => void;
    rewindTo: (index: number) => void;
    reset: () => void;
}

const clamp = (v: number) => Math.max(0, Math.min(100, v));

function phaseFor(beat: Beat): ExperiencePhase {
    switch (beat.kind) {
        case 'cinematic': return 'cinematic';
        case 'explore': return 'explore';
        case 'choice': return 'choice';
        case 'battle': return 'battle';
        case 'ride': return 'ride';
        case 'sneak': return 'sneak';
        case 'ending': return 'ending';
    }
}

/** Where a cinematic or a crossing by night leads: its first matching road, or the usual one. */
const following = (beat: CinematicBeat | SneakBeat, flags: string[]) => beat.byFlag?.find(([flag]) => flags.includes(flag))?.[1] ?? beat.next;

export const useExperience = create<ExperienceState>((set, get) => ({
    script: null,
    phase: 'loading',
    beatId: '',
    previousBeatId: '',
    stats: { chaos: 20, freedom: 50, diplomacy: 50, strength: 50 },
    flags: [],
    narrationIndex: 0,
    activeHotspotId: null,
    focusId: null,
    dispatchPending: false, survey: true, inspection: -1, recordOpen: false,
    visitedHotspots: [],
    ending: null,
    battleOutcome: null,
    rideTime: null,
    battleRunKey: 0,
    decisions: [],
    checkpoints: [],
    echo: null,
    preview: false,
    discovered: [],
    newWorld: false,

    loadScript: (script) =>
        set({
            script,
            rideTime: null,
            phase: 'loading',
            beatId: script.startBeat,
            previousBeatId: '',
            stats: { ...script.initialStats },
            flags: [],
            narrationIndex: 0,
            activeHotspotId: null,
            focusId: null,
            dispatchPending: false, survey: true, inspection: -1, recordOpen: false,
            visitedHotspots: [],
            ending: null,
            battleOutcome: null,
            decisions: [],
            checkpoints: [],
            echo: null,
            preview: false,
            discovered: typeof window === 'undefined' ? [] : readDiscovered(script.chapterId),
            newWorld: false,
        }),

    begin: () => {
        const { script } = get();
        if (!script) return;
        get().gotoBeat(script.startBeat);
    },

    gotoBeat: (beatId) => {
        const { script } = get();
        const beat = script?.beats[beatId];
        if (!script || !beat) return;
        const phase = phaseFor(beat);
        if (beat.kind === 'choice' || beat.kind === 'battle') {
            const s = get();
            const cp: Checkpoint = {
                beatId,
                stats: { ...s.stats },
                flags: [...s.flags],
                visitedHotspots: [...s.visitedHotspots],
                decisions: s.decisions.length,
            };
            const last = s.checkpoints[s.checkpoints.length - 1];
            set({ checkpoints: last?.beatId === beatId ? s.checkpoints : [...s.checkpoints, cp] });
        }
        set((s) => ({
            beatId,
            previousBeatId: s.beatId === beatId ? s.previousBeatId : s.beatId,
            phase,
            narrationIndex: 0,
            rideTime: null,
            activeHotspotId: null,
            focusId: null,
            dispatchPending: false, survey: true, inspection: -1,
            // a player who was the witness has already seen what became of him
            recordOpen: beat.kind === 'ending' && s.decisions.some(d => himself.has(d.beatId)),
            battleRunKey: beat.kind === 'battle' ? s.battleRunKey + 1 : s.battleRunKey,
        }));
        if (beat.kind === 'ending') get().resolveEnding();
    },

    advanceNarration: () => {
        const { script, beatId, narrationIndex, rideTime } = get();
        const beat = script?.beats[beatId];
        if (beat?.kind === 'ride' && rideTime) {
            if (narrationIndex + 1 < beat.arrivals[rideTime].narration.length) set({ narrationIndex: narrationIndex + 1 });
            else get().gotoBeat(beat.next);
            return;
        }
        if (!beat || beat.kind !== 'cinematic') return;
        if (narrationIndex + 1 < beat.narration.length) {
            set({ narrationIndex: narrationIndex + 1, dispatchPending:false });
        } else {
            get().gotoBeat(following(beat, get().flags));
        }
    },

    skipCinematic: () => {
        const { script, beatId } = get();
        const beat = script?.beats[beatId];
        if (beat?.kind === 'cinematic') get().gotoBeat(following(beat, get().flags));
    },

    arrive: (time) => {
        const { script, beatId, rideTime } = get();
        const beat = script?.beats[beatId];
        if (beat?.kind !== 'ride' || rideTime) return;
        get().addFlags([beat.arrivals[time].flag]);
        set({ rideTime: time, narrationIndex: 0 });
    },

    skipRide: () => {
        const { script, beatId } = get();
        const beat = script?.beats[beatId];
        if (beat?.kind === 'ride') get().gotoBeat(beat.next);
    },

    slipAway: (flag) => {
        const { script, beatId } = get();
        const beat = script?.beats[beatId];
        if (beat?.kind !== 'sneak') return;
        if (flag) get().addFlags([flag]);
        get().gotoBeat(following(beat, get().flags));
    },

    openHotspot: (id) => {
        if(id) {
            const { script, beatId }=get();
            const beat=script?.beats[beatId];
            if(beat?.kind==='explore' && beat.hotspots.some(h=>h.id===id && (h.speaker||h.advancesTo))) finishLesson('talk');
        }
        set({ activeHotspotId: id });
    },
    setFocus: (id) => set({ focusId: id }),

    visitHotspot: (id) =>
        set((s) => ({
            visitedHotspots: s.visitedHotspots.includes(id)
                ? s.visitedHotspots
                : [...s.visitedHotspots, id],
        })),

    choose: (effects, flags, next, optionId) => {
        const { script, beatId } = get();
        const beat = script?.beats[beatId];
        if (beat?.kind === 'choice') {
            // find the picked option (overlays pass its effects/flags/next, not the option itself)
            const key = (f?: string[]) => (f ?? []).join('|');
            const option = beat.options.find((o) => o.id === optionId)
                ?? beat.options.find((o) => o.next === next && key(o.flags) === key(flags))
                ?? beat.options.find((o) => o.next === next);
            if (option) {
                const known = beat.options.some((o) => o.historical);
                if(!get().preview) {
                    finishLesson(known ? 'choice' : 'fictional');
                }
                const historical = known ? option.historical === true : undefined;
                set((s) => ({
                    decisions: [...s.decisions, { beatId, optionId: option.id, historical }],
                    echo: historical === undefined ? s.echo : { historical, at: Date.now() },
                }));
            }
        }
        get().applyEffects(effects);
        if (flags?.length) get().addFlags(flags);
        const site = script && sites[script.chapterId];
        const decision = get().decisions[get().decisions.length - 1];
        get().gotoBeat(next);
        // Commit the choice atomically. Show its effect on the home street
        // before starting the destination scene or its battle clock.
        if (site && beat?.kind === 'choice' && decision?.beatId === beatId && !himself.has(beatId)) {
            set({ dispatchPending: true });
        }
    },

    applyEffects: (effects) => {
        if (!effects) return;
        set((s) => {
            const stats = { ...s.stats };
            (Object.keys(effects) as StatKey[]).forEach((k) => {
                stats[k] = clamp(stats[k] + (effects[k] ?? 0));
            });
            return { stats };
        });
    },

    addFlags: (flags) =>
        set((s) => ({ flags: [...s.flags, ...flags.filter((f) => !s.flags.includes(f))] })),

    finishBattle: (outcome, next) => {
        set({ battleOutcome: outcome });
        get().gotoBeat(next);
    },

    retryBattle: () => {
        const { beatId, phase, checkpoints, decisions } = get();
        const checkpoint = checkpoints[checkpoints.length - 1];
        if (phase !== 'battle' || checkpoint?.beatId !== beatId) return;
        set((s) => ({
            stats: { ...checkpoint.stats },
            flags: [...checkpoint.flags],
            visitedHotspots: [...checkpoint.visitedHotspots],
            decisions: decisions.slice(0, checkpoint.decisions),
            battleOutcome: null,
            battleRunKey: s.battleRunKey + 1,
        }));
    },

    resolveEnding: () => {
        const { script, flags, stats } = get();
        if (!script) return;
        const matches = script.endings
            .filter((e) => {
                if (e.requiresFlags?.some((f) => !flags.includes(f))) return false;
                if (e.forbidsFlags?.some((f) => flags.includes(f))) return false;
                if (e.statGates) {
                    for (const [key, gate] of Object.entries(e.statGates)) {
                        const v = stats[key as StatKey];
                        if (!gate) continue;
                        if (gate[0] === '<' && !(v < gate[1])) return false;
                        if (gate[0] === '>=' && !(v >= gate[1])) return false;
                    }
                }
                return true;
            })
            .sort((a, b) => b.priority - a.priority);
        const chosen = matches[0] ?? script.endings.find((e) => e.id === script.defaultEnding);
        const told = chosen?.epilogue.filter(({ when }) => !when || flags.includes(when)) ?? [];
        told.splice(Math.max(1, told.length - 1), 0, ...(script.memories ?? []).filter(({ when, unless }) => flags.includes(when) && !(unless && flags.includes(unless))));
        const ending = chosen ? { ...chosen, epilogue: told } : null;
        const known = get().discovered;
        const newWorld = !!ending && !known.includes(ending.id);
        const discovered = ending && newWorld ? [...known, ending.id] : known;
        if (!get().preview && newWorld && typeof window !== 'undefined') writeLocal('mv:worlds:'+script.chapterId, discovered);
        set({ ending, phase: 'ending', discovered, newWorld });
    },

    rewindTo: (index) => {
        const { checkpoints, decisions } = get();
        const cp = checkpoints[index];
        if (!cp) return;
        set({
            stats: { ...cp.stats },
            flags: [...cp.flags],
            visitedHotspots: [...cp.visitedHotspots],
            decisions: decisions.slice(0, cp.decisions),
            checkpoints: checkpoints.slice(0, index),
            ending: null,
            battleOutcome: null,
            echo: null,
            newWorld: false,
        });
        get().gotoBeat(cp.beatId);
    },

    reset: () => {
        const { script } = get();
        if (script) get().loadScript(script);
    },
}));

/** Convenience selector: the current beat object. */
export function useCurrentBeat(): Beat | null {
    const script = useExperience((s) => s.script);
    const beatId = useExperience((s) => s.beatId);
    return script?.beats[beatId] ?? null;
}
