/* Puts buildings together out of walls, dressed stone and glazed sashes. Everything is in metres, fronts to +z. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, type Triple } from '../battle/machines';
import { glazing, type Pane } from './houseKit';

export interface Built {
    /** Dressed stone, plaster, woodwork and roofs, painted by its vertices. */
    stone: BufferGeometry;
    /** Walls that get courses of brick or blocks. */
    brick?: BufferGeometry;
    glass?: BufferGeometry;
}

export interface SashStyle {
    cols?: number;
    rows?: number;
    /** Colour of the sash bars. */
    frame?: string;
    /** Colour of the surround; `none` leaves only the frame. */
    trim?: string;
    head?: 'flat' | 'keystone' | 'arch' | 'pediment' | 'none';
    shutters?: string;
    panelled?: boolean;
}

/** `seed` keeps the rooms behind the windows of two buildings apart. */
export function mason(seed = 0) {
    const stone: BufferGeometry[] = [], brick: BufferGeometry[] = [], panes: Pane[] = [];

    const add = (shape: BufferGeometry, colour: string, at?: Triple, turn?: Triple, size?: Triple) => { stone.push(piece(shape, colour, at, turn, size)); };
    const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => add(new BoxGeometry(...size), colour, at, turn);
    const wall = (size: Triple, at: Triple, colour: string, turn?: Triple) => { brick.push(piece(new BoxGeometry(...size), colour, at, turn)); };
    const walls = (shape: BufferGeometry, colour: string, at?: Triple, turn?: Triple) => { brick.push(piece(shape, colour, at, turn)); };

    /** Works in the plane of one face: x along it, y up, z out of it. */
    const face = (origin: Triple, turn = 0) => {
        const c = Math.cos(turn), s = Math.sin(turn);
        const spot = (x: number, y: number, z: number): Triple => [origin[0] + c * x + s * z, origin[1] + y, origin[2] - s * x + c * z];
        const bar = (w: number, h: number, d: number, x: number, y: number, z: number, colour: string, lean = 0) => {
            const g = new BoxGeometry(w, h, d);
            if (lean) g.rotateZ(lean);
            add(g, colour, spot(x, y, z), [0, turn, 0]);
        };
        const put = (shape: BufferGeometry, colour: string, x: number, y: number, z: number) => add(shape, colour, spot(x, y, z), [0, turn, 0]);

        /** A sash window with its middle at x, y. */
        const sash = (x: number, y: number, w: number, h: number, { cols = 3, rows = 4, frame = '#efeadd', trim = '#e4dccb', head = 'flat', shutters, panelled = false }: SashStyle = {}) => {
            const [px, py, pz] = spot(x, y, .02);
            panes.push({ x: px, y: py, z: pz, w, h, turn });
            const t = .09;
            for (const k of [-1, 1]) bar(t, h + t, .1, x + k * (w / 2), y, .05, frame);
            bar(w + t, t, .1, x, y + h / 2, .05, frame);
            bar(w + t, t * 1.2, .11, x, y, .05, frame);
            for (let i = 1; i < cols; i++) bar(.032, h, .05, x - w / 2 + w * i / cols, y, .04, frame);
            for (let j = 1; j < rows; j++) if (j * 2 !== rows) bar(w, .032, .05, x, y - h / 2 + h * j / rows, .04, frame);
            if (trim !== 'none') {
                bar(w + .46, .13, .3, x, y - h / 2 - .1, .12, trim);
                for (const k of [-1, 1]) bar(.15, h + .1, .12, x + k * (w / 2 + .11), y, .05, trim);
                if (head === 'arch') {
                    const fan = new TorusGeometry(w / 2 + .1, .09, 5, 18, Math.PI);
                    put(fan, trim, x, y + h / 2, .08);
                    const lunette = new CylinderGeometry(w / 2 + .04, w / 2 + .04, .04, 18, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2);
                    put(lunette, '#26323a', x, y + h / 2, .01);
                    for (const a of [.5, 1.05, 1.57, 2.09, 2.64]) { const g = new BoxGeometry(w / 2, .03, .05).translate(w / 4, 0, 0).rotateZ(a); put(g, frame, x, y + h / 2, .05); }
                    bar(.2, .3, .2, x, y + h / 2 + w / 2 + .12, .1, trim);
                } else if (head !== 'none') {
                    bar(w + .4, .24, .13, x, y + h / 2 + .17, .06, trim);
                    if (head === 'keystone') for (const [k, l] of [[-.55, .24], [0, .34], [.55, .24]]) bar(.2, l, .17, x + k * w * .5, y + h / 2 + .19, .08, trim, -k * .3);
                    if (head === 'pediment') {
                        bar(w + .8, .1, .34, x, y + h / 2 + .36, .16, trim);
                        for (const k of [-1, 1]) bar(w / 2 + .46, .1, .34, x + k * (w / 4 + .19), y + h / 2 + .57, .16, trim, -k * .42);
                    }
                }
                if (panelled) bar(w + .1, .5, .06, x, y - h / 2 - .5, .03, trim);
            }
            if (shutters) for (const k of [-1, 1]) {
                const sx = x + k * (w * .77 + .2);
                bar(w * .5, h + .06, .06, sx, y, .07, shutters);
                for (const v of [-.25, .25]) bar(w * .38, h * .42, .03, sx, y + h * v, .11, shutters);
            }
        };

        /** A panelled door between pilasters, with a light above it. */
        const door = (x: number, w: number, h: number, { paint = '#33473f', trim = '#e9e2d2', arched = true, pediment = true, steps = 3 }: { paint?: string; trim?: string; arched?: boolean; pediment?: boolean; steps?: number } = {}) => {
            const up = steps * .16;
            for (let i = 0; i < steps; i++) bar(w + 1.5 - i * .1, .16, .4 * (steps - i) + .5, x, .08 + i * .16, .2 * (steps - i) + .2, '#a89d8b');
            bar(w, h, .1, x, up + h / 2, .06, paint);
            for (const u of [-1, 1]) for (const [v, tall] of [[.18, .24], [.5, .28], [.83, .2]]) {
                bar(w * .36, h * tall, .05, x + u * w * .23, up + h * v, .12, paint);
                bar(w * .27, h * tall - .16, .05, x + u * w * .23, up + h * v, .145, paint);
            }
            add(new SphereGeometry(.045, 8, 6), '#b8964e', spot(x + w * .4, up + h * .46, .17));
            for (const k of [-1, 1]) {
                bar(.26, h + .5, .2, x + k * (w / 2 + .17), up + h / 2 + .2, .1, trim);
                bar(.36, .14, .28, x + k * (w / 2 + .17), up + h + .5, .13, trim);
                bar(.36, .2, .28, x + k * (w / 2 + .17), up + .1, .13, trim);
            }
            const top = up + h + .58;
            bar(w + 1, .22, .36, x, top + .1, .16, trim);
            if (arched) {
                const [px, py, pz] = spot(x, up + h + .24, .05);
                panes.push({ x: px, y: py, z: pz, w: w - .1, h: .42, turn });
                for (let i = 1; i < 5; i++) bar(.03, .42, .04, x - w / 2 + w * i / 5, up + h + .24, .07, trim);
            }
            if (pediment) {
                bar(w + 1.2, .12, .5, x, top + .26, .24, trim);
                for (const k of [-1, 1]) bar(w / 2 + .75, .13, .5, x + k * (w / 4 + .26), top + .52, .24, trim, -k * .42);
                bar(w * .7, .24, .1, x, top + .42, .08, trim);
            }
        };
        return { bar, put, sash, door, spot };
    };

    /** A stepped cornice running round a box of this width and depth; `y` is its top. */
    const cornice = (wide: number, deep: number, y: number, at: [number, number], colour: string, blocks = true) => {
        const [x, z] = at;
        for (const [drop, tall, out] of [[.09, .18, .5], [.27, .18, .36], [.6, .14, .16]]) box([wide + out * 2, tall, deep + out * 2], [x, y - drop, z], colour);
        if (!blocks) return;
        for (const s of [-1, 1]) {
            for (let i = 0, n = Math.round(wide / .5); i < n; i++) box([.18, .16, .26], [x - wide / 2 + (i + .5) * wide / n, y - .44, z + s * (deep / 2 + .13)], colour);
            for (let i = 0, n = Math.round(deep / .5); i < n; i++) box([.26, .16, .18], [x + s * (wide / 2 + .13), y - .44, z - deep / 2 + (i + .5) * deep / n], colour);
        }
    };

    /** Corner stones, long and short by turns. */
    const quoins = (wide: number, deep: number, from: number, to: number, at: [number, number], colour: string) => {
        const n = Math.round((to - from) / .42), step = (to - from) / n;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < n; i++) {
            const a = i % 2 ? .62 : .4, b = i % 2 ? .4 : .62;
            box([a, step - .035, b], [at[0] + sx * (wide / 2 + .035 - a / 2), from + (i + .5) * step, at[1] + sz * (deep / 2 + .035 - b / 2)], colour);
        }
    };

    /** Turned balusters under a rail, from one point to another. */
    const balustrade = (from: [number, number], to: [number, number], y: number, colour: string, high = 1) => {
        const dx = to[0] - from[0], dz = to[1] - from[1], long = Math.hypot(dx, dz), turn = -Math.atan2(dz, dx), n = Math.max(2, Math.round(long / .27));
        const mid = (h: number): Triple => [(from[0] + to[0]) / 2, y + h, (from[1] + to[1]) / 2];
        box([long, .12, .26], mid(high - .06), colour, [0, turn, 0]);
        box([long, .14, .28], mid(.07), colour, [0, turn, 0]);
        for (let i = 0; i < n; i++) {
            const t = (i + .5) / n;
            add(new LatheGeometry([[.05, 0], [.085, .2], [.09, .32], [.045, .55], [.06, .72], [.045, .74]].map(([r, h]) => new Vector2(r, h * (high - .2) / .74)), 6), colour, [from[0] + dx * t, y + .13, from[1] + dz * t]);
        }
        for (const [x, z] of [from, to]) { box([.36, high + .06, .36], [x, y + high / 2, z], colour); box([.46, .1, .46], [x, y + high + .06, z], colour); }
    };

    /** A round column on a base; ionic ones carry scrolls. */
    const column = (at: Triple, high: number, radius: number, colour: string, order: 'doric' | 'ionic' = 'doric', turn = 0) => {
        const [x, y, z] = at;
        box([radius * 2.7, radius * .35, radius * 2.7], [x, y + radius * .18, z], colour, [0, turn, 0]);
        add(new TorusGeometry(radius * 1.08, radius * .2, 7, 22), colour, [x, y + radius * .5, z], [Math.PI / 2, 0, 0]);
        add(new CylinderGeometry(radius * .84, radius, high - radius * 1.3, 24), colour, [x, y + high / 2, z]);
        add(new CylinderGeometry(radius * 1.1, radius * .86, radius * .3, 20), colour, [x, y + high - radius * .55, z]);
        box([radius * 2.5, radius * .36, radius * 2.5], [x, y + high - radius * .18, z], colour, [0, turn, 0]);
        if (order === 'ionic') for (const k of [-1, 1]) for (const f of [-1, 1]) {
            const c = Math.cos(turn), s = Math.sin(turn), u = k * radius * 1.05, v = f * radius * .9;
            const g = new TorusGeometry(radius * .27, radius * .13, 6, 14);
            add(g, colour, [x + c * u + s * v, y + high - radius * .62, z - s * u + c * v], [0, turn, 0]);
        }
    };

    /** A pitched roof with its ridge along x. `hip` draws the ends in. */
    const roof = (wide: number, deep: number, up: number, at: Triple, colour: string, hip = 0, over = .45) => {
        const [x, y, z] = at, w = wide / 2 + over, d = deep / 2 + over, r = w - hip;
        const g = new BoxGeometry(1, 1, 1), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0; p.setXYZ(i, Math.sign(p.getX(i)) * (top ? r : w), top ? up : 0, top ? Math.sign(p.getZ(i)) * .06 : Math.sign(p.getZ(i)) * d); }
        g.computeVertexNormals();
        add(g, colour, [x, y, z]);
        // raised lines of slates, enough to catch the light
        const slope = Math.hypot(d, up), n = Math.round(slope / .42), lean = Math.atan2(up, d);
        for (const s of [-1, 1]) for (let i = 1; i < n; i++) {
            const t = i / n;
            box([(w + (r - w) * t) * 2, .025, .06], [x, y + up * t + .012, z + s * d * (1 - t)], colour, [s * lean, 0, 0]);
        }
        box([r * 2, .12, .22], [x, y + up + .03, z], colour);
    };

    const chimney = (at: Triple, high: number, colour: string, wide = .9, deep = 1.5, pots = 3) => {
        const [x, y, z] = at;
        wall([wide, high, deep], [x, y + high / 2, z], colour);
        wall([wide + .16, .3, deep + .16], [x, y + high - .28, z], colour);
        box([wide + .28, .12, deep + .28], [x, y + high, z], '#a99b86');
        for (let i = 0; i < pots; i++) add(new CylinderGeometry(.13, .16, .55, 9), '#a8603f', [x, y + high + .3, z + (i - (pots - 1) / 2) * deep / pots]);
    };

    /** A flat gable of this width and height, `thick` deep, standing at the middle of its foot. */
    const gable = (wide: number, up: number, thick: number, at: Triple, colour: string, turn = 0, asBrick = false) => {
        const g = new ExtrudeGeometry(new Shape([new Vector2(-wide / 2, 0), new Vector2(wide / 2, 0), new Vector2(0, up)]), { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2);
        (asBrick ? walls : add)(g, colour, at, [0, turn, 0]);
    };

    const urn = (at: Triple, scale: number, colour: string) => add(new LatheGeometry([[0, 0], [.3, 0], [.3, .12], [.1, .22], [.12, .36], [.34, .62], [.38, .86], [.26, 1], [.3, 1.06], [.12, 1.2], [.09, 1.34], [.12, 1.42], [0, 1.56]].map(([r, h]) => new Vector2(r * scale, h * scale)), 14), colour, at);
    const spire = (at: Triple, radius: number, high: number, sides: number, colour: string) => add(new ConeGeometry(radius, high, sides), colour, [at[0], at[1] + high / 2, at[2]], [0, Math.PI / sides, 0]);

    const done = (metre = 1): Built => {
        const out: Built = { stone: join(stone).scale(metre, metre, metre) };
        if (brick.length) out.brick = join(brick).scale(metre, metre, metre);
        if (panes.length) out.glass = glazing(panes, seed * 211).scale(metre, metre, metre);
        return out;
    };
    return { add, box, wall, walls, face, cornice, quoins, balustrade, column, roof, chimney, gable, urn, spire, panes, done };
}
