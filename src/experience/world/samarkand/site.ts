/* Collects the pieces of a Timurid building by finish, so that a whole quarter costs one draw call for each finish. */
import { BoxGeometry, BufferAttribute, Color, CylinderGeometry, Euler, ExtrudeGeometry, LatheGeometry, Matrix4, Quaternion, Shape, SphereGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Triple } from '../../battle/machines';
import { hood, pierce, pointed } from '../strongholds';

export const FINISHES = ['brick', 'banna', 'girih', 'vine', 'band', 'plain', 'glaze', 'cloth', 'carpet', 'glow'] as const;
export type Finish = typeof FINISHES[number];
export const HUE = {
    brick: '#cfb58c', pale: '#dcc8a2', worn: '#b89a72', mud: '#c4a57c', marble: '#e7e0d0', turquoise: '#1f97a3', lapis: '#1d3f7c',
    wood: '#5b3d29', oak: '#7a5538', dark: '#2c211c', brass: '#c09448', bone: '#e6dcc4', clay: '#a9643f',
};

const tint = new Color(), turned = new Quaternion(), bend = new Euler();

/** Lays a pattern on every face at its true size, whichever way the face looks. */
function lay(g: BufferGeometry, unit: number, tall = unit) {
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
        const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
        const flat = ny > .7;
        uv[i * 2] = (!flat && nx > nz ? p.getZ(i) : p.getX(i)) / unit;
        uv[i * 2 + 1] = (flat ? p.getZ(i) : p.getY(i)) / tall;
    }
    g.setAttribute('uv', new BufferAttribute(uv, 2));
}

export function site() {
    const parts = Object.fromEntries(FINISHES.map(f => [f, [] as BufferGeometry[]])) as Record<Finish, BufferGeometry[]>;

    /** Everything drawn from here on is measured from the middle of one front: x along it, y up, z towards the street. */
    const front = (origin: Triple, turn = 0) => {
        const base = new Matrix4().makeRotationY(turn).setPosition(...origin), local = new Matrix4();
        const put = (finish: Finish, shape: BufferGeometry, colour: string, at: Triple = [0, 0, 0], turnBy: Triple = [0, 0, 0], size: Triple = [1, 1, 1], unit?: number, tall?: number) => {
            const g = shape.index ? shape.toNonIndexed() : shape;
            if (g !== shape) shape.dispose();
            if (unit) lay(g, unit, tall);
            tint.set(colour);
            const paint = new Float32Array(g.attributes.position.count * 3);
            for (let i = 0; i < paint.length; i += 3) paint.set([tint.r, tint.g, tint.b], i);
            g.setAttribute('color', new BufferAttribute(paint, 3));
            g.applyMatrix4(local.compose(new Vector3(...at), turned.setFromEuler(bend.set(...turnBy)), new Vector3(...size)).premultiply(base));
            parts[finish].push(g);
        };
        const box = (finish: Finish, size: Triple, at: Triple, colour = '#ffffff', turnBy?: Triple, unit = 2, tall?: number) => put(finish, new BoxGeometry(...size), colour, at, turnBy, undefined, unit, tall);
        const drum = (finish: Finish, low: number, high: number, tall: number, at: Triple, colour = '#ffffff', sides = 24, round = 1, up = 1) => {
            const g = new CylinderGeometry(high, low, tall, sides), uv = g.attributes.uv;
            for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * round, uv.getY(i) * up);
            put(finish, g, colour, at);
        };
        const ball = (finish: Finish, size: Triple, at: Triple, colour: string, sides = 12) => put(finish, new SphereGeometry(1, sides, Math.ceil(sides * .7)), colour, at, undefined, size);
        const rod = (a: Triple, b: Triple, r: number, colour: string, finish: Finish = 'plain', sides = 7) => {
            const from = new Vector3(...a), to = new Vector3(...b), way = to.clone().sub(from), long = way.length();
            const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.normalize()));
            const mid = from.add(to).multiplyScalar(.5);
            put(finish, new CylinderGeometry(r, r, long, sides), colour, [mid.x, mid.y, mid.z], [e.x, e.y, e.z]);
        };
        /** A wall with a pointed opening in the middle. */
        const gate = (finish: Finish, wide: number, high: number, deep: number, open: number, spring: number, z: number, colour = '#ffffff', unit = 2, x = 0) =>
            put(finish, pierce(wide, high, deep, [pointed(0, open, spring)]), colour, [x, 0, z - deep / 2], undefined, undefined, unit);
        const rope = (open: number, spring: number, thick: number, z: number, colour: string, x = 0, y = 0) => put('glaze', hood(0, open, spring, thick, thick), colour, [x, y, z], undefined, undefined, 2);
        /** A niche that is only painted on the wall. */
        const blind = (finish: Finish, open: number, spring: number, x: number, y: number, z: number, colour = '#ffffff', unit = 2) =>
            put(finish, new ExtrudeGeometry(new Shape(pointed(0, open, spring).getPoints(12)), { depth: .06, bevelEnabled: false }), colour, [x, y, z], undefined, undefined, unit);
        return { put, box, drum, ball, rod, gate, rope, blind };
    };

    const done = () => FINISHES.filter(f => parts[f].length).map(finish => {
        const geometry = mergeGeometries(parts[finish]);
        parts[finish].forEach(g => g.dispose());
        return { finish, geometry };
    });
    return { front, done };
}

export type Site = ReturnType<typeof site>;
export type Front = ReturnType<Site['front']>;

/** A gadrooned dome on a tall lettered drum. `at` is the foot of the drum. */
export function ribbedDome(f: Front, [x, y, z]: Triple, r: number, { drum = .8, ribs = 32, rise = 1.12, plain = false } = {}) {
    const high = drum * r;
    if (high) {
        f.drum(plain ? 'brick' : 'banna', r * .93, r * .93, high, [x, y + high / 2, z], plain ? HUE.brick : '#ffffff', 48, Math.round(r * 1.6), high / 3.6);
        f.drum('band', r * .96, r * .96, high * .4, [x, y + high * .58, z], '#ffffff', 48, Math.max(6, Math.round(5.8 / .4 / drum)), 1);
        for (const u of [.32, .82, 1]) f.drum('glaze', r * .985, r * (u === 1 ? 1.03 : .985), high * .06, [x, y + high * u - high * .03, z], u === 1 ? HUE.bone : HUE.turquoise, 48);
    }
    const line = [[.96, 0], [1.03, .1], [1.055, .24], [1.03, .42], [.94, .62], [.77, .82], [.53, 1], [.28, 1.13], [.1, 1.23], [0, 1.3]];
    const shell = new LatheGeometry(line.map(([a, b]) => new Vector2(a * r, b * r * rise)), ribs * 6), p = shell.attributes.position, uv = shell.attributes.uv;
    for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .06 * Math.sqrt(Math.abs(Math.cos(a * ribs / 2))) - .03;
        p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
        uv.setXY(i, uv.getX(i) * ribs / 2, uv.getY(i) * 5);
    }
    shell.computeVertexNormals();
    f.put('glaze', shell, '#ffffff', [x, y + high, z]);
    const top = y + high + r * rise * 1.3;
    f.drum('plain', r * .02 + .05, .03, r * .26 + .5, [x, top + r * .1, z], HUE.brass, 8);
    for (const [s, h] of [[.055, 0], [.04, .1], [.026, .18]]) f.ball('plain', [r * s + .06, r * s + .06, r * s + .06], [x, top + h * r + .1, z], HUE.brass, 10);
}

/** A round tower wrapped in patterned brick, with a corbelled gallery and a lantern. `cut` leaves it unfinished. */
export function minaret(f: Front, [x, y, z]: Triple, r: number, high: number, cut = false) {
    f.drum('plain', r * 1.32, r * 1.24, r * 1.1, [x, y + r * .55, z], HUE.marble, 8);
    f.drum('band', r * 1.13, r * 1.1, r * .9, [x, y + r * 1.55, z], '#ffffff', 24, 4);
    const shaft = high - r * 2;
    f.drum('banna', r, r * .82, shaft, [x, y + r * 2 + shaft / 2, z], '#ffffff', 28, 2, shaft / (Math.PI * r));
    for (const u of [.02, .34, .66, .97]) {
        const q = r * (1 - .18 * u) + .05;
        f.drum('glaze', q, q, r * .16, [x, y + r * 2 + shaft * u, z], HUE.turquoise, 28);
        f.drum('plain', q * .99, q * 1.02, r * .1, [x, y + r * 2.14 + shaft * u, z], HUE.bone, 28);
    }
    if (cut) {
        for (let i = 0; i < 9; i++) { const a = i * .7; f.box('brick', [r * .5, .25 + (i * 7 % 4) * .22, r * .34], [x + Math.sin(a) * r * .66, y + high + .15, z + Math.cos(a) * r * .66], HUE.brick, [0, a, 0]); }
        return;
    }
    const top = y + high;
    for (let k = 0; k < 4; k++) {
        const q = r * (.86 + k * .13), n = 14 + k * 2;
        for (let i = 0; i < n; i++) { const a = (i + k % 2 * .5) / n * Math.PI * 2; f.ball('plain', [r * .15, r * .19, r * .13], [x + Math.sin(a) * q, top + k * r * .24, z + Math.cos(a) * q], k % 2 ? HUE.turquoise : HUE.bone, 6); }
        f.drum('brick', q - r * .05, q + r * .02, r * .25, [x, top + k * r * .24, z], HUE.pale, 24);
    }
    f.drum('brick', r * 1.36, r * 1.36, r * .16, [x, top + r * 1.02, z], HUE.pale, 28);
    f.drum('plain', r * .6, r * .6, r * 1.5, [x, top + r * 1.8, z], HUE.lapis, 16);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; f.drum('plain', r * .09, r * .08, r * 1.5, [x + Math.sin(a) * r * .95, top + r * 1.8, z + Math.cos(a) * r * .95], HUE.bone, 7); }
    f.drum('plain', r * 1.2, r * 1.2, r * .16, [x, top + r * 2.6, z], HUE.bone, 24);
    ribbedDome(f, [x, top + r * 2.66, z], r * .92, { drum: 0, ribs: 16 });
}

/** Honeycomb vaulting: tiers of little niches that step forward until they meet the head of the arch. */
function honeycomb(f: Front, open: number, spring: number, from: number, to: number) {
    const rows = 9, head = open * .62, low = spring - head * .12, tall = (spring + head - low) / rows;
    for (let j = 0; j < rows; j++) {
        const y = low + (j + .5) * tall, up = Math.max(0, y + tall * .3 - spring) / head;
        const half = open / 2 * Math.sqrt(Math.max(.02, 1 - up ** 1.7)), z = from + (to - from) * (j / rows) ** 1.25, n = Math.max(2, Math.round(half * 2 / (open * .085))), cell = half * 2 / n;
        f.box('plain', [half * 2, tall * 1.02, .5 * tall], [0, y, z - tall * .2], j % 2 ? '#e3d9c2' : '#ece4d2');
        f.box('plain', [half * 2, tall * .1, tall * .34], [0, y + tall * .48, z + tall * .1], HUE.bone);
        for (let i = 0; i < n; i++) {
            const x = -half + (i + .5) * cell;
            f.blind('glaze', cell * .74, tall * .34, x, y - tall * .47, z + tall * .03, j % 3 === 1 ? HUE.lapis : j % 3 ? HUE.turquoise : '#c99f55');
            f.put('plain', new CylinderGeometry(cell * .1, cell * .02, tall * .55, 6), '#f0e9d9', [-half + i * cell, y - tall * .25, z + tall * .14]);
        }
    }
}

export interface Portal { wide: number; high: number; open: number; spring: number; deep: number; z: number; door?: number }

/** The great framed gateway of a Timurid building: tile bands around a deep honeycombed niche. */
export function pishtaq(f: Front, { wide, high, open, spring, deep, z, door = .5 }: Portal) {
    const k = wide / 9, back = z - deep, inner = open + 1.1 * k, head = spring + open * .62;
    f.gate('brick', wide, high, deep, open, spring, z, HUE.brick);
    f.box('brick', [wide, high, .6 * k], [0, high / 2, back - .3 * k], HUE.worn);
    const side = (wide - inner) / 2, girih = side * .52, letter = side * .36, foot = 1.35 * k;
    for (const s of [-1, 1]) {
        const x1 = s * (wide / 2 - girih / 2 - .04 * k), x2 = s * (inner / 2 + letter / 2 + .02 * k);
        f.box('girih', [girih, high - foot - .7 * k, .1 * k], [x1, foot + (high - foot - .7 * k) / 2, z + .03 * k], '#ffffff', undefined, girih);
        // lettered band climbing the frame
        f.put('band', new BoxGeometry(high - foot - girih - .7 * k, letter, .12 * k), '#ffffff', [x2, foot + (high - foot - girih - .7 * k) / 2, z + .04 * k], [0, 0, Math.PI / 2], undefined, letter * 2, letter);
        f.box('plain', [side + .5 * k, foot, .2 * k], [s * (wide / 2 - side / 2 - .2 * k), foot / 2, z + .03 * k], HUE.marble);
        f.box('plain', [side + .56 * k, .14 * k, .28 * k], [s * (wide / 2 - side / 2 - .2 * k), foot, z + .05 * k], '#f3eee2');
        for (const x of [wide / 2 - .02 * k, wide / 2 - girih - .06 * k, inner / 2]) f.box('glaze', [.07 * k, high - foot, .16 * k], [s * x, foot + (high - foot) / 2, z + .04 * k], HUE.turquoise);
    }
    f.box('girih', [wide - .1 * k, girih, .1 * k], [0, high - girih / 2 - .3 * k, z + .035 * k], '#ffffff', undefined, girih);
    f.box('band', [inner + letter * 2, letter, .12 * k], [0, high - girih - letter / 2 - .42 * k, z + .045 * k], '#ffffff', undefined, letter * 2, letter);
    f.box('glaze', [wide, .09 * k, .18 * k], [0, high - girih - .36 * k, z + .04 * k], HUE.turquoise);
    // the flowering field over the arch
    const field = high - girih - letter - .5 * k;
    f.gate('vine', inner, field, .09 * k, open + .02, spring, z + .09 * k, '#ffffff', 2.1 * k);
    f.rope(open, spring, .16 * k, z + .02 * k, HUE.turquoise);
    f.rope(open + .34 * k, spring, .05 * k, z + .08 * k, HUE.bone);
    // inside: honeycomb, a star-tiled wall and the doors
    honeycomb(f, open * .97, spring, back + .25 * k, z - .45 * k);
    for (const s of [-1, 1]) {
        f.box('girih', [.06 * k, spring - foot, deep * .8], [s * (open / 2 - .03 * k), foot + (spring - foot) / 2, z - deep / 2], '#ffffff', undefined, 1.5 * k);
        f.box('plain', [.12 * k, foot, deep * .92], [s * (open / 2 - .05 * k), foot / 2, z - deep / 2], HUE.marble);
    }
    const dw = open * door, dh = Math.min(spring * .82, dw * 1.5);
    f.box('vine', [open, spring - foot, .08 * k], [0, foot + (spring - foot) / 2, back + .06 * k], '#ffffff', undefined, 2.1 * k);
    f.box('plain', [open, foot, .14 * k], [0, foot / 2, back + .07 * k], HUE.marble);
    f.gate('plain', dw + .9 * k, dh + .9 * k, .22 * k, dw, dh * .72, back + .3 * k, HUE.marble);
    f.rope(dw, dh * .72, .1 * k, back + .28 * k, HUE.turquoise);
    f.blind('plain', dw, dh * .72, 0, 0, back + .14 * k, HUE.wood);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        f.box('plain', [dw * .38, dh * .24, .07 * k], [s * dw * .245, dh * (.14 + i * .27), back + .23 * k], HUE.oak);
        f.box('plain', [dw * .2, dw * .2, .09 * k], [s * dw * .245, dh * (.14 + i * .27), back + .23 * k], HUE.brass, [0, 0, Math.PI / 4]);
        f.box('plain', [dw * .16, dw * .16, .1 * k], [s * dw * .245, dh * (.14 + i * .27), back + .235 * k], HUE.wood, [0, 0, Math.PI / 4]);
    }
    f.box('plain', [.08 * k, dh, .1 * k], [0, dh / 2, back + .24 * k], HUE.brass);
    // cornice
    f.box('brick', [wide + .24 * k, .22 * k, deep * .9], [0, high + .08 * k, z - deep * .42], HUE.pale);
    for (let i = 0, n = Math.round(wide / .6 / k); i < n; i++) f.box('plain', [.26 * k, .26 * k, .24 * k], [-wide / 2 + (i + .5) * wide / n, high - .12 * k, z + .1 * k], HUE.bone);
    void head;
}
