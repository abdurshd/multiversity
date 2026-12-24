/* War machines and missiles, modelled in metres and facing +z. Colours sit in the vertices, so every
   machine is a single draw call. */
import {
    BoxGeometry, BufferAttribute, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, Euler, ExtrudeGeometry, LatheGeometry, Matrix4, MeshStandardMaterial,
    Quaternion, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Helmet } from '../types';

export type Triple = [number, number, number];
const tone = new Color();
const place = new Matrix4();
const spin = new Quaternion();
const euler = new Euler();

/** One painted piece, put in its place. */
export function piece(shape: BufferGeometry, colour: string, at: Triple = [0, 0, 0], turn: Triple = [0, 0, 0], size: Triple = [1, 1, 1]) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    if (g !== shape) shape.dispose();
    g.deleteAttribute('uv');
    tone.set(colour);
    const paint = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < paint.length; i += 3) paint.set([tone.r, tone.g, tone.b], i);
    g.setAttribute('color', new BufferAttribute(paint, 3));
    return g.applyMatrix4(place.compose(new Vector3(...at), spin.setFromEuler(euler.set(...turn)), new Vector3(...size)));
}

export function join(pieces: BufferGeometry[]) {
    const all = mergeGeometries(pieces);
    pieces.forEach(p => p.dispose());
    return all;
}

/** A side view given a width, with softened edges. Points are [forward, up]. */
export function slab(outline: [number, number][], width: number, bevel = .03) {
    const shape = new Shape(outline.map(([z, y]) => new Vector2(z, y)));
    return new ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 6 })
        .translate(0, 0, -(width - bevel * 2) / 2).rotateY(-Math.PI / 2);
}

export const pipe = (radius: number, length: number, end = radius, sides = 14) => new CylinderGeometry(end, radius, length, sides);
const AHEAD: Triple = [Math.PI / 2, 0, 0];
const ACROSS: Triple = [0, 0, Math.PI / 2];

export const paintedMetal = () => new MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: .18 });

// ─── Tanks ─────────────────────────────────────────────────────────────────
const shade = (colour: string, by: number) => `#${new Color(colour).offsetHSL(0, 0, by).getHexString()}`;

/** Links, sprocket, idler and road wheels of one track. */
function track(side: number, wheels: number, wheel: number, long: number, colour: string) {
    const x = side * 1.12, width = .46, low = .04, high = 1.02, front = long / 2 - .3, back = -long / 2 + .3;
    const path = new CatmullRomCurve3([
        [front - .5, low], [front, .22], [front + .28, .68], [front, high], [front - .8, high - .02], [0, high - .07], [back + .8, high - .02],
        [back, high], [back - .28, .68], [back, .22], [back + .5, low], [0, low],
    ].map(([z, y]) => new Vector3(0, y, z)), true, 'catmullrom', .35);
    const out: BufferGeometry[] = [];
    const links = 58;
    for (let i = 0; i < links; i++) {
        const p = path.getPointAt(i / links), t = path.getTangentAt(i / links);
        const lean = -Math.atan2(t.y, t.z);
        out.push(piece(new BoxGeometry(width, .05, .19), i % 2 ? '#3a3632' : '#322f2c', [x, p.y, p.z], [lean, 0, 0]));
        out.push(piece(new BoxGeometry(width * .9, .045, .05), '#4b453e', [x, p.y + Math.cos(lean) * -.035 * Math.sign(.55 - p.y), p.z], [lean, 0, 0]));
    }
    const reach = front - .35 - (back + .35);
    for (let i = 0; i < wheels; i++) {
        const z = front - .35 - reach * i / (wheels - 1);
        out.push(piece(pipe(wheel, .3, wheel, 18), '#262523', [x, wheel + .08, z], ACROSS));
        out.push(piece(pipe(wheel * .74, .33, wheel * .7, 16), colour, [x, wheel + .08, z], ACROSS));
        out.push(piece(pipe(wheel * .2, .37, wheel * .16, 8), shade(colour, -.06), [x, wheel + .08, z], ACROSS));
    }
    for (const z of [front + .02, back - .02]) {
        out.push(piece(pipe(.3, .3, .3, 16), shade(colour, -.05), [x, .62, z], ACROSS));
        for (let k = 0; k < 10; k++) {
            const a = k / 10 * Math.PI * 2;
            out.push(piece(new BoxGeometry(.32, .07, .1), '#4a443d', [x, .62 + Math.sin(a) * .31, z + Math.cos(a) * .31], [-a, 0, 0]));
        }
    }
    return out;
}

/** Armour of the Second World War and after, told apart by its army's helmet. */
export function buildTank(paint: string, helmet: Helmet = 'm1') {
    const german = helmet === 'stahlhelm' || helmet === 'pickelhaube', soviet = helmet === 'kepi', british = helmet === 'brodie';
    const hull = shade(paint, -.05), dark = shade(paint, -.12), light = shade(paint, .02);
    const long = german ? 5.5 : 5.7;
    const out: BufferGeometry[] = [];
    for (const side of [-1, 1]) {
        out.push(...track(side, german ? 6 : soviet || british ? 5 : 6, german ? .27 : soviet || british ? .4 : .3, long, hull));
        // mudguards, tools and stowage
        out.push(piece(slab([[long / 2 - .08, .98], [long / 2 - .3, 1.13], [-long / 2 + .1, 1.13], [-long / 2 - .02, 1.0], [-long / 2 - .02, 1.06], [long / 2 - .02, 1.06]], .56, .01), hull, [side * 1.13, 0, 0]));
        out.push(piece(new BoxGeometry(.3, .2, .8), dark, [side * 1.18, 1.24, -1.2]), piece(pipe(.03, 1.2, .03, 6), '#6b4c31', [side * 1.2, 1.19, .3], AHEAD));
        out.push(piece(new BoxGeometry(.13, .05, .26), '#4b4a48', [side * 1.2, 1.19, 1]));
        out.push(piece(pipe(.09, .12, .1, 10), '#d8cfae', [side * .95, 1.26, long / 2 - .42], AHEAD));
        for (const z of [long / 2 - .02, -long / 2 + .05]) out.push(piece(new TorusGeometry(.08, .026, 5, 10), '#33302c', [side * .6, .72, z], [0, Math.PI / 2, 0]));
    }
    const nose = long / 2;
    if (german) {
        out.push(piece(slab([[nose - .1, .6], [nose, .95], [nose - .55, 1.12], [nose - .95, 1.2], [nose - 1.05, 1.62], [-nose + .5, 1.62], [-nose + .1, 1.3], [-nose, .62], [-nose + .4, .36], [nose - .4, .36]], 1.74), hull));
        out.push(piece(new BoxGeometry(2.26, .46, 2.9), hull, [0, 1.38, -.1]));
        out.push(piece(new SphereGeometry(.13, 10, 8), dark, [.45, 1.4, 1.36]), piece(pipe(.022, .4, .022, 6), '#25262a', [.45, 1.4, 1.56], AHEAD));
        out.push(piece(new BoxGeometry(.4, .1, .06), '#1c1d1f', [-.5, 1.46, 1.37]));
        // turret with rear bin
        out.push(piece(slab([[.98, 1.7], [.88, 2.16], [-.75, 2.22], [-.9, 1.7]], 1.45), light));
        out.push(piece(slab([[-.86, 1.78], [-.86, 2.12], [-1.4, 2.1], [-1.4, 1.82]], 1.2), hull));
        for (const s of [-1, 1]) out.push(piece(slab([[.7, 1.72], [.55, 2.1], [-.6, 2.14], [-.72, 1.72]], .14), light, [s * .8, 0, 0], [0, 0, s * .16]));
        out.push(piece(pipe(.3, .26, .28, 14), hull, [0, 2.32, -.45]), piece(pipe(.23, .05, .21, 12), dark, [0, 2.47, -.45]));
    } else {
        const slope = soviet ? 1.25 : .82;
        out.push(piece(slab([[nose - .15, .62], [nose - .02, .92], [nose - slope, 1.58], [-nose + .75, 1.58], [-nose + .05, soviet ? 1.12 : 1.4], [-nose + .05, .62], [-nose + .4, .36], [nose - .5, .36]], 1.76), hull));
        out.push(piece(slab([[nose - .5, 1.08], [nose - slope - .04, 1.55], [-nose + .82, 1.55], [-nose + .3, 1.08]], 2.3), hull));
        if (soviet) out.push(piece(new BoxGeometry(.55, .06, .5), dark, [-.35, 1.32, nose - .82], [.62, 0, 0]));
        else out.push(...[-.45, .45].map(x => piece(slab([[.25, 0], [.2, .3], [-.3, .34], [-.3, 0]], .55), hull, [x, 1.3, nose - .75])));
        out.push(piece(new SphereGeometry(.13, 10, 8), dark, [.5, 1.26, nose - .62]), piece(pipe(.022, .42, .022, 6), '#25262a', [.5, 1.28, nose - .42], AHEAD));
        // cast turret
        const cast = new LatheGeometry([[0, .62], [.35, .61], [.66, .52], [.84, .3], [.9, .06], [.86, 0]].map(([x, y]) => new Vector2(x, y)), 26);
        out.push(piece(cast, light, [0, 1.6, .05], [0, 0, 0], british ? [.95, 1, 1.02] : [.98, 1, 1.16]));
        out.push(piece(slab([[-.7, 1.72], [-.7, 2.1], [-1.35, 2.06], [-1.3, 1.78]], 1.02), light));
        for (const x of soviet ? [-.32, .32] : [.28]) out.push(piece(pipe(.27, .14, .25, 14), hull, [x, 2.24, -.22]), piece(pipe(.2, .05, .18, 12), dark, [x, 2.33, -.22]));
        if (!soviet) out.push(piece(pipe(.03, .3, .03, 6), '#2a2b2c', [.28, 2.45, -.05]), piece(pipe(.03, 1.05, .022, 8), '#25262a', [.28, 2.6, .3], AHEAD), piece(new BoxGeometry(.1, .14, .42), '#2c2d2e', [.28, 2.6, -.15]));
    }
    // gun: mantlet, barrel, evacuator or muzzle brake
    out.push(piece(slab([[.92, 1.72], [1.2, 1.78], [1.2, 2.08], [.88, 2.12]], .72), dark));
    out.push(piece(pipe(.1, .8, .085), dark, [0, 1.93, 1.5], AHEAD), piece(pipe(.066, 2, .055), dark, [0, 1.93, 2.7], AHEAD));
    if (german || soviet) out.push(piece(pipe(.095, .26, .095), '#2b2b29', [0, 1.93, 3.72], AHEAD), piece(pipe(.05, .02, .05), '#0c0c0c', [0, 1.93, 3.86], AHEAD));
    else out.push(piece(pipe(.075, .16, .075), '#2b2b29', [0, 1.93, 3.7], AHEAD));
    // engine deck, exhausts, spare wheels, tow cable, bedroll, aerial
    for (let i = 0; i < 7; i++) out.push(piece(new BoxGeometry(1.15, .02, .06), '#24241f', [0, 1.635, -1.15 - i * .13]));
    for (const s of [-1, 1]) out.push(piece(pipe(.075, .7, .075, 10), '#4a3529', [s * .62, 1.12, -nose - .06], ACROSS));
    out.push(piece(new TubeGeometry(new CatmullRomCurve3([[1, 1.2, 1.4], [1.02, 1.28, .4], [1, 1.24, -.6], [.7, 1.68, -1.5], [-.4, 1.68, -1.9]].map(p => new Vector3(...p as Triple))), 24, .022, 5), '#5c574e'));
    out.push(piece(new CapsuleGeometry(.14, 1, 4, 10), '#8a8062', [0, 1.92, german ? -1.62 : -1.52], ACROSS), piece(new BoxGeometry(.4, .3, .3), '#6d6a4b', [-.65, 1.78, -1.35]));
    out.push(piece(pipe(.012, 1.9, .006, 5), '#26261f', [-.55, 3, -.6], [-.08, 0, .04]));
    // markings: plain cross for the Wehrmacht, roundel, or a star
    for (const s of [-1, 1]) {
        const x = s * (german ? .895 : .93), y = 1.94, z = german ? -.1 : -.02;
        if (german) {
            const y2 = 1.38, x2 = s * 1.14;
            out.push(piece(new BoxGeometry(.015, .3, .1), '#e6e4da', [x2, y2, .2]), piece(new BoxGeometry(.015, .1, .3), '#e6e4da', [x2, y2, .2]));
            out.push(piece(new BoxGeometry(.02, .24, .05), '#171717', [x2, y2, .2]), piece(new BoxGeometry(.02, .05, .24), '#171717', [x2, y2, .2]));
        } else if (british) {
            for (const [r, c, d] of [[.17, '#1f3c8a', 0], [.115, '#f2f2ee', .006], [.055, '#b3262d', .012]] as const) out.push(piece(pipe(r, .03, r, 18), c, [x + s * d - s * .03, y, z], ACROSS));
        } else {
            const star = new Shape(Array.from({ length: 10 }, (_, k) => {
                const r = k % 2 ? .085 : .21, a = k / 10 * Math.PI * 2;
                return new Vector2(Math.sin(a) * r, Math.cos(a) * r);
            }));
            out.push(piece(new ShapeGeometry(star), soviet ? '#c4302f' : '#ece9df', [x + s * .01, y - .06, z], [0, s * Math.PI / 2, 0]));
        }
    }
    return join(out);
}

/** Armour of the coming century: six airless wheels, a low wedge of a hull and a twin-rail gun. */
export function buildRover(paint: string, glow: string) {
    const plate = shade(paint, .02), dark = shade(paint, -.16), steel = '#2b2e33', out: BufferGeometry[] = [
        piece(slab([[2.75, .78], [2.3, 1.22], [.9, 1.5], [-2.35, 1.56], [-2.75, 1.2], [-2.55, .62], [2.3, .56]], 1.9, .06), plate),
        piece(slab([[1.15, 1.55], [.75, 2.02], [-.85, 2.1], [-1.3, 1.72], [-1.2, 1.52]], 1.45, .07), plate),
        piece(slab([[.55, 2.03], [.3, 2.2], [-.5, 2.24], [-.7, 2.08]], .7, .03), dark),
        piece(new BoxGeometry(.34, .3, .8), dark, [0, 1.84, 1.1]),
        ...[-1, 1].map(s => piece(new BoxGeometry(.07, .15, 2.5), steel, [s * .1, 1.86, 2.45])),
        ...[0, 1, 2, 3].map(i => piece(new BoxGeometry(.31, .2, .08), dark, [0, 1.86, 1.55 + i * .55])),
        piece(new BoxGeometry(1.5, .05, .04), glow, [0, 1.1, 2.47], [-.7, 0, 0]),
        piece(pipe(.012, 1.5, .012, 5), steel, [-.5, 2.8, -.9]), piece(new SphereGeometry(.13, 10, 8), steel, [.45, 2.3, -.5]), piece(new BoxGeometry(.16, .05, .03), glow, [.45, 2.32, -.38]),
        piece(new BoxGeometry(1.2, .22, .5), dark, [0, 1.68, -2.05]),
    ];
    for (const s of [-1, 1]) {
        out.push(piece(slab([[2.45, 1.2], [2.2, 1.36], [-2.4, 1.42], [-2.65, 1.22]], .5, .03), dark, [s * 1.2, 0, 0]));
        out.push(piece(new BoxGeometry(.03, .06, 3.3), glow, [s * 1.46, 1.31, -.1]));
        for (const z of [1.72, 0, -1.72]) {
            out.push(piece(new CylinderGeometry(.6, .6, .44, 22), '#1d1e20', [s * 1.2, .6, z], ACROSS), piece(new CylinderGeometry(.36, .3, .47, 10), steel, [s * 1.21, .6, z], ACROSS));
            for (let k = 0; k < 12; k++) out.push(piece(new BoxGeometry(.46, .07, .12), '#2a2b2d', [s * 1.2, .6 + Math.cos(k * Math.PI / 6) * .6, z + Math.sin(k * Math.PI / 6) * .6], [k * Math.PI / 6, 0, 0]));
        }
    }
    return join(out);
}

// ─── Guns ──────────────────────────────────────────────────────────────────
/** Spoked artillery wheel, axle along x. */
export function wheel(radius: number, spokes = 12, wood = '#7b5a3c') {
    const out = [
        piece(new TorusGeometry(radius * .93, radius * .06, 8, 32), wood, [0, 0, 0], [0, Math.PI / 2, 0], [1, 1, 1.5]),
        piece(new CylinderGeometry(radius, radius, radius * .16, 32, 1, true), '#3a3836', [0, 0, 0], ACROSS),
        piece(pipe(radius * .15, radius * .42, radius * .12, 14), '#4c4239', [0, 0, 0], ACROSS),
    ];
    for (let i = 0; i < spokes; i++) {
        const a = i / spokes * Math.PI * 2;
        out.push(piece(pipe(radius * .042, radius * .84, radius * .032, 7), wood, [0, Math.cos(a) * radius * .5, Math.sin(a) * radius * .5], [a, 0, 0]));
    }
    return out;
}

const shift = (parts: BufferGeometry[], x: number, y: number, z: number) => parts.map(p => p.translate(x, y, z));

/** Smoothbore field gun: carriage without the barrel. */
export function buildCarriage() {
    const oak = '#6d5138';
    return join([
        ...[-1, 1].flatMap(s => shift(wheel(.72), s * .72, .72, 0)),
        piece(pipe(.05, 1.6, .05, 10), '#3a3734', [0, .72, 0], ACROSS),
        ...[-1, 1].map(s => piece(slab([[.55, .7], [.5, 1.0], [-.15, 1.05], [-.75, .78], [-.75, .6], [.2, .62]], .1, .015), oak, [s * .2, 0, 0])),
        piece(slab([[-.2, .78], [-.2, .62], [-2.35, .02], [-2.55, .06], [-2.5, .2]], .3, .02), oak),
        piece(new BoxGeometry(.36, .05, .16), '#3a3734', [0, .37, -1.4]), piece(new TorusGeometry(.09, .025, 6, 12), '#3a3734', [0, .2, -2.55], [Math.PI / 2, 0, 0]),
        piece(pipe(.13, .3, .13, 14), '#6b5339', [.52, .5, -.5]), piece(pipe(.025, 1.7, .025, 7), '#8a6a46', [-.33, .5, -1], [Math.PI / 2 - .2, 0, 0]),
        ...[0, 1, 2, 3, 4, 5].map(i => piece(new SphereGeometry(.07, 10, 8), '#26282b', [.95 + i % 3 * .14, .07 + (i > 2 ? .12 : 0), -1.3 + (i > 2 ? .06 : 0)])),
    ]);
}

/** Bronze barrel with its rings, pivoting at its trunnions. */
export function buildBarrel() {
    const profile = [[0, -.86], [.04, -.84], [.05, -.78], [.03, -.74], [.13, -.7], [.155, -.68], [.155, -.6], [.14, -.58], [.135, -.1], [.15, -.08], [.15, -.03], [.125, 0], [.105, .8], [.12, .84], [.14, .9], [.125, .96], [.06, .965], [.058, .8]];
    return new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 28).rotateX(Math.PI / 2);
}

/** Quick-firing gun behind its shield, without the barrel. */
export function buildFieldGun(paint: string) {
    const steel = shade(paint, -.04), dark = shade(paint, -.12);
    return join([
        ...[-1, 1].flatMap(s => shift(wheel(.66, 12, dark), s * .78, .66, 0)),
        piece(pipe(.05, 1.6, .05, 10), '#33332f', [0, .66, 0], ACROSS),
        ...[-1, 1].map(s => piece(slab([[.45, 1.36], [.18, 1.72], [.12, 1.72], [.3, 1.3], [.34, .5], [.42, .5]], .78, .01), steel, [s * .46, 0, 0])),
        piece(new BoxGeometry(1.7, .06, .03), dark, [0, 1.36, .43]),
        piece(slab([[.1, .8], [.1, .6], [-2.5, .02], [-2.7, .05], [-2.6, .22]], .32, .02), steel),
        piece(new BoxGeometry(.5, .3, .06), dark, [0, .12, -2.7]),
        piece(new TorusGeometry(.16, .02, 6, 16), '#33332f', [-.36, 1.05, -.2], [0, Math.PI / 2, 0]), piece(new BoxGeometry(.3, .05, .3), '#4d3b2b', [-.45, .75, -.62]),
        ...[0, 1, 2, 3, 4].map(i => piece(pipe(.05, .5, .05, 10), '#b18a45', [1.05 + i * .12, .06, -1.4], AHEAD)),
        piece(new BoxGeometry(.75, .35, .45), '#5a5a42', [1.3, .18, -2.1]),
    ]);
}
export function buildQuickBarrel(paint: string) {
    const steel = shade(paint, -.1);
    return join([
        piece(pipe(.075, 2.2, .06), steel, [0, 0, .95], AHEAD), piece(pipe(.085, .16, .085), steel, [0, 0, 2], AHEAD), piece(pipe(.05, .02, .05), '#0c0c0c', [0, 0, 2.09], AHEAD),
        piece(new BoxGeometry(.24, .24, .4), shade(paint, -.15), [0, 0, -.32]), piece(slab([[.8, -.06], [.8, -.2], [-.5, -.22], [-.5, -.06]], .2, .02), steel),
    ]);
}

/** Machine gun on its tripod, small enough to stand in front of a kneeling gunner. */
export function buildMachineGun() {
    const steel = '#3b3d3c';
    return join([
        ...[[0, .7], [.38, -.42], [-.38, -.42]].map(([x, z]) => piece(pipe(.022, .95, .022, 7), steel, [x / 2, .27, z / 2], [Math.atan2(z, .55) * -1, 0, Math.atan2(x, .55)])),
        piece(new BoxGeometry(.12, .14, .5), steel, [0, .62, -.08]), piece(pipe(.055, .62, .055, 14), '#4c5046', [0, .63, .46], AHEAD), piece(pipe(.018, .2, .018, 8), '#222', [0, .63, .85], AHEAD),
        ...[-1, 1].map(s => piece(pipe(.014, .16, .014, 6), '#5a3f2a', [s * .05, .62, -.4], [.3, 0, 0])),
        piece(new BoxGeometry(.22, .17, .1), '#5d6044', [.24, .5, .02]), piece(new BoxGeometry(.18, .02, .07), '#b18a45', [.13, .65, .02], [0, 0, -.35]),
    ]);
}

/** Side drum of a line regiment, hung at the hip of the boy who beats it; its middle is the origin. */
export function buildDrum() {
    return join([
        piece(pipe(.2, .3, .2, 22), '#a8823f'), piece(pipe(.186, .02, .186, 22), '#e9dfc6', [0, .16, 0]),
        ...[-.15, .15].map(y => piece(new TorusGeometry(.2, .018, 7, 24), '#8f2f2a', [0, y, 0], AHEAD)),
        ...Array.from({ length: 10 }, (_, i) => piece(pipe(.006, .33, .006, 4), '#efe6cf', [Math.sin(i * .628) * .204, 0, Math.cos(i * .628) * .204], [0, i * .628, i % 2 ? .3 : -.3])),
        ...[-1, 1].map(s => piece(pipe(.009, .36, .006, 6), '#6b4a30', [s * .09, .25, .1], [1.1, s * -.5, 0])),
    ]);
}

/** Canvas on two poles; the handles reach .95 m from the middle, the canvas hangs at the origin. */
export function buildStretcher(canvas = '#a59b7c') {
    return join([
        ...[-1, 1].map(s => piece(pipe(.022, 2.5, .022, 8), '#7a5a3a', [s * .29, .04, 0], AHEAD)),
        piece(new BoxGeometry(.56, .025, 1.75), canvas, [0, 0, 0]),
        ...[-1, 1].map(s => piece(new BoxGeometry(.1, .05, 1.75), canvas, [s * .27, .02, 0], [0, 0, s * .5])),
        ...[-.7, .7].map(z => piece(pipe(.012, .58, .012, 6), '#4b4a46', [0, .04, z], ACROSS)),
        piece(new CapsuleGeometry(.09, .34, 4, 8), '#8d8568', [0, .09, .74], ACROSS),
    ]);
}

// ─── Siege engines and beasts ──────────────────────────────────────────────
/** Counterweight-free stone thrower: frame, windlass and braces. */
export function buildThrower() {
    const oak = '#76573a', old = '#5f452e', iron = '#5d5a56';
    const out: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
        out.push(piece(new BoxGeometry(.24, .28, 3.5), oak, [s * .8, .5, 0]), piece(new BoxGeometry(.2, 1.9, .26), oak, [s * .8, 1.55, .3]));
        out.push(piece(new BoxGeometry(.16, 2.15, .18), old, [s * .8, 1.4, -.4], [.72, 0, 0]), piece(new BoxGeometry(.16, 2, .18), old, [s * .8, 1.35, 1], [-.72, 0, 0]));
        for (const z of [-1.4, .3, 1.5]) out.push(piece(new BoxGeometry(.27, .31, .07), iron, [s * .8, .5, z]));
        for (const z of [-1.2, 1.2]) out.push(...shift(wheel(.42, 8), s * 1.04, .42, z));
        for (let k = 0; k < 4; k++) out.push(piece(pipe(.02, .55, .02, 6), old, [s * 1.0, .72, -1.3], [k * Math.PI / 4, 0, 0]));
    }
    for (const z of [-1.55, -.4, 1.55]) out.push(piece(new BoxGeometry(1.8, .2, .24), old, [0, .56, z]));
    out.push(piece(pipe(.09, 1.95, .09, 12), iron, [0, .72, -1.3], ACROSS), piece(pipe(.07, 1.8, .07, 12), iron, [0, 1.72, .3], ACROSS), piece(new BoxGeometry(1.8, .24, .24), oak, [0, 2.5, .3]));
    // twisted ropes hold the arm under strain
    for (let i = 0; i < 9; i++) out.push(piece(new TorusGeometry(.17, .032, 6, 14), i % 2 ? '#b49a6b' : '#a48a5e', [-.32 + i * .08, 1.72, .3], [0, Math.PI / 2, i]));
    return join(out);
}
export function buildThrowerArm() {
    return join([
        piece(pipe(.12, 2.7, .08, 10), '#8a6a45', [0, 0, -1.05], [-Math.PI / 2, 0, 0]),
        ...[-.4, -.9, -1.4, -1.9].map(z => piece(new TorusGeometry(.115, .025, 6, 14), '#a48a5e', [0, 0, z])),
        piece(new SphereGeometry(.3, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#5f452e', [0, .16, -2.5]),
        piece(new SphereGeometry(.24, 12, 9), '#8b8479', [0, .22, -2.5], [0, 0, 0], [1, .9, 1.06]),
    ]);
}

/** War elephant under a quilted cloth and a carved castle. */
export function buildElephant() {
    const hide = '#77706a', fold = '#615b56', out: BufferGeometry[] = [];
    const tube = (points: Triple[], radii: number[], colour = hide, sides = 14) => {
        const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p))), rings = 22;
        const g = new TubeGeometry(curve, rings, 1, sides);
        const at = g.attributes.position, centre = new Vector3(), v = new Vector3();
        for (let i = 0; i <= rings; i++) {
            curve.getPointAt(i / rings, centre);
            const f = i / rings * (radii.length - 1), k = Math.min(Math.floor(f), radii.length - 2);
            const r = radii[k] + (radii[k + 1] - radii[k]) * (f - k);
            for (let j = 0; j <= sides; j++) {
                const n = i * (sides + 1) + j;
                v.fromBufferAttribute(at, n).sub(centre).multiplyScalar(r).add(centre);
                at.setXYZ(n, v.x, v.y, v.z);
            }
        }
        g.computeVertexNormals();
        out.push(piece(g, colour));
    };
    tube([[0, 1.95, -1.75], [0, 2.1, -1.3], [0, 2.02, -.4], [0, 2.0, .5], [0, 2.15, 1.1], [0, 2.3, 1.45]], [.25, .82, .98, .98, .78, .5]);
    out.push(piece(new SphereGeometry(.58, 20, 16), hide, [0, 2.5, 1.66], [.2, 0, 0], [.95, 1.12, .95]), piece(new SphereGeometry(.3, 14, 10), hide, [0, 2.86, 1.6], [0, 0, 0], [1.4, .8, 1]));
    tube([[0, 2.35, 2.0], [0, 1.95, 2.32], [0, 1.35, 2.4], [0, .8, 2.36], [0, .45, 2.5], [0, .42, 2.72]], [.3, .24, .18, .14, .1, .07]);
    tube([[0, 2.1, -1.95], [0, 1.6, -2.16], [0, 1.05, -2.12]], [.07, .045, .05], fold, 8);
    for (const s of [-1, 1]) {
        tube([[s * .55, 2, .85], [s * .55, 1.1, .92], [s * .55, .5, .84], [s * .55, 0, .88]], [.42, .27, .23, .29]);
        tube([[s * .55, 2, -1.05], [s * .56, 1.15, -.95], [s * .55, .6, -1.2], [s * .55, 0, -1.12]], [.5, .3, .23, .29]);
        out.push(piece(new SphereGeometry(.62, 16, 12), fold, [s * .78, 2.42, 1.35], [.1, s * -.75, s * .12], [.09, 1.02, .82]));
        tube([[s * .27, 2.1, 1.98], [s * .33, 1.72, 2.4], [s * .3, 1.68, 2.85], [s * .24, 1.95, 3.2]], [.085, .075, .055, .012], '#efe6cf', 10);
        out.push(piece(new SphereGeometry(.05, 8, 6), '#17120e', [s * .47, 2.55, 2.0]));
        for (const z of [.9, -1.1]) for (let k = -1; k < 2; k++) out.push(piece(new SphereGeometry(.07, 6, 5), '#c7bda8', [s * .55 + k * .13, .06, z + .24]));
        // cloth falls down each flank
        out.push(piece(new BoxGeometry(.05, 1.25, 1.75), '#8c2a35', [s * .99, 1.95, -.25], [0, 0, s * .1]), piece(new BoxGeometry(.06, .12, 1.79), '#d9a94c', [s * 1.05, 1.36, -.25], [0, 0, s * .1]));
        for (let i = 0; i < 8; i++) out.push(piece(new SphereGeometry(.05, 6, 5), '#e4bd62', [s * 1.07, 1.26, -1.05 + i * .23]));
    }
    out.push(piece(new BoxGeometry(1.75, .1, 1.75), '#8c2a35', [0, 2.96, -.25]), piece(new BoxGeometry(.7, .04, .6), '#8c2a35', [0, 3.12, 1.6], [.25, 0, 0]));
    // the castle
    const wood = '#8a5f35';
    out.push(piece(new BoxGeometry(1.3, .08, 1.3), wood, [0, 3.06, -.25]));
    for (const s of [-1, 1]) for (const [a, b] of [[s * .64, null], [null, s * .64]] as const) {
        out.push(piece(new BoxGeometry(a === null ? 1.3 : .06, .55, a === null ? .06 : 1.3), wood, [a ?? 0, 3.36, (b ?? 0) - .25]));
        out.push(piece(new BoxGeometry(a === null ? 1.36 : .08, .07, a === null ? .08 : 1.36), '#d9a94c', [a ?? 0, 3.64, (b ?? 0) - .25]));
    }
    for (const x of [-.6, .6]) for (const z of [-.85, .35]) out.push(piece(pipe(.035, 1.3, .03, 8), wood, [x, 4.1, z]));
    out.push(piece(new CylinderGeometry(.05, 1.05, .5, 4, 1), '#8c2a35', [0, 5, -.25], [0, Math.PI / 4, 0]), piece(new SphereGeometry(.08, 10, 8), '#e4bd62', [0, 5.28, -.25]));
    return join(out);
}

// ─── Missiles, pointing up ─────────────────────────────────────────────────
export function buildArrow(feather: string) {
    return join([
        piece(pipe(.018, 1.25, .018, 6), '#d9c8a4'), piece(new CylinderGeometry(0, .045, .14, 6), '#6e7680', [0, .69, 0]),
        ...[0, 1, 2].map(k => piece(new BoxGeometry(.1, .26, .006), feather, [Math.cos(k * 2.1) * .05, -.5, -Math.sin(k * 2.1) * .05], [0, k * 2.1, 0])),
    ]);
}
export const buildBall = () => join([piece(new SphereGeometry(.09, 8, 6), '#2d2d2f')]);
export const buildBullet = () => join([piece(new CapsuleGeometry(.04, .12, 2, 6), '#c9a24a')]);
