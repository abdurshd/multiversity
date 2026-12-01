/** The chapters as "moments" a player can pick, in historical order. Titles, hooks and
 *  roles live in the `pages-chapters-list` namespace under `chapters.<translationKey>`. */
export interface Moment {
    id: string;
    translationKey: string;
    image: string;
}

export const MOMENTS: Moment[] = [
    'timur-legacy',
    'us-independence',
    'french-revolution',
    'russian-empire',
    'lincoln-era',
    'world-war-1',
    'lenin-revolution',
    'hitler-rise',
    'world-war-2',
    'korea-destiny',
    'cold-war',
    'ussr-collapse',
    'covid-pandemic',
    'ai-revolution',
    'future-earth',
].map((id) => ({ id, translationKey: id.replace(/-/g, '_'), image: `/images/chapters/${id}/main.png` }));

/** Where a moment's card leads: straight into the game when there is one. */
export function momentHref(id: string, playable: boolean): string {
    return playable ? `/experience/${id}` : `/chapters/${id}`;
}
