/* Ships in metres, facing +z, with the waterline at y = 0. Each is one painted mesh. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, Color, CylinderGeometry, PlaneGeometry, SphereGeometry, TorusGeometry } from 'three';
import { join, piece, pipe, slab } from '../battle/machines';

type Triple = [number, number, number];
const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => { const k = Math.min(Math.max(t, 0), 1); return k * k * (3 - 2 * k); };

interface Lines {
    long: number;
    beam: number;
    /** Deck height above the water from stern (0) to bow (1). */
    deck: (s: number) => number;
    /** How long the bow tapers, as a share of the length. */
    entry: number;
    stern: number;
    /** How far the sides lean out towards the deck at the bow. */
    flare: number;
    side: string;
    below: string;
    planks: string;
    band?: string;
}

/** A hull drawn through its stations, with a boot-topping line, bulwark lip and cambered deck. */
export function hull({ long, beam, deck, entry, stern, flare, side, below, planks, band = '#1c1f22' }: Lines) {
    const stations = 64, rows = [-2.4, -.9, .25, .75, 1, 2, 3];
    const half = (s: number, up: number) => {
        const bow = ease((1 - s) / entry), aft = mix(stern, 1, ease(s / .22));
        const narrow = Math.pow(bow, mix(1.25, .72, up * flare));
        return beam / 2 * narrow * aft * mix(.93, 1, up);
    };
    const at: number[] = [], tone: number[] = [], index: number[] = [], c = new Color();
    const wide = rows.length;
    for (const flank of [-1, 1]) for (let i = 0; i <= stations; i++) {
        const s = i / stations, high = deck(s), z = (s - .5) * long;
        rows.forEach((row, r) => {
            const y = r < 4 ? row : mix(.75, high, (r - 3) / (wide - 4)), up = Math.max(0, y / high);
            // the stem rakes forward above the water
            at.push(flank * half(s, up) * (r === 0 ? .55 : 1), y, z + ease((s - .9) / .1) * up * long * .022);
            c.set(r < 2 ? below : r < 4 ? band : side);
            tone.push(c.r, c.g, c.b);
        });
        if (i < stations) for (let r = 0; r < wide - 1; r++) {
            const a = (flank < 0 ? 0 : (stations + 1) * wide) + i * wide + r, b = a + wide;
            if (flank > 0) index.push(a, b, a + 1, b, b + 1, a + 1); else index.push(a, a + 1, b, b, a + 1, b + 1);
        }
    }
    const top = at.length / 3;
    c.set(planks);
    for (let i = 0; i <= stations; i++) {
        const s = i / stations, high = deck(s), z = (s - .5) * long + ease((s - .9) / .1) * long * .022;
        for (const flank of [-1, 0, 1]) { at.push(flank * half(s, 1) * .985, high - .12 + (flank ? 0 : .12), z); tone.push(c.r, c.g, c.b); }
        if (i < stations) for (const k of [0, 1]) { const a = top + i * 3 + k; index.push(a, a + 3, a + 1, a + 3, a + 4, a + 1); }
    }
    // transom
    const last = at.length / 3, z = -.5 * long;
    c.set(side);
    for (const [x, y] of [[-half(0, 0) * .55, -2.4], [half(0, 0) * .55, -2.4], [half(0, 1), deck(0)], [-half(0, 1), deck(0)]]) { at.push(x, y, z); tone.push(c.r, c.g, c.b); }
    index.push(last, last + 2, last + 1, last, last + 3, last + 2);
    const indexed = new BufferGeometry();
    indexed.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
    indexed.setAttribute('color', new BufferAttribute(new Float32Array(tone), 3));
    indexed.setIndex(index);
    indexed.computeVertexNormals();
    const g = indexed.toNonIndexed();
    indexed.dispose();
    return { shape: g, half };
}

const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

export function rails(out: BufferGeometry[], half: (s: number, up: number) => number, long: number, deck: (s: number) => number, colour: string, from = .02, to = .96) {
    const posts = Math.round(long * (to - from) / 3.4);
    for (const flank of [-1, 1]) for (let i = 0; i < posts; i++) {
        const s = mix(from, to, i / posts), n = mix(from, to, (i + 1) / posts);
        const a: Triple = [flank * half(s, 1) * .97, deck(s), (s - .5) * long], b: Triple = [flank * half(n, 1) * .97, deck(n), (n - .5) * long];
        out.push(box(colour, [.07, 1.05, .07], [a[0], a[1] + .5, a[2]]));
        const run = Math.hypot(b[0] - a[0], b[2] - a[2]);
        for (const h of [.55, 1.02]) out.push(box(colour, [.045, .045, run], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2], [-Math.atan2(b[1] - a[1], run), Math.atan2(b[0] - a[0], b[2] - a[2]), 0]));
    }
}

/** Windows along a wall that faces +z. */
export function ports(out: BufferGeometry[], count: number, wide: number, y: number, z: number, size = .7) {
    for (let i = 0; i < count; i++) out.push(box('#22333c', [wide / count * .72, size, .12], [(i - (count - 1) / 2) * wide / count, y, z]));
}

export function funnel(out: BufferGeometry[], at: Triple, tall: number, wide: number, colour: string, cap: string, lean = -.12) {
    const [x, y, z] = at;
    out.push(piece(new CylinderGeometry(wide * .92, wide, tall, 22), colour, [x, y + tall / 2, z + lean * tall / 2], [lean, 0, 0], [.72, 1, 1.25]));
    out.push(piece(new CylinderGeometry(wide * .97, wide * .95, tall * .16, 22), cap, [x, y + tall * .98, z + lean * tall], [lean, 0, 0], [.72, 1, 1.25]));
    out.push(piece(new TorusGeometry(wide * .93, .09, 6, 22), cap, [x, y + tall * .55, z + lean * tall * .55], [Math.PI / 2 + lean, 0, 0], [.72, 1.25, 1]));
    out.push(piece(pipe(.13, tall * 1.05, .13, 8), cap, [x, y + tall * .55, z + wide * 1.3 + lean * tall * .5], [lean, 0, 0]));
}

export function turret(out: BufferGeometry[], at: Triple, face: number, barrels: number, size: number, colour: string) {
    const [x, y, z] = at, dark = '#4b565a';
    out.push(piece(new CylinderGeometry(size * .92, size, .5, 22), dark, [x, y + .25, z]));
    out.push(piece(slab([[size * .95, .3], [size * .8, 1.5], [size * .2, 2.15], [-size * .85, 2.15], [-size, 1.7], [-size, .3]], size * 1.55, .12), colour, [x, y + .1, z], [0, face > 0 ? 0 : Math.PI, 0]));
    for (let i = 0; i < barrels; i++) out.push(piece(pipe(.1 * size / 2.4 + .05, size * 2.5, .16 * size / 2.4 + .05, 10), dark, [x + (i - (barrels - 1) / 2) * size * .5, y + 1.45, z + face * size * 1.9], [Math.PI / 2 - face * .06, 0, 0]));
}

function mast(out: BufferGeometry[], at: Triple, tall: number, colour: string) {
    const [x, y, z] = at;
    out.push(piece(pipe(.13, tall, .26, 10), colour, [x, y + tall / 2, z]));
    for (const side of [-1, 1]) out.push(piece(pipe(.08, tall * .72, .1, 8), colour, [x + side * tall * .09, y + tall * .34, z - tall * .1], [.27, 0, side * .24]));
    for (const [h, w] of [[.62, 6.4], [.8, 4.6]]) out.push(piece(pipe(.07, w, .07, 8), colour, [x, y + tall * h, z], ACROSS));
    out.push(box(colour, [2.6, .9, .12], [x, y + tall * .93, z + .3]), piece(pipe(.7, .16, .7, 14), colour, [x, y + tall * .7, z]));
}

/** A 115 metre fleet destroyer. */
export function buildDestroyer(colour = '#7e8b90') {
    const long = 115, deck = (s: number) => 3.6 + ease((s - .55) / .45) * 3.4, out: BufferGeometry[] = [];
    const light = `#${new Color(colour).offsetHSL(0, 0, .06).getHexString()}`, dark = '#4d585c';
    const body = hull({ long, beam: 12.4, deck, entry: .46, stern: .74, flare: .9, side: colour, below: '#5e2b26', planks: '#5a666b' });
    out.push(body.shape);
    rails(out, body.half, long, deck, light);
    out.push(box(colour, [7.6, 2.6, 46], [0, 5.1, -1]), box(light, [8.1, .22, 47], [0, 6.5, -1]));
    out.push(piece(slab([[19, 6.4], [18.4, 9.4], [8, 9.4], [8, 6.4]], 7.6, .2), colour), piece(slab([[17.2, 9.4], [16.6, 12.2], [9, 12.2], [9, 9.4]], 6.6, .2), light), box(dark, [8.8, .24, 9.4], [0, 9.5, 13.4]), box(dark, [7.6, .2, 8.4], [0, 12.3, 13]));
    ports(out, 7, 6, 10.9, 17.05);
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) out.push(box('#22333c', [.12, .7, 1], [side * 3.34, 10.9, 10 + i * 1.7]));
    out.push(piece(new CylinderGeometry(1.5, 1.7, 1.5, 18), light, [0, 13.1, 12.6]), box(colour, [4.4, 1.7, 2.1], [0, 14.6, 12.6]), piece(pipe(.32, 5, .32, 10), dark, [0, 14.9, 13.2], ACROSS));
    mast(out, [0, 9.4, 7], 19, dark);
    funnel(out, [0, 6.4, 1.5], 9, 1.75, colour, '#2c3235');
    funnel(out, [0, 6.4, -11.5], 8.6, 1.7, colour, '#2c3235');
    for (const [y, z, face] of [[6.05, 38, 1], [6.9, 28.5, 1], [6.5, -21, -1], [6.5, -31.5, -1], [3.6, -42.5, -1]] as const) turret(out, [0, y, z], face, 1, 2.35, colour);
    out.push(box(colour, [5, 2.5, 6], [0, 5.6, 28.5]), box(colour, [5.6, 2.8, 17], [0, 4.9, -27]));
    // torpedo tubes, light guns in tubs, boats, rafts and depth-charge racks
    for (const z of [-4.6, -17.4]) for (let i = 0; i < 5; i++) out.push(piece(pipe(.31, 7.2, .31, 10), dark, [(i - 2) * .68, 7.5, z], [Math.PI / 2, .5, 0]));
    for (const side of [-1, 1]) {
        for (const z of [21.5, 5.4, -8, -24]) {
            out.push(piece(new CylinderGeometry(1.35, 1.35, .95, 16, 1, true), light, [side * 4.3, 7.1, z]), piece(new CylinderGeometry(1.33, 1.33, .1, 16), dark, [side * 4.3, 6.68, z]));
            for (const x of [-.2, .2]) out.push(piece(pipe(.06, 2.4, .08, 7), dark, [side * 4.3 + x, 8.2, z], [Math.PI / 2 - .5, side * 1.1, 0]));
        }
        out.push(piece(new CapsuleGeometry(.95, 5.4, 5, 14), '#c5c9c4', [side * 4.7, 7.6, .3], AHEAD, [1, 1, .7]), box(dark, [.9, .5, 8.5], [side * 3.2, 4.1, -52]));
        for (let i = 0; i < 4; i++) out.push(piece(new CylinderGeometry(.3, .3, .85, 10), dark, [side * 3.2, 4.6, -55 + i * 1.9], ACROSS));
        for (let i = 0; i < 6; i++) out.push(piece(new CapsuleGeometry(.32, 1.6, 4, 8), '#a59c80', [side * 3.95, 5.7, -20 + i * 7.2], AHEAD));
        out.push(piece(new TorusGeometry(.55, .13, 8, 14), dark, [side * body.half(.93, .5) * .94, 4.6, 50.6], [0, side * 1.2, 0]));
    }
    out.push(piece(pipe(.07, 5, .1, 8), dark, [0, 9, 57.5]), piece(pipe(.07, 5.5, .1, 8), dark, [0, 6, -56.8], [-.3, 0, 0]));
    return join(out);
}

/** A 1950s dry-cargo steamer with its bridge amidships and derricks over the hatches. */
export function buildFreighter(cargo = true) {
    const long = 150, deck = (s: number) => 6.2 + ease((s - .8) / .1) * 2.6 + (1 - ease((s - .04) / .1)) * 2.4 + ease((s - .5) * 2) * .7, out: BufferGeometry[] = [];
    const white = '#dedbd0', mastTone = '#b89a62';
    const body = hull({ long, beam: 20, deck, entry: .3, stern: .66, flare: .7, side: '#26292c', below: '#7d2c25', planks: '#6d5a48', band: '#7d2c25' });
    out.push(body.shape);
    rails(out, body.half, long, deck, '#c9c6ba');
    const tier = (y: number, wide: number, far: number, near: number, high: number) => {
        out.push(box(white, [wide, high, near - far], [0, y + high / 2, (near + far) / 2]), box('#8b8577', [wide + 1.6, .2, near - far + 1.8], [0, y + high, (near + far) / 2]));
        ports(out, Math.round(wide / 1.7), wide * .94, y + high * .58, near + .04, .75);
        for (const side of [-1, 1]) for (let z = far + 1; z < near - .5; z += 2.1) out.push(box('#22333c', [.1, .72, .95], [side * (wide / 2 + .03), y + high * .58, z]));
    };
    tier(6.5, 16.5, -17, 4, 2.8); tier(9.3, 14.5, -16, 3, 2.8); tier(12.1, 12.5, -10, 2.2, 2.7); tier(14.8, 10.5, -5, 1.6, 2.6);
    out.push(box(white, [21, 1.1, .16], [0, 15.4, 1.9]), box('#8b8577', [21, .16, 3], [0, 14.9, .5]));
    funnel(out, [0, 14.8, -11.5], 8, 2.7, '#2b2d30', '#1b1c1e', -.08);
    out.push(piece(new CylinderGeometry(2.62, 2.66, 2.2, 22), '#a2302a', [0, 19.6, -11.9], [-.08, 0, 0], [.74, 1, 1.27]));
    for (const z of [50, 25, -34, -56]) {
        out.push(box('#75614c', [9.6, 1.5, 13], [0, 7.4, z]), box('#8f8260', [9.9, .3, 13.4], [0, 8.2, z]));
        for (let i = 0; i < 6; i++) out.push(box('#5a4b3a', [9.8, .14, .18], [0, 8.4, z - 5.5 + i * 2.2]));
    }
    for (const z of [37.5, -45]) {
        for (const side of [-1, 1]) {
            out.push(piece(pipe(.28, 17, .42, 12), mastTone, [side * 4.2, 15, z]));
            for (const way of [-1, 1]) out.push(piece(pipe(.13, 14, .2, 8), mastTone, [side * 3.2, 13.4, z + way * 5.6], [way * .95, 0, side * .1]), piece(pipe(.03, 12, .03, 5), '#3b3a37', [side * 3.7, 18.6, z + way * 4.6], [way * -.9, 0, 0]));
        }
        out.push(piece(pipe(.22, 9.4, .22, 10), mastTone, [0, 22.6, z], ACROSS), box('#9a8455', [10, 2.4, 3], [0, 7.6, z]));
    }
    // the crates that gave the game away: long boxes lashed to the deck
    if (cargo) for (const z of [50, 25]) for (const side of [-1, 1]) {
        out.push(box('#6d6a4b', [4.1, 3.1, 14.6], [side * 2.4, 10.1, z]));
        for (let i = 0; i < 5; i++) out.push(box('#4d4b35', [4.24, 3.22, .24], [side * 2.4, 10.1, z - 6 + i * 3]));
    }
    for (const side of [-1, 1]) for (const z of [-13, -5]) out.push(piece(new CapsuleGeometry(1.05, 5.2, 5, 14), '#e4e0d2', [side * 8.4, 13.6, z], AHEAD, [1, 1, .8]), piece(pipe(.09, 3.6, .09, 7), '#c9c6ba', [side * 7.9, 13.6, z + 3], [0, 0, side * -.3]));
    mast(out, [0, 17.4, -2], 11, '#d8d2be');
    return join(out);
}

/** A Foxtrot-class submarine on the surface. */
export function buildSubmarine() {
    const out: BufferGeometry[] = [], black = '#25282a', deck = '#33373a';
    out.push(piece(new CapsuleGeometry(3.4, 60, 10, 26), black, [0, -1.1, -2], AHEAD, [1, 1, .82]));
    out.push(piece(new CylinderGeometry(.5, 3.3, 24, 26), black, [0, -1.1, -40], [-Math.PI / 2, 0, 0], [1, 1, .8]));
    out.push(piece(slab([[41, 1.1], [44.5, 3.1], [30, 2.7], [-34, 2.1], [-44, .6], [-44, 0], [40, 0]], 3.5, .3), deck), piece(new SphereGeometry(1.35, 18, 12), '#3e4346', [0, 3.2, 38], [0, 0, 0], [.9, .8, 1.5]));
    out.push(piece(slab([[11.5, 2], [11, 6.6], [9.6, 8.1], [-1, 8.1], [-4.4, 6.6], [-5.4, 2]], 2.5, .55), black), box('#8fa3a8', [2.5, .55, .1], [0, 7.2, 11.05], [-.35, 0, 0]));
    for (const [z, tall, r] of [[7.6, 5.4, .16], [6.2, 4.4, .2], [4.1, 3.6, .3], [1.2, 4.8, .11], [-.8, 3, .34]] as const) out.push(piece(pipe(r * .8, tall, r, 10), '#565c5f', [0, 8 + tall / 2, z]));
    out.push(box('#565c5f', [2, .6, .5], [0, 12, 4.1]));
    for (const side of [-1, 1]) {
        out.push(box(black, [4.4, .24, 2.2], [side * 4, .6, 32], [0, side * -.12, 0]), box(black, [4, .24, 2.6], [side * 2.4, -1.1, -47]));
        for (let i = 0; i < 15; i++) out.push(box('#15181a', [.05, .34, 1.1], [side * 1.79, 1.5, -26 + i * 4.1]));
        for (let i = 0; i < 20; i++) out.push(piece(pipe(.03, 1.1, .03, 5), '#6d7376', [side * 1.55, 3, -30 + i * 3.4]));
        out.push(piece(pipe(.025, 65, .025, 5), '#6d7376', [side * 1.55, 3.5, 2.3], [Math.PI / 2 - .008, 0, 0]));
    }
    out.push(piece(slab([[-44, 0], [-46.5, 4.6], [-49.5, 4.6], [-50, 0]], .5, .1), black));
    return join(out);
}

/** A sail set on a yard, filled by a wind from astern. */
function sail(out: BufferGeometry[], [x, y, z]: Triple, wide: number, foot: number, tall: number, colour: string) {
    const cloth = new PlaneGeometry(1, 1, 12, 8), p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const u = p.getX(i), v = .5 - p.getY(i), width = mix(wide, foot, v), belly = (1 - 4 * u * u) * Math.sin(Math.min(1, v * 1.15) * Math.PI * .8);
        p.setXYZ(i, u * width, -v * tall + (1 - 4 * u * u) * v * v * tall * .1, belly * tall * .22);
    }
    cloth.computeVertexNormals();
    out.push(piece(cloth, colour, [x, y, z]), piece(pipe(.12, wide * 1.12, .12, 8), '#4a3626', [x, y + .06, z - .12], ACROSS));
    for (let i = 1; i < 7; i++) out.push(box('#b7a88a', [wide / 8.4, .05, .05], [x + (i - 3.5) * wide / 7, y - tall * .16, z + .3]));
}

/** A three-masted sixth-rate frigate of the 1770s, 44 metres from stem to stern. */
export function buildFrigate(band = '#b98a42') {
    const long = 44, deck = (s: number) => 5 + (s < .3 ? 2.3 * ease((.3 - s) / .03) : 0) + (s > .78 ? 1.3 * ease((s - .78) / .03) : 0) + ease(s - .5) * .8, out: BufferGeometry[] = [];
    const body = hull({ long, beam: 11.4, deck, entry: .22, stern: .62, flare: .1, side: '#33261d', below: '#8a7d62', planks: '#a98a5e', band: '#241c17' });
    out.push(body.shape);
    // the painted strake with its gun ports
    for (const flank of [-1, 1]) for (let i = 0; i < 26; i++) {
        const s = .07 + i * .031, n = s + .031, a = body.half(s, .62), b = body.half(n, .62), z = (s + .0155 - .5) * long;
        const turn = Math.atan2(flank * (b - a), .031 * long);
        out.push(box(band, [.12, 1.35, 1.42], [flank * ((a + b) / 2 + .02), 3.35, z], [0, turn, 0]));
        out.push(box('#1d1712', [.2, .16, 1.42], [flank * ((a + b) / 2 + .05), 4.2, z], [0, turn, 0]), box('#1d1712', [.2, .16, 1.42], [flank * ((a + b) / 2 + .05), 2.55, z], [0, turn, 0]));
        if (i % 2 && i < 25) out.push(box('#1a1512', [.18, .95, .95], [flank * ((a + b) / 2 + .03), 3.35, z], [0, turn, 0]), box('#7d2c22', [.1, .95, .95], [flank * ((a + b) / 2 + .42), 4.18, z], [0, turn, flank * 1.25]),
            piece(pipe(.15, 1.7, .22, 10), '#23252a', [flank * ((a + b) / 2 + .75), 3.3, z], ACROSS));
    }
    rails(out, body.half, long, deck, '#7a5a37', .02, .97);
    // stern gallery
    for (const y of [3.4, 5.4]) for (let i = 0; i < 6; i++) out.push(box('#d9b876', [.95, 1.25, .1], [(i - 2.5) * 1.08, y, -22.05]), box('#31424a', [.72, 1, .14], [(i - 2.5) * 1.08, y, -22.07]));
    out.push(box(band, [7, .3, .3], [0, 6.35, -22.1]), box(band, [7, .3, .3], [0, 4.4, -22.1]), piece(new SphereGeometry(.4, 12, 10), '#d8b25e', [0, 8.6, -22.2]));
    // bowsprit and its triangular jibs
    out.push(piece(pipe(.18, 17, .42, 12), '#6b4a2c', [0, 8.6, 27.5], [Math.PI / 2 - .42, 0, 0]));
    for (const [from, far, high] of [[25, 31, 21], [22, 27, 17]] as const) {
        const jib = new BufferGeometry(), foot = 6.4 + (from - 22) * .45;
        jib.setAttribute('position', new BufferAttribute(new Float32Array([0, foot, from - 5, .5, foot + 2, far, 0, high, 14.5]), 3));
        jib.computeVertexNormals();
        out.push(piece(jib, '#e4d8bd'));
    }
    const masts = [[-13.5, 24, .78], [0, 32, 1], [13, 29, .92]] as const;
    for (const [z, tall, size] of masts) {
        out.push(piece(pipe(.13, tall, .48 * size, 14), '#7a5634', [0, 4 + tall / 2, z]), piece(pipe(1.35 * size, .16, 1.2 * size, 16), '#4a3626', [0, 4 + tall * .42, z]));
        let head = 4 + tall * .94;
        for (const [wide, foot, high] of [[7.4, 10, .16], [10.4, 14.4, .26], [15, 15.6, .27]] as const) {
            const drop = tall * high;
            sail(out, [0, head, z + .55], wide * size, foot * size, drop, high < .2 ? '#eadfc6' : '#ddd0b2');
            head -= drop + .8;
        }
        // shrouds with ratlines, and the stay that runs forward
        const top = 4 + tall * .42;
        for (const side of [-1, 1]) {
            for (let k = 0; k < 6; k++) {
                const foot: Triple = [side * 5.2, 5.2, z - 2.8 + k * .8], reach = Math.hypot(foot[0], top - foot[1]);
                out.push(piece(pipe(.035, reach, .035, 5), '#2f2720', [foot[0] / 2, (top + foot[1]) / 2, z + (foot[2] - z) / 2], [(z - foot[2]) / reach, 0, side * Math.atan2(Math.abs(foot[0]), top - foot[1])]));
            }
            for (let r = 1; r < 13; r++) { const t = r / 13; out.push(box('#3a3026', [.04, .04, 4.2 * (1 - t) + .2], [side * 5.2 * (1 - t), mix(5.2, top, t), z - .8 * (1 - t)])); }
        }
        out.push(piece(pipe(.05, tall * .78, .05, 5), '#2f2720', [0, 4 + tall * .52, z + tall * .235], [-.65, 0, 0]));
    }
    return join(out);
}

/** A war galley of the straits, 34 metres long, with twenty oars a side and one lateen sail. */
export function buildGalley(cloth = '#e2d5b4') {
    const long = 34, deck = (s: number) => 1.7 + ease((.14 - s) / .14) * 1.5 + ease((s - .86) / .14) * .7, out: BufferGeometry[] = [];
    const body = hull({ long, beam: 5, deck, entry: .4, stern: .5, flare: .2, side: '#7a4a2c', below: '#4c3626', planks: '#b08d5e', band: '#a83a2c' });
    out.push(body.shape);
    // the outrigger the oars rest on, and the oars at one stroke
    for (const flank of [-1, 1]) {
        out.push(box('#5d3a24', [.22, .2, 21], [flank * 3, 1.95, -.5]));
        for (let i = 0; i < 20; i++) {
            const z = -10.4 + i * 1.04;
            out.push(piece(pipe(.045, 6.4, .06, 6), '#c7a673', [flank * 5, 1.15, z - .5], [.16, 0, flank * 1.24]), box('#c7a673', [1.3, .05, .24], [flank * 7.8, .2, z - 1], [0, flank * .16, flank * -.33]));
            if (i % 2) out.push(box('#6d4a2e', [1.5, .12, .3], [flank * 1.3, 1.95, z]));
        }
    }
    out.push(box('#8f6b43', [.8, .22, 23], [0, 2, -.5]));
    // the beak over the stem and the striped awning over the stern
    out.push(piece(pipe(.09, 6.2, .3, 8), '#5d3a24', [0, 2.7, 19.4], [Math.PI / 2 - .06, 0, 0]));
    for (let i = 0; i < 9; i++) out.push(piece(new CylinderGeometry(1.75, 1.75, .56, 14, 1, true, -Math.PI / 2, Math.PI), i % 2 ? '#e8dcc0' : '#a13a34', [0, 4, -15.7 + i * .56], [-Math.PI / 2, 0, 0], [1, 1, .8]));
    for (const flank of [-1, 1]) for (const z of [-15.6, -13.4, -11.3]) out.push(box('#6d4a2e', [.09, 1.9, .09], [flank * 1.68, 3.2, z]));
    // the mast leans forward and carries a long yard aslant
    out.push(piece(pipe(.13, 13, .24, 10), '#7a5634', [0, 8, 2.4], [.07, 0, 0]));
    const low: Triple = [.4, 3.6, 11.4], high: Triple = [.4, 18.6, -5.2], run = Math.hypot(high[1] - low[1], high[2] - low[2]);
    out.push(piece(pipe(.06, run, .14, 8), '#7a5634', [.4, (low[1] + high[1]) / 2, (low[2] + high[2]) / 2], [-Math.atan2(low[2] - high[2], high[1] - low[1]), 0, 0]));
    const at: number[] = [], index: number[] = [], n = 14, foot: Triple = [1, 3.4, -8.6];
    for (let i = 0; i <= n; i++) for (let k = 0; k <= n; k++) {
        const u = i / n, v = k / n, belly = Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * 2.1;
        // from the yard down to the sheet at the stern
        const y = mix(low[1], high[1], u), z = mix(low[2], high[2], u);
        at.push(mix(.5, foot[0], v) + belly, mix(y, foot[1], v), mix(z, foot[2], v));
        if (i < n && k < n) { const a = i * (n + 1) + k; index.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    }
    for (const face of [0, 1]) {
        const g = new BufferGeometry();
        g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
        g.setIndex(face ? [...index].reverse() : index);
        g.computeVertexNormals();
        out.push(piece(g, cloth));
    }
    const flag = new PlaneGeometry(3.4, 1.1, 10, 1), p = flag.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.2) * .22);
    flag.computeVertexNormals();
    out.push(piece(flag, '#3f7a58', [0, 14.4, 1.2], [0, Math.PI / 2, 0]), piece(flag.clone().rotateY(Math.PI), '#3f7a58', [0, 14.4, 1.2], [0, Math.PI / 2, 0]));
    return join(out);
}

/** The island of a wartime carrier: bridge, smokestack, tripod, radar and light guns. Forward is +z. */
export function buildIsland() {
    const out: BufferGeometry[] = [], grey = '#66747c', light = '#7f8d93', dark = '#39444a';
    const deckhouse = (y: number, high: number, wide: number, far: number, near: number, tone: string) => {
        out.push(piece(slab([[far, 0], [far, high], [near - .5, high], [near, high - .6], [near, 0]], wide, .16), tone, [0, y, 0]));
        out.push(box(dark, [wide + 1.5, .16, near - far + 1.4], [0, y + high + .06, (near + far) / 2]));
        for (const side of [-1, 1]) {
            for (let z = far + .4; z < near + .5; z += 1.5) out.push(box(light, [.06, 1, .06], [side * (wide / 2 + .7), y + high + .6, z]));
            for (const h of [.6, 1.1]) out.push(box(light, [.05, .05, near - far + 1.2], [side * (wide / 2 + .7), y + high + h, (near + far) / 2]));
        }
    };
    deckhouse(0, 4.6, 4.6, -10, 10, grey); deckhouse(4.6, 2.7, 4.2, -9, 8.6, light); deckhouse(7.3, 2.6, 3.8, .4, 7.8, light); deckhouse(9.9, 2.2, 3.2, 1.4, 6.6, grey);
    ports(out, 6, 3.6, 8.9, 7.84); ports(out, 5, 3, 11.2, 6.64, .6);
    for (const side of [-1, 1]) {
        for (let i = 0; i < 6; i++) out.push(box('#22333c', [.08, .66, .9], [side * 1.94, 8.9, 1.2 + i * 1.15]));
        for (const [y, z] of [[1.4, -8], [1.4, -2.6], [1.4, 4.4], [5.4, -6.8], [5.4, 5]]) out.push(box(dark, [.14, 2, 1], [side * (y < 2 ? 2.32 : 2.12), y, z]), piece(new TorusGeometry(.2, .05, 6, 12), light, [side * (y < 2 ? 2.36 : 2.16), y + .4, z + 1.8], [0, Math.PI / 2, 0]));
        for (const [y, z] of [[7.5, -7.4], [7.5, -10.2], [4.8, 10.4]]) {
            out.push(piece(new CylinderGeometry(1.15, 1.05, 1, 16, 1, true), light, [side * 2.2, y + .5, z]), piece(new CylinderGeometry(1.1, 1.05, .14, 16), dark, [side * 2.2, y, z]));
            for (const x of [-.16, .16]) out.push(piece(pipe(.05, 2.2, .08, 7), dark, [side * 2.2 + x + side * .5, y + 1.3, z], [0, 0, side * -.9]));
        }
        out.push(piece(new CapsuleGeometry(.42, 1.5, 4, 10), '#a59c80', [side * 2.55, 3.2, -5], AHEAD), piece(new CapsuleGeometry(.42, 1.5, 4, 10), '#a59c80', [side * 2.55, 3.2, 1], AHEAD));
    }
    funnel(out, [0, 7.3, -4.4], 7.4, 2.1, grey, '#23292c', -.1);
    for (const z of [-2.2, -6.6]) out.push(piece(new TorusGeometry(1.5, .07, 6, 18), dark, [0, 14.8, z], AHEAD));
    // tripod, fire-control tub, yards and the bedspring radar
    out.push(piece(pipe(.18, 12, .34, 12), dark, [0, 17.8, 3.6]));
    for (const side of [-1, 1]) out.push(piece(pipe(.1, 9.4, .16, 8), dark, [side * 1.15, 16, 2], [.28, 0, side * .22]));
    out.push(piece(new CylinderGeometry(1.5, 1.2, 1.2, 18), light, [0, 17.4, 3.6]), piece(new CylinderGeometry(1.7, 1.7, .12, 18), dark, [0, 18.1, 3.6]));
    for (const [y, w] of [[19.6, 8], [21.4, 5.6]]) out.push(piece(pipe(.06, w, .06, 7), dark, [0, y, 3.6], ACROSS));
    for (let i = 0; i < 7; i++) out.push(box('#8e9a9c', [.07, 2.5, .07], [(i - 3) * .72, 24.2, 3.9]));
    for (let i = 0; i < 5; i++) out.push(box('#8e9a9c', [4.5, .07, .07], [0, 23.1 + i * .55, 3.9]));
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) out.push(box(['#c8402f', '#e6c14a', '#e9e4d2', '#33609a'][i], [.9, .62, .04], [side * (1.4 + i * .62), 19 - i * 1.5, 3.4]));
    for (const side of [-1, 1]) out.push(piece(pipe(.05, 6, .08, 7), dark, [side * 1.7, 13.4, -9], [-.12, 0, side * .1]));
    return join(out);
}

/** The steel door in the bow, hinged at its lower edge. */
export function buildLandingRamp() {
    const ramp: BufferGeometry[] = [box('#6d7a78', [2.9, 2.5, .12], [0, 1.25, 0])];
    for (let i = 0; i < 6; i++) ramp.push(box('#55615f', [2.8, .09, .1], [0, .3 + i * .4, -.1]));
    for (const x of [-1.36, 0, 1.36]) ramp.push(box('#55615f', [.12, 2.5, .1], [x, 1.25, .1]));
    return join(ramp);
}
/** A Higgins boat, 11 metres of plywood behind a steel ramp. The deck inside is .75 above the water. */
export function buildLandingCraft(open: boolean | 'no ramp' = false) {
    const out: BufferGeometry[] = [], side = '#5d6a66', inner = '#4a5654', steel = '#6d7a78', high = 2.15;
    for (const flank of [-1, 1]) {
        // sides flare out and sweep up a little towards the ramp
        const g = new BoxGeometry(.13, 2.9, 9.6, 1, 6, 16), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const s = p.getZ(i) / 9.6 + .5, up = p.getY(i) / 2.9 + .5;
            p.setXYZ(i, p.getX(i) + flank * (1.28 + .34 * ease(up * 1.6) - ease((s - .82) / .3) * .12), (up * (2.9 + ease((s - .55) / .45) * .4) - .75) + (1 - up) * ease((s - .7) / .4) * 1.1, p.getZ(i));
        }
        g.computeVertexNormals();
        out.push(piece(g, side), box(steel, [.26, .12, 9.6], [flank * 1.64, high + .02, 0], [-.028, 0, 0]), box('#3a4442', [.16, .14, 9.2], [flank * 1.7, 1.1, -.1]));
        for (let i = 0; i < 7; i++) out.push(box(inner, [.1, 1.5, .1], [flank * 1.5, 1.35, -1.6 + i * .95]));
        for (const y of [1.2, 1.75]) out.push(box(inner, [.07, .1, 6], [flank * 1.47, y, 1.4]));
        out.push(piece(new CylinderGeometry(.62, .56, .5, 18, 1, true), steel, [flank * .82, high + .3, -4.1]), piece(pipe(.035, 1.5, .06, 7), '#23282a', [flank * .95, high + .85, -4.6], [-1.3, 0, flank * .2]));
        out.push(piece(new TorusGeometry(.32, .09, 8, 16), '#c9b98d', [flank * 1.78, 1.55, -3.2], [0, Math.PI / 2, 0]));
        for (let i = 0; i < 3; i++) out.push(box('#e7e4d4', [.03, .42, .24], [flank * 1.73, 1.62, 2.6 + i * .42], [0, 0, flank * -.12]));
    }
    out.push(box('#565046', [2.9, .1, 7.2], [0, .72, 1.1]), box(side, [3.16, 2.6, .13], [0, .7, -4.82]), box(inner, [2.9, 1.5, .12], [0, 1.4, -2.3]), box('#5a6663', [3.1, .12, 2.55], [0, high, -3.6]), box('#2b3231', [1, .1, 1], [0, high + .08, -3.4]));
    for (let i = 0; i < 9; i++) out.push(box('#6a6254', [2.8, .04, .1], [0, .79, -2 + i * .78]));
    // coxswain's stand, wheel and engine box
    out.push(box(steel, [.95, 1.15, .1], [-.9, high + .55, -2.3]), piece(new TorusGeometry(.27, .035, 6, 16), '#23282a', [-.9, high + .75, -2.52], [.4, 0, 0]), piece(pipe(.03, 2.3, .04, 6), '#23282a', [1.1, high + 1.1, -4.6]));
    if (open !== 'no ramp') out.push(buildLandingRamp().rotateX(open ? 1.86 : -.12).translate(0, open ? .7 : .55, 4.86));
    return join(out);
}
