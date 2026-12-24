/* The great buildings of Paris, Berlin and Munich in metres, fronts to +z. */
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import type { Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';
import type { Courses } from '../masonry';
import { finial, lion, pierced, profile, quadriga, statue, strut, voussoirs, type Face, type Mason } from './ornament';

/** Big sandstone blocks with thin joints. */
export const SANDSTONE: Courses = { mortar: '#8d8370', course: 1.05, long: 2.1, flemish: false, vary: .2, joint: .026 };

/** A strip of wall between two windows with a base and a capital. */
export function pilaster(face: Face, x: number, y: number, high: number, wide: number, colour: string, out = .2) {
    face.bar(wide, high, out, x, y + high / 2, out / 2, colour);
    face.bar(wide * 1.3, high * .035 + .12, out + .14, x, y + .15, out / 2 + .06, colour);
    face.bar(wide * 1.18, .14, out + .1, x, y + high - .62, out / 2 + .04, colour);
    face.bar(wide * 1.32, .3, out + .16, x, y + high - .3, out / 2 + .07, colour);
    face.bar(wide * 1.46, .12, out + .26, x, y + high - .07, out / 2 + .11, colour);
}

/** A low gable over a portico with its raking cornices. */
export function pediment(m: Mason, wide: number, up: number, deep: number, at: Triple, colour: string) {
    const [x, y, z] = at, lean = Math.atan2(up, wide / 2), slope = Math.hypot(up, wide / 2);
    m.gable(wide - .3, up - .1, deep - .5, at, colour);
    for (const s of [-1, 1]) {
        m.add(new BoxGeometry(slope + .3, .26, deep + .4).rotateZ(-s * lean), colour, [x + s * wide / 4, y + up / 2 + .1, z]);
        m.add(new BoxGeometry(slope, .16, deep + .1).rotateZ(-s * lean), colour, [x + s * wide / 4, y + up / 2 - .12, z]);
    }
}

export const REICHSTAG_METRE = 2;
/** Points of the glass dome, [half side, height above its foot]. */
export const CUPOLA: [number, number][] = Array.from({ length: 15 }, (_, i) => { const t = i / 14 * 1.36; return [6.3 * Math.cos(t) ** .72, 7.4 * Math.sin(t)]; });
export const CUPOLA_FOOT = 18.9;

/** The Reichstag of 1894: corner towers, a templed front, and the iron cage of the dome; its glass is drawn apart. */
export function buildReichstag(): Built {
    const m = mason(41), W = 48, D = 23, H = 12.9, f = D / 2, stone = '#b3a78d', dark = '#998d75', pale = '#c3b79d', iron = '#4a5553';
    m.wall([W, H, D], [0, H / 2, 0], stone);
    m.box([W + .5, 1, D + .5], [0, .5, 0], dark); m.box([W + .36, .3, D + .36], [0, 4.15, 0], pale);
    m.cornice(W, D, H, [0, 0], pale);
    m.box([W + .3, .3, D + .3], [0, H - 1.3, 0], pale);
    m.roof(W - 10, D - 6, 1.6, [0, H, 0], '#6d7a70', 6, 0);

    const bay = (face: Face, x: number) => {
        face.sash(x, 2.55, 1.35, 1.9, { cols: 2, rows: 3, head: 'keystone', trim: pale, frame: '#5b5347' });
        face.sash(x, 7.1, 1.7, 3.6, { cols: 3, rows: 6, head: 'arch', trim: pale, frame: '#5b5347' });
        voussoirs(face, x, 8.9, 1, pale, { count: 9, wide: .3 });
        face.bar(2.5, .9, .16, x, 4.75, .1, pale);
        for (let i = -3; i <= 3; i++) face.bar(.14, .62, .14, x + i * .3, 4.75, .2, dark);
    };
    const run = (face: Face, xs: number[], gap: number) => {
        for (const x of xs) bay(face, x);
        for (const x of [...xs.map(x => x - gap / 2), xs[xs.length - 1] + gap / 2]) pilaster(face, x, 4.3, 7.2, .72, pale, .42);
    };
    const front = m.face([0, 0, f]), back = m.face([0, 0, -f], Math.PI);
    for (const s of [-1, 1]) run(front, [10.4, 13.1, 15.7].map(x => x * s).sort((a, b) => a - b), 2.65);
    run(back, [-14.4, -11.5, -8.6, -5.7, -2.8, 0, 2.8, 5.7, 8.6, 11.5, 14.4], 2.85);
    for (const s of [-1, 1]) run(m.face([s * W / 2, 0, 0], s * Math.PI / 2), [-5.6, -2.8, 0, 2.8, 5.6], 2.8);
    for (const s of [-1, 1]) m.balustrade([s * 9, f - .3], [s * 16.4, f - .3], H, pale, 1.1);
    for (const s of [-1, 1]) m.balustrade([s * (W / 2 - .3), -7.5], [s * (W / 2 - .3), 7.5], H, pale, 1.1);

    // four corner towers with an attic, statues and obelisks
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const x = sx * 20.5, z = sz * 11.5, T = 18.2;
        m.wall([8.2, T, 8.2], [x, T / 2, z], stone);
        m.box([8.8, 1.1, 8.8], [x, .55, z], dark); m.box([8.6, .3, 8.6], [x, 4.15, z], pale);
        m.cornice(8.2, 8.2, 13.2, [x, z], pale); m.cornice(8.2, 8.2, T, [x, z], pale);
        m.quoins(8.2, 8.2, 1.1, 4, [x, z], pale);
        for (const turn of [0, 1, 2, 3].map(i => i * Math.PI / 2)) {
            const face = m.face([x + Math.sin(turn) * 4.1, 0, z + Math.cos(turn) * 4.1], turn);
            const outer = turn === 0 ? sz > 0 : turn === Math.PI ? sz < 0 : turn < 2 ? sx > 0 : sx < 0;
            if (outer) {
                face.sash(0, 2.5, 1.7, 2, { cols: 3, rows: 3, head: 'keystone', trim: pale, frame: '#5b5347' });
                face.sash(0, 7.3, 2.1, 4.2, { cols: 3, rows: 7, head: 'arch', trim: pale, frame: '#5b5347' });
                voussoirs(face, 0, 9.4, 1.2, pale, { count: 11, wide: .36 });
                for (const u of [-3.3, -1.95, 1.95, 3.3]) pilaster(face, u, 4.3, 7.6, .78, pale, .46);
            }
            for (const u of [-2.1, 0, 2.1]) face.sash(u, 15.4, 1.05, 2.2, { cols: 2, rows: 3, trim: pale, frame: '#5b5347' });
            for (const u of [-3.4, -1.05, 1.05, 3.4]) face.bar(.5, 3.7, .3, u, 15.3, .15, pale);
        }
        m.box([6.6, 1, 6.6], [x, T + .5, z], stone); m.box([6.9, .2, 6.9], [x, T + 1.05, z], pale);
        for (const u of [-1, 1]) for (const v of [-1, 1]) {
            m.box([.9, 1.1, .9], [x + u * 3.7, T + .55, z + v * 3.7], pale);
            statue(m, [x + u * 3.7, T + 1.1, z + v * 3.7], 2.4, '#a89c84', Math.atan2(u, v), u + v * 2 + 6);
        }
    }

    // the temple front over a broad stair
    const deck = 1.2, z0 = 16;
    m.box([18.4, deck, 9.6], [0, deck / 2, 12.6], dark);
    for (let i = 0; i < 8; i++) m.box([18.2, deck / 8, .42 * (8 - i)], [0, deck / 16 + i * deck / 8, 17.4 + .21 * (8 - i)], i % 2 ? pale : stone);
    for (const s of [-1, 1]) { m.box([1.3, 1.9, 4.2], [s * 9.8, .95, 19], stone); m.box([1.6, .2, 4.5], [s * 9.8, 1.98, 19], pale); lion(m, [s * 9.8, 2.08, 19], '#5f6d60', 1.1); }
    for (let i = 0; i < 6; i++) {
        const x = -6.5 + i * 2.6;
        m.column([x, deck, z0], 10.1, .6, pale, 'ionic');
        for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; m.box([.07, 8.2, .07], [x + Math.sin(a) * .55, deck + 5.1, z0 + Math.cos(a) * .55], dark, [0, a, 0]); }
        m.add(new TorusGeometry(.6, .13, 6, 20).rotateX(Math.PI / 2), pale, [x, deck + 8.95, z0]);
    }
    m.box([16.6, 1.5, 5.2], [0, 12.1, 13.9], pale); m.box([17, .24, 5.6], [0, 11.42, 13.9], pale); m.box([17.6, .26, 6.2], [0, 12.98, 13.9], pale);
    for (let i = 0; i < 30; i++) m.box([.24, .18, .24], [-8.2 + i * .565, 12.78, 16.68], pale);
    pediment(m, 17.6, 3.3, 5.4, [0, 13.1, 14], pale);
    // figures and a shield in the gable
    const relief = '#a4987f';
    m.add(new SphereGeometry(.85, 16, 12).scale(1, 1.1, .3), relief, [0, 14.4, 16.6]);
    m.box([1.4, .26, .2], [0, 15.4, 16.6], relief);
    for (const s of [-1, 1]) for (const [x, h] of [[1.55, 1.75], [2.7, 1.45], [3.9, 1.15], [5.1, .85]]) statue(m, [s * x, 13.22, 16.45], h, relief, 0, x | 0);
    m.box([3.4, 1, 2.2], [0, 16.7, 13.4], stone); statue(m, [0, 17.2, 13.4], 3.6, '#5f7566', 0, 3);
    const porch = m.face([0, 0, 11.52]);
    for (const x of [-5.2, 0, 5.2]) {
        porch.sash(x, 8.2, 1.9, 3.2, { cols: 3, rows: 5, head: 'arch', trim: pale, frame: '#5b5347' });
        porch.bar(2.5, 4.4, .2, x, deck + 2.2, .12, pale); porch.bar(1.9, 3.9, .16, x, deck + 1.95, .2, '#46382b');
        for (const u of [-.48, .48]) for (const y of [1, 2.9]) porch.bar(.7, 1.6, .06, x + u, deck + y, .3, '#594838');
    }

    // the square base of the dome, its iron ribs and the lantern
    m.wall([14, 5.6, 14], [0, H + 2.8, 0], stone); m.cornice(14, 14, CUPOLA_FOOT - .2, [0, 0], pale, false);
    m.box([14.4, .4, 14.4], [0, H + .9, 0], pale);
    for (const turn of [0, 1, 2, 3].map(i => i * Math.PI / 2)) {
        const c = Math.cos(turn), s = Math.sin(turn), face = m.face([s * 7, 0, c * 7], turn);
        for (const x of [-4.5, -1.5, 1.5, 4.5]) face.sash(x, 15.9, 1.6, 2.2, { cols: 3, rows: 4, head: 'arch', trim: pale, frame: iron });
        for (const x of [-6.2, -3, 0, 3, 6.2]) face.bar(.6, 4.4, .3, x, 16.1, .15, pale);
        const at = (u: number, i: number, out = .04): Triple => { const [r, y] = CUPOLA[i], x = u * r, z = r + out; return [c * x + s * z, CUPOLA_FOOT + y, -s * x + c * z]; };
        for (let k = -4; k <= 4; k++) for (let i = 0; i < 14; i++) strut(m, at(k / 4, i), at(k / 4, i + 1), Math.abs(k) === 4 ? .34 : k % 2 ? .09 : .16, iron);
        for (let i = 0; i < 14; i++) strut(m, at(-1, i), at(1, i), i ? .08 : .3, iron);
        statue(m, [s * 7.2 + c * 7.2, CUPOLA_FOOT - .2, c * 7.2 - s * 7.2], 2.2, '#a89c84', turn + Math.PI / 4, turn | 0);
    }
    const crown = CUPOLA_FOOT + 7.2;
    m.box([3, .3, 3], [0, crown, 0], iron);
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.column([x, crown + .1, z], 2, .14, '#8d8a70');
    m.box([2.7, .24, 2.7], [0, crown + 2.2, 0], iron);
    m.add(new LatheGeometry([[1.3, 0], [1.15, .5], [.6, 1], [.4, 1.3], [.5, 1.5], [.2, 1.9], [0, 2]].map(([r, h]) => new Vector2(r, h)), 16), '#a58c4a', [0, crown + 2.3, 0]);
    return m.done(REICHSTAG_METRE);
}

export const SCHLOSS_METRE = 1.5;
/** The Berlin palace: a long baroque front with a triumphal arch for a gate and the chapel dome above it. */
export function buildSchloss(): Built {
    const m = mason(43), W = 60, D = 26.7, H = 14.6, f = D / 2, stone = '#bda988', pale = '#d6c5a3', dark = '#a08d6e', copper = '#5c7a6c', gold = '#b08d45';
    m.wall([W, H, D], [0, H / 2, 0], stone);
    m.box([W + .5, .8, D + .5], [0, .4, 0], dark);
    for (let y = 1; y < 3.4; y += .5) m.box([W + .16, .42, D + .16], [0, y + .1, 0], '#c4b190');
    m.cornice(W, D, 3.9, [0, 0], pale, false); m.box([W + .24, .2, D + .24], [0, 7.4, 0], pale);
    m.cornice(W, D, H, [0, 0], pale); m.box([W + .3, .3, D + .3], [0, H - 1.25, 0], pale);
    const front = m.face([0, 0, f]), frame = '#e6dcc4';
    for (let i = -12; i <= 12; i++) {
        const x = i * 2.36;
        if (Math.abs(i) < 4) continue;
        front.sash(x, 2.2, 1.05, 1.7, { cols: 2, rows: 3, head: 'keystone', trim: pale, frame });
        front.sash(x, 5.65, 1.15, 2.2, { cols: 2, rows: 4, head: i % 2 ? 'pediment' : 'keystone', trim: pale, frame });
        front.sash(x, 9.35, 1.2, 2.5, { cols: 2, rows: 5, head: i % 2 ? 'keystone' : 'pediment', trim: pale, frame });
        front.sash(x, 12.45, 1.05, 1.2, { cols: 2, rows: 2, trim: pale, frame });
        if (i % 3 === 0) { pilaster(front, x + 1.18, 3.9, 9.4, .6, pale, .34); pilaster(front, x - 1.18, 3.9, 9.4, .6, pale, .34); }
    }
    for (const s of [-1, 1]) {
        const side = m.face([s * W / 2, 0, 0], s * Math.PI / 2);
        for (let i = -4; i <= 4; i++) { side.sash(i * 2.7, 5.65, 1.15, 2.2, { cols: 2, rows: 4, head: 'pediment', trim: pale, frame }); side.sash(i * 2.7, 9.35, 1.2, 2.5, { cols: 2, rows: 5, head: 'keystone', trim: pale, frame }); side.sash(i * 2.7, 2.2, 1.05, 1.7, { cols: 2, rows: 3, trim: pale, frame }); }
        m.balustrade([s * 8.4, f - .2], [s * (W / 2 - .2), f - .2], H, pale, 1.05);
        for (let i = 0; i < 5; i++) { const x = s * (10.4 + i * 4.7); m.box([.7, 1.15, .7], [x, H + .57, f - .2], pale); statue(m, [x, H + 1.15, f - .2], 2, '#b5a384', 0, i); }
    }
    m.roof(W - 2, D - 3, 1.6, [0, H, 0], '#6a746e', 5, 0);

    // the gate: a Roman triumphal arch four columns wide
    const P = 15.6, gz = f + 1.05, fz = gz + 1.35;
    m.add(pierced(P, 9.9, 2.7, [{ x: 0, wide: 4.6, spring: 4.3 }, { x: -4.95, wide: 1.9, spring: 3 }, { x: 4.95, wide: 1.9, spring: 3 }]), '#cbb894', [0, 0, gz]);
    m.box([P - .6, 9.6, .3], [0, 4.8, f - .1], '#3a3128');
    const gate = m.face([0, 0, fz]);
    voussoirs(gate, 0, 4.3, 2.3, pale, { count: 17, wide: .55, deep: .26 });
    for (const x of [-4.95, 4.95]) { voussoirs(gate, x, 3, .95, pale, { count: 9, wide: .32 }); gate.bar(2.2, 1.7, .12, x, 6.1, .08, pale); gate.bar(1.8, 1.3, .1, x, 6.1, .15, '#a8987a'); statue(m, [x, 5.5, fz + .16], 1.15, pale, 0, x > 0 ? 1 : 2); }
    for (const x of [-1.15, 1.15]) {
        m.box([2.2, 5.9, .14], [x, 2.95, gz - .5], '#4b3829');
        for (const y of [1, 2.8, 4.5]) { m.box([1.7, 1.3, .08], [x, y, gz - .41], '#5d4735'); m.add(new SphereGeometry(.12, 10, 8), gold, [x, y, gz - .35]); }
    }
    for (const x of [-7, -3.1, 3.1, 7]) {
        m.box([1.5, 1.4, 1.5], [x, .7, fz + .5], pale); m.box([1.7, .18, 1.7], [x, 1.45, fz + .5], pale);
        m.column([x, 1.5, fz + .5], 7.4, .48, '#d2c09c', 'ionic');
    }
    m.box([P + 1, .7, 4], [0, 9.3, gz + .3], pale); m.box([P + .8, .7, 3.8], [0, 9.95, gz + .3], '#cbb894'); m.box([P + 1.7, .26, 4.6], [0, 10.4, gz + .3], pale);
    for (let i = 0; i < 28; i++) m.box([.24, .2, .24], [-P / 2 + (i + .5) * P / 28, 10.2, gz + 2.45], pale);
    m.box([P, 3.9, 3.2], [0, 12.4, gz], '#cbb894'); m.box([P + .8, .3, 3.9], [0, 14.4, gz], pale); m.box([P + .4, .2, 3.6], [0, 10.7, gz], pale);
    const attic = m.face([0, 0, gz + 1.6]);
    for (const x of [-7, -3.1, 3.1, 7]) { attic.bar(.9, 3.5, .3, x, 12.5, .15, pale); m.box([.9, .8, .9], [x, 14.9, gz + 1.2], pale); statue(m, [x, 15.3, gz + 1.2], 2.3, '#b5a384', 0, x > 0 ? 2 : 4); }
    for (const x of [-5.05, 5.05]) { attic.bar(2.6, 2.4, .1, x, 12.5, .05, pale); attic.bar(2.2, 2, .08, x, 12.5, .1, '#a8987a'); for (const u of [-.6, 0, .6]) statue(m, [x + u, 11.6, gz + 1.74], 1.4, pale, 0, u > 0 ? 1 : 2); }
    // an oval shield under a crown
    m.add(new SphereGeometry(1, 24, 16).scale(1.5, 1.25, .35), gold, [0, 12.35, gz + 1.7]); m.add(new TorusGeometry(1, .13, 8, 32).scale(1.6, 1.35, 1), pale, [0, 12.35, gz + 1.75]);
    for (const s of [-1, 1]) m.add(new TorusGeometry(.75, .14, 7, 16, Math.PI * 1.1), pale, [s * 1.75, 12.1, gz + 1.7], [0, 0, s * -1.2]);
    m.add(new CylinderGeometry(.62, .5, .5, 12), gold, [0, 13.9, gz + 1.75]);

    // the chapel dome
    const dz = 8.67, y0 = H + .4, R = 5.1;
    m.add(new CylinderGeometry(R + .7, R + 1, 1.3, 8), stone, [0, y0 + .65, dz], [0, Math.PI / 8, 0]);
    m.add(new CylinderGeometry(R - .2, R - .2, 4.4, 40), '#cbb894', [0, y0 + 3.4, dz]);
    for (let i = 0; i < 16; i++) {
        const a = (i + .5) * Math.PI / 8, s = Math.sin(a), c = Math.cos(a), leaf = m.face([s * (R - .2), y0, dz + c * (R - .2)], a);
        m.column([s * (R + .25), y0 + 1.3, dz + c * (R + .25)], 3.6, .2, pale, 'doric', a);
        const b = i * Math.PI / 8; m.face([Math.sin(b) * (R - .2), y0, dz + Math.cos(b) * (R - .2)], b).sash(0, 3.1, .85, 2.1, { cols: 2, rows: 4, head: 'arch', trim: pale, frame });
        leaf.bar(.5, 3.6, .1, 0, 3.1, .05, pale);
    }
    for (const [r, y, h] of [[R + .55, 5.1, .36], [R + .8, 5.4, .2], [R + .4, 5.65, .4]]) m.add(new CylinderGeometry(r, r, h, 48), pale, [0, y0 + y, dz]);
    const shell = (t: number): [number, number] => [(R + .05) * Math.cos(t * 1.4) ** .85, 6 * Math.sin(t * 1.4)], foot = y0 + 5.8;
    m.add(new LatheGeometry(Array.from({ length: 20 }, (_, i) => new Vector2(...shell(i / 19))), 48), copper, [0, foot, dz]);
    for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, s = Math.sin(a), c = Math.cos(a);
        for (let k = 0; k < 10; k++) { const [r0, h0] = shell(k / 10), [r1, h1] = shell((k + 1) / 10); strut(m, [s * (r0 + .03), foot + h0, dz + c * (r0 + .03)], [s * (r1 + .03), foot + h1, dz + c * (r1 + .03)], .2 - k * .008, k % 5 ? '#7d9384' : gold); }
        if (i % 2 === 0) { const [r, h] = shell(.24), q = a + Math.PI / 16, x = Math.sin(q) * r, z = Math.cos(q) * r; m.add(new TorusGeometry(.4, .1, 7, 16).rotateX(-.35), gold, [x, foot + h, dz + z], [0, q, 0]); m.add(new CylinderGeometry(.36, .36, .06, 14).rotateX(Math.PI / 2 - .35), '#25302f', [x, foot + h, dz + z], [0, q, 0]); }
    }
    m.add(new CylinderGeometry(1, 1.2, .3, 20), pale, [0, foot + 5.95, dz]);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; m.add(new CylinderGeometry(.08, .08, 1.1, 7), gold, [Math.sin(a) * .72, foot + 6.5, dz + Math.cos(a) * .72]); }
    m.add(new CylinderGeometry(.95, .95, .14, 20), gold, [0, foot + 7, dz]); m.add(new SphereGeometry(.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), copper, [0, foot + 7.05, dz]);
    return m.done(SCHLOSS_METRE);
}

export const LOUIS_METRE = 1.35;
/** One of the twin palaces on the Place Louis XV: an arcade, a two-storey colonnade and a templed pavilion at each end. */
export function buildColonnade(): Built {
    const m = mason(47), W = 22, D = 6, H = 11.6, f = D / 2, stone = '#c9b795', pale = '#dccdaf', base = 4;
    m.box([W, H, D - 2], [0, H / 2, -1], stone);
    const bays = 7, step = 2.05, holes = Array.from({ length: bays }, (_, i) => ({ x: (i - 3) * step, wide: 1.25, spring: 2.4 }));
    m.add(pierced(bays * step + .2, base, .8, holes), stone, [0, 0, f - .4]);
    m.box([bays * step, .1, 2], [0, base - .1, f - 1], pale);
    const arcade = m.face([0, 0, f]), hall = m.face([0, 0, f - 2]);
    for (let y = .5; y < 2.4; y += .48) for (let i = 0; i <= bays; i++) arcade.bar(.76, .4, .1, (i - bays / 2) * step, y, .03, pale);
    for (const { x } of holes) {
        voussoirs(arcade, x, 2.4, .62, pale, { count: 9, wide: .34, deep: .14, z: .05 });
        hall.sash(x, 1.9, 1, 2.8, { cols: 2, rows: 5, trim: 'none' });
        hall.sash(x, 6.1, .95, 2.3, { cols: 2, rows: 5, head: 'pediment', trim: pale }); hall.sash(x, 8.9, .9, 1, { cols: 2, rows: 2, trim: pale });
    }
    m.box([bays * step + .3, .3, 1.1], [0, base + .05, f - .35], pale);
    for (let i = 0; i <= bays; i++) if (i && i < bays) m.column([(i - bays / 2) * step, base + .2, f - .5], 5.9, .33, pale, 'ionic');
    for (let i = 0; i < bays; i++) m.balustrade([(i - 3.5) * step + .35, f - .3], [(i - 2.5) * step - .35, f - .3], base + .2, pale, .75);
    m.box([W, .75, D], [0, 10.5, 0], pale); m.cornice(W, D, H, [0, 0], pale);
    m.balustrade([-7, f - .1], [7, f - .1], H, pale, .9);
    for (const s of [-1, 1]) {
        const x = s * 9.1, w = 3.9;
        m.box([w, H - .4, D + .7], [x, (H - .4) / 2, .2], stone);
        for (let y = .5; y < base - .2; y += .48) m.box([w + .1, .4, D + .8], [x, y, .2], pale);
        m.box([w + .4, .3, D + 1.1], [x, base + .05, .2], pale); m.box([w + .3, .7, D + 1], [x, 10.55, .2], pale); m.box([w + .8, .2, D + 1.5], [x, 11.1, .2], pale);
        const face = m.face([x, 0, f + .55]);
        face.sash(0, 2, 1.1, 2.4, { cols: 2, rows: 5, head: 'arch', trim: pale }); face.sash(0, 6.4, 1.05, 2.5, { cols: 2, rows: 5, head: 'pediment', trim: pale }); face.sash(0, 9.2, .9, .9, { cols: 2, rows: 2, trim: pale });
        for (const u of [-1.45, 1.45]) m.column([x + u, base + .2, f + .62], 5.9, .32, pale, 'ionic');
        pediment(m, w + .8, 1.15, D + 1.2, [x, 11.2, .2], pale);
        statue(m, [x, 12.4, f + .3], 1.5, pale, 0, s + 2);
        const flank = m.face([s * W / 2, 0, 0], s * Math.PI / 2);
        for (const u of [-1.4, 1.2]) { flank.sash(u, 2, 1, 2, { cols: 2, rows: 4, trim: pale }); flank.sash(u, 6.4, 1, 2.3, { cols: 2, rows: 5, head: 'keystone', trim: pale }); }
    }
    m.roof(W - 5, D - 2.4, 1.8, [0, H, -.6], '#5d6670', 1.6, 0);
    for (const x of [-6, 0, 6]) { m.box([1.6, 2.4, .7], [x, H + 1.6, -1], stone); m.box([1.8, .16, .9], [x, H + 2.8, -1], pale); }
    return m.done(LOUIS_METRE);
}

/** The Brandenburg Gate; six Doric columns on each side, passages between them and the chariot on top. 32 m wide. */
export function buildBrandenburg(patina = '#4f7462') {
    return (): Built => {
        const m = mason(49), stone = '#c9ba98', pale = '#d8caa9', dark = '#b0a181', xs = [-13.9, -8.2, -2.9, 2.9, 8.2, 13.9], high = 11.4;
        for (const [i, x] of xs.entries()) {
            const wide = 1.15;
            m.box([wide, high, 6.4], [x, high / 2 + .2, 0], stone);
            for (const s of [-1, 1]) {
                for (let k = 0; k < 3; k++) m.add(new CylinderGeometry(1.12 - k * .06, 1.16 - k * .06, .16, 26), pale, [x, .08 + k * .15, s * 3.5]);
                m.add(new CylinderGeometry(.78, .95, high - .5, 28), pale, [x, high / 2 + .3, s * 3.5]);
                for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; strut(m, [x + Math.sin(a) * .93, .6, s * 3.5 + Math.cos(a) * .93], [x + Math.sin(a) * .765, high - .2, s * 3.5 + Math.cos(a) * .765], .08, dark); }
                m.add(new CylinderGeometry(1.02, .8, .36, 26), pale, [x, high + .15, s * 3.5]); m.box([2.15, .34, 2.15], [x, high + .48, s * 3.5], pale);
            }
            // reliefs along the passage walls
            if (i && i < 5) for (const s of [-1, 1]) for (const z of [-1.6, 0, 1.6]) { m.box([.08, 1.4, 1.2], [x + s * .6, 8.6, z], dark); }
        }
        const y = high + .65;
        m.box([31, 1.1, 9.2], [0, y + .55, 0], pale); m.box([31.4, .2, 9.6], [0, y + 1.2, 0], stone);
        m.box([31, 1.2, 9.2], [0, y + 1.85, 0], stone);
        for (const s of [-1, 1]) for (let i = 0; i < 27; i++) for (const k of [-.2, 0, .2]) m.box([.13, 1.1, .1], [-14.9 + i * 1.146 + k, y + 1.85, s * 4.65], pale);
        for (const s of [-1, 1]) for (let i = 0; i < 26; i++) m.add(new SphereGeometry(.28, 8, 6).scale(1, 1.1, .35), dark, [-14.33 + i * 1.146, y + 1.85, s * 4.62]);
        m.box([32, .24, 10.2], [0, y + 2.58, 0], pale); m.box([31.4, .2, 9.7], [0, y + 2.8, 0], stone);
        m.box([15.5, 2.2, 7.4], [0, y + 4, 0], stone); m.box([16.2, .28, 8], [0, y + 5.2, 0], pale); m.box([15.8, .2, 7.7], [0, y + 3, 0], pale);
        for (const s of [-1, 1]) { m.box([12.6, 1.5, .1], [0, y + 4.05, s * 3.72], dark); for (let i = 0; i < 15; i++) statue(m, [-5.9 + i * .84, y + 3.35, s * 3.78], 1.35, pale, s > 0 ? 0 : Math.PI, i); }
        for (let i = 0; i < 5; i++) m.box([24 - i * 3.2, .3, 8.4 - i * .5], [0, y + 3 + i * .3, 0], stone);
        m.box([6.6, .8, 5.2], [0, y + 5.7, 0], pale);
        quadriga(m, [0, y + 6.1, .3], patina, 1.45);
        // lower halls on both sides
        for (const s of [-1, 1]) {
            const x = s * 19.6;
            m.box([7, 6.2, 9], [x, 3.1, .8], stone); m.box([7.6, .5, 9.8], [x, 6.3, .8], pale);
            for (const u of [-2.7, -.9, .9, 2.7]) m.column([x + u, .1, 6.1], 5.9, .42, pale);
            m.box([7.4, .6, 1.6], [x, 6.3, 6], pale); pediment(m, 7.8, 1.5, 11, [x, 6.6, 1.2], pale);
        }
        return m.done(1);
    };
}

export const MUNICH_METRE = 2;
/** The Feldherrnhalle: three great arches over a stair, generals in bronze behind them and lions on guard. */
export function buildLoggia(): Built {
    const m = mason(53), W = 21.6, H = 13.4, stone = '#cdbf9f', pale = '#ded2b6', dark = '#ac9e80', bronze = '#4d5a4d', floor = 1.7;
    m.add(pierced(W, H, 1.7, [-6.4, 0, 6.4].map(x => ({ x, wide: 4.7, spring: 8.5, from: floor }))), stone, [0, 0, 0]);
    for (const s of [-1, 1]) m.add(pierced(6, H, 1.2, [{ x: 0, wide: 3.7, spring: 8.8, from: floor }]).rotateY(Math.PI / 2), stone, [s * (W / 2 - .6), 0, -3.4]);
    m.box([W, H, .8], [0, H / 2, -6.4], '#a79b82'); m.box([W, floor, 6.4], [0, floor / 2, -3.2], dark); m.box([W, .5, 6.4], [0, H - 1.4, -3.2], dark);
    const front = m.face([0, 0, .85]), wall = m.face([0, 0, -6]);
    for (const x of [-6.4, 0, 6.4]) {
        voussoirs(front, x, 8.5, 2.35, pale, { count: 19, wide: .5, deep: .24 });
        front.put(new TorusGeometry(2.98, .1, 6, 30, Math.PI), pale, x, 8.5, .12);
        wall.bar(4.4, 8, .1, x, 6.2, .05, '#b7aa8e');
    }
    for (const x of [-9.7, -3.2, 3.2, 9.7]) {
        front.bar(1.5, .5, .5, x, floor + .25, .15, pale); front.bar(1.5, .42, .42, x, 8.4, .12, pale);
        for (const u of [-.5, .5]) { front.bar(.22, 6, .2, x + u, 5.1, .08, pale); }
        front.bar(.9, 1.5, .1, x, 11, .05, pale); front.put(new SphereGeometry(.42, 14, 10).scale(1, 1, .4), dark, x, 11.05, .1);
    }
    m.cornice(W, 7.6, H, [0, -3], pale); m.box([W + .3, .26, 7.9], [0, 11.95, -3], pale);
    for (let i = 0; i < 4; i++) m.balustrade([-10.6 + i * 5.3, .3], [-5.3 + i * 5.3, .3], H, pale, 1.1);
    for (const [i, x] of [-10.6, -5.3, 0, 5.3, 10.6].entries()) { m.urn([x, H + 1.1, .3], .9, i % 2 ? dark : pale); }
    // stair between two cheek walls
    for (let i = 0; i < 10; i++) m.box([W - 4.6, floor / 10, .32 * (10 - i)], [0, floor / 20 + i * floor / 10, .85 + .16 * (10 - i)], i % 2 ? pale : stone);
    for (const s of [-1, 1]) {
        m.box([2.2, 2.5, 3.8], [s * 9.5, 1.25, 2.6], stone); m.box([2.5, .24, 4.1], [s * 9.5, 2.6, 2.6], pale); m.box([2.4, .4, 4], [s * 9.5, .2, 2.6], dark);
        lion(m, [s * 9.5, 2.72, 2.7], '#c4b797', 1.4, -s * .1);
    }
    for (const x of [-6.4, 6.4]) { m.box([1.8, 2, 1.8], [x, floor + 1, -3.2], '#77695a'); m.box([2.1, .2, 2.1], [x, floor + 2.05, -3.2], '#8a7b69'); statue(m, [x, floor + 2.1, -3.2], 3.4, bronze, 0, x > 0 ? 3 : 6); }
    m.box([3.2, 1.6, 2], [0, floor + .8, -3.6], '#77695a'); for (const [x, h, k] of [[0, 3.8, 3], [-1, 2.6, 2], [1, 2.6, 1]]) statue(m, [x, floor + 1.6, -3.5], h, bronze, 0, k);
    return m.done(MUNICH_METRE);
}

/** The long street front of the Munich Residenz, 55 m of it. */
export function buildResidenz(): Built {
    const m = mason(55), W = 55, D = 13, H = 13, stone = '#cbbf9f', pale = '#e2d8bf';
    m.box([W, H, D], [0, H / 2, 0], stone); m.box([W + .4, .9, D + .4], [0, .45, 0], '#9c907a');
    m.box([W + .2, .22, D + .2], [0, 4.5, 0], pale); m.box([W + .2, .18, D + .2], [0, 8.8, 0], pale); m.cornice(W, D, H, [0, 0], pale);
    const front = m.face([0, 0, D / 2]), n = 19, step = W / n;
    for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * step, gate = i === 5 || i === 13;
        if (!gate) front.sash(x, 2.6, 1.25, 2.1, { cols: 2, rows: 4, head: 'keystone', trim: pale });
        front.sash(x, 6.6, 1.3, 2.7, { cols: 2, rows: 5, head: i % 2 ? 'pediment' : 'keystone', trim: pale });
        front.sash(x, 10.6, 1.25, 2, { cols: 2, rows: 4, trim: pale });
        front.bar(.5, 3.5, .06, x + step / 2, 2.6, .03, '#bfb292'); front.bar(.36, 7.6, .06, x + step / 2, 8.6, .03, '#d8cdb1');
        if (gate) {
            front.bar(2.5, 4, .14, x, 2.1, .05, '#4a3a2c'); front.put(new TorusGeometry(1.25, .16, 7, 20, Math.PI), pale, x, 3.1, .16);
            for (const u of [-1, 1]) { front.bar(.7, 4.3, .5, x + u * 1.7, 2.2, .25, '#a5795f'); front.bar(.9, .3, .7, x + u * 1.7, 4.5, .3, pale); lion(m, front.spot(x + u * 2, .9, 1.3), '#5a6656', .7); m.box([.8, .9, 1.7], front.spot(x + u * 2, .45, 1.3), '#a49883'); }
            front.bar(4.6, .3, .8, x, 4.75, .35, pale);
        }
    }
    m.roof(W, D, 4.2, [0, H, 0], '#8b5442', 5);
    for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 5.6;
        front.bar(1.3, 1.5, 1.6, x, H + 1.3, -1.3, stone); front.sash(x, H + 1.35, .8, 1, { cols: 2, rows: 2, trim: 'none' }); front.put(profile([[.3, 0], [-2, 0], [-2, .5], [0, .5]], 1.6), '#7c4a3b', x, H + 2.05, -.3);
        if (i % 2) m.chimney([x + 2.4, H + 2.6, -1.4], 2.6, '#b09a7d', .8, 1.6, 3);
    }
    return m.done(MUNICH_METRE);
}

/** The Theatine church: ochre baroque front, two scrolled towers and a high dome behind. */
export function buildTheatiner(): Built {
    const m = mason(57), ochre = '#cf9f49', pale = '#e6c98a', dark = '#a97f38', copper = '#5f7f6e', W = 13.5, H = 17;
    m.box([W, H, 11], [0, H / 2, 0], ochre); m.box([W + 6, 13, 9], [0, 6.5, -4], ochre);
    m.box([19, .8, 12], [0, .4, 0], '#8f8674');
    const front = m.face([0, 0, 5.5]);
    for (const x of [-5.9, -3.3, 3.3, 5.9]) { pilaster(front, x, .8, 8.6, .8, pale, .4); pilaster(front, x, 10.6, 5.6, .7, pale, .36); }
    m.cornice(W, 11, 10.2, [0, 0], pale); m.cornice(W, 11, H, [0, 0], pale);
    front.door(0, 2, 3.6, { paint: '#4b3626', trim: pale, steps: 4 });
    front.sash(0, 13.4, 2.2, 3.4, { cols: 4, rows: 6, head: 'pediment', trim: pale }); front.sash(0, 7.7, 1.7, 1.5, { cols: 3, rows: 3, head: 'arch', trim: pale });
    for (const x of [-4.6, 4.6]) for (const y of [2.4, 11.6]) {
        front.bar(1.3, 3, .1, x, y + 1.5, .05, dark); front.put(new TorusGeometry(.65, .12, 6, 14, Math.PI), pale, x, y + 3, .1); front.bar(1.6, .3, .7, x, y - .1, .3, pale); statue(m, front.spot(x, y, .35), 2.3, '#f0e4c4', 0, x > 0 ? 1 : 2);
    }
    pediment(m, W - 1, 3, 1.6, [0, H, 4.7], pale); front.put(new SphereGeometry(.9, 16, 12).scale(1, 1.1, .4), '#f0e4c4', 0, H + 1.2, .1);
    // the scrolls easing the gable down to the towers
    for (const s of [-1, 1]) m.add(new TorusGeometry(1.1, .26, 8, 22, Math.PI * 1.5), pale, [s * 5.7, H + .9, 4.9], [0, 0, s > 0 ? 0 : Math.PI / 2]);
    finial(m, [0, H + 3, 4.7], 2, '#caa553');
    for (const s of [-1, 1]) {
        const x = s * 9.2, z = 1.6, w = 5, T = 26;
        m.box([w, T, w], [x, T / 2, z], ochre); m.box([w + .4, .9, w + .4], [x, .45, z], '#8f8674');
        for (const y of [10.2, H, 22, T]) m.cornice(w, w, y, [x, z], pale, y === T);
        for (const turn of [0, s * Math.PI / 2, Math.PI]) {
            const leaf = m.face([x + Math.sin(turn) * w / 2, 0, z + Math.cos(turn) * w / 2], turn);
            for (const [y, h] of [[.9, 9], [10.4, 6.2], [17.2, 4.4], [22.2, 3.4]]) for (const u of [-2, 2]) pilaster(leaf, u, y, h, .62, pale, .26);
            for (const [y, h] of [[4.4, 2.8], [13.2, 3], [19.6, 2.8]]) leaf.sash(0, y, 1.2, h, { cols: 2, rows: 5, head: 'arch', trim: pale });
            leaf.put(new CylinderGeometry(1.05, 1.05, .14, 28).rotateX(Math.PI / 2), '#f0e8d2', 0, 24, .1); leaf.put(new TorusGeometry(1.08, .1, 6, 28), pale, 0, 24, .16);
            leaf.bar(.07, .9, .05, 0, 24.35, .2, '#2b2a28'); leaf.bar(.6, .07, .05, .25, 24, .2, '#2b2a28');
        }
        // the bulging copper helmet
        const helm: [number, number][] = [[2.8, 0], [2.9, .3], [2.4, .6], [2.75, 1.5], [2.7, 2.6], [2.1, 3.7], [1.1, 4.5], [.95, 4.9], [.95, 6.2], [1.3, 6.4], [1.05, 7.1], [.35, 7.8], [.12, 8.4], [0, 8.6]];
        m.add(new LatheGeometry(helm.map(([r, y]) => new Vector2(r, y)), 24), copper, [x, T, z]);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (let k = 2; k < 6; k++) strut(m, [x + Math.sin(a) * helm[k][0], T + helm[k][1], z + Math.cos(a) * helm[k][0]], [x + Math.sin(a) * helm[k + 1][0], T + helm[k + 1][1], z + Math.cos(a) * helm[k + 1][0]], .2, '#86a08e'); }
        for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { m.add(new TorusGeometry(1, .24, 8, 18), pale, [x + Math.sin(a) * 2.5, T + 1.5, z + Math.cos(a) * 2.5], [0, a, 0]); }
        finial(m, [x, T + 8.4, z], 2.2, '#caa553'); m.box([.7, .1, .1], [x, T + 10.1, z], '#caa553');
    }
    m.add(new CylinderGeometry(5, 5, 6, 32), ochre, [0, 17, -9]); m.add(new CylinderGeometry(5.5, 5.5, .5, 32), pale, [0, 20.2, -9]);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; m.face([Math.sin(a) * 5, 0, -9 + Math.cos(a) * 5], a).sash(0, 17.6, 1.1, 3, { cols: 2, rows: 5, head: 'arch', trim: pale }); }
    m.add(new SphereGeometry(5.2, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.2, 1), copper, [0, 20.4, -9]);
    m.add(new CylinderGeometry(1, 1.1, 2.4, 12), pale, [0, 27.6, -9]); m.add(new SphereGeometry(1.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), copper, [0, 28.8, -9]); finial(m, [0, 29.8, -9], 2, '#caa553');
    return m.done(MUNICH_METRE);
}
