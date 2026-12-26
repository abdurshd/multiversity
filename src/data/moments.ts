/** The chapters as "moments" a player can pick, in historical order. Titles, hooks and
 *  roles live in the `pages-chapters-list` namespace under `chapters.<translationKey>`. */
export interface Moment {
    id: string;
    translationKey: string;
    image: string;
    year: number;
}

export const MOMENTS: Moment[] = [
    { id: 'timur-legacy', year: 1405 },
    { id: 'us-independence', year: 1776 },
    { id: 'french-revolution', year: 1789 },
    { id: 'russian-empire', year: 1825 },
    { id: 'lincoln-era', year: 1861 },
    { id: 'world-war-1', year: 1914 },
    { id: 'lenin-revolution', year: 1917 },
    { id: 'hitler-rise', year: 1923 },
    { id: 'world-war-2', year: 1938 },
    { id: 'korea-destiny', year: 1945 },
    { id: 'cold-war', year: 1962 },
    { id: 'ussr-collapse', year: 1991 },
    { id: 'covid-pandemic', year: 2020 },
    { id: 'ai-revolution', year: 2032 },
    { id: 'future-earth', year: 2100 },
].map(({ id, year }) => ({ id, year, translationKey: id.replace(/-/g, '_'), image: `/film/${id}-card.webp` }));

/** Footage of the episode, and the still that stands in for it until it runs. Both are filmed in the game. */
export const filmOf = (id: string) => ({ film: `/film/${id}.webm`, picture: `/film/${id}.webp` });
