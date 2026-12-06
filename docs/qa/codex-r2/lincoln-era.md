# `lincoln-era` — A House Divided

Round 2 · December 2, 2026 KST · Local production preview `http://127.0.0.1:4310/experience/lincoln-era` · Chromium 159.0.8154.6 · software WebGL

## Coverage and evidence

| Check | Round 2 result |
| --- | --- |
| Player route | **1/1** · Start → election returns → Respond to Secession → Offer to Buy Freedom → Start with the Border States → The Great Compromise. |
| Beat screens | **31/31** EN desktop screenshots at 1280 × 800. |
| Story choices | **7/7** screens, **15/15** options confirmed, **15/15** destinations matched. |
| Exploration | **12/12** optional lore cards opened across the browser sweep. |
| Battles | **5/5** played to results. **5/5** recorded wins and **2/5** recorded defeats. |
| Tactical choices | **12/15** prompts and **24/30** options clicked across the five configurations. |
| Endings | **7/8** routed variants. **8/8** variants visually checked, including the isolated Antietam defeat fixture. A direct `?beat=ending` visit defaults to A New Birth of Freedom. Fixture log |
| Text by beat | **EN 31/31 · UZ 31/31 · KO 31/31** via rendered DOM. Each episode locale has the same 336 string keys. |
| 390 × 844 screenshots | **7/7** choice screens, **5/5** battle briefings and **5/5** active fields. **12/15** tactical prompts captured. **7/8** routed ending captures plus the Antietam fixture. |

**Console.** `Experience3D-YB58swNi.js` served successfully. This run logged 0 app console errors, 0 page exceptions, and 0 non-aborted request failures. Software Chromium reported repeated `GPU stall due to ReadPixels` warnings. Browser connection, readiness, and capture timeouts in that environment required retries. Paced draws recovered the scenes. I replaced early captures that showed a previous environment while the text had already advanced. Native GPU frame rate was outside this run.

The start-to-ending run used the visible touch controls. For the recovery passes I advanced frames and the battle clock in Chromium, then let the shipped simulation and UI resolve the player’s orders. The Antietam ending fixture seeded a defeat outcome in a separate browser context and exercised the actual Continue path. It counts only toward visual coverage.

Screenshots · [Round 1 episode report](../codex-r1/lincoln-era.md)

Desktop sweep log · Uzbek sweep log · Korean sweep log · Player route and branch log · Battle result log · Offensive-route tactical runs · Union ending routes · Portrait camera log

## Scene scoring

Each dimension has equal weight. The episode average weights all 31 beats equally and uses one score for the shared ending UI across its variants.

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `intro` | 8 | 6 | 5 | 8 | 9 | 7.2 | Lincoln, the telegraph, and election night are visible together. His idle motion barely registers and the faceted jaw turns blocky under the desk lamp. | Keep this close framing and animate one clear reaction to the returns. Soften the lamp falloff and give the face a more distinct silhouette. |
| `explore-springfield` | 8 | 6 | 5 | 8 | 8 | 7.0 | Respond to Secession is easy to find. The warm telegraph office anchors the miniature town. Most side streets look interchangeable from above. | Give the depot and Lincoln home distinct silhouettes. Pair each bottom chip with a visible landmark marker and keep the forward action in place. |
| `election-choice` | 8 | 6 | 4 | 8 | 8 | 6.8 | Both policies have distinct labels. The disabled confirmation button is the strongest action cue before selection. The telegraph pole intrudes into the phone portrait. | Make the next step explicit in the unselected state. Shift the pole out of the portrait and give Lincoln a reaction to the selected policy. |
| `buyout-choice` | 8 | 5 | 4 | 8 | 8 | 6.6 | The timing and dollar amount are legible. A contract gives the scene a focus, but daylight flattens the two small figures against blank white masonry. | Cut to a tighter eye-level two-shot over the contract, then give each option a distinct reaction. |
| `buyout-success` | 8 | 5 | 5 | 8 | 9 | 7.0 | The player controls when the captions advance. The outdoor agreement is still a static tableau, and the document reads as a rectangle at the default distance. | Cut to Douglass for his response and show the agreement being signed or handed over. |
| `buyout-refused` | 8 | 5 | 5 | 8 | 8 | 6.8 | The dispatch and lonely desk identify the rejection. Lincoln stays in a signing pose and the paper is too small to distinguish from the agreement. | Show the dispatch arrive and give Lincoln a readable pause as he receives it. |
| `inauguration` | 8 | 6 | 5 | 8 | 8 | 7.0 | The lectern and raised hand make the oath explicit. The first frame crops the unfinished dome that the caption calls out. | Hold the oath at eye level, then reveal the dome and hoist in a clear second shot. Tighten the repeated phrasing in Uzbek. |
| `sumter-intro` | 8 | 7 | 6 | 8 | 9 | 7.6 | Fort, relief ships and dusk silhouette read immediately. Water and hard-edged foam still feel scaled to a model basin. | Use the ship as the foreground scale reference and blend the foam into the waterline. |
| `sumter-choice` | 9 | 7 | 6 | 8 | 9 | 7.8 | Resupply and Evacuate say exactly what the player orders. The distant batteries are hard to locate even with the fort and fleet in the frame. | Give the guns a readable silhouette against the shoreline and time the first clear flash to the prompt. |
| `sumter-abandoned` | 8 | 7 | 6 | 8 | 9 | 7.6 | The lowered flag and departing vessel distinguish the evacuation. The exit course is clearer in motion than in the first caption frame. | Keep the moving vessel exposed from the caption panel and hold the camera on its departure. |
| `war-begins` | 7 | 6 | 6 | 8 | 8 | 7.0 | Volunteers and the skeletal dome establish mobilization. Similar marching blocks and the jump to Antietam obscure the change in scale and date. | Add a dated transition and give the nearest ranks individual silhouettes or a stronger foreground march. |
| `antietam-battle` | 7 | 6 | 6 | 7 | 8 | 6.8 | The briefing explains three orders and marks both deployments. The text says events move toward the bridge, but the map and early framing favor the road and church. | Mark the active landmark, preview the result of each order and keep both formation meters usable above the phone controls. |
| `antietam-lost` | 8 | 6 | 6 | 8 | 9 | 7.4 | Lee has a clean foreground silhouette and troops are visible behind him. The identical retreat ranks move like a single block. | Show units moving at different speeds and place a broken Union standard along their route. |
| `emancipation-choice` | 9 | 6 | 5 | 8 | 9 | 7.4 | The policy labels and the document identify the decision. Lincoln and Douglass face the viewer at nearly the same angle and barely interact. | Stage their eye lines across the draft and show one specific consequence preview beside each option. |
| `proclamation` | 8 | 7 | 6 | 8 | 9 | 7.6 | A distinct desk and signing motion carry the action. The signature is still much smaller than the caption implies. | Cut closer to the hand, pen and new mark, then hold on Douglass’s response. |
| `delay-cinematic` | 8 | 6 | 5 | 8 | 8 | 7.0 | The room keeps continuity with the choice, and the closed document is a useful change. The small prop and similar lighting make the delay easy to miss. | Show the draft being closed and set aside in a dedicated insert. |
| `explore-gettysburg` | 8 | 6 | 5 | 8 | 8 | 7.0 | The road, wall, and troop clusters make a readable map. The broad muted terrain leaves Little Round Top and the copse without distinct silhouettes. | Use contrasting landforms and shorter camera moves into lore cards. Show the new regiment as a clear foreground landmark. |
| `explore-gettysburg-delayed` | 8 | 6 | 5 | 8 | 8 | 7.0 | News from London gives the counterfactual a specific consequence. The missing formation is easy to miss when starting here without seeing the other timeline. | Place a visibly empty muster area beside the dispatch and explain what is missing in its card. |
| `gettysburg-choice` | 8 | 6 | 4 | 8 | 9 | 7.0 | The road gives a strong diagonal and option labels distinguish defense from attack. The same overhead view sits behind both choices. | Bring the wall or crossing into focus when the player selects the corresponding card. |
| `gettysburg-choice-delayed` | 8 | 6 | 4 | 8 | 9 | 7.0 | The missing recruits are explicit in the prompt. The nearby line is visibly thinner beside the other route. A first-time player gets no recruit count. | Point out the reduced line in the scene and preview the smaller deployment beside the option. |
| `gettysburg-hold` | 8 | 6 | 6 | 7 | 8 | 7.0 | The wall and opening deployment communicate defense. The tactical map is a useful guide, but it takes effort to connect the map shapes to the same landmarks in the field. | Match objective colors and markers in the map and live field, then frame the Angle closer when orders arrive. |
| `gettysburg-attack` | 8 | 6 | 6 | 7 | 8 | 7.0 | The angled deployment conveys a different task from the defensive branch. The opening yellow marker gives little indication where to cross or which line is under fire. | Mark the approach and crossing in the live view and tint the opposing batteries consistently. |
| `gettysburg-hold-delayed` | 8 | 6 | 6 | 7 | 8 | 7.0 | The fewer-recruits warning is clear, but the map marks the same position and never shows how much the force changed. | Include the difference in roster strength in the briefing and mark the most vulnerable part of the wall. |
| `gettysburg-attack-delayed` | 8 | 6 | 6 | 7 | 8 | 7.0 | The road and diagonal approach differ from hold. The delayed-recruitment penalty stays in the text and is barely apparent in the massed line. | Add a readable side-by-side deployment count and shorten the phone battle labels. |
| `gettysburg-lost` | 8 | 6 | 6 | 8 | 8 | 7.2 | The copse no longer blocks Lee. The one stationary foreground officer and the uniform retreat block make the loss feel staged. | Put retreating troops in the focal plane and carry a visible connection from the broken wall to the retreat. |
| `fords-intro` | 7 | 7 | 6 | 8 | 8 | 7.2 | The chandelier, curtains, and flag-draped box sell the room. Several events pass in captions. On the delayed route, the story says the fighting is over before Ford’s in 1865, then dates victory to 1866. | Add a dated transition and a dedicated delayed-route line. Give the box and actors separate establishing shots. |
| `fords-choice` | 8 | 7 | 5 | 7 | 8 | 7.0 | The three branches are concrete. Grant's Uzbek label wraps to four lines in the three-column phone layout, and neither character clearly directs attention to the box. | Use short action-first labels and a look or gesture toward the box and escort. |
| `booth` | 8 | 7 | 6 | 8 | 8 | 7.4 | The box is readable and the light dimming helps. The scene relies on narration to connect the visitor, the stage laugh and Lincoln’s reaction. | Use a brief entrance silhouette and a reaction shot, then cut away from the box on the death caption. |
| `grant-comes` | 8 | 7 | 6 | 8 | 8 | 7.4 | The guards form an unmistakable group, though they stand at the flag rail while the caption puts them outside the box in the corridor. | Stage the guard line at the approach and let Grant and Lincoln exchange a visible acknowledgment. |
| `stayed-home` | 8 | 7 | 5 | 8 | 8 | 7.2 | The breakfast props give the branch a memorable closing image. Lincoln's restrained idle gives little sense of waking up or returning to work. | Hold on the cup and plate, then let him draw a Reconstruction dispatch into frame. |
| `ending` | 8 | 7 | 5 | 8 | 8 | 7.2 | The epilogue persists. On the phone, later paragraphs sit behind an inner scroll with little cue. Both Union endings show the same theatre box and list Go to the Play, obscuring the earlier choice that changed the war. | Lead with the deciding choice, surface the nearest rewind, and carry correct branch dates into the epilogue. |

**Episode average 7.14/10 across 31 scored beats.** Clarity 7.97, 3D 6.23, motion 5.35, UI 7.81, text 8.32.

## Visible 3D objects

In the table, **Springfield** covers `intro`, `explore-springfield`, and `election-choice`. **Buyout** covers `buyout-choice`, `buyout-success`, and `buyout-refused`. **Council** covers `emancipation-choice`, `proclamation`, and `delay-cinematic`. **Sumter** covers `sumter-intro`, `sumter-choice`, and `sumter-abandoned`. **Gettysburg** covers the two explorations, two story choices, four battle layouts and `gettysburg-lost`. **Antietam** covers `antietam-battle` and `antietam-lost`. **Washington outdoors** covers Buyout, `inauguration` and `war-begins`. **Outdoor beats** refers to Springfield, Washington outdoors, Sumter, Antietam and Gettysburg. **Ford’s** covers `fords-intro`, `fords-choice`, `booth`, and `grant-comes`. Repeated instances of the same asset are grouped.

| Object | Score | Where | Problem | Fix plan |
| --- | ---: | --- | --- | --- |
| Sky and horizon haze | 6 | Outdoor beats | The peach dusk tells Springfield and Charleston apart from the flat field haze. | Set different horizon colors by time and place. |
| Cloud banks | 5 | Springfield, Sumter and distant battlefield views | The soft streaks give the sky some depth but repeat their shape. | Vary the width, height and opacity of cloud layers. |
| Distant ridges | 5 | Springfield, Sumter and battlefield horizons | Receding silhouettes separate foreground from sky. Several crests are similarly smooth. | Give each region a stronger landform profile. |
| Sun disc and reflection | 6 | Sumter | A readable dusk silhouette. The disc is hard-edged and the brown reflection is broad. | Break the highlight with wider ripples and softer falloff. |
| Tree models and distant vegetation | 5 | Springfield, Washington outdoors, Antietam, Gettysburg | Small crown and trunk shapes repeat visibly, especially across the flat field. | Mix distinct height, crown and trunk profiles. |
| Generic frame houses | 4 | Springfield, Washington outdoors, distant Charleston and Gettysburg | Blank walls, tiny windows and uniform roofs resemble a block set. | Add a small kit of eaves, porches and shutters. |
| Dirt, grass and stone ground surfaces | 5 | Outdoor beats | Battlefield textures vary in color, but roads meet fields abruptly and terrain looks painted on from above. | Blend edges, add wheel ruts, and vary foreground ground relief. |
| Ambient flecks and drifting atmosphere | 5 | Sumter, Antietam, Gettysburg | Small particles help indicate wind but are spatially uniform. | Concentrate flecks near visible sources and fade by distance. |
| U.S. flags and poles | 7 | Springfield, Washington outdoors, Sumter, Antietam, Gettysburg | High-contrast stripes orient the scene and the Sumter height changes. Distant flags still look like cards. | Keep the distinct evacuation height and animate folds that are readable at distance. |
| Confederate flags and poles | 6 | Sumter shoreline, Antietam, Gettysburg | Side colors help, but the flags are easily lost among troops and other red marks. | Put the flag in the command camera’s clear silhouette and match map colors. |
| Hotspot gems and ground rings | 6 | `explore-springfield`, `explore-gettysburg`, `explore-gettysburg-delayed` | They indicate points but lose contrast on the hill or behind the dock. | Attach a short contextual label to the nearest active marker. |
| Abraham Lincoln | 6 | Springfield, Buyout, `inauguration`, Council, Ford’s, `stayed-home` and corresponding rendered endings | The black coat and hat carry recognition. The short, broad head and simplified limbs limit character acting. | Sculpt the profile and use closer beats for his response to new information. |
| Frederick Douglass | 6 | `buyout-choice`, `buyout-success`, Council, peaceful-abolition ending | The hair makes a clear silhouette. The beard and brow have little expression. | Carve facial planes and build a distinct speaking pose. |
| Robert E. Lee | 5 | `antietam-lost`, `gettysburg-lost`, corresponding Confederate endings | Grey uniform and pale beard communicate role, but the face goes flat at gameplay distance. | Move the defeat camera closer and separate moustache and jaw shapes in the head model. |
| Ulysses S. Grant | 5 | `fords-intro`, `fords-choice`, `grant-comes`, Grant escort ending | A warm shot softens the dark silhouette enough to see the coat. The face is strongly simplified. | Give his beard a squared outline and use a less shadowed three-quarter view. |
| Civilian and inauguration attendant | 4 | Springfield street and `inauguration` | Identical hat-and-coat silhouettes and the generic attendant face give a waxwork effect. | Add varied hats, coat cuts and reactions to the event. |
| Telegraph office, sign and window bays | 7 | Springfield | The cutaway, bold period sign and warm windows are instantly readable. The building looks underfinished beyond that wall. | Add boards, corner trim and a deeper front opening. |
| Telegraph desk | 6 | Springfield | Its wide counter anchors the cutaway. The front reads as a flat slab. | Give the counter a wood grain and panel edge. |
| Telegraph key | 7 | Springfield | A clearly shaped handle and base identify the device. It stays small and static when results arrive. | Cut to the switch and animate its lever. |
| Telegraph lamp | 7 | Springfield | The warm lamp focuses attention on the device and Lincoln. It overlights the nearest face planes. | Soften the falloff and shade the near side of the lamp. |
| Telegraph papers | 6 | Springfield | The paper stack is visible under the lamp. The result is delivered by caption without a corresponding paper action. | Let the player see the telegram move into Lincoln’s hand. |
| Telegraph poles and overhead wires | 5 | Springfield | Crossarms and wire establish a line through the town. The foreground pole divides Lincoln’s phone framing. | Move the nearest pole out of the portrait camera’s core. |
| Springfield Old State Capitol | 6 | Springfield | Dome reads from the town orbit. The facade is recessed in the opening. | Add cornice depth and frame it cleanly during the lore card. |
| Lincoln home and picket fence | 6 | `explore-springfield` | The design is residential and distinct close up. Small trim detail is lost from the town camera. | Add porch and fence shadows and tighten its close-up. |
| Plank sidewalks and Springfield streets | 5 | Springfield | Board seams register in the foreground. Straight edges make the grid feel empty. | Add uneven spacing, curb clutter and ruts. |
| Great Western depot and station sign | 6 | `explore-springfield` depot card | The sign and platform help. It competes with surrounding roofs at distance. | Give the canopy a longer, recognizable profile and keep it in the initial orbit. |
| Great Western locomotive | 6 | `explore-springfield` depot card | Engine silhouette is distinct on inspection, but small in wide views. | Put the engine closer to the lore camera and add restrained steam. |
| Rails and sleepers | 5 | `explore-springfield` | They lead across town, with weak contrast at dusk. | Add ballast texture and retain a thin highlight on the close rail. |
| Town campfires | 5 | Springfield | Ember light breaks, visible as very small orange accents. | Add localized ground light and fewer isolated particles. |
| Capitol facades, wings and porticos | 6 | Buyout, `inauguration`, `war-begins`, peaceful-abolition ending | The large colonnade identifies the location. Flat, broad white faces and black apertures look like a miniature shell. | Deepen window reveals, soften shadows and add period stone trim. |
| Unfinished dome, timber supports and lift | 6 | Washington outdoor wide views, especially `war-begins` | The open ribs are readable in the mobilization shot and cropped during the oath. | Give the historical detail a separate reveal angle. |
| Inauguration steps, lectern and oath book | 6 | `inauguration` | They turn the scene into an oath tableau, with a very small book and rigid second figure. | Add an insert showing the hand and book together. |
| Pennsylvania Avenue and camp lawn | 5 | Buyout, `inauguration`, `war-begins` | The avenue provides an axis but the lawn and turf edge are too geometric. | Add wear under camp traffic and a graduated margin. |
| Union camp tents and pennants | 6 | `war-begins`, Washington outdoor angles | White canopies establish a camp. Repeated shapes form a regular grid. | Add supply stacks and vary spacing and tent silhouettes. |
| Union volunteers and retreat formations | 5 | `war-begins`, `antietam-lost`, Gettysburg exploration, choice and defeat views | Their formation silhouettes make retreat and muster readable. Each group translates as a block with little gait variation. | Stagger movement and pace within each group. |
| Confederates in static Gettysburg ranks | 5 | `explore-gettysburg`, `explore-gettysburg-delayed`, `gettysburg-choice`, `gettysburg-choice-delayed` | Distant rows signal opposite sides but look almost interchangeable at scale. | Give the far formation a clear marque and aim a lore camera along it. |
| Council table | 7 | Buyout, Council, `stayed-home` and corresponding endings | Its writable surface gives the characters a shared focal point. | Add edge wear and stronger contact shadows where the props sit. |
| Contract, dispatch and Proclamation papers | 6 | Buyout, `emancipation-choice`, `proclamation` and peaceful-abolition ending | Several document states read like similar rectangles, and the signature is tiny. | Give each document a distinct fold or seal and show the signature in an insert. |
| Closed folio | 7 | `delay-cinematic` | The green bound cover distinguishes the delayed branch when the desk is visible. | Show the draft going into the folio. |
| Candle and holder | 6 | Buyout, Council and home views | The period light makes the tabletop readable. Its flame is oversized at some angles. | Reduce flame scale and soften nearby light. |
| Inkwell | 6 | Buyout and Council | The dark cylinder grounds the document but looks generic. | Add a cap, lip and distinct glass highlights. |
| Signing quill | 5 | `buyout-refused`, `proclamation` | The hand movement helps, but the slim tool is very small in the default frame. | Match its tip to the paper and let the camera see the stroke. |
| White House council interior, rug and wood floor | 7 | Council, `stayed-home`, home ending | Warm windows and dark green walls give the room an identity. Baseboards, boards and rug have limited texture scale. | Layer material roughness, give shadows more depth and use a deliberate color split. |
| Council windows, mantel and portrait | 7 | Council, `stayed-home`, home ending | The back wall reads as furnished. The windows are bright rectangles and compete with faces. | Reduce window luminance and balance it with table light. |
| Breakfast cup | 6 | `stayed-home`, home ending | A visible cup-shaped accent makes the desk feel lived in. | Give its handle a stronger silhouette. |
| Breakfast plate and egg | 6 | `stayed-home`, home ending | The table setting makes the ending specific. The egg is small at the wide default angle. | Use a short table insert timed to the caption. |
| Fort Sumter masonry, casemates and courtyard | 7 | Sumter and peaceful-secession ending | Brick and windows at a convincing scale sell the site. The geometry still has long uninterrupted bands. | Add scars, coping and chipped casemate edges around focal points. |
| Fort foundation and rock edge | 6 | Sumter and peaceful-secession ending | The rocks ground it in the harbor. They look uniformly distributed. | Cluster varied rock shapes where waves meet the base. |
| Charleston water and foam strokes | 6 | Sumter and peaceful-secession ending | The water is less mirror-like. Straight foam marks break the scale at close range. | Curve and dissolve the foam along the shoreline. |
| Relief vessels | 7 | Sumter and peaceful-secession ending | Hull, mast and tan sails provide a strong scale cue. The sails stay rigid during the departure. | Add cloth response and a directional wake to make motion obvious. |
| Offshore banks and battery earthworks | 5 | Sumter | Terrain gives the artillery places to sit, but they blend into distant low strips. | Add a readable silhouette or a dedicated source-of-fire shot. |
| Bombardment flash, shell, and impact smoke | 6 | `sumter-choice`, later `sumter-intro` | The effects distinguish bombardment from evacuation. Distant flashes are easy to miss at gameplay framing. | Time the first shot to the story and use a stronger, brief local light. |
| Miller’s corn rows | 6 | `antietam-battle`, `antietam-lost`, Antietam defeat ending | Yellow rows are identifiable in the defeat view. Grid spacing and the hard border stay obvious. | Break edge rows and vary crop height. |
| Dunker Church | 6 | `antietam-battle`, `antietam-lost`, Antietam defeat ending | Bright wedge and roof anchor the field. Trim disappears at the current camera height. | Frame the church as a landmark and add a whitewash texture at close range. |
| Sunken Road and earth banks | 5 | `antietam-battle`, `antietam-lost` | The brown line is visible but its depth is hard to read. | Add a stronger elevation cut and silhouettes against the berm. |
| Antietam Creek | 6 | `antietam-battle`, `antietam-lost` wide angles | The blue strip separates the right edge of the field from the center. Bank shape is still regular. | Build more varied banks and a calmer shallow-water edge. |
| Burnside’s Bridge | 6 | `antietam-battle` wider angles | The stone crossing sits in the periphery and misses the default battle frame. | Bring the bridge into a tactical camera insert and mark the crossing. |
| Split-rail fencing | 6 | Antietam and Gettysburg | It makes the roads and fields legible. Repeat spacing hides gaps. | Model obvious crossing points and add worn or broken rails. |
| Cemetery Ridge stone wall and Angle | 7 | Gettysburg and Gettysburg defeat ending | Its jog cleanly marks the defensive position. It gets buried behind briefings and live ranks. | Keep the bend in a consistent screen position and highlight it when relevant. |
| Gettysburg copse and orchard | 6 | Gettysburg | Small grouped crowns visibly mark the near wall. Far trees still form a flat row. | Vary canopy shapes and build a stronger distinction between copse and treeline. |
| Little Round Top and nearby hills | 5 | Gettysburg | The shape is readable at the closer vantage. At overview scale it blends into other mounds. | Give named heights consistent profiles and contrasting material. |
| Emmitsburg Road | 6 | Gettysburg | The diagonal communicates direction well. Sharp unblended edges give it a strip-like look. | Add a crown, ruts and dirt-to-grass transition. |
| Gettysburg seminary and cupola | 6 | Gettysburg | The red building adds a convincing far landmark. The cupola is tiny from the decision view. | Use a less obscured cut-in when the seminary card opens. |
| Cemetery Hill gatehouse | 5 | Gettysburg wide angles | The brick structure sits in the far silhouette and lacks a strong profile. | Deepen the gate opening and trim or move it out of the critical focal area. |
| Gettysburg dispatch stand and guard | 5 | `explore-gettysburg-delayed`, `gettysburg-choice-delayed` | This branch adds a grounded object, but it is easy to overlook beside a broad wall view. | Place the dispatch in the lore shot and animate the messenger. |
| Field guns and carriages | 6 | Sumter, Antietam and Gettysburg battle layouts | Spokes and barrel silhouette read as artillery. Their targeting function is weak near the UI. | Make active batteries recoil and identify their lane. |
| Battle infantry and muskets | 5 | All five battle configurations | Dense blue and grey ranks establish the battle. At overview scale the soldiers read as dots and repeated block shapes. | Lower the live camera and add unit silhouette and formation variation. |
| Battle rifle skirmishers | 5 | All five battle configurations | The long weapons merge with line infantry at default zoom. | Move skirmishers into a separate visible line and vary poses. |
| Battle cavalry and mounts | 5 | All five battle configurations | A longer silhouette separates the mounted assets, though head, rider and mount merge from above. | Strengthen the horse profile and animate rider weight shifts. |
| Objective marker | 6 | All five battle configurations | The yellow ground ring orients the action. The map gives it no matching place name. | Carry the map’s landmark label into the field. |
| Formation standards | 6 | All five battle configurations | Standards show where ranks form, but they can disappear among the soldiers. | Raise important flags above the group and preserve side colors. |
| Fix Bayonets charge highlights | 5 | Active Gettysburg hold views | Cyan trails clearly show affected troops. Their saturated color breaks the scene’s muted palette. | Use shorter, less saturated chevrons to retain readability. |
| Gunfire smoke, artillery impacts and field haze | 6 | Live battles | The effects make converging formations legible, but units disappear behind the densest pale bursts and the impact scale is inconsistent. | Use shorter-lived, translucent groups around the active engagement. |
| Ford’s theatre walls, stage floor and gold mouldings | 7 | Ford’s and theatre endings | Red walls, wood and gold trim create a coherent palette. Long planes and uniform trim still reveal the box-like shell. | Add layered panelling and vary material sheen near footlights. |
| Stage deck and painted landscape flat | 7 | Ford’s and theatre endings | The painted scene reads through warm footlights. The stage is empty during narration about a comic performance. | Add actors or silhouettes and a small set of stage props. |
| Proscenium and pleated curtains | 7 | Ford’s and theatre endings | The pleats and valance have visible depth. The folds repeat too evenly. | Break the fold spacing and add heavier overlap on the gathered curtains. |
| Footlight row and housings | 7 | Ford’s and theatre endings | The small lamps outline the stage. The rhythm remains conspicuously even. | Add restrained variation and light spill on the boards. |
| Presidential box canopy, rug, chair and balustrade | 7 | Ford’s and theatre endings | Rail, chair and canopy define a real box. The guards are bunched into the seat area. | Use the entrance and move the camera to show a logical guard line. |
| Flag drapery on the presidential box | 7 | Ford’s and theatre endings | The stripes mark the box even on a narrow screen. The rectangles are stiff. | Use cloth with visible folds. |
| Framed portrait below the theatre box | 6 | Ford’s and theatre endings | It reads as a framed image at a closer angle. Its subject is tiny. | Use a more readable portrait shape and give it a clear view. |
| Dress-circle platform and rail | 6 | Ford’s wide views | Gold balusters imply a separate tier. It is peripheral and dark at ordinary camera height. | Use a brief audience shot from the dress circle. |
| Orchestra seat rows | 6 | Ford’s wide views | Seat backs and a central aisle establish the room. Repeat spacing looks mechanical. | Use wood and upholstery details and make empty seats legible. |
| Theatre audience extras | 5 | Ford’s wide views | Block-like spectators remain visually uniform. | Vary posture and hats and give the crowd a readable reaction cue. |
| Gaslight chandelier | 7 | Ford’s wide views | The narrow metal ring and separate lights provide a strong high silhouette. The light is evenly spaced and stiff. | Vary flame output and hang the fixture on a more legible support. |
| Box escort troopers | 6 | `grant-comes`, Grant escort ending | Four uniforms produce a strong branch silhouette. Side-by-side idle poses look like display figures. | Stagger foot placement and show them turning toward the entrance. |
| Visitor model used for Booth | 4 | `booth` second caption and assassination endings | The dark hat and neutral proportions provide little identity. | Build a recognizable Booth model and entrance silhouette. |

## Character likeness

Target 9/10 for an unmistakable face in the scene. Round 1’s shared sculpt studies scored Lincoln 8, Douglass 8, Lee 7 and Grant 7. Round 2’s scene models have simpler facial geometry, with the biggest loss of individual structure on Lincoln. The Round 1 scores came from a dedicated review page, so framing and lighting also differ. [Round 1 likeness studies](../codex-r1/likeness.md) The supplied reference files for Douglass, Lee and Grant are stylized face textures. Lincoln’s reference has a more realistic painted face with much stronger cheek and brow structure.

| Character | Beats | Likeness | Problems | Fix plan |
| --- | --- | ---: | --- | --- |
| Abraham Lincoln | Springfield, Buyout, `inauguration`, Council, Ford’s, `stayed-home` and their endings | 5 | The stovepipe and jaw beard read in the normal shots. The oval eye and brow shapes look like two pairs of eyes. The short face loses the long nose, cheek hollows and uneven brow. | Lengthen the middle face and jaw and define the cheek hollow and protruding nose. Keep the upper lip clean. [Portrait](../../../public/images/chapters/lincoln-era/faces/abraham-lincoln.webp) · Scene close-up |
| Frederick Douglass | `buyout-choice`, `buyout-success`, Council and peaceful-abolition ending | 6 | White hair and beard recognize the character at a glance. Hair reads as stacked lobes. Pale brows and a broad solid beard obscure the dark brow, separate moustache and lips in the reference. | Shape a continuous grey mane, widen the nose and separate the moustache. [Portrait](../../../public/images/chapters/lincoln-era/faces/frederick-douglass.webp) · Scene close-up |
| Robert E. Lee | `antietam-lost`, `gettysburg-lost` and their endings | 5 | The pale beard and uniform carry identification. The sculpt drops the distinct moustache and blue eyes from the reference. The beard is a single geometric mass. | Define the wide white beard, moustache and lighter under-eye planes. [Portrait](../../../public/images/chapters/lincoln-era/faces/robert-e-lee.webp) · Scene close-up |
| Ulysses S. Grant | `fords-intro`, `fords-choice`, `grant-comes` and Grant escort ending | 5 | Army blue and the brimmed cap distinguish the figure. The low light and spherical facial forms flatten the distinctive straight nose, stern brows and squared beard. | Build a squared beard, straight nose and heavy individual brow, then light the face from the stage side. [Portrait](../../../public/images/chapters/lincoln-era/faces/ulysses-s-grant.webp) · Scene close-up |
| John Wilkes Booth | `booth` · second caption | — | The staging uses the generic visitor as the box intruder. The episode supplies four face references, and Booth has no portrait file. | Add a Booth reference and a dedicated silhouette and likeness for the entrance. Scene close-up |

## Top 10 fixes for this episode

1. **Make battle outcomes and tactical events reachable.** Reproduce each path with the shipped formation presets. Tune Antietam and the offensive Gettysburg variants so a poor command plan can lose and low-morale prompts can trigger before resolution. `src/experience/scripts/lincolnEra.ts`, `src/experience/battle/deployment.ts`, `src/experience/battle/battleSim.ts`.
2. **Carry the emancipation decision into the postwar timeline.** Give the delayed branch its own dated transition, when Lee surrenders, and a Ford’s Theatre setup consistent with the branch’s 1866 end date. `src/experience/scripts/lincolnEra.ts`, `src/locales/en/experience/lincoln-era.json`, `src/locales/uz/experience/lincoln-era.json`, `src/locales/ko/experience/lincoln-era.json`.
3. **Connect the briefing map to the field.** Label the road, bridge, stone wall and crossing in both views. Bring the camera nearer to the relevant formation on tactical prompts and show the delayed army’s lost recruits as a count. `src/experience/battle/DeploymentMap.tsx`, `src/experience/battle/deployment.ts`, `src/experience/director/CameraDirector.tsx`, `src/experience/world/civilwar/fields.tsx`.
4. **Keep mobile orders and context readable during combat.** Stack actions when labels wrap, reserve a stable space for morale and add a distinct visual cue when the player’s order connects. `src/experience/ui/Overlay.tsx`, `src/styles/index.css`, `src/experience/battle/BattleView.tsx`.
5. **Give the four likenesses individual facial structure.** Use the supplied portraits to define jaw, brows, moustache and beard shape. Keep the unified low-poly style and reserve clear, three-quarter views for important reactions. `src/experience/world/civilwar/figures.tsx`, `src/experience/scripts/lincolnEra.ts`.
6. **Stage the actions in the captions.** Show the telegram arriving, the proclamation being set aside or signed, and the change at Booth’s entrance. Put Grant’s guards at the approach and give the stage a visible performance. `src/experience/world/civilwar/staging.tsx`, `src/experience/world/civilwar/theatre.tsx`, `src/experience/scripts/lincolnEra.ts`.
7. **Show the consequence of a choice before confirmation.** Make the required selection explicit, pull the active description up to its option, and shift the sample battlefield view toward the selected deployment. `src/experience/ui/Overlay.tsx`, `src/styles/index.css`, `src/experience/director/CameraDirector.tsx`.
8. **Make replay start with the decision that mattered.** Expose the strongest causal choice and a direct rewind on the ending dock. Initialize the default ending environment correctly on its direct URL. `src/experience/ui/Overlay.tsx`, `src/experience/ui/GameLayer.tsx`, `src/pages/Experience3D.tsx`, `src/experience/store.ts`, `src/styles/index.css`.
9. **Improve foreground materials where the camera can see them.** Vary stage trim, soften interior window light, blend Charleston foam into the water, and add terrain relief at roads and embankments. `src/experience/world/civilwar/textures.ts`, `src/experience/world/civilwar/theatre.tsx`, `src/experience/world/civilwar.tsx`, `src/experience/world/civilwar/fields.tsx`.
10. **Edit long mobile copy and literal translations.** Shorten the three Ford’s options, simplify the long oath passages, and keep region names consistent between the lore cards and the battle orders. Preserve the Uzbek modifier letters in all copy. `src/locales/en/experience/lincoln-era.json`, `src/locales/uz/experience/lincoln-era.json`, `src/locales/ko/experience/lincoln-era.json`.

## Comparison with Round 1

- Captions now wait for a Continue action. The battle briefing adds a map and an explanation of each order, and the active state has result and retry components. This addresses the former caption timing and briefing complaints.
- The lower flag at Sumter, the White House desk, the clear defeat framing at Gettysburg and the painted stage at Ford’s are visible improvements. The old expedition-wide photo-on-toy character mismatch has been replaced by coherent low-poly models.
- The revised Uzbek Sumter sentences are present in the running build. The Korean Antietam narration source now says “그의 병사들에게 환호를 보냅니다.”
- Round 1 recorded defeats and all three low-morale prompts across the five fights. Round 2 reproduced defeats only on the two Gettysburg hold routes. The three missing prompts and the Antietam defeat ending are the clearest gameplay regressions in the tested routes.

## Route inventory

Cinematic and exploration transitions were inventoried from `src/experience/scripts/lincolnEra.ts`. The scene table contains every beat, including the shared `ending` beat.

| Route point | Branches and destinations |
| --- | --- |
| Opening | `intro` → `explore-springfield` → `election-choice`. Optional lore `home`, `telegraph`, `capitol`, `train`. Advance card `decide`. |
| `election-choice` | `hold-firm` → `inauguration` → `sumter-intro`. `buyout-plan` → `buyout-choice`. |
| `buyout-choice` | `gradual` → `buyout-success` → peaceful abolition. `immediate` → `buyout-refused` → `sumter-intro`. |
| `sumter-choice` | `sumter-intro` leads here. `resupply` → `war-begins` → `antietam-battle`. `let-go` → `sumter-abandoned` → peaceful secession. |
| `antietam-battle` | Victory → `emancipation-choice`. Defeat → `antietam-lost` → Antietam defeat ending. |
| `emancipation-choice` | `sign` → `proclamation` → `explore-gettysburg`. `delay` → `delay-cinematic` → `explore-gettysburg-delayed`. |
| Both Gettysburg explorations | `round-top`, `copse`, `seminary`, plus `usct` after signing or `london` after delay. Advance card `ridge` leads to the corresponding Gettysburg choice. |
| `gettysburg-choice` | `hold-ridge` → `gettysburg-hold`. `attack-first` → `gettysburg-attack`. |
| `gettysburg-choice-delayed` | `hold-ridge` → `gettysburg-hold-delayed`. `attack-first` → `gettysburg-attack-delayed`. |
| All four Gettysburg battles | Win → `fords-intro` → `fords-choice`. Defeat → `gettysburg-lost` → Gettysburg defeat ending. |
| `fords-choice` | `go` → `booth` → Union restored or Union without freedom. `grant-escort` → `grant-comes` → Grant escort world. `stay` → `stayed-home` → Lincoln lives. |

| Tactical configuration | Every authored trigger and option ID |
| --- | --- |
| Antietam | `cornfield` at 10 s (`artillery-corn`, `charge-corn`), `reserve` at 32 s (`commit-reserve`, `hold-reserve`), `ap-hill` below 50% Union morale (`burnside-bridge`, `rally-colours`). |
| Gettysburg Hold and Hold Delayed | Each has `cannonade` at 8 s (`cease-fire`, `duel`), `the-angle` at 30 s (`plug-gap`, `flank-fire`), `line-wavers` below 50% Union morale (`hancock`, `reserves-up`). |
| Gettysburg Attack and Attack Delayed | Each has `cannonade` at 8 s (`double-quick`, `counter-battery`), `the-angle` at 30 s (`plug-gap`, `flank-fire`), `line-wavers` below 50% Union morale (`hancock`, `reserves-up`). |

## Localization checks

- EN, UZ and KO all use the same script IDs. Episode string keys have full structural parity. Browser reads covered 44/44 captions in each language, selected option details and optional lore cards. I found no displayed i18n keys or English prose in the localized UI samples.
- The captured Uzbek copy uses U+02BB for `oʻ` and `gʻ` and U+02BC for `ʼ`. The recorded UI text contains no straight apostrophe, backtick or smart-quote substitute inside Uzbek words. The measured mobile panels stayed within the viewport horizontally.
- The Uzbek Sumter introduction now reads “yulduz va chiziqlar tushirilgan AQSh bayrogʻi” and says that the relief ship is carrying food. In the oath sequence, “Gumbaz qurilishi butun urush davomida davom etadi” still repeats “davom.” “Gumbaz qurilishi urush tugaguncha toʻxtamaydi” is easier to read aloud.
- Korean’s oath slide is especially dense. “반드시 그러하듯이” breaks the order of a long sentence about the “mystic chords of memory.” Break it into two spoken clauses. Lee’s Antietam retreat now shows “그의 병사들에게 환호를 보냅니다” in the browser.
- The 390 px Uzbek Ford’s Theatre option “Grantdan baribir kelishini soʻrang” fits in four lines. The surrounding card remains usable. On the closing screen, epilogues can require an inner scroll above the action row.
- A direct Uzbek visit to `?beat=ending` displayed the historical final text over the empty Springfield telegraph office. The browser result for a routed ending is counted separately. Direct ending capture

## Browser battle and ending outcomes

| Battle | Win | Defeat |
| --- | --- | --- |
| `antietam-battle` | **Victory** · `emancipation-choice` · antietam-battle-win-result-en-mobile.png | Unreproduced. No route found in the tested candidate plans. |
| `gettysburg-hold` | **Costly victory** · `fords-intro` · gettysburg-hold-win-result-en-mobile.png | **Defeat** · `gettysburg-lost` · gettysburg-hold-defeat-result-en-mobile.png |
| `gettysburg-attack` | **Victory** · `fords-intro` · gettysburg-attack-win-result-en-mobile.png | Unreproduced. No route found in the tested candidate plans. |
| `gettysburg-hold-delayed` | **Costly victory** · `fords-intro` · gettysburg-hold-delayed-win-result-en-mobile.png | **Defeat** · `gettysburg-lost` · gettysburg-hold-delayed-defeat-result-en-mobile.png |
| `gettysburg-attack-delayed` | **Victory** · `fords-intro` · gettysburg-attack-delayed-win-result-en-mobile.png | Unreproduced. No route found in the tested candidate plans. |

The two defensive Gettysburg fights produced both a defeat and a costly victory. The Antietam and Gettysburg attack fights produced victories in the browser. In a separate deterministic planning pass, 64 candidate plans per configuration also found no defeat for those three. A further 224 plans each varied bayonet-charge timing across tactic combinations. Their lowest Union morale values were 70% at Antietam, 69% on Gettysburg Attack, and 65% on Gettysburg Attack Delayed. The missing events were `ap-hill` at Antietam and `line-wavers` in both Gettysburg attack layouts. All three require morale below 50%. Both options in each of the other twelve prompts were clicked. This is evidence of a balance regression from Round 1 and covers the tested plans. Battle result log · Extended planning pass

| Ending variant | Required route state | Round 2 browser evidence |
| --- | --- | --- |
| `peaceful-abolition` | Border States first | ending-peaceful-abolition-en-mobile.png |
| `confederacy-peaceful` | Evacuate Sumter | ending-confederacy-peaceful-en-mobile.png |
| `confederacy-antietam` | Lose Antietam | Defeat fixture for visual review · ending-confederacy-antietam-fixture-en-mobile.png |
| `confederacy-wins` | Lose a Gettysburg configuration | ending-confederacy-wins-en-mobile.png |
| `lincoln-survives` | Stay at the White House | ending-lincoln-survives-en-mobile.png |
| `lincoln-survives-grant` | Ask Grant to come | ending-lincoln-survives-grant-en-mobile.png |
| `union-delayed` | Delay the Proclamation, win Gettysburg, go to the play | ending-union-delayed-en-mobile.png |
| `union-restored` | Sign the Proclamation, win Gettysburg, go to the play | ending-union-restored-en-mobile.png |
