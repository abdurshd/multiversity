import { TorusGeometry } from 'three';
import type { Vec3 } from '../../types';
import { type Builder, palette as p, seeded } from './geometry';

export function papers(b: Builder, at: Vec3, signed = false, scale = 1) {
    const [x, y, z] = at;
    b.box(p.darkOak, [3.15 * scale, .07, 2.05 * scale], [x, y, z]);
    b.box('#a97955', [2.75 * scale, .035, 1.9 * scale], [x, y + .045, z]);
    b.box(p.paper, [2.36 * scale, .04, 1.53 * scale], [x, y + .08, z - .03]);
    b.box('#f4dbab', [2.28 * scale, .025, 1.49 * scale], [x, y + .106, z - .04]);
    for (let line = 0; line < 7; line++) {
        const start = x - .92 * scale;
        const end = start + (line === 0 ? .93 : 1.75 - (line % 4) * .17) * scale;
        const row = z + (line * .14 - .56) * scale;
        for (let word = 0, at = start; at < end; word++) {
            const length = Math.min((.13 + ((word * 3 + line) % 4) * .061) * scale, end - at);
            b.box(p.ink, [length, .006, (line === 0 ? .036 : .014) * scale], [at + length / 2, y + .122, row]);
            at += length + .038 * scale;
        }
    }
    b.column(p.wax, .19 * scale, .22 * scale, .035, [x + .79 * scale, y + .145, z + .48 * scale]);
    b.column('#b54e54', .12 * scale, .115 * scale, .026, [x + .79 * scale, y + .164, z + .48 * scale], 8);
    if (signed) {
        for (const left of [-.78, -.34, .18]) for (let stroke = 0; stroke < 5; stroke++) {
            const start: Vec3 = [x + (left + stroke * .073) * scale, y + .124, z + (.50 + (stroke % 2) * .09) * scale];
            const end: Vec3 = [start[0] + .09 * scale, start[1], start[2] + (stroke % 2 ? -.09 : .09) * scale];
            b.beam('#3c282c', start, end, .012 * scale);
        }
    }
}

export function lantern(b: Builder, x: number, z: number, dusk: boolean, y = .16) {
    const { box, column, beam } = b;
    column(p.iron, .3, .49, .37, [x, y + .19, z]);
    column(p.iron, .16, .27, 1.1, [x, y + .75, z]);
    column('#404955', .09, .125, 3.6, [x, y + 2.76, z]);
    for (const h of [1.31, 3.93, 4.48]) column(p.iron, .19, .19, .1, [x, y + h, z]);
    column(p.iron, .34, .24, .24, [x, y + 4.63, z], 4, [0, Math.PI / 4, 0]);
    box(dusk ? '#ffb665' : '#d4b37f', [.43, .57, .43], [x, y + 5.03, z], undefined, dusk ? 'lit' : 'polished');
    for (const dx of [-.27, .27]) for (const dz of [-.27, .27]) {
        beam(p.iron, [x + dx * .8, y + 4.73, z + dz * .8], [x + dx, y + 5.4, z + dz], .025);
    }
    column(p.iron, .04, .46, .4, [x, y + 5.62, z], 4, [0, Math.PI / 4, 0]);
    b.oval(p.iron, [.086, .12, .086], [x, y + 5.89, z]);
}

export function monument(b: Builder) {
        const { box, oval, beam, profile } = b;
    const x = -18, z = -8;
    box('#b2b8b7', [12, .21, 8], [x, .2, z]);
    box('#727a7b', [10.8, .26, 6.8], [x, .42, z]);
    profile('#899193', [[-4.9,0],[-4.4,1.2],[-2.9,2.15],[-1.2,2.34],[1.22,3.7],[3.4,4.38],[4.8,3.85],[4.65,2.55],[3.7,1.7],[3.7,0]], 4.25, [x, .52, z - 2.13]);
    profile('#a4a6a0', [[-4.75,.1],[-3.1,1.55],[-.57,2.1],[1.7,3.6],[4.52,3.7],[3.3,2.65],[.16,1.04],[-2.1,.64]], .08, [x, .54, z + 2.14]);
    profile('#d1dce1', [[-4.2,1.29],[-2.9,2.2],[-1.2,2.42],[1.22,3.81],[3.3,4.47],[4.12,4.11],[1.55,3.67],[-.95,2.29],[-2.9,2.09]], 3.76, [x, .55, z - 1.86]);
    box('#5e6262', [2.76, .93, .05], [x + .49, 1.78, z + 2.21], [0, 0, .075]);
    box('#aa9163', [2.58, .76, .065], [x + .49, 1.78, z + 2.24], [0, 0, .075], 'metal');
    for (let line = 0; line < 3; line++) for (let letter = 0; letter < 11 - line; letter++) {
        box('#625341', [.08, .054, .016], [x - .35 + letter * .16, 1.93 - line * .16 + letter * .012, z + 2.28]);
    }
    const bronze = '#4d7970', patina = '#7a9c80', recess = '#31544e';
    oval(bronze, [2.36, .83, .66], [x + 1.12, 5.9, z], [0, 0, .53], 'metal');
    oval(bronze, [.92, .77, .67], [x - .34, 5.33, z], [0, 0, .25], 'metal');
    oval(bronze, [.62, 1.37, .54], [x + 2.85, 7.11, z], [0, 0, -.44], 'metal');
    oval(patina, [.32, 1.14, .25], [x + 2.5, 7.28, z], [0, 0, -.45], 'metal');
    oval(bronze, [.76, .4, .35], [x + 3.65, 8.15, z], [0, 0, -.38], 'metal');
    oval(bronze, [.44, .29, .29], [x + 4.13, 7.91, z], [0, 0, -.35], 'metal');
    for (const side of [-1, 1]) {
        const hip = z + side * .49;
        beam(recess, [x + 3.34, 8.36, z + side * .21], [x + 3.4, 8.83, z + side * .27], .12, .04, 'metal');
        oval(recess, [.08, .065, .03], [x + 3.71, 8.25, z + side * .314]);
        const hindKnee: Vec3 = [x - .47, 4.61 + side * .12, hip + side * .19];
        const hindFoot: Vec3 = [x + 1.15 + side * .42, 3.66 + side * .17, hip + side * .35];
        beam(bronze, [x - .16, 5.65, hip], hindKnee, .28, .155, 'metal');
        beam(bronze, hindKnee, hindFoot, .147, .115, 'metal');
        oval(recess, [.23, .145, .16], hindFoot, undefined, 'metal');
        const raisedKnee: Vec3 = [x + 3.43 + side * .39, 6.09 + side * .27, hip + side * .12];
        const raisedFoot: Vec3 = [x + 2.87 + side * .28, 5.47 + side * .21, hip + side * .16];
        beam(bronze, [x + 2.1, 6.43, hip], raisedKnee, .27, .13, 'metal');
        beam(bronze, raisedKnee, raisedFoot, .13, .09, 'metal');
        oval(recess, [.16, .13, .13], raisedFoot, undefined, 'metal');
        beam(recess, [x + .8, 7.12, z + side * .2], [x + 1.23, 6.83, z + side * .68], .23, .17);
        beam(bronze, [x + 1.23, 6.83, z + side * .68], [x + .94, 6.09, z + side * .76], .15, .12);
        beam(recess, [x + 1.55, 7.31, z + side * .34], [x + 3.85, 7.93, z + side * .25], .025);
    }
    beam(recess, [x - .91, 5.45, z], [x - 1.84, 4.63, z + .22], .26, .28, 'metal');
    beam(bronze, [x - 1.84, 4.63, z + .22], [x - 2.26, 2.7, z + .7], .28, .13, 'metal');
    oval(recess, [1.0, .22, .62], [x + .8, 6.86, z], [0, 0, .22]);
    oval(bronze, [.44, .82, .43], [x + .78, 7.65, z], [0, 0, .1], 'metal');
    oval(patina, [.295, .34, .28], [x + .73, 8.63, z], undefined, 'metal');
    oval(recess, [.32, .15, .32], [x + .68, 8.86, z], undefined, 'metal');
    beam(bronze, [x + .8, 7.95, z + .34], [x + 1.55, 8.13, z + .55], .19, .13, 'metal');
    beam(patina, [x + 1.55, 8.13, z + .55], [x + 2.35, 8.28, z + .49], .13, .088, 'metal');
    oval(patina, [.18, .09, .11], [x + 2.41, 8.28, z + .49], undefined, 'metal');
    profile(recess, [[0,0],[.73,.59],[.65,1.48],[.15,1.75],[-.52,1.06],[-1.76,.61],[-1.03,.19]], .82, [x + .45, 6.58, z - .41]);
}

export function streetProps(b: Builder, dusk: boolean) {
    const { box, column, beam, profile, add } = b;
    const random = seeded(71);
    for (const [x, z] of [[-28,-16],[-7,-20],[15,-20],[31,-12],[-13,16],[7,20],[25,13]]) lantern(b, x, z, dusk);

    const x = -19, z = 19;
    box(p.graniteDark, [7.8,.32,6.3], [x,.27,z]);
    box(p.darkOak, [7,4.1,5.62], [x,2.3,z]);
    for (let row = 0; row < 13; row++) {
        const y = .45 + row * .29, swatch = row % 3 ? p.oak : '#73543e';
        for (const side of [-1, 1]) {
            box(swatch, [.09,.23,5.64], [x + side * 3.53,y,z]);
            box(swatch, [2.48,.23,.15], [x + side * 2.26,y,z + 2.84]);
        }
    }
    profile(p.darkOak, [[-3.65,0],[0,1.63],[3.65,0]], .24, [x,4.31,z + 2.75]);
    for (const side of [-1, 1]) {
        const slant = -side * .419;
        box(p.slate, [4.71,.22,6.51], [x + side * 2.06,5.04,z], [0,0,slant]);
        box(p.snow, [4.54,.16,6.24], [x + side * 2.0,5.19,z - .04], [0,0,slant]);
    }
    box(p.oakEdge, [2.1,3.54,.1], [x,2.15,z + 2.91]);
    box('#75513b', [1.8,3.36,.14], [x,2.08,z + 2.99]);
    box('#d6a268', [1.15,.76,.052], [x,2.96,z + 3.08], undefined, 'lit');
    for (const dx of [-.61,0,.61]) box(p.darkOak,[.08,.87,.1],[x + dx,2.96,z + 3.1]);
    box(p.darkOak,[1.25,.10,.1],[x,2.96,z + 3.1]);
    b.oval(p.brass,[.08,.08,.04],[x + .65,1.81,z + 3.12], undefined, 'metal');
    for (let step = 0; step < 3; step++) box(p.granite,[2.6,.12,.76],[x,.24 + step * .11,z + 3.56 - step * .25]);
    for (const dx of [-3.45,3.45]) box(p.oakEdge,[.14,4.04,.18],[x + dx,2.27,z + 2.9]);
    for (let stack = 0; stack < 4; stack++) for (let layer = 0; layer < 3; layer++) {
        column('#735944', .18, .22, .7, [x + 3.9 + stack * .39, .44 + layer * .34, z + 1.55], 8, [0,0,Math.PI / 2]);
    }

    box(p.darkOak, [3.65,.21,2.3], [1,2.68,18]);
    box(p.oakEdge, [3.8,.11,2.4], [1,2.8,18]);
    for (const dx of [-1.52,1.52]) for (const dz of [-.85,.85]) {
        box(p.oak, [.22,2.37,.22], [1 + dx,1.42,18 + dz]);
        box(p.brass, [.25,.18,.25], [1 + dx,.32,18 + dz], undefined, 'metal');
    }
    box(p.darkOak,[3.03,.13,.17],[1,.75,18.84]);
    papers(b, [1,2.86,18], false, .98);
    box('#bc945f',[.73,.075,1.13],[.05,3.01,17.26],[0,.27,0]);
    box('#dcb784',[.75,.069,1.08],[.12,3.075,17.26],[0,.36,0]);
    column(p.wax,.135,.15,.052,[.13,3.125,17.45]);

    const cx = 14.5, cz = 12.2;
    for (const dz of [-1.17,1.17]) {
        beam(p.darkOak,[cx - 1,1.4,cz + dz],[cx - 6.1,1.18,cz + dz * .65],.088);
        beam(p.iron,[cx - 5.78,1.19,cz + dz * .67],[cx - 6.24,1.17,cz + dz * .64],.10);
    }
    profile('#5f3636', [[-2.08,0],[-2.45,1.06],[-1.66,2.5],[1.67,2.62],[2.18,1.69],[2, .13],[1.18,-.32],[-1.12,-.32]], 2.48, [cx,1.63,cz - 1.24]);
    profile('#363a3e', [[-2.35,0],[-2.12,.55],[-1.4,.76],[1.5,.76],[2.03,.43],[2.18,0]], 2.69, [cx,4.03,cz - 1.34]);
    box('#83909c',[2.9,.065,2.48],[cx + .06,4.81,cz]);
    box(p.darkOak,[5.76,.19,.65],[cx - .25,1.42,cz]);
    for (const side of [-1,1]) {
        const face = cz + side * 1.254;
        box('#8d654b',[2.47,1.28,.09],[cx + .12,3.25,face],undefined,'metal');
        box('#252f3c',[2.27,1.08,.11],[cx + .12,3.25,face + side * .03],undefined,'polished');
        box(p.oakEdge,[.09,1.21,.12],[cx + .16,3.25,face + side * .03]);
        box('#bd985e',[2.98,.075,.11],[cx + .13,2.47,face + side * .04],undefined,'metal');
        box(p.wax,[1.27,.49,.12],[cx + .15,2.13,face + side * .052]);
        for (const offset of [-1.79,1.59]) {
            const wheel = offset < 0 ? 1.03 : 1.32;
            const wx = cx + offset, wy = .21 + wheel, wz = cz + side * 1.49;
            add(new TorusGeometry(wheel - .07,.071,6,18),p.iron,[wx,wy,wz]);
            add(new TorusGeometry(wheel - .17,.055,6,18),p.oakEdge,[wx,wy,wz]);
            for (let spoke = 0; spoke < 12; spoke++) {
                const angle = spoke * Math.PI / 6 + random() * .022;
                beam(p.oakEdge,[wx,wy,wz],[wx + Math.cos(angle) * (wheel - .16),wy + Math.sin(angle) * (wheel - .16),wz],.036);
            }
            column(p.brass,.215,.24,.23,[wx,wy,wz],12,[Math.PI / 2,0,0],'metal');
        }
        box(dusk ? '#ffb857' : '#c9a369',[.21,.42,.25],[cx - 2.03,3.13,face],undefined,dusk ? 'lit' : 'polished');
    }
}
