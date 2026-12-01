# covid-pandemic · The Night Shift

Round r1 · Deploy Preview 23 · Chromium desktop 1280 × 800 and touch viewport 390 × 844.

The shipment is the strongest part. Allocating crates changes the depot in front of the player, and the receipt preserves the trade-offs. The episode loses clarity when its debrief grades the player against a shipment target it never explained. Most other decisions leave the diorama unchanged.

## Coverage and console

- **Live English desktop.** 9/9 beats reached, 6/6 options committed across all 3 choice beats, 3/3 reports opened and 4/4 endings verified. Battle coverage is 0/0. The record includes the start, both arrival narration lines, report cards, packed manifest, timed motion frames and every ending. Live event log
- **Local mobile and language check.** Netlify returned HTTP 503 with `usage_exceeded` on fresh requests. A production build of the checkout supplied the mobile and localization evidence. Uzbek and Korean each reached 9/9 beats with 6/6 options, 3/3 reports and 4/4 endings. English mobile also reached all nine beats and all four endings. The 390 × 844 captures cover all three choice beats, all four endings and the manifest before and after packing. The run compared the displayed narration, reports, choices and epilogues against their locale entries. No fallback keys, unintended English episode strings or horizontal panel overflow were found. Uzbek uses U+02BB in `oʻ`/`gʻ` and U+02BC in words such as `vaʼda`. The selected locale changes the episode copy, but the document language remains `en` in both translated runs. English event log · Uzbek event log · Korean event log
- **Console.** Zero uncaught page errors or app console errors during live play. Chromium logged four `GPU stall due to ReadPixels` warnings. The subsequent live `?beat=correction` request returned 503 and produced a resource-load console error. All beat coverage came from play. The local `?beat=correction` returned HTTP 200 and opened the episode start screen, so the checkout also ignored the authoring jump. The Netlify drawer was excluded from the captures. Preview status

The choice map is `roster` (`continuity` or `surge` → `briefing`), `briefing` (`transparent` → `handover` or `certainty` → `correction`), and `correction` (`correct` or `silent` → `handover`). The handover leads to `end`. [Episode script](../../../src/experience/scripts/covidPandemic.ts)

The four complete paths used the start screen and the same in-game controls a player sees. The first English desktop path used pointer clicks through the ending. Subsequent paths activated the visible controls and verified each destination screen and discovered ending ID. The manifest accepted only six total crates. Removing one crate disabled Seal shipment again, and re-adding it enabled the action. The hospital, clinic and outreach reports were all opened and read.

| Ending | Crates, in hospital / clinic / outreach order | Committed choice IDs |
| --- | --- | --- |
| `shared` | 3 / 2 / 1 | `continuity` → `transparent` |
| `gap` | 6 / 0 / 0 | `surge` → `transparent` |
| `trust` | 3 / 2 / 1 | `continuity` → `certainty` → `silent` |
| `partial` | 2 / 2 / 2 | `continuity` → `certainty` → `correct` |

## Scene scores

Clarity, 3D, motion, UI and text use equal weights. The four ending variants share the single `end` beat in the episode average. The start screen is captured separately.

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `arrival` | 7 | 5 | 4 | 8 | 8 | 6.4 | Opening history is readable, but the hospital occupies a small part of the frame. The rain in the narration has no visible counterpart. The glide moves the camera around still props. | Open on the ward or radio desk, then pull back to the district. Give the night setting an identifiable window or exterior-light effect. |
| `reports` | 7 | 6 | 3 | 7 | 8 | 6.2 | Markers and list match. Dispatch is already enabled at 0/3, although the prompt asks the player to read the reports first. Open reports expand the sheet over the diorama without focusing the relevant prop. | State whether inspection is optional. Give each report a short camera move and keep the next action visible after closing it. |
| `manifest` | 7 | 6 | 5 | 5 | 8 | 6.2 | Matching destination colors and live crate placement help. The mobile sheet hides the last destination and sealing button below the fold. The 6/0/0 path gave a destination six crates against a request of four with no surplus warning. | Pin unassigned count and Seal shipment in the sheet. Show each destination's requested, assigned and unmet quantities before sealing. |
| `loading` | 8 | 6 | 4 | 8 | 8 | 6.8 | The packed crates match the allocation, but they stay on the pallets. The van and staff hold still through the loading shot. | Show a worker transfer a crate from the staged load to the van and change the loading-bay status. |
| `roster` | 7 | 5 | 3 | 8 | 8 | 6.2 | Both options fit well. The hospital returns to the same overview used for reports, and the staffing decision has no visible roster or staff movement. | Move the camera to the clinic planning desk and show one staffing cue for each option. |
| `briefing` | 8 | 6 | 3 | 8 | 8 | 6.6 | Microphones and seating establish the room. The three screens show generic strokes, so the dilemma about what the public should hear stays entirely in the panel. | Put supply totals and next update time on the press boards and make the live microphone visibly active. |
| `correction` | 7 | 5 | 3 | 7 | 7 | 5.8 | The caller arrives only as text over the identical briefing shot. On the trust path, all three destinations are in the manifest even though the caller says their request is “missing from the manifest.” | Base the line on the actual shortage. Show an incoming call and pair the prior promise with the revised headline. |
| `handover` | 7 | 5 | 4 | 8 | 7 | 6.2 | The briefing set glides past without showing the handoff described in the narration. The 00:00 beat still carries the 31 March date after 23:00. | Stage a notebook or clipboard handoff and advance the date for the midnight beat. |
| `end` / `shared` | 8 | 4 | 3 | 7 | 8 | 6.0 | The record accurately preserves 3/2/1 and both decisions. The room is mostly under the text, and unmet amounts must be calculated from memory. | Display requested, sent and unmet in adjacent columns and reserve a small, distinct outcome composition. |
| `end` / `gap` | 7 | 4 | 3 | 7 | 8 | 5.8 | The receipt shows two zeros, but the copy leaves the player to identify both failed destinations and the separate staffing gap. The room is unchanged. | Call out the two zero allocations and deferred clinic roster prominently. |
| `end` / `trust` | 8 | 4 | 3 | 7 | 8 | 6.0 | The decision trail makes the cause legible, but the promise and dispatch figures are presented as separate generic rows. | Pair the original public guarantee with the actual unmet requests in the same card. |
| `end` / `partial` | 6 | 4 | 3 | 7 | 7 | 5.4 | “Falls short of the exercise’s balanced plan” invokes a target never shown to the player. A 2/2/2 split looks even without the original needs or the missed hospital minimum. | Explain the scenario target when allocating and call out the specific shortfall in the outcome. |

## Visible 3D objects

Repeated instances of the same model are grouped. **H** is `arrival`, `reports`, `roster`. **D** is `manifest`, `loading`. **B** is `briefing`, `correction`, `handover`, and the four `end` variants. The end sheet heavily obscures the briefing props. Numbered report markers are UI anchored over the models.

| Object | Score | Where | Problem | Fix plan |
| --- | ---: | --- | --- | --- |
| Night sky and distance fog | 4 | H, D, B | A flat navy void gives little sense of weather or distance. | Add a low-contrast night gradient and atmospheric layers. |
| Dark ground plinth | 4 | H, D, B | The enormous slab reads as a floating editor base. | Tighten the plinth and add curb or service-road edges. |
| Tiled working floor and ward inset | 6 | H, D, B | The grid defines scale, but all rooms inherit the same perfect tile field. | Add seam and wear variation specific to each facility. |
| Cutaway walls and teal wall band | 5 | H, D, B | Their blank ends and uniform paint look unfinished. | Add wall caps, service signage and differentiated trims. |
| Interior windows and mullions | 5 | H, D, B | Flat blue panes lack depth or reflection. | Recess the frames and layer subtle reflections. |
| Overhead light strips | 5 | H, D, B | The bright strips look detached and light the spaces evenly. | Add fixtures and local light pools. |
| District apartment silhouettes and lit windows | 5 | H, D, B | Repeated slabs and rows of panes flatten the skyline. | Vary height, setback, facade texture and occupancy patterns. |
| Ward partition | 5 | H | The solid teal rectangle divides the floor, but reads like an editor plane. | Add framing, a return and a privacy-screen edge. |
| Hospital bed assemblies | 7 | H | Mattresses, pillows, rails and wheels read immediately, but repeat exactly. | Vary linens and pose one close to the opening camera. |
| Bedside stands | 5 | H | Their plain box pedestals disappear under the monitors. | Give them a recognizable adjustable support frame. |
| Monitor and stand | 5 | H | Repeated screens carry the same tiny line. | Add restrained, station-specific screen graphics. |
| Clinic counter | 6 | H | Its teal top is distinguishable, but the block lacks functional detail. | Add seams, drawers and a roster board. |
| Paper manifests and pads | 4 | H, B | Flat light rectangles are often too small to identify. | Give the handover notebook a cover and a close shot. |
| Storage cabinets | 5 | H | Identical pale lockers have little scale or material contrast. | Add recessed handles, labels and split doors. |
| Community radio desk | 5 | H | The small wood desk is readable, but its radio area blends into the ward floor. | Give the station its own light and recognizable silhouette. |
| Radio set and antenna | 5 | H | The black block and mast establish the prop only up close. | Add a speaker grille, dial and status light. |
| Teal chairs | 6 | H, B | The chairs read cleanly in silhouette, but repeat in perfectly aligned rows. | Vary angles and occupied positions in the briefing scene. |
| Tactile entrance strips | 5 | H | The amber marks add detail but look like a small floor decal at this distance. | Extend them to a visible threshold and add raised texture. |
| Masked staff and coordinator figures | 4 | H, D, B | Recolored figures share rigid arms and featureless heads. Faces and roles are hard to read. | Create distinct silhouettes, badges and small, role-specific gestures. |
| Depot storage shelving | 7 | D | Multiple tiers make the depot immediately recognizable. Uprights and finish repeat. | Add depth variation, leg bracing and aisle labels. |
| Shelf stock cartons | 6 | D | Teal labels help the stock read, though every shelf is filled identically. | Vary stacks, labels and empty slots. |
| Colored staging bays | 7 | D | The colors match the three cards but rely on color recognition alone. | Add destination symbols and text to each bay. |
| Loading platforms and backstops | 5 | D | The low, wheeled platforms look like simple steel trays at this distance. | Add frame detail, handles and larger wheels. |
| Assigned shipping crates | 7 | D | Placement mirrors the count, but crates appear or disappear instantly. | Animate an addition or removal with short, directional motion. |
| Delivery van and loading ramp | 6 | D | The teal cab is recognizable in `loading`. The roof is the most visible part in `manifest`, and the ramp stays partly hidden. | Reframe the bay and add door, shutter and loading detail. |
| Press podium | 5 | B | The teal block reads as a podium only in context. | Add a seal, angled lectern and a slim microphone. |
| Briefing table | 6 | B | Its long timber top reads clearly, but the room feels unoccupied. | Give the table a clear spokesperson seat and add chair movement. |
| Briefing microphones | 6 | B | Small stems establish the press setup but give no live feedback. | Add a status ring and frame one during the correction. |
| Briefing cups | 4 | B | Featureless pale cylinders are easy to miss. | Add rims and distinguish cups from table materials. |
| Three-panel briefing display | 5 | B | Repeated line strokes cannot communicate the facts the player chose to publish. | Display short, large status values and update them by choice. |

## Top 10 fixes for this episode

1. Show the reference allocation when the player can act. Present the scenario’s 3/2/1 target, why the requests total nine, and any surplus in the manifest. Update `src/experience/covid/CovidExperience.tsx`, `src/experience/covid/model.ts` and `src/locales/en/experience/covid-pandemic.json`, `src/locales/uz/experience/covid-pandemic.json` and `src/locales/ko/experience/covid-pandemic.json`.
2. Keep remaining crates and Seal shipment visible while the 390px allocation sheet scrolls. Update `src/experience/covid/CovidExperience.tsx` and `src/experience/covid/covid.css`.
3. Identify the material and staffing gaps in the receipt, with requested, sent and short amounts and a distinct line for the staffing decision. Update `src/experience/covid/CovidExperience.tsx`, `src/experience/scripts/covidPandemic.ts` and `src/locales/en/experience/covid-pandemic.json`, `src/locales/uz/experience/covid-pandemic.json` and `src/locales/ko/experience/covid-pandemic.json`.
4. Label the reports as optional or require them before dispatch, and draw the camera toward the selected evidence. Update `src/experience/covid/CovidExperience.tsx`, `src/experience/covid/model.ts` and `src/experience/covid/CovidCamera.tsx`.
5. Make the correction quote depend on the manifest. A partly filled request needs wording different from a destination that received zero, and the caller should have a visible cue. Update `src/experience/covid/model.ts`, `src/experience/covid/CovidExperience.tsx`, `src/experience/covid/CovidWorld.tsx` and `src/locales/en/experience/covid-pandemic.json`, `src/locales/uz/experience/covid-pandemic.json` and `src/locales/ko/experience/covid-pandemic.json`.
6. Animate the shipment leaving the bay. Connect the visible crates, a worker, ramp and van to the sealed allocation. Update `src/experience/covid/CovidWorld.tsx`, `src/experience/covid/architecture.ts` and `src/experience/scripts/covidPandemic.ts`.
7. Stage the midnight handoff and date rollover. Show the notebook being passed and display the new date during the epilogue. Update `src/experience/covid/CovidExperience.tsx`, `src/experience/covid/CovidWorld.tsx`, `src/experience/scripts/covidPandemic.ts` and `src/locales/en/experience/covid-pandemic.json`, `src/locales/uz/experience/covid-pandemic.json` and `src/locales/ko/experience/covid-pandemic.json`.
8. Compose cameras around the visible canvas area. Tighten the arrival camera, keep the van above the manifest sheet, and give the large base slab a grounded edge. Update `src/experience/covid/CovidCamera.tsx`, `src/experience/covid/covid.css`, `src/experience/covid/architecture.ts` and `src/experience/scripts/covidPandemic.ts`.
9. Give hospital, depot and press staff distinct silhouettes, and tie props to their roles. Add a shift board, a readable radio and live press-display states. Update `src/experience/covid/architecture.ts` and `src/experience/covid/CovidWorld.tsx`.
10. Keep the document language in sync with the episode selector so assistive technology gets Uzbek or Korean pronunciation. Update `src/i18n.ts`.

## Episode average

**6.24 / 10.** Unrounded scene means are weighted equally across nine beats, with the four `end` variants averaged first.
