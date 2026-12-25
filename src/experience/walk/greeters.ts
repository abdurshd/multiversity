import type { TFunction } from 'i18next';
import type { ClipName } from '../people/clips';
import type { EnvironmentId, FieldPoint, Murmur } from '../types';

/* People of a street whose story gives them no part: each says one short line of their time when the player comes close.
   What they say is `words.<place>.<id>` in components-experience. */

interface Greeter { id: string; kind: string; at: FieldPoint; facing: number; clip?: ClipName; tint?: string }

const greeters: Partial<Record<EnvironmentId, readonly Greeter[]>> = {
    'senate-1825': [
        { id: 'onlooker', kind: 'coat-man', at: [5.6, 14], facing: -.7, clip: 'look', tint: '#5b4a3a' },
        { id: 'mother', kind: 'headscarf-woman', at: [-3.6, 20.4], facing: 1.1, clip: 'wait', tint: '#6a4d48' },
    ],
    'senate-1825-dusk': [
        { id: 'onlooker', kind: 'coat-man', at: [5.6, 14], facing: -.7, clip: 'look', tint: '#5b4a3a' },
        { id: 'mother', kind: 'headscarf-woman', at: [-3.6, 20.4], facing: 1.1, clip: 'wait', tint: '#6a4d48' },
    ],
    'samarkand-day': [
        { id: 'paper', kind: 'timurid-elder', at: [6.4, 6.4], facing: .5, clip: 'wait', tint: '#7b6a4e' },
        { id: 'melons', kind: 'timurid-woman', at: [5.6, -9.4], facing: .6, clip: 'wait', tint: '#7d3f45' },
    ],
    'munich-1923': [
        { id: 'wages', kind: 'cloche-woman', at: [4.6, -7.4], facing: -.5, clip: 'wait', tint: '#5a4d58' },
        { id: 'shutters', kind: 'suit-hat', at: [-4.4, -15], facing: .5, clip: 'look', tint: '#4a4640' },
    ],
    'berlin-1948': [
        { id: 'counting', kind: 'cap-man', at: [5, 8.6], facing: -.3, clip: 'look', tint: '#565148' },
        { id: 'coal', kind: 'headscarf-woman', at: [4, -16], facing: -.4, clip: 'wait', tint: '#5d5a68' },
    ],
    'reykjavik-1986': [
        { id: 'photograph', kind: 'suit-man', at: [3, 13], facing: -.4, clip: 'wait', tint: '#4e5a64' },
        { id: 'ghost', kind: 'coat-woman', at: [-9.4, 1.6], facing: .6, clip: 'look', tint: '#6b5144' },
    ],
    'seoul-1983': [
        { id: 'nights', kind: 'seoul-woman', at: [-8.4, 20], facing: -.4, clip: 'wait' },
        { id: 'scar', kind: 'seoul-elder', at: [2, -22], facing: -.3, clip: 'look' },
    ],
    'covid-city': [
        { id: 'neighbour', kind: 'modern-woman-2', at: [6.4, 21], facing: -.5, clip: 'wait' },
        { id: 'shopping', kind: 'modern-man-4', at: [12, -7], facing: -.4, clip: 'look' },
    ],
    'ai-campus': [
        { id: 'cleaner', kind: 'modern-woman-6', at: [4.4, 32], facing: -.4, clip: 'wait' },
        { id: 'father', kind: 'modern-man-6', at: [-5, 12], facing: .5, clip: 'look' },
    ],
    'ai-city': [
        { id: 'bus', kind: 'modern-woman-5', at: [-4.6, 10], facing: .5, clip: 'wait' },
        { id: 'painter', kind: 'modern-man-3', at: [6, -13], facing: -.4, clip: 'look' },
    ],
    'earth-2100': [
        { id: 'street', kind: 'lagos-woman', at: [5.4, 17], facing: -.4, clip: 'wait' },
        { id: 'shade', kind: 'lagos-man', at: [-6.4, 0], facing: .5, clip: 'look' },
    ],
    'mars-2150': [
        { id: 'dust', kind: 'spacesuit', at: [1.6, 20], facing: .3, clip: 'wait', tint: '#c9c3b6' },
        { id: 'born', kind: 'spacesuit', at: [10.4, 3], facing: -.4, clip: 'look', tint: '#b9826a' },
    ],
    'western-front': [
        { id: 'larks', kind: 'stahlhelm', at: [8, 64.6], facing: -.3, clip: 'wait', tint: '#6a6e60' },
        { id: 'jam', kind: 'stahlhelm', at: [-16, 65], facing: 1.2, clip: 'look', tint: '#646857' },
    ],
    'southwick-1944': [
        { id: 'wind', kind: 'm1', at: [5, 7.4], facing: -.3, clip: 'look' },
        { id: 'letters', kind: 'm1', at: [-5, -5], facing: .5, clip: 'wait' },
    ],
    'midway-1942': [
        { id: 'count', kind: 'sailor', at: [7, 28], facing: -.5, clip: 'look', tint: '#5f7894' },
        { id: 'propellers', kind: 'sailor', at: [6.6, -9], facing: -.5, clip: 'wait', tint: '#b8a24f' },
    ],
};

/** The same people as the scripts' own murmurs, with their words in the player's language. */
export const greetersOf = (place: EnvironmentId, floor: number, t: TFunction<'components-experience'>): Murmur[] =>
    (greeters[place] ?? []).map(({ at, ...g }) => ({ ...g, at: [at[0], floor, at[1]], line: t(`words.${place}.${g.id}`) }));
