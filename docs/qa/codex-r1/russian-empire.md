# `russian-empire` — The Winter Between Two Oaths

Round r1 · December 2, 2026 KST · Desktop 1280×800 · Touch mobile 390×844

Deploy Preview 23 returned **HTTP 503 `usage_exceeded`** in Chromium and independent HTTP retries. Chromium displayed Netlify’s “Site not available” page, with request ID `01M8S3CQMGT48XTV0P238BAS2G`. [Requested preview](https://deploy-preview-23--multiversity.netlify.app/experience/russian-empire) · Block screenshot

## Coverage and console

- **Deploy Preview 23:** beats **0/7**, proposal options **0/6**, evidence points **0/4**, battles **0/0**, endings **0/3**. The only console error was the failed document request for HTTP 503. The app did not mount.
- **Local workspace build:** beats **7/7**, proposal options **6/6**, negotiation outcomes **3/3**, evidence points **4/4**, battles **0/0**, endings **3/3**. I clicked Start, advanced each opening narration paragraph, opened all four evidence cards, submitted the charter accord and reached its ending. The truce and suppression replays began at `?beat=negotiation`. The ending titles and discovery IDs were verified in all three runs.
- **Screenshot evidence:** I opened English desktop captures of all seven beats and all three ending variants. At touch width I reviewed all three negotiation rounds, the budget lock, all three outcome reviews and the three endings. The browser logged recurring WebGL driver warnings about `ReadPixels` stalls, early automation timeouts and a late local-preview HTTP 404. The remaining captures used the local dev server. Several evidence-card frames showed a blank canvas even though the dock and cards kept responding. The reruns used frame pacing and accelerated text reveal, so timing and smoothness scores are approximate. Screenshots · End-to-end event log

## Beat and branch inventory

Seven authored beats. From the title card, Start opens `intro`, followed by `square`. The evidence dock offers `monument`, `regiments`, `documents` and `room`. The room’s Begin negotiations button opens `negotiation`. That beat presents three two-option articles and a review before sending the accord. Each result goes to its matching cinematic and then the shared `ending` screen. There are **zero battles**.

| Outcome | Article I | Article II | Article III | Route |
| --- | --- | --- | --- | --- |
| A charter begins | `guarded-talks` (1) | `civic-delegates` (2) | `abolition-mandate` (2) | `charter` → `ending` / `charter` |
| A winter truce | `stand-down` (2) | `civic-delegates` (2) | `defer-rights` (0) | `truce` → `ending` / `truce` |
| The second oath prevails | `guarded-talks` (1) | `officers-only` (0) | `defer-rights` (0) | `suppression` → `ending` / `suppression` |

These three packages exercise all six proposals. The truce route also verifies that the 2-seal emancipation proposal is disabled with 1 seal left, and that Start these talks again restores the opening 5 seals and Article I. Sources: `src/experience/scripts/russianEmpire.ts`, `src/experience/russia/negotiation.ts`, `src/experience/russia/RussianEmpireOverlay.tsx`.


## Text and mobile checks

- I checked the text of all seven beats in EN, UZ and KO. All three ending variants rendered in English and Uzbek. In Korean I verified the charter and truce on the ending screen and suppression in its cinematic, and checked the Korean suppression ending copy in its locale file. The localized text does not update the browser’s document language. Both Uzbek and Korean still report `<html lang="en">`. Sync the document language from `src/i18n.ts`.
- The Uzbek browser text used U+02BB in `qoʻzgʻolon` and U+02BC in `taʼsirlanadiganlar`. No in-word ASCII apostrophe, backtick or curly-quote substitution appeared in the captured Uzbek text. “Taxt oraligʻidagi inqiroz” is less natural than a short explanation of the gap in succession. Korean calls the meter “대표성” and describes the corresponding benefits as a wider basis for authority. The shared term should show how broader representation affects the agreement.
- The mobile proposal cards stack cleanly and communicate price, benefit and disabled state. The same panel takes up most of the lower screen. The ending moves world discovery and rewind below the main ending copy, particularly on the longer suppression result.

## Scene scores

Scores apply to the local build. Each Avg is the unweighted mean of the five categories.

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `intro` | 6 | 5 | 4 | 6 | 8 | 5.8 | The date and fictional role are clear once read. The opening is a distant overview with a small statue and identical, still formations. The next action only becomes legible after the paragraph types. | Open on a courier and both formations. Show the next action from the start and let the player reveal the paragraph first. |
| `square` | 7 | 3 | 3 | 7 | 8 | 5.6 | The four dock buttons are readable and the entry is distinct. The 3D view goes blank behind each opened evidence card in the captured run. The sparse overview gives little visual support for the succession papers. | Bound orbit interpolation during long frames, preserve the stage across cards and give each landmark a close framing with a return to overview. |
| `negotiation` | 7 | 4 | 3 | 8 | 8 | 6.0 | Costs, meter gains and the review are clear at 390 px. Spending two seals in Article I can close off a later option before the player sees that trade-off. The opaque sheet hides the room and the delegates are absent. | Preview downstream costs, add a one-article edit and keep the table framed above the sheet. |
| `charter` | 7 | 5 | 3 | 7 | 8 | 6.0 | A closer, warmer shot finally reveals chairs, papers and candles. The successful accord is represented by an empty table and a slow camera move. | Stage a signature and a reaction from both sides. Use the paper as the focus rather than a generic room shot. |
| `truce` | 6 | 5 | 3 | 7 | 8 | 5.8 | The façade lighting changes to dusk, while both formations stand in the same positions. The prose says they separate. | Pull the camera along the retreat corridor and animate the formations withdrawing in opposite directions. |
| `suppression` | 6 | 5 | 3 | 7 | 8 | 5.8 | The view is almost interchangeable with the truce. The history anchor is carried by a small narration label. | Frame the deserted square and emphasize the change of time and outcome with a short title. |
| `ending` | 7 | 3 | 4 | 7 | 8 | 5.8 | The ending titles and replay options read clearly. The blurred 3D background does little for each outcome, the epilogue repeats the preceding beat and the divergence meter collapses the three proposals into one result. The replay history sits below the initial mobile fold. | Give each outcome a distinct closing image, keep replay in view and explain which articles led to that result. |

## Visible 3D objects

Repeated copies of the same model share a row. The four evidence screens showed the DOM over a blank canvas. Their models were visible in the `square` overview.

| Object | Score | Where | Problem | Fix plan |
| --- | ---: | --- | --- | --- |
| Senate Square civic wings and window bays | 5 | `intro`, `square`, `truce`, `suppression` | The long flanking walls read as yellow boxes with copied windows. | Add cornices, entrance bays and window depth. Vary snow accumulation along roofs. |
| Far-bank townhouses | 5 | `intro`, `square`, `truce`, `suppression` | The repeated façade grid gives scale but looks like a single strip. | Vary rooflines and façades. Use colder depth and individual silhouettes. |
| Admiralty-style tower and spire | 5 | `intro`, `square`, `truce`, `suppression` | Recognizable as a landmark, often clipped and built from broad stacked blocks. | Refine its transition to the gold spire and include the full silhouette in the establishing shot. |
| Bronze Horseman statue and granite base | 5 | `intro`, `square`, `truce`, `suppression` | The horse and rider are visible but tiny and the base resembles a rounded boulder. | Give the horse a stronger rearing silhouette and shape the granite ledge. |
| Rebel regiment figures | 4 | `intro`, `square`, `truce`, `suppression` | Identical green toy-like bodies stand in a rigid grid. | Vary stance, coats and flag roles. Use a low-angle shot for identification. |
| Loyalist regiment figures | 4 | `intro`, `square`, `truce`, `suppression` | The dark formation differs mostly in colour. | Vary uniform detailing and silhouette and animate its formation separately. |
| Neva ice | 4 | `intro`, `square`, `truce`, `suppression` | Smooth flat blue surface can read as open water. | Add ice fractures, snow bands and a translucent edge. |
| Snow-covered square and exposed paving strips | 4 | `intro`, `square`, `truce`, `suppression` | Uniform white ground makes the three parallel strips look drawn on. | Add wear, footprints, uneven snow and edges between paved areas. |
| Embankment bollards and rails | 5 | `intro`, `square`, `truce`, `suppression` | Clear river boundary with conspicuously repeated modules. | Add coping variation, contact depth and thinner iron detailing. |
| Street lanterns | 5 | `intro`, `square`, `truce`, `suppression` | Readable small landmarks, with weak practical light at dusk. | Give dusk lanterns a warm falloff and clearer cap silhouettes. |
| Courier shelter | 4 | `intro`, `square`, `truce`, `suppression` | Bare hut gives little sign of the route into mediation. | Put the courier and a warm door light beside the shelter. |
| Succession papers and outdoor stand | 4 | `intro`, `square`, `truce`, `suppression` | A blank light rectangle on a wooden block. | Render seals, folded papers and a readable insert shot. |
| Period carriage | 4 | `intro`, `square`, `truce`, `suppression` | A cropped roof and body give a weak carriage silhouette. | Frame the wheels and body and add shafts, hubs and trim. |
| Winter sky, distant fog and snow particles | 5 | `intro`, `square`, `truce`, `suppression` | Cool and dusk palettes separate time of day, but the horizon and snowfall are subdued. | Add layered haze and visible flakes at different depths in the nearer shots. |
| Mediation-room walls, trim and sash windows | 5 | `negotiation`, `charter` | Large windows are legible. The visible upper edges make the room look like a stage cutaway. | Frame lower and add plaster variation, wall depth and directional window light. |
| Timber floor and red rug | 5 | `negotiation`, `charter` | Floor trim and rug give scale, but both are uniform flat colours. | Add plank seams, worn floor edges and a subtle carpet pattern. |
| Mediation table | 5 | `negotiation` review, `charter` | Readable in the closer shot, mostly hidden during play. | Keep part of the tabletop visible and move its material detail toward the papers. |
| Chairs | 5 | `negotiation` review, `charter` | Muted green backs fit the room, but identical empty seats give no sense of the sides. | Seat or stage representatives and vary wear and orientation. |
| Table documents | 4 | `negotiation` review, `charter` | Pale sheets lack visual detail or a clear signed charter. | Add ink, seals, folded edges and a hand interaction. |
| Candlesticks and candles | 5 | `negotiation` review, `charter` | Suitable period silhouettes without a convincing lighting response. | Animate restrained flame and cast warm highlights on paper and wood. |
| Book cabinets and books | 4 | `negotiation`, `charter` | Simple boxes and repeated book spines at the window corners. | Add shelf depth, spine variation and smaller period items. |

## Top 10 fixes for this episode

1. **Keep the square visible when a card opens.** Clamp camera interpolation on stalled frames and recover the last finite position and target. Verify all four cards and the return to overview. Change `src/experience/director/CameraDirector.tsx` and `src/experience/russia/RussianEmpireOverlay.tsx`.
2. **Show the budget trade-off before spending.** Put future article costs beside the five-seal meter and explain how the two-seal opening affects the charter route. Change `src/experience/russia/RussianEmpireOverlay.tsx`, `src/experience/russia/negotiation.ts` and `src/experience/russia/text.ts`.
3. **Add an explicit Continue control to every narration paragraph.** Keep its position stable while the text types, reveal the whole line on demand and give touch and keyboard users control over advancing. Change `src/experience/ui/Overlay.tsx` and the three `src/locales/{en,uz,ko}/components/experience.json` files.
4. **Give truce and suppression different shots.** At dusk, show the formations separating for truce and the square gradually emptying after suppression. Use distance and body language to distinguish the scenes. Change `src/experience/scripts/russianEmpire.ts` and `src/experience/world/russia.tsx`.
5. **Frame the accord at table height.** The overview shows the top of the wall and mostly obscures the table under the choice panel. Light the paper, chairs and opposing seats, and give the charter signature its own close-up. Change `src/experience/scripts/russianEmpire.ts`, `src/experience/world/russia.tsx` and `src/experience/russia/russia.css`.
6. **Make the review reversible one article at a time.** Add a link on each chosen article to revise that proposal, recompute later affordability and keep the rest of the accord where possible. Change `src/experience/russia/RussianEmpireOverlay.tsx`, `src/experience/russia/negotiation.ts` and `src/experience/russia/russia.css`.
7. **Play the epilogue once and show the player’s article choices.** The cinematic and ending use the same paragraph, while the shared divergence meter reduces all three articles to the final outcome. Show the three decisions and a short consequence summary on the ending. Change `src/experience/scripts/russianEmpire.ts`, `src/experience/ui/Overlay.tsx` and `src/experience/ui/GameLayer.tsx`.
8. **Give the square the scale and materials of a winter city.** Add distinct civic façades, worn paths through the snow, frozen-river detail and a closer silhouette of the Bronze Horseman. Change `src/experience/world/russia.tsx` and `src/experience/world/WorldScene.tsx`.
9. **Animate the human stakes.** Give groups varied poses and restrained idle motion. Include a courier passing between the lines and representatives reacting as proposals change. Change `src/experience/world/russia.tsx` and `src/experience/scripts/russianEmpire.ts`.
10. **Align the opening and negotiation terminology across languages.** Introduce the fictional courier on the title card. Use a consistent distinction between representation and reform mandate, and replace awkward Uzbek compounds such as “taxt oraligʻidagi inqiroz” with a natural explanation of the succession gap. Change the three `src/locales/{en,uz,ko}/pages/chapters-list.json` files, the three `src/locales/{en,uz,ko}/experience/russian-empire.json` files and `src/experience/russia/text.ts`. Sync the page language in `src/i18n.ts` and `index.html`.

## Episode average

**5.8/10 on the local build.** Seven beats carry equal weight. No Deploy Preview 23 scene score is available.
