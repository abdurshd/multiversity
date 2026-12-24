import type { ExperienceScript } from '../types';

/** Fictional liaison simulation; factual checkpoints and counterfactual outcomes are explicit. */
export const ussrCollapseScript: ExperienceScript = {
  "chapterId": "ussr-collapse",
  "title": "The Last Union",
  "era": "1991 · Authority, consent, survival",
  "startBeat": "arrival",
  "initialStats": {
    "chaos": 45,
    "freedom": 40,
    "diplomacy": 40,
    "strength": 45
  },
  "beats": {
    "arrival": {
      "kind": "cinematic",
      "id": "arrival",
      "environment": "union-square-1991",
      "place": { "title": "Moscow", "subtitle": "August 1991" },
      "next": "square",
      "shots": [
        {
          "path": [
            [0.54, 3.85, 3.68],
            [5.42, 4.73, 2.27],
            [2.01, 4.13, -0.35]
          ],
          "lookPath": [
            [-7.93, 3.4, -15.17],
            [-4.46, 2.77, -11.46]
          ],
          "duration": 4.6,
          "fov": 45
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
          "next": "december"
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
          "next": "december"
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
          "next": "ending"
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
            [-24.5, 5.4, 30.5],
            [-20.5, 4.7, 28],
            [-17.5, 4.3, 26.4]
          ],
          "lookPath": [
            [-3, 4.6, 2],
            [-2, 4.2, 6]
          ],
          "duration": 4.6,
          "fov": 49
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
    }
  },
  "endings": [
    {
      "id": "record",
      "environment": "union-hall-1991",
      "camera": { "position": [5.53, 5.04, 0.54], "target": [2.89, 1.99, -3.31], "fov": 39 },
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
        }
      ]
    }
  ],
  "defaultEnding": "fragmented"
};
