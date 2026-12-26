/* How much of the picture this machine can draw in time. Rather than give up shadows or light, a slow one draws the scene a little
   smaller and has it enlarged and sharpened again; the words and buttons above it always stay as sharp as they are. */
import type { Tier } from './tier';

/** Share of the full width and height at each gear. */
const GEARS = [1, .88, .78, .69, .61, .54, .47, .41];
/** Lines a picture needs at least to look like one. */
const FEWEST = 430;
/** Seconds a frame may take. Below the first there is room for more. The others are where a gear is too much: while the picture is still
    nearly whole it should also run smoothly, further down a steady thirty a second is worth more than what else would be lost. */
const EASY = .0186, HARD = .0235, HARDER = .031;
const KEPT = 'mv-pace', WEEK = 6048e5;

export const picture = {
    gear: 0,
    /** What is drawn now, as a share of the full width and height. */
    share: 1,
    /** Pages under test keep the size they are given. */
    fixed: typeof navigator !== 'undefined' && navigator.webdriver,
};
/** Dots are measured in pixels of the drawn picture. */
export const dots = { value: 1 };
/** The same for the built-in points, whose uniforms are copied for each material: a typed array stays one array. */
export const dotShare = new Float32Array([1, 0]);

/** A smaller picture would also ask for smaller textures and blur every brick; this keeps them nearly as fine as in the full one. */
export const mapFine = new Float32Array([0, 0]);

interface Kept { tier: Tier; gear: number; at: number }

/** What this machine settled on when it last ran, unless that is long ago. */
export function lastPace(): Kept | null {
    try {
        const kept: unknown = JSON.parse(localStorage.getItem(KEPT) ?? 'null');
        if (!kept || typeof kept !== 'object' || !('tier' in kept) || !('gear' in kept) || !('at' in kept)) return null;
        const { tier, gear, at } = kept;
        return (tier === 'ultra' || tier === 'high' || tier === 'low') && typeof gear === 'number' && gear in GEARS && typeof at === 'number' && Date.now() - at < WEEK
            ? { tier, gear, at } : null;
    } catch { return null; }
}

function keep(tier: Tier) {
    try { localStorage.setItem(KEPT, JSON.stringify({ tier, gear: picture.gear, at: Date.now() } satisfies Kept)); } catch { /* a private window forgets */ }
}

/** Sets the gear that a tier starts in. */
export function setGear(tier: Tier, gear: number) {
    picture.gear = gear;
    if (!picture.fixed) keep(tier);
}

/** Which gear a card is likely to need, before anything has been measured. */
export function guessGear(card: string) {
    if (/adreno|mali|intel.*(\bhd\b|uhd|gma)|vega (3|6|8)\b|radeon\(tm\) graphics/i.test(card)) return 3;
    return /iris|apple m1\b(?! (pro|max|ultra))|\bmx\d{3}\b/i.test(card) ? 1 : 0;
}

/** The share at a gear, for a picture of so many lines. */
export const shareAt = (gear: number, lines: number) => Math.min(1, Math.max(GEARS[gear], FEWEST / Math.max(1, lines)));

/** Sets the share for a picture of so many lines. */
export function fitPicture(lines: number) {
    dotShare[0] = fitScreen(lines);
    return picture.share;
}

/** The same where the canvas itself is made smaller: only the hand-made dots don't know of that. */
export function fitScreen(lines: number) {
    picture.share = dots.value = shareAt(picture.gear, lines);
    mapFine[0] = .75 * Math.log2(picture.share);
    dotShare[0] = 1;
    return picture.share;
}

/** Watches the frames go by and shifts. */
export class Gearbox {
    private mean = 0;
    private busy = 0;
    private seen = 0;
    private wait = 1.2;
    private calm = 0;
    /** Seconds of easy going before more is tried, longer after each time that it was too much. */
    private patience = 5;
    /** Seconds in which slowness is the fault of the last shift up. */
    private trial = 0;
    /** The last shift down, until it has shown whether it was any use. */
    private bet: { gear: number; mean: number } | null = null;
    /** Seconds in which shifting down is not tried again, because something else sets the pace: a tired battery, a slow screen. */
    private idle = 0;
    private sulk = 45;
    /** The strongest tier has a better way out than a coarse picture: the next one down. */
    private readonly last: number;

    constructor(private readonly tier: Tier) {
        this.last = tier === 'ultra' ? 1 : GEARS.length - 1;
    }

    /** `delta`: seconds since the last frame, `work`: how many of them the processor was busy. True when the gear has changed. */
    turn(delta: number, work: number, lines: number) {
        if (picture.fixed || delta <= 0) return false;
        // coming back from another window is not slowness
        const dt = Math.min(delta, .25), share = shareAt(picture.gear, lines);
        this.wait -= dt;
        this.trial -= dt;
        this.idle -= dt;
        if (this.wait > 0) return false;
        const ease = this.seen++ ? Math.min(1, dt / .45) : 1;
        this.mean += (dt - this.mean) * ease;
        this.busy += (work - this.busy) * ease;
        if (this.seen < 12) return false;
        const { bet } = this;
        this.bet = null;
        if (this.mean > (share > .7 ? HARD : HARDER)) {
            this.calm = 0;
            if (bet && this.mean > bet.mean * .93) {
                this.idle = this.sulk;
                this.sulk *= 2;
                return this.shift(bet.gear);
            }
            if (this.idle > 0 || this.spent(lines)) return false;
            if (this.trial > 0) {
                this.patience = Math.min(240, this.patience * 2.5);
                return this.shift(picture.gear + 1);
            }
            const wanted = Math.max(GEARS[3], share * Math.sqrt(EASY / this.mean)), from = { gear: picture.gear, mean: this.mean };
            let gear = picture.gear + 1;
            while (gear < this.last && shareAt(gear, lines) > wanted) gear++;
            this.shift(gear);
            this.bet = from;
            return true;
        }
        this.calm = this.mean < EASY ? this.calm + dt : 0;
        if (!picture.gear || this.calm < this.patience) return false;
        this.trial = 6;
        return this.shift(picture.gear - 1);
    }

    /** What went by while nobody could see it does not count. */
    rest() {
        this.wait = Math.max(this.wait, .6);
        this.seen = 0;
    }

    /** Whether a smaller picture would be no help: it is as small as it gets, or the processor is what holds things up. */
    spent(lines: number) {
        return picture.gear >= this.last || shareAt(picture.gear, lines) <= shareAt(this.last, lines) || this.idle > 0 || this.busy > this.mean * .72;
    }

    private shift(gear: number) {
        setGear(this.tier, gear);
        this.wait = .5;
        this.seen = this.calm = 0;
        this.bet = null;
        return true;
    }
}
