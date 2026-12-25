/* The drill at a gun: where each man of the crew stands at every moment after a shot, and what his hands do. Places are in metres
   from the axle, facing +z; `f` is the way he looks. Times are seconds since the gun last fired. */
import type { ClipName } from '../people/clips';
import type { Piece } from './gunnery';

interface Key { t: number; x: number; z: number; f: number; clip: ClipName; rate?: number }
const k = (t: number, x: number, z: number, f: number, clip: ClipName, rate = 1): Key => ({ t, x, z, f, clip, rate });
const IN = Math.PI / 2, BACK = Math.PI;

export const DRILL: Record<Piece, Key[][]> = {
    smoothbore: [
        // the sponger: swabs the bore, then rams the charge home
        [k(0, 1.5, .5, .3, 'crouch'), k(.8, 1.5, .5, .1, 'breathe'), k(1.7, .4, 2.5, BACK, 'thrust', .8), k(5, .4, 2.5, BACK, 'thrust', .8), k(5.9, 1.5, .5, .1, 'breathe')],
        // the loader: puts in cartridge and ball
        [k(0, -1.5, .5, -.3, 'crouch'), k(.8, -1.5, .5, 0, 'breathe'), k(2.9, -.62, 1.75, IN + .5, 'present'), k(3.9, -.62, 1.75, IN + .5, 'present'), k(4.8, -1.5, .5, 0, 'breathe')],
        // two at the wheels run the gun up again; then one tends the vent, the other holds the match
        [k(0, 1.35, -.7, -.4, 'crouch'), k(.6, 1.12, -.75, 0, 'carry', .7), k(1.9, 1.12, -.75, 0, 'carry', .7), k(2.4, 1.35, -.7, -IN, 'breathe'), k(5, 1.2, -.62, -IN, 'crouch'), k(6, 1.4, -.7, -.5, 'look')],
        [k(0, -1.4, -.8, .2, 'crouch'), k(.6, -1.12, -.75, 0, 'carry', .7), k(1.9, -1.12, -.75, 0, 'carry', .7), k(2.6, -1.5, -1, .3, 'breathe'), k(6, -1.42, -.85, .5, 'urge')],
        // the boy who fetches the next round from the limber
        [k(0, -2.1, -6.1, BACK, 'breathe'), k(.7, -2.1, -6.1, BACK, 'crouch'), k(1.4, -2.1, -6.1, 0, 'run'), k(3, -1.6, 1.15, .6, 'present'), k(3.7, -1.9, 1, BACK, 'run'), k(5.6, -2.1, -6.1, BACK, 'breathe')],
    ],
    fieldgun: [
        [k(0, .66, -.72, 0, 'crouch')],
        [k(0, -.68, -.82, IN, 'crouch')],
        [k(0, -1.15, -1.9, .3, 'crouch'), k(.8, -1.7, -2.5, -IN, 'crouch'), k(1.7, -.5, -1.65, .25, 'present'), k(2.5, -.5, -1.65, .25, 'present'), k(3.1, -1.15, -1.9, .3, 'crouch')],
        [k(0, -2.5, -3.2, IN, 'crouch'), k(1.6, -2.5, -3.2, .8, 'present'), k(2.6, -2.5, -3.2, IN, 'crouch')],
        [k(0, 2, -1.7, -.1, 'crouch'), k(1.1, 2, -1.7, 0, 'urge'), k(2.6, 2, -1.7, 0, 'look')],
    ],
    mortar: [
        [k(0, .78, -.1, -IN, 'crouch')],
        [k(0, -.72, .05, IN, 'crouch'), k(1.3, -.95, .3, -.6, 'crouch'), k(2.2, -.62, .02, IN, 'present')],
        [k(0, -1.9, .9, IN + .6, 'crouch'), k(1, -1.7, .7, IN, 'present'), k(1.9, -1.9, .9, IN + .6, 'crouch')],
        [k(0, 2, .5, 0, 'crouch')],
    ],
    trebuchet: [
        [k(0, 2.05, -2.9, .2, 'look'), k(2.6, 1.72, -2.75, -IN, 'thrust', .62), k(6.6, 1.72, -2.75, -IN, 'thrust', .62), k(7.1, 2.05, -2.9, .2, 'breathe')],
        [k(0, -2.05, -2.9, -.2, 'cheer'), k(1.2, -2.05, -2.9, 0, 'look'), k(2.8, -1.72, -2.75, IN, 'thrust', .62), k(6.8, -1.72, -2.75, IN, 'thrust', .62), k(7.3, -2.05, -2.9, -.2, 'breathe')],
        [k(0, 2.5, -4, 0, 'look'), k(4.6, 2.5, -3.9, IN, 'crouch'), k(5.6, 2.3, -4.1, IN, 'carry', .8), k(6.9, .75, -3.9, -IN, 'crouch'), k(7.7, 2.5, -4.2, .1, 'look')],
        [k(0, -2.9, -4.4, .2, 'urge'), k(2, -2.9, -4.4, .2, 'look'), k(7.6, -2.9, -4.4, .25, 'urge')],
        [k(0, -2.7, 1.4, 0, 'breathe'), k(3, -2.6, 1, .5, 'talk')],
    ],
};

const now = { x: 0, z: 0, f: 0, clip: 'breathe' as ClipName, rate: 1, pace: 0 };
/** Metres a second when nobody hurries, and at a run. */
const HURRY = 2.4;
/** What this man does `t` seconds after the shot. The result is reused. */
export function atDrill(keys: Key[], t: number) {
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
    const a = keys[i], b = keys[i + 1];
    Object.assign(now, { x: a.x, z: a.z, f: a.f, clip: a.clip, rate: a.rate ?? 1, pace: 0 });
    if (!b) return now;
    const dx = b.x - a.x, dz = b.z - a.z, far = Math.hypot(dx, dz);
    if (far < .1) return now;
    // he goes at the last moment, so that he arrives when he is needed
    const runs = a.clip === 'run', long = runs ? b.t - a.t : Math.min(b.t - a.t, Math.max(.35, far / (a.clip === 'carry' ? 1.1 : HURRY))), k = (t - (b.t - long)) / long;
    if (k <= 0) return now;
    now.x += dx * k; now.z += dz * k;
    now.pace = far / long;
    now.f = Math.atan2(dx, dz);
    now.clip = a.clip === 'carry' ? 'carry' : now.pace > 2 ? 'run' : 'walk';
    now.rate = now.clip === 'run' ? now.pace / 2.85 : now.clip === 'walk' ? now.pace / 1.1 : .8;
    return now;
}

/** How far the staff is down the bore, 0 to 1, and whether it is in the sponger's hands before the muzzle at all. */
export function rammer(t: number): number | null {
    if (t < 1.75 || t > 5) return null;
    if (t < 3) return .5 - .5 * Math.cos((t - 1.75) / 1.25 * Math.PI * 4);
    if (t < 3.9) return 0;
    return Math.min(1, .5 - .5 * Math.cos((t - 3.9) / 1.1 * Math.PI * 3));
}

/** How far the piece has jumped back, in metres. A smoothbore rolls back whole and is run up again, a field gun's barrel slides in its cradle. */
export function recoil(piece: Piece, t: number): number {
    if (t < 0) return 0;
    if (piece === 'smoothbore') return t < .16 ? Math.sin(t / .16 * Math.PI / 2) * .95 : t < .75 ? .95 : Math.max(0, .95 - (t - .75) * .8);
    if (piece === 'fieldgun') return t < .1 ? t * 6.4 : Math.max(0, .64 - (t - .1) * .95);
    return piece === 'mortar' && t < .3 ? Math.sin(t / .3 * Math.PI) * .07 : 0;
}

/** Turn of the trebuchet's beam: hauled down behind, thrown over, swinging to rest, and wound down again. */
export const COCKED = -.82;
export function beam(t: number): number {
    if (t < 0) return COCKED;
    if (t < .7) { const u = t / .7; return COCKED + (2.05 - COCKED) * u * u * (2.2 - 1.2 * u); }
    const rest = 1.5, swing = rest + (2.05 - rest) * Math.exp(-(t - .7) * .9) * Math.cos((t - .7) * 3.6);
    if (t < 2.6) return swing;
    const u = Math.min(1, (t - 2.6) / 4.2), heave = u + Math.sin(u * 40) * .006;
    return swing + (COCKED - swing) * Math.min(1, Math.max(0, heave));
}
