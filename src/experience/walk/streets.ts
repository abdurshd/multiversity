import { useMemo } from 'react';
import { create } from 'zustand';
import { useCurrentBeat } from '../store';
import type { Beat, CharacterDef, EnvironmentId, FieldPoint, WalkZone } from '../types';

interface Street {
    zone: WalkZone;
    guide: CharacterDef;
    stops: Record<string, FieldPoint>;
}

// Anonymous witnesses carry the player through the scene. The stop is a
// vantage on the street, often quite separate from the building itself.
function street(outfit: CharacterDef['outfit'], robe: string, accent: string,
    start: FieldPoint, bounds: WalkZone['bounds'], stops: Street['stops'], blocks?: WalkZone['blocks']): Street {
    return {
        guide: { id: 'witness', name: '', role: '', face: '', outfit, robe, accent, hair: '#382820' },
        zone: { player: 'witness', facing: Math.PI, start: [start[0], .16, start[1]], bounds, blocks },
        stops,
    };
}

export const streets: Partial<Record<EnvironmentId, Street>> = {
    'samarkand-day': street('scholar', '#1d6974', '#e7ac4e', [9, 14], [-19, 19, -20, 41], {
        registan: [0, -17], mosque: [17, -16], mausoleum: [-17, 26], council: [0, 40],
    }, [[0, 0, 6], [-12, 29, 4]]),
    philadelphia: street('statesman', '#344f6d', '#dbb574', [0, 25], [-38, 48, -9, 33], {
        bell: [-3, 5], 'print-shop': [-35, 30], steeple: [46, 30], hall: [0, -9],
    }, [[-12, 6, 3.8], [-9, 6, 3.8], [-6, 6, 3.8], [6, 15, 3.8], [9, 15, 3.8], [12, 15, 3.8]]),
    'paris-1789': street('statesman', '#714033', '#c4ae80', [0, 17], [-11, 11, -32, 22], {
        bakery: [-10, 5], cockade: [10, 5], barricade: [0, -13], bastille: [4, -31],
    }, [[-3.2, -8, 2]]),
    springfield: street('frock-coat', '#493e37', '#c1a577', [0, 18], [-16, 15, -54, 51], {
        home: [-16, -5], telegraph: [13, -9], capitol: [0, -54], train: [15, 51], decide: [8, 2],
    }),
    'sarajevo-1914': street('homburg', '#544a3b', '#d2bc9e', [-14, -27], [-31, 5, -29, -2], {
        bridge: [-14, -29], deli: [-29, -19], car: [-8, -16], flags: [4, -19], reformer: [-16, -18],
    }, [[-10, -16, 3]]),
    'london-1940': street('homburg', '#364459', '#9c896a', [16, 22], [-20, 51, -14, 26], {
        commons: [-3, -14], 'big-ben': [49, -13], balloons: [32, -6], czechs: [-12, -8], churchill: [4, -4],
    }),
    'seoul-1945': street('suit', '#57534b', '#d7c391', [3, 26], [-12, 12, -48, 34], {
        'gov-general': [0, -48], gate: [11, -20], parallel: [-11, 14], taegukgi: [11, 4], rhee: [0, -6],
    }, [[-11.5, 6.8, 2.5], [-11, 9, 2.5], [-10.5, 11.2, 2.5]]),
    'berlin-1948': street('fatigues', '#52583c', '#ccae79', [0, 17], [-34, 30, -37, 22], {
        skymaster: [-15, -16], candy: [25, 9], rubble: [-32, 16], 'map-room': [0, -37],
    }, [[-6, -10, 4], [-12, 6, 3], [-5, -2, 4]]),
};

export const useStreetView = create<{ overhead: boolean }>(() => ({ overhead: false }));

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
            walk: beat.environment === 'sarajevo-1914' ? { ...route.zone, facing: 0 } : route.zone,
            hotspots: beat.hotspots.map(spot => {
                const stop = route.stops[spot.id];
                return stop ? { ...spot, position: [stop[0], 1, stop[1]] } : spot;
            }),
        };
    }, [beat, overhead]);
}
