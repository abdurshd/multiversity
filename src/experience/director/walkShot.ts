import { Vector3 } from 'three';
import { closeness } from '../walk/streets';
import type { EnvironmentId, ExploreBeat, Vec3, WalkZone } from '../types';

// Camera and aim relative to the arriving player, in world axes. The quay
// faces back across the road from the bridge. Westminster looks diagonally
// along the square so the clock tower keeps its full silhouette.
const streets: Partial<Record<EnvironmentId, [Vec3, Vec3, number]>> = {
    'sarajevo-1914': [[5, 8.5, -22], [-.8, 5, 0], 52],
    'london-1940': [[-12, 4, 21], [0, 8.3, 0], 71],
    springfield: [[0, 10, 28], [0, 5.8, 0], 54],
    'paris-1789': [[0, 10, 26], [0, 5.7, 0], 54],
    'seoul-1945': [[1, 10, 28], [-1, 6, 0], 54],
    'samarkand-day': [[2, 6.4, 13], [0, 2.7, 0], 55],
    'senate-1825': [[0, 9, 23], [0, 5.6, 0], 55],
    'senate-1825-dusk': [[0, 9, 23], [0, 5.6, 0], 55],
    philadelphia: [[0, 12, 22], [0, 5, 0], 55],
    'berlin-1948': [[0, 12, 20], [0, 5, 0], 55],
    'berlin-1914': [[0, 9, 25], [0, 6.6, 0], 56],
    'marne-1914': [[7, 9, 24], [0, 5.4, 0], 56],
    'western-front': [[-4, 10, 24], [0, 4.4, 0], 56],
    'midway-1942': [[-3, 9.5, 24], [0, 5, 0], 56],
    'b59-1962': [[0, 8.7, 13.4], [0, 6.2, 0], 64],
    'burgerbrau-1939': [[0, 9.6, 20], [0, 5.8, 0], 56],
    gettysburg: [[9, 9.5, 22], [0, 5, 0], 56],
};

export function walkShot(beat: ExploreBeat, zone: WalkZone, portrait: boolean, interior: boolean) {
    const start = new Vector3(...beat.camera.position);
    const look = new Vector3(...beat.camera.target);
    const street = streets[beat.environment];
    const near = closeness(beat.environment);
    const aim = (street ? new Vector3(...street[1]) : new Vector3(0, 5.5, 0)).multiplyScalar(near);
    const target = new Vector3(...zone.start).add(aim);
    const boom = street ? new Vector3(...street[0]).multiplyScalar(near).sub(aim)
        : start.clone().sub(look).setLength(interior ? (portrait ? 25 : 21) : (portrait ? 30 : 27) * near);
    if (!street) boom.y = Math.max(boom.y, interior ? 7.5 : 8.8 * near);
    const lens = portrait ? 65 : 50;
    return { start, look, lens, boom, aim, position: target.clone().add(boom), target,
        fov: portrait ? (beat.environment==='london-1940'?74:66) : street?.[2] ?? lens };
}
