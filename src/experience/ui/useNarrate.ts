import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { useExperience } from '../store';
import { sound } from '../audio/sound';
import { voice, type Spoken } from '../audio/voice';
import { hasQuotes, speech } from '../audio/speech';
import { COMPANY } from '../people/company';

const subscribeMuted = (notify:()=>void) => sound.subscribe(notify);

const slug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[̀-ͯʻʼ'.]/g, '').normalize('NFC').trim().replace(/\s+/g, '-');
/** Speakers who have no entry among an episode's characters, by the name on screen. */
const KNOWN: Record<string, string> = { 'nikolay-i': 'nicholas', '니콜라이-1세': 'nicholas' };

/** A line names its speaker by id or by the name shown on screen. Returns every name a figure on the stage may go by. */
function characterOf(speaker: string | undefined): string | null {
    if (!speaker || speaker === 'The Chronicle') return null;
    const characters = useExperience.getState().script?.characters ?? {};
    const known = characters[speaker] ?? Object.values(characters).find(c => c.name === speaker);
    const name = slug(speaker);
    return [...new Set([known?.id, known && slug(known.name), name, KNOWN[name]])].filter(Boolean).join(' ');
}

/**
 * Speaks `text` whenever it changes and stops when the caller unmounts.
 * `onSpoken` fires only when a voice actually read the whole line.
 * `atStop`: the line belongs to a stop on a walk. What stands between quotation marks is said by whoever stands there.
 */
export function useNarrate(text: string | null | undefined, speaker?: string, onSpoken?: () => void, atStop = false) {
    const { i18n } = useTranslation();
    const chapterId = useExperience((s) => s.script?.chapterId);
    const muted = useSyncExternalStore(subscribeMuted, () => sound.muted, () => false);
    const lang = i18n.resolvedLanguage ?? i18n.language;
    const callback = useRef(onSpoken);
    callback.current = onSpoken;
    const [state, setState] = useState<Spoken | 'speaking'>('silent');

    // the figure who says this line moves its lips, with or without sound; the narrator is nobody on the stage
    useEffect(() => text ? speech.say(characterOf(speaker) ?? (atStop && hasQuotes(text) ? COMPANY : null), text, !muted, atStop) : undefined, [text, speaker, muted, atStop]);

    useEffect(() => {
        if (!text || !chapterId || muted) return;
        let live = true;
        setState('speaking');
        voice.speak(text, { chapterId, lang, speaker }).then((result) => {
            if (!live) return;
            setState(result);
            if (result === 'spoken') callback.current?.();
        });
        return () => {
            live = false;
            voice.stop();
        };
    }, [text, speaker, chapterId, lang, muted]);

    return muted ? 'silent' : state;
}

/** Speaks several lines one after another, such as an ending's epilogue. */
export function useNarrateLines(lines: readonly string[] | undefined) {
    const key = lines?.join('\n') ?? '';
    const [position, setPosition] = useState({ key, index: 0 });
    const index = position.key === key ? position.index : 0;
    useNarrate(lines?.[index], undefined, () => setPosition({ key, index: index + 1 }));
}
