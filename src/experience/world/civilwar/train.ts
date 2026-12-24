/* What stood behind the Union line on Cemetery Ridge: limbers, ambulances, drums and the surgeons' canvas. Metres; fronts to +z. */
import { BoxGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, wheel, type Triple } from '../../battle/machines';
import { buildCrate, buildFire } from '../bivouac';
import { buildDrum } from '../revolution/square';

const box = (w: number, h: number, d: number, tone: string, at: Triple, turn?: Triple) => piece(new BoxGeometry(w, h, d), tone, at, turn);
const GREEN = '#59653f', IRON = '#2f2e2c', OAK = '#7d5f41', CANVAS = '#ddd3ba';

/** The ammunition chest on its two wheels, with the pole for six horses. */
function buildLimber() {
    return join([
        ...[-1, 1].flatMap(s => wheel(.72, 14, GREEN).map(p => p.translate(s * .76, .72, 0))),
        piece(pipe(.05, 1.62, .05, 10), IRON, [0, .72, 0], [0, 0, Math.PI / 2]), box(1.1, .16, .8, GREEN, [0, .9, 0]), box(1.1, .5, .56, GREEN, [0, 1.24, 0]), box(1.16, .07, .62, '#6b7a55', [0, 1.52, 0]),
        ...[-.36, .36].map(x => box(.06, .56, .6, IRON, [x, 1.26, 0])), box(1.3, .05, .3, OAK, [0, .74, .72]), box(.12, .12, 3.2, OAK, [0, .78, 2.1]), box(1.5, .07, .07, OAK, [0, .8, .95]),
        piece(new TorusGeometry(.1, .02, 6, 12), IRON, [0, .8, -.62]), piece(new CylinderGeometry(.13, .15, .32, 12), '#5a4632', [.4, .5, -.35]),
    ]);
}

/** A four-wheeled army ambulance: white canvas stretched over ash hoops. */
function buildAmbulance() {
    const out: BufferGeometry[] = [];
    for (const [z, r] of [[-1, .66], [1.05, .5]]) { out.push(...[-1, 1].flatMap(s => wheel(r, 12, '#8a6a43').map(p => p.translate(s * .82, r, z))), piece(pipe(.045, 1.7, .045, 8), IRON, [0, r, z], [0, 0, Math.PI / 2])); }
    out.push(box(1.36, .1, 3.2, OAK, [0, .92, 0])); for (const s of [-1, 1]) out.push(box(.06, .52, 3.2, '#4d6080', [s * .67, 1.2, 0]), box(.07, .05, 3.24, '#7a8aa3', [s * .69, 1.46, 0]));
    out.push(box(1.36, .5, .06, '#4d6080', [0, 1.18, 1.6]), box(1.2, .1, .42, OAK, [0, 1.5, 1.35]), box(1.2, .4, .05, OAK, [0, 1.02, 1.95], [-.5, 0, 0]));
    const arch = Array.from({ length: 11 }, (_, i): [number, number] => { const a = i / 10 * Math.PI; return [Math.cos(a) * (.74 + Math.sin(a) * .06), 1.46 + Math.sin(a) ** .8 * 1.05]; });
    for (let i = 0; i < 10; i++) {
        const [ax, ay] = arch[i], [bx, by] = arch[i + 1], long = Math.hypot(bx - ax, by - ay);
        for (let k = 0; k < 4; k++) out.push(box(long + .02, .025, .66, k % 2 ? CANVAS : '#e4dcc6', [(ax + bx) / 2 * (1 - (k % 2) * .012), (ay + by) / 2 - (k % 2) * .015, -1.16 + k * .65], [0, 0, Math.atan2(by - ay, bx - ax)]));
        for (let k = 0; k < 5; k++) out.push(box(long + .03, .05, .05, '#c6b993', [(ax + bx) / 2 * 1.015, (ay + by) / 2 + .012, -1.48 + k * .65], [0, 0, Math.atan2(by - ay, bx - ax)]));
    }
    out.push(box(.1, .1, 2.8, OAK, [0, .66, 2.7]), box(1.4, .07, .07, OAK, [0, .7, 1.7]), piece(new CylinderGeometry(.2, .2, .5, 16).rotateZ(Math.PI / 2), '#7a5a3a', [0, .8, -1.86]));
    return join(out);
}

/** An open canvas fly on poles, with a table and two cots of straw and blanket under it. */
function buildFly() {
    const out: BufferGeometry[] = [], half = 2.3, deep = 3.1;
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
        const t = (i + .5) / 5, x = s * half * t, y = 2.75 - t * .8 - Math.sin(t * Math.PI) * .1;
        out.push(box(half / 5 + .05, .03, deep * 2, i % 2 ? CANVAS : '#e6dec8', [x, y, 0], [0, 0, -s * (.34 + Math.cos(t * Math.PI) * .12)]));
    }
    for (const z of [-deep, 0, deep]) { out.push(piece(pipe(.045, 2.8, .045, 8), OAK, [0, 1.4, z])); for (const s of [-1, 1]) out.push(piece(pipe(.035, 1.95, .035, 8), OAK, [s * half, .97, z]), piece(pipe(.01, 2.5, .01, 4), '#b7a67f', [s * (half + .72), .96, z], [0, 0, s * .66])); }
    for (const [x, z] of [[-1.45, -1.6], [-1.45, 1.3], [1.45, -1.7]]) out.push(box(.86, .18, 1.95, '#b89c5d', [x, .12, z]), piece(slab([[-.9, 0], [.9, 0], [.86, .12], [-.86, .14]], .8, .03), '#7f8590', [x, .2, z]), box(.6, .12, .3, '#d9d0ba', [x, .34, z - .78]));
    out.push(box(.9, .06, 1.9, OAK, [1.3, .8, 1.2])); for (const x of [.95, 1.65]) for (const z of [.4, 2]) out.push(box(.07, .78, .07, OAK, [x, .39, z]));
    for (const [x, z, h] of [[1.2, .6, .2], [1.45, .8, .14], [1.15, 1.7, .24]]) out.push(piece(new CylinderGeometry(.06, .06, h, 10), '#48604f', [x, .83 + h / 2, z])); out.push(box(.36, .1, .5, '#e4dccb', [1.35, .88, 1.3]), piece(new CylinderGeometry(.2, .16, .3, 14), '#6b6f72', [.7, .15, 2.4]));
    return join(out);
}

const placed = (shape: BufferGeometry, x: number, z: number, turn = 0, y = 0) => shape.rotateY(turn).translate(x, y, z);

/** Where the drummers stand (their drums hang at the left hip), in metres. */
export const DRUMMERS: [number, number][] = [[-8.1, 30.8], [-7.1, 31], [-6.1, 30.8], [-5.1, 31.05], [-25.7, 34.4]];
/** Seats around the fires and beside the surgeons' canvas: x, z, facing. */
export const SEATS: [number, number, number][] = [[10.9, 35.9, 1.2], [13.3, 34.4, -.7], [13.2, 36.6, -2.4], [-37.6, 38.6, 1.4], [-35.4, 37.6, -1], [25.2, 40.6, .5], [25.1, 38.9, 1.2], [31.6, 41.9, -.6]];
export const AMBULANCES: [number, number, number][] = [[34.3, 38.2, .5], [37.4, 41.4, .2], [1.2, 38.6, -1.2]];

export function buildTrain() {
    const out: BufferGeometry[] = [];
    for (const x of [-20, 15, 35]) out.push(placed(buildLimber(), x + .3, 35.4, .06 * x % .3));
    for (const [x, z, turn] of AMBULANCES) out.push(placed(buildAmbulance(), x, z, turn));
    out.push(placed(buildFly(), 28.4, 40.2, .25));
    for (const [x, z] of [[12.2, 35.6], [-36.5, 38]]) out.push(placed(buildFire(), x, z, x));
    for (const [x, z, turn] of [[14.9, 37.2, .4], [-18, 33.4, 1.1], [26, 42.6, .2], [-33.8, 38.6, .5], [32, 39.6, 1.3]]) out.push(placed(buildCrate(), x, z, turn));
    for (const [x, z, turn] of SEATS) out.push(placed(box(.56, .42, .4, x % 1 > .5 ? '#8a6a45' : '#775a3b', [0, .21, 0]), x, z, turn));
    for (const [x, z] of DRUMMERS) out.push(placed(buildDrum('#33456f').scale(.72, .72, .72).rotateX(.35), x + .12, z - .34, 0, .86));
    return join(out);
}
