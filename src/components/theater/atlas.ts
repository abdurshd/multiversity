import plates from './plates.json';

/** The map is 1000 × 600 units; its picture runs 200 units past every side edge and 100 past top and bottom. */
export type Point = [number, number];
export interface Plate {
    picture?: string;
    towns: Record<string, Point>;
    focus: Point;
    player: Point;
    enemy: Point;
    /** Lines drawn on this map only, already in map units. */
    trace?: Point[];
}
interface Entry { picture: string; at: number[]; player: number[]; enemy: number[]; towns: string[] }

const mercator = (lat: number) => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) / (2 * Math.PI) * 360;

/** Earth orbits and stations for the two battles that are not on any land map. */
const orbits: Record<string, Point> = {
    'dyson-anchor': [80, 219], earth: [208, 354], luna: [322, 271], mars: [562, 264], 'asteroid-hub': [691, 337], 'jupiter-station': [824, 370],
};
const naktong = [[128.35, 35.05], [128.38, 35.4], [128.44, 35.7], [128.4, 36], [128.5, 36.25], [128.95, 36.3], [129.45, 36.2]];

export function plateFor(battle: string): Plate {
    if (battle === 'coup') return { towns: orbits, focus: [208, 354], player: [130, 430], enemy: [300, 440] };
    if (battle === 'mars') return { towns: orbits, focus: [562, 264], player: [440, 230], enemy: [640, 180] };
    const entry = (plates.battles as Record<string, Entry>)[battle];
    const { centre, span } = (plates.pictures as Record<string, { centre: number[]; span: number }>)[entry.picture];
    const unit = 1000 / span;
    const project = ([lon, lat]: number[]): Point => [500 + (lon - centre[0]) * unit, 300 - (mercator(lat) - mercator(centre[1])) * unit];
    const cities = plates.towns as Record<string, number[]>;
    return {
        picture: entry.picture, focus: project(entry.at), player: project(entry.player), enemy: project(entry.enemy),
        towns: Object.fromEntries(entry.towns.map(town => [town, project(cities[town])])),
        trace: battle === 'pusan' ? naktong.map(project) : undefined,
    };
}
