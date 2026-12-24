/* Pieces shared by the big European buildings: pierced walls, statues, lions, horses. Metres, facing +z. */
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, Quaternion, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { slab, type Triple } from '../../battle/machines';
import type { mason } from '../mason';

export type Mason = ReturnType<typeof mason>;
export type Face = ReturnType<Mason['face']>;

/** An opening with its middle at `x`; a round head starts at `spring`. */
export interface Opening { x: number; wide: number; spring: number; from?: number; flat?: boolean }

/** A wall with openings cut through it, standing on y 0 with its middle on z 0. */
export function pierced(wide: number, high: number, deep: number, openings: Opening[]) {
    const wall = new Shape([[-wide / 2, 0], [wide / 2, 0], [wide / 2, high], [-wide / 2, high]].map(([x, y]) => new Vector2(x, y)));
    for (const { x, wide: w, spring, from = .01, flat } of openings) {
        const hole = new Path();
        hole.moveTo(x - w / 2, from); hole.lineTo(x - w / 2, spring);
        if (flat) hole.lineTo(x + w / 2, spring); else hole.absarc(x, spring, w / 2, Math.PI, 0, true);
        hole.lineTo(x + w / 2, from); hole.closePath();
        wall.holes.push(hole);
    }
    return new ExtrudeGeometry(wall, { depth: deep, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -deep / 2);
}

/** A section through a roof, [out, up] points, run along x for `long`. */
export function profile(points: [number, number][], long: number) {
    return new ExtrudeGeometry(new Shape(points.map(([z, y]) => new Vector2(-z, y))), { depth: long, bevelEnabled: false }).translate(0, 0, -long / 2).rotateY(Math.PI / 2);
}

/** A square bar from one point to another. */
export function strut(m: Mason, from: Triple, to: Triple, wide: number, colour: string, deep = wide) {
    const a = new Vector3(...from), way = new Vector3(...to).sub(a), long = way.length();
    const g = new BoxGeometry(wide, long, deep).applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.normalize()));
    m.add(g, colour, a.addScaledVector(way, long / 2).toArray() as Triple);
}

/** Wedge stones round the head of an arch. */
export function voussoirs(face: Face, x: number, spring: number, radius: number, colour: string, { count = 13, wide = .34, deep = .2, z = .08 } = {}) {
    for (let i = 0; i < count; i++) {
        const a = (i + .5) / count * Math.PI, key = i === (count - 1) / 2, long = wide * (key ? 1.7 : 1);
        const g = new BoxGeometry(long, (radius + wide / 2) * Math.PI / count - .025, deep * (key ? 1.5 : 1)).rotateZ(a);
        face.put(g, colour, x + Math.cos(a) * (radius + long / 2), spring + Math.sin(a) * (radius + long / 2), z);
    }
}

/** A standing figure in a long cloak, one arm raised; `turn` looks along +z at 0. */
export function statue(m: Mason, at: Triple, high: number, colour: string, turn = 0, seed = 0) {
    const k = high / 1.9, side = seed % 2 ? 1 : -1, c = Math.cos(turn), s = Math.sin(turn);
    const spot = (x: number, y: number, z: number): Triple => [at[0] + (c * x + s * z) * k, at[1] + y * k, at[2] + (-s * x + c * z) * k];
    const put = (g: BufferGeometry, x: number, y: number, z: number, tilt: Triple = [0, 0, 0]) => m.add(g.scale(k, k, k).rotateX(tilt[0]).rotateZ(tilt[2]), colour, spot(x, y, z), [0, turn, 0]);
    put(new BoxGeometry(.7, .16, .6), 0, .08, 0);
    const drape = new LatheGeometry([[.3, 0], [.31, .1], [.25, .5], [.2, .85], [.22, 1.05], [.25, 1.3], [.17, 1.45], [.07, 1.5]].map(([r, h]) => new Vector2(r, h)), 11);
    const p = drape.attributes.position;
    // folds down the cloak
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), low = Math.max(0, 1 - p.getY(i) / 1.2), f = 1 + Math.sin(a * 5 + seed) * .13 * low; p.setXYZ(i, p.getX(i) * f * 1.12, p.getY(i), p.getZ(i) * f * .82); }
    drape.computeVertexNormals();
    put(drape, 0, .16, 0);
    put(new SphereGeometry(.115, 12, 10).scale(.9, 1.15, 1), 0, 1.79, .02);
    put(new SphereGeometry(.13, 10, 6).scale(.95, .8, 1), 0, 1.84, -.02);
    put(new CylinderGeometry(.05, .06, .12, 8), 0, 1.66, 0);
    put(new CapsuleGeometry(.062, .42, 4, 8), side * .33, 1.63, .08, [0, 0, -side * .95]);
    put(new CapsuleGeometry(.05, .34, 4, 8), side * .56, 1.93, .08, [0, 0, -side * .2]);
    put(new CapsuleGeometry(.064, .46, 4, 8), -side * .29, 1.2, .1, [.25, 0, side * .22]);
    if (seed % 3 === 0) put(new CylinderGeometry(.022, .026, 2, 6), side * .61, 1.25, .12);
    else if (seed % 3 === 1) put(new TorusGeometry(.13, .03, 6, 14), side * .6, 2.28, .1);
    else put(new SphereGeometry(.1, 10, 8), -side * .36, .98, .26);
}

/** A horse in mid stride, about 2.3 m to the ears. */
export function buildSteed(m: Mason, at: Triple, colour: string, scale = 1, turn = 0, step = 0) {
    const c = Math.cos(turn), s = Math.sin(turn);
    const put = (g: BufferGeometry, x: number, y: number, z: number) => m.add(g.scale(scale, scale, scale), colour, [at[0] + (c * x + s * z) * scale, at[1] + y * scale, at[2] + (-s * x + c * z) * scale], [0, turn, 0]);
    put(new SphereGeometry(1, 16, 12).scale(.34, .37, .78), 0, 1.42, 0);
    put(new SphereGeometry(1, 14, 10).scale(.35, .42, .42), 0, 1.44, .5);
    put(new SphereGeometry(1, 14, 10).scale(.36, .4, .42), 0, 1.46, -.52);
    put(slab([[.42, 1.3], [.78, 1.45], [1.02, 1.95], [1.12, 2.28], [.94, 2.36], [.7, 2.14], [.36, 1.78]], .26, .09), 0, 0, 0);
    put(slab([[.92, 2.02], [1.46, 1.74], [1.55, 1.84], [1.5, 1.98], [1.18, 2.3], [.98, 2.36]], .22, .07), 0, 0, 0);
    for (const x of [-.07, .07]) put(new CylinderGeometry(.005, .045, .17, 6), x, 2.42, 1);
    put(slab([[.98, 2.42], [.68, 2.24], [.3, 1.78], [.22, 1.72], [.5, 1.78], [.84, 2.16]], .1, .03), 0, 0, 0);
    put(slab([[-.86, 1.62], [-1.12, 1.46], [-1.26, .95], [-1.16, .62], [-1.02, .95], [-.94, 1.32]], .15, .05), 0, 0, 0);
    const leg = (x: number, z: number, points: [number, number][]) => put(slab(points, .13, .035), x, 0, z);
    const up = step % 2 ? 1 : -1;
    for (const k of [-1, 1]) {
        if (k === up) leg(k * .19, .5, [[.1, 1.3], [.5, 1.02], [.42, .64], [.52, .5], [.4, .48], [.3, .64], [.34, .94], [-.12, 1.14]]);
        else leg(k * .19, .5, [[.14, 1.25], [.08, .7], [.07, .14], [.16, .02], [-.08, .02], [-.06, .14], [-.05, .7], [-.14, 1.2]]);
        const back = k === up ? .1 : -.16;
        leg(k * .2, -.6, [[.24, 1.4], [.1, .95], [back - .02, .62], [back + .1, .14], [back + .2, .02], [back - .06, .02], [back - .06, .16], [back - .18, .66], [-.16, 1], [-.26, 1.4]]);
    }
}

/** Four horses and a chariot with a winged driver, in weathered copper. */
export function quadriga(m: Mason, at: Triple, colour: string, scale = 1) {
    const [x, y, z] = at, k = scale;
    for (let i = 0; i < 4; i++) buildSteed(m, [x + (i - 1.5) * 1.05 * k, y, z + (1.1 - Math.abs(i - 1.5) * .25) * k], colour, k, (i - 1.5) * .09, i);
    for (const s of [-1, 1]) {
        m.add(new TorusGeometry(.62 * k, .07 * k, 7, 22).rotateY(Math.PI / 2), colour, [x + s * .85 * k, y + .68 * k, z - 1.5 * k]);
        for (let i = 0; i < 4; i++) m.add(new BoxGeometry(.06 * k, 1.2 * k, .06 * k).rotateX(i * Math.PI / 4), colour, [x + s * .85 * k, y + .68 * k, z - 1.5 * k]);
    }
    m.add(new CylinderGeometry(.72 * k, .62 * k, 1 * k, 18, 1, true, -Math.PI / 2, Math.PI), colour, [x, y + 1.3 * k, z - 1.5 * k]);
    m.box([1.4 * k, .12 * k, 1.1 * k], [x, y + .84 * k, z - 1.6 * k], colour);
    statue(m, [x, y + .9 * k, z - 1.6 * k], 2.5 * k, colour, 0, 3);
    for (const s of [-1, 1]) m.add(slab([[0, 0], [-.4, .5], [-.62, 1.5], [-.5, 1.7], [-.1, 1], [.06, .3]], .05, .012).rotateY(s * .8).scale(k, k, k), colour, [x + s * .12 * k, y + 2.4 * k, z - 1.75 * k]);
    m.box([.06 * k, 2.6 * k, .06 * k], [x + .7 * k, y + 3 * k, z - 1.4 * k], colour);
    m.add(new TorusGeometry(.22 * k, .05 * k, 6, 16), colour, [x + .7 * k, y + 4.45 * k, z - 1.4 * k]);
}

/** A striding lion, head turned to the front. */
export function lion(m: Mason, at: Triple, colour: string, scale = 1, turn = 0) {
    const c = Math.cos(turn), s = Math.sin(turn);
    const put = (g: BufferGeometry, x: number, y: number, z: number) => m.add(g.scale(scale, scale, scale), colour, [at[0] + (c * x + s * z) * scale, at[1] + y * scale, at[2] + (-s * x + c * z) * scale], [0, turn, 0]);
    put(new SphereGeometry(1, 16, 12).scale(.3, .33, .82), 0, .95, -.1);
    put(new SphereGeometry(1, 14, 10).scale(.34, .42, .42), 0, .98, .42);
    put(new SphereGeometry(1, 14, 10).scale(.32, .38, .4), 0, .94, -.66);
    const mane = new SphereGeometry(.4, 20, 14), p = mane.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), f = 1 + .09 * Math.sin(a * 11 + p.getZ(i) * 14); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i)); }
    mane.computeVertexNormals();
    put(mane, 0, 1.32, .72);
    put(new SphereGeometry(.24, 14, 10).scale(1, 1.08, 1), 0, 1.4, 1);
    put(new BoxGeometry(.2, .17, .22, 2, 2, 2), 0, 1.31, 1.2);
    for (const x of [-.18, .18]) put(new SphereGeometry(.07, 8, 6), x, 1.62, .94);
    for (const [x, z, reach] of [[-.2, .55, .2], [.2, .45, -.12], [-.2, -.7, -.2], [.2, -.62, .16]]) {
        put(slab([[.14, .95], [reach + .1, .5], [reach + .08, .14], [reach + .24, .1], [reach + .24, 0], [reach - .1, 0], [reach - .08, .5], [-.16, .9]], .19, .05), x, 0, z);
    }
    for (let i = 0; i < 9; i++) { const t = i / 8; put(new SphereGeometry(i === 8 ? .1 : .05, 8, 6), 0, 1.05 - Math.sin(t * 2.4) * .55, -1 - t * .55); }
}

/** An iron or stone cross-shaped finial, a ball or a weathervane rod on top of things. */
export const finial = (m: Mason, at: Triple, high: number, colour: string) => {
    m.add(new CylinderGeometry(.03, .05, high, 7), colour, [at[0], at[1] + high / 2, at[2]]);
    m.add(new SphereGeometry(.14, 10, 8), colour, [at[0], at[1] + high * .55, at[2]]);
};
