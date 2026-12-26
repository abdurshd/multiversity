/* The night of 22 February 1861: a depot of the Philadelphia, Wilmington & Baltimore line, its sleeping car, and the rows of berths inside. In metres; the train stands along z. */
import { BoxGeometry, BufferGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, Float32BufferAttribute, PlaneGeometry, SphereGeometry, TorusGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';

const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
export const CAR = { long: 15.6, wide: 2.9, floor: 1.15, side: 2.15 };
const OCHRE = '#a8803a', CLARET = '#6a2a28', IRON = '#2c2a29', GOLD = '#d0a552';

/** One iron wheel with its flange. */
const wheelset = (z: number, r = .42) => [piece(pipe(.05, 1.6, .05, 9), IRON, [0, r, z], [0, 0, Math.PI / 2]), ...[-1, 1].flatMap(s => [piece(new CylinderGeometry(r, r, .1, 26), '#3a3735', [s * .74, r, z], [0, 0, Math.PI / 2]), piece(new CylinderGeometry(r * .62, r * .62, .13, 20), '#5a5450', [s * .74, r, z], [0, 0, Math.PI / 2]), piece(new CylinderGeometry(r + .04, r + .04, .03, 26), '#4a4643', [s * .68, r, z], [0, 0, Math.PI / 2])])];

/** A passenger car of the time: wood on a low frame, a raised roof with small panes, open platforms at both ends. */
export const buildCar = (sleeper: boolean) => () => {
    const { long: L, wide: W, floor: F, side: H } = CAR, body = L - 1.7, paint = sleeper ? OCHRE : CLARET, out: BufferGeometry[] = [];
    out.push(box([W, .24, L], [0, F - .1, 0], '#4a3626'), box([W - .5, .16, L - 1], [0, F - .3, 0], IRON));
    out.push(box([W, .92, body], [0, F + .46, 0], paint), box([W, .42, body], [0, F + H - .2, 0], paint), box([W + .06, .05, body + .04], [0, F + .92, 0], GOLD), box([W + .05, .035, body + .04], [0, F + .14, 0], GOLD), box([W + .07, .06, body + .06], [0, F + H - .4, 0], GOLD));
    const n = 11, step = body / n;
    for (const s of [-1, 1]) for (let i = 0; i <= n; i++) out.push(box([.12, .92, .24], [s * (W / 2 - .06), F + 1.38, -body / 2 + i * step], paint), box([.05, .92, .03], [s * (W / 2 + .01), F + 1.38, -body / 2 + i * step], GOLD));
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) out.push(box([.04, .04, step], [s * (W / 2 - .03), F + 1.4, -body / 2 + (i + .5) * step], '#3c2a1c'), box([.03, .62, .03], [s * (W / 2 + .012), F + .5, -body / 2 + (i + .5) * step], sleeper ? '#8f6a2c' : '#55201f'));
    for (const z of [-body / 2, body / 2]) out.push(box([W, H, .08], [0, F + H / 2, z], paint), box([.86, 1.86, .06], [0, F + .95, z + Math.sign(z) * .05], '#4b2f1f'), box([.5, .6, .05], [0, F + 1.45, z + Math.sign(z) * .08], '#2b2521'));
    // roof: a shallow curve, a clerestory, and the hoods over the platforms
    const curve = (w: number, up: number) => slab(Array.from({ length: 13 }, (_, i): [number, number] => { const a = i / 12; return [(a - .5) * w, Math.sin(a * Math.PI) * up]; }), 1, 0);
    out.push(piece(curve(W + .34, .42).rotateY(Math.PI / 2).scale(1, 1, L + .3), '#4b4a48', [0, F + H, 0]), box([1.2, .4, body - .6], [0, F + H + .42, 0], paint), piece(curve(1.5, .16).rotateY(Math.PI / 2).scale(1, 1, body - .2), '#55534f', [0, F + H + .6, 0]));
    for (let i = 0; i < 5; i++) out.push(piece(new CylinderGeometry(.09, .07, .24, 10), IRON, [(i % 2 ? .3 : -.3), F + H + .82, -5.4 + i * 2.7]));
    // platforms with brake wheels, railings and steps
    for (const e of [-1, 1]) {
        const z = e * (L / 2 - .1);
        for (const s of [-1, 1]) { out.push(piece(pipe(.022, 1, .022, 7), IRON, [s * 1.32, F + .5, z]), piece(pipe(.022, 1, .022, 7), IRON, [s * .52, F + .5, z]), box([.82, .04, .04], [s * .92, F + 1, z], IRON), box([.82, .03, .03], [s * .92, F + .6, z], IRON)); for (const k of [0, 1, 2]) out.push(box([.3, .04, .62], [s * (1.42 + k * .12), F - .3 - k * .28, z - e * .42], '#4a3626')); }
        out.push(piece(pipe(.02, 1.3, .02, 7), IRON, [-1.2, F + .7, z]), piece(new TorusGeometry(.2, .025, 6, 20), IRON, [-1.2, F + 1.36, z], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.12, .12, .3, 14), '#3a3735', [0, F - .24, z + e * .18], [Math.PI / 2, 0, 0]));
    }
    for (const z of [-5.6, -4.4, 4.4, 5.6]) out.push(...wheelset(z));
    for (const z of [-5, 5]) for (const s of [-1, 1]) out.push(box([.12, .3, 1.9], [s * .92, .62, z], IRON));
    return join(out);
};
/** The lit panes along both sides and the small ones in the roof. `drawn`: blinds are down in most of them. */
export const buildCarPanes = (drawn: boolean) => () => {
    const { long: L, wide: W, floor: F, side: H } = CAR, body = L - 1.7, n = 11, step = body / n, out: BufferGeometry[] = [];
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const shut = drawn && (i * 7 + (s > 0 ? 3 : 0)) % 5 !== 0; out.push(piece(new PlaneGeometry(step - .22, .84), shut ? '#6d4a22' : '#ffc979', [s * (W / 2 - .05), F + 1.38, -body / 2 + (i + .5) * step], [0, s * Math.PI / 2, 0])); }
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) out.push(piece(new PlaneGeometry(.6, .2), i % 3 ? '#e8a95a' : '#7a5428', [s * .61, F + H + .42, -body / 2 + .8 + i * .82], [0, s * Math.PI / 2, 0]));
    return join(out);
};

/** An eight-wheeled engine of the fifties: balloon stack, brass dome, cowcatcher, big lamp. Front to -z. */
export function buildEngine() {
    const red = '#8c2f27', green = '#2f4a3c', brass = '#c8a04c', out: BufferGeometry[] = [], X: Triple = [Math.PI / 2, 0, 0];
    out.push(piece(pipe(.62, 4.6, .62, 26), '#37393b', [0, 1.72, -1.3], X), piece(pipe(.66, .9, .66, 26), green, [0, 1.72, -4], X)); for (const z of [-3.5, -2.2, -.9, .4]) out.push(piece(pipe(.635, .07, .635, 26), brass, [0, 1.72, z], X));
    out.push(piece(pipe(.2, .7, .17, 18), IRON, [0, 2.6, -4]), piece(new CylinderGeometry(.62, .2, .7, 22), IRON, [0, 3.28, -4]), piece(new CylinderGeometry(.42, .62, .24, 22), IRON, [0, 3.74, -4]));
    for (const z of [-2.4, -.2]) out.push(piece(new CylinderGeometry(.24, .3, .5, 20), brass, [0, 2.5, z]), piece(new SphereGeometry(.24, 18, 10), brass, [0, 2.76, z]));
    out.push(piece(new ConeGeometry(.17, .22, 14), brass, [0, 2.68, -1.35]), box([.05, .4, .4], [0, 2.4, -1.35], brass), box([.62, .72, .5], [0, 2.9, -4.75], red), piece(pipe(.25, .1, .27, 20), brass, [0, 2.92, -5.03], X));
    // cab
    out.push(box([2.2, 1.1, .1], [0, 1.9, 1.1], green), box([2.3, .1, 2.3], [0, 3.42, 2.1], '#4a3a2c')); for (const s of [-1, 1]) { out.push(box([.08, 1.1, 1.9], [s * 1.08, 1.9, 2.05], green), box([.08, .12, 1.9], [s * 1.08, 3.28, 2.05], green)); for (const z of [1.14, 2.02, 2.96]) out.push(box([.1, 1, .1], [s * 1.08, 2.9, z], green)); }
    for (const z of [.3, 2.1]) for (const s of [-1, 1]) { out.push(piece(new TorusGeometry(.74, .06, 8, 34), red, [s * .78, .8, z], [0, Math.PI / 2, 0]), piece(new TorusGeometry(.8, .035, 6, 34), '#4c4946', [s * .78, .8, z], [0, Math.PI / 2, 0]), piece(new CylinderGeometry(.13, .13, .16, 14), red, [s * .78, .8, z], [0, 0, Math.PI / 2])); for (let i = 0; i < 7; i++) out.push(box([.05, 1.44, .07], [s * .78, .8, z], red, [i * Math.PI / 7, 0, 0])); }
    for (const z of [-4.6, -3.4]) out.push(...wheelset(z, .4)); for (const s of [-1, 1]) out.push(piece(pipe(.21, .8, .21, 18), red, [s * .98, .86, -4], X), box([.06, .12, 3.3], [s * .95, .74, -1.9], '#8d9294'), box([.12, .14, 6.4], [s * .5, 1.05, -1.2], red));
    for (let i = -4; i <= 4; i++) out.push(piece(pipe(.03, 1.25, .03, 6), red, [i * .13, .52, -5.55 + Math.abs(i) * .06], [-.9, 0, i * .11])); out.push(box([1.9, .16, .16], [0, .98, -5.05], red), box([1.5, .1, .1], [0, .2, -5.95], red));
    // tender with cordwood
    out.push(box([2.1, 1, 2.9], [0, 1.5, 4.9], green), box([2.16, .06, 2.96], [0, 1.96, 4.9], brass)); for (let i = 0; i < 30; i++) out.push(piece(pipe(.09, .95, .09, 7), ['#8a6a46', '#745739', '#9b7a53'][i % 3], [(i % 10 - 4.5) * .2, 2.06 + Math.floor(i / 10) * .17, 4.5 + (i % 2) * .5], X)); for (const z of [4, 5.8]) out.push(...wheelset(z));
    return join(out);
}

/** Rails, sleepers and ballast, one stretch. */
export function buildTrack(long: number) {
    const out: BufferGeometry[] = [box([2.9, .06, long], [0, -.02, 0], '#4d4841')];
    for (let z = -long / 2 + .3; z < long / 2; z += .68) out.push(box([2.3, .1, .24], [0, .05, z], (Math.round(z * 3) % 3) ? '#4c3b2b' : '#3f3226')); for (const s of [-1, 1]) out.push(box([.07, .12, long], [s * .72, .15, 0], '#7c7a77'));
    return join(out);
}
/** Timber trusses, posts and the boarded edge of the platform. */
export function buildShed(long: number, wide: number) {
    const out: BufferGeometry[] = [], oak = '#4b3828', pale = '#5f4a36', H = 5.4;
    for (let z = -long + 4; z < 6; z += 5.2) {
        for (const x of [-wide / 2, wide / 2]) { out.push(box([.26, H, .26], [x, H / 2, z], oak)); out.push(box([.15, 1.8, .15], [x + (x < 0 ? .58 : -.58), H - .72, z], oak, [0, 0, x < 0 ? -.8 : .8])); }
        out.push(box([wide, .26, .22], [0, H, z], oak), box([.16, 2.3, .16], [0, H + 1.15, z], pale)); for (const s of [-1, 1]) out.push(box([wide / 2 + .5, .2, .2], [s * wide / 4, H + 1.2, z], oak, [0, 0, -s * Math.atan2(2.5, wide / 2)]), box([.13, 2.2, .13], [s * wide / 6, H + .8, z], pale, [0, 0, s * .8]));
    }
    for (const s of [-1, 1]) out.push(box([wide / 2 + .9, .08, long + 8], [s * (wide / 4 + .1), H + 1.42, -long / 2 + 5], '#3a332d', [0, 0, -s * Math.atan2(2.5, wide / 2)]));
    return join(out);
}
/** Fans of bunting in the colours of the Union, `n` of them along z, `step` apart, seen from +x. */
export function buildBunting(n: number, step: number) {
    const fan = (r: number, colour: string, z: number, i: number) => piece(new CircleGeometry(r, 18, Math.PI, Math.PI), colour, [i * .012, 0, z], [0, Math.PI / 2, 0]);
    return join(Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * step).flatMap(z => [fan(.95, '#8c2f2c', z, 0), fan(.7, '#dcd6c8', z, 1), fan(.44, '#2c3f63', z, 2)]));
}
/** Trunks, mail sacks, a barrow and a bench on the platform. */
export function buildLuggage() {
    const out: BufferGeometry[] = [], leather = '#5a3a26';
    for (const [x, z, w, h, d, c, t, y] of [[-3.6, -2.6, .95, .52, .55, leather, .2, 0], [-3.5, -2.6, .7, .32, .45, '#7a5236', .35, .52], [-2.7, -3.2, .8, .6, .5, '#44352a', -.4, 0], [-3.4, -9.4, 1, .55, .6, '#4a3424', .1, 0], [-4.1, -9.8, .7, .5, .5, leather, .9, 0]] as const) { out.push(box([w, h, d], [x, y + h / 2, z], c, [0, t, 0])); for (const k of [-.3, .3]) out.push(box([.05, h + .02, d + .02], [x + Math.cos(t) * k * w, y + h / 2, z - Math.sin(t) * k * w], '#b08a4c', [0, t, 0])); }
    out.push(box([.95, .08, 1.7], [-1.7, .55, -6.6], '#6b4d33')); for (const s of [-1, 1]) out.push(piece(new TorusGeometry(.26, .04, 7, 22), '#6d5a44', [-1.7 + s * .5, .28, -6.3], [0, Math.PI / 2, 0]), box([.07, .07, 1], [-1.7 + s * .4, .72, -5.4], '#6b4d33', [-.2, 0, 0]));
    for (const [x, z, k] of [[-1.8, -7, 1], [-1.5, -6.4, .9], [-1.9, -6.1, .8]]) out.push(piece(new SphereGeometry(.34, 12, 9), '#a8987a', [x, .78, z], [0, x * 4, 0], [k, .72 * k, 1.3 * k]));
    out.push(box([.5, .07, 2.4], [-5.1, .5, .3], '#5f4a36'), box([.07, .6, 2.4], [-5.35, .85, .3], '#5f4a36')); for (const z of [-.7, 1.3]) out.push(box([.46, .5, .07], [-5.1, .25, z], IRON));
    return join(out);
}

// ─── Inside the sleeping car ───────────────────────────────────────────────
export const BAY = 1.86, BAYS = 6, AISLE = .46;
/** Bays in which somebody is up: bay and side. */
const AWAKE = new Set(['1|1', '2|-1', '3|-1']);
export const bayAt = (i: number) => 2.6 - i * BAY;
/** Panelling, partitions, floor and the curved ceiling with its raised middle. `night`: the berths are made up. */
export const buildInside = (night: boolean) => () => {
    const W = CAR.wide / 2, out: BufferGeometry[] = [], wood = '#7a4b2c', dark = '#5a3620', trim = '#a9763f', from = -8.7, to = 9, mid = (from + to) / 2, long = to - from;
    out.push(box([W * 2, .06, long], [0, -.03, mid], '#4c3626'), box([.82, .012, long], [0, .008, mid], '#6b2a2a'), box([.7, .014, long], [0, .009, mid], '#7d3632'));
    for (const s of [-1, 1]) {
        out.push(box([.08, .78, long], [s * (W + .04), .39, mid], wood), box([.08, .5, long], [s * (W + .04), 1.93, mid], wood), box([.13, .05, long], [s * W, .8, mid], trim), box([.13, .05, long], [s * W, 1.68, mid], trim));
        for (let i = -1; i <= BAYS; i++) { const z = bayAt(i) - BAY / 2; out.push(box([.12, .9, .42], [s * W, 1.24, z], wood), box([W - AISLE - .02, 1.95, .05], [s * (W + AISLE) / 2, .98, z], dark), box([.07, 1.98, .08], [s * (AISLE + .02), .99, z], trim), box([.14, .2, .1], [s * (AISLE + .02), 2, z], trim)); }
        // the ceiling comes down in a curve over the berths
        for (let k = 0; k < 6; k++) { const a = k / 6 * 1.45, b = (k + 1) / 6 * 1.45, x = (t: number) => W - Math.sin(t) * .86, y = (t: number) => 2.16 + (1 - Math.cos(t)) * .34; const dx = x(b) - x(a), dy = y(b) - y(a); out.push(box([Math.hypot(dx, dy) + .02, .04, long], [s * (x(a) + x(b)) / 2, (y(a) + y(b)) / 2, mid], k % 2 ? '#d9cba6' : '#d2c39c', [0, 0, -s * Math.atan2(dy, -dx)])); }
        out.push(box([.06, .4, long], [s * .58, 2.66, mid], '#8a5c36'));
        out.push(piece(pipe(.018, long - .4, .018, 8), GOLD, [s * (AISLE + .04), 1.98, mid], [Math.PI / 2, 0, 0]));
    }
    out.push(box([1.2, .05, long], [0, 2.88, mid], '#cdbd95')); for (let z = from + .6; z < to; z += 1.24) out.push(box([1.2, .08, .1], [0, 2.84, z], '#8a5c36'));
    for (let i = 0; i < BAYS + 1; i++) for (const s of [-1, 1]) {
        const z = bayAt(i), x = s * (W + AISLE) / 2, w = W - AISLE - .06;
        if (night) {
            // berths in three tiers: mattress, blanket, bolster. Where somebody sits up, the middle one is folded away
            for (const [k, y] of [[0, .34], [1, .98], [2, 1.6]]) if (k !== 1 || !AWAKE.has(`${i}|${s}`)) out.push(box([w, .05, BAY - .08], [x, y - .07, z], dark), box([w - .03, .1, BAY - .14], [x, y, z], '#cfc5ae'), piece(slab([[-.62, 0], [.7, 0], [.7, .09], [.2, .13], [-.3, .1], [-.62, .11]], w - .04, .03), ['#6d2f2c', '#3f4b5c', '#6d5a3a'][(i + k) % 3], [x, y + .04, z - .1]), piece(new SphereGeometry(.2, 12, 8), '#e4dcc8', [x, y + .11, z + .68], [0, 0, 0], [1.5, .5, .75]));
        } else for (const e of [-1, 1]) out.push(box([w, .14, .52], [x, .44, z + e * .5], '#7c2f33'), piece(slab([[-.05, .44], [.06, 1.14], [-.02, 1.16], [-.12, .44]], w, .03), '#7c2f33', [x, 0, z + e * .74], [0, e > 0 ? 0 : Math.PI, 0]), box([w, .36, .06], [x, .2, z + e * .3], dark));
    }
    // the wall behind the last bay, with a closed door
    const end = bayAt(0) + BAY / 2 + .16; out.push(box([W * 2, 2.9, .08], [0, 1.45, end], wood), box([.8, 1.95, .06], [0, .98, end - .06], dark), box([.98, .1, .12], [0, 2.05, end - .08], trim));
    // the end wall with its door, a stove in a tin corner, a water jar
    out.push(box([W * 2, 2.9, .08], [0, 1.45, from + .1], wood), box([.8, 1.95, .06], [0, .98, from + .16], dark), box([.5, .62, .05], [0, 1.45, from + .2], '#26303c'), piece(new SphereGeometry(.035, 9, 7), GOLD, [.3, .98, from + .22]));
    for (const s of [-1, 1]) out.push(box([.07, 2.02, .1], [s * .44, 1.01, from + .18], trim)); out.push(box([.98, .1, .12], [0, 2.05, from + .18], trim));
    out.push(piece(new CylinderGeometry(.21, .25, .85, 18), IRON, [.95, .5, from + 1]), piece(new CylinderGeometry(.27, .27, .05, 18), IRON, [.95, .94, from + 1]), piece(pipe(.065, 1.6, .065, 10), IRON, [.95, 1.75, from + 1]), box([.2, .16, .02], [.95, .42, from + 1.25], '#e07a30'));
    return join(out);
};
/** Curtains before the berths, drawn or half open. One strip hangs in folds. */
export function buildCurtain(wide: number, tall: number, colour: string, second: string) {
    const n = Math.round(wide * 26), spots: number[] = [], out: BufferGeometry[] = [];
    for (const [phase, tone] of [[0, colour], [1, second]] as const) {
        spots.length = 0;
        for (let i = 0; i < n; i++) { if (Math.floor(i / 3) % 2 !== phase) continue; const at = (k: number, y: number): Triple => { const t = k / n * wide; return [Math.sin(t * 34) * .035 * (.5 + (1 - y / tall) * .9), y, t - wide / 2]; }; const a = at(i, 0), b = at(i + 1, 0), c = at(i, tall), d = at(i + 1, tall); spots.push(...[a, b, c, b, d, c, a, c, b, b, c, d].flat()); }
        const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([...spots], 3)); g.computeVertexNormals(); out.push(piece(g, tone));
    }
    return join(out);
}
/** A brass lamp on the ceiling with a glass chimney. */
export const buildCeilingLamp = () => join([piece(pipe(.016, .24, .016, 7), GOLD, [0, -.12, 0]), piece(new CylinderGeometry(.09, .05, .09, 14), GOLD, [0, -.42, 0]), piece(new CylinderGeometry(.2, .11, .05, 18), '#e9dfc4', [0, -.22, 0]), ...[-1, 1].map(s => piece(pipe(.01, .3, .01, 6), GOLD, [s * .12, -.3, 0], [0, 0, s * .3]))]);
