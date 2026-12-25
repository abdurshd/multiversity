/* Who is about in each walkable place without any work to do. Whoever would stand in a wall steps out of it by himself. */
import type { EnvironmentId } from '../../types';
import type { Pastime } from './leisure';

const HALF = Math.PI / 2;

export const COMPANY: Partial<Record<EnvironmentId, Pastime[]>> = {
    'samarkand-day': [
        { does: 'hens', at: [3.5, 4] }, { does: 'hens', at: [-15, 17], count: 5 },
        { does: 'couple', kinds: ['timurid-elder', 'timurid-man'], tints: ['#c9b48a', '#3c5a58'], path: [[1, 10], [-3, 0], [-3, -13], [2, -15], [5, -2], [6, 9]] },
        { does: 'errand', kind: 'timurid-woman', tint: '#8a4a3c', path: [[16, 11], [4, 8, 4, undefined, 2.6], [-12, 8], [-9, -6, 5], [6, -7]] },
        { does: 'folded', kind: 'timurid-man', tint: '#5a4a6b', at: [-11, 8], facing: 1.9 },
    ],
    philadelphia: [
        { does: 'hens', at: [7, 17.5] }, { does: 'hens', at: [-24, 12], count: 5 },
        { does: 'read', kind: 'colonial-man-2', tint: '#4b5a48', at: [-8.6, 18.4], facing: .9 },
        { does: 'couple', kinds: ['colonial-man', 'colonial-woman'], tints: ['#5a3d33', '#6b7a8a'], path: [[2.6, 25], [2.2, 8], [1.4, -1], [-1.4, -1], [-2.4, 8], [-2.4, 25], [0, 29]] },
        { does: 'errand', kind: 'colonial-woman-3', tint: '#7a5a48', path: [[24, 24], [12, 21, 4], [3, 23], [-14, 24, 4], [2, 26]] },
        { does: 'folded', kind: 'colonial-worker', at: [10.5, 14], facing: -.9 },
    ],
    'paris-1789': [
        { does: 'read', kind: 'sansculotte', tint: '#4a5a72', at: [-4.6, 9.6], facing: 1.2 },
        { does: 'couple', kinds: ['colonial-woman', 'sansculotte'], tints: ['#8a5f52', '#5a6450'], path: [[2, 14], [2.4, 0], [1.8, -14], [-1.4, -14], [-1.8, 0], [-1.6, 13]] },
        { does: 'hens', at: [6.8, 4.6], count: 5 },
        { does: 'folded', kind: 'colonial-worker', at: [6.6, 9.8], facing: -1.5 },
    ],
    'senate-1825': [{ does: 'embers', at: [-3.4, 18], kinds: ['coat-man', 'victorian-man', 'headscarf-woman'], tints: ['#5d4a3a', '#4b5868', '#74503f'] }, { does: 'couple', kinds: ['victorian-man', 'victorian-woman'], tints: ['#4b4238', '#5d3a34'], path: [[8, 27], [12, 14], [9, 6], [6, 14]] }],
    springfield: [
        { does: 'hens', at: [6.4, 12] }, { does: 'hens', at: [-7.6, -4], count: 5 },
        { does: 'couple', kinds: ['victorian-man', 'victorian-woman'], tints: ['#4a4a58', '#7a5a68'], path: [[2, 14], [2, -8], [1, -22], [-1.6, -22], [-1.8, -8], [-1.6, 14]] },
        { does: 'read', kind: 'victorian-man-2', tint: '#5a5148', at: [-7, 8], facing: 1.1 },
        { does: 'errand', kind: 'victorian-woman-3', tint: '#6b7a5a', path: [[-7, 24], [-6.4, 2, 5, undefined, -1.4], [-6.8, -18, 4]] },
        { does: 'folded', kind: 'worker', at: [7.4, 4], facing: -1.4 },
    ],
    'sarajevo-1914': [
        { does: 'smoke', kind: 'fez-man', tint: '#5a4a42', at: [-20, -27.4], facing: .5 },
        { does: 'couple', kinds: ['coat-man', 'victorian-woman-2'], tints: ['#5a5f68', '#d8cbb2'], path: [[-24, -26.8], [-12, -27.2], [-1, -26.6], [-1, -28], [-12, -28.4], [-24, -28]] },
        { does: 'dog', path: [[-19, -20], [-14, -22.6, 4, 'sniff'], [-9, -20.6, 3, 'sniff'], [-13, -18.6, 5, 'sniff']] },
        { does: 'read', kind: 'coat-man', tint: '#4b4238', at: [-15.6, -27], facing: .2 },
    ],
    'berlin-1914': [
        { does: 'smoke', kind: 'cap-worker', tint: '#4b4a48', at: [9.4, -12], facing: -1.7 },
        { does: 'read', kind: 'coat-man', tint: '#3c4654', at: [-9.4, -11], facing: 1.4 },
        { does: 'couple', kinds: ['victorian-man-2', 'victorian-woman-3'], tints: ['#3c4654', '#c8bba0'], path: [[1.7, -8], [1.8, -30], [-1.4, -30], [-1.6, -8], [-1.5, 16], [1.6, 16]] },
        { does: 'dog', path: [[-8, -16], [-8.6, -24, 4, 'sniff'], [-10, -33, 5, 'sniff'], [-8, -28, 3, 'sniff']] },
    ],
    'petrograd-1917': [
        { does: 'embers', at: [6.4, 15], kinds: ['worker', 'headscarf-woman', 'greatcoat-1917', 'cap-worker'], tints: ['#4b4238', '#6a3b34', '#8a7d64', '#3c3f45'] },
        { does: 'embers', at: [-7.6, -9], kinds: ['greatcoat-1917', 'greatcoat-1917-b', 'cap-man'], tints: ['#8a7d64', '#83785f', '#4a4642'] },
        { does: 'smoke', kind: 'greatcoat-1917', tint: '#8a7d64', at: [-9, 14], facing: 1.3 },
        { does: 'umbrella', kind: 'coat-man', tint: '#33363c', colour: '#1c1d20', path: [[-4, 26], [-3.4, 4], [-4.6, -22, 3], [-5.4, 2]] },
        { does: 'couple', kinds: ['headscarf-woman', 'worker'], tints: ['#5c4a58', '#4b4238'], path: [[3, 18], [3.4, 0], [3, -18], [4.6, -18], [5, 0], [4.6, 18]] },
    ],
    'munich-1923': [{ does: 'smoke', kind: 'coat-man', tint: '#4a4a48', at: [-4, 26], facing: 1 }, { does: 'dog', path: [[6, 30], [10, 24, 4, 'sniff'], [5, 19, 5, 'sniff']] }],
    'london-1940': [
        { does: 'read', kind: 'suit-hat', tint: '#4a5260', at: [12, 15], facing: 1.4 },
        { does: 'smoke', kind: 'cap-man', tint: '#5d5648', at: [21, 14], facing: -1.3 },
        { does: 'couple', kinds: ['tailored-woman', 'suit-hat'], tints: ['#6a5560', '#4b4f58'], path: [[14, 19], [15.6, 6], [14, -5], [17, -6], [18.6, 6], [17.4, 19]] },
        { does: 'dog', path: [[22, 19], [27, 21, 4, 'sniff'], [32, 17, 5, 'sniff'], [25, 16, 3, 'sniff']] },
    ],
    'berlin-1948': [
        { does: 'embers', at: [-4.6, 9], kinds: ['coat-woman', 'cap-man', 'elder-coat'], tints: ['#5a4a42', '#555e45', '#4b4238'] },
        { does: 'errand', kind: 'coat-woman', tint: '#6b5a4a', path: [[4, 16], [2, 2, 4], [-8, -4], [-12, 8, 4], [-3, 14]] },
        { does: 'umbrella', kind: 'elder-coat', tint: '#4b4238', colour: '#23262b', path: [[24, 25], [10, 20], [2, 12], [-1, -2, 3], [3, 13], [12, 24]] },
        { does: 'smoke', kind: 'm1', tint: '#6f7054', at: [9.4, 12.6], facing: -2.2 },
        { does: 'dog', path: [[7, 6], [11, 1, 4, 'sniff'], [6, -4, 5, 'sniff'], [2, 1, 3, 'sniff']] },
    ],
    'seoul-1945': [
        { does: 'hens', at: [8.4, 17] }, { does: 'hens', at: [-8.6, 4], count: 5 },
        { does: 'couple', kinds: ['hanbok-woman', 'hanbok-man'], tints: ['#d8b8b0', '#e6dfd0'], path: [[2.4, 20], [2.6, 2], [2, -16], [-1, -16], [-1.4, 2], [-1, 20]] },
        { does: 'errand', kind: 'korea-woman', tint: '#c9d0c0', path: [[9, 26], [8, 8, 5], [8.6, -12, 4], [7.6, 6]] },
        { does: 'folded', kind: 'korea-man', at: [-7.6, 12], facing: 1.5 },
    ],
    'seoul-1983': [{ does: 'couple', kinds: ['seoul-woman-2', 'seoul-man'], path: [[-2, 40], [-5, 16], [-3, -20], [3, -20], [4, 16], [3, 40]] }, { does: 'read', kind: 'seoul-man', at: [-12, 30], facing: 1 }],
    'union-square-1991': [
        { does: 'embers', at: [-4, -7], kinds: ['winter-man', 'winter-woman', 'coat-man'], tints: ['#4a5560', '#7a3b3a', '#4b4238'] },
        { does: 'smoke', kind: 'winter-man-2', tint: '#3c4048', at: [4.6, -6.4], facing: -.5 },
        { does: 'couple', kinds: ['winter-woman', 'winter-man'], tints: ['#5d6a78', '#4b4238'], path: [[3, 3], [9, 8], [6, 16], [-2, 15], [-6, 8]] },
    ],
    'barricade-1991': [{ does: 'umbrella', kind: 'modern-woman-1', tint: '#5d6a78', colour: '#34507a', path: [[-22, 32], [-10, 20], [-7, 8, 5], [-12, 22]] }, { does: 'umbrella', kind: 'coat-woman', tint: '#6a4a48', colour: '#7a2f34', path: [[20, 34], [11, 20], [8, 9, 4], [14, 24]] }, { does: 'embers', at: [-1.6, 3.4], kinds: ['modern-man-9', 'modern-man-6', 'modern-man-2', 'modern-woman-6'], tints: ['#4b5058', '#6b5a48', '#5a5a48', '#7a4a48'] }, { does: 'smoke', kind: 'modern-man-7', tint: '#54504a', at: [5.6, 4], facing: -1.1 }],
    'reykjavik-1986': [
        { does: 'umbrella', kind: 'suit-man', tint: '#3c4654', colour: '#1d2026', path: [[-2, 30], [-1, 14], [-3, -1, 5], [1, 14]] },
        { does: 'umbrella', kind: 'suited', tint: '#5a5f68', colour: '#8a2f34', path: [[13, 26], [15, 14, 6], [7, 20], [3, 28]] },
        { does: 'umbrella', kind: 'suit-man', tint: '#6b5a4a', colour: '#2f4a78', path: [[-13, 24], [-5, 19], [9, 23], [-4, 27]], pace: 1.2 },
    ],
    'covid-lane': [
        { does: 'umbrella', kind: 'wuhan-woman', tint: '#8a8f92', colour: '#c23a34', path: [[-2.6, 36], [-2.2, 14], [-2, -30, 3], [2, -30], [2.4, 14], [2.6, 36]] },
        { does: 'umbrella', kind: 'wuhan-man', tint: '#2f3a4a', colour: '#20262e', path: [[2.4, -56], [2.2, -12], [2, 24, 2], [-2, 24], [-2, -12], [-2, -56]], pace: 1.6 },
        { does: 'umbrella', kind: 'wuhan-woman-2', tint: '#5a4a6a', colour: '#e0b23c', path: [[-1.6, -40], [-1.8, -8], [1.4, 8, 3], [1.6, -8], [1.4, -40]] },
    ],
    'southwick-1944': [{ does: 'smoke', kind: 'm1', tint: '#6f7054', at: [4.4, 14], facing: -.9 }],
    'covid-city': [{ does: 'phone', kind: 'modern-man-1', at: [7, 13], facing: -.6 }, { does: 'dog', path: [[-6, 14], [-10, 6, 4, 'sniff'], [-4, 1, 5, 'sniff'], [-1, 8, 3, 'sniff']], size: .76 }],
    'ai-city': [
        { does: 'phone', kind: 'modern-woman-2', at: [-6, 6], facing: 1 }, { does: 'phone', kind: 'modern-man-4', at: [13, 14], facing: -1.4 },
        { does: 'couple', kinds: ['modern-woman-4', 'modern-man-2'], path: [[1, 24], [3, 10], [1, -6], [-2, -6], [-1, 10], [-2, 24]] },
        { does: 'dog', path: [[17, 6], [21, -2, 4, 'sniff'], [16, -8, 5, 'sniff'], [13, 0, 3, 'sniff']], size: .76 },
    ],
    'ai-campus': [
        { does: 'umbrella', kind: 'modern-woman-2', colour: '#b8433a', path: [[-22, 30], [-6, 17], [-3, 2, 3], [-8, 15], [-24, 34]] },
        { does: 'umbrella', kind: 'modern-man-7', colour: '#1f2a3a', path: [[24, 34], [9, 19], [5, 4, 2], [12, 20]], pace: 1.6 },
        { does: 'umbrella', kind: 'modern-woman-5', colour: '#d8dfe2', path: [[-4, 36], [-9, 22], [-20, 12, 4], [-14, 26]] },
       { does: 'phone', kind: 'modern-woman-3', at: [-6, 10], facing: .8 }, { does: 'couple', kinds: ['modern-man-3', 'modern-woman-1'], path: [[3, 22], [4, 6], [1, -4], [-2, 6], [-1, 22]] }],
    'earth-2100': [{ does: 'couple', kinds: ['lagos-woman', 'lagos-man'], path: [[2, 24], [2.4, 6], [1, -2], [-2, 6], [-2, 24]] }, { does: 'folded', kind: 'lagos-woman-2', at: [-9, 12], facing: HALF }],
    'mars-2150': [{ does: 'couple', kinds: ['future-woman', 'future-man'], path: [[4, 14], [9, 4], [3, -4], [-5, 2], [-4, 13]] }],
};
