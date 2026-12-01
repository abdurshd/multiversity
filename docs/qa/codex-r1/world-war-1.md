# World War I · The Guns of August · `world-war-1`

Round r1 · Local production preview at `http://127.0.0.1:4310/experience/world-war-1` · Chromium 159.0.8154.6 with software WebGL · 1280×800 desktop and 390×844 touch mobile. The served HTML matched `dist/index.html`. [Episode script](../../../src/experience/scripts/worldWar1.ts) · Screenshot directory

## Coverage and console

| Browser check | Verified |
| --- | --- |
| Start-to-ending play-through | 1/1 via ordinary player input |
| Authored beats | 27/27 |
| Exploration cards | 20/20, including the Berlin marker via keyboard after pointer input timed out |
| Story choices | 5/5 screens, 10/10 selected options |
| Battle briefings and completed battles | 3/3 briefings, 3/3 battles, 3/3 wins and 3/3 losses |
| Tactical choices | 9/9 prompts, 18/18 selected options |
| Ending variants | 7/7 |
| English desktop screenshots | 27/27 canonical beat captures reviewed |
| Story choice, battle briefing and ending screenshots at 390 px | 15/15 distinct screens, plus 3/3 active fields and 9/9 tactical prompts |
| Uzbek and Korean browser text | 27/27 beats per locale. Alternate ending variants were verified through their EN routes. |
| Consecutive motion samples | 26/27 beats. The final Compiègne sample was interrupted by loss of the local test servers. |

**Console.** Chromium reported repeated `GPU stall due to ReadPixels` WebGL warnings. The WWI browser logs contain no application exceptions, console errors or HTTP error responses. The capture driver also encountered connection, navigation and screenshot timeouts. Early delayed captures sometimes showed the next beat, so I retained those as diagnostics and used the matching retakes for the scene table. Desktop scene log · Final exploration cards · Cold rechecks

**Rendering rechecks.** A dark opening, blank Sarajevo exploration and the blank assisted Marne portrait recovered on fresh Chromium loads. The verified desktop and English portrait retakes show the models and environment. That establishes intermittent rendering and capture delays in this test setup. The raw mobile Marne HUD also stayed unchanged for 110 seconds. Subsequent replays resolved when using a stepped frame loop or Playwright virtual time with GPU draws suppressed. Those replays verify choices and outcomes. They leave normal frame rate and real-time completion duration unmeasured. Raw mobile battle · Blank opening · Rendered opening · Rendered Marne on mobile

The complete opening run was **Start → intro → explore Sarajevo → the Archduke's marker and Continue → Drive On! → escape → The Long Peace**. I read all four opening narration lines, opened all five Sarajevo cards, and read all three epilogue paragraphs. No deep link was used in this run. Start-to-ending events and text · Desktop ending screenshot

## Scene scores

The five dimensions are independent and equally weighted. I reviewed each desktop frame, the requested portrait screens and short sequences of consecutive browser frames for motion. For the motion samples, narration auto-advance was held while the 3D scene continued to render. A dash means a dimension lacked adequate evidence. Motion sample log

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `intro` | 6 | 5 | 5 | 6 | 8 | 6.0 | Clear date and place. A cold recheck rendered the opening street after a held capture showed a blank canvas. The car is readable but the crowd has little focus. | Hold the first caption until a matching, well-framed establishing shot is visible. |
| `explore-sarajevo` | 7 | 5 | 5 | 5 | 7 | 5.8 | The bridge, car and orange next action are visible after a fresh load. The car, delicatessen and character labels crowd the junction. Bridge and flags begin off-screen at 390 px, and the UZ delicatessen marker is cropped. | Separate marker anchors and give the portrait camera dedicated bridge and car views. |
| `sarajevo-choice` | 8 | 5 | 4 | 6 | 8 | 6.2 | Both cards route to the expected cinematics. The Archduke's name is outside the top of the frame and his role is flush with the edge. He appears planted in the road beside the car, although the prompt puts him leaning toward its driver. | Stage him inside the car, make the crowd and bridge secondary, and keep the character label in the safe area. |
| `escape` | 5 | 4 | 3 | 6 | 8 | 5.2 | The caption describes the car accelerating. The motion samples keep it parked while the camera moves, and a large pale foreground surface obscures it in the closer shot. | Reframe above the obstruction and show a clean view of the moving car and the crowd's response. |
| `shots` | 5 | 4 | 3 | 6 | 7 | 5.0 | Backing up leads here. A large, dark car fills the right half of the reviewed frame. Repeat civilians lack a visible focal interaction and one figure reads as standing in the river. | Stage a clear reaction around the stopped car, brighten its cabin and move bystanders onto the quay. |
| `july-crisis` | 6 | 5 | 5 | 6 | 8 | 6.0 | The tree-lined boulevard and palace establish Berlin. At this distance the arrival and the speaker are only in the caption. | Use the boulevard as the establishing shot and move closer for the envoy and Kaiser exchange. |
| `explore-berlin` | 6 | 4 | 4 | 5 | 8 | 5.4 | Palace, avenue, gate and news cards opened in the localized UI. The Kaiser marker overlaps his title, a foreground tree competes with the Continue area, and the dome is cropped. | Give the spatial markers and character caption separate anchors. Step the camera back until the dome and avenue are readable. |
| `crisis-choice` | 7 | 4 | 4 | 7 | 8 | 6.0 | The two decisions are understandable. The large palace door and repeated black windows look like placeholders. The long centered prompt delays the dilemma. | Put the short dilemma first and stage the Kaiser at a distinct diplomatic landmark. |
| `conference` | 6 | 4 | 4 | 6 | 8 | 5.6 | The verified Belgrade route is clear in the copy. The same Berlin doorway and foreground trees stand in for a conference. | Stage the handoff around a diplomatic table or a specific arrival shot. |
| `guns-of-august` | 5 | 4 | 4 | 6 | 8 | 5.4 | The text conveys a rapid chain of declarations. The camera holds on grass and the tower across the movement samples, with little to show mobilization. | Tie the caption sequence to period transport, maps or others reacting to the declaration. |
| `explore-marne` | 7 | 5 | 4 | 6 | 8 | 6.0 | Paris and the taxi road have readable silhouettes. The High Command marker crowds the Kaiser nameplate. Village, wheat and command begin off-screen at 390 px in UZ and KO. | Separate the two labels and give the mobile chips a consistent focus and return action. |
| `schlieffen-choice` | 8 | 5 | 4 | 7 | 8 | 6.4 | Distinct east and west cards show the tradeoff. The large cartoon Kaiser obscures part of the field and the prompt overlays his boots. The plain field does little to show the routes. The UZ prompt uses seven lines at 390 px. | Add a compact east/west route map beside Paris. Lower the character scale and keep the prompt clear of the feet. |
| `marne-wheel` | 7 | 4 | 5 | 6 | 8 | 6.0 | The active formations are tiny, the sound button overlaps the German army name at 390 px, and the HUD covers the nearest troops. The raw mobile HUD showed no change for 110 seconds. Both outcomes resolved during assisted runs. | Show army sides and opening objectives before launch. Add phone-safe HUD spacing and reliable simulation feedback. |
| `marne-encircle` | 7 | 4 | 4 | 7 | 8 | 6.0 | The briefing and primary button fit at 390 px. Full-screen blur gives little spatial context for the long route around Paris. | Show a small deployment map and highlight the right wing before the battle. |
| `paris-falls` | 6 | 4 | 4 | 6 | 8 | 5.6 | The solitary Eiffel Tower says Paris, but the blade-green hills around it do little to communicate a city or a change of control. | Put a hazy city silhouette and a restrained change-of-control cue behind the tower. |
| `race-to-the-sea` | 6 | 5 | 5 | 6 | 8 | 6.0 | A low view of wire and shell craters gives the transition a clear physical change. Repeated smooth rings and the plain dirt take depth out of the front. | Add damaged ground profiles and clearer directional cues for the new fortified line. |
| `explore-front` | 7 | 5 | 5 | 7 | 8 | 6.4 | Immediate next action and distinct cyan markers. Moving biplanes give the view some life. The terrain is a dark slab, craters repeat as rings, and the balloon marker is off the top edge. | Give crater banks real variation, light the trench lips and bring the balloon marker into the default view. |
| `zimmermann-choice` | 7 | 4 | 4 | 7 | 8 | 6.0 | Immediate actions are clear. The scene reuses the July Crisis door and framing. The long prompt does the full job of introducing the telegram. | Put the dispatch in the scene and present the question before the longer context. |
| `stalemate` | 6 | 5 | 5 | 6 | 8 | 6.0 | The wide view makes the stalled lines readable. The alternate peace still looks identical to much of the 1918 route. | Give the transition a clear visual sign of the armies standing down. |
| `america-enters` | 6 | 5 | 4 | 5 | 8 | 5.6 | The Capitol locates Washington. The black letterbox cuts off Wilson’s name and most of his role. His oversized raised-arm pose reads as a generic briefing. | Reframe the name and dome within the letterbox and give Wilson a directed speaking gesture. |
| `kaiserschlacht-battle` | 7 | 4 | 5 | 7 | 8 | 6.2 | One clear primary action. The active view adds trenches and a moving biplane, but army detail and the location of the objectives are difficult to read. | Show the objective and factions on a simple map before the start action. |
| `peace-1918` | 6 | 4 | 3 | 6 | 8 | 5.4 | The later shot shows the ceasefire over the trench line. A slope fills the early motion samples and hides the field. | Move the opening camera above the terrain and give the ceasefire a visible change of state. |
| `hundred-days` | 5 | 4 | 5 | 6 | 8 | 5.6 | Captions describe Germany’s allies and the changing front. Passing biplanes are the main motion in the same trench view. | Stage a visual change of control and mark the dates with a short historical transition. |
| `armistice-choice` | 7 | 4 | 4 | 6 | 8 | 5.8 | Accept and refuse reach different endings. The 390 px cards fit, but the large prompt sits over the same Kaiser and doorway, and KO wraps mid-word in the held portrait capture. | Keep the two contrasts in the short heading, move long context below it, and frame the Kaiser away from the caption. |
| `armistice` | 7 | 6 | — | 6 | 8 | — | Warm railway windows and the parallel tracks make this setting distinctive. The signing is described over an exterior populated by repeated idle figures. The motion recheck was interrupted when the test servers stopped. | Show a deliberate meeting beat around the period carriage and give the delegates specific poses. |
| `last-stand` | 5 | 4 | 5 | 6 | 8 | 5.6 | The narration says Berlin falls. A repeated trench view gives little sense of a new year or a city changing hands. | Visualize the change of location and occupation directly in the final cutscene. |
| `ending` | 7 | 3 | 5 | 7 | 8 | 6.0 | The title and subtitle are clear. Paragraphs replace each other. Actions look inactive while text types, and the legend and rewind can start below the mobile fold. The Pax Germanica kicker almost disappears against the background. | Keep prior lines readable, bring the main action and outcome summary into the mobile first view, and use contrast-safe accent colors. |

## Story routes and endings

| Choice beat | Options and verified destinations |
| --- | --- |
| `sarajevo-choice` | `speed-away` → `escape` · `reverse` → `shots` |
| `crisis-choice` | `blank-cheque` → `guns-of-august` · `halt-in-belgrade` → `conference` |
| `schlieffen-choice` | `wheel` → `marne-wheel` · `encircle` → `marne-encircle` |
| `zimmermann-choice` | `send` → `america-enters` · `cancel` → `stalemate` |
| `armistice-choice` | `accept` → `armistice` · `refuse` → `last-stand` |

| Ending variant | Route proof |
| --- | --- |
| `long-peace` · The Long Peace | Drive on in Sarajevo. Verified the car-escape subtitle and all epilogue paragraphs. |
| `long-peace-belgrade` · The Long Peace | Halt in Belgrade. Verified the separate subtitle and conference epilogue. |
| `german-victory` · Pax Germanica | Won the eastward Marne route. Verified the title, 1914 subtitle and all three epilogue paragraphs. |
| `negotiated-peace` · Peace Without Victory | Cancel the Zimmermann Telegram. Verified the 1917 subtitle and Stockholm epilogue. |
| `negotiated-peace-1918` · Peace Without Victory | Won the Kaiserschlacht via Send the Telegram. Verified the 1918 subtitle and both epilogue paragraphs. Mobile |
| `total-defeat` · Unconditional Surrender | Refuse the armistice. Verified the occupation subtitle and epilogue. |
| `versailles` · The War to End All Wars | Accept the armistice. Verified the historical subtitle and complete Versailles epilogue. |

The UI groups the seven variants into five discoverable worlds. The matching titles for the two Long Peace endings and the two Peace Without Victory endings make the subtitle and epilogue essential evidence. English route log

## Battles

| Battle | Authored tactical prompts and options | Authored results |
| --- | --- | --- |
| `marne-wheel` | `the-gap` → `close-gap` / `push-on` · `taxis` → `shell-road` / `ignore-taxis` · `hentsch` → `refuse-retreat` / `dig-in` | Win → `paris-falls` · Loss → `race-to-the-sea` |
| `marne-encircle` | `the-gap` → `close-gap` / `push-on` · `taxis` → `shell-road` / `ignore-taxis` · `hentsch` → `refuse-retreat` / `dig-in` | Win → `paris-falls` · Loss → `race-to-the-sea` |
| `kaiserschlacht-battle` | `bombardment` → `hurricane` / `infiltrate` · `americans` → `drive-amiens` / `consolidate` · `exhaustion` → `last-reserves` / `hold-line` | Win → `peace-1918` · Loss → `hundred-days` |

All six outcomes were witnessed in the destination narration after playing the active battle and making its tactical decisions. The recorded choices include late Marne reinforcement prompts and both options in `Fresh Troops`. The tactical screenshots were taken with GPU draws suppressed for reliable access to the prompts. On all nine 390 px cards both options fit. The overlay blurs the army names and morale bars that a player may want to consult while choosing. In both Marne active layouts the sound control also overlaps the left army name. English mobile active fields

| Battle | Win witnessed | Loss witnessed |
| --- | --- | --- |
| `marne-wheel` | `paris-falls`, then Pax Germanica. Win and ending log | `race-to-the-sea`. Loss and late tactical prompt |
| `marne-encircle` | `paris-falls`, then Pax Germanica. Win and ending log | `race-to-the-sea`. Loss log |
| `kaiserschlacht-battle` | `peace-1918`, then the 1918 Peace Without Victory. Win and ending log | `hundred-days`. Loss log · Drive for Amiens option |

## Localization and responsive evidence

- Both locales’ remaining screens were checked from the text rendered in Chromium. The localized Versailles title and subtitle appeared in each. The log’s language field records the document attribute, which stayed `en`. Final localized text check
- The UZ and KO browser bodies contain the localized scene copy, while `document.documentElement.lang` remains `en`. This affects pronunciation and language-specific assistive behavior. The affected locale and document language are recorded beside each DOM dump. UZ browser log · KO browser log
- A source cross-check found 287 episode strings per language. UZ uses U+02BB in `oʻ` and `gʻ` and U+02BC in words such as `vaʼda`. A scan of the episode and shared experience UI found no straight apostrophes, backticks or curly substitutes in the Uzbek resources. The two unchanged UZ strings are the names Unter den Linden and Pax Germanica. [EN](../../../src/locales/en/experience/world-war-1.json) · [UZ](../../../src/locales/uz/experience/world-war-1.json) · [KO](../../../src/locales/ko/experience/world-war-1.json)
- At `schlieffen-choice`, both cards and descriptions fit in the reviewable UZ and KO portrait frames. The longest prompt takes roughly 190 px of vertical space in UZ. Korean breaks mid-word in the title-sized prompt, such as `퇴각하 / 는`. UZ mobile · KO mobile

## Visible 3D objects

Repeated instances share a row. Rooms, landmarks and characters that exist in source remain outside the scored inventory until a browser frame makes them identifiable.

| Object | Score | Where | Problem | Fix plan |
| --- | ---: | --- | --- | --- |
| Kaiser Wilhelm II | 5 | `schlieffen-choice`, `explore-berlin`, `crisis-choice`, `conference`, `explore-marne`, `zimmermann-choice`, `armistice-choice` | Helmet and mustache identify him. The rigid limbs, huge hands and oversized head read as a toy. | Add quieter body proportions, a clearer uniform seam and a directed gesture in `src/experience/world/HeroCharacter.tsx`. |
| Character selection ring | 4 | `schlieffen-choice`, `sarajevo-choice`, `explore-berlin`, `crisis-choice`, `zimmermann-choice` | Gold ellipse behind the prompt resembles an active target when the player is reading choices. | Remove or dim the ring for dialogue poses in `src/experience/world/HeroCharacter.tsx`. |
| Eiffel Tower | 7 | `schlieffen-choice`, `explore-marne`, `guns-of-august`, `paris-falls` | Recognizable lattice silhouette. Kaiser hides the lower portion and the tower tangents his shoulder. | Offset framing in `src/experience/scripts/worldWar1.ts` so the whole silhouette reads. |
| Renault taxis | 5 | `schlieffen-choice`, `explore-marne`, `guns-of-august` | Distinct red accent, but the silhouette reads as boxes at the default distance. | Bring one recognizable cab nearer and stagger the rear convoy in `src/experience/world/greatwar.tsx`. |
| Paris road | 4 | `schlieffen-choice`, `explore-marne`, `guns-of-august` | Thin uniform strip at the horizon does little to locate either route. | Build shoulders and a visibly curving approach in `src/experience/world/greatwar.tsx`. |
| Poplar rows | 4 | `schlieffen-choice`, `explore-marne`, `guns-of-august` | Tall narrow silhouettes establish depth. Repeated triangular cones read as conifers. | Use irregular narrow deciduous crowns in `src/experience/world/greatwar.tsx`. |
| Wheat stooks | 4 | `schlieffen-choice`, `explore-marne`, `guns-of-august` | Pale cones provide a useful contrasting patch but little crop detail. | Group bundle meshes into small irregular stooks with cut-field texturing in `src/experience/world/greatwar.tsx`. |
| French tricolor | 6 | `schlieffen-choice`, `race-to-the-sea`, `explore-front`, `stalemate`, `peace-1918`, `last-stand`, `armistice` | Sharp colors identify the line. The isolated flag has little context. | Place within the field's readable French position in `src/experience/world/greatwar.tsx`. |
| British Union flag | 6 | `schlieffen-choice`, `race-to-the-sea`, `explore-front`, `stalemate`, `peace-1918`, `last-stand` | Legible small silhouette with clear stripes. Position is visually interchangeable with the adjacent tricolor. | Distinguish the two positions through terrain staging in `src/experience/world/greatwar.tsx`. |
| Deciduous tree groups | 5 | `schlieffen-choice`, `explore-sarajevo`, `shots`, `america-enters`, `armistice` | Soft pale crowns mark the horizon but have uniform scale and low contour detail. | Group differently sized trees along slopes in `src/experience/world/parts.tsx`. |
| Marne terrain and hills | 4 | `schlieffen-choice`, `explore-marne`, `guns-of-august`, `paris-falls` | Large nearly uniform green foreground and smooth hills make the field feel unoccupied. | Split the foreground into field edges, tire tracks and varied material patches in `src/experience/world/greatwar.tsx` and `src/experience/world/WorldScene.tsx`. |
| Sky dome | 5 | `schlieffen-choice`, `sarajevo-choice`, `shots`, `escape`, `paris-falls`, `explore-berlin`, `explore-front` | The quiet gradients separate the skies from the terrain. The fronts could use more differentiated atmosphere. | Vary directional haze and the horizon gradient by location in `src/experience/world/WorldScene.tsx`. |
| Faceted cloud | 3 | `schlieffen-choice` | The prominent round cloud reads as a solid floating stone. | Build a less symmetric cloud silhouette and move it out of the choice portrait in `src/experience/world/parts.tsx`. |
| Airborne dust | 5 | `schlieffen-choice` | A few faint particles add depth without interfering with the cards. | Keep the effect subtle and concentrate dust around the road in `src/experience/world/greatwar.tsx`. |
| Franz Ferdinand | 5 | `explore-sarajevo`, `sarajevo-choice` | Plume and uniform identify the Archduke. A giant upright pose contradicts the stopped-car setup. | Animate him in the car and balance stylization with more human proportions in `src/experience/world/HeroCharacter.tsx` and `src/experience/scripts/worldWar1.ts`. |
| Gräf & Stift open touring car | 5 | `explore-sarajevo`, `intro`, `sarajevo-choice`, `shots`, `escape` | Dark green body and red seats read, but the wood-block body and plain tires lose the period profile. | Add visible spokes, lamps and a seat silhouette in `src/experience/world/greatwar.tsx`. |
| Sarajevo civilian crowd | 4 | `explore-sarajevo`, `intro`, `sarajevo-choice`, `shots`, `escape` | Tiny repeated hats and coats suggest bystanders, with little local variety or reaction. | Add varied poses and stage a readable knot around the car in `src/experience/world/greatwar.tsx` and `src/experience/world/parts.tsx`. |
| Latin Bridge | 5 | `explore-sarajevo`, `sarajevo-choice` | A stone arch reads at the edge, with little masonry and most of the bridge cropped. | Show more of the span and add a parapet and masonry joints in `src/experience/world/greatwar.tsx`. |
| Sarajevo façades and roofs | 4 | `explore-sarajevo`, `intro`, `sarajevo-choice`, `shots`, `escape`, `ending` (Long Peace roadside route backdrop) | Simple boxes and dark window holes communicate a street. No shop detail distinguishes the delicatessen. The ending blurs the roofs. | Give the named corner a shop front and vary window profiles in `src/experience/world/greatwar.tsx`. |
| Sarajevo minaret | 6 | `explore-sarajevo`, `intro`, `sarajevo-choice` | Turquoise cap breaks the roofline and identifies the town's architectural character. | Give the minaret room above the roofs in `src/experience/scripts/worldWar1.ts`. |
| Habsburg flags | 6 | `explore-sarajevo`, `intro`, `sarajevo-choice`, `shots` | Black and gold are immediately legible. The far-left flag is cropped into the audio button. | Shift foreground poles out of the control rail in `src/experience/world/greatwar.tsx`. |
| Miljacka River | 4 | `explore-sarajevo`, `intro`, `sarajevo-choice`, `shots` | Flat blue strip locates the quay but has little shoreline or surface detail. | Add a retaining wall and subtle water shading in `src/experience/world/greatwar.tsx`. |
| Berlin City Palace and cupola | 4 | `july-crisis`, `explore-berlin`, `crisis-choice`, `conference`, `zimmermann-choice`, `armistice-choice` | The dome and orderly frontage locate an imperial building, but most of the frame is a flat wall of black windows. | Add entrance relief, a legible cornice and glass variation in `src/experience/world/greatwar.tsx`. |
| Brandenburg Gate and Quadriga | 5 | `conference` | The columned silhouette is recognizable. The summit sculpture resolves as one green block in the close overhead sample. | Model the chariot and horses as a clear outline in `src/experience/world/greatwar.tsx`. |
| Berlin lindens | 4 | `july-crisis`, `explore-berlin`, `conference` | Large angular crowns lack branching and obscure the foreground, including the approach to the CTA. | Move the foreground tree out of the sightline and vary its crown in `src/experience/world/greatwar.tsx`. |
| Unter den Linden avenue | 4 | `july-crisis`, `explore-berlin`, `crisis-choice`, `conference` | The paved strip is wide and bare without a central approach or borders. | Add paving and tree beds in `src/experience/world/greatwar.tsx`. |
| Berlin civilians | 4 | `july-crisis`, `explore-berlin` | The visible civilians at the edge repeat the toy crowd silhouette and give a weak sense of a capital during a crisis. | Add a small group with a directed reaction near the palace in `src/experience/world/greatwar.tsx`. |
| Sarajevo quay and street | 4 | `explore-sarajevo`, `sarajevo-choice`, `shots` | Large uniform tan plane gives little sense of a turn onto a wrong street. | Use oriented paving, a curb and a clear corner silhouette in `src/experience/world/greatwar.tsx`. |
| Western Front ground and slopes | 4 | `race-to-the-sea`, `stalemate`, `explore-front`, `peace-1918`, `hundred-days`, `last-stand` | Broad, nearly untextured dirt field loses separation between foreground and far line. | Add compact mud breakup and rutted paths in `src/experience/world/greatwar.tsx`. |
| Shell craters | 4 | `race-to-the-sea`, `stalemate`, `explore-front`, `peace-1918`, `hundred-days`, `last-stand` | Repeated neat oval rings suggest holes but little broken soil or depth. | Vary depth, lip breakup and debris in `src/experience/world/greatwar.tsx`. |
| Trench and wall stakes | 5 | `race-to-the-sea`, `stalemate`, `explore-front`, `peace-1918`, `hundred-days`, `last-stand` | The two opposing lines are readable. Bright vertically repeated stakes line a straight black strip. | Add traverses, layered timbers and a clearer ditch profile in `src/experience/world/greatwar.tsx`. |
| Barbed-wire fences | 5 | `race-to-the-sea`, `stalemate`, `explore-front`, `peace-1918`, `hundred-days`, `last-stand` | Fine zigzags sell a dangerous barrier in silhouette but fade into the ground. | Give the near fence more post and wire contrast in `src/experience/world/greatwar.tsx`. |
| Dead trees | 5 | `race-to-the-sea`, `stalemate`, `explore-front`, `peace-1918`, `hundred-days`, `last-stand` | Angular black silhouettes communicate damage. Several have the same branching profile. | Vary splintered crowns and weathering in `src/experience/world/greatwar.tsx`. |
| British tanks | 5 | `race-to-the-sea`, `stalemate`, `explore-front`, `peace-1918`, `last-stand` | Two tiny dark forms mark the Allied line. Their silhouettes and tracks are hard to identify from the default view. | Frame a closer tank view and lighten track edges in `src/experience/world/greatwar.tsx`. |
| Observation balloon and tether | 5 | `explore-front`, `stalemate` | Large silhouette gains attention. The simple oval lacks an observation platform and its marker clips at the top. | Add a gondola and tie the marker to the readable canopy in `src/experience/world/greatwar.tsx` and `src/experience/scripts/worldWar1.ts`. |
| Red and tan biplanes | 6 | `race-to-the-sea`, `explore-front`, `stalemate` | Double wings and visibly changing locations add scale. Both are small against the sky. | Give one flyby a readable silhouette above the trench in `src/experience/world/greatwar.tsx`. |
| German Imperial tricolor | 6 | `july-crisis`, `explore-marne`, `explore-front`, `hundred-days` | Foreground colors identify the player's side, close to the chip row. | Offset it from the interface strip in `src/experience/world/greatwar.tsx`. |
| Front smoke and dust | 4 | `race-to-the-sea`, `stalemate`, `explore-front`, `peace-1918`, `hundred-days`, `last-stand` | Pale dots look evenly spaced and read more like snow than lingering smoke. | Use slower, localized wisps behind the trenches in `src/experience/world/greatwar.tsx`. |
| World marker gems and ground rings | 6 | `explore-sarajevo`, `explore-front` | Color separates optional and progression markers. A few rings are obscured by terrain. | Keep depth cues but anchor the ring just above the surface in `src/experience/world/WorldScene.tsx`. |
| Woodrow Wilson | 5 | `america-enters` | Formal black coat sets the role. The generic face and raised hand do little to convey a specific speaker. | Keep his name below the mask and use a grounded speech pose in `src/experience/scripts/worldWar1.ts` and `src/experience/world/HeroCharacter.tsx`. |
| US Capitol and porticoes | 6 | `america-enters` | White columns are immediately recognizable. The dome is cropped behind the letterbox and the window materials are flat. | Open with a full Capitol silhouette and move back for the speech in `src/experience/scripts/worldWar1.ts` and `src/experience/world/civilwar.tsx`. |
| 1917 United States flag | 6 | `america-enters` | The stars-and-stripes motif is recognizable though small. | Give the flag room above the roofline in `src/experience/world/civilwar.tsx`. |
| Washington grounds and pedestrians | 4 | `america-enters` | Flat lawn and repeated figures leave the speech without an event or audience. | Add a defined walkway and a small audience grouping in `src/experience/world/civilwar.tsx`. |
| Compiègne railway carriages | 6 | `armistice` | Warm windows, curved roofs and separate liveries are distinctive. Wheels and ends are simple blocks. | Add door relief, bogie detail and a view into the meeting car in `src/experience/world/greatwar.tsx`. |
| Compiègne rails and track beds | 5 | `armistice` | Parallel rails stage the shot well. Tiny continuous bars on straight beds have little detail near camera. | Add visible sleepers and weathering in `src/experience/world/greatwar.tsx`. |
| Compiègne delegates and bystanders | 4 | `armistice` | Small figures suggest a meeting without recognizable parties or directed interaction. | Stage distinct coats and visibly different gestures near Foch’s carriage in `src/experience/world/greatwar.tsx`. |
| Compiègne forest floor and slopes | 5 | `armistice` | Long warm shadows suggest a clearing. The ground remains very smooth. | Break up the tracks’ sightlines with forest floor textures and varied edge vegetation in `src/experience/world/greatwar.tsx`. |
| 1914 German rifle infantry | 4 | `marne-wheel`, `marne-encircle` | Field-grey infantry form a readable line, but individual helmets and poses are hard to distinguish at the default camera. | Add clearer unit silhouettes and an initial closer camera in `src/experience/world/figures.ts` and `src/experience/director/CameraDirector.tsx`. |
| French and British expeditionary rifle infantry | 5 | `marne-wheel`, `marne-encircle` | The French formations have a visible blue tint and readable ranks. Enemy identification still depends on the text bars. | Increase faction silhouette and add accessible formation markers in `src/experience/world/figures.ts` and `src/experience/battle/BattleView.tsx`. |
| 1918 German and British infantry formations | 4 | `kaiserschlacht-battle` | Tiny figures blend with the earth near the trench and the forward approach is difficult to follow. | Increase local contrast and add one short opening field-level shot in `src/experience/world/figures.ts` and `src/experience/director/CameraDirector.tsx`. |
| Battlefield cavalry | 4 | `marne-wheel`, `marne-encircle` | Mounted silhouettes read as small moving clusters and are difficult to separate from the rifle line. | Give the riders a distinct starting row and a visible pose cycle in `src/experience/battle/BattleView.tsx` and `src/experience/world/figures.ts`. |
| Machine-gun teams | 4 | `marne-wheel`, `marne-encircle`, `kaiserschlacht-battle` | Support figures are too small and similar to infantry for the weapon rigs to read at the default angle. | Use a lower pose and contrast the tripods with the ground in `src/experience/world/figures.ts`. |
| Battle formation pennants | 5 | `marne-wheel`, `marne-encircle`, `kaiserschlacht-battle` | Small flags register as markers without a strong connection to the HUD or nearby units. | Match the pennants to clear faction accents in `src/experience/battle/BattleView.tsx`. |

## Top 10 fixes for this episode

1. **Keep battles responsive on slow rendering.** During the raw mobile Marne run the active HUD did not change for 110 seconds, although the same in-browser sim progressed with the virtual clock and drawing suppressed. Separate battle stepping from rendering stalls and show a status while the field is preparing. `src/experience/battle/BattleView.tsx`, `src/experience/battle/battleSim.ts`, `src/pages/Experience3D.tsx`, `src/experience/ui/Overlay.tsx`.
2. **Make off-screen exploration targets discoverable on touch.** The Latin Bridge, flags, village, wheat and High Command markers can begin outside the 390 px viewport. Give marker chips camera focus and keep the critical marker in the initial portrait composition. `src/experience/scripts/worldWar1.ts`, `src/experience/director/CameraDirector.tsx`, `src/experience/ui/Overlay.tsx`.
3. **Show the battle information when it matters.** Give the two Marne routes a small map alongside the cards. Keep the phone’s sound button clear of army names and leave the morale bars legible during tactical prompts. `src/experience/scripts/worldWar1.ts`, `src/experience/ui/Overlay.tsx`, `src/experience/ui/timur.css`.
4. **Set the document language from the active locale.** Initialize and update the `lang` attribute for UZ and KO. `src/i18n.ts`, `index.html`.
5. **Keep the ending readable at the player's pace.** Give the ending epilogue explicit next and back controls or retain all paragraphs. Make the main action clearly enabled throughout playback. `src/experience/ui/Overlay.tsx`.
6. **Make the divergence meter account for battles.** A Kaiserschlacht victory unlocked an alternate peace at 0% divergence. Include verified alternate battle results in the calculation or label the percentage as a measure of story decisions. `src/experience/store.ts`, `src/experience/ui/GameLayer.tsx`, `src/locales/en/components/experience.json`, `src/locales/uz/components/experience.json`, `src/locales/ko/components/experience.json`.
7. **Add a real narration control.** The clickable caption is a styled paragraph inside a mouse-click container, and it automatically advances. Give it a keyboard-focusable button and an optional pause so captions stay available while a player studies the scene. `src/experience/ui/Overlay.tsx`, `src/locales/en/components/experience.json`, `src/locales/uz/components/experience.json`, `src/locales/ko/components/experience.json`.
8. **Improve UZ and KO choice typography at 390 px.** Avoid mid-word breaks in Korean headings and keep the longest Uzbek prompt compact without shaving choice details. `src/experience/ui/Overlay.tsx`, `src/experience/ui/timur.css`, `src/locales/uz/experience/world-war-1.json`, `src/locales/ko/experience/world-war-1.json`.
9. **Fix the camera at the story’s most important moments.** Put Franz Ferdinand in the car, keep his and Wilson’s nameplates clear of the letterbox, and lift the opening camera above the hillside in `peace-1918`. `src/experience/world/HeroCharacter.tsx`, `src/experience/scripts/worldWar1.ts`, `src/experience/director/CameraDirector.tsx`.
10. **Make the landmarks readable at play distance.** Put a distinct cab and a textured road in readable range. Vary the trench profile, crater lips and vegetation. `src/experience/world/greatwar.tsx`, `src/experience/world/parts.tsx`, `src/experience/world/WorldScene.tsx`.

**Episode average · 5.8/10** across 134 of 135 scored dimensions. All present ratings have equal weight. The Compiègne armistice scene has four scores and no motion score, so its scene average is omitted.
