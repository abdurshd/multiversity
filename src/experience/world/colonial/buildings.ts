/* Georgian buildings of Philadelphia and London, in metres with their fronts to +z. */
import { BoxGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';

const BRICK = '#8f4c38', WHITE = '#ece6d8', SLATE = '#50545a', LEAD = '#5f7f74';

/** Size of a metre for the State House. People in the yard are larger, as on a stage. */
export const STATE_METRE = 1.42;
/** Where the great bell hangs, measured in metres from the middle of the hall. */
export const BELL_AT: [number, number, number] = [0, 18.3, 11.2];

/** The Pennsylvania State House from its yard: the long hall, the bell tower in front of it, arcades and two office wings. */
export function buildStateHouse(): Built {
    const m = mason(3), W = 32.6, D = 13.4, H = 10.2, f = D / 2;
    m.wall([W, H, D], [0, H / 2, 0], BRICK);
    m.box([W + .24, .5, D + .24], [0, .25, 0], '#a59a88');
    m.box([W + .16, .3, D + .16], [0, 5.35, 0], WHITE);
    m.quoins(W, D, .5, H - .7, [0, 0], WHITE);
    m.cornice(W, D, H, [0, 0], WHITE);
    m.roof(W, D - 1, 3.6, [0, H, 0], SLATE, 0, .3);
    for (const s of [-1, 1]) {
        m.gable(D - 1, 3.5, .3, [s * (W / 2 - .1), H, 0], BRICK, Math.PI / 2, true);
        // chimneys joined in pairs above the gable ends
        for (const z of [-2.4, 2.4]) m.chimney([s * (W / 2 - .7), H - .2, z], 6.2, BRICK, 1.2, 1.9, 3);
        m.wall([1, 1.5, 3.2], [s * (W / 2 - .7), H + 3.4, 0], BRICK);
        m.balustrade([s * 4.6, 1], [s * (W / 2 - 1.6), 1], H + 3, WHITE);
        for (const x of [7.4, 11.6]) {
            m.box([1.5, 1.7, 2], [s * x, H + 1.25, f - 1.7], WHITE);
            m.face([s * x, H + 1.25, f - .7]).sash(0, .1, .95, 1.25, { trim: 'none' });
            m.gable(1.9, .75, 2.4, [s * x, H + 2.1, f - 1.75], WHITE);
        }
    }
    const front = m.face([0, 0, f]);
    for (const s of [-1, 1]) for (const x of [6.4, 9.3, 12.2, 14.9]) {
        front.sash(s * x, 3, 1.35, 2.75, { cols: 4, rows: 6, head: 'keystone', trim: WHITE });
        front.sash(s * x, 7.55, 1.35, 2.3, { cols: 4, rows: 6, head: 'keystone', trim: WHITE });
        front.bar(1.7, .8, .05, s * x, 5.95, .02, '#a89a86');
    }
    for (const side of [-1, 1]) {
        const end = m.face([side * W / 2, 0, 0], side * Math.PI / 2);
        for (const x of [-3.6, 0, 3.6]) for (const y of [3, 7.5]) end.sash(x, y, 1.2, 2.3, { head: 'keystone', trim: WHITE });
    }

    // the tower: three storeys of brick, a wooden bell chamber, an eight-sided lantern and a spire
    const T = 9, tz = f + T / 2, TH = 17;
    m.wall([T, TH, T], [0, TH / 2, tz], BRICK);
    m.box([T + .24, .5, T + .24], [0, .25, tz], '#a59a88');
    m.quoins(T, T, .5, TH - .7, [0, tz], WHITE);
    for (const y of [5.35, 11.2]) { m.box([T + .3, .34, T + .3], [0, y, tz], WHITE); m.box([T + .6, .12, T + .6], [0, y + .22, tz], WHITE); }
    m.cornice(T, T, TH, [0, tz], WHITE);
    const tower = m.face([0, 0, tz + T / 2]);
    tower.door(0, 2, 3.1, { paint: '#3a4a42', trim: WHITE });
    for (const x of [-2.9, 2.9]) tower.sash(x, 2.9, .95, 2.3, { cols: 2, rows: 5, head: 'keystone', trim: WHITE });
    // a wide window with a round head between two narrow ones
    tower.sash(0, 7.9, 1.7, 3, { cols: 4, rows: 6, head: 'arch', trim: WHITE });
    for (const x of [-1.75, 1.75]) { tower.sash(x, 7.6, .8, 2.4, { cols: 2, rows: 5, trim: WHITE }); tower.bar(.22, 3, .2, x * .66, 7.7, .1, WHITE); }
    tower.bar(4.9, .22, .3, 0, 5.95, .16, WHITE);
    tower.sash(0, 13.8, 1.35, 2.4, { cols: 4, rows: 6, head: 'keystone', trim: WHITE });
    for (const x of [-2.7, 2.7]) tower.sash(x, 13.8, 1, 2, { cols: 3, rows: 4, head: 'keystone', trim: WHITE });
    for (const side of [-1, 1]) {
        const flank = m.face([side * T / 2, 0, tz], side * Math.PI / 2);
        for (const y of [2.9, 7.9, 13.8]) for (const x of [-2, 2]) flank.sash(x, y, 1.1, 2.1, { head: 'keystone', trim: WHITE });
    }
    const chamber = 7.2, foot = TH, floor = .5;
    m.box([T + .4, floor, T + .4], [0, foot + floor / 2, tz], WHITE);
    for (const a of [0, 1, 2, 3]) {
        const c = Math.cos(a * Math.PI / 2), s = Math.sin(a * Math.PI / 2), at = (x: number, z: number): [number, number] => [x * c + z * s, tz - x * s + z * c];
        m.balustrade(at(-T / 2 + .1, T / 2 - .1), at(T / 2 - .1, T / 2 - .1), foot + floor, WHITE, .95);
        const [ux, uz] = at(T / 2 - .1, T / 2 - .1);
        m.urn([ux, foot + floor + 1, uz], .95, WHITE);
        // open arches round the bell
        const side = m.face([s * chamber / 2, foot + floor, tz + c * chamber / 2], a * Math.PI / 2);
        for (const x of [-chamber / 2 + .35, -1.55, 1.55, chamber / 2 - .35]) side.bar(.62, 4.1, .62, x, 2.05, -.3, WHITE);
        side.bar(chamber, .85, .6, 0, 4.15, -.3, WHITE);
        for (let i = 0; i < 9; i++) { const g = (i + .5) / 9 * Math.PI; side.bar(.5, .22, .5, Math.cos(g) * 1.35, 2.6 + Math.sin(g) * 1.15, -.3, WHITE, g + Math.PI / 2); }
        for (const x of [-2.55, 2.55]) for (let k = 0; k < 9; k++) side.bar(1.35, .06, .3, x, .5 + k * .38, -.35, '#cfc7b6');
    }
    m.box([chamber - .4, .15, chamber - .4], [0, foot + floor + 4.4, tz], '#8c8272');
    m.cornice(chamber, chamber, foot + floor + 4.9, [0, tz], WHITE);
    const deck = foot + floor + 4.9;
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.urn([x * 3.2, deck, tz + z * 3.2], .9, WHITE);
    m.add(new CylinderGeometry(2.35, 2.5, 3.9, 8), WHITE, [0, deck + 1.95, tz], [0, Math.PI / 8, 0]);
    m.add(new CylinderGeometry(2.75, 2.5, .35, 8), WHITE, [0, deck + 4, tz], [0, Math.PI / 8, 0]);
    for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4, panel = m.face([Math.sin(a) * 2.26, deck, tz + Math.cos(a) * 2.26], a);
        panel.bar(1.05, 2.5, .05, 0, 1.75, .02, '#414a48');
        for (let i = 0; i < 9; i++) panel.bar(1.02, .13, .12, 0, .62 + i * .28, .05, '#d8d1c2');
        for (const x of [-.6, .6]) panel.bar(.14, 2.9, .16, x, 1.8, .05, WHITE);
        panel.bar(1.35, .2, .18, 0, 3.2, .06, WHITE);
    }
    m.add(new SphereGeometry(2.45, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), LEAD, [0, deck + 4.15, tz], [0, 0, 0], [1, .78, 1]);
    m.add(new CylinderGeometry(.85, .95, 1.9, 8), WHITE, [0, deck + 6.8, tz]);
    m.add(new CylinderGeometry(1.15, .9, .22, 8), WHITE, [0, deck + 7.8, tz]);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; m.box([.34, 1.15, .05], [Math.sin(a) * .88, deck + 6.85, tz + Math.cos(a) * .88], '#38424a', [0, a, 0]); }
    m.spire([0, deck + 7.9, tz], .85, 5, 8, LEAD);
    m.add(new SphereGeometry(.26, 12, 9), '#c89b45', [0, deck + 13, tz]);
    m.box([1.4, .05, .06], [0, deck + 13.7, tz], '#c89b45');
    m.box([.05, 1.2, .05], [0, deck + 13.6, tz], '#c89b45');

    // arcades out to the offices on both sides
    for (const s of [-1, 1]) {
        const x0 = W / 2, long = 8.4, mid = s * (x0 + long / 2);
        m.wall([long, 1.35, 3.4], [mid, 4.05, -1.4], BRICK);
        m.cornice(long, 3.4, 4.95, [mid, -1.4], WHITE, false);
        m.roof(long, 3.4, 1, [mid, 4.95, -1.4], SLATE, 0, .2);
        for (const z of [-2.9, .1]) for (let i = 0; i <= 3; i++) {
            const x = s * (x0 + .3 + i * (long - .6) / 3);
            m.wall([.62, 3.5, .5], [x, 1.75, z], BRICK); m.box([.8, .16, .66], [x, 2.35, z], WHITE); m.box([.8, .3, .66], [x, .15, z], WHITE);
            if (i < 3) for (let k = 0; k < 9; k++) {
                const g = (k + .5) / 9 * Math.PI;
                m.box([.44, .2, .56], [x + s * (long - .6) / 6 + Math.cos(g) * 1.02, 2.45 + Math.sin(g) * 1.02, z], k === 4 ? WHITE : '#a5634b', [0, 0, g + Math.PI / 2]);
            }
        }
        const ox = s * (x0 + long + 6);
        m.wall([12, 7.4, 10], [ox, 3.7, -1.4], BRICK);
        m.box([12.2, .45, 10.2], [ox, .22, -1.4], '#a59a88'); m.box([12.14, .26, 10.14], [ox, 3.85, -1.4], WHITE);
        m.quoins(12, 10, .45, 6.9, [ox, -1.4], WHITE);
        m.cornice(12, 10, 7.4, [ox, -1.4], WHITE);
        m.roof(12, 10, 3.2, [ox, 7.4, -1.4], SLATE, 3.6);
        for (const x of [-4, 4]) m.chimney([ox + x, 8.4, -1.4], 3.6, BRICK, .9, 1.7, 2);
        const office = m.face([ox, 0, 3.6]);
        office.door(0, 1.3, 2.5, { paint: '#4b3527', trim: WHITE });
        for (const x of [-4.1, -2.2, 2.2, 4.1]) office.sash(x, 2.2, 1.05, 1.95, { head: 'keystone', trim: WHITE });
        for (const x of [-4.1, -2.1, 0, 2.1, 4.1]) office.sash(x, 5.5, 1.05, 1.7, { head: 'keystone', trim: WHITE });
        const flank = m.face([ox - s * 6, 0, -1.4], -s * Math.PI / 2);
        for (const x of [-2.6, 2.6]) flank.sash(x, 5.5, 1, 1.7, { head: 'keystone', trim: WHITE });
    }
    return m.done(STATE_METRE);
}

/** Christ Church: a galleried brick nave with a white steeple over the street. */
export function buildChurch(): Built {
    const m = mason(9), W = 18, D = 30, H = 11, brick = '#8a4a37';
    m.wall([W, H, D], [0, H / 2, 0], brick);
    m.box([W + .3, .6, D + .3], [0, .3, 0], '#a59a88'); m.box([W + .2, .3, D + .2], [0, 5.6, 0], WHITE);
    m.quoins(W, D, .6, H - .7, [0, 0], WHITE);
    m.cornice(W, D, H, [0, 0], WHITE);
    m.gable(W + 1, 4.6, D + .6, [0, H, 0], SLATE);
    for (const z of [-D / 2 - .15, D / 2 + .15]) m.gable(W, 4.4, .2, [0, H, z], brick, 0, true);
    for (const s of [-1, 1]) {
        const side = m.face([s * W / 2, 0, 0], s * Math.PI / 2);
        for (let i = 0; i < 6; i++) {
            const x = -12.2 + i * 4.9;
            side.sash(x, 2.9, 1.7, 2.5, { cols: 5, rows: 6, head: 'arch', trim: WHITE });
            side.sash(x, 7.9, 1.7, 2.7, { cols: 5, rows: 6, head: 'arch', trim: WHITE });
            if (i < 5) side.bar(.6, H - 1, .22, x + 2.45, H / 2, .1, brick);
        }
        for (let i = 0; i <= 6; i++) m.urn([s * (W / 2 - .2), H + .1, -D / 2 + .4 + i * (D - .8) / 6], .9, WHITE);
    }
    const T = 7.6, tz = D / 2 + T / 2, TH = 19;
    m.wall([T, TH, T], [0, TH / 2, tz], brick);
    m.quoins(T, T, 0, TH - .7, [0, tz], WHITE);
    for (const y of [5.6, 12.4]) { m.box([T + .3, .32, T + .3], [0, y, tz], WHITE); m.box([T + .7, .12, T + .7], [0, y + .2, tz], WHITE); }
    m.cornice(T, T, TH, [0, tz], WHITE);
    for (const a of [0, Math.PI / 2, -Math.PI / 2]) {
        const f = m.face([Math.sin(a) * T / 2, 0, tz + Math.cos(a) * T / 2], a);
        if (a === 0) f.door(0, 1.9, 3.1, { paint: '#4a3325', trim: WHITE }); else f.sash(0, 3, 1.4, 2.6, { head: 'arch', trim: WHITE });
        f.sash(0, 8.8, 1.8, 3, { cols: 5, rows: 6, head: 'arch', trim: WHITE });
        f.bar(1.9, 3.4, .06, 0, 15.6, .02, '#39423f');
        for (let i = 0; i < 12; i++) f.bar(1.86, .13, .16, 0, 14.1 + i * .28, .07, '#d5cebf');
        for (const x of [-1.1, 1.1]) f.bar(.24, 3.8, .22, x, 15.7, .08, WHITE);
        f.bar(2.7, .3, .3, 0, 17.7, .1, WHITE);
    }
    const lift = (y: number, r: number, h: number) => {
        m.add(new CylinderGeometry(r * .94, r, h, 8), WHITE, [0, y + h / 2, tz], [0, Math.PI / 8, 0]);
        m.add(new CylinderGeometry(r * 1.16, r, .34, 8), WHITE, [0, y + h, tz], [0, Math.PI / 8, 0]);
        for (let k = 0; k < 8; k++) {
            const a = k * Math.PI / 4, p = m.face([Math.sin(a) * r * .9, y, tz + Math.cos(a) * r * .9], a);
            p.bar(r * .4, h * .62, .05, 0, h * .48, .02, '#39423f');
            for (let i = 0; i < 6; i++) p.bar(r * .39, .1, .1, 0, h * (.22 + i * .1), .05, '#d5cebf');
        }
    };
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.urn([x * 3.3, TH, tz + z * 3.3], 1.3, WHITE);
    lift(TH, 2.9, 5); lift(TH + 5.2, 2.1, 3.6);
    m.spire([0, TH + 9, tz], 1.75, 15, 8, '#dcd6c8');
    m.add(new SphereGeometry(.42, 14, 10), '#c89b45', [0, TH + 24.2, tz]);
    m.box([.09, 1.8, .09], [0, TH + 25.3, tz], '#c89b45'); m.box([1.6, .09, .09], [0, TH + 25.4, tz], '#c89b45');
    return m.done(1.15);
}

export interface Row { at: [number, number, number]; turn: number; count: number }

/** Terraces of town houses, each a little different from its neighbour. */
export function buildTerraces(rows: Row[], style: 'philadelphia' | 'london' | 'winter', metre: number): Built {
    const m = mason(style.length), london = style === 'london', winter = style === 'winter', random = mulberry32(london ? 33 : winter ? 8 : 4);
    const walls = london ? ['#7b6a58', '#8a7762', '#6e5b4d', '#94836b', '#74503f'] : ['#8f4c38', '#83422f', '#9b5a41', '#7a4a38', '#8d5a48'];
    const doors = ['#2f4a3e', '#5b2621', '#28394c', '#3b2c22', '#1f2524'], blinds = ['#33493f', '#2f3d49', '#4c3a2b', '#e1dac9'];
    for (const row of rows) {
        const wide = 5.1, face = m.face(row.at, row.turn);
        for (let i = 0; i < row.count; i++) {
            const x = (i - (row.count - 1) / 2) * (wide + .02), floors = london ? 3 + Math.floor(random() * 1.6) : 2 + Math.floor(random() * 1.8), storey = 2.85, base = .5;
            const high = base + floors * storey + .5, deep = 9, colour = walls[Math.floor(random() * walls.length)], trim = random() < .8 ? '#e2dbcb' : '#c9bda5';
            const spot = (u: number, y: number, z: number) => face.spot(x + u, y, z - deep / 2), turn: [number, number, number] = [0, row.turn, 0];
            m.wall([wide, high, deep], spot(0, high / 2, 0), colour, turn);
            face.bar(wide + .04, base, .08, x, base / 2, .02, '#988d7c');
            face.bar(wide, .3, .12, x, base + storey + .1, .02, trim);
            for (const [drop, tall, out] of [[.08, .16, .5], [.25, .18, .34], [.42, .16, .2]]) face.bar(wide, tall, out, x, high - drop, out / 2, trim);
            for (let k = 0; k < 10; k++) face.bar(.15, .14, .24, x - wide / 2 + (k + .5) * wide / 10, high - .43, .24, trim);
            const slate = winter ? '#dfe6e8' : random() < .5 ? '#53565a' : '#5d4c41';
            if (london) {
                face.bar(wide, .9, .3, x, high + .45, -.15, colour);
                face.bar(wide, .14, .5, x, high + .95, -.12, trim);
                m.box([wide, .3, deep - .4], spot(0, high + .3, 0), '#54575a', turn);
            } else {
                const up = 2.7, slope = Math.hypot(deep / 2, up), lean = Math.atan2(up, deep / 2);
                m.gable(deep, up - .1, wide, spot(0, high, 0), colour, row.turn + Math.PI / 2, true);
                for (const s of [-1, 1]) face.put(new BoxGeometry(wide + .06, .14, slope + .35).rotateX(s * lean), slate, x, high + up / 2, s * deep / 4 - deep / 2);
            }
            for (const s of [-1, 1]) {
                if (random() < .25) continue;
                const [cx, cy, cz] = spot(s * (wide / 2 - .4), high - .2, -1);
                m.chimney([cx, cy, cz], london ? 3.2 : 4.6, colour, .75, 1.4, 3);
            }
            const door = random() < .5 ? -1 : 1, step = wide / 3, shutter = !london && random() < .75 ? blinds[Math.floor(random() * blinds.length)] : undefined;
            for (let floor = 0; floor < floors; floor++) for (const k of [-1, 0, 1]) {
                if (floor === 0 && k === door) continue;
                const h = floor === 0 ? 1.8 : floor === 1 ? 1.75 : 1.35, w = shutter ? .8 : .95;
                face.sash(x + k * step, base + floor * storey + 1.55, w, h, { cols: 3, rows: 4, trim, head: 'keystone', shutters: shutter });
            }
            const up = m.face(face.spot(x + door * step, 0, 0), row.turn);
            up.door(0, .98, 2.15, { paint: doors[Math.floor(random() * doors.length)], trim, pediment: random() < .5 });
            if (london) {
                // iron railings in front of the basement steps
                face.bar(step * 2 - .2, .05, .05, x - door * step / 2, 1.12, 1.05, '#1d2022');
                for (let k = 0; k < 20; k++) face.bar(.025, 1.1, .025, x - door * step / 2 + (k - 9.5) * (step * 2 - .3) / 20, .6, 1.05, '#1d2022');
            }
        }
    }
    return m.done(metre);
}
