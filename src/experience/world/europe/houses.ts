/* Ordinary houses: Paris before the Revolution, French villages, Bosnian hillsides, and plain blocks for the distance. Metres. */
import { CylinderGeometry, TorusGeometry } from 'three';
import type { Triple } from '../../battle/machines';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';
import { profile, voussoirs, type Mason } from './ornament';

interface Lot { at: Triple; turn: number; wide: number; deep: number; seed: number }

const PLASTER = ['#c2b094', '#b3a084', '#cbbb9f', '#ad9a80', '#c8b088', '#bba991'];
const PAINT = ['#2f4a45', '#5b2b27', '#33465c', '#4a3a29', '#3f5136'];
const SHUTTER = ['#5d6a5e', '#7b7466', '#54606b', '#6d4f41'];

/** A tall narrow Paris house of the old kind: shop below, casements above, slate or tile over them, chimneys along the party walls. */
function parisHouse(m: Mason, { at, turn, wide, deep, seed }: Lot) {
    const random = mulberry32(seed * 131 + 7), pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)];
    const f = m.face(at, turn), wall = pick(PLASTER), trim = '#d5c6a9', floors = 3 + Math.floor(random() * 2), storeys = [3, 2.75, 2.45, 2.2].slice(0, floors), ground = 3.5;
    const H = ground + storeys.reduce((a, b) => a + b, 0), slate = random() > .38, roof = slate ? pick(['#4c545d', '#565c63', '#454c55']) : pick(['#80503a', '#8a5a41', '#74493a']);
    f.bar(wide, H, deep, 0, H / 2, -deep / 2, wall);
    f.bar(wide + .02, .7, .2, 0, .35, 0, '#8f836f'); f.bar(wide + .02, .28, .34, 0, ground - .02, .04, trim);
    for (const [y, out] of [[H - .1, .62], [H - .28, .44], [H - .46, .24]]) f.bar(wide + .06, .18, out, 0, y, out / 2, trim);
    if (random() > .35) for (const s of [-1, 1]) for (let y = 1; y < H - .8; y += .6) f.bar(y % 1.2 < .6 ? .62 : .4, .5, .1, s * (wide / 2 - .3), y, .03, trim);

    const bays = Math.max(2, Math.round(wide / 2.35)), step = (wide - .7) / bays, spot = (i: number) => (i - (bays - 1) / 2) * step;
    const shutters = random() > .45 ? pick(SHUTTER) : undefined, arched = random() > .7;
    let y = ground;
    storeys.forEach((tall, k) => {
        const h = Math.min(tall - .85, 2.15 - k * .2), mid = y + .52 + h / 2;
        for (let i = 0; i < bays; i++) {
            f.sash(spot(i), mid, 1.02, h, { cols: 2, rows: k > 2 ? 3 : 4, frame: '#d8cfbc', trim, head: k ? 'flat' : arched ? 'arch' : 'keystone', shutters: k && step > 2.1 ? shutters : undefined });
            if (k === 0 && !shutters || k === 1 && random() > .7) {
                f.bar(1.36, .05, .05, spot(i), mid - h / 2 + .86, .3, '#26282a'); f.bar(1.36, .05, .05, spot(i), mid - h / 2 + .1, .3, '#26282a');
                for (let j = 0; j < 8; j++) f.bar(.03, .8, .03, spot(i) - .6 + j * .171, mid - h / 2 + .48, .3, '#26282a');
                for (const s of [-1, 1]) f.bar(.05, .05, .3, spot(i) + s * .66, mid - h / 2 + .86, .15, '#26282a');
            }
        }
        if (k) f.bar(wide + .02, .1, .1, 0, y + .02, .03, trim);
        y += tall;
    });

    // ground floor: a carriage gate, or shops behind small panes under a painted board
    const gate = random() > .55 ? Math.floor(random() * bays) : -1, paint = pick(PAINT);
    for (let i = 0; i < bays; i++) {
        const x = spot(i);
        if (i === gate) {
            f.bar(1.9, 2, .14, x, 1.02, .05, '#4a3628'); f.put(new CylinderGeometry(.95, .95, .14, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), '#4a3628', x, 2, .05);
            for (const s of [-1, 1]) { f.bar(.24, 2, .2, x + s * 1.06, 1, .08, trim); for (const [v, t] of [[.5, .7], [1.45, .85]]) f.bar(.66, t, .05, x + s * .44, v, .14, '#5b4433'); }
            voussoirs(f, x, 2, .95, trim, { count: 9, wide: .26, deep: .2 });
            continue;
        }
        const door = i % 2 === 1, w = step - .42;
        f.sash(x, door ? 1.55 : 1.72, w, door ? 2.1 : 1.7, { cols: door ? 3 : 4, rows: 4, frame: paint, trim: 'none' });
        f.bar(w + .2, door ? .5 : .84, .16, x, door ? .3 : .44, .06, paint); f.bar(w, door ? .3 : .56, .05, x, door ? .32 : .46, .16, '#6b5a44');
        for (const s of [-1, 1]) f.bar(.14, 2.7, .2, x + s * (w / 2 + .08), 1.38, .08, paint);
        f.bar(w + .34, .42, .26, x, 2.86, .1, paint); f.bar(w + .5, .08, .4, x, 3.1, .18, paint);
    }
    if (random() > .4) {
        const x = (random() > .5 ? 1 : -1) * wide * .32, z = .95;
        f.bar(.05, .05, 1.2, x, 3.95, .6, '#26282a'); f.bar(.03, .3, .03, x, 3.8, z, '#26282a');
        if (random() > .5) f.bar(.06, .62, .8, x, 3.36, z, pick(PAINT)); else f.put(new TorusGeometry(.26, .09, 7, 16).rotateY(Math.PI / 2), '#b88d43', x, 3.4, z);
    }

    // the roof: a broken slate one with dormers, or a steep tiled one
    const ridge = slate ? 3.9 : deep * .42, back = -deep;
    const outline: [number, number][] = slate ? [[.4, 0], [-.9, 2.5], [back / 2, ridge], [back + .9, 2.5], [back - .3, 0]] : [[.5, 0], [back / 2, ridge], [back - .4, 0]];
    f.put(profile(outline, wide + .02), roof, 0, H, 0);
    const slope = slate ? Math.atan2(2.5, 1.3) : Math.atan2(ridge, deep / 2 + .5), long = slate ? Math.hypot(2.5, 1.3) : Math.hypot(ridge, deep / 2 + .5), rows = Math.round(long / .3);
    for (let i = 1; i < rows; i++) { const t = i / rows; f.bar(wide, .025, .05, 0, H + Math.sin(slope) * long * t + .012, (slate ? .4 : .5) - Math.cos(slope) * long * t + .01, roof); }
    f.bar(wide + .02, .1, .16, 0, H + ridge, back / 2, slate ? '#7b8185' : roof);
    if (slate) f.bar(wide + .02, .1, .12, 0, H + 2.5, -.88, '#7b8185');
    for (let i = 0; i < bays; i++) if (slate || i % 2 === 0) {
        const x = spot(i), z = slate ? .02 : -.7, v = slate ? 1.25 : 1.5;
        f.bar(1.15, 1.7, 1.2, x, H + v, z - .6, wall); f.sash(x, H + v + .02, .72, 1.15, { cols: 2, rows: 3, frame: '#d8cfbc', trim: 'none' });
        for (const s of [-1, 1]) f.bar(.1, 1.6, .12, x + s * .5, H + v, z + .04, trim);
        if (slate) { f.put(new CylinderGeometry(.72, .72, 1.5, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), roof, x, H + v + .66, z - .55); f.bar(1.5, .08, 1.6, x, H + v + .68, z - .55, trim); }
        else for (const s of [-1, 1]) f.bar(.95, .09, 1.7, x + s * .36, H + v + 1.05, z - .5, roof, -s * .7);
    }
    // party walls rise above the roof and carry the flues
    for (const s of [-1, 1]) {
        if (random() < .2) continue;
        const x = s * (wide / 2 - .17), z = -deep * (.3 + random() * .3), tall = 1.5 + random() * .9, flues = 3 + Math.floor(random() * 4);
        f.put(profile(outline.map(([o, v]) => [o > 0 ? o - .15 : o < back ? o + .1 : o, v + .22]), .32), wall, x, H, 0);
        f.bar(.62, tall, flues * .42 + .3, x, H + ridge + tall / 2 - .5, z, '#a48468'); f.bar(.76, .12, flues * .42 + .44, x, H + ridge + tall - .5, z, trim);
        for (let i = 0; i < flues; i++) f.put(new CylinderGeometry(.1, .13, .5, 8), '#9c5a3d', x, H + ridge + tall - .2, z + (i - (flues - 1) / 2) * .42);
    }
    f.put(new CylinderGeometry(.055, .055, H - .4, 7), '#5e5a52', wide / 2 - .06, H / 2, .1);
}

/** A low house in a country town: lime plaster, some with timber showing, shutters and a tiled roof. */
function villageHouse(m: Mason, { at, turn, wide, deep, seed }: Lot) {
    const random = mulberry32(seed * 77 + 3), pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)];
    const f = m.face(at, turn), timber = random() > .55, wall = timber ? '#cbbd9f' : pick(['#a8987c', '#b9a684', '#c4b291', '#9d8d74']), trim = '#b9aa8d', oak = '#4d3827', two = random() > .3, H = two ? 5.2 : 3.4, roof = pick(['#7b4a37', '#6b4334', '#84543d', '#5c5350']);
    f.bar(wide, H, deep, 0, H / 2, -deep / 2, wall); f.bar(wide + .1, .6, deep + .1, 0, .3, -deep / 2, '#81776a');
    const bays = Math.max(2, Math.round(wide / 2.4)), step = (wide - .6) / bays, door = Math.floor(random() * bays), shutters = pick(['#56705f', '#5b6f82', '#7a4a3a', '#6d6a57']);
    for (let i = 0; i < bays; i++) {
        const x = (i - (bays - 1) / 2) * step;
        if (i === door) {
            f.bar(1.35, 2.35, .16, x, 1.2, .05, oak); f.bar(1.05, 2.1, .1, x, 1.08, .12, shutters); f.bar(1.6, .16, .6, x, .08, .3, '#8d8270');
            for (let k = -2; k <= 2; k++) f.bar(.02, 2, .02, x + k * .2, 1.08, .175, oak);
        } else f.sash(x, 1.75, .95, 1.25, { cols: 2, rows: 3, frame: '#d9d0bd', trim, shutters });
        if (two) f.sash(x, 4.05, .9, 1.15, { cols: 2, rows: 3, frame: '#d9d0bd', trim, shutters: random() > .3 ? shutters : undefined });
    }
    if (timber) {
        for (const y of two ? [2.85, 3.05, H - .1] : [H - .1]) f.bar(wide, .17, .1, 0, y, .03, oak);
        for (let i = 0; i <= bays; i++) f.bar(.17, H - .6, .1, Math.max(-wide / 2 + .09, Math.min(wide / 2 - .09, (i - bays / 2) * step)), H / 2 + .3, .035, oak);
        if (two) for (const s of [-1, 1]) f.bar(.15, 2.2, .09, s * (wide / 2 - .55), 4.1, .03, oak, s * .42);
    }
    const up = deep * .46, long = Math.hypot(up, deep / 2 + .5), rows = Math.round(long / .27);
    f.put(profile([[0, 0], [-deep / 2, up - .3], [-deep, 0]], wide), wall, 0, H, 0);
    f.put(profile([[.5, -.1], [-deep / 2, up], [-deep - .5, -.1], [-deep - .5, -.28], [-deep / 2, up - .2], [.5, -.28]], wide + .6), roof, 0, H + .1, 0);
    for (let i = 0; i < rows; i++) { const t = i / rows; f.bar(wide + .62, .035, .06, 0, H + .02 + (up + .1) * t, .5 - (deep / 2 + .5) * t, roof); }
    f.bar(.7, 2.2, .9, (random() > .5 ? 1 : -1) * wide * .3, H + up + .3, -deep / 2 - .2, '#8b6650'); f.bar(wide + .62, .13, .24, 0, H + up + .1, -deep / 2, roof);
}

/** Metre of the French street scenes, where people stand about 2.4 units tall. */
export const PARIS_METRE = 1.35;

/** Both sides of a street, their fronts `half` units from its middle. */
function street(kind: typeof parisHouse, half: number, from: number, step: number, count: number, deep: [number, number], seed: number) {
    return (): Built => {
        const m = mason(seed), k = PARIS_METRE, random = mulberry32(seed);
        for (const s of [-1, 1]) for (let i = 0; i < count; i++) {
            kind(m, { at: [s * (half + random() * .35) / k, 0, (from - i * step) / k], turn: -s * Math.PI / 2, wide: step / k - (kind === villageHouse ? random() * 1.3 : .02), deep: deep[0] + random() * (deep[1] - deep[0]), seed: seed + i * 2 + (s > 0 ? 1 : 0) });
        }
        return m.done(k);
    };
}
export const STREETS = {
    street: street(parisHouse, 21.4, 48, 11, 16, [7, 9], 33),
    plaza: street(parisHouse, 27.5, 48, 11, 16, [7, 9], 61),
    distant: street(parisHouse, 84, 48, 11, 16, [7, 9], 85),
    village: street(villageHouse, 7.2, 48, 10, 9, [5, 6.4], 78),
};

export interface Block { x: number; z: number; w: number; d: number; h: number; turn?: number; wall: string; roof: string; pitched?: boolean }

/** Houses far off or half hidden: walls, framed windows on all sides, a roof and chimneys. */
export function buildBlocks(list: Block[], metre: number, seed: number) {
    return (): Built => {
        const m = mason(seed), random = mulberry32(seed * 19);
        for (const { x, z, w, d, h, turn = 0, wall, roof, pitched } of list) {
            const W = w / metre, D = d / metre, H = h / metre, at: Triple = [x / metre, 0, z / metre], c = Math.cos(turn), s = Math.sin(turn);
            const front = m.face([at[0] + s * D / 2, 0, at[2] + c * D / 2], turn), trim = '#d4c8b0', floors = Math.max(1, Math.round(H / 3.2)), up = pitched ? D * .34 : 2.6;
            front.bar(W, H, D, 0, H / 2, -D / 2, wall); front.bar(W + .5, .26, D + .5, 0, H - .08, -D / 2, trim); front.bar(W + .16, .5, D + .16, 0, .25, -D / 2, '#8b816f');
            const edge = pitched ? .45 : .2;
            front.put(profile(pitched ? [[edge, 0], [-D / 2, up], [-D - edge, 0]] : [[edge, 0], [-1, up], [-D + 1, up], [-D - edge, 0]], W + .1), roof, 0, H, 0);
            for (const [face, wide] of [[front, W], [m.face([at[0] - s * D / 2, 0, at[2] - c * D / 2], turn + Math.PI), W], [m.face([at[0] + c * W / 2, 0, at[2] - s * W / 2], turn + Math.PI / 2), D], [m.face([at[0] - c * W / 2, 0, at[2] + s * W / 2], turn - Math.PI / 2), D]] as const) {
                const bays = Math.max(1, Math.round(wide / 2.6));
                for (let k = 0; k < floors; k++) for (let i = 0; i < bays; i++) {
                    const u = (i - (bays - 1) / 2) * (wide - .6) / bays, y = (k + .56) * H / floors;
                    m.panes.push({ ...(([px, py, pz]) => ({ x: px, y: py, z: pz }))(face.spot(u, y, .02)), w: .95, h: 1.7, turn: face === front ? turn : Math.atan2(face.spot(0, 0, 1)[0] - face.spot(0, 0, 0)[0], face.spot(0, 0, 1)[2] - face.spot(0, 0, 0)[2]) });
                    for (const e of [-1, 1]) face.bar(.14, 1.8, .1, u + e * .54, y, .04, trim);
                    face.bar(1.4, .18, .16, u, y + .95, .06, trim); face.bar(1.4, .12, .24, u, y - .92, .1, trim); face.bar(.05, 1.7, .05, u, y, .04, '#e6dfd0'); face.bar(.95, .05, .05, u, y + .25, .04, '#e6dfd0');
                }
            }
            if (!pitched) for (let i = 0, n = Math.round(W / 3.2); i < n; i++) { const u = (i - (n - 1) / 2) * 3.2; front.bar(1.1, 1.5, 1.3, u, H + 1.1, -.65, trim); front.bar(1.35, .12, 1.6, u, H + 1.9, -.6, roof); front.bar(.7, 1, .04, u, H + 1.1, .02, '#273039'); }
            for (const e of [-1, 1]) if (random() > .25) { front.bar(.7, 2.4, 1.3, e * (W / 2 - .5), H + up + (pitched ? -.3 : .7), -D / 2, '#94694f'); for (const v of [-.35, 0, .35]) front.put(new CylinderGeometry(.11, .14, .45, 7), '#a4583c', e * (W / 2 - .5), H + up + (pitched ? 1.1 : 2.1), -D / 2 + v); }
        }
        return m.done(metre);
    };
}

/** Old houses on the slopes above Sarajevo: whitewash over stone, an upper floor pushed out on beams, wide tiled hats. */
export function buildHillside(clear: (x: number, z: number) => boolean) {
    return (): Built => {
        const m = mason(29), k = 1.3, random = mulberry32(429), tiles = ['#93573f', '#854c38', '#a06448'], white = ['#d9cfba', '#cfc3aa', '#e0d6c2', '#c9b698'], oak = '#523b29';
        for (let row = 0; row < 4; row++) for (let i = -8; i <= 8; i++) {
            const x = i * (row ? 12 : 11.2) + random() * 5, z = 28 + row * 14 + random() * 7, turn = Math.PI + (random() - .5) * .7;
            if (clear(x, z)) continue;
            const base = Math.max(0, Math.hypot(x, z) - 140) * .093, w = 4.6 + random() * 2.6, d = 4.6 + random() * 1.8, wall = white[Math.floor(random() * 4)], tile = tiles[Math.floor(random() * 3)];
            const f = m.face([x / k, base / k, z / k], turn), H = 5.1;
            f.bar(w, 2.7, d, 0, 1.2, -d / 2, '#a99c86'); f.bar(w + .5, 2.5, d + .5, 0, 3.8, -d / 2 + .1, wall); f.bar(w + .56, .16, d + .56, 0, 2.6, -d / 2 + .1, oak);
            for (let j = 0; j < 5; j++) f.bar(.13, .13, .7, (j - 2) * w / 4.6, 2.42, .15, oak);
            for (let j = 0, n = Math.round(w / 1.25); j < n; j++) { const u = (j - (n - 1) / 2) * 1.2; f.sash(u, 3.95, .68, 1.15, { cols: 2, rows: 3, frame: '#e9e1cf', trim: 'none' }); const [px, py, pz] = f.spot(u, 3.95, .36); m.panes[m.panes.length - 1] = { x: px, y: py, z: pz, w: .68, h: 1.15, turn }; for (const e of [-1, 1]) f.bar(.09, 1.3, .1, u + e * .39, 3.95, .38, oak); f.bar(.9, .09, .12, u, 4.58, .38, oak); f.bar(.9, .09, .16, u, 3.33, .4, oak); f.bar(.04, 1.15, .05, u, 3.95, .38, '#e9e1cf'); }
            f.bar(1, 1.95, .1, w * .2, 1, .04, oak); f.bar(.7, .7, .08, -w * .22, 1.4, .04, '#2c3335');
            const eave = .85, up = 1.9, half = w / 2 + eave, deepHalf = d / 2 + eave;
            const hat = new CylinderGeometry(.12, 1, up, 4, 1).rotateY(Math.PI / 4).scale(half * Math.SQRT2, 1, deepHalf * Math.SQRT2).toNonIndexed(); hat.computeVertexNormals();
            f.put(hat, tile, 0, H + up / 2 - .02, -d / 2 + .1); f.bar(half * 2, .1, deepHalf * 2, 0, H - .04, -d / 2 + .1, oak);
            for (let r = 1; r < 9; r++) { const t = r / 9, q = 1 - t * .88; for (const e of [-1, 1]) f.bar(half * 2 * q, .05, .07, 0, H + up * t, -d / 2 + .1 + e * deepHalf * q, tile); }
            f.bar(.55, 1.6, .55, w * .22, H + 1.7, -d / 2 - .2, '#b3a48c'); f.bar(.75, .1, .75, w * .22, H + 2.5, -d / 2 - .2, tile);
            // a garden wall down the slope
            f.bar(w + 3, 1.2, .3, 0, .5, 2.6, '#a0947f'); f.bar(w + 3.2, .14, .5, 0, 1.15, 2.6, tile);
        }
        return m.done(k);
    };
}
