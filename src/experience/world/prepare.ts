/* Fetches the sets and people of the scenes that can follow, while the present one is still on. */
import { loadFigure } from '../people/models';
import { periodOf, townsfolk } from '../people/casting';
import type { useExperience } from '../store';
import type { Beat, EnvironmentId } from '../types';

const SETS: [RegExp, () => Promise<unknown>][] = [
    [/^(senate|assembly|winter-palace|fortress|siberia)/, () => import('./russia')],
    [/^(coach-house|sainte-menehould)/, () => import('./revolution/Flight')],
    [/^delaware/, () => import('./colonial/Ferry')],
    [/^(night-train|sleeping-car)/, () => import('./civilwar/NightTrain')],
    [/^(paris-1789|paris-terror|varennes|valmy|marengo)/, () => import('./revolution')],
    [/^(antietam|charleston|fords|gettysburg|springfield|washington)/, () => import('./civilwar')],
    [/^(berlin-1914|compiegne|marne|sarajevo|konopiste|western|washington-1917)/, () => import('./greatwar')],
    [/^paris-1914/, () => import('./greatwar/concorde')],
    [/^(el-alamein|london-1940|midway|normandy|southwick|channel|sudeten|harwich|scapa)/, () => import('./ww2')],
    [/^(busan|chosin|incheon|panmunjom|seoul)/, () => import('./korea')],
    [/^(london$|philadelphia|valley|versailles|yorktown)/, () => import('./colonial')],
    [/^union/, () => import('./union1991')],
    [/^observatory/, () => import('./hill/Hill')],
    [/^trebizond/, () => import('./trebizond/Harbour')],
    [/^narva/, () => import('./narva/Narva')],
    [/^viskuli-1991/, () => import('./viskuli/Viskuli')],
    [/^viskuli-hall/, () => import('./viskuli/Lodge')],
    [/^barricade/, () => import('./union1991/August')],
    [/^(berlin-1933|berlin-fire|berlin-1944|munich|reich|wolfs)/, () => import('./weimar')],
    [/^council-3000/, () => import('./future/Council')],
    [/^earth-2100/, () => import('./future')],
    [/^lagos-gate/, () => import('./future/SeaGate')],
    [/^lift/, () => import('./future/Lift')],
    [/^mars/, () => import('./mars/Olympus')],
    [/^space/, () => import('./future/Swarm')],
    [/^(ai-campus|ai-city)/, () => import('./helix')],
    [/^ai-control/, () => import('./helix/ControlRoom')],
    [/^ai-(border|cellar)/, () => import('./helix/Border')],
    [/^ai-datacenter/, () => import('./helix/DataHall')],
    [/^covid-city/, () => import('./pandemic')],
    [/^covid-lane/, () => import('./pandemic/Lane')],
    [/^covid-flat/, () => import('./pandemic/Flat')],
    [/^covid-depot/, () => import('./pandemic/Plant')],
    [/^covid-hospital/, () => import('./pandemic/Wuhan')],
    [/^covid-ward/, () => import('./pandemic/IntensiveCare')],
    [/^(berlin-1948|caribbean|cuba|reykjavik|white-house)/, () => import('./coldwar')],
];

const fetched = new Set<string>();

export function prepareSet(environment: EnvironmentId) {
    if (fetched.has(environment)) return;
    fetched.add(environment);
    for (const [name, load] of SETS) if (name.test(environment)) load().catch(() => fetched.delete(environment));
}

/** Every scene the story can go to from here. */
export function waysOn(beat: Beat): string[] {
    switch (beat.kind) {
        case 'cinematic': return [beat.next];
        case 'choice': return beat.options.map(option => option.next);
        case 'explore': return beat.hotspots.flatMap(spot => spot.advancesTo ? [spot.advancesTo] : []);
        case 'battle': return [beat.battle.onVictory, beat.battle.onDefeat];
        default: return [];
    }
}

const calmly = (work: () => void) => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(work, { timeout: 2500 });
    else setTimeout(work, 600);
};

export function prepareNext({ script, beatId }: ReturnType<typeof useExperience.getState>) {
    const beat = script?.beats[beatId];
    if (!script || !beat) return;
    calmly(() => {
        // a decision begins with a visit to its witness: its own place comes after that
        for (const id of [...beat.kind === 'choice' ? [beatId] : [], ...waysOn(beat)]) {
            const next = script.beats[id];
            if (!next || next.kind === 'ending') continue;
            prepareSet(next.environment);
            const people = 'cast' in next && next.cast ? next.cast.map(member => member.id) : [];
            if (next.kind !== 'cinematic') people.push(...new Set(townsfolk[periodOf(next.environment)].map(kind => `c-${kind}`)));
            for (const person of people) if (script.characters?.[person] || person.startsWith('c-')) loadFigure(person).catch(() => undefined);
        }
    });
}
