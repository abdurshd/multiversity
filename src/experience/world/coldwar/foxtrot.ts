/* The inside of a Foxtrot submarine, in metres. The bow is at -z. What hangs on a wall is built facing +z with its back at the origin. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { box, hose } from '../helix/fit';
import { canvasTexture } from '../textures';

const STEEL = '#8c938f', DARK = '#262b2b', PAINT = '#b9b9a2', GREY = '#7c8782', BRASS = '#b08d4a', RED = '#a8291d', BLUE = '#2f5f86', AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];

/** The hull seen from inside: its middle lies this high, and this far from the walls. */
export const HULL = { r: 2.72, y: .52 };
/** Bow, the bulkhead of the torpedo room, the bulkhead of the crew space, and the closed door to the engines. */
export const FRAMES = { bow: -15.6, fore: -6, aft: 5, stern: 13.6 };

export const buildRib = () => join([piece(new TorusGeometry(HULL.r - .04, .055, 6, 48), '#a5a690', [0, HULL.y, 0], [0, 0, 0], [1, 1, .8])]);

/** A handwheel on its short stem, facing +z. */
function wheel(r: number, colour: string, at: Triple, turn: Triple = [0, 0, 0]) {
    return [
        piece(new TorusGeometry(r, r * .13, 7, 24).translate(0, 0, .1), colour, at, turn), piece(pipe(r * .16, .12, r * .22, 8).rotateX(Math.PI / 2).translate(0, 0, .05), STEEL, at, turn),
        ...[0, 1, 2].map(i => piece(box(r * 2, r * .16, r * .12).rotateZ(i * Math.PI / 3).translate(0, 0, .1), colour, at, turn)),
    ];
}

/** Pipes and cables that run the length of the boat, with their flanges, clamps and valves. */
export function buildPipes() {
    const out: BufferGeometry[] = [], long = FRAMES.stern - FRAMES.bow, mid = (FRAMES.stern + FRAMES.bow) / 2;
    // angle from straight up, distance inside the hull, radius, colour
    const runs: [number, number, number, string][] = [
        [-.9, .15, .062, BLUE], [-.77, .13, .042, PAINT], [-.68, .2, .085, GREY], [-.52, .12, .034, BRASS], [-.44, .14, .05, '#4f7256'], [-.31, .16, .075, PAINT], [-.16, .11, .03, RED],
        [.1, .11, .032, BLUE], [.21, .17, .09, GREY], [.36, .12, .04, '#c2a13c'], [.47, .15, .055, PAINT], [.6, .13, .034, BRASS], [.72, .19, .08, '#4f7256'], [.86, .14, .05, PAINT], [.98, .12, .035, RED],
        [-1.06, .12, .04, '#c2a13c'], [1.1, .15, .06, GREY],
    ];
    runs.forEach(([a, inside, r, colour], k) => {
        const d = HULL.r - inside, x = Math.sin(a) * d, y = HULL.y + Math.cos(a) * d;
        out.push(piece(new CylinderGeometry(r, r, long, 9), colour, [x, y, mid], AHEAD));
        for (let i = 0; i < 9; i++) {
            const z = FRAMES.bow + 1.2 + i * 3.3 + k * .47 % 1.6;
            if (z > FRAMES.stern - .3) continue;
            if (r > .045) out.push(piece(new CylinderGeometry(r * 1.6, r * 1.6, .05, 10), STEEL, [x, y, z], AHEAD));
            else out.push(piece(new BoxGeometry(r * 3, r * 3, .04), DARK, [x, y, z], [0, 0, -a]));
        }
        if (k % 4 === 1) for (let i = 0; i < 4; i++) out.push(...wheel(.1, k % 8 === 1 ? RED : BLUE, [x * .96, y - r - .02, -13.4 + i * 7 + k * .5], [Math.PI / 2, 0, 0]));
    });
    // bundles of cable, a little slack between their hangers
    for (const [a, n] of [[-1.24, 5], [1.24, 5], [0, 4]] as const) for (let i = 0; i < n; i++) {
        const b = a + (i - n / 2) * .028, d = HULL.r - .1, x = Math.sin(b) * d, y = HULL.y + Math.cos(b) * d, points: Triple[] = [];
        for (let k = 0; k <= 26; k++) points.push([x + (k % 2 ? -.012 : 0) * Math.sign(a), y - (k % 2 ? .022 : 0), FRAMES.bow + .1 + k * (long - .2) / 26]);
        out.push(hose(points, .013, ['#1c1f20', '#33302b', '#5a2a22'][i % 3], 5, 104));
    }
    return join(out);
}

/** The steel plate between two rooms, with an opening for a man. `wide` and `tall` are half the width and the height of the opening. */
export function buildBulkhead() {
    const out: BufferGeometry[] = [], wide = .74, tall = 2.14, r = HULL.r;
    // strips of plate, cut to the round of the hull
    for (let i = 0; i < 22; i++) {
        const x = -r + (i + .5) * r * 2 / 22, w = r * 2 / 22 + .004, top = HULL.y + Math.sqrt(Math.max(.01, r * r - x * x)), base = Math.abs(x) < wide ? tall : -.1;
        out.push(piece(new BoxGeometry(w, top - base, .07), PAINT, [x, (top + base) / 2, 0]));
    }
    for (const s of [-1, 1]) for (const x of [1.18, 1.72, 2.2]) out.push(piece(new BoxGeometry(.05, 2.4, .2), '#a5a690', [s * x, 1.1, 0]));
    return join(out);
}
/** The frame round the opening and the heavy door folded back against the plate. */
export function buildHatchway() {
    const out: BufferGeometry[] = [], wide = .74, tall = 2.14, c = '#8f9384';
    for (const s of [-1, 1]) out.push(piece(box(.12, tall, .3, .03), c, [s * (wide + .02), tall / 2, 0]));
    out.push(piece(box(wide * 2 + .2, .13, .3, .03), c, [0, tall, 0]), piece(box(wide * 2, .1, .26, .03), '#4b504c', [0, .03, 0]), piece(box(wide * 1.5, .012, .27), BRASS, [0, .085, 0]));
    // the door
    out.push(piece(box(.09, 1.86, 1.2, .04), '#a3a48f', [1.02, 1.08, .72], [0, .16, 0]), piece(box(.05, 1.6, .96, .03), '#8d8f7d', [.96, 1.08, .72], [0, .16, 0]));
    out.push(...wheel(.17, RED, [.93, 1.12, .74], [0, -Math.PI / 2 + .16, 0]));
    for (const y of [.4, 1.76]) out.push(piece(box(.09, .13, .22, .02), DARK, [.95, y, .16]));
    for (const y of [.5, 1.1, 1.7]) out.push(piece(box(.05, .07, .2, .02), STEEL, [-.92, y, .13]));
    return join(out);
}

/** Dials for a wall: `faces` are painted elsewhere, this is the metal round them. */
export const buildBezel = () => join([piece(new TorusGeometry(.96, .13, 8, 28), '#2a2f2f', [0, 0, .05]), piece(pipe(1, .1, 1, 28), '#1c2020', [0, 0, 0], AHEAD), piece(new TorusGeometry(.86, .05, 6, 28), BRASS, [0, 0, .1])]);
/** Four faces: 0 a pressure gauge, 1 the depth, 2 a thermometer in the red, 3 a compass. */
export const DIALS = () => canvasTexture('foxtrot-dials', 1024, (c, s) => {
    const h = s / 2;
    const face = (n: number, from: number, to: number, step: number, unit: string, value: number, danger: number, ink = '#1b1d1c', paper = '#ece4c9') => {
        const x = n % 2 * h + h / 2, y = Math.floor(n / 2) * h + h / 2, r = h * .47, at = (v: number) => .75 * Math.PI + (v - from) / (to - from) * 1.5 * Math.PI;
        c.fillStyle = paper; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
        c.lineWidth = 16; c.strokeStyle = '#b3301f'; c.beginPath(); c.arc(x, y, r * .8, at(danger), at(to)); c.stroke();
        c.strokeStyle = ink; c.fillStyle = ink; c.font = `bold ${r * .19}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (let v = from; v <= to; v += step / 5) { const a = at(v), big = Math.abs((v - from) / step - Math.round((v - from) / step)) < .02; c.lineWidth = big ? 5 : 2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9); c.lineTo(x + Math.cos(a) * r * (big ? .74 : .82), y + Math.sin(a) * r * (big ? .74 : .82)); c.stroke(); }
        for (let v = from; v <= to; v += step) c.fillText(String(v), x + Math.cos(at(v)) * r * .56, y + Math.sin(at(v)) * r * .56);
        c.font = `bold ${r * .2}px Arial, sans-serif`; c.fillText(unit, x, y + r * .6);
        c.save(); c.translate(x, y); c.rotate(at(value)); c.fillStyle = n === 2 ? '#a3200f' : '#14171a'; c.beginPath(); c.moveTo(-r * .2, -7); c.lineTo(r * .78, -2); c.lineTo(r * .78, 2); c.lineTo(-r * .2, 7); c.fill(); c.restore();
        c.fillStyle = '#2a2d2c'; c.beginPath(); c.arc(x, y, r * .09, 0, 7); c.fill();
    };
    c.fillStyle = '#14181a'; c.fillRect(0, 0, s, s);
    face(0, 0, 250, 50, 'кг/см²', 92, 200); face(1, 0, 300, 50, 'ГЛУБИНА · м', 178, 250); face(2, 0, 60, 10, '°C', 48, 40);
    const x = h * 1.5, y = h * 1.5, r = h * .47; c.fillStyle = '#12181a'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#f0d9a0'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36; c.lineWidth = i % 9 ? 2 : 5; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92); c.lineTo(x + Math.cos(a) * r * (i % 9 ? .84 : .74), y + Math.sin(a) * r * (i % 9 ? .84 : .74)); c.stroke(); }
    c.font = `bold ${r * .24}px Arial, sans-serif`; ['С', 'В', 'Ю', 'З'].forEach((w, i) => c.fillText(w, x + Math.sin(i * Math.PI / 2) * r * .56, y - Math.cos(i * Math.PI / 2) * r * .56));
    c.save(); c.translate(x, y); c.rotate(-.6); c.fillRect(-4, -r * .7, 8, r * 1.4); c.restore();
});

/** The wall of ballast valves: wheels in rows, each on its own pipe. Four metres wide, facing +z. */
export function buildValves() {
    const out: BufferGeometry[] = [piece(box(3.9, .5, .5, .03), GREY, [0, .25, .3]), piece(box(3.9, 1.72, .06), '#9ea08c', [0, 1.36, .12])];
    const tones = [RED, BLUE, RED, BRASS, BLUE, RED, BLUE, RED, BRASS, BLUE];
    for (let i = 0; i < 10; i++) {
        const x = -1.75 + i * .39;
        out.push(piece(pipe(.045, 2, .045, 9), i % 3 ? '#8f9a92' : '#6c7f8c', [x, 1.45, .24]));
        for (let r = 0; r < 3; r++) if ((i + r) % 4 !== 3) out.push(...wheel(r === 1 ? .15 : .115, tones[(i + r * 3) % 10], [x, .72 + r * .4, .3]), piece(box(.13, .13, .14, .02), STEEL, [x, .72 + r * .4, .27]));
        out.push(piece(box(.2, .06, .012), '#e6dfc6', [x, .53, .56]));
    }
    // the long levers that open the tanks all at once
    for (let i = 0; i < 6; i++) out.push(piece(pipe(.016, .5, .016, 7), STEEL, [-1.45 + i * .16, .72, .6], [.5, 0, 0]), piece(new SphereGeometry(.035, 9, 7), i < 3 ? RED : DARK, [-1.45 + i * .16, .94, .72]));
    return join(out);
}

/** Two seats' worth of helm: rudder and planes, a sloping desk under the great gauges. Facing +z. */
export function buildHelm() {
    const out: BufferGeometry[] = [piece(slab([[.02, 0], [.02, .9], [.3, .98], [.62, .82], [.62, .74], [.42, .66], [.42, 0]], 2.5, .015), GREY), piece(box(2.6, 1.3, .1), '#8f9384', [0, 1.62, .06])];
    for (const s of [-1, 1]) {
        out.push(piece(pipe(.05, .2, .07, 12), DARK, [s * .62, .92, .52], [.5, 0, 0]), piece(new TorusGeometry(.19, .02, 8, 26), '#3c2a1e', [s * .62, 1.02, .58], [.5, 0, 0]));
        for (let i = 0; i < 3; i++) out.push(piece(box(.34, .025, .025).rotateZ(i * Math.PI / 3), STEEL, [s * .62, 1.02, .58], [.5, 0, 0]));
        for (let i = 0; i < 5; i++) out.push(piece(pipe(.018, .02, .018, 8), [RED, '#4f9a5e', '#d6b04a', '#4f9a5e', '#d6d1bd'][i], [s * .28 + (i - 2) * .06, .94, .46], [.45, 0, 0]));
        out.push(piece(box(.32, .5, .3, .03), '#7a837d', [s * 1.02, .25, .52]));
    }
    // the telegraph to the motor room
    out.push(piece(pipe(.05, .95, .08, 10), BRASS, [1.5, .47, .5]), piece(pipe(.17, .12, .17, 24), BRASS, [1.5, 1.04, .5], AHEAD), piece(pipe(.145, .13, .145, 24), '#efe8cf', [1.5, 1.04, .5], AHEAD), piece(box(.025, .26, .03), DARK, [1.55, 1.14, .58], [0, 0, -.6]));
    return join(out);
}

export function buildPeriscope() {
    const out: BufferGeometry[] = [piece(pipe(.11, 2.3, .11, 20), '#a9b2b0', [0, 2.25, 0]), piece(pipe(.19, .5, .17, 20), '#3a4142', [0, 1.42, 0]), piece(pipe(.34, .06, .34, 26), DARK, [0, .03, 0]), piece(pipe(.23, .14, .23, 24), '#6d746f', [0, 3.02, 0])];
    out.push(piece(box(.2, .2, .16, .03), DARK, [0, 1.5, .2]), piece(pipe(.05, .1, .062, 14), '#101415', [0, 1.52, .31], AHEAD), piece(box(.3, .06, .04, .02), '#17191a', [0, 1.62, .31]));
    for (const s of [-1, 1]) out.push(piece(pipe(.02, .3, .02, 9), STEEL, [s * .32, 1.38, .04], ACROSS), piece(pipe(.03, .16, .03, 10), '#2a1c14', [s * .42, 1.38, .04], ACROSS), piece(pipe(.012, 1.9, .012, 6), STEEL, [s * .2, 2.4, -.1]));
    return join(out);
}

/** The ladder and the hatch to the tower. */
export function buildLadder() {
    const out: BufferGeometry[] = [];
    for (const s of [-1, 1]) out.push(piece(pipe(.022, 3.1, .022, 8), STEEL, [s * .2, 1.6, 0], [-.09, 0, 0]));
    for (let i = 0; i < 10; i++) out.push(piece(pipe(.015, .4, .015, 7), '#b9beb8', [0, .3 + i * .28, .115 - i * .0253], ACROSS));
    out.push(piece(new TorusGeometry(.4, .07, 8, 30), '#8f9384', [0, 3.02, -.12], AHEAD), piece(pipe(.36, .05, .36, 26), '#3b4140', [0, 3.06, -.12]), ...wheel(.17, BRASS, [0, 3, -.12], [Math.PI / 2, 0, 0]));
    return join(out);
}

/** The place where one man listens to the sea: a set in grey steel, a turning wheel, a lamp. Facing +z; he sits at z .95. */
export function buildListening() {
    const out: BufferGeometry[] = [piece(box(1.5, .05, .62), '#5a4634', [0, .74, .34]), piece(box(1.36, .86, .34, .02), '#68736e', [0, 1.22, .2]), piece(box(.05, .74, .56), GREY, [-.72, .37, .34]), piece(box(.05, .74, .56), GREY, [.72, .37, .34])];
    out.push(piece(new TorusGeometry(.2, .022, 8, 28), DARK, [-.32, 1.06, .47]), piece(pipe(.05, .14, .06, 12), STEEL, [-.32, 1.06, .42], AHEAD), piece(box(.03, .05, .03), BRASS, [-.32, 1.25, .5]));
    for (let i = 0; i < 6; i++) out.push(piece(pipe(.034, .04, .03, 12), DARK, [.1 + i % 3 * .19, .98 + Math.floor(i / 3) * .15, .4], AHEAD));
    for (let i = 0; i < 8; i++) out.push(piece(new BoxGeometry(.5, .012, .02), DARK, [.3, 1.48 + i * .018, .375]));
    // headphones' cable, a log, a pencil, a mug
    out.push(hose([[.5, .95, .4], [.62, .8, .56], [.5, .78, .8], [.2, 1, 1]], .008, DARK, 6, 20), piece(box(.24, .012, .32), '#ece5cc', [-.2, .772, .5], [0, .1, 0]), piece(pipe(.035, .08, .04, 14), '#d8d2bd', [.52, .8, .5]));
    return join(out);
}

/** The chart of the Sargasso Sea, a parallel ruler and a lamp on a bent neck. The table is `Table`. */
export const CHART = () => canvasTexture('foxtrot-chart', 512, (c, s) => {
    c.fillStyle = '#e9e2c6'; c.fillRect(0, 0, s, s); c.fillStyle = '#d2dfd4'; c.fillRect(18, 18, s - 36, s - 36);
    c.fillStyle = '#dccf9f'; c.strokeStyle = '#7a6a45'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(18, 18); c.lineTo(150, 18); c.lineTo(112, 92); c.lineTo(72, 130); c.lineTo(64, 210); c.lineTo(88, 268); c.lineTo(62, 276); c.lineTo(36, 214); c.lineTo(18, 206); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(52, 330); c.bezierCurveTo(110, 300, 190, 330, 252, 378); c.bezierCurveTo(200, 388, 170, 360, 118, 348); c.closePath(); c.fill(); c.stroke();
    for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(130 + i * 22, 236 + i * 14, 12, 5, .7, 0, 7); c.fill(); c.stroke(); }
    c.strokeStyle = 'rgba(70,100,110,.35)'; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * 64, 18); c.lineTo(i * 64, s - 18); c.moveTo(18, i * 64); c.lineTo(s - 18, i * 64); c.stroke(); }
    c.strokeStyle = '#b3301f'; c.lineWidth = 3; c.beginPath(); c.moveTo(488, 40); c.lineTo(420, 118); c.lineTo(366, 150); c.lineTo(330, 206); c.lineTo(292, 214); c.stroke();
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; c.fillStyle = '#25457a'; c.fillRect(292 + Math.cos(a) * 44 - 5, 214 + Math.sin(a) * 40 - 3, 11, 6); }
});

// ─── The torpedo room ──────────────────────────────────────────────────────

/** One tube with its round door, facing +z. */
export function buildTube() {
    const out: BufferGeometry[] = [piece(pipe(.42, .5, .42, 30), '#8f9384', [0, 0, .05], AHEAD), piece(new TorusGeometry(.4, .06, 9, 34), BRASS, [0, 0, .32]), piece(new SphereGeometry(.38, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#b3a983', [0, 0, .3], AHEAD, [1, .5, 1])];
    out.push(...wheel(.17, STEEL, [0, 0, .46]), piece(box(.16, .26, .16, .03), DARK, [.47, 0, .3]));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; out.push(piece(pipe(.03, .1, .03, 8), DARK, [Math.cos(a) * .41, Math.sin(a) * .41, .37], AHEAD)); }
    return join(out);
}
/** A torpedo of 53 centimetres lying along z, its nose at -z. `nose` paints the warhead. */
const torpedo = (body: string, nose: string, band?: string) => () => {
    const r = .265, long = 6.4, out: BufferGeometry[] = [
        piece(pipe(r, long - 1.7, r, 30), body, [0, 0, .25], AHEAD), piece(pipe(r, 1.15, r, 30), nose, [0, 0, -2.62], AHEAD), piece(new SphereGeometry(r, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2), nose, [0, 0, -3.19], [-Math.PI / 2, 0, 0], [1, .95, 1]),
        piece(pipe(r, 1, .07, 26), body, [0, 0, 3.1], AHEAD), piece(new CylinderGeometry(r + .006, r + .006, .05, 30), BRASS, [0, 0, -2.03], AHEAD), piece(new CylinderGeometry(r + .005, r + .005, .03, 30), DARK, [0, 0, 1.2], AHEAD),
        piece(pipe(.05, .1, .02, 12), BRASS, [0, 0, -3.46], AHEAD),
    ];
    for (let i = 0; i < 4; i++) out.push(piece(box(.012, .5, .5), body, [0, 0, 3.05], [0, 0, i * Math.PI / 4 + .2]));
    for (let i = 0; i < 2; i++) out.push(piece(pipe(.19, .03, .19, 4), BRASS, [0, 0, 3.5 + i * .14], [Math.PI / 2, i, 0]));
    if (band) out.push(piece(new CylinderGeometry(r + .007, r + .007, .16, 30), band, [0, 0, -1.7], AHEAD));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; out.push(piece(new SphereGeometry(.014, 6, 4), DARK, [Math.cos(a) * r, Math.sin(a) * r, -2.12])); }
    return join(out);
};
export const buildTorpedo = torpedo('#5d6c66', '#7d6a3c');
/** The one with the purple nose. */
export const buildSpecial = torpedo('#8d958f', '#7a2fa6', '#e7e0c6');

/** The rack of one side, for x 1.05 to 2.1: beams, chains and the rollers under the torpedoes. */
export function buildCradle() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) {
        const z = -2.7 + i * 1.8;
        out.push(piece(box(.09, 2.3, .12), '#6c746c', [1.98, 1.15, z]), piece(box(.09, 1.9, .12), '#6c746c', [1.02, .95, z]));
        for (const y of [.42, 1.18]) out.push(piece(box(1.05, .08, .14), '#7b8279', [1.5, y, z]), piece(pipe(.05, .34, .05, 10), STEEL, [1.5, y + .07, z], ACROSS));
        out.push(hose([[1.2, .74, z + .1], [1.5, 1.03, z + .1], [1.8, .74, z + .1]], .012, '#3b3f3e', 5, 14));
    }
    return join(out);
}

// ─── Where the crew lives ──────────────────────────────────────────────────

/** Two bunks one over the other, along z, their open side to +x. */
export function buildBunks() {
    const out: BufferGeometry[] = [];
    for (const z of [-.96, .96]) out.push(piece(pipe(.024, 2.1, .024, 8), STEEL, [.36, 1.05, z]), piece(pipe(.024, 2.1, .024, 8), STEEL, [-.36, 1.05, z]));
    for (const y of [.46, 1.36]) {
        out.push(piece(box(.78, .05, 1.94), GREY, [0, y, 0]), piece(box(.72, .11, 1.86, .05), '#8d8569', [0, y + .08, 0]), piece(box(.5, .1, .34, .05), '#d8d2be', [0, y + .17, -.72]), piece(box(.74, .05, .95, .02), '#4b5a63', [.01, y + .15, .42], [0, .04, 0]), piece(pipe(.014, 1.5, .014, 7), STEEL, [.38, y + .3, .1], AHEAD));
    }
    return join(out);
}

/** The drinking-water tank with its tap and its row of mugs, facing +z. */
export function buildWater() {
    const out: BufferGeometry[] = [piece(pipe(.3, .86, .3, 28), '#9aa7ab', [0, 1.5, .34]), piece(pipe(.31, .04, .31, 28), STEEL, [0, 1.9, .34]), piece(pipe(.31, .04, .31, 28), STEEL, [0, 1.12, .34]), piece(box(.7, .05, .6), GREY, [0, .82, .36]), piece(box(.05, .82, .05), GREY, [-.3, .41, .6]), piece(box(.05, .82, .05), GREY, [.3, .41, .6])];
    out.push(piece(pipe(.02, .16, .02, 9), BRASS, [0, 1.18, .7], AHEAD), piece(pipe(.018, .09, .014, 9), BRASS, [0, 1.13, .77]), piece(box(.09, .015, .02), RED, [0, 1.21, .72]), piece(pipe(.012, .5, .012, 8), '#cfe4e6', [.2, 1.5, .575]), piece(pipe(.013, .09, .013, 8), '#3f7d92', [.2, 1.29, .577]));
    for (const x of [-.22, .22]) out.push(piece(pipe(.034, .085, .038, 14), '#d8d2bd', [x, .89, .5]));
    return join(out);
}

/** The pipe that has sprung a leak, with its wheel. Facing +z. */
export function buildLeak() {
    return join([
        piece(pipe(.075, 2.5, .075, 14), '#4f7256', [0, 1.25, .2]), piece(new CylinderGeometry(.12, .12, .06, 16), STEEL, [0, 1.62, .2]), piece(new CylinderGeometry(.12, .12, .06, 16), STEEL, [0, 1.7, .2]), piece(box(.18, .24, .2, .03), STEEL, [0, 1.16, .24]),
        ...wheel(.19, RED, [0, 1.16, .34]), ...[0, 1, 2, 3, 4, 5].map(i => piece(pipe(.013, .2, .013, 6), DARK, [Math.cos(i * 1.047) * .1, 1.66, .2 + Math.sin(i * 1.047) * .1])),
    ]);
}

/** A caged lamp under the vault. */
export const buildCage = () => join([piece(pipe(.09, .05, .09, 14), DARK), ...[0, 1, 2, 3].map(i => piece(new TorusGeometry(.082, .007, 5, 14, Math.PI), '#4d5350', [0, -.02, 0], [Math.PI, i * Math.PI / 4, 0], [1, 1.35, 1])), piece(new TorusGeometry(.084, .007, 5, 18), '#4d5350', [0, -.06, 0], AHEAD)]);
export const buildBulb = () => join([piece(new SphereGeometry(.062, 14, 10), '#ffffff', [0, -.055, 0], [0, 0, 0], [1, 1.25, 1])]);

/** The closed end of the boat behind the crew space, painted. Seen from inside only. */
export const STERN = () => canvasTexture('foxtrot-stern', 512, (c, s) => {
    c.fillStyle = '#b9b9a2'; c.fillRect(0, 0, s, s); const g = c.createLinearGradient(0, 0, 0, s); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(.4, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = g; c.fillRect(0, 0, s, s);
    c.fillStyle = '#7d8172'; c.fillRect(186, 116, 140, 330); c.fillStyle = '#a3a48f'; c.fillRect(196, 126, 120, 310); c.strokeStyle = '#a8291d'; c.lineWidth = 9; c.beginPath(); c.arc(256, 270, 27, 0, 7); c.stroke();
    c.fillStyle = '#8c1f14'; c.fillRect(202, 76, 108, 28); c.fillStyle = '#f2ead2'; c.font = 'bold 20px Arial, sans-serif'; c.textAlign = 'center'; c.fillText('ОТСЕК  V', 256, 97);
});
/** Chequered deck plates, worn bright in the middle. */
export const PLATES = () => canvasTexture('foxtrot-deck', 512, (c, s) => {
    c.fillStyle = '#4a4e4b'; c.fillRect(0, 0, s, s);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.save(); c.translate(x * 32 + 16, y * 32 + 16); c.rotate((x + y) % 2 ? .785 : -.785); c.fillStyle = '#6d726d'; c.beginPath(); c.ellipse(0, 0, 14, 4.4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(210,214,204,.35)'; c.fillRect(-9, -2.4, 18, 1.6); c.restore(); }
    c.strokeStyle = '#1d2020'; c.lineWidth = 4; c.strokeRect(0, 0, s, s); c.fillStyle = '#23272a'; for (const x of [16, s - 16]) for (const y of [16, s - 16]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
});
