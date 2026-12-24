/* What a beaten army leaves beside the road, in metres. Everything faces +z. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { buildCarriage, buildBarrel, buildFieldGun, buildQuickBarrel, buildStretcher, join, piece, pipe, wheel } from '../../battle/machines';
import { buildCrate, buildFire } from '../bivouac';
import { buildCart } from '../greatwar/motors';
import { buildSandbags } from '../coldwar/machines';
import { buildStack, buildSibley, buildWedge } from '../shelters';
import { buildBurntTank, buildLorry, buildMapTable, buildMarquee, buildStores } from '../ww2/army';
import { buildAmbulance, buildJeep } from '../vehicles';

/** A field gun off one wheel, its muzzle in the dirt, the wheel beside it. */
const brokenGun = () => join([
    buildCarriage().rotateZ(.42).translate(0, -.12, 0), piece(buildBarrel(), '#a07c44', [-.34, .78, .3], [.26, 0, .42]),
    ...wheel(.7, 12, '#6b5138').map(p => p.rotateZ(Math.PI / 2 - .07).translate(1.75, .09, .6)),
    ...[0, 1, 2, 3, 4, 5].map(i => piece(new SphereGeometry(.075, 9, 7), '#26282b', [-1.5 + i % 3 * .19, .07, -.9 - (i / 3 | 0) * .2])),
    piece(new BoxGeometry(.8, .42, .5), '#5b4a34', [-1.7, .2, .5], [.1, .4, .32]), piece(pipe(.03, 2.2, .03, 8), '#7a5c3c', [.9, .05, -1.6], [Math.PI / 2, 0, .9]),
]);
const brokenHowitzer = () => join([
    buildFieldGun('#5a6144').rotateZ(-.3).translate(0, -.1, 0), buildQuickBarrel('#5a6144').rotateX(.3).rotateZ(-.3).translate(.32, .95, .2),
    ...[0, 1, 2, 3, 4, 5, 6].map(i => piece(new CylinderGeometry(.055, .055, .42, 10), '#a98444', [-1.5 + i * .23, .06, -1 - Math.sin(i * 3) * .5], [Math.PI / 2, 0, i * 1.3])),
]);
/** Blankets over men who did not live: only shapes under wool, with boots at the end. */
const covered = () => join(Array.from({ length: 5 }, (_, i) => {
    const x = (i - 2) * 1.05, wool = ['#6f6a58', '#7a7362', '#5f6152'][i % 3];
    return [piece(new SphereGeometry(.5, 12, 8), wool, [x, .02, -.45], [0, .05 * i, 0], [.5, .42, .75]), piece(new SphereGeometry(.5, 12, 8), wool, [x, .02, .2], [0, -.04 * i, 0], [.46, .3, 1.3]), piece(new SphereGeometry(.2, 10, 7), wool, [x, .16, -.86], [0, 0, 0], [.8, .8, .9]),
        ...[-1, 1].map(s => piece(new BoxGeometry(.09, .22, .1), '#2b2622', [x + s * .1, .13, .92], [-.2, s * .3, 0]))];
}).flat());
/** Bundles, a trunk and a wicker basket: what a family takes along. */
const bundles = () => join([
    piece(new BoxGeometry(.7, .34, .4), '#6b4a30', [0, .17, 0], [0, .2, 0]), piece(new BoxGeometry(.72, .04, .42), '#4c3522', [0, .28, 0], [0, .2, 0]), piece(new BoxGeometry(.1, .06, .02), '#b59a5a', [.04, .27, .21], [0, .2, 0]),
    ...([[.62, .17, .14, '#a89a80', .24], [.1, .47, -.03, '#7c5048', .2], [-.56, .15, .1, '#5a6675', .21]] as const).flatMap(([x, y, z, tone, r]) => [
        // cloth tied over at the top, with its two ears
        piece(new SphereGeometry(r, 9, 6), tone, [x, y, z], [0, x * 4, 0], [1.1, .78, .95]), ...[-1, 1].map(e => piece(new ConeGeometry(.05, .16, 5), tone, [x + e * .06, y + r * .86, z], [0, 0, e * -.9])),
    ]), piece(new CylinderGeometry(.2, .16, .24, 12), '#94774c', [-.3, .12, .46]),
]);
/** A trestle table with an iron-bound box on it, papers and an ink pot. */
const payTable = () => join([
    ...[0, 1, 2, 3].map(i => piece(new BoxGeometry(1.8, .045, .2), i % 2 ? '#7a5b3b' : '#6d5033', [0, .8, -.3 + i * .21])), ...[-1, 1].flatMap(s => [-1, 1].map(z => piece(pipe(.03, .84, .03, 6), '#5c4229', [s * .72, .4, z * .26], [z * .2, 0, 0]))),
    piece(new BoxGeometry(.52, .3, .34), '#4a3524', [.4, .97, 0]), ...[-.16, .16].map(x => piece(new BoxGeometry(.04, .32, .36), '#35332f', [.4 + x, .97, 0])), piece(new BoxGeometry(.16, .012, .04), '#15120f', [.4, 1.127, 0]),
    ...[0, 1, 2].map(i => piece(new PlaneGeometry(.24, .32), '#eee4cb', [-.52 + i * .26, .83 + i * .003, .06 - i * .05], [-Math.PI / 2, 0, i * .4 - .2])), piece(new CylinderGeometry(.03, .04, .06, 10), '#1d2430', [-.16, .85, -.2]),
]);

/** Everything the scenes can name. */
export const PROPS = {
    brokenGun, brokenHowitzer, covered, bundles, payTable, stretcher: () => buildStretcher(), fire: buildFire, crate: buildCrate, stack: buildStack,
    goods: () => buildCart(0), sacks: () => buildCart(1), forage: () => buildCart(2), wedge: () => buildWedge(), sibley: () => buildSibley(),
    marquee: () => buildMarquee('#7c7a58'), linen: () => buildMarquee('#cfc6ad'), map: buildMapTable, stores: () => buildStores(7),
    jeep: () => buildJeep('#4f5636'), ambulance: () => buildAmbulance(), lorry: () => buildLorry('#565d3f', '#74734f'), burnt: () => buildBurntTank('m1'), burntRed: () => buildBurntTank('stahlhelm'),
    bags: () => buildSandbags(2.6),
} satisfies Record<string, () => BufferGeometry>;
export type PropName = keyof typeof PROPS;
