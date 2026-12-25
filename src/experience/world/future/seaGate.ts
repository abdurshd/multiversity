/* The sea wall of Lagos and its gate, in metres: the middle of the opening is the origin, the quay behind it is at height nought, the water stands 1.2 below. The sea lies towards -z. */
import { BoxGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { mulberry32 } from '../parts';

export const block = (w: number, h: number, d: number, colour: string, at: Triple, turn: Triple = [0, 0, 0]) => piece(new BoxGeometry(w, h, d), colour, at, turn);
const GREY = ['#8a8f8d', '#838886', '#90948f', '#7d8381'];

/** Thirty years of concrete: battered faces cast in lifts, buttresses, the tide's marks at the foot, a road and a rail on top. */
export function buildSeaWall() {
    const random = mulberry32(2100), out: BufferGeometry[] = [];
    for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
            const x = side * (16.5 + i * 9);
            for (let lift = 0; lift < 7; lift++) { const y = -5 + lift * 4.6, deep = 9 - lift * .72; out.push(block(8.94, 4.52, deep, GREY[(i * 3 + lift * 5) % 4], [x, y + 2.3, 0])); }
            // the buttress, narrower as it climbs, on both faces
            for (const face of [-1, 1]) {
                out.push(piece(slab([[0, -5], [3.6, -5], [3.2, 4], [1.2, 24], [0, 25.4]], 1.5, .06), '#7b817f', [x + side * 4.5, 0, face * 2.6], [0, face < 0 ? Math.PI : 0, 0]));
                // the tide has painted the foot
                out.push(block(8.9, 1.5, .1, '#3d4a3a', [x, -.7, face * 4.42]), block(8.9, .7, .09, '#565f4c', [x, .5, face * 4.4]));
                if (random() < .75) out.push(block(.16 + random() * .3, 6 + random() * 9, .06, '#6b625a', [x + (random() - .5) * 7, 14 + random() * 5, face * 2.98], [face * -.075, 0, 0]));
                // a drain with an iron flap
                if (i % 2) out.push(piece(pipe(.75, .5, .75, 14), '#5b615f', [x - 1.5, 5.6, face * 3.95], [Math.PI / 2, 0, 0]), piece(pipe(.55, .54, .55, 14), '#1d2224', [x - 1.5, 5.6, face * 3.98], [Math.PI / 2, 0, 0]));
            }
            out.push(block(9, .5, 6.2, '#9a9e99', [x, 27.4, 0]), block(9, 1, .3, '#868c89', [x, 28.1, -2.9]));
            for (let k = 0; k < 5; k++) out.push(block(.07, 1.1, .07, '#c9b05a', [x - 4 + k * 2, 28.2, 2.9]));
            for (const y of [28.75, 28.3]) out.push(block(9, .06, .06, '#c9b05a', [x, y, 2.9]));
            // solar roof over the road on the wall
            if (i % 3 === 1) { out.push(block(7, .1, 3, '#1f2e44', [x, 31, .2], [-.28, 0, 0])); for (const k of [-3, 3]) out.push(block(.14, 3, .14, '#6b7276', [x + k, 29.3, .4])); }
        }
        // the tower beside the opening, with stairs of light and a machine room
        const t = side * 9.8;
        out.push(block(4.6, 36, 10.4, '#868c8a', [t, 13, 0]), block(5.1, .7, 11, '#9a9e99', [t, 31.2, 0]), block(5, .5, 10.9, '#767d7b', [t, 21.5, 0]), block(5, 2.2, 10.9, '#3d4a3a', [t, -1.3, 0]));
        out.push(block(4, 5.4, 8.6, '#6f7774', [t, 34, 0]), block(4.6, .4, 9.4, '#9a9e99', [t, 36.9, 0]));
        // steel groove in which the gate runs
        out.push(block(.5, 32, 1.9, '#4b5358', [side * 7.62, 11, 0]), block(.7, 32, .3, '#a8702c', [side * 7.5, 11, 1]), block(.7, 32, .3, '#a8702c', [side * 7.5, 11, -1]));
        // the height of the water, painted on both faces: one bar for every metre
        for (const face of [-1, 1]) for (let y = 0; y < 13; y++) out.push(block(y % 5 ? .7 : 1.3, .16, .06, y < 4 ? '#e9e4d2' : '#c8452f', [side * 8.6, y - .4, face * 5.24]), block(.12, .9, .06, y < 4 ? '#e9e4d2' : '#c8452f', [side * 8.02, y, face * 5.24]));
        out.push(rung(side));
    }
    // the bridge of the winches over the opening
    out.push(block(24, 5, 7.4, '#79807e', [0, 25, 0]), block(24.6, .5, 8, '#9a9e99', [0, 27.7, 0]), block(24.4, .5, 7.9, '#5f6765', [0, 22.6, 0]));
    for (let i = -5; i <= 5; i++) for (const face of [-1, 1]) out.push(block(.28, 4.9, .3, '#8e9491', [i * 2.2, 25, face * 3.8]));
    for (const x of [-4.5, 0, 4.5]) out.push(piece(pipe(1.1, 3.4, 1.1, 20), '#a8702c', [x, 29.4, 0], [0, 0, Math.PI / 2]), block(1, 2.6, 2.8, '#59625f', [x + 2.2, 29.2, 0]));
    return join(out);
}
/** Iron rungs up the tower, from the water to the top. */
function rung(side: number) {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 40; i++) out.push(block(.62, .05, .1, '#b8894a', [side * 10.6, -1 + i * .44, 5.36]));
    for (const x of [-.32, .32]) out.push(block(.06, 17.6, .08, '#b8894a', [side * 10.6 + x, 7.6, 5.38]));
    return join(out);
}

/** The gate itself: one steel leaf with its ribs, wet and rusty at the lower edge. Its lower edge is the origin. */
export function buildGateLeaf() {
    const out: BufferGeometry[] = [block(15, 19, .5, '#5d6a70', [0, 9.5, 0])];
    for (let i = 0; i < 9; i++) out.push(block(15, .34, 1.5, i % 2 ? '#6f7c82' : '#667378', [0, .4 + i * 2.25, 0]), block(15, .12, 1.56, '#8a5a34', [0, .16 + i * 2.25, 0]));
    for (let i = 0; i <= 6; i++) out.push(block(.26, 19, 1.3, '#66737a', [-7.2 + i * 2.4, 9.5, 0]));
    for (const face of [-1, 1]) { for (let i = 0; i < 13; i++) out.push(block(.9, 1.1, .05, i % 2 ? '#e0b13a' : '#23282a', [-7 + i * 1.17, .7, face * .8], [0, 0, .5])); out.push(block(15, 2.6, .06, '#6a4a34', [0, 2.7, face * .27])); }
    out.push(block(15, .4, .7, '#202426', [0, -.1, 0]));
    return join(out);
}
/** Hoisting ropes, of the length one metre: stretch them. */
export const buildRopes = () => join([-6, -5.6, -.2, .2, 5.6, 6].map(x => piece(pipe(.055, 1, .055, 6), '#2b3032', [x, .5, 0])));

/** Everything on the wall that shines by itself: the slits of the towers, the winch room, red lamps, floodlights. */
export function buildWallLights() {
    const out: BufferGeometry[] = [], warm = '#ffc98a', cold = '#cfe4f2';
    for (const face of [-1, 1]) {
        for (const side of [-1, 1]) { for (let i = 0; i < 6; i++) out.push(block(.42, 1.5, .08, i % 3 ? warm : '#7a4a26', [side * 9.2, 6 + i * 4.1, face * 5.2])); out.push(block(3, 1.3, .08, warm, [side * 9.8, 34.6, face * 4.32])); }
        for (let i = -5; i < 5; i++) if ((i + face) % 3) out.push(block(1.7, 1.2, .06, i % 2 ? warm : '#e8b47c', [i * 2.2 + 1.1, 25.6, face * 3.74]));
        for (const x of [-7.2, -2.4, 2.4, 7.2]) out.push(block(.9, .4, .3, cold, [x, 22.2, face * 4.1]));
        for (const side of [-1, 1]) for (const i of [1, 4, 7]) out.push(block(1, .36, .3, cold, [side * (16.5 + i * 9), 26.6, face * 3.5]));
    }
    for (const x of [-9.8, 9.8]) out.push(piece(new CylinderGeometry(.18, .18, .5, 10), '#ff4a34', [x, 38.2, 0]));
    return join(out);
}

/** The hand winch and its desk: when the current fails, two people can still turn the gate. */
export function buildWinch() {
    const out: BufferGeometry[] = [block(2.6, .2, 1.7, '#5a6266', [0, .1, 0])];
    for (const x of [-.95, .95]) out.push(piece(slab([[-.6, .2], [.6, .2], [.28, 1.75], [-.28, 1.75]], .16, .02), '#c08a34', [x, 0, 0]));
    out.push(piece(pipe(.46, 1.7, .46, 22), '#41494d', [0, 1.2, 0], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 11; i++) out.push(piece(new TorusGeometry(.49, .035, 6, 22), '#2a2f31', [-.72 + i * .144, 1.2, 0], [0, Math.PI / 2, 0]));
    // the big hand wheel, with eight spokes and a grip
    out.push(piece(new TorusGeometry(.82, .05, 8, 34), '#b5402c', [1.28, 1.2, 0], [0, Math.PI / 2, 0]), piece(pipe(.1, .5, .1, 12), '#d8c9a0', [1.2, 1.2, 0], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 4; i++) out.push(block(.05, 1.62, .06, '#b5402c', [1.28, 1.2, 0], [i * Math.PI / 4, 0, 0]));
    out.push(piece(pipe(.035, .3, .035, 8), '#2a2320', [1.46, 1.9, .3], [0, 0, Math.PI / 2]));
    return join(out);
}
/** Desk with levers and a lamp for each rope. */
export function buildLeverDesk() {
    const out: BufferGeometry[] = [block(1.5, .85, .6, '#4e5a5e', [0, .43, 0]), piece(slab([[-.34, .84], [.34, .84], [.34, .92], [-.34, 1.16]], 1.54, .015), '#66747a', [0, 0, 0])];
    for (let i = 0; i < 4; i++) out.push(block(.05, .5, .05, '#c9cdca', [-.5 + i * .33, 1.26, .02], [i === 3 ? .5 : -.35, 0, 0]), piece(new CylinderGeometry(.06, .06, .1, 10), i === 3 ? '#c8452f' : '#2a2320', [-.5 + i * .33, 1.5, i === 3 ? .14 : -.08]));
    return join(out);
}

/** A ferry launch of forty years' service, facing +z: open, eleven metres by three, with a wheel, benches and a lamp on a mast. */
export function buildLaunch() {
    const out: BufferGeometry[] = [], wood = '#8a6a48';
    // hull: bow at 4.8, stern at -4.8; bright paint over old paint
    for (const side of [-1, 1]) {
        out.push(piece(slab([[-4.8, -.5], [3.2, -.5], [4.1, .2], [4.7, 1.2], [-4.8, .95]], .12, .02), '#2f7f86', [side * 1.44, 0, 0]));
        out.push(piece(slab([[-4.84, .42], [4.4, .56], [4.52, .8], [-4.84, .66]], .16, .02), '#e2c14e', [side * 1.47, 0, 0]), piece(slab([[-4.86, .95], [4.7, 1.2], [4.78, 1.3], [-4.86, 1.05]], .26, .02), wood, [side * 1.44, 0, 0]));
        for (let i = 0; i < 4; i++) out.push(piece(new TorusGeometry(.32, .12, 8, 16), '#1d1f20', [side * 1.64, .4, -3.4 + i * 2], [0, Math.PI / 2, 0]));
        out.push(block(.42, .08, 6.4, wood, [side * 1.14, .52, -.5]));
    }
    out.push(block(2.8, .1, 9.2, '#6d5a44', [0, .02, -.2]), block(2.9, 1.5, .14, '#2f7f86', [0, .2, -4.8]), piece(slab([[3.4, -.5], [4.2, .1], [4.86, 1.28], [4.6, 1.3], [3.4, .9]], 2.8, .03), '#2a727a', [0, 0, 0]), block(2.7, .1, 1.1, wood, [0, 1.2, 4.1]));
    for (const z of [2.4, .6, -1.2]) out.push(block(2.1, .08, .42, '#9a7a54', [0, .52, z]));
    // the steering stand, the motor box, a mast with the lamp, a roof of solar cloth over the stern
    out.push(block(.9, 1.05, .4, '#3b4c50', [0, .58, -2.7]), piece(new TorusGeometry(.3, .03, 7, 20), '#2a2320', [0, 1.18, -2.98], [-.5, 0, 0]), block(1.6, .7, 1, '#55605f', [0, .4, -4.1]));
    for (const x of [-1.25, 1.25]) for (const z of [-4.4, -1.9]) out.push(block(.06, 2.1, .06, '#b9bfbc', [x, 1.95, z]));
    out.push(block(2.8, .06, 2.9, '#24344c', [0, 3.02, -3.15], [.05, 0, 0]));
    for (let i = -2; i <= 2; i++) out.push(block(.03, .08, 2.9, '#7f8c94', [i * .55, 3.03, -3.15], [.05, 0, 0]));
    out.push(piece(pipe(.05, 2.4, .04, 8), '#b9bfbc', [0, 2.4, 4.1]), block(.34, .4, .3, '#30383a', [0, 3.6, 4.1]));
    // coiled rope and a can
    out.push(piece(new TorusGeometry(.24, .06, 6, 16), '#c9b48a', [.7, 1.3, 4], [Math.PI / 2, 0, 0]), piece(pipe(.2, .5, .2, 12), '#c8452f', [-1.05, .34, -2.4]));
    return join(out);
}
export const buildLaunchLamp = () => join([block(.26, .28, .06, '#fff0cc', [0, 3.6, 4.27]), block(.1, .08, .1, '#ff5a3c', [-1.3, 3.12, -4.5]), block(.1, .08, .1, '#6fe08a', [1.3, 3.12, -4.5])]);

/** A plank canoe of the lagoon with a household in it, and no people. */
export function buildCanoe() {
    const out: BufferGeometry[] = [];
    for (const side of [-1, 1]) out.push(piece(slab([[-2.6, .12], [2.6, .12], [3.3, .62], [-3.3, .62]], .07, .01), '#6a4a30', [side * .52, 0, 0], [0, 0, side * -.24]));
    out.push(block(.86, .07, 5.6, '#53392a', [0, .06, 0]), piece(slab([[2.5, .08], [3.4, .72], [3.2, .74], [2.4, .5]], .9, .02), '#7a5636'), piece(slab([[-2.5, .08], [-3.4, .72], [-3.2, .74], [-2.4, .5]], .9, .02), '#7a5636'));
    out.push(block(.96, .06, .26, '#8a6a48', [0, .5, 1.5]), block(.96, .06, .26, '#8a6a48', [0, .5, -1.6]));
    out.push(piece(new BoxGeometry(.5, .34, .5), '#b4532f', [.05, .27, .4], [0, .4, 0]), piece(pipe(.18, .4, .18, 10), '#2f6b86', [-.2, .3, -.4]), piece(new BoxGeometry(.6, .24, .44), '#d8cdb4', [.05, .22, -.9], [0, -.3, 0]), piece(pipe(.03, 1.5, .03, 6), '#8a6a48', [.3, 1, 2.6]));
    return join(out);
}
export const buildLantern = () => join([piece(new CylinderGeometry(.12, .12, .24, 10), '#ffc070', [.3, 1.62, 2.6])]);

/** A shelter of the lower camp: a frame, a tight sheet, a raised floor. */
export function buildShelter() {
    const out: BufferGeometry[] = [block(4, .16, 3, '#6f6252', [0, .3, 0])];
    for (const x of [-1.9, 1.9]) for (const z of [-1.4, 1.4]) out.push(block(.07, 2.2, .07, '#9aa19d', [x, 1.35, z]), block(.2, .34, .2, '#565d5b', [x, .14, z]));
    out.push(piece(slab([[-1.7, 2.3], [0, 3.1], [1.7, 2.3], [1.7, 2.36], [0, 3.17], [-1.7, 2.36]], 4.3, .01), '#cfd6d2'), piece(slab([[-1.5, .4], [-1.44, .4], [-1.6, 2.32], [-1.66, 2.32]], 4.1, .01), '#bcc6c2'));
    for (const x of [-2, 2]) out.push(piece(slab([[-1.5, .4], [.5, .4], [.9, 2.6], [0, 3.1], [-1.6, 2.3]], .04, .005), '#c3ccc8', [x, 0, 0]));
    out.push(block(1.7, .3, .8, '#7a5636', [-.8, .55, -.7]), block(1.6, .16, .74, '#b4532f', [-.8, .76, -.7]), block(.6, .5, .5, '#3f6b7a', [1.2, .6, -.9]));
    return join(out);
}
export const buildShelterLamp = () => join([piece(new CylinderGeometry(.1, .13, .22, 10), '#ffd08c', [0, 2.6, .2]), block(3.6, .02, 1.6, '#5a4630', [0, 2.7, -.4])]);

/** A floodlight on a lattice mast. */
export function buildMast() {
    const out: BufferGeometry[] = [block(1.4, .5, 1.4, '#7d8381', [0, .25, 0])];
    for (const [x, z] of [[-.4, -.4], [.4, -.4], [.4, .4], [-.4, .4]]) out.push(block(.08, 13, .08, '#9aa3a6', [x, 6.8, z]));
    for (let i = 0; i < 9; i++) for (const s of [-.4, .4]) out.push(block(.05, 1.6, .05, '#8b9497', [0, 1.4 + i * 1.4, s], [0, 0, i % 2 ? .55 : -.55]), block(.05, 1.6, .05, '#8b9497', [s, 1.4 + i * 1.4, 0], [i % 2 ? .55 : -.55, 0, 0]));
    out.push(block(3, .16, .9, '#6d7679', [0, 13.3, 0]));
    for (const x of [-1, 0, 1]) out.push(block(.7, .6, .4, '#3b4346', [x, 13.8, .1], [.4, 0, 0]));
    return join(out);
}
export const buildMastGlow = () => join([-1, 0, 1].map(x => block(.58, .48, .04, '#eaf4ff', [x, 13.7, .33], [.4, 0, 0])));

/** Things on a working quay: bollards, crates of water, a rail with a gap for the ladder, cable drums. */
export function buildQuayThings() {
    const out: BufferGeometry[] = [], random = mulberry32(77);
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const z = -18 + i * 6; out.push(piece(pipe(.24, .6, .2, 12), '#c9a23e', [side * 8.05, .3, z]), piece(pipe(.32, .12, .32, 12), '#2b3032', [side * 8.05, .62, z])); }
    for (const side of [-1, 1]) out.push(block(.5, .3, 56, '#a7aaa4', [side * 7.75, -.13, 6]), block(.12, .32, 56, '#d2b23f', [side * 7.52, -.16, 6]));
    for (let i = 0; i < 13; i++) { const x = 15.6 + (i % 4) * 1.05, z = 5.6 + Math.floor(i / 4) * 1.02, y = .42; out.push(block(.96, .84, .94, ['#3f6b7a', '#5a7a86', '#8a7a58'][i % 3], [x, y, z], [0, (random() - .5) * .1, 0])); if (i % 3 === 0) out.push(block(.94, .8, .92, '#4a7484', [x, y + .84, z], [0, random() * .2, 0])); }
    out.push(piece(pipe(.95, .16, .95, 22), '#7a5a3c', [14.4, .95, -9.6], [0, 0, Math.PI / 2]), piece(pipe(.95, .16, .95, 22), '#7a5a3c', [15.4, .95, -9.6], [0, 0, Math.PI / 2]), piece(pipe(.6, .9, .6, 18), '#23282a', [14.9, .95, -9.6], [0, 0, Math.PI / 2]));
    // the machine house of the winches
    out.push(block(6.4, 4, 5.4, '#7b8380', [16.4, 2, -15.6]), block(7, .3, 6, '#9a9e99', [16.4, 4.15, -15.6]), block(1.2, 2.3, .12, '#a8702c', [14.7, 1.15, -12.86]), block(.8, 2.1, .1, '#3b4346', [19, 1.2, -12.88]));
    for (const x of [16.3, 17.6]) out.push(block(1.1, 1.2, .1, '#4d565a', [x, 2.1, -12.86]));
    out.push(piece(pipe(.3, 3.4, .3, 12), '#8d959a', [18.6, 5.8, -16.6]), block(2.2, 1.1, 1.4, '#59625f', [15.4, 4.8, -16]));
    // ladder down to the boats
    for (let i = 0; i < 6; i++) out.push(block(.06, .05, .6, '#c9a23e', [7.42, -.1 - i * .3, -4.4]));
    return join(out);
}
export const buildQuayGlow = () => join([...[16.3, 17.6].map(x => block(.96, 1.06, .06, '#ffcf95', [x, 2.1, -12.8])), block(.5, .16, .2, '#ffe2b4', [14.7, 2.6, -12.7]), ...[[-.5, '#6fe08a'], [-.17, '#6fe08a'], [.16, '#6fe08a'], [.49, '#ff5a3c']].map(([x, c]) => block(.09, .03, .05, c as string, [(x as number) + 12.4, 1.03, -12.2 + .26]))]);
