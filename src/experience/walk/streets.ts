import { useMemo } from 'react';
import { create } from 'zustand';
import { useCurrentBeat } from '../store';
import type { Beat, CharacterDef, EnvironmentId, FieldPoint, WalkZone } from '../types';

interface Street {
    zone: WalkZone;
    guide: CharacterDef;
    /** Size of the player's figure, to match the people already in the scene. */
    scale?: number;
    stops: Record<string, FieldPoint>;
    /** The player's figure, where it is not the one named after this place. */
    model?: string;
}

type Block = [number, number, number];

// Anonymous witnesses carry the player through the scene. The stop is a
// vantage on the street, often quite separate from the building itself.
function street(outfit: CharacterDef['outfit'], robe: string, accent: string,
    start: FieldPoint, bounds: WalkZone['bounds'], stops: Street['stops'], blocks?: WalkZone['blocks'], floor = .16, scale?: number): Street {
    return {
        guide: { id: 'witness', name: '', role: '', face: '', outfit, robe, accent, hair: '#382820' },
        zone: { player: 'witness', facing: Math.PI, start: [start[0], floor, start[1]], bounds, blocks },
        stops,
        scale,
    };
}

/** The statue, the fires, the hut and the coach on Senate Square, then the hollow square and the loyal battalions. */
const SENATE: Block[] = [[-16, -8, 4.4], [-20.5, -8, 4.4], [-7.5, -8, 1], [6.7, -8, 1], [-7.5, 9, 1], [6.7, 9, 1], [1, 18, 1.7], [-19, 18.4, 5], [14.5, 12.4, 3],
    [-17.4, 4.6, 8.6], [-12, 10, 2.4], [-12, -.8, 2.4], ...[-14, -10, -6].flatMap((z): Block[] => [[15, z, 2.6], [20.6, z, 2.6]]), ...[9, 13, 17].map((z): Block => [21.6, z, 3.4])];

/** The bulwark round the flag bridge: a square deck with a wing on each side, drawn as posts too close to pass between. */
const BULWARK: Block[] = [-1, 1].flatMap((side): Block[] => [
    ...Array.from({ length: 9 }, (_, i): Block => [-30 + side * 15.7, 251 + i * 1.6, 4]),
    ...[13.4, 15.2, 17].map((x): Block => [-30 + side * x, 248.8, 1.7]), ...[13.4, 15.2, 17].map((x): Block => [-30 + side * x, 236.4, 2.1]), [-30 + side * 11.6, 235.2, 1.9],
]);

export const streets: Partial<Record<EnvironmentId, Street>> = {
    'samarkand-day': street('scholar', '#1d6974', '#e7ac4e', [9, 14], [-19, 19, -20, 41], {
        registan: [0, -17], mosque: [17, -16], mausoleum: [-11, 25], council: [0, 40],
    }, [[0, 2, 5], [-18.6, 16.4, 2.7], [18.4, 9.6, 2.7], [-20, 9, 3.4], [-17, 26, 3], [-11.4, 30.8, 2], [-11, 36, 3.4]]),
    'bibi-khanym-1404': { ...street('scholar', '#1d6974', '#e7ac4e', [2, 21], [-30, 30, -24, 22], {}, [], 2.7, .984), model: 'witness' },
    'observatory-1405': { ...street('scholar', '#1d6974', '#e7ac4e', [4.6, 25], [-34, 34, -30, 30], {
        'hl-boy': [4.2, 14.6], 'hl-master': [-1.6, 19.4], 'hl-cut': [2.8, 10.2], 'hl-sumalak': [-14.6, 11.4], 'hl-city': [-5, 2], 'hl-treasurer': [12.4, 17.6],
    }, [...[9, 5.4, 1.8, -1.8, -5.4, -9, -12.6, -16.2, -19.8, -23.4, -27, -30.6, -34.2].map((z): Block => [0, z, 2.3]), [2.7, 11.9, .7], [-2.9, 16.9, .7], [0, 14.8, .9], [14.8, 15.5, .7], [-18.7, 9.4, 2.2], [-16.2, 8.4, .8], [-21.2, 8.8, .8], [19.8, 9, 3.4], [8.6, 20.2, 1.2]], .04, .984), model: 'witness' },
    'trebizond-1405': { ...street('scholar', '#1d6974', '#e7ac4e', [2.4, 20], [-46, 40, -1.6, 24], {
        'hb-captain': [-6.6, 3.8], 'hb-wright': [20, 12], 'hb-nuts': [-8.8, 11.6], 'hb-silk': [-31, 11.6], 'hb-walls': [-26, .4], 'hb-book': [-.8, 4.6],
    }, [[-2.2, 2.2, 1.5], [-5, .6, .7], [-11, 9, .7], [-13.4, 10.4, 3.4], [-4, 9.8, 1.2], [27.7, 8, 5], [22.8, 9.8, .8], [8.1, 1.4, 1.2], [6, .9, .7], [15, 16, 3.6], [-35, 10, 2.6], [-24, 5.6, 1.2], [-20.5, 17, 5]], .16, .984), model: 'witness' },
    'samarkand-roof-1404': { ...street('scholar', '#1d6974', '#e7ac4e', [4, 5], [-12, 12, -9.6, 9.6], {}, [], 10, .984), model: 'witness' },
    'winter-march': { ...street('scholar', '#1d6974', '#e7ac4e', [-2, 26], [-16, 16, -46, 28], {}, [], .09, .984), model: 'witness' },
    'tauride-1918': { ...street('suit', '#5f6b52', '#c9a86a', [0, 24], [-20, 20, -14, 26], {}, [], .1, .95), model: 'witness-petrograd-1917' },
    'senate-1825': { ...street('frock-coat', '#406a5b', '#c9a86a', [3, 25], [-24, 27, -20, 34], {
        monument: [-11.5, -13.5], regiments: [0, 1], documents: [1, 19], room: [-18.7, 20],
    }, SENATE, .23, .95), model: 'courier-1825' },
    'senate-1825-dusk': { ...street('frock-coat', '#406a5b', '#c9a86a', [3, 25], [-24, 27, -20, 34], {
        space: [-8.2, -5.4], roofs: [23, 22.5], guns: [6.6, -4.4], drummer: [-5.8, 12.4], officers: [-7, 16.4],
    }, [...SENATE, [9.6, -2.6, 2], [9.4, 1.6, 2], [9.6, 5.8, 2], [-9.9, 15.4, 1.5], [14.6, 21.8, 2.6]], .23, .95), model: 'courier-1825' },
    'vasilkov-1825': { ...street('frock-coat', '#406a5b', '#c9a86a', [4, 30], [-24, 26, -20, 34], {}, [...[-14.6, -11.4, -8.2, -5, -1.8, 1.4].flatMap((z): Block[] => [[-18.6, z, 2.6], [19, z, 2.6]]), [-13.6, 4.6, 1.9], [-10.6, 4.6, 1.9], [-7.8, 4.6, 1.6], [1, -11.4, 1.6], [-4, -15, 3], [-16.4, 11.4, 2], [-16.4, 21.9, 2], [6, 23.2, 1.9], [6, 27.6, 3.2], [25.4, 16, 1.9], [-9.6, 15.4, 1]], .1, .95), model: 'courier-1825' },
    'irkutsk-1827': { ...street('frock-coat', '#406a5b', '#c9a86a', [0, 9.6], [-11.6, 11, -5.8, 10.6], {}, [[2.6, -3, 1.7], [.6, -3, 1.2], [4.6, -3, 1.2], [-4.9, -1.1, 1.3], [-6.6, -1.1, 1.2], [-3.2, -1.1, 1.2], [-10.8, .2, 1.4], [-11.2, 6.2, 1.5], [12, 4, 1.7], [9.8, 7, 1], [7, 7.6, .7], [10.4, -5.2, .7]], .2, 1.64), model: 'courier-1825' },
    // the three below are laid out in metres and stand in a scene 1.75 times as large
    'petrograd-1917': street('suit', '#5f6b52', '#c9a86a', [1, 24], [-15.5, 28, -56, 28], {
        'lenin-bread': [-12, 9], 'lenin-rail': [20.5, -4], 'lenin-press': [-13, -23], 'lenin-council': [0, -55],
    }, [[25, -8.5, 3], [32, -14, 3.4], [32, -20, 3.4], [32, -26, 3.4], [32, -32, 3.4], [32, -38, 3.4]], .24, .95),
    'union-square-1991': street('suit', '#4f6b7c', '#c9a86a', [0, -1], [-24, 24, -15, 24], {
        mandates: [-13.5, -9], queues: [11, 13], radio: [9.5, -10], 'square-continue': [0, -14.5],
    }, [[14.4, 6.6, 5], [-8.2, 20, 5], [8.1, -14.3, 2.2]], .09, .95),
    'barricade-1991': { ...street('suit', '#4f6b7c', '#c9a86a', [2, 8], [-30, 30, -14.6, 40], {
        'aug-bus': [-24, -12.5], 'aug-leaflets': [20.5, 10.5], 'aug-crew': [-4, 14.5], 'aug-radio': [17.5, 6], 'aug-line': [6.6, -12.4],
    }, [[-3.5, 21, 4.2], [-26.2, 15.8, 1.6], [21, 21, 1.6], [3.5, 36.8, 1.6], [-15.8, 7, 2.2], [23.4, 11.2, 1.8], [20, 8, 1]], .03, .95), model: 'witness-union-square-1991' },
    'narva-1991': { ...street('suit', '#4f6b7c', '#c9a86a', [0, 13], [-15, 15.4, -8.8, 27], {
        'nb-drivers': [11.4, 14.6], 'nb-officer': [.4, -4.2], 'nb-mother': [-6.6, .2], 'nb-river': [-13.4, 3.4], 'nb-pole': [-2.6, -7.8],
    }, [[-3.85, 4.2, 2.3], [-3.85, 8, 2.3], [-3.85, 11.4, 2.3], [5.07, .6, 2.3], [5.07, 4, 2.3], [5.07, 7.4, 2.3], [5.07, 19.4, 2.3], [5.07, 23, 2.3], [5.07, 26.4, 2.3], [14.35, 13, 1.5], [15.2, -7, 2.6], [15.2, -2, 2.6], [15.2, 2, 2.6], [-15.2, 9, 1.9], [-9.45, -2.8, .7], [-7.9, -.9, .8], [2.62, -6.3, .7], [9.8, -7.4, .7]], .05, .95), model: 'witness-union-square-1991' },
    'viskuli-hall-1991': { ...street('suit', '#4f6b7c', '#c9a86a', [3.6, 7.6], [-13.4, 13.6, -8.6, 9.6], {
        'vh-typist': [7, -4], 'vh-fax': [.8, -4.4], 'vh-draft': [-.4, 2.8], 'vh-borders': [10.8, .4], 'vh-forester': [-9.2, -2.4], 'vh-door': [4.4, -5.2],
    }, [[9.1, -5.7, 1.6], [.7, -8.9, 1.8], [-3.3, .7, 1.4], [-5, 1.6, .8], [-2.8, 3, .8], [-1.3, -.3, .8], [-10.7, 1.2, .9], [-10.8, -5.4, .9], [-14, -2, 1.6], [-3.7, -1.5, .7], [-11.55, -3.7, .7], [4.55, -7.9, .7], [13.3, -1, 1.5], [-13.4, 8, .7]], .03, .95), model: 'witness-union-square-1991' },
    'union-hall-1991': { ...street('suit', '#4f6b7c', '#c9a86a', [1, 6], [-18, 18, -12, 15], {
        freight: [-10, 2.6], households: [11.5, -10.5], rights: [0, 2.4], 'winter-continue': [3, -11],
    }, [...[-10, -6, -2, 2, 6, 10].map((x): Block => [x, -3.3, 3.2]), ...[-15, -11.2, -7.4].map((x): Block => [x, 11.8, 2.4])], .05, .95), model: 'witness-union-square-1991' },
    philadelphia: street('statesman', '#344f6d', '#dbb574', [0, 25], [-38, 48, -9, 33], {
        bell: [5, 21], 'print-shop': [-35, 30], steeple: [46, 30], hall: [0, -9],
    }, [[-11, 7, 4], [11.4, 8.5, 4], [13, 18.4, 4]]),
    'delaware-1776': { ...street('statesman', '#344f6d', '#dbb574', [1, 22], [-14, 14.6, -7.4, 27], {
        password: [1.6, .4], glover: [4.6, -3.2], guns: [9.6, 3.6], feet: [6.4, 17.6], boat: [2.4, -5.4],
    }, [[-13.3, 7.4, 2], [9.5, 15, 1.8], [-6, 1, 1.7], [-8.8, .4, 1.7], [7.6, 2.1, 1.7], [9.6, 2.4, 1.7], [12.1, 1, 2], [14, 16.4, 2], [-2.4, 13.6, 2], [-1.05, -2.8, 1.1], [-7.4, -6.9, 1.8]], .05, .95), model: 'witness-philadelphia' },
    'sleeping-car-1861': { ...street('frock-coat', '#493e37', '#c1a577', [0, 1.4], [-.45, .45, -6.4, 1.5], { berth: [-.2, 1.3], widow: [.2, -4.9], lamon: [-.2, -6.3], ahead: [0, -5.6] }, [], .02, .95), model: 'witness-springfield' },
    'paris-1789': street('statesman', '#714033', '#c4ae80', [0, 17], [-11, 11, -32, 22], {
        bakery: [-10, 5], cockade: [10, 5], barricade: [0, -13], bastille: [4, -31],
    }, [[-3.2, -8, 1.2], [8.7 * 1.35, 9.4 * 1.35, 2.2], [-8.4, -17, 4.6], [8.4, -17, 4.6]], .16, .96),
    springfield: street('frock-coat', '#493e37', '#c1a577', [0, 18], [-16, 15, -54, 51], {
        home: [-16, -5], telegraph: [13, -9], capitol: [0, -54], train: [15, 51], decide: [8, 2],
    }),
    'sarajevo-1914': street('homburg', '#544a3b', '#d2bc9e', [-22.5, -24.4], [-31, 5, -29, -2], {
        bridge: [-24.6, -28.2], deli: [-22.3, -18.4], car: [-11.4, -16.4], flags: [4, -19], reformer: [-16, -18],
    }, [[-14, -17, 2], ...[-34, -26.6, -1.6, 6].map((x): Block => [x, -3.4, 6.9]), [-21.8, -6.8, 2.5], [-6.2, -6.8, 2.5]], .16, .753),
    'london-1940': street('homburg', '#364459', '#9c896a', [16, 22], [-20, 51, -14, 26], {
        commons: [-3, -14], 'big-ben': [40, 8], balloons: [32, -6], czechs: [-12, -8], churchill: [4, -4],
    }),
    'seoul-1945': street('suit', '#57534b', '#d7c391', [3, 26], [-12, 12, -48, 34], {
        'gov-general': [0, -48], gate: [11, -20], parallel: [-11, 14], taegukgi: [11, 4], rhee: [0, -6],
    }, [[-11.5, 6.8, 2.5], [-11, 9, 2.5], [-10.5, 11.2, 2.5]]),
    'berlin-1948': street('fatigues', '#52583c', '#ccae79', [0, 17], [-34, 30, -37, 22], {
        skymaster: [-15, -16], candy: [25, 9], rubble: [-32, 16], 'map-room': [0, -37],
    }, [[-6, -10, 4], [-12, 6, 3], [-5, -2, 4]], .16, .96),
    'berlin-1914': street('homburg', '#4a5568', '#d2bc9e', [0, -4], [-20, 20, -60, 98], {
        palace: [18, -50], linden: [12, 5], gate: [0, 97], telegraph: [-11, -47], decide: [1, -55],
        reservists: [9.4, 6.6], timetable: [-10, -22], moltke: [8.6, -43.6], 'kaiser-night': [1, -56],
    }, [[1, -57, 3], [-6.4, -55, 3.4], [8.6, -34, 2.6], [-8.4, 6, 2.6], [8.4, 44, 2.6], [-8.4, -26, 2.4], [-8.4, -20.6, 2], [8.5, 12, 2.4], [8.5, 6.6, 2],
        ...[-35, -22, -9, 4, 18, 31, 43, 57, 71, 83].map((z): Block => [-17, z, 1.5]), ...[-32, -19, -5, 7, 21, 33, 47, 61, 73, 87].map((z): Block => [17, z, 1.5])], 0.16, 0.98),
    // both gardens bring their own zone in the script; here is only who walks there
    'konopiste-1914': { ...street('homburg', '#4a5568', '#d2bc9e', [0, 45], [-52, 37, -37, 52], {}, undefined, .06), model: 'witness-berlin-1914' },
    'konopiste-1916': { ...street('homburg', '#4a5568', '#d2bc9e', [0, 45], [-52, 39, -37, 52], {}, undefined, .06), model: 'witness-berlin-1914' },
    'harwich-1940': { ...street('suit', '#364459', '#9c896a', [0, 49], [-35, 53, -13.6, 57], {}, undefined, 8.56), model: 'witness-london-1940' },
    'sudeten-1938': street('fatigues', '#6f7b52', '#d9c9a0', [3, 68.6], [-34, 34, 52, 69.4], {
        prisoner: [8.2, 62.2], fort: [-3, 68.4], telephone: [15, 58.8], major: [.6, 58.6],
    }, [[-8, 60, 3.4], [32, 57, 3.6], [-24, 65.8, 3.4], [-31, 65.6, 3.4], [-17, 66.4, 3.4], [-12, 66.6, 2.6], [20, 65.4, 3.6], [27, 64.6, 3.6], [13.6, 66.2, 2.6], [-14.6, 60.6, 1.6], [16.4, 60.6, 1.3]], .08, 1.164),
    'marne-1914': street('fatigues', '#727968', '#8f2f2a', [9, 38], [-60, 58, -32, 64], {
        eiffel: [10, -20], taxis: [-19, -18], village: [31, -33], wheat: [-28, 16], decide: [0, 60],
    }, [[-19, -18.5, 3], [-26, -14, 3], [-33.5, -8.5, 3], [-41, -4.6, 3], [-49, -2, 3], [-55.5, -.4, 3], [0, 60, 2.6], [-11.4, 48, 3.8], [-10.4, 53, 2], [11.6, 58.2, 2.4], [15.4, 62.6, 2.4], [-15.4, 57.8, 2.2]], 0.1, 0.9),
    'western-front': street('fatigues', '#686f60', '#8d8468', [3, 73], [-44, 44, 57.6, 75], {
        trench: [-12, 56], wire: [16, 56], tank: [-32, 56], sky: [34, 62], decide: [0, 60],
    }, [[0, 60, 2.6], [-7, 62.5, 3], [17, 69.5, 3.4]], 0.12, 0.92),
    'midway-1942': street('fatigues', '#7a5236', '#c9b98f', [3, 41], [-14, 14, -62, 58], {
        codebreakers: [9, 17], dauntless: [-6, -53], yorktown: [-11, 13], 'kido-butai': [13, 22],
    }, [[-6, -53, 5], [5, -42, 5], [-6, -29, 5], [4, -18, 5], [-7.4, 24, 5], [12.5, 0, 3.6], [12.5, 5, 3.6], [12.5, 10, 3.6], [12.5, 15, 3.6]], 8.68, 0.82),
    'southwick-1944': street('fatigues', '#4c5f7d', '#c8a24a', [0, 21], [-20, 20, -17, 25], {
        'map-room': [-15, -17], fleet: [7, -14], tides: [15, -17], note: [-10, -11], ike: [1, -12],
    }, [[-9.5, .6, 1.8], [-13, .6, 2], [-17, .6, 2], [9.5, .6, 1.8], [13, .6, 2], [17, .6, 2], [-14, -6, 2.6], [15.5, -8, 2.6]], 0.12, 1.35),
    'white-house-1962': street('suit', '#3b4048', '#8a7f6a', [3, 14.5], [-21, 20, -13.5, 16], {
        photos: [-15, -12], 'range-map': [15, -12], chiefs: [-9, 7], president: [0, -9],
    }, [[-9.5, 0, 8], [-3.2, 0, 8], [3.2, 0, 8], [9.5, 0, 8], [0, -9, 2]], 0.2, 2.49),
    'reykjavik-1986': street('suit', '#a5483a', '#d9cfbf', [-4, 22], [-31, 34, -20, 28], {
        house: [-9, -10], press: [25, 9], sdi: [-27, 12], leaders: [.5, -11],
    }, [[-24, 22, 4.6], [-29, 7, 3.6], [21, 4, 4.4], [27, 4, 4.4], [33, 4, 4.4], [-3, -12, 1.8], [4, -12, 1.8]], 0.1, 1.4),
    // the flag bridge of the command ship, twenty metres long and wide, thirty units above the sea
    'incheon-1950': { ...street('fatigues', '#5c6248', '#c9b98f', [-30, 253.4], [-47, -13, 236, 262.4], {
        wolmido: [-46.3, 240.9], 'sea-wall': [-13.7, 240.9], tides: [-22.3, 238.9], fleet: [-19.4, 259.4], macarthur: [-34.5, 239.7],
    }, [[-34.5, 239.7, 1.7], [-22.3, 238.9, 1.7], [-46.3, 240.9, .9], [-13.7, 240.9, .9], ...BULWARK], 30.08, .957), model: 'witness-midway-1942' },
    gettysburg: street('civil-war-general', '#2c3d5c', '#d9b45a', [26, 72], [-64, 72, 54.5, 82], {
        'round-top': [68, 60], copse: [4, 58], seminary: [36, 53], usct: [-51, 67.5], london: [-48, 66], ridge: [-14, 54],
    }, [[12, 60, 7], [-23, 61.5, 4.4], [-15, 61.5, 4.4], [-62, 71, 7], [-60, 60, 2.6], [-40, 60, 2.6], [30, 60, 2.6], [50, 60, 2.6], [70, 60, 2.6]], 0.05, 1.1),
};

/** Sets laid out at three units to the metre. */
export const SMALL = new Set<EnvironmentId>(['lagos-gate-2100', 'lift-2111', 'ai-border', 'ai-cellar', 'covid-lane', 'covid-flat']);

/** How much smaller than usual the player's figure, and so the camera's distance, is in a scene. */
export const closeness = (place: EnvironmentId) => Math.min(1, (streets[place]?.scale ?? 1.55) / 1.55) ** .8;

/** Scale of the player's figure in a scene, and with it how long a metre is there. */
export const figureScale = (id: string, place: EnvironmentId) => (id === 'witness' || id === 'local-' + place) && streets[place]?.scale
    || (place === 'mars-2150' ? 1.46 : place === 'samarkand-day' ? .74 : place === 'earth-2100' || SMALL.has(place) ? 1.66 : id === 'james' ? 1.246 : id === 'witness' ? 1.55 : 2.49);
export const metreOf = (id: string, place: EnvironmentId) => figureScale(id, place) * 1.83;

export const useStreetView = create<{ overhead: boolean }>(() => ({ overhead: false }));

/** Narrow places: how near to a stop the player comes before it opens. */
const REACH: Partial<Record<EnvironmentId, number>> = { 'incheon-1950': 1.9, 'sleeping-car-1861': 1 };

/** The original authored orbit and close-ups are always a toggle away. */
export function useStreetBeat(): Beat | null {
    const beat = useCurrentBeat();
    const overhead = useStreetView(s => s.overhead);
    return useMemo(() => {
        if (beat?.kind !== 'explore' || overhead || beat.walk) return beat;
        const route = streets[beat.environment];
        if (!route) return beat;
        return {
            ...beat,
            walk: beat.environment === 'sarajevo-1914' ? { ...route.zone, facing: 0 } : REACH[beat.environment] ? { ...route.zone, reach: REACH[beat.environment] } : route.zone,
            hotspots: beat.hotspots.map(spot => {
                const stop = route.stops[spot.id];
                return stop ? { ...spot, look: spot.look ?? spot.position, person: spot.person ?? false, position: [stop[0], route.zone.start[1] > 2 ? route.zone.start[1] + .4 : 1, stop[1]] } : spot;
            }),
        };
    }, [beat, overhead]);
}
