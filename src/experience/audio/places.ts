/* What is heard far off in each place: its bells and trams, its ships, trains and animals. */
import type { EnvironmentId } from '../types';

export type Voice = 'church' | 'tram' | 'hooves' | 'train' | 'ship' | 'gulls' | 'crows' | 'swallows' | 'crickets' | 'dog' | 'camel' | 'smithy' | 'temple' | 'aeroplane' | 'cart' | 'horn' | 'scooter' | 'hum' | 'halyard' | 'thunder' | 'axe' | 'cicadas';

export const VOICES: Partial<Record<EnvironmentId, readonly Voice[]>> = {
    'samarkand-day': ['camel', 'smithy', 'swallows', 'dog'], 'samarkand-dusk': ['camel', 'crickets', 'dog'], 'bibi-khanym-1404': ['smithy', 'axe', 'camel'], 'samarkand-roof-1404': ['crickets', 'dog', 'crickets'], anatolia: ['camel', 'cicadas'],
    philadelphia: ['church', 'hooves', 'cart', 'smithy', 'swallows'], 'philadelphia-winter': ['church', 'crows'], london: ['church', 'hooves', 'cart'], 'delaware-1776': ['axe', 'halyard'], 'valley-forge': ['axe', 'crows'], yorktown: ['crows', 'axe', 'crickets'], versailles: ['church', 'swallows'],
    'paris-1789': ['church', 'hooves', 'cart', 'dog'], 'paris-terror': ['church', 'crows', 'cart'], varennes: ['dog', 'crickets', 'hooves'], 'sainte-menehould': ['swallows', 'church', 'hooves'], valmy: ['crows'], marengo: ['cicadas'],
    springfield: ['hooves', 'dog', 'train', 'crickets'], 'night-train-1861': ['train'], 'washington-1861': ['hooves', 'church'], 'charleston-harbor': ['gulls', 'halyard', 'church'], antietam: ['crows', 'swallows'], gettysburg: ['cicadas', 'crows', 'hooves'],
    'sarajevo-1914': ['church', 'swallows', 'hooves', 'tram'], 'konopiste-1914': ['swallows', 'church'], 'konopiste-1916': ['crows', 'church'], 'berlin-1914': ['hooves', 'horn', 'church', 'tram'], 'paris-1914': ['horn', 'hooves', 'church'], 'marne-1914': ['swallows', 'church', 'thunder'],
    'western-front': ['thunder', 'crows', 'thunder', 'aeroplane'], compiegne: ['train', 'crows'], 'washington-1917': ['tram', 'horn'],
    'london-1940': ['church', 'horn', 'aeroplane', 'swallows'], 'sudeten-1938': ['crows', 'church', 'dog'], 'harwich-1940': ['gulls', 'ship', 'train'], 'scapa-1941': ['gulls', 'ship', 'halyard'], 'midway-1942': ['aeroplane', 'halyard'], 'southwick-1944': ['aeroplane', 'crows', 'halyard'], 'channel-1944': ['ship', 'thunder'], 'normandy-1944': ['gulls', 'thunder'], 'el-alamein': ['thunder'],
    'munich-1923': ['church', 'tram', 'cart', 'horn'], 'berlin-1933': ['tram', 'horn', 'church'], 'berlin-1944': ['aeroplane', 'thunder'], 'wolfsschanze-1944': ['train', 'crows', 'cicadas'], 'konstanz-1939': ['ship', 'church', 'dog'],
    'senate-1825': ['church', 'hooves', 'dog', 'crows'], 'senate-1825-dusk': ['church', 'crows', 'dog'], 'siberia-1828': ['crows', 'axe', 'dog'],
    'petrograd-1917': ['tram', 'ship', 'church', 'cart'], 'union-square-1991': ['tram', 'horn', 'crows'], 'barricade-1991': ['horn', 'hum', 'dog'],
    'seoul-1945': ['cicadas', 'tram', 'temple', 'cart'], 'kaesong-1950': ['cicadas', 'train', 'temple'], 'busan-1950': ['cicadas', 'thunder'], 'yeongdo-1951': ['ship', 'gulls', 'tram'], 'incheon-1950': ['halyard', 'thunder', 'gulls'], 'hungnam-1950': ['ship', 'thunder', 'gulls'], 'chosin-1950': ['thunder'], 'panmunjom-1953': ['cicadas', 'crows'], 'seoul-1983': ['horn', 'swallows'],
    'berlin-1948': ['aeroplane', 'aeroplane', 'crows', 'dog'], 'elbe-1961': ['ship', 'crows', 'church'], 'berlin-1962': ['tram', 'dog', 'church'], 'reykjavik-1986': ['gulls', 'halyard', 'horn'], 'bornholmer-1989': ['train', 'horn', 'dog'], 'sargasso-1962': ['halyard'],
    'covid-lane': ['scooter', 'dog'], 'covid-city': ['swallows', 'scooter', 'church'], 'ai-campus': ['hum', 'horn', 'scooter'], 'ai-city': ['hum', 'swallows', 'scooter'], 'ai-border': ['dog', 'hum', 'crows'], 'earth-2100': ['gulls', 'hum', 'swallows'], 'lagos-gate-2100': ['thunder', 'ship'],
};
