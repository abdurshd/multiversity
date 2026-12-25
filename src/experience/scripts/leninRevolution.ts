// A fictional district delegate explores the real political dilemmas of 1917.
import type { ExperienceScript } from '../types';

/** Solid things given in metres: [x, z, radius]. */
const METRE = 1.75;
const block = ([x, z, r]: [number, number, number]): [number, number, number] => [x * METRE, z * METRE, r * METRE];
const COURT: [number, number, number][] = [
    [-4.4, -26.6, 2.5], [5.2, -21.2, 2.5], [-6.6, -16.4, 2.5], [.4, -17.5, 1], [7.1, -28, 2.6], [8.2, -29.4, 2.2], [-8.2, -22.2, 2.4], [-8.2, -20, 2], [-5.6, -31.4, 1.6], [5.6, -31.4, 1.6],
    [8.8, -23.8, 1.8], [-9.4, -29.6, 1.8], [8.4, -13.8, 1.7], [8.4, -16, 1.7], [-8.6, -11.4, 1.8],
];
const POLL: [number, number, number][] = [[-1.6, -21.6, 1], [-2.6, -21.6, 1], [-.6, -21.6, 1], [-4.6, -21.8, .8], [-5.7, -21.8, .9], [-6.8, -21.8, .8], [-6.1, -20.3, .5], [1.3, -20.2, .6], ...Array.from({ length: 6 }, (_, i): [number, number, number] => [.9 + i * 1.4, -18.6 + i * .2, .8])];
/** The benches on both sides of the way in, and the tribune. */
const HALL: [number, number, number][] = [
    ...[-1.6, -.2, 1.2, 2.6, 4, 5.4, 6.8, 8.2].flatMap((z): [number, number, number][] => [[-3.2, z, 1.35], [3.2, z, 1.35]]), ...[.62, .82, 1.02, 1.22, 1.42].flatMap((a): [number, number, number][] => [-1, 1].map((s): [number, number, number] => [s * Math.sin(a) * 7.7, -9 + Math.cos(a) * 7.7, 1.4])),
    [0, -10.3, 1.3], [-3, -8.7, 1.1], [3, -8.7, 1.1], [-3.6, -4.6, .5], [1.1, 2.5, .4], [3.8, -8.3, .4],
];
const hall = (start: [number, number]) => ({ player: 'witness', start: [start[0], .1, start[1]] as [number, number, number], facing: Math.PI, bounds: [-12, 12, -15.6, 1.8] as [number, number, number, number], blocks: HALL.map(block) });

export const leninRevolutionScript: ExperienceScript = {
    "chapterId": "lenin-revolution",
    "title": "Petrograd: The Weight of a Promise",
    "era": "Petrograd · September 1917 – January 1918",
    "startBeat": "arrival",
    "initialStats": {
        "chaos": 45,
        "freedom": 45,
        "diplomacy": 40,
        "strength": 40
    },
    "defaultEnding": "brittle",
    memories: [
        { when: 'shared-bread', text: 'Two children from the bread queue were old people when somebody asked them about that autumn. They did not remember the speeches. They remembered the bread.' },
        { when: 'wires-open', text: 'The clerks of the telegraph never forgave the rising. But they told their children about one night on which somebody had asked them first.' },
        { when: 'wires-held', text: 'For years afterwards people in Petrograd worded their telegrams so that a third person could read them too.' },
        { when: 'wires-cut', text: 'In the Winter Palace they shook the telephone for an hour. Then somebody fetched a candle and wrote a letter.' },
        { when: 'rail-seated', text: 'The railwaymen kept the strip of tape with your answer. It hung in a station canteen until the paper turned brown.' },
        { when: 'rail-grain', text: 'The bread trains ran all winter. The timetable had only one line, and the whole city knew it by heart.' },
        { when: 'rail-defied', text: 'A stoker of twenty drove the first train that night. He got as far as Tver, and he was prouder of it than of anything he did later.' },
        { when: 'candles-lit', text: 'The minutes of that night have a spot of wax on the last page. It came from your box.' },
        { when: 'walk-unseen', text: 'Forty years later three old men each swore that they had stood guard on the Liteiny bridge that night and seen nobody.' },
        { when: 'walk-drunk', text: 'Eino Rahja told the story of the two cadets for the rest of his life. Every year he was a little more drunk in it.' },
        { when: 'walk-paper', text: 'A cadet carried the paper of a worker named Ivanov in his coat for weeks. He never learned whose face it was.' },
        { when: 'walk-late', text: 'The long way round took an hour. In that hour, somebody at Smolny wrote later, a whole building was waiting for one man.' },
    ],
    "beats": {
        "arrival": {
            "id": "arrival",
            "kind": "cinematic",
            "environment": "petrograd-1917",
            "place": { "title": "Petrograd", "subtitle": "September 1917" },
            "next": "district",
            "shots": [
                {
                    "path": [
                        [2.55, 8.68, 41.48],
                        [10.67, 8.02, 32.83]
                    ],
                    "lookPath": [
                        [10.67, 7.07, -33.25]
                    ],
                    "duration": 9,
                    "fov": 46
                },
                {
                    "path": [
                        [-7.88, 4.9, 24.5],
                        [-9.45, 4.73, 21]
                    ],
                    "lookPath": [
                        [-18.38, 4.11, 5.25]
                    ],
                    "duration": 7,
                    "fov": 46
                },
                {
                    "path": [
                        [15.05, 8.92, -21],
                        [11.72, 8.05, -28]
                    ],
                    "lookPath": [
                        [0, 9.62, -66.5]
                    ],
                    "duration": 7,
                    "fov": 42
                }
            ],
            "narration": [
                {
                    "text": "The monarchy has fallen. Bread is scarce, the war goes on, and the Provisional Government and elected soviets both claim the right to govern."
                },
                {
                    "text": "You are a Bolshevik district delegate. The people in this line want to know who will deliver bread and who will answer if it fails to arrive."
                },
                {
                    "text": "After the Kornilov crisis, Lenin briefly proposed a compromise with other socialist parties. In your district, the first test is whether rivals can work together to bring in grain."
                }
            ]
        },
        "district": {
            "id": "district",
            "kind": "explore",
            "environment": "petrograd-1917",
            "camera": {
                "position": [11.38, 21, 57.75],
                "target": [0.88, 7, -17.5]
            },
            "prompt": "What does the district need before you can bargain?",
            deeds: [
                {
                    id: 'loaf', at: [15.6, 1.65, -1], verb: 'Take the bread',
                    carry: { thing: 'loaf', to: [-12.9, 0.24, 12.4], verb: 'Share it out' },
                    flag: 'shared-bread', name: 'Woman in the queue',
                    reply: 'For the whole queue? Then a piece each, and the children first. Yesterday we stood here until dark and went home with nothing.',
                },
            ],
            murmurs: [
                { id: 'front', kind: 'greatcoat-1917', at: [4.6, 0.24, 13.4], facing: -0.6, clip: 'wait', tint: '#6b6a5c', line: 'I walked home from the front. Nobody stopped me. They were walking too.' },
                { id: 'votes', kind: 'cap-worker', at: [-8.4, 0.24, -13], facing: 1.4, clip: 'look', tint: '#4f4a42', line: 'In our factory we vote on everything now. Yesterday, on the soup.' },
            ],
            "hotspots": [
                {
                    "id": "lenin-bread",
                    "person": true,
                    "icon": "🍞",
                    "position": [-18.38, 0.32, 10.5],
                    "label": "Bread queue",
                    "title": "A city cannot eat a slogan",
                    "description": "The bakery is running short. A worker asks who can check the rations if another wagon fails to arrive.",
                    "closeUp": {
                        "path": [
                            [-7.7, 5.6, 21],
                            [-7.7, 5.6, 21]
                        ],
                        "lookPath": [
                            [-19.25, 3.94, 5.95]
                        ],
                        "duration": 0.65,
                        "fov": 46
                    }
                },
                {
                    "id": "lenin-rail",
                    "icon": "🚂",
                    "position": [23.1, 0.32, -5.25],
                    "label": "Railway dispatch",
                    "title": "The line that feeds Petrograd",
                    "description": "The dispatch crew will move the grain if elected workers and residents can inspect what reaches the city.",
                    "closeUp": {
                        "path": [
                            [13.65, 5.86, 11.9],
                            [13.65, 5.86, 11.9]
                        ],
                        "lookPath": [
                            [26.25, 3.68, -8.22]
                        ],
                        "duration": 0.65,
                        "fov": 46
                    }
                },
                {
                    "id": "lenin-press",
                    "person": true,
                    "icon": "📰",
                    "position": [-16.28, 0.32, -22.75],
                    "label": "Printing room",
                    "title": "Who may disagree?",
                    "description": "The printers want to keep publishing criticism whoever takes power. Will the next government let them?",
                    "closeUp": {
                        "path": [
                            [-6.12, 4.99, -15.05],
                            [-6.12, 4.99, -15.05]
                        ],
                        "lookPath": [
                            [-18.9, 3.85, -27.12]
                        ],
                        "duration": 0.65,
                        "fov": 43
                    }
                },
                {
                    "id": "lenin-council",
                    "icon": "🏛",
                    "position": [0, 0.32, -54.25],
                    "label": "Enter negotiations",
                    "title": "The council is waiting",
                    "description": "Supply, authority and the right to oppose are on the table. What you promise here will affect who stands with you later.",
                    "closeUp": {
                        "path": [
                            [8.4, 8.75, -33.25],
                            [8.4, 8.75, -33.25]
                        ],
                        "lookPath": [
                            [0, 8.75, -63]
                        ],
                        "duration": 0.65,
                        "fov": 43
                    },
                    "advancesTo": "supply"
                }
            ]
        },
        "supply": {
            "id": "supply",
            "kind": "choice",
            "environment": "petrograd-1917",
            "camera": {
                "position": [12.6, 6.3, 16.62],
                "target": [26.78, 3.76, -10.5]
            },
            "title": "Bread before power",
            "prompt": "A grain train waits outside Petrograd. Who should control its delivery?",
            "options": [
                {
                    "id": "ledger",
                    "label": "Publish a joint ration ledger",
                    "description": "Share inspection with elected workers and residents. Slower bargaining buys trust.",
                    "effects": {
                        "diplomacy": 18,
                        "freedom": 8,
                        "strength": -5
                    },
                    "flags": [
                        "accountable"
                    ],
                    "next": "ledger-result"
                },
                {
                    "id": "guards",
                    "label": "Seize the dispatch office",
                    "description": "Move the train under armed orders. You gain immediate leverage but railway delegates remember the threat.",
                    "effects": {
                        "strength": 15,
                        "chaos": 12,
                        "freedom": -15
                    },
                    "flags": [
                        "coerced"
                    ],
                    "next": "guards-result"
                },
                {
                    "id": "defer",
                    "label": "Leave supply to the ministry",
                    "description": "Avoid a confrontation, but give residents no way to hold your committee responsible.",
                    "effects": {
                        "diplomacy": -8,
                        "chaos": 8
                    },
                    "flags": [
                        "deferred"
                    ],
                    "next": "defer-result"
                }
            ]
        },
        "ledger-result": {
            "id": "ledger-result",
            "kind": "cinematic",
            "environment": "petrograd-1917",
            "place": { "title": "Railway dispatch", "subtitle": "Joint inspection" },
            "next": "mandate",
            "shots": [
                {
                    "path": [
                        [15.92, 4.9, 3.15],
                        [18.2, 4.38, 0.7]
                    ],
                    "lookPath": [
                        [24.85, 2.8, -7]
                    ],
                    "duration": 7,
                    "fov": 40
                }
            ],
            "narration": [
                {
                    "text": "The first wagon unloads under joint inspection. Your committee gives up some control, and railway delegates stay at the table."
                }
            ]
        },
        "guards-result": {
            "id": "guards-result",
            "kind": "cinematic",
            "environment": "petrograd-1917",
            "place": { "title": "Railway dispatch", "subtitle": "Under guard" },
            "next": "mandate",
            "shots": [
                {
                    "path": [
                        [28.4, 5.08, -0.2],
                        [27.2, 4.85, -1.6]
                    ],
                    "lookPath": [
                        [25.6, 3.15, -15.58]
                    ],
                    "duration": 7,
                    "fov": 43
                }
            ],
            "narration": [
                {
                    "text": "Grain arrives under guard. Some railway delegates leave. You have the delivery and fewer people willing to stand with you."
                }
            ]
        },
        "defer-result": {
            "id": "defer-result",
            "kind": "cinematic",
            "environment": "petrograd-1917",
            "place": { "title": "Bakery", "subtitle": "Still waiting" },
            "next": "mandate",
            "shots": [
                {
                    "path": [
                        [-6.65, 4.73, 28.7],
                        [-7.7, 4.64, 25.72]
                    ],
                    "lookPath": [
                        [-18.55, 2.62, 15.75]
                    ],
                    "duration": 7,
                    "fov": 44
                }
            ],
            "narration": [
                {
                    "text": "The ministry promises action. The bread line grows, and you go to Smolny without a delivery agreement."
                }
            ]
        },
        "mandate": {
            "id": "mandate",
            "kind": "choice",
            "environment": "smolny-1917",
            "camera": {
                "position": [3.32, 5.21, -3.85],
                "target": [0.65, 3.15, -18.72]
            },
            "title": "Who should govern?",
            "prompt": "Lenin calls for a transfer of power. Socialist rivals fear one-party rule. Whose authority will you back?",
            "options": [
                {
                    "id": "plural",
                    "label": "Build a broad socialist agreement",
                    "description": "Negotiate a government accountable to plural soviets. You must share authority and accept opposition.",
                    "effects": {
                        "diplomacy": 15,
                        "strength": -8
                    },
                    "flags": [
                        "plural"
                    ],
                    "next": "vikzhel-wire"
                },
                {
                    "id": "party",
                    "historical": true,
                    "label": "Back Bolshevik seizure of power",
                    "description": "Support the uprising. Control of the capital does not settle how the country should be governed.",
                    "effects": {
                        "strength": 18,
                        "chaos": 12
                    },
                    "flags": [
                        "party"
                    ],
                    "next": "october-court"
                },
                {
                    "id": "election",
                    "label": "Wait for the Constituent Assembly",
                    "description": "Reject an immediate seizure and seek authority through national elections. Delay carries its own risks.",
                    "effects": {
                        "freedom": 15,
                        "strength": -10
                    },
                    "flags": [
                        "election"
                    ],
                    "next": "election-bridge"
                }
            ]
        },
        "plural-bridge": {
            "id": "plural-bridge",
            "kind": "cinematic",
            "environment": "smolny-1917",
            "place": { "title": "Smolny", "subtitle": "The delegates stay" },
            "next": "plural-rights",
            "shots": [
                {
                    "path": [
                        [8.54, 4.17, -0.09],
                        [7.47, 3.82, -0.96]
                    ],
                    "lookPath": [
                        [-1.7, 2.36, -8.42]
                    ],
                    "duration": 7,
                    "fov": 42
                }
            ],
            "narration": [
                {
                    "text": "The other socialist delegates stay. They want to know whether they will still have a voice when they criticize the government."
                }
            ]
        },
        "party-bridge": {
            "id": "party-bridge",
            "kind": "cinematic",
            "environment": "petrograd-1917",
            "place": { "title": "Petrograd", "subtitle": "6–7 November 1917" },
            "next": "party-rights",
            "shots": [
                {
                    "path": [
                        [11.4, 5.9, -20.5],
                        [6.6, 5.2, -25.2]
                    ],
                    "lookPath": [
                        [-1.6, 9.2, -62]
                    ],
                    "duration": 7,
                    "fov": 50
                },
                {
                    "path": [
                        [-2.6, 4.5, -36.4],
                        [-0.6, 4.3, -41.2]
                    ],
                    "lookPath": [
                        [4.2, 5.1, -62.48]
                    ],
                    "duration": 7,
                    "fov": 45
                }
            ],
            "narration": [
                {
                    "text": "On 6–7 November, Bolshevik-led forces took key sites across Petrograd."
                },
                {
                    "text": "The uprising has won control of the capital. The elected assembly will still claim the right to govern."
                }
            ]
        },
        "election-bridge": {
            "id": "election-bridge",
            "kind": "cinematic",
            "environment": "smolny-1917",
            "place": { "title": "Smolny", "subtitle": "The decision to wait" },
            "next": "election-street",
            "shots": [
                {
                    "path": [
                        [9.62, 4.38, 1.57],
                        [8.22, 3.97, 0.35]
                    ],
                    "lookPath": [
                        [2.62, 2.59, -7.88]
                    ],
                    "duration": 7,
                    "fov": 39
                }
            ],
            "narration": [
                {
                    "text": "Your committee will wait for a national vote. The ballot box settles who may govern once the votes are counted."
                }
            ]
        },
        "election-street": {
            "id": "election-street",
            "kind": "cinematic",
            "environment": "petrograd-1917",
            "place": { "title": "Outside Smolny", "subtitle": "War and land" },
            "next": "polling-day",
            "shots": [
                {
                    "path": [
                        [5.6, 3.9, 2.4],
                        [4.4, 3.7, 0.6]
                    ],
                    "lookPath": [
                        [-1.6, 3.5, -30],
                        [-1.9, 3.5, -30]
                    ],
                    "duration": 7,
                    "fov": 42
                }
            ],
            "narration": [
                {
                    "text": "Outside, soldiers are leaving the front and disputes over land are spreading. Those problems will be waiting for whoever wins."
                }
            ]
        },
        "plural-rights": {
            "id": "plural-rights",
            "kind": "choice",
            "environment": "smolny-1917",
            "camera": {
                "position": [-11.9, 4.73, -1.84],
                "target": [-4.46, 2.62, -7.21]
            },
            "title": "The right to oppose",
            "prompt": "A newspaper attacks your committee. Can your partners challenge you publicly?",
            "options": [
                {
                    "id": "protect",
                    "label": "Guarantee open debate and elections",
                    "description": "Keep the press open. Your earlier supply bargain determines whether partners believe the guarantee.",
                    "effects": {
                        "freedom": 20
                    },
                    "flags": [
                        "protect"
                    ],
                    "next": "tauride-open"
                },
                {
                    "id": "censor",
                    "label": "Suspend hostile papers",
                    "description": "Call censorship temporary. Partners see that dissent now depends on your permission.",
                    "effects": {
                        "freedom": -25,
                        "chaos": 15
                    },
                    "flags": [
                        "censor"
                    ],
                    "next": "tauride-open"
                }
            ]
        },
        "party-rights": {
            "id": "party-rights",
            "kind": "choice",
            "environment": "smolny-1917",
            "camera": {
                "position": [10.6, 7.4, -5.2],
                "target": [11.6, -1.6, -20.65]
            },
            "title": "Who can challenge the new government?",
            "prompt": "The elected Constituent Assembly claims the right to govern. What will you concede to it?",
            "options": [
                {
                    "id": "protect",
                    "label": "Accept an independent assembly",
                    "description": "Let the elected assembly challenge your party, even if it can remove you from office.",
                    "effects": {
                        "freedom": 20,
                        "diplomacy": 10
                    },
                    "flags": [
                        "protect"
                    ],
                    "next": "tauride-open"
                },
                {
                    "id": "dissolve",
                    "historical": true,
                    "label": "Place soviet power above the assembly",
                    "description": "Disperse the assembly and end its claim to power, as the Bolshevik leadership did in January 1918.",
                    "effects": {
                        "freedom": -30,
                        "strength": 15
                    },
                    "flags": [
                        "dissolve"
                    ],
                    "next": "tauride-closing"
                }
            ]
        },
        "election-rights": {
            "id": "election-rights",
            "kind": "choice",
            "environment": "smolny-1917",
            "camera": {
                "position": [9.19, 4.41, -0.96],
                "target": [3.01, 2.59, -7.88]
            },
            "title": "A promise needs a date",
            "prompt": "Will you commit to the election or put it off until the emergency passes?",
            "options": [
                {
                    "id": "protect",
                    "label": "Bind the committee to the vote",
                    "description": "Accept the result and independent oversight. Cooperation still depends on your treatment of the railway workers.",
                    "effects": {
                        "freedom": 15,
                        "diplomacy": 8
                    },
                    "flags": [
                        "protect"
                    ],
                    "next": "tauride-open"
                },
                {
                    "id": "delay",
                    "label": "Postpone until order returns",
                    "description": "An emergency without an end date leaves residents with another unelected authority.",
                    "effects": {
                        "chaos": 15,
                        "freedom": -20
                    },
                    "flags": [
                        "delay"
                    ],
                    "next": "tauride-empty"
                }
            ]
        },
        'october-court': {
            id: 'october-court',
            kind: 'explore',
            environment: 'petrograd-1917',
            place: { title: 'The court of Smolny', subtitle: 'Evening of 6 November 1917' },
            prompt: 'Your name is on a paper that is waiting at the top of the steps. Cross the court and fetch it.',
            camera: { position: [4, 9, 4], target: [0, 5, -50] },
            walk: { player: 'witness', start: [1.4, .24, -13], facing: Math.PI, bounds: [-15.4, 15.8, -55.2, -9], blocks: COURT.map(block) },
            murmurs: [
                { id: 'court-boy', kind: 'cap-worker', at: [-2.9, .24, -20], facing: 1.2, clip: 'wait', tint: '#5a4a3c', line: 'My mother thinks I am at evening school.' },
                { id: 'court-guard', kind: 'greatcoat-1917', at: [4.6, .24, -46.4], facing: -1.4, clip: 'breathe', tint: '#6d6656', line: 'They told us to guard Smolny. They did not say from whom.' },
            ],
            hotspots: [
                {
                    id: 'court-fire', person: true, icon: '🔥', position: [-3.4, .6, -33.4], label: 'The fire',
                    title: 'Who is here',
                    description: 'A sailor from Kronstadt, a weaver, a soldier who has never seen the front. They are burning the firewood of a school for the daughters of the nobility. The soldier asks what happens tomorrow. Tomorrow, says the weaver, the bread still has to be baked.',
                },
                {
                    id: 'court-gun', person: true, icon: '⚙', position: [3.4, .6, -28.6], label: 'The machine gun',
                    title: 'From the road nobody can tell',
                    description: 'They pushed it out of the cellar an hour ago, and nobody can find a belt that fits. The gunner has sat down behind it all the same. From the road, he says, nobody can tell.',
                },
                {
                    id: 'court-pass', person: true, icon: '🎫', position: [4.4, .6, -51.4], label: 'The sentry',
                    title: 'A pass of the wrong colour',
                    description: 'The passes have been changed since noon. The sentry holds back a man who swears that he sits on the committee upstairs. They all say that tonight, says the sentry. Then somebody pushes from behind, and everyone is inside.',
                },
                {
                    id: 'court-steps', icon: '📄', position: [0, .6, -54.6], label: 'Take the paper',
                    title: 'Commissar of the telegraph',
                    description: 'The ink is still wet. The paper gives you the central telegraph office. It does not give you any men. Ask the soldiers of the Keksholm regiment at the door, says the secretary. They might listen to you.',
                    advancesTo: 'telegraph-choice',
                },
            ],
        },
        'telegraph-choice': {
            id: 'telegraph-choice',
            kind: 'choice',
            environment: 'telegraph-1917',
            camera: { position: [4.4, 4.7, 11], target: [-.6, 2.3, -7] },
            title: 'The wires',
            prompt: 'The soldiers have let you in. The clerks have taken their hands off the keys. Every line out of the city runs through this room.',
            options: [
                {
                    id: 'ask-clerks', label: 'Ask the clerks to go on working',
                    description: 'Nothing is read, nothing is held back. You cannot run this room without them, and they know it.',
                    effects: { diplomacy: 8, strength: -3 }, flags: ['wires-open'], next: 'liteiny-walk',
                },
                {
                    id: 'hold-wires', historical: true, label: 'Put a guard behind every key',
                    description: 'Only what your committee has signed goes out. The telegrams of the government stay in the tray.',
                    effects: { strength: 10, freedom: -8 }, flags: ['wires-held'], next: 'liteiny-walk',
                },
                {
                    id: 'cut-palace', label: 'Cut only the Winter Palace',
                    description: 'The ministers lose their line. Everybody else may go on telegraphing, about you as well.',
                    effects: { strength: 4, chaos: 4 }, flags: ['wires-cut'], next: 'liteiny-walk',
                },
            ],
        },
        // On foot to Smolny, past the cadets and the riders
        'liteiny-walk': {
            kind: 'sneak',
            id: 'liteiny-walk',
            environment: 'petrograd-1917',
            course: 'smolny',
            place: { title: 'Liteiny Bridge', subtitle: 'Petrograd · Night of 6 November 1917' },
            prompt: 'Tonight you are Lenin: a wig, a worker’s cap, a bandage round your cheek. Every patrol has orders to arrest you. Smolny is across the bridge.',
            goals: [
                { id: 'bridge-end', label: 'The far bank', done: { speaker: 'Eino Rahja', text: 'Over the river. Now the Shpalernaya. Stay close to the walls, Vladimir Ilyich.' } },
                { id: 'yard', label: 'The dark yard', done: { speaker: 'Eino Rahja', text: 'Riders. Let them pass.' } },
                { id: 'gate', label: 'Smolny', done: { text: 'Every window is lit. Nobody at the gate knows the man with the bandage.' } },
            ],
            stir: { speaker: 'Cadet', text: 'Halt. What was that?' },
            lost: { speaker: 'Cadet', text: 'Nothing. Only the wind off the river.' },
            halt: { speaker: 'Cadet', text: '“Halt! Your papers.” The cadet lifts his lantern to your face. Who are you, and where are you going so late?' },
            answers: [
                {
                    id: 'drunk', historical: true, to: 'on', flags: ['walk-drunk'], label: 'Let Rahja play the drunk',
                    description: 'He sways up to the cadets and starts a quarrel. You pull down your cap and walk on.',
                    reply: { speaker: 'Cadet', text: 'Take your friend home, old man, before he falls in the river.' },
                },
                {
                    id: 'paper', to: 'on', flags: ['walk-paper'], label: 'Show the false paper',
                    description: 'It says you are Konstantin Ivanov, a worker from Sestroretsk. In the photograph you wear the same wig, and the cadet has a good lantern.',
                    reply: { speaker: 'Cadet', text: 'Ivanov. With a face like that you need a dentist. The paper stays with me.' },
                },
                {
                    id: 'run', to: 'back', flags: ['walk-ran'], label: 'Run for the dark',
                    description: 'Between the houses nobody has lit a lamp. You lose a little time, and your breath.',
                    reply: { speaker: 'Eino Rahja', text: 'That was close. Wait here until they have gone round again.' },
                },
            ],
            unseen: 'walk-unseen',
            around: 'walk-late',
            next: 'smolny-door',
        },
        'smolny-door': {
            kind: 'cinematic',
            id: 'smolny-door',
            environment: 'smolny-1917',
            place: { title: 'Smolny', subtitle: 'Shortly before midnight' },
            next: 'party-bridge',
            shots: [
                { path: [[8.54, 4.17, -.09], [6.9, 3.7, -1.6]], lookPath: [[-1.7, 2.36, -8.42]], duration: 8, fov: 46 },
                { path: [[-6.4, 3.3, -1.4], [-5.2, 3, -3]], lookPath: [[1.6, 2, -9.4]], duration: 8, fov: 38 },
            ],
            narration: [
                { text: 'At the door the passes have changed colour since the morning, and yours is white. The guards argue, the crowd behind you pushes, and suddenly you are inside.' },
                { text: 'You sit down and take off the cap, and the wig comes off with it. At the next table somebody stops eating.' },
            ],
        },
        'vikzhel-wire': {
            id: 'vikzhel-wire',
            kind: 'cinematic',
            environment: 'telegraph-1917',
            place: { title: 'Central telegraph office', subtitle: 'Petrograd · November 1917' },
            next: 'vikzhel-choice',
            shots: [
                { path: [[11.4, 6.4, 8.6], [8, 5.2, 5.6]], lookPath: [[-3, 1.8, -9]], duration: 8, fov: 50 },
                { path: [[-3, 2.6, .6], [-3.5, 2.4, .1]], lookPath: [[-4.6, 1.5, -2.2]], duration: 7, fov: 40 },
            ],
            narration: [
                { text: 'The railway union has sent one sentence to every station between Petrograd and Vladivostok. A government of all the socialist parties, or at midnight the trains stop.' },
                { text: 'The tape runs through your fingers. At the other end a man is waiting for your answer. His hand is the one that stops the trains.' },
            ],
        },
        'vikzhel-choice': {
            id: 'vikzhel-choice',
            kind: 'choice',
            environment: 'telegraph-1917',
            camera: { position: [4.4, 4.7, 11], target: [-.6, 2.3, -7] },
            title: 'The railwaymen are waiting',
            prompt: 'The operator has laid his finger on the key. What does your committee answer?',
            options: [
                {
                    id: 'seat-rail', label: '“Come and sit down with us.”',
                    description: 'The railwaymen get seats and a vote. Your own people will call it weakness.',
                    effects: { diplomacy: 10, strength: -5 }, flags: ['rail-seated'], next: 'plural-bridge',
                },
                {
                    id: 'grain-first', label: '“Let the bread through first.”',
                    description: 'Grain trains run, everything else may stand still. It is a small agreement, but you can keep it.',
                    effects: { diplomacy: 5, chaos: -4 }, flags: ['rail-grain'], next: 'plural-bridge',
                },
                {
                    id: 'drive-trains', label: '“Then we will drive them ourselves.”',
                    description: 'There are stokers who would dare. There are not many of them, and the line is long.',
                    effects: { strength: 8, chaos: 8 }, flags: ['rail-defied'], next: 'plural-bridge',
                },
            ],
        },
        'polling-day': {
            id: 'polling-day',
            kind: 'explore',
            environment: 'petrograd-1917',
            place: { title: 'Election day', subtitle: 'Petrograd · 25 November 1917' },
            prompt: 'Your committee has sent you to watch the vote in the district. Watch it, and keep your hands in your pockets.',
            camera: { position: [4, 9, 6], target: [-2, 4, -38] },
            walk: { player: 'witness', start: [3.4, .24, -17], facing: Math.PI, bounds: [-13.6, 15.4, -48, -9], blocks: POLL.map(block) },
            murmurs: [
                { id: 'poll-secret', kind: 'headscarf-woman', at: [8.4, .24, -26.4], facing: -1, clip: 'wait', tint: '#6d5560', line: 'And nobody may look? Not even my husband?' },
                { id: 'poll-front', kind: 'greatcoat-1917', at: [-6.6, .24, -22], facing: .8, clip: 'look', tint: '#6b6a5c', line: 'At the front we voted in a shell hole. I held the lamp.' },
            ],
            hotspots: [
                {
                    id: 'poll-lists', person: true, icon: '📋', position: [-8.6, .6, -34.4], label: 'The lists',
                    title: 'Nineteen lists',
                    description: 'Nineteen lists hang on the board, each with a number. A soldier asks which one is for peace. Several, says the clerk. And which one for peace and land? Not so many. The soldier stays there for a long time.',
                },
                {
                    id: 'poll-women', person: true, icon: '🗳', position: [3.6, .6, -29.4], label: 'The queue',
                    title: 'For the first time',
                    description: 'More than half of those waiting are women. In London and Washington they still may not vote for a parliament. A laundress has scrubbed her hands twice this morning so that they leave no mark on the paper.',
                },
                {
                    id: 'poll-box', person: true, icon: '✉', position: [-2.6, .6, -33.6], label: 'The ballot box',
                    title: 'Three people who do not trust each other',
                    description: 'Three members from three parties guard the box and do not let each other out of their sight. That is how it should be, says the chairman. You will have to report on the count. You know already that the villages will not vote the way you do.',
                    advancesTo: 'election-rights',
                },
            ],
        },
        'tauride-closing': {
            id: 'tauride-closing',
            kind: 'explore',
            environment: 'tauride-1918',
            place: { title: 'The Tauride Palace', subtitle: 'Night of 18–19 January 1918' },
            prompt: 'It is after four in the morning. Your party has left the hall. You have been sent back in to see how it ends.',
            camera: { position: [2, 7, 16], target: [0, 4, -20] },
            walk: hall([.4, .8]),
            deeds: [{
                id: 'candles', at: [9.4, .1, -11.4], verb: 'Lift the box',
                carry: { thing: 'candles', to: [-6.3, .1, -8], verb: 'Hand it over' },
                flag: 'candles-lit', name: 'Deputy from Tambov',
                reply: 'Candles! Then they may switch off whatever they like. Pass them along, one for every second row.',
            }],
            murmurs: [
                { id: 'night-sentry', kind: 'sailor', at: [1.9, .1, 4.4], facing: -1.4, clip: 'wait', tint: '#33404e', line: 'Twelve hours of speeches. My feet know them all.' },
                { id: 'night-clerk', kind: 'blouse-woman', at: [6.6, .1, -14.6], facing: -.6, clip: 'look', tint: '#6d6a62', line: 'I take down every word. Somebody will want to know.' },
            ],
            hotspots: [
                {
                    id: 'night-bread', person: true, icon: '🕯', position: [4.8, .5, -9.6], label: 'Half a sandwich',
                    title: 'Bread and candles',
                    description: 'The deputies brought candles, in case the light was cut off, and bread, in case the kitchen was closed. An old man breaks his sandwich in two and holds out half. He knows very well which party you belong to.',
                },
                {
                    id: 'night-empty', icon: '🧤', position: [-7.4, .5, -10.8], label: 'The empty benches',
                    title: 'Your side of the hall',
                    description: 'Your people walked out after midnight. A glove is still lying on one of the seats. In the afternoon soldiers fired on a march for this Assembly. There were workers from the Obukhov factory among the dead.',
                },
                {
                    id: 'night-sailor', person: true, icon: '⚓', position: [1.6, .5, -14.4], label: 'The sailor',
                    title: '“The guard is tired”',
                    description: 'The sailor Zheleznyakov climbs up to the chair and lays a hand on the chairman\'s shoulder. The guard is tired, he says. Please leave the hall. Chernov reads out the land law, faster and faster. Somewhere behind him the first lamps go out.',
                    advancesTo: 'reflection',
                },
            ],
        },
        'tauride-open': {
            id: 'tauride-open',
            kind: 'explore',
            environment: 'tauride-1918',
            place: { title: 'The Tauride Palace', subtitle: '18 January 1918' },
            prompt: 'The Assembly is sitting. From today your committee is one voice among many. Go in and find out what that sounds like.',
            camera: { position: [2, 7, 16], target: [0, 4, -20] },
            walk: hall([.4, .8]),
            murmurs: [
                { id: 'open-sentry', kind: 'sailor', at: [1.9, .1, 4.4], facing: -1.4, clip: 'wait', tint: '#33404e', line: 'We are here to guard them. I had to ask twice.' },
                { id: 'open-clerk', kind: 'blouse-woman', at: [6.6, .1, -14.6], facing: -.6, clip: 'look', tint: '#6d6a62', line: 'Seven hundred names. I can already spell most of them.' },
            ],
            hotspots: [
                {
                    id: 'open-peasant', person: true, icon: '🌾', position: [6.6, .5, -10.4], label: 'A deputy from the villages',
                    title: 'Sewn into the lining',
                    description: 'He has been on the road for eleven days, by sledge and by train. His mandate is sewn into the lining of his coat. It says: land, and no more soldiers. He wants to know where he has to hand it in.',
                },
                {
                    id: 'open-press', person: true, icon: '📰', position: [-5.2, .5, -12.4], label: 'The press table',
                    title: 'Count the empty chairs',
                    description: 'There is room for eleven newspapers at this table. Count the empty chairs, says a reporter, and you know what kind of government you are.',
                },
                {
                    id: 'open-bell', icon: '🔔', position: [1.6, .5, -14.4], label: 'Ask for the floor',
                    title: 'Three minutes',
                    description: 'The chairman rings his bell. The first motion is the land law, the second is yours, the third is directed against you. The deputy has three minutes, he says. Nobody has ever given your party a time limit before.',
                    advancesTo: 'reflection',
                },
            ],
        },
        'tauride-empty': {
            id: 'tauride-empty',
            kind: 'explore',
            environment: 'tauride-1918',
            place: { title: 'The Tauride Palace', subtitle: 'January 1918 · No sitting today' },
            prompt: 'The Assembly will meet when order returns, your committee has decided. Until then somebody has to lock the hall. That is you.',
            camera: { position: [2, 7, 16], target: [0, 4, -20] },
            walk: hall([.4, .8]),
            murmurs: [
                { id: 'empty-lamp', kind: 'cap-worker', at: [1.9, .1, 4.4], facing: -1.4, clip: 'look', tint: '#4f4a42', line: 'One lamp is allowed. I change which one, so that none is offended.' },
            ],
            hotspots: [
                {
                    id: 'empty-cards', icon: '🪑', position: [-6.6, .5, -8.4], label: 'The name cards',
                    title: 'Is it today?',
                    description: 'A card with a name lies on every seat. Some of these men are in the city already. They sleep three to a room and come to the gate every morning to ask whether it is today.',
                },
                {
                    id: 'empty-stove', person: true, icon: '🔥', position: [7, .5, -10.2], label: 'The stove keeper',
                    title: 'How will we know?',
                    description: 'She heats the hall every other day so that the pipes do not burst. Nobody pays her for it. How will we know, she asks, that order has returned? Does somebody write to us?',
                },
                {
                    id: 'empty-key', person: true, icon: '🗝', position: [1.6, .5, -14.4], label: 'The key',
                    title: 'The last column',
                    description: 'The porter gives you the key and a book to sign. He has kept it since the first Duma. Name, date, time. The last column is headed: Returned.',
                    advancesTo: 'reflection',
                },
            ],
        },
        "reflection": {
            "id": "reflection",
            "kind": "cinematic",
            "environment": "smolny-1917",
            "place": { "title": "Smolny", "subtitle": "Decisions on record" },
            "next": "end",
            "shots": [
                {
                    "path": [
                        [2.27, 5.69, -0.35],
                        [1.66, 5.25, -1.31]
                    ],
                    "lookPath": [
                        [-0.7, 2.4, -7.88]
                    ],
                    "duration": 7,
                    "fov": 42
                }
            ],
            "narration": [
                {
                    "text": "The council has heard your final decision. These are the commitments the other delegates will take away."
                }
            ]
        },
        "end": {
            "kind": "ending",
            "id": "end"
        }
    },
    "endings": [
        {
            "id": "coalition",
            "environment": "smolny-1917",
            "camera": { "position": [6.51, 4.62, -0.19], "target": [-1.14, 2.68, -8.61], "fov": 46 },
            "title": "A table with more than one voice",
            "subtitle": "Counterfactual · accountable coalition",
            "icon": "◈",
            "color": "#d4a462",
            "requiresFlags": [
                "plural",
                "protect",
                "accountable"
            ],
            "priority": 90,
            "epilogue": [
                {
                    "text": "Publishing the ration ledger gives your partners a reason to trust the agreement. Rival socialists keep their seats and the press stays open while the coalition faces hunger, war and land disputes."
                }
            ]
        },
        {
            "id": "assembly",
            "environment": "smolny-1917",
            "camera": { "position": [6.33, 4.25, -1.05], "target": [3.08, 2.48, -8.14], "fov": 42 },
            "title": "The ballot remains open",
            "subtitle": "Counterfactual · an electoral bargain",
            "icon": "◈",
            "color": "#d4a462",
            "requiresFlags": [
                "election",
                "protect",
                "accountable"
            ],
            "priority": 90,
            "epilogue": [
                {
                    "text": "You shared control of food deliveries and agreed to accept the vote. Your partners stay long enough for voters to decide who will govern."
                }
            ]
        },
        {
            "id": "limited",
            "environment": "smolny-1917",
            "camera": { "position": [10.33, 4.73, -8.21], "target": [12.69, 3.26, -21.4], "fov": 43 },
            "title": "Power accepts a boundary",
            "subtitle": "Counterfactual · a constrained victory",
            "icon": "◈",
            "color": "#d4a462",
            "requiresFlags": [
                "party",
                "protect"
            ],
            "priority": 80,
            "epilogue": [
                {
                    "text": "You supported the uprising, then recognized an assembly that could remove its victors from office. The new government must answer to an institution it cannot command."
                }
            ]
        },
        {
            "id": "consolidation",
            "environment": "petrograd-1917",
            "camera": { "position": [-1.6, 5.1, -34.5], "target": [1.4, 7.6, -64.28], "fov": 46 },
            "historical": true,
            "title": "Power without a rival mandate",
            "subtitle": "Historical direction · assembly dissolved",
            "icon": "◈",
            "color": "#d4a462",
            "requiresFlags": [
                "party",
                "dissolve"
            ],
            "priority": 85,
            "epilogue": [
                {
                    "text": "The victors disperse the Constituent Assembly. They tighten their hold on government as civil war and repression spread."
                }
            ]
        },
        {
            "id": "brittle",
            "environment": "petrograd-1917",
            "camera": { "position": [-8.14, 4.62, 23.62], "target": [-17.59, 2.54, 14.63], "fov": 46 },
            "title": "Promises without trust",
            "subtitle": "Counterfactual · a fragile settlement",
            "icon": "◈",
            "color": "#d4a462",
            "requiresFlags": [],
            "priority": 0,
            "epilogue": [
                {
                    "text": "Your committee needs cooperation to turn its promises into policy. The people who could make the agreement work now doubt that it will protect their interests."
                }
            ]
        }
    ],
    "characters": {
        "lenin": {
            "id": "lenin",
            "name": "Vladimir Lenin",
            "role": "Bolshevik leader",
            "face": "/images/chapters/lenin-revolution/faces/vladimir-lenin.webp",
            "outfit": "statesman",
            "balding": true,
            "hair": "#493f36",
            "skin": "#c69a75",
            "robe": "#343a40",
            "accent": "#72534a",
            "breeches": "#30363a"
        }
    }
};
