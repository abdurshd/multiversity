import type { Vec3 } from '../../types';
import type { Builder } from './model';

export type Role = 'worker' | 'civilian' | 'guard' | 'delegate';
const coats = ['#3c5861', '#645144', '#6a584d', '#454949', '#686b57', '#4e454b'];
const skinTones = ['#ba8b6f', '#d0a383', '#9e725f', '#c19176'];
const lengths = { worker: .63, civilian: .88, guard: .83, delegate: .62 };

export function coatColor(role: Role, variation: number) {
    return role === 'guard' ? '#555f45' : coats[variation % coats.length];
}

export function skinColor(variation: number) {
    return skinTones[variation % skinTones.length];
}

export function figure(b: Builder, position: Vec3, facing: number, role: Role, variation: number, seated = false, rigged = false) {
    const [x, y, z] = position;
    const add = (px: number, py: number, pz: number): Vec3 => [
        x + px * Math.cos(facing) + pz * Math.sin(facing),
        y + py,
        z - px * Math.sin(facing) + pz * Math.cos(facing),
    ];
    const r: Vec3 = [0, facing, 0];
    const coat = coatColor(role, variation);
    const skin = skinColor(variation);
    const hat = role === 'guard' ? '#4e5a43' : '#393839';
    const shoulder = seated ? 1.04 : 1.39;
    const length = seated ? .52 : lengths[role];
    b.taper(add(0, shoulder - length / 2 + .03, 0), [.54, length, .34], coat, r);
    b.head(add(0, shoulder - .09, 0), [.54, .27, .33], coat, r);
    b.pole(add(0, shoulder + .06, 0), [.15, .17, .14], skin, r);
    b.head(add(0, shoulder + .24, .02), [.29, .37, .28], skin, r);
    b.head(add(0, shoulder + .22, .15), [.095, .10, .105], skin, r);
    if (variation % 3 === 0) b.head(add(0, shoulder + .145, .062), [.245, .13, .22], '#463930', r);
    b.box(add(0, shoulder + .01, .141), [.27, .105, .07], role === 'delegate' ? '#dbd0b8' : '#84634e', r);
    if (role === 'civilian' && variation % 4 === 2) {
        b.head(add(0, shoulder + .305, -.037), [.328, .325, .316], '#77624f', r);
        b.box(add(0, shoulder + .074, .118), [.245, .116, .086], '#77624f', [.1, facing, -.15]);
    } else {
        b.pole(add(0, shoulder + .40, .01), [.35, .08, .30], hat, r);
        b.head(add(0, shoulder + .449, -.012), [.34, .14 + .02 * (variation % 3), .30], hat, r);
        b.head(add(0, shoulder + .392, .124), [.28, .033, .24], hat, r);
    }
    for (const side of [-1, 1]) {
        b.head(add(side * .107, shoulder + .25, .135), [.048, .026, .032], '#392d2a', r);
        if (rigged) continue;
        if (seated) {
            b.pole(add(side * .25, shoulder - .07, .185), [.137, .36, .145], coat,
                [-1.15, facing, side * .13]);
            b.head(add(side * .23, shoulder - .045, .362), [.127, .09, .163], skin, r);
        } else {
            b.pole(add(side * .25, shoulder - .21, .03), [.15, .42, .17], coat, [-.12, facing, side * .13]);
            b.head(add(side * .25, shoulder - .42, .07), [.13, .17, .126], skin, r);
        }
        if (seated) b.box(add(side * .13, .48, .19), [.2, .17, .37], '#393b3b', r);
        b.pole(add(side * .132, seated ? .26 : .38, seated ? .325 : .01), [.173, seated ? .48 : .72, .19], '#45423d', r);
        b.box(add(side * .132, .087, seated ? .40 : .07), [.174, .17, .31], '#282525', r);
    }
    if (role === 'guard') {
        b.box(add(.29, .87, -.19), [.07, .86, .13], '#594032', [-.23, facing, -.11]);
        b.pole(add(.35, 1.43, -.24), [.039, .58, .039], '#394142', [-.23, facing, -.11]);
    } else {
        for (let i = 0; i < 3; i++) b.head(add(.05, shoulder - .18 - i * .115, .16), [.038, .041, .025], '#a08059', r);
    }
}
