/* The Eiffel Tower in metres: four curved lattice legs that meet above the second floor. */
import { BoxGeometry, Quaternion, TorusGeometry, Vector3, Euler, type BufferGeometry } from 'three';
import { join, piece, type Triple } from '../../battle/machines';

/** Half the width over the outer faces at a height. */
const reach = (y: number) => {
    const points: [number, number][] = [[0, 62.5], [28, 48], [57, 35], [85, 25.5], [115, 18.6], [150, 12.6], [200, 7.8], [240, 5.4], [276, 4.2]];
    const i = Math.max(1, points.findIndex(([h]) => h >= y)), [a, ra] = points[i - 1], [b, rb] = points[i];
    return ra + (rb - ra) * (y - a) / (b - a);
};
/** The width of one leg. */
const leg = (y: number) => y < 57 ? 25 - y / 57 * 9 : y < 115 ? 14.5 - (y - 57) / 58 * 4.5 : Math.max(0, 10 - (y - 115) / 60 * 10);

const UP = new Vector3(0, 1, 0), turn = new Quaternion(), angle = new Euler();

export function buildTower() {
    const parts: BufferGeometry[] = [];
    const bar = (a: Triple, b: Triple, thick: number, colour: string) => {
        const from = new Vector3(...a), way = new Vector3(...b).sub(from), long = way.length();
        angle.setFromQuaternion(turn.setFromUnitVectors(UP, way.divideScalar(long)));
        parts.push(piece(new BoxGeometry(thick, long, thick), colour, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [angle.x, angle.y, angle.z]));
    };
    const iron = '#6b5542', light = '#7d654f';
    const levels = [0, 9, 18, 27, 36, 45, 57, 67, 77, 87, 96, 105, 115];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const corner = (y: number, k: number): Triple => {
            const out = reach(y), inside = out - leg(y);
            return [sx * (k === 0 || k === 3 ? out : inside), y, sz * (k < 2 ? out : inside)];
        };
        levels.slice(1).forEach((y, i) => {
            const low = levels[i];
            for (let k = 0; k < 4; k++) {
                const next = (k + 1) % 4;
                bar(corner(low, k), corner(y, k), 1.9, iron);
                bar(corner(low, k), corner(y, next), .75, light);
                bar(corner(low, next), corner(y, k), .75, light);
                bar(corner(y, k), corner(y, next), .9, iron);
            }
        });
        parts.push(piece(new BoxGeometry(27, 5, 27), '#b3a68e', [sx * 50, 1.5, sz * 50]));
    }
    // one shaft from the second floor to the top
    const shaft = [115, 126, 137, 148, 159, 170, 181, 192, 203, 214, 225, 236, 247, 258, 268, 276];
    const edge = (y: number, k: number): Triple => { const r = reach(y); return [k === 0 || k === 3 ? r : -r, y, k < 2 ? r : -r]; };
    shaft.slice(1).forEach((y, i) => {
        for (let k = 0; k < 4; k++) {
            const next = (k + 1) % 4;
            bar(edge(shaft[i], k), edge(y, k), 1.5 - i * .045, iron);
            bar(edge(shaft[i], k), edge(y, next), .6, light);
            bar(edge(shaft[i], next), edge(y, k), .6, light);
            bar(edge(y, k), edge(y, next), .6, iron);
        }
    });
    for (const [y, half, high] of [[57, 38, 5], [115, 21, 3.6], [276, 7.5, 3.4]]) {
        parts.push(piece(new BoxGeometry(half * 2, high * .45, half * 2), iron, [0, y, 0]));
        for (const s of [-1, 1]) {
            parts.push(piece(new BoxGeometry(half * 2 + 1, high * .8, .7), light, [0, y + high * .5, s * half]), piece(new BoxGeometry(.7, high * .8, half * 2 + 1), light, [s * half, y + high * .5, 0]));
        }
    }
    // the great arches between the feet
    for (let k = 0; k < 4; k++) {
        const turned: Triple = [0, k * Math.PI / 2, 0], x = Math.sin(k * Math.PI / 2), z = Math.cos(k * Math.PI / 2);
        for (const [radius, thick] of [[37.5, 1.1], [41, .8]]) parts.push(piece(new TorusGeometry(radius, thick, 5, 36, Math.PI), light, [x * 47, 12, z * 47], turned));
        for (let i = 1; i < 18; i++) {
            const a = i / 18 * Math.PI, c = Math.cos(a), s = Math.sin(a);
            bar([z * c * 37.5 + x * 47, 12 + s * 37.5, -x * c * 37.5 + z * 47], [z * c * 41 + x * 47, 12 + s * 41, -x * c * 41 + z * 47], .7, iron);
        }
    }
    parts.push(piece(new BoxGeometry(6, 8, 6), iron, [0, 283, 0]), piece(new BoxGeometry(1.1, 22, 1.1), iron, [0, 296, 0]));
    return join(parts);
}
