# `korea-destiny` — The 38th Parallel

Round r1 · December 2, 2026 KST · Desktop 1280×800 · Touch mobile 390×844

Deploy Preview 23 returned **HTTP 503 `usage_exceeded`** in Chromium and independent HTTP retries. Chromium displayed Netlify’s “Site not available” page, with request ID `01M8S3CEH2FESZNA1ABJ9TN3E3`. [Requested preview](https://deploy-preview-23--multiversity.netlify.app/experience/korea-destiny) · Block screenshot

## Coverage and console

- **Deploy Preview 23:** beats **0/25**, story options **0/8**, tactical options **0/12**, battles **0/2**, endings **0/6**. Chromium logged the HTTP 503 document request. The app and Netlify collaboration drawer did not load.
- **Local workspace build:** beats **25/25**, story options **8/8**, tactical prompts **6/6** and options **12/12**, hotspots **10/10**, battles **2/2** with both result branches, and endings **6/6**. The complete first route used Start → all four opening paragraphs → Seoul investigation → accept trusteeship → one Korea → The Fortress of the East. Branches were replayed through deep links and in-app controls, and the ending IDs were confirmed in the discovery list.
- **Battle proof:** Pusan reached `pusan-holds` and `pusan-falls`. Chosin reached `christmas` and `retreat`. Both winning runs used the live tactical and command buttons. The loss branches were reached by playing through tactical prompts. Because the shared Chromium GPU stalled, the battle replays used the local Vite dev app and stepped the original frame callbacks in fixed increments between rendered frames. This verifies game-state outcomes and choices. Real-time battle pacing remains unverified. Battle and ending log · Mobile battle replays
- **Rendering and capture:** I opened English desktop captures of all 25 beats and all six ending variants, plus 390 px captures of all four choices, both battle introductions and active HUDs, all six tactical prompts and all six ending variants. Local Chromium repeatedly reported WebGL driver warnings for `ReadPixels` stalls, and the Government-General and Wolmido cards opened over a blank rendered field. Some runs used gated rendering and accelerated text reveal. The early invalid-selector error came from the QA driver and disappeared after correcting it. A late 404 came from the temporary local preview directory disappearing. Remaining captures used the same workspace through the local dev server. Screenshots · Start-to-ending event log

## Beat and branch inventory

The authored graph contains **25 beats**: 16 cinematics, two exploration beats, four choice beats, two battles and one shared ending screen with six outcomes. The links below list the entire authored path. Each arrow after a choice is the destination encoded in `src/experience/scripts/koreanWar.ts`.

| From | Option or outcome | Next beat or ending |
| --- | --- | --- |
| `intro` → `explore-seoul` | Five points: Government-General, Gwanghwamun, the 38th Parallel, Taegukgi and Syngman Rhee | `trusteeship-choice` via Rhee |
| `trusteeship-choice` | `trusteeship` | `one-korea` → `ending` / `neutral-korea` |
| `trusteeship-choice` | `separate-gov` | `division` → `truman` → `pusan-intro` → `pusan-battle` |
| `pusan-battle` | Victory or pyrrhic victory | `pusan-holds` → `explore-incheon` → `incheon-choice` |
| `pusan-battle` | Defeat | `pusan-falls` → `ending` / `red-korea` |
| `explore-incheon` | Five points: tides, Wolmido, sea wall, fleet and MacArthur | `incheon-choice` via MacArthur |
| `incheon-choice` | `inchon` | `landing` → `yalu-choice` |
| `incheon-choice` | `breakout` | `slow-march` → `armistice` → `ending` / `armistice` |
| `yalu-choice` | `halt` | `narrow-neck` → `ending` / `narrow-neck` |
| `yalu-choice` | `attack` | `china-enters` → `chosin-battle` |
| `chosin-battle` | Victory or pyrrhic victory | `christmas` → `ending` / `blue-korea` |
| `chosin-battle` | Defeat | `retreat` → `nuke-choice` |
| `nuke-choice` | `nukes` | `atomic` → `ending` / `atomic-war` |
| `nuke-choice` | `fire-macarthur` | `macarthur-fired` → `armistice` → `ending` / `armistice` |

| Battle | Tactical event | Authored options |
| --- | --- | --- |
| Pusan | `naktong`, 9 seconds of sim time | `stand-or-die`, `carriers` |
| Pusan | `reinforcements`, 28 seconds | `fire-brigade`, `pershings` |
| Pusan | `perimeter-cracks`, own morale below 50% | `no-dunkirk`, `shorten-line` |
| Chosin | `night-attack`, 8 seconds | `perimeter`, `corsairs` |
| Chosin | `funchilin`, 27 seconds | `airdrop`, `airstrip` |
| Chosin | `frozen`, own morale below 50% | `another-direction`, `warming-tents` |

## Text and mobile checks

- I checked the text of all 25 beats in EN, UZ and KO. The English run checked all six ending variants in the browser. The Uzbek and Korean runs checked the shared ending screen through the armistice, and I reviewed the other five localized ending texts in their locale files. Uzbek uses **U+02BB** in words such as `boʻldi` and `gʻalaba` and **U+02BC** in `Qalʼa` and `taʼminot`. The visible Uzbek text scan found no straight apostrophe, backtick or curly-quote substitutions inside words.
- Chromium showed localized Uzbek and Korean copy with the document set to `<html lang="en">` in both contexts. Screen readers can use the wrong pronunciation rules. Sync the document language from `src/i18n.ts` and keep the default in `index.html`.
- The Korean narration generally uses the polite register. Some choice labels switch to plain declaratives, and “잘록한 허리” needs an explicit geographic cue. In Uzbek, “Flot haq” and “urushni cheklangan holda saqlang” read literally. The atomic outcome subtitle and narration describe different locations for the first strike.
- At 390 px, portrait framing makes characters larger and leaves less room for their labels and the choice copy. The two-option cards remain usable. Battle orders keep the keyboard numbers but hide their explanations on touch. The sound toggle overlaps the left morale label. The shared ending pushes discovery and rewind down behind the visible outcome and epilogue.

## Scene scores

Scores apply to the local build. Each Avg is the unweighted mean of the five categories. The ending row covers the shared layout and all six outcomes.

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `intro` | 6 | 5 | 4 | 6 | 8 | 5.8 | The opening establishes liberation and partition. The memorable face and palace gate look as if they come from different art styles. The narration advances through an unlabeled clickable area while it types. | Frame the gate and the flag first, then stage Rhee with a readable Continue control. |
| `explore-seoul` | 6 | 3 | 3 | 5 | 7 | 4.8 | Labels pile up around the gate and duplicate the bottom controls. Opening the Government-General card left a blank 3D field in the captured run. | Cluster labels by view, keep the main Rhee action distinct and bound the hotspot camera move. |
| `trusteeship-choice` | 6 | 5 | 4 | 6 | 8 | 5.8 | The two cards are legible, but the text introduces four powers, a time limit and unfamiliar political terms together. Rhee's nameplate competes with the roof. | Define trusteeship in a short heading and show what happens to the peninsula under each proposal. |
| `one-korea` | 7 | 5 | 3 | 6 | 8 | 5.8 | The alternate election is clear in prose. From the wide angle, the two leaders look like one stack of markers on a road. | Cut closer to the two leaders and use separate framing or a gesture to show their uneasy coalition. |
| `division` | 7 | 5 | 4 | 6 | 8 | 6.0 | Kim is identifiable at a glance. Seoul scenery and a raised arm carry the entire transition from competing governments to invasion. | Add a location cue for the north and cut from the division line to the breach. |
| `truman` | 7 | 4 | 4 | 6 | 8 | 5.8 | The Capitol gives a location, but Truman's simplified face and street-side pose feel disconnected from the decision and UN response. | Stage a smaller command setting with a map and cut to the decision-maker. |
| `pusan-intro` | 6 | 4 | 4 | 6 | 8 | 5.6 | The stakes are clear in narration. The frame can cut off Rhee's head, and the city refugees and harbour have little presence. | Widen the character shot, establish the river and harbour and show bodies going past the line. |
| `pusan-battle` | 5 | 5 | 5 | 5 | 8 | 5.6 | The river gives a readable front. Small, similarly coloured units, unexplained morale bars and the move from a modal into timed orders make the first battle difficult to parse. Touch hides the ability descriptions. | Teach each order before live combat, mark sides and the objective on the field and show why morale shifts. |
| `pusan-falls` | 6 | 3 | 3 | 6 | 8 | 5.2 | The evacuation is narrated over bare green ridges. The defeat is harder to read visually than it is in the copy. | Show retreating columns, the harbour and one clear evacuation silhouette. |
| `pusan-holds` | 6 | 4 | 4 | 6 | 8 | 5.6 | Craters and smoke show a battle took place, while the empty paddies give little sense of who held the line. | Hold on a secured crossing and visible arriving reinforcements. |
| `explore-incheon` | 6 | 3 | 3 | 5 | 7 | 4.8 | Ship-side framing gives MacArthur a place. Opening Wolmido blanked the 3D field in the captured run, and the shore markers are hard to associate with the actual coast. | Keep the camera finite and add shots tied to the island, sea wall and approaches. |
| `incheon-choice` | 7 | 5 | 4 | 6 | 7 | 5.8 | The cards set up a meaningful wager. MacArthur's rigid pose dominates on mobile, and the full quote competes with the options. The Uzbek wording “Flot haq” is abrupt and literal. | Keep the figure above a shorter prompt, show the two movements on the map and revise the Uzbek line. |
| `slow-march` | 6 | 3 | 3 | 6 | 8 | 5.2 | The long grind is described over the same hills and a large repeated stack of smoke. | Stage a retreat over several defended ridges and a final shot of the stabilised front. |
| `landing` | 6 | 4 | 4 | 6 | 8 | 5.6 | A low shore shot and visible smoke set a mood, but the skyline reads as featureless blocks and the central landing action is off-screen. | Track boats toward a readable wall, then cut to the ladder climb and station the camera at water height. |
| `yalu-choice` | 6 | 5 | 4 | 6 | 7 | 5.6 | MacArthur and the snow set the mood. The key choice depends on a narrow geographic line the camera cannot explain. Nameplate and long prompt take space from the options. | Show Pyongyang, Wonsan and the Yalu on an inset map with one short consequence for each option. |
| `narrow-neck` | 6 | 4 | 3 | 6 | 7 | 5.2 | The camera pulls back to a small figure and a broad snowy view. “The Narrow Neck” is hard to place, and Korean “잘록한 허리” reads like a body description without a geographic cue. | Mark the ceasefire line and use a geographic title in each language. |
| `china-enters` | 6 | 5 | 4 | 6 | 8 | 5.8 | Peng is recognisable as the focus, though the hat clips at the top in the closer frame and the plain face differs markedly from Kim's photo look. The army remains off-screen. | Put a full silhouette below the letterbox and reveal columns in the trees as the shot closes. |
| `chosin-battle` | 5 | 5 | 5 | 5 | 8 | 5.6 | White ground and repeated cones give strong winter recognition, but the formations and useful targets are small. The static field gives little guidance on holding a perimeter or retreating. | Identify the perimeter and road, add near-ground landmarks and explain the win conditions in the HUD. |
| `christmas` | 6 | 3 | 3 | 6 | 8 | 5.2 | The branch is clear in prose. The snowy basin resembles the battlefield after units disappear and gives little visual payoff for winning. | Reveal a new point on the campaign map and stage the victory flag and retreating column. |
| `retreat` | 6 | 3 | 3 | 6 | 8 | 5.2 | The snowy set carries a major port evacuation by text alone. The sharp consequence and the subsequent decision are separated by a visually generic move. | Follow the road to distinct port staging with people and ships. |
| `nuke-choice` | 7 | 4 | 4 | 5 | 7 | 5.4 | The civilian-command dilemma reads, while Truman stands outside in a recycled civic scene. Mobile places the camera, name tag and dense quotation in the same area. Korean labels use informal declaratives beside honorific body copy. | Give the choice a dedicated interior and shorter prompt, then align the Korean register. |
| `atomic` | 6 | 3 | 3 | 6 | 6 | 4.8 | The branch reuses snowy scenery for major consequences outside Korea. The ending subtitle says the bomb is used in Korea while the first strike in the narration is in Manchuria. | Show a change of place through a map, and align the geography in the subtitle and prose. |
| `macarthur-fired` | 7 | 4 | 3 | 6 | 8 | 5.6 | The quote and political outcome are clear. Truman alone in the civic set gives little sense of the firing or the speech. | Frame the dismissal letter, then use a distinct hearing shot to show the change in public setting. |
| `armistice` | 7 | 5 | 4 | 6 | 7 | 5.8 | Two large rigid figures flank the signing hall. The narration explains who signs later, while the staging can suggest both men are at the signing itself. | Show the hall, the documents and the later signatures as separate images. |
| `ending` | 7 | 3 | 4 | 7 | 7 | 5.6 | Large titles and discovery markers make the outcome easy to identify. Repeated dark blur weakens visual payoff, and reading the full epilogue and then finding rewind takes time on a phone. | Give each outcome a clear image, show the branch summary immediately and keep replay reachable. |

## Visible 3D objects

Repeated instances or recolours of the same asset are grouped, with visibly distinct characters and landmarks listed individually. The two battle rows contain moving units and their effects, so their inventory covers the active view as well as the opening cards.

| Object | Score | Where | Problem | Fix plan |
| --- | ---: | --- | --- | --- |
| Syngman Rhee | 5 | `intro`, `explore-seoul`, `trusteeship-choice`, `one-korea`, `pusan-intro` | Recognisable face projection on a rigid toy body. A close shot clips his head at Pusan. | Unify the face with the model and add a shot-safe show of the full silhouette. |
| Kim Il-sung | 5 | `one-korea`, `division`, `armistice` | Hat and face stand out, but the shoulders, medals and arm read as simple shapes. | Refine uniform layers and give each event a distinct performance. |
| Harry S. Truman | 4 | `truman`, `nuke-choice`, `macarthur-fired` | Smooth cartoon face and broad hat read as a generic figure against the shared exterior. | Give him glasses, a coherent likeness and finer suit folds. |
| Douglas MacArthur | 5 | `explore-incheon`, `incheon-choice`, `yalu-choice`, `narrow-neck` | Distinct silhouette. Photographic face, ball joints and angular coat clash, and the figure dominates phone framing. | Keep the hat and face legible with a consistent face style and portrait camera. |
| Peng Dehuai | 4 | `china-enters`, `armistice` | Simple smooth head, oversize cap and a familiar raised arm flatten the character. | Give the cap and greatcoat their own material and create character-specific gestures. |
| Character ground rings | 4 | `intro`, `explore-seoul`, `trusteeship-choice`, `one-korea`, `division`, `truman`, `pusan-intro`, `explore-incheon`, `incheon-choice`, `yalu-choice`, `narrow-neck`, `china-enters`, `nuke-choice`, `macarthur-fired`, `armistice` | Useful to pick out the character in explore mode. The coloured rings spoil the staging in cinematics. | Show them only during interaction or use a softer marker on demand. |
| Gwanghwamun gate | 6 | `intro`, `explore-seoul`, `trusteeship-choice`, `one-korea`, `division` | Red posts and tiered roof are distinctive. Flat openings and untextured walls reduce depth at close range. | Refine tile rows, eaves, door recesses and painted ornaments. |
| Government-General building | 5 | `intro`, `explore-seoul`, `trusteeship-choice`, `one-korea`, `division` | Recognisable dome, monotonous window grid and very flat facade. | Add an entrance hierarchy, façade relief and different stone finishes. |
| Hanok houses | 5 | `intro`, `explore-seoul`, `one-korea` | Roof profile helps place Seoul. Repeated boxes are sparse and lack street texture. | Vary courtyards, walls, roofs and street clutter. |
| Sejongno and civic approach roads | 4 | `intro`, `explore-seoul`, `trusteeship-choice`, `one-korea`, `division`, `truman`, `nuke-choice`, `macarthur-fired` | Plain strips with no surface cues to show scale. | Add worn centre paths, curbs, tracked dust and directional props. |
| Bugaksan and green ridges | 4 | `intro`, `explore-seoul`, `one-korea`, `pusan-intro`, `pusan-battle`, `pusan-falls`, `pusan-holds`, `slow-march`, `armistice` | Cones and pyramids repeatedly read as placed tokens. | Break profiles with layered terrain, sediment and vegetation at slopes and bases. |
| Snow-covered peaks and Chosin terrain | 4 | `yalu-choice`, `narrow-neck`, `china-enters`, `chosin-battle`, `christmas`, `retreat`, `atomic` | The white render is readable but broad smooth hills and repeated pyramids flatten depth. | Shape the distinct ridges and add ice, rock and wind-packed snow at different scales. |
| General terrain and distant sky | 5 | Exterior beats throughout | The scenes have distinguishable palettes. Uniform ground and softly graded horizons look empty between props. | Use texture breakup, layered fog and colour differences that identify time and place. |
| Broadleaf trees | 4 | `intro`, `explore-seoul`, `one-korea`, `pusan-battle`, `pusan-holds`, `slow-march`, `armistice` | Round green canopies look like identical objects scattered across a plain. | Add tree height, foliage and density variation tied to terrain. |
| Snowy pines | 5 | `yalu-choice`, `narrow-neck`, `china-enters`, `chosin-battle`, `christmas`, `retreat`, `atomic` | Stripe-like snow makes them easy to see, but their reflected silhouettes are repetitive. | Use layered branches and a less uniform snow line. |
| Clouds and snowfall | 5 | `yalu-choice`, `narrow-neck`, `china-enters`, `chosin-battle` and the exterior establishing views | They add atmosphere, though the large cloud and sparse flakes are easy to mistake for static props at wide zoom. | Separate far cloud cards from closer drifting snow. |
| Taegukgi flags | 6 | `intro`, `explore-seoul`, `one-korea`, `pusan-intro`, `pusan-battle` | Well-recognised colours and markings, some tiny or partly cropped at the edges. | Hold visible flag frames near the key historical moments. |
| US flags | 5 | `explore-seoul`, `truman`, `nuke-choice`, `macarthur-fired`, `chosin-battle` | They help identify sides while remaining background-scale. | Reframe one at meaningful moments and avoid crowding the character label. |
| UN flags | 5 | `pusan-intro`, `pusan-battle`, `explore-incheon`, `chosin-battle`, `armistice` | Blue cloth is readable close to Rhee, less so from the battle camera. | Use a clearer silhouette and pair it with side labels in battle. |
| Parked jeep | 5 | `explore-seoul`, `one-korea` | Readable military transport at close range, largely a green block in wide shots. | Refine the wheels and windshield and stage it where it supports the story. |
| Static Seoul guards | 4 | `intro`, `explore-seoul`, `one-korea` | Small same-looking figures give scale with little movement or scene context. | Vary posture, patrol movement and distance from the player. |
| Capitol dome and colonnade | 5 | `truman`, `nuke-choice`, `macarthur-fired` | Strong civic silhouette but uniform flat colour dominates scenes about a White House decision. | Keep it for establishing shots and use a dedicated interior for deliberation. |
| Washington civic wings and frame houses | 4 | `truman`, `nuke-choice`, `macarthur-fired` | Repeated window blocks make the background read as a generic capital city. | Add distinct proportions, windows and trim, or frame them at a distance. |
| Washington background pedestrians | 4 | `truman`, `nuke-choice`, `macarthur-fired` | Tiny repeated silhouettes help scale the plaza and are easy to confuse with foreground characters. | Give nearby civilians more distinguishable period silhouettes. |
| Naktong River | 5 | `pusan-battle`, `pusan-holds` | Clearly divides the fronts, with a flat polygon look and little indication of crossings. | Give the banks a gradient, reeds and a clear crossing objective. |
| Rice paddies | 5 | `pusan-battle`, `pusan-holds`, `slow-march`, `armistice` | Checkerboard patches orient the player but have few boundaries or convincing water. | Add levees, vegetation and a shallow-water response. |
| Shell craters | 5 | `pusan-intro`, `pusan-battle`, `pusan-holds`, `slow-march` | Good markers of damage, repeated brown rings with similar silhouettes. | Vary depth, size and debris shape. |
| Static tanks and wreck | 5 | `pusan-battle`, `pusan-holds` | Broad silhouettes read as vehicles. Wreck and operable props are hard to distinguish at the battle scale. | Give the wreck a broken silhouette and use different route-side colours. |
| Battle tanks | 5 | `pusan-battle`, `chosin-battle` | Tracks and turret read easily when nearer. Design blends into infantry crowds at high zoom. | Use visible silhouettes per side and clearer fire and movement feedback. |
| Battle rifle squads | 4 | `pusan-battle`, `chosin-battle` | Dense repetitive rows and similar colours obscure individual movement and side. | Make side silhouettes and orders visible at the default camera distance. |
| Battle machine-gun crews | 4 | `pusan-battle`, `chosin-battle` | Support units are barely distinguishable among the rows. | Give them a readable tripod silhouette and tracer rhythm. |
| Battle fire, tracers and small impact effects | 5 | `pusan-battle`, `chosin-battle` | Feedback is visible during the simulation, but the source, target and order effect are hard to read from a wide view. | Improve contrast at battle distance and cue the affected area. |
| Sandbag lines | 4 | `pusan-battle`, `chosin-battle` | Repeated modular bags are small and easy to miss along the field edges. | Place them closer to the playable front and add offset layers and worn material. |
| Smoke columns | 4 | `pusan-battle`, `pusan-holds`, `slow-march`, `explore-incheon`, `landing` | Repeated dark discs make a stiff segmented corkscrew in the skyline. | Add soft boundaries, curl and motion which changes with wind and distance. |
| Harbour water and mudflats | 4 | `explore-incheon`, `incheon-choice`, `landing` | Flat banding has little shore action and gives weak tide cues. | Break up the water plane and mark changing tide height against the wall. |
| Incheon sea wall | 4 | `explore-incheon`, `incheon-choice`, `landing` | Long simple strip. The wall the prose describes barely reads as an obstacle. | Show a recognisable wall face, ladder scale and wet/dry boundary. |
| Incheon warehouses and town buildings | 4 | `explore-incheon`, `incheon-choice`, `landing` | The block skyline has almost no doors, roofs or port details. | Give warehouses a framed door vocabulary and distinctive roof profiles. |
| Incheon church spire | 4 | `explore-incheon`, `landing` | Isolated orange cone is clear but disconnected from a recognisable church. | Build a simple base, eaves and belfry. |
| Incheon harbour crane | 4 | `explore-incheon`, `landing` | Thin T-shape reads as a beam with little sense of cargo work. | Add a hook, bracing and loading props. |
| Wolmido island | 4 | `explore-incheon`, `incheon-choice` | Green pyramid with little evidence of a shoreline or fortified island. | Sculpt the coast and add some visible structures and approach markers. |
| Warships, hull and gun turrets | 5 | `explore-incheon`, `incheon-choice` | The deck and turret give MacArthur a readable place, while broad plain shapes lack naval character. | Refine deck detail, hull line and bridge silhouettes. |
| Landing craft | 4 | `explore-incheon`, `incheon-choice`, `landing` | Distant boxlike craft are easy to miss in the harbour. | Give the bow ramps and wakes an unmistakable silhouette and use a moving close shot. |
| Warplane flyovers | 5 | `pusan-battle`, `explore-incheon`, `yalu-choice`, `narrow-neck` | Good sense of movement, but small silhouettes are often peripheral. | Tie selected flyovers to the foreground action and clearly visible shadows. |
| Chosin reservoir ice and southern road | 4 | `yalu-choice`, `narrow-neck`, `chosin-battle`, `christmas`, `retreat`, `atomic` | Featureless grey-blue basin and road strip are difficult to identify unaided. | Mark ice edges, rough tracks and the road's relationship to the perimeter. |
| Panmunjom signing hall | 5 | `armistice` | The roof identifies a hall, though the two figures hide most of the simple window band. | Establish the hall cleanly first and then cut inside to the signing. |
| Blue Panmunjom huts and demarcation kerb | 5 | `armistice` | Useful border cues at wide scale, then lost in close framing. | Reveal them clearly in the establishing shot and make the line legible from above. |

## Top 10 fixes for this episode

1. **Keep the world visible while reading a hotspot.** The Government-General card opened onto a blank navy view after the Seoul overview had rendered correctly. Stress-test the orbit target at long frame intervals and restore the overview on Close. Change `src/experience/director/CameraDirector.tsx` and `src/experience/ui/Overlay.tsx`.
2. **Teach how battles resolve.** Label each side, show why morale is moving, expose the abilities’ effects on touch, and give the player a short protected tutorial before the battle becomes decisive. Change `src/experience/ui/Overlay.tsx`, `src/experience/battle/BattleView.tsx` and the three `src/locales/{en,uz,ko}/components/experience.json` files.
3. **Make the combat clock resilient to slow frames.** Advance the simulation in bounded fixed steps and cap catch-up work, without tying in-game seconds to the number of GPU frames. Surface feedback for long pauses. Change `src/experience/battle/BattleView.tsx` and `src/experience/battle/battleSim.ts`.
4. **Keep narration and next actions distinct and visible.** Expose a keyboard- and touch-accessible Continue button that reveals the current paragraph first. Keep Skip separate and fit the letterbox to the phone. Change `src/experience/ui/Overlay.tsx`, `src/experience/ui/timur.css` and the three `src/locales/{en,uz,ko}/components/experience.json` files.
5. **Put the campaign geography in the UI.** Add a small map that follows the 38th parallel, Naktong, Incheon, the Pyongyang–Wonsan line and Chosin. Highlight the proposed movement at each choice before the player commits. Change `src/experience/scripts/koreanWar.ts`, `src/experience/ui/Overlay.tsx` and the three `src/locales/{en,uz,ko}/experience/korea-destiny.json` files.
6. **Choose a coherent character style.** Rhee and MacArthur’s projected photo faces fight the blocky hands, hats and jackets. Refine the silhouettes and use lit, stylized faces at the same detail level across the cast. Change `src/experience/world/HeroCharacter.tsx` and the portraits under `public/images/chapters/korea-destiny/faces/`.
7. **Stage visible consequences in the same world.** Show evacuation at Pusan, landing craft approaching the sea wall and a convoy leaving Chosin. Give alternative branches matching geography with different activity, silhouettes and camera focus. Change `src/experience/scripts/koreanWar.ts`, `src/experience/world/korea.tsx` and `src/experience/world/ww2.tsx`.
8. **Frame the 1951 White House decision as a meeting.** Give Truman a distinct 1951 location instead of staging him in the open beside the shared Washington civic scenery. Tie shot scale and gesture to the dilemma. Change `src/experience/scripts/koreanWar.ts`, `src/experience/world/WorldScene.tsx` and `src/experience/world/civilwar.tsx`.
9. **Tighten mobile choices and HUD.** Separate face labels from title and options, reduce prompt width and wrapping at 390 px, and reserve a safe bottom area for battle orders and the air-strike cancel action. Change `src/experience/ui/Overlay.tsx`, `src/experience/ui/timur.css` and `src/experience/world/HeroCharacter.tsx`.
10. **Polish the local terminology and end cards.** Make Korean historical and geographic phrases idiomatic, clarify the Korean ceasefire terminology, and rewrite literal Uzbek lines such as “urushni cheklangan holda saqlang.” On each ending, summarize the choices that caused it. Change the three `src/locales/{en,uz,ko}/experience/korea-destiny.json` files and `src/experience/ui/GameLayer.tsx`. Sync the translated document language in `src/i18n.ts` and `index.html`.

## Episode average

**5.5/10 on the local build.** Each of the 25 beats carries equal weight. No Deploy Preview 23 scene score is available.
