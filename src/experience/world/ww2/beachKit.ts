/* The defended beach at Omaha, in metres, the sea towards +z: gun casemates with stepped embrasures, one-man gun pits,
   steel gates, log ramps and mined stakes, the shingle bank and what the first wave dropped. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, Color, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferAttribute as Attribute } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';
import { line } from './army';
import { cast, plan } from './fortKit';

const AHEAD: Triple = [Math.PI / 2, 0, 0];
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

/** Pale beach concrete with the marks of the boards, rain streaks, sand at the foot and soot over a gun that burned. */
const concrete = (soot: boolean) => {
    const bare = new Color('#a39c88'), sand = new Color('#b89f74'), wet = new Color('#6f6a5b'), turf = new Color('#5a6439'), black = new Color('#1b1815');
    return (x: number, y: number, z: number, out: Color, top: boolean) => {
        out.copy(bare).multiplyScalar(.92 + (Math.floor((y + 9) / .24) % 2 ? .07 : 0) + Math.sin(x * 6.1 + z * 4.7) * .03);
        if (top) { out.lerp(turf, .62 + Math.sin(x * 1.9 + z * 1.4) * .3); return; }
        out.lerp(wet, Math.max(0, Math.sin(x * 2.7 + z * 3.3) - .35) * Math.min(1, Math.max(0, y / 4)) * .8).lerp(sand, Math.min(1, Math.max(0, 1 - y / .9)) * .6);
        if (soot && z > 1) out.lerp(black, Math.max(0, 1 - Math.hypot(x * .7, (y - 3) * .8) / 2.3) * .95);
    };
};

/** A gun casemate cut into the bluff: thick cheeks, a mouth narrowing in steps, a heavy roof and a wing against fire from the sea. */
export function buildCasemate(broken = false) {
    const out: BufferGeometry[] = [], paint = concrete(broken), grey = broken ? '#5f594e' : '#8d8674', dim = broken ? '#37322c' : '#716b5c';
    const up = (from: number, to: number): [number, number][] => Array.from({ length: 10 }, (_, i) => [0, from + (to - from) * i / 9]);
    out.push(cast(plan([[-2.8, -3], [2.8, -3], [2.8, 3.3], [-2.8, 3.3]], .1), up(-1.4, .92), paint));
    for (const s of [-1, 1]) {
        const side: [number, number][] = [[2.55, -3.6], [5.2, -3.6], [5.5, 1.4], [5, 3.5], [2.55, 3.7]];
        out.push(cast(plan(side.map(([x, z]) => [x * s, z] as [number, number]), .34), up(-1.4, 2.85), paint));
        // the steps that kept splinters from sliding in along the wall
        for (let k = 0; k < 4; k++) out.push(box(k % 2 ? dim : grey, [2.65 - (2.35 - k * .42), 1.95, .62], [s * (2.65 + 2.35 - k * .42) / 2, 1.85, 2.95 - k * .62]));
    }
    for (let k = 0; k < 4; k++) out.push(box(k % 2 ? dim : grey, [5.2, .16 + k * .15, .62], [0, 2.86 - (.16 + k * .15) / 2, 2.95 - k * .62]));
    out.push(box('#0f0f0e', [5.2, 2.2, .12], [0, 1.9, .55]));
    out.push(cast(plan([[-5.3, -3.7], [5.3, -3.7], [5.6, 1.4], [5.1, 3.7], [-5.1, 3.7], [-5.6, 1.4]], .5), [[0, 2.82], [.3, 2.84], [.38, 3.02], [.38, 3.4], [.36, 3.82], [.16, 4.2], [-.5, 4.42]], paint));
    out.push(cast(plan([[4.9, 3], [6.1, 2.6], [6.5, 6.4], [5.6, 6.6]], .2), [[0, -1.4], [0, 0], [0, .8], [0, 1.6], [0, 2.4], [-.05, 3], [-.16, 3.1]], paint));
    // the gun: a long barrel through a slotted shield
    const steel = broken ? '#2b2522' : '#4a4d44', down = broken ? .2 : -.03;
    out.push(piece(pipe(.1, 3.9, .07, 16), steel, [.1, 1.72 - (broken ? .3 : 0), 2.4], [Math.PI / 2 + down, 0, broken ? -.12 : 0]), piece(pipe(.15, .5, .15, 16), steel, [.1 + (broken ? .22 : 0), 1.76 - (broken ? .68 : 0), 4.35], [Math.PI / 2 + down, 0, 0]), piece(slab([[-1.1, 1], [1.1, 1], [1.1, 1.9], [.7, 2.5], [-.7, 2.5], [-1.1, 1.9]], .06, .01), steel, [0, 0, .85], [0, Math.PI / 2, 0]));
    // hits from the ships, bolts, reinforcing hooks and netting pegs along the roof
    const random = mulberry32(broken ? 4 : 9);
    for (let i = 0; i < (broken ? 22 : 9); i++) {
        const s = random() < .5 ? -1 : 1, x = s * (2.9 + random() * 1.8), y = .5 + random() * 3.1, r = .1 + random() * (broken ? .3 : .16), z = y > 2.9 ? 4.02 : 3.62;
        out.push(piece(new SphereGeometry(r * 1.6, 9, 6), '#c0b8a2', [x, y, z - r * .1], [0, 0, i], [1, .8, .1]), piece(new SphereGeometry(r, 8, 6), '#4c473d', [x, y, z], [0, 0, i], [1, .85, .16]));
    }
    for (let i = 0; i < 11; i++) out.push(piece(new TorusGeometry(.1, .016, 5, 10), '#55402f', [-4.8 + i * .96, 3.95, 3.95], [0, .4, 0]));
    // earth thrown against both flanks and over the back
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) out.push(piece(new SphereGeometry(3.1 - k * .5, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), ['#6d6b45', '#7b7249', '#5f6440'][k], [s * (6 + k * .7), -1.1, -2.6 + k * 1.5], [0, k + s, 0], [1, 1.12 - k * .25, 1.15]));
    if (broken) for (let i = 0; i < 46; i++) { const a = random() * Math.PI, r = .6 + random() * 3.6; out.push(box(['#a39c88', '#857e6d', '#bcb39c', '#5b554a'][i % 4], [.15 + random() * .8, .12 + random() * .5, .15 + random() * .7], [Math.cos(a) * r - 1, -.7 + random() * .9, 3.7 + Math.sin(a) * r * .8], [random() * 3, random() * 3, random()])); }
    if (broken) for (let i = 0; i < 12; i++) { const x = -4.6 + random() * 4; out.push(line([x, 3 + random() * .7, 3.9], [x + random() * .5 - .2, 2.6 + random() * 1.4, 4.4 + random() * .8], .02, '#5d3f2d')); }
    return join(out);
}

/** A concrete ring sunk to its rim, a machine gun on the turning rail and spent belts round it. */
export function buildGunPit() {
    const out: BufferGeometry[] = [], paint = concrete(false);
    out.push(cast(plan([[-1.5, -1.6], [1.5, -1.6], [1.7, .4], [1, 1.6], [-1, 1.6], [-1.7, .4]], .4, .3), [[.05, -.9], [0, 0], [0, .3], [-.1, .42]], (x, y, z, c) => paint(x, y, z, c, false)));
    out.push(piece(new CylinderGeometry(.62, .62, .05, 22), '#12110f', [0, .43, 0]), piece(new TorusGeometry(.66, .07, 7, 26), '#8d8674', [0, .45, 0], AHEAD), piece(pipe(.03, 1.05, .024, 9), '#23241f', [0, .74, .75], [Math.PI / 2, 0, 0]), box('#2c2d27', [.09, .14, .55], [0, .72, .05]), box('#4e3d2b', [.05, .13, .3], [0, .69, -.36]), line([0, .7, .3], [.2, .44, .5], .018, '#2c2d27'), line([0, .7, .3], [-.2, .44, .5], .018, '#2c2d27'), box('#58593f', [.26, .2, .34], [.95, .5, -.3], [0, .4, 0]));
    for (let i = 0; i < 16; i++) { const a = .5 + i * .16; out.push(piece(new CapsuleGeometry(.13, .34, 3, 9), i % 2 ? '#a1916b' : '#8e7f5b', [Math.cos(a) * 1.5, .5 + i % 3 * .1, Math.sin(a) * 1.4], [0, -a, Math.PI / 2])); }
    return join(out);
}

/** The steel gate dragged from the Belgian border: a lattice wall three metres wide on a braced frame. */
export function buildGate() {
    const out: BufferGeometry[] = [], rust = ['#5b4133', '#6b4a38', '#4d392f'];
    for (let i = 0; i < 9; i++) out.push(box(rust[i % 3], [.09, 2.35, .07], [-1.44 + i * .36, 1.25, .5]));
    for (const y of [.14, 1.25, 2.4]) out.push(box(rust[1], [3.05, .14, .1], [0, y, .44]));
    for (const s of [-1, 0, 1]) out.push(line([s * 1.35, 2.35, .42], [s * 1.35, .12, -2.2], .06, rust[2]), box(rust[0], [.14, .14, 2.9], [s * 1.35, .1, -.85]), line([s * 1.35, 1.2, .4], [s * 1.35, .12, -.9], .045, rust[1]));
    out.push(box(rust[0], [3, .13, .13], [0, .1, -2.2]));
    // weed and barnacles up to the tide mark
    const random = mulberry32(3);
    for (let i = 0; i < 34; i++) out.push(piece(new SphereGeometry(.05 + random() * .07, 5, 4), i % 2 ? '#3d4a2c' : '#55583a', [(random() - .5) * 3, .1 + random() * .9, .54], [0, 0, 0], [1, 1.7, .5]));
    return join(out);
}

const LOG = ['#5b4c3c', '#6a5946', '#4e4236'];
const mine = (out: BufferGeometry[], at: Triple, turn: Triple) => out.push(piece(new CylinderGeometry(.17, .19, .1, 18), '#55573f', at, turn), piece(new CylinderGeometry(.06, .06, .15, 10), '#8b8361', at, turn));

/** A stake driven in at a slant, a mine lashed to its tip. */
export function buildStake() {
    const out: BufferGeometry[] = [line([0, -.4, -.9], [0, 2.5, .7], .13, LOG[1]), line([-.35, -.3, .35], [-.02, 1.6, .22], .08, LOG[2]), line([.35, -.3, .35], [.02, 1.6, .22], .08, LOG[0])];
    out.push(piece(new TorusGeometry(.14, .03, 5, 14), '#a08e66', [0, 1.6, .2], [1, 0, 0]), piece(new CylinderGeometry(.15, .16, .8, 9), '#3f452e', [0, .35, -.48], [.5, 0, 0]));
    mine(out, [0, 2.62, .76], [.5, 0, 0]);
    return join(out);
}

/** A log ramp that tipped boats over: a long trunk rising towards the land on a trestle. */
export function buildRamp() {
    const out: BufferGeometry[] = [line([0, .1, 2.6], [0, 2, -1.7], .15, LOG[1])];
    for (const s of [-1, 1]) out.push(line([s * .8, -.3, -1.7], [s * .06, 1.95, -1.6], .11, LOG[0]), line([s * .5, -.3, .3], [s * .04, 1.1, .3], .09, LOG[2]));
    out.push(line([-.62, .4, -1.68], [.62, .4, -1.68], .07, LOG[2]));
    for (let i = 0; i < 7; i++) { const t = .12 + i * .12; out.push(box('#4d3a2f', [.05, .16, .22], [0, .1 + t * 1.9 + .17, 2.6 - t * 4.3], [.42, 0, 0])); }
    mine(out, [0, 2.2, -1.6], [-.3, 0, 0]);
    return join(out);
}

/** What the tide pushes about: packs, lifebelts, helmets, rifles, ration boxes, an oar and a coil of line. */
export function buildFlotsam(seed: number) {
    const random = mulberry32(seed), out: BufferGeometry[] = [];
    const spot = (r = 2.4): [number, number] => [(random() - .5) * r * 2, (random() - .5) * r];
    for (let i = 0; i < 4; i++) { const [x, z] = spot(); out.push(piece(new SphereGeometry(.15, 14, 7, 0, 6.3, 0, 1.7), '#4e5235', [x, .02 + (i % 2) * .1, z], [i % 2 ? Math.PI + .3 : .2, i, 0], [1, .92, 1.12]), piece(new TorusGeometry(.152, .012, 5, 18), '#434730', [x, .02 + (i % 2) * .1, z], [Math.PI / 2 + .2, 0, 0])); }
    for (let i = 0; i < 3; i++) { const [x, z] = spot(); out.push(piece(slab([[-.2, 0], [.2, 0], [.2, .3], [.12, .4], [-.14, .4], [-.2, .3]], .24, .03), i % 2 ? '#6f6b48' : '#7c7550', [x, 0, z], [.2, i * 2, .3]), piece(new CapsuleGeometry(.07, .4, 3, 8), '#5d5c3f', [x, .42, z], [0, i * 2, Math.PI / 2])); }
    for (let i = 0; i < 3; i++) { const [x, z] = spot(); out.push(piece(new TorusGeometry(.24, .055, 7, 20), '#8a835f', [x, .06, z], [Math.PI / 2, 0, 0], [1.25, 1, 1])); }
    for (let i = 0; i < 3; i++) { const [x, z] = spot(3), a = random() * 6; out.push(piece(slab([[-.55, 0], [-.55, .13], [-.15, .1], [.1, .09], [.5, .06], [.5, .03], [0, 0]], .05, .01), '#6a4a2e', [x, .03, z], [0, a, Math.PI / 2 - 1.57]), line([x + Math.cos(a) * .2, .1, z - Math.sin(a) * .2], [x + Math.cos(a) * .62, .08, z - Math.sin(a) * .62], .012, '#2a2b28')); }
    for (let i = 0; i < 3; i++) { const [x, z] = spot(); out.push(box('#8d7a55', [.5, .28, .34], [x, .1, z], [.2, i, .15]), box('#5c5036', [.51, .04, .35], [x, .16, z], [.2, i, .15])); }
    { const [x, z] = spot(); out.push(line([x - 1, .04, z], [x + .8, .08, z + .4], .03, '#86704d')); }
    for (let i = 0; i < 9; i++) { const [x, z] = spot(3.4); out.push(piece(new SphereGeometry(.16 + random() * .2, 7, 4), i % 2 ? '#39422a' : '#4a4a30', [x, .01, z], [0, i, 0], [1.6, .13, .7])); }
    return join(out);
}

/** The long bank of rounded stones under the bluff, following the same curve as the painted ground. */
export function buildShingle(height: (x: number, z: number) => number) {
    const out: number[] = [], tint: number[] = [], index: number[] = [], c = new Color(), stone = [new Color('#8a8579'), new Color('#a59d8b'), new Color('#6d6a62'), new Color('#b8ab90')];
    const across = 12, along = 420;
    for (let i = 0; i <= along; i++) for (let k = 0; k <= across; k++) {
        const x = -150 + i * 300 / along, t = k / across, z = -13.5 + 4 * Math.sin(x * .08) + (t - .5) * 8.4;
        const swell = Math.sin(t * Math.PI) ** 1.3, knob = Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
        out.push(x + (knob - .5) * .4, height(x, z) - .06 + swell * (1.25 + .2 * Math.sin(x * .3)) + knob * .2 * swell, z);
        c.copy(stone[Math.floor(knob * 4) % 4]).multiplyScalar(.82 + knob * .3).toArray(tint, tint.length);
        if (i < along && k < across) { const a = i * (across + 1) + k, b = a + across + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(out), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3));
    g.setIndex(index); g.computeVertexNormals();
    const n = g.attributes.normal as Attribute; if (n.getY(20) < 0) { g.setIndex(index.map((_, i) => index[i - i % 3 + [0, 2, 1][i % 3]])); g.computeVertexNormals(); }
    return g;
}
