// A fictional district delegate explores the real political dilemmas of 1917.
import type { ExperienceScript } from '../types';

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
                    "next": "plural-bridge"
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
                    "next": "party-bridge"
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
            "next": "election-rights",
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
                    "next": "reflection"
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
                    "next": "reflection"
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
                    "next": "reflection"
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
                    "next": "reflection"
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
                    "next": "reflection"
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
                    "next": "reflection"
                }
            ]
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
