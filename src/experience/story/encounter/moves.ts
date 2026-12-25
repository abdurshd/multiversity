import type { Grip, Reach } from '../../people/arms';

/** Both hands at work, and where the thing they hold and the tool in the right hand are, all seen from the chest and in metres. */
export interface Hands extends Grip { left: Reach; right: Reach; load: { x: number; y: number; z: number } }
export const hands = (): Hands => ({ weight: 1, half: .1, up: -.2, ahead: .34, left: { x: 0, y: 0, z: 0, weight: 1 }, right: { x: 0, y: 0, z: 0, weight: 1 }, load: { x: 0, y: 0, z: 0 } });

type Move = (g: Hands, t: number) => void;
const wave = (t: number, hz: number, from = 0) => Math.sin((t * hz + from) * Math.PI * 2);
/** Goes from 0 to 1 and back once in `every` seconds, resting at both ends. */
const swing = (t: number, every: number) => { const k = t / every % 1, up = k < .5 ? k * 2 : 2 - k * 2; return up * up * (3 - 2 * up); };
/** One quick knock down in each round, then a slow way up. */
const knock = (t: number, every: number) => { const k = t / every % 1; return k < .12 ? k / .12 : k < .22 ? 1 : Math.max(0, 1 - (k - .22) / .5); };
const dice = (n: number) => { const s = Math.sin(n * 91.7) * 4375.5; return s - Math.floor(s); };

function place(g: Hands, half: number, up: number, ahead: number, l: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) {
    g.half = half; g.up = up; g.ahead = ahead;
    g.left.x = l[0]; g.left.y = l[1]; g.left.z = l[2]; g.right.x = r[0]; g.right.y = r[1]; g.right.z = r[2];
    g.left.weight = g.right.weight = g.weight = 1;
    g.load.x = g.load.y = g.load.z = 0;
}

export const moves = {
    /** Type goes letter by letter from the case into the stick in the left hand. */
    compose(g, t) { const n = Math.floor(t / 1.15), k = swing(t, 1.15); place(g, 0, -.13, .27, [.11, 0, 0], [-.1 - (dice(n) * .26 - .02) * k, .03 - .17 * k, .03 + .16 * k]); g.load.x = .1; },
    /** A wet sheet goes up to the line. */
    hang(g, t) { const k = swing(t, 5); place(g, .13, .16 + .3 * k, .32 + .05 * k); },
    /** The key of a telegraph under two fingers. */
    key(g, t) { const word = wave(t, .27) + wave(t, .61, .3) > -.5, on = word && (wave(t, 3.1) + wave(t, 1.7, .2) > .1); place(g, .05, -.27, .4, [.17, -.02, -.08], [.02, on ? -.012 : .012, 0]); },
    write(g, t) { const line = t / 2.6 % 1; place(g, .02, -.27, .37, [.17, 0, -.03], [-.12 + line * .16, .012 + wave(t, 3.3) * .004 + (line > .94 ? .03 : 0), .01 + wave(t, 2.6, .2) * .006]); },
    /** A finger follows a border over a map. */
    trace(g, t) { place(g, .02, -.27, .38, [.25, 0, -.04], [-.16 + swing(t, 6) * .3, .0, .06 + wave(t, .3) * .035]); },
    knead(g, t) { place(g, .055, -.24 + wave(t, .62, .25) * .03, .36 + wave(t, .62) * .055, [0, wave(t, .31) * .012, 0], [0, -wave(t, .31) * .012, 0]); },
    cut(g, t) { place(g, .02, -.21, .36, [.11, -.02, 0], [-.03, .045 - swing(t, 3.4) * .06, wave(t, 1.3) * .055]); },
    carry(g, t) { place(g, .2, -.16 + wave(t, .5) * .008, .28); },
    /** A knot is tied round the neck of a sack or a parcel. */
    tie(g, t) { place(g, .05, -.2, .35, [wave(t, .55) * .045, wave(t, .55, .25) * .035, 0], [-wave(t, .55) * .045, wave(t, .55, .6) * .035, .02]); },
    wipe(g, t) { place(g, .04, -.27, .37, [.2, 0, -.06], [-.05 + wave(t, .5) * .13, 0, .03 + wave(t, .5, .25) * .06]); },
    /** Notes or coins from one heap to another. */
    count(g, t) { const k = swing(t, .95); place(g, .02, -.22, .33, [.1, .02, -.03], [-.05 - .1 * k, .035 - .06 * k, .07 * k]); },
    read(g, t) { place(g, .13, -.1 + wave(t, .16) * .012, .3); },
    punch(g, t) { place(g, .02, -.1, .3, [.08, 0, 0], [-.03, .02, .015 + knock(t, 1.5) * .012]); g.load.x = .07; g.load.y = .01; },
    polish(g, t) { place(g, .02, -.2, .4, [.22, .02, -.02], [-.02 + wave(t, .75) * .11, .0, 0]); },
    /** Letters go into the pigeonholes. */
    sort(g, t) { const n = Math.floor(t / 1.35), k = swing(t, 1.35); place(g, 0, -.16, .3, [.1, 0, -.03], [-.05 + (dice(n) * .42 - .24) * k, .05 + (dice(n + 7) * .3 - .02) * k, .02 + .15 * k]); g.load.x = .1; },
    stamp(g, t) { place(g, .02, -.25, .37, [.17, 0, -.02], [-.03, .1 - knock(t, 1.25) * .1, .02]); },
    /** Something heavy is lifted up and set down. */
    lift(g, t) { const k = swing(t, 4.4); place(g, .2, -.28 + k * .16, .36 - k * .05); },
    warm(g, t) { const rub = wave(t, .13) > .2 ? wave(t, 1.6) * .03 : 0; place(g, rub ? .025 : .1, -.1, .36, [0, 0, rub], [0, 0, -rub]); },
    pour(g, t) { const k = swing(t, 4.5); place(g, .02, -.19, .32, [.07, -.06, .03], [-.09, .03 + k * .05, .03]); g.load.x = .07; g.load.y = -.05; g.load.z = .03; },
    /** The dial is turned by a hair, the other hand holds the earpiece close. */
    dial(g, t) { place(g, 0, -.16, .42, [.105, .56, -.4], [-.08 + wave(t, .21) * .012, wave(t, .21, .25) * .012, .02]); },
    wash(g, t) { place(g, .03, -.2, .34, [wave(t, .9) * .018, wave(t, .9, .25) * .014, wave(t, .9) * .045], [wave(t, .9) * .012, -wave(t, .9, .25) * .014, -wave(t, .9) * .045]); },
    type(g, t) { place(g, .075, -.265, .37, [0, wave(t, 2.7) * .009, 0], [0, wave(t, 3.1, .4) * .009, 0]); },
    slot(g, t) { place(g, .17, -.02, .3 + swing(t, 3.6) * .11); },
    /** A recorder close to the mouth. */
    record(g, t) { place(g, 0, -.02 + wave(t, .2) * .006, .22, [.14, -.26, .0], [-.05, .24, .0]); g.left.weight = 0; },
    pin(g, t) { place(g, .1, .1 + wave(t, .3) * .03, .36, [0, 0, 0], [0, knock(t, 1.8) * .02, knock(t, 1.8) * .02]); },
} satisfies Record<string, Move>;
export type MoveId = keyof typeof moves;

export type Hold = 'left' | 'both' | 'folded' | 'free';
/** The hands of someone who has stopped to talk. */
export function pause(g: Hands, hold: Hold, half: number, t: number) {
    if (hold === 'left') { place(g, 0, -.2, .24, [.14, 0, 0]); g.load.x = .13; g.right.weight = 0; }
    else if (hold === 'both') place(g, half, -.2 + wave(t, .2) * .005, .27);
    else if (hold === 'folded') place(g, .028, -.31, .2, [0, .01, .015], [0, -.01, 0]);
    else { place(g, .2, -.4, .1); g.weight = 0; }
}

/** Writes the way from a to b into `out`. */
export function between(out: Hands, a: Hands, b: Hands, k: number) {
    const mix = (x: number, y: number) => x + (y - x) * k;
    out.weight = mix(a.weight, b.weight); out.half = mix(a.half, b.half); out.up = mix(a.up, b.up); out.ahead = mix(a.ahead, b.ahead);
    for (const side of ['left', 'right'] as const) for (const key of ['x', 'y', 'z', 'weight'] as const) out[side][key] = mix(a[side][key], b[side][key]);
    for (const key of ['x', 'y', 'z'] as const) out.load[key] = mix(a.load[key], b.load[key]);
}
