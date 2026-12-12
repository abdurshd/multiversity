import type { ExperienceScript } from '../types';
import type { EXPERIENCE_CHAPTER_IDS } from '../available';

type Chapter = typeof EXPERIENCE_CHAPTER_IDS[number];
const scripts: Record<Chapter, () => Promise<ExperienceScript>> = {
    'russian-empire': () => import('./russianEmpire').then(m => m.russianEmpireScript),
    'ai-revolution': () => import('./aiRevolution').then(m => m.aiRevolutionScript),
    'timur-legacy': () => import('./timur').then(m => m.timurScript),
    'us-independence': () => import('./usIndependence').then(m => m.usIndependenceScript),
    'french-revolution': () => import('./frenchRevolution').then(m => m.frenchRevolutionScript),
    'lincoln-era': () => import('./lincolnEra').then(m => m.lincolnEraScript),
    'world-war-1': () => import('./worldWar1').then(m => m.worldWar1Script),
    'world-war-2': () => import('./worldWar2').then(m => m.worldWar2Script),
    'korea-destiny': () => import('./koreanWar').then(m => m.koreanWarScript),
    'lenin-revolution': () => import('./leninRevolution').then(m => m.leninRevolutionScript),
    'ussr-collapse': () => import('./ussrCollapse').then(m => m.ussrCollapseScript),
    'covid-pandemic': () => import('./covidPandemic').then(m => m.covidPandemicScript),
    'hitler-rise': () => import('./hitlerRise').then(m => m.hitlerRiseScript),
    'cold-war': () => import('./coldWar').then(m => m.coldWarScript),
    'future-earth': () => import('./futureEarth').then(m => m.futureEarthScript),
};

export async function getExperienceScript(chapterId: string): Promise<ExperienceScript | null> {
    return Object.prototype.hasOwnProperty.call(scripts, chapterId) ? scripts[chapterId as Chapter]() : null;
}

export { hasExperience } from '../available';
