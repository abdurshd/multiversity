/* People at work in the headquarters rooms, so that a map table is never left alone with empty chairs. */
import { useMemo } from 'react';
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { Model } from '../Model';
import { line } from './army';

type Seat = [x: number, z: number, facing: number, clip: ClipName, kind: string, tint: string];
const M = 2.9;
const SUITS = ['suit-elder', 'suit-broad', 'suit-man'];

const CABINET: Seat[] = [
    [-7.2, -3, Math.PI / 2, 'sit', SUITS[0], '#33363d'], [7.2, -3, -Math.PI / 2, 'sit', SUITS[1], '#3b3835'],
    [7.2, 1.8, -Math.PI / 2, 'sit', SUITS[2], '#2f3440'], [-10.6, -11.6, .5, 'talk2', SUITS[2], '#3d3a36'], [-8.7, -12.4, -.9, 'listen', SUITS[1], '#2f333b'],
    [12.4, -11.4, -.5, 'think', SUITS[0], '#40403f'],
];
const SOUTHWICK: Seat[] = [
    [-7.2, -3, Math.PI / 2, 'sit', 'suit-elder', '#5b6048'], [7.2, 1.8, -Math.PI / 2, 'sit', 'suit-broad', '#4a5262'], [7.2, -3, -Math.PI / 2, 'sit', 'suit-man', '#6a6a4c'],
    [-4.6, -12.8, .4, 'present', 'suit-man', '#4b5568'], [-7.4, -11, 2.4, 'listen', 'm1', '#6b6f50'], [5.6, -12.2, 2.9, 'think', 'suit-broad', '#5b6048'],
];
/** Plotters lean over the table with their rakes; controllers watch from the back. */
const PLOTTERS: Seat[] = [
    [-6.5, -2.4, Math.PI / 2, 'present', 'tailored-woman', '#56708f'], [-6.6, 1.2, Math.PI / 2 + .15, 'look', 'skirt-woman', '#5a7594'], [6.5, -2.1, -Math.PI / 2, 'present', 'skirt-woman', '#56708f'],
    [6.7, 1.6, -Math.PI / 2 - .2, 'listen', 'tailored-woman', '#506a88'], [3.1, -4.1, -.1, 'present', 'tailored-woman', '#5a7594'],
    [-9.5, -12.6, 2.9, 'look', 'tailored-woman', '#506a88'], [5.4, -13.4, 3.2, 'present', 'skirt-woman', '#56708f'], [-13.6, -6, 1.2, 'think', 'suit-elder', '#4c627e'], [13, -7.4, -1, 'talk', 'suit-man', '#4c627e'],
];

const RAKES: [number, number, number][] = [[-6.5, -2.4, Math.PI / 2], [6.5, -2.1, -Math.PI / 2], [3.1, -4.1, -.1], [-6.6, 1.2, Math.PI / 2 + .15]];

/** Croupier's rakes across the table with the blocks they push: a stand with a number card and an arrow for each raid. */
function buildRakes() {
    const out: BufferGeometry[] = [];
    for (const [x, z, a] of RAKES) {
        const s = Math.sin(a), c = Math.cos(a), at = (d: number, side = 0): [number, number] => [x + s * d + c * side, z + c * d - s * side];
        const [hx, hz] = at(1, .5), [tx, tz] = at(3.5, .1);
        out.push(line([hx, 3.7, hz], [tx, 2.86, tz], .035, '#b98f5a'), piece(new BoxGeometry(.62, .09, .07), '#a87f4d', [tx, 2.86, tz], [0, a, 0]));
        const [bx, bz] = at(4, .15);
        out.push(piece(new BoxGeometry(.5, .16, .34), '#2d2f2c', [bx, 2.9, bz], [0, a * .4, 0]));
        for (let i = 0; i < 3; i++) out.push(piece(new BoxGeometry(.13, .2, .03), ['#c8463a', '#e3c24b', '#e8e2cf'][i], [bx - .15 + i * .15, 3.07, bz], [0, a * .4, 0]));
        out.push(piece(new CylinderGeometry(.09, .09, .02, 3), '#c8463a', [bx + .44, 2.86, bz + .2], [0, a, 0], [1, 1, 2.2]));
    }
    // telephones and headset boxes along the near edge
    for (const x of [-3.6, 0, 3.8]) out.push(piece(new BoxGeometry(.5, .2, .4), '#1b1c1b', [x, 2.92, 2.5]), piece(pipe(.05, .6, .05, 10), '#1b1c1b', [x, 3.1, 2.5], [0, 0, Math.PI / 2]), piece(new CylinderGeometry(.1, .1, .1, 12), '#1b1c1b', [x - .3, 3.06, 2.5]), piece(new CylinderGeometry(.1, .1, .1, 12), '#1b1c1b', [x + .3, 3.06, 2.5]));
    return join(out);
}

/** Tea, ashtrays, red boxes and minutes in front of every chair. */
function buildMinutes() {
    const out: BufferGeometry[] = [];
    for (const [x, z] of [[-4.6, -1.4], [4.7, -1.3], [4.7, 1.5], [-4.7, 1.6]]) {
        const s = Math.sign(x);
        for (let i = 0; i < 3; i++) out.push(piece(new BoxGeometry(.62, .012, .86), ['#efe8d4', '#e2d8bd', '#f4eee0'][i], [x + i * .05, 2.7 + i * .012, z + i * .04], [0, s * .2 + i * .14, 0]));
        for (let i = 0; i < 6; i++) out.push(piece(new BoxGeometry(.42 - i % 3 * .07, .004, .018), '#4c4a45', [x + .1, 2.733, z - .2 + i * .08], [0, s * .2 + .28, 0]));
        out.push(piece(new CylinderGeometry(.17, .13, .03, 18), '#e9e4d6', [x - s * .1, 2.71, z + .82]), piece(new CylinderGeometry(.1, .07, .13, 16, 1, true), '#f0ebde', [x - s * .1, 2.79, z + .82]), piece(new CylinderGeometry(.09, .09, .01, 14), '#7a4a26', [x - s * .1, 2.83, z + .82]));
        out.push(piece(new CylinderGeometry(.16, .13, .06, 16), '#8b8a80', [x - s * .62, 2.73, z - .52]), piece(pipe(.018, .2, .018, 6), '#e8ddc2', [x - s * .55, 2.78, z - .52], [1.3, .4, 0]));
    }
    out.push(piece(new BoxGeometry(1.1, .34, .74), '#7d1f22', [2.2, 2.87, -2.1], [0, -.24, 0]), piece(new BoxGeometry(.24, .07, .02), '#c9a24a', [2.13, 2.9, -1.72], [0, -.24, 0]), piece(new BoxGeometry(.4, .03, .06), '#c9a24a', [2.2, 3.06, -2.1], [0, -.24, 0]));
    return join(out);
}

export function Staff({ room }: { room: 'cabinet' | 'southwick' | 'plotters' }) {
    const people = useMemo(() => (room === 'cabinet' ? CABINET : room === 'southwick' ? SOUTHWICK : PLOTTERS).map(([x, z, facing, clip, kind, tint], i): Member => ({ kind, position: [x, .2, z], facing, clip, tint, phase: i * 2.3, size: .97 + i % 3 * .02 })), [room]);
    return <>
        <Crowd members={people} metre={M} />
        {room === 'plotters' ? <Model build={buildRakes} roughness={.6} metalness={.05} grain="none" /> : <Model build={buildMinutes} roughness={.7} metalness={0} grain="none" />}
    </>;
}
