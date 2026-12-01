import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { Actor } from './figures';
import { figure } from './people';
import { Banner, ContactShadows, Scenery, Surface } from './scenery';
import { build, makeModel, seeded, type Builder } from './model';
import { document, lantern } from './props';

const flat: Vec3 = [-Math.PI / 2, 0, 0];
const sideWall: Vec3 = [0, Math.PI / 2, 0];
const mortar = '#9b8d77';
const trim = '#d3c2a0';
const iron = '#343c3d';
const pavement = '#686968';

function windowFrame(b: Builder, x: number, y: number, z: number, side: boolean, width: number, height: number, glass: string, glow?: string) {
    const place = (u: number, v: number, d: number): Vec3 => side ? [x + d, y + v, z - u] : [x + u, y + v, z + d];
    const sized = (w: number, h: number, d: number): Vec3 => side ? [d, h, w] : [w, h, d];
    b.box(place(0, 0, .035), sized(width + .21, height + .18, .09), '#574b40');
    b.box(place(0, .025, .092), sized(width, height, .085), glass);
    if (glow) {
        b.light(place(0, .015, .141), sized(width - .12, height - .12, .015), glow);
    }
    for (const u of [-width / 2, 0, width / 2]) b.box(place(u, 0, .163), sized(.068, height + .06, .11), '#777b72');
    for (const v of [-height / 2, height / 8, height / 2]) b.box(place(0, v, .163), sized(width + .08, .071, .12), '#868174');
    b.box(place(0, -height / 2 - .055, .16), sized(width + .29, .125, .31), trim);
    b.box(place(0, height / 2 + .12, .16), sized(width + .24, .17, .24), mortar);
}

function smolny(b: Builder, occupied: boolean) {
    b.box([0, 5.5, -45.7], [36, 11, 13.2], '#baa784');
    b.box([0, .49, -39.37], [36.6, .93, .62], '#827b6d');
    for (const side of [-1, 1]) {
        const center = side * 11.65;
        b.box([center, 5.1, -38.85], [12.7, 9.6, .8], '#c0a881');
        for (const x of [4.6, 7.8, 10.9, 14, 17.1]) {
            for (const y of [3.05, 6.21, 8.83]) windowFrame(b, side * x, y, -38.39, false, 1.28, 1.78, '#434f50', y < 8 && x % 2 < 1 ? '#bd8255' : undefined);
        }
        for (let y = 1.35; y < 10; y += .58) b.box([center, y, -38.425], [12.8, .034, .036], '#a18a6e');
        for (const x of [6.2, 17.8]) {
            b.box([side * x, 5.35, -38.25], [.4, 9.7, .39], '#bcaa8e');
            b.box([side * x, 10.13, -38.2], [.65, .24, .4], trim);
        }
        b.box([side * 9.65, 11.12, -44.75], [19.85, .27, 7.14], '#485357', [.33, 0, 0]);
        b.box([side * 9.65, 11.12, -50.85], [19.85, .27, 7.14], '#404a4e', [-.33, 0, 0]);
    }
    for (const y of [3.99, 7.4, 10.41, 10.72, 11.00]) b.box([0, y, -38.65], [37, y > 10 ? .23 : .14, 1], y > 10 ? trim : '#a6967a');
    for (let i = 0; i < 6; i++) {
        const front = -33.65 - i * .34;
        b.box([0, .155 + i * .235, (front - 39) * .5], [12.3 - i * .2, .28, front + 39], i % 2 ? '#ada38e' : '#9e9684');
        b.box([0, .29 + i * .235, front - .045], [12.38 - i * .2, .08, .14], '#c4b8a0');
    }
    for (const x of [-4.7, -2.9, 2.9, 4.7]) {
        b.box([x, 1.68, -36.54], [1.0, .4, 1.03], '#a79e88');
        b.pole([x, 1.95, -36.54], [.88, .18, .88], trim);
        b.taper([x, 5.22, -36.54], [.76, 6.45, .76], '#dfcfaa');
        b.pole([x, 8.52, -36.54], [.81, .15, .81], '#ccba99');
        b.box([x, 8.76, -36.54], [1.01, .28, 1.03], trim);
    }
    b.box([0, 9.14, -36.7], [11, .55, 3], '#dbcca9');
    b.box([0, 9.47, -36.7], [11.4, .15, 3.08], '#f0dfbb');
    b.box([-2.65, 10.06, -35.86], [5.86, .24, .48], trim, [0, 0, .216]);
    b.box([2.65, 10.06, -35.86], [5.86, .24, .48], trim, [0, 0, -.216]);
    b.box([0, 3.67, -38.88], [2.52, 4.5, .21], occupied ? '#433331' : '#372c27');
    b.box([0, 5.78, -38.63], [2.95, .29, .48], '#ad9a7b');
    for (const x of [-1.39, 1.39]) b.box([x, 3.74, -38.58], [.33, 4.25, .4], '#ac9b7c');
    for (const x of [-.58, .58]) {
        b.box([x, 3.53, -38.728], [1.09, 4.0, .10], '#594532');
        for (const y of [2.59, 4.29]) b.box([x, y, -38.649], [.83, 1.34, .12], '#675039');
        b.head([x * .35, 3.23, -38.51], [.09, .09, .09], '#aa875e');
    }
    for (const x of [-1.91, 1.91]) lantern(b, [x, 2.1, -37.92], 2.6, false);
    if (occupied) {
        for (const x of [-2.0, 2.0]) figure(b, [x, 1.52, -37.22], .05 * x, 'guard', 2);
        for (const x of [-1.2, 0, 1.2]) b.box([x, 1.77, -35.52], [.12, .78, .14], '#76523d');
        b.box([0, 2.09, -35.52], [3.1, .19, .14], '#815540');
    }
}

function terrace(b: Builder) {
    b.box([-15.1, 5.05, -9.2], [9.6, 10.1, 36], '#9b967f');
    b.box([-15.25, 10.25, -9.2], [10.3, .36, 36.4], '#a8a28a');
    b.box([-15.25, 10.57, -9.2], [10.4, .39, 36.4], '#51595b');
    for (const side of [-1, 1]) {
        const x = -15.25 + side * 2.57;
        b.box([x, 11.14, -9.2], [5.47, .19, 36.5], '#4d5558', [0, 0, -.226 * side]);
        for (let z = -26.1; z < 9; z += 2.05) b.box([x, 11.23, z], [5.46, .042, .054], '#636860', [0, 0, -.226 * side]);
    }
    b.box([-15.25, 11.75, -9.2], [.17, .23, 36.54], '#798075');
    for (const z of [-21.5, -11.5, .85]) {
        b.box([-14.0, 11.64, z], [.59, 1.60, .68], '#766252');
        b.box([-14.0, 12.42, z], [.71, .14, .77], '#594d44');
    }
    b.box([-10.18, .5, -9.2], [.28, .88, 36.1], '#706c5e');
    for (let z = -24.5; z < 8; z += 3.85) {
        for (const y of [5.1, 8.1]) windowFrame(b, -10.25, y, z, true, 1.37, 1.91, '#39494b', (z + y) % 5 > 2 ? '#756852' : undefined);
        for (const y of [3.7, 6.5, 9.7]) b.box([-10.17, y, z + .9], [.27, .16, 3.88], '#ad9d80');
        b.box([-10.09, 1.82, z + 1.76], [.39, 3.1, .29], '#9a8c72');
    }
    for (const x of [-18.55, -15.3, -12.12]) {
        for (const y of [2.03, 5.1, 8.1]) windowFrame(b, x, y, 8.81, false, 1.38, 1.91, '#4b5050');
    }
    for (const y of [3.7, 6.5, 9.7]) b.box([-15.1, y, 8.87], [9.66, .17, .26], '#b09c7c');
    b.box([-15.1, .46, 8.95], [9.7, .76, .19], '#777268');
    // Bakery frontage, shallow mullioned display, wall-mounted loaf and fabric awning.
    b.box([-10.02, 1.62, 3.35], [.35, 3.08, 5.68], '#394740');
    windowFrame(b, -9.8, 1.86, 4.85, true, 2.34, 1.78, '#57473a', '#b78154');
    b.box([-9.75, 1.32, 1.90], [.13, 2.61, 1.02], '#483e34');
    b.box([-9.65, .4, 1.9], [.65, .17, 1.16], '#7c7c71');
    for (let i = 0; i < 8; i++) {
        b.box([-9.05, 3.0, 1 + i * .65], [1.58, .073, .65], i % 2 ? '#b38a66' : '#6e4a43', [0, 0, -.23]);
        b.box([-8.28, 2.73, 1 + i * .65], [.052, .21, .65], i % 2 ? '#b38a66' : '#6e4a43');
    }
    b.box([-9.88, 3.57, 3.36], [.18, .57, 3.5], '#384943');
    b.head([-9.756, 3.56, 3.4], [.14, .26, .69], '#c39760', [0, -.12, 0]);
    for (const z of [3.20, 3.35, 3.50]) b.box([-9.676, 3.6, z], [.019, .10, .017], '#7c593c', [.35, 0, 0]);
    b.box([-9.16, .49, 3.68], [1.12, .94, 2.34], '#604737');
    b.box([-9.14, .986, 3.67], [1.25, .105, 2.45], '#836044');
    for (const z of [2.97, 4.34]) {
        b.pole([-9.18, 1.07, z], [.66, .11, .76], '#8c6a44');
        b.rim([-9.18, 1.15, z], [.79, .87, .55], '#c09864', flat);
    }
    // Print shop: open frontage with press wheel, ink bed and drying broadsheets.
    b.box([-10.05, 1.46, -15.6], [.27, 2.87, 4.66], '#33393a');
    b.box([-9.91, 2.75, -15.6], [.47, .29, 4.81], '#614136');
    for (const z of [-17.99, -13.19]) b.box([-9.88, 1.43, z], [.43, 2.65, .22], '#614136');
    b.box([-9.17, .79, -15.84], [1.71, 1.49, 1.48], '#3f5756');
    b.box([-8.97, 1.4, -15.84], [1.90, .27, 1.59], '#637472');
    b.rim([-8.04, 1.17, -15.6], [1.26, 1.26, .24], '#695040', sideWall);
    for (const angle of [0, Math.PI / 3, -Math.PI / 3]) b.box([-8.03, 1.17, -15.6], [.05, .99, .063], iron, [angle, 0, 0]);
    b.box([-9.16, 1.63, -15.77], [1.48, .09, 1.39], '#3c3632');
    document(b, [-8.88, 1.684, -15.93], .64, .93, -.19, true);
    for (let i = 0; i < 3; i++) {
        b.box([-9.71, 2.24, -16.4 + i * .76], [.032, .67, .44], '#d8c8a4', [.04 * i, 0, 0]);
        for (let j = 0; j < 4; j++) b.box([-9.687, 2.32 - j * .094, -16.4 + i * .76], [.014, .018, .27], '#69594a');
    }
}

function factories(b: Builder) {
    for (const z of [-23, -43]) {
        b.box([28.4, 3.63, z], [12, 7.1, 17.5], '#7b4b3b');
        for (const side of [-1, 1]) {
            b.box([28.4 + side * 3.1, 7.95, z], [6.8, .22, 18.3], '#47464a', [0, 0, -.287 * side]);
            for (let seam = -8; seam < 8; seam += 2) b.box([28.4 + side * 3.15, 8.07, z + seam], [6.76, .041, .042], '#5c5a56', [0, 0, -.287 * side]);
        }
        b.box([28.4, 8.91, z], [.16, .19, 18.4], '#62605c');
        b.box([22.35, 6.86, z], [.5, .34, 17.9], '#99624a');
        for (let i = 0; i < 5; i++) for (const y of [2.34, 5.1]) {
            const dz = z - 6.9 + i * 3.42;
            // Mirrored front-office bay on the side facing the rail siding.
            b.box([22.33, y, dz], [.18, 1.84, 1.74], '#543e38');
            b.light([22.228, y, dz], [.023, 1.44, 1.41], [ '#b07850', '#786558', '#dd9858', '#82715e', '#d0a06a' ][(i + (y > 4 ? 2 : 0)) % 5]);
            for (const d of [-.72, -.24, .24, .72]) b.box([22.18, y, dz + d], [.18, 1.59, .072], '#483f3a');
            b.box([22.18, y + .115, dz], [.18, .074, 1.54], '#514438');
            b.box([22.15, y + .83, dz], [.28, .17, 1.85], '#a17b60');
            b.box([22.14, y - .82, dz], [.28, .15, 1.81], '#b1967a');
        }
    }
    for (const [x, z, h] of [[29, -23.2, 16.5], [32.1, -43.2, 19]]) {
        b.box([x, 8.72, z], [2.23, 1.4, 2.11], '#725044');
        b.taper([x, h / 2 + 3.0, z], [1.58, h - 6.3, 1.58], '#7c5442');
        for (const fraction of [.60, .79, .965, .99]) b.pole([x, h * fraction, z], [1.44 - fraction * .2, .16, 1.44 - fraction * .2], '#855e4b');
        b.rim([x, h + .02, z], [1.27, 1.27, 1.01], '#554442', flat);
        b.pole([x, h - .025, z], [1.07, .12, 1.07], '#342e2d');
    }
}

function canal(b: Builder) {
    const waterline = '#535e5f';
    for (const x of [-36.4, -21.8]) {
        b.box([x, .15, -14], [1.25, 1.03, 111], '#777b75');
        b.box([x, -.26, -14], [1.28, .22, 111], waterline);
        b.box([x, 1.43, -14], [.12, .11, 111], iron);
        for (let z = -68; z < 42; z += 2.6) {
            if (z > 12 && z < 20) continue;
            b.box([x, .75, z], [1.41, .22, 2.56], z % 5.2 < 1 ? '#a6a497' : '#918e80');
            b.pole([x, 1.105, z], [.115, .62, .115], iron);
            b.head([x, 1.46, z], [.19, .18, .19], '#353d40');
            for (const dz of [.57, 1.18, 1.76]) b.pole([x, 1.1, z + dz], [.049, .55, .049], '#454b49');
        }
    }
    for (const x of [-36.5, -21.6]) b.box([x, .23, 16], [1.65, 1.8, 7.85], '#82867e');
    for (let i = -5; i <= 5; i++) {
        const y = .58 + .37 * (1 - (i / 6) ** 2);
        b.box([-29 + i * 1.26, y, 16], [1.31, .46, 7.23], i % 2 ? '#9d9a8c' : '#878a82', [0, 0, -i * .037]);
        for (const z of [12.35, 19.65]) {
            b.box([-29 + i * 1.26, y + .25, z], [1.30, .21, .21], '#b1ad9d');
            b.pole([-29 + i * 1.26, y + .69, z], [.10, .74, .10], iron);
        }
    }
    for (const z of [12.35, 19.65]) {
        b.box([-29, 1.99, z], [15.10, .12, .11], iron);
        for (const x of [-36.67, -21.36]) {
            b.box([x, 1.48, z], [.43, 1.12, .43], '#a49c8e');
            b.box([x, 2.05, z], [.53, .19, .53], '#bdb29f');
        }
    }
    for (const x of [-38.45, -19.63]) b.box([x, .38, 16], [4.36, .23, 7.4], pavement, [0, 0, x < -30 ? .17 : -.17]);
}

function rollingStock(b: Builder, arrive: boolean) {
    const x = 18.4;
    const front = -6.9;
    b.box([x, .76, front - 2.12], [2.73, .47, 6], '#3f3935');
    b.pole([x, 1.95, front - 2.05], [1.89, 4.13, 1.89], '#363f40', [Math.PI / 2, 0, 0]);
    b.rim([x, 1.95, front + .02], [2.12, 2.12, .64], '#555b56');
    for (const z of [front - .65, front - 2.62, front - 3.9]) b.rim([x, 1.96, z], [2.08, 2.05, .42], '#56594f');
    b.pole([x, 1.94, front + .17], [1.59, .12, 1.59], '#414835', [Math.PI / 2, 0, 0]);
    b.pole([x, 3.0, front - .57], [.54, 1.04, .52], '#424745');
    b.pole([x, 3.54, front - .57], [.73, .19, .69], '#51534c');
    b.head([x, 2.96, front - 2.48], [.82, .71, .82], '#6c654c');
    b.box([x, .89, front + .2], [2.72, .26, .27], '#753e3a');
    b.light([x, 2.62, front + .28], [.37, .33, .13], '#e0ae70');
    for (const s of [-1, 1]) {
        const side = x + s * 1.15;
        b.box([side, 2.19, front - 4.2], [.19, 2.45, 1.82], '#465048');
        b.box([side + s * .12, 2.55, front - 3.96], [.1, .76, .78], '#ac9b76');
        b.box([side + s * .185, 2.54, front - 3.96], [.05, .57, .59], '#38434a');
        for (let i = 0; i < 3; i++) {
            const z = front - .72 - i * 1.45;
            b.rim([x + s * 1.142, .71, z], [1.35, 1.35, .52], '#743d3a', sideWall);
            b.pole([x + s * 1.19, .71, z], [.35, .16, .35], '#63605b', [0, 0, Math.PI / 2]);
            for (let j = 0; j < 5; j++) b.box([x + s * 1.168, .71, z], [.07, 1.22, .083], '#743d3a', [j * Math.PI / 5, 0, 0]);
        }
        b.box([x + s * 1.27, .48, front - 2.18], [.093, .105, 3.12], '#a5876f');
    }
    b.box([x, 3.52, front - 4.22], [2.72, .255, 2.22], '#3c3e3c');
    for (const z of [-14.4, -21.1]) {
        b.box([x, 1.57, z], [2.72, 2.18, 5.81], '#735044');
        b.box([x, 2.76, z], [2.96, .19, 5.95], '#4f5250');
        for (const side of [-1, 1]) {
            const edge = x + side * 1.4;
            for (let i = -5; i <= 5; i++) b.box([edge, 1.57, z + .49 * i], [.04, 2.08, .025], '#4e4036');
            for (const dz of [-2.73, 2.73]) b.box([edge, 1.56, z + dz], [.11, 2.22, .105], '#888474');
            for (const dz of [-1.9, 1.9]) b.rim([x + side * 1.15, .56, z + dz], [.99, .99, .38], '#3e4240', sideWall);
        }
    }
    // Dispatched sacks stack beside the portable clerk's table only after delivery.
    const sacks = arrive ? 6 : 2;
    for (let i = 0; i < sacks; i++) {
        const p: Vec3 = [14.9 + i % 2 * .67, .23 + .32 * Math.floor(i / 4), -6.46 - Math.floor(i / 2) * .55];
        b.head(p, [.94, .49, .66], i % 2 ? '#a58e6b' : '#baa17b', [0, .2 * i, 0]);
        b.box([p[0] + .39, p[1] + .013, p[2]], [.22, .11, .12], '#978265', [0, .2 * i, 0]);
    }
}

function cityModel(beat: string, ending?: string) {
    const model = makeModel();
    const b = build(model);
    const late = beat === 'defer-result' || ending === 'brittle';
    const guarded = beat === 'guards-result';
    const occupied = beat === 'party-bridge' || ending === 'consolidation';
    const pressure = beat === 'election-pressure';
    b.box([41, -.42, -16], [123, .64, 135], '#565d5a');
    b.box([-58, -.42, -16], [44, .64, 135], '#58605b');
    b.box([0, -.55, -113], [165, .48, 59], '#626864');
    // The railway continues through a dense working district beyond the siding.
    for (let i = 0; i < 8; i++) {
        const z = -52 + i * 12;
        const x = 36 + i % 3 * 2.5;
        const h = 5.4 + (i % 4) * 1.37;
        b.box([x, h * .5, z], [11.6, h, 9.7], ['#77564d', '#84817a', '#795b54'][i % 3]);
        b.box([x, h + .28, z], [12.07, .57, 10.13], '#505452');
        b.box([x - 2.65, h + .92, z], [6.1, .19, 10.14], '#4c5150', [0, 0, .21]);
        b.box([x + 2.65, h + .92, z], [6.1, .19, 10.14], '#595b52', [0, 0, -.21]);
        for (const dz of [-3.1, 0, 3.1]) {
            b.box([x - 5.86, h * .65, z + dz], [.151, 1.67, 1.12], '#4c534e');
            b.box([x - 5.91, h * .65 - .78, z + dz], [.23, .12, 1.26], '#947e67');
        }
    }
    for (const x of [-10, 11.25]) {
        b.box([x, .07, -8], [1.37, .22, 66], '#74776e');
        for (let z = -40; z < 24; z += 1.68) b.box([x, .166, z], [1.39, .048, 1.64], z % 3.36 > 1 ? '#898a80' : '#7b7e73');
    }
    for (const center of [1.45, 18.4]) {
        for (let z = -39.8; z < 38; z += .71) b.box([center, .074, z], [2.29, .085, .20], '#544d45');
        for (const side of [-1, 1]) {
            const x = center + side * .84;
            b.box([x, .103, -.55], [.145, .14, 79.5], '#4a4e4c');
            b.box([x, .185, -.55], [.074, .036, 79.5], '#a4a6a0');
        }
    }
    smolny(b, occupied);
    terrace(b);
    factories(b);
    canal(b);
    rollingStock(b, guarded || beat === 'ledger-result');
    for (let i = 0; i < 6; i++) {
        const z = -12.8 + i * 4.7;
        b.box([24.65, .47, z], [1.46, .89, 1.09], '#765445');
        for (const dz of [-.46, .46]) b.box([24.65, .48, z + dz], [1.51, .94, .084], '#936e50');
        b.box([24.65, .92, z], [1.45, .07, 1.1], '#8c654a');
    }
    if (occupied) {
        figure(b, [11.78, .12, -12.14], -.36, 'guard', 1);
        figure(b, [9.09, .12, -12.79], .27, 'guard', 3);
        b.box([9.9, .64, -13.14], [3.0, .19, .32], '#8a5d42');
        for (const dx of [-1.16, 1.16]) b.box([9.9 + dx, .32, -13.14], [.153, .65, .21], '#6a4c3a');
    }
    if (pressure) {
        for (const z of [-18.8, -20.05, -21.3]) {
            b.box([-10.02, 2.13, z], [.028, .80, .61], '#d9c29b', [.025 * (z + 20), 0, 0]);
            for (let i = 0; i < 5; i++) b.box([-10.0, 2.38 - i * .112, z], [.012, .026, .35 - (i % 2) * .06], '#836951');
        }
        for (const [x, z, angle, variant] of [[-8.88, -18.45, 1.15, 3], [-7.42, -20.11, .18, 2], [-9.48, -21.35, .29, 1]]) {
            figure(b, [x, .145, z], angle, 'guard', variant);
            b.head([x - .04, 1.15, z - .23], [.47, .65, .265], '#90816a');
            b.box([x - .035, 1.29, z - .36], [.43, .19, .089], '#9a896c');
        }
        b.box([-9.33, .32, -19.65], [1.01, .61, .55], '#604939');
        b.rim([-9.08, .643, -19.65], [.22, .22, .2], '#66523c');
    }
    for (const [x, z] of [[-7.2, 15.8], [-7.2, -4.4], [-7.3, -24.4], [9.8, 11.9], [10.5, -5.7], [8.7, -26.7], [-24.2, 16.5], [-38.4, 16.5]]) lantern(b, [x, .12, z], 3.9);
    const queue = late ? 12 : 6;
    for (let i = 0; i < queue; i++) {
        if (i === 1) continue;
        figure(b, [-10.15 + Math.sin(i * 1.91) * .65, .14, 5.4 + i * .79], 3.02 + .48 * Math.sin(i * 1.2), i % 3 === 1 ? 'worker' : 'civilian', i + 1);
    }
    if (!late) for (let i = 0; i < 6; i++) {
        b.head([-9.16 + (i % 2) * .29, 1.16, 2.97 + Math.floor(i / 2) * .19], [.29, .22, .31], i % 2 ? '#be8847' : '#a8703b', [0, .28 * i, 0]);
    }
    for (const x of [12.78, 14.29]) for (const z of [-5.19, -4.29]) b.taper([x, .52, z], [.19, .83, .21], '#5e4a3c');
    b.box([13.52, .96, -4.72], [2.03, .15, 1.18], '#70503a');
    b.box([13.51, .99, -4.12], [2.1, .097, .08], '#aa805b');
    document(b, [13.55, 1.047, -4.61], .58, .46, -.19);
    if (!guarded) {
        figure(b, [12.88, .12, -5.65], .27, 'worker', 0);
        figure(b, [14.11, .12, -5.56], -.42, 'delegate', 5);
    } else {
        figure(b, [15.45, .12, -6.97], .09, 'guard', 2);
        figure(b, [13.22, .12, -7.5], .35, 'guard', 0);
    }
    const rand = seeded(77);
    for (const row of [0, 1]) for (let i = 0; i < 22; i++) {
        const x = -78 + 7.5 * i + rand() * 2.3;
        const z = -67 - row * 15 - rand() * 4;
        const h = 4 + rand() * 12;
        const w = 5.6 + rand() * 2.8;
        const color = ['#747d7f', '#798081', '#878580', '#7e7972'][i % 4];
        b.box([x, h * .5, z], [w, h, 8], color);
        b.box([x, h + .43, z], [w + .25, .9, 8.3], '#5e6d73');
        b.box([x + w * .28, h + 1.28, z - .9], [.69, 1.7, .71], '#697073');
        for (const dx of [-.28, .28]) for (const y of [h - 1.8, h - 4.1]) if (y > .8) {
            b.box([x + w * dx, y, z + 4.03], [.7, 1.13, .11], '#586c73');
        }
    }
    return model;
}

function Water({ animate }: { animate: boolean }) {
    const material = useRef<THREE.ShaderMaterial>(null);
    const uniforms = useMemo(() => ({ time: { value: 0 } }), []);
    useFrame((_, delta) => { if (animate && material.current) uniforms.time.value += Math.min(delta, .07); });
    return <mesh position={[-29, -.29, -15]} rotation={flat}>
        <planeGeometry args={[14.1, 111]} />
        <shaderMaterial ref={material} uniforms={uniforms}
            vertexShader={`
                varying vec2 vUv;
                void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
            `}
            fragmentShader={`
                uniform float time;
                varying vec2 vUv;
                void main() {
                    float t = time * 0.32;
                    float waves = sin(612.0 * vUv.y + sin(vUv.x * 22.0 + t) * 3.4 + t * 2.0);
                    float chop = sin(247.0 * vUv.y + vUv.x * 31.0 - t * 1.16);
                    float ripple = pow(max(0.0, (waves + chop * .39) * .72), 5.0);
                    float shadow = smoothstep(0.0, 0.3, vUv.x) * (1.0 - smoothstep(0.7, 1.0, vUv.x));
                    float reflected = pow(max(0.0, sin(vUv.x * 20.0 + sin(vUv.y * 92.0 + t) * .24)), 8.0);
                    vec3 c = mix(vec3(.052,.086,.103), vec3(.102,.162,.181), shadow);
                    c += ripple * shadow * vec3(.024,.038,.049);
                    c += reflected * vec3(.052,.031,.018) * (.45 + ripple);
                    gl_FragColor = vec4(c, 1.0);
                    #include <tonemapping_fragment>
                    #include <colorspace_fragment>
                }
            `} />
    </mesh>;
}

function Exhaust({ animate, steam }: { animate: boolean; steam: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const sources: Vec3[] = steam ? [[29, 16.65, -23.2], [32.1, 19.15, -43.2], [18.4, 3.66, -7.47]] : [[29, 16.65, -23.2], [32.1, 19.15, -43.2]];
    useFrame(({ clock }) => {
        if (!ref.current) return;
        for (const [i, puff] of ref.current.children.entries()) {
            const [x, y, z] = sources[Math.floor(i / 4)];
            const t = ((animate ? clock.elapsedTime * .21 : .19) + i % 4 * .25) % 1;
            const small = i >= 8;
            puff.position.set(x - t * (small ? 1.7 : 6), y + t * (small ? 2.8 : 4.1), z - t * 1.19);
            const size = (small ? .31 : .66) + t * (small ? .65 : 2);
            puff.scale.set(size * 1.29, size * .73, size);
            if (puff instanceof THREE.Mesh && puff.material instanceof THREE.MeshBasicMaterial) puff.material.opacity = (1 - t) * .23;
        }
    });
    return <group ref={ref}>
        {sources.flatMap((point, i) => Array.from({ length: 4 }, (_, j) => <mesh key={i * 4 + j} position={point}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color={i === 2 ? '#c4c1ae' : '#939d9f'} opacity={.18} transparent depthWrite={false} />
        </mesh>))}
    </group>;
}

const streetShadows: { position: Vec3; size: [number, number] }[] = [
    { position: [-9.4, .115, 3.87], size: [2.4, 3.25] },
    { position: [-10.3, .204, 8.69], size: [1.83, 7.2] },
    { position: [13.53, .066, -4.78], size: [3.77, 2.71] },
    { position: [18.43, .065, -14.58], size: [4.35, 18.55] },
];

export function PetrogradStreet({ beat, ending, animate }: { beat: string; ending?: string; animate: boolean }) {
    const setBeat = ['ledger-result', 'guards-result', 'defer-result', 'party-bridge', 'election-pressure'].includes(beat) ? beat : '';
    const model = useMemo(() => cityModel(setBeat, ending), [setBeat, ending]);
    const late = setBeat === 'defer-result' || ending === 'brittle';
    return <group>
        <Scenery model={model} />
        <ContactShadows areas={streetShadows} />
        <Surface finish="plaster" position={[-10.293, 5.05, -9.2]} size={[35.95, 10.07]} repeat={[7, 2]} rotation={sideWall} tint="#bfbfae" />
        <Surface finish="plaster" position={[-15.1, 5.05, 8.811]} size={[9.58, 10.07]} repeat={[2, 2]} tint="#c5c2af" />
        <Surface finish="cobble" position={[0, .105, -7]} size={[19, 70]} repeat={[4.8, 18]} rotation={flat} />
        <Surface finish="cobble" position={[16, .053, -11]} size={[9, 62]} repeat={[2.2, 16]} rotation={flat} tint="#989489" />
        <Surface finish="brick" position={[28.4, 3.63, -14.247]} size={[12, 7.1]} repeat={[5, 3]} />
        <Surface finish="brick" position={[22.392, 3.65, -23]} size={[17.5, 7]} repeat={[7, 3]} rotation={[0, -Math.PI / 2, 0]} />
        <Surface finish="brick" position={[22.392, 3.65, -43]} size={[17.5, 7]} repeat={[7, 3]} rotation={[0, -Math.PI / 2, 0]} />
        <Water animate={animate} />
        <Banner position={[-5.42, 8.20, -36.11]} width={1.2} length={3.1} outside animate={animate} />
        <Banner position={[5.42, 8.20, -36.11]} width={1.2} length={3.1} outside animate={animate} />
        <Actor key={late ? 'late' : 'bread'} position={[-9.64, .14, 6.18]} facing={-2.46} role="worker" variation={4} animate={animate} action={late ? 'wait' : 'exchange'} />
        <Actor position={[-9.78, .14, 2.68]} facing={.98} role="civilian" variation={3} animate={animate} action="watch" />
        <Actor position={[-8.1, .14, -14.3]} facing={-1.75} role="worker" variation={2} animate={animate} action="exchange" />
        {setBeat === 'guards-result' ? <Actor key="withdraw" position={[13.3, .14, -4.54]} facing={-.50} role="delegate" variation={0} animate={animate} action="walk" />
            : <Actor key="dispatch" position={[13.58, .14, -3.70]} facing={2.94} role="worker" variation={4} animate={animate} action={setBeat === 'ledger-result' ? 'exchange' : 'watch'} />}
        {setBeat === 'election-pressure' && <Actor position={[-8.72, .13, -18.01]} facing={.62} role="civilian" variation={6} animate={animate} action="exchange" />}
        <Exhaust animate={animate} steam={!late} />
        <pointLight position={[-8.7, 3.1, 3.82]} color="#ffac67" intensity={19} distance={8} decay={2} />
        <pointLight position={[12.1, 3.4, -5.3]} color="#ffc290" intensity={18} distance={9} decay={2} />
    </group>;
}
