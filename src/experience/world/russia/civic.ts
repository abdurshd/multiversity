/* The buildings round Senate Square as they stood in 1825, in metres, fronts to +z: the old Senate, the end of the
   Admiralty, and the site of the new St Isaac's behind its scaffolds. */
import { BoxGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { pediment, pilaster } from '../europe/palaces';
import { mason, type Built } from '../mason';

const WHITE = '#e9e4d6', SNOW = '#e9eff4', IRON = '#5c6a63';

interface Wing { long: number; deep: number; high: number; wall: string; base: string; porch: number; seed: number; gilt?: boolean }

function wing({ long, deep, high, wall, base, porch, seed }: Wing) {
    const m = mason(seed), step = 2.75;
    m.box([long, high, deep], [0, high / 2, -deep / 2], wall);
    m.box([long + .5, 1.2, deep + .5], [0, .6, -deep / 2], base);
    m.box([long + .3, .3, deep + .3], [0, 4.9, -deep / 2], WHITE);
    m.cornice(long, deep, high, [0, -deep / 2], WHITE);
    m.roof(long, deep, 2.8, [0, high, -deep / 2], IRON, 4.4);
    // snow lying along the eaves and on the slope
    for (const s of [-1, 1]) m.box([long - 3, .16, 2.9], [0, high + 1.02, -deep / 2 + s * (deep / 2 - 1.9)], SNOW, [s * .6, 0, 0]);
    m.box([long + .7, .14, .5], [0, high + .1, .32], SNOW);
    const face = m.face([0, 0, 0]);
    for (const s of [-1, 1]) for (let x = porch / 2 + 1.7, i = 0; x < long / 2 - 1; x += step, i++) {
        face.sash(s * x, 2.85, 1.2, 2, { cols: 2, rows: 4, head: 'keystone', trim: WHITE });
        face.sash(s * x, 7.2, 1.3, 2.7, { cols: 2, rows: 5, head: i % 2 ? 'pediment' : 'flat', trim: WHITE });
        face.sash(s * x, 11.1, 1.2, 1.6, { cols: 2, rows: 3, trim: WHITE });
        if (x + step < long / 2 - .6) pilaster(face, s * (x + step / 2), 5.1, high - 6, .5, WHITE, .13);
        if (i % 2) m.chimney([s * (x + 1), high + 1.8, -deep / 2 + 1.4], 2, '#a8785a', .8, 1.3, 2);
        for (let y = 1.6; y < 4.6; y += .62) face.bar(step - 1.5, .045, .03, s * (x + step / 2), y, .015, base);
        face.bar(1.6, .07, .3, s * x, 5.88, .22, SNOW); face.bar(1.5, .07, .26, s * x, 1.86, .2, SNOW);
    }
    // the porch: steps, a rusticated ground floor and columns two storeys high
    const out = 3.2, foot = 1.2, tall = high - 6.2;
    for (let i = 0; i < 7; i++) m.box([porch + 2 - i * .12, .17, out + 2.2 - i * .34], [0, .085 + i * .17, (out + 2.2 - i * .34) / 2], i % 2 ? '#a7abaa' : '#b4b7b4');
    m.box([porch, 3.9, out], [0, foot + 1.95, out / 2], wall);
    m.box([porch + .5, .35, out + .5], [0, foot + 4.05, out / 2], WHITE);
    const front = m.face([0, 0, out]);
    for (let i = 0, n = Math.round(porch / 2.9); i < n; i++) {
        const x = (i - (n - 1) / 2) * porch / n;
        if (i === (n - 1) / 2) front.door(x, 1.7, 2.6, { paint: '#4c3324', trim: WHITE, steps: 0, pediment: false });
        else front.sash(x, 3.1, 1.15, 2.2, { cols: 2, rows: 4, head: 'keystone', trim: WHITE });
        for (let k = 0; k < 6; k++) front.bar(porch / n - 1.7, .4, .05, x + porch / n / 2, 1.5 + k * .55, .03, WHITE);
        face.sash(x, 7.6, 1.2, 2.8, { cols: 2, rows: 5, head: 'pediment', trim: WHITE });
        face.sash(x, 11.3, 1.1, 1.5, { cols: 2, rows: 3, trim: WHITE });
    }
    const columns = Math.round(porch / 2.4);
    for (let i = 0; i <= columns; i++) m.column([(i / columns - .5) * (porch - 1.1), foot + 4.2, out - .6], tall, .4, WHITE);
    m.box([porch + .2, 1.1, out + .1], [0, foot + 4.2 + tall + .55, out / 2], WHITE);
    pediment(m, porch + .7, 2.5, out + .5, [0, foot + 5.3 + tall, out / 2], WHITE);
    for (const s of [-1, 1]) m.add(new BoxGeometry(porch / 2 + .4, .16, out + .5).rotateZ(-s * Math.atan2(2.5, porch / 2)), SNOW, [s * porch / 4, foot + 5.3 + tall + 1.52, out / 2]);
    return m;
}

/** The Senate: an older, plainer house than the one that stands there now. */
export const buildSenate = (): Built => wing({ long: 34, deep: 12, high: 13.2, wall: '#c79a56', base: '#8d8a84', porch: 13, seed: 1825 }).done();

/** The river end of the Admiralty, and its gilded needle over the roofs. */
export function buildAdmiralty(): Built {
    const m = wing({ long: 34, deep: 13, high: 13.8, wall: '#d6ab58', base: '#a09a8d', porch: 15.6, seed: 1823 });
    const at = 41, z = -13;
    m.box([17, 17, 15], [at, 8.5, z], '#d6ab58'); m.cornice(17, 15, 17.2, [at, z], WHITE);
    m.box([11.6, 9, 11.6], [at, 21.4, z], '#d6ab58');
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        m.add(new CylinderGeometry(.42, .48, 8.2, 12), WHITE, [at + (i - 2.5) * 2.1, 21.3, z + s * 6.4]);
        m.add(new CylinderGeometry(.42, .48, 8.2, 12), WHITE, [at + s * 6.4, 21.3, z + (i - 2.5) * 2.1]);
    }
    m.box([14.4, 1.2, 14.4], [at, 26, z], WHITE);
    m.add(new CylinderGeometry(3.4, 4.3, 4.4, 16), '#e2d4ae', [at, 28.8, z]);
    m.add(new SphereGeometry(4.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#c79b45', [at, 30.8, z]);
    m.add(new CylinderGeometry(1.4, 1.8, 3, 12), '#e2d4ae', [at, 36, z]);
    m.add(new CylinderGeometry(.09, 1.5, 24, 8), '#d9ad50', [at, 49.4, z]);
    m.box([1.9, .8, .12], [at, 61.8, z], '#d9ad50');
    return m.done();
}

/** Levels of the scaffold where people stand, in metres. */
export const DECKS = [2.6, 5.2, 7.8];
/** The building site of St Isaac's: half of the old church, blocks of granite, a crane, and scaffolds towards the square. */
export function buildSite(): Built {
    const m = mason(1818), wood = ['#8a6a47', '#7a5c3d', '#97764f', '#6d5238'];
    m.box([24, 9.4, 14], [0, 4.7, -11], '#b9aa92'); m.box([24.6, .5, 14.6], [0, 4.6, -11], '#d6ccb6');
    for (let i = 0; i < 12; i++) m.box([2, .7 + (i * 7 % 5) * .42, 1.2], [-11 + i * 2, 9.7, -4.6], '#ab9c84');
    const face = m.face([0, 0, -4]);
    for (let i = 0; i < 6; i++) { face.bar(1.5, 3, .1, -9 + i * 3.6, 2.7, .02, '#3a342f'); face.bar(1.3, 2.2, .1, -9 + i * 3.6, 7, .02, '#3a342f'); }
    // the old drum, already without its dome
    m.add(new CylinderGeometry(4.2, 4.2, 4.6, 22, 1, true), '#c4b79f', [0, 11.6, -11]);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; m.box([.9, 2.6, .3], [Math.cos(a) * 4.2, 11.6, -11 + Math.sin(a) * 4.2], '#3a342f', [0, -a + Math.PI / 2, 0]); }
    // scaffolds: poles, ledgers, planks and braces
    for (let i = 0; i <= 9; i++) for (const z of [-2.4, -.4]) m.add(new CylinderGeometry(.09, .12, 10.6 + (i * 3 % 4) * .5, 7), wood[i % 4], [-11.7 + i * 2.6, 5.4, z]);
    for (const [k, y] of DECKS.entries()) {
        for (const z of [-2.4, -.4]) m.box([24, .13, .13], [0, y - .1, z], wood[k]);
        for (let i = 0; i < 12; i++) m.box([1.9, .07, 2.3], [-11 + i * 2, y, -1.4], wood[(i + k) % 4], [0, 0, (i % 3 - 1) * .008]);
        m.box([24, .09, .09], [0, y + .95, -.3], wood[(k + 1) % 4]);
        m.box([23, .08, .5], [.4, y + .07, -2.2], SNOW);
    }
    for (let i = 0; i < 5; i++) m.box([.1, 5.6, .1], [-9.4 + i * 5.2, 5.1, -.22], wood[i % 4], [0, 0, i % 2 ? .78 : -.78]);
    // a crane, cut blocks under snow and a fence of boards
    m.add(new CylinderGeometry(.18, .24, 13, 9), wood[1], [15.4, 6.5, -4]);
    m.box([.24, .24, 9], [15.4, 11.4, -1.4], wood[0], [-.42, 0, 0]);
    m.box([.03, 6, .03], [15.4, 10.1, 2.4], '#4a4036'); m.box([1.5, .9, 1.1], [15.4, 6.7, 2.4], '#a78c86');
    for (let i = 0; i < 11; i++) {
        const x = -10 + (i * 5.3) % 24, z = 3 + (i * 2.7) % 4.6, w = 1.5 + i % 3 * .7;
        m.box([w, .95, 1.1], [x, .47, z], i % 2 ? '#a78c86' : '#9d8580', [0, i * .5, 0]); m.box([w + .06, .15, 1.16], [x, 1.02, z], SNOW, [0, i * .5, 0]);
    }
    for (let i = 0; i < 60; i++) if (i % 19 !== 7) m.box([.4, 1.7 + (i * 7 % 4) * .07, .05], [-12.6 + i * .43, .85, 8.6], wood[i % 4], [0, 0, (i % 5 - 2) * .01]);
    return m.done();
}
