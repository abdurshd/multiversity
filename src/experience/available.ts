/** Chapters that have a playable 3D episode. Kept separate from the scripts so pages can check
 *  availability without pulling every episode (and three.js) into the main bundle. */
export const EXPERIENCE_CHAPTER_IDS = [
    'timur-legacy',
    'us-independence',
    'french-revolution',
    'lincoln-era',
    'world-war-1',
    'world-war-2',
    'korea-destiny',
    'russian-empire',
    'lenin-revolution',
    'hitler-rise',
    'cold-war',
    'future-earth',
    'ussr-collapse',
    'covid-pandemic',
    'ai-revolution',
] as const;

export function hasExperience(chapterId: string): boolean {
    return (EXPERIENCE_CHAPTER_IDS as readonly string[]).includes(chapterId);
}
