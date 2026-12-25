/* What a courier drove from Petersburg to the south in a winter night: a long sledge, three horses abreast, the arch over the middle one. In metres. */
import { BoxGeometry, CapsuleGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../battle/machines';
import { dice } from './track';

const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const ACROSS: Triple = [0, 0, Math.PI / 2], sides = [-1, 1], SNOW = '#e6eef5';

/** The sledge itself, its middle at the origin and its front towards +z. The carpet of the Tekke hangs over the back, as it did behind every rich man's horses. */
export function buildTroika() {
    const out: BufferGeometry[] = [], wood = '#4a2c20', paint = '#7c2a26', gold = '#c79a4a';
    for (const s of sides) {
        out.push(piece(slab([[1.62, .86], [1.86, .62], [1.62, .1], [1.3, .02], [-1.6, .02], [-1.7, .1], [1.2, .11], [1.5, .2], [1.68, .6], [1.52, .8]], .07, .012), '#2a211d', [s * .56, 0, 0]));
        for (const z of [-1.2, -.3, .7]) out.push(box([.06, .38, .06], [s * .54, .28, z], '#2a211d'));
        // the side, low in front and high behind, with a gilded edge and wings that keep the snow off
        out.push(piece(slab([[1.3, .44], [1.36, .84], [.7, .78], [-.2, .8], [-.8, 1.28], [-1.34, 1.42], [-1.44, .44]], .06, .014), paint, [s * .62, 0, 0], [0, 0, 0]), box([.03, .04, 1.2], [s * .66, .8, .3], gold), box([.03, .04, .82], [s * .66, 1.06, -.52], gold, [-.66, 0, 0]));
        out.push(piece(slab([[1.7, .5], [1.6, .66], [-1, .58], [-1, .5]], .3, .01), wood, [s * .86, .02, 0]), box([.28, .03, 2.2], [s * .86, .68, .2], SNOW, [.02, 0, 0]));
    }
    out.push(box([1.24, .07, 2.8], [0, .46, 0], wood), piece(slab([[1.36, .46], [1.6, 1.02], [1.52, 1.04], [1.24, .46]], 1.22, .02), paint), box([1.3, .05, .06], [0, 1.05, 1.57], gold));
    out.push(box([1.24, .98, .07], [0, .96, -1.4], paint, [-.1, 0, 0]), box([1.34, .07, .1], [0, 1.46, -1.46], gold), box([1.16, .44, .5], [0, .7, -.98], '#4a3026'), piece(new CapsuleGeometry(.2, .76, 4, 14), '#5b4634', [0, .96, -.98], ACROSS, [1, 1, 1.5]), piece(new CapsuleGeometry(.17, .8, 4, 14), '#6f5842', [0, 1.36, -1.3], ACROSS));
    // the carpet over the back, in stripes, with a fringe
    for (let i = 0; i < 7; i++) out.push(box([1.06, .125, .03], [0, 1.36 - i * .125, -1.475 + i * .012], ['#7a2226', '#c79a4a', '#7a2226', '#2c3f4c', '#7a2226', '#c79a4a', '#7a2226'][i], [-.1, 0, 0]));
    for (let i = 0; i < 5; i++) out.push(box([.12, .12, .036], [-.4 + i * .2, .985, -1.445], '#e3cf9c', [-.1, 0, Math.PI / 4]));
    for (let i = 0; i < 18; i++) out.push(box([.024, .11, .016], [-.5 + i * .059, .5, -1.4], '#d8c79a'));
    // the coachman's board, a chest under it, a lantern on its iron, furs over the knees
    out.push(box([1.2, .06, .4], [0, .94, .86], wood), box([.96, .42, .36], [0, .7, .84], '#33261f'), piece(new CapsuleGeometry(.24, .62, 4, 14), '#4b392c', [0, .8, -.42], ACROSS, [1, 1, 1.9]), piece(new CapsuleGeometry(.18, .7, 4, 12), '#57432f', [0, .72, .04], ACROSS, [1, 1, 1.5]));
    out.push(piece(pipe(.018, .6, .018, 6), '#26221f', [.7, 1.34, 1.3]), box([.17, .03, .17], [.7, 1.86, 1.3], '#26221f'), box([.17, .03, .17], [.7, 1.62, 1.3], '#26221f'), ...[[-.07, -.07], [.07, -.07], [-.07, .07], [.07, .07]].map(([x, z]) => box([.014, .24, .014], [.7 + x, 1.74, 1.3 + z], '#26221f')));
    return join(out);
}
/** Where the lantern burns on the sledge. */
export const LANTERN: Triple = [.7, 1.74, 1.3];

/** Shafts and the painted arch with its bells, set to the middle of the horse that goes between them. */
export function buildDuga() {
    const out: BufferGeometry[] = [], red = '#a83428';
    for (const s of sides) out.push(piece(pipe(.04, 3.3, .032, 8), '#6a4630', [s * .46, .93, -.86], [Math.PI / 2 + .1, 0, 0]));
    out.push(piece(new TorusGeometry(.47, .052, 9, 30, Math.PI), red, [0, 1.2, .74], [-.08, 0, 0], [1, 2.5, 1]));
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; out.push(piece(new SphereGeometry(.05, 8, 6), i % 2 ? '#e6c56a' : '#3f7a62', [Math.cos(a) * .47, 1.2 + Math.sin(a) * 1.175, .78 - Math.sin(a) * .09], [0, 0, 0], [1, 1, .7])); }
    for (const x of [-.1, 0, .1]) out.push(piece(pipe(.05, .11, .018, 10), '#d8b04a', [x, 2.2 - Math.abs(x) * .3, .66]), piece(new SphereGeometry(.018, 6, 5), '#5a4420', [x, 2.13 - Math.abs(x) * .3, .66]));
    return join(out);
}
/** The arch, the straps and the traces, for a team that stands still with lowered heads: no collars, which would hang in the air. */
export const buildTroikaTack = () => join([buildDuga(), ...[-1.32, 0, 1.32].flatMap(x => { const z = x ? -.22 : 0; return [piece(new TorusGeometry(.33, .028, 6, 24), '#2c211b', [x, 1.12, .08 + z], [0, 0, 0], [.92, 1.25, 1.6]), box([.3, .06, .3], [x, 1.5, .06 + z], '#5a2a22'), ...sides.map(s => box([.035, .05, 2.2], [x + s * .34, 1.02, -.75 + z], '#2c211b', [.05, 0, 0]))]; })]);

/** A drift thrown up beside the road by the ploughs of the post, in the shape of a wave. */
export const buildBank = () => { const random = dice(41); return join(Array.from({ length: 7 }, (_, i) => piece(new SphereGeometry(1, 12, 7), i % 3 ? '#e8eff6' : '#d7e2ed', [(random() - .5) * .7, -.2, -3.6 + i * 1.2], [0, (random() - .5) * .6, 0], [1.1 + random() * .5, .36 + random() * .16, 1.7 + random() * .6]))); };
/** A fir branch stuck into the ice: here it carries. */
export const buildBranch = () => join([piece(pipe(.03, 1.7, .012, 6), '#4b3a2c', [0, .8, 0], [0, 0, .06]), ...Array.from({ length: 16 }, (_, i) => piece(new BoxGeometry(.05, .02, .52 - i * .024), i % 4 ? '#2f4a3d' : '#dce7ee', [-.02, .4 + i * .078, 0], [.5, i * 2.1, 0]).translate(0, 0, 0))]);
/** A carter's low sledge under sacks and matting. */
export const buildLoadedSledge = () => { const out: BufferGeometry[] = []; for (const s of sides) out.push(piece(slab([[1.5, .56], [1.64, .4], [1.36, .06], [-1.5, .02], [-1.5, .1], [1.28, .14], [1.5, .42]], .08, .01), '#4b3a2d', [s * .5, 0, 0]), piece(pipe(.035, 2.8, .03, 7), '#6a4e38', [s * .48, .62, 2.5], [Math.PI / 2 - .1, 0, 0])); out.push(box([1.1, .07, 2.8], [0, .42, 0], '#5d4636')); for (let i = 0; i < 9; i++) out.push(piece(new CapsuleGeometry(.24, .56, 4, 12), ['#9a8660', '#87744f', '#a8946c'][i % 3], [(i % 3 - 1) * .3, .62 + Math.floor(i / 6) * .34, -.95 + Math.floor(i % 6 / 3) * .95 + (i > 5 ? .5 : 0)], [Math.PI / 2, 0, 0])); out.push(box([1, .08, 1.9], [0, 1.12, 0], SNOW, [.02, 0, .02])); return join(out); };
