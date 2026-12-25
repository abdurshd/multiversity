import type { Beat, EnvironmentId, Helmet } from '../types';
import type { ClipName } from './clips';
import { useExperience } from '../store';

/** Who walks the streets, and who carries a weapon, in each age of the story. */
export type Period =
    | 'timurid' | 'colonial' | 'revolution' | 'imperial' | 'victorian' | 'edwardian' | 'petrograd'
    | 'interwar' | 'wartime' | 'korea' | 'postwar' | 'eighties' | 'modern' | 'careful' | 'clinic' | 'future' | 'lagos' | 'mars';

export const townsfolk: Record<Period, string[]> = {
    timurid: ['timurid-man', 'timurid-woman', 'timurid-elder', 'timurid-man'],
    colonial: ['colonial-man', 'colonial-woman', 'colonial-worker', 'colonial-woman-3', 'colonial-man-2', 'colonial-woman-2'],
    revolution: ['sansculotte', 'colonial-woman', 'colonial-worker', 'sansculotte-2', 'colonial-woman-3', 'colonial-man-2'],
    imperial: ['victorian-man', 'coat-man', 'victorian-woman', 'victorian-man-2'],
    victorian: ['victorian-man', 'victorian-woman', 'worker', 'victorian-woman-3', 'victorian-man-2', 'victorian-woman-2'],
    edwardian: ['coat-man', 'victorian-woman-3', 'cap-worker', 'victorian-man-2', 'elder-coat', 'victorian-woman-2', 'cap-man'],
    petrograd: ['worker', 'headscarf-woman', 'coat-man', 'cap-worker', 'cap-man', 'victorian-woman-3'],
    interwar: ['coat-man', 'cloche-woman', 'cap-man', 'elder-coat', 'tailored-woman', 'suit-hat', 'coat-woman', 'cap-worker'],
    wartime: ['cap-man', 'tailored-woman', 'suit-hat', 'utility-woman', 'cap-worker', 'scarf-woman', 'coat-man', 'skirt-woman'],
    korea: ['hanbok-woman', 'hanbok-man', 'korea-woman', 'hanbok-elder', 'hanbok-woman', 'korea-man'],
    postwar: ['cap-man', 'utility-woman', 'suit-hat', 'dress-woman', 'scarf-woman', 'coat-man', 'tailored-woman', 'cap-worker'],
    eighties: ['modern-man-1', 'modern-woman-1', 'modern-man-9', 'modern-man-2', 'modern-woman-6', 'modern-man-6', 'modern-woman-2', 'modern-man-7', 'modern-woman-7', 'modern-man-8'],
    modern: ['modern-man-1', 'modern-woman-1', 'modern-man-9', 'modern-man-2', 'modern-woman-2', 'modern-man-10', 'modern-man-3', 'modern-woman-4', 'modern-man-4', 'modern-woman-3', 'modern-man-7', 'modern-woman-6', 'modern-man-8'],
    // the spring of 2020: some already cover their mouths, some do not
    careful: ['modern-woman-2-mask', 'modern-man-11', 'modern-man-3-mask', 'modern-woman-1', 'modern-man-6-mask', 'modern-woman-5-mask', 'modern-man-2', 'modern-woman-2-mask', 'modern-man-7'],
    clinic: ['nurse', 'doctor', 'medic', 'doctor-woman'],
    future: ['future-man', 'future-woman', 'modern-man-3', 'future-woman', 'modern-woman-2'],
    lagos: ['lagos-woman', 'future-man', 'lagos-man', 'lagos-woman-2', 'modern-man-3'],
    mars: ['future-man', 'future-woman', 'modern-woman-2', 'modern-man-3'],
};

const CITY = ['modern-boy', 'modern-girl', 'modern-boy-2'];
const young: Partial<Record<Period, string[]>> = {
    timurid: ['timurid-boy', 'timurid-girl', 'timurid-boy-b'], colonial: ['colonial-boy', 'colonial-girl', 'free-boy'], revolution: ['paris-boy', 'colonial-girl'], imperial: ['muzhik-boy', 'muzhik-girl'], victorian: ['victorian-boy', 'victorian-girl', 'free-boy'],
    petrograd: ['boy', 'muzhik-girl'], edwardian: ['boy', 'girl'], interwar: ['boy', 'girl'], postwar: ['boy', 'girl'], korea: ['hanbok-boy', 'hanbok-girl', 'korea-boy'], eighties: CITY, modern: CITY, careful: CITY, lagos: ['lagos-boy', 'lagos-girl'],
};

/** The people of a peaceful street, with a few children among them. */
export function families(period: Period): string[] {
    const adults = townsfolk[period];
    return [...adults, ...adults, ...young[period] ?? []];
}

export const soldiery: Record<Period, string[]> = {
    timurid: ['timurid-spear', 'timurid-archer'],
    colonial: ['musketeer'],
    revolution: ['musketeer', 'grenadier'],
    imperial: ['guard-1825'],
    victorian: ['civilwar'],
    edwardian: ['soldier-1914'],
    petrograd: ['greatcoat-1917'],
    interwar: ['stahlhelm'],
    wartime: ['brodie'],
    korea: ['m1'],
    postwar: ['m1'],
    eighties: ['police'],
    modern: ['police'],
    careful: ['police'],
    clinic: ['medic'],
    future: ['suited'],
    lagos: ['suited'],
    mars: ['spacesuit-armed'],
};

export function periodOf(environment: EnvironmentId): Period {
    switch (environment) {
        case 'samarkand-day': case 'samarkand-dusk': case 'winter-march': case 'bibi-khanym-1404': case 'samarkand-roof-1404': case 'observatory-1405': case 'trebizond-1405': case 'great-wall': case 'anatolia': return 'timurid';
        case 'philadelphia': case 'philadelphia-winter': case 'valley-forge': case 'delaware-1776': case 'trenton-1776': case 'yorktown': case 'versailles': case 'london': return 'colonial';
        case 'paris-1789': case 'paris-terror': case 'varennes': case 'coach-house-1791': case 'sainte-menehould': case 'valmy': case 'marengo': return 'revolution';
        case 'senate-1825': case 'senate-1825-dusk': case 'assembly-1825': case 'winter-palace-1825': case 'fortress-1826': case 'siberia-1828': case 'vasilkov-1825': case 'ustymivka-1826': case 'irkutsk-1827': return 'imperial';
        case 'springfield': case 'night-train-1861': case 'sleeping-car-1861': case 'washington-1861': case 'charleston-harbor': case 'antietam': case 'gettysburg': case 'fords-theatre': return 'victorian';
        case 'sarajevo-1914': case 'berlin-1914': case 'konopiste-1914': case 'konopiste-1916': case 'marne-1914': case 'paris-1914': case 'western-front': case 'compiegne': case 'washington-1917': return 'edwardian';
        case 'petrograd-1917': case 'smolny-1917': case 'telegraph-1917': case 'tauride-1918': return 'petrograd';
        case 'munich-1923': case 'munich-court-1924': case 'reich-office-1933': case 'berlin-1933': case 'berlin-fire-1933': case 'wolfsschanze-1944': case 'berlin-1944': case 'burgerbrau-1939': case 'konstanz-1939': case 'post-1933':  return 'interwar';
        case 'london-1940': case 'sudeten-1938': case 'harwich-1940': case 'scapa-1941': case 'midway-1942': case 'el-alamein': case 'southwick-1944': case 'channel-1944': case 'normandy-1944': return 'wartime';
        case 'seoul-1983': return 'eighties';
        case 'seoul-1945': case 'busan-1950': case 'incheon-1950': case 'chosin-1950': case 'panmunjom-1953': case 'kaesong-1950': case 'hungnam-1950': case 'yeongdo-1951': return 'korea';
        case 'serpukhov-1983': case 'reykjavik-1986': case 'bornholmer-1989': case 'barricade-1991': case 'union-hall-1991': case 'union-square-1991': case 'narva-1991': case 'viskuli-1991': case 'viskuli-hall-1991': return 'eighties';
        case 'mars-2150': return 'mars';
        case 'earth-2100': case 'lagos-gate-2100': case 'lift-2111': return 'lagos';
        case 'space-2200': case 'council-3000': return 'future';
        case 'ai-campus': case 'ai-control': case 'ai-datacenter': case 'ai-city': case 'ai-border': case 'ai-cellar': case 'covid-lane': case 'covid-flat':
        case 'covid-hospital': case 'covid-ward': case 'covid-depot': return 'modern';
        case 'covid-city': return 'careful';
        default: return 'postwar';
    }
}

function placeOf(beat: Beat | undefined, beats: Record<string, Beat>): EnvironmentId | undefined {
    if (beat && 'environment' in beat) return beat.environment;
    // an ending has no place of its own: use the opening scene's
    for (const other of Object.values(beats)) if ('environment' in other) return other.environment;
    return undefined;
}

/** The age the player is standing in. */
export function usePeriod(): Period {
    return useExperience(state => {
        const place = state.script && placeOf(state.script.beats[state.beatId], state.script.beats);
        return place ? periodOf(place) : 'modern';
    });
}

/** Which crowd soldier wears which helmet. */
export const HELMETS: Record<Helmet, string> = { brodie: 'brodie', adrian: 'adrian', stahlhelm: 'stahlhelm', pickelhaube: 'pickelhaube', kepi: 'soldier-1914', m1: 'm1' };

const RESTING: ClipName[] = ['idle', 'talk', 'wait', 'listen', 'look', 'talk2', 'idle', 'nod'];
const GUARDING: ClipName[] = ['breathe', 'wait', 'breathe', 'look'];

/** A quiet pose for bystander n, so that a group does not breathe in step. */
export const resting = (n: number, guard = false): ClipName => {
    const set = guard ? GUARDING : RESTING;
    return set[((n * 5 + (n >> 3)) % set.length + set.length) % set.length];
};

export const armed = (kind: string) => Object.values(soldiery).some(kinds => kinds.includes(kind)) && kind !== 'suited' && kind !== 'police' && kind !== 'medic';

/** Ground covered in a second by each gait, in metres, for a person of average height. */
export const STEP = { stroll: .8, walk: 1.1, march: 1.05, run: 2.85, charge: 2.85 } as const;

/** Metres covered in a second by a horse's walk, trot and gallop. */
export const HOOF = { walk: .96, trot: 2.74, run: 6 } as const;
/** How far a rider is lifted off the ground, in metres. */
export const SADDLE = { horse: .64, 'horse-light': .64, 'horse-dark': .64, 'horse-grey': .64, camel: .84, donkey: .3 } as const;

/** Gait and playback rate for someone moving at a given pace. */
export function gaitFor(pace: number, soldier = false): { clip: ClipName; rate: number } {
    if (pace > 2.3) return { clip: soldier ? 'charge' : 'run', rate: Math.min(pace / STEP.run, 1.7) };
    const clip = soldier ? 'march' : 'walk';
    return { clip, rate: Math.min(Math.max(pace / STEP[clip], .55), 2) };
}
