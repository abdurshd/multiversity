/* Old Lagos, forty years under water and lived in all the same: blocks of flats with the sea in the second floor and a village on the roof. Metres; the water stands at height nought and the street front looks towards +x and -x. */
import { CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab } from '../../battle/machines';
import { mulberry32 } from '../parts';
import { block } from './seaGate';

const WALLS = [['#b59a6c', '#8f7a58'], ['#a8706a', '#84564f'], ['#6f9a94', '#567a74'], ['#c2b79c', '#968c74']], CLOTH = ['#c8452f', '#e0a53a', '#2f6b86', '#d8cdb4', '#7a2f3a', '#4f8a5c'];
const WIDE = 13, DEEP = 15, STOREY = 3.1;
/** Storeys that are still dry, for each kind of house. */
export const DRY = [3, 2, 4, 2];
export const roofOf = (kind: number) => DRY[kind] * STOREY + .5;

/** Which windows have somebody behind them. */
const lives = (kind: number, face: number, floor: number, bay: number) => (kind * 7 + face * 5 + floor * 11 + bay * 3) % 5 < 2;

export function buildDrowned(kind: number) {
    const random = mulberry32(300 + kind), [wall, dark] = WALLS[kind], floors = DRY[kind], top = roofOf(kind), out: BufferGeometry[] = [block(WIDE, top + 7, DEEP, wall, [0, (top - 7) / 2, 0])];
    // what the water does to a wall: weed at the edge, a grey band above it, plaster gone
    out.push(block(WIDE + .12, 1.1, DEEP + .12, '#2c3a2a', [0, -.1, 0]), block(WIDE + .06, .9, DEEP + .06, '#6d6a58', [0, .85, 0]));
    for (let i = 0; i < 15; i++) { const side = random() < .5 ? -1 : 1, z = (random() - .5) * 13; out.push(block(.05, .5 + random() * 1.6, .6 + random() * 1.8, random() < .5 ? '#8a7f70' : dark, [side * (WIDE / 2 + .02), 1.2 + random() * (top - 2), z])); }
    for (let f = 0; f <= floors; f++) {
        const y = f * STOREY + .1;
        out.push(block(WIDE + .5, .26, DEEP + .5, f ? '#9d968a' : dark, [0, y + .1, 0]));
        if (f === floors) break;
        for (const side of [-1, 1]) {
            for (let i = 0; i < 5; i++) {
                const z = -5.8 + i * 2.9, x = side * (WIDE / 2 + .03);
                out.push(block(.1, 1.5, 1.4, '#171d20', [x, y + 1.7, z]), block(.18, .1, 1.7, '#b0a898', [x, y + .9, z]), block(.13, 1.5, .06, '#5a5148', [x + side * .02, y + 1.7, z]));
                if (random() < .4) out.push(block(.06, 1.5, .7, '#7a8a80', [x + side * .3, y + 1.7, z + .95], [0, side * .9, 0]));
            }
            // a long balcony with washing on it
            if ((f + kind) % 2 === 0) {
                const x = side * (WIDE / 2 + .85);
                out.push(block(1.4, .16, 10, '#9d968a', [x, y + .1, 0]), block(.06, .06, 10, '#4a5054', [x + side * .66, y + 1.1, 0]));
                for (let i = 0; i <= 20; i++) out.push(block(.04, .95, .04, '#4a5054', [x + side * .66, y + .65, -5 + i * .5]));
                for (let i = 0; i < 6; i++) if (random() < .7) out.push(block(.04, .7 + random() * .5, .5 + random() * .4, CLOTH[Math.floor(random() * 6)], [x + side * .7, y + .75, -4.4 + i * 1.6 + random() * .4]));
            }
        }
        for (const face of [-1, 1]) for (let i = 0; i < 3; i++) out.push(block(1.5, 1.5, .1, '#171d20', [-4 + i * 4, y + 1.7, face * (DEEP / 2 + .03)]), block(1.8, .1, .18, '#b0a898', [-4 + i * 4, y + .9, face * (DEEP / 2 + .03)]));
    }
    // the roof: parapet, stair house, tanks, a sail of solar cloth, a garden in tubs, two huts of boards and sheets
    for (const side of [-1, 1]) out.push(block(.2, .7, DEEP + .5, '#a39b8c', [side * (WIDE / 2 + .15), top + .4, 0]), block(WIDE + .5, .7, .2, '#a39b8c', [0, top + .4, side * (DEEP / 2 + .15)]));
    out.push(block(3, 2.5, 3.2, dark, [-3.6, top + 1.25, -4.6]), block(3.4, .18, 3.6, '#9d968a', [-3.6, top + 2.6, -4.6]), block(.9, 1.9, .08, '#3f5a58', [-3.2, top + 1, -2.96]));
    for (const [x, z] of [[-4.4, -5.2], [-2.9, -4.2]]) out.push(piece(pipe(.62, 1.3, .62, 16), '#1f2224', [x, top + 3.3, z]), piece(new SphereGeometry(.62, 14, 5, 0, 7, 0, 1.4), '#26292b', [x, top + 3.9, z], [0, 0, 0], [1, .5, 1]));
    for (const [x, z, turn, c] of [[2.7, -3.4, .1, 0], [1.9, 3.6, -.14, 2], [-3.4, 3.2, .2, 4]] as const) {
        if (kind === 1 && c === 4) continue;
        const cloth = CLOTH[(c + kind) % 6];
        out.push(block(3.4, 2, 2.9, '#8a6d4c', [x, top + 1, z], [0, turn, 0]), block(3.9, .08, 3.5, cloth, [x, top + 2.2, z], [.12, turn, .06]), block(.8, 1.6, .06, '#2a2320', [x - .5, top + .85, z + 1.47], [0, turn, 0]));
        for (let i = 0; i < 5; i++) out.push(block(3.44, .05, .05, '#6a5238', [x, top + .3 + i * .4, z + 1.46], [0, turn, 0]));
    }
    for (let i = 0; i < 3; i++) out.push(block(1.7, .06, 1, '#1f2e44', [-1.4 + i * 1.9, top + 1.15, .4], [-.4, 0, 0]), block(.06, 1, .06, '#7f888c', [-1.4 + i * 1.9, top + .6, .5]));
    for (let i = 0; i < 6; i++) { const x = 4.6 - (i % 2) * .9, z = -.9 + i * .74; out.push(piece(pipe(.3, .4, .34, 10), ['#2f6b86', '#8a5a3a'][i % 2], [x, top + .3, z])); for (let k = 0; k < 4; k++) out.push(piece(new SphereGeometry(.2 + random() * .14, 6, 4), k % 2 ? '#4f7a3c' : '#6a8f48', [x + (random() - .5) * .4, top + .65 + random() * .35, z + (random() - .5) * .3])); }
    // a line of washing from pole to pole, a mast, a ladder down to the water with tyres for the boats
    for (const x of [-5.6, 5.6]) out.push(block(.07, 2.5, .07, '#6a5238', [x, top + 1.3, 6.2]));
    out.push(block(11.2, .03, .03, '#c9c0a8', [0, top + 2.4, 6.2]));
    for (let i = 0; i < 8; i++) out.push(block(.6 + random() * .4, .6 + random() * .6, .03, CLOTH[(i + kind) % 6], [-4.6 + i * 1.3, top + 1.95, 6.2], [(random() - .5) * .3, 0, 0]));
    out.push(piece(pipe(.04, 5, .03, 6), '#9aa3a6', [4.4, top + 2.8, -6.2]), block(1.4, .03, .03, '#9aa3a6', [4.4, top + 4.9, -6.2]), block(1, .03, .03, '#9aa3a6', [4.4, top + 4.4, -6.2]));
    for (const side of [-1, 1]) {
        for (let i = 0; i < Math.floor(top / .42); i++) out.push(block(.06, .05, .7, '#b8894a', [side * (WIDE / 2 + .36), .1 + i * .42, 6.6]));
        for (const z of [6.25, 6.95]) out.push(block(.06, top + .9, .05, '#b8894a', [side * (WIDE / 2 + .36), top / 2, z]));
        for (const z of [4.6, 5.5]) out.push(piece(new TorusGeometry(.34, .13, 8, 14), '#17191a', [side * (WIDE / 2 + .18), .5, z], [0, Math.PI / 2, 0]));
    }
    return join(out);
}

export function buildDrownedLights(kind: number) {
    const random = mulberry32(900 + kind), top = roofOf(kind), out: BufferGeometry[] = [], tones = ['#ffb765', '#ffcf8e', '#ff9d4a', '#ffe0ae'];
    for (let f = 0; f < DRY[kind]; f++) for (const side of [-1, 1]) for (let i = 0; i < 5; i++) if (lives(kind, side + 1, f, i)) out.push(block(.06, 1.36, 1.26, tones[Math.floor(random() * 4)], [side * (WIDE / 2 + .07), f * STOREY + 1.8, -5.8 + i * 2.9]));
    // lamps on strings over the roof, a fire in half a barrel
    for (let i = 0; i <= 14; i++) { const t = i / 14; out.push(piece(new SphereGeometry(.09, 6, 5), tones[i % 4], [-5.4 + t * 10.8, top + 3.1 - Math.sin(t * Math.PI) * .7, -1 + Math.sin(t * 5) * .8])); }
    out.push(piece(new CylinderGeometry(.13, .13, .26, 8), '#ffd79a', [2.2, top + 1.7, 5.15]), piece(new CylinderGeometry(.13, .13, .26, 8), '#ffd79a', [2.9, top + 1.7, -1.75]), piece(new CylinderGeometry(.3, .24, .16, 10), '#ff8a3a', [-.6, top + .74, 3]));
    return join(out);
}

/** A house on stilts, the way the lagoon has always built. */
export function buildStilts() {
    const out: BufferGeometry[] = [], random = mulberry32(61);
    for (const x of [-2.6, 0, 2.6]) for (const z of [-2.2, 0, 2.2]) out.push(piece(pipe(.11, 4.4, .09, 7), '#5a4430', [x + (random() - .5) * .2, -.6, z], [(random() - .5) * .08, 0, (random() - .5) * .08]));
    out.push(block(6.6, .16, 6, '#7a5f42', [0, 1.6, 0]), block(5, 2.3, 4, '#8a6d4c', [-.3, 2.8, -.5]));
    for (let i = 0; i < 9; i++) out.push(block(.06, 2.3, 4.06, i % 2 ? '#7a5f42' : '#94785a', [-2.7 + i * .6, 2.8, -.5]));
    out.push(piece(slab([[-3, 3.9], [0, 5.1], [2.6, 3.9], [2.6, 4], [0, 5.24], [-3, 4]], 6, .02), '#8d9490'), block(.9, 1.8, .08, '#2a2320', [.6, 2.6, 1.56]), block(.9, .8, .08, '#1c2022', [-1.5, 2.9, 1.56]));
    for (let i = 0; i < 6; i++) out.push(block(.7, .06, .3, '#9a7a54', [2.8, 1.4 - i * .28, 3.1 + i * .1]));
    out.push(piece(pipe(.26, .7, .26, 12), '#2f6b86', [2.6, 2.05, 1.9]), block(1.2, .5, .06, '#c8452f', [2.5, 2.7, -1.2], [0, .3, 0]));
    return join(out);
}
export const buildStiltsLight = () => join([block(.8, .7, .05, '#ffc27a', [-1.5, 2.9, 1.61]), block(.8, 1.7, .04, '#c97f3c', [.6, 2.6, 1.61]), piece(new CylinderGeometry(.11, .11, .24, 8), '#ffd79a', [2.9, 3.1, 2.7])]);

/** The roof of a yellow city bus, with the water at its windows. */
export function buildSunkBus() {
    const out: BufferGeometry[] = [block(2.5, 2.4, 9.4, '#c9982c', [0, -.45, 0]), piece(slab([[-4.7, .7], [4.7, .7], [4.4, .95], [-4.4, .95]], 2.4, .06), '#d9ab3c'), block(2.54, .3, 9.44, '#23272a', [0, .02, 0]), block(2.56, .16, 9.46, '#3d4a34', [0, .24, 0])];
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) out.push(block(.05, .5, 1.1, '#12181b', [s * 1.27, .4, -3.7 + i * 1.5]));
    out.push(block(1.8, .5, .06, '#12181b', [0, .4, 4.72]), block(1, .1, 1.2, '#a87c24', [0, 1, -1.4]), block(1, .1, 1.2, '#a87c24', [0, 1, 1.8]), block(2, .05, 1.6, '#4a5a34', [.1, 1, -3.4], [0, .3, 0]));
    return join(out);
}
/** A street lamp that has begun to lean, with weed at the water and a bird's nest. */
export function buildDeadLamp() {
    return join([piece(pipe(.13, 10, .08, 9), '#7f8784', [0, 1.6, 0]), piece(pipe(.2, 1.3, .17, 9), '#33412f', [0, .1, 0]), block(1.9, .09, .12, '#7f8784', [.9, 6.5, 0], [0, 0, .12]), block(.7, .14, .3, '#565e5b', [1.9, 6.6, 0]), piece(new SphereGeometry(.4, 8, 5), '#6a5238', [0, 6.7, 0], [0, 0, 0], [1, .5, 1])]);
}
/** Floating mats of water hyacinth. */
export function buildHyacinth() {
    const random = mulberry32(12), out: BufferGeometry[] = [];
    for (let i = 0; i < 130; i++) { const a = random() * 6.283, r = Math.sqrt(random()) * 3, s = .2 + random() * .24; out.push(piece(new SphereGeometry(s, 6, 4), ['#4f7a3c', '#3f6a34', '#6a8f48', '#5a7a34'][i % 4], [Math.cos(a) * r, .06 + random() * .22, Math.sin(a) * r], [random() * .8, a, 0], [1, .3, 1.3])); if (i % 9 === 0) out.push(piece(new SphereGeometry(.12, 6, 5), '#a58ac4', [Math.cos(a) * r, .5, Math.sin(a) * r], [0, 0, 0], [1, 1.5, 1])); }
    return join(out);
}
export const buildCrate = () => join([block(1.3, .9, 1.3, '#8a6d4c', [0, .16, 0], [.12, .3, .1]), block(1.36, .12, 1.36, '#6a5238', [0, .3, 0], [.12, .3, .1]), piece(pipe(.3, .9, .3, 12), '#2f6b86', [.9, .1, .5], [Math.PI / 2, .7, 0])]);

/** Half of the broken bridge, reaching from the middle of the water out to the side: piers, girders, a torn edge with steel in it. */
export function buildBridgeHalf() {
    const out: BufferGeometry[] = [], random = mulberry32(5);
    for (let i = 0; i < 6; i++) { const x = 14.6 + i * 15; out.push(block(2.4, 16, 5, '#7f8683', [x, 1, -3.2]), block(2.4, 16, 5, '#7f8683', [x, 1, 3.2]), block(3, 1.4, 13, '#8d938f', [x, 9.4, 0]), block(2.6, 1.4, 11.6, '#33412f', [x, 0, 0])); }
    out.push(block(78, .7, 14, '#8a8f8b', [52, 11.8, 0]), block(78, 1.5, 1, '#767d7a', [52, 10.8, -4.6]), block(78, 1.5, 1, '#767d7a', [52, 10.8, 4.6]), block(78, .14, 12.6, '#3d4244', [52, 12.2, 0]));
    for (const z of [-6.8, 6.8]) { out.push(block(76, .1, .12, '#a4aaa6', [53, 13.2, z])); for (let i = 0; i < 26; i++) out.push(block(.12, 1, .12, '#a4aaa6', [16 + i * 3, 12.7, z])); }
    for (let i = 0; i < 16; i++) out.push(piece(pipe(.04, 1 + random() * 1.8, .03, 5), '#6a4026', [12.4 - random() * .7, 11.5 + random() * .6, -6 + i * .8], [(random() - .5) * .8, 0, 1.3 + random() * .5]));
    for (let i = 0; i < 4; i++) out.push(block(1.5 + random(), .6, 2.4, '#828884', [12.6 - random() * .8, 11.7 - random() * .3, -5 + i * 3.4], [0, random(), -.2]));
    return join(out);
}
/** The piece of road that fell. */
export const buildFallenRoad = () => join([block(6, .8, 7, '#858b87', [0, .1, 0], [.34, .3, .2]), block(5.4, .1, 6.6, '#3d4244', [0, .58, 0], [.34, .3, .2]), block(.12, 1, 6, '#a4aaa6', [2.2, 1.3, 0], [.34, .3, .2])]);
