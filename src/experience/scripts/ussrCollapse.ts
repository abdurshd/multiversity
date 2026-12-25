import type { ExperienceScript } from '../types';
import { narva } from '../acts/narva';
import { viskuli } from '../acts/viskuli';

/** Fictional liaison simulation; factual checkpoints and counterfactual outcomes are explicit. */
export const ussrCollapseScript: ExperienceScript = {
  "chapterId": "ussr-collapse",
  "title": "The Last Union",
  "era": "1991 · Authority, consent, survival",
  "startBeat": "coup",
  "initialStats": {
    "chaos": 45,
    "freedom": 40,
    "diplomacy": 40,
    "strength": 45
  },
  memories: [
    { when: 'tea-for-the-crew', text: 'The driver of the tank with the flag went home in September. In his bag he found an enamel mug that belonged to nobody in his crew.' },
    { when: 'by-hand', text: 'In Narva they still talk about the morning when fifty people stood in a row across the bridge. By now at least two hundred of them say that they carried the first sack.' },
    { when: 'first-paper', text: 'The page from the bridge was used until the spring. In the box for the country of origin, every copy says Kingisepp.' },
    { when: 'flour-stays', text: 'Anton’s mother has kept the sledge. She does not speak about that December.' },
    { when: 'first-sack', text: 'On the wall of a bakery in Narva hangs an empty flour sack. Under it somebody has written: this one came by sledge.' },
    { when: 'flour-early', text: 'The lorry from Kingisepp came before six. The baker of Narva has set her clock ten minutes fast ever since, in case it happens again.' },
    { when: 'flour-late', text: 'That morning the bread in Narva came out of the oven at nine. People ate it hot, in the street, and nobody complained.' },
    { when: 'copy-filed', text: 'The spare copy lies in a grey folder with a number on it. Three people have asked for it so far.' },
    { when: 'copy-told', text: 'One of the drivers learned the page by heart that evening. He recites it to his grandchildren, and he always stops at the word “open”.' },
    { when: 'copy-burnt', text: 'Ten years later a historian asked for the spare copy. She was given an empty folder that smelled of smoke.' },
    { when: 'carried-typewriter', text: 'The typewriter went back to the office of the nature reserve. For years it was used for letters about hay for the bison, with one letter that sticks.' },
  ],
  "beats": {
    "coup": {
      "kind": "cinematic",
      "id": "coup",
      "environment": "barricade-1991",
      "place": {
        "title": "The White House, Moscow",
        "subtitle": "19–20 August 1991"
      },
      "next": "barricade",
      "shots": [
        {
          "path": [
            [-11.38, 2.62, -6.12],
            [-7.35, 2.36, -8.75]
          ],
          "lookPath": [
            [8.75, 3.68, -35.0]
          ],
          "duration": 7,
          "fov": 46
        },
        {
          "path": [
            [6.3, 3.6, 5.25],
            [3.15, 3.85, 7.7]
          ],
          "lookPath": [
            [0.9, 4.9, 21],
            [0.6, 4.7, 21]
          ],
          "duration": 8,
          "fov": 37
        },
        {
          "path": [
            [15.75, 20.3, 50.75],
            [8.75, 13.65, 38.5]
          ],
          "lookPath": [
            [-5.25, 2.1, -17.5],
            [0.0, 2.45, -21.0]
          ],
          "duration": 8,
          "fov": 50
        }
      ],
      "narration": [
        {
          "text": "Monday, 19 August 1991. Tanks drive into Moscow. An emergency committee announces that President Gorbachev is ill and that it now rules the country.",
          "hold": 5
        },
        {
          "text": "At midday Boris Yeltsin, the president of Russia, climbs onto a tank outside his government’s building. He calls the takeover illegal and asks the country to strike.",
          "hold": 5
        },
        {
          "text": "By Tuesday night thousands of people stand around the building. It is raining. A curfew begins at eleven, and nobody goes home.",
          "hold": 5
        }
      ]
    },
    "barricade": {
      "kind": "explore",
      "id": "barricade",
      "environment": "barricade-1991",
      "place": {
        "title": "The barricades",
        "subtitle": "Night of 20–21 August 1991"
      },
      "camera": {
        "position": [14.0, 22.75, 59.5],
        "target": [0.0, 2.62, -10.5]
      },
      "prompt": "Before midnight",
      deeds: [
        {
          id: 'flask', at: [10.6, 1.44, 15.4], verb: 'Take the hot tea',
          carry: { thing: 'flask', to: [-5.1, 0.03, 13.2], verb: 'Give it to the crew' },
          flag: 'tea-for-the-crew', name: 'Tank driver',
          reply: 'Hot tea! You are the ninth tonight, and I love you all. Stand by the engine, it is still warm. If they come, we will hear them first.',
        },
      ],
      murmurs: [
        { id: 'library', kind: 'modern-woman-2', at: [7.4, 0.03, 7.6], facing: -0.5, clip: 'wait', tint: '#5c6f8c', line: 'My mother thinks I am at the library.' },
        { id: 'arms', kind: 'modern-man-3', at: [-13.4, 0.03, -3.4], facing: 1, clip: 'look', tint: '#54604f', line: 'When you see headlights, link arms and do not run.' },
      ],
      "hotspots": [
        {
          "id": "aug-bus",
          "icon": "🚎",
          "position": [-24.5, 4.55, -16.1],
          "label": "Trolleybuses",
          "title": "A wall of buses",
          "description": "Trolleybuses stand across the road. People add benches, pipes and paving stones. It would not stop a tank for long. It only tells the crew that someone is standing behind it.",
          "closeUp": {
            "path": [
              [-16.45, 3.68, -6.3],
              [-16.45, 3.68, -6.3]
            ],
            "lookPath": [
              [-25.55, 2.27, -16.8]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "aug-leaflets",
          "person": true,
          "icon": "📄",
          "position": [23.45, 3.32, 11.2],
          "label": "Leaflets",
          "title": "The news by hand",
          "description": "The committee has closed most of the newspapers. So people copy Yeltsin’s decree and pass it on: the committee has no legal power, do not obey it. The sheets are on lamp posts, buses and tanks.",
          "closeUp": {
            "path": [
              [18.55, 3.32, 16.8],
              [18.55, 3.32, 16.8]
            ],
            "lookPath": [
              [23.28, 1.57, 11.03]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "aug-crew",
          "person": true,
          "icon": "🌼",
          "position": [-5.95, 5.42, 19.95],
          "label": "The crew that turned",
          "title": "A tank on this side",
          "description": "On Monday evening a few tank crews came over to guard the building. Someone tied a flag to this one. The driver has slept two hours since Sunday, and people keep bringing him soup.",
          "closeUp": {
            "path": [
              [-11.9, 3.5, 11.9],
              [-11.9, 3.5, 11.9]
            ],
            "lookPath": [
              [-4.55, 2.98, 20.65]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "aug-radio",
          "icon": "📻",
          "position": [19.95, 3.15, 8.05],
          "label": "A small radio",
          "title": "Swan Lake",
          "description": "On Monday state television showed ballet and read out the committee’s orders. The news comes from this radio on a crate. When the station is cut off, someone finds another one.",
          "closeUp": {
            "path": [
              [16.45, 2.62, 11.55],
              [16.45, 2.62, 11.55]
            ],
            "lookPath": [
              [19.95, 1.31, 8.05]
            ],
            "duration": 2,
            "fov": 40
          }
        },
        {
          "id": "aug-line",
          "person": true,
          "icon": "🤝",
          "position": [10.85, 4.55, -16.45],
          "label": "The gap in the barricade",
          "title": "Engines",
          "description": "There is one gap left, and people are filling it with themselves. Beyond them, headlights. Take your place in the line.",
          "advancesTo": "night-choice"
        }
      ]
    },
    "night-choice": {
      "kind": "choice",
      "id": "night-choice",
      "environment": "barricade-1991",
      "camera": {
        "position": [6.3, 4.38, -8.05],
        "target": [14.0, 2.62, -29.75]
      },
      "title": "The engines start",
      "prompt": "It is past midnight. Armoured vehicles are moving in the dark. What do you do?",
      "options": [
        {
          "id": "stand",
          "historical": true,
          "label": "Link arms and stay",
          "description": "Stand in the gap with the others. No stones, no shouting. Let the soldiers see who they would have to drive over.",
          "effects": {
            "freedom": 14,
            "strength": 6,
            "chaos": 4
          },
          "flags": [
            "stood"
          ],
          "next": "night-stand"
        },
        {
          "id": "crews",
          "label": "Walk out to the soldiers",
          "description": "Take tea and a leaflet to the first tank. One frightened man with a gun could change everything.",
          "effects": {
            "diplomacy": 14,
            "freedom": 8,
            "chaos": -4
          },
          "flags": [
            "crews"
          ],
          "next": "night-crews"
        },
        {
          "id": "give-way",
          "label": "Open the barricade",
          "description": "Send people home before anyone is killed. The building will be left with almost no one to guard it.",
          "effects": {
            "freedom": -14,
            "chaos": -6,
            "strength": -10
          },
          "flags": [
            "opened"
          ],
          "next": "night-opened"
        }
      ]
    },
    "night-stand": {
      "kind": "cinematic",
      "id": "night-stand",
      "environment": "barricade-1991",
      "next": "dawn",
      "place": {
        "title": "The gap",
        "subtitle": "21 August 1991, after midnight"
      },
      "shots": [
        {
          "path": [
            [3.85, 2.8, -23.45],
            [7.7, 2.71, -22.75]
          ],
          "lookPath": [
            [11.55, 2.54, -16.45]
          ],
          "duration": 7,
          "fov": 42
        },
        {
          "path": [
            [-4.38, 4.2, -6.65],
            [-1.75, 3.68, -8.05]
          ],
          "lookPath": [
            [12.25, 2.45, -26.25],
            [15.75, 2.8, -33.25]
          ],
          "duration": 7,
          "fov": 46
        }
      ],
      "narration": [
        {
          "text": "You take the arm of a student on your left and a tram driver on your right. The headlights come on. Nobody moves.",
          "hold": 5
        },
        {
          "text": "An hour passes, then another. The engines run, but the vehicles stay where they are. The order to storm the building is not carried out.",
          "hold": 5
        }
      ]
    },
    "night-crews": {
      "kind": "cinematic",
      "id": "night-crews",
      "environment": "barricade-1991",
      "next": "dawn",
      "place": {
        "title": "The first tank",
        "subtitle": "21 August 1991, after midnight"
      },
      "shots": [
        {
          "path": [
            [9.45, 3.06, -21.7],
            [11.55, 2.98, -22.75]
          ],
          "lookPath": [
            [17.15, 2.62, -28.7]
          ],
          "duration": 7,
          "fov": 42
        },
        {
          "path": [
            [25.2, 4.02, -23.45],
            [23.45, 4.2, -25.2]
          ],
          "lookPath": [
            [16.1, 4.2, -34.3]
          ],
          "duration": 7,
          "fov": 44
        }
      ],
      "narration": [
        {
          "text": "A sergeant looks down from the hatch. He is nineteen. He was told that there were extremists here. He sees his mother’s age, his sister’s age, and a pot of tea.",
          "hold": 5
        },
        {
          "text": "He reads the leaflet twice and speaks into his radio. Then he switches off the engine. Behind him, another one stops.",
          "hold": 5
        }
      ]
    },
    "dawn": {
      "kind": "cinematic",
      "id": "dawn",
      "environment": "barricade-1991",
      "next": "arrival",
      "place": {
        "title": "The White House, Moscow",
        "subtitle": "21 August 1991"
      },
      "shots": [
        {
          "path": [
            [-8.4, 2.27, -4.55],
            [-7.0, 1.93, -5.95]
          ],
          "lookPath": [
            [-4.38, 0.7, -11.2]
          ],
          "duration": 8,
          "fov": 42
        },
        {
          "path": [
            [-12.25, 5.6, 8.05],
            [-7.7, 4.73, 4.2]
          ],
          "lookPath": [
            [10.5, 3.85, -24.5],
            [14.0, 4.2, -38.5]
          ],
          "duration": 8,
          "fov": 50
        }
      ],
      "narration": [
        {
          "text": "Three men were killed that night, a few streets from here: Dmitry Komar, Vladimir Usov and Ilya Krichevsky. In the morning people lay flowers.",
          "hold": 6
        },
        {
          "text": "The army is ordered out of Moscow. The tanks turn round, and people walk beside them. The takeover has lasted three days.",
          "hold": 5
        }
      ]
    },
    "night-opened": {
      "kind": "cinematic",
      "id": "night-opened",
      "environment": "barricade-1991",
      "next": "morning-choice",
      "place": {
        "title": "The open road",
        "subtitle": "21 August 1991 · What if"
      },
      "shots": [
        {
          "path": [
            [2.8, 2.62, -9.45],
            [2.1, 2.8, -4.55]
          ],
          "lookPath": [
            [10.85, 2.62, -22.75],
            [10.85, 2.62, -8.75]
          ],
          "duration": 8,
          "fov": 46
        },
        {
          "path": [
            [-15.75, 6.3, 45.5],
            [-8.75, 5.6, 52.5]
          ],
          "lookPath": [
            [5.25, 8.75, 98.0],
            [5.25, 12.25, 115.5]
          ],
          "duration": 8,
          "fov": 48
        }
      ],
      "narration": [
        {
          "text": "People pick up their bags and leave in silence. The first vehicle rolls through the gap, over the leaflets.",
          "hold": 5
        },
        {
          "text": "By two o’clock there are soldiers on the steps. No one is hurt here tonight. Inside, the lights go out floor by floor.",
          "hold": 5
        }
      ]
    },
    "morning-choice": {
      "kind": "choice",
      "id": "morning-choice",
      "environment": "barricade-1991",
      "place": {
        "title": "The morning after",
        "subtitle": "21 August 1991 · What if"
      },
      "camera": {
        "position": [-14.88, 5.08, 26.25],
        "target": [8.75, 4.2, 54.25]
      },
      "title": "The building has fallen",
      "prompt": "The committee holds the White House. Moscow is quiet, and people are waiting to see who speaks first.",
      "options": [
        {
          "id": "strike",
          "label": "Call the city out on strike",
          "description": "Go to the depots and the factories. If the trains and the lines stop, an order is only paper.",
          "effects": {
            "freedom": 12,
            "chaos": 12,
            "strength": 6
          },
          "flags": [
            "strike"
          ],
          "next": "strike-bridge"
        },
        {
          "id": "silence",
          "label": "Go home and wait",
          "description": "Keep your family out of it. The committee will take the silence for consent.",
          "effects": {
            "freedom": -20,
            "chaos": 4
          },
          "flags": [
            "silence"
          ],
          "next": "ending"
        }
      ]
    },
    "strike-bridge": {
      "kind": "cinematic",
      "id": "strike-bridge",
      "environment": "barricade-1991",
      "next": "arrival",
      "place": {
        "title": "The city stops",
        "subtitle": "August 1991 · What if"
      },
      "shots": [
        {
          "path": [
            [-13.12, 3.5, -7.88],
            [-7.88, 3.68, -9.1]
          ],
          "lookPath": [
            [-1.75, 4.2, 8.75]
          ],
          "duration": 7,
          "fov": 48
        },
        {
          "path": [
            [22.75, 14.7, -22.75],
            [15.75, 11.55, -26.25]
          ],
          "lookPath": [
            [-1.75, 5.95, 24.5],
            [-1.75, 10.5, 59.5]
          ],
          "duration": 8,
          "fov": 50
        }
      ],
      "narration": [
        {
          "text": "The metro stops first. By noon the factories are empty and the square is full again, ten times fuller than before.",
          "hold": 5
        },
        {
          "text": "The generals argue about whose order it was. After six days the soldiers go back to barracks, and the committee is gone.",
          "hold": 5
        }
      ]
    },
    "arrival": {
      "kind": "cinematic",
      "id": "arrival",
      "environment": "union-square-1991",
      "place": { "title": "Moscow", "subtitle": "August 1991" },
      "next": "square",
      "shots": [
        {
          "path": [
            [8.6, 8.2, -15.5],
            [5.2, 6.8, -11.5]
          ],
          "lookPath": [
            [-1, 9, 45],
            [-2, 12, 60]
          ],
          "duration": 6,
          "fov": 50
        },
        {
          "path": [
            [-8.05, 5.08, 1.22],
            [-9.1, 4.55, -1.4],
            [-9.36, 4.32, -3.41]
          ],
          "lookPath": [
            [-13.56, 3.55, -12.56]
          ],
          "duration": 4.6,
          "fov": 45
        }
      ],
      "narration": [
        {
          "text": "The coup against Mikhail Gorbachev has failed. The government in Moscow survives the immediate crisis, but leaders across the republics are pressing their own claims to authority.",
          "hold": 5
        },
        {
          "text": "Listen to the republics and find out what households need. Bring terms to the meeting that delegates can accept and public services can carry out.",
          "hold": 5
        }
      ]
    },
    "square": {
      "kind": "explore",
      "id": "square",
      "environment": "union-square-1991",
      "camera": {
        "position": [2.1, 21.7, 36.4],
        "target": [0, 4.81, -7.96]
      },
      "prompt": "August dispatches",
      "hotspots": [
        {
          "id": "mandates",
          "person": true,
          "icon": "🤝",
          "position": [-14.61, 3.32, -12.44],
          "label": "Republic delegations",
          "title": "No single mandate",
          "description": "Russia, Ukraine, Belarus and the Central Asian republics have distinct leaders and interests. The Baltic states seek restored independence. You cannot grant yourself the authority to speak for them.",
          "closeUp": {
            "path": [
              [-9.68, 4.67, -4.11],
              [-9.68, 4.67, -4.11]
            ],
            "lookPath": [
              [-14.33, 3.57, -12.42]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "queues",
          "icon": "🥖",
          "position": [14.19, 2.13, 9.84],
          "label": "Supply queue",
          "title": "The household ledger",
          "description": "Production and trade disruptions already strain daily life. A new border does not create spare railway wagons, food or wages. Treat distribution as a public responsibility, not a reward for political loyalty.",
          "closeUp": {
            "path": [
              [18.95, 5.25, 18.04],
              [18.95, 5.25, 18.04]
            ],
            "lookPath": [
              [13.81, 2.57, 9.85]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "radio",
          "icon": "📻",
          "position": [8.16, 1.99, -14.26],
          "label": "Public radio",
          "title": "Orders have limits",
          "description": "The failed August coup exposed divisions inside state institutions. An order on paper is not consent in the street. Protect public assembly and civilian routes while rival authorities argue.",
          "closeUp": {
            "path": [
              [11.57, 4.6, -7.98],
              [11.57, 4.6, -7.98]
            ],
            "lookPath": [
              [8.29, 2.55, -14.09]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "square-continue",
          "icon": "🏛",
          "position": [0, 3.5, -24.5],
          "label": "Enter the meeting",
          "title": "Briefing complete",
          "description": "The meeting is ready whenever you are.",
          "advancesTo": "mandate"
        }
      ]
    },
    "mandate": {
      "kind": "choice",
      "id": "mandate",
      "environment": "union-square-1991",
      "camera": {
        "position": [2.8, 4.9, -0.54],
        "target": [-4.55, 2.47, -11.66]
      },
      "title": "Who can speak for the republics?",
      "prompt": "Choose whose approval your proposal will seek.",
      "options": [
        {
          "id": "consent",
          "label": "Seek separate mandates",
          "description": "Publish terms, invite republic representatives, and accept their right to refuse. Slower talks, broader consent.",
          "effects": {
            "freedom": 20,
            "diplomacy": 12,
            "strength": -5
          },
          "flags": [
            "consent"
          ],
          "next": "dialogue"
        },
        {
          "id": "pressure",
          "label": "Demand central compliance",
          "description": "Use emergency directives to accelerate decisions. Institutions may resist; coercion cannot substitute for public legitimacy.",
          "effects": {
            "chaos": 18,
            "freedom": -18,
            "diplomacy": -10
          },
          "flags": [
            "pressure"
          ],
          "next": "pressure"
        }
      ]
    },
    "dialogue": {
      "kind": "cinematic",
      "id": "dialogue",
      "environment": "union-hall-1991",
      "place": { "title": "Delegates’ hall", "subtitle": "After the coup" },
      "next": "winter",
      "shots": [
        {
          "path": [
            [13.83, 4.83, 6.83],
            [11.9, 4.64, 5.42],
            [10.24, 4.17, 3.99]
          ],
          "lookPath": [
            [2.71, 2.47, -5],
            [2.98, 2.27, -4.58]
          ],
          "duration": 4.6,
          "fov": 49
        }
      ],
      "narration": [
        {
          "text": "Delegates accept your invitation and bring their own mandates. Some will discuss cooperation only as sovereign partners. The meeting can begin.",
          "hold": 5
        }
      ]
    },
    "pressure": {
      "kind": "cinematic",
      "id": "pressure",
      "environment": "union-square-1991",
      "place": { "title": "Radio desk", "subtitle": "After the coup" },
      "next": "winter",
      "shots": [
        {
          "path": [
            [13.47, 5.25, -2.62],
            [11.2, 4.69, -4.99],
            [10.15, 4.18, -7.96]
          ],
          "lookPath": [
            [8.4, 2.55, -14.44]
          ],
          "duration": 4.6,
          "fov": 42
        }
      ],
      "narration": [
        {
          "text": "Your directive reaches the offices. Officials dispute who can authorize it, and civilian services are delayed while the order sits unsigned.",
          "hold": 5
        }
      ]
    },
    "winter": {
      "kind": "explore",
      "id": "winter",
      "environment": "union-hall-1991",
      "place": { "title": "Working hall", "subtitle": "Autumn 1991" },
      "camera": {
        "position": [0.35, 9.24, 16.66],
        "target": [0.53, 4.73, -7]
      },
      "prompt": "Autumn dispatches",
      "hotspots": [
        {
          "id": "freight",
          "person": true,
          "icon": "🚂",
          "position": [-7.61, 1.99, -3.26],
          "label": "Freight ledger",
          "title": "Interdependence",
          "description": "Factories depend on suppliers across republic boundaries. A temporary transport agreement can protect deliveries without deciding the constitutional future of every republic.",
          "closeUp": {
            "path": [
              [-10.5, 4.08, 2.22],
              [-10.5, 4.08, 2.22]
            ],
            "lookPath": [
              [-7.67, 1.94, -3.66]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "households",
          "person": true,
          "icon": "🏠",
          "position": [12.18, 1.91, -11.85],
          "label": "Social guarantees",
          "title": "Promises need delivery",
          "description": "Pensions, wages, and heat depend on working institutions. Shared delivery schedules can keep fuel and essentials moving. Local reserves serve households nearby and risk leaving neighbours short.",
          "closeUp": {
            "path": [
              [10.08, 4.81, -6.98],
              [10.08, 4.81, -6.98]
            ],
            "lookPath": [
              [14, 2.4, -13.12]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "rights",
          "person": true,
          "icon": "📜",
          "position": [-0.4, 1.94, -3.24],
          "label": "Rights memorandum",
          "title": "Citizens are not bargaining chips",
          "description": "People live across languages and administrative borders. Discuss residency, equal treatment and family contact. Independence and minority rights must be considered together, not traded against each other.",
          "closeUp": {
            "path": [
              [2.35, 4.43, 2.71],
              [2.35, 4.43, 2.71]
            ],
            "lookPath": [
              [-0.42, 2.03, -3.52]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "winter-continue",
          "icon": "🏛",
          "position": [0, 3.5, -24.5],
          "label": "Enter the meeting",
          "title": "Briefing complete",
          "description": "The meeting is ready whenever you are.",
          "advancesTo": "logistics"
        }
      ]
    },
    "logistics": {
      "kind": "choice",
      "id": "logistics",
      "environment": "union-hall-1991",
      "camera": {
        "position": [-11.64, 5.18, 3.34],
        "target": [-7.65, 1.84, -4.55]
      },
      "title": "Keep supplies moving",
      "prompt": "What happens to essential deliveries this winter?",
      "options": [
        {
          "id": "joint",
          "label": "Negotiate a temporary supply compact",
          "description": "Share transport schedules and protect essential deliveries. Joint oversight costs time but preserves links across borders.",
          "effects": {
            "strength": 18,
            "diplomacy": 10,
            "chaos": -8
          },
          "flags": [
            "supply"
          ],
          "next": "distribution"
        },
        {
          "id": "local",
          "label": "Reserve stocks locally",
          "description": "Answer local needs immediately. Neighbours may withhold their own supplies; a chain of reciprocal restrictions risks shortages.",
          "effects": {
            "strength": 5,
            "diplomacy": -12,
            "chaos": 12
          },
          "flags": [
            "local"
          ],
          "next": "distribution"
        }
      ]
    },
    "distribution": {
      "kind": "choice",
      "id": "distribution",
      "environment": "union-hall-1991",
      "camera": {
        "position": [2.55, 4.97, 4.69],
        "target": [-0.63, 2.08, -3.55]
      },
      "title": "Protect people across borders",
      "prompt": "Which obligation belongs in every agreement?",
      "options": [
        {
          "id": "rights",
          "label": "Guarantee equal access and review",
          "description": "Write civilian passage, minority protections and public complaints procedures into the proposal. Enforcement remains difficult.",
          "effects": {
            "freedom": 12,
            "chaos": -8
          },
          "flags": [
            "rights"
          ],
          "next": "flour-call"
        },
        {
          "id": "defer",
          "label": "Leave guarantees to successor governments",
          "description": "Reduce the immediate negotiating burden, but leave households with uncertain rights during the transition.",
          "effects": {
            "chaos": 8,
            "freedom": -5
          },
          "flags": [
            "defer"
          ],
          "next": "flour-call"
        }
      ]
    },
    "december": {
      "kind": "cinematic",
      "id": "december",
      "environment": "union-hall-1991",
      "place": { "title": "Working hall", "subtitle": "December 1991" },
      "next": "settlement",
      "shots": [
        {
          "path": [
            [8.37, 5.86, 2.12],
            [6.75, 4.97, 0.93],
            [5.69, 4.36, 0.26]
          ],
          "lookPath": [
            [2.96, 1.99, -3.31]
          ],
          "duration": 4.6,
          "fov": 38
        },
        {
          "path": [
            [14.65, 5.58, -3.06],
            [13.86, 5.18, -3.45],
            [13, 4.69, -3.46]
          ],
          "lookPath": [
            [6.86, 2.22, -3.89]
          ],
          "duration": 4.6,
          "fov": 40
        }
      ],
      "narration": [
        {
          "text": "On 1 December, more than 90 percent of participating Ukrainian voters support independence. On 8 December, the leaders of Belarus, Russia, and Ukraine sign the agreement creating the CIS.",
          "hold": 5
        },
        {
          "text": "The referendum has settled Ukraine’s position. You can offer cooperation between sovereign states or ask the republics to vote on joining a limited association. Each can refuse.",
          "hold": 5
        }
      ]
    },
    "settlement": {
      "kind": "choice",
      "id": "settlement",
      "environment": "union-hall-1991",
      "camera": {
        "position": [11.23, 5.29, 4.66],
        "target": [5.18, 1.96, -3.64]
      },
      "title": "The December settlement",
      "prompt": "What future can you legitimately propose?",
      "options": [
        {
          "id": "sovereign",
          "label": "Cooperate as sovereign states",
          "description": "Keep deliveries and public services running by agreement.",
          "effects": {
            "diplomacy": 8
          },
          "flags": [
            "sovereign"
          ],
          "next": "safety"
        },
        {
          "id": "association",
          "label": "Propose a voluntary association",
          "description": "Ask each republic to approve a limited partnership.",
          "effects": {
            "diplomacy": -4
          },
          "flags": [
            "association"
          ],
          "next": "safety"
        },
        {
          "id": "record",
          "historical": true,
          "label": "Follow the historical record",
          "description": "See what happened in December.",
          "effects": {},
          "flags": [
            "record"
          ],
          "next": "departure"
        }
      ]
    },
    "safety": {
      "kind": "choice",
      "id": "safety",
      "environment": "union-hall-1991",
      "place": { "title": "Communications desk", "subtitle": "December 1991" },
      "camera": {
        "position": [9.96, 4.78, -6.84],
        "target": [13.93, 2.4, -13.28]
      },
      "title": "Keep civilian services in contact",
      "prompt": "When orders conflict, how will public agencies know whom to call?",
      "options": [
        {
          "id": "coordination",
          "label": "Agree on a shared contact procedure",
          "description": "Name points of contact for public services and negotiate responsibility for strategic forces.",
          "effects": {
            "chaos": -12,
            "diplomacy": 10
          },
          "flags": [
            "coordination"
          ],
          "next": "departure"
        },
        {
          "id": "rival",
          "label": "Allow competing command claims",
          "description": "Let local offices issue orders before authority is settled. Agencies may receive conflicting instructions.",
          "effects": {
            "chaos": 20,
            "diplomacy": -15
          },
          "flags": [
            "rival"
          ],
          "next": "departure"
        }
      ]
    },
    "departure": {
      "kind": "cinematic",
      "id": "departure",
      "environment": "union-square-1991",
      "place": { "title": "Civic square", "subtitle": "December 1991" },
      "next": "ending",
      "shots": [
        {
          "path": [
            [-20, 6.4, -9],
            [-17.5, 5.7, -5]
          ],
          "lookPath": [
            [-3, 13, 60],
            [-3, 17, 85]
          ],
          "duration": 9,
          "fov": 52
        }
      ],
      "narration": [
        {
          "text": "The meeting is over. Outside, households still need deliveries and public offices still have to answer the phone. This is where the agreement goes to work.",
          "hold": 5
        }
      ]
    },
    "ending": {
      "kind": "ending",
      "id": "ending"
    },
    ...narva,
    ...viskuli
  },
  "endings": [
    {
      "id": "committee",
      "environment": "barricade-1991",
      "camera": {
        "position": [-22.75, 9.1, -1.75],
        "target": [7.0, 7.7, 70.0],
        "fov": 48
      },
      "title": "A quiet city",
      "subtitle": "Counterfactual · The committee stays",
      "icon": "◈",
      "color": "#8ad6d0",
      "priority": 110,
      "requiresFlags": [
        "silence"
      ],
      "forbidsFlags": [],
      "epilogue": [
        {
          "text": "The newspapers print one text. Gorbachev is still under guard in Crimea, and his illness is announced again every week."
        },
        {
          "text": "But the republics do not obey. Estonia and Latvia have already declared full independence. The Union falls apart anyway, later and with more fear."
        }
      ]
    },
    {
      "id": "record",
      "environment": "union-square-1991",
      "camera": { "position": [1.2, 4.1, 21.5], "target": [-16.5, 33, 150], "fov": 40 },
      "historical": true,
      "title": "December, as documented",
      "subtitle": "21–25 December 1991",
      "icon": "◈",
      "color": "#8ad6d0",
      "priority": 100,
      "requiresFlags": [
        "record"
      ],
      "forbidsFlags": [],
      "epilogue": [
        {
          "text": "On 21 December 1991, eleven republics adopted the Alma-Ata Declaration. The CIS was not a new federal state. The Baltic states and Georgia were not among those eleven participants."
        },
        {
          "text": "Gorbachev resigned on 25 December. Sovereignty did not remove economic disruption or unresolved conflicts. Agreements about rights and security were commitments to implement, not proof that everyone was safe."
        }
      ]
    },
    {
      "id": "authority",
      "environment": "union-square-1991",
      "camera": { "position": [7.47, 4.5, -7.33], "target": [8.54, 2.48, -14.25], "fov": 45 },
      "title": "An order without a mandate",
      "subtitle": "Counterfactual · The limits of central authority",
      "icon": "◈",
      "color": "#8ad6d0",
      "priority": 90,
      "requiresFlags": [
        "pressure"
      ],
      "forbidsFlags": [],
      "epilogue": [
        {
          "text": "The offices continued to dispute who could act on the emergency directive. Without their trust, the proposal stalled."
        }
      ]
    },
    {
      "id": "compact",
      "environment": "union-square-1991",
      "camera": { "position": [-14.05, 6.7, -2.92], "target": [-11.87, 3.52, -12.25], "fov": 47 },
      "title": "A voluntary partnership",
      "subtitle": "Counterfactual · Consent remains conditional",
      "icon": "◈",
      "color": "#8ad6d0",
      "priority": 80,
      "requiresFlags": [
        "consent",
        "supply",
        "rights",
        "association",
        "coordination"
      ],
      "forbidsFlags": [],
      "epilogue": [
        {
          "text": "The republics keep a limited association under discussion. New votes and enforceable agreements are the next steps."
        },
        {
          "text": "People who linked arms that night in August still greet each other in the street.",
          "when": "stood"
        },
        {
          "text": "The sergeant from the first tank comes home in winter. He sends you a card: he never fired a shot.",
          "when": "crews"
        },
        {
          "text": "Nobody forgets how much it cost to win back what was given away in one night.",
          "when": "strike"
        }
      ]
    },
    {
      "id": "protected",
      "environment": "union-square-1991",
      "camera": { "position": [-19.5, 5.2, 29], "target": [-4, 3.6, 6], "fov": 47 },
      "title": "Separation with a civilian safety net",
      "subtitle": "Counterfactual · Cooperation without a central state",
      "icon": "◈",
      "color": "#8ad6d0",
      "priority": 70,
      "requiresFlags": [
        "consent",
        "supply",
        "rights",
        "sovereign",
        "coordination"
      ],
      "forbidsFlags": [],
      "epilogue": [
        {
          "text": "The republics separate with agreements in place to protect deliveries, uphold civilian rights, and keep agencies in contact."
        },
        {
          "text": "People who linked arms that night in August still greet each other in the street.",
          "when": "stood"
        },
        {
          "text": "The sergeant from the first tank comes home in winter. He sends you a card: he never fired a shot.",
          "when": "crews"
        },
        {
          "text": "Nobody forgets how much it cost to win back what was given away in one night.",
          "when": "strike"
        }
      ]
    },
    {
      "id": "fragmented",
      "environment": "union-square-1991",
      "camera": { "position": [19.43, 4.64, 19.64], "target": [13.72, 2.64, 10.41], "fov": 48 },
      "title": "Unfinished obligations",
      "subtitle": "Counterfactual · Independence does not finish the work",
      "icon": "◈",
      "color": "#8ad6d0",
      "priority": 0,
      "requiresFlags": [],
      "forbidsFlags": [],
      "epilogue": [
        {
          "text": "The transition goes ahead. Here is what your package still leaves unresolved."
        },
        {
          "text": "Local stockpiles leave cross-border deliveries exposed to shortages.",
          "when": "local"
        },
        {
          "text": "Families are left waiting for decisions on residency and passage.",
          "when": "defer"
        },
        {
          "text": "Competing commands leave civilian agencies unsure whose instructions to follow.",
          "when": "rival"
        },
        {
          "text": "People who linked arms that night in August still greet each other in the street.",
          "when": "stood"
        },
        {
          "text": "The sergeant from the first tank comes home in winter. He sends you a card: he never fired a shot.",
          "when": "crews"
        },
        {
          "text": "Nobody forgets how much it cost to win back what was given away in one night.",
          "when": "strike"
        }
      ]
    }
  ],
  "defaultEnding": "fragmented"
};
