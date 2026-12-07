import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useExperience } from '../store';
import { voice, type Spoken } from '../audio/voice';

/**
 * Speaks `text` whenever it changes and stops when the caller unmounts.
 * `onSpoken` fires only when a voice actually read the whole line.
 */
export function useNarrate(text: string | null | undefined, speaker?: string, onSpoken?: () => void) {
    const { i18n } = useTranslation();
    const chapterId = useExperience((s) => s.script?.chapterId);
    const lang = i18n.resolvedLanguage ?? i18n.language;
    const callback = useRef(onSpoken);
    callback.current = onSpoken;
    const [state, setState] = useState<Spoken | 'speaking'>('silent');

    useEffect(() => {
        if (!text || !chapterId) return;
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
    }, [text, speaker, chapterId, lang]);

    return state;
}
