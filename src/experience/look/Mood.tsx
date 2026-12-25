import { useLayoutEffect } from 'react';
import { useSkyMood, type SkyMood } from './skyMood';

/** Lets a set change the sky for one moment of its story, such as night over London. */
export function Mood({ top, horizon, sun, cover, night, sunAt, burnt, clouds, high, film, power, glare }: SkyMood) {
    useLayoutEffect(() => {
        const mood = Object.fromEntries(Object.entries({ top, horizon, sun, cover, night, sunAt, burnt, clouds, high, film, power, glare }).filter(([, v]) => v !== undefined));
        useSkyMood.setState({ mood });
        return () => { if (useSkyMood.getState().mood === mood) useSkyMood.setState({ mood: null }); };
    }, [top, horizon, sun, cover, night, sunAt, burnt, clouds, high, film, power, glare]);
    return null;
}
