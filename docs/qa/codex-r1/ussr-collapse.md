# `ussr-collapse` — The Last Union

[Deploy Preview 23](https://deploy-preview-23--multiversity.netlify.app/experience/ussr-collapse) · Round r1 · December 2, 2026 KST

**Coverage.** 13/13 beats reached in Chromium, 11/11 choice options committed, 6/6 dispatches opened, both meeting entrances used, 0/0 battles, and 5/5 endings reached. The EN desktop and mobile runs used pointer input from Begin the briefing through the `protected` ending with the normal renderer. The later runs activated the same UI controls programmatically. Complete UZ and KO copy runs used the chapter’s built-in 3D fallback at 390 × 844.

**Visual coverage.** 13/13 EN desktop beat screenshots, 5/5 EN mobile choice screens, and all five endings on both desktop and mobile. The already-open sessions stayed playable through reset and replay after fresh loads began returning HTTP 503.

**Console.** The 3D runs logged Chromium WebGL “GPU stall due to ReadPixels” warnings. The completed text runs logged zero uncaught page errors. Fresh loads logged resource errors when Netlify served HTTP 503.

**Evidence.** EN screenshots · EN desktop frame and input trace · EN mobile trace · UZ route and text trace · KO route and text trace · Preview pause evidence

## Routes

The episode starts at `arrival`, then moves through `square` and `mandate`. The mandate branches to `dialogue` or `pressure`. Both continue through `winter`, `logistics`, `distribution`, `december` and `settlement`. The `record` option goes directly to `ending`. The other settlement choices continue through `safety` and `departure`.

| Mandate | Logistics | Distribution | Settlement | Safety | Ending |
| --- | --- | --- | --- | --- | --- |
| `consent` | `joint` | `rights` | `sovereign` | `coordination` | `protected` — Separation with a civilian safety net |
| `consent` | `joint` | `rights` | `association` | `coordination` | `compact` — A voluntary table, not a restored Union |
| `pressure` | `local` | `defer` | `sovereign` | `rival` | `authority` — An order without a mandate |
| `consent` | `local` | `defer` | `association` | `rival` | `fragmented` — Unfinished obligations |
| `pressure` | `joint` | `rights` | `record` | — | `record` — December, as documented |

The record ending also verifies the documented branch takes precedence over the emergency directive. There are three dispatches in the square and three in the hall. The episode has no battle beats.

## Scene scores

Each score uses the requested 1–10 rubric. Motion scores reflect observed camera travel, transitions and the absence of visible character performance in the sampled playthroughs.

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `arrival` | 8 | 5 | 4 | 8 | 8 | 6.6 | A clear Continue and page count. The large brief hides the foreground and the wide civic shot provides little sense of the failed coup. | Keep the manual pacing and establish the date with a tighter exchange in the square. |
| `square` | 6 | 5 | 5 | 6 | 8 | 6.0 | Meeting is enabled at 0/3. The report close-up moves to the evidence, but giant diamonds and the panel obscure props. The left marker clips on mobile. | Resolve the report gate, fit markers to the visible 3D area, and dock Close for long reports. |
| `mandate` | 7 | 4 | 3 | 7 | 8 | 5.8 | Both options are readable on mobile. The lower sheet covers the delegates and the action advances without a confirmation step. | Keep the two-option layout and show the selected policy’s immediate consequence in the next view. |
| `dialogue` | 7 | 4 | 3 | 7 | 8 | 5.8 | The first hall view changes the set, but the detached rear wall and empty sky make it read as a stage model. The brief covers the meeting and the delegates are still. | Frame the seated delegates and trim the sky with a believable interior edge. |
| `pressure` | 7 | 4 | 4 | 7 | 7 | 5.8 | The first branch moves back over the square. The same gathering and radio props give little visual evidence that directives are disputed. The Uzbek wording for the delay is literal. | Frame the radio desk or a service queue to communicate the delay and simplify the Uzbek sentence. |
| `winter` | 6 | 4 | 5 | 6 | 8 | 5.8 | Meeting is enabled at 0/3. Two markers bunch above the board. Social guarantees mentions a service meter that is missing from the visible UI. | Space the targets, show the service measure the report refers to, and group the report actions in one focused sheet. |
| `logistics` | 7 | 4 | 3 | 7 | 8 | 5.8 | Both supply choices fit at 390 px. The tall card covers the action at the table and the decision advances to the next question. | Carry the supply commitment into the next question’s header and frame the relevant ledger above the panel. |
| `distribution` | 7 | 4 | 3 | 7 | 8 | 5.8 | Both buttons fit. The page uses the same camera and sheet as `logistics`, so the player has to read closely to notice the change from supply to rights. | Focus a rights memorandum and acknowledge the chosen civilian protections before December. |
| `december` | 7 | 4 | 3 | 7 | 9 | 6.0 | The manual pacing and explicit dates make the historical checkpoint readable. The repeated hall angle and 1991 heading fail to mark the time jump in the scene. | Give the referendum and upcoming proposal their own date, heading and document close-up. |
| `settlement` | 6 | 4 | 3 | 5 | 8 | 5.2 | At 390 px the three English labels fit, while the last card reaches the viewport edge and pushes sources below the fold. Uzbek needs 62 px of scrolling. The documented route looks like another simulated policy. | Separate the documented route visually and make room for it in the portrait sheet. |
| `safety` | 6 | 4 | 3 | 7 | 7 | 5.4 | Both cards fit on the phone. The unchanging hall gives little context for the change in stakes, and the KO coordination label reads awkwardly. | Explain the stakes before the choice and use a direct label for agreeing to a coordination method. |
| `departure` | 6 | 4 | 3 | 7 | 8 | 5.6 | The square returns in the same composition as August. The paragraph points to a ledger, but the player must wait for the decision trail to see their commitments. | Use a closing square composition and put the most consequential commitment in this scene. |
| `ending` | 8 | 4 | 3 | 8 | 8 | 6.2 | All five EN mobile summaries and replay controls are readable. The simulated results reuse the square overview, and the documented result leaves a small hall floating behind the card. `fragmented` lists possible gaps without identifying the gaps the player created. | Keep replay prominent, pinpoint the decisive commitments, and give each result a distinct view. |

### Ending screenshots

- Protected separation
- Voluntary compact
- Contested authority
- Unfinished obligations
- Documented December

## Observed 3D objects

Repeated windows, lamps and figures share a row by model. The simulated endings retain the square and the documented ending retains the hall. The lists below name the beats where each object could be identified in the captures.

| Object | Score | Where | Problem | Fix plan |
| --- | ---: | --- | --- | --- |
| Civic hall, pilasters, steps and entrance | 5 | `arrival`, `square`, `mandate`, `pressure`, `departure`, simulated `ending` | A legible civic silhouette. The doors read as dark rectangles, and window slabs appear pasted onto the facade. | Recess the openings, add interior shadow and give steps and pillars material variation. |
| Two apartment blocks and glazing | 5 | `arrival`, `square`, `mandate`, `pressure`, `departure`, simulated `ending` | Familiar massing, dense repetition and unfinished side walls. | Add balcony and ground-floor variation, depth in the frames and staggered glazing reflections. |
| Paving slabs and surrounding terrain | 4 | `arrival`, `square`, `mandate`, `pressure`, `departure`, simulated `ending` | The tile grid provides scale. The hard horizon and exposed set edges make it look like a model on a plain. | Break up the edges and add low-contrast distant buildings and trees. |
| Road and lane markings | 4 | `square` | Clean stripe geometry on a flat road plane. | Add painted edge wear, curb details and slight surface variation. |
| Cream-and-teal delivery vehicle | 4 | `square` | The palette reads from above. The body is a plain slab and its front is hard to identify. | Model the windshield, wheel arches, lights and delivery markings. |
| Food kiosk | 4 | `arrival`, `square` | The teal volume and white roof read as a kiosk. The panel hides most of the close-up frontage. | Shift the close-up upward and add a counter, display shelves and an awning. |
| Noticeboard and paper notices | 5 | `arrival`, `square`, `mandate`, `pressure`, `departure`, simulated `ending` | An identifiable focal point with blank identical papers. | Vary the paper shapes and add date and layout cues. |
| Radio receiver and antenna | 5 | `arrival`, `square` | The small antenna and case give the prop a clear miniature silhouette. | Add a dial and speaker grille that read in the close-up. |
| Radio table | 4 | `arrival`, `square` | The simple top places the receiver. The empty surface reads as a kit piece. | Add paper slips, a cable and edge wear. |
| Civic-square gathering | 3 | `arrival`, `square`, `mandate`, `pressure`, `departure`, simulated `ending` | Identical faceless figures in static rows. | Vary silhouettes and add a few head turns and reactions. |
| Kiosk queue figures | 3 | `arrival`, `square` | Repeated square limbs and inactive poses. | Vary clothing and animate a small exchange at the counter. |
| Street lamps | 5 | `arrival`, `square` | Clear scale cues. The plain poles and boxes repeat without detail. | Add brackets, glass housings and modest wear. |
| Wood benches | 5 | `arrival`, `square` | Readable shape with minimal top and support geometry. | Add slats, edge bevels and metal supports. |
| Planters and greenery | 4 | `arrival`, `square` | Low square forms look like boxes capped with green slabs. | Add foliage silhouette and a visible concrete lip. |
| Floating evidence diamonds and rings | 5 | `square`, `winter` | Readable at overview scale. The default close-ups enlarge the diamonds until they compete with the evidence. | Clamp on-screen size and soften or hide the active diamond once the report opens. |
| Overcast sky and horizon | 4 | `arrival`, `square`, `mandate`, `pressure`, `departure`, simulated `ending` | The subdued palette fits the brief. The visible horizon is empty and abrupt. | Add distant silhouettes and a diffuse fog gradient. |
| Hall floor | 4 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | The checker-scale parquet reads as large squares rather than wood planks. Its edge drops into the surrounding plain. | Use a finer parquet pattern with trim and a grounded wall-to-floor transition. |
| Hall rear wall, windows and timber uprights | 4 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Repeated pale windows imply an office. The open edges and featureless glass break the interior illusion. | Add side returns, recess the frames and vary the pane reflections. |
| Hall radiators | 4 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Mounted cream rectangles connect the set to the heating discussion. No fins or pipes are visible. | Model fins and a feed pipe so the props read at a glance. |
| Meeting table | 5 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | The single long tabletop explains the group’s relationship. Most of it sits behind the brief. | Keep the near edge and place settings inside the uncovered frame. |
| Meeting chairs | 4 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Red backs distinguish the seats. Shapes are rudimentary and partially blocked. | Give the silhouettes period-appropriate frames and separate them from the coats. |
| Seated delegates | 3 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Heads and coats repeat, with little pose, face or gesture differentiation. | Add restrained hands, faces and document handling. |
| Loose papers | 4 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Pale rectangles mark each place. The featured reports look like the other copies. | Set the key supply and rights documents apart with distinctive layouts. |
| Teal folders | 4 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Clear color grouping with a uniform shape and placement. | Vary thickness and add a few handwritten tabs. |
| Table cups | 3 | `winter` | Small pale boxes on the table have weak silhouettes. | Give the cups an open rim, handles and a ceramic highlight. |
| Dark upright desk props | 3 | `winter` | Small posts beside the folders have unclear purpose. | Give each prop a legible silhouette and place it in context. |
| Memorandum board and pinned cards | 5 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Its color and size make it a clear landmark. The otherwise blank cards are indistinguishable. | Give it a readable header and a few annotated cards. |
| Telex machines | 4 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Box keyboards suggest office equipment. The keys and casing are simplified. | Frame one machine and add period keys, a paper roll and a cable. |
| Operator desks | 4 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Their narrow silhouettes place the devices but leave little evidence of work. | Add a tray, incoming dispatches and cable routing. |
| Standing clerks | 3 | `dialogue`, `winter`, `logistics`, `distribution`, `december`, `settlement`, `safety` | Small faceless figures read as furniture beside the equipment. | Give them a period silhouette and a clear working pose. |
| Filing cabinet | 4 | `dialogue`, `winter` | Recognizable drawer pulls on a gray box. The nearest one clips into the edge of the frame. | Add stamped drawers and reposition it away from the frame edge. |

**Episode average.** **5.8/10**, with equal weight across the 13 beats.

## Text and mobile checks

- All 13 beats and five epilogues rendered in Uzbek and Korean. In the copied mobile DOM, Uzbek report sheets needed 608–642 px in a 502 px container and the three-option `settlement` sheet needed 564 px. Korean reports needed 561–584 px in the same 502 px container. The review and meeting actions compete for room when a report opens.
- The observed Uzbek story copy used U+02BB for `oʻ` and `gʻ` and U+02BC for tutuq in forms such as `taʼminot`, `masʼuliyat` and `isteʼfo`. The in-word scan found zero straight apostrophes, backticks or curly quotes in their place. “Fuqarolik xizmatlari vaqtini oladi” in `pressure` obscures the result. “Fuqarolarga xizmat koʻrsatish kechikadi” makes the harm clear.
- In Korean, “책임 있는 조정을 합의한다” on `safety` needs a more idiomatic verb phrase such as “책임 있는 조정 방식에 합의한다”. The source and historical-record panels identify the two kinds of material clearly in all three languages.

## Top 10 fixes for this episode

1. **Make dispatch progress agree with the meeting action.** Both screens prompted me to read each dispatch and offered an enabled meeting button at 0/3. Enforce the intended requirement in the shared action, explain the disabled state, and preserve the three-report count on touch and keyboard. Change `src/experience/ui/UnionOverlay.tsx` and `src/experience/ui/unionActions.ts`.
2. **Show what a commitment changed when the player makes it.** The Social guarantees report refers to a service meter. Show that measure and the current commitments between decisions. In the debrief, tie the outcome to the commitments and give the player a direct way to revisit the relevant decision. Change `src/experience/ui/UnionOverlay.tsx`, `src/experience/ui/union.css`, and `src/experience/ui/unionActions.ts`.
3. **Keep all settlement options discoverable on a phone.** Shorten the three option cards and separate the historical-record action visually. Keep the third action visible or show that more options are below the fold. Change `src/experience/ui/UnionOverlay.tsx`, `src/experience/ui/union.css`, and `src/locales/en/experience/ussr-collapse.json`, `src/locales/uz/experience/ussr-collapse.json`, `src/locales/ko/experience/ussr-collapse.json`.
4. **Make evidence markers fit the portrait camera.** The left edge clipped the Republic delegations label at 390 px, and the bottom sheet competed with on-scene labels. Frame the square and hall for the uncovered viewport and clamp or reflow labels. Change `src/experience/director/UnionCamera.tsx`, `src/experience/world/WorldScene.tsx`, and `src/experience/ui/union.css`.
5. **Give the branch cinematics distinct shots and subjects.** Show delegates arriving for dialogue, an office receiving orders for pressure, and activity at the square for departure. Set the camera toward each subject instead of repeating overview compositions. Change `src/experience/scripts/ussrCollapse.ts`, `src/experience/director/UnionCamera.tsx`, and `src/experience/world/union1991.tsx`.
6. **Keep the report text and Close action within phone reach.** Open dispatches in a focused card, retain the read count, and reserve a stable position for Close when the card scrolls. Change `src/experience/ui/UnionOverlay.tsx` and `src/experience/ui/union.css`.
7. **Give the people readable faces and activity.** Differentiate silhouettes and show a few subtle queue, radio and meeting actions at camera distance. Change `src/experience/world/union1991.tsx`.
8. **Ground the square and the hall in 1991.** Add facade depth, restrained wear, reflected glass and period-specific props. Use the outside skyline and interior views to cover exposed set edges. Change `src/experience/world/union1991.tsx` and `src/experience/world/WorldScene.tsx`.
9. **Give each chapter transition an obvious date and location.** Replace the repeated 1991 header with the event and place the next choice depends on. Change `src/experience/ui/UnionOverlay.tsx`, `src/experience/scripts/ussrCollapse.ts`, and `src/locales/en/experience/ussr-collapse.json`, `src/locales/uz/experience/ussr-collapse.json`, `src/locales/ko/experience/ussr-collapse.json`.
10. **Tighten the Korean and Uzbek policy terms.** Clarify the Korean safety action and the Uzbek pressure consequence and sovereignty phrasing. Keep the same everyday term for a commitment in the choice and decision log. Change `src/locales/ko/experience/ussr-collapse.json` and `src/locales/uz/experience/ussr-collapse.json`.
