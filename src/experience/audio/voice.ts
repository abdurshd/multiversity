/* Spoken narration. A recorded clip is used when the episode ships one for the line
   (public/voice/<chapter>/<lang>/<hash>.mp3); otherwise the browser's own voice reads it.
   When neither exists the line stays silent and the subtitle carries it alone. */
import { sound } from './sound';

/** 32-bit FNV-1a of the trimmed line: the clip file name. Mirrored in scripts/voice-lines.cjs. */
export function lineHash(text: string): string {
    let h = 0x811c9dc5;
    const s = text.trim();
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
}

export type Spoken = 'spoken' | 'silent' | 'cancelled';

interface SpeakOptions {
    chapterId: string;
    /** i18n language code: en, uz or ko. */
    lang: string;
    /** Who is talking; the browser voice shifts pitch per speaker. */
    speaker?: string;
}

const LOCALE: Record<string, string> = { en: 'en', uz: 'uz', ko: 'ko' };
const PREFERRED = /natural|neural|premium|enhanced|google|online/i;

function speakerPitch(speaker: string | undefined): number {
    if (!speaker) return 1;
    let sum = 0;
    for (let i = 0; i < speaker.length; i++) sum = (sum * 31 + speaker.charCodeAt(i)) % 997;
    return 0.82 + (sum % 9) * 0.045;
}

class VoiceEngine {
    private token = 0;
    private audio: HTMLAudioElement | null = null;
    private manifests = new Map<string, Promise<Set<string>>>();
    private finish: ((result: Spoken) => void) | null = null;

    private manifest(chapterId: string, lang: string): Promise<Set<string>> {
        const key = `${chapterId}/${lang}`;
        let entry = this.manifests.get(key);
        if (!entry) {
            entry = fetch(`/voice/${chapterId}/${lang}.json`)
                .then((response) => (response.ok ? response.json() : []))
                .then((list: unknown) => new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []))
                .catch(() => new Set<string>());
            this.manifests.set(key, entry);
        }
        return entry;
    }

    /** Fetch the clip list early so the first line does not wait for it. */
    preload(chapterId: string, lang: string) {
        void this.manifest(chapterId, lang.slice(0, 2));
    }

    private browserVoice(lang: string): SpeechSynthesisVoice | null {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
        const wanted = LOCALE[lang] ?? lang;
        const voices = window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(wanted));
        if (!voices.length) return null;
        return voices.find((voice) => PREFERRED.test(voice.name)) ?? voices[0];
    }

    stop() {
        this.token++;
        this.audio?.pause();
        this.audio = null;
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
        sound.duck(false);
        const finish = this.finish;
        this.finish = null;
        finish?.('cancelled');
    }

    /** Speak one line. Resolves when it ends, is cancelled, or cannot be voiced at all. */
    async speak(text: string, options: SpeakOptions): Promise<Spoken> {
        this.stop();
        const line = text.trim();
        if (!line || sound.muted || typeof window === 'undefined') return 'silent';
        const token = ++this.token;
        const lang = options.lang.slice(0, 2);
        const clips = await this.manifest(options.chapterId, lang);
        if (token !== this.token) return 'cancelled';

        const hash = lineHash(line);
        if (clips.has(hash)) {
            return new Promise<Spoken>((resolve) => {
                const audio = new Audio(`/voice/${options.chapterId}/${lang}/${hash}.mp3`);
                const done = (result: Spoken) => {
                    if (this.finish !== done) return;
                    this.finish = null;
                    sound.duck(false);
                    resolve(result);
                };
                this.audio = audio;
                this.finish = done;
                audio.onended = () => done('spoken');
                audio.onerror = () => done('silent');
                sound.duck(true);
                audio.play().catch(() => done('silent'));
            });
        }

        const voice = this.browserVoice(lang);
        if (!voice) return 'silent';
        return new Promise<Spoken>((resolve) => {
            const utterance = new SpeechSynthesisUtterance(line);
            const done = (result: Spoken) => {
                if (this.finish !== done) return;
                this.finish = null;
                sound.duck(false);
                resolve(result);
            };
            utterance.voice = voice;
            utterance.lang = voice.lang;
            utterance.rate = 0.97;
            utterance.pitch = speakerPitch(options.speaker);
            utterance.onend = () => done('spoken');
            utterance.onerror = () => done('silent');
            this.finish = done;
            sound.duck(true);
            window.speechSynthesis.speak(utterance);
        });
    }
}

export const voice = new VoiceEngine();
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    // Chrome fills the voice list asynchronously; asking once starts the load.
    window.speechSynthesis.getVoices();
}
