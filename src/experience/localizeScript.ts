import type { TFunction } from 'i18next';
import type {
    ArmyConfig,
    Beat,
    BattleConfig,
    Deed,
    EndingDef,
    ExperienceChoice,
    ExperienceScript,
    Hotspot,
    NarrationLine,
    TacticalEvent,
    TacticalOption,
} from './types';

/**
 * Returns a deep-cloned copy of `script` where every human-readable text field
 * has been replaced by `t(key, { defaultValue: <originalText> })`.
 *
 * Keys are built under the namespace `experience-${script.chapterId}`. The
 * structure (array lengths, ids) is always read from the ORIGINAL `script`, so
 * translations can never alter the shape of the data. Ids, numbers, colors,
 * camera paths, flags, enums and stat values are copied verbatim.
 */
export function localizeScript(script: ExperienceScript, t: TFunction): ExperienceScript {
    const ns = `experience-${script.chapterId}`;

    /** t() with namespace prefix + defaultValue fallback to the original text. */
    const tr = (key: string, original: string): string =>
        t(`${ns}:${key}`, { defaultValue: original });

    const localizeNarration = (
        lines: NarrationLine[],
        keyBase: string,
    ): NarrationLine[] =>
        lines.map((line, i) => {
            const next: NarrationLine = {
                ...line,
                text: tr(`${keyBase}.${i}.text`, line.text),
            };
            if (line.speaker !== undefined) {
                next.speaker = tr(`${keyBase}.${i}.speaker`, line.speaker);
            }
            return next;
        });

    const localizeHotspot = (hotspot: Hotspot, beatId: string): Hotspot => {
        const base = `beats.${beatId}.hotspots.${hotspot.id}`;
        return {
            ...hotspot,
            label: tr(`${base}.label`, hotspot.label),
            title: tr(`${base}.title`, hotspot.title),
            description: tr(`${base}.description`, hotspot.description),
        };
    };

    const localizeDeed = (deed: Deed, beatId: string): Deed => {
        const base = `beats.${beatId}.deeds.${deed.id}`;
        return {
            ...deed,
            verb: tr(`${base}.verb`, deed.verb),
            reply: tr(`${base}.reply`, deed.reply),
            ...(deed.name && { name: tr(`${base}.name`, deed.name) }),
            ...(deed.carry && { carry: { ...deed.carry, verb: tr(`${base}.give`, deed.carry.verb) } }),
        };
    };

    const localizeOption = (option: ExperienceChoice, beatId: string): ExperienceChoice => {
        const base = `beats.${beatId}.options.${option.id}`;
        return {
            ...option,
            label: tr(`${base}.label`, option.label),
            description: tr(`${base}.description`, option.description),
        };
    };

    const localizeArmy = (army: ArmyConfig, beatId: string, side: 'player' | 'enemy'): ArmyConfig => ({
        ...army,
        name: tr(`beats.${beatId}.battle.${side}.name`, army.name),
    });

    const localizeTacticalOption = (
        option: TacticalOption,
        beatId: string,
        eventId: string,
    ): TacticalOption => {
        const base = `beats.${beatId}.battle.events.${eventId}.options.${option.id}`;
        return {
            ...option,
            label: tr(`${base}.label`, option.label),
            description: tr(`${base}.description`, option.description),
        };
    };

    const localizeTacticalEvent = (event: TacticalEvent, beatId: string): TacticalEvent => {
        const base = `beats.${beatId}.battle.events.${event.id}`;
        return {
            ...event,
            title: tr(`${base}.title`, event.title),
            prompt: tr(`${base}.prompt`, event.prompt),
            options: event.options.map((o) => localizeTacticalOption(o, beatId, event.id)),
        };
    };

    const localizeBattle = (battle: BattleConfig, beatId: string): BattleConfig => {
        const base = `beats.${beatId}.battle`;
        return {
            ...battle,
            name: tr(`${base}.name`, battle.name),
            objective: tr(`${base}.objective`, battle.objective),
            player: localizeArmy(battle.player, beatId, 'player'),
            enemy: localizeArmy(battle.enemy, beatId, 'enemy'),
            events: battle.events.map((e) => localizeTacticalEvent(e, beatId)),
        };
    };

    const localizeBeat = (beat: Beat): Beat => {
        const placed = localizeBeatText(beat);
        if (placed.kind === 'ending' || !placed.place) return placed;
        const base = `beats.${beat.id}.place`;
        const place = { ...placed.place, title: tr(`${base}.title`, placed.place.title) };
        if (place.subtitle !== undefined) place.subtitle = tr(`${base}.subtitle`, place.subtitle);
        return { ...placed, place };
    };

    const localizeBeatText = (beat: Beat): Beat => {
        const base = `beats.${beat.id}`;
        switch (beat.kind) {
            case 'cinematic':
                return {
                    ...beat,
                    narration: localizeNarration(beat.narration, `${base}.narration`),
                };
            case 'explore':
                return {
                    ...beat,
                    prompt: tr(`${base}.prompt`, beat.prompt),
                    hotspots: beat.hotspots.map((h) => localizeHotspot(h, beat.id)),
                    ...(beat.deeds && { deeds: beat.deeds.map((d) => localizeDeed(d, beat.id)) }),
                    ...(beat.murmurs && { murmurs: beat.murmurs.map((m) => ({ ...m, line: tr(`${base}.murmurs.${m.id}`, m.line) })) }),
                };
            case 'choice':
                return {
                    ...beat,
                    title: tr(`${base}.title`, beat.title),
                    prompt: tr(`${base}.prompt`, beat.prompt),
                    options: beat.options.map((o) => localizeOption(o, beat.id)),
                };
            case 'battle':
                return {
                    ...beat,
                    battle: localizeBattle(beat.battle, beat.id),
                };
            case 'ride':
                return {
                    ...beat,
                    prompt: tr(`${base}.prompt`, beat.prompt),
                    calls: localizeNarration(beat.calls, `${base}.calls`).map((line, i) => ({ ...line, at: beat.calls[i].at })),
                    arrivals: {
                        early: { ...beat.arrivals.early, narration: localizeNarration(beat.arrivals.early.narration, `${base}.early`) },
                        late: { ...beat.arrivals.late, narration: localizeNarration(beat.arrivals.late.narration, `${base}.late`) },
                    },
                };
            case 'sneak':
                return {
                    ...beat,
                    prompt: tr(`${base}.prompt`, beat.prompt),
                    goals: beat.goals.map((g) => ({
                        ...g,
                        label: tr(`${base}.goals.${g.id}.label`, g.label),
                        ...(g.verb && { verb: tr(`${base}.goals.${g.id}.verb`, g.verb) }),
                        ...(g.done && { done: localizeNarration([g.done], `${base}.goals.${g.id}.done`)[0] }),
                    })),
                    stir: localizeNarration([beat.stir], `${base}.stir`)[0],
                    lost: localizeNarration([beat.lost], `${base}.lost`)[0],
                    halt: localizeNarration([beat.halt], `${base}.halt`)[0],
                    answers: beat.answers.map((a) => ({
                        ...a,
                        label: tr(`${base}.answers.${a.id}.label`, a.label),
                        description: tr(`${base}.answers.${a.id}.description`, a.description),
                        reply: localizeNarration([a.reply], `${base}.answers.${a.id}.reply`)[0],
                    })),
                };
            case 'ending':
                return { ...beat };
        }
    };

    const localizeEnding = (ending: EndingDef): EndingDef => {
        const base = `endings.${ending.id}`;
        return {
            ...ending,
            title: tr(`${base}.title`, ending.title),
            subtitle: tr(`${base}.subtitle`, ending.subtitle),
            epilogue: localizeNarration(ending.epilogue, `${base}.epilogue`),
        };
    };

    const beats: Record<string, Beat> = {};
    for (const [beatId, beat] of Object.entries(script.beats)) {
        beats[beatId] = localizeBeat(beat);
    }

    const characters = script.characters
        ? Object.fromEntries(
              Object.entries(script.characters).map(([id, c]) => [
                  id,
                  {
                      ...c,
                      name: tr(`characters.${id}.name`, c.name),
                      role: tr(`characters.${id}.role`, c.role),
                  },
              ]),
          )
        : undefined;

    return {
        ...script,
        title: tr('title', script.title),
        era: tr('era', script.era),
        beats,
        endings: script.endings.map(localizeEnding),
        ...(script.memories && { memories: script.memories.map((line, i) => ({ ...line, text: tr(`memories.${i}.text`, line.text) })) }),
        characters,
    };
}
