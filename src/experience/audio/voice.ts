/* Only play matching recordings. Unrecorded lines remain subtitled. */
import { sound } from './sound';
import { speech } from './speech';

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
    speaker?: string;
}

class VoiceEngine {
    private token = 0;
    private audio: HTMLAudioElement | null = null;
    private manifests = new Map<string, Promise<Set<string>>>();
    private held = false;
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

    stop() {
        this.token++;
        this.audio?.pause();
        this.audio = null;
        sound.duck(false);
        const finish = this.finish;
        this.finish = null;
        finish?.('cancelled');
    }

    /** Pause mid-line while another view covers the story, and pick the line up again afterwards. */
    hold(on: boolean) {
        this.held = on;
        if (on) this.audio?.pause();
        else this.audio?.play().catch(() => this.finish?.('silent'));
    }

    /** Speak one line. Resolves when it ends, is cancelled, or cannot be voiced at all. */
    async speak(text: string, options: SpeakOptions): Promise<Spoken> {
        this.stop();
        const line = text.trim();
        if (!line || sound.muted || typeof window === 'undefined') { speech.unvoiced(line); return 'silent'; }
        const token = ++this.token;
        const lang = options.lang.slice(0, 2);
        const clips = await this.manifest(options.chapterId, lang);
        if (token !== this.token) return 'cancelled';

        const hash = lineHash(line);
        if (clips.has(hash)) {
            return new Promise<Spoken>((resolve) => {
                const url = `/voice/${options.chapterId}/${lang}/${hash}.mp3`;
                const audio = new Audio(url);
                const done = (result: Spoken) => {
                    if (this.finish !== done) return;
                    if (result === 'silent') speech.unvoiced(line);
                    this.finish = null;
                    sound.duck(false);
                    resolve(result);
                };
                this.audio = audio;
                this.finish = done;
                audio.onended = () => done('spoken');
                audio.onerror = () => done('silent');
                sound.duck(true);
                speech.voiced(line, audio, url);
                if (!this.held) audio.play().catch(() => done('silent'));
            });
        }

        speech.unvoiced(line);
        return 'silent';
    }
}

export const voice = new VoiceEngine();
