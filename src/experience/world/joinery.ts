/* Furniture in metres, facing +z, standing on y = 0. */
import { BoxGeometry, CatmullRomCurve3, Color, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { join, piece, pipe, slab } from '../battle/machines';

type Triple = [number, number, number];
const shade = (colour: string, by: number) => `#${new Color(colour).offsetHSL(0, 0, by).getHexString()}`;
const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const turned = (outline: [number, number][], sides = 14) => new LatheGeometry(outline.map(([r, y]) => new Vector2(r, y)), sides);
const bent = (points: Triple[], thick: number, steps = 12, sides = 8) =>
    new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), steps, thick, sides, false);

/** A rounded pad lying flat: seat cushions and upholstered backs. */
function pad(wide: number, deep: number, thick: number, round = .06) {
    const x = wide / 2 - .025, y = deep / 2 - .025, r = Math.min(round, x, y), s = new Shape();
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    return new ExtrudeGeometry(s, { depth: Math.max(.01, thick - .05), bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 5 })
        .translate(0, 0, -Math.max(.01, thick - .05) / 2);
}
const FLAT: Triple = [Math.PI / 2, 0, 0];

export type Seat = 'georgian' | 'gilt' | 'leather' | 'plain';

export function buildChair(style: Seat, cloth: string, frame: string) {
    const out: BufferGeometry[] = [], edge = shade(frame, .07);
    if (style === 'leather') {
        for (const x of [-1, 1]) {
            for (const z of [-1, 1]) out.push(piece(turned([[.022, 0], [.03, .04], [.026, .3], [.034, .34]]), frame, [x * .24, 0, z * .22]));
            out.push(piece(pad(.5, .1, .075, .04), cloth, [x * .3, .66, .02], [Math.PI / 2, 0, Math.PI / 2]), piece(bent([[x * .3, .4, .26], [x * .31, .56, .24], [x * .3, .64, .17]], .02), frame));
            out.push(piece(pad(.46, .28, .06, .05), cloth, [x * .3, .5, .0], [0, Math.PI / 2, 0]));
            for (let i = 0; i < 9; i++) out.push(piece(new SphereGeometry(.0085, 6, 5), '#c79a4c', [x * .31, .68, -.2 + i * .05]));
        }
        out.push(box(frame, [.6, .08, .54], [0, .37, 0]), piece(pad(.56, .54, .13), cloth, [0, .47, .02], FLAT));
        out.push(piece(pad(.6, .72, .1, .12), cloth, [0, .84, -.27], [-.13, 0, 0]), piece(pad(.52, .62, .05, .1), shade(cloth, .03), [0, .85, -.21], [-.13, 0, 0]));
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r % 2; c++) out.push(piece(new SphereGeometry(.012, 7, 5), shade(cloth, -.07), [(c - (3 - r % 2) / 2) * .13, .63 + r * .135, -.165 - r * .0175]));
        return join(out);
    }
    if (style === 'plain') {
        for (const x of [-1, 1]) {
            out.push(piece(bent([[x * .2, 0, .21], [x * .19, .25, .2], [x * .185, .44, .19]], .017), frame));
            out.push(piece(bent([[x * .2, 0, -.24], [x * .19, .44, -.19], [x * .19, .68, -.21], [x * .185, .92, -.28]], .017), frame));
            out.push(box(frame, [.018, .02, .4], [x * .192, .22, -.01]));
        }
        out.push(box(frame, [.38, .02, .018], [0, .28, .195]), box(frame, [.4, .05, .4], [0, .425, 0]), piece(pad(.43, .43, .05), cloth, [0, .46, 0], FLAT));
        for (const [y, h] of [[.88, .1], [.72, .05], [.6, .05]]) out.push(box(edge, [.38, h, .016], [0, y, -.222 - (y - .6) * .25], [-.2, 0, 0]));
        return join(out);
    }
    const gilt = style === 'gilt';
    for (const x of [-1, 1]) {
        // cabriole knees in front, raked legs that run on into the back
        out.push(piece(bent([[x * .245, .43, .215], [x * .285, .35, .255], [x * .25, .16, .225], [x * .265, .02, .255]], .024, 14), frame), piece(new SphereGeometry(.034, 10, 7), edge, [x * .267, .024, .26], [0, 0, 0], [1, .7, 1.2]));
        out.push(piece(bent([[x * .215, 0, -.3], [x * .2, .24, -.235], [x * .2, .44, -.21], [x * .215, .74, -.25], [x * .205, .99, -.31]], .021, 16), frame));
        if (gilt) {
            out.push(piece(bent([[x * .21, .7, -.24], [x * .31, .69, -.06], [x * .3, .66, .12], [x * .265, .44, .17]], .02, 16), frame), piece(pad(.2, .06, .04, .02), cloth, [x * .305, .705, -.02], [Math.PI / 2, 0, Math.PI / 2]));
            out.push(piece(new SphereGeometry(.026, 9, 7), edge, [x * .302, .67, .13]));
        }
    }
    out.push(piece(slab([[.25, .36], [.25, .44], [-.22, .44], [-.22, .36]], .5, .012), frame), piece(pad(.5, .48, .075), cloth, [0, .47, .015], FLAT));
    if (gilt) {
        const ring = new TorusGeometry(1, .075, 10, 30);
        out.push(piece(ring, frame, [0, .8, -.265], [-.16, 0, 0], [.235, .27, .28]), piece(new SphereGeometry(1, 22, 14), cloth, [0, .8, -.262], [-.16, 0, 0], [.225, .255, .045]));
        for (const x of [-.05, 0, .05]) out.push(piece(new SphereGeometry(.025, 8, 6), edge, [x, 1.075 - Math.abs(x) * .25, -.315], [0, 0, x * -6], [.8, 1.3, .6]));
    } else {
        out.push(piece(bent([[-.215, .985, -.31], [-.1, 1.025, -.325], [0, 1.01, -.33], [.1, 1.025, -.325], [.215, .985, -.31]], .027, 18), edge));
        const s = new Shape(); s.moveTo(-.05, 0); s.bezierCurveTo(-.03, .1, -.1, .2, -.095, .32); s.bezierCurveTo(-.09, .42, -.05, .46, -.085, .54); s.lineTo(.085, .54); s.bezierCurveTo(.05, .46, .09, .42, .095, .32); s.bezierCurveTo(.1, .2, .03, .1, .05, 0);
        for (const x of [-1, 1]) { const hole = new Shape(); hole.absellipse(x * .037, .31, .018, .08, 0, Math.PI * 2, false); s.holes.push(hole); }
        out.push(piece(new ExtrudeGeometry(s, { depth: .014, bevelEnabled: false, curveSegments: 10 }), frame, [0, .47, -.225], [-.17, 0, 0]));
    }
    return join(out);
}

export type Legs = 'turned' | 'pedestal' | 'drawers';

/** A table with a moulded edge. `inset` adds a leather or baize writing surface. */
export function buildTable(long: number, deep: number, legs: Legs, wood: string, inset?: string, high = .76) {
    const out: BufferGeometry[] = [], dark = shade(wood, -.05), pale = shade(wood, .045);
    const oval = legs === 'pedestal';
    const top = (grow: number, thick: number, y: number, colour: string) => {
        const s = new Shape(), x = long / 2 + grow, z = deep / 2 + grow;
        if (oval) for (let i = 0; i <= 72; i++) {
            const a = i / 72 * Math.PI * 2, c = Math.cos(a), k = Math.sin(a), px = Math.sign(c) * Math.abs(c) ** .82 * x, pz = Math.sign(k) * Math.abs(k) ** .82 * z;
            if (i) s.lineTo(px, pz); else s.moveTo(px, pz);
        } else { s.moveTo(-x, -z); s.lineTo(x, -z); s.lineTo(x, z); s.lineTo(-x, z); s.closePath(); }
        out.push(piece(new ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), colour, [0, y, 0], FLAT));
    };
    top(0, .026, high, pale); top(-.022, .02, high - .034, dark);
    if (inset) top(oval ? -.16 : -.09, .004, high + .011, inset);
    if (inset) top(oval ? -.145 : -.077, .003, high + .009, '#b08a4a');
    if (legs === 'drawers') {
        for (const x of [-1, 1]) {
            const wide = Math.min(.5, long * .3), at = x * (long / 2 - wide / 2 - .04);
            out.push(box(wood, [wide, high - .12, deep - .1], [at, (high - .12) / 2 + .06, 0]), box(dark, [wide + .04, .07, deep - .06], [at, .035, 0]));
            for (const face of [-1, 1]) for (let i = 0; i < 3; i++) {
                const y = .18 + i * .19;
                out.push(box(pale, [wide - .07, .16, .016], [at, y, face * (deep / 2 - .046)]), box(dark, [wide - .1, .13, .012], [at, y, face * (deep / 2 - .036)]));
                out.push(piece(bent([[at - .045, y + .01, face * (deep / 2 - .028)], [at, y - .018, face * (deep / 2 - .008)], [at + .045, y + .01, face * (deep / 2 - .028)]], .006, 8, 6), '#c59b50'));
            }
        }
        out.push(box(wood, [long - .1, .11, deep - .12], [0, high - .11, 0]));
    } else {
        out.push(oval ? box(dark, [long * .72, .07, deep * .5], [0, high - .085, 0]) : box(wood, [long - .14, .1, deep - .14], [0, high - .1, 0]));
        const post = (x: number, z: number, thick: number) => out.push(piece(turned([[.03, 0], [.045, .02], [.05, .055], [.03, .085], [.026, .13], [.042, .2], [.052, .3], [.045, .42], [.03, .5], [.038, .52], [.03, .54], [.045, .57], [.045, high - .06]].map(([r, y]) => [r * thick, y] as [number, number]), 16), wood, [x, 0, z]));
        if (oval) for (const x of long > 3 ? [-long * .27, long * .27] : [0]) {
            post(x, 0, 2.1);
            for (const a of [.6, 2.54, 3.74, 5.68]) out.push(piece(bent([[x, .2, 0], [x + Math.cos(a) * .22, .17, Math.sin(a) * .22], [x + Math.cos(a) * .44, .035, Math.sin(a) * .44]], .036, 10), dark), piece(new SphereGeometry(.036, 8, 6), '#c59b50', [x + Math.cos(a) * .46, .036, Math.sin(a) * .46]));
        }
        else {
            const rows = long > 3.2 ? 3 : 2;
            for (let i = 0; i < rows; i++) for (const z of [-1, 1]) post((i / (rows - 1) - .5) * (long - .2), z * (deep / 2 - .1), 1);
        }
    }
    return join(out);
}

/** A tall porcelain vase with gilt bands and handles, on its own marble column. */
export function buildUrn(glaze: string) {
    const out: BufferGeometry[] = [], gold = '#c9a04f';
    out.push(piece(turned([[.23, 0], [.23, .07], [.19, .09], [.17, .13], [.155, .16], [.15, .72], [.17, .75], [.2, .78], [.22, .8], [.22, .86], [0, .86]], 24), '#d8d1c2'));
    out.push(piece(turned([[0, .86], [.1, .86], [.1, .885], [.05, .91], [.04, .94], [.09, .99], [.17, 1.1], [.195, 1.22], [.17, 1.34], [.1, 1.41], [.075, 1.45], [.085, 1.5], [.12, 1.53], [.1, 1.53], [.06, 1.47]], 30), glaze));
    for (const [r, y] of [[.1, .875], [.052, .925], [.19, 1.3], [.155, 1.06], [.078, 1.45], [.12, 1.53]]) out.push(piece(new TorusGeometry(r, .008, 7, 30), gold, [0, y, 0], FLAT));
    for (const x of [-1, 1]) out.push(piece(bent([[x * .165, 1.35, 0], [x * .23, 1.42, 0], [x * .2, 1.5, 0], [x * .1, 1.49, 0]], .011, 14), gold));
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; out.push(piece(new SphereGeometry(.013, 7, 5), gold, [Math.cos(a) * .193, 1.18 + (i % 2) * .05, Math.sin(a) * .193])); }
    return join(out);
}

/** A brass desk lamp with a green glass shade. */
export function buildBankerLamp() {
    const brass = '#b98f45';
    return join([
        piece(turned([[.1, 0], [.1, .012], [.07, .025], [.02, .035], [.014, .05], [.012, .3], [.02, .31]], 18), brass),
        piece(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, .3, 0), new Vector3(0, .36, .01), new Vector3(0, .37, .05)]), 8, .008, 7), brass),
        piece(slab([[-.02, 0], [.0, .055], [.05, .085], [.1, .055], [.12, 0], [.108, 0], [.05, .07], [-.008, 0]], .27, .004), '#2f7d55', [0, .315, 0]),
        piece(pipe(.012, .2, .012, 8), '#ffe7b0', [0, .335, .05], [0, 0, Math.PI / 2]),
    ]);
}
