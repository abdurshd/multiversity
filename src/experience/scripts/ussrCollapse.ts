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
      "next": "square",
      "shots": [
        {
          "path": [
            [.31, 2.2, 2.1],
            [3.1, 2.7, 1.3],
            [1.15, 2.36, -0.2]
          ],
          "lookPath": [
            [-4.53, 1.94, -8.67],
            [-2.55, 1.58, -6.55]
          ],
          "duration": 4.6,
          "fov": 45
        },
        {
          "path": [
            [-4.6, 2.9, 0.7],
            [-5.2, 2.6, -0.8],
            [-5.35, 2.47, -1.95]
          ],
          "lookPath": [
            [-7.75, 2.03, -7.18]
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
        "position": [1.2, 12.4, 20.8],
        "target": [0, 2.75, -4.55]
      },
      "prompt": "August dispatches",
      "hotspots": [
        {
          "id": "mandates",
          "position": [-8.35, 1.9, -7.11],
          "label": "Republic delegations",
          "title": "No single mandate",
          "description": "Russia, Ukraine, Belarus and the Central Asian republics have distinct leaders and interests. The Baltic states seek restored independence. You cannot grant yourself the authority to speak for them.",
          "closeUp": {
            "path": [
              [-5.53, 2.67, -2.35],
              [-5.53, 2.67, -2.35]
            ],
            "lookPath": [
              [-8.19, 2.04, -7.1]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "queues",
          "position": [8.11, 1.22, 5.62],
          "label": "Supply queue",
          "title": "The household ledger",
          "description": "Production and trade disruptions already strain daily life. A new border does not create spare railway wagons, food or wages. Treat distribution as a public responsibility, not a reward for political loyalty.",
          "closeUp": {
            "path": [
              [10.83, 3.0, 10.31],
              [10.83, 3.0, 10.31]
            ],
            "lookPath": [
              [7.89, 1.47, 5.63]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "radio",
          "position": [4.66, 1.14, -8.15],
          "label": "Public radio",
          "title": "Orders have limits",
          "description": "The failed August coup exposed divisions inside state institutions. An order on paper is not consent in the street. Protect public assembly and civilian routes while rival authorities argue.",
          "closeUp": {
            "path": [
              [6.61, 2.63, -4.56],
              [6.61, 2.63, -4.56]
            ],
            "lookPath": [
              [4.74, 1.46, -8.05]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "square-continue",
          "position": [0, 2, -14],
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
        "position": [1.6, 2.8, -0.31],
        "target": [-2.6, 1.41, -6.66]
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
      "next": "winter",
      "shots": [
        {
          "path": [
            [7.9, 2.76, 3.9],
            [6.8, 2.65, 3.1],
            [5.85, 2.38, 2.28]
          ],
          "lookPath": [
            [1.55, 1.41, -2.86],
            [1.7, 1.3, -2.62]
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
      "next": "winter",
      "shots": [
        {
          "path": [
            [7.7, 3.0, -1.5],
            [6.4, 2.68, -2.85],
            [5.8, 2.39, -4.55]
          ],
          "lookPath": [
            [4.8, 1.46, -8.25]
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
      "camera": {
        "position": [0.2, 5.28, 9.52],
        "target": [0.3, 2.7, -4]
      },
      "prompt": "Autumn dispatches",
      "hotspots": [
        {
          "id": "freight",
          "position": [-4.35, 1.14, -1.86],
          "label": "Freight ledger",
          "title": "Interdependence",
          "description": "Factories depend on suppliers across republic boundaries. A temporary transport agreement can protect deliveries without deciding the constitutional future of every republic.",
          "closeUp": {
            "path": [
              [-6.0, 2.33, 1.27],
              [-6.0, 2.33, 1.27]
            ],
            "lookPath": [
              [-4.38, 1.11, -2.09]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "households",
          "position": [6.96, 1.09, -6.77],
          "label": "Social guarantees",
          "title": "Promises need delivery",
          "description": "Pensions, wages, and heat depend on working institutions. Shared delivery schedules can keep fuel and essentials moving. Local reserves serve households nearby and risk leaving neighbours short.",
          "closeUp": {
            "path": [
              [5.76, 2.75, -3.99],
              [5.76, 2.75, -3.99]
            ],
            "lookPath": [
              [8.0, 1.37, -7.5]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "rights",
          "position": [-0.23, 1.11, -1.85],
          "label": "Rights memorandum",
          "title": "Citizens are not bargaining chips",
          "description": "People live across languages and administrative borders. Discuss residency, equal treatment and family contact. Independence and minority rights must be considered together, not traded against each other.",
          "closeUp": {
            "path": [
              [1.34, 2.53, 1.55],
              [1.34, 2.53, 1.55]
            ],
            "lookPath": [
              [-0.24, 1.16, -2.01]
            ],
            "duration": 2,
            "fov": 44
          }
        },
        {
          "id": "winter-continue",
          "position": [0, 2, -14],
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
        "position": [-6.65, 2.96, 1.91],
        "target": [-4.37, 1.05, -2.6]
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
        "position": [1.46, 2.84, 2.68],
        "target": [-0.36, 1.19, -2.03]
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
      "next": "settlement",
      "shots": [
        {
          "path": [
            [4.78, 3.35, 1.21],
            [3.86, 2.84, 0.53],
            [3.25, 2.49, 0.15]
          ],
          "lookPath": [
            [1.69, 1.14, -1.89]
          ],
          "duration": 4.6,
          "fov": 38
        },
        {
          "path": [
            [8.37, 3.19, -1.75],
            [7.92, 2.96, -1.97],
            [7.43, 2.68, -1.98]
          ],
          "lookPath": [
            [3.92, 1.27, -2.22]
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
        "position": [6.42, 3.02, 2.66],
        "target": [2.96, 1.12, -2.08]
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
      "camera": {
        "position": [5.69, 2.73, -3.91],
        "target": [7.96, 1.37, -7.59]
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
      "next": "ending",
      "shots": [
        {
          "path": [
            [-12.4, 3.55, 6.55],
            [-10.14, 2.87, 7.14],
            [-8.88, 2.48, 7.76]
          ],
          "lookPath": [
            [-5.9, 1.65, 11.29],
            [-6.47, 1.58, 10.8]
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
        }
      ]
    }
  ],
  "defaultEnding": "fragmented"
};
