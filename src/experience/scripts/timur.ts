/* The Timur's Legacy interactive episode: Samarkand 1404 → four realities. */
import type { ChoiceBeat, ExperienceScript } from '../types';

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
            next: 'explore-city',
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

        'explore-city': {
            kind: 'explore',
            id: 'explore-city',
            environment: 'samarkand-day',
            cast: [
                { id: 'timur', position: [1, 0, 14], facing: 0.27, pose: 'idle' },
                { id: 'shahrukh', position: [-2, 0, 13], facing: 0.4, pose: 'idle' },
                { id: 'ulugh-beg', position: [4, 0, 13], facing: -0.15, pose: 'think' },
            ],
            prompt: 'Explore Samarkand — drag to look around, click the glowing markers. The war council awaits.',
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
                    id: 'council',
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
                    next: 'east-march',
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
            next: 'heir-choice',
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
            next: 'gates-battle',
            shots: [
                { path: [[-6, 6.8, 25], [-8.5, 5.2, 14]], lookPath: [[-17, 2.35, 2], [-17, 1.4, -31]], duration: 8, fov: 52 },
                { path: [[26, 26, 15], [38, 31, -13]], lookPath: [[45, 11, -51], [67, 9, -62]], duration: 8, fov: 61 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Spring 1405. The Grand Army pours west along the roads it broke in 1402, when Timur smashed Sultan Bayezid at Ankara and carried him off in a litter.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'This time there will be no withdrawal. Ahead, the patched-together Ottoman host and a hastily-sworn crusader coalition bar the road to the straits — and to Europe behind them.', hold: 3.8 },
            ],
        },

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
