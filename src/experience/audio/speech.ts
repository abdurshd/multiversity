/* Who says the line on screen, and how the mouth moves while it is said. Read every frame by people/face.ts. */

import { COMPANY, goesBy } from '../people/company';

/** Mouth shapes over time: how far the jaw drops, and how wide (above zero) or round (below) the lips are. */
interface Lips {
    /** Samples a second. */
    rate: number;
    open: Float32Array;
    wide: Float32Array;
    /** Where the words stand between quotation marks, as shares of the whole line. */
    said?: [number, number][];
}

const RATE = 50;
/** Lips take their shape a moment before the sound is heard. */
const LEAD = .05;

// ─── From a recording ───────────────────────────────────────────────────────
const traced = new Map<string, Promise<Lips | null>>();

/**
 * Measures a voice clip ahead of time. The clip itself is played by an ordinary audio element and never
 * runs through WebAudio, so a browser that lacks or blocks it still speaks: only the lips fall back to a rhythm.
 */
export function traceLips(url: string): Promise<Lips | null> {
    let entry = traced.get(url);
    if (!entry) {
        if (traced.size > 24) traced.clear();
        entry = measure(url).catch(() => null);
        traced.set(url, entry);
    }
    return entry;
}

async function measure(url: string): Promise<Lips | null> {
    if (typeof OfflineAudioContext === 'undefined') return null;
    const response = await fetch(url);
    if (!response.ok) return null;
    const sound = await new OfflineAudioContext(1, 1, 22050).decodeAudioData(await response.arrayBuffer());
    const wave = sound.getChannelData(0), step = Math.round(sound.sampleRate / RATE), n = Math.ceil(wave.length / step);
    const loud = new Float32Array(n), bright = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        let power = 0, edge = 0, last = 0;
        for (let k = i * step, end = Math.min(k + step, wave.length); k < end; k++) {
            const v = wave[k];
            power += v * v;
            edge += (v - last) * (v - last);
            last = v;
        }
        loud[i] = Math.sqrt(power / step);
        bright[i] = power > 1e-7 ? Math.sqrt(edge / power) : 0;
    }
    const full = [...loud].sort((a, b) => a - b)[Math.floor(n * .93)] || 1;
    const open = new Float32Array(n), wide = new Float32Array(n);
    let jaw = 0, lips = 0;
    for (let i = 0; i < n; i++) {
        const level = Math.min(1, Math.max(0, loud[i] / full - .1) / .9);
        // hissing consonants are loud and bright but hardly open the mouth
        const hiss = Math.min(1, Math.max(0, bright[i] - .55) / .5);
        const goal = Math.pow(level, .75) * (1 - hiss * .75);
        jaw += (goal - jaw) * (goal > jaw ? .62 : .42);
        lips += ((level > .08 ? Math.min(1, Math.max(-1, (bright[i] - .17) * 4)) : 0) - lips) * .4;
        open[i] = jaw;
        wide[i] = lips;
    }
    return { rate: RATE, open, wide };
}

// ─── From the words alone ───────────────────────────────────────────────────
const VOWELS: Record<string, [open: number, wide: number]> = {
    a: [1, .25], e: [.62, .6], i: [.36, .8], y: [.34, .7], o: [.7, -.75], u: [.36, -1],
};
/** The 21 Korean vowels, in the order in which Unicode builds its syllables. */
const HANGUL = 'aeaeoeoeoaaeouoeeuiui';

/** Opening and closing marks of spoken words; the straight one is both. */
const OPENS = '“«„"', CLOSES = '”»"';

/** Reads a line at the pace of speech: a beat for each syllable, a rest at each comma and full stop. */
export function rhythm(text: string): Lips {
    const beats: [at: number, long: number, open: number, wide: number][] = [];
    let t = .12;
    const say = (vowel: string, long: number) => {
        const [open, wide] = VOWELS[vowel] ?? VOWELS.e;
        const stress = .62 + .38 * Math.abs(Math.sin(beats.length * 2.4 + text.length));
        beats.push([t, long, open * stress, wide]);
        t += long;
    };
    const line = text.toLowerCase().normalize('NFC');
    const said: [number, number][] = [];
    let from = -1;
    for (let i = 0; i < line.length; i++) {
        const c = line[i], code = line.charCodeAt(i) - 0xac00;
        if (from >= 0 && CLOSES.includes(c)) { said.push([from, t]); from = -1; } else if (from < 0 && OPENS.includes(c)) from = t;
        if (code >= 0 && code < 11172) say(HANGUL[Math.floor((code % 588) / 28)] ?? 'a', .15);
        else if (VOWELS[c]) { if (!VOWELS[line[i - 1]]) say(c, .14 + (/[lrmn]/.test(line[i + 1] ?? '') ? .03 : 0)); }
        else if (/[.!?…]/.test(c)) t += .42;
        else if (/[,;:–—]/.test(c)) t += .22;
        else if (c === ' ') t += .03;
        else t += .018;
    }
    const n = Math.ceil((t + .25) * RATE), open = new Float32Array(n), wide = new Float32Array(n);
    for (const [at, long, o, w] of beats) {
        for (let i = Math.floor(at * RATE), end = Math.min(n - 1, Math.ceil((at + long * 1.25) * RATE)); i <= end; i++) {
            const k = Math.sin(Math.PI * Math.min(1, Math.max(0, (i / RATE - at) / (long * 1.25))));
            if (o * k > open[i]) { open[i] = o * k; wide[i] = w; }
        }
    }
    return { rate: RATE, open, wide, said: said.map(([a, b]) => [a / t, b / t]) };
}

const lips = { open: 0, wide: 0 };

function sample(track: Lips, time: number, round = false) {
    const last = track.open.length - 1, at = round ? time * track.rate % last : time * track.rate;
    lips.open = lips.wide = 0;
    if (at < 0 || at >= last) return lips;
    const i = Math.floor(at), k = at - i;
    lips.open = track.open[i] * (1 - k) + track.open[i + 1] * k;
    lips.wide = track.wide[i] * (1 - k) + track.wide[i + 1] * k;
    return lips;
}

// ─── The line on screen ─────────────────────────────────────────────────────
export const hasQuotes = (text: string) => /[“«„"]/.test(text);
/** How much of a line stands between quotation marks, 0 to 1. A word that somebody only cites does not make the rest a narrator's. */
const saidOf = (text: string) => (text.match(/[“«„"][^”»"]*[”»"]/g) ?? []).join('').length / Math.max(1, text.length);

interface Line { by: string | null; text: string; words: Lips | null; recorded: Lips | null; audio: HTMLAudioElement | null; state: 'waiting' | 'voice' | 'words'; since: number; /** Only the words between quotation marks are his; a narrator reads the rest. */ quoted: boolean }

let line: Line | null = null;
let murmur: Lips | null = null;

export const speech = {
    /** A line appears on screen. `by` holds the names of the character who says it, parted by spaces, and is null for the narrator. Returns the way to end it. */
    say(by: string | null, text: string, aloud: boolean, told = false): () => void {
        const mine: Line = { by, text, words: null, recorded: null, audio: null, state: aloud ? 'waiting' : 'words', since: performance.now(), quoted: told && (by === COMPANY || saidOf(text) > .4) };
        line = mine;
        return () => { if (line === mine) line = null; };
    },
    /** A recording of this line starts to play. */
    voiced(text: string, audio: HTMLAudioElement, url: string) {
        const mine = line;
        if (!mine || mine.text.trim() !== text) return;
        mine.audio = audio;
        mine.state = 'voice';
        if (mine.by) void traceLips(url).then(track => { mine.recorded = track; });
    },
    /** Nobody recorded this line: the lips read it from the words. */
    unvoiced(text: string) {
        if (!line || line.text.trim() !== text) return;
        line.state = 'words';
        line.audio = null;
        line.since = performance.now();
    },
    /** Names of the character who is speaking, null for the narrator or silence. */
    get by() { return line?.by ?? null; },
    /** Whether the line belongs to a figure: `lincoln` and `lincoln-indoors` both say what Abraham Lincoln says. */
    isBy(who: string) { return !!line?.by && goesBy(line.by, who); },
    /** True while any line is on screen, also the narrator's. */
    get busy() { return !!line; },
    /** True while the speaker's own words are being said: not before, not after, and not while a narrator tells what he does. */
    get aloud() {
        if (!line || line.state === 'waiting' || line.audio && (line.audio.paused || line.audio.ended)) return false;
        const words = line.words ??= rhythm(line.text), long = words.open.length / words.rate;
        const at = line.audio ? line.audio.currentTime / (line.audio.duration || long) : (performance.now() - line.since) / 1000 / long;
        return at < 1 && (!line.quoted || !!words.said?.some(([from, to]) => at >= from && at <= to));
    },
    /** The speaker's mouth now. The object is reused by the next call. */
    lips() {
        if (!line || line.state === 'waiting' || !this.aloud) { lips.open = lips.wide = 0; return lips; }
        if (line.audio) {
            return sample(line.recorded ?? (line.words ??= rhythm(line.text)), line.audio.currentTime + LEAD);
        }
        return sample(line.words ??= rhythm(line.text), (performance.now() - line.since) / 1000);
    },
    /** Someone who talks on the set while no line is on screen. */
    murmur(time: number) {
        return sample(murmur ??= rhythm('We have waited long enough, all of us. If they come, then we will answer. But not before morning! Remember what he told you: hold the door, and say nothing.   '), Math.max(0, time), true);
    },
};
