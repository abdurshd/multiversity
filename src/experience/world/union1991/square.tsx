import { PavementMarket } from '../StreetLife';
import { useVisit } from '../../story/visit';
import { Trolleybus } from '../LivingSets';
import { useMemo } from 'react';
import { groundNoise, pavingTexture, softSprite } from '../textures';
import { box, brass, cream, desk, ink, metalLine, oxblood, page, piece, stone, teal, wood, type Set } from './kit';
import { Batch } from './Batch';
import { Citizens, type Citizen } from './people';
import { FloorContacts } from './surfaces';

const concrete = '#b2ab95';
const mortar = '#777e73';
const pane = ['#456064', '#6e8382', '#879b92', '#a79872', '#718582'];

function apartment(b: Set, x: number, z: number, w: number, floors: number) {
    const h = floors * 2.52;
    const face = z + 3.7;
    box(b, concrete, [x, h / 2, z], [w, h, 7.4]);
    box(b, mortar, [x, .53, z], [w + .29, 1.06, 7.73]);
    box(b, stone, [x, h + .14, z], [w + .4, .3, 7.9]);
    box(b, '#788078', [x - w * .22, h + .76, z - .65], [3, 1.18, 2.3]);
    for (let floor = 0; floor < floors; floor++) {
        const y = 1.54 + floor * 2.52;
        box(b, '#969584', [x, y - 1, face + .015], [w, .06, .08]);
        for (let i = 0; i < Math.floor(w / 2.36); i++) {
            const cx = x - w / 2 + 1.1 + i * 2.36;
            const glass = pane[(i + floor * 2) % pane.length];
            box(b, ink, [cx, y, face + .025], [1.47, 1.55, .09]);
            box(b, glass, [cx, y + .015, face + .079], [1.3, 1.35, .038]);
            box(b, '#a0a498', [cx - .15, y, face + .115], [.061, 1.39, .052]);
            box(b, '#9c9e88', [cx + .31, y + .46, face + .113], [.6, .052, .036]);
            box(b, cream, [cx, y - .78, face + .137], [1.61, .095, .25]);
            if ((i % 4 === 0 || i % 4 === 3) && floor > 0) {
                box(b, '#a99b83', [cx, y - .84, face + .53], [1.86, .18, 1.2]);
                box(b, floor % 3 === 0 ? '#786f5b' : '#887d68', [cx, y - .51, face + 1.07], [1.85, .56, .09]);
                for (const dx of [-.89, .89]) box(b, '#706e61', [cx + dx, y - .48, face + .58], [.058, .62, .98]);
            }
        }
        for (const side of [-1, 1]) {
            const end = x + side * (w / 2 + .03);
            box(b, '#78817b', [end, y, z], [.09, 1.13, 1.88]);
            box(b, '#aaa792', [end + side * .045, y + .01, z], [.05, .94, .08]);
            box(b, '#a3a48d', [end + side * .061, y - .61, z], [.17, .095, 2.16]);
        }
    }
    box(b, ink, [x, 1.14, face + .19], [1.52, 2.35, .12]);
    box(b, teal, [x, 2.42, face + .47], [2.9, .15, 1.46]);
}

function civicHall(b: Set) {
    box(b, '#8d9488', [0, 4.3, -19.8], [21.6, 8.6, 7.6]);
    box(b, concrete, [0, 8.75, -18.15], [24.9, .72, 10.8]);
    box(b, cream, [0, 9.15, -17.8], [25.25, .13, 11.48]);
    box(b, oxblood, [0, 8.43, -12.65], [24.6, .26, .11]);
    for (let step = 0; step < 5; step++) {
        const z = -10.14 - step * .36;
        box(b, step % 2 ? '#9b9986' : '#aaa791', [0, .08 + step * .155, z], [23.8 - step * .24, .18, 3.22]);
        box(b, '#6c746d', [0, .162 + step * .155, z + 1.6], [23.65 - step * .24, .028, .11]);
    }
    for (let bay = 0; bay < 8; bay++) {
        const x = -10.5 + bay * 3;
        box(b, concrete, [x - 1.46, 4.52, -13.25], [.58, 7.53, .91]);
        box(b, cream, [x - 1.46, 7.93, -13.25], [.8, .33, 1.09]);
        box(b, '#757f75', [x - 1.46, .91, -13.25], [.87, .23, 1.03]);
        box(b, ink, [x, 5.7, -15.9], [2.62, 3.37, .19]);
        box(b, pane[(bay + 2) % pane.length], [x, 5.7, -15.78], [2.4, 3.11, .095]);
        box(b, '#a8a48f', [x, 5.7, -15.71], [.09, 3.1, .075]);
        box(b, '#9d9e8a', [x, 6.27, -15.71], [2.41, .075, .075]);
        box(b, concrete, [x, 3.99, -15.73], [2.61, .14, .29]);
        if (bay > 1 && bay < 6) {
            box(b, '#303e3e', [x, 2.13, -15.88], [2.2, 2.53, .20]);
            box(b, '#5a6f68', [x, 2.57, -15.73], [1.94, 1.31, .08]);
            for (const dx of [-.2, .2]) box(b, brass, [x + dx, 1.99, -15.61], [.06, .28, .12]);
            box(b, brass, [x, 2.13, -15.65], [.065, 2.54, .085]);
        }
    }
    box(b, concrete, [11.95, 4.52, -13.25], [.58, 7.53, .91]);
    box(b, '#686f60', [0, 1.02, -16.22], [23, .52, 6.2]);
    for (const x of [-9, 9]) metalLine(b, '#3d4c47', [x, .7, -9.7], [x, 1.43, -12.25], .065);
}

function lamp(b: Set, x: number, z: number) {
    piece(b, '#495f59', [x, .28, z], [.3, .55, .3], 'cylinder');
    piece(b, '#455955', [x, 2.42, z], [.1, 4.6, .1], 'cylinder');
    metalLine(b, '#455955', [x, 4.55, z], [x + .27, 4.88, z], .09);
    metalLine(b, '#455955', [x + .27, 4.88, z], [x + .72, 4.88, z], .09);
    box(b, ink, [x + .72, 4.87, z], [.48, .13, .32]);
    box(b, '#e3c994', [x + .72, 4.77, z], [.39, .071, .26]);
}

function bench(b: Set, x: number, z: number) {
    for (const dz of [-.18, -.055, .07, .195]) box(b, '#8d6645', [x, .54, z + dz], [2.32, .067, .105]);
    for (const dy of [.72, .86, 1]) box(b, '#876343', [x, dy, z - .235], [2.32, .09, .065]);
    for (const dx of [-.83, .83]) {
        metalLine(b, ink, [x + dx, .04, z - .21], [x + dx, 1.01, z - .25], .073);
        metalLine(b, ink, [x + dx, .06, z + .21], [x + dx, .53, z + .13], .087);
    }
}

function tree(b: Set, x: number, z: number, h: number, seed: number, late: boolean) {
    metalLine(b, '#625744', [x, -.01, z], [x + .12, h * .81, z], h * .048);
    for (let i = 0; i < 7; i++) {
        const a = i * 2.343 + seed;
        const radius = h * (.12 + i % 3 * .038);
        const py = h * (.59 + i % 4 * .09);
        const pos: [number, number, number] = [x + Math.cos(a) * radius, py, z + Math.sin(a) * radius];
        metalLine(b, '#71614b', [x, py - h * .19, z], pos, h * .02);
        if (late) {
            metalLine(b, '#756652', pos, [pos[0] + Math.cos(a) * h * .12, py + h * .15, pos[2] + Math.sin(a) * h * .14], h * .009);
            metalLine(b, '#726453', pos, [pos[0] + Math.sin(a) * h * .13, py + h * .12, pos[2] - Math.cos(a) * h * .11], h * .008);
        } else {
            piece(b, ['#6d7752', '#6b7f5d', '#879054', '#546d56'][(i + seed) % 4], pos,
                [h * .35, h * .34, h * .35], 'round');
            piece(b, ['#526852', '#687856', '#7e8250'][(i + seed) % 3], [pos[0] + Math.sin(a) * h * .11, py - h * .067, pos[2] + Math.cos(a) * h * .08],
                [h * .25, h * .27, h * .21], 'round');
        }
    }
}

function noticeboard(b: Set) {
    for (const x of [-10, -6.7]) box(b, '#384b49', [x, 1.42, -7.25], [.125, 2.84, .15]);
    box(b, wood, [-8.35, 2.1, -7.25], [3.66, 1.8, .18]);
    box(b, '#435c54', [-8.35, 2.18, -7.145], [3.43, 1.34, .043]);
    box(b, brass, [-8.35, 2.93, -7.12], [3.69, .115, .34]);
    for (let i = 0; i < 5; i++) {
        const x = -9.54 + i * .59, y = 2.21 + i % 2 * .19;
        const angle = (i % 3 - 1) * .095;
        const w = i % 2 ? .52 : .43, h = i % 2 ? .65 : .83;
        piece(b, i === 3 ? '#d8bb81' : cream, [x, y, -7.108], [w, h, .018], 'box', [0, 0, angle]);
        box(b, oxblood, [x, y + h * .32, -7.094], [w * .73, .035, .013]);
        for (let ln = 0; ln < 5; ln++) box(b, '#867d64', [x, y + h * .17 - ln * h * .1, -7.092], [w * (.78 - ln % 2 * .21), .009, .01]);
        piece(b, brass, [x, y + h * .46, -7.08], [.028, .024, .021], 'round');
    }
}

function radioDesk(b: Set) {
    const x = 4.65, z = -8.15;
    desk(b, x, z, 2.48, 1.22, 1.05);
    box(b, '#453930', [x + .33, 1.275, z], [1.03, .437, .37]);
    box(b, '#82744f', [x + .33, 1.27, z + .194], [.975, .375, .045]);
    box(b, '#2a4140', [x + .57, 1.397, z + .224], [.39, .06, .02]);
    for (let i = 0; i < 5; i++) {
        box(b, ink, [x + .15, 1.188 + .034 * i, z + .23], [.30, .013, .017]);
        box(b, cream, [x + .433 + i * .066, 1.397, z + .237], [.007, .035 - i % 2 * .013, .004]);
    }
    for (const dx of [.47, .7]) piece(b, '#342e2a', [x + dx, 1.22, z + .24], [.095, .08, .095], 'cylinder', [Math.PI / 2, 0, 0]);
    metalLine(b, brass, [x + .62, 1.49, z - .07], [x + .38, 2.42, z - .24], .022);
    metalLine(b, ink, [x + .86, 1.11, z - .06], [x + 1.0, .76, z + .15], .02);
    metalLine(b, ink, [x + 1.0, .76, z + .15], [x + 1.05, .17, z + .22], .02);
    page(b, x - .64, 1.061, z - .08, .59, .62, .12, oxblood, true);
    box(b, '#554739', [x - .54, 1.073, z + .27], [.46, .019, .036], -.32);
}

function kiosk(b: Set, shortage: boolean) {
    const x = 8.2, z = 3.75;
    box(b, '#869788', [x, .16, z], [4.45, .29, 3.19]);
    box(b, teal, [x, 1.53, z], [4.26, 2.62, 2.96]);
    box(b, '#d0c8a9', [x, 2.91, z], [4.56, .23, 3.25]);
    box(b, '#476d65', [x, .58, z + 1.54], [4.31, .8, .16]);
    for (let i = 0; i < 15; i++) box(b, '#4b7470', [x - 1.99 + .277 * i, .57, z + 1.626], [.027, .77, .018]);
    box(b, ink, [x, 1.82, z + 1.535], [3.75, 1.55, .18]);
    for (const dx of [-1.86, -.62, .62, 1.86]) box(b, cream, [x + dx, 1.82, z + 1.69], [.085, 1.55, .12]);
    for (const y of [1.06, 1.61, 2.57]) box(b, wood, [x, y, z + 1.71], [3.74, .076, .44]);
    for (let i = 0; i < (shortage ? 3 : 13); i++) {
        const px = x - 1.64 + i % 7 * .47, py = i < 7 ? 1.19 : 1.79;
        piece(b, ['#c89f67', '#ba8754', '#a78357'][i % 3], [px, py, z + 1.69], [.38, .21, .27], 'round');
    }
    for (let i = 0; i < 14; i++) piece(b, i % 2 ? '#b79e79' : oxblood, [x - 2.12 + i * .325, 2.61, z + 1.90],
        [.325, .077, .94], 'box', [-.21, 0, 0]);
    box(b, brass, [x, 2.52, z + 2.37], [4.55, .045, .066]);
    for (let i = 0; i < 3; i++) {
        const cx = x + 2.6, cz = z + 1.28 + .52 * i;
        box(b, '#89704b', [cx, .24, cz], [.78, .48, .55]);
        for (let j = 0; j < 3; j++) box(b, '#a28555', [cx, .12 + j * .135, cz + .28], [.8, .093, .045]);
    }
}

function van(b: Set) {
    const x = -4.9, z = 11.8;
    box(b, ink, [x, .53, z], [4.58, .4, 1.86]);
    box(b, teal, [x, .79, z], [4.73, .48, 1.91]);
    box(b, '#c6bda1', [x - .47, 1.41, z], [3.63, 1.74, 1.93]);
    box(b, cream, [x - .47, 2.31, z], [3.57, .12, 1.84]);
    box(b, '#aca990', [x + 1.73, 1.12, z], [1.37, .94, 1.91]);
    piece(b, '#9ba191', [x + 1.9, 1.73, z], [.12, .83, 1.85], 'box', [0, 0, .27]);
    piece(b, '#415e64', [x + 1.97, 1.755, z], [.07, .63, 1.68], 'box', [0, 0, .27]);
    box(b, cream, [x + 1.71, 2.19, z], [.49, .125, 1.84]);
    box(b, ink, [x + 2.45, 1.08, z], [.08, .3, 1.45]);
    box(b, '#68766c', [x + 2.51, .68, z], [.18, .15, 1.97]);
    box(b, '#737b6e', [x - 2.36, .64, z], [.14, .13, 1.92]);
    box(b, '#817d6d', [x - 2.295, 1.56, z], [.082, 1.35, 1.8]);
    for (const side of [-1, 1]) {
        const offset = side * .44;
        box(b, '#beb79c', [x - 2.345, 1.56, z + offset], [.04, 1.29, .859]);
        box(b, '#7e887e', [x - 2.374, 1.54, z + side * .093], [.046, .29, .028]);
        for (const y of [1.16, 2]) box(b, '#9a9d85', [x - 2.372, y, z + side * .84], [.036, .09, .172]);
    }
    for (const dz of [-.96, .96]) {
        const s = Math.sign(dz);
        box(b, '#537077', [x + 1.57, 1.722, z + dz], [.65, .58, .052]);
        box(b, cream, [x + 2.51, 1.12, z + s * .67], [.095, .235, .31]);
        box(b, oxblood, [x - 2.33, 1.12, z + s * .69], [.07, .27, .24]);
        box(b, brass, [x + 1.27, 1.2, z + dz * 1.04], [.17, .042, .054]);
        box(b, '#426d68', [x - .54, 1.25, z + dz * 1.026], [3.42, .12, .03]);
        box(b, '#a3a18b', [x + .69, 1.71, z + dz * 1.025], [.024, .81, .024]);
        box(b, '#6b766b', [x + 1.27, 1.44, z + dz * 1.028], [.19, .044, .028]);
        box(b, '#454d47', [x + 1.91, 1.72, z + dz * 1.11], [.105, .168, .10]);
        metalLine(b, '#4a5048', [x + 1.89, 1.645, z + dz], [x + 1.92, 1.72, z + dz * 1.10], .044);
        const badgeZ = z + dz * 1.03;
        piece(b, '#b5a982', [x - .76, 1.73, badgeZ], [.37, .028, .37], 'cylinder', [Math.PI / 2, 0, 0]);
        for (let leaf = 0; leaf < 3; leaf++) for (const direction of [-1, 1]) {
            metalLine(b, '#426a60', [x - .76, 1.65 + leaf * .062, badgeZ + s * .017],
                [x - .76 + direction * (.043 + leaf * .018), 1.706 + leaf * .062, badgeZ + s * .017], .023);
        }
        for (const dx of [-1.38, 1.42]) {
            piece(b, '#515c57', [x + dx, .54, z + dz * .98], [1.03, 1.03, .07], 'wheel');
            piece(b, '#262e2c', [x + dx, .5, z + dz], [.89, .29, .89], 'cylinder', [Math.PI / 2, 0, 0]);
            piece(b, '#78837a', [x + dx, .5, z + dz * 1.17], [.51, .065, .51], 'cylinder', [Math.PI / 2, 0, 0]);
        }
    }
}

function buildSquare(late: boolean, shortage: boolean) {
    const set: Set = [];
    apartment(set, -23, -22, 15, 5);
    apartment(set, 23, -22, 15.7, 6);
    civicHall(set);
    kiosk(set, shortage);
    noticeboard(set);
    radioDesk(set);
    van(set);
    for (let i = 0; i < 34; i++) {
        const x = (i % 17 - 8) * 10.8, z = i < 17 ? -62 : -91;
        const h = 6.5 + i * 17 % 16, w = 7.8 + i % 5;
        box(set, ['#7c8b88', '#758481', '#81908b'][i % 3], [x, h / 2, z + (i % 3) * 4], [w, h, 9]);
        box(set, '#788780', [x - 1.1, h + .45, z + (i % 3) * 4], [w * .29, .9, 2.45]);
    }
    for (let i = 0; i < 12; i++) {
        const x = (i - 5) * 8.1;
        const z = 31 + i % 3 * 5;
        const h = 4.3 + i * 13 % 9;
        const w = 6.9 + i % 2 * 2.2;
        const wall = ['#7f8576', '#858d82', '#969584'][i % 3];
        box(set, wall, [x, h * .5, z], [w, h, 5.2]);
        box(set, '#919481', [x, h + .075, z], [w + .35, .15, 5.6]);
        for (let floor = 0; floor < Math.floor(h / 2.45); floor++) for (let bay = -1; bay <= 1; bay++) {
            box(set, pane[(i + floor + bay + 1) % pane.length], [x + bay * 1.82, 1.52 + floor * 2.33, z - 2.637], [1.02, 1.05, .09]);
        }
        tree(set, x + 1.9, 22 + i % 2 * 2.8, 3.5 + i % 4 * .57, 8 + i, late);
    }
    for (const x of [-14.6, 14.6]) for (const z of [-8, 2, 10]) {
        lamp(set, x, z);
        if (z !== 10) bench(set, x * .86, z);
        box(set, '#aaa28c', [x, .26, z - 2.14], [1.88, .56, 1.91]);
        box(set, '#645a49', [x, .55, z - 2.14], [1.64, .064, 1.69]);
        tree(set, x, z - 2.13, 3.45 + Math.abs(z) * .08, x > 0 ? 2 : 5, late);
        if (late) {
            box(set, '#c5c9bc', [x, .557, z - 1.3], [1.88, .029, .19]);
            box(set, '#b9c0b3', [x, .557, z - 3.01], [1.88, .025, .18]);
        }
    }
    for (let i = 0; i < 24; i++) tree(set, i * 4.8 - 55, -33 - i % 3 * 3, 3.7 + i % 5 * .65, i, late);
    for (let i = -22; i < 22; i++) {
        const x = i * 2.38;
        box(set, '#a49d85', [x, .074, 9.1], [2.32, .147, .31]);
        box(set, '#817e6d', [x, .047, 15.28], [2.32, .1, .24]);
        if (i % 2 === 0) {
            box(set, '#c4bca2', [x, .019, 12.24], [1.82, .012, .085]);
            box(set, '#858a7e', [x + .28, .024, 12.24], [.16 + Math.abs(i % 5) * .06, .009, .035]);
        }
    }
    if (late && !shortage) for (let i = 0; i < 4; i++) {
        const x = -6.81 + i % 2 * .55, z = 10.38 - Math.floor(i / 2) * .48;
        box(set, '#9a7954', [x, .184, z], [.5, .34, .441]);
        box(set, '#715944', [x, .363, z], [.05, .027, .436]);
    }
    return set;
}

const residents: Citizen[] = [
    { position: [-3.1, .05, -6.9], facing: .89, variant: 0, pose: 'talk' },
    { position: [-2.0, .05, -6.6], facing: -1.65, variant: 10, pose: 'listen' },
    { position: [-2.5, .05, -5.84], facing: 3.06, variant: 13, pose: 'listen' },
    { position: [-1.16, .05, -7.15], facing: -.93, variant: 4, pose: 'read' },
    { position: [-7.66, .05, -6.08], facing: -.86, variant: 2, pose: 'read' },
    { position: [-9.46, .05, -6.03], facing: 2.91, variant: 5, pose: 'listen' },
    { position: [-5.1, .05, -4.8], facing: 1.6, variant: 3, pose: 'talk' },
    { position: [-4.06, .05, -4.7], facing: -1.75, variant: 11, pose: 'listen' },
    { position: [5.48, .05, -8.9], facing: -.25, variant: 4, pose: 'write' },
    { position: [3.38, .05, -7.1], facing: 2.6, variant: 6, pose: 'talk' },
    { position: [6.14, .05, -6.76], facing: -2.4, variant: 7, pose: 'listen' },
    { position: [6.92, .05, 5.06], facing: .18, variant: 2, pose: 'serve' },
    { position: [6.94, .05, 6.24], facing: 3.07, variant: 3, pose: 'read' },
    { position: [7.38, .05, 7.06], facing: -2.96, variant: 9, pose: 'queue' },
    { position: [6.79, .05, 7.85], facing: 2.58, variant: 1, pose: 'queue' },
    { position: [7.46, .05, 8.58], facing: -2.85, variant: 12, pose: 'listen' },
    { position: [-7.9, .0, 10.02], facing: 1.12, variant: 15, pose: 'serve' },
    { position: [-8.87, .05, 9.06], facing: .57, variant: 17, pose: 'queue' },
];

// The line at the counter extends into the square after local supplies run low.
const waiting: Citizen[] = Array.from({length:8},(_,i)=>({
    position:[8.31+.78*i,.05,8.48-i*.27+(i%2)*.24], facing:-1.6+(i%3)*.24,
    variant:21+i, pose:i%3===0?'read':'queue',
}));

const contacts: Parameters<typeof FloorContacts>[0]['contacts'] = [
    { center: [0, .018, -11], width: 28, length: 4 },
    { center: [8.2, .018, 3.75], width: 5.5, length: 4.25 },
    { center: [-4.9, .017, 11.8], width: 5.6, length: 3.25 },
    { center: [4.65, .019, -8.15], width: 3.2, length: 1.9 },
    ...residents.map(({ position }): Parameters<typeof FloorContacts>[0]['contacts'][number] => ({
        center: [position[0], .02, position[2] + .05], width: 1.06, length: .73,
    })),
];

export function Square({ late, shortage }: { late: boolean; shortage: boolean }) {
    const visit=useVisit();
    const line = useMemo(() => shortage ? residents.concat(waiting) : residents, [shortage]);
    const set = useMemo(() => buildSquare(late, shortage), [late, shortage]);
    return <>
        <mesh position={[0, .015, -3.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[55, 33]} />
            <meshStandardMaterial map={pavingTexture([12, 8])} color={late ? "#a1a9ac" : "#9a9e92"} roughness={late ? .64 : .83} />
        </mesh>
        <mesh position={[0, .011, 12.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[122, 6]} />
            <meshStandardMaterial map={groundNoise('#4f5756', [18, 2])} roughness={.83} />
        </mesh>
        <FloorContacts contacts={contacts} />
        <Batch set={set} />
        {!visit && <Trolleybus late={late}/>}
        <PavementMarket shortage={shortage} late={late}/>
        <Citizens key={line.length} people={line} />
        {late && <hemisphereLight args={['#bcd0e2', '#525f57', .44]} />}
        {late && <mesh position={[-5, .017, 10.05]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[9, 3]} />
            <meshBasicMaterial color="#c7b580" map={softSprite()} transparent opacity={.16} depthWrite={false} />
        </mesh>}
    </>;
}
