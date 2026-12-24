/* Single buildings that everyone in a scene looks at, in metres with their fronts to +z. */
import { BoxGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { pipe, slab, piece, join } from '../battle/machines';
import type { Courses } from './masonry';
import { mason, type Built } from './mason';

const STUCCO = '#ded9cb', DRESSED = '#e9e4d6';
export const SOUTHWICK_METRE = 2.1;

/** Southwick House: a white Regency front with a curved bow and an Ionic colonnade along the ground floor. */
export function buildSouthwick(): Built {
    const m = mason(5), W = 27, D = 13, H = 10.9, f = D / 2;
    m.box([W, H, D], [0, H / 2, 0], STUCCO);
    m.box([W + .2, .7, D + .2], [0, .35, 0], '#b3ada0');
    m.box([W + .16, .22, D + .16], [0, 4.75, 0], DRESSED); m.box([W + .12, .14, D + .12], [0, 8.2, 0], DRESSED);
    m.cornice(W, D, H, [0, 0], DRESSED);
    const bow = 4.6, bz = f - 1.6;
    m.add(new CylinderGeometry(bow, bow, H, 48, 1, false, -Math.PI / 2, Math.PI), STUCCO, [0, H / 2, bz]);
    for (const [y, h, out] of [[.35, .7, .1], [4.75, .22, .08], [8.2, .14, .06], [H - .6, .14, .16], [H - .27, .18, .36], [H - .09, .18, .5]]) m.add(new CylinderGeometry(bow + out, bow + out, h, 48, 1, false, -Math.PI / 2, Math.PI), DRESSED, [0, y, bz]);
    for (const [y, r] of [[H, bow + .5], [H - .36, bow + .36]]) m.add(new CylinderGeometry(r, r, .02, 48, 1, false, -Math.PI / 2, Math.PI), DRESSED, [0, y, bz]);
    // parapet, and slate roofs drawn in behind it
    m.box([W, .9, .35], [0, H + .45, f - .2], STUCCO); m.box([W + .1, .14, .5], [0, H + .95, f - .2], DRESSED);
    for (const s of [-1, 1]) m.box([.35, .9, D], [s * (W / 2 - .2), H + .45, 0], STUCCO);
    m.roof(W - 1.4, D - 1.8, 2.3, [0, H + .1, -.2], '#4d5257', 3, 0);
    for (const [x, z] of [[-9.6, -1], [-3.6, -2.4], [3.6, -2.4], [9.6, -1]]) {
        m.box([2.6, 3.4, 1], [x, H + 2.6, z], STUCCO); m.box([2.9, .2, 1.3], [x, H + 4.2, z], DRESSED);
        for (let i = 0; i < 5; i++) m.add(new CylinderGeometry(.13, .17, .7, 9), '#a4674a', [x - 1 + i * .5, H + 4.6, z]);
    }
    const front = m.face([0, 0, f]), bars = { frame: '#f3efe4', trim: DRESSED } as const;
    for (const s of [-1, 1]) for (const x of [6.7, 9.4, 12.1]) {
        front.sash(s * x, 2.55, 1.3, 2.9, { ...bars, cols: 3, rows: 6 });
        front.sash(s * x, 6.45, 1.25, 2.3, { ...bars, cols: 3, rows: 4 });
        front.sash(s * x, 9.25, 1.2, 1.35, { ...bars, cols: 3, rows: 2 });
    }
    for (const a of [-1.02, -.34, .34, 1.02]) {
        const leaf = m.face([Math.sin(a) * bow, 0, bz + Math.cos(a) * bow], a);
        leaf.sash(0, 6.45, 1.15, 2.4, { ...bars, cols: 3, rows: 4 }); leaf.sash(0, 9.25, 1.1, 1.35, { ...bars, cols: 3, rows: 2 });
        if (Math.abs(a) > .9) leaf.sash(0, 2.5, 1.1, 2.7, { ...bars, cols: 3, rows: 6 });
    }
    for (const s of [-1, 1]) {
        const side = m.face([s * W / 2, 0, 0], s * Math.PI / 2);
        for (const x of [-4, 0, 4]) { side.sash(x, 2.55, 1.25, 2.6, bars); side.sash(x, 6.45, 1.25, 2.3, bars); side.sash(x, 9.25, 1.2, 1.35, { ...bars, rows: 2 }); }
    }
    m.face([0, 0, bz + bow]).door(0, 1.7, 2.9, { paint: '#2a2f2c', trim: DRESSED, pediment: false });

    // the colonnade: paired columns round the bow, single ones along both wings
    const out = bow + 2.1, high = 3.9, deck = .32;
    for (const [r, y, h] of [[out + .7, .1, .2], [out + .4, .25, .16]]) m.add(new CylinderGeometry(r, r, h, 56, 1, false, -Math.PI / 2, Math.PI), '#b9b2a3', [0, y, bz]);
    for (const [r0, y, h] of [[out + .28, deck + high + .2, .4], [out + .45, deck + high + .48, .16], [out + .6, deck + high + .64, .16]]) {
        m.add(new CylinderGeometry(r0, r0, h, 56, 1, false, -Math.PI / 2, Math.PI), DRESSED, [0, y, bz]);
    }
    for (let i = 0; i < 6; i++) for (const k of [-.055, .055]) {
        const a = (i - 2.5) * .56 + k;
        m.column([Math.sin(a) * out, deck, bz + Math.cos(a) * out], high, .24, DRESSED, 'ionic', a);
    }
    for (const s of [-1, 1]) {
        const x0 = out + .3, long = W / 2 - x0, mid = s * (x0 + long / 2), zc = f + 1.4;
        m.box([long + .3, .32, 3], [mid, .16, f + .5], '#b9b2a3');
        m.box([long + .2, .4, 2.9], [mid, deck + high + .2, f + .2], DRESSED); m.box([long + .3, .16, 3.2], [mid, deck + high + .5, f + .3], DRESSED);
        for (let i = 1; i <= 3; i++) m.column([s * (x0 + long * i / 3 - .3), deck, zc], high, .24, DRESSED, 'ionic');
    }
    return m.done(SOUTHWICK_METRE);
}

const LIMESTONE = '#b9ae96', PALE = '#c9c0aa', STEEL = '#59625f';
export const TEMPELHOF_METRE = 1.9;
/** The big slabs of shell limestone on its walls. */
export const LIMESTONE_SLABS: Courses = { mortar: '#968d76', course: 1.7, long: 1.7, flemish: false, vary: .22, joint: .022 };

/** Tempelhof: a long bent terminal in shell limestone, its steel roof reaching out over the parked aircraft with no columns under it. */
export function buildTempelhof(): Built {
    const m = mason(7), radius = 98, step = .078, wide = radius * step, turns = 9;
    const canopy = 12.4, reach = 21, top = 19;
    for (let i = -turns; i <= turns; i++) {
        const a = i * step, core = Math.abs(i) <= 1;
        // the wall bends towards the field, so its middle lies behind
        const f = m.face([Math.sin(a) * radius, 0, radius - Math.cos(a) * radius], -a);
        const w = wide + .12;
        if (core) continue;
        m.wall([w, top, 9], f.spot(0, top / 2, -4.5), LIMESTONE, [0, -a, 0]);
        f.bar(w, .4, 9.8, 0, top + .1, -4.4, PALE); f.bar(w, .8, .3, 0, .4, .1, '#8f897b');
        f.bar(w, .14, .2, 0, 13.6, .06, PALE);
        const tower = i % 4 === 0;
        if (tower) {
            m.wall([w * .72, top + 4, 7], f.spot(0, (top + 4) / 2, -2.8), PALE, [0, -a, 0]); f.bar(w * .78, .4, 7.6, 0, top + 4.1, -2.8, LIMESTONE);
            for (const x of [-1.5, 0, 1.5]) f.sash(x, 18.6, .7, 6, { cols: 1, rows: 7, trim: PALE, frame: STEEL, head: 'none' });
        } else for (let k = 0; k < 4; k++) f.sash((k - 1.5) * wide / 4, 16.2, 1.15, 2.5, { cols: 2, rows: 3, trim: PALE, frame: STEEL });
        // offices and gates under the roof
        for (let k = 0; k < 3; k++) {
            const x = (k - 1) * wide / 3;
            f.sash(x, 9.4, 2, 2.3, { cols: 4, rows: 2, trim: PALE, frame: STEEL }); f.sash(x, 6.1, 2, 2.3, { cols: 4, rows: 2, trim: PALE, frame: STEEL });
            f.bar(2.1, 3.6, .1, x, 1.9, .06, i % 3 ? '#4c5a58' : '#5b4a3c');
            for (const v of [-.5, .5]) f.bar(.85, 1.1, .05, x + v, 2.6, .12, '#9fb2b6');
            f.bar(.06, 3.6, .06, x, 1.9, .13, '#2e3534');
        }
        // the hanging roof: a tapering girder on each joint, purlins and a glazed edge
        const girder = join([
            piece(slab([[-.5, canopy - 1.6], [reach, canopy + .4], [reach, canopy + .9], [-.5, canopy + 1.3]], .3, .02), STEEL),
            ...Array.from({ length: 7 }, (_, k) => piece(new BoxGeometry(.5, .16, .34), '#6b7572', [0, canopy - 1.3 + k * .29, k * 3 + 1])),
        ]);
        m.add(girder, STEEL, f.spot(wide / 2, 0, 0), [0, -a, 0]);
        f.bar(w * 1.0, .24, reach + 1, 0, canopy + 1.2, reach / 2 - .4, '#a9a89b');
        for (let k = 0; k < 6; k++) { const z = 1.6 + k * 3.6, narrow = 1 - z / radius; f.bar(w * narrow, .28, .18, 0, canopy + .95, z, STEEL); }
        const lip = w * (1 - reach / radius);
        f.bar(lip, 1.5, .24, 0, canopy + .95, reach, '#c9c4b4'); f.bar(lip, .16, .5, 0, canopy + 1.75, reach, PALE);
        for (const x of [-1.6, 1.6]) f.put(new CylinderGeometry(.42, .5, .2, 14), '#f4e6bd', x, canopy + .7, 9);
    }
    // the arrivals hall in the middle, taller than the rest
    const hall = m.face([0, 0, 3]), HW = 25, HH = 25;
    m.wall([HW, HH, 16], hall.spot(0, HH / 2, -8), LIMESTONE);
    hall.bar(HW + 1, .5, 17, 0, HH + .2, -8, PALE); hall.bar(HW + .4, .9, 16.4, 0, .45, -8, '#8f897b');
    for (let i = -4; i <= 4; i++) {
        hall.sash(i * 2.6, 14.6, 1.35, 12.6, { cols: 3, rows: 14, trim: 'none', frame: STEEL });
        for (const k of [-1, 1]) hall.bar(.3, 13.4, .5, i * 2.6 + k * .86, 14.6, .2, PALE);
        hall.bar(2, .34, .5, i * 2.6, 21.4, .2, PALE); hall.bar(2, .3, .6, i * 2.6, 7.9, .24, PALE);
    }
    hall.bar(HW - 2, .5, 6, 0, 6.6, 3, PALE); hall.bar(HW - 2, .9, .3, 0, 6.5, 6, '#c9c4b4');
    for (let i = -5; i <= 5; i++) {
        hall.bar(2, 4.6, .1, i * 2.05, 2.8, .1, '#33403f'); hall.bar(.12, 4.8, .2, i * 2.05 + 1.02, 2.8, .16, '#8d8a7c'); hall.bar(2, .1, .16, i * 2.05, 3.6, .16, '#8d8a7c');
    }
    for (const x of [-9.5, -3.2, 3.2, 9.5]) hall.bar(.7, 6.2, .7, x, 3.3, 5.2, PALE);
    // the radar room on the roof
    hall.bar(9, 3.4, 7, 0, HH + 2, -8, PALE); hall.bar(9.6, .3, 7.6, 0, HH + 3.8, -8, LIMESTONE);
    for (let i = -3; i <= 3; i++) hall.sash(i * 1.2, HH + 2.2, 1, 1.6, { cols: 2, rows: 2, trim: 'none', frame: STEEL });
    m.add(pipe(.09, 8, .04), '#c8463a', [0, HH + 7.8, -5]);
    m.add(new SphereGeometry(.7, 16, 10), '#d8d8d0', [2.8, HH + 5, -5]);
    return m.done(TEMPELHOF_METRE);
}

/** A piece of palace: rusticated arches below, tall windows between pilasters above, an attic, a balustrade with trophies and a gilded roof line. */
export function palaceWing(bays: number, deep: number, grand: boolean, seed: number) {
    return (): Built => {
        const m = mason(seed), bay = 4.1, W = bays * bay, H = 15.6, f = deep / 2, stone = '#d9c8a2', pale = '#e9dcbd', gold = '#c79a45';
        m.box([W, H, deep], [0, H / 2, 0], stone);
        m.box([W + .3, .6, deep + .3], [0, .3, 0], '#b6a787');
        for (let y = .85; y < 5; y += .52) m.box([W + .1, .44, deep + .1], [0, y, 0], pale);
        m.cornice(W, deep, 5.6, [0, 0], pale, false); m.cornice(W, deep, 12, [0, 0], pale); m.cornice(W, deep, H, [0, 0], pale, false);
        const front = m.face([0, 0, f]);
        for (let i = 0; i < bays; i++) {
            const x = (i - (bays - 1) / 2) * bay;
            front.sash(x, 2.35, 1.6, 3, { cols: 4, rows: 6, head: 'arch', trim: pale });
            front.sash(x, 8.35, 1.65, 4.1, { cols: 4, rows: 8, head: 'arch', trim: pale });
            front.sash(x, 13.7, 1.3, 1.5, { cols: 3, rows: 3, head: 'keystone', trim: pale });
            front.bar(2.5, .14, .85, x, 5.95, .45, pale);
            for (let k = 0; k < 11; k++) front.bar(.03, .8, .03, x - 1.1 + k * .22, 6.4, .82, k % 5 ? '#2a2c2d' : gold);
            front.bar(2.4, .06, .06, x, 6.82, .82, gold);
        }
        for (let i = 0; i <= bays; i++) {
            const x = Math.max(-W / 2 + .35, Math.min(W / 2 - .35, (i - bays / 2) * bay));
            front.bar(.62, 5.6, .22, x, 8.5, .1, pale); front.bar(.84, .5, .34, x, 11.1, .16, pale); front.bar(.8, .3, .32, x, 5.85, .15, pale);
            front.bar(.5, 2.7, .16, x, 13.6, .08, pale);
            if (i % 2 === 0) m.urn([x, H + 1, f - .2], 1, i % 4 ? pale : gold);
        }
        m.balustrade([-W / 2, f - .2], [W / 2, f - .2], H, pale, .95);
        const up = 4.2;
        m.roof(W - .6, deep - 1.2, up, [0, H, -.3], '#54606b', deep / 2 - 1.2, 0);
        m.box([W - deep + 1, .16, .5], [0, H + up + .1, -.3], gold);
        for (let i = 0; i < bays; i += 2) {
            const x = (i - (bays - 1) / 2) * bay;
            m.box([1.7, 2, 1.8], [x, H + 1.6, f - 1.7], pale); m.face([x, H + 1.7, f - .8]).sash(0, 0, 1, 1.4, { trim: 'none' });
            m.add(new CylinderGeometry(.98, .98, 1.9, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), gold, [x, H + 2.6, f - 1.7]);
        }
        if (grand) {
            // eight marble columns carry the king's balcony over the court
            for (let i = 0; i < 8; i++) m.column([-10.5 + i * 3, 0, f + 2.4], 5.4, .36, '#a8584a', 'doric');
            m.box([23, .5, 3.4], [0, 5.7, f + 1.5], pale); m.balustrade([-11.4, f + 3], [11.4, f + 3], 5.9, gold, .9);
            m.gable(13, 3.2, .8, [0, H + .2, f + .1], pale); m.box([13.6, .3, 1.2], [0, H + .2, f + .1], gold);
            m.add(new CylinderGeometry(1.05, 1.05, .3, 28).rotateX(Math.PI / 2), gold, [0, H + 1.3, f + .55]); m.add(new CylinderGeometry(.88, .88, .34, 28).rotateX(Math.PI / 2), '#24344f', [0, H + 1.3, f + .56]);
            for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; m.box([.07, .2, .05], [Math.sin(a) * .7, H + 1.3 + Math.cos(a) * .7, f + .74], gold, [0, 0, -a]); }
            m.box([.07, .62, .05], [.13, H + 1.55, f + .75], gold, [0, 0, -.5]); m.box([.09, .4, .05], [-.13, H + 1.42, f + .75], gold, [0, 0, .8]);
            for (const s of [-1, 1]) m.add(new SphereGeometry(.6, 14, 10), gold, [s * 2.4, H + .95, f + .5], [0, 0, s * .4], [1.7, .7, .5]);
        }
        return m.done(PALACE_METRE);
    };
}
export const PALACE_METRE = 1.15;

/** Buckingham House as George III bought it: red brick, stone dressings and a row of tall pilasters. */
export function buildBuckingham(): Built {
    const m = mason(6), W = 31, D = 14, H = 14.2, f = D / 2, brick = '#8d5140', stone = '#e0d6c2';
    m.wall([W, H, D], [0, H / 2, 0], brick);
    m.box([W + .3, .8, D + .3], [0, .4, 0], '#a59a88'); m.box([W + .2, .34, D + .2], [0, 4.6, 0], stone);
    m.quoins(W, D, .8, H - .7, [0, 0], stone); m.cornice(W, D, H, [0, 0], stone);
    m.balustrade([-W / 2, f - .2], [W / 2, f - .2], H, stone, 1.1);
    m.roof(W - 2, D - 3, 2.2, [0, H, -.4], '#575b5e', 4, 0);
    const front = m.face([0, 0, f]);
    for (const x of [-14.6, -10.6, -6.2, -2.2, 2.2, 6.2, 10.6, 14.6]) { front.bar(.8, 9, .26, x, 9.1, .12, stone); front.bar(1.1, .7, .42, x, 13.2, .2, stone); front.bar(1.1, .4, .4, x, 4.9, .2, stone); }
    for (const x of [-12.6, -8.4, -4.2, 4.2, 8.4, 12.6, 0]) {
        if (x) front.sash(x, 2.7, 1.4, 2.5, { cols: 4, rows: 6, head: 'keystone', trim: stone });
        front.sash(x, 7, 1.45, 3.1, { cols: 4, rows: 6, head: 'pediment', trim: stone }); front.sash(x, 11.4, 1.35, 2, { cols: 4, rows: 4, head: 'keystone', trim: stone });
    }
    front.door(0, 1.9, 3, { paint: '#2f2a26', trim: stone, steps: 5 });
    for (const x of [-15, -7.6, 0, 7.6, 15]) {
        m.box([.9, 1.3, .9], [x, H + .65, f - .2], stone); m.add(new CylinderGeometry(.2, .42, 1.5, 12), stone, [x, H + 2.05, f - .2]); m.add(new SphereGeometry(.22, 12, 10), stone, [x, H + 3, f - .2]);
        m.box([.5, .14, .14], [x + .28, H + 2.5, f - .1], stone, [0, 0, .5]);
    }
    for (const x of [-12, -5, 5, 12]) m.chimney([x, H + .6, -2], 3.6, brick, 1.2, 2, 4);
    for (const s of [-1, 1]) {
        // curved arcades lead to the wings
        for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI / 2; m.column([s * (W / 2 + 7.6 - Math.cos(a) * 7), 0, f - 2 + Math.sin(a) * 9], 4.2, .28, stone, 'ionic'); }
        for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * Math.PI / 2; m.box([2, .7, 1.6], [s * (W / 2 + 7.6 - Math.cos(a) * 7), 4.6, f - 2 + Math.sin(a) * 9], stone, [0, s * a - Math.PI / 2, 0]); }
        const x = s * (W / 2 + 12.5), z = 17;
        m.wall([10, 8.6, 15], [x, 4.3, z], brick); m.box([10.2, .5, 15.2], [x, .25, z], '#a59a88'); m.quoins(10, 15, .5, 8, [x, z], stone); m.cornice(10, 15, 8.6, [x, z], stone);
        m.roof(10, 15, 2.8, [x, 8.6, z], '#575b5e', 3.6);
        for (const [ox, oz, a] of [[0, 7.5, 0], [-s * 5, 0, -s * Math.PI / 2]]) {
            const side = m.face([x + ox, 0, z + oz], a);
            for (const u of a ? [-5.4, -1.8, 1.8, 5.4] : [-3, 0, 3]) { side.sash(u, 2.5, 1.2, 2.1, { head: 'keystone', trim: stone }); side.sash(u, 6.3, 1.2, 1.8, { head: 'keystone', trim: stone }); }
        }
    }
    return m.done(1.25);
}
