/* The two rooms where the Revolution was argued over: the hall of the Convention and the orangery of
   Saint-Cloud. In metres; the visitor stands near the origin and looks towards -z. */
import {
    BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, IcosahedronGeometry, LatheGeometry, MeshStandardMaterial, Path, PlaneGeometry, Shape, SphereGeometry,
    TorusGeometry, Vector2, type BufferGeometry,
} from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { statue } from '../europe/ornament';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';

/** Units to the metre in the halls: the size of the witness, so that everyone in a room is drawn to one scale. */
export const CHAMBER_METRE = 1.8;

const box = (w: number, h: number, d: number, colour: string, at: Triple, turn?: Triple) => piece(new BoxGeometry(w, h, d), colour, at, turn);
const lathe = (points: [number, number][], sides = 14) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);

export interface Hole { z: number; wide: number; sill: number; spring: number; arched?: boolean }

/** A side wall of a hall with real openings in it; its inner face stands at x = side * half. */
function pierced(side: number, half: number, from: number, to: number, high: number, thick: number, holes: Hole[]) {
    const shape = new Shape([new Vector2(from, 0), new Vector2(to, 0), new Vector2(to, high), new Vector2(from, high)]);
    for (const h of holes) {
        const path = new Path(), r = h.wide / 2;
        path.moveTo(h.z - r, h.sill); path.lineTo(h.z - r, h.spring);
        if (h.arched) path.absarc(h.z, h.spring, r, Math.PI, 0, true); else path.lineTo(h.z + r, h.spring);
        path.lineTo(h.z + r, h.sill); path.lineTo(h.z - r, h.sill);
        shape.holes.push(path);
    }
    // the outline runs along z: turn it so that its depth points away from the room
    const g = new ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 14 }).rotateY(-Math.PI / 2);
    return g.translate(side * half + (side > 0 ? thick : 0), 0, 0);
}

/** A shallow vault over the hall, as a shell thick enough to keep the sun out. */
function vault(half: number, spring: number, crown: number, from: number, to: number, thick = .3) {
    const rise = crown - spring, radius = (half * half + rise * rise) / (2 * rise), middle = crown - radius, a = Math.asin(half / radius);
    const shape = new Shape();
    shape.absarc(0, middle, radius, Math.PI / 2 - a, Math.PI / 2 + a, false);
    shape.absarc(0, middle, radius + thick, Math.PI / 2 + a, Math.PI / 2 - a, true);
    shape.closePath();
    return new ExtrudeGeometry(shape, { depth: to - from, bevelEnabled: false, curveSegments: 26 }).translate(0, 0, from);
}

/** Cloth hung in folds between two points, dipping in the middle. Drawn from both sides. */
export function swag(wide: number, drop: number, dip: number, colours: string[]) {
    return join(colours.map((colour, k) => {
        const g = new PlaneGeometry(1, 1, 30, 8), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const u = p.getX(i) * 2, v = (k + .5 - p.getY(i)) / colours.length, hang = dip * (1 - u * u);
            p.setXYZ(i, u * wide / 2, -hang - v * drop * (1 - .45 * u * u), Math.sin(v * 21) * .035 + Math.sin(u * 5 + v * 4) * .03 + .1 * (1 - u * u) * v);
        }
        g.computeVertexNormals();
        return piece(g, colour);
    }));
}

/** A curtain falling straight from a rail. */
export function curtain(wide: number, high: number, colours: string[]) {
    return join(colours.map((colour, k) => {
        const g = new PlaneGeometry(1, 1, 34, 10), p = g.attributes.position, each = wide / colours.length;
        for (let i = 0; i < p.count; i++) {
            const u = p.getX(i) + .5, v = p.getY(i) + .5, x = -wide / 2 + (k + u) * each;
            p.setXYZ(i, x, v * high, Math.sin(x * 17) * .055 * (1.25 - v * .5) + Math.sin(x * 7.3) * .03);
        }
        g.computeVertexNormals();
        return piece(g, colour);
    }));
}

/** A long upholstered bench on turned legs, along x, facing +z. */
export function benchPieces(long: number, cloth: string, wood: string, back = true) {
    const out: BufferGeometry[] = [piece(new BoxGeometry(long, .08, .42), wood, [0, .38, 0]), piece(new CapsuleGeometry(.06, long - .16, 3, 8).rotateZ(Math.PI / 2).scale(1, .9, 3.2), cloth, [0, .43, 0])];
    const legs = Math.max(2, Math.round(long / 1.1));
    for (let i = 0; i < legs; i++) for (const z of [-.16, .16]) out.push(piece(pipe(.022, .36, .034, 8), wood, [-long / 2 + .1 + i * (long - .2) / (legs - 1), .18, z]));
    if (back) {
        out.push(box(long, .07, .05, wood, [0, .92, -.25]), box(long - .1, .3, .035, cloth, [0, .73, -.235]));
        for (let i = 0; i < legs; i++) out.push(box(.05, .56, .05, wood, [-long / 2 + .1 + i * (long - .2) / (legs - 1), .66, -.235]));
    }
    return out;
}

/** An arm-chair of the time with a square back. */
export function chairPieces(cloth: string, wood: string) {
    const out: BufferGeometry[] = [box(.56, .07, .52, wood, [0, .4, 0]), piece(new SphereGeometry(1, 14, 8), cloth, [0, .44, .01], [0, 0, 0], [.27, .07, .25]), box(.5, .5, .04, cloth, [0, .8, -.25], [-.1, 0, 0]), box(.58, .06, .05, wood, [0, 1.08, -.28]), box(.58, .05, .05, wood, [0, .55, -.235])];
    for (const x of [-1, 1]) {
        out.push(box(.05, .74, .05, wood, [x * .27, .76, -.25], [-.1, 0, 0]), box(.05, .045, .5, wood, [x * .29, .68, -.02]), box(.045, .28, .045, wood, [x * .29, .54, .2]));
        for (const z of [-.21, .21]) out.push(piece(pipe(.02, .4, .034, 8), wood, [x * .23, .2, z]));
    }
    return out;
}

const put = (parts: BufferGeometry[], at: Triple, turn = 0, tilt = 0, roll = 0) => parts.map(g => g.rotateX(tilt).rotateZ(roll).rotateY(turn).translate(...at));

/** A branched candlestick; the flames are drawn apart. */
export const candelabrum = (at: Triple, arms = 3, metal = '#b08a45') => {
    const out = [piece(lathe([[.11, 0], [.1, .02], [.03, .06], [.022, .2], [.034, .26], [.018, .3], [.018, .46]]), metal, at)];
    for (let i = 0; i < arms; i++) {
        const a = i / arms * Math.PI * 2 + .5, x = arms > 1 ? Math.cos(a) * .15 : 0, z = arms > 1 ? Math.sin(a) * .15 : 0;
        if (arms > 1) out.push(piece(new TorusGeometry(.08, .009, 5, 12, Math.PI).rotateX(Math.PI).rotateY(-a), metal, [at[0] + x / 2, at[1] + .44, at[2] + z / 2]));
        out.push(piece(pipe(.03, .02, .036, 10), metal, [at[0] + x, at[1] + .46, at[2] + z]), piece(pipe(.013, .17, .012, 8), '#efe5cc', [at[0] + x, at[1] + .55, at[2] + z]));
    }
    return out;
};
/** Where the flames of a candelabrum burn. */
export const flames = (at: Triple, arms = 3): Triple[] => Array.from({ length: arms }, (_, i) => {
    const a = i / arms * Math.PI * 2 + .5, r = arms > 1 ? .15 : 0;
    return [at[0] + Math.cos(a) * r, at[1] + .665, at[2] + Math.sin(a) * r];
});

/** A hoop of oil lamps on three chains, hung from y = 0. */
export function buildHoop(lamps = 10, radius = .85) {
    const metal = '#8d6f3c', out = [piece(new TorusGeometry(radius, .03, 7, 40).rotateX(Math.PI / 2), metal, [0, -2, 0]), piece(new TorusGeometry(radius * .5, .018, 6, 26).rotateX(Math.PI / 2), metal, [0, -1.72, 0]), piece(lathe([[0, 0], [.06, .05], [.12, .14], [.05, .24], [.03, .5]]), metal, [0, -2.2, 0])];
    for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2, long = Math.hypot(radius, 2);
        out.push(piece(pipe(.009, long, .009, 5).rotateZ(Math.atan2(radius, 2)).rotateY(-a), metal, [Math.cos(a) * radius / 2, -1, Math.sin(a) * radius / 2]));
    }
    for (let i = 0; i < lamps; i++) {
        const a = i / lamps * Math.PI * 2, x = Math.cos(a) * radius, z = Math.sin(a) * radius;
        out.push(piece(lathe([[0, -.05], [.05, -.03], [.055, .02], [.03, .04]], 10), metal, [x, -1.95, z]));
    }
    return join(out);
}
export const buildHoopFlames = (lamps = 10, radius = .85) => join(Array.from({ length: lamps }, (_, i) => {
    const a = i / lamps * Math.PI * 2;
    return piece(lathe([[0, 0], [.03, .03], [.034, .08], [.024, .16], [0, .17]], 10), '#ffd58c', [Math.cos(a) * radius, -1.9, Math.sin(a) * radius]);
}));

// ─── The orangery of Saint-Cloud ───────────────────────────────────────────
export const ORANGERY = { half: 6.3, back: -19, front: 9, spring: 5.9, crown: 7.6 };
export const ORANGERY_BAYS = [-16.5, -12.5, -8.5, -4.5, -.5, 3.5, 7];
/** The bay with a door in the inner wall, and the one whose window stands open on the terrace. */
export const DOOR_BAY = -4.5;
const OPEN_BAY = -4.5;

export function buildOrangery(): Built {
    const m = mason(1799), { half, back, front, spring, crown } = ORANGERY, plaster = '#cdbfa3', trim = '#e2d6bc', base = '#a3927a', paint = '#8b9a8c';
    m.add(pierced(-1, half, back, front, spring + .02, .75, ORANGERY_BAYS.map(z => ({ z, wide: 2.5, sill: .3, spring: 3.6, arched: true }))), plaster);
    m.add(pierced(1, half, back, front, spring + .02, .75, [{ z: DOOR_BAY, wide: 1.9, sill: 0, spring: 3 }]), plaster);
    m.box([half * 2 + 1.5, crown + .4, .7], [0, (crown + .4) / 2, back - .35], plaster);
    m.box([half * 2 + 1.5, crown + .4, .7], [0, (crown + .4) / 2, front + .35], plaster);
    m.add(vault(half, spring, crown, back, front), '#d9cfb8');
    // the outside of the flanks above the vault's foot
    for (const s of [-1, 1]) m.box([.75, 2.2, front - back], [s * (half + .375), spring + 1.1, (front + back) / 2], plaster);
    // pilasters between the windows, and a rib of the vault on each pair
    const rise = crown - spring, radius = (half * half + rise * rise) / (2 * rise), middle = crown - radius, lean = Math.asin(half / radius);
    const piers = [-18.5, -14.5, -10.5, -6.5, -2.5, 1.5, 5.24, 8.8];
    for (const z of piers) {
        for (const s of [-1, 1]) {
            m.box([.2, spring - .5, .72], [s * (half - .1), (spring - .5) / 2 + .1, z], trim);
            m.box([.34, .34, .9], [s * (half - .17), .17, z], base);
            for (const [y, w, h] of [[spring - .52, .3, .1], [spring - .4, .4, .12], [spring - .28, .52, .12]] as const) m.box([w, h, .72 + w], [s * (half - w / 2), y, z], trim);
        }
        for (let i = 0; i < 22; i++) {
            const a = -lean + (i + .5) / 22 * lean * 2;
            m.box([radius * lean * 2 / 22 * 1.03, .2, .5], [Math.sin(a) * (radius - .09), middle + Math.cos(a) * (radius - .09), z], trim, [0, 0, -a]);
        }
    }
    for (const s of [-1, 1]) for (const [y, w, h] of [[spring - .1, .34, .2], [spring + .06, .24, .12], [.32, .1, .64]] as const) m.box([w, h, front - back], [s * (half - w / 2), y, (front + back) / 2], y < 1 ? base : trim);
    // surrounds, frames and glazing bars of the tall windows
    const x = -half - .4;
    for (const z of ORANGERY_BAYS) {
        const face = m.face([-half, 0, z], Math.PI / 2), open = z === OPEN_BAY;
        for (const s of [-1, 1]) face.bar(.2, 3.3, .1, s * 1.36, 1.95, .04, trim);
        face.put(new TorusGeometry(1.36, .1, 5, 26, Math.PI), trim, 0, 3.6, .02);
        face.bar(.34, .5, .2, 0, 5.02, .06, trim);
        face.bar(2.9, .1, .3, 0, .28, .1, base);
        const f = m.face([x, 0, z], Math.PI / 2);
        for (const s of [-1, 1]) f.bar(.1, 3.3, .12, s * 1.2, 1.95, 0, paint);
        f.bar(2.4, .13, .14, 0, 3.6, 0, paint); f.bar(2.4, .12, .12, 0, .36, 0, paint);
        f.put(new TorusGeometry(1.2, .055, 5, 24, Math.PI), paint, 0, 3.6, 0);
        for (const a of [.63, 1.26, 1.88, 2.51]) f.put(new BoxGeometry(1.2, .045, .05).translate(.6, 0, 0).rotateZ(a), paint, 0, 3.6, 0);
        f.put(new TorusGeometry(.55, .025, 4, 16, Math.PI), paint, 0, 3.6, 0);
        if (!open) {
            f.bar(.11, 3.2, .1, 0, 1.95, 0, paint);
            for (const s of [-.8, -.4, .4, .8]) f.bar(.04, 3.2, .05, s, 1.95, 0, paint);
            for (let i = 1; i < 6; i++) f.bar(2.4, .04, .05, 0, .36 + i * .54, 0, paint);
        } else for (const s of [-1, 1]) {
            // both leaves thrown inwards
            const leaf = m.face([x + .08, 0, z - s * 1.17], Math.PI / 2 + s * 1.15);
            for (const u of [.05, .4, .75, 1.13]) leaf.bar(u === .05 || u === 1.13 ? .08 : .04, 3.2, .05, -s * u, 1.95, 0, paint);
            for (let i = 0; i < 7; i++) leaf.bar(1.13, i % 6 ? .04 : .09, .05, -s * .58, .36 + i * .53, 0, paint);
        }
    }
    // the passage behind the inner door, and its two leaves
    m.box([3.4, 3.4, .1], [half + 2.4, 1.7, DOOR_BAY - 1.6], '#8d7d66'); m.box([3.4, 3.4, .1], [half + 2.4, 1.7, DOOR_BAY + 1.6], '#8d7d66');
    m.box([.1, 3.4, 3.2], [half + 4.1, 1.7, DOOR_BAY], '#7c6d58'); m.box([3.6, .1, 3.3], [half + 2.4, 3.42, DOOR_BAY], '#6d604e'); m.box([3.6, .1, 3.3], [half + 2.4, -.04, DOOR_BAY], '#8a7a63');
    const doorway = m.face([half, 0, DOOR_BAY], -Math.PI / 2);
    for (const s of [-1, 1]) {
        doorway.bar(.24, 3.2, .14, s * 1.08, 1.6, .05, trim);
        const leaf = m.face([half - .03, 0, DOOR_BAY + s * .95], s > 0 ? -.35 : Math.PI + .35);
        const inward = s > 0 ? -1 : 1;
        leaf.bar(.92, 2.95, .06, inward * .46, 1.48, 0, '#a7a489');
        for (const [y, h] of [[.55, .7], [1.5, .8], [2.45, .72]]) for (const k of [-1, 1]) leaf.bar(.66, h, .03, inward * .46, y, k * .04, '#969479');
    }
    doorway.bar(2.6, .26, .2, 0, 3.24, .07, trim); doorway.bar(2.9, .1, .34, 0, 3.42, .12, trim);
    // the end wall: a tall arched recess for the tribune
    const end = m.face([0, 0, back]);
    for (const s of [-1, 1]) pilasterAt(m, s * 2.7, back + .12, spring - .4, trim, base);
    end.put(new TorusGeometry(2.3, .14, 6, 34, Math.PI), trim, 0, 4.3, .1);
    end.bar(.5, .7, .3, 0, 6.68, .12, trim);
    for (const s of [-1, 1]) end.bar(.26, 4.3, .2, s * 2.3, 2.15, .08, trim);
    return m.done();
}

function pilasterAt(m: ReturnType<typeof mason>, x: number, z: number, high: number, trim: string, base: string) {
    m.box([.7, high, .24], [x, high / 2, z], trim); m.box([.9, .4, .4], [x, .2, z + .04], base); m.box([.95, .16, .42], [x, high, z + .05], trim);
}

/** The platform put up overnight: steps, the speaker's desk, and the president's table above it. */
export function buildTribune() {
    const z = -14.2, wood = '#7a5535', dark = '#5b3d27', gold = '#b48c45', green = '#3f5a46', out: BufferGeometry[] = [];
    out.push(box(7.6, .3, 4.6, dark, [0, .15, z]), box(6.8, .3, 3.9, wood, [0, .45, z - .2]), box(5.2, .45, 2.6, wood, [0, .82, z - .7]));
    for (const [w, y, d, up] of [[7.7, .3, 4.7, 0], [6.9, .6, 4, -.2], [5.3, 1.05, 2.7, -.7]]) out.push(box(w, .05, d, '#a07a4f', [0, y, z + up]));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) out.push(box(1.1, .27 * (i + 1) * .97, .3, i % 2 ? wood : '#86603d', [s * 3.1, .13 * (i + 1), z + 1.6 - i * .3]));
    // president's table under a green cloth with a gilt fringe
    out.push(box(3.5, .78, 1, green, [0, 1.46, z - .5]), box(3.56, .05, 1.06, '#4a6852', [0, 1.87, z - .5]), box(3.56, .07, 1.05, gold, [0, 1.1, z - .5]));
    for (let i = 0; i < 9; i++) out.push(box(.05, .7, .02, i % 2 ? '#36503d' : '#4c6b54', [-1.6 + i * .4, 1.46, z + .015]));
    // the speaker's desk
    out.push(box(1.7, 1.15, .75, dark, [0, 1.17, z + 1.1]), box(1.86, .08, .92, '#9a7248', [0, 1.78, z + 1.1], [.1, 0, 0]), box(1.84, .12, .86, wood, [0, .66, z + 1.1]));
    for (const x of [-.55, 0, .55]) out.push(box(.44, .8, .03, '#8b6540', [x, 1.2, z + 1.49]), box(.34, .68, .03, dark, [x, 1.2, z + 1.5]));
    out.push(piece(new TorusGeometry(.15, .03, 6, 20), gold, [0, 1.24, z + 1.53]), piece(pipe(.018, .52, .018, 6), gold, [0, 1.24, z + 1.53]));
    // papers, bell, ink
    for (const [x, d, t] of [[-1.1, -.4, .3], [-.5, -.6, -.2], [.35, -.35, .1], [1.2, -.55, .5]]) out.push(box(.24, .012, .33, '#efe5cb', [x, 1.9, z + d], [0, t, 0]));
    out.push(piece(lathe([[0, .16], [.02, .15], [.025, .1], [.05, .07], [.09, .02], [.1, 0]]), gold, [.72, 1.9, z - .35]), piece(pipe(.05, .06, .04, 10), '#27303a', [-.2, 1.92, z - .3]));
    out.push(...candelabrum([-1.5, 1.9, z - .5]), ...candelabrum([1.5, 1.9, z - .5]));
    out.push(...put(chairPieces('#8f2f2b', gold), [0, 1.07, z - 1.4]), ...put(chairPieces('#3f5a46', dark), [-2.2, 1.07, z - .9], .5), ...put(chairPieces('#3f5a46', dark), [2.2, 1.07, z - .9], -.5));
    return join(out);
}
export const TRIBUNE_FLAMES = [...flames([-1.5, 1.9, -14.7]), ...flames([1.5, 1.9, -14.7])];

export interface Seat { x: number; z: number; turn: number; y: number }
/** Curved rows of benches facing the tribune, on both sides of the gangway. Some have been knocked over. */
function rows() {
    const out: { x: number; z: number; turn: number; long: number; down: number }[] = [];
    for (let r = 0; r < 6; r++) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        const x = s * (2.35 + k * 1.95), z = -9.6 + r * 1.55 - k * .22;
        out.push({ x, z, turn: Math.PI + s * -(.08 + k * .12), long: 1.8, down: (r === 3 && s < 0 && k === 0) || (r === 4 && s > 0 && k === 0) ? 1 : (r === 5 && k === 1 && s < 0) ? 2 : 0 });
    }
    return out;
}
export const ORANGERY_SEATS: Seat[] = rows().filter(r => !r.down && r.z < -3).flatMap(r => [-.5, .45].map(d => ({ x: r.x + d * Math.cos(r.turn), z: r.z - d * Math.sin(r.turn), turn: r.turn, y: 0 })));
export function buildBenches() {
    const out: BufferGeometry[] = [];
    for (const r of rows()) {
        if (r.down) out.push(...put(benchPieces(r.long, '#8a2f2c', '#6f4c30'), [r.x, r.down > 1 ? .28 : .26, r.z], r.turn + r.down * .5, r.down > 1 ? 1.5 : -1.5));
        else out.push(...put(benchPieces(r.long, '#8a2f2c', '#6f4c30'), [r.x, 0, r.z], r.turn));
    }
    out.push(...put(chairPieces('#3f5a46', '#6f4c30'), [1.75, .27, -2.7], 2.3, -1.45), ...put(chairPieces('#3f5a46', '#6f4c30'), [-2.7, .27, 1.7], .6, 0, 1.5));
    // dropped papers, hats and sashes
    const random = mulberry32(19);
    for (let i = 0; i < 74; i++) {
        const x = (random() - .5) * 9.6, z = -8 + random() * 13;
        out.push(box(.2 + random() * .06, .008, .29, ['#efe6cf', '#e4d8bb', '#f4eedc'][i % 3], [x, .012 + i * .0004, z], [0, random() * 6, 0]));
    }
    for (const [x, z, t] of [[-1.35, .7, .4], [1.4, -1.35, 1.2], [3.4, .8, 2.4], [-3.6, -.6, .1]]) out.push(...put([piece(lathe([[0, .15], [.09, .14], [.105, .05], [.11, .02]], 14), '#22202a'), piece(new CylinderGeometry(.21, .21, .02, 3), '#1b1a22', [0, .03, 0]), box(.05, .14, .012, '#a43735', [.09, .1, .05])], [x, .01, z], t, .16));
    return join(out);
}

/** An orange tree in a square box, about 2.6 m tall. */
export function buildOrangeTree(seed = 1) {
    const random = mulberry32(seed * 97), out: BufferGeometry[] = [], board = '#6f8272', post = '#55685a';
    out.push(box(.78, .7, .78, board, [0, .43, 0]), box(.66, .03, .66, '#4a3a2b', [0, .79, 0]));
    for (const x of [-1, 1]) for (const z of [-1, 1]) out.push(box(.09, .86, .09, post, [x * .39, .43, z * .39]), piece(new SphereGeometry(.065, 10, 8), post, [x * .39, .92, z * .39]));
    for (const y of [.16, .7]) out.push(box(.84, .07, .84, post, [0, y, 0]));
    for (const t of [0, 1]) for (const s of [-1, 1]) for (const k of [-1, 1]) out.push(piece(new BoxGeometry(.8, .035, .02).rotateZ(k * .62), post, t ? [s * .4, .43, 0] : [0, .43, s * .4], [0, t * Math.PI / 2, 0]));
    out.push(piece(pipe(.05, .85, .035, 9), '#5d4a37', [0, 1.2, 0], [.03, 0, .04]));
    for (let i = 0; i < 6; i++) { const a = i * 1.05; out.push(piece(pipe(.022, .7, .012, 6).translate(0, .35, 0).rotateZ(.75).rotateY(a), '#5d4a37', [0, 1.5, 0])); }
    out.push(piece(new IcosahedronGeometry(.52, 1), '#26391f', [0, 1.98, 0]));
    const greens = ['#33502a', '#40602f', '#2a4425', '#4d6e36', '#3a5a34'];
    for (let i = 0; i < 620; i++) {
        const y = random() * 2 - 1, a = random() * 6.283, r = Math.sqrt(1 - y * y), d = .56 + random() ** .6 * .2;
        const g = new PlaneGeometry(.1, .19, 1, 2), p = g.attributes.position;
        for (const k of [0, 1, 4, 5]) p.setX(k, p.getX(k) * .25);
        p.setZ(2, .025); p.setZ(3, .025);
        g.computeVertexNormals();
        out.push(piece(g, greens[i % 5], [Math.cos(a) * r * d, 1.98 + y * d * .95, Math.sin(a) * r * d], [random() * 3 - 1.5, Math.PI / 2 - a + (random() - .5) * 1.4, random() * 3]));
    }
    for (let i = 0; i < 13; i++) { const y = random() * 1.6 - .9, a = random() * 6.283, r = Math.sqrt(Math.max(.1, 1 - y * y)) * .72; out.push(piece(new SphereGeometry(.05, 10, 8), i % 4 ? '#d9822b' : '#c9a03a', [Math.cos(a) * r, 1.98 + y * .7, Math.sin(a) * r])); }
    return join(out);
}

// ─── The hall of the Convention ────────────────────────────────────────────
export const CONVENTION = { half: 9.4, back: -15.5, front: 9.5, spring: 8.8, crown: 11 };
const TIERS = 5, FOOT = 3.5, STEP = .98, RISE = .44;
/** Places on the tiers, `side` -1 on the left; the faces look across the hall and a little towards the tribune. */
export const CONVENTION_SEATS: (Seat & { row: number })[] = [-1, 1].flatMap(side => Array.from({ length: TIERS }, (_, row) => Array.from({ length: 17 }, (_, i) => ({
    x: side * (FOOT + .52 + row * STEP), y: .12 + row * RISE, z: -9.6 + i * .86 + (row % 2) * .3, turn: side * -(Math.PI / 2 + .3), row,
}))).flat()).filter(s => Math.abs(s.z + 2.5) > .75 && s.z < 5.5);

export function buildConvention(): Built {
    const m = mason(1793), { half, back, front, spring, crown } = CONVENTION, wall = '#b9b391', trim = '#d8cda9', stone = '#9d9478', wood = '#77593a', dark = '#54402c', green = '#4b6750', gold = '#b28d48';
    const lights = [-12.4, -8, -3.6, .8, 5.2];
    for (const s of [-1, 1]) {
        m.add(pierced(s, half, back, front, spring + .02, .7, [
            // the public looks on from arched boxes, with daylight above
            ...lights.map(z => ({ z, wide: 3.3, sill: 3.35, spring: 4.55, arched: true })),
            ...lights.map(z => ({ z, wide: 1.9, sill: 6.95, spring: 7.55, arched: true })),
        ]), wall);
        m.box([.7, 3, front - back], [s * (half + .35), spring + 1.5, (front + back) / 2], wall);
        // the boxes: floor, back wall and ceiling behind each opening
        m.box([2.6, .2, front - back], [s * (half + 1.6), 3.2, (front + back) / 2], dark); m.box([.12, 3.6, front - back], [s * (half + 2.9), 5, (front + back) / 2], '#77705a'); m.box([2.6, .14, front - back], [s * (half + 1.9), 6.5, (front + back) / 2], '#645e4b');
        for (const z of lights) {
            const face = m.face([s * half, 0, z], -s * Math.PI / 2);
            face.bar(3.7, .16, .5, 0, 4.18, .12, trim); face.bar(3.5, .72, .1, 0, 3.72, .1, green); face.bar(3.7, .12, .3, 0, 3.32, .1, trim);
            for (let i = -3; i <= 3; i++) face.bar(.1, .62, .08, i * .5, 3.72, .17, i % 3 ? '#5d7a61' : gold);
            face.put(new TorusGeometry(1.72, .12, 5, 28, Math.PI), trim, 0, 4.55, .03); face.bar(.32, .5, .24, 0, 6.32, .08, trim);
            for (const k of [-1, 1]) face.bar(.24, .9, .12, k * 1.72, 4.15, .04, trim);
            face.put(new TorusGeometry(1.02, .08, 5, 20, Math.PI), trim, 0, 7.55, .03); face.bar(2.4, .12, .24, 0, 6.88, .06, trim);
            const f = m.face([s * (half + .4), 0, z], -s * Math.PI / 2);
            for (const u of [-.62, 0, .62]) f.bar(.06, 1.7, .06, u, 7.65, 0, '#6d6a55');
            f.bar(1.9, .06, .06, 0, 7.55, 0, '#6d6a55');
        }
        for (const z of [-14.6, -10.2, -5.8, -1.4, 3, 7.4]) {
            m.column([s * (half - .3), 2.9, z], spring - 3.2, .24, '#8e8a63', 'ionic', s * Math.PI / 2);
            m.box([.72, .5, .72], [s * (half - .3), 2.7, z], stone);
        }
        for (const [y, w, h] of [[spring - .2, .7, .22], [spring, .5, .2], [spring - .5, .34, .3]] as const) m.box([w, h, front - back], [s * (half - w / 2), y, (front + back) / 2], trim);
        // five tiers of green benches with their backs, and a gangway through the middle
        for (let r = 0; r < TIERS; r++) {
            const x = s * (FOOT + STEP * (r + .5)), y = .12 + r * RISE;
            m.box([STEP, y, 17.2], [x, y / 2, -2.4], r % 2 ? '#8a7350' : '#7d6748'); m.box([.05, .04, 17.2], [s * (FOOT + STEP * r + .02), y, -2.4], trim);
            for (const [z, long] of [[-6.9, 7.6], [1.9, 7.6]]) {
                m.box([.42, .1, long], [x + s * .1, y + .4, z], green); m.box([.4, .36, long], [x + s * .12, y + .18, z], dark);
                m.box([.07, .52, long], [x + s * .36, y + .68, z], green); m.box([.1, .06, long + .04], [x + s * .36, y + .96, z], wood);
            }
        }
        m.box([.12, .95, 17.2], [s * (FOOT - .08), .47, -2.4], wood); m.box([.2, .08, 17.3], [s * (FOOT - .08), .97, -2.4], '#a17e52');
        for (let i = 0; i < 17; i++) m.box([.05, .6, .7], [s * (FOOT - .15), .47, -10.4 + i], '#8d6d48');
    }
    m.box([half * 2 + 1.4, crown + .4, .7], [0, (crown + .4) / 2, back - .35], wall); m.box([half * 2 + 1.4, crown + .4, .7], [0, (crown + .4) / 2, front + .35], wall);
    m.add(vault(half, spring, crown, back, front), '#cbbf9b');
    const rise = crown - spring, radius = (half * half + rise * rise) / (2 * rise), middle = crown - radius, lean = Math.asin(half / radius);
    for (const z of [-14.6, -10.2, -5.8, -1.4, 3, 7.4]) for (let i = 0; i < 24; i++) {
        const a = -lean + (i + .5) / 24 * lean * 2;
        m.box([radius * lean * 2 / 24 * 1.03, .2, .5], [Math.sin(a) * (radius - .1), middle + Math.cos(a) * (radius - .1), z], '#b3a67f', [0, 0, -a]);
        if (i % 3 === 1) m.box([.26, .08, .26], [Math.sin(a) * (radius - .22), middle + Math.cos(a) * (radius - .22), z], gold, [0, 0, -a]);
    }
    // the end wall: a niche with Liberty between two tablets, and lawgivers painted like bronze
    const end = m.face([0, 0, back]);
    end.put(new CylinderGeometry(1.7, 1.7, .12, 32, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), '#6d745a', 0, 6.2, .02); end.bar(3.4, 3.4, .12, 0, 4.5, .02, '#6d745a');
    end.put(new TorusGeometry(1.8, .16, 6, 32, Math.PI), trim, 0, 6.2, .1); for (const s of [-1, 1]) end.bar(.32, 3.5, .24, s * 1.8, 4.5, .1, trim);
    m.box([2.2, 1, 1.1], [0, 3.3, back + .6], stone); m.box([2.5, .14, 1.3], [0, 3.85, back + .6], trim);
    statue(m, [0, 3.9, back + .6], 2.9, '#c8bea2', 0, 3);
    for (const s of [-1, 1]) {
        end.bar(2.5, .3, .3, s * 4.5, 7.5, .1, trim); end.bar(2.5, .24, .3, s * 4.5, 3.3, .1, trim);
        end.bar(2.2, 4, .14, s * 4.5, 5.4, .06, '#2d3a32');
        for (const k of [-.54, .54]) end.put(new CylinderGeometry(.5, .5, .06, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), '#e6dab5', s * 4.5 + k, 6.6, .15);
        for (const k of [-.54, .54]) { end.bar(1, 2.9, .06, s * 4.5 + k, 5.15, .15, '#e6dab5'); for (let i = 0; i < 11; i++) end.bar(.72 - (i * 37 % 5) * .07, .05, .02, s * 4.5 + k, 6.35 - i * .24, .19, '#6a5434'); }
        m.box([1, 2.6, 1], [s * 7.4, 1.3, back + .9], stone); m.box([1.2, .16, 1.2], [s * 7.4, 2.66, back + .9], trim);
        statue(m, [s * 7.4, 2.74, back + .9], 2.5, '#6f6a45', -s * .3, s > 0 ? 5 : 1);
    }
    // the president's high desk with its double stair
    const z = -12.2;
    m.box([7.4, .3, 4.4], [0, .15, z], dark); m.box([5.4, 1.5, 2.7], [0, .9, z - .8], '#5f7a5f'); m.box([5.6, .12, 2.9], [0, 1.68, z - .8], trim); m.box([5.6, .2, 2.9], [0, .4, z - .8], trim);
    for (let i = 0; i < 9; i++) m.box([.44, .86, .05], [-2.2 + i * .55, 1.02, z + .57], i % 2 ? '#6d8a6b' : '#8c7a48');
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) m.box([.32, .3 + i * .27, 1.1], [s * (4.4 - i * .32), .15 + i * .135, z - .3], i % 2 ? wood : '#85663f');
    m.box([3, .8, .9], [0, 2.12, z - .5], green); m.box([3.12, .07, 1], [0, 2.55, z - .5], '#a17e52'); m.box([3.1, .08, 1], [0, 1.78, z - .5], gold);
    for (const x of [-1.1, -.5, .4, 1.1]) m.box([.26, .015, .34], [x, 2.595, z - .4], '#efe5cb', [0, x, 0]);
    // the speaker's stand in front of it
    m.box([2, .5, 1.3], [0, .55, z + 1.6], wood); m.box([1.5, 1.05, .6], [0, 1.3, z + 1.75], dark); m.box([1.72, .08, .8], [0, 1.86, z + 1.75], '#a17e52', [.1, 0, 0]); m.box([.5, .015, .36], [0, 1.92, z + 1.75], '#efe5cb', [.1, .1, 0]);
    m.add(new TorusGeometry(.26, .05, 6, 24), gold, [0, 1.32, z + 2.07]); m.box([.05, .7, .04], [0, 1.32, z + 2.07], gold); m.add(new ConeGeometry(.1, .16, 12), '#a43735', [0, 1.74, z + 2.07]);
    return m.done();
}

/** The clerks' table, the bar of the house with the seat of the accused, and candles. */
export function buildFloorOfTheHouse(bar: boolean) {
    const wood = '#6d4c30', out: BufferGeometry[] = [], z = -7.4;
    out.push(box(3.2, .07, 1.15, '#4d6a53', [0, .78, z]), box(3.24, .16, 1.19, '#3f5a46', [0, .68, z]));
    for (const x of [-1.45, 1.45]) for (const d of [-.45, .45]) out.push(piece(pipe(.035, .68, .05, 8), wood, [x, .34, z + d]));
    for (const [x, d, t, thick] of [[-1.1, .1, .2, .05], [-.6, -.2, -.3, .012], [-.2, .2, .6, .012], [.4, -.1, .1, .09], [1.05, .15, -.4, .012], [.85, -.25, .3, .012]]) out.push(box(.26, thick, .35, thick > .03 ? '#7d3b2c' : '#efe5cb', [x, .82 + thick / 2, z + d], [0, t, 0]));
    out.push(...candelabrum([0, .815, z - .1]), ...candelabrum([-1.45, .815, z], 1), ...candelabrum([1.45, .815, z], 1));
    for (const [x, d, t] of [[-1, -1, 0], [0, -1.05, .1], [1, -1, -.1], [-1, 1.05, Math.PI], [1.05, 1.05, Math.PI + .2]]) out.push(...put(chairPieces('#4d6a53', wood), [x, 0, z + d], t));
    if (bar) {
        for (const s of [-1, 1]) {
            out.push(box(1.7, .09, .16, '#8d6a41', [s * 2.1, 1.02, .4]));
            for (let i = 0; i < 9; i++) out.push(piece(lathe([[.03, 0], [.05, .12], [.03, .3], [.05, .5], [.03, .8], [.04, .98]], 8), wood, [s * (1.32 + i * .195), .02, .4]));
            out.push(box(.16, 1.2, .16, wood, [s * 1.2, .6, .4]), piece(new SphereGeometry(.1, 12, 9), '#b28d48', [s * 1.2, 1.27, .4]));
        }
        out.push(...put(chairPieces('#8a2f2c', '#7a5a36'), [1.05, 0, -.95], -.5));
    }
    const random = mulberry32(7);
    for (let i = 0; i < 26; i++) out.push(box(.21, .006, .3, i % 2 ? '#efe6cf' : '#e2d6b9', [(random() - .5) * 5.4, .01 + i * .0004, -9 + random() * 13], [0, random() * 6, 0]));
    return join(out);
}
export const HOUSE_FLAMES = [...flames([0, .815, -7.5]), ...flames([-1.45, .815, -7.4], 1), ...flames([1.45, .815, -7.4], 1)];

/** A captured or national colour leaning out from the wall on its staff, about 3 m long. */
export function buildColour(stripes: string[]) {
    const out: BufferGeometry[] = [piece(pipe(.03, 3.3, .025, 8), '#4a3524', [0, 1.65, 0]), piece(new CylinderGeometry(0, .05, .22, 8), '#b48c45', [0, 3.4, 0])];
    stripes.forEach((colour, k) => {
        const g = new PlaneGeometry(1, 1, 8, 12), p = g.attributes.position, each = 1.5 / stripes.length;
        for (let i = 0; i < p.count; i++) {
            const u = (k + p.getX(i) + .5) * each, v = .5 - p.getY(i);
            // the cloth hangs down the staff, gathered towards its lower edge
            p.setXYZ(i, u * (.62 - v * .22), 3.15 - v * 1.55 - u * .85, Math.sin(u * 9 + v * 2) * .1 * (.3 + v));
        }
        g.computeVertexNormals();
        out.push(piece(g, colour));
    });
    return join(out);
}

export const cloth = () => { const paint = new MeshStandardMaterial({ vertexColors: true, roughness: .86, side: DoubleSide }); paint.userData.grain = 'none'; return paint; };

// ─── Outside the windows ───────────────────────────────────────────────────
/** The gravel terrace of the park: clipped yews, box hedges and a balustrade with urns, west of the orangery. */
export function buildTerrace(): Built {
    const m = mason(3), stone = '#c9bfa8';
    m.balustrade([-19, -26], [-19, 16], 0, stone, .95);
    for (let i = 0; i < 6; i++) { m.box([.8, 1.1, .8], [-19, .55, -26 + i * 8.4], stone); m.urn([-19, 1.1, -26 + i * 8.4], .9, stone); }
    for (let i = 0; i < 7; i++) {
        const z = -23 + i * 6;
        m.box([1.1, .7, 4.4], [-14.5, .35, z], '#3c5230'); m.box([1, .06, 4.3], [-14.5, .72, z], '#4c663b');
        m.add(new ConeGeometry(.75, 3, 14), '#2f4629', [-14.5, 1.6, z + 3]); m.box([.9, .3, .9], [-14.5, .15, z + 3], '#6b5a43');
        m.add(new IcosahedronGeometry(1.9, 2).scale(1, 1.25, 1), i % 2 ? '#6d6c3a' : '#85693a', [-26 - i % 3, 4.6, z]); m.add(pipe(.2, 3.4, .14, 8), '#4d4032', [-26 - i % 3, 1.7, z]);
    }
    return m.done();
}
