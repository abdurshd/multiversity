import { Vector3 } from 'three';
import { metreOf } from '../walk/streets';
import type { EnvironmentId, ExploreBeat, WalkZone } from '../types';

// Where the lens waits, seen from the arriving player in world axes: only the side matters, the distance is the same everywhere.
// The quay faces back across the road from the bridge. Westminster looks diagonally along the square and a little upward,
// so the clock tower keeps its full silhouette.
const streets: Partial<Record<EnvironmentId, { from: [number, number]; up?: number; back?: number; rise?: number; fov?: number }>> = {
    'sarajevo-1914': { from: [5, -22] },
    'london-1940': { from: [-12, 21], up: 2.5, back: 7, rise: -.75, fov: 66 },
    'samarkand-day': { from: [2, 13] },
    'marne-1914': { from: [7, 24] },
    'bibi-khanym-1404': { from: [3, 22] },
    'samarkand-roof-1404': { from: [2, 14] },
    'observatory-1405': { from: [4, 20] },
    'trebizond-1405': { from: [3, 20] },
    'winter-march': { from: [-3, 22] },
    'western-front': { from: [-4, 24] },
    'midway-1942': { from: [-3, 24] },
    gettysburg: { from: [9, 22] },
    'b59-1962': { from: [0, 1], up: 1.36, back: 2.94, rise: .55, fov: 64 },
    'burgerbrau-1939': { from: [0, 1], up: 1.4, back: 4.6, rise: .8 },
    'tunnel-1964': { from: [0, 1], up: 1.36, back: 3.6, rise: .7 },
    'post-1933': { from: [0, 1], up: 1.4, back: 4.4, rise: .8 },
    'covid-flat': { from: [.5, 1], up: 1.3, back: 2.5, rise: .62, fov: 66 },
    'sleeping-car-1861': { from: [0, 1], up: 1.5, back: 2.5, rise: .34, fov: 66 },
    'incheon-1950': { from: [2, 24], back: 5.4 },
    'barricade-1991': { from: [16, 14] },
    ...Object.fromEntries((['springfield', 'paris-1789', 'seoul-1945', 'senate-1825', 'senate-1825-dusk', 'philadelphia', 'berlin-1948', 'berlin-1914'] as const).map(place => [place, { from: [0, 1] }])),
};
/** A lens at the walker's shoulder: metres behind him, above the point it looks at, and that point's height above the ground. */
const BACK = 6, RISE = .72, LOOK = 1.72;

export function walkShot(beat: ExploreBeat, zone: WalkZone, portrait: boolean, interior: boolean) {
    const start = new Vector3(...beat.camera.position);
    const look = new Vector3(...beat.camera.target);
    const street = streets[beat.environment];
    const metre = metreOf(zone.player, beat.environment);
    const aim = new Vector3(0, (interior ? Math.min(5.5 / metre, 2.1) : street?.up ?? LOOK) * metre, 0);
    const target = new Vector3(...zone.start).add(aim);
    const boom = street ? new Vector3(street.from[0], 0, street.from[1]) : start.clone().sub(look);
    if (interior) {
        boom.setLength(Math.min(portrait ? 25 : 21, metre * 8.5));
        boom.y = Math.max(boom.y, Math.min(7.5, metre * 2.4));
    } else boom.setY(0).setLength((street?.back ?? BACK) * metre * (portrait ? 1.15 : 1)).setY((street?.rise ?? RISE) * metre);
    const lens = portrait ? 65 : 50;
    return { start, look, lens, boom, aim, metre, position: target.clone().add(boom), target,
        fov: portrait ? (beat.environment === 'london-1940' ? 74 : 66) : street?.fov ?? (interior ? lens : 55) };
}
