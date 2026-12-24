import { BoxGeometry, CylinderGeometry } from 'three';
import { join, piece } from '../../experience/battle/machines';

/** Board-game soldier for the campaign map. */
export function buildMapSoldier(cloth: string, trim: string, cap: 'folded' | 'conical' | 'round') {
    return join([
        ...[-1, 1].map(side => piece(new BoxGeometry(.16, .69, .2), '#382e2a', [side * .14, .35, side * .09], [side * .2, 0, 0])),
        piece(new CylinderGeometry(.28, .34, .82, 10), cloth, [0, 1, 0]),
        piece(new BoxGeometry(.76, .25, .34), cloth, [0, 1.24, 0]),
        piece(new BoxGeometry(.4, .38, .2), '#594839', [0, 1.11, -.26]),
        piece(new BoxGeometry(.45, .09, .24), trim, [0, 1.32, -.26]),
        piece(new BoxGeometry(.29, .3, .32), '#d8a77a', [0, 1.53, 0]),
        piece(new CylinderGeometry(cap === 'conical' ? .02 : .14, cap === 'folded' ? .34 : .23, cap === 'conical' ? .36 : .16, cap === 'folded' ? 3 : 10),
            cap === 'folded' ? '#1e1a17' : cap === 'conical' ? '#9aa3ad' : cloth, [0, cap === 'conical' ? 1.78 : 1.7, 0]),
    ]);
}
