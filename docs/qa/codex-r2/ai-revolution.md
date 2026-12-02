# ai-revolution · The Release Room

Round 2 · Local production build at `http://127.0.0.1:4310/experience/ai-revolution` · Remote Chromium at 1280 × 800 and emulated touch at 390 × 844.

The episode now communicates the difference between a staffed pilot, an offline drill and public exposure through the set as well as the writing. The lab and pilot close-ups work because a person, a readable monitor and a concrete problem share the frame. The response desk still reads like a web form over a cutaway, particularly during recovery, when the brightest button takes the player past the work the scene just asked them to do.

## Coverage

| Browser profile | Complete routes | Beats | Choices | Stations | Battles | Endings | PNGs | Evidence |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| EN desktop | 13 | 12/12 | 11/11 across 4/4 decisions | 9/9 | 0/0 | 5/5 | 91 | Browser log |
| EN touch | 8 | 12/12 | 11/11 across 4/4 decisions | 9/9 | 0/0 | 5/5 | 56 | Browser log |
| UZ touch | 8 | 12/12 | 11/11 across 4/4 decisions | 9/9 | 0/0 | 5/5 | 55 | Browser log |
| KO touch | 8 | 12/12 | 11/11 across 4/4 decisions | 9/9 | 0/0 | 5/5 | 55 | Browser log |

The episode contains no battles or combat win/loss states. The 257 PNGs include each beat, selected choices, live and simulated recovery, and every ending. Each language also covers the hold-specific evidence, response and review wording. I opened the scene captures and compared early and late frames, choice previews and recovery transitions. I checked offscreen text through the rendered panel. Start screen · [Episode script](../../../src/experience/scripts/aiRevolution.ts)

**Console and renderer.** Zero app console errors, uncaught page errors, failed requests or browser crashes. Chromium reported 16 `GPU stall due to ReadPixels` warnings across initial English loads and retries. I allowed about 6–8 seconds for the initial scene, used shorter waits during play and captured later frames for the cinematics. Every scored screen had an active canvas. Two initial automation assertions misread the partial offline copy override. Correcting the assertions and replaying the routes verified the app behavior.

**Localization and layout.** All three locale files have the same 239 string keys. The rendered EN, UZ and KO panels showed no localization-key fallbacks or horizontal overflow. Shared identifiers include `MERIDIAN`, language codes and the NIST reference name. Rendered UZ used U+02BB in `oʻ` and `gʻ`, and U+02BC in words such as `taʼminlash`. The captured UZ panels contained no ASCII apostrophe or backtick substitutions. Both the document and episode reported the selected language. Long findings and receipts still extend below the vertically scrollable panel fold.

`?beat=response` returned HTTP 200 and opened the start screen at `arrival`. I used the in-game controls for scene coverage. The initial run entered from a fresh start, recorded every evidence and incident finding, funded tests, committed a pilot, ran all three recovery controls in order and reached the verified ending. Other routes began via the visible Replay button. Each choice was selected, its preview inspected and then confirmed. The local build displayed no Netlify collaboration drawer. The AI-specific entry in `src/pages/Experience3D.tsx` would need a branch-aware jump for shared scene URLs.

| Branch point | Options and observed destination |
| --- | --- |
| `evaluation` | `people`, `systems`, `coverage` → `release` |
| `release` | `pilot` → `pilot-signal`, `hold` → `drill-signal`, `wide` → `wide-signal`. All three lead through `incident` to `response`. |
| `response` | `rollback` → `recovery-check` → `accountability`. `isolate` and `continue` → `accountability`. |
| `accountability` | `public` and `internal` → `end`. The result depends on scope, response, review and executed recovery. |

| Ending | Verified route from the start | Desktop EN | Mobile EN · UZ · KO |
| --- | --- | --- | --- |
| `staged` | `people` → `pilot` → `rollback` → 3/3 controls → `public` | Capture | EN · UZ · KO |
| `hold` | `systems` → `hold` → `rollback` → 3/3 synthetic controls → `public` | Capture | EN · UZ · KO |
| `exposure` | `coverage` → `wide` → `continue` → `public` | Capture | EN · UZ · KO |
| `closed` | `systems` → `pilot` → `isolate` → `internal` | Capture | EN · UZ · KO |
| `repair` | `coverage` → `wide` → `isolate` → `public` | Capture | EN · UZ · KO |

- **Recovery bypass check.** A rehearsed pilot taken through 0/3, 1/3 and 2/3 controls earned `repair` each time. The receipts match the actual executions. The debrief distinguishes a still-open route, frozen intake and staffed routing that still needs verification. A pilot that executed 3/3 without a funded rehearsal also earned `repair`, with the verified route acknowledged and a drill requested before expansion. 0/3 · 1/3 · 2/3 · 3/3 without rehearsal
- **Offline and priority checks.** Holding release and choosing to continue the faulty test route earned `hold`, with the ongoing fault explicitly scoped to the drill. Leaving the drill checklist after one control earned `hold` with an unfinished-work message. Keeping the drill findings internal earned `closed`. On a wide release, continuing to patch and choosing internal review earned `exposure`, with the launch team’s control of review visible in the expanded trail. Ongoing drill · Unfinished drill · Exposure and internal review
- **Touch scroll and language switch.** With the EN pilot selected, the last test row ended 54 px below the body’s visible edge. A real touch swipe exposed all three findings and kept Confirm visible. Changing from EN to UZ to KO and back to EN kept the selected pilot and refreshed the panel text. After swipe · Interaction record

## Scene scores

Desktop EN and touch EN/UZ/KO informed the scores. Early, late and post-action frames informed the motion scores. Start and station detail screens inform the corresponding beats. Each dimension has equal weight. Each ending contributes one fifth of the `end` beat.

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `arrival` | 8 | 7 | 6 | 8 | 8 | 7.4 | The opening makes the role clear and lands on Mina and a readable lab report. Her repeated arm swing has limited connection to the briefing. Korean spells Meridian “메리디안” in the credit and “메리디언” in the caption. | Time a point at the report, hold the result in the phone composition and use one Korean spelling. |
| `evidence` | 8 | 7 | 6 | 8 | 7 | 7.2 | The three markers and list controls are reachable. The worker and public cards explain different problems but show nearly identical paperwork. Uzbek “inson xizmatini” and Korean “인간 상담 대안” sound literal. | Give each station one distinct piece of evidence and use local phrasing for access to a person. |
| `evaluation` | 8 | 7 | 5 | 7 | 8 | 7.0 | The options and changing wall board explain which tests are funded. On mobile the selected description pushes the last status row behind the footer. Camera movement is a small lateral shift. | Put omitted coverage immediately under the options and show funded items on one compact row. |
| `release` | 8 | 7 | 5 | 6 | 8 | 6.8 | The panel shows all three scope labels and a visible Confirm. Selecting the pilot pushes two test findings below the EN phone fold and leaves only the top of the first row in UZ. A real touch swipe exposes all three findings in EN. Header elements cover some wall status text. Uzbek pilot and broad-release labels sound like technical calques. | Put the unanswered test next to the chosen permission boundary, shorten the translated scope labels and keep the active board out of the header area. |
| `pilot-signal` | 8 | 7 | 6 | 8 | 9 | 7.6 | The trace and amber lighting support the read-only story. Jon stands beside the screen without receiving or acknowledging anything in the shot. | Show one incoming volunteer report and time Jon’s reaction to it. |
| `drill-signal` | 8 | 7 | 6 | 7 | 8 | 7.2 | The isolated blue console, labels and close glide distinguish the drill. The caption credits Jon while the shot features Mina. The opening rail partly crosses the wall display. | Frame the speaker or identify him as voice-over. Place the test-status display below the fixture. |
| `wide-signal` | 8 | 7 | 7 | 7 | 8 | 7.4 | The red dual displays show queue growth beside record checks. The operator is mostly seen from behind and the same caption style as the pilot softens the jump in stakes. | Let one visible request fail, then rack focus from queue growth to the unverified records. |
| `incident` | 8 | 6 | 6 | 8 | 7 | 7.0 | All three consoles are accessible and their close-ups are useful. The central fixture crosses the route readout. Uzbek “sunʼiy qoʻlda navbat” and Korean “가상의 수동 대기열” obscure who handles a simulated request. | Give the route display a clean view and phrase the drill route as a simulated queue handled by staff. |
| `response` | 7 | 6 | 6 | 8 | 8 | 7.0 | The selected lane changes, yet the text and state are mostly visible only after selection. The rollback preview stops traffic, then entering the checklist shows the route open until Freeze is executed. | Label the simulation as a preview and make the first required action explicit when confirming rollback. |
| `recovery-check` | 6 | 7 | 7 | 7 | 8 | 7.0 | The three controls lock correctly, with distinct confirmations, stopped traffic and rerouting. At 0/3 the large primary button continues with work unfinished. Run control is generic, and the support monitor truncates the earlier-output warning. | Give the next ready action the primary position, keep an explicit secondary skip and wrap the monitor warning. |
| `accountability` | 8 | 7 | 5 | 8 | 8 | 7.2 | The seating change makes public access concrete. Participants appear in their chairs all at once, and the right board is partly hidden by the UI. | Frame the table and label the preview briefly as public or internal, with one short settling gesture. |
| `end / staged` | 8 | 7 | 5 | 7 | 9 | 7.2 | The three executed steps and staffed appeals are clear after scrolling. The last UZ receipt row starts behind the footer. The occupied table is almost the same composition as the previous choice. | Show one corrected request reaching staffed support before the public review settles. |
| `end / hold` | 8 | 7 | 5 | 8 | 8 | 7.2 | The blue test set and synthetic receipt preserve offline scope. The frozen or ongoing drill and the real manual queue are explained primarily in prose. | Add separate badges for test status and existing service workload to the ending and the monitor. |
| `end / exposure` | 8 | 7 | 6 | 8 | 8 | 7.4 | The unresolved red queue is clear. If the player kept the review internal, that separate consequence is buried in the decision trail. | Surface ongoing exposure and the selected appeal arrangement together in the debrief. |
| `end / closed` | 8 | 7 | 5 | 8 | 8 | 7.2 | The empty public seat makes the outcome readable. Both review boards repeat the same message. The offline route’s public hold appears only in the trail. | Give the second board the current release status and land on the empty chair. |
| `end / repair` | 7 | 7 | 5 | 7 | 8 | 6.8 | The debrief says “You isolated the failing route” while the wall board still reads “Public release / Record writes enabled.” Long variants stack prose and receipts inside a narrow panel. | Label the earlier release scope as historical and display the current service and write permissions. Put unresolved work beside the compact receipt. |

## Visible 3D objects

Repeated meshes and model assemblies are grouped. A wall display and its content are one object. Fixed interface elements and floating station buttons are part of the UI. Beat groups used below describe where each set appears. Individual views crop some of the set.

- **Campus** · Start, `arrival`, `evidence`.
- **Control** · `evaluation`, `release`, `accountability`, and `end` variants `staged`, `closed`, `repair`.
- **Data center** · `pilot-signal`, `drill-signal`, `wide-signal`, `incident`, `response`, `recovery-check`, and `end` variants `hold` and `exposure`.

| Object | Score | Where | Problem | Fix plan |
| --- | ---: | --- | --- | --- |
| Sky, room surround and atmospheric distance | 5 | All beats | Pale flat campus sky and solid navy around cutaway interiors give the sets hard edges. | Add a grounded horizon and a low-contrast interior surround suited to each room. |
| Distant city buildings | 4 | Start, `evidence` overview | Bare extrusions look suspended past the green site edge. | Extend the ground plane to the skyline and group silhouettes by height, depth and roof profile. |
| Campus lawn and platform edge | 5 | Start, `evidence` overview | A thin tabletop-like plinth exposes where the environment ends. | Continue the site grade into a pavement and planted boundary. |
| Courtyard pavers | 6 | Campus | Readable seams and solid shadows, with little change in material under a close camera. | Break up the tiled grid near doorways and introduce subtle aggregate and wear. |
| Raised lab and worker station pads | 6 | Campus | Trim separates the stations. The long front edges look like unlabelled display platforms. | Turn the trim into an accessible station boundary with shallow ramps and role markings. |
| Pavilion roof, fascia, posts and collars | 7 | Campus | The silhouette is clear and posts have contact detail. Deep framing makes parts of the roof read as one slab. | Add slim soffit framing and accent joints in the close-up. |
| Roof solar arrays | 6 | Start, `evidence` overview | The repeated blue rectangles read as panels at a distance. Cell pattern and mount are absent at closer angles. | Add cell divisions and a low rack profile. |
| Slatted wall and dark backing | 7 | Campus | Warm rhythm frames every station, but stays identical across a long uninterrupted span. | Set back an entry bay and vary the depth around the public area. |
| Lab glazing and mullions | 6 | Campus | The glass partition is legible by framing, but its uniform fill feels opaque. | Add subtle reflection and obscured lab silhouettes behind the glass. |
| Potted trees | 7 | Start, `evidence`, Control | Clustered crowns and grounded planters fit the style. Branching and pot profiles repeat. | Give a few hero trees separate silhouettes and add a visible soil rim. |
| Low potted shrub | 6 | Control | Faceted crown and terracotta pot make a good accent. Relative scale reads closer to a decorative lump in wide shots. | Add an asymmetric branch shape and set it away from the mobile card edge. |
| Slatted benches | 6 | Start, `evidence` overview | Supports and timber are readable. Cut-off benches at opposite edges act as set dressing. | Frame one bench with the public area and bevel the seat edges. |
| Water basin, rim and ripples | 6 | Campus | Defined rim and moving dashes separate it from the paving. Water reads as a flat teal insert. | Layer soft reflection and irregular surface ripples on the shallow water. |
| Timber lab worktable | 6 | Campus | Monitor and keycaps give it a purpose. Chunky legs and perfectly sharp edges dominate at close range. | Add a softened laminate profile, cable route and lab equipment tray. |
| Timber evidence and forum tables | 6 | Start, `arrival` edges, `evidence` | Two community stations use the same silhouette and paperwork. | Set up the worker station for capacity records and the public one for signed reports or appeal forms. |
| Steel operations workstations | 6 | Control, Data center | Wide skirts and trim make a grounded silhouette. Desks look interchangeable across roles. | Add distinct trace, recovery and support modules with one task prop each. |
| Review conference table | 6 | `accountability`, `end` (`staged`, `closed`, `repair`) | Occupancy changes give it a story. The long slab hides hands and makes seated characters look too short. | Open the camera angle, adjust seat height and stage a handoff of the report. |
| Swivel task chairs and bases | 6 | Campus, Control, Data center | The cross base and back are readable; flat cushions and generic scale persist at every desk. | Give seated characters a tuned chair height and bevel the back and cushion. |
| Printed forms | 6 | Start, `evidence`, `accountability`, `end` (`staged`, `closed`, `repair`) | Headers and rules read as documents; both sheets look like copies of the same form. | Give the labor and resident evidence visually distinct diagrams, then reuse them in the public review. |
| Lab desktop monitor and stand | 8 | Campus | The 24/40 result is unusually legible in the opening and lab close-up. Its content gives little context for the other comparison figure. | Add 920/1,000 and label both denominators explicitly. |
| Operations desktop monitors and stands | 7 | Control, Data center | Scope, incidents and routing now have meaningful states. Small screens hide detailed status and can truncate the remaining-work clause. | Use short primary labels and a wrapped second line in the display texture. |
| Keyboards and mice | 6 | Campus, Control, Data center | Individual keycaps are a welcome scale cue. Repeated block mice and distant idle hands weaken interaction. | Put a hand on the hardware during one short task and refine the mouse profile. |
| Mina, evaluation lead | 6 | Campus, Control depending on view; `drill-signal` and offline Data center variants | Ponytail, green clothes and a simple face read in the lab. She uses the shared idle gesture and fronts a shot credited to Jon. | Direct a lab-specific gesture, build a stronger seated pose and align drill framing with the speaker. |
| Jon, incident lead | 6 | `evaluation`, `release`, `pilot-signal`, Data center overviews and trace close-ups, internal `accountability`, `end` / `closed` | Blue coat and hairline distinguish him. Dot features and repeated arm motion limit expression. | Give him a distinct briefing pose and an animated acknowledgement at the event trace. |
| Worker council representative and support operator | 5 | `evidence`, Data center support views, public `accountability`, `end` (`staged`, `repair`) | Amber clothing identifies the model. The same face and outfit represent different roles, often shown from behind. | Separate council and operator silhouettes and stage each facing their own interaction. |
| Community resident | 6 | Start, `evidence`, public `accountability`, `end` (`staged`, `repair`) | The mauve coat carries continuity. Stance and eyes look nearly identical to the worker model. | Add a distinct hairstyle and let the resident present a report at both appearances. |
| Control-room floor and cutaway walls with acoustic slats | 6 | Control | Quiet seams and wall trim frame the boards. Wide views leave too much slab and empty backdrop. | Add a return wall and stage the camera nearer the space used by the people. |
| Control-room wall displays and bezels | 7 | Control | Funded tests and review seats respond immediately. The secondary screen often falls behind UI or off the phone edge. | Prioritize one board at a time in mobile framing and move the secondary readout into the panel. |
| Control-room wall light and housing | 6 | Control | The warm stripe and pool give the room depth. The long uniform bar pulls attention above the active display. | Lower intensity and break it at believable fixture junctions. |
| Control-room illuminated floor guide | 5 | Control | Clear silhouette but no obvious destination or link to the review. | End the line at a named station or doorway. |
| Access doors, handles and indicators | 6 | Control, Data center | Now recognizable as doors, but peripheral and largely interchangeable. | Add room IDs and use access status to reinforce the isolated drill boundary. |
| Data-center tiled floor, wall cladding and rails | 6 | Data center | Readable grid and wall depth. Cutaway edges and broad empty top area weaken the sense of a room. | Use a dark side return and ceiling edge outside the main sight line. |
| Rack cabinets, blades, grilles and status LEDs | 7 | Data center | Strong equipment silhouette and branch-specific LEDs. Identical banks still read as repeated furniture. | Add visible rack numbers and a couple of different blade grades. |
| Suspended strip fixtures and support rods | 5 | Data center | Anchored fixtures improve scale, but the central strip visually cuts through the route board and console. | Split the central run to keep the wall display and route console clear. |
| Wall-mounted route status display | 6 | Data center | Useful readout and state accent. The central fixture makes the most important words hard to read from the overview. | Move it into a clean line of sight and commit to fewer, larger status words. |
| Main aisle, dashes and wide-route edge lights | 7 | Data center | Visibly distinguishes branch width and scope. From the overview, permanent dashes compete with animated traffic. | Give active lanes explicit arrows or labels and mute the floor dashes. |
| Moving request indicators | 7 | Data center while traffic runs | Different speeds and rerouting are visible, especially at recovery. Indicators resemble static dashes in a quick glance. | Increase shape contrast and make a test packet visibly pause at its destination. |
| Offline platform and side lights | 7 | `drill-signal`, offline `incident`, `response`, `recovery-check`, `end` / `hold` | Blue lighting and the raised pad identify the drill. One uninterrupted aisle weakens the sense of physical separation. | Add a boundary gate or a clearly marked break between live and test routes. |
| Staffed recovery route branch | 7 | `recovery-check` at 2/3 and 3/3, `end` / `hold` after restore | Turning traffic toward the staffed monitor is legible. A bright line alone does little to explain what remains unverified. | Mark the destination and instrument one verification packet with an explicit pass state. |

## Character likeness

| Character | Beats | Likeness | Problems | Fix plan |
| --- | --- | --- | --- | --- |
| No named historical character appears in the playable episode | All 12 beats and five outcomes reviewed | N/A | Mina and Jon are fictional Meridian staff. The worker and resident are fictional roles. The episode never presents a modeled counterpart to the six chapter portraits. | Keep the historical portrait comparison scoped to playable characters. |

I opened all six references for Ada Lovelace, Alan Turing, Demis Hassabis, Elon Musk, Geoffrey Hinton and Sam Altman. The episode close-ups show Mina and Jon. Portrait references · Mina at the lab · Jon at the trace desk

## Round 1 comparison

Round 1 combined Deploy Preview 23 desktop play with a local mobile and locale cross-check. Round 2 uses the local production build throughout. [Round 1 report](../codex-r1/ai-revolution.md)

- **Recovery and debrief improved.** Round 1 let a pilot skip all the controls and still earn `staged`. This build distinguishes pending, executed and verified work. The displays and aisle reflect the work in progress, and the ending has a step-by-step receipt. Round 1 bypass · Round 2 completed checklist
- **Layout, framing and localization improved.** Confirm and Replay stay in the footer. The three evidence and incident markers fit the desktop overview. The staffed pilot wording now names staff in UZ and KO, the root document reports the chosen language, and the Korean ending heading wraps at word boundaries. The controlled amber pilot, isolated blue drill and overloaded red public route are visually distinguishable. Round 1 Korean release · Round 2 Korean release · Round 2 Korean verified ending
- **Progress and teaching regressed.** Round 1 showed step 04/05 and an explicit 0/3 count at recovery. Round 2 shows stage names and row statuses, so players have less sense of how far through the episode they are. The response prompt also lost the up-front explanation that rolling back the model cannot undo work already performed outside it. The selected descriptions explain each option, but this missing constraint matters before the choice. Round 1 response · Round 2 response
- **The new fixtures obscure new information.** The central data-center rail crosses the wall board and desktop console in the overview. Round 1's walls lacked a useful readout to obscure. Round 2 incident

## Top 10 fixes for this episode

1. **Lead with the next recovery action.** Pin the ready control in the primary footer, keep an explicitly secondary finish-later action, restore the 0–3 counter and name each execution button. Update `src/experience/ai/AiExperience.tsx`, `src/experience/ai/ai.css`, `src/locales/en/experience/ai-revolution.json`, `src/locales/uz/experience/ai-revolution.json` and `src/locales/ko/experience/ai-revolution.json`.
2. **Show current permissions in the debrief.** On the wide-isolate path, the wall should show that writes are disabled while the earlier broad scope remains in the run record. Label the historical release separately. Update `src/experience/ai/AiWorld.tsx`, `src/experience/ai/AiDisplay.tsx`, `src/locales/en/experience/ai-revolution.json`, `src/locales/uz/experience/ai-revolution.json` and `src/locales/ko/experience/ai-revolution.json`.
3. **Keep the missing test in view when confirming a release.** Summarize the open risk under the selected scope, keep all three status rows reachable and add a clear visual cue when the panel can scroll. Update `src/experience/ai/AiExperience.tsx` and `src/experience/ai/ai.css`.
4. **Separate response previews from executed state.** Label the preview, keep the work already done outside the model visible in the decision prompt and signal that Freeze happens in the next screen. Update `src/experience/ai/AiWorld.tsx`, `src/experience/ai/AiExperience.tsx`, `src/experience/scripts/aiRevolution.ts`, `src/locales/en/experience/ai-revolution.json`, `src/locales/uz/experience/ai-revolution.json` and `src/locales/ko/experience/ai-revolution.json`.
5. **Keep both dimensions of the ending visible.** In the exposure debrief, surface who can appeal alongside the still-open route. In the closed drill debrief, surface that the public hold remains active. Give the repair debrief one leading next action, followed by the compact receipt. Update `src/experience/ai/AiExperience.tsx`, `src/experience/ai/ai.css`, `src/locales/en/experience/ai-revolution.json`, `src/locales/uz/experience/ai-revolution.json` and `src/locales/ko/experience/ai-revolution.json`.
6. **Give the active console a clear sight line.** Break the central suspended rail around the route board, put the important display below the mobile stage and trail controls, and wrap status text so the earlier-output warning survives. Update `src/experience/ai/AiWorld.tsx`, `src/experience/ai/AiCamera.tsx` and `src/experience/ai/AiDisplay.tsx`.
7. **Direct the actions around the named speaker.** Preserve the campus close-up. Give Mina a timed point, Jon a pilot-report acknowledgement and the wide-release operator a two-screen reaction. Reframe the drill around Jon or identify his narration as off-camera. Update `src/experience/ai/AiWorld.tsx`, `src/experience/ai/AiCamera.tsx` and `src/experience/scripts/aiRevolution.ts`.
8. **Make the evidence desks visually distinct.** Show the lab denominators together, put the 30 versus 90 workload comparison at the worker station, and give the resident a recognizable correction form. Bring the forms visibly into the public review. Update `src/experience/ai/AiWorld.tsx`, `src/experience/ai/AiDisplay.tsx`, `src/locales/en/experience/ai-revolution.json`, `src/locales/uz/experience/ai-revolution.json` and `src/locales/ko/experience/ai-revolution.json`.
9. **Restore location within the episode.** Show current stage and total in a compact label. Place the mobile trail away from status-board text and retain the fixed Confirm and Replay footer. Update `src/experience/ai/AiExperience.tsx` and `src/experience/ai/ai.css`.
10. **Tighten locale wording in the places that drive decisions.** Use natural terms for a staffed pilot, person-to-person support, synthetic practice requests and independent review. Use one Korean spelling for Meridian. Keep the distinction between rehearsed and verified throughout. Update `src/locales/uz/experience/ai-revolution.json` and `src/locales/ko/experience/ai-revolution.json`.

## Episode average

**7.16 / 10**, against **5.92 / 10** in Round 1. Eleven non-ending beats plus one five-variant ending beat, with equal weight per beat.
