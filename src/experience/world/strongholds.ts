/* The fortresses of Timur's story: a castle on the straits, a mud-brick citadel of the steppe and the Ming pass at the
   end of the Great Wall. In scene units, fronts to +z, the gate in the middle of the front. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry, ExtrudeGeometry, LatheGeometry, Path, PlaneGeometry, Shape, SphereGeometry, Vector2, type BufferGeometry } from 'three';
import { join, type Triple } from '../battle/machines';
import { mason } from './mason';
import type { Courses } from './masonry';
import { mulberry32 } from './parts';

export const CASTLE_STONE: Courses = { mortar: '#a3967e', course: .52, long: 1.75, flemish: true, vary: .3, joint: .05 };
export const MUD_BRICK: Courses = { mortar: '#a98a66', course: .24, long: 2.6, flemish: true, vary: .32, joint: .07 };
export const WALL_BRICK: Courses = { mortar: '#a79c8b', course: .3, long: 2.7, flemish: true, vary: .34, joint: .06 };

type Mason = ReturnType<typeof mason>;
type Spot = [number, number];

/** An opening with a pointed head, `spring` up to where the arch begins. */
export function pointed(x: number, wide: number, spring: number, from = .01) {
    const w = wide / 2, top = spring + wide * .62, hole = new Path();
    hole.moveTo(x - w, from); hole.lineTo(x - w, spring);
    hole.bezierCurveTo(x - w, spring + w * .62, x - w * .5, top - w * .28, x, top);
    hole.bezierCurveTo(x + w * .5, top - w * .28, x + w, spring + w * .62, x + w, spring);
    hole.lineTo(x + w, from); hole.closePath();
    return hole;
}

export function pierce(wide: number, high: number, deep: number, holes: Path[]) {
    const wall = new Shape([[-wide / 2, 0], [wide / 2, 0], [wide / 2, high], [-wide / 2, high]].map(([x, y]) => new Vector2(x, y)));
    wall.holes.push(...holes);
    return new ExtrudeGeometry(wall, { depth: deep, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -deep / 2);
}

/** The moulded band that follows a pointed opening. */
export function hood(x: number, wide: number, spring: number, band: number, deep: number) {
    const ring = pointed(x, wide + band * 2, spring, .02), shape = new Shape(ring.getPoints(12));
    shape.holes.push(pointed(x, wide, spring, .03));
    return new ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false, curveSegments: 12 });
}

/** A straight wall between two points with a walk on top, teeth on the outside and slits below. */
function curtain(m: Mason, from: Spot, to: Spot, { foot, high, thick, stone, trim, band, slits = true }: { foot: number; high: number; thick: number; stone: string; trim: string; band?: string; slits?: boolean }) {
    const dx = to[0] - from[0], dz = to[1] - from[1], long = Math.hypot(dx, dz), turn = -Math.atan2(dz, dx);
    const mid: Spot = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], c = Math.cos(turn), s = Math.sin(turn);
    const spot = (u: number, y: number, v: number): Triple => [mid[0] + c * u + s * v, y, mid[1] - s * u + c * v];
    m.wall([long, high, thick], spot(0, foot + high / 2, 0), stone, [0, turn, 0]);
    m.wall([long, 1.3, thick + .7], spot(0, foot + .65, 0), stone, [0, turn, 0]);
    if (band) for (let y = 2.4; y < high - .8; y += 2.6) for (const k of [0, .3]) m.box([long, .2, thick + .06], spot(0, foot + y + k, 0), band, [0, turn, 0]);
    m.box([long, .24, thick + .5], spot(0, foot + high - .12, 0), trim, [0, turn, 0]);
    for (let i = 0, n = Math.round(long / .85); i < n; i++) m.box([.3, .34, .3], spot(-long / 2 + (i + .5) * long / n, foot + high - .4, thick / 2 + .14), trim, [0, turn, 0]);
    m.wall([long, .75, .5], spot(0, foot + high + .37, thick / 2), stone, [0, turn, 0]);
    m.wall([long, .6, .35], spot(0, foot + high + .3, -thick / 2), stone, [0, turn, 0]);
    for (let i = 0, n = Math.max(2, Math.round(long / 1.75)); i < n; i++) {
        const u = -long / 2 + (i + .5) * long / n;
        m.wall([1.02, 1, .5], spot(u, foot + high + 1.24, thick / 2), stone, [0, turn, 0]);
        m.box([1.14, .13, .62], spot(u, foot + high + 1.8, thick / 2), trim, [0, turn, 0]);
        if (slits && i % 2) {
            m.box([.52, 1.72, .1], spot(u, foot + high * .6, thick / 2 + .02), trim, [0, turn, 0]);
            m.box([.17, 1.4, .14], spot(u, foot + high * .6, thick / 2 + .03), '#241f1d', [0, turn, 0]);
        }
    }
}

/** A round tower with a corbelled platform; `cap` gives it a pointed lead roof. */
function tower(m: Mason, [x, z]: Spot, { foot, high, radius, stone, trim, band, cap, facing = 0 }: { foot: number; high: number; radius: number; stone: string; trim: string; band?: string; cap?: string; facing?: number }) {
    const ring = (r: number, h: number, y: number, colour: string, brick = false, end = r) => {
        const g = new CylinderGeometry(end, r, h, 36);
        if (brick) m.walls(g, colour, [x, y, z]); else m.add(g, colour, [x, y, z]);
    };
    ring(radius * 1.16, 2.2, foot + 1.1, stone, true, radius * 1.02);
    ring(radius, high, foot + high / 2, stone, true, radius * .97);
    if (band) for (let y = 3.2; y < high - 1.6; y += 2.6) for (const k of [0, .3]) ring(radius + .04 - y / high * radius * .03, .2, foot + y + k, band);
    ring(radius * 1.02, .22, foot + high - 1.05, trim);
    const wide = radius + .46;
    for (let i = 0, n = Math.round(wide * 6.3 / .82); i < n; i++) {
        const a = i / n * Math.PI * 2;
        m.box([.3, .62, .56], [x + Math.sin(a) * (radius + .16), foot + high - .5, z + Math.cos(a) * (radius + .16)], trim, [0, a, 0]);
        m.box([.3, .3, .8], [x + Math.sin(a) * (radius + .18), foot + high - .22, z + Math.cos(a) * (radius + .18)], trim, [0, a, 0]);
    }
    ring(wide, .3, foot + high + .06, trim);
    ring(wide, .7, foot + high + .55, stone, true);
    const teeth = Math.round(wide * 6.3 / 1.75);
    for (let i = 0; i < teeth; i++) {
        const a = (i + .5) / teeth * Math.PI * 2, at = (r: number, y: number): Triple => [x + Math.sin(a) * r, foot + high + y, z + Math.cos(a) * r];
        m.wall([1, 1, .5], at(wide - .22, 1.38), stone, [0, a, 0]);
        m.box([1.12, .13, .62], at(wide - .22, 1.93), trim, [0, a, 0]);
    }
    for (const [a, level] of [[0, .72], [.95, .5], [-.95, .5], [0, .3]] as const) {
        const t = a + facing, r = radius * (1.0 - level * .03), at = (out: number): Triple => [x + Math.sin(t) * (r + out), foot + high * level, z + Math.cos(t) * (r + out)];
        m.box([.66, 1.9, .16], at(-.02), trim, [0, t, 0]);
        m.box([.2, 1.5, .2], at(.0), '#241f1d', [0, t, 0]);
        m.box([.52, .2, .2], at(.0), '#241f1d', [0, t, 0]);
    }
    if (cap) {
        ring(radius * .86, 1.9, foot + high + 1.4, stone, true);
        m.add(new LatheGeometry([[radius * 1.12, 0], [radius * 1.1, .16], [radius * .72, radius * .82], [radius * .34, radius * 1.75], [.1, radius * 2.5], [0, radius * 2.55]].map(([r, h]) => new Vector2(r, h)), 24), cap, [x, foot + high + 2.3, z]);
        m.add(new SphereGeometry(.2, 12, 9), '#b8954a', [x, foot + high + 2.4 + radius * 2.55, z]);
    }
}

/** A heap of fallen blocks. */
function rubble(m: Mason, [x, z]: Spot, y: number, spread: [number, number], high: number, count: number, colours: string[], seed: number) {
    const rand = mulberry32(seed);
    for (let i = 0; i < count; i++) {
        const a = rand() * Math.PI * 2, r = Math.sqrt(rand()), s = .3 + rand() ** 2 * 1.1;
        const at: Triple = [x + Math.cos(a) * r * spread[0], y + (1 - r) * high * (.5 + rand() * .5), z + Math.sin(a) * r * spread[1]];
        const g = i % 3 ? new BoxGeometry(s * 1.4, s * .8, s) : new DodecahedronGeometry(s * .72, 0);
        m.add(g, colours[i % colours.length], at, [rand() * 3, rand() * 3, rand() * 3]);
    }
    for (let i = 0; i < count * 2; i++) {
        const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 1.15, s = .12 + rand() * .3;
        m.add(new BoxGeometry(s * 1.5, s, s), colours[i % colours.length], [x + Math.cos(a) * r * spread[0], y + Math.max(0, 1 - r) * high * .8, z + Math.sin(a) * r * spread[1]], [rand() * 3, rand() * 3, rand() * 3]);
    }
}

/** Bare rock under a castle, flat on top, with ledges that catch the sun. */
export function buildCrag() {
    const top = TOP, inner = 28, outer = 36, g = new CylinderGeometry(inner, outer, top, 220, 26, true), p = g.attributes.position, rand = mulberry32(7);
    const waves = Array.from({ length: 22 }, () => [3 + Math.floor(rand() * 54), rand() * 6.28, (rand() - .5) * 9]);
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), t = .5 - y / top;
        let push = 0;
        for (const [k, phase, twist] of waves) push += (1 - 2 * Math.abs(Math.sin(a * k / 2 + phase + t * twist))) / k ** .8;
        // beds of rock, each standing out a little further than the one above
        const bed = t * 5 + push * .5, step = (Math.floor(bed) + smooth(bed - Math.floor(bed))) / 5;
        const out = push * 1.5 * Math.min(1, t * 3) + (step - t) * (outer - inner) * 1.5, r = Math.hypot(x, z);
        p.setXYZ(i, x + x / r * out, y - (t > .96 ? 1 : 0), z + z / r * out);
    }
    g.computeVertexNormals();
    const cap = new CylinderGeometry(inner + .3, inner + .3, .3, 72).translate(0, top / 2 - .12, 0);
    return join([g, cap]).translate(0, top / 2, 0);
}

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

function dome(m: Mason, at: Triple, radius: number, colour: string, { ribs = 0, rise = 1, finial = '#c39a4a' } = {}) {
    const profile = [[1, 0], [1.03, .12], [1.02, .28], [.93, .52], [.76, .74], [.52, .9], [.26, .99], [.05, 1.05], [0, 1.06]];
    const g = new LatheGeometry(profile.map(([r, h]) => new Vector2(r * radius, h * radius * rise)), ribs ? ribs * 6 : 40);
    if (ribs) {
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .045 * Math.abs(Math.cos(a * ribs / 2));
            p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
        }
        g.computeVertexNormals();
    }
    m.add(g, colour, at);
    const top = at[1] + radius * 1.05 * rise;
    m.add(new CylinderGeometry(.05, .09, 1.5, 8), finial, [at[0], top + .7, at[2]]);
    for (const [r, h] of [[.24, .3], [.17, .75], [.11, 1.1]]) m.add(new SphereGeometry(r, 12, 9), finial, [at[0], top + h, at[2]]);
}

/** Leaves of a gate, studded and strapped. */
function leaves(m: Mason, wide: number, high: number, at: Triple, open = 0) {
    for (const k of [-1, 1]) {
        const w = wide / 2 - .05, turn = k * open, c = Math.cos(turn), s = Math.sin(turn), hinge = at[0] + k * wide / 2;
        const spot = (u: number, y: number, v: number): Triple => [hinge - k * (c * u) + s * v, at[1] + y, at[2] + (k * s * u) + c * v];
        for (let i = 0; i < 6; i++) m.box([w / 6 - .03, high, .22], spot((i + .5) * w / 6, high / 2, 0), i % 2 ? '#6b4a33' : '#74523a', [0, turn, 0]);
        for (const y of [.14, .38, .62, .86]) {
            m.box([w, .24, .3], spot(w / 2, high * y, 0), '#3b3433', [0, turn, 0]);
            for (let i = 0; i < 5; i++) m.add(new SphereGeometry(.09, 8, 6), '#54494a', spot((i + .5) * w / 5, high * y, .16));
        }
    }
}

/** Tiled star panels for the portals of the steppe. */
function tiles(m: Mason, wide: number, high: number, at: Triple, colours: [string, string, string]) {
    const nx = Math.max(1, Math.round(wide / .62)), ny = Math.max(1, Math.round(high / .62)), sx = wide / nx, sy = high / ny;
    m.box([wide, high, .1], at, colours[0]);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const x = at[0] - wide / 2 + (i + .5) * sx, y = at[1] - high / 2 + (j + .5) * sy;
        m.box([sx * .56, sy * .56, .07], [x, y, at[2] + .06], colours[(i + j) % 2 ? 1 : 2], [0, 0, Math.PI / 4]);
        m.box([sx * .5, sy * .5, .09], [x, y, at[2] + .06], colours[(i + j) % 2 ? 1 : 2]);
        m.box([sx * .2, sy * .2, .12], [x, y, at[2] + .07], '#e8dcc0', [0, 0, Math.PI / 4]);
    }
}

const TOP = 4.5;

/** The rock and the walls round it, shared by both castles. */
function ring(m: Mason, broken: boolean, style: { stone: string; trim: string; band?: string; cap?: string; rock: string }) {
    const { stone, trim, band, cap } = style;
    const shell = { foot: TOP - .4, thick: 2.6, stone, trim, band };
    curtain(m, [-20.4, 14], [-11, 17.6], { ...shell, high: 9.4 });
    if (broken) {
        // the battering brought this stretch down to a stump
        const jag = new Shape([[-5.4, 0], [5.4, 0], [5.4, 8.2], [4.3, 8], [3.7, 5.9], [2.5, 5.1], [1.7, 3.1], [.4, 2.2], [-.9, 2.5], [-1.6, 4], [-2.9, 4.6], [-3.4, 7], [-4.4, 7.6], [-4.7, 9.4], [-5.4, 9.4]].map(([x, y]) => new Vector2(x, y)));
        m.walls(new ExtrudeGeometry(jag, { depth: 2.6, bevelEnabled: false }).translate(0, 0, -1.3), stone, [15.7, TOP - .4, 15.8], [0, .366, 0]);
        rubble(m, [16.4, 20.2], TOP - .7, [5, 4.4], 2.9, 74, [stone, trim, style.rock], 31);
        rubble(m, [15.2, 12.2], TOP - .3, [4.2, 3], 1.7, 34, [stone, trim, style.rock], 32);
    } else curtain(m, [11, 17.6], [20.4, 14], { ...shell, high: 9.4 });
    curtain(m, [-24, -9.4], [-22.6, 10.6], { ...shell, high: 8.8 });
    curtain(m, [22.6, 10.6], [24, -9.4], { ...shell, high: 8.8 });
    curtain(m, [-11, -22.6], [-21.4, -14], { ...shell, high: 8.8, slits: false });
    curtain(m, [21.4, -14], [11, -22.6], { ...shell, high: 8.8, slits: false });
    curtain(m, [6.4, -24], [-6.4, -24], { ...shell, high: 8.8, slits: false });
    for (const k of [-1, 1]) {
        tower(m, [k * 8.9, 18.4], { foot: TOP - .4, high: 15.4, radius: 2.9, stone, trim, band, facing: k * .15 });
        tower(m, [k * 22.4, 12.8], { foot: TOP - 1, high: 12.4, radius: 2.7, stone, trim, band, facing: k * .7 });
        tower(m, [k * 23.4, -11.6], { foot: TOP - 1, high: 13, radius: 2.7, stone, trim, band, cap, facing: k * 1.5 });
        tower(m, [k * 8.6, -23.4], { foot: TOP - .6, high: 14.6, radius: 2.7, stone, trim, band, cap, facing: Math.PI });
    }
}

/** The road up to the gate. */
function ramp(m: Mason, colour: string, edge: string) {
    const side = new Shape([[0, 0], [17, 0], [17, .12], [0, TOP + .05]].map(([z, y]) => new Vector2(z, y)));
    m.walls(new ExtrudeGeometry(side, { depth: 8.4, bevelEnabled: false }).translate(0, 0, -4.2).rotateY(-Math.PI / 2), colour, [0, 0, 27]);
    m.box([8.4, .2, 8.4], [0, TOP - .02, 23.2], colour);
    const lean = Math.atan2(TOP, 17);
    for (const k of [-1, 1]) {
        m.box([.5, .8, Math.hypot(TOP, 17)], [k * 4.3, TOP / 2 + .35, 35.5], edge, [lean, 0, 0]);
        for (let i = 0; i < 4; i++) m.box([.8, 1.5, .8], [k * 4.3, TOP - i * TOP / 4 + .1, 27.4 + i * 4.25], edge);
    }
}

/** The castle on the straits: banded stone and brick, lead roofs, a small mosque and houses within. */
export function buildCastle(broken: boolean) {
    const m = mason(501), stone = '#b8ab93', trim = '#cdc2aa', band = '#9c5f4a', lead = '#6d7478', rock = '#9a8f7c';
    ring(m, broken, { stone, trim, band, cap: lead, rock });
    ramp(m, '#a99d88', stone);
    // the gate between its towers
    const front = 18.9;
    m.walls(pierce(12.6, 11.8, 3.4, [pointed(0, 5.6, 4.9)]), stone, [0, TOP - .1, front]);
    m.add(hood(0, 5.6, 4.9, .55, .4), trim, [0, TOP - .1, front + 1.68]);
    m.add(hood(0, 6.7, 4.9, .3, .26), band, [0, TOP - .1, front + 1.68]);
    m.box([5.6, .9, .14], [0, TOP + 9.6, front + 1.74], '#e2d8c2');
    for (let i = 0; i < 11; i++) m.box([.1, .5 - (i % 3) * .12, .06], [-2.3 + i * .46, TOP + 9.6 + (i % 2) * .06, front + 1.83], '#2f4a52', [0, 0, (i % 4 - 1.5) * .16]);
    m.box([12.8, .3, 4], [0, TOP + 11.8, front], trim);
    for (let i = 0; i < 6; i++) { m.wall([1.1, 1.7, .5], [-5 + i * 2, TOP + 12.7, front + 1.6], stone); m.box([1.24, .14, .66], [-5 + i * 2, TOP + 13.6, front + 1.6], trim); }
    if (broken) {
        m.box([2.5, .24, 6.2], [-.9, TOP + .55, front + 2.2], '#5b402e', [.1, .5, .14]);
        m.box([2.5, .24, 6.2], [1.6, TOP + .3, front + 5.4], '#4e392b', [-.05, -.35, .04]);
    } else leaves(m, 5.6, 7.3, [0, TOP, front - .9]);
    // the mosque with its slim minaret
    const y = TOP;
    m.wall([13, 8.6, 12], [0, y + 4.3, -6], stone);
    for (let h = 1.8; h < 8; h += 2) m.box([13.08, .22, 12.08], [0, y + h, -6], band);
    m.cornice(13, 12, y + 8.8, [0, -6], trim, false);
    m.wall([10, 2.2, 10], [0, y + 9.8, -6], stone);
    m.walls(new CylinderGeometry(4.9, 4.9, 2.2, 32), stone, [0, y + 11.8, -6]);
    for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        m.box([.82, 1.5, .12], [Math.sin(a) * 4.88, y + 11.8, -6 + Math.cos(a) * 4.88], trim, [0, a, 0]);
        m.box([.52, 1.2, .16], [Math.sin(a) * 4.89, y + 11.75, -6 + Math.cos(a) * 4.89], '#2b3236', [0, a, 0]);
    }
    m.add(new CylinderGeometry(5.16, 5.02, .26, 40), trim, [0, y + 12.98, -6]);
    dome(m, [0, y + 13.05, -6], 4.95, lead, { rise: .86 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) dome(m, [sx * 5.1, y + 8.8, -6 + sz * 4.6], 1.25, lead, { rise: .9 });
    const porch = m.face([0, y, 0]);
    for (const x of [-4.4, 0, 4.4]) porch.sash(x, 5.2, 1.5, 2.7, { cols: 3, rows: 4, frame: '#5b4632', trim, head: 'arch' });
    for (const x of [-6, -3, 0, 3, 6]) m.column([x, y, 3.2], 3.6, .26, trim);
    m.walls(pierce(13.4, 2.6, .6, [-4.5, -1.5, 1.5, 4.5].map(x => pointed(x, 2.3, .55, .001))), stone, [0, y + 3.6, 3.2]);
    m.box([13.8, .24, 3.9], [0, y + 6.3, 1.6], trim);
    for (const x of [-4.5, -1.5, 1.5, 4.5]) dome(m, [x, y + 6.4, 1.6], 1.35, lead, { rise: .7 });
    const mx = 8.2, mz = -1.4;
    m.wall([2.4, 7.4, 2.4], [mx, y + 3.7, mz], stone);
    m.add(new CylinderGeometry(.86, 1.5, 1.8, 16), trim, [mx, y + 8.2, mz]);
    m.walls(new CylinderGeometry(.8, .84, 13, 24), stone, [mx, y + 15.2, mz]);
    for (const h of [17.6, 21.4]) { for (const [r, d] of [[1.02, 0], [1.24, .26], [1.44, .5]]) m.add(new CylinderGeometry(r, r - .1, .26, 20), trim, [mx, y + h + d, mz]); m.add(new CylinderGeometry(1.44, 1.44, .7, 20, 1, true), trim, [mx, y + h + .95, mz]); }
    m.add(new ConeGeometry(1.02, 4.2, 20), lead, [mx, y + 23.8, mz]);
    m.add(new SphereGeometry(.16, 10, 8), '#c39a4a', [mx, y + 26.1, mz]);
    // houses against the walls
    const rand = mulberry32(77);
    for (const [hx, hz, w, d, h, turn] of [[-16, 2, 8, 6, 4.8, .2], [-17.6, -7, 7, 6, 5.6, -.1], [-11.6, -15.4, 9, 6, 6.2, .5], [15.8, 1, 7.4, 6, 5, -.3], [17.4, -7.6, 7, 6.4, 6, .1], [12.4, -15.6, 8, 6, 5.2, -.5]] as const) {
        const walls = ['#d9ccb2', '#cdb899', '#d5bda0'][Math.floor(rand() * 3)], c = Math.cos(turn), s = Math.sin(turn);
        m.box([w, h, d], [hx, y + h / 2, hz], walls, [0, turn, 0]);
        m.box([w + .5, h * .44, d + 1], [hx, y + h * .8, hz], walls, [0, turn, 0]);
        const f = m.face([hx + s * (d / 2 + .5), y, hz + c * (d / 2 + .5)], turn);
        for (let i = 0; i < 3; i++) f.sash((i - 1) * w * .29, h * .8, .8, 1.35, { cols: 2, rows: 3, frame: '#6a5038', trim: '#7b5f43' });
        const g = new ConeGeometry(1, 1.7, 4, 1).rotateY(Math.PI / 4).scale((w + 1.6) * .72, 1, (d + 2) * .72);
        m.add(g, '#a4614a', [hx, y + h * 1.02 + .85, hz], [0, turn, 0]);
    }
    return m.done();
}

/** The steppe citadel: sun-dried brick, a tall tiled portal and a ribbed turquoise dome. */
export function buildSteppeCitadel(broken: boolean) {
    const m = mason(502), stone = '#bb9468', trim = '#cda97c', rock = '#a07f5b', tile: [string, string, string] = ['#1f5c78', '#2f93a0', '#174058'];
    ring(m, broken, { stone, trim, rock });
    ramp(m, '#ad8c64', stone);
    const front = 19.4, y = TOP;
    m.walls(pierce(13.4, 17, 4, [pointed(0, 6.4, 8)]), stone, [0, y - .1, front]);
    for (const k of [-1, 1]) tiles(m, 1.9, 14.6, [k * 5.1, y + 8, front + 2.02], tile);
    tiles(m, 11.8, 2.1, [0, y + 15.2, front + 2.02], tile);
    m.add(hood(0, 6.4, 8, .5, .3), '#2f93a0', [0, y - .1, front + 1.98]);
    m.add(hood(0, 7.4, 8, .18, .24), '#e8dcc0', [0, y - .1, front + 1.98]);
    m.walls(pierce(7.6, 13, .5, [pointed(0, 4.2, 4.6)]), stone, [0, y, front - 1.3]);
    m.add(hood(0, 4.2, 4.6, .3, .2), '#2f93a0', [0, y, front - 1.06]);
    if (broken) m.box([2, .24, 5.2], [.8, y + .4, front + 2.6], '#5b402e', [.08, .6, .1]);
    else leaves(m, 4.2, 6.6, [0, y, front - 1.5]);
    // palace behind
    m.wall([19, 10.4, 14], [0, y + 5.2, -7], stone);
    m.cornice(19, 14, y + 10.6, [0, -7], trim, false);
    for (const x of [-7.4, -4.4, 4.4, 7.4]) for (const [h, tall] of [[0.6, 3], [5.4, 2.9]]) {
        m.add(hood(x, 2, tall * .62, .2, .16), '#2f93a0', [0, y + h, 0]);
        m.add(new ExtrudeGeometry(new Shape(pointed(x, 2, tall * .62).getPoints(12)), { depth: .06, bevelEnabled: false }), '#4a372a', [0, y + h, 0]);
        m.box([1.6, .08, .1], [x, y + h + 1.1, .08], trim);
    }
    m.walls(pierce(6, 13, 2, [pointed(0, 3.8, 6)]), stone, [0, y, .6]);
    tiles(m, 5.4, 1.5, [0, y + 11.9, 1.62], tile);
    m.add(hood(0, 3.8, 6, .3, .2), '#2f93a0', [0, y, 1.6]);
    m.walls(new CylinderGeometry(4.3, 4.6, 5.2, 36), stone, [0, y + 13, -8]);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; m.box([.7, 3.2, .1], [Math.sin(a) * 4.42, y + 13.4, -8 + Math.cos(a) * 4.42], i % 2 ? '#2f93a0' : '#1f5c78', [0, a, 0]); }
    m.add(new CylinderGeometry(4.7, 4.4, .5, 36), '#e0d2b4', [0, y + 15.7, -8]);
    dome(m, [0, y + 15.9, -8], 4.5, '#2f8f9d', { ribs: 26, rise: 1.12 });
    for (const [hx, hz, w, d, h] of [[-16, 1, 8, 7, 4.2], [-17, -9, 7, 7, 5.2], [16, 0, 8, 7, 4.8], [16.6, -9, 7.4, 7, 4], [-9, 7.4, 6, 4, 3.4]]) {
        m.wall([w, h, d], [hx, y + h / 2, hz], stone);
        m.wall([w + .1, .5, d + .1], [hx, y + h + .2, hz], stone);
        for (let i = 0; i < 6; i++) m.add(new CylinderGeometry(.1, .1, .8, 8), '#6b4d34', [hx - w / 2 + (i + .5) * w / 6, y + h - .5, hz + d / 2 + .3], [Math.PI / 2, 0, 0]);
        m.box([1.1, 2.1, .12], [hx - 1, y + 1.05, hz + d / 2 + .03], '#5a4130');
        m.box([.8, .8, .12], [hx + 1.6, y + 2.2, hz + d / 2 + .03], '#3c2e25');
    }
    return m.done();
}

/** A Chinese roof: tiled, hipped at the ends, the corners swept up. */
function sweptRoof(m: Mason, wide: number, deep: number, up: number, [x, y, z]: Triple, colour: string, beam: string) {
    const rows = Math.round(wide / .42), form = (u: number, v: number) => {
        const edge = Math.min(1, Math.abs(v)), tip = Math.abs(u), hip = Math.max(0, (tip - .62) / .38);
        return up * ((1 - edge) ** 1.5 * (1 - hip * .9) + tip ** 6 * edge * .3);
    };
    const g = new PlaneGeometry(wide, deep, rows * 4, 18).rotateX(-Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) / wide * 2, v = p.getZ(i) / deep * 2, k = .9 + Math.abs(v) * .1, round = Math.max(0, Math.sin((u + 1) / 2 * rows * Math.PI * 2));
        p.setXYZ(i, p.getX(i) * k, form(u, v) + round * .11, p.getZ(i));
    }
    g.computeVertexNormals();
    m.add(g, colour, [x, y, z]);
    const under = new PlaneGeometry(wide * .985, deep * .985, 24, 12).rotateX(Math.PI / 2), q = under.attributes.position;
    for (let i = 0; i < q.count; i++) q.setY(i, form(q.getX(i) / wide * 2, q.getZ(i) / deep * 2) - .3);
    under.computeVertexNormals();
    m.add(under, beam, [x, y, z]);
    for (const s of [-1, 1]) {
        for (let i = 0, n = Math.round(wide / .55); i <= n; i++) {
            const u = -1 + i / n * 2;
            m.box([.16, .16, 1.5], [x + u * wide * .495, y + form(u, .97) - .24, z + s * (deep / 2 - .72)], i % 2 ? '#8a3f2c' : '#74513a');
            m.add(new CylinderGeometry(.13, .13, .12, 9), '#7f948a', [x + u * wide * .497, y + form(u, 1) - .02, z + s * deep / 2], [Math.PI / 2, 0, 0]);
        }
        for (const t of [-1, 1]) {
            // ridges running down to the corners
            for (let i = 0; i < 9; i++) {
                const a = i / 9, b = (i + 1) / 9, at = (k: number): Triple => { const u = .62 + .38 * k, v = k; return [x + t * u * wide / 2 * (.9 + v * .1), y + form(u, v) + .16, z + s * v * deep / 2]; };
                const f = at(a), e = at(b), long = Math.hypot(e[0] - f[0], e[1] - f[1], e[2] - f[2]);
                m.box([.3, .34, long + .08], [(f[0] + e[0]) / 2, (f[1] + e[1]) / 2, (f[2] + e[2]) / 2], '#56655f', [-Math.atan2(e[1] - f[1], Math.hypot(e[0] - f[0], e[2] - f[2])) , Math.atan2(e[0] - f[0], e[2] - f[2]), 0]);
            }
        }
    }
    m.box([wide * .56, .55, .42], [x, y + up + .1, z], '#56655f');
    for (const t of [-1, 1]) m.add(new DodecahedronGeometry(.62, 0), '#56655f', [x + t * wide * .28, y + up + .5, z], [0, 0, t * .5], [.7, 1.3, .6]);
}

/** One of the three-storey gate towers of the pass, painted timber under stacked roofs. */
function gateTower(m: Mason, [x, z]: Spot, foot: number, wide: number, deep: number, floors = 3) {
    const red = '#8f3a2b', green = '#3f6b5d', roofs = '#5d7a78';
    let y = foot, w = wide, d = deep;
    m.box([w + 2.4, .5, d + 2.4], [x, y + .25, z], '#a69c8b');
    y += .5;
    for (let floor = 0; floor < floors; floor++) {
        const tall = floor ? 2.5 : 3.6;
        m.box([w - 1.6, tall, d - 1.6], [x, y + tall / 2, z], floor % 2 ? '#7d3527' : '#86422f');
        const cols = Math.max(4, Math.round(w / 2.1)), rows = Math.max(3, Math.round(d / 2.1));
        for (const s of [-1, 1]) {
            for (let i = 0; i <= cols; i++) m.add(new CylinderGeometry(.2, .22, tall, 14), red, [x - w / 2 + i * w / cols, y + tall / 2, z + s * d / 2]);
            for (let i = 1; i < rows; i++) m.add(new CylinderGeometry(.2, .22, tall, 14), red, [x + s * w / 2, y + tall / 2, z - d / 2 + i * d / rows]);
            m.box([w + .4, .34, .26], [x, y + tall - .3, z + s * d / 2], green);
            m.box([.26, .34, d + .4], [x + s * w / 2, y + tall - .3, z], green);
            m.box([w + .2, .14, .1], [x, y + tall - .72, z + s * d / 2], '#2f5b86');
            if (floor) for (const h of [.35, .8]) { m.box([w, .1, .12], [x, y + h, z + s * d / 2], '#a34c36'); m.box([.12, .1, d], [x + s * w / 2, y + h, z], '#a34c36'); }
            // lattice screens between the posts
            for (let i = 0; i < cols; i++) {
                const px = x - w / 2 + (i + .5) * w / cols, wideOpen = w / cols - .7;
                m.box([wideOpen, tall * .62, .08], [px, y + tall * .42, z + s * (d / 2 - .78)], '#d8c49a');
                for (let k = 0; k < 5; k++) m.box([.06, tall * .62, .12], [px - wideOpen / 2 + (k + .5) * wideOpen / 5, y + tall * .42, z + s * (d / 2 - .77)], '#6d3626');
                for (let k = 0; k < 4; k++) m.box([wideOpen, .06, .12], [px, y + tall * (.16 + k * .17), z + s * (d / 2 - .77)], '#6d3626');
            }
            // brackets under the eaves
            for (let i = 0, n = cols * 2; i <= n; i++) for (const [out, h] of [[.18, -.02], [.42, .2]]) m.box([.34, .2, .5 + out], [x - w / 2 + i * w / n, y + tall + h, z + s * (d / 2 + out)], i % 2 ? green : '#2f5b86');
        }
        y += tall + .3;
        const last = floor === floors - 1;
        sweptRoof(m, w + 4.2, d + 4, last ? 3 : 1.5, [x, y, z], roofs, '#6f4431');
        y += last ? 0 : .95; w *= .82; d *= .8;
    }
}

/** A battered wall of tamped earth faced in brick, following ground that steps up. */
function longWall(m: Mason, from: Spot, to: Spot, foot: number, high: number, stone: string, trim: string) {
    const dx = to[0] - from[0], dz = to[1] - from[1], long = Math.hypot(dx, dz), turn = -Math.atan2(dz, dx);
    const mid: Spot = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], c = Math.cos(turn), s = Math.sin(turn);
    const spot = (u: number, y: number, v: number): Triple => [mid[0] + c * u + s * v, y, mid[1] - s * u + c * v];
    const body = new BoxGeometry(long, foot + high, 7), p = body.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setZ(i, p.getZ(i) * .76);
    body.computeVertexNormals();
    m.walls(body, stone, spot(0, (foot + high) / 2, 0), [0, turn, 0]);
    const top = foot + high;
    m.box([long, .2, 6], spot(0, top + .02, 0), trim, [0, turn, 0]);
    m.box([long, .16, 5.7], spot(0, top - .9, 0), trim, [0, turn, 0]);
    for (const k of [-1, 1]) {
        m.wall([long, .8, .46], spot(0, top + .5, k * 2.6), stone, [0, turn, 0]);
        for (let i = 0, n = Math.max(2, Math.round(long / 2)); i < n; i++) {
            const u = -long / 2 + (i + .5) * long / n;
            m.wall([1.25, .95, .46], spot(u, top + 1.35, k * 2.6), stone, [0, turn, 0]);
            m.box([1.36, .12, .58], spot(u, top + 1.88, k * 2.6), trim, [0, turn, 0]);
            m.box([.34, .3, .5], spot(u, top + 1.25, k * 2.62), '#2a2523', [0, turn, 0]);
        }
    }
    for (let i = 0, n = Math.round(long / 7); i < n; i++) m.box([.34, .24, 1], spot(-long / 2 + (i + .5) * long / n, top - .35, 2.9), trim, [0, turn, 0]);
}

/** A square beacon tower on the wall with arched windows. */
function beacon(m: Mason, [x, z]: Spot, foot: number, high: number, turn: number, stone: string, trim: string, roofed: boolean) {
    const c = Math.cos(turn), s = Math.sin(turn), top = foot + high;
    const spot = (u: number, y: number, v: number): Triple => [x + c * u + s * v, y, z - s * u + c * v];
    const body = new BoxGeometry(9.4, top, 9.4), p = body.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * .87); p.setZ(i, p.getZ(i) * .87); }
    body.computeVertexNormals();
    m.walls(body, stone, spot(0, top / 2, 0), [0, turn, 0]);
    m.box([8.9, .28, 8.9], spot(0, top, 0), trim, [0, turn, 0]);
    m.box([8.7, .2, 8.7], spot(0, top - 5, 0), trim, [0, turn, 0]);
    for (const side of [0, 1, 2, 3]) {
        const a = turn + side * Math.PI / 2, f = m.face([x + Math.sin(a) * 4.2, top - 3.2, z + Math.cos(a) * 4.2], a);
        for (const u of [-2.4, 0, 2.4]) {
            const hole = new Shape(); hole.moveTo(-.55, -.8); hole.lineTo(-.55, .45); hole.absarc(0, .45, .55, Math.PI, 0, true); hole.lineTo(.55, -.8); hole.closePath();
            const edge = new Shape(); edge.moveTo(-.82, -1); edge.lineTo(-.82, .45); edge.absarc(0, .45, .82, Math.PI, 0, true); edge.lineTo(.82, -1); edge.closePath();
            f.put(new ExtrudeGeometry(edge, { depth: .2, bevelEnabled: false }), trim, u, 0, -.1);
            f.put(new ExtrudeGeometry(hole, { depth: .2, bevelEnabled: false }), '#26211f', u, 0, -.06);
        }
        for (let i = 0; i < 5; i++) { const at = f.spot(-3.4 + i * 1.7, 4.15, -.05); m.wall([1.05, 1.2, .46], at, stone, [0, a, 0]); m.box([1.18, .12, .58], [at[0], at[1] + .65, at[2]], trim, [0, a, 0]); }
        const rail = f.spot(0, 3.5, -.05); m.wall([8.5, .5, .46], rail, stone, [0, a, 0]);
    }
    if (roofed) {
        for (const u of [-2, 2]) for (const v of [-2, 2]) m.add(new CylinderGeometry(.2, .2, 2.7, 12), '#8f3a2b', spot(u, top + 1.4, v));
        m.box([3.6, 2.2, 3.6], spot(0, top + 1.2, 0), '#a08a72', [0, turn, 0]);
        sweptRoof(m, 6.6, 6.4, 1.9, spot(0, top + 2.8, 0), '#5d7a78', '#6f4431');
    }
}

/** The pass at the desert end of the Wall. `open` after the breach: broken leaves and fallen brick. */
export function buildWallPass(open: boolean) {
    const m = mason(503), stone = '#a4937d', trim = '#b8a88f';
    // the gate block with a tunnel through it
    m.walls(pierce(26, 13, 12, [rounded(0, 6.4, 4.4)]), stone, [0, 0, -58]);
    const f = m.face([0, 0, -52]);
    f.put(archBand(6.4, 4.4, .6, .3), trim, 0, 0, 0);
    f.put(archBand(7.6, 4.4, .35, .2), '#857664', 0, 0, 0);
    m.box([7.9, 2.1, .24], [0, 10.6, -51.9], '#8a6a34');
    m.box([26.6, .3, 12.6], [0, 13, -58], trim);
    for (const k of [-1, 1]) {
        for (let i = 0; i < 13; i++) { const x = -12 + i * 2; m.wall([1.25, 1.7, .5], [x, 14, -58 + k * 5.9], stone); m.box([1.37, .13, .62], [x, 14.9, -58 + k * 5.9], trim); }
        for (let i = 0; i < 6; i++) { const z = -63 + i * 2; m.wall([.5, 1.7, 1.25], [k * 12.7, 14, z], stone); m.box([.62, .13, 1.37], [k * 12.7, 14.9, z], trim); }
        // buttresses either side of the gate
        m.wall([3.2, 11.6, 2], [k * 9.4, 5.8, -51.4], stone);
        m.box([3.5, .24, 2.3], [k * 9.4, 11.6, -51.4], trim);
    }
    gateTower(m, [0, -58], 13.1, 15, 7);
    if (open) {
        m.box([3, .3, 6.4], [-2.2, .6, -48.4], '#5b3a2c', [.12, .4, .1]);
        m.box([3, .3, 6.2], [2.4, .4, -46], '#4e3428', [-.04, -.5, .05]);
        rubble(m, [-8.6, -47.6], 0, [5.2, 3.6], 2.6, 60, [stone, trim, '#7e705f'], 21);
        rubble(m, [8.8, -48.4], 0, [4, 3], 1.9, 40, [stone, trim, '#7e705f'], 22);
    } else leaves(m, 6.4, 7.6, [0, 0, -53.2]);
    m.wall([6.4, .16, 46], [0, .04, -40], '#9b8b76');
    // the wall climbs away on both sides, a tower at every bend
    for (const k of [-1, 1]) {
        const path: [number, number, number, number][] = [[13, -58, 0, 10.4], [32, -61, 0, 10.6], [51, -66.5, 1.4, 10.4], [70, -71, 3.2, 10.4], [90, -79, 5, 10.2], [111, -84, 7.2, 10], [134, -95, 9.6, 10], [160, -101, 12.4, 9.6]];
        for (let i = 0; i + 1 < path.length; i++) {
            const [x0, z0, y0, h0] = path[i], [x1, z1, y1] = path[i + 1], steps = Math.abs(y1 - y0) > .1 ? 3 : 1;
            for (let j = 0; j < steps; j++) {
                const a = j / steps, b = (j + 1) / steps, at = (t: number): Spot => [k * (x0 + (x1 - x0) * t), z0 + (z1 - z0) * t], from = at(a), to = at(b);
                longWall(m, k > 0 ? from : to, k > 0 ? to : from, y0 + (y1 - y0) * a, h0, stone, trim);
            }
            if (i > 0) {
                const [px, pz] = path[i - 1], turn = -Math.atan2((z1 - pz) * k, x1 - px);
                if (i === 1) { beacon(m, [k * x0, z0], y0, 14.4, turn, stone, trim, true); } else beacon(m, [k * x0, z0], y0, 13.6 + i % 2, turn, stone, trim, i % 2 === 1);
            }
        }
    }
    // roofs of the garrison town behind
    for (const [x, z, w] of [[-24, -84, 12], [-7, -92, 14], [12, -86, 12], [28, -94, 13], [-36, -98, 12]]) {
        m.wall([w, 5, 7], [x, 2.5, z], stone);
        sweptRoof(m, w + 2.4, 9.6, 3, [x, 5.1, z], '#5d6b69', '#6f4431');
    }
    return m.done();
}

function rounded(x: number, wide: number, spring: number) {
    const hole = new Path();
    hole.moveTo(x - wide / 2, .01); hole.lineTo(x - wide / 2, spring); hole.absarc(x, spring, wide / 2, Math.PI, 0, true); hole.lineTo(x + wide / 2, .01); hole.closePath();
    return hole;
}

function archBand(wide: number, spring: number, band: number, deep: number): BufferGeometry {
    const outer = new Shape(rounded(0, wide + band * 2, spring).getPoints(16));
    outer.holes.push(rounded(0, wide, spring));
    return new ExtrudeGeometry(outer, { depth: deep, bevelEnabled: false, curveSegments: 16 });
}
