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
    "beats": {
        "arrival": {
            "id": "arrival",
            "kind": "cinematic",
            "environment": "petrograd-1917",
            "next": "district",
            "shots": [
                {
                    "path": [
                        [7.2, 5.75, 23.7],
                        [6.1, 4.58, 18.76]
                    ],
                    "lookPath": [
                        [-0.86, 5.2, -37]
                    ],
                    "duration": 9,
                    "fov": 46
                },
                {
                    "path": [
                        [-4.5, 2.8, 14],
                        [-5.4, 2.7, 12]
                    ],
                    "lookPath": [
                        [-10.5, 2.35, 3]
                    ],
                    "duration": 7,
                    "fov": 46
                },
                {
                    "path": [
                        [8.6, 5.1, -12],
                        [6.7, 4.6, -16]
                    ],
                    "lookPath": [
                        [0, 5.5, -38]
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
                "position": [6.5, 12, 33],
                "target": [0.5, 4, -10]
            },
            "prompt": "What does the district need before you can bargain?",
            "hotspots": [
                {
                    "id": "lenin-bread",
                    "position": [-10.5, 0.18, 6],
                    "label": "Bread queue",
                    "title": "A city cannot eat a slogan",
                    "description": "The bakery is running short. A worker asks who can check the rations if another wagon fails to arrive.",
                    "closeUp": {
                        "path": [
                            [-4.4, 3.2, 12],
                            [-4.4, 3.2, 12]
                        ],
                        "lookPath": [
                            [-11, 2.25, 3.4]
                        ],
                        "duration": 0.65,
                        "fov": 46
                    }
                },
                {
                    "id": "lenin-rail",
                    "position": [13.2, 0.18, -3],
                    "label": "Railway dispatch",
                    "title": "The line that feeds Petrograd",
                    "description": "The dispatch crew will move the grain if elected workers and residents can inspect what reaches the city.",
                    "closeUp": {
                        "path": [
                            [7.8, 3.35, 6.8],
                            [7.8, 3.35, 6.8]
                        ],
                        "lookPath": [
                            [15, 2.1, -4.7]
                        ],
                        "duration": 0.65,
                        "fov": 46
                    }
                },
                {
                    "id": "lenin-press",
                    "position": [-9.3, 0.18, -13],
                    "label": "Printing room",
                    "title": "Who may disagree?",
                    "description": "The printers want to keep publishing criticism whoever takes power. Will the next government let them?",
                    "closeUp": {
                        "path": [
                            [-3.5, 2.85, -8.6],
                            [-3.5, 2.85, -8.6]
                        ],
                        "lookPath": [
                            [-10.8, 2.2, -15.5]
                        ],
                        "duration": 0.65,
                        "fov": 43
                    }
                },
                {
                    "id": "lenin-council",
                    "position": [0, 0.18, -31],
                    "label": "Enter negotiations",
                    "title": "The council is waiting",
                    "description": "Supply, authority and the right to oppose are on the table. What you promise here will affect who stands with you later.",
                    "closeUp": {
                        "path": [
                            [4.8, 5, -19],
                            [4.8, 5, -19]
                        ],
                        "lookPath": [
                            [0, 5, -36]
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
                "position": [7.2, 3.6, 9.5],
                "target": [15.3, 2.15, -6]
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
            "next": "mandate",
            "shots": [
                {
                    "path": [
                        [9.1, 2.8, 1.8],
                        [10.4, 2.5, 0.4]
                    ],
                    "lookPath": [
                        [14.2, 1.6, -4]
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
            "next": "mandate",
            "shots": [
                {
                    "path": [
                        [17.9, 2.9, -.35],
                        [17.2, 2.77, -1.6]
                    ],
                    "lookPath": [
                        [14.8, 1.8, -8.9]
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
            "next": "mandate",
            "shots": [
                {
                    "path": [
                        [-3.8, 2.7, 16.4],
                        [-4.4, 2.65, 14.7]
                    ],
                    "lookPath": [
                        [-10.6, 1.5, 9]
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
                "position": [1.9, 2.98, -2.2],
                "target": [0.37, 1.80, -10.7]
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
            "next": "plural-rights",
            "shots": [
                {
                    "path": [
                        [4.88, 2.38, -.05],
                        [4.27, 2.18, -.55]
                    ],
                    "lookPath": [
                        [-.97, 1.35, -4.81]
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
            "next": "party-rights",
            "shots": [
                {
                    "path": [
                        [10.85, 5.68, -9.9],
                        [10.3, 5.13, -12.1]
                    ],
                    "lookPath": [
                        [.65, 4.8, -34.8]
                    ],
                    "duration": 7,
                    "fov": 42
                },
                {
                    "path": [
                        [-4.1, 2.65, -26.3],
                        [-3.45, 2.5, -27.4]
                    ],
                    "lookPath": [
                        [0, 2.8, -35.7]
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
            "next": "election-rights",
            "shots": [
                {
                    "path": [
                        [5.5, 2.5, 0.9],
                        [4.7, 2.27, 0.2]
                    ],
                    "lookPath": [
                        [1.5, 1.48, -4.5]
                    ],
                    "duration": 7,
                    "fov": 39
                },
                {
                    "path": [
                        [-3.9, 2.8, -9.45],
                        [-4.7, 2.62, -10.0]
                    ],
                    "lookPath": [
                        [-8.8, 1.75, -18.9]
                    ],
                    "duration": 7,
                    "fov": 40
                }
            ],
            "narration": [
                {
                    "text": "Your committee will wait for a national vote. The ballot box settles who may govern once the votes are counted."
                },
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
                "position": [-6.8, 2.7, -1.05],
                "target": [-2.55, 1.5, -4.12]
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
                "position": [6.3, 2.7, -2],
                "target": [7.15, 1.9, -11.8]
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
                "position": [5.25, 2.52, -0.55],
                "target": [1.72, 1.48, -4.5]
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
            "next": "end",
            "shots": [
                {
                    "path": [
                        [1.3, 3.25, -0.2],
                        [0.95, 3, -0.75]
                    ],
                    "lookPath": [
                        [-0.4, 1.37, -4.5]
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
