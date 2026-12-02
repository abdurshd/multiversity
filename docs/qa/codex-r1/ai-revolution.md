# ai-revolution · The Release Room

Round r1 · Deploy Preview 23 · Chromium desktop 1280 × 800 and touch viewport 390 × 844.

The three release boundaries create good documentary tension. The screenshots tell almost the same story for a pilot, an offline drill and a public incident. The player must read the panel to see the difference. The recovery checklist is the sequence that most needs its controls and the world to agree.

## Coverage and console

- **Live English desktop.** 12/12 beats reached, 11/11 options committed across all 4 choice beats, 9/9 evidence and recovery stations exercised, and 5/5 endings verified. Battle coverage is 0/0. The hold replay also verified six alternate station cards and both offline recovery locks. The captures include every beat and ending, station close-ups, and paired cinematic frames. Live event log
- **Local mobile and language check.** Fresh Netlify requests returned HTTP 503 with `usage_exceeded`. A production build of the checkout supplied the 390 × 844 mobile captures and the Uzbek and Korean copy evidence. Each of English, Uzbek and Korean reached 12/12 beats, 11/11 options and 5/5 endings. The captures show every choice and ending and both checklist variants. No fallback keys, unintended English episode strings or horizontal panel overflow appeared. Uzbek used U+02BB for `oʻ`/`gʻ` and U+02BC in words such as `taʼminlash`. The browser document still reported `lang="en"` in both languages, and the Korean “인간 서비스” and Uzbek “inson xizmatini” in the release pilot card are literal renderings of staffed human support. English event log · Uzbek event log · Korean event log
- **Console.** Zero uncaught page errors or app console errors during live play. Chromium logged four `GPU stall due to ReadPixels` warnings. The separate live `?beat=response` navigation returned 503 and logged a resource-load error. All beat coverage came from play. The local `?beat=response` returned HTTP 200 and opened the episode start screen, so the checkout also ignored the authoring jump. The Netlify drawer was excluded from captures. Preview status

The choice map is `evaluation` (`people`, `systems`, `coverage` → `release`), `release` (`pilot` → `pilot-signal`, `hold` → `drill-signal`, `wide` → `wide-signal`), `response` (`rollback` → `recovery-check`, `isolate` or `continue` → `accountability`), and `accountability` (`public` or `internal` → `end`). All three signals lead to `incident`, which leads to `response`. [Episode script](../../../src/experience/scripts/aiRevolution.ts)

**Reproduced on the live preview.** On the pilot rollback route, Continue at 0/3 jumped to accountability. Choosing public review still awarded `staged`, the same outcome as executing all three recovery controls. Before Continue · After Continue

The first English desktop route used pointer clicks from the episode start. Replays used the visible controls and checked the resulting scene and discovered ending ID. The hold route displayed alternate wording for `incident`, `response`, `recovery-check` and `accountability`. Every decision was selected and then confirmed.

| Ending | Tests | Release → signal | Response → final review |
| --- | --- | --- | --- |
| `staged` | `people` | `pilot` → `pilot-signal` | `rollback`, all three controls → `public` |
| `hold` | `systems` | `hold` → `drill-signal` | `rollback`, all three offline controls → `public` |
| `exposure` | `coverage` | `wide` → `wide-signal` | `continue` → `public` |
| `closed` | `systems` | `pilot` → `pilot-signal` | `isolate` → `internal` |
| `repair` | `coverage` | `wide` → `wide-signal` | `isolate` → `public` |

## Scene scores

Clarity, 3D, motion, UI and text use equal weights. The five ending variants share the single `end` beat in the episode average. The start screen is captured separately.

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `arrival` | 7 | 6 | 5 | 7 | 8 | 6.6 | Role and next button are clear. The slow camera drift leaves faceless figures still and the panel covers the right side of the campus. | Open beside Mina’s station, gesture toward the evidence, and give the camera a composition that fits the panel. |
| `evidence` | 6 | 6 | 5 | 6 | 8 | 6.2 | Stations have useful, distinct data and the views snap closer. The Worker council marker sits under the desktop panel. Continue is already enabled at 0/3 despite the instruction to visit three stations. | Offset the overview, ease the close-ups, and make the inspection requirement explicit. |
| `evaluation` | 7 | 5 | 3 | 5 | 8 | 5.6 | Trade-offs are clear but read as three similarly weighted paragraphs. The confirmation button is clipped at the bottom even on desktop. The generic bar wall ignores the selected tests. | Show the two funded tests and the omitted one in a compact comparison. Pin confirmation and update the wall on selection. |
| `release` | 6 | 5 | 3 | 4 | 8 | 5.2 | The funded-test record is useful, but the opening fold hides the third choice and confirmation on desktop. At 390px the Korean view initially shows one option. The room is unchanged from evaluation. | Collapse the findings into short status rows, show all three scope labels up front and keep confirmation reachable. |
| `pilot-signal` | 8 | 6 | 5 | 7 | 8 | 6.8 | The new server aisle is legible and the report explains the limit of read-only release. The staffed queue and false address have no visual counterpart. | Add one received report on the console and show a person acknowledging it during the glide. |
| `drill-signal` | 7 | 5 | 5 | 7 | 8 | 6.4 | The narration establishes an offline drill. The “Respond to the incident” stage, amber aisle, rack LEDs and camera all match the live pilot. | Give the training environment an unmistakable offline status and a visibly isolated test console. |
| `wide-signal` | 7 | 5 | 5 | 7 | 8 | 6.4 | The highest-stakes public branch uses the same calm shot and static activity as the other signals. The spread and unclear record changes exist only in narration. | Show a climbing queue and a separate unverified record counter in the existing room. |
| `incident` | 6 | 5 | 5 | 5 | 8 | 5.8 | The support marker is obscured by the desktop panel. Looking at a console mainly reveals generic racks and a blank display. The instruction asks players to inspect, but Continue is active immediately. | Reposition the stations, expose concrete evidence on the screens and make it clear which inspections can be skipped. |
| `response` | 7 | 5 | 3 | 5 | 8 | 5.6 | The consequence labels explain the choice, but the bottom of Confirm is clipped at the initial desktop panel position and hidden below the mobile fold. All options initially share the same amber set. | Keep confirmation visible and preview a concrete consequence for each response boundary. |
| `recovery-check` | 4 | 5 | 4 | 5 | 7 | 5.0 | Steps 2 and 3 lock in order, but Continue is enabled immediately at 0/3. The LEDs and aisle are already teal before any execution. Each step reads like it has happened before the player confirms it. | Gate completion on actual execution, show the effect after confirmation, and update the room incrementally. |
| `accountability` | 7 | 5 | 3 | 6 | 8 | 5.8 | The two options address who has authority. The same control-room framing shows no different review arrangement. In Uzbek, the second card is cut off and Confirm starts below the fold. | Represent who gets a seat and who sees the public record, with a frame tied to the selection. |
| `end` / `staged` | 7 | 4 | 3 | 5 | 8 | 5.4 | The funded tests and unanswered permission question are visible. The trail records the rollback choice without distinguishing selection from executed checks. Replay is below the debrief fold, and the Korean title breaks inside “책임지는.” | Distinguish rehearsed, chosen and executed actions, keep Replay visible, and wrap Korean titles at word boundaries. |
| `end` / `hold` | 8 | 4 | 3 | 6 | 8 | 5.8 | The ending preserves offline scope and ongoing human work. The shared control-room shot and generic record make the drill look like another public incident ending. | Give the drill a clear outcome label and show what the manual team still owes residents. |
| `end` / `exposure` | 8 | 4 | 3 | 6 | 8 | 5.8 | The text explains ongoing harm, but the scene looks as quiet as the successful pilot and the open exposure is buried in the prose. | Lead with the unresolved route and retain the incident visual state through the debrief. |
| `end` / `closed` | 7 | 4 | 3 | 6 | 8 | 5.6 | The outcome follows the final internal review choice but shows the same wide room and card treatment as the public paths. | Put the missing appeal route next to the decision that removed it and give the closed review its own composition. |
| `end` / `repair` | 7 | 4 | 3 | 6 | 8 | 5.6 | The generic fallback refers to “broad exposure or an unrehearsed recovery.” This replay had both, but the player must infer it from separate tags and test text. | Use the recorded choices to generate a short causal summary and actionable next steps. |

## Visible 3D objects

Repeated instances of the same model are grouped. **Campus** is `arrival` and `evidence`. **Control** is `evaluation`, `release`, `accountability`, and the five `end` variants. **Server room** is `pilot-signal`, `drill-signal`, `wide-signal`, `incident`, `response` and `recovery-check`. The UI obscures parts of the models, especially at the end. Numbered spatial markers are UI overlays.

| Object | Score | Where | Problem | Fix plan |
| --- | ---: | --- | --- | --- |
| Background and distance fog | 4 | All beats | Flat sage or navy makes the sets look isolated. | Add low-contrast horizon and interior depth cues. |
| Campus terrain platform | 5 | Campus | The green slab reads as a scale-model base. | Add grade, edging and a path that arrives from outside the frame. |
| Paving and raised station pads | 6 | Campus | Seams and pads organize the area, but the smooth color barely varies. | Introduce subtle surface texture, edge wear and station markings. |
| Canopy and column assembly | 6 | Campus | A clean silhouette gives the pavilion identity, but the slabs and poles lack junction detail. | Add end caps, believable supports and a defined roof edge. |
| Slatted facade and backdrop wall | 7 | Campus | Timber rhythm is the strongest campus detail. It repeats across one continuous wall. | Wrap it around an entry and add a recessed glazed section. |
| Dark canopy roof inset | 5 | Campus | Its plain dark rectangle is hard to identify. | Split it into legible material panels with thin seams. |
| Potted trees | 6 | Campus, Control | Clean silhouettes, single sphere-like crowns and tiny uniform planters. | Vary foliage clusters and planter shape. |
| Small potted shrub | 5 | Control | The green ball and block pot read as a scaled-down copy of the tree. | Use a broader foliage shape and a distinct planter. |
| Benches | 4 | Campus | Floating timber boards have almost no support detail. | Add legs or integrated seating bases. |
| Long teal basin | 5 | Campus | The recessed strip adds color, but reads as a solid slab. | Give the surface a shallow reflective treatment and readable rim. |
| Workstations and meeting tables | 6 | All beats | The tabletop and base read well, but lab, public, incident and release functions share one silhouette. | Choose different desk profiles or attachments for each station role. |
| Desk monitors and keyboards | 5 | All beats | Mint rectangles and unmarked input blocks show no information or action. | Show mock analysis, queues and execution feedback on the appropriate displays. |
| Desk chairs | 5 | All beats | The silhouettes read as chairs but lack supports and remain unused. | Add a visible base and stage one seated interaction. |
| Paired documents | 4 | Campus | Pale flat rectangles read as blank pages. | Use large diagram or form markings and a hand pointing at one. |
| Meridian staff and residents | 4 | All beats | Block bodies and blank spherical heads share rigid poses. Roles are barely distinguishable by coat color. | Give recurring speakers recognizable profiles, clothing and short task animation. |
| Control-room floor and cutaway walls | 5 | Control | Flat unbroken planes make a prototype-like box. | Define the entry, equipment wall and trim treatments. |
| Control-room dashboard and chart bars | 6 | Control | The repeated mint bars establish the room, but have no labels or decision-linked changes. | Show the funded test categories and the selected release or review boundary. |
| Control-room amber light strip | 5 | Control | A thin bright line adds contrast with little visible lighting effect. | Mount it and create a restrained light pool. |
| Control-room mint floor strip | 5 | Control | Its long bright line has no evident purpose. | Connect it to a workstation or a readable floor route. |
| Server-room seamed floor and back wall | 5 | Server room | Repeated marks and a blank wall give little sense of a staffed facility. | Add access panels, room trim and equipment routes. |
| Server rack banks, blades and LEDs | 7 | Server room | Strong silhouette and useful LED scale. Every bank repeats and the initial recovery color implies success early. | Add rack IDs and drive LEDs from actual response state. |
| Server-room aisle stripe | 6 | Server room | Amber and teal distinguish beats, but the transition says little about which route changed. | Make the active route and its status legible beyond color. |
| Suspended server-room light bars | 5 | Server room | Bright strips float above the set without fixtures. | Add supports and soften the lighting contrast. |
| Server-room access doors and indicators | 5 | Server room | Pale panels and mint strips resemble generic wall detail. | Add handles, recesses and distinct access-status lighting. |

## Top 10 fixes for this episode

1. Require the ordered recovery actions or explicitly record a skipped recovery. Base the debrief on executed controls as well as the chosen response. Update `src/experience/ai/state.ts`, `src/experience/ai/AiExperience.tsx` and `src/experience/scripts/aiRevolution.ts`.
2. Keep Confirm and Replay in a stable footer. Compact the release findings so the three scopes can be compared without scrolling a full panel. Update `src/experience/ai/AiExperience.tsx` and `src/experience/ai/ai.css`.
3. Make evidence review expectations explicit at 0/3. If the route permits skipping, state the consequence and record which evidence went unread. Update `src/experience/ai/state.ts`, `src/experience/ai/AiExperience.tsx`, `src/locales/en/experience/ai-revolution.json`, `src/locales/uz/experience/ai-revolution.json` and `src/locales/ko/experience/ai-revolution.json`.
4. Frame the scene in the free space beside or above the panel. Uncover Worker council and Support desk, and ease the camera into a selected station. Update `src/experience/ai/AiCamera.tsx`, `src/experience/ai/AiWorld.tsx` and `src/experience/ai/ai.css`.
5. Give the pilot, offline drill and broad incident separate world states. Make queued work, offline routing and unresolved exposure visible. Update `src/experience/ai/AiWorld.tsx`, `src/experience/ai/scenario.ts` and `src/experience/scripts/aiRevolution.ts`.
6. Change the LEDs, aisle and station screens after each completed recovery action. Stage the actual order of freeze, restore and verify. Update `src/experience/ai/AiWorld.tsx`, `src/experience/ai/state.ts`, `src/experience/ai/AiExperience.tsx` and `src/locales/en/experience/ai-revolution.json`, `src/locales/uz/experience/ai-revolution.json` and `src/locales/ko/experience/ai-revolution.json`.
7. Add recurring speaker poses and actions to the campus, lab and debrief. Give Mina, Jon and the community representatives recognizable silhouettes. Update `src/experience/ai/AiWorld.tsx`, `src/experience/ai/AiCamera.tsx` and `src/experience/scripts/aiRevolution.ts`.
8. Use choice-aware debriefs and distinct framing per ending. Keep the remaining unknowns and who carries the cost above the fold. Update `src/experience/ai/AiExperience.tsx`, `src/experience/ai/AiWorld.tsx`, `src/experience/ai/ai.css`, `src/experience/scripts/aiRevolution.ts` and `src/locales/en/experience/ai-revolution.json`, `src/locales/uz/experience/ai-revolution.json` and `src/locales/ko/experience/ai-revolution.json`.
9. Give the dashboard and consoles legible signals tied to funded tests, review capacity and route status. Update `src/experience/ai/AiWorld.tsx`, `src/experience/ai/state.ts` and `src/experience/ai/AiExperience.tsx`.
10. Synchronize the document language with the episode language. Revise the pilot wording to say that people keep providing the existing service. Update `src/i18n.ts`, `src/locales/ko/experience/ai-revolution.json` and `src/locales/uz/experience/ai-revolution.json`.

## Episode average

**5.92 / 10.** Unrounded scene means are weighted equally across twelve beats, with the five `end` variants averaged first.
