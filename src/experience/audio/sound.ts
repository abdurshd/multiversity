/* Procedural sound for the 3D episodes: ambience, a musical pad that follows the
   story's mood, UI cues and battle effects. Everything is synthesised with the Web
   Audio API, so there are no audio files to download or license. */

import type { BattleEra, EnvironmentId } from '../types';
import { VOICES, type Voice } from './places';

export type Ambience = 'city' | 'wind' | 'snow' | 'sea' | 'field' | 'interior';
export type Mood = 'calm' | 'tense' | 'battle' | 'resolve' | 'dark';
type Motor = 'cab' | 'rover' | 'props' | 'diesel' | 'coach';
/** How each motor is built up: its voices, how dull it is, and how pitch and loudness follow the effort. */
const MOTORS: Record<Motor, { voices: [OscillatorType, number, number][]; dull: number; pitch: [number, number]; level: [number, number] }> = {
    cab: { voices: [['sawtooth', 34, .5], ['square', 17, .5], ['triangle', 68, .3]], dull: 420, pitch: [.8, 1.15], level: [.05, .04] },
    rover: { voices: [['sine', 92, .6], ['triangle', 184, .22], ['sawtooth', 46, .18]], dull: 900, pitch: [.6, 1.7], level: [.02, .035] },
    // four big radials that never run quite together
    props: { voices: [['sawtooth', 61, .4], ['sawtooth', 62.3, .4], ['triangle', 91.6, .4], ['square', 30.4, .24]], dull: 340, pitch: [.55, .6], level: [.035, .05] },
    // iron tyres on a hard road, and a body that creaks in its straps
    coach: { voices: [['triangle', 41, .6], ['sawtooth', 27.5, .3], ['triangle', 63.7, .3]], dull: 210, pitch: [.6, .75], level: [.004, .06] },
    diesel: { voices: [['square', 23, .5], ['sawtooth', 46.4, .45], ['triangle', 92.5, .3]], dull: 520, pitch: [.75, .85], level: [.05, .05] },
};

export type Cue =
    | 'tap'
    | 'hover'
    | 'choose'
    | 'history'
    | 'diverge'
    | 'discover'
    | 'order'
    | 'victory'
    | 'defeat'
    | 'stinger'
    | 'rewind'
    | 'stir'
    | 'lost'
    | 'caught';

const MUTE_KEY = 'mv:muted';

function readMuted(): boolean {
    try {
        return window.localStorage.getItem(MUTE_KEY) === '1';
    } catch {
        return false;
    }
}

/** Pick an ambience bed for a scene from its environment id. */
export function ambienceFor(env: EnvironmentId): Ambience {
    if (/winter|chosin|senate|valley-forge|hungnam|delaware/.test(env)) return 'snow';
    if (/kaesong|elbe/.test(env)) return 'field';
    if (/harbor|yeongdo|incheon|midway|busan|normandy|sargasso/.test(env)) return 'sea';
    if (/front|marne|antietam|gettysburg|valmy|marengo|alamein|sudeten|yorktown|great-wall|anatolia|varennes/.test(env)) return 'field';
    if (/hall|smolny|assembly|southwick|compiegne|fords|versailles|briefing|control|datacenter|hospital|depot|court|office|wolfsschanze|white-house|council|serpukhov|b59|burgerbrau|tunnel|post-1933|coach-house|sleeping-car|washington-1950|moscow-1950/.test(env)) return 'interior';
    if (/caribbean|cuba|reykjavik/.test(env)) return 'sea';
    if (/mars|space/.test(env)) return 'wind';
    if (/steppe|campus|konstanz/.test(env)) return 'wind';
    return 'city';
}

export type Ground = 'stone' | 'snow' | 'wood' | 'metal' | 'earth' | 'grass' | 'gravel';

/** What the player walks on, for the sound of the steps. */
export function groundOf(env: EnvironmentId): Ground {
    if (/winter|chosin|senate|valley-forge|siberia|hungnam|delaware|trenton|konopiste-1916|ai-border/.test(env)) return 'snow';
    if (/reykjavik/.test(env)) return 'gravel';
    if (/midway|b59/.test(env)) return 'metal';
    if (/hall|southwick|white-house|serpukhov|burgerbrau|post-1933|hospital|ward|office|court|control|depot|coach-house|sleeping-car|night-train/.test(env)) return 'wood';
    if (/gettysburg|marne|front|springfield|antietam|steppe|mars|kaesong|tunnel/.test(env)) return 'earth';
    return 'stone';
}

// Chords as frequencies (Hz). Low voicings keep the pad under the narration.
const CHORDS: Record<Mood, number[]> = {
    calm: [110, 164.81, 246.94, 261.63], // A2 E3 B3 C4: open, a little wistful
    tense: [73.42, 110, 155.56, 174.61], // D2 A2 D#3 F3: unresolved
    battle: [82.41, 123.47, 164.81, 196], // E2 B2 E3 G3, pulsed
    resolve: [130.81, 196, 261.63, 329.63], // C3 G3 C4 E4
    dark: [65.41, 98, 155.56, 185], // C2 G2 D#3 F#3
};

interface AmbienceVoice {
    src: AudioBufferSourceNode;
    gain: GainNode;
    lfo: OscillatorNode;
    kind: Ambience;
}

interface PadVoice {
    oscs: OscillatorNode[];
    gain: GainNode;
    trem?: OscillatorNode;
    mood: Mood;
}

export class SoundEngine {
    private ctx: AudioContext | null = null;
    private master: GainNode | null = null;
    private sfxBus: GainNode | null = null;
    private noise: AudioBuffer | null = null;
    private echo: ConvolverNode | null = null;
    private field: { gain: GainNode; stop: () => void; timer: number } | null = null;
    private amb: AmbienceVoice | null = null;
    private pad: PadVoice | null = null;
    private distantTimer: number | null = null;
    private wantedAmbience: Ambience | null = null;
    private wantedMood: Mood | null = null;
    private lastCue: Record<string, number> = {};
    private lifeTimer: number | null = null;
    /** Five places from left to right; a shot is sent to the nearest one. */
    private stage: StereoPannerNode[] = [];
    private clash: { gain: GainNode; filter: BiquadFilterNode } | null = null;
    private engine: { kind: Motor; gain: GainNode; pitch: AudioParam[]; stop: () => void } | null = null;
    private air: { place: EnvironmentId; rain: number; wind: number; snow: boolean } | null = null;
    private storm: { patter: GainNode; roof: BiquadFilterNode; roar: GainNode; gust: GainNode; pipe: BiquadFilterNode; whistle: GainNode; stop: () => void } | null = null;
    private blown = 0;
    private rush: { gain: GainNode; filter: BiquadFilterNode; src: AudioBufferSourceNode } | null = null;
    private listeners = new Set<() => void>();
    muted = typeof window !== 'undefined' ? readMuted() : false;

    /** Create the audio graph. Must run inside a user gesture (browser autoplay rules). */
    unlock() {
        if (typeof window === 'undefined') return;
        if (!this.ctx) {
            const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
            if (!Ctor) return;
            this.attach(new Ctor());
        }
        if (this.ctx!.state === 'suspended') void this.ctx!.resume();
        if (this.wantedAmbience) this.setAmbience(this.wantedAmbience);
        if (this.wantedMood) this.setMood(this.wantedMood);
        if (this.air && !this.storm) this.weather(this.air);
    }

    /** Builds the mixing desk on a sound card, or on a rendering that is only measured. */
    attach(ctx: AudioContext) {
        this.ctx = ctx;
        const master = ctx.createGain();
        master.gain.value = this.muted ? 0 : 0.9;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.ratio.value = 4;
        // whatever still gets through is held just under full scale
        const limit = ctx.createDynamicsCompressor();
        limit.threshold.value = -5;
        limit.knee.value = 2;
        limit.ratio.value = 20;
        limit.attack.value = .001;
        limit.release.value = .12;
        const trim = ctx.createGain();
        trim.gain.value = .7;
        master.connect(comp).connect(trim).connect(limit).connect(ctx.destination);
        this.master = master;
        const sfx = ctx.createGain();
        sfx.gain.value = 0.8;
        sfx.connect(master);
        this.sfxBus = sfx;
        // older browsers cannot place a sound left or right: there everything comes from the middle
        if (typeof ctx.createStereoPanner === 'function') this.stage = [-.85, -.45, 0, .45, .85].map((pan) => {
            const p = ctx.createStereoPanner();
            p.pan.value = pan;
            p.connect(sfx);
            return p;
        });
        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.noise = buf;
        // the open field answers: a sparse echo that rolls away
        const echo = ctx.createConvolver(), size = Math.floor(ctx.sampleRate * 2.2), answer = ctx.createBuffer(2, size, ctx.sampleRate);
        for (let side = 0; side < 2; side++) {
            const out = answer.getChannelData(side);
            let low = 0;
            for (let i = 0; i < size; i++) {
                const at = i / size, rise = Math.min(1, i / (ctx.sampleRate * .06));
                low += ((Math.random() * 2 - 1) - low) * (.5 - .42 * at);
                out[i] = low * rise * Math.exp(-at * 5.2) * (1 + .7 * Math.sin(at * 23 + side));
            }
        }
        echo.buffer = answer;
        const back = ctx.createGain();
        back.gain.value = .5;
        echo.connect(back).connect(sfx);
        this.echo = echo;
    }

    get ready() {
        return !!this.ctx;
    }

    subscribe(fn: () => void) {
        this.listeners.add(fn);
        return () => {
            this.listeners.delete(fn);
        };
    }

    setMuted(muted: boolean) {
        this.muted = muted;
        try {
            window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
        } catch {
            /* storage blocked: the toggle still works for this visit */
        }
        if (this.ctx && this.master) {
            this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.15);
        }
        this.listeners.forEach((fn) => fn());
    }

    /** Pull music and ambience down while a voice is speaking. */
    duck(on: boolean) {
        if (this.ctx && this.master && !this.muted) {
            this.master.gain.setTargetAtTime(on ? 0.38 : 0.9, this.ctx.currentTime, 0.25);
        }
    }

    // ── ambience ────────────────────────────────────────────────────────────
    setAmbience(kind: Ambience | null) {
        this.wantedAmbience = kind;
        const ctx = this.ctx;
        if (!ctx || !this.master || !this.noise) return;
        if (this.amb?.kind === kind) return;
        const now = ctx.currentTime;
        if (this.amb) {
            const old = this.amb;
            old.gain.gain.setTargetAtTime(0, now, 0.8);
            window.setTimeout(() => {
                old.src.stop();
                old.lfo.stop();
            }, 4000);
            this.amb = null;
        }
        if (this.distantTimer) {
            window.clearTimeout(this.distantTimer);
            this.distantTimer = null;
        }
        if (this.lifeTimer) {
            window.clearTimeout(this.lifeTimer);
            this.lifeTimer = null;
        }
        if (!kind) return;

        const src = ctx.createBufferSource();
        src.buffer = this.noise;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        gain.gain.value = 0;
        const lfo = ctx.createOscillator();
        const lfoDepth = ctx.createGain();
        let level = 0.05;
        switch (kind) {
            case 'wind':
                filter.type = 'bandpass'; filter.frequency.value = 420; filter.Q.value = 0.7;
                lfo.frequency.value = 0.09; lfoDepth.gain.value = 260; level = 0.09;
                lfoDepth.connect(filter.frequency);
                break;
            case 'snow':
                filter.type = 'bandpass'; filter.frequency.value = 650; filter.Q.value = 0.5;
                lfo.frequency.value = 0.07; lfoDepth.gain.value = 380; level = 0.07;
                lfoDepth.connect(filter.frequency);
                break;
            case 'sea':
                filter.type = 'lowpass'; filter.frequency.value = 520; filter.Q.value = 0.3;
                lfo.frequency.value = 0.11; lfoDepth.gain.value = 0.05; level = 0.07;
                lfoDepth.connect(gain.gain);
                break;
            case 'field':
                filter.type = 'lowpass'; filter.frequency.value = 340; filter.Q.value = 0.4;
                lfo.frequency.value = 0.05; lfoDepth.gain.value = 120; level = 0.08;
                lfoDepth.connect(filter.frequency);
                break;
            case 'interior':
                filter.type = 'lowpass'; filter.frequency.value = 220; filter.Q.value = 0.2;
                lfo.frequency.value = 0.03; lfoDepth.gain.value = 20; level = 0.035;
                lfoDepth.connect(filter.frequency);
                break;
            case 'city':
            default:
                filter.type = 'bandpass'; filter.frequency.value = 900; filter.Q.value = 0.4;
                lfo.frequency.value = 0.06; lfoDepth.gain.value = 200; level = 0.035;
                lfoDepth.connect(filter.frequency);
                break;
        }
        lfo.connect(lfoDepth);
        src.connect(filter).connect(gain).connect(this.master);
        src.start();
        lfo.start();
        gain.gain.setTargetAtTime(level, now, 1.2);
        this.amb = { src, gain, lfo, kind };
        if (kind === 'field') this.scheduleDistant();
        this.scheduleLife(kind);
    }

    /** Now and then something nearby is heard: sparrows, a murmur of voices, gulls, a gust, a creaking floor. */
    private scheduleLife(kind: Ambience) {
        this.lifeTimer = window.setTimeout(() => {
            const ctx = this.ctx;
            if (!ctx || this.amb?.kind !== kind) return;
            if (!this.muted && ctx.state === 'running' && !(this.clash && this.clash.gain.gain.value > .004)) {
                const far = this.air && VOICES[this.air.place];
                if (far && Math.random() < .46) this.voice(far[Math.floor(Math.random() * far.length)], ctx.currentTime + .05);
                // nobody sings in the rain
                else if (!(this.air && this.air.rain > .3 && kind === 'city' && Math.random() < .5)) this.life(kind, ctx.currentTime + .05);
            }
            this.scheduleLife(kind);
        }, 2200 + Math.random() * 5200);
    }

    private life(kind: Ambience, t: number) {
        const out = this.stage[Math.floor(Math.random() * 5)], luck = Math.random();
        const birds = (low: number, vol: number) => {
            const notes = 2 + Math.floor(Math.random() * 4);
            for (let i = 0; i < notes; i++) this.tone(low + Math.random() * 900, t + i * (.09 + Math.random() * .05), .07, vol, 'sine', low * (.8 + Math.random() * .5), out);
        };
        const voices = () => {
            // syllables without words: a few people talking across the street
            const pitch = 320 + Math.random() * 260;
            for (let i = 0; i < 9; i++) this.burst(t + i * (.13 + Math.random() * .07), .13, .016 + Math.random() * .012, 'bandpass', pitch + Math.random() * 220, 6, out);
        };
        switch (kind) {
            case 'city':
                if (luck < .4) birds(3400, .008);
                else if (luck < .85) voices();
                else for (let i = 0; i < 8; i++) this.burst(t + i * .21 + (i % 2) * .05, .05, .02, 'bandpass', 1150, 5, out); // hooves on stone
                break;
            case 'field':
                if (luck < .6) birds(2700, .007);
                else this.burst(t, 2.6, .012, 'bandpass', 5200, .5, out); // wind in dry grass
                break;
            case 'sea':
                if (luck < .5) for (let i = 0; i < 3; i++) this.tone(1500, t + i * .34, .3, .008, 'triangle', 980, out);
                else this.burst(t, 3.4, .04, 'lowpass', 700, .4, out);
                break;
            case 'interior':
                if (luck < .35) this.burst(t, .16, .012, 'bandpass', 420, 9, out);
                else if (luck < .7) voices();
                break;
            default:
                this.burst(t, 3.2, .035, 'bandpass', 480 + Math.random() * 300, 1.2, out);
        }
    }

    // ── weather ─────────────────────────────────────────────────────────────
    /** Rain and wind of a place; null for a room or when the scene is left. */
    weather(air: { place: EnvironmentId; rain: number; wind: number; snow: boolean } | null) {
        this.air = air;
        const ctx = this.ctx;
        if (!ctx || !this.master || !this.noise) return;
        const now = ctx.currentTime;
        if (!air) {
            const old = this.storm;
            this.storm = null;
            if (!old) return;
            for (const g of [old.patter, old.roar, old.gust, old.whistle]) g.gain.setTargetAtTime(0, now, .5);
            window.setTimeout(old.stop, 3000);
            return;
        }
        if (!this.storm) {
            const running: AudioScheduledSourceNode[] = [], master = this.master;
            const bed = (filters: [BiquadFilterType, number, number][], rate: number) => {
                const src = ctx.createBufferSource(), gain = ctx.createGain();
                src.buffer = this.noise; src.loop = true; src.playbackRate.value = rate; gain.gain.value = 0;
                let last: AudioNode = src;
                const row = filters.map(([type, pitch, q]) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = pitch; f.Q.value = q; last.connect(f); last = f; return f; });
                last.connect(gain).connect(master);
                src.start(0, Math.random() * 1.9);
                running.push(src);
                return { gain, row };
            };
            const patter = bed([['highpass', 1100, .5], ['lowpass', 6800, .4]], 1), roar = bed([['lowpass', 420, .4]], .9), gust = bed([['bandpass', 300, .8]], .8), whistle = bed([['bandpass', 760, 9]], 1);
            this.storm = { patter: patter.gain, roof: patter.row[1], roar: roar.gain, gust: gust.gain, pipe: gust.row[0], whistle: whistle.gain, stop: () => running.forEach(n => n.stop()) };
        }
        this.storm.patter.gain.setTargetAtTime(air.rain * .034, now, 1.2);
        this.storm.roar.gain.setTargetAtTime(air.rain * air.rain * .06, now, 1.2);
    }

    /** Called while the scene runs: how hard it blows where the listener is, and whether he stands under a roof. */
    blow(gust: number, sheltered: boolean) {
        const ctx = this.ctx, storm = this.storm, air = this.air;
        if (!ctx || !storm || !air || ctx.currentTime - this.blown < .14) return;
        const now = this.blown = ctx.currentTime, k = Math.min(1.5, gust) * (sheltered ? .35 : 1);
        storm.gust.gain.setTargetAtTime(.012 * k + .05 * k * k, now, .35);
        storm.pipe.frequency.setTargetAtTime(210 + k * 260, now, .4);
        storm.whistle.gain.setTargetAtTime(Math.max(0, k - .75) * (air.snow ? .03 : .014), now, .3);
        storm.patter.gain.setTargetAtTime(air.rain * (sheltered ? .02 : .034) * (.85 + Math.min(.4, k * .3)), now, .3);
        storm.roof.frequency.setTargetAtTime(sheltered ? 1900 : 6800, now, .25);
    }

    /** Something far off that belongs to the place. */
    private voice(what: Voice, t: number) {
        const out = this.stage[Math.random() < .5 ? 0 : 4] ?? this.sfxBus!, some = (low: number, high: number) => low + Math.random() * (high - low);
        switch (what) {
            case 'church': {
                const ground = some(196, 294), blows = 2 + Math.floor(Math.random() * 4);
                for (let i = 0; i < blows; i++) for (const [part, vol, long] of [[.5, .5, 3.4], [1, 1, 2.6], [1.19, .55, 1.7], [1.5, .35, 1.4], [2, .4, 1], [2.74, .16, .5]]) this.tone(ground * part, t + i * 1.7, long, .009 * vol, 'sine', undefined, out);
                break;
            }
            case 'temple': for (const [part, vol] of [[1, 1], [1.41, .4], [2.1, .3], [2.96, .12]]) this.tone(92 * part, t, 5.2, .016 * vol, 'sine', undefined, out); break;
            case 'tram': this.burst(t, 2.8, .02, 'lowpass', 260, .8, out); this.burst(t + .8, 1.2, .005, 'bandpass', 2600, 9, out); for (const at of [.3, .62]) this.tone(1180, t + at, .5, .007, 'triangle', undefined, out); break;
            case 'hooves': for (let i = 0; i < 14; i++) this.burst(t + i * .23 + (i % 2) * .06, .05, .014 * Math.sin((i + 1) / 15 * Math.PI), 'bandpass', 1050 + (i % 2) * 180, 5, out); break;
            case 'cart': this.burst(t, 2.4, .012, 'lowpass', 480, .8, out); for (let i = 0; i < 4; i++) this.tone(some(520, 760), t + i * .55, .18, .003, 'triangle', 480, out); break;
            case 'train': for (const f of [311, 370, 466]) { this.tone(f, t, 1.1, .006, 'triangle', f * .97, out); this.tone(f, t + 1.4, .5, .005, 'triangle', f * .96, out); } for (let i = 0; i < 9; i++) this.burst(t + 2.1 + i * .42, .24, .012 * (1 - i / 10), 'bandpass', 420, .8, out); break;
            case 'ship': for (const f of [87, 110, 131]) this.tone(f, t, 2.2, .014, 'sawtooth', f * .985, out); break;
            case 'gulls': for (let i = 0; i < 4; i++) this.tone(some(1350, 1650), t + i * .33, .26, .007, 'triangle', 960, out); break;
            case 'crows': for (let i = 0; i < 3; i++) { this.tone(some(430, 500), t + i * .42, .22, .006, 'sawtooth', 380, out); this.burst(t + i * .42, .2, .01, 'bandpass', 1300, 3, out); } break;
            case 'swallows': for (let i = 0; i < 11; i++) this.tone(some(3800, 5600), t + i * some(.05, .08), .05, .005, 'sine', some(3200, 6200), out); break;
            case 'crickets': for (let i = 0; i < 16; i++) this.tone(4350, t + Math.floor(i / 4) * .52 + (i % 4) * .055, .035, .0045, 'triangle', undefined, out); break;
            case 'cicadas': this.burst(t, 3.2, .009, 'bandpass', 5100, 12, out); this.burst(t + .4, 2.4, .006, 'bandpass', 6300, 14, out); break;
            case 'dog': for (const at of [0, .28, .86]) { this.tone(some(380, 430), t + at, .11, .01, 'sawtooth', 240, out); this.burst(t + at, .1, .012, 'bandpass', 900, 2, out); } break;
            case 'camel': for (let i = 0; i < 7; i++) { this.tone(i % 2 ? 540 : 610, t + i * .46, .5, .006, 'triangle', undefined, out); this.tone((i % 2 ? 540 : 610) * 2.7, t + i * .46, .16, .002, 'sine', undefined, out); } break;
            case 'smithy': for (let i = 0; i < 6; i++) { this.tone(i % 3 ? 2900 : 2350, t + i * .37, .24, .005, 'triangle', undefined, out); this.burst(t + i * .37, .03, .014, 'bandpass', 3200, 2, out); } break;
            case 'axe': for (let i = 0; i < 4; i++) { this.burst(t + i * .92, .07, .026, 'bandpass', 780, 2.4, out); this.tone(190, t + i * .92, .09, .012, 'sine', 120, out); } break;
            case 'halyard': for (let i = 0; i < 8; i++) this.tone(some(1700, 2100), t + i * some(.16, .3), .12, .0045, 'triangle', undefined, out); break;
            case 'aeroplane': for (const f of [68, 69.4, 102.6]) this.tone(f * 1.03, t, 5.2, .013, 'sawtooth', f * .93, out); break;
            case 'horn': for (const f of [370, 466]) this.tone(f, t, .28, .006, 'square', undefined, out); break;
            case 'scooter': this.tone(210, t, 1.9, .007, 'sawtooth', 150, out); this.burst(t, 1.7, .006, 'bandpass', 900, 1.4, out); break;
            case 'hum': this.tone(196, t, 3.4, .006, 'sine', 188, out); this.tone(294, t, 3.2, .003, 'sine', 282, out); break;
            case 'thunder': this.burst(t, 3, .05, 'lowpass', 120, .5, out); this.tone(44, t, 1.6, .035, 'sine', 30, out); break;
        }
    }

    /** One footfall. `effort` runs from a slow walk (0) to a sprint (1). */
    step(ground: Ground, effort: number, gait: 'foot' | 'hoof' = 'foot') {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('step', .12)) return;
        const t = ctx.currentTime, vol = .05 + effort * .045, side = this.stage[Math.random() < .5 ? 1 : 3] ?? this.sfxBus!;
        if (gait === 'hoof') {
            // two of the four hooves, close together: a dull blow, and the shoe on stone or the turf thrown up
            for (const [at, part] of [[0, 1], [.075 - effort * .02, .7]]) {
                this.tone(82 + Math.random() * 14, t + at, .12, vol * part, 'sine', 50, side);
                this.burst(t + at, ground === 'stone' ? .05 : .09, vol * 1.2 * part, 'bandpass', ground === 'stone' ? 1500 : ground === 'snow' ? 900 : 420, ground === 'stone' ? 2.4 : .7, side);
            }
            return;
        }
        switch (ground) {
            case 'snow':
                this.burst(t, .16, vol, 'bandpass', 2300, .8, side);
                this.burst(t + .04, .12, vol * .7, 'bandpass', 3600, 1.4, side);
                break;
            case 'wood':
                this.tone(120, t, .09, vol * 1.4, 'sine', 70, side);
                this.burst(t, .05, vol, 'bandpass', 700, 1.5, side);
                break;
            case 'metal':
                this.tone(210, t, .16, vol * .8, 'triangle', 150, side);
                this.burst(t, .05, vol, 'bandpass', 1900, 3, side);
                break;
            case 'earth':
                this.burst(t, .1, vol * 1.3, 'lowpass', 480, .7, side);
                this.burst(t + .03, .08, vol * .4, 'highpass', 2400, .6, side);
                break;
            case 'grass':
                this.burst(t, .09, vol * .8, 'lowpass', 380, .7, side);
                this.burst(t + .02, .15, vol * .45, 'bandpass', 4200, .7, side);
                break;
            case 'gravel':
                for (let i = 0; i < 4; i++) this.burst(t + i * .022 + Math.random() * .012, .035, vol * (1 - i * .18), 'bandpass', 1500 + Math.random() * 1900, 2.2, side);
                break;
            default:
                this.burst(t, .045, vol * 1.2, 'bandpass', 1300, 1.3, side);
                this.burst(t + .05, .07, vol * .5, 'highpass', 2600, .7, side);
        }
    }

    /** A flock goes up: many small wings at once, thinning out. */
    wings() {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('wings', 1.2)) return;
        for (let i = 0; i < 15; i++) this.burst(ctx.currentTime + i * .055 + Math.random() * .03, .05, .05 * (1 - i / 17), 'bandpass', 900 + Math.random() * 700, 1.2, this.stage[1 + i % 3] ?? this.sfxBus!);
    }

    /** A driver wants the road free, in the manner of his time. */
    makeWay(call: 'shout' | 'bell' | 'gong' | 'bulb' | 'horn' | 'chirp' | 'chime') {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('makeWay', 1.4)) return;
        const t = ctx.currentTime;
        switch (call) {
            case 'shout':
                // two open vowels, the second higher
                for (const [at, from, to] of [[0, 210, 175], [.26, 275, 190]]) { this.tone(from, t + at, .2, .035, 'sawtooth', to); this.burst(t + at, .19, .05, 'bandpass', 760, 3); }
                break;
            case 'bell': for (let i = 0; i < 7; i++) this.tone(i % 2 ? 2350 : 2620, t + i * .055, .09, .02, 'triangle'); break;
            case 'gong': for (const at of [0, .28, .46]) { this.tone(880, t + at, .5, .035, 'triangle'); this.tone(2210, t + at, .22, .012); } break;
            case 'bulb': for (const at of [0, .3]) { this.tone(330, t + at, .2, .035, 'sawtooth', 236); this.burst(t + at, .16, .02, 'bandpass', 620, 4); } break;
            case 'horn': for (const f of [392, 494]) { this.tone(f, t, .22, .028, 'square'); this.tone(f, t + .3, .34, .028, 'square'); } break;
            case 'chirp': for (const at of [0, .11, .22]) this.tone(1500, t + at, .08, .025, 'sine', 2100); break;
            default: for (const [at, f] of [[0, 784], [.16, 988], [.32, 1175]]) this.tone(f, t + at, .3, .025);
        }
    }

    /** Wheels or hooves that go by close at hand; `near` runs from 0 to 1. */
    passing(what: 'cart' | 'motor' | 'hum' | 'tram', near: number) {
        const ctx = this.ctx;
        if (!ctx || this.muted || near <= 0 || !this.allow('passing', .3)) return;
        const t = ctx.currentTime, vol = .035 * near, out = this.stage[2] ?? this.sfxBus!;
        if (what === 'cart') { this.burst(t, .34, vol, 'lowpass', 520, .8, out); if (Math.random() < .3) this.tone(640 + Math.random() * 160, t, .16, vol * .25, 'triangle', 520, out); }
        else if (what === 'motor') { this.tone(58 + Math.random() * 6, t, .36, vol * 1.1, 'sawtooth', undefined, out); this.burst(t, .34, vol * .5, 'lowpass', 340, .8, out); }
        else if (what === 'tram') { this.burst(t, .36, vol * 1.3, 'lowpass', 300, .8, out); this.burst(t, .3, vol * .3, 'bandpass', 2400, 6, out); }
        else this.tone(340, t, .36, vol * .3, 'sine', 352, out);
    }

    /** A foot in a puddle. */
    splash() {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('splash', .16)) return;
        const t = ctx.currentTime;
        this.burst(t, .12, .07, 'bandpass', 900, .9);
        for (let i = 0; i < 4; i++) this.burst(t + .05 + i * .035 + Math.random() * .02, .05, .035, 'highpass', 2400 + Math.random() * 1800, 1);
    }

    /** The bell on a shop door: struck twice, and it rings on. */
    shopBell() {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('shopBell', .8)) return;
        for (const [at, part] of [[.22, 1], [.42, .7], [.7, .5], [.98, .3]]) for (const [pitch, loud, long] of [[2140, .045, .9], [3420, .02, .5], [5130, .012, .25]]) this.tone(pitch, ctx.currentTime + at, long, loud * part, 'sine', pitch * .998);
    }

    /** Four strokes of a pump handle, and the water that comes with them. */
    pump() {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('pump', 1.5)) return;
        const t = ctx.currentTime + .25;
        for (let i = 0; i < 3; i++) { this.tone(310 - i * 14, t + i * .9, .2, .02, 'sawtooth', 210); this.burst(t + .04 + i * .9, .12, .05, 'bandpass', 520, 3); }
        for (let i = 0; i < 26; i++) this.burst(t + .5 + i * .1 + Math.random() * .03, .13, .028, 'bandpass', 1500 + Math.random() * 1700, 1.1);
    }

    /** Somebody sits down to listen: the street comes nearer, the music steps back. */
    linger(on: boolean) {
        const ctx = this.ctx;
        if (!ctx) return;
        const level: Record<Ambience, number> = { wind: .09, snow: .07, sea: .07, field: .08, interior: .035, city: .035 };
        if (this.amb) this.amb.gain.gain.setTargetAtTime(level[this.amb.kind] * (on ? 2.1 : 1), ctx.currentTime, 1.4);
        if (this.pad) this.pad.gain.gain.setTargetAtTime(on ? .011 : .03, ctx.currentTime, 1.6);
        if (on && this.amb) for (const at of [.8, 3.1, 5.6]) this.life(this.amb.kind, ctx.currentTime + at);
    }

    /** A cat that has been disturbed. */
    mew() {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('mew', 4)) return;
        this.tone(620, ctx.currentTime, .16, .022, 'triangle', 860);
        this.tone(860, ctx.currentTime + .13, .3, .02, 'triangle', 480);
    }

    /** A dog greets somebody. */
    bark() {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('bark', 2.5)) return;
        for (const at of [0, .24]) {
            this.tone(430, ctx.currentTime + at, .13, .05, 'sawtooth', 210);
            this.burst(ctx.currentTime + at, .1, .05, 'bandpass', 780, 1.6);
        }
    }

    /** A great bronze bell in a tower, once. */
    toll(force = 1) {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('toll', .6)) return;
        const t = ctx.currentTime;
        for (const [part, loud, long] of [[.5, .5, 5.5], [1, 1, 4.2], [1.19, .55, 3], [1.5, .4, 2.4], [2, .5, 2], [2.66, .22, 1.1], [3.95, .12, .6]]) this.tone(233 * part, t, long, .075 * loud * force, 'sine');
        this.burst(t, .05, .06 * force, 'bandpass', 2100, 1.4);
    }

    /** One beat of a hoof. `force` runs from a walk (0) to a gallop (1). */
    hoof(ground: Ground | 'ice', force: number) {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('hoof', .05)) return;
        const t = ctx.currentTime, vol = .035 + force * .06, out = this.stage[Math.random() < .5 ? 1 : 3] ?? this.sfxBus!;
        if (ground === 'ice') {
            this.tone(330 + Math.random() * 60, t, .09, vol * .7, 'triangle', 190, out);
            this.burst(t, .05, vol, 'bandpass', 2400, 2, out);
            return;
        }
        this.tone(84, t, .13, vol * 1.5, 'sine', 48, out);
        this.burst(t, .09, vol, 'lowpass', ground === 'snow' ? 700 : 1100, .7, out);
        if (ground === 'snow') this.burst(t + .03, .12, vol * .5, 'bandpass', 2600, .9, out);
    }

    /** A motor that runs on until it is called with null; `effort` is 0 standing and 1 flat out. */
    motor(kind: Motor | null, effort = 0) {
        const ctx = this.ctx;
        if (!ctx || !this.sfxBus) return;
        if (this.engine && this.engine.kind !== kind) {
            const old = this.engine;
            old.gain.gain.setTargetAtTime(0, ctx.currentTime, .3);
            window.setTimeout(old.stop, 1800);
            this.engine = null;
        }
        if (!kind) return;
        if (!this.engine) {
            const gain = ctx.createGain(), filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = MOTORS[kind].dull;
            gain.gain.value = 0;
            filter.connect(gain).connect(this.sfxBus);
            const oscs = MOTORS[kind].voices.map(([type, pitch, share]) => {
                const osc = ctx.createOscillator(), level = ctx.createGain();
                osc.type = type;
                osc.frequency.value = pitch;
                level.gain.value = share;
                osc.connect(level).connect(filter);
                osc.start();
                return osc;
            });
            this.engine = { kind, gain, pitch: oscs.map(o => o.frequency), stop: () => oscs.forEach(o => o.stop()) };
        }
        const { voices, pitch: [low, more], level: [soft, loud] } = MOTORS[kind], t = ctx.currentTime;
        this.engine.pitch.forEach((p, i) => p.setTargetAtTime(voices[i][1] * (low + effort * more), t, .18));
        this.engine.gain.gain.setTargetAtTime(this.muted ? 0 : soft + effort * loud, t, .2);
    }

    /** Air and snow or dust rushing past a rider; 0 is standing still. */
    wind(level: number) {
        const ctx = this.ctx;
        if (!ctx || !this.noise || !this.sfxBus) return;
        if (!this.rush) {
            if (level < .02) return;
            const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
            src.buffer = this.noise;
            src.loop = true;
            filter.type = 'bandpass';
            filter.Q.value = .6;
            gain.gain.value = 0;
            src.connect(filter).connect(gain).connect(this.sfxBus);
            src.start();
            this.rush = { gain, filter, src };
        }
        const { gain, filter, src } = this.rush, t = ctx.currentTime;
        filter.frequency.setTargetAtTime(260 + level * 760, t, .3);
        gain.gain.setTargetAtTime(this.muted ? 0 : level * .07, t, .3);
        if (level <= 0) {
            this.rush = null;
            window.setTimeout(() => src.stop(), 2500);
        }
    }

    /** Running into something on a ride. */
    bump(what: 'cart' | 'stone' | 'ice' | 'reeds' | 'drift' | 'shy' | 'gust' | 'wave' | 'mine' | 'tyres', force: number) {
        const ctx = this.ctx;
        if (!ctx || this.muted) return;
        const t = ctx.currentTime, vol = .05 + force * .13;
        switch (what) {
            case 'ice':
                this.burst(t, .1, vol, 'highpass', 2600, 1);
                this.tone(1250, t, .18, vol * .35, 'triangle', 420);
                this.burst(t + .06, .5, vol * .9, 'lowpass', 900, .6);
                this.burst(t + .16, .3, vol * .5, 'bandpass', 3200, 2);
                break;
            case 'reeds': this.burst(t, .45, vol * .7, 'highpass', 3000, .6); break;
            case 'drift': this.burst(t, .4, vol, 'lowpass', 1200, .5); break;
            case 'gust':
                this.burst(t, 1.1, vol * .8, 'lowpass', 420, .6);
                this.tone(58, t + .1, .4, vol * .8, 'sine', 38);
                break;
            case 'wave':
                // the bow falls on the water, and the water falls on the deck
                this.tone(74, t, .3, vol * 1.4, 'sine', 36);
                this.burst(t + .04, .9, vol * 1.1, 'lowpass', 1500, .5);
                this.burst(t + .3, .8, vol * .5, 'highpass', 2600, .5);
                break;
            case 'mine':
                this.tone(62, t, 1.1, vol * 2.4, 'sine', 24);
                this.burst(t, .9, vol * 1.7, 'lowpass', 520, .5);
                this.burst(t + .5, 1.5, vol * .6, 'highpass', 1900, .5);
                break;
            case 'tyres':
                this.burst(t, .34, vol, 'bandpass', 1500, 3);
                this.tone(90, t, .3, vol * 1.3, 'sine', 44);
                this.burst(t + .12, .5, vol * .5, 'lowpass', 600, .7);
                break;
            case 'shy':
                // a horse or a camel protests, or somebody shouts
                this.tone(620, t, .4, vol * .22, 'sawtooth', 310);
                this.burst(t, .2, vol * .7, 'lowpass', 700, .7);
                break;
            default:
                this.tone(110, t, .28, vol * 1.5, 'sine', 48);
                this.burst(t, .12, vol * 1.2, 'bandpass', what === 'cart' ? 700 : 380, .9);
                this.burst(t + .07, .2, vol * .5, 'bandpass', what === 'cart' ? 1700 : 900, 2);
        }
    }

    /** The roar of a fight at close quarters, from 0 (none) to 1 (both lines locked together). */
    melee(era: BattleEra | undefined, level: number) {
        const ctx = this.ctx;
        if (!ctx || !this.noise || !this.sfxBus) return;
        if (!this.clash) {
            if (level < .02) return;
            const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(), sway = ctx.createOscillator(), depth = ctx.createGain();
            src.buffer = this.noise;
            src.loop = true;
            filter.type = 'bandpass';
            filter.Q.value = 1.1;
            filter.frequency.value = era === 'medieval' || !era ? 620 : 300;
            gain.gain.value = 0;
            sway.frequency.value = .37;
            depth.gain.value = 130;
            sway.connect(depth).connect(filter.frequency);
            src.connect(filter).connect(gain).connect(this.sfxBus);
            src.start();
            sway.start();
            this.clash = { gain, filter };
        }
        this.clash.gain.gain.setTargetAtTime(this.muted ? 0 : level * (era === 'medieval' || !era ? .075 : .05), ctx.currentTime, level ? .5 : 1.4);
        if (level < .02 && this.clash.gain.gain.value < .001) this.clash.gain.gain.value = 0;
    }

    /** Blasts of a klaxon in a command bunker. */
    klaxon(times = 3) {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('klaxon', 1.5)) return;
        for (let i = 0; i < times; i++) {
            const t = ctx.currentTime + i * .66;
            this.tone(432, t, .46, .035, 'sawtooth', 396);
            this.tone(648, t, .46, .014, 'square', 590);
            this.burst(t, .4, .012, 'bandpass', 900, 3);
        }
    }

    /** An old telephone rings somewhere in the room. */
    bell(place = 2) {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('bell', .8)) return;
        const out = this.stage[place] ?? this.sfxBus!;
        for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) this.tone(i % 2 ? 1240 : 1490, ctx.currentTime + k * .75 + i * .045, .07, .012, 'triangle', undefined, out);
    }

    /** A single war drum. */
    drum(force: number) {
        const ctx = this.ctx;
        if (!ctx || this.muted) return;
        const t = ctx.currentTime;
        this.tone(92, t, .42, .09 + force * .09, 'sine', 44);
        this.burst(t, .07, .05 * force, 'lowpass', 900, .7);
    }

    /** A charge going off in the same room: the blow, glass and laths coming down, and then only a ringing in the ears. */
    blast() {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.sfxBus) return;
        const t = ctx.currentTime;
        this.boom(.62, 820);
        this.tone(41, t + .03, 1.7, .4, 'sine', 24);
        for (let i = 0; i < 16; i++) this.burst(t + .18 + Math.random() * 1.5, .03 + Math.random() * .06, .035, 'highpass', 4200 + Math.random() * 3600, 1);
        for (let i = 0; i < 12; i++) this.burst(t + .5 + Math.random() * 2.4, .06 + Math.random() * .08, .05, 'bandpass', 320 + Math.random() * 700, 1.4);
        this.tone(3180, t + .25, 6, .016, 'sine');
        this.tone(4020, t + .25, 4.2, .008, 'sine');
    }

    /** The gun he stands at himself goes off: the crack, the blow in the chest, and the echo that comes back from the hills. */
    cannon(small = false) {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.sfxBus) return;
        const t = ctx.currentTime, k = small ? .6 : 1;
        this.burst(t, .05, .3 * k, 'bandpass', 1900, .7);
        this.boom(.55 * k, small ? 900 : 640);
        this.tone(46, t + .02, .9 * k, .34 * k, 'sine', 26);
        for (const [late, level] of [[.55, .1], [1.05, .06], [1.7, .03]]) this.burst(t + late, .7, level * k, 'lowpass', 300, .6, undefined, true);
    }

    /** Far-off guns rumbling now and then over a battlefield. */
    private scheduleDistant() {
        const wait = 5000 + Math.random() * 9000;
        this.distantTimer = window.setTimeout(() => {
            if (this.amb?.kind !== 'field') return;
            this.boom(0.18, 900);
            this.scheduleDistant();
        }, wait);
    }

    // ── music pad ───────────────────────────────────────────────────────────
    setMood(mood: Mood | null) {
        this.wantedMood = mood;
        const ctx = this.ctx;
        if (!ctx || !this.master) return;
        if (this.pad?.mood === mood) return;
        const now = ctx.currentTime;
        if (this.pad) {
            const old = this.pad;
            old.gain.gain.setTargetAtTime(0, now, 1.1);
            window.setTimeout(() => {
                old.oscs.forEach((o) => o.stop());
                old.trem?.stop();
            }, 5000);
            this.pad = null;
        }
        if (!mood) return;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = mood === 'battle' ? 1400 : 900;
        filter.connect(gain).connect(this.master);
        const oscs = CHORDS[mood].flatMap((f, i) => {
            const a = ctx.createOscillator();
            a.type = i === 0 ? 'triangle' : 'sine';
            a.frequency.value = f;
            const b = ctx.createOscillator();
            b.type = 'sine';
            b.frequency.value = f;
            b.detune.value = 7; // slow beating for warmth
            const v = ctx.createGain();
            v.gain.value = i === 0 ? 0.5 : 0.32;
            a.connect(v);
            b.connect(v);
            v.connect(filter);
            a.start();
            b.start();
            return [a, b];
        });
        let trem: OscillatorNode | undefined;
        if (mood === 'battle') {
            // war-drum pulse on the pad
            trem = ctx.createOscillator();
            trem.frequency.value = 2.2;
            const depth = ctx.createGain();
            depth.gain.value = 0.018;
            trem.connect(depth).connect(gain.gain);
            trem.start();
        }
        gain.gain.setTargetAtTime(mood === 'battle' ? 0.035 : 0.03, now, 1.6);
        this.pad = { oscs, gain, trem, mood };
    }

    // ── one-shots ───────────────────────────────────────────────────────────
    private tone(freq: number, start: number, dur: number, vol: number, type: OscillatorType = 'sine', glideTo?: number, out: AudioNode = this.sfxBus!) {
        const ctx = this.ctx!;
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(freq, start);
        if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, start + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(vol, start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        o.connect(g).connect(out);
        o.start(start);
        o.stop(start + dur + 0.05);
    }

    private burst(start: number, dur: number, vol: number, type: BiquadFilterType, freq: number, q = 0.8, out: AudioNode = this.sfxBus!, send = false) {
        const ctx = this.ctx!;
        const src = ctx.createBufferSource();
        src.buffer = this.noise;
        src.playbackRate.value = 0.8 + Math.random() * 0.4;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = ctx.createGain();
        // two thousandths of a second of rise: still a crack, no longer a click
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(vol, start + Math.min(.002, dur * .2));
        g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        src.connect(f).connect(g).connect(out);
        if (send && this.echo) g.connect(this.echo);
        src.start(start, Math.random() * 1.5);
        src.stop(start + dur + 0.05);
    }

    private boom(vol: number, cutoff: number, out: AudioNode = this.sfxBus!) {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        this.tone(64, t, 1.1, vol * 1.25, 'sine', 30, out);
        this.burst(t, .09, vol * .5, 'lowpass', cutoff * 2.4, .5, out);
        this.burst(t, 1.1, vol * .8, 'lowpass', cutoff, .5, out, true);
        // earth and stones come down again
        if (cutoff > 380) for (let i = 0; i < 5; i++) this.burst(t + .45 + Math.random() * .8, .05 + Math.random() * .05, vol * .07, 'bandpass', 700 + Math.random() * 1100, 1.2, out);
    }

    /** Throttle: no more than one of each cue per `gap` seconds. */
    private allow(key: string, gap: number) {
        const now = this.ctx?.currentTime ?? 0;
        if ((this.lastCue[key] ?? -1) + gap > now) return false;
        this.lastCue[key] = now;
        return true;
    }

    cue(name: Cue) {
        const ctx = this.ctx;
        if (!ctx || this.muted) return;
        if (!this.allow(name, name === 'hover' ? 0.06 : 0.04)) return;
        const t = ctx.currentTime;
        switch (name) {
            case 'hover':
                this.tone(1320, t, 0.06, 0.02, 'sine');
                break;
            case 'tap':
                this.tone(880, t, 0.08, 0.05, 'triangle');
                break;
            case 'choose':
                this.tone(523.25, t, 0.35, 0.07, 'triangle');
                this.tone(783.99, t + 0.07, 0.45, 0.06, 'triangle');
                this.burst(t, 0.4, 0.05, 'highpass', 3000);
                break;
            case 'history':
                // warm "as it was written" chord
                [261.63, 329.63, 392, 523.25].forEach((f, i) => this.tone(f, t + i * 0.05, 1.6, 0.045, 'sine'));
                break;
            case 'diverge':
                // a reality splitting: falling whoosh, then a bright shimmer
                this.burst(t, 0.9, 0.08, 'bandpass', 1800, 1.5);
                this.tone(880, t, 0.9, 0.05, 'sine', 220);
                [659.25, 987.77, 1318.5].forEach((f, i) => this.tone(f, t + 0.35 + i * 0.07, 1.2, 0.035, 'sine'));
                break;
            case 'discover':
                [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, t + i * 0.09, 0.9, 0.05, 'triangle'));
                break;
            case 'order':
                // brass call
                this.brass(392, t, .22, .075);
                this.brass(523.25, t + .19, .5, .085);
                break;
            case 'victory':
                [392, 523.25, 659.25, 783.99].forEach((f, i) => this.brass(f, t + i * .16, .8, .06));
                this.tone(1046.5, t + 0.64, 1.6, 0.06, 'triangle');
                break;
            case 'defeat':
                [392, 349.23, 311.13, 261.63].forEach((f, i) => this.tone(f, t + i * 0.28, 0.9, 0.06, 'triangle'));
                break;
            case 'stinger':
                this.boom(0.25, 500);
                [130.81, 196, 261.63, 392].forEach((f) => this.tone(f, t + 0.1, 3.2, 0.04, 'sine'));
                break;
            case 'stir':
                // somebody has stopped and listens: a breath held on low strings
                this.tone(155.56, t, 1.5, .07, 'triangle', 164.81);
                this.tone(233.08, t + .05, 1.3, .045, 'sine', 246.94);
                this.burst(t, .1, .05, 'bandpass', 1200, 2);
                break;
            case 'lost':
                this.tone(146.83, t, 1.1, .045, 'triangle', 130.81);
                this.tone(196, t + .22, 1.2, .035, 'sine');
                break;
            case 'caught':
                this.boom(.3, 380);
                [146.83, 155.56, 220].forEach(f => this.tone(f, t, 1.4, .06, 'triangle'));
                break;
            case 'rewind':
                this.tone(300, t, 0.6, 0.06, 'sine', 1200);
                this.burst(t, 0.6, 0.05, 'bandpass', 2400, 2);
                break;
        }
    }

    /** A horn: it speaks softly, opens, and closes again. */
    private brass(freq: number, start: number, dur: number, vol: number) {
        const ctx = this.ctx;
        if (!ctx || !this.sfxBus) return;
        const filter = ctx.createBiquadFilter(), gain = ctx.createGain();
        filter.type = 'lowpass';
        filter.Q.value = .8;
        filter.frequency.setValueAtTime(freq * 1.2, start);
        filter.frequency.linearRampToValueAtTime(freq * 3.6, start + Math.min(.09, dur * .3));
        filter.frequency.linearRampToValueAtTime(freq * 1.6, start + dur);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.linearRampToValueAtTime(vol, start + .035);
        gain.gain.setTargetAtTime(vol * .6, start + .05, dur * .4);
        gain.gain.linearRampToValueAtTime(.0001, start + dur + .12);
        filter.connect(gain).connect(this.sfxBus);
        for (const [pitch, share] of [[1, .7], [1.004, .5]]) {
            const osc = ctx.createOscillator(), level = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.value = freq * pitch;
            level.gain.value = share;
            osc.connect(level).connect(filter);
            osc.start(start);
            osc.stop(start + dur + .15);
        }
    }

    /** Battle effects, fed with how many shots, heavy impacts and hits happened this frame. */
    battle(era: BattleEra | undefined, shots: number, booms: number, hits: number, away = 60, side = 0, future = false) {
        const ctx = this.ctx;
        if (!ctx || this.muted) return;
        const t = ctx.currentTime, old = era === 'medieval' || !era;
        // near shots are sharp and to one side, far ones dull and small
        const near = Math.min(1.5, 62 / (22 + away)), dull = Math.min(1, .3 + near * .6);
        const at = (spread: number) => this.stage[Math.max(0, Math.min(4, Math.round(2 + (side + (Math.random() - .5) * spread) * 2.4)))] ?? this.sfxBus!;
        if (shots > 0 && this.allow('shot', old ? .09 : era === 'musket' ? .16 : .08)) {
            const n = Math.min(3, shots);
            for (let i = 0; i < n; i++) {
                const when = t + Math.random() * .1, out = at(1.4), force = near * (.7 + Math.random() * .5);
                if (old) {
                    // the string, then the shaft through the air
                    this.tone(170, when, .07, .045 * force, 'triangle', 110, out);
                    this.burst(when + .02, .2, .1 * force, 'bandpass', 2100 * dull, 1.6, out);
                } else if (future) {
                    this.tone(1250 * dull, when, .1, .045 * force, 'triangle', 240, out);
                    this.burst(when, .07, .08 * force, 'bandpass', 2600 * dull, 1.4, out, i === 0);
                } else if (era === 'musket') this.musket(when, force, dull, out, i === 0);
                else {
                    this.burst(when, .035, .19 * force, 'bandpass', 2700 * dull, .8, out);
                    this.burst(when, .16, .2 * force, 'lowpass', 620 * dull, .7, out, i === 0);
                }
            }
        }
        // a machine gun somewhere along the line
        if (shots > 0 && !old && era !== 'musket' && !future && this.allow('mg', 2.4 + Math.random() * 2)) {
            const out = at(2), rounds = 5 + Math.floor(Math.random() * 6);
            for (let i = 0; i < rounds; i++) {
                this.burst(t + i * .105, .03, .11 * near, 'bandpass', 2100 * dull, .9, out);
                this.burst(t + i * .105, .08, .13 * near, 'lowpass', 480, .8, out, i === rounds - 1);
            }
        }
        if (booms > 0 && this.allow('boom', .22)) this.boom(.25 * Math.min(1.1, .35 + near * .55), (old ? 340 : 620) * dull, at(2));
        if (hits > 0 && this.allow('hit', .13)) {
            const out = at(1.2), force = near * (.6 + Math.random() * .6);
            if (old) {
                // steel rings on several notes that do not belong together
                const pitch = 1500 + Math.random() * 900;
                [1, 1.51, 2.27].forEach((k, i) => this.tone(pitch * k, t, .24 - i * .04, .042 * force / (i + 1), 'sine', pitch * k * .985, out));
                this.burst(t, .03, .08 * force, 'bandpass', 3400, 1.2, out);
            } else {
                this.tone(150, t, .07, .05 * force, 'triangle', 85, out);
                this.burst(t, .06, .09 * force, 'bandpass', 700, 1, out);
            }
        }
    }

    private musket(when: number, force: number, dull: number, out: AudioNode, send = false) {
        this.burst(when, .05, .16 * force, 'bandpass', 1700 * dull, .6, out);
        this.burst(when + .004, .3, .17 * force, 'lowpass', 720 * dull, .6, out, send);
        this.tone(105, when, .16, .1 * force, 'sine', 52, out);
    }

    /** A rank fires together, the shots running along the line. */
    volley(men: number, away: number, side: number) {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('volley', .3)) return;
        const near = Math.min(1.5, 62 / (22 + away)), dull = Math.min(1, .3 + near * .6), n = Math.min(9, 3 + men);
        for (let i = 0; i < n; i++) {
            const out = this.stage[Math.max(0, Math.min(4, Math.round(2 + (side + (i / n - .5) * .9) * 2.2)))] ?? this.sfxBus!;
            this.musket(ctx.currentTime + i * .035 + Math.random() * .03, near * .62, dull, out, i % 3 === 0);
        }
    }

    /** Something passes close by the commander's head. */
    whiz(era: BattleEra | undefined, side: number) {
        const ctx = this.ctx;
        if (!ctx || !this.noise || this.muted || !this.allow('whiz', .2)) return;
        const old = era === 'medieval' || !era, t = ctx.currentTime, long = old ? .34 : .17;
        const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
        src.buffer = this.noise;
        filter.type = 'bandpass';
        filter.Q.value = old ? 3 : 7;
        filter.frequency.setValueAtTime(old ? 2300 : 4300, t);
        filter.frequency.exponentialRampToValueAtTime(old ? 1300 : 1700, t + long);
        gain.gain.setValueAtTime(.0001, t);
        gain.gain.exponentialRampToValueAtTime(old ? .18 : .3, t + long * .4);
        gain.gain.exponentialRampToValueAtTime(.0001, t + long);
        src.connect(filter).connect(gain);
        if (typeof ctx.createStereoPanner === 'function') {
            const pan = ctx.createStereoPanner(), from = side < 0 ? -1 : 1;
            pan.pan.setValueAtTime(from * .9, t);
            pan.pan.linearRampToValueAtTime(-from * .7, t + long);
            gain.connect(pan).connect(this.sfxBus!);
        } else gain.connect(this.sfxBus!);
        src.start(t, Math.random());
        src.stop(t + long + .05);
        // and strikes the ground behind him
        this.burst(t + long, .06, .05, 'lowpass', 900, .8, this.stage[side < 0 ? 3 : 1]);
    }

    /** A blow he takes himself. */
    thud() {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('thud', .3)) return;
        this.tone(88, ctx.currentTime, .24, .2, 'sine', 40);
        this.burst(ctx.currentTime, .12, .1, 'lowpass', 340, .8);
    }

    /** The ears ring after a burst close by, and earth patters down around him. */
    ring(close: number) {
        const ctx = this.ctx;
        if (!ctx || this.muted || close < .2 || !this.allow('ring', 3.5)) return;
        const t = ctx.currentTime, long = 1.6 + close * 2.2;
        for (const [pitch, level] of [[3150, .02], [3172, .014], [5230, .005]]) {
            const tone = ctx.createOscillator(), gain = ctx.createGain();
            tone.frequency.value = pitch;
            gain.gain.setValueAtTime(.0001, t);
            gain.gain.exponentialRampToValueAtTime(level * close, t + .12);
            gain.gain.exponentialRampToValueAtTime(.0001, t + long);
            tone.connect(gain).connect(this.sfxBus!);
            tone.start(t);
            tone.stop(t + long + .05);
        }
        for (let i = 0; i < 9; i++) this.burst(t + .5 + Math.random() * 1.1, .04, .03 * close, 'bandpass', 900 + Math.random() * 900, 1.4, this.stage[i % 5]);
    }

    /** What lies under the whole battle: wind and a far drum, rolling guns, or the hum of machines. Null ends it. */
    bed(kind: 'steppe' | 'musket' | 'guns' | 'armour' | 'future' | null) {
        const ctx = this.ctx;
        if (this.field) {
            const old = this.field;
            this.field = null;
            window.clearInterval(old.timer);
            if (ctx) old.gain.gain.setTargetAtTime(0, ctx.currentTime, .9);
            window.setTimeout(old.stop, 5200);
        }
        if (!kind || !ctx || !this.noise || !this.sfxBus) return;
        const gain = ctx.createGain(), running: AudioScheduledSourceNode[] = [];
        gain.gain.value = 0;
        gain.gain.setTargetAtTime(1, ctx.currentTime, 1.4);
        gain.connect(this.sfxBus);
        const noise = (type: BiquadFilterType, pitch: number, level: number, sway: number, depth: number) => {
            const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), d = ctx.createGain();
            src.buffer = this.noise; src.loop = true;
            filter.type = type; filter.frequency.value = pitch; filter.Q.value = .6;
            g.gain.value = level; lfo.frequency.value = sway; d.gain.value = level * depth;
            lfo.connect(d).connect(g.gain);
            src.connect(filter).connect(g).connect(gain);
            src.start(0, Math.random()); lfo.start();
            running.push(src, lfo);
        };
        const hum = (type: OscillatorType, pitch: number, level: number) => {
            const osc = ctx.createOscillator(), soft = ctx.createBiquadFilter(), g = ctx.createGain();
            osc.type = type; osc.frequency.value = pitch; soft.type = 'lowpass'; soft.frequency.value = 190; g.gain.value = level;
            osc.connect(soft).connect(g).connect(gain);
            osc.start();
            running.push(osc);
        };
        // the murmur of thousands of men, whatever the age
        noise('bandpass', 380, .055, .13, .5);
        if (kind === 'steppe') noise('bandpass', 720, .045, .09, .7);
        else if (kind === 'musket') noise('lowpass', 130, .11, .21, .6);
        else if (kind === 'guns') noise('lowpass', 95, .2, .17, .8);
        else if (kind === 'armour') { noise('lowpass', 95, .13, .19, .7); hum('sawtooth', 41, .022); hum('sawtooth', 43.4, .022); }
        else { hum('sine', 55, .013); hum('sine', 82.7, .008); noise('bandpass', 1300, .008, .07, .6); }
        let beat = 0;
        const play = () => {
            if (this.muted || ctx.state !== 'running') return;
            const t = ctx.currentTime + .05, left = this.stage[1] ?? this.sfxBus!, right = this.stage[3] ?? this.sfxBus!;
            beat++;
            if (kind === 'steppe') { this.tone(74, t, .5, .035, 'sine', 48, left); if (beat % 2) this.tone(74, t + .42, .4, .022, 'sine', 50, left); }
            else if (kind === 'musket') for (let i = 0; i < (beat % 4 ? 3 : 9); i++) this.burst(t + i * (beat % 4 ? .3 : .075), .06, .012 + (i % 3 ? 0 : .006), 'bandpass', 1250, 1.1, left);
            else if (kind === 'guns' || kind === 'armour') { if (Math.random() < .6) { this.tone(48, t, .9, .06, 'sine', 30, Math.random() < .5 ? left : right); this.burst(t, 1.3, .035, 'lowpass', 180, .5, right); } }
            else if (beat % 3 === 0) this.tone(660, t, .5, .006, 'sine', 655, right);
        };
        this.field = { gain, timer: window.setInterval(play, kind === 'steppe' ? 1700 : 1300), stop: () => running.forEach(node => node.stop()) };
    }

    stopAll() {
        this.setAmbience(null);
        this.setMood(null);
        this.bed(null);
        this.weather(null);
    }
}

export const sound = new SoundEngine();
