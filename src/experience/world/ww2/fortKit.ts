/* The Czechoslovak border fortifications of 1935 to 1938, in metres, the enemy towards +z: infantry blockhouses under steel
   cupolas and the small machine-gun posts between them. Concrete is shaped in rows round a plan, then painted. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, LatheGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';
import { line } from './army';

const AHEAD: Triple = [Math.PI / 2, 0, 0];
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

/** A plan with its corners rounded, as points in even steps. */
export function plan(corners: [number, number][], radius: number, step = .42) {
    const at: Vector2[] = [], n = corners.length;
    const arc: Vector2[] = [];
    corners.forEach(([x, z], i) => {
        const p = new Vector2(x, z), a = new Vector2(...corners[(i + n - 1) % n]).sub(p), b = new Vector2(...corners[(i + 1) % n]).sub(p);
        const r = Math.min(radius, a.length() * .45, b.length() * .45), from = p.clone().add(a.setLength(r)), to = p.clone().add(b.setLength(r));
        for (let k = 0; k <= 5; k++) { const t = k / 5; arc.push(new Vector2((1 - t) ** 2 * from.x + 2 * t * (1 - t) * p.x + t * t * to.x, (1 - t) ** 2 * from.y + 2 * t * (1 - t) * p.y + t * t * to.y)); }
    });
    arc.forEach((p, i) => {
        const q = arc[(i + 1) % arc.length], long = p.distanceTo(q), parts = Math.max(1, Math.round(long / step));
        for (let k = 0; k < parts; k++) at.push(p.clone().lerp(q, k / parts));
    });
    return at;
}

/** Concrete raised over a plan. `rows` are [outwards, up]; the last row is closed with a lid. */
export function cast(points: Vector2[], rows: [number, number][], paint: (x: number, y: number, z: number, out: Color, top: boolean) => void) {
    const n = points.length, out: number[] = [], tint: number[] = [], c = new Color();
    const away = points.map((_, i) => { const a = points[(i + n - 1) % n], b = points[(i + 1) % n], t = b.clone().sub(a).normalize(); return new Vector2(t.y, -t.x); });
    const area = points.reduce((s, p, i) => s + p.x * points[(i + 1) % n].y - points[(i + 1) % n].x * p.y, 0), flip = area > 0 ? 1 : -1;
    const spot = (r: number, i: number): Triple => { const k = i % n; return [points[k].x + away[k].x * rows[r][0] * flip, rows[r][1], points[k].y + away[k].y * rows[r][0] * flip]; };
    const add = (q: Triple[], top: boolean) => q.forEach(v => { out.push(...v); paint(...v, c, top); tint.push(c.r, c.g, c.b); });
    for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i < n; i++) {
        const a = spot(r, i), b = spot(r, i + 1), d = spot(r + 1, i), e = spot(r + 1, i + 1);
        add(flip > 0 ? [a, d, b, b, d, e] : [a, b, d, b, e, d], false);
    }
    const last = rows.length - 1, lid = new ShapeGeometry(new Shape(points.map((_, i) => { const [x, , z] = spot(last, i); return new Vector2(x, z); }))).toNonIndexed(), p = lid.attributes.position;
    for (let i = 0; i < p.count; i += 3) { const t = [0, 1, 2].map((k): Triple => [p.getX(i + k), rows[last][1], p.getY(i + k)]); add([t[0], t[2], t[1]], true); }
    lid.dispose();
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(out), 3));
    g.computeVertexNormals();
    // smooth over neighbours in a ring so that rounded corners read as rounded
    g.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3));
    return g;
}

/** Grey concrete under the brown and green patches the garrisons painted on, streaked by rain, mossy at the foot. */
const camouflage = (foot: string) => {
    const bare = new Color('#8f8c80'), brown = new Color('#6b5940'), green = new Color('#59633f'), ochre = new Color('#8b7a50'), moss = new Color(foot);
    return (x: number, y: number, z: number, out: Color, top: boolean) => {
        const a = Math.sin(x * .9 + Math.sin(y * 1.1 + z * .8) * 1.7) + Math.sin(z * 1.1 - y * .7 + x * .3), b = Math.sin(x * .55 - y * 1.3 + z * .6 + 2) + Math.cos(z * .9 + x * .5);
        out.copy(bare);
        if (a > .55) out.copy(green); else if (b > .7) out.copy(brown); else if (a < -1.05) out.copy(ochre);
        out.multiplyScalar(.93 + (Math.floor(y / .22) % 2 ? .05 : 0) + Math.sin(x * 7.3 + z * 5.1) * .035);
        if (!top) out.lerp(moss, Math.max(0, 1 - y / .8) * .7);
        else out.lerp(moss, .45 + Math.sin(x * 1.7 + z * 2.1) * .25);
    };
};

/** A steel bell for observers and machine gunners, let into the roof. */
function cupola(out: BufferGeometry[], [x, y, z]: Triple, tall: number) {
    const steel = '#4a4c3f', dark = '#23241f';
    const shape = [[0, tall], [.34, tall - .03], [.62, tall - .14], [.8, tall - .36], [.86, tall - .62], [.88, 0]].map(([r, h]) => new Vector2(r, h));
    out.push(piece(new LatheGeometry(shape.reverse(), 28), steel, [x, y, z]), piece(new TorusGeometry(.92, .09, 6, 28), '#7f7b6d', [x, y + .03, z], AHEAD));
    for (let i = 0; i < 5; i++) {
        const a = -.9 + i * .45, c = Math.sin(a), s = Math.cos(a), h = y + tall - .58;
        out.push(box('#565848', [.34, .26, .1], [x + c * .86, h, z + s * .86], [0, a, 0]), box(dark, [.22, .085, .12], [x + c * .885, h, z + s * .885], [0, a, 0]));
        if (i === 2) out.push(piece(pipe(.03, .62, .024, 8), dark, [x, h, z + 1.18], AHEAD), piece(new SphereGeometry(.09, 10, 8), steel, [x, h, z + .92]));
    }
}

/** A stepped firing slit with its steel shield. `turn` 0 faces the enemy. */
function slit(out: BufferGeometry[], at: Triple, turn: number, cannon: boolean) {
    const c = Math.cos(turn), s = Math.sin(turn), put = (dx: number, y: number, dz: number): Triple => [at[0] + c * dx + s * dz, at[1] + y, at[2] - s * dx + c * dz];
    const b = (colour: string, size: Triple, dx: number, y: number, dz: number) => out.push(box(colour, size, put(dx, y, dz), [0, turn, 0]));
    b('#141412', [1.5, .74, .12], 0, 0, .02);
    for (let i = 0; i < 3; i++) {
        const w = 1.72 + i * .3, h = .84 + i * .24, d = .07 + i * .1;
        b(i % 2 ? '#9a9688' : '#87837a', [w + .16, .1, .12], 0, h / 2, d); b('#6f6b61', [w + .16, .1, .12], 0, -h / 2, d);
        for (const e of [-1, 1]) b(i % 2 ? '#8f8b7d' : '#7b776c', [.12, h, .12], e * w / 2, 0, d);
    }
    b('#4d4f42', [1.02, .62, .1], 0, 0, .06);
    out.push(piece(new SphereGeometry(.17, 12, 9), '#3b3c33', put(-.14, 0, .13)));
    const nose = cannon ? .05 : .032;
    out.push(piece(pipe(nose, cannon ? 1.15 : .72, nose * .85, 10).rotateX(Math.PI / 2).rotateY(turn), '#23241f', put(-.14, 0, cannon ? .6 : .42)));
    b('#1b1b18', [.14, .1, .04], .3, .1, .12);
    // rust weeping from the shield
    for (const x of [-.4, .1, .42]) b('#6d4a33', [.05, .5, .02], x, -.78, .3);
}

/** The infantry blockhouse: a swollen front, both flanks set back under heavy ears, two steel bells on the roof. */
export function buildBlockhouse(broken = false) {
    const out: BufferGeometry[] = [], paint = camouflage('#4f5636');
    const body = plan([[-8.4, -4.4], [8.4, -4.4], [8.4, -.4], [7.2, .2], [7.2, 1.6], [9.1, 2.2], [8.2, 4.5], [4, 5.2], [-4, 5.2], [-8.2, 4.5], [-9.1, 2.2], [-7.2, 1.6], [-7.2, .2], [-8.4, -.4]], .9);
    const rows: [number, number][] = [[.1, -.4]];
    for (let y = 0; y <= 3.3; y += .33) rows.push([.05 - y * .03, y]);
    out.push(cast(body, [...rows, [.05, 3.42], [.3, 3.46], [.36, 3.62], [.34, 4.0], [.2, 4.3], [-.12, 4.46]], paint));
    for (const [x, turn, cannon] of [[-3.1, 0, false], [3.1, 0, false]] as const) slit(out, [x, 1.72, 5.17], turn, cannon);
    for (const s of [-1, 1]) slit(out, [s * 7.05, 1.75, .92], s * Math.PI / 2, true);
    cupola(out, [-3.9, 4.4, 1.2], 1.25); cupola(out, [3.7, 4.4, .4], 1.5);
    // joints where one day's pour met the next, lifting hooks, a vent and a frayed mat of turf
    for (const x of [-1.2, 1.4]) out.push(box('#6d6a5f', [.035, 3.3, .03], [x, 1.7, 5.18]));
    for (let i = 0; i < 9; i++) out.push(piece(new TorusGeometry(.09, .014, 5, 10), '#4b3a2f', [-6.4 + i * 1.6, 3.2, 5.05 - (Math.abs(i - 4) > 2 ? .35 : 0)], [0, .3, 0]));
    for (const x of [-6, -5.4, 6.2]) out.push(piece(pipe(.09, .7, .09, 10), '#55564a', [x, 4.75, -2]), piece(new SphereGeometry(.17, 10, 6, 0, 6.3, 0, 1.6), '#55564a', [x, 5.05, -2]));
    // the way in at the back, behind a grille
    out.push(box('#1d1c19', [1.3, 2.2, .14], [2.2, 1.15, -4.42]), box('#8a867a', [2.4, .34, .7], [2.2, 2.5, -4.6]), ...[-.45, -.15, .15, .45].map(x => box('#3d3e36', [.05, 2.1, .06], [2.2 + x, 1.12, -4.52])), ...[.5, 1.1, 1.7].map(y => box('#3d3e36', [1.2, .05, .06], [2.2, y, -4.53])));
    if (broken) {
        const random = mulberry32(6);
        out.push(piece(new SphereGeometry(1.5, 9, 6), '#1e1b18', [5.4, 3.1, 4.3], [0, 0, 0], [1.1, .85, .7]));
        for (let i = 0; i < 40; i++) { const a = random() * 3.1, r = 1.2 + random() * 3.4; out.push(box(['#8f8c80', '#77736a', '#a19d90'][i % 3], [.2 + random() * .8, .2 + random() * .5, .2 + random() * .7], [5.2 + Math.cos(a) * r, .1 + random() * .35, 5 + Math.sin(a) * r * .8], [random() * 3, random() * 3, random()])); }
        for (let i = 0; i < 9; i++) { const a = i * .7; out.push(line([5.4 + Math.cos(a) * .9, 3.1 + Math.sin(a) * .8, 4.9], [5.4 + Math.cos(a) * 1.7 + random() * .3, 3 + Math.sin(a) * 1.3, 5.5 + random() * .7], .022, '#5d3f2d')); }
    }
    return join(out);
}

/** The light post of 1937: one room, a rounded roof lip and two crossed fields of fire. */
export function buildPillbox() {
    const out: BufferGeometry[] = [], body = plan([[-2.5, -2], [2.5, -2], [3.1, .6], [2.2, 2.2], [-2.2, 2.2], [-3.1, .6]], .7, .36);
    const rows: [number, number][] = [[.06, -.4]];
    for (let y = 0; y <= 1.8; y += .3) rows.push([0, y]);
    out.push(cast(body, [...rows, [.02, 1.9], [.24, 1.94], [.3, 2.1], [.22, 2.38], [-.06, 2.5]], camouflage('#4f5636')));
    slit(out, [-2.72, 1.12, 1.5], -.86, false); slit(out, [2.72, 1.12, 1.5], .86, false);
    out.push(piece(pipe(.05, .6, .05, 8), '#4b4c41', [.6, 2.7, -.4]), box('#1d1c19', [.8, 1.5, .1], [-1, .8, -2.02]), box('#8a867a', [1.4, .22, .5], [-1, 1.68, -2.1]));
    return join(out);
}

/** A quick anti-tank gun low behind its shield, trails spread. */
export function buildAntiTank(paint: string) {
    const out: BufferGeometry[] = [], dark = `#${new Color(paint).offsetHSL(0, 0, -.08).getHexString()}`, iron = '#2b2c28';
    for (const s of [-1, 1]) {
        out.push(piece(new TorusGeometry(.34, .06, 8, 24), iron, [s * .62, .38, 0], [0, Math.PI / 2, 0]), piece(pipe(.09, .16, .08, 10), dark, [s * .62, .38, 0], [0, 0, Math.PI / 2]));
        for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; out.push(line([s * .62, .38, 0], [s * .62, .38 + Math.sin(a) * .32, Math.cos(a) * .32], .013, dark)); }
        out.push(line([s * .16, .44, -.1], [s * .95, .1, -2.3], .05, paint), box(dark, [.3, .3, .05], [s * .97, .1, -2.35], [.3, s * .3, 0]));
        out.push(box(paint, [.62, .66, .03], [s * .42, .74, .34], [-.2, s * .22, 0]), box(dark, [.5, .22, .025], [s * .4, .32, .36]));
    }
    out.push(piece(pipe(.04, 1.7, .028, 12), iron, [0, .72, 1.05], AHEAD), piece(pipe(.045, .1, .045, 12), iron, [0, .72, 1.86], AHEAD), box(dark, [.16, .16, .8], [0, .7, -.05]), piece(pipe(.05, 1.1, .05, 10), paint, [0, .6, .5], AHEAD));
    for (let i = 0; i < 3; i++) out.push(box('#5d5a3c', [.5, .22, .3], [1.45, .11 + (i === 2 ? .22 : 0), -1.2 - (i % 2) * .4], [0, i * .2, 0]));
    return join(out);
}

/** The village church below the forts: whitewashed tower, shingled onion dome and a steep nave. */
export function buildVillageChurch() {
    const out: BufferGeometry[] = [], wall = '#ded3ba', trim = '#c2b18f', copper = '#5b7566', slate = '#7c4536';
    out.push(box(wall, [6, 6.4, 12], [0, 3.2, -8]), box(trim, [6.3, .3, 12.3], [0, 6.4, -8]), box(trim, [6.3, .8, 12.3], [0, .4, -8]));
    for (const s of [-1, 1]) { out.push(box(slate, [4.9, .16, 12.8], [s * 1.68, 8.2, -8], [0, 0, s * -.8])); for (let i = 0; i < 4; i++) out.push(box('#33404a', [.08, 2.6, 1], [s * 3.02, 3.8, -3.8 - i * 2.8]), box(trim, [.1, .16, 1.3], [s * 3.04, 2.45, -3.8 - i * 2.8])); }
    out.push(box(wall, [3.9, 14, 3.9], [0, 7, 0]), box(trim, [4.2, .7, 4.2], [0, .35, 0]), box(trim, [4.2, .26, 4.2], [0, 8.2, 0]), box(trim, [4.4, .34, 4.4], [0, 14, 0]));
    for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2, s = Math.sin(a), c = Math.cos(a);
        out.push(box('#2f3a40', [1, 2.1, .1], [s * 1.96, 11.4, c * 1.96], [0, a, 0]), piece(new CylinderGeometry(.5, .5, .1, 16, 1, false, 0, Math.PI), '#2f3a40', [s * 1.96, 12.45, c * 1.96], [Math.PI / 2, 0, a + Math.PI / 2]), piece(new CylinderGeometry(.62, .62, .08, 24), '#e8e1cc', [s * 1.98, 9.4, c * 1.98], [Math.PI / 2, 0, a]), box('#2b2a26', [.05, .46, .12], [s * 2.02, 9.55, c * 2.02], [0, a, .3]));
    }
    out.push(piece(new LatheGeometry([[2.3, 0], [2.2, .5], [1.35, 1.1], [1.9, 2.1], [1.75, 2.9], [.7, 3.7], [.5, 4.4], [.62, 4.7], [.2, 5.5], [0, 6]].map(([x, y]) => new Vector2(x, y)), 8), copper, [0, 14.1, 0]));
    out.push(line([0, 20, 0], [0, 21.8, 0], .05, '#c9a64a'), line([-.45, 21.2, 0], [.45, 21.2, 0], .05, '#c9a64a'), box('#5d432e', [1.3, 2.5, .1], [0, 1.6, 1.97]));
    return join(out);
}

/** A shallow fire trench seen from in front: earth thrown up in a bank, with a line of turfs along its crest. */
export function buildBank(long: number) {
    const spine = new CatmullRomCurve3([new Vector3(-long / 2, 0, .4), new Vector3(-long / 5, 0, -.3), new Vector3(long / 5, 0, .35), new Vector3(long / 2, 0, -.2)]);
    const across: [number, number][] = [[1.9, -.05], [1.1, .3], [.45, .62], [0, .7], [-.35, .55], [-.5, .05]], steps = Math.round(long / .5), at: number[] = [], tint: number[] = [], index: number[] = [];
    const earth = new Color('#7a6549'), turf = new Color('#69703f'), c = new Color();
    for (let i = 0; i <= steps; i++) {
        const p = spine.getPoint(i / steps), end = Math.min(1, Math.min(i, steps - i) / 3);
        across.forEach(([z, y], k) => {
            const rough = Math.sin(i * 1.9 + k * 2.3) * .06;
            at.push(p.x + rough, Math.max(-.05, (y + rough) * end), p.z + z + rough);
            c.copy(earth).lerp(turf, k < 2 ? .75 : k === 2 ? .3 : 0).multiplyScalar(.92 + Math.sin(i * 2.7 + k) * .08);
            tint.push(c.r, c.g, c.b);
            if (i < steps && k < across.length - 1) { const a = i * across.length + k, b = a + across.length; index.push(a, b, a + 1, a + 1, b, b + 1); }
        });
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
}
