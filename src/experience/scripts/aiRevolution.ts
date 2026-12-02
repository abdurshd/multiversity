import type { ExperienceScript, ExploreBeat, ChoiceBeat, Vec3 } from "../types";

const campus = { position: [0, 14, 28] as Vec3, target: [0, 2, 0] as Vec3 };
const control = { position: [5, 7, 17] as Vec3, target: [0, 2, -2] as Vec3 };
const data = { position: [0, 12, 25] as Vec3, target: [0, 2, 0] as Vec3 };
/** All names, dates, sample sizes and outcomes below are invented teaching material. */
export const aiRevolutionScript: ExperienceScript = {
  chapterId: "ai-revolution",
  title: "The Release Room",
  era: "2032",
  startBeat: "arrival",
  initialStats: { chaos: 20, freedom: 50, diplomacy: 50, strength: 50 },
  defaultEnding: "repair",
  beats: {
    arrival: {
      id: "arrival",
      kind: "cinematic",
      environment: "ai-campus",
      next: "evidence",
      shots: [
        {
          path: [
            [-11, 4, 7],
            [-9, 3.4, 4],
            [-6.6, 3, 2.2],
          ],
          lookPath: [
            [-8, 1.6, -3],
            [-7, 1.5, -3],
          ],
          duration: 7,
          fov: 49,
        },
      ],
      narration: [
        {
          speaker: "MERIDIAN · 2032",
          text: "Meridian is about to release a public-service assistant. As chair of the readiness review, you decide how far it can go.",
        },
        {
          speaker: "Mina · evaluation lead",
          text: "See that language report? The average looks good, but some communities are getting wrong answers. Ask the lab, the workers and the residents what the tests missed.",
        },
      ],
    },
    evidence: {
      id: "evidence",
      kind: "explore",
      environment: "ai-campus",
      camera: campus,
      prompt: "What did the review miss?",
      hotspots: [
        {
          id: "eval",
          position: [-8, 2, -3],
          label: "Evaluation lab",
          title: "Averages conceal gaps",
          icon: "01",
          description:
            "The team found 920 correct answers in 1,000 routine cases, and only 24 in 40 regional-language cases. The regional sample is small. Local reviewers need more evidence before wider use.",
        },
        {
          id: "workers",
          position: [8, 2, -3],
          label: "Worker council",
          title: "Oversight needs paid time",
          icon: "02",
          description:
            "The worker council reports that reviewers can check 30 answers per hour, while the planned queue sends 90. A nominal human reviewer is not meaningful oversight without staffing, training and authority to stop the system.",
        },
        {
          id: "public",
          position: [0, 2, 6],
          label: "Public forum",
          title: "Benefits and an appeal route",
          icon: "03",
          description:
            "Residents want shorter waits, accessible language support and a human alternative. One resident asks: “If the assistant misdirects my application, who will correct it?” A pilot can teach you something, but its participants still bear real burdens inside this story.",
        },
      ],
    } satisfies ExploreBeat,
    evaluation: {
      id: "evaluation",
      kind: "choice",
      environment: "ai-control",
      camera: control,
      title: "Fund two tests",
      prompt: "Select a pair to see which question stays open.",
      options: [
        {
          id: "people",
          icon: "A",
          label: "Language + recovery",
          description:
            "Test underserved cases and rehearse rollback. Permission-boundary testing remains incomplete.",
          flags: ["tested-language", "tested-recovery"],
          next: "release",
        },
        {
          id: "systems",
          icon: "B",
          label: "Permissions + recovery",
          description:
            "Test tool access and rehearse rollback. Regional-language evidence remains thin.",
          flags: ["tested-permissions", "tested-recovery"],
          next: "release",
        },
        {
          id: "coverage",
          icon: "C",
          label: "Language + permissions",
          description:
            "Broaden evidence about users and tool access. Recovery remains an untested procedure.",
          flags: ["tested-language", "tested-permissions"],
          next: "release",
        },
      ],
    } satisfies ChoiceBeat,
    release: {
      id: "release",
      kind: "choice",
      environment: "ai-control",
      camera: { position: [-4, 5, 15], target: [1, 2.2, -4] },
      title: "Set the release boundary",
      prompt: "Choose who can use the assistant and what it may do.",
      options: [
        {
          id: "pilot",
          icon: "01",
          label: "Staffed, read-only pilot",
          description:
            "Invite 100 volunteers. Keep the existing service staffed and cap the pilot at the number of requests reviewers can handle. The assistant can read records only.",
          flags: ["pilot"],
          next: "pilot-signal",
        },
        {
          id: "hold",
          icon: "02",
          label: "Hold public release",
          description:
            "Keep testing offline and fund manual support. Residents still rely on the existing service and its queues.",
          flags: ["hold"],
          next: "drill-signal",
        },
        {
          id: "wide",
          icon: "03",
          label: "Broad release with tool access",
          description:
            "Open service to 10,000 residents and allow record updates. The existing review team cannot cover that queue.",
          flags: ["wide"],
          next: "wide-signal",
        },
      ],
    },
    "pilot-signal": {
      id: "pilot-signal",
      kind: "cinematic",
      environment: "ai-datacenter",
      next: "incident",
      shots: [
        {
          path: [
            [-9, 4.8, 10],
            [-7, 3.5, 7],
          ],
          lookPath: [
            [-6, 1.7, 1],
            [-6, 1.4, 1],
          ],
          duration: 6,
        },
      ],
      narration: [
        {
          speaker: "Jon · incident lead",
          text: "A volunteer reported a false office address. Staff caught the report in the pilot queue. Records are untouched, but people still need the correct address.",
        },
      ],
    },
    "drill-signal": {
      id: "drill-signal",
      kind: "cinematic",
      environment: "ai-datacenter",
      next: "incident",
      shots: [
        {
          path: [
            [4, 6, 9],
            [2, 4.6, 6],
          ],
          lookPath: [
            [0, 1.7, -5],
            [0, 1.7, -5],
          ],
          duration: 7,
        },
      ],
      narration: [
        {
          speaker: "Jon · incident lead",
          text: "The offline console caught a false address and an attempted update to a test record. The drill uses an isolated queue while staff keep serving residents.",
        },
      ],
    },
    "wide-signal": {
      id: "wide-signal",
      kind: "cinematic",
      environment: "ai-datacenter",
      next: "incident",
      shots: [
        {
          path: [
            [6, 6, 10],
            [8, 3.9, 7],
          ],
          lookPath: [
            [6, 2, 1],
            [6, 1.8, 1],
          ],
          duration: 5,
        },
      ],
      narration: [
        {
          speaker: "Jon · incident lead",
          text: "False addresses are spreading faster than reviewers can check them. A second queue holds possible record changes. We still need to verify which records were touched.",
        },
      ],
    },
    incident: {
      id: "incident",
      kind: "explore",
      environment: "ai-datacenter",
      camera: data,
      prompt: "What can the team verify?",
      hotspots: [
        {
          id: "trace",
          position: [-6, 2, 1],
          icon: "01",
          label: "Event trace",
          title: "What do you actually know?",
          description:
            "The trace confirms invented addresses. It does not establish the full scope of affected requests. Preserve access-controlled logs, identify the release version and verify downstream changes. Do not publish personal records.",
        },
        {
          id: "recovery",
          position: [0, 2, -5],
          icon: "02",
          label: "Recovery console",
          title: "Rollback is a procedure, not a button",
          description:
            "First freeze new work and retain evidence. Then restore the last reviewed version or manual service. Finally verify routing and affected records. A previous rehearsal reduces recovery uncertainty but does not remove the need to check.",
        },
        {
          id: "support",
          position: [6, 2, 1],
          icon: "03",
          label: "Support desk",
          title: "People need correction, not reassurance",
          description:
            "Give affected people a staffed contact and a correction route. Tell them what is known, unknown and being checked. Keep worker time funded. A silent patch leaves them carrying the consequences.",
        },
      ],
    },
    response: {
      id: "response",
      kind: "choice",
      environment: "ai-datacenter",
      camera: data,
      title: "Which route stays open?",
      prompt: "Select a response to preview what stays online.",
      options: [
        {
          id: "rollback",
          icon: "↶",
          label: "Freeze and restore",
          description:
            "Stop new requests, preserve logs, restore manual service and verify the route. Accept downtime while correcting affected work.",
          flags: ["rollback"],
          next: "recovery-check",
        },
        {
          id: "isolate",
          icon: "□",
          label: "Isolate the failing route",
          description:
            "Disable the affected feature and tool access; keep other read-only service under staffed review. Unknown failure scope still matters.",
          flags: ["isolate"],
          next: "accountability",
        },
        {
          id: "continue",
          icon: "→",
          label: "Patch while continuing",
          description:
            "Keep throughput while changing the prompt. The failure scope is still unknown, and the original exposure remains.",
          flags: ["continue"],
          next: "accountability",
        },
      ],
    },
    "recovery-check": {
      id: "recovery-check",
      kind: "explore",
      environment: "ai-datacenter",
      camera: data,
      prompt: "Put the staffed route back in service",
      hotspots: [
        {
          id: "freeze",
          position: [-6, 2, 1],
          icon: "1",
          label: "Freeze + preserve",
          title: "Freeze + preserve",
          description:
            "Pause new model requests and save the restricted logs and release version.",
        },
        {
          id: "restore",
          position: [0, 2, -5],
          icon: "2",
          label: "Restore staffed service",
          title: "Restore staffed service",
          description:
            "Disconnect the model route and send new requests to the staffed queue.",
        },
        {
          id: "verify",
          position: [6, 2, 1],
          icon: "3",
          label: "Verify + reconcile",
          title: "Verify + reconcile",
          description:
            "Send a test request, then start checking earlier outputs and possible record changes.",
        },
      ],
    },
    accountability: {
      id: "accountability",
      kind: "choice",
      environment: "ai-control",
      camera: { position: [6, 4.5, 12], target: [0, 1.6, -2.8] },
      title: "Who can challenge the next release?",
      prompt:
        "Decide who sees the findings and who can challenge the next release.",
      options: [
        {
          id: "public",
          icon: "◎",
          label: "Publish limits; fund independent review",
          description:
            "Name an accountable owner, publish non-personal findings, staff appeals and give workers and residents a seat in the next review. This costs time and money.",
          flags: ["accountable"],
          next: "end",
        },
        {
          id: "internal",
          icon: "▣",
          label: "Keep review inside the launch team",
          description:
            "Reduce review overhead and make a short assurance statement. Affected people cannot inspect the findings or challenge the next release.",
          flags: ["closed"],
          next: "end",
        },
      ],
    },
    end: { id: "end", kind: "ending" },
  },
  endings: [
    {
      id: "exposure",
      title: "The unfinished incident",
      subtitle: "The faulty route is still accepting requests",
      icon: "△",
      color: "#fb923c",
      priority: 50,
      requiresFlags: ["continue"],
      forbidsFlags: ["hold"],
      epilogue: [
        {
          text: "New users can still receive false addresses while the team patches the assistant. Staff must identify affected requests and give people a way to get corrections.",
        },
      ],
    },
    {
      id: "closed",
      title: "A closed review",
      subtitle: "The launch team keeps the findings and the deciding vote",
      icon: "▣",
      color: "#c4b5fd",
      priority: 40,
      requiresFlags: ["closed"],
      epilogue: [
        {
          text: "Your final choice leaves residents without a funded appeal route. Workers and residents have no seat at the next review.",
        },
      ],
    },
    {
      id: "hold",
      title: "A deliberate pause",
      subtitle: "Public release stays on hold",
      icon: "◷",
      color: "#93c5fd",
      priority: 30,
      requiresFlags: ["hold", "accountable"],
      epilogue: [
        {
          text: "Staff still owe residents timely answers through the manual service. The next review must address the drill findings and where that queue needs more people.",
        },
      ],
    },
    {
      id: "staged",
      title: "A pilot with a verified recovery",
      subtitle: "Requests are back with staff. Appeals have a budget.",
      icon: "◎",
      color: "#5eead4",
      priority: 20,
      requiresFlags: [
        "pilot",
        "accountable",
        "tested-recovery",
        "recovery-verified",
      ],
      epilogue: [
        {
          text: "Staff can now trace and correct the false addresses. Local reviewers and residents will examine the findings before another release.",
        },
      ],
    },
    {
      id: "repair",
      title: "The long work of repair",
      subtitle: "The next release depends on the work still open",
      icon: "↶",
      color: "#fcd34d",
      priority: 0,
      epilogue: [
        {
          text: "Staff need time to trace the affected requests and correct them. Keep public findings and the appeal route available while that work continues.",
        },
      ],
    },
  ],
};

export const aiReviewNext: Record<string, string> = {
  evidence: "evaluation",
  incident: "response",
  "recovery-check": "accountability",
};
