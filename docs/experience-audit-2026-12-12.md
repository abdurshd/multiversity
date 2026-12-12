# Player experience · 12 December

Round 3 starts from the owner's desktop comparisons and the current source. Browser and device review is still external.

- [x] **1a · Arrivals.** One offset replaces eight landmark views. Sarajevo looks down a service alley, London loses its skyline, Paris and Seoul lose the destination. Springfield's orange key leaves deep black shadows. Establish the landmark first and frame the walk by site.
- [x] **1b · Geography.** Label avoidance moves entire armies. Anchor each side at its approach, move only text, check places and distinguish speculative scenarios.
- [x] **1c · Detail.** Small props disappear at normal distance in Petrograd, Moscow, Munich, Wuhan and the server hall. Add readable foreground activity. Give Timeline and Compare a visual account of divergence.
- [x] **2 · Story.** Audit all 15 routes. Put evidence, people and stakes before decisions, make the result visible later, show the player's path and historical distance at the end. Preserve recorded lines.
- [x] **3 · First visit and return.** The home action scrolls, progress is confined to endings and a still image hides scene startup. Add one-click play, episode budgets, saves, discovered worlds, real loading stages, mobile and keyboard checks.
- [x] **4 · Learning.** Movement hints repeat and other mechanics have no introduction. Add a skippable guide, Help, action-based hints, replay and storage fallback.
- [x] **Local review.** Build and lint each chunk. Check scripts, locales, placements, camera projections and saved sessions. Leave real browser approval to the owner.

## Story pass

Round 4 supersedes the original dispatch interface. The first reply plays on the home street. Evidence and witnesses stay available there. The gauge counts only decisions with a marked historical counterpart. The real-world ending badge is separate.

| Episode | Gap → playable consequence |
| --- | --- |
| Timur | The council skips the cost of marching → route the caravan or gather the princes |
| Independence | A vote jumps to London → send the text to print or send Franklin |
| France | Paris loses sight of hunger → follow the queue to the gates |
| Lincoln | Legal language hides the stakes → wire the pledge or carry the proposal to Congress |
| Russian Empire | Seals end at the desk → carry the accord back outside |
| Lenin | Grain becomes an abstract resource → trace the delayed or arriving wagon |
| USSR | Authority feels procedural → see competing signatures at the freight yard |
| Munich | The crowd becomes a tactical problem → return to Lechner and the shuttered shops |
| WWI | The turn is easy to miss → move the car through the junction |
| WWII | Munich leaves Prague offstage → deliver the agreement or promise of support |
| Korea | Trusteeship sounds procedural → contrast a joint council with divided voting |
| Cold War | Airlift numbers obscure daily life → follow flour from depot to baker |
| COVID | The warning skips a shift → trace who receives the lab report |
| AI | Juno dominates the debate → see who can hear it outside the gates |
| Future Earth | Centuries pass too quickly → follow Ngozi's name in the water register |

Map checks used the [Gettysburg overview](https://www.nps.gov/common/uploads/teachers/lessonplans/Unfinished_Work_Guide-508.pdf#page=13), [Yorktown siege plan](https://irma.nps.gov/DataStore/FileSource/Get/2187586?filename=Cultural_Landscape_Report_for_the_Nelson_House_Grounds%2C_COLO.pdf#page=41), [Marne account](https://www.history.com/this-day-in-history/September-6/first-battle-of-the-marne-begins) and [Pusan history](https://history.army.mil/Portals/143/Images/Publications/Publication%20By%20Title%20Images/S%20PDF/CMH_Pub_20-2.pdf#page=285). Positions on the illustrated plates are schematic, including the space and alternate-history routes.

## Local checks and tradeoffs

- Build and zero-warning lint pass. Vite still warns about large chunks. The original 10,809 episode locale fields are unchanged. The voice list includes all [37 new lines](new-narration-lines-2026-12-12.md) in all three languages.
- The episode store reached 97 endings on 312 routes with simulated win/loss flags. Checked 670 save restores with storage available or blocked and replayed the hint state. Saves cover scenes and narration, excluding exact walking position, unsigned proposals and live combat.
- Checked 113 walk destinations, 1,278 marker and label boxes, and camera projections at 1440 × 900 and 390 × 844. In the five reported scenes the player's feet project 65–72% down the settled frame. These checks cannot establish visibility through props, actual font widths or frame rates.
- New visitors start with Timur. A saved game takes priority. The four-second arrival yields to camera input and skips motion when requested. The first map allows ten seconds for reading, then later maps allow 5.2 seconds. Moving around the map holds it open.
- Three existing scripts still fail against outdated assumptions. `test-lenin.cjs` expects an old fallback key, `test-ussr.cjs` requires all three optional reports, and `test-russian-geometry.mjs` extracts builders that moved. The Timur, Russian Empire and new-episode checks pass.
- [ ] **Browser review.** Check actual sightlines, lighting, touch and keyboard use, voice availability and frame rates on the owner's laptop and phone.

## Review routes

Use `/` and `/chapters` in a fresh session. Check Continue and the ending list at `/chapters/timur-legacy`. Use `/experience/timur-legacy?play=1` for saves. Scene links bypass the saved run. Select an option on the right-hand route to test delivery.

| Arrival or detail | First investigation |
| --- | --- |
| `/experience/ai-revolution?beat=explore-datacenter` | `/experience/ai-revolution?beat=awakening-choice` |
| `/experience/cold-war?beat=explore-berlin` | `/experience/cold-war?beat=berlin-choice` |
| `/experience/covid-pandemic?beat=explore-hospital` | `/experience/covid-pandemic?beat=warning-choice` |
| `/experience/french-revolution?beat=explore-paris` | `/experience/french-revolution?beat=bastille-choice` |
| `/experience/future-earth?beat=explore-summit` | `/experience/future-earth?beat=filter-choice` |
| `/experience/hitler-rise?beat=explore-munich` | `/experience/hitler-rise?beat=putsch-choice` |
| `/experience/korea-destiny?beat=explore-seoul` | `/experience/korea-destiny?beat=trusteeship-choice` |
| `/experience/lenin-revolution?beat=district` | `/experience/lenin-revolution?beat=supply` |
| `/experience/lincoln-era?beat=explore-springfield` | `/experience/lincoln-era?beat=election-choice` |
| `/experience/russian-empire?beat=square` | `/experience/russian-empire?beat=negotiation` |
| `/experience/timur-legacy?beat=explore-city` | `/experience/timur-legacy?beat=council-choice` |
| `/experience/us-independence?beat=explore-philadelphia` | `/experience/us-independence?beat=declaration-choice` |
| `/experience/ussr-collapse?beat=square` | `/experience/ussr-collapse?beat=mandate` |
| `/experience/world-war-1?beat=explore-sarajevo` | `/experience/world-war-1?beat=sarajevo-choice` |
| `/experience/world-war-2?beat=explore-london` | `/experience/world-war-2?beat=munich-choice` |

Maps and timelines · `/experience/world-war-2?beat=omaha-go`, `/experience/lincoln-era?beat=gettysburg-hold`, `/simulation/timur-legacy?view=campaign`, `/timeline/timur-legacy/immortal-emir`, `/compare?timeline=timur-legacy/immortal-emir`.

## Round 4 · Following a decision home

The seal duplicated the destination, hid the scene and left no persistent consequence. Keep its recorded wording. Replace it with actual locations and an optional investigation ahead of the vote. The witness stories are dramatizations. Evidence annotates an option without locking the alternatives.

- [x] Samarkand, the succession, the winter march and the cost of each ending.
- [x] London, Springfield and Paris with their own witnesses, research and consequences.
- [x] Extend the approach to the other eleven episodes.
- [x] Repair sightlines, phone HUD, first visit, map protection and the four quieter sets.
- [x] Check endings, decision variants, restoration, narration integrity and publish review links.

### What to check in the browser

- [Review routes and saved-game instructions](round-4-review-2026-12-12.md). Decisions open an optional, directed investigation. The player can always decide immediately. Visiting the witness earlier earns the same clue.
- Samarkand has an animated caravan, rival delegations and Yusuf’s family. Westminster has Arthur’s radio desk and evacuees. Springfield has Isaac’s telegraph, family notices and reunion. Paris has Luc’s bakery, its apprentice and the bread queue. The other eleven use shared sets with their own witness profiles, evidence, workstations and consequences.
- The witness accounts and simulated strength changes are fictional. Matching evidence adds five infantry to the next battle roster on top of the flag adjustments. Revisit this balance after playtesting.
- [Recording sheet](new-narration-lines-2026-12-12.md) includes the 37 earlier replies and 93 new witness lines. The shorter evidence and follow-up headlines are silent.
- Store checks covered 312 routes and 97 endings, 37 first decisions and 148 save restorations across normal and denied storage. The map check found no label collisions with the reserved army rectangles in 1,494 comparisons. The London projection at 390 × 844 places the tower tip near y=138 and the player’s feet near y=619.
- Build, lint, local Vite responses and component output were checked. Browser rendering, touch interaction, voice playback and device frame rates remain unverified.
