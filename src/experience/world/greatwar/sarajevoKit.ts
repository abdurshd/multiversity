/* What makes the corner of Appel Quay and Franz Joseph Street this one corner: Schiller's shop, the domed bay across
   the way, bunting, and the Emperor's Mosque on its slope. Built in metres of SARAJEVO_METRE units. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import type { House } from '../houseKit';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';

export const SARAJEVO_METRE = 1.3;
const STONE = '#c9c0ae', LIGHT = '#efe8d8';

/** House fronts pale enough to read as limewash in full sun. */
const house = (at: Triple, turn: number, wide: number, floors: number, wall: string, seed: number, more: Partial<House> = {}): House => ({
    at, turn, wide, deep: 8.46, floors, wall, trim: LIGHT, plinth: STONE, roof: ['#a35a42', '#95503c', '#ab6549'][seed % 3], pitched: true, seed, ...more,
});
const LEFT = -24.4, RIGHT = -3.7, FACE = Math.PI / 2;

/** The river front, then both sides of Franz Joseph Street up to the mosque. */
export const TOWN: House[] = [
    house([-29, 0, -7], Math.PI, 14.6, 2, '#f0dcb0', 4, { shop: '#2f5148', awning: '#b04a3a', balconies: true }),
    house([-48.7, 0, -7], Math.PI, 15.6, 3, '#dfe4d6', 12, { shutters: '#4f7264', balconies: true }),
    house([-69.4, 0, -7], Math.PI, 16, 2, '#eccbb9', 24, { shop: '#5b3a2c', awning: '#3e6a72' }),
    house([-89, 0, -7], Math.PI, 14, 2, '#e9e2d2', 31, { shutters: '#6d5f55' }),
    house([1, 0, -7], Math.PI, 14.6, 2, '#dce3e4', 7, { shop: '#3c4c5e', awning: '#c79a45', balconies: true }),
    house([20.3, 0, -7], Math.PI, 15, 3, '#efd3b6', 9, { shutters: '#5c7a6d', balconies: true, shop: '#4c3527' }),
    house([39.2, 0, -7], Math.PI, 14, 2, '#ece4d0', 21, { shutters: '#7a4a3c' }),
    house([58.7, 0, -7], Math.PI, 16, 3, '#dfd2d0', 28, { balconies: true, shop: '#37503f', awning: '#a9553f' }),
    house([78.8, 0, -7], Math.PI, 15, 2, '#eedcb4', 34, { shutters: '#56705f' }),
    house([LEFT, 0, 7.7], FACE, 14, 2, '#e6d9d6', 15, { shop: '#45352b', awning: '#49705f', balconies: true }),
    house([LEFT, 0, 26.6], FACE, 15, 3, '#eee0bd', 17, { shutters: '#5d7f74', shop: '#3b4f5f' }),
    house([LEFT, 0, 45.5], FACE, 14, 2, '#dde2d8', 19, { balconies: true, shop: '#6a3a32', awning: '#c79a45' }),
    house([LEFT, 0, 63.8], FACE, 14, 2, '#efd6c0', 22, { shutters: '#6d5f55' }),
    house([RIGHT, 0, 7], -FACE, 13, 2, '#eedfb8', 18, { shop: '#37503f', awning: '#b04a3a' }),
    house([RIGHT, 0, 25.9], -FACE, 16, 2, '#e2e4dc', 20, { shutters: '#4f6f7c', balconies: true, shop: '#5b3a2c' }),
    house([RIGHT, 0, 45.4], -FACE, 14, 3, '#efcfb8', 23, { balconies: true, shop: '#30484a', awning: '#49705f' }),
    house([RIGHT, 0, 63.6], -FACE, 14, 2, '#ece4d0', 26, { shutters: '#7a4a3c' }),
];

/** Units: the shop's side windows on the street, and the round bay with its copper cap opposite. */
export function buildCorners(): Built {
    const m = mason(1914), wood = '#2f5148', edge = '#3f6a5d', k = SARAJEVO_METRE;
    // Schiller's: the flank looks across the street towards the bridge
    const flank = m.face([-19.5 / k + .02, 0, -7 / k], Math.PI / 2);
    flank.bar(7.6, 3.3, .14, 0, 1.72, .05, wood); flank.bar(7.8, .66, .3, 0, 3.44, .12, '#28463e'); flank.bar(7.9, .1, .42, 0, 3.8, .16, edge);
    for (const x of [-2.55, 0, 2.55]) { flank.sash(x, 1.95, 2, 2.15, { cols: 2, rows: 2, frame: '#c9b07a', trim: 'none' }); flank.bar(.18, 3, .12, x - 1.27, 1.6, .12, edge); }
    flank.bar(.18, 3, .12, 3.82, 1.6, .12, edge);
    const n = 18; for (let i = 0; i < n; i++) { const x = -3.8 + (i + .5) * 7.6 / n; flank.bar(7.6 / n, .05, 1.5, x, 2.95, .85, i % 2 ? '#efe8d8' : '#b04a3a'); flank.bar(7.6 / n, .22, .03, x, 2.84, 1.6, i % 2 ? '#efe8d8' : '#b04a3a'); }
    // a tall wooden bottle over the door, the wine merchant's sign
    m.add(new LatheGeometry([[0, 0], [.34, 0], [.36, .1], [.36, 1.25], [.3, 1.5], [.13, 1.75], [.12, 2.2], [.15, 2.24], [.15, 2.36], [0, 2.38]].map(([r, y]) => new Vector2(r, y)), 20), '#33503a', [-19.1 / k, 4.3, -12.9 / k]);
    m.add(new CylinderGeometry(.367, .367, .6, 20, 1, true), '#eadfc2', [-19.1 / k, 5, -12.9 / k]);

    // the bay opposite
    const at: Triple = [-8.5 / k, 0, -12.5 / k], r = 1.75, wall = '#dce3e4', copper = '#6f9a88';
    // a stepped corbel carries the bay over the pavement
    m.add(new LatheGeometry([[0, 0], [.2, .02], [.34, .16], [.36, .3], [.62, .36], [.66, .5], [.98, .66], [1.02, .82], [1.36, .98], [1.4, 1.14], [r - .04, 1.32], [r + .06, 1.5]].map(([a, y]) => new Vector2(a, y)), 28), wall, [at[0], 2.85, at[2]]);
    m.add(new CylinderGeometry(r, r, 8.4, 24), wall, [at[0], 8.5, at[2]]);
    for (const y of [4.35, 7.7, 11.1, 12.7]) m.add(new CylinderGeometry(r + .14, r + .14, .2, 24), LIGHT, [at[0], y, at[2]]);
    for (const turn of [Math.PI, Math.PI * 1.25, Math.PI * 1.5]) { const f = m.face([at[0] + Math.sin(turn) * (r - .03), 0, at[2] + Math.cos(turn) * (r - .03)], turn); for (const y of [5.85, 9.3]) f.sash(0, y, .86, 1.95, { cols: 2, rows: 4, head: y < 7 ? 'keystone' : 'arch', trim: LIGHT }); f.sash(0, 11.95, .6, .6, { cols: 2, rows: 2, trim: LIGHT }); }
    m.add(new LatheGeometry([[r + .3, 0], [r + .32, .16], [r + .02, .3], [r + .1, .9], [r - .12, 1.7], [1, 2.5], [.42, 3], [.3, 3.4], [.34, 3.5], [.1, 3.7], [.05, 5], [0, 5]].map(([a, y]) => new Vector2(a, y)), 28), copper, [at[0], 12.75, at[2]]);
    m.add(new SphereGeometry(.17, 12, 8), '#c9a45a', [at[0], 17.8, at[2]]);
    return m.done(k);
}

/** Black and yellow for the dynasty, red and yellow for Bosnia, hung from windows and strung over the street. In units. */
export function buildBunting() {
    const out: BufferGeometry[] = [], random = mulberry32(28);
    const hang = (x: number, y: number, z: number, turn: number, tones: [string, string], long = 3.2) => {
        const c = Math.cos(turn), s = Math.sin(turn), wide = 1.05;
        tones.forEach((tone, i) => {
            const g = new PlaneGeometry(wide / 2, long, 3, 9), p = g.attributes.position;
            for (let v = 0; v < p.count; v++) p.setZ(v, Math.sin(p.getY(v) * 2.2 + x) * .09 * (.5 - p.getY(v) / long) + .06);
            g.computeVertexNormals();
            out.push(piece(g, tone, [x + c * (i - .5) * wide / 2 + s * .5, y - long / 2, z - s * (i - .5) * wide / 2 + c * .5], [0, turn, 0]));
        });
        out.push(piece(pipe(.035, wide + .3, .035, 6), '#4b3a2a', [x + s * .5, y, z + c * .5], [0, turn, Math.PI / 2]), piece(pipe(.03, .6, .03, 6), '#4b3a2a', [x + s * .25, y, z + c * .25], [Math.PI / 2, 0, -turn]));
    };
    const EMPIRE: [string, string] = ['#1f1d1c', '#e2b23c'], BOSNIA: [string, string] = ['#b5352f', '#e2b23c'];
    [-36.6, -21.6, -45, -56, -64, -76].forEach((x, i) => hang(x, 9.9, -13.2, Math.PI, i % 2 ? BOSNIA : EMPIRE));
    [4, 8.6, 14, 26.5, 36, 45, 53, 66].forEach((x, i) => hang(x, 9.9, -13.2, Math.PI, i % 2 ? EMPIRE : BOSNIA));
    for (let i = 0; i < 7; i++) { hang(-18.6, 9.6, 1.5 + i * 9.4, Math.PI / 2, i % 2 ? EMPIRE : BOSNIA, 2.7); hang(-9.5, 9.6, 5.5 + i * 9.4, -Math.PI / 2, i % 2 ? BOSNIA : EMPIRE, 2.7); }
    // strings of small pennants from house to house
    for (const [z, y] of [[4, 11], [17, 10.6], [31, 11.2], [46, 10.8]]) for (let i = 0; i < 26; i++) {
        const t = (i + .5) / 26, sag = y - 1.5 * (1 - (t * 2 - 1) ** 2), x = -18.8 + t * 9.4;
        out.push(piece(new ConeGeometry(.17, .42, 3).scale(1, 1, .1), ['#e2b23c', '#1f1d1c', '#b5352f', '#efe8d8'][i % 4], [x, sag - .22, z], [Math.PI, random() * .5, 0]), piece(new BoxGeometry(.38, .015, .015), '#4b3a2a', [x, sag, z]));
    }
    return join(out);
}

/** A domed prayer hall behind a porch of three small domes, with one slender minaret. */
export function buildMosque(): Built {
    const m = mason(1565), wall = '#e6e0d2', trim = '#d6cdba', lead = '#7f8f93';
    m.box([13, 8.4, 13], [0, 4.2, -6.5], wall); m.cornice(13, 13, 8.7, [0, -6.5], trim, false);
    m.add(new CylinderGeometry(6, 6.3, 2.2, 12), wall, [0, 9.8, -6.5], [0, Math.PI / 12, 0]); m.add(new CylinderGeometry(6.35, 6.35, .3, 12), trim, [0, 10.9, -6.5], [0, Math.PI / 12, 0]);
    m.add(new SphereGeometry(6, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .86, 1), lead, [0, 11, -6.5]);
    m.add(new LatheGeometry([[0, 2.2], [.05, 1.6], [.3, 1.35], [.05, 1.1], [.2, .8], [.05, .5], [.5, 0]].map(([r, y]) => new Vector2(r, y)), 12), '#c9a45a', [0, 16.1, -6.5]);
    const front = m.face([0, 0, 0]);
    for (const x of [-4.5, 4.5]) { front.sash(x, 2.6, 1.1, 1.9, { cols: 3, rows: 4, trim }); front.sash(x, 6, 1.1, 1.6, { cols: 2, rows: 3, head: 'arch', trim }); }
    for (const side of [-1, 1]) { const f = m.face([side * 6.5, 0, -6.5], side * Math.PI / 2); for (const u of [-4, 0, 4]) { f.sash(u, 2.6, 1.1, 1.9, { cols: 3, rows: 4, trim }); f.sash(u, 6, 1.1, 1.6, { cols: 2, rows: 3, head: 'arch', trim }); } }
    m.box([1.9, 3.4, .2], [0, 1.7, .08], '#5b4029'); m.box([2.7, 4.3, .12], [0, 2.1, .02], trim);
    // the porch
    m.box([13.6, .4, 5], [0, .2, 2.5], '#cfc6b3');
    for (const x of [-6.2, -2.1, 2.1, 6.2]) { m.column([x, .4, 4.4], 3.5, .24, '#dcd4c2'); }
    m.box([13.4, .9, .7], [0, 5.2, 4.4], wall); for (const x of [-4.15, 0, 4.15]) m.add(new TorusGeometry(1.7, .16, 7, 20, Math.PI), trim, [x, 3.9, 4.4], [0, 0, 0], [1.05, .75, 1]);
    m.box([13.6, .25, 5], [0, 5.75, 2.4], trim); for (const x of [-4.4, 0, 4.4]) m.add(new SphereGeometry(1.95, 22, 9, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .72, 1), lead, [x, 5.85, 2.4]);
    // the minaret: twelve sides, one balcony, a lead cone
    const t: Triple = [8, 0, -1.6];
    m.box([2.4, 7.4, 2.4], [t[0], 3.7, t[2]], wall); m.add(new CylinderGeometry(.92, 1.5, 1.6, 12), trim, [t[0], 8.1, t[2]]); m.add(new CylinderGeometry(.82, .92, 13, 12), wall, [t[0], 15.2, t[2]]);
    m.add(new CylinderGeometry(1.45, .84, 1, 12), trim, [t[0], 21.6, t[2]]); m.add(new CylinderGeometry(1.5, 1.5, .14, 12), trim, [t[0], 22.15, t[2]]); m.add(new CylinderGeometry(1.48, 1.48, .85, 12, 1, true), trim, [t[0], 22.6, t[2]]); m.add(new CylinderGeometry(.68, .72, 3.4, 12), wall, [t[0], 23.8, t[2]]);
    m.add(new ConeGeometry(.95, 4.6, 14), lead, [t[0], 27.7, t[2]]); m.add(new SphereGeometry(.17, 10, 8), '#c9a45a', [t[0], 30.1, t[2]]); m.add(new CylinderGeometry(.03, .03, 1.1, 6), '#c9a45a', [t[0], 30.6, t[2]]);
    m.box([30, 1.8, .5], [0, .9, 10], '#cfc6b3'); m.box([30.3, .2, .8], [0, 1.85, 10], '#a35a42');
    return m.done(SARAJEVO_METRE);
}
