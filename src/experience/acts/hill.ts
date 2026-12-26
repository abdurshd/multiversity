import type { Beat } from '../types';

/**
 * The boy's hill: Ulugh Beg was born on 22 March 1394, and on this road his grandfather is still alive on his eleventh birthday.
 * The observatory he really built below Kohak, twenty years later, had an arc of forty metres in radius, cut into the rock along the line to the south.
 */
export const hill: Record<string, Beat> = {
    'hill-morning': {
        kind: 'cinematic', id: 'hill-morning', environment: 'observatory-1405', next: 'hill-walk',
        place: { title: 'A hill below Kohak', subtitle: 'Samarkand · 22 March 1405' },
        shots: [
            { path: [[31, 11, 41], [22, 8.4, 34]], lookPath: [[-4, -4, -40], [-8, -6, -60]], duration: 8, fov: 48 },
            { path: [[6.6, 3.2, 19.4], [5.6, 2.9, 17.6]], lookPath: [[1.4, 1.9, 11]], duration: 7, fov: 42 },
        ],
        narration: [
            { speaker: 'The Chronicle', text: 'The first day of spring. Ulugh Beg is eleven today, and his grandfather has asked him what he wants. He wanted neither a horse nor a falcon.', hold: 3.6 },
            { speaker: 'The Chronicle', text: 'He wanted a hill. Now he has one, with forty diggers, one astronomer and a sack of lime.', hold: 3.2 },
        ],
    },
    'hill-walk': {
        kind: 'explore', id: 'hill-walk', environment: 'observatory-1405',
        place: { title: 'The boy’s hill', subtitle: 'Samarkand · Navroʻz 1405' },
        prompt: 'A birthday present forty metres deep',
        camera: { position: [5, 6.4, 38], target: [0, 2, -10] },
        deeds: [{
            id: 'slab', at: [11.4, .04, 19.6], verb: 'Pick up the marked slab', carry: { thing: 'slab', to: [1.6, .04, 14.2], verb: 'Set it on the line' }, flag: 'first-degree', name: 'Ulugh Beg',
            reply: 'That is one degree. Sit down beside it! The sun needs two days and a half to walk past you.',
        }],
        murmurs: [
            { id: 'digger', kind: 'timurid-man', at: [-6.2, .04, 1.6], facing: 1.9, clip: 'wait', tint: '#8d5a3c', line: 'I have dug wells, graves and moats. Never a hole for the sun.' },
            { id: 'spoon', kind: 'timurid-woman', at: [-13.4, .04, 13.6], facing: -2.6, clip: 'wait', tint: '#8a3f5c', line: 'Nobody may leave the pot. Whoever stops stirring gets no wish.' },
        ],
        hotspots: [
            { id: 'hl-boy', person: true, icon: '👦', position: [2.7, 2.6, 11.9], label: 'Ulugh Beg', title: 'As long as an arm', description: 'On the astrolabe in the palace, he says, a degree is as thick as a fingernail. On this hill it will be as long as your arm. You cannot be a little wrong any more. You can only be right or wrong.' },
            { id: 'hl-master', person: true, icon: '📐', position: [-2.9, 3, 16.9], label: 'The astronomer', title: 'The shortest shadow', description: 'He has followed the shadow of the plumb line since dawn. Where it is shortest lies noon, and noon points south. If this line is out by a hair, he says, every star in the book will be out by a field.' },
            { id: 'hl-cut', icon: '⛏', position: [0, .4, 8], label: 'The cut', title: 'Half in the rock', description: 'The arc is part of a circle forty metres in radius. Half of it has to go down into the hill, or the house around it would stand higher than any minaret in the city. Nobody wants to explain that to the Emir.' },
            { id: 'hl-sumalak', person: true, icon: '🥣', position: [-16.3, 2.7, 8.5], label: 'The women at the cauldron', title: 'Sumalak', description: 'It has been stirred since last night: sprouted wheat, flour, oil, and nothing sweet. By morning it is sweet all the same. On the bottom lie small stones, so that it does not burn. Whoever finds one in the bowl may make a wish.' },
            { id: 'hl-city', icon: '🕌', position: [-26, 6, -120], label: 'Samarkand', title: 'Under your thumb', description: 'From up here everything the Emir has built fits under your thumb: the great mosque, the gates, the gardens. The boy has tried it too. Then he held his thumb up to the sun.' },
            { id: 'hl-treasurer', person: true, icon: '🧾', position: [14.8, 3, 15.5], label: 'The treasurer', title: 'Out of breath', description: 'He has climbed the hill on foot with the book under his arm. The city wall needs a tower on the east side, and it needs stone as well. What, he asks, should he write down for this hill?', advancesTo: 'hill-choice' },
        ],
    },
    'hill-choice': {
        kind: 'choice', id: 'hill-choice', environment: 'observatory-1405',
        title: 'The Boy’s Hill · Navroʻz 1405', prompt: 'The Emir has told the treasurer to ask his scribe, because scribes know what will be remembered. What is the hill to be?',
        camera: { position: [7.4, 4.4, 26.4], target: [1, 2, 6] },
        options: [
            { id: 'arc', label: 'Cut the arc into the rock', icon: '☀️', description: 'Forty men for three years, and in the end a wall that measures the sun. Nobody can eat it.', effects: { freedom: 8, strength: -4 }, flags: ['hill-arc'], next: 'hill-arc' },
            { id: 'school', label: 'Build the school first', icon: '📚', description: 'A trench cannot do sums. First send for people who can, from Bursa, Kashan and Herat, and let them quarrel here.', effects: { diplomacy: 8, freedom: 4 }, flags: ['hill-school'], next: 'hill-school' },
            { id: 'wall', label: 'Give the stone to the wall', icon: '🏰', description: 'The city needs its tower. The boy will get a falcon after all.', effects: { strength: 9 }, flags: ['hill-wall'], next: 'hill-wall' },
        ],
    },
    'hill-arc': {
        kind: 'cinematic', id: 'hill-arc', environment: 'observatory-1405', next: 'heir-choice',
        place: { title: 'The boy’s hill', subtitle: 'Autumn 1405' },
        shots: [
            { path: [[17, 14, 27], [11, 11, 22]], lookPath: [[0, -4, -12], [0, -7, -16]], duration: 8, fov: 50 },
            { path: [[1.2, 4.6, -25], [.6, 3.4, -21.5]], lookPath: [[.2, -5.4, -9]], duration: 8, fov: 52 },
        ],
        narration: [
            { speaker: 'The Chronicle', text: 'By autumn a man can disappear in the cut. Two bands of marble run down into the hill, with a line of brass for every degree.', hold: 3.4 },
            { speaker: 'The Chronicle', text: 'At noon a spot of sunlight, no bigger than a coin, lies on the stone. The boy marks its edge and writes the date beside it. The Emir watches him and for once asks for nothing.', hold: 3.8 },
        ],
    },
    'hill-school': {
        kind: 'cinematic', id: 'hill-school', environment: 'observatory-1405', next: 'heir-choice',
        place: { title: 'The boy’s hill', subtitle: 'Autumn 1405' },
        shots: [
            { path: [[15, 6.4, -9], [11, 5, -6.6]], lookPath: [[-1, 1.2, 8]], duration: 8, fov: 46 },
            { path: [[-9.4, 3.2, 1.6], [-7.6, 2.9, 1.8]], lookPath: [[2, 1.5, 6.4]], duration: 7, fov: 42 },
        ],
        narration: [
            { speaker: 'The Chronicle', text: 'The cut stays shallow. Beside it, on carpets, sit twenty boys: the sons of tile cutters and of amirs, in the order in which they can reckon.', hold: 3.6 },
            { speaker: 'The Chronicle', text: 'In the third week one of them tells the prince that his sum is wrong. Everybody holds his breath. Ulugh Beg counts again, and moves down one place.', hold: 3.6 },
        ],
    },
    'hill-wall': {
        kind: 'cinematic', id: 'hill-wall', environment: 'observatory-1405', next: 'heir-choice',
        place: { title: 'The boy’s hill', subtitle: 'April 1405' },
        shots: [
            { path: [[21, 6, 24], [17, 4.8, 20]], lookPath: [[9, 1.8, 0], [10, 1, -14]], duration: 8, fov: 46 },
            { path: [[7.4, 3, 17.6], [6.2, 2.7, 16.2]], lookPath: [[2, 1.6, 11]], duration: 7, fov: 40 },
        ],
        narration: [
            { speaker: 'The Chronicle', text: 'The camels carry the marble down to the east gate, one slab on each side. The mason turns the lines inwards, because he does not know what they are.', hold: 3.6 },
            { speaker: 'The Chronicle', text: 'The circle of lime lasts until the first rain. The boy winds up the string and keeps it.', hold: 3.2 },
        ],
    },
};
