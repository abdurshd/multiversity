import { useLayoutEffect } from 'react';
import { useToldWeather, type Weather } from './weather';

/** Lets a set change the weather for one moment of its story; what it leaves out stays calm and dry. */
export function Told(weather: Weather) {
    const { fall, much, wet, pools, lies, way, wind, gusty, bank } = weather;
    useLayoutEffect(() => {
        const told: Weather = { fall, much, wet, pools, lies, way, wind, gusty, bank };
        useToldWeather.setState({ told });
        return () => useToldWeather.setState(s => s.told === told ? { told: null } : s);
    }, [fall, much, wet, pools, lies, way, wind, gusty, bank]);
    return null;
}
