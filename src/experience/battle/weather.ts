/* The weather over each field: what falls or drifts, how it changes with the hours, and how it bears on men, muskets and shot. */
import type { BattleConfig } from '../types';

export type Sky = 'clear' | 'rain' | 'fog' | 'dust' | 'snow';
export interface Weather {
    sky: Sky;
    /** Scene units a second: how the wind carries smoke, rain and sand across the field. */
    wind: readonly [number, number];
    /** The ground is soaked, whatever falls today. */
    wet?: boolean;
}

/** After what was written down about the day; fields that never were get what their season brings. */
const DAYS: Record<string, Weather> = {
    // morning mist over the soaked clay of the Champagne, after a week of rain
    valmy: { sky: 'fog', wind: [1.4, .5], wet: true },
    // the mist in which the storm troops came
    kaiserschlacht: { sky: 'fog', wind: [.7, .3] },
    // ground mist over the cornfield at first light
    antietam: { sky: 'fog', wind: [.9, -.2] },
    alamein: { sky: 'dust', wind: [4.6, 1.2] }, 'gates-of-europe': { sky: 'dust', wind: [3.4, -1.1] }, mars: { sky: 'dust', wind: [5.2, 1.6] },
    chosin: { sky: 'snow', wind: [4.4, 1.8] }, 'philadelphia-raid': { sky: 'snow', wind: [1.6, .7] },
    pusan: { sky: 'rain', wind: [1.7, .8], wet: true }, sudeten: { sky: 'rain', wind: [2.6, .9], wet: true },
    omaha: { sky: 'clear', wind: [2.8, -1.4] }, marne: { sky: 'clear', wind: [1.9, .6] }, 'steppe-revolt': { sky: 'clear', wind: [2.9, .8] }, 'china-campaign': { sky: 'clear', wind: [2.4, .6] },
};
const CALM: Weather = { sky: 'clear', wind: [1.1, .35] };
export const weatherOf = (config: BattleConfig): Weather => DAYS[config.id] ?? CALM;

/** How the air bears on the fight at one moment. */
export interface Air {
    /** Firm ground lets a ball skip on; mud swallows it. */
    bounce: number;
    /** How far one sees to shoot, 1 on a clear day. */
    sight: number;
    /** How the going is. */
    pace: number;
    /** How much longer a musket takes with damp powder. */
    damp: number;
}

/** Seconds of battle until the sun has eaten the mist. */
export const LIFTS = 70;
/** What is left of the mist, 1 to 0. */
export const mist = (sky: Sky, time: number) => sky === 'fog' ? Math.max(0, 1 - time / LIFTS) : 0;

export function airOf(config: BattleConfig, time: number): Air {
    const { sky, wet } = weatherOf(config), guns = config.era === 'musket';
    return {
        bounce: wet ? .1 : sky === 'snow' ? .55 : sky === 'dust' ? .7 : 1,
        sight: sky === 'fog' ? 1 - .32 * mist(sky, time) : sky === 'dust' ? .93 : sky === 'snow' || sky === 'rain' ? .95 : 1,
        pace: wet ? .94 : sky === 'snow' ? .95 : 1,
        damp: sky === 'rain' && guns ? 1.12 : 1,
    };
}
