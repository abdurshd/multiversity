import type { EnvironmentId } from '../types';

export type CityStyle = 'mud' | 'brick' | 'stone' | 'timber' | 'hanok' | 'modern' | 'tower';

interface Site {
    /** File name in /public/geo: real heights, colours and building outlines around the spot. */
    place: string;
    /** Turns the real map so that its best side lies behind the scene. */
    turn?: number;
    /** How much the hills are raised. 0 keeps the land flat, for scenes with their own sea. */
    lift?: number;
    /** Outskirts built from the real street plan. */
    city?: CityStyle;
    /** Radius kept clear for the scene itself. */
    clear?: number;
    /** Colour taken from the satellite picture, 0 to 1. */
    tint?: number;
    /** Trees on the land around the scene, for every hundred that would fit. */
    woods?: number;
}

const SITES: Partial<Record<EnvironmentId, Site>> = {
    'samarkand-day': { place: 'samarkand', lift: 2.2, city: 'mud', clear: 150, woods: 12 },
    'samarkand-dusk': { place: 'samarkand', lift: 2.2, city: 'mud', clear: 150, woods: 12 },
    'bibi-khanym-1404': { place: 'samarkand', lift: 2.2, city: 'mud', clear: 170, woods: 12 },
    'samarkand-roof-1404': { place: 'samarkand', lift: 2.2, city: 'mud', clear: 170, woods: 12 },
    'winter-march': { place: 'otrar', lift: 2.5, woods: 4 },
    'great-wall': { place: 'jiayuguan', lift: 1.7, woods: 3 },
    anatolia: { place: 'ankara', lift: 1.5, woods: 8 },
    philadelphia: { place: 'philadelphia', lift: 1.4, city: 'brick', clear: 135, woods: 30 },
    'philadelphia-winter': { place: 'philadelphia', lift: 1.4, city: 'brick', clear: 135, woods: 22 },
    'valley-forge': { place: 'valley-forge', lift: 1.6, woods: 40 },
    yorktown: { place: 'yorktown', lift: 1.2, woods: 36 },
    versailles: { place: 'versailles', lift: 1.3, clear: 190, woods: 60 },
    london: { place: 'westminster', lift: 1.2, city: 'brick', clear: 170, woods: 18 },
    'paris-1789': { place: 'bastille', lift: 1.4, city: 'stone', clear: 140, woods: 6 },
    'paris-terror': { place: 'paris', lift: 1.4, city: 'stone', clear: 150, woods: 14 },
    'sainte-menehould': { place: 'varennes', lift: 1.4, city: 'timber', clear: 130, woods: 30 },
    'night-train-1861': { place: 'washington', lift: 1, city: 'brick', clear: 190, woods: 10 },
    varennes: { place: 'varennes', lift: 1.6, city: 'timber', clear: 120, woods: 45 },
    valmy: { place: 'valmy', lift: 1.8, woods: 16 },
    marengo: { place: 'marengo', lift: 1.7, city: 'timber', clear: 230, woods: 18 },
    'senate-1825': { place: 'senate-square', lift: 1, city: 'stone', clear: 170, woods: 4 },
    'senate-1825-dusk': { place: 'senate-square', lift: 1, city: 'stone', clear: 170, woods: 4 },
    springfield: { place: 'springfield', lift: 1.6, city: 'timber', clear: 130, woods: 28 },
    'washington-1861': { place: 'washington', lift: 1.4, city: 'brick', clear: 170, woods: 32 },
    'washington-1917': { place: 'washington', lift: 1.4, city: 'stone', clear: 170, woods: 32 },
    'charleston-harbor': { place: 'fort-sumter', lift: 0 },
    antietam: { place: 'antietam', lift: 1.5, woods: 42 },
    gettysburg: { place: 'gettysburg', lift: 1.7, woods: 34 },
    'fords-theatre': { place: 'fords-theatre', lift: 1, city: 'brick', clear: 120, woods: 5 },
    'sarajevo-1914': { place: 'sarajevo', lift: 1.15, city: 'stone', clear: 130, woods: 30 },
    'berlin-1914': { place: 'berlin-palace', lift: 1, city: 'stone', clear: 170, woods: 14 },
    'paris-1914': { place: 'paris', lift: 1.4, city: 'stone', clear: 165, woods: 12 },
    'konopiste-1914': { place: 'antietam', lift: 1.1, clear: 120, woods: 60 },
    'konopiste-1916': { place: 'antietam', lift: 1.1, clear: 120, woods: 60 },
    'marne-1914': { place: 'marne', lift: 1.8, woods: 22 },
    'western-front': { place: 'st-quentin', lift: 1.7, woods: 4, tint: .3 },
    compiegne: { place: 'compiegne', lift: 1.6, woods: 90 },
    'petrograd-1917': { place: 'petrograd', lift: 1, city: 'stone', clear: 170, woods: 4 },
    'munich-1923': { place: 'munich', lift: 1, city: 'stone', clear: 150, woods: 12 },
    'berlin-1933': { place: 'reichstag', lift: 1, city: 'stone', clear: 180, woods: 26 },
    'berlin-fire-1933': { place: 'reichstag', lift: 1, city: 'stone', clear: 180, woods: 26 },
    'berlin-1944': { place: 'berlin-palace', lift: 1, city: 'stone', clear: 170, woods: 8 },
    'wolfsschanze-1944': { place: 'wolfsschanze', lift: 1.4, woods: 90 },
    'london-1940': { place: 'westminster', lift: 1.2, city: 'brick', clear: 175, woods: 20 },
    'sudeten-1938': { place: 'sudeten', lift: 1.25, woods: 55 },
    'harwich-1940': { place: 'midway', lift: 0 },
    'scapa-1941': { place: 'midway', lift: 0 },
    'midway-1942': { place: 'midway', lift: 0 },
    'channel-1944': { place: 'midway', lift: 0 },
    'el-alamein': { place: 'el-alamein', lift: 2.4, tint: .4 },
    'southwick-1944': { place: 'southwick', lift: 1.5, clear: 130, woods: 40 },
    'normandy-1944': { place: 'omaha', lift: 0 },
    'seoul-1945': { place: 'seoul', lift: 1.1, city: 'hanok', clear: 130, woods: 28 },
    'busan-1950': { place: 'naktong', lift: 1.15, woods: 24 },
    'incheon-1950': { place: 'incheon', lift: 0 },
    'chosin-1950': { place: 'chosin', lift: 1.1, woods: 34 },
    'seoul-1983': { place: 'seoul', lift: 0, city: 'modern', clear: 175, woods: 14 },
    'kaesong-1950': { place: 'panmunjom', lift: 1.5, clear: 150, woods: 24 },
    'hungnam-1950': { place: 'incheon', lift: 0 },
    'yeongdo-1951': { place: 'incheon', lift: 0 },
    'bornholmer-1989': { place: 'tempelhof', lift: 0, city: 'stone', clear: 330, woods: 6 },
    'elbe-1961': { place: 'marne', lift: .5, clear: 480, woods: 40 },
    'panmunjom-1953': { place: 'panmunjom', lift: 1.4, woods: 30 },
    'berlin-1948': { place: 'tempelhof', lift: 1, city: 'stone', clear: 190, woods: 10 },
    'berlin-1962': { place: 'tempelhof', lift: .4, city: 'stone', clear: 150, woods: 6 },
    'caribbean-1962': { place: 'havana', lift: 0 },
    'cuba-1962': { place: 'cuba', lift: 1.3, woods: 40 },
    'reykjavik-1986': { place: 'reykjavik', lift: 0 },
    'union-square-1991': { place: 'moscow', lift: 1.2, city: 'modern', clear: 170, woods: 14 },
    'barricade-1991': { place: 'moscow', lift: 0, city: 'modern', clear: 400, woods: 0 },
    'covid-city': { place: 'bergamo', lift: 1, city: 'modern', clear: 150, woods: 16 },
    'ai-campus': { place: 'washington', lift: 1.2, city: 'tower', clear: 190, woods: 16 },
    'ai-city': { place: 'washington', lift: 1.2, city: 'tower', clear: 170, woods: 18 },
    'earth-2100': { place: 'lagos', lift: 1.2, city: 'tower', clear: 180, woods: 26 },
};

/** The checkpoint on the motorway to Berlin stands in open country, not in the city. */
const MOTORWAY: Site = { place: 'marne', lift: 1.3, woods: 60 };

export const siteOf = (environment: EnvironmentId, beat?: string): Site | undefined =>
    environment === 'berlin-1948' && beat?.startsWith('convoy-') ? MOTORWAY : SITES[environment];
