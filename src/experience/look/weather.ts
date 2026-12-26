/* The weather of every place, in one table. Where the day is known, it is the weather of that day: Sarajevo lay in the sun on
   28 June 1914, the Senate square froze in the wind, it rained on Moscow in the night of 20 August 1991, on Southwick House when
   Stagg brought his forecast and on the reporters in front of Höfði. Elsewhere it is what the season brings there. */
import { create } from 'zustand';
import type { EnvironmentId } from '../types';

export interface Weather {
    /** What comes down, and how much of it, 0 to 1. `motes` are dust and pollen in the sun, `ash` is ash. */
    fall?: 'rain' | 'snow' | 'motes' | 'ash'; much?: number;
    /** How wet everything is, and the share of level ground that stands under water, 0 to 1. */
    wet?: number; pools?: number;
    /** Fresh snow on ledges, hats and shoulders, 0 to 1. */
    lies?: number;
    /** Where the wind blows to, in degrees from +x towards +z, how strong it is (1 is a fresh wind) and how much of it comes in gusts. */
    way?: number; wind?: number; gusty?: number;
    /** Fog that drifts past in banks, 0 to 1. */
    bank?: number;
}

/** Weather that a set asks for at one moment of its story (see `Told`). */
export const useToldWeather = create<{ told: Weather | null }>(() => ({ told: null }));

const CALM: Weather = { way: 20, wind: .42, gusty: .6 };

const PLACES: Partial<Record<EnvironmentId, Weather>> = {
    // ── Timur: dry heat with dust, and the winter of 1405, the hardest in memory
    'samarkand-day': { fall: 'motes', much: .7, way: 24, wind: .5, gusty: .8 },
    'samarkand-dusk': { fall: 'motes', much: .4, way: 24, wind: .3 },
    'bibi-khanym-1404': { fall: 'motes', much: 1, way: 14, wind: .55, gusty: .8 },
    'samarkand-roof-1404': { way: 30, wind: .28 },
    'winter-march': { fall: 'snow', much: .9, lies: .75, way: 12, wind: 1.25, gusty: .7 },
    'observatory-1405': { fall: 'motes', much: .5, way: 18, wind: .5, gusty: .7 },
    'trebizond-1405': { way: 160, wind: .85, gusty: .6 },
    'great-wall': { fall: 'motes', much: .8, way: 10, wind: .95, gusty: .7 },
    anatolia: { fall: 'motes', much: .8, way: 18, wind: .6, gusty: .7 },
    // ── The colonies: a mild July, and the Christmas storm of rain, hail and snow on the Delaware
    philadelphia: { fall: 'motes', much: .4, way: 14, wind: .5 },
    london: { wet: .55, pools: .32, way: 18, wind: .5 },
    'delaware-1776': { fall: 'snow', much: 1, lies: .7, way: 200, wind: 1.35, gusty: .75 },
    'trenton-1776': { fall: 'snow', much: 1, lies: .8, way: 24, wind: 1.3, gusty: .7 },
    'valley-forge': { fall: 'snow', much: .35, lies: .6, way: 14, wind: .6 },
    'philadelphia-winter': { fall: 'snow', much: .5, lies: .7, way: 16, wind: .5 },
    yorktown: { way: 20, wind: .55, gusty: .7 },
    versailles: { fall: 'motes', much: .25, way: 12, wind: .35 },
    // ── France: a grey 14 July, rain and morning fog before the guns of Valmy
    'paris-1789': { way: 30, wind: .55, gusty: .7 },
    'paris-terror': { wet: .7, pools: .38, way: 20, wind: .5, bank: .16 },
    varennes: { way: 20, wind: .3, bank: .24 },
    'sainte-menehould': { fall: 'motes', much: .6, way: 16, wind: .3 },
    valmy: { wet: .7, pools: .3, bank: .42, way: 16, wind: .6 },
    marengo: { fall: 'motes', much: .5, way: 20, wind: .4 },
    // ── The Civil War: a cold election night on the prairie, fog in the corn at Antietam, July heat at Gettysburg
    springfield: { way: 26, wind: .5, gusty: .7 },
    'night-train-1861': { bank: .3, way: 10, wind: .5 },
    'washington-1861': { fall: 'motes', much: .15, way: 16, wind: .85, gusty: .8 },
    'charleston-harbor': { way: 12, wind: .7, bank: .14 },
    antietam: { bank: .5, way: 10, wind: .25 },
    gettysburg: { fall: 'motes', much: .7, way: 16, wind: .3 },
    // ── The Great War
    'sarajevo-1914': { fall: 'motes', much: .7, way: 8, wind: .42, gusty: .7 },
    'konopiste-1914': { fall: 'motes', much: .6, way: 14, wind: .4 },
    'konopiste-1916': { fall: 'snow', much: .55, lies: .7, way: 24, wind: .35 },
    'berlin-1914': { fall: 'motes', much: .4, way: 80, wind: .45 },
    'paris-1914': { way: 16, wind: .4 },
    'marne-1914': { fall: 'motes', much: .7, way: 14, wind: .4 },
    'western-front': { fall: 'rain', much: .45, wet: 1, pools: .62, bank: .3, way: 12, wind: .7 },
    compiegne: { wet: .7, pools: .3, bank: .62, way: 10, wind: .14 },
    'washington-1917': { wet: .5, pools: .2, way: 14, wind: .55 },
    // ── The Second World War
    'london-1940': { way: 16, wind: .5, gusty: .7 },
    'sudeten-1938': { way: 10, wind: .6, bank: .12 },
    'harwich-1940': { fall: 'rain', much: .3, wet: .85, pools: .4, way: 200, wind: 1, gusty: .6 },
    'scapa-1941': { way: 10, wind: 1.25, gusty: .7 },
    'midway-1942': { way: 178, wind: .9 },
    'el-alamein': { fall: 'motes', much: 1, way: 14, wind: .6, gusty: .8 },
    'southwick-1944': { fall: 'rain', much: .95, wet: 1, pools: .5, way: 12, wind: 1.35, gusty: .65 },
    'channel-1944': { fall: 'rain', much: .8, wet: 1, way: 14, wind: 1.4 },
    'normandy-1944': { wet: .5, way: 24, wind: 1.05, gusty: .6 },
    // ── Weimar and after: a grey cold noon with flurries on 9 November 1923, thick fog over Lake Constance in 1939
    'munich-1923': { fall: 'snow', much: .5, lies: .34, wet: .9, pools: .42, way: 24, wind: .55, gusty: .7 },
    'berlin-1933': { wet: .6, pools: .32, way: 14, wind: .55 },
    'berlin-fire-1933': { fall: 'ash', much: .7, wet: .75, pools: .4, way: 16, wind: .8 },
    'konstanz-1939': { wet: .7, pools: .3, bank: .85, way: 10, wind: .16 },
    'wolfsschanze-1944': { fall: 'motes', much: .7, way: 14, wind: .16 },
    'berlin-1944': { fall: 'ash', much: .6, way: 18, wind: .5 },
    // ── Russia
    'senate-1825': { fall: 'snow', much: .32, lies: .55, way: 16, wind: 1.15, gusty: .75 },
    'senate-1825-dusk': { fall: 'snow', much: .5, lies: .7, way: 16, wind: .95, gusty: .75 },
    'vasilkov-1825': { fall: 'snow', much: .4, lies: .6, way: 12, wind: .8, gusty: .7 },
    'ustymivka-1826': { fall: 'snow', much: .3, lies: .75, way: 14, wind: .95, gusty: .75 },
    'siberia-1828': { fall: 'snow', much: .3, lies: .6, way: 12, wind: .7 },
    'petrograd-1917': { wet: 1, pools: .46, way: 74, wind: .6, bank: .16 },
    'union-square-1991': { wet: .75, pools: .4, way: 20, wind: .5 },
    'narva-1991': { fall: 'snow', much: .5, lies: .65, way: 14, wind: .7, gusty: .6 },
    'viskuli-1991': { fall: 'snow', much: .45, lies: .8, way: 12, wind: .3 },
    'barricade-1991': { fall: 'rain', much: .75, wet: 1, pools: .5, way: 18, wind: .55 },
    // ── Korea: a hot August, a grey landing with squalls, minus twenty on the quay at Hungnam
    'seoul-1945': { fall: 'motes', much: .7, way: 74, wind: .35 },
    'kaesong-1950': { way: 16, wind: .45 },
    'busan-1950': { fall: 'motes', much: .8, way: 14, wind: .4 },
    'yeongdo-1951': { way: 14, wind: .85, gusty: .7 },
    'incheon-1950': { fall: 'rain', much: .4, wet: .9, pools: .3, way: 170, wind: .95, gusty: .7 },
    'chosin-1950': { fall: 'snow', much: .8, lies: .85, way: 14, wind: 1.2, gusty: .7 },
    'hungnam-1950': { fall: 'snow', much: .75, lies: .7, way: 12, wind: 1.15, gusty: .7 },
    'panmunjom-1953': { fall: 'motes', much: .5, way: 14, wind: .35 },
    'seoul-1983': { way: 12, wind: .55, gusty: .8 },
    // ── The Cold War
    'berlin-1948': { fall: 'rain', much: .4, wet: .9, pools: .46, way: 12, wind: .5 },
    'elbe-1961': { bank: .5, wet: .4, way: 10, wind: .2 },
    'berlin-1962': { fall: 'rain', much: .35, wet: .95, pools: .44, way: 80, wind: .35 },
    'caribbean-1962': { way: 14, wind: .8 },
    'cuba-1962': { fall: 'motes', much: .5, way: 14, wind: .55 },
    'sargasso-1962': { way: 14, wind: .85 },
    'reykjavik-1986': { fall: 'rain', much: .7, wet: 1, pools: .46, way: 14, wind: 1.2, gusty: .75 },
    'bornholmer-1989': { way: 20, wind: .3, bank: .14 },
    // ── The present and later: a wet cold January in Wuhan, snow at the border, the surge at Lagos
    'covid-lane': { fall: 'rain', much: .6, wet: 1, pools: .5, way: 80, wind: .22 },
    'covid-city': { way: 74, wind: .4 },
    'ai-campus': { fall: 'rain', much: .55, wet: 1, pools: .5, way: 14, wind: .35 },
    'ai-city': { way: 14, wind: .45 },
    'ai-border': { fall: 'snow', much: .9, lies: .85, way: 12, wind: .85, gusty: .7 },
    'earth-2100': { fall: 'motes', much: .5, way: 12, wind: .5 },
    'lagos-gate-2100': { fall: 'rain', much: 1, wet: 1, pools: .4, way: 10, wind: 1.5, gusty: .6 },
};

/** Days that differ from the usual one of their place. */
const DAYS: Record<string, Weather> = {
    // the night of the rising was raw and damp, polling day cold and dry
    'october-court': { fall: 'rain', much: .3, wet: 1, pools: .5, way: 74, wind: .7, bank: .24 },
    'defer-result': { fall: 'rain', much: .8, wet: 1, pools: .5, way: 74, wind: .7 }, brittle: { fall: 'rain', much: .8, wet: 1, pools: .5, way: 74, wind: .7 },
    'polling-day': { wet: .6, pools: .32, way: 74, wind: .55 },
    // spring has come to the lane, and to Berlin with the last planes
    'spring-lane': { fall: 'motes', much: .5, way: 80, wind: .3 }, 'new-year-lane': { way: 80, wind: .25, wet: .5, pools: .3 },
    'explore-last-planes': { fall: 'motes', much: .3, way: 12, wind: .5 }, 'seats-choice': { fall: 'motes', much: .3, way: 12, wind: .5 }, 'wall-falls': { way: 12, wind: .35 },
    'ferry-treaty': { fall: 'snow', much: .5, lies: .7, way: 200, wind: .8 }, 'treaty-intro': { fall: 'snow', much: .5, lies: .7, way: 200, wind: .8 },
    // it has just stopped
    'general-lives': { lies: .55, way: 16, wind: .8 },
    'new-dawn': { wet: .8, pools: .4, way: 14, wind: .8 },
};

const filled = (w: Weather) => Object.fromEntries(Object.entries(w).filter(([, v]) => v !== undefined)) as Weather;
export const weatherOf = (place: EnvironmentId, beat = '', told?: Weather | null): Weather => ({ ...CALM, ...told ? filled(told) : DAYS[beat] ?? PLACES[place] });
