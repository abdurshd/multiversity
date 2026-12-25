/* The great square of Samarkand in 1404: market halls round it, the Friday mosque still in scaffolding, the tomb of the
   emir's grandson, and the mud-brick town behind. */
import { CylinderGeometry, ExtrudeGeometry, PlaneGeometry, Shape, Vector2 } from 'three';
import { mulberry32 } from '../parts';
import { BAYS, GATE, MOSQUE, TOMB } from './layout';
import { awning, basket, hungCarpet, JAR, pileOfCarpets, sack, shop, turned } from './shops';
import { HUE, minaret, pishtaq, ribbedDome, site, type Front, type Site } from './site';

const ALCOVE = { open: 4, spring: 5 };

function mosque(s: Site) {
    const f = s.front([MOSQUE.x, 0, MOSQUE.z], MOSQUE.turn);
    for (let i = 0; i < 6; i++) f.box('plain', [30 - i * .7, .2, 1], [0, .1 + i * .2, 7.4 - i * .8], i % 2 ? HUE.marble : '#d9cfb9');
    f.box('brick', [46, 1.2, 10], [0, .6, -2], HUE.worn);
    const up = s.front([MOSQUE.x, 1.2, MOSQUE.z], MOSQUE.turn);
    pishtaq(up, { wide: 24, high: 29, open: 13.4, spring: 12.6, deep: 8, z: 3, door: .46 });
    minaret(up, [-13.6, 0, 1], 2, 34);
    minaret(up, [13.6, 0, 1], 2, 25, true);
    for (const k of [-1, 1]) {
        // arcaded wings
        up.box('brick', [17, 12.5, 38], [k * 22, 6.25, -20], HUE.brick);
        for (let i = 0; i < 3; i++) {
            const x = k * (17.6 + i * 5);
            up.gate('girih', 4.7, 10.6, .1, ALCOVE.open - .6, ALCOVE.spring, -.93, '#ffffff', 1.5, x);
            up.blind('banna', ALCOVE.open - .6, ALCOVE.spring, x, 0, -1.02, '#ffffff', 3.2);
            up.rope(ALCOVE.open - .6, ALCOVE.spring, .16, -.95, HUE.turquoise, x);
            up.box('plain', [1.2, 2, .12], [x, 1, -.9], HUE.dark);
            up.box('plain', [4.9, 1, .3], [x, .5, -.95], HUE.marble);
        }
        up.box('band', [17, 1.1, .2], [k * 22, 11.5, -.95], '#ffffff', undefined, 2.2, 1.1);
        for (let i = 0; i < 17; i++) up.blind('brick', 1, .4, k * 22 - 8 + i, 12.5, -1.1, HUE.pale);
        up.box('brick', [.5, 12.5, 38], [k * 30.6, 6.25, -20], HUE.brick);
        minaret(up, [k * 31, 0, -1], 1.25, 20);
        ribbedDome(up, [k * 21, 12.5, -24], 6, { ribs: 28 });
    }
    // prayer hall
    up.box('brick', [27, 28, 24], [0, 14, -40], HUE.brick);
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) up.box('band', [.12, 1.2, 24], [k * 13.55, 25.5, -40], '#ffffff', undefined, 2.4, 1.2);
    ribbedDome(up, [0, 28, -40], 11.6, { drum: .8, ribs: 44, rise: 1.16 });
    scaffold(up, 13.6, 1);
    // brick, lime and timber waiting for the masons
    const rand = mulberry32(95);
    for (let i = 0; i < 90; i++) f.box('brick', [.62, .2, .34], [16 + (i % 5) * .66, 1.3 + Math.floor(i / 20) * .21, 6.5 + Math.floor(i / 5) % 4 * .4], i % 3 ? HUE.brick : HUE.pale, [0, (rand() - .5) * .1, 0]);
    for (let i = 0; i < 6; i++) f.rod([20.5, 1.45 + i % 2 * .3, 4 + i * .32], [28, 1.45 + i % 2 * .3, 4.3 + i * .32], .15, HUE.oak);
}

/** Poplar poles lashed together round the unfinished tower, with plank floors, ladders and a hoist. */
export function scaffold(f: Front, x: number, z: number) {
    const r = 3.3, floors = 9, step = 3.3, rand = mulberry32(18);
    const post = (i: number, y: number): [number, number, number] => { const k = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]][i % 8]; return [x + k[0] * r, y, z + k[1] * r]; };
    for (let i = 0; i < 8; i++) { const p = post(i, 0), top = floors * step + rand() * 2; f.rod(p, [p[0] + (rand() - .5) * .3, top, p[2]], .12, HUE.oak); }
    for (let j = 1; j <= floors; j++) {
        const y = j * step;
        for (let i = 0; i < 8; i++) { f.rod(post(i, y), post(i + 1, y), .09, '#8b6a48'); if (j % 2 === i % 2) f.rod(post(i, y - step), post(i + 1, y), .07, '#8b6a48'); }
        for (let i = 0; i < 7; i++) if (rand() > .15) f.box('plain', [.8, .07, 1.3], [x - r + .5 + i * .95, y + .1, z + r - .5], i % 2 ? '#a3835c' : '#8f7150', [0, (rand() - .5) * .08, 0]);
        f.rod([x - 1.6 + j % 2, y - step + .1, z + r - .1], [x - .4 + j % 2, y + .5, z + r - .5], .05, HUE.oak); f.rod([x - 1.1 + j % 2, y - step + .1, z + r - .1], [x + .1 + j % 2, y + .5, z + r - .5], .05, HUE.oak);
        for (let k = 0; k < 8; k++) f.rod([x - 1.55 + j % 2 + k * .15, y - step + .35 + k * .42, z + r - .14 - k * .05], [x - 1.05 + j % 2 + k * .15, y - step + .35 + k * .42, z + r - .14 - k * .05], .03, HUE.oak, 'plain', 5);
    }
    const y = floors * step;
    f.rod([x - 1, y, z], [x - 1, y + 5, z + .6], .16, HUE.oak); f.rod([x - 1, y + 4.4, z + .4], [x - 6.4, y + 6, z + 4], .13, HUE.oak);
    f.rod([x - 6.3, y + 5.9, z + 4], [x - 6.3, 9, z + 4], .03, '#b39a70'); f.drum('cloth', .5, .75, .8, [x - 6.3, 8.8, z + 4], '#8a653a', 12, 4);
}

/** Gur-e-Amir, finished that year for Muhammad Sultan. */
function tomb(s: Site) {
    const f = s.front([TOMB.x, 0, TOMB.z], TOMB.turn);
    f.drum('plain', 9.9, 9.6, .9, [0, .45, 0], HUE.marble, 8);
    f.drum('brick', 8.6, 8.6, 10, [0, 5.7, 0], HUE.brick, 8);
    for (let i = 0; i < 8; i++) {
        const a = (i + .5) * Math.PI / 4, g = s.front([TOMB.x + Math.sin(a + TOMB.turn) * 7.95, .8, TOMB.z + Math.cos(a + TOMB.turn) * 7.95], a + TOMB.turn);
        g.gate('girih', 5.9, 8.6, .1, 3.7, 4.2, .1, '#ffffff', 1.6); g.blind('banna', 3.7, 4.2, 0, 0, -.02, '#ffffff', 3.2); g.rope(3.7, 4.2, .16, .08, HUE.turquoise); g.box('plain', [6.2, 1.2, .24], [0, .6, .1], HUE.marble);
        g.box('band', [6.3, .95, .16], [0, 9.2, .06], '#ffffff', undefined, 1.9, .95);
    }
    f.drum('brick', 8.9, 8.9, .4, [0, 10.8, 0], HUE.pale, 8);
    ribbedDome(f, [0, 10.9, 0], 6.2, { drum: 1.12, ribs: 32, rise: 1.3 });
    const g = s.front([TOMB.x + Math.sin(TOMB.turn) * 15, 0, TOMB.z + Math.cos(TOMB.turn) * 15], TOMB.turn);
    pishtaq(g, { wide: 11, high: 12.6, open: 5.6, spring: 5.4, deep: 3.4, z: 1.6, door: .55 });
    for (const k of [-1, 1]) {
        g.box('brick', [7, 5.4, 1.1], [k * 9, 2.7, 0], HUE.brick); g.box('band', [7, .6, .1], [k * 9, 4.8, .58], '#ffffff', undefined, 1.2, .6); g.box('brick', [7.1, .2, 1.3], [k * 9, 5.5, 0], HUE.pale);
        minaret(g, [k * 13.2, 0, 0], 1.15, 18);
    }
}

function cityGate(s: Site) {
    const f = s.front([0, 0, 95], Math.PI);
    pishtaq(f, { wide: 13, high: 15, open: 6.6, spring: 6.2, deep: 7, z: 3.4, door: .62 });
    for (const k of [-1, 1]) {
        f.drum('brick', 3.8, 3.3, 14, [k * 9.4, 7, 0], HUE.worn, 28); f.drum('band', 3.36, 3.34, 1, [k * 9.4, 12.6, 0], '#ffffff', 28, 10); f.drum('brick', 3.4, 3.8, .9, [k * 9.4, 14.3, 0], HUE.pale, 28);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; f.box('brick', [1.1, 1.3, .5], [k * 9.4 + Math.sin(a) * 3.5, 15.2, Math.cos(a) * 3.5], HUE.worn, [0, a, 0]); }
    }
}

/** A mud-brick house: flat roof with a rim, beam ends, plank door, latticed window, now and then a porch on carved posts. */
function house(s: Site, x: number, z: number, turn: number, w: number, d: number, h: number, rand: () => number) {
    const f = s.front([x, 0, z], turn), tone = ['#c9ad84', '#bfa078', '#d3bb95', '#b8976f', '#cdb28b'][Math.floor(rand() * 5)], brick = rand() > .55, skin = brick ? 'brick' as const : 'plain' as const;
    f.box(skin, [w, h, d], [0, h / 2, 0], tone);
    f.box('plain', [w + .1, .5, .24], [0, h + .2, d / 2 - .1], tone); f.box('plain', [w + .1, .5, .24], [0, h + .2, -d / 2 + .1], tone);
    for (const k of [-1, 1]) f.box('plain', [.24, .5, d], [k * (w / 2 - .1), h + .2, 0], tone);
    for (let i = 0, n = Math.round(w / .8); i < n; i++) f.rod([-w / 2 + (i + .5) * w / n, h - .35, d / 2 - .1], [-w / 2 + (i + .5) * w / n, h - .35, d / 2 + .42], .08, HUE.wood, 'plain', 6);
    const door = (rand() - .5) * w * .4;
    f.box('plain', [1.15, 2.1, .1], [door, 1.05, d / 2 + .02], HUE.wood); f.box('plain', [1.5, .16, .2], [door, 2.2, d / 2 + .04], HUE.oak);
    for (const k of [-1, 1]) if (Math.abs(door + k * w * .32) < w / 2 - .5) { const wx = door + k * w * .32; f.box('plain', [.86, 1.05, .08], [wx, h * .58, d / 2 + .02], HUE.dark); for (const u of [-.28, 0, .28]) f.box('plain', [.05, 1.05, .1], [wx + u, h * .58, d / 2 + .04], HUE.oak); f.box('plain', [1.05, .09, .2], [wx, h * .58 - .56, d / 2 + .05], HUE.oak); }
    const extra = rand();
    if (extra < .3) {
        f.box('plain', [w * .5, 2.5, d * .6], [w * .2, h + 1.3, -d * .15], tone); f.box('plain', [w * .5 + .4, .16, d * .6 + .4], [w * .2, h + 2.6, -d * .15], '#a98a62');
        for (const k of [-1, 1]) f.rod([w * .2 + k * w * .2, h, d * .4], [w * .2 + k * w * .2, h + 2.5, d * .4], .09, HUE.wood);
        f.box('plain', [w * .52, .12, d * .34], [w * .2, h + 2.55, d * .28], HUE.oak);
    } else if (extra < .5) f.put('brick', new CylinderGeometry(w * .1, w * .42, 1.7, 20), tone, [0, h + .9, 0]);
    else if (extra < .7) { hungCarpet(f, w * .18, h + .52, d / 2 + .06, 1.5, 2); }
    else if (extra < .82) { for (let i = 0; i < 5; i++) f.rod([-w * .3 + i * .5, h, 0], [-w * .3 + i * .5 + .1, h + 1, .1], .05, HUE.wood, 'plain', 5); f.box('cloth', [2.4, .06, 1.6], [-w * .1, h + 1, 0], '#cbb88e', [.06, 0, .03]); }
}

function town(s: Site) {
    const rand = mulberry32(1370);
    for (let gx = -92; gx <= 92; gx += 9.2) for (let gz = -92; gz <= 88; gz += 8.6) {
        const x = gx + (rand() - .5) * 2.4, z = gz + (rand() - .5) * 2, r = Math.hypot(x, z), w = 6 + rand() * 2.4, d = 5.4 + rand() * 2, h = 3 + rand() ** 1.6 * 4.6;
        if (r > 96 || (Math.max(Math.abs(x), Math.abs(z)) < 41 && !(z > 33 && Math.abs(x) > 26)) || (x > 0 && z < 0 && Math.abs(x + z) < 52) || (x < -24 && z > 18) || (Math.abs(x) < 26 && z > 0)) continue;
        const face = Math.abs(x) > Math.abs(z) ? (x > 0 ? -Math.PI / 2 : Math.PI / 2) : z > 0 ? Math.PI : 0;
        house(s, x, z, face + (rand() - .5) * .12, w, d, h, rand);
    }
}

/** Life on the paving: carpet racks, bales off the camels, a cook's hearth and a tea platform. */
function square(s: Site) {
    const f = s.front([0, 0, 0]), rand = mulberry32(404);
    const bale = (x: number, y: number, z: number, turn: number) => {
        const g = s.front([x, y, z], turn);
        g.put('cloth', new ExtrudeGeometry(new Shape([[-.6, 0], [.6, 0], [.68, .3], [.6, .68], [-.6, .68], [-.68, .3]].map(([a, b]) => new Vector2(a, b))), { depth: .8, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }), ['#b79c6c', '#9f7f52', '#8c4a36', '#7a6a4c'][Math.floor(rand() * 4)], [0, .06, -.4], undefined, undefined, .7);
        for (const k of [-.3, .3]) g.box('plain', [.05, .8, .99], [k, .42, 0], '#5a4632');
    };
    for (const [x, z, n] of [[-20, 24, 9], [-14, 27, 6], [15.5, -20, 7], [-22, -22, 6]]) for (let i = 0; i < n; i++) bale(x + (i % 3) * 1.6, i > 5 ? .78 : 0, z + Math.floor(i / 3) % 2 * 1.1, (rand() - .5) * .5);
    // the carpet sellers' corner
    for (let j = 0; j < 3; j++) {
        const g = s.front([22.4, 0, 27 + j * 6.4], -Math.PI / 2);
        for (const k of [-1, 1]) g.rod([k * 2.7, 0, 0], [k * 2.7, 3.7, 0], .09, HUE.oak);
        g.rod([-2.9, 3.6, 0], [2.9, 3.6, 0], .06, HUE.oak);
        hungCarpet(g, -1.5, 3.55, .05, 2, 3.1); hungCarpet(g, .95, 3.55, .05, 2.3, 2.8);
        g.box('plain', [5.4, .3, 2], [0, .15, 2.2], HUE.oak); pileOfCarpets(g, -1.3, .3, 2.2, 7, rand, 2.2); pileOfCarpets(g, 1.35, .3, 2.2, 4 + j, rand, 2.2);
    }
    // a cook with two cauldrons, and the platform where his guests sit
    const c = s.front([-20.5, 0, 9], Math.PI * .5);
    for (const k of [-1, 1]) { c.drum('brick', .95, .85, .8, [k * 1.3, .4, 0], HUE.worn, 18); c.box('plain', [.5, .42, .3], [k * 1.3, .25, .85], '#1c1513'); c.box('glow', [.34, .2, .1], [k * 1.3, .16, .92], '#ff8a3c'); c.drum('plain', .5, .82, .42, [k * 1.3, .95, 0], '#38322f', 20); c.drum('plain', .74, .74, .02, [k * 1.3, 1.1, 0], k > 0 ? '#c99b4c' : '#a7642f', 20); c.drum('plain', .86, .84, .06, [k * 1.3, 1.16, 0], '#4a4340', 20); }
    c.box('plain', [2.2, .8, .8], [4.2, .4, .2], HUE.oak); for (let i = 0; i < 8; i++) c.drum('plain', .27, .24, .08, [3.5 + (i % 4) * .46, .85 + Math.floor(i / 4) * .09, .2], '#c98f4c', 14);
    awning(c, 5.6, -1.6, 2.6, 4.1, '#cdb98f', '#8a4a38', rand, 1);
    for (const [x, z, turn] of [[-18.6, 16.4, .3], [18.4, 9.6, -.2]]) {
        const g = s.front([x, 0, z], turn);
        g.box('plain', [3.8, .14, 2.8], [0, .52, 0], HUE.oak); for (const k of [-1, 1]) for (const l of [-1, 1]) g.rod([k * 1.7, 0, l * 1.2], [k * 1.7, 1, l * 1.2], .09, HUE.wood);
        for (const l of [-1, 1]) g.rod([-1.7, .95, l * 1.2], [1.7, .95, l * 1.2], .05, HUE.wood);
        g.put('carpet', new PlaneGeometry(3.4, 2.4).rotateX(-Math.PI / 2), '#ffffff', [0, .61, 0]);
        for (const k of [-1, 1]) g.put('cloth', new CylinderGeometry(.2, .2, 1.8, 12), '#8f3a2c', [k * 1.4, .8, 0], [Math.PI / 2, 0, 0], undefined, .6);
        g.drum('plain', .5, .46, .06, [0, .7, 0], HUE.brass, 20); g.put('glaze', new CylinderGeometry(.09, .16, .3, 12), '#2c4f86', [.05, .87, 0]); for (let i = 0; i < 4; i++) g.drum('glaze', .05, .09, .07, [Math.cos(i * 1.6) * .33, .76, Math.sin(i * 1.6) * .33], '#e4dfcf', 10);
    }
    // water jars left at the basin
    for (const [x, z, k, lean] of [[-3.9, 4.6, 1.5, 0], [-4.7, 4.1, 1.25, 0], [-4.4, 5.2, 1.1, .12], [4.4, .1, 1.45, 0], [4.9, -.8, 1.2, 0], [3.2, 5.3, 1.35, 0]]) f.put('plain', turned(JAR, 20), k > 1.3 ? HUE.clay : '#8f5335', [x, .05, z], [lean, 0, lean], [k, k, k]);
    // sellers who have only a cloth on the ground
    for (const [x, z, turn, colour] of [[-9.6, 18.6, .5, '#6d3247'], [10.4, 20.6, -.5, '#37507a'], [-10.8, 23.4, .3, '#8f3a2c'], [10.6, -4.6, -.9, '#2d5a63']] as const) {
        const g = s.front([x, .05, z], turn);
        g.box('cloth', [3.1, .05, 2.1], [0, .04, 0], colour, undefined, .8);
        for (let i = 0; i < 5; i++) { if (rand() > .45) sack(g, -1.15 + i * .56, .06, -.55, ['#b4471f', '#d29a28', '#ddc48c', '#5c3a24', '#c8742a'][i], rand); else basket(g, -1.15 + i * .56, .06, -.55, ['#a4302a', '#c9882f', '#9fa04a'][i % 3], rand, .1); }
        for (let i = 0; i < 6; i++) g.put('glaze', turned([[0, 0], [.1, 0], [.12, .05], [.25, .15], [.32, .26], [.3, .26], [.2, .13], [0, .08]], 14), ['#2a8f98', '#e4dfcf', '#2c4f86'][i % 3], [-1.1 + i * .44, .07, .45 + (i % 2) * .3], undefined, [.6, .6, .6]);
    }
}

export function buildQuarter() {
    const s = site();
    BAYS.forEach((bay, i) => shop(s.front([bay.x, 0, bay.z], bay.turn), bay.goods, i));
    const gate = s.front([GATE.x, 0, GATE.z]);
    pishtaq(gate, { wide: 8.5, high: 13.6, open: 5, spring: 5.6, deep: 4.2, z: 2.2, door: .62 });
    for (const k of [-1, 1]) minaret(gate, [k * 4.75, 0, 1.4], .62, 14);
    gate.box('brick', [8.6, 8, 4], [0, 4, -3.8], HUE.brick);
    // round towers close the corners of the square
    for (const [x, z] of [[-30.4, -30.4], [17.4, -31.4], [31.4, -17.2]]) minaret(s.front([x, 0, z]), [0, 0, 0], 1.35, 12.5);
    mosque(s); tomb(s); cityGate(s); town(s); square(s);
    return s.done();
}
