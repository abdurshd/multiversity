/* Who drives and who works in each walkable place. Positions are in scene units; the plan of every street was drawn from its own walls first. */
import type { EnvironmentId } from '../../types';
import type { Act } from './acts';
import type { Lane } from './lanes';

export interface Plan { lanes?: Lane[]; acts?: Act[] }

const HALF = Math.PI / 2;

export const PLACES: Partial<Record<EnvironmentId, Plan>> = {
    // ── 1405: carts with wheels as tall as a man, camels from the caravanserai ──
    'samarkand-day': {
        lanes: [
            { path: [[-86, 26], [-44, 28], [-29, 35], [-22, 46], [-6, 50], [8, 52], [16, 45], [20, 35], [21.6, 27], [27, 28.4], [35, 27.6], [38.4, 20], [38.6, 0], [38.4, -16]], craft: ['arba', 'camel', 'camel', 'arba-melons', 'camel'], from: .52, haste: 1.05 },
            { path: [[-14, 13], [-5, 14], [5, 13], [12.4, 17], [12, 26], [5, 31], [-3, 27], [-9, 19.6]], loop: true, craft: ['donkey', 'barrow-timur'], haste: .85 },
        ],
        acts: [
            { act: 'play', kinds: ['timurid-boy', 'timurid-girl', 'timurid-boy-b'], tints: ['#4f7f9c', '#c98a3f', '#8a5a86'], toy: 'ball', path: [[-12, 31], [-4, 34], [3, 30], [-3, 26], [-11, 27]] },
            { act: 'bearer', kind: 'timurid-man', tint: '#3c5a58', load: 'basket', path: [[-24, 20], [-6, 9.6], [8, 9.4, 3], [23, 13.4], [8, 9.8], [-6, 10.2, 2]] },
            { act: 'bearer', kind: 'timurid-man', tint: '#8a5a3c', load: 'sack', path: [[22, 21], [9, 20], [-10, 11, 3], [-23, 11], [-10, 12], [9, 21.4]] },
            { act: 'load', kinds: ['timurid-man', 'timurid-man'], tint: '#6b5846', load: 'sack', pile: [13.4, -13], cart: [18.6, -10] },
            { act: 'stand', kind: 'timurid-elder', goods: 'pots', stripe: '#1d6974', at: [-14, 5], facing: 1.35, buyers: ['timurid-woman', 'timurid-man'], street: [[-11, 24], [-10.6, -14]] },
            { act: 'sweep', kind: 'timurid-man', tint: '#7a4a34', at: [6, -23], facing: .4 },
            { act: 'cat', at: [15.6, 7], to: [25, 13], coat: '#b98a52' },
            { act: 'drift', what: 'leaves', wind: [1.6, .7], count: 14 },
            { act: 'smoke', at: [[-62, 9, 14], [58, 9, 36]] },
        ],
    },
    // ── 1776 and 1789 ──
    philadelphia: {
        lanes: [
            { path: [[-150, 47], [-60, 46], [0, 45], [60, 46], [150, 47]], craft: ['wagon-colony', 'coach'], from: .62 },
            { path: [[-52, 28.6], [-20, 27.2], [4, 28.4], [22, 27.6], [40, 27.8], [56, 28], [56, 37], [30, 41.4], [0, 38.6], [-26, 38.8], [-52, 40]], loop: true, craft: ['barrow-colony'] },
        ],
        acts: [
            { act: 'play', kinds: ['colonial-boy', 'colonial-girl', 'free-boy'], tints: ['#5d6f8a', '#a8625a', '#7f7a4c'], toy: 'hoop', path: [[-21, 16.4], [-8, 16.4], [-5, 18.6], [-8, 20], [-21, 19.8], [-23, 18]] },
            { act: 'sweep', kind: 'colonial-worker', at: [-26, 28.4], facing: 2.6 },
            { act: 'bearer', kind: 'colonial-worker', tint: '#6b5846', load: 'sack', path: [[-52, 14], [-40, 20], [-22, 22, 2], [-3, 21], [6, 13, 3], [-3, 22.4], [-22, 23.6]] },
            { act: 'pair', kinds: ['colonial-man-2', 'colonial-worker'], load: 'ladder', path: [[-30, 5], [-14, 14.6], [2, 13], [4, 24], [-12, 26], [-30, 17]] },
            { act: 'cat', at: [-9, 12.6], to: [-20, 3], coat: '#d2a066' },
            { act: 'drift', what: 'leaves', wind: [1.7, .4], count: 16 },
            { act: 'smoke', at: [[-52, 26, 14], [-52, 26, 34], [70, 26, 30], [14, 44, -34]] },
        ],
    },
    'paris-1789': {
        lanes: [{ path: [[7, 118], [6.8, 60], [6.6, 24], [5.4, 13], [.6, 7.6], [-3.8, 13.4], [-5, 24], [-5.6, 60], [-6, 118]], craft: ['wagon-paris', 'barrow-paris', 'coach-paris', 'barrow-paris'], from: .42 }],
        acts: [
            { act: 'play', kinds: ['paris-boy', 'colonial-girl', 'paris-boy'], tints: ['#8a7a5c', '#5f7f9a', '#6d5f55'], toy: 'ball', path: [[-14, 29], [-9.4, 30], [-9, 37], [-13.6, 38]] },
            { act: 'sweep', kind: 'colonial-worker', at: [15.4, 19], facing: -1.2 },
            { act: 'pair', kinds: ['sansculotte', 'colonial-worker'], load: 'ladder', path: [[14.6, 34], [14.4, 4], [13, -8], [15, -9], [16.6, 4], [16.8, 34]] },
            { act: 'bearer', kind: 'sansculotte-2', load: 'basket', path: [[-15.6, 38], [-15, 22, 3], [-9, 17], [-2, 2, 2], [-9, 18.4], [-16.6, 23]] },
            { act: 'stand', kind: 'colonial-worker', goods: 'papers', stripe: '#28406f', at: [14.4, -3], facing: -HALF, buyers: ['colonial-woman', 'sansculotte'], street: [[12.4, 24], [12.6, -11]] },
            { act: 'bay', kind: 'colonial-woman', at: [-20.2, 13], facing: HALF, up: 4.3, paint: '#7c8f86' },
            { act: 'bay', kind: 'sansculotte-2', at: [19.9, 7], facing: -HALF, up: 4.3, paint: '#8a5a44' },
            { act: 'door', at: [20.1, 14.6], facing: -HALF, paint: '#4a5f58' },
            { act: 'washing', from: [-19.6, 15.4, -6], to: [19.4, 16.2, -7.4] },
            { act: 'washing', from: [-19.6, 17, 33], to: [19.4, 16, 34.5] },
            { act: 'cat', at: [-16.8, 21], to: [-18.6, 33], coat: '#3a3734' },
            { act: 'drift', what: 'papers', wind: [.5, 1.5] },
            { act: 'smoke', at: [[-27, 31, 4], [27, 31, 22], [27, 31, -14]] },
        ],
    },
    // ── 1825: sledges on the snow ──
    'senate-1825': { lanes: [{ path: [[-140, 48], [-40, 43], [0, 40], [22, 55], [58, 112]], craft: ['sledge', 'sledge'], from: .5 }], acts: [{ act: 'sweep', kind: 'muzhik', tint: '#5d4a3a', at: [-3, 31], facing: 2.8 }, { act: 'post', kind: 'officer-1825', at: [11, 27], facing: -2.4, clips: ['look', 'breathe', 'urge'] }] },
    'senate-1825-dusk': { lanes: [{ path: [[-140, 48], [-40, 43], [0, 40], [22, 55], [58, 112]], craft: ['sledge', 'sledge'], from: .5 }], acts: [{ act: 'sweep', kind: 'muzhik', tint: '#5d4a3a', at: [-3, 31], facing: 2.8 }] },
    // ── 1860 ──
    springfield: {
        lanes: [
            { path: [[130, 41], [40, 40], [8, 38.6], [-20, 36.4], [-60, 33.4], [-130, 33]], craft: ['wagon-west', 'rider-west', 'wagon-moving'], from: .56 },
            { path: [[5.6, 32], [6, 14], [4.4, -22], [2, -40], [-3, -40], [-5.6, -22], [-5, 14], [-4, 32], [1, 35]], loop: true, craft: ['rider-west', 'barrow-colony'] },
        ],
        acts: [
            { act: 'play', kinds: ['victorian-boy', 'victorian-girl'], tints: ['#6a5a4a', '#8a4f5f'], toy: 'hoop', path: [[-12.4, 22], [-12.4, 40], [-13.4, 41], [-14, 40], [-14, 22], [-13, 21]] },
            { act: 'load', kinds: ['worker', 'worker'], tint: '#5d4a3a', load: 'sack', pile: [8, 45], cart: [15, 40] },
            { act: 'cat', at: [-9.4, 12], to: [-22, 20], coat: '#5a5148' },
            { act: 'drift', what: 'papers', wind: [.8, 1.1], count: 7 },
            { act: 'smoke', at: [[-34, 17, -8], [-34, 17, -34], [30, 19, -40]], colour: '#6d6a72' },
        ],
    },
    // ── 1914 ──
    'sarajevo-1914': {
        lanes: [
            { path: [[-120, -24.4], [-60, -24.4], [-41, -24.2], [-36, -22.2], [-41, -20.8], [-60, -20.8], [-120, -20.8]], craft: ['landau', 'barrow-cap'], from: .42 },
            { path: [[-26, -25], [-16, -25.6], [0, -25], [15, -24.6], [18.4, -22.8], [14, -20.8], [2, -21], [-10, -22.4], [-24, -22.4], [-28, -23.6]], loop: true, craft: ['barrow-cap'], haste: .8 },
        ],
        acts: [
            { act: 'play', kinds: ['boy', 'girl', 'boy'], toy: 'hoop', path: [[-2, -26.6], [12, -26.6], [15, -24.6], [11, -20], [-1, -19.4], [-4.6, -23]] },
            { act: 'sweep', kind: 'fez-man', at: [-33, -15.4], facing: 2.9 },
            { act: 'post', kind: 'soldier-1914', tint: '#8d9db0', at: [-21, -21], facing: 2.4, clips: ['present', 'look', 'urge'] },
            { act: 'bay', kind: 'headscarf-woman', at: [-27, -12.9], facing: Math.PI, up: 4.1, paint: '#7a5638' },
            { act: 'bay', kind: 'victorian-woman-3', at: [3, -12.9], facing: Math.PI, up: 4.1, paint: '#5f7a6a' },
            { act: 'cat', at: [-30.6, -26.8], to: [-44, -27.6], coat: '#b98a52' },
            { act: 'washing', from: [-18.4, 12.2, 8], to: [-9.6, 12.6, 8.6] },
            { act: 'drift', what: 'leaves', wind: [1.3, .3], count: 12 },
            { act: 'smoke', at: [[-46, 22, -6], [12, 22, -6], [22, 18, 26]] },
        ],
    },
    'berlin-1914': {
        lanes: [
            { path: [[-6.7, 230], [-6.7, 116], [-6.4, 104], [-3.9, 88], [-3.8, 20], [-3.8, -28], [-7, -40], [-20, -45], [-60, -46], [-140, -46]], craft: ['cab', 'landau-gray', 'phaeton', 'barrow-cap'], from: .62 },
            { path: [[140, -46], [60, -46], [20, -45], [8, -40.6], [4, -30], [3.9, 20], [3.9, 88], [4.4, 104], [4.5, 116], [4.5, 230]], craft: ['landau-gray', 'phaeton', 'cab'], from: .48 },
        ],
        acts: [
            { act: 'play', kinds: ['boy', 'girl'], toy: 'hoop', path: [[-13.6, -14], [-13.6, 14], [-13, 30], [-14.6, 30], [-14.8, 14], [-14.8, -14]] },
            { act: 'sweep', kind: 'cap-worker', at: [12.4, 22], facing: -.6 },
            { act: 'post', kind: 'pickelhaube', tint: '#3f4c5e', at: [0, -40], facing: 0, clips: ['present', 'look', 'urge', 'breathe'], every: 6 },
            { act: 'stand', kind: 'cap-man', goods: 'flowers', stripe: '#6a7f4c', at: [13, -14], facing: -HALF, buyers: ['victorian-woman-2', 'coat-man'], street: [[12.4, 14], [12.6, -40]] },
            { act: 'pair', kinds: ['cap-worker', 'cap-man'], load: 'ladder', path: [[-20.4, 8], [-20, -30], [-22, -32], [-23, -30], [-23, 8], [-22, 10]] },
            { act: 'drift', what: 'leaves', wind: [.4, 1.7] },
        ],
    },
    // ── 1917 ──
    'petrograd-1917': {
        lanes: [
            { path: [[0, 140], [0, 60], [0, -33]], shuttle: true, craft: ['tram'], from: .88 },
            { path: [[-90, -54], [-34, -53.4], [-16, -49], [-7, -40], [-6.2, -20], [-6, 26], [-6.4, 60], [-7, 140]], craft: ['wagon-cap', 'barrow-cap', 'sledge'], from: .5 },
        ],
        acts: [
            { act: 'sweep', kind: 'cap-worker', tint: '#4b4238', at: [-14.6, -6], facing: 1.9 },
            { act: 'load', kinds: ['worker', 'cap-worker'], tint: '#4b4238', load: 'box', pile: [16, -30], cart: [10.6, -35] },
            { act: 'pair', kinds: ['worker', 'cap-man'], load: 'chest', tint: '#4b4238', path: [[12, 27], [13, 2], [11, -20], [13.4, -21], [15.4, 2], [14.6, 27]] },
            { act: 'bay', kind: 'headscarf-woman', at: [-17.4, -10], facing: HALF, up: 4.4, paint: '#6b5a3c' },
            { act: 'cat', at: [-13.8, 3], to: [-15.6, -14], coat: '#4a4642' },
            { act: 'drift', what: 'papers', wind: [.5, 1.2] },
            { act: 'smoke', at: [[-27, 27, -10], [-27, 27, -36], [-27, 27, 8]] },
        ],
    },
    'munich-1923': {
        lanes: [{ path: [[-9, 170], [-9, 62], [-6.6, 44], [0, 36], [6.6, 44], [9, 62], [9, 170]], craft: ['barrow-cap', 'bicycle', 'barrow-cap'], from: .5 }],
        acts: [
            { act: 'sweep', kind: 'cap-worker', at: [-20, 38], facing: .8 },
            { act: 'bearer', kind: 'cap-worker', tint: '#5d4a3a', load: 'box', path: [[26, 60], [14, 42], [9, 22, 4], [15, 43], [28, 58, 6]] },
            { act: 'drift', what: 'papers', wind: [1.8, .8] },
            { act: 'smoke', at: [[-46, 62, 10], [50, 60, 12]] },
        ],
    },
    // ── 1938 to 1948 ──
    'london-1940': {
        lanes: [
            { path: [[-170, 44], [-70, 44], [0, 43], [70, 44], [170, 44]], craft: ['taxi', 'bus', 'bicycle', 'taxi'], from: .62 },
            { path: [[170, 52], [70, 52], [0, 51], [-70, 52], [-170, 52]], craft: ['bus', 'taxi', 'van'], from: .56 },
            { path: [[-170, 2.4], [-70, 2.4], [0, 2], [70, 2.4], [170, 2.4]], craft: ['bus', 'taxi'], from: .3 },
        ],
        acts: [
            { act: 'sweep', kind: 'cap-worker', at: [-8, 20], facing: 2.6 },
            { act: 'play', kinds: ['boy', 'girl', 'boy'], toy: 'ball', path: [[18, 6], [27, 9], [27, 18], [16, 19], [12, 12]] },
            { act: 'post', kind: 'police', at: [2, 38], facing: Math.PI, clips: ['present', 'look', 'urge'], every: 6 },
            { act: 'cat', at: [-16, 21], to: [-26, 30], coat: '#26241f' },
            { act: 'drift', what: 'leaves', wind: [1.8, .5] },
        ],
    },
    'berlin-1948': {
        lanes: [{ path: [[130, 30], [44, 29], [10, 30], [-6, 32], [-27, 48], [-60, 62], [-130, 84]], craft: ['truck', 'jeep', 'barrow-rubble', 'truck'], from: .62 }],
        acts: [
            { act: 'load', kinds: ['m1', 'm1'], tint: '#6f7054', load: 'sack', pile: [6, -22], cart: [13, -25] },
            { act: 'play', kinds: ['boy', 'girl', 'boy'], toy: 'ball', path: [[16, 17], [24, 18.4], [24, 23], [14, 24], [11, 20]] },
            { act: 'sweep', kind: 'cap-worker', at: [5, 9], facing: -1.8 },
            { act: 'drift', what: 'papers', wind: [1.5, .9], count: 7 },
        ],
    },
    // ── Korea ──
    'seoul-1945': {
        lanes: [
            { path: [[6.4, 150], [5.6, 60], [4.6, 24], [4.6, -26], [9, -43], [24, -50], [60, -51], [150, -51]], craft: ['jeep', 'barrow-korea', 'bicycle-post'], from: .4 },
            { path: [[-150, -53], [-60, -52], [-20, -49], [-7, -42], [-4.6, -26], [-4.4, 24], [-5.6, 60], [-6.4, 150]], craft: ['barrow-korea', 'truck', 'bicycle-post'], from: .55 },
        ],
        acts: [
            { act: 'play', kinds: ['hanbok-boy', 'hanbok-girl', 'korea-boy'], tints: ['#e6dfce', '#d9798a', '#8d8471'], toy: 'ball', path: [[8.6, 6], [11, 6.4], [11, 16], [8.8, 16.4]] },
            { act: 'bearer', kind: 'hanbok-man', load: 'bundle', path: [[-10.6, 46], [-9.6, 28, 3], [-9.4, 18], [-9, -16], [-10, -30, 4], [-10, -16]] },
            { act: 'sweep', kind: 'korea-man', at: [9.6, 21], facing: -1.4 },
            { act: 'cat', at: [10.8, 27], to: [13.4, 41], coat: '#d2a066' },
            { act: 'drift', what: 'leaves', wind: [.5, 1.6], count: 14 },
            { act: 'smoke', at: [[-22, 13, 22], [22, 13, 38], [-34, 15, -15]] },
        ],
    },
    'seoul-1983': {
        lanes: [
            { path: [[-260, 96], [-90, 96], [0, 95], [90, 96], [260, 96]], craft: ['pony', 'lada-blue', 'pony-green', 'van'], from: .6 },
            { path: [[260, 110], [90, 110], [0, 109], [-90, 110], [-260, 110]], craft: ['pony-green', 'pony', 'volga'], from: .55 },
        ],
        acts: [
            { act: 'round', kind: 'seoul-woman', path: [[-34, 52], [-12, 26, 4, 'look'], [-30, -18], [-38, -66, 8, 'think', Math.PI], [-8, -40], [6, 10, 3, 'look'], [-6, 52]] },
            { act: 'round', kind: 'seoul-man', path: [[60, 56], [34, 22], [22, -30, 4, 'look'], [44, -68, 9, 'think', Math.PI], [40, -20], [56, 20]], phase: .4 },
            { act: 'round', kind: 'police', path: [[0, 52, 6, 'look'], [0, 0, 4, 'present'], [-2, -40, 7, 'look']], phase: .7 },
            { act: 'drift', what: 'papers', wind: [1.3, .9], count: 12 },
        ],
    },
    // ── Moscow ──
    'union-square-1991': {
        lanes: [
            { path: [[-150, 40], [-40, 39.6], [0, 39], [40, 39.6], [150, 40]], craft: ['lada', 'trolleybus', 'lada-red', 'volga'], from: .6 },
            { path: [[150, 47], [40, 46.6], [0, 46], [-40, 46.6], [-150, 47]], craft: ['volga', 'van', 'lada-blue'], from: .54 },
        ],
        acts: [
            { act: 'sweep', kind: 'winter-woman', at: [-16, 1], facing: 1.2 },
            { act: 'pair', kinds: ['winter-man', 'modern-man-7'], load: 'chest', tint: '#4b4238', path: [[-22, 6], [-20, -5], [-10, -5.4], [-3, -4], [-2.6, -1.6], [-10, -2.4], [-18, 0], [-20, 6]] },
            { act: 'cat', at: [17.6, 17], to: [28, 22], coat: '#7a746a' },
            { act: 'drift', what: 'papers', wind: [1.4, .4], count: 12 },
        ],
    },
    'barricade-1991': { acts: [{ act: 'pair', kinds: ['modern-man-8', 'modern-man-1'], load: 'chest', path: [[-9, 34], [-14, 26], [-12, 9], [-4, -1], [1, -4], [2.4, -1], [-6, 3], [-15, 14], [-17, 27]] }, { act: 'bearer', kind: 'modern-man-6', load: 'box', path: [[26, 30], [14, 27], [9, 6], [2, -6, 5], [10, 7], [16, 29]] }, { act: 'drift', what: 'papers', wind: [1.2, .7], count: 14 }] },
    'reykjavik-1986': {
        lanes: [{ path: [[-170, 40], [-60, 39], [0, 38], [60, 39], [170, 40]], craft: ['volga', 'van', 'lada-red'], from: .55, haste: .8 }],
        acts: [
            { act: 'round', kind: 'police', path: [[-12, 1, 6, 'look'], [12, 1, 5, 'look']] },
            { act: 'pair', kinds: ['suit-man', 'suited'], load: 'case', path: [[26, 24], [12, 19], [-2, 9], [-9, 13], [-8, 17], [4, 23], [22, 27]] },
            { act: 'drift', what: 'leaves', wind: [2.4, .6], count: 10 },
        ],
    },
    'southwick-1944': { lanes: [{ path: [[-150, 40], [-40, 38.4], [0, 38], [40, 38.4], [150, 40]], craft: ['truck', 'jeep', 'truck'], from: .6 }], acts: [{ act: 'round', kind: 'm1', pace: 1.3, path: [[1.6, 22], [2, -4, 3, 'breathe'], [-4, -7, 6, 'look'], [-1.6, 6]] }, { act: 'drift', what: 'leaves', wind: [1.8, 1.1], count: 14 }] },
    'midway-1942': { lanes: [{ path: [[1.4, 52], [2.4, 34], [1, 10], [2.2, -3], [-3, -8], [-5.4, -2], [-4.6, 9], [-1.6, 15], [-1.8, 34], [-2, 52]], loop: true, craft: ['tug'] }], acts: [{ act: 'bearer', kind: 'sailor', tint: '#b8553f', load: 'box', path: [[10, 30], [6, 44, 4], [9, 45], [11.5, 32]] }] },
    gettysburg: { lanes: [{ path: [[-130, 84], [-50, 82.6], [0, 84], [50, 82.6], [130, 85]], craft: ['rider-union', 'rider-union', 'wagon-west'], from: .5 }], acts: [{ act: 'load', kinds: ['civilwar', 'civilwar'], tint: '#46597a', load: 'box', pile: [-4, 70], cart: [2, 64] }] },
    yorktown: { lanes: [{ path: [[-120, 36], [-40, 33], [0, 32], [40, 33], [120, 37]], craft: ['wagon-colony', 'barrow-colony'], from: .5 }], acts: [{ act: 'bearer', kind: 'colonial-free', load: 'bundle', path: [[14, 20], [8, 6, 3], [18, -8], [23, -18, 5], [19, -6], [16, 14]] }, { act: 'drift', what: 'leaves', wind: [1.2, .5], count: 12 }] },
    // ── The present and later ──
    'covid-city': {
        lanes: [{ path: [[27, 170], [27, 64], [24, 38], [16, 25], [4, 24], [-4, 33], [-4, 64], [-5, 170]], craft: ['meals', 'meals-bike', 'courier'], from: .5 }],
        acts: [
            { act: 'cat', at: [36, 26], to: [45, 38], coat: '#b98a52' },
            { act: 'bay', kind: 'modern-woman-1', at: [47, 2], facing: -HALF, up: 3.6, paint: '#4f6f64' },
            { act: 'bay', kind: 'modern-man-6', at: [-47, 24], facing: HALF, up: 3.6, paint: '#8a5a44' },
            { act: 'drift', what: 'papers', wind: [1.1, 1.4], count: 10 },
        ],
    },
    'ai-city': {
        lanes: [
            { path: [[-230, 78], [-80, 78], [0, 77], [80, 78], [230, 78]], craft: ['electric', 'electric-blue', 'ambulance', 'electric-red'], from: .6 },
            { path: [[4, 45], [9, 32], [11, 10], [9, -14], [0, -24], [-7, -14], [-4, 4], [-3, 20], [-7, 38], [-3, 46]], loop: true, craft: ['kick', 'courier', 'kick'], haste: .75 },
            { path: [[-60, 20], [-10, -16], [50, 0], [70, 50], [10, 40]], loop: true, craft: ['drone', 'drone', 'drone'] },
        ],
        acts: [
            { act: 'play', kinds: ['modern-boy', 'modern-girl', 'modern-boy-2'], toy: 'ball', path: [[30, -6], [38, -4], [38, 8], [31, 11], [27, 2]] },
            { act: 'drift', what: 'leaves', wind: [1.4, .6], count: 14 },
        ],
    },
    'ai-campus': { lanes: [{ path: [[-230, 80], [-80, 80], [0, 79], [80, 80], [230, 80]], craft: ['electric', 'electric-blue'], from: .55 }, { path: [[-50, 30], [0, -4], [48, 22], [10, 58]], loop: true, craft: ['drone', 'drone'] }], acts: [{ act: 'drift', what: 'papers', wind: [1.2, .8], count: 6 }] },
    'earth-2100': {
        lanes: [
            { path: [[-200, 62], [-70, 60], [0, 58], [70, 60], [200, 62]], craft: ['glider', 'glider-teal', 'glider'], from: .6 },
            { path: [[4.6, 44], [6.6, 26], [6.6, 4], [4, -7], [-4, -7], [-6.6, 4], [-6.6, 26], [-4.6, 44]], loop: true, craft: ['kick', 'courier', 'kick'], haste: .8 },
            { path: [[-46, -20], [0, -34], [46, -16], [40, 34], [0, 24], [-42, 36]], loop: true, craft: ['drone', 'drone', 'drone', 'drone'] },
        ],
        acts: [{ act: 'bearer', kind: 'lagos-man', load: 'basket', path: [[-16, 38], [-12, 22, 3], [-13, -4], [-18, -46, 5], [-12, -6]] }, { act: 'drift', what: 'petals', wind: [1.2, .9] }],
    },
    'mars-2150': {
        lanes: [
            { path: [[19, 4], [14, 18], [0, 25], [-15, 18], [-21, 3], [-14, -12], [0, -7], [13, -12]], loop: true, craft: ['courier', 'kick', 'courier'], haste: .8 },
            { path: [[-46, -10], [0, -26], [44, 6], [6, 38], [-34, 24]], loop: true, craft: ['drone', 'drone'] },
        ],
        acts: [{ act: 'pair', kinds: ['future-man', 'modern-man-3'], load: 'case', path: [[-20, 34], [0, 30], [18, 32], [20, 35], [0, 34], [-18, 37]] }, { act: 'drift', what: 'petals', wind: [.6, .5], count: 16 }],
    },
};
