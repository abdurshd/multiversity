import { aiRevolutionScript } from './aiRevolution';
import type { ExperienceScript } from '../types';
import { russianEmpireScript } from './russianEmpire';
import { timurScript } from './timur';
import { usIndependenceScript } from './usIndependence';
import { frenchRevolutionScript } from './frenchRevolution';
import { lincolnEraScript } from './lincolnEra';
import { worldWar1Script } from './worldWar1';
import { worldWar2Script } from './worldWar2';
import { koreanWarScript } from './koreanWar';

import { leninRevolutionScript } from './leninRevolution';
import { ussrCollapseScript } from './ussrCollapse';
import { covidPandemicScript } from './covidPandemic';
import { hitlerRiseScript } from './hitlerRise';
import { coldWarScript } from './coldWar';
import { futureEarthScript } from './futureEarth';

const SCRIPTS: Record<string, ExperienceScript> = {
    'russian-empire': russianEmpireScript,
    'ai-revolution': aiRevolutionScript,
    'timur-legacy': timurScript,
    'us-independence': usIndependenceScript,
    'french-revolution': frenchRevolutionScript,
    'lincoln-era': lincolnEraScript,
    'world-war-1': worldWar1Script,
    'world-war-2': worldWar2Script,
    'korea-destiny': koreanWarScript,
    'lenin-revolution': leninRevolutionScript,
    'ussr-collapse': ussrCollapseScript,
    'covid-pandemic': covidPandemicScript,
    'hitler-rise': hitlerRiseScript,
    'cold-war': coldWarScript,
    'future-earth': futureEarthScript,
};

export function getExperienceScript(chapterId: string): ExperienceScript | null {
    return SCRIPTS[chapterId] ?? null;
}

export { hasExperience } from '../available';
