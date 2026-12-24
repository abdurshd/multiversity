/* Procedural sound for the 3D episodes: ambience, a musical pad that follows the
   story's mood, UI cues and battle effects. Everything is synthesised with the Web
   Audio API, so there are no audio files to download or license. */

import type { BattleEra, EnvironmentId } from '../types';

export type Ambience = 'city' | 'wind' | 'snow' | 'sea' | 'field' | 'interior';
export type Mood = 'calm' | 'tense' | 'battle' | 'resolve' | 'dark';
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
    | 'rewind';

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
    if (/winter|chosin|senate|valley-forge/.test(env)) return 'snow';
    if (/harbor|incheon|midway|busan|normandy/.test(env)) return 'sea';
    if (/front|marne|antietam|gettysburg|valmy|marengo|alamein|sudeten|yorktown|great-wall|anatolia|varennes/.test(env)) return 'field';
    if (/hall|smolny|assembly|southwick|compiegne|fords|versailles|briefing|control|datacenter|hospital|depot|court|office|wolfsschanze|white-house|council/.test(env)) return 'interior';
    if (/caribbean|cuba|reykjavik/.test(env)) return 'sea';
    if (/mars|space/.test(env)) return 'wind';
    if (/steppe|campus/.test(env)) return 'wind';
    return 'city';
}

export type Ground = 'stone' | 'snow' | 'wood' | 'metal' | 'earth';

/** What the player walks on, for the sound of the steps. */
export function groundOf(env: EnvironmentId): Ground {
    if (/winter|chosin|senate|valley-forge|petrograd|union-square|reykjavik/.test(env)) return 'snow';
    if (/midway/.test(env)) return 'metal';
    if (/hall|southwick|white-house|hospital|ward|office|court|control|depot/.test(env)) return 'wood';
    if (/gettysburg|marne|front|springfield|antietam|steppe|mars/.test(env)) return 'earth';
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

class SoundEngine {
    private ctx: AudioContext | null = null;
    private master: GainNode | null = null;
    private sfxBus: GainNode | null = null;
    private noise: AudioBuffer | null = null;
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
    private listeners = new Set<() => void>();
    muted = typeof window !== 'undefined' ? readMuted() : false;

    /** Create the audio graph. Must run inside a user gesture (browser autoplay rules). */
    unlock() {
        if (typeof window === 'undefined') return;
        if (!this.ctx) {
            const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
            if (!Ctor) return;
            const ctx = new Ctor();
            this.ctx = ctx;
            const master = ctx.createGain();
            master.gain.value = this.muted ? 0 : 0.9;
            const comp = ctx.createDynamicsCompressor();
            comp.threshold.value = -14;
            comp.ratio.value = 4;
            master.connect(comp).connect(ctx.destination);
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
        }
        if (this.ctx.state === 'suspended') void this.ctx.resume();
        if (this.wantedAmbience) this.setAmbience(this.wantedAmbience);
        if (this.wantedMood) this.setMood(this.wantedMood);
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
            if (!this.muted && ctx.state === 'running' && !(this.clash && this.clash.gain.gain.value > .004)) this.life(kind, ctx.currentTime + .05);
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

    /** One footfall. `effort` runs from a slow walk (0) to a sprint (1). */
    step(ground: Ground, effort: number) {
        const ctx = this.ctx;
        if (!ctx || this.muted || !this.allow('step', .12)) return;
        const t = ctx.currentTime, vol = .02 + effort * .035, side = this.stage[Math.random() < .5 ? 1 : 3] ?? this.sfxBus!;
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
            default:
                this.burst(t, .045, vol * 1.2, 'bandpass', 1300, 1.3, side);
                this.burst(t + .05, .07, vol * .5, 'highpass', 2600, .7, side);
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

    /** A single war drum. */
    drum(force: number) {
        const ctx = this.ctx;
        if (!ctx || this.muted) return;
        const t = ctx.currentTime;
        this.tone(92, t, .42, .1 + force * .12, 'sine', 44);
        this.burst(t, .07, .05 * force, 'lowpass', 900, .7);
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

    private burst(start: number, dur: number, vol: number, type: BiquadFilterType, freq: number, q = 0.8, out: AudioNode = this.sfxBus!) {
        const ctx = this.ctx!;
        const src = ctx.createBufferSource();
        src.buffer = this.noise;
        src.playbackRate.value = 0.8 + Math.random() * 0.4;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vol, start);
        g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        src.connect(f).connect(g).connect(out);
        src.start(start, Math.random() * 1.5);
        src.stop(start + dur + 0.05);
    }

    private boom(vol: number, cutoff: number, out: AudioNode = this.sfxBus!) {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        this.tone(70, t, 0.9, vol * 1.4, 'sine', 32, out);
        this.burst(t, 1.2, vol, 'lowpass', cutoff, 0.5, out);
        // the echo comes back from the hills
        this.burst(t + .5, 1.9, vol * .22, 'lowpass', cutoff * .45, 0.4);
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
                this.tone(392, t, 0.25, 0.07, 'sawtooth');
                this.tone(523.25, t + 0.18, 0.45, 0.07, 'sawtooth');
                break;
            case 'victory':
                [392, 523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, t + i * 0.16, 0.8, 0.07, 'sawtooth'));
                this.tone(1046.5, t + 0.64, 1.6, 0.06, 'triangle');
                break;
            case 'defeat':
                [392, 349.23, 311.13, 261.63].forEach((f, i) => this.tone(f, t + i * 0.28, 0.9, 0.06, 'triangle'));
                break;
            case 'stinger':
                this.boom(0.25, 500);
                [130.81, 196, 261.63, 392].forEach((f) => this.tone(f, t + 0.1, 3.2, 0.04, 'sine'));
                break;
            case 'rewind':
                this.tone(300, t, 0.6, 0.06, 'sine', 1200);
                this.burst(t, 0.6, 0.05, 'bandpass', 2400, 2);
                break;
        }
    }

    /** Battle effects, fed with how many shots, heavy impacts and hits happened this frame. */
    battle(era: BattleEra | undefined, shots: number, booms: number, hits: number, away = 60, side = 0) {
        const ctx = this.ctx;
        if (!ctx || this.muted) return;
        const t = ctx.currentTime;
        // near shots are sharp and to one side, far ones dull and small
        const near = Math.min(1.6, 70 / (24 + away)), dull = Math.min(1, .35 + near * .6);
        const at = (spread: number) => this.stage[Math.max(0, Math.min(4, Math.round(2 + (side + (Math.random() - .5) * spread) * 2.4)))] ?? this.sfxBus!;
        if (shots > 0 && this.allow('shot', era === 'modern' || era === 'ww2' ? 0.07 : 0.11)) {
            const n = Math.min(3, shots);
            for (let i = 0; i < n; i++) {
                const when = t + Math.random() * 0.08;
                if (era === 'medieval' || !era) {
                    this.burst(when, 0.18, 0.025 * near, 'bandpass', 2500, 3, at(1.4)); // arrow hiss
                } else if (era === 'musket') {
                    this.burst(when, 0.35, 0.07 * near, 'lowpass', 1900 * dull, 0.6, at(1.4)); // musket crack + smoke
                } else {
                    this.burst(when, 0.12, 0.06 * near, 'bandpass', 2600 * dull, 0.7, at(1.4)); // rifle snap
                }
            }
        }
        if (booms > 0 && this.allow('boom', 0.18)) this.boom(0.3 * Math.min(1.1, .4 + near * .6), (era === 'medieval' || !era ? 400 : 700) * dull, at(2));
        if (hits > 0 && this.allow('hit', 0.16)) {
            if (era === 'medieval' || !era) {
                this.tone(1800 + Math.random() * 600, t, 0.12, 0.022 * near, 'square', undefined, at(1.2)); // steel on steel
            } else {
                this.burst(t, 0.08, 0.03 * near, 'bandpass', 600, 1, at(1.2));
            }
        }
    }

    stopAll() {
        this.setAmbience(null);
        this.setMood(null);
    }
}

export const sound = new SoundEngine();
