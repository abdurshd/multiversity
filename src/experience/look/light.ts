/* How each place is lit: its sky and clouds, the strength of sun against shade, the thickness of the air and the film it is seen on. */
import type { EnvironmentId } from '../types';
import type { Grade } from './grade';
import type { Clouds } from './Sky';

export interface Light {
    top?: string; horizon?: string; sun?: string;
    /** Where the sun stands in the told scenes. Battles and walks keep their own hour. */
    at?: [number, number, number];
    cover?: number; clouds?: Clouds;
    /** Thin ice cloud far above the rest, 0 to 1. */
    high?: number;
    /** Times the usual strength of the sun, of the light of the sky, and of the soft fill. */
    key?: number; air?: number; fill?: number;
    haze?: number;
    film?: Film;
}

/** Film stocks. Shadows and highlights lean to different sides, as a colourist would push them. */
const FILM = {
    clear: { colour: 1.05, contrast: .24, shade: '#74869c', light: '#8a8474', split: .55 },
    summer: { colour: 1.07, contrast: .26, shade: '#6f8494', light: '#938568', split: .7 },
    dust: { colour: .98, contrast: .26, shade: '#7d7f86', light: '#96845f', split: .8 },
    turquoise: { colour: 1.12, contrast: .26, shade: '#668a94', light: '#988560', split: .75 },
    winter: { colour: .84, contrast: .2, shade: '#6b84a8', light: '#8b8580', split: .75 },
    frost: { colour: .72, contrast: .28, shade: '#64809f', light: '#858789', split: .85 },
    grey: { colour: .82, contrast: .22, shade: '#73848c', light: '#86867e', split: .6 },
    storm: { colour: .72, contrast: .3, shade: '#677f86', light: '#878a80', split: .8 },
    trench: { colour: .58, contrast: .34, shade: '#7a7d78', light: '#928770', split: .9 },
    sepia: { colour: .8, contrast: .24, shade: '#857a72', light: '#988667', split: .8 },
    kodak: { colour: 1.1, contrast: .3, shade: '#69888a', light: '#998562', split: .7 },
    eastern: { colour: .86, contrast: .24, shade: '#6d8a80', light: '#8f8a6c', split: .8 },
    eighties: { colour: .98, contrast: .2, shade: '#7a7c96', light: '#988870', split: .7 },
    dusk: { colour: 1.04, contrast: .24, shade: '#6a74a0', light: '#a08462', split: .9 },
    night: { colour: .92, contrast: .14, shade: '#5f7aa6', light: '#988566', split: .8, expose: 1.3, lift: .012 },
    fire: { colour: 1.02, contrast: .26, shade: '#6b7090', light: '#a5805a', split: .9, expose: 1.12 },
    candle: { colour: 1, contrast: .18, shade: '#857468', light: '#988462', split: .6, expose: 1.1 },
    office: { colour: .98, contrast: .2, shade: '#7c8084', light: '#918671', split: .55, expose: 1.04 },
    clinic: { colour: .86, contrast: .2, shade: '#6e888e', light: '#828986', split: .6 },
    neon: { colour: 1.04, contrast: .26, shade: '#66789a', light: '#7d8a92', split: .7 },
    bunker: { colour: .92, contrast: .28, shade: '#668a84', light: '#8c8c78', split: .8, expose: 1.1 },
    mars: { colour: 1.02, contrast: .26, shade: '#8a7480', light: '#a08468', split: .6 },
    space: { colour: 1, contrast: .3, shade: '#707c94', light: '#8c8678', split: .5 },
    ash: { colour: .76, contrast: .32, shade: '#75706c', light: '#a87a54', split: .9 },
} satisfies Record<string, Grade>;
export type Film = keyof typeof FILM;
export const filmOf = (name: Film): Grade => FILM[name];

const LIGHTS: Partial<Record<EnvironmentId, Light>> = {
    // ── Timur: a high continental sky, dust and turquoise tiles
    'samarkand-day': { top: '#1f62a8', horizon: '#d9dcd2', sun: '#ffe6bd', cover: .12, high: .4, clouds: 'puffs', key: 1.16, air: .8, film: 'turquoise' },
    'samarkand-dusk': { cover: .16, high: .75, clouds: 'streaks', film: 'dusk' },
    'bibi-khanym-1404': { top: '#1f62a8', horizon: '#d9dcd2', sun: '#ffe2b4', cover: .16, high: .4, clouds: 'puffs', key: 1.16, air: .8, film: 'turquoise' },
    'observatory-1405': { top: '#2f73b6', horizon: '#ecdcb6', sun: '#ffe0aa', cover: .2, high: .4, clouds: 'puffs', key: 1.12, haze: .0009, film: 'turquoise' },
    'trebizond-1405': { cover: .42, clouds: 'towers', key: 1.08, haze: .0011, film: 'turquoise' },
    'samarkand-roof-1404': { cover: .04, high: 0, film: 'night' },
    'winter-march': { top: '#56718f', horizon: '#cfc9c8', sun: '#ffe0b8', cover: .5, high: .6, clouds: 'bank', key: 1.1, air: .78, haze: .0027, film: 'winter' },
    'great-wall': { top: '#47789f', horizon: '#e2cba0', cover: .1, high: .7, clouds: 'streaks', key: 1.12, haze: .0017, film: 'dust' },
    anatolia: { top: '#3673ab', horizon: '#e0d3b4', cover: .34, clouds: 'towers', key: 1.14, air: .82, film: 'dust' },
    // ── The colonies: Atlantic weather, summer haze, a clear October
    philadelphia: { top: '#3f7cb4', horizon: '#e9d9ae', sun: '#ffe2a8', cover: .3, clouds: 'towers', key: 1.12, haze: .0016, film: 'summer' },
    'philadelphia-winter': { top: '#4b5d78', horizon: '#cdb9ae', cover: .56, clouds: 'bank', film: 'winter' },
    'valley-forge': { top: '#5a6b80', horizon: '#c8c6c6', sun: '#f7dcc0', cover: .8, clouds: 'bank', haze: .003, film: 'frost' },
    yorktown: { top: '#2a68ae', horizon: '#d8dfd8', sun: '#ffe4b4', at: [-84, 44, 62], cover: .14, high: .5, clouds: 'streaks', key: 1.14, air: .8, film: 'clear' },
    versailles: { top: '#4f8ac4', horizon: '#dfe3da', cover: .3, clouds: 'puffs', film: 'clear' },
    london: { top: '#5b7186', horizon: '#c3c9c6', sun: '#efe6d0', cover: .66, clouds: 'towers', key: 1.05, haze: .0019, film: 'grey' },
    // ── Paris
    'paris-1789': { top: '#3b7ab2', horizon: '#dcd6bd', sun: '#ffe4b0', cover: .34, clouds: 'puffs', key: 1.14, film: 'summer' },
    'paris-terror': { top: '#57636f', horizon: '#b9b7ad', cover: .72, clouds: 'bank', haze: .0019, film: 'grey' },
    'coach-house-1791': { key: .5, air: .7, fill: .8, film: 'candle' },
    'sainte-menehould': { top: '#3a4a7c', horizon: '#e8ac86', cover: .42, clouds: 'puffs', key: .7, air: 1, fill: 1.2, film: 'dusk' },
    'trenton-1776': { top: '#8f9aa6', horizon: '#c3c9cf', cover: 1, clouds: 'bank', haze: .0062, key: 1.1, air: 1.15, fill: 1.1, film: 'storm' },
    'delaware-1776': { top: '#18222f', horizon: '#46566a', cover: .9, clouds: 'bank', haze: .0042, key: .9, air: 1.35, fill: 1.4, film: 'night' },
    'night-train-1861': { key: .5, air: 1, fill: 1.1, film: 'night' }, 'sleeping-car-1861': { key: .3, air: .7, fill: .8, film: 'candle' },
    varennes: { top: '#101b38', horizon: '#33405e', sun: '#a9c0f0', key: 1.5, air: 1.15, fill: 1.5, film: 'night' },
    valmy: { top: '#6b7f90', horizon: '#c9ccc4', cover: .68, clouds: 'bank', haze: .0021, film: 'grey' },
    marengo: { top: '#3f7fbd', horizon: '#ecd49c', sun: '#ffd892', at: [82, 34, 40], cover: .28, clouds: 'towers', key: 1.12, film: 'summer' },
    // ── The Civil War
    springfield: { cover: .26, high: .8, clouds: 'streaks', air: 1.1, film: 'dusk' },
    'washington-1861': { top: '#4a86c0', horizon: '#dde2da', cover: .4, clouds: 'puffs', key: 1.1, air: .84, film: 'sepia' },
    'charleston-harbor': { cover: .3, high: .7, clouds: 'bank', haze: .0016, film: 'dusk' },
    antietam: { top: '#5c8cb4', horizon: '#e6d8ae', sun: '#ffdca0', at: [84, 34, -42], cover: .24, clouds: 'bank', haze: .002, film: 'sepia' },
    gettysburg: { top: '#4a86bc', horizon: '#dfddc6', sun: '#fff0cc', cover: .36, clouds: 'towers', key: 1.16, haze: .0015, film: 'summer' },
    'fords-theatre': { film: 'candle' },
    // ── The Great War
    'sarajevo-1914': { top: '#2f75b8', horizon: '#dfe1cf', cover: .16, clouds: 'puffs', key: 1.16, air: .8, film: 'summer' },
    'konopiste-1914': { top: '#3a78b6', horizon: '#e4dcbc', sun: '#ffe4b0', cover: .28, clouds: 'puffs', key: 1.14, film: 'summer' },
    'konopiste-1916': { top: '#6b7f9c', horizon: '#d3d4d8', sun: '#ffe3c2', cover: .5, clouds: 'bank', haze: .0024, film: 'winter' },
    'berlin-1914': { top: '#5d8ab4', horizon: '#dbd8c8', cover: .44, clouds: 'towers', film: 'sepia' },
    'paris-1914': { top: '#5f7f9f', horizon: '#dcc8a4', sun: '#ffd9a0', cover: .4, clouds: 'mackerel', haze: .0014, film: 'sepia' },
    'marne-1914': { top: '#4d86ba', horizon: '#e4d9ae', sun: '#ffe2a6', cover: .3, clouds: 'towers', key: 1.14, haze: .0016, film: 'sepia' },
    'western-front': { cover: .94, clouds: 'bank', key: .95, film: 'trench' },
    compiegne: { top: '#5a6470', horizon: '#c0b8a6', cover: .82, clouds: 'bank', haze: .0042, film: 'sepia' },
    'washington-1917': { top: '#4f8ac6', horizon: '#dde4e0', cover: .3, clouds: 'puffs', key: 1.1, air: .84, film: 'sepia' },
    // ── The Second World War
    'london-1940': { cover: .58, clouds: 'bank', haze: .002, film: 'grey' },
    'harwich-1940': { cover: .96, clouds: 'bank', key: .55, fill: 1.2, haze: .0036, film: 'storm' },
    'scapa-1941': { cover: .7, clouds: 'towers', haze: .0008, film: 'grey' },
    'sudeten-1938': { clouds: 'bank', haze: .002, film: 'grey' },
    'midway-1942': { top: '#2868b4', horizon: '#d8e4e6', cover: .34, clouds: 'towers', key: 1.12, film: 'kodak' },
    'el-alamein': { clouds: 'streaks', high: .3, key: 1.1, film: 'dust' },
    'southwick-1944': { cover: 1, clouds: 'bank', key: .42, fill: 1.35, haze: .0032, film: 'storm' },
    'channel-1944': { cover: 1, clouds: 'bank', key: .5, fill: 1.25, haze: .0026, film: 'storm' },
    'normandy-1944': { clouds: 'bank', haze: .0021, film: 'storm' },
    // ── Weimar and after
    'munich-1923': { cover: .94, clouds: 'bank', key: .55, fill: 1.25, haze: .0022, film: 'grey' },
    'munich-court-1924': { film: 'office' }, 'reich-office-1933': { film: 'office' },
    'berlin-1933': { top: '#59646f', horizon: '#b3aea4', cover: .7, clouds: 'bank', film: 'grey' },
    'berlin-fire-1933': { fill: 1.3, film: 'fire' },
    'wolfsschanze-1944': { haze: .0022, film: 'grey' },
    'berlin-1944': { cover: .74, clouds: 'bank', haze: .0021, film: 'ash' },
    // ── Russia
    'senate-1825': { clouds: 'bank', film: 'winter' }, 'senate-1825-dusk': { clouds: 'bank', film: 'winter' },
    'assembly-1825': { film: 'candle' }, 'winter-palace-1825': { film: 'candle' }, 'fortress-1826': { film: 'candle' },
    'siberia-1828': { clouds: 'streaks', high: .5, film: 'frost' }, 'vasilkov-1825': { clouds: 'streaks', high: .4, film: 'frost' }, 'ustymivka-1826': { clouds: 'bank', film: 'winter' }, 'irkutsk-1827': { film: 'candle' },
    'petrograd-1917': { clouds: 'bank', film: 'grey' }, 'smolny-1917': { film: 'candle' }, 'telegraph-1917': { film: 'candle' }, 'tauride-1918': { film: 'candle' },
    'union-square-1991': { cover: .6, clouds: 'mackerel', film: 'eastern' }, 'union-hall-1991': { film: 'office' }, 'barricade-1991': { clouds: 'bank', fill: 1.3, film: 'night' }, 'narva-1991': { cover: .5, clouds: 'bank', haze: .0016, fill: 1.25, film: 'night' }, 'viskuli-1991': { cover: .82, clouds: 'bank', film: 'eastern' }, 'viskuli-hall-1991': { film: 'office' },
    // ── Korea
    'seoul-1945': { top: '#3a7dbd', horizon: '#dfe0d2', cover: .32, clouds: 'towers', key: 1.12, air: .84, film: 'kodak' },
    'busan-1950': { top: '#5b8bb0', horizon: '#dcdccc', cover: .52, clouds: 'towers', key: 1.1, haze: .0018, film: 'kodak' },
    'incheon-1950': { top: '#5f7e98', horizon: '#c9cfcc', cover: .88, clouds: 'bank', key: .6, fill: 1.2, haze: .0024, film: 'grey' },
    'chosin-1950': { clouds: 'bank', haze: .0026, film: 'frost' },
    'panmunjom-1953': { top: '#3a80c4', horizon: '#dfe2ce', cover: .38, clouds: 'towers', key: 1.12, air: .84, film: 'kodak' },
    'seoul-1983': { top: '#4f8cc4', horizon: '#dcdccf', sun: '#fff0cf', at: [-62, 74, 44], cover: .36, clouds: 'mackerel', key: 1.08, film: 'eighties' },
    'kaesong-1950': { top: '#3a80c4', horizon: '#e2e2cc', cover: .34, clouds: 'towers', key: 1.12, air: .84, film: 'kodak' },
    'hungnam-1950': { cover: .84, clouds: 'bank', haze: .0024, film: 'frost' },
    'yeongdo-1951': { cover: .36, clouds: 'mackerel', key: 1.05, haze: .0009, film: 'kodak' },
    'moscow-1950': { film: 'office' }, 'washington-1950': { film: 'office' },
    // ── The Cold War
    'berlin-1948': { top: '#66839c', horizon: '#c9cbc2', cover: .86, clouds: 'bank', key: .6, fill: 1.2, haze: .0024, film: 'grey' },
    'berlin-1962': { cover: .9, clouds: 'bank', key: .6, fill: 1.2, haze: .0018, film: 'grey' },
    'white-house-1962': { film: 'office' },
    'caribbean-1962': { top: '#1f66b4', horizon: '#cfe0e4', cover: .3, clouds: 'towers', key: 1.12, film: 'kodak' },
    'cuba-1962': { top: '#2c74b8', horizon: '#dfe4d2', cover: .4, clouds: 'towers', key: 1.14, haze: .0016, film: 'kodak' },
    'serpukhov-1983': { film: 'bunker' },
    'tunnel-1964': { film: 'candle' }, 'bornholmer-1989': { cover: .62, clouds: 'bank', haze: .0019, fill: 1.35, film: 'night' }, 'elbe-1961': { cover: .5, clouds: 'streaks', haze: .0017, fill: 1.5, film: 'grey' },
    'post-1933': { film: 'candle' },
    'reykjavik-1986': { cover: .96, clouds: 'bank', key: .42, fill: 1.35, haze: .0032, film: 'frost' },
    // ── The pandemic, the machines, the coming centuries
    'covid-hospital': { film: 'clinic' }, 'covid-ward': { film: 'clinic' }, 'covid-depot': { film: 'clinic' },
    'covid-lane': { cover: .5, clouds: 'mackerel', key: .55, air: .8, film: 'dusk' }, 'covid-flat': { cover: .3, film: 'night' },
    'covid-city': { top: '#5a90c4', horizon: '#dbe0da', at: [-62, 38, 52], cover: .2, clouds: 'streaks', high: .6, film: 'clinic' },
    'ai-campus': { film: 'night' }, 'ai-control': { film: 'neon' }, 'ai-datacenter': { film: 'neon' },
    'ai-city': { cover: .3, clouds: 'mackerel', film: 'clear' },
    'ai-border': { cover: .55, clouds: 'mackerel', key: .5, air: .95, haze: .0016, film: 'winter' }, 'ai-cellar': { film: 'candle' },
    'lagos-gate-2100': { cover: .95, clouds: 'bank', key: .3, haze: .0019, film: 'night' }, 'lift-2111': { film: 'space' },
    'earth-2100': { cover: .34, clouds: 'towers', film: 'kodak' }, 'mars-2150': { film: 'mars' }, 'space-2200': { film: 'space' }, 'council-3000': { film: 'space' },
};

const PLAIN: Light = {};
export const lightOf = (environment: EnvironmentId): Light => LIGHTS[environment] ?? PLAIN;
