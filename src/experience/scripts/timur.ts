/* The Timur's Legacy interactive episode: Samarkand 1404 → four realities. */
import type { ChoiceBeat, ExperienceScript } from '../types';
import { harbour } from '../acts/harbour';
import { hill } from '../acts/hill';

const khanCrisis: ChoiceBeat = {
    kind: 'choice',
    id: 'khan-crisis',
    environment: 'samarkand-day',
    cast: [
        { id: 'timur', position: [-1.4, 0.13, 44.9], facing: 0.15, pose: 'command' },
        { id: 'shahrukh', position: [2.8, 0.13, 46.1], facing: -0.75, pose: 'idle' },
    ],
    title: 'The Revolt of the Steppe Khans · 1406',
    prompt: 'The khans at Sygnak refuse to recognize Shah Rukh. How will the court answer?',
    camera: { position: [1.7, 4.1, 58.4], target: [0.1, -0.5, 47] },
    options: [
        {
            id: 'negotiate',
            label: 'Negotiate with the khans',
            icon: '🤝',
            description:
                'Offer the khans titles and a place in the new order in exchange for their allegiance.',
            effects: { diplomacy: 10, freedom: 3 },
            flags: ['khans-negotiated', 'succession-secured'],
            next: 'succession-golden',
        },
        {
            id: 'crush',
            label: 'March on Sygnak',
            icon: '⚔️',
            description:
                'The law must also be seen to have teeth. Ride out and break the revolt before it spreads through the tumens.',
            effects: { strength: 6, chaos: 4 },
            flags: ['khans-crushed'],
            next: 'revolt-battle',
        },
    ],
};

/** Places on the building site and on the ice are given in metres: [x, z, radius]. */
const METRE = 1.8;
const block = ([x, z, r]: [number, number, number]): [number, number, number] => [x * METRE, z * METRE, r * METRE];
const SITE: [number, number, number][] = [
    // the pit and the earth thrown out of it
    [-12.7, -4.5, 2.1], [-10, -4.5, 2.1], [-7.3, -4.5, 2.1], [-12.7, -7.6, 2.1], [-10, -7.6, 2.1], [-7.3, -7.6, 2.1], [-16.8, -4, 2], [-17.4, -7.6, 2.2], [-12.4, -11.6, 2.2], [-8.6, -11.4, 1.7], [-16.2, -10.8, 2],
    // the Emir's litter and his guards
    [-2.9, -6, 1.9], [-4.6, -3.4, .6], [-4.2, -8.6, .6], [-1, -8.3, .5],
    // tile cutters, kiln, elephant, the table with the plan, bricks and pillars
    [9.4, 6, 1], [12, 6.5, 1], [10.3, 8.4, 1], [9.1, 5.1, .5], [13.1, 6.2, .5], [5.4, 7.2, .5], [14.4, -2.6, 2], [12, -3.6, 1], [14.8, -.4, .7], [8.6, -10.8, 2.5], [1.6, -13.4, 1.4], [-15.2, 5.6, 1.9], [17.2, -9, 2], [-2, -14.2, 1.7], [17.2, 7.6, 2.6], [15.3, 7.2, .5],
];
const ICE: [number, number, number][] = [
    [-6.4, .4, 2.5], [7.2, -4.6, 2.8], [-7.4, -11, 3], [6.8, -15.4, 2.4], [-6, -20.6, 2], [-3.7, -14, 1.8], [-2.2, -7.4, .5],
    [6.2, 11, 1.8], [-5.6, 10.9, .9], [-4.9, 9.6, .5], [-6.4, 10, .5], [-7.1, 11.2, .5], [8.3, 9.3, .5], [2.9, 12.3, .5],
];
const ROOF: [number, number, number][] = [[-5.6, 4.4, 2], [-3.4, 5.2, .5], [-5.8, -.6, 1.1], [-4.4, -.6, 1.1], [1.9, 1.1, .9], [-2.6, 1.2, .5], [.2, -4.1, .5], [1.35, -3.7, .45], [-.75, -3.5, .45], [-6.6, 1.1, .5]];

export const timurScript: ExperienceScript = {
    chapterId: 'timur-legacy',
    title: "The Iron Emir's Last Campaign",
    era: 'Samarkand · 1404 AD',
    startBeat: 'intro',
    initialStats: { chaos: 20, freedom: 40, diplomacy: 50, strength: 65 },
    defaultEnding: 'historical-fragmentation',
    memories: [
        { when: 'camels-watered', text: 'The camel drivers of the square told it for years: on the day the council met, somebody from the court carried water to their animals.' },
        { when: 'letter-early', text: 'The courier of that winter lived to be old. He liked to tell how the Emir had broken the seal with his own thumb.' },
        { when: 'letter-late', text: 'The courier of that winter never forgave himself the hours he lost on the ice. By the time he came, others had to read the letter aloud.' },
        { when: 'tiles-brought', text: 'High on the great mosque one blue star has your name scratched on its back. Nobody will ever see it. The tile cutters thought you should know.' },
        { when: 'crafts-free', text: 'The great gate stayed unfinished for years. But in Shiraz and in Damascus there were houses with a blue star over the door, and people there knew where it came from.' },
        { when: 'crafts-paid', text: 'Behind the great mosque grew a quarter where five languages were spoken in one street. The children spoke a sixth, made of all the others.' },
        { when: 'crafts-kept', text: 'The great mosque had been built too fast. Within a few years bricks were falling on the people at prayer. The men who had laid them could have said why.' },
        { when: 'page-read', text: 'Khalil Sultan forgave his grandfather. He never forgave the scribe who had read out the page.' },
        { when: 'queen-spoke', text: 'There was no child. Saray Mulk Khanum had known that very well. But Shad Mulk lived, and Khalil loved her as long as he lived.' },
        { when: 'page-torn', text: 'One page is missing from the marriage book of that year. You can still feel the edge where it was torn out.' },
        { when: 'stone-laid', text: 'The heap of stones by the river is still there. Shepherds call it a grave, though nobody lies in it. One stone was taken away again. It was yours.' },
        { when: 'boy-flattery', text: 'Ulugh Beg grew up to trust no chronicle. He preferred the sky, because nobody could give it orders.' },
        { when: 'boy-measure', text: 'On a hill outside Samarkand, Ulugh Beg built an arc of stone forty metres in radius and measured the stars: one thousand and eighteen. When people asked him why, he said that somebody had once told him to write only what can be counted.' },
        { when: 'boy-asked', text: 'Among Ulugh Beg\'s papers lay a child\'s page about his grandfather. It held one sentence, crossed out three times.' },
        { when: 'ships-asked', text: 'The Genoese kept the letter that promised open markets. A hundred years later their lawyers were still quoting it.' },
        { when: 'ships-forced', text: 'In Pera they remembered the letter longer than the war. Every family had packed a chest that night.' },
        { when: 'kings-told', text: 'In Paris a clerk laid the Emir\'s letter in a chest with the treaties. It is still there: a narrow strip of paper, in Persian, and very polite.' },
        { when: 'hill-arc', text: 'The first slab of the arc is out by the width of a hair. Ulugh Beg found the mistake himself, and all his life he subtracted it from every star.' },
        { when: 'hill-school', text: 'Qadi Zada came from Bursa and al-Kashi from Kashan. Al-Kashi wrote home to his father about a city whose ruler could be argued with, as long as one brought numbers.' },
        { when: 'hill-wall', text: 'The tower at the east gate fell in a later siege. In the rubble lay marble with fine lines on it, and no mason could say what they were for.' },
        { when: 'first-degree', text: 'On the hill below Kohak lies a slab with the print of a thumb in its mortar. Scribes have softer thumbs than masons.' },
        { when: 'ships-hired', text: 'The Genoese captain kept two contracts in one chest. When people asked him which side he had sailed for, he said: the one that landed.' },
        { when: 'ships-built', text: 'On the Black Sea they still built low boats with a door in the stern a hundred years later. The best ones had an eight-pointed star on the bow, and nobody knew why.' },
        { when: 'ships-bridged', text: 'Since that spring no commander lets his men walk in step over a bridge. In Trebizond they say that the sea taught them that.' },
        { when: 'horse-aboard', text: 'The first horse on the water was a grey one. In the army register it says that he followed the Emir. In the margin, in small letters, it says: oats.' },
    ],

    characters: {
        timur: {
            id: 'timur', name: 'Emir Timur', role: 'Conqueror, founder of the Timurid Empire',
            face: '/images/chapters/timur-legacy/faces/emir-timur.webp',
            outfit: 'emir', skin: '#8a5332', robe: '#6b5a2c', accent: '#c9973a',
        },
        shahrukh: {
            id: 'shahrukh', name: 'Shah Rukh', role: "Timur's son, governor of Herat",
            face: '/images/chapters/timur-legacy/faces/shahrukh.webp',
            outfit: 'prince', skin: '#bc8351', robe: '#24477a', accent: '#d9a441',
        },
        'pir-muhammad': {
            id: 'pir-muhammad', name: 'Pir Muhammad', role: "Timur's grandson and chosen heir",
            face: '', outfit: 'prince', skin: '#a46d4f', robe: '#71454b', accent: '#b89565',
        },
        'ulugh-beg': {
            id: 'ulugh-beg', name: 'Ulugh Beg', role: "Timur's grandson, future astronomer-king",
            face: '/images/chapters/timur-legacy/faces/ulugh-beg.webp',
            outfit: 'scholar', skin: '#a96a44', robe: '#5b2a4a', accent: '#2ab3a6',
        },
    },

    beats: {
        // ── ACT I: Samarkand ──────────────────────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'samarkand-day',
            next: 'mosque-site',
            cast: [
                { id: 'timur', position: [0, 0, 13], facing: 0.08, pose: 'command' },
                { id: 'shahrukh', position: [-2.5, 0, 12], facing: 0.37, pose: 'idle' },
                { id: 'ulugh-beg', position: [2.48, 0, 12], facing: -0.39, pose: 'think' },
            ],
            shots: [
                { path: [[-21, 17, 29], [-10, 9.5, 18]], lookPath: [[24, 10, -20], [28, 8, -24]], duration: 8, fov: 51 },
                { path: [[1.46, 2.67, 19.15], [.22, 2.29, 15.1]], lookPath: [[0, 1.53, 13], [0, 1.96, 13]], duration: 6, fov: 41 },
                { path: [[16, 5, -17], [23, 8, -24]], lookPath: [[43, 14, -43], [43, 17, -43]], duration: 7, fov: 54 },
                { path: [[11, 6, 25], [7, 4, 20]], lookPath: [[0, 2, 13]], duration: 6, fov: 50 },
                { path: [[9, 12, 34], [4, 10, 29]], lookPath: [[0, 4, -12]], duration: 7, fov: 54 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Samarkand, 1404. Silk Road merchants cross the capital of an empire stretching from Delhi to Damascus.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'The city belongs to Amir Timur. At sixty-eight, he has spent four decades on campaign and is preparing to ride again.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'Architects raise one last monument above the city as soldiers gather beyond the walls.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'In 1405 Timur marched toward Ming China, fell ill at Otrar and died. His heirs fought over the empire he left behind.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'Tonight the army still waits. Walk the city, then advise the Emir at his war council.', hold: 3 },
            ],
        },

        'mosque-site': {
            kind: 'explore',
            id: 'mosque-site',
            environment: 'bibi-khanym-1404',
            place: { title: 'The Great Mosque', subtitle: 'Samarkand · Autumn 1404' },
            prompt: 'You keep the Emir\'s register. By noon he wants two numbers: how many hands, and how many days until the gate stands.',
            camera: { position: [4, 9, 32], target: [0, 6, -30] },
            walk: { player: 'witness', start: [3.6, 2.7, 19.4], facing: Math.PI, bounds: [-31, 30.4, -24.6, 21.8], blocks: SITE.map(block) },
            deeds: [{
                id: 'tiles', at: [26.6, 3.9, -.3], verb: 'Take the tiles',
                carry: { thing: 'tiles', to: [9.7, 2.7, 13], verb: 'Set them down' },
                flag: 'tiles-brought', name: 'Tile cutter from Isfahan',
                reply: 'Gently. This one is the eye of the star. If it breaks, the other eleven are wrong.',
            }],
            murmurs: [
                { id: 'works-lime', kind: 'timurid-man', at: [-5.4, 2.7, 15.6], facing: .6, clip: 'wait', tint: '#8d5a3c', line: 'Night shift again. My wife says I married the wall.' },
                { id: 'works-pillar', kind: 'timurid-elder', at: [22.4, 2.7, 4.4], facing: -1.4, clip: 'look', tint: '#b7a27a', line: 'Four hundred and eighty pillars. I have dreamed of every one.' },
                { id: 'works-boy', kind: 'boy', at: [-14, 2.7, 6], facing: 2.8, clip: 'look', tint: '#a98a5c', line: 'Yesterday he threw them a whole roast sheep. I got a rib.' },
            ],
            hotspots: [
                {
                    id: 'works-pit', icon: '⛏', position: [-13.6, 3.1, -1.4], label: 'The pit',
                    closeUp: { path: [[-5.4, 7.6, 3.4]], lookPath: [[-17.4, 1.6, -12]], duration: 1 },
                    title: 'A gate torn down',
                    description: 'The first gate stood here. The Emir came home from the war, looked up and called it low. The men who had built it paid with their lives. Now his litter stands at the edge from early morning. When the digging goes well, he has meat and coins thrown down to them.',
                },
                {
                    id: 'works-elephants', person: true, icon: '🐘', position: [9.6, 3.1, -14.6], label: 'The elephants',
                    closeUp: { path: [[5.6, 6.4, -10.4]], lookPath: [[15.6, 5.6, -20]], duration: 1 },
                    title: 'Stone that walks',
                    description: 'Ninety-five elephants pull marble from the quarries. They came from Delhi with the army, and so did their driver. He says they cannot sleep in the cold. Nobody has told him when he may go home, and he has stopped asking.',
                },
                {
                    id: 'works-tiles', person: true, icon: '🔷', position: [14.8, 3.1, 7.4], label: 'The tile cutters',
                    closeUp: { path: [[11.4, 6.6, 5]], lookPath: [[18.4, 3, 12.4]], duration: 1 },
                    title: 'One star, five cities',
                    description: 'Masters from Shiraz, Isfahan, Tabriz, Aleppo and Damascus cut one star between them. They share a drawing and hardly a word. None of them was asked whether he wanted to come. On the back of a tile, where nobody will look, one of them scratches the name of his street.',
                },
                {
                    id: 'works-master', person: true, icon: '📐', position: [3.2, 3.1, -21], label: 'The master builder',
                    closeUp: { path: [[8.6, 6.8, -16.8]], lookPath: [[1.8, 4.6, -26]], duration: 1 },
                    title: 'The count',
                    description: 'Five hundred men in the quarries, two hundred stone cutters here in the court. The master runs his thumb down your list. The gate can stand by spring, he says, if nobody leaves. And if you asked them, most of them would.',
                    advancesTo: 'crafts-choice',
                },
            ],
        },

        'crafts-choice': {
            kind: 'choice',
            id: 'crafts-choice',
            environment: 'bibi-khanym-1404',
            title: 'The Register · The Great Mosque',
            prompt: 'The Emir holds out his hand for your list. What does it say about the craftsmen?',
            camera: { position: [6.4, 7.2, 4], target: [-4.6, 4.6, -11.4] },
            options: [
                {
                    id: 'free-crafts', label: 'Let them go who want to', icon: '🚪',
                    description: 'Write that free men can finish the work. Many will leave before winter, and the gate will be late.',
                    effects: { freedom: 10, strength: -3 }, flags: ['crafts-free'], next: 'crafts-free',
                },
                {
                    id: 'pay-crafts', label: 'Pay them as masters', icon: '🪙',
                    description: 'Wages from the war chest, and their families sent for. The treasurer will not forgive you.',
                    effects: { diplomacy: 8, strength: -4 }, flags: ['crafts-paid'], next: 'crafts-wages',
                },
                {
                    id: 'keep-crafts', historical: true, label: 'Keep them all, day and night', icon: '🔥',
                    description: 'Torches, double shifts, and nobody leaves before the gate stands. The Emir wants to see it with his own eyes.',
                    effects: { strength: 8, chaos: 5 }, flags: ['crafts-kept'], next: 'crafts-kept',
                },
            ],
        },

        'crafts-free': {
            kind: 'cinematic',
            id: 'crafts-free',
            environment: 'bibi-khanym-1404',
            next: 'feast',
            shots: [
                { path: [[8.6, 6.2, 19], [7.4, 6, 15]], lookPath: [[-1, 5.4, -4]], duration: 7, fov: 48 },
                { path: [[-17, 13, 34], [-12, 16, 40]], lookPath: [[2, 14, -52]], duration: 8, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'By evening they are walking out through the gap in the wall. They take what they can carry: a hammer, a blanket, a child asleep on a shoulder.', hold: 3 },
                { speaker: 'The Chronicle', text: 'A third of them stay. A master from Shiraz says he wants to see his dome closed first. The Emir looks at the empty scaffold and does not speak to you for a week.', hold: 3.2 },
            ],
        },

        'crafts-wages': {
            kind: 'cinematic',
            id: 'crafts-wages',
            environment: 'bibi-khanym-1404',
            next: 'feast',
            shots: [
                { path: [[7.4, 6.6, -8.2], [5.6, 6.1, -9.4]], lookPath: [[1.6, 4.4, -16]], duration: 7, fov: 46 },
                { path: [[27, 7, -7.4], [21.6, 6.2, -9.6]], lookPath: [[5, 4.4, -16.6]], duration: 8, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The queue reaches back to the pillars. For the first time their names stand next to a sum of silver and not next to a number of bricks.', hold: 3 },
                { speaker: 'The Chronicle', text: 'Some send the money home. Some send for their wives. An old stone cutter from Delhi bites the coin, laughs and goes back to work.', hold: 3 },
            ],
        },

        'crafts-kept': {
            kind: 'cinematic',
            id: 'crafts-kept',
            environment: 'bibi-khanym-1404',
            next: 'feast',
            shots: [
                { path: [[24, 22, 36], [17, 18, 27]], lookPath: [[2, 22, -66]], duration: 8, fov: 52 },
                { path: [[-3.4, 7.6, 3.2], [-6.4, 7, 1.4]], lookPath: [[-18, 1.6, -11]], duration: 7, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The torches burn until morning. From the city it looks as if the mosque were on fire.', hold: 3 },
                { speaker: 'The Chronicle', text: 'The walls rise faster than the mortar can dry. An old mason lays his ear against the brick and shakes his head. They tell him to climb down.', hold: 3 },
            ],
        },

        feast: {
            kind: 'cinematic',
            id: 'feast',
            environment: 'samarkand-day',
            place: { title: 'Kan-i Gil', subtitle: 'The meadow outside Samarkand · Autumn 1404' },
            next: 'prince-choice',
            shots: [
                { path: [[15, 8.4, 66], [9.4, 6.2, 61]], lookPath: [[-1, 3.4, 30]], duration: 8, fov: 52 },
                { path: [[1.7, 2.9, 48.3], [1.1, 2.5, 48]], lookPath: [[-.1, 1.36, 46.9]], duration: 7, fov: 42 },
                { path: [[1, 2.6, 50.2], [1.7, 2.5, 49.2]], lookPath: [[2.8, 1.9, 46]], duration: 7, fov: 42 },
                { path: [[2, 2.5, 48.3], [1.6, 2.4, 47.8]], lookPath: [[0, 1.95, 45.3]], duration: 6, fov: 42 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The whole court has moved into tents outside the walls. An envoy from Castile tries to count them. He writes down a number, crosses it out and writes a larger one.', hold: 3 },
                { speaker: 'The Chronicle', text: 'The Emir plays the great chess, eleven squares by ten, with camels, giraffes and siege engines. They say he named his son Shah Rukh after a move.', hold: 3 },
                { speaker: 'The Chronicle', text: 'The young man beside him is his grandson, Khalil Sultan. At Delhi, still a boy, he captured an elephant. This autumn he has done something braver. He has married without asking.', hold: 3.2 },
                { speaker: 'Emir Timur', text: 'Scribe. You keep the marriage book. Is her name in it?', hold: 3 },
            ],
        },

        'prince-choice': {
            kind: 'choice',
            id: 'prince-choice',
            environment: 'samarkand-day',
            title: 'The Marriage Book · Kan-i Gil',
            prompt: 'Her name is Shad Mulk, and she is nobody\'s daughter. The Emir\'s hand lies flat on the board. Everybody looks at you.',
            camera: { position: [2.4, 3.5, 54.4], target: [0, .8, 46.4] },
            options: [
                {
                    id: 'read-page', label: 'Read out the page', icon: '📖',
                    description: 'The name is there, and the writing is yours. Khalil will be punished, and she with him.',
                    effects: { strength: 5, chaos: 4 }, flags: ['page-read'], next: 'explore-city',
                },
                {
                    id: 'queen-speaks', historical: true, label: 'Look to Saray Mulk Khanum', icon: '👑',
                    description: 'The first lady of the court seldom asks for anything. If she says the girl is with child, even the Emir will wait.',
                    effects: { diplomacy: 8, freedom: 3 }, flags: ['queen-spoke'], next: 'explore-city',
                },
                {
                    id: 'tear-page', label: 'Say the book is empty', icon: '✂️',
                    description: 'You will have to tear out the page before evening. Then Khalil owes you her life, and you owe him your silence.',
                    effects: { freedom: 6, chaos: 6 }, flags: ['page-torn'], next: 'explore-city',
                },
            ],
        },

        'explore-city': {
            kind: 'explore',
            id: 'explore-city',
            environment: 'samarkand-day',
            cast: [
                { id: 'timur', position: [1, 0, 14], facing: 0.27, pose: 'idle' },
                { id: 'shahrukh', position: [-2, 0, 13], facing: 0.4, pose: 'idle' },
                { id: 'ulugh-beg', position: [4, 0, 13], facing: -0.15, pose: 'think' },
            ],
            prompt: 'Walk through Samarkand. The war council awaits.',
            camera: { position: [13, 23, 43], target: [0, 4, -3] },
            deeds: [{
                id: 'water', at: [-5, 0, 5.4], verb: 'Draw water', hold: 1.2,
                carry: { thing: 'jar', to: [-8.2, 0, 27.8], verb: 'Hand over' },
                flag: 'camels-watered', name: 'Yusuf\'s brother',
                reply: 'Eight days on the road from Bukhara, and nobody thought of the camels. God reward you.',
            }],
            hotspots: [
                {
                    id: 'registan',
                    position: [0, 4, -18],
                    label: 'Registan Square',
                    closeUp: { path: [[3, 7.3, -6]], lookPath: [[0, 3.2, -28]], duration: 1 },
                    icon: '🕌',
                    title: 'The Registan',
                    description:
                        'The heart of the city. Merchants from Cathay, Persia and the Rus trade under the gaze of madrasahs sheathed in lapis tile. Every brick was paid for by conquest — Timur deported the finest artisans of every city he broke.',
                },
                {
                    id: 'mosque',
                    position: [48, 6, -44],
                    label: 'Bibi-Khanym Mosque',
                    closeUp: { path: [[15, 7, -15]], lookPath: [[43, 9, -43]], duration: 1 },
                    icon: '🌙',
                    title: 'Bibi-Khanym Mosque',
                    description:
                        'Raised in five years with stone hauled by ninety-five elephants from India. Timur ordered its portal torn down and rebuilt — twice — because it was not magnificent enough. A monument to ambition that outpaces even stone.',
                    effects: { diplomacy: 2 },
                },
                {
                    id: 'mausoleum',
                    position: [-44, 5, 38],
                    label: 'Gur-e-Amir',
                    closeUp: { path: [[-23, 8, 78]], lookPath: [[-46, 9.5, 45]], duration: 1 },
                    icon: '⚱️',
                    title: 'Gur-e-Amir — the Tomb That Waits',
                    description:
                        'A mausoleum built for a beloved grandson, dead before his time. The court whispers that the Emir will lie here himself one day. On its future jade cenotaph, legend will carve: "When I rise from the dead, the world shall tremble."',
                    effects: { chaos: 2 },
                },
                {
                    id: 'council', person: 'timur',
                    position: [0, 2, 47],
                    label: 'The War Council',
                    closeUp: { path: [[2.7, 3.9, 54]], lookPath: [[0, .85, 47]], duration: 1 },
                    icon: '⚔️',
                    title: 'The Council of Samarkand',
                    description:
                        'Around the fire sit the amirs of the tumens, the princes of the blood, the spymasters of three continents. Maps of China, of Anatolia, of the empire itself lie unrolled. The Emir raises his hand for silence. The moment of divergence has come.',
                    advancesTo: 'council-choice',
                },
            ],
        },

        'council-choice': {
            kind: 'choice',
            id: 'council-choice',
            environment: 'samarkand-dusk',
            cast: [
                { id: 'timur', position: [0, 0.14, 44.8], facing: 0, pose: 'command' },
                { id: 'shahrukh', position: [-2.75, 0.12, 45.88], facing: 0.77, pose: 'idle' },
                { id: 'ulugh-beg', position: [2.78, 0.13, 45.9], facing: -0.64, pose: 'think' },
            ],
            title: 'The Council of Samarkand · Winter 1404',
            prompt: 'Which course should Timur take?',
            camera: { position: [0, 4.45, 59.2], target: [0, 1.55, 46.3] },
            options: [
                {
                    id: 'east', historical: true,
                    label: 'March east',
                    icon: '🐉',
                    description:
                        'Challenge Ming China before the passes thaw. The army must cross the winter steppe.',
                    effects: { strength: 10, chaos: 8 },
                    flags: ['path-east'],
                    next: 'ice-crossing',
                },
                {
                    id: 'consolidate',
                    label: 'Settle the succession',
                    icon: '🏛',
                    description:
                        'Keep the army home. Give the amirs a law for sharing power after Timur.',
                    effects: { diplomacy: 12, freedom: 5 },
                    flags: ['path-consolidate'],
                    next: 'consolidate-cinematic',
                },
                {
                    id: 'west',
                    label: 'Ride west',
                    icon: '🌍',
                    description:
                        'Renew the Ottoman campaign and reach the straits before the coalition gathers.',
                    effects: { strength: 12, chaos: 10 },
                    flags: ['path-west'],
                    next: 'west-march',
                },
            ],
        },

        // ── ACT II — EAST: the China campaign ─────────────────────────────
        'ice-crossing': {
            kind: 'explore',
            id: 'ice-crossing',
            environment: 'winter-march',
            place: { title: 'The Syr Darya', subtitle: 'January 1405' },
            prompt: 'The chronicle rides in your saddlebag, but the ice is crossed on foot. Stay between the poles and off the dark places.',
            camera: { position: [-4, 8, 38], target: [0, 1, -20] },
            walk: { player: 'witness', start: [-1.8, .09, 25.6], facing: Math.PI, bounds: [-16.6, 16.6, -45.4, 27], blocks: ICE.map(block) },
            deeds: [{
                id: 'stone', at: [15, .1, 24], verb: 'Pick up a stone',
                carry: { thing: 'stone', to: [8, .1, 17.4], verb: 'Lay it down' },
                flag: 'stone-laid', name: 'Old soldier',
                reply: 'One stone for every man who goes over. Whoever comes back takes his away again. I have seen how many stay lying.',
            }],
            murmurs: [
                { id: 'ice-quiet', kind: 'timurid-archer', at: [-4.6, .09, 4.6], facing: .5, clip: 'wait', tint: '#4b4f56', line: 'Don\'t stamp. The river is asleep.' },
                { id: 'ice-count', kind: 'timurid-man', at: [-6, .09, 20.6], facing: 1.2, clip: 'look', tint: '#6e5a3e', line: 'Two hundred thousand, says the chronicle? Ask the cooks.' },
            ],
            hotspots: [
                {
                    id: 'ice-fire', person: true, icon: '🔥', position: [-7.6, .4, 21.8], label: 'Men at the fire',
                    closeUp: { path: [[-3.6, 3.8, 23.4]], lookPath: [[-10.8, 1.6, 18.4]], duration: 1 },
                    title: 'What the frost takes',
                    description: 'One of them lost two fingers on the way here. He holds up the others and counts what they can still do: hold a rein, hold a cup. Not draw a bow. He asks you not to write that down.',
                },
                {
                    id: 'ice-guide', person: true, icon: '❄', position: [-2.4, .4, -10.6], label: 'The guide',
                    closeUp: { path: [[1.4, 3.4, -8]], lookPath: [[-4.6, 1.6, -14]], duration: 1 },
                    title: 'Three ells deep',
                    description: 'He has cut a hole and measures the ice with his spear. Three ells, he says. It was never so thick in his father\'s time. He does not say whether that is good news.',
                },
                {
                    id: 'ice-cart', icon: '🌾', position: [-2.6, .4, -21.6], label: 'The seed cart',
                    closeUp: { path: [[1.6, 4, -19.4]], lookPath: [[-7, 2, -25.6]], duration: 1 },
                    title: 'Wheat for the way back',
                    description: 'Under the felt lies seed corn, not flour. The Emir means to sow along the road to China and to reap on the way home. Whoever packed this cart believed there would be a way home.',
                },
                {
                    id: 'ice-far', icon: '⛺', position: [-1, .4, -43.6], label: 'The far bank',
                    closeUp: { path: [[-3, 6.4, -48]], lookPath: [[3, 1, -10]], duration: 1 },
                    title: 'Over',
                    description: 'Behind you they are still coming down to the river, row after row, until the snow closes over them. The Emir has ridden ahead to Otrar. They say he cannot get warm.',
                    advancesTo: 'east-march',
                },
            ],
        },

        'east-march': {
            kind: 'cinematic',
            id: 'east-march',
            environment: 'winter-march',
            next: 'ride-otrar',
            shots: [
                { path: [[-39, 7.8, 2], [-35, 4.2, -10]], lookPath: [[-27, 1.84, -25], [-26, 1.65, -35]], duration: 9, fov: 53 },
                { path: [[.75, 3.8, 12], [.62, 3.18, 7.6]], lookPath: [[0, 1.57, -.52]], duration: 6, fov: 49 },
                { path: [[-.72, 2.45, 5.12], [-.3, 2.13, 3.87]], lookPath: [[1.05, 1.47, -.62]], duration: 6, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'January 1405. The army follows the frozen Syr Darya east. Beyond the river lies Otrar.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'At Otrar, fever confines the Emir to his tent. Outside, the army waits for word.', hold: 3.5 },
                { speaker: 'Amir Shah Malik', text: 'My lord, we can winter here. Or we can cross while the river still holds our weight.', hold: 3.5 },
            ],
        },

        'ride-otrar': {
            kind: 'ride',
            id: 'ride-otrar',
            place: { title: 'The road to Otrar', subtitle: 'Winter of 1404–1405' },
            environment: 'winter-march',
            course: 'steppe',
            prompt: 'You carry a sealed letter to the Emir. Steer with A and D, W to gallop, S to rein in. Or hold the mouse to the left or right.',
            calls: [
                { at: 0.17, text: 'Poles mark the safe ice. Where it is dark, it will not carry a horse.' },
                { at: 0.35, speaker: 'Camel driver', text: 'Pass on the right, courier! The second river is worse than the first.' },
                { at: 0.66, text: 'Wolves on the high ground. They are waiting for a horse that falls.' },
                { at: 0.87, text: 'Smoke over the tents of Otrar. The guards have seen you.' },
            ],
            arrivals: {
                early: {
                    flag: 'letter-early',
                    narration: [
                        { speaker: 'Amir Shah Malik', text: 'You made good time. He is awake. Put it in his hand yourself.' },
                        { speaker: 'The Chronicle', text: 'The Emir breaks the seal and reads. Samarkand has counted the grain: enough to winter here, or enough to march to the wall. Not enough for both.' },
                    ],
                },
                late: {
                    flag: 'letter-late',
                    narration: [
                        { speaker: 'Amir Shah Malik', text: 'We looked for you all day. The fever is back, and he cannot hold a letter now.' },
                        { speaker: 'The Chronicle', text: 'They bring a lamp and read it to him. Samarkand has counted the grain: enough to winter here, or enough to march to the wall. Not enough for both. Nobody can tell how much he heard.' },
                    ],
                },
            },
            next: 'otrar-choice',
        },

        'otrar-choice': {
            kind: 'choice',
            id: 'otrar-choice',
            environment: 'winter-march',
            title: 'Otrar · February 1405',
            prompt: 'The fever is rising. Will the army wait or march at dawn?',
            camera: { position: [0.45, 4.65, 9.7], target: [0, 1.7, -0.8] },
            options: [
                {
                    id: 'press-on',
                    label: 'March at dawn',
                    icon: '🔥',
                    description:
                        'Keep the road open to the Great Wall and risk the Emir growing weaker on the march.',
                    effects: { strength: 8, chaos: 5 },
                    flags: ['defied-fever'],
                    next: 'wall-battle',
                },
                {
                    id: 'wait', historical: true,
                    label: 'Winter at Otrar',
                    icon: '❄️',
                    description:
                        'Shelter the troops and give the physicians time to treat the Emir.',
                    effects: { chaos: 10, diplomacy: 3 },
                    flags: ['waited-at-otrar'],
                    next: 'otrar-death',
                },
            ],
        },

        'otrar-death': {
            kind: 'cinematic',
            id: 'otrar-death',
            environment: 'winter-march',
            next: 'ending',
            shots: [
                { path: [[2.7, 2.65, 1.14], [2.19, 2.37, 0.56]], lookPath: [[0, 1.35, -0.87]], duration: 7, fov: 58 },
                { path: [[-0.9, 2.52, 3.96], [0.5, 3.45, 7.35]], lookPath: [[0.58, 1.54, -0.79]], duration: 9, fov: 57 },
                { path: [[0.55, 4.3, 9], [2, 5.5, 14]], lookPath: [[0, 1.75, 0]], duration: 8, fov: 55 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The fever deepens. Amir Timur dies at Otrar on 18 February 1405.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'The Grand Army melts away from the Chinese road. Grandsons turn on uncles. Within a decade the empire is a memory quarreled over by princes.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'The order to march east never comes. The men who waited outside this tent now have to decide whom to follow.', hold: 3 },
            ],
        },

        'wall-battle': {
            kind: 'battle',
            id: 'wall-battle',
            environment: 'great-wall',
            battle: {
                id: 'china-campaign',
                name: 'The Breach of the Great Wall',
                objective:
                    'Break the Ming line at the frontier gate and open the road to Beijing.',
                theme: 'great-wall',
                player: {
                    side: 'player', name: 'Timurid Grand Army', color: '#d63b3b', accentColor: '#e8a23d',
                    infantry: 110, cavalry: 60, archers: 50, attack: 1.1, defense: 1.0,
                },
                enemy: {
                    side: 'enemy', name: 'Ming Border Army', color: '#3f5f8f', accentColor: '#7aa0c4',
                    infantry: 150, cavalry: 30, archers: 60, attack: 1.03, defense: 1.08,
                },
                onVictory: 'beijing-falls',
                commander: 'timur',
                onDefeat: 'east-defeat',
                events: [
                    {
                        id: 'breach',
                        atTime: 8,
                        title: 'The Wall Must Fall',
                        prompt: 'The Ming line anchors on the fortifications. Your engineers await the order.',
                        options: [
                            {
                                id: 'catapults',
                                label: 'Unleash the Catapults',
                                icon: '🪨',
                                description: 'A barrage of stone shatters their massed ranks. Loud, brutal, effective.',
                                effects: { strength: 4 },
                                mod: { catapultBarrage: 14 },
                            },
                            {
                                id: 'tunnels',
                                label: 'Sappers and Tunnels',
                                icon: '⛏',
                                description: 'Undermine quietly. Your whole army fights harder once the wall\'s shadow no longer frightens it.',
                                effects: { diplomacy: 2 },
                                mod: { attackMult: 1.25 },
                            },
                            {
                                id: 'frontal',
                                label: 'Glory — Frontal Assault',
                                icon: '💀',
                                description: 'Rush the gate. The advance hits harder and leaves the infantry exposed.',
                                effects: { chaos: 6, strength: 2 },
                                mod: { attackMult: 1.09, defenseMult: 0.62 },
                            },
                        ],
                    },
                    {
                        id: 'flank',
                        atTime: 16,
                        title: 'The Reserve Tumen',
                        prompt: 'Ten thousand veteran riders wait behind the dunes. Commit them?',
                        options: [
                            {
                                id: 'flank-now',
                                label: 'Release the Flank Riders',
                                icon: '🐎',
                                description: 'The classic Timurid hammer — cavalry erupting from the flank into their archers.',
                                effects: { strength: 3 },
                                mod: { flankCavalry: 40 },
                            },
                            {
                                id: 'hold-reserve',
                                label: 'Hold Them in Reserve',
                                icon: '🛡',
                                description: 'Patience. A shield behind your line stiffens every spine in front of it.',
                                effects: { diplomacy: 2 },
                                mod: { defenseMult: 1.3 },
                            },
                        ],
                    },
                    {
                        id: 'rally',
                        whenMoraleBelow: { side: 'player', value: 0.55 },
                        title: 'The Line Wavers',
                        prompt: 'Your center is bleeding. The Emir himself rides forward — what is the order?',
                        options: [
                            {
                                id: 'fire-arrows',
                                label: 'Fire Arrows — Burn Their Will',
                                icon: '🏹',
                                description: 'The sky itself catches fire. Archers loose burning shafts into the Ming mass.',
                                effects: { chaos: 4 },
                                mod: { archerDamageMult: 1.8 },
                            },
                            {
                                id: 'emir-rides',
                                label: 'The Emir Rides to the Standard',
                                icon: '👑',
                                description: 'Sixty-eight years old, sword drawn, under the horsetail banner. Morale becomes a weapon.',
                                effects: { strength: 5 },
                                mod: { defenseMult: 1.13, attackMult: 1.15 },
                            },
                        ],
                    },
                ],
            },
        },

        'beijing-falls': {
            kind: 'cinematic',
            id: 'beijing-falls',
            environment: 'great-wall',
            next: 'ending',
            shots: [
                { path: [[1.5, 14, -27], [0, 5.8, -47]], lookPath: [[0, 6, -58]], duration: 8, fov: 58 },
                { path: [[0, 4.8, -49], [0, 3.6, -76]], lookPath: [[0, 4, -121]], duration: 8, fov: 56 },
                { path: [[0, 7, -88], [14, 18, -99]], lookPath: [[0, 6, -128]], duration: 8, fov: 60 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The wall is breached. The garrison army breaks and the gates of the Middle Kingdom swing open one by one.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'By 1407, Beijing falls. The Yongle Emperor dies defending his capital, and a Timurid prince is enthroned with the Mandate of Heaven.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'One empire now spans Anatolia to the Pacific. The Silk Road has a single master, and Samarkand becomes the axis on which the world turns.', hold: 3.5 },
            ],
        },

        'east-defeat': {
            kind: 'cinematic',
            id: 'east-defeat',
            environment: 'winter-march',
            next: 'ending',
            shots: [
                { path: [[-4, 11, 11], [-6, 8, -2]], lookPath: [[-16, 7, -53], [-14, 6, -55]], duration: 8, fov: 58 },
                { path: [[-11, 10, 13], [-8, 16, 21]], lookPath: [[6, 1, -24], [16, 1, -32]], duration: 8, fov: 58 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Ming hold the wall. Stragglers reach the river carrying only what they could save.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'Timur survives the retreat, but not the winter. The shattered tumens carry his body — and his unraveling empire — back along the frozen road.', hold: 3.5 },
            ],
        },

        // ── ACT II — CONSOLIDATE: the succession ──────────────────────────
        'consolidate-cinematic': {
            kind: 'cinematic',
            id: 'consolidate-cinematic',
            environment: 'samarkand-dusk',
            next: 'stars-night',
            cast: [
                { id: 'timur', position: [0, 0.14, 44.8], facing: 0, pose: 'command' },
                { id: 'shahrukh', position: [-2.75, 0.12, 45.88], facing: 0.77, pose: 'idle' },
                { id: 'ulugh-beg', position: [2.78, 0.13, 45.9], facing: -0.64, pose: 'think' },
            ],
            shots: [
                { path: [[0.7, 4.7, 57.5], [1.7, 4.3, 56]], lookPath: [[0, 1.65, 45.8]], duration: 7, fov: 54 },
                { path: [[0.3, 5.7, 55.9], [-1.4, 5.5, 54.3]], lookPath: [[0, 1.35, 46.8]], duration: 7, fov: 52 },
                { path: [[-2.6, 4.7, 56], [-2.7, 4.2, 54]], lookPath: [[0, 1.6, 45.3]], duration: 6, fov: 53 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The order stuns the council: the Grand Army will not march. For the first time in forty years, the Emir chooses parchment over the sword.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'Through the winter he dictates: a code of succession, governorships balanced against each other, marriages binding every amir to the house of Timur.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'One question remains — the only one that ever mattered in a steppe empire. Who inherits?', hold: 3 },
            ],
        },

        'stars-night': {
            kind: 'explore',
            id: 'stars-night',
            environment: 'samarkand-roof-1404',
            place: { title: 'The palace roof', subtitle: 'Samarkand · Winter 1404' },
            prompt: 'You bring up the book for the morning. The boy Ulugh Beg is ten and should be asleep. The court astronomer is showing him the sky.',
            camera: { position: [4, 16, 18], target: [0, 13, -10] },
            walk: { player: 'witness', start: [3.4, 10, 6.2], facing: Math.PI, bounds: [-12.2, 12.2, -9.6, 9.4], blocks: ROOF.map(block) },
            hotspots: [
                {
                    id: 'great-lady', person: true, icon: '👑', position: [-7, 10.4, 2], label: 'Saray Mulk Khanum',
                    closeUp: { path: [[-4.4, 12.9, 3.6]], lookPath: [[-8.8, 11.9, -1]], duration: 1 },
                    title: 'The great lady',
                    description: 'She has brought up half the princes of this house, and this boy too. She has not come for the stars. His mother is in Herat, she says, and somebody must see that he keeps his fur on.',
                },
                {
                    id: 'astrolabe', icon: '🧭', position: [2.4, 10.4, -4.4], label: 'The astrolabe',
                    closeUp: { path: [[1.4, 12.6, -5]], lookPath: [[.36, 12.3, -7.4]], duration: 1 },
                    title: 'The sky on a plate',
                    description: 'A brass net of stars turns over a brass plate. The astronomer moves it once, and evening becomes morning. On the rim the maker cut his name, the year, and the town he was taken from.',
                },
                {
                    id: 'iron-stake', icon: '⭐', position: [-6.6, 10.4, -8.6], label: 'The Iron Stake',
                    closeUp: { path: [[-6, 13, -4]], lookPath: [[-6, 40, -42]], duration: 1 },
                    title: 'The star that stays',
                    description: 'The riders of the steppe call it Temir Qoziq, the Iron Stake. The others are horses tied to it, and they walk round it until morning. The boy measures with his fist: four fists above the roof. In Herat, he says, it stood lower.',
                },
                {
                    id: 'seven-stars', icon: '✨', position: [7.2, 10.4, -8.6], label: 'The Seven Robbers',
                    closeUp: { path: [[5, 13, -3]], lookPath: [[30, 42, -32]], duration: 1 },
                    title: 'The Seven Robbers',
                    description: 'Yetti Qaroqchi. Every night they chase two white horses round the stake, and they have never caught them. Will they, asks the boy, if one waits long enough? The astronomer says that this can be calculated.',
                },
                {
                    id: 'roof-boy', person: true, icon: '👦', position: [-1.8, 10.4, -4], label: 'Ulugh Beg',
                    closeUp: { path: [[.4, 12.4, -2.4]], lookPath: [[-1.4, 11.9, -6.4]], duration: 1 },
                    title: 'A question',
                    description: 'The boy closes the book. He is not looking at the sky now. He is looking at you. You write down what happens, he says. What will you write about my grandfather?',
                    advancesTo: 'boy-question',
                },
            ],
        },

        'boy-question': {
            kind: 'choice',
            id: 'boy-question',
            environment: 'samarkand-roof-1404',
            title: 'The Boy\'s Question · The Palace Roof',
            prompt: 'Ulugh Beg is waiting. Nobody else is listening, and he will remember the answer.',
            camera: { position: [2.8, 13.6, 1], target: [-.6, 11.6, -7] },
            options: [
                {
                    id: 'flatter', label: '“What he wants to read.”', icon: '📜',
                    description: 'That is how your trade works. Tonight the boy will learn more about courts than about stars.',
                    effects: { strength: 4 }, flags: ['boy-flattery'], next: 'hill-morning',
                },
                {
                    id: 'measure', label: '“What can be counted.”', icon: '📏',
                    description: 'How many rode out and how many came home. The boy likes numbers. His grandfather would not like these.',
                    effects: { freedom: 8 }, flags: ['boy-measure'], next: 'hill-morning',
                },
                {
                    id: 'ask-boy', label: '“What would you write?”', icon: '✍️',
                    description: 'Nobody has ever asked him that. He holds out his hand for the pen.',
                    effects: { diplomacy: 6, freedom: 4 }, flags: ['boy-asked'], next: 'hill-morning',
                },
            ],
        },

        ...hill,

        'heir-choice': {
            kind: 'choice',
            id: 'heir-choice',
            environment: 'samarkand-dusk',
            cast: [
                { id: 'timur', position: [0, 0.13, 44.8], facing: 0, pose: 'idle' },
                { id: 'shahrukh', position: [-2.8, 0.13, 46.5], facing: 0.45, pose: 'idle' },
                { id: 'ulugh-beg', position: [2.85, 0.13, 45.4], facing: -0.58, pose: 'think' },
            ],
            title: 'The Question of the Heir · 1405',
            prompt: 'Who will govern after Timur?',
            camera: { position: [-0.3, 4.65, 59.15], target: [0, 1.52, 45.6] },
            options: [
                {
                    id: 'shahrukh',
                    label: 'Shah Rukh',
                    icon: '📜',
                    description:
                        'Timur’s youngest son governs Herat. He brings the support of its scholars and administrators.',
                    effects: { diplomacy: 10, freedom: 5 },
                    flags: ['heir-shahrukh'],
                    next: 'khan-crisis',
                },
                {
                    id: 'pir-muhammad', historical: true,
                    label: 'Pir Muhammad',
                    icon: '🗡',
                    description:
                        'Timur’s grandson has the army’s respect. The amirs fear the influence his commanders would gain.',
                    effects: { strength: 10, chaos: 5 },
                    flags: ['heir-pir'],
                    next: 'khan-crisis-pir',
                },
                {
                    id: 'council-rule',
                    label: 'Council of princes',
                    icon: '⚖️',
                    description:
                        'Let princes and amirs share power under written law. They will have to agree before they can act.',
                    effects: { freedom: 12, chaos: 8 },
                    flags: ['heir-council'],
                    next: 'khan-crisis-council',
                },
            ],
        },

        'khan-crisis': khanCrisis,
        'khan-crisis-pir': {
            ...khanCrisis,
            id: 'khan-crisis-pir',
            prompt: 'The khans reject Pir Muhammad as heir. How will the court answer?',
            cast: [
                { id: 'timur', position: [-1.4, 0.13, 44.9], facing: 0.15, pose: 'command' },
                { id: 'pir-muhammad', position: [2.8, 0.13, 46.1], facing: -0.75, pose: 'idle' },
            ],
        },
        'khan-crisis-council': {
            ...khanCrisis,
            id: 'khan-crisis-council',
            prompt: 'The khans refuse to answer to the new council. How will it respond?',
            cast: [
                { id: 'timur', position: [0, 0.14, 44.8], facing: 0, pose: 'command' },
                { id: 'shahrukh', position: [-2.75, 0.12, 45.88], facing: 0.77, pose: 'idle' },
                { id: 'ulugh-beg', position: [2.78, 0.13, 45.9], facing: -0.64, pose: 'think' },
            ],
        },

        'revolt-battle': {
            kind: 'battle',
            id: 'revolt-battle',
            environment: 'anatolia',
            battle: {
                id: 'steppe-revolt',
                name: 'The Storming of Sygnak',
                objective:
                    'Stop the khans’ cavalry and take Sygnak before the revolt spreads.',
                theme: 'steppe',
                player: {
                    side: 'player', name: 'Imperial Loyalists', color: '#d63b3b', accentColor: '#e8a23d',
                    infantry: 90, cavalry: 50, archers: 40, attack: 1.1, defense: 1.05,
                },
                enemy: {
                    side: 'enemy', name: 'Rebel Khans', color: '#6b5a8a', accentColor: '#9a86bd',
                    infantry: 80, cavalry: 60, archers: 30, attack: 1.6, defense: 1.17,
                },
                onVictory: 'succession-golden-by-sword',
                commander: 'timur',
                onDefeat: 'succession-collapse',
                events: [
                    {
                        id: 'rebel-charge',
                        atTime: 8,
                        title: 'The Khans Charge',
                        prompt: 'Rebel cavalry masses for a single great charge down the hill. Meet it how?',
                        options: [
                            {
                                id: 'pikes',
                                label: 'Plant the Pikes',
                                icon: '🛡',
                                description: 'Brace and let the charge die on a hedge of steel.',
                                mod: { defenseMult: 1.4 },
                            },
                            {
                                id: 'counter',
                                label: 'Counter-Charge',
                                icon: '🐎',
                                description: 'Send your own riders uphill into theirs. Audacity against momentum.',
                                effects: { strength: 3, chaos: 3 },
                                mod: { flankCavalry: 30, attackMult: 1.1 },
                            },
                        ],
                    },
                    {
                        id: 'citadel',
                        atTime: 16,
                        title: 'The Citadel Gate',
                        prompt: 'The field is tilting your way, but the citadel still spits arrows. End it.',
                        options: [
                            {
                                id: 'bombard',
                                label: 'Bombard the Gate',
                                icon: '🪨',
                                description: 'Bring up the engines and crack the rebels\' last shell.',
                                mod: { catapultBarrage: 10 },
                            },
                            {
                                id: 'mercy-terms',
                                label: 'Offer Terms Mid-Battle',
                                icon: '🕊',
                                description: 'Shout an offer over the walls: surrender now, keep your heads. Some defenders waver.',
                                effects: { diplomacy: 5 },
                                mod: { enemyAttackMult: 0.7 },
                            },
                        ],
                    },
                ],
            },
        },

        'succession-golden': {
            kind: 'cinematic',
            id: 'succession-golden',
            environment: 'samarkand-day',
            next: 'ending',
            cast: [
                { id: 'timur', position: [-1.45, 0.13, 45.2], facing: 0.44, pose: 'idle' },
                { id: 'shahrukh', position: [0.7, 0.13, 45.1], facing: -0.42, pose: 'idle' },
                { id: 'ulugh-beg', position: [3.1, 0.13, 47], facing: -0.7, pose: 'think' },
            ],
            shots: [
                { path: [[0, 4.2, 57], [-0.9, 3.4, 55]], lookPath: [[0, 1.7, 45.8]], duration: 7, fov: 54 },
                { path: [[-1.5, 5.8, 55], [-2.6, 5.08, 53.5]], lookPath: [[0, 1.48, 46.5]], duration: 7, fov: 52 },
                { path: [[12, 15, 34], [16, 24, 47]], lookPath: [[0, 8, -21]], duration: 8, fov: 58 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The khans accept the court’s terms. At the council table, their envoys seal a succession they have agreed to uphold.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'When Timur dies in 1409, governors turn to the signed law for the terms of the transfer.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Caravans still pass through Samarkand. For once, the road stays open when a ruler dies.', hold: 3 },
            ],
        },

        'succession-golden-by-sword': {
            kind: 'cinematic',
            id: 'succession-golden-by-sword',
            environment: 'anatolia',
            next: 'ending',
            shots: [
                { path: [[7, 8, -14], [2, 6.5, -31]], lookPath: [[0, 7, -48]], duration: 8, fov: 58 },
                { path: [[-4, 12, -23], [-18, 25, 2]], lookPath: [[0, 9, -53]], duration: 8, fov: 55 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Sygnak falls. The surviving khans surrender their standards and swear to honor the succession.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'Timur leaves his heirs a functioning state, but its first law will always bear the memory of a broken gate.', hold: 3.7 },
            ],
        },

        'succession-collapse': {
            kind: 'cinematic',
            id: 'succession-collapse',
            environment: 'samarkand-dusk',
            next: 'ending',
            shots: [
                { path: [[5, 4.2, 19], [3.8, 3.3, 10]], lookPath: [[0, 1.7, 1]], duration: 7, fov: 54 },
                { path: [[4, 10, 19], [11, 20, 35]], lookPath: [[0, 5, -19]], duration: 8, fov: 57 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Sygnak holds. The defeat cracks the new order\'s aura of inevitability, and crack by crack, khan by khan, the law of succession becomes a dead letter.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'The empire fragments a few years later than in our history — but it fragments all the same.', hold: 3 },
            ],
        },

        // ── ACT II — WEST: the Gates of Europe ────────────────────────────
        'west-march': {
            kind: 'cinematic',
            id: 'west-march',
            environment: 'anatolia',
            next: 'straits-camp',
            shots: [
                { path: [[-6, 6.8, 25], [-8.5, 5.2, 14]], lookPath: [[-17, 2.35, 2], [-17, 1.4, -31]], duration: 8, fov: 52 },
                { path: [[26, 26, 15], [38, 31, -13]], lookPath: [[45, 11, -51], [67, 9, -62]], duration: 8, fov: 61 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Spring 1405. The Grand Army pours west along the roads it broke in 1402, when Timur smashed Sultan Bayezid at Ankara and carried him off in a litter.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'This time there will be no withdrawal. Ahead, the patched-together Ottoman host and a hastily-sworn crusader coalition bar the road to the straits — and to Europe behind them.', hold: 3.8 },
            ],
        },

        'straits-camp': {
            kind: 'cinematic',
            id: 'straits-camp',
            environment: 'anatolia',
            next: 'franks-letter',
            shots: [
                { path: [[12, 10, 34], [17, 7.6, 29]], lookPath: [[66, 1, -2]], duration: 8, fov: 52 },
                { path: [[31.4, 2.7, 17.6], [30.5, 2.5, 16.6]], lookPath: [[27.2, 1.9, 13.7]], duration: 7, fov: 42 },
                { path: [[34, 8, 26], [40, 6.4, 21]], lookPath: [[86, 1, -14]], duration: 7, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Between the army and Europe there is only water. A rider could cross it in the time it takes to cook rice. The Emir rules from Delhi to Damascus, and he does not own a single ship.', hold: 3 },
                { speaker: 'Archbishop John', text: 'I took your letter to Paris, lord. King Charles had it read to him twice. Then he asked me how tall a man must be to defeat Bayezid.', hold: 3 },
                { speaker: 'The Chronicle', text: 'The galleys down there belong to the Genoese of Pera. After the battle of Ankara they took money from both sides and ferried the defeated across.', hold: 3 },
            ],
        },

        'franks-letter': {
            kind: 'choice',
            id: 'franks-letter',
            environment: 'anatolia',
            title: 'A Letter to the Franks · The Straits',
            prompt: 'You hold the pen. Whoever lends the Emir ships opens the road to Constantinople. What do you write?',
            camera: { position: [24.6, 3.7, 25], target: [30.4, 1.5, 12.6] },
            options: [
                {
                    id: 'ask-ships', label: 'Offer them open markets', icon: '⛵',
                    description: 'Their merchants may trade as far as Samarkand and pay no toll, if the galleys carry the army over.',
                    effects: { diplomacy: 8 }, flags: ['ships-asked'], next: 'harbour-arrival',
                },
                {
                    id: 'demand-ships', label: 'Remind them of Smyrna', icon: '🔥',
                    description: 'Write that the fortress of the knights fell in two weeks. They will understand that without an interpreter.',
                    effects: { strength: 8, chaos: 6 }, flags: ['ships-forced'], next: 'harbour-arrival',
                },
                {
                    id: 'write-kings', label: 'Write to the kings first', icon: '✉️',
                    description: 'Paris and Castile should hear it from you, not from those who flee. It costs weeks, and the enemy will use them.',
                    effects: { diplomacy: 10, strength: -4 }, flags: ['kings-told'], next: 'harbour-arrival',
                },
            ],
        },

        ...harbour,

        'gates-battle': {
            kind: 'battle',
            id: 'gates-battle',
            environment: 'anatolia',
            battle: {
                id: 'gates-of-europe',
                name: 'The Gates of Europe',
                objective:
                    'Break the Ottoman–Crusader coalition and clear the passage to the Bosphorus.',
                theme: 'anatolia',
                player: {
                    side: 'player', name: 'Timurid Grand Army', color: '#d63b3b', accentColor: '#e8a23d',
                    infantry: 100, cavalry: 70, archers: 45, attack: 1.1, defense: 1.0,
                },
                enemy: {
                    side: 'enemy', name: 'Ottoman–Crusader Coalition', color: '#2f6f50', accentColor: '#74a78c',
                    infantry: 140, cavalry: 45, archers: 50, attack: 1.42, defense: 1.22,
                },
                onVictory: 'europe-opens',
                commander: 'timur',
                onDefeat: 'west-defeat',
                events: [
                    {
                        id: 'feigned-retreat',
                        atTime: 8,
                        title: 'The Oldest Trick on the Steppe',
                        prompt: 'The coalition\'s knights are eager and heavy. Your riders know the feigned retreat as they know their own names.',
                        options: [
                            {
                                id: 'feign',
                                label: 'Feign Retreat, Then Envelop',
                                icon: '🌀',
                                description: 'Draw the knights out of their line, then close the horns around them.',
                                effects: { strength: 4 },
                                mod: { flankCavalry: 36, attackMult: 1.1 },
                            },
                            {
                                id: 'stand',
                                label: 'Refuse the Trick — Stand and Grind',
                                icon: '🛡',
                                description: 'They expect cunning. Give them a wall instead and let their charge exhaust itself.',
                                mod: { defenseMult: 1.35 },
                            },
                        ],
                    },
                    {
                        id: 'janissary-push',
                        atTime: 16,
                        title: 'The Janissaries Advance',
                        prompt: 'The Sultan commits his elite infantry to the center. Your answer?',
                        options: [
                            {
                                id: 'engines',
                                label: 'Stone Rain on the Janissaries',
                                icon: '🪨',
                                description: 'The engines speak. Elite infantry packed in close ranks make a generous target.',
                                effects: { chaos: 3 },
                                mod: { catapultBarrage: 14 },
                            },
                            {
                                id: 'fire-sky',
                                label: 'Darken the Sky with Fire',
                                icon: '🏹',
                                description: 'Every archer looses burning shafts. The coalition fights under a ceiling of flame.',
                                mod: { archerDamageMult: 1.7 },
                            },
                        ],
                    },
                    {
                        id: 'west-rally',
                        whenMoraleBelow: { side: 'player', value: 0.5 },
                        title: 'The Standard Falters',
                        prompt: 'The coalition fights with the desperation of men defending a continent. Your line is buckling.',
                        options: [
                            {
                                id: 'emir-standard',
                                label: 'The Emir Takes the Standard',
                                icon: '👑',
                                description: 'Timur rides the line with the horsetail banner. Forty years of legend in a single silhouette.',
                                effects: { strength: 5 },
                                mod: { defenseMult: 1.13, attackMult: 1.15 },
                            },
                            {
                                id: 'fresh-tumen',
                                label: 'Commit the Last Tumen',
                                icon: '🐎',
                                description: 'Everything. The reserve rides, and the matter is settled one way or the other.',
                                effects: { chaos: 4 },
                                mod: { flankCavalry: 30 },
                            },
                        ],
                    },
                ],
            },
        },

        'europe-opens': {
            kind: 'cinematic',
            id: 'europe-opens',
            environment: 'anatolia',
            next: 'ending',
            shots: [
                { path: [[8, 15, -3], [7, 11, -22]], lookPath: [[0, 9, -45]], duration: 8, fov: 58 },
                { path: [[37, 21, -9], [54, 24, -19]], lookPath: [[80, 5, -65]], duration: 8, fov: 59 },
                { path: [[51, 38, -22], [63, 46, -28]], lookPath: [[108, 10, -99]], duration: 8, fov: 58 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The coalition shatters. The Ottoman state — already broken once at Ankara — dissolves, and the straits lie open.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'Timurid tumens cross into the Balkans in 1406. Plague-hollowed, schism-divided Europe has no answer to the army that conquered three empires.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'The Renaissance that was beginning in Florence will happen — but it will happen in Chagatai, under turquoise domes on the Danube.', hold: 3.5 },
            ],
        },

        'west-defeat': {
            kind: 'cinematic',
            id: 'west-defeat',
            environment: 'anatolia',
            next: 'ending',
            shots: [
                { path: [[30.24, 5.04, 45.84], [27.6, 4.32, 41.76]], lookPath: [[20.64, 2.88, 20.4]], duration: 7, fov: 50 },
                { path: [[-23.36, 6, 58.56], [-19.04, 4.32, 54.24]], lookPath: [[-20.48, 2.4, 32.16]], duration: 8, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On the worst day of his sixty-eight years, the Emir watches the Grand Army break against the coalition line.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'The retreat east never quite ends. The empire he spent a lifetime stitching together comes apart at the seams within a decade.', hold: 3.5 },
            ],
        },

        // ── ACT III ────────────────────────────────────────────────────────
        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'immortal-emir',
            title: 'The Immortal Emir',
            subtitle: 'Conquest of China · the world\'s axis moves to Samarkand',
            icon: '🐉',
            color: '#DC2626',
            linkedTimelineId: 'immortal-emir',
            priority: 10,
            requiresFlags: ['china-campaign:won'],
            epilogue: [
                { text: 'Timur lives another twenty years, ruling the largest land empire in human history from a throne in Beijing and a tomb-city in Samarkand.', hold: 3.5 },
                { text: 'The Ottoman beylik never recovers. European colonial expansion never begins — there is nothing left to expand into that does not already pay the Emir\'s tolls.', hold: 3.5 },
                { text: 'Six centuries later, the Great Timurid Federation spans Turkey to Korea, and the world\'s lingua franca is Chagatai Turkic.', hold: 3.5 },
            ],
        },
        {
            id: 'unified-succession',
            title: 'Pax Timuridea',
            subtitle: 'The succession holds · a steppe Rome is born',
            icon: '🏛',
            color: '#D97706',
            linkedTimelineId: 'unified-succession',
            priority: 8,
            requiresFlags: ['path-consolidate', 'succession-secured'],
            statGates: { chaos: ['<', 70] },
            epilogue: [
                { text: 'The empire Timur built with the sword survives him by centuries — because in his last years he built it again, with law.', hold: 3.5 },
                { text: 'A stable, bureaucratic Timurid state dominates every road between Europe and Asia, taxing the Silk Road and starving European expansion before it can begin.', hold: 3.5 },
                { text: 'Historians of this reality call it what Timur\'s grandson called it: the Pax Timuridea.', hold: 3 },
            ],
        },
        {
            // Same reality as unified-succession, reached by crushing the revolt.
            id: 'unified-succession-by-sword',
            title: 'Pax Timuridea',
            subtitle: 'The succession holds — written in law, sealed in blood',
            icon: '🏛',
            color: '#D97706',
            linkedTimelineId: 'unified-succession',
            priority: 8,
            requiresFlags: ['path-consolidate', 'steppe-revolt:won'],
            statGates: { chaos: ['<', 75] },
            epilogue: [
                { text: 'Sygnak falls, and with it the last argument against the new order. The succession law is never tested in open revolt again.', hold: 3.5 },
                { text: 'A stable, bureaucratic Timurid state dominates every road between Europe and Asia — though its founding code is remembered as much for its teeth as its wisdom.', hold: 3.5 },
                { text: 'Historians of this reality call it the Pax Timuridea.', hold: 3 },
            ],
        },
        {
            id: 'western-campaign',
            title: 'The Western Storm',
            subtitle: 'Europe falls under the horsetail standard',
            icon: '🌍',
            color: '#7C3AED',
            linkedTimelineId: 'western-campaign',
            priority: 10,
            requiresFlags: ['gates-of-europe:won'],
            epilogue: [
                { text: 'The tumens winter in Buda in 1407 and water their horses in the Rhine in 1409. No coalition holds; none ever quite forms again.', hold: 3.5 },
                { text: 'The European Renaissance is delayed by a century and transformed forever — flowing through Samarkand\'s observatories rather than Florence\'s banks.', hold: 3.5 },
                { text: 'In this reality, "the West" is a direction, not a civilization.', hold: 3 },
            ],
        },
        {
            id: 'historical-fragmentation', historical: true,
            title: 'The Shattered Inheritance',
            subtitle: 'History reasserts itself · the empire of one man dies with him',
            icon: '🕯',
            color: '#64748B',
            priority: 0,
            epilogue: [
                { text: 'However the dice fell, they came to rest where they did in our own world: the empire fragments among quarreling heirs.', hold: 3.5 },
                { text: 'And yet — from the wreckage, Shah Rukh\'s Herat and Ulugh Beg\'s Samarkand kindle the Timurid Renaissance, and a great-great-grandson named Babur will found an empire in India.', hold: 3.8 },
                { text: 'Even the timelines that collapse leave light behind. This is the reality you are reading this in.', hold: 3.2 },
            ],
        },
    ],
};
