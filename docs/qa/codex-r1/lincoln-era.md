# `lincoln-era` — A House Divided

Round r1 · December 2, 2026 KST · Local production preview at `http://127.0.0.1:4310/experience/lincoln-era` · Chromium 159.0.8154.6 with software WebGL

## Coverage and evidence

| Check | Browser result |
| --- | --- |
| Start to ending | 1/1 complete player path. Start → Springfield → Offer to Buy Freedom → Gradual, with Border States First → The Great Compromise. Replayed from Start in the follow-up. |
| Beats reached | **31/31** beats, including the shared ending screen. |
| Story choices | **7/7** decision screens and **15/15** options clicked. |
| Exploration | **12/12** optional district and battlefield cards opened. The Springfield advance was exercised on the full path. Both Gettysburg variants were advanced through the Stone Wall control. |
| Battles | **5/5** played to an outcome. Every configuration reached a win and a defeat. The game counts a pyrrhic win as advancement. |
| Tactical choices | **15/15** prompts appeared and **30/30** options were selected across battle runs. |
| Endings | **8/8** variant IDs reached in play, represented by five named worlds. Each ending was recorded in the browser’s discovery list after its route. |
| Languages | **31/31** beats checked in each of EN, UZ and KO at 390 × 844. The earlier text pass captured all **44/44** cinematic captions and **12/12** optional lore cards per locale. Tactical actions and all alternate epilogues were exercised in EN. |
| Desktop screenshots | **31/31** EN beats captured and reviewed at 1280 × 800. Battle briefings have separate active-field frames. The shared ending was recaptured through a player route. |
| Mobile screenshots | **7/7** story choices, **5/5** battle briefings, **15/15** live tactical prompts and **8/8** routed endings at 390 × 844. The captures show the live scene behind the UI. |

Title screen · Start-to-ending log · Story choices · Korean text · Uzbek text · English text · Desktop capture logs · Mobile capture log · Screenshot directory

**Browser console.** The local HTML and production chunks returned HTTP 200. The experience bundle was `Experience3D-CxB12KaZ.js`. Chromium reported repeated WebGL driver warnings for `GPU stall due to ReadPixels`. The initial desktop sweep also logged Playwright readiness and screenshot timeouts. The timing and screenshot failures occurred in the supplied software browser. The recovery pass rendered the missing scenes with paced draws. The captured successful passes logged zero app console errors, uncaught page exceptions or failed HTTP requests. Native hardware-accelerated performance was outside this run. Initial paced desktop pass · Desktop recovery pass

Desktop screenshots use the production scene and camera, the app’s low quality tier and, on recovery captures, a 0.72× internal framebuffer. Motion grades use visible camera moves, ambient effects, and early, middle and late battle frames. Battle retries kept the shipped simulation, decisions and outcome logic and used fixed 50 ms steps with on-demand draws. The earlier locale pass suppressed graphics draws and batched typewriter ticks. These conditions support staging and controls review. Player-device frame rate remains unmeasured.

The three episode dictionaries each have the same 336 keys. The browser reads exposed no raw keys in the inspected text. Uzbek episode and shared HUD strings used `oʻ`, `gʻ` and `ʼ` where needed. The wording issues below concern idiom and grammar.

## Combat and ending results

| Battle beat | Win | Defeat | Browser evidence |
| --- | --- | --- | --- |
| `antietam-battle` | Yes | Yes | Charge Through the Corn and Hold Burnside’s Bridge advanced to Emancipation. A later Steady the Line run reached the 32 s reserve prompt, and each reserve option was clicked in a separate run. |
| `gettysburg-hold` | Yes | Yes | After Antietam and signing, Plug the Gap ended in defeat. Hit Them in the Flank on the repeated route advanced to the theatre. |
| `gettysburg-attack` | Yes | Yes | Fix Bayonets, Double-Quick Across the Field and Hit Them in the Flank advanced to the theatre. Bring Up the Guns First with Push Through ended in defeat. |
| `gettysburg-hold-delayed` | Yes | Yes | With the delay flag earned at the White House, Duel Their Batteries, Hancock Rides the Line and Hit Them in the Flank reached Ford’s Theatre. The earlier delay-flag playthrough confirmed defeat. |
| `gettysburg-attack-delayed` | Yes | Yes | A Steady the Line run with Double-Quick, Call Up the Reserves and Hit Them in the Flank advanced. The earlier attack ended in defeat. |

Tactical runs · Routed mobile runs · Antietam active field · Gettysburg active fields · Earlier combat results

The earlier engine probe reached all 15 prompts. The delayed attack won in 1 of its 64 tested combinations. Engine probe

| Ending variant | Browser route | Evidence |
| --- | --- | --- |
| `peaceful-abolition` | Start → compensated buyout → gradual | Mobile |
| `confederacy-peaceful` | Let the South Go in Peace at Sumter | Mobile |
| `confederacy-antietam` | Defeat at Antietam | Mobile |
| `confederacy-wins` | Defeat at Gettysburg | Mobile |
| `lincoln-survives` | Stay at the White House | Mobile |
| `lincoln-survives-grant` | Ask Grant to Come After All | Mobile |
| `union-delayed` | Antietam win → Wait. It Is Too Soon → hold at Gettysburg → win → Go to the Play | Mobile |
| `union-restored` | Win Pickett’s Charge → Go to the Play | Desktop · Mobile |

## Scene scoring

Scores weight the five dimensions equally. Clarity and text carry forward the verified first-pass findings. The UI scores include 390 px and desktop framing, text contrast and control placement. Motion grades reflect visible changes and staging across captured frames.

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `intro` | 6 | 5 | 5 | 6 | 8 | 6.0 | Skip is the only explicit control during typing. Four long captions precede the first interaction. The dusk silhouette reads, but the glide ends with the Capitol dome filling the frame. The telegraph office has no visual emphasis. Desktop · Wide shot | Add a focusable Reveal / Next button and shorten the first caption. Cut from the skyline to a lit telegraph office and match the first caption to the office reveal. |
| `explore-springfield` | 8 | 5 | 5 | 6 | 8 | 6.4 | The bottom list opened all four stories. “The President-Elect” names a person without signalling the secession decision. Town silhouettes and pulsing gems orient the player. The President-Elect hotspot overlaps Lincoln’s nameplate, and the railroad is outside the initial view. Opening its card pulls the camera back and bunches five labels near the center. Desktop · Railroad card | Rename the primary action to “Decide how to respond to secession.” Put the nameplate and hotspot on separate anchors and lead the camera toward the depot when its card opens. |
| `election-choice` | 8 | 5 | 3 | 6 | 8 | 6.0 | Cards fit at 390 px. The first label covers one promise while the prompt asks about a broader compromise. The top hat and flag sell the era. Lincoln’s rigid raised hand and realistic face texture sit awkwardly on the rounded toy-like body. The mobile crop pushes him to the left edge. Desktop · Mobile | Name the options by the policies Lincoln is choosing between. Use a unified stylized face and animate a listening pose with visible head and hand changes. |
| `buyout-choice` | 8 | 4 | 3 | 5 | 8 | 5.6 | Six lines of prominent text on mobile compete with the two actionable offers. Lincoln and Douglass stand in a rigid front-facing row between the Capitol and text. The crop cuts off the scaffolding. At 390 px both nameplates run offscreen and the prompt sits over the faces. Desktop · Mobile | Put the cost in a short context line and lead with the choice of timing. Compose a three-quarter two-shot with distinct eyelines and animate the exchange. |
| `buyout-success` | 7 | 4 | 4 | 5 | 9 | 5.8 | The narration makes the human cost clear, but the outcome unfolds in long automatically replaced blocks. The camera pulls out to the Capitol. The two nameplates collide and the caption covers both speakers. There is no visible response to the agreement. Desktop | Hold the Douglass line until the player advances it. Keep the speakers above the caption, then cut to Douglass for his final line. |
| `buyout-refused` | 7 | 4 | 4 | 6 | 8 | 5.8 | The destination becomes clear only at the end of the second caption. The Capitol fills most of the pullback and the lone figure disappears behind the caption. The rejected offer has no visual beat. Desktop | End on a persistent “Continue to Fort Sumter” action. Show the refusal as a telegram or dispatch, then pan to Lincoln’s reaction. |
| `inauguration` | 7 | 5 | 4 | 6 | 8 | 6.0 | Four captions use the same treatment for the oath, Baltimore and the unfinished dome. The ribs and hoist make the unfinished dome recognizable. The captured crane move makes the oath read as an architectural tour. Desktop | Give the oath a distinct staging cue and shorten the lead-in. Hold a stair-level oath tableau before the crane reveals the dome under construction. |
| `sumter-intro` | 7 | 5 | 6 | 6 | 6 | 6.0 | Uzbek “Yulduzli-yoʻl-yoʻl bayroqni hilpiratmoqda” and “faqat oziq-ovqat olib kemasi kelmoqda” read awkwardly. The glide across the harbor and into the brick courtyard is legible. A hot reflection and oversized, bead-like shells distract from the fort. Desktop | Use “yulduz va chiziqlar tushirilgan AQSh bayrogʻi” and rewrite the relief-ship sentence. Reduce the glare, shrink shells and introduce the shoreline batteries before their first volley. |
| `sumter-choice` | 8 | 5 | 5 | 7 | 8 | 6.6 | Both options fit on mobile. Washington’s order is obscured by the “Defend the Flag” phrasing. Brickwork and the fort silhouette ground the choice. Bright projectile beads read as floating lights, and the relief ship is outside the decision frame. Desktop · Mobile | Label the order “Resupply Fort Sumter” and put the political consequences below. Frame fort and fleet together and shorten the visible shell trails. |
| `sumter-abandoned` | 7 | 4 | 4 | 6 | 8 | 5.8 | The time jump from evacuation to recognition is delivered as a second caption without a date card. The aerial pullback still shows the raised U.S. flag and active shell effects while the caption describes an evacuation. Desktop | Give the evacuation and diplomatic recognition distinct beats within the scene. Give this beat a flag-lowering and departure cue, and stop the bombardment effects on this branch. |
| `war-begins` | 6 | 5 | 4 | 6 | 7 | 5.6 | Four captions cover roughly 18 months before the next interaction. Camp tents and a street crowd establish mobilization. The bird’s-eye cut turns the Capitol lawn into a miniature and leaves the named events to captions. Desktop | Use a short dated transition from Sumter to Antietam. Use a ground-level march past the tents, then connect it to a dated map move toward Antietam. |
| `antietam-battle` | 5 | 5 | 6 | 5 | 7 | 5.6 | An objective and a start button fit the phone. The three live commands appear without their effect descriptions, and the targeting hint uses desktop wording. Formations converge and powder puffs make the first volleys visible. Tall-view soldiers are tiny, and the bridge and tactical landmarks sit outside the action area. Mute overlaps the left morale bar. Desktop · Active field · Mobile | Teach morale and orders before the drums. Give mobile an explicit tap-to-aim and cancel flow. Move the default view down and mark the active landmark. Place the mute control clear of both meters. |
| `antietam-lost` | 6 | 4 | 4 | 6 | 6 | 5.2 | The defeat became apparent in narration after the HUD disappeared. Korean “그의 병사들을 환호합니다” has an incorrect particle. Lee gestures alone on a clean lawn, then shrinks to a dot as the camera pulls back. The field shows no visible retreat. Desktop | Keep a defeat summary until Continue. Use “그의 병사들에게 환호를 보냅니다.” Keep departing Union ranks or a routed formation behind Lee during the first line. |
| `emancipation-choice` | 8 | 4 | 3 | 5 | 8 | 5.6 | Both options fit, but the long prompt pushes the policy labels low. The tradeoff needs the supporting paragraph. Lincoln and Douglass are readable, but they stand in front of the White House with the same posed gestures as the buyout scene. The desktop frame places the decision outside. On the phone Lincoln’s nameplate clips and the draft text overlaps both heads. Desktop · Mobile | Put the immediate and deferred policy outcomes in the card headings. Stage a desk and document insert that gives the two options a shared physical focus. |
| `proclamation` | 7 | 4 | 4 | 6 | 8 | 5.8 | Four captions move from the signature to the next battle. The camera withdraws from two standing figures. The park-like exterior, foreground polygon tree and repeated hand pose do not show the pen or signing. Desktop | Hold on the signing before moving to a dated Gettysburg transition. Cut from the desk and trembling pen to the signature, then reveal the exterior. |
| `delay-cinematic` | 7 | 4 | 4 | 6 | 8 | 5.8 | The captions explain the alternate route, and the next decision loses the thread. The framing nearly repeats the signing beat, down to the White House elevation and pullback. The hesitation is in the voice of the caption. Desktop | Carry deferred emancipation into the Gettysburg briefing and results. Hold on a closed document folder and animate a distinct exchange between Lincoln and Douglass. |
| `explore-gettysburg` | 7 | 5 | 5 | 6 | 8 | 6.2 | Four optional cards work. “The Stone Wall” gives little indication that it advances to the battle decision. Fence rails and the low stone wall read from above. The Stone Wall marker clips at left and the Seminary Ridge label meets Lee’s. Bobbing markers and orbit do most of the work. Desktop · Round Top card | Label the primary action “Decide how to defend the ridge.” Frame the wall, copse and approach together. Clamp labels and separate Lee from the ridge marker. |
| `explore-gettysburg-delayed` | 7 | 5 | 5 | 6 | 8 | 6.2 | News from London replaces New Regiments. An optional visit carries nearly all the visible route context. The terrain and camera match the signed route. The London card has no supporting dispatch or visible model change. Desktop | Surface the missing regiments and diplomacy change in persistent context. Give the London hotspot a visible courier or dispatch and mark where the missing troops would have mustered. |
| `gettysburg-choice` | 8 | 4 | 3 | 6 | 8 | 5.8 | Balanced, readable two-card decision. It omits how the prior proclamation changes the available army. Lee stands alone with an arm held out. The model blocks the center while the ridge and little stone wall are hard to compare from this angle. On mobile the question overlays most of Lee’s body. Desktop · Mobile | Show Union reinforcements in a concise force summary. Use an oblique map-like shot with both ridges in view and show where each option starts. |
| `gettysburg-choice-delayed` | 7 | 4 | 3 | 6 | 7 | 5.4 | The normal and delayed decision screenshots have identical copy and layout. The shot, Lee’s gesture and the field match the signed choice. The visual setup gives no clue that the army has changed. The mobile question overlays Lee. Desktop · Mobile | Call out the changed force and its cause directly on this variant. Use a route-specific muster inset or formation comparison before choosing attack or defense. |
| `gettysburg-hold` | 5 | 5 | 5 | 5 | 7 | 5.4 | Clear defence stakes at the briefing. The live HUD has morale bars without a label that explains their role. The shallow wall and wave of advancing infantry share the field, but the units read as specks. They move away from the wall even though the briefing asks the player to hold it. Desktop · Active field · Mobile | Label morale and give the defender a visible ridge objective. Start behind the wall, pin its objective and keep the defenders visibly tied to it. |
| `gettysburg-attack` | 5 | 5 | 5 | 5 | 7 | 5.4 | The briefing’s headline wraps cleanly, but offers no instructions for executing the different tactic. The same overhead composition and facing make the opening advance look like the defensive battle. Rows open up as they move, but the route to the ridge is hard to identify. Desktop · Active field · Mobile | Add a short order preview and mark the ridge objective on the field. Show the target ridge on the approach, then mark the intended attack corridor across the road. |
| `gettysburg-hold-delayed` | 5 | 5 | 5 | 5 | 6 | 5.2 | The briefing matches the signed-proclamation variant pixel for pixel. The delayed field starts from the same camera as the historical defense. From that distance the smaller force barely registers. Desktop · Active field · Mobile | Show the missing regiments in the pre-battle comparison. Introduce the reduced formation while the camera sweeps across the wall and leave a force marker visible. |
| `gettysburg-attack-delayed` | 5 | 5 | 5 | 5 | 6 | 5.2 | Same briefing and phone layout as the reinforced attack. Another identical approach camera hides the reduced infantry count. The fast transition to smoke makes the tactical differences difficult to see. Desktop · Active field · Mobile | Indicate the reduced force and risky approach before Start. Stage the smaller attack force in narrower columns and keep its loss of fighting strength visible. |
| `gettysburg-lost` | 6 | 3 | 4 | 6 | 8 | 5.4 | The narrative covers electoral consequences. It lacks a tactical recap and an immediate retry from the battlefield. The copse blocks the first Lee shot. The pullback shows a neat, empty field during narration about the collapse. Desktop · First shot | Separate the tactical result from the political aftermath and provide a replay action. Clear the camera sightline and carry a retreat or broken formation into the aftermath. |
| `fords-intro` | 6 | 5 | 5 | 6 | 6 | 5.6 | The opening says Gettysburg “holds” for an attacking victory too. The 1865 surrender also conflicts with the delayed route’s 1866 epilogue. The chandelier and footlights make the theatre distinct. The move from a wide stage view clips Lincoln’s hat against the letterbox and makes the cast seem huge next to the walking extras. Desktop | Make this bridge conditional on the stance and emancipation flags. Match the cast and auditorium scale, then stop the camera with both hats inside the safe area. |
| `fords-choice` | 8 | 5 | 3 | 5 | 8 | 5.8 | Three cards fit at 390 px. The prompt begins at y307 in EN, y259 in UZ and y335 in KO, leaving limited space for the visual above. The three cards leave a legible stage view at desktop. Front-on poses and clipped chandelier geometry make the scene look like a static character select. In the 390 px view the prompt covers both faces, Lincoln’s nameplate clips off the left edge and the box leaves the frame. Desktop · Mobile | Shorten the setup and keep the theatre box visible above the cards. Frame both faces and the box above the cards at 390 px. Stage Grant and Lincoln off-axis with a visible exchange. |
| `booth` | 7 | 3 | 3 | 6 | 8 | 5.4 | The assassination is narrated in three blocks. There is no explicit advance or recap action. The camera pushes into a brightly lit, empty box while the assassination is narrated. No character or light change gives the scene a climax. Desktop | Hold the concluding caption and offer a deliberate transition to the epilogue. Use a restrained silhouette or stage-light change to show the interruption, then hold on the box. |
| `grant-comes` | 8 | 4 | 4 | 6 | 8 | 6.0 | The narration makes the changed outcome clear. The final line auto-advances out of the scene. The pan includes the box and gives Grant a raised arm. The promised escort and Booth’s failed entry are absent from the captured staging. Desktop | Give Grant’s intervention a final composition and held caption. Place the escort on the corridor threshold and use Grant’s action to direct the eye there. |
| `stayed-home` | 8 | 4 | 4 | 6 | 8 | 6.0 | The choice pays off in plain language. The separation between Ford’s Theatre and the White House lives in captions. Daylight and the reused White House exterior carry the prevention beat. Lincoln remains alone in the same stock pose while the narration describes an evening elsewhere. Desktop | Use a short exterior establishing shot with a date and place. Use a warm evening interior or split view between the two locations and pose Lincoln at rest. |
| `ending` | 7 | 4 | 4 | 6 | 8 | 5.8 | Epilogue lines replace each other. Early buttons look disabled and the full buyout route needs 231 px of extra scrolling to reach its checkpoints. Eight variants group into five named worlds. The route’s scene becomes a dim, heavily blurred backdrop. Typewriter text and panel opacity changes carry the ending, with no distinct 3D payoff for the outcome. Desktop · Mobile | Let the player review a persistent epilogue, add an outcome-specific recap and put the nearest rewind beside it. Hold a readable, route-specific closing composition and reveal a reviewable epilogue beside it. |

## Visible 3D objects

The inventory groups repeated instances of the same model. Scene groups in the Where column refer to the beat and environment inventory below. Scores use the visible models in the paired captures and active fields. Landmark recheck

| Object | Score | Where | Problem | Fix plan |
| --- | --- | --- | --- | --- |
| Sky dome | 6 | Outdoor beats | Springfield and Charleston have distinct amber skies. Daytime gradients are flatter and the sky seldom helps identify the place. | Tune haze and cloud shapes for each time of day. |
| Sun disc and harbor glare | 4 | `sumter-intro`, `sumter-choice`, `sumter-abandoned` | The hard disc and white-hot reflection can outshine the fort. | Lower bloom energy and break the reflection across waves. |
| Stars | 5 | `intro`, `explore-springfield`, `election-choice` | Fine dusk points add depth, though the uniform scatter looks procedural. | Vary brightness and fade the stars near the horizon. |
| Shared terrain and distant ridges | 4 | Outdoor beats | The continuous smooth hills and bright green fields read like a miniature mat. | Blend earth, grass and worn tracks while keeping the low-poly silhouette. |
| Trees | 4 | Springfield, Washington and battlefield views | Faceted crowns repeat, and a foreground crown fills the right side of the proclamation shot. | Vary scale and crown silhouettes and move large foreground trees out of character closeups. |
| Frame-house models | 4 | Springfield, Washington, far Charleston and Gettysburg | Identical blank walls and clean gable roofs give the towns a block-set appearance. | Vary roofline, porches and window placement by district. |
| Ambient dust and haze particles | 4 | Harbor, Antietam and Gettysburg | Individual pale specks hang at similar sizes in the foreground and distance. | Use a height falloff and a wider range of sizes and opacity. |
| U.S. flag and pole | 6 | Springfield, Washington, Fort Sumter, Antietam and Gettysburg | The stripes carry the location quickly. The cloth on some small flags reads as a stiff card and Fort Sumter keeps it up during surrender. | Give cloth a stronger edge flutter and make the Sumter flag track the narrative. |
| Confederate battle flag and pole | 5 | `antietam-battle`, `antietam-lost` | Its red shape distinguishes the far line. The flag is tiny under the main camera. | Keep it large enough to mark the visible enemy formation. |
| Hotspot gems and ground rings | 5 | `explore-springfield`, `explore-gettysburg`, `explore-gettysburg-delayed` | The pulse and colors invite a click, but overlapping and clipped projected labels hurt wayfinding. | Clamp labels, avoid collisions and preserve the visited color. |
| Character nameplate anchors and selection rings | 4 | Visible Lincoln, Douglass, Lee and Grant shots | Stacked nameplates can merge at wide angles. Bright foot rings make cinematic figures look selected. | Separate the anchors and hide the selector treatment during narration. |
| Abraham Lincoln | 4 | `explore-springfield`, `election-choice`, buyout beats, `inauguration`, `war-begins`, Emancipation beats, Ford’s cast shots and `stayed-home` | Stovepipe hat and formal black coat identify him. The realistic face texture bulges on the round head and the hand remains near his cheek. | Match face and body style and animate purposeful listening, speaking and signing. |
| Frederick Douglass | 4 | `buyout-choice`, `buyout-success`, `emancipation-choice`, `proclamation`, `delay-cinematic` | White hair and beard distinguish him. Round eyes and the stiff gesture weaken the exchange. | Refine hair silhouette and facial planes and give each dialogue line an eyeline. |
| Robert E. Lee | 4 | `antietam-lost`, Gettysburg exploration and choice beats, `gettysburg-lost` | The grey coat and buttons read at middle distance. The point and neutral face repeat under very different stakes. | Use a more natural shoulder pose, a consistent facial treatment and a loss-specific gesture. |
| Springfield Old State Capitol | 4 | `intro`, `explore-springfield`, `election-choice` | The drum and shiny dome dominate the town, with a shallow lower facade. | Add seams and cornice detail, then introduce the facade at street level. |
| Lincoln Home and picket fence | 5 | `intro` wide, `explore-springfield`, `election-choice` | Regular sash windows and the white fence distinguish it from nearby cottages. The trim and front garden lack depth. | Recess the windows and add porch and garden detail. |
| Springfield dirt streets and plank sidewalks | 4 | `intro` wide, `explore-springfield`, `election-choice` | The straight flat strips weakly separate road and foot traffic. | Add plank seams, wheel ruts and softer road edges. |
| Telegraph poles and overhead wires | 4 | `intro` wide, `explore-springfield`, `election-choice` | Slender poles are visible, but wires and the terminal are difficult to pick out in dusk. | Give the line crossarms, a visible wire run and a lit endpoint. |
| Town and theatre crowd figures | 4 | Springfield wide shots, `war-begins`, Ford’s interior wide shots | Repeated small silhouettes populate the streets and auditorium without much visual hierarchy. | Break the crowd into contextual groups and vary dress and posture. |
| Campfire flames | 5 | `intro`, `explore-springfield`, `election-choice`, Sumter shots | Warm animated pinpoints help break up dark scenes. At distance they read like isolated flares. | Add contact light, an ember bed and a low smoke plume. |
| U.S. Capitol facade and porticos | 5 | Buyout beats, `inauguration`, `war-begins`, White House wide shots | Columns and proportions identify the Capitol, despite blank panels and deep-black window cutouts. | Add trim, recesses and subtle stone variation. |
| Capitol dome ribs, scaffolding and hoist | 5 | `buyout-choice`, `buyout-success`, `buyout-refused`, `inauguration`, `war-begins` | The skeletal top sells the incomplete dome. The beams and bare T-shaped crane look improvised. | Add a scaffold deck, bracing and a hanging load. |
| White House | 4 | Emancipation beats and `stayed-home` | It reads as a flat white block behind the cast. Empty windows and shallow entry geometry make it hard to recognize without the caption. | Model deeper trim and a stronger portico silhouette. Stage the proclamation in an interior. |
| Pennsylvania Avenue | 4 | `war-begins`, buyout scenes | The wide shot gives a clear axis to the Capitol. At ground level it is a uniform brown slab. | Use worn cobbles and transitional dirt margins. |
| Union camp tents and pennants | 5 | `war-begins`, White House wide shots | White roofs and red pennants read at a glance. The repeated circular tents look more like identical huts than a working camp. | Vary tent types and place bedrolls, ropes and wagons between them. |
| Fort Sumter | 6 | `sumter-intro`, `sumter-choice`, `sumter-abandoned` | Brick scale and the courtyard read in the close orbit. The outer faces are nearly uninterrupted silhouette blocks. | Add relief around the embrasures and shade the masonry by exposure. |
| Fort Sumter island plinth | 4 | All three Sumter beats | The orange rectangular slab exposes hard corners and a sharp join to the waterline. | Break the edge with stones and sit the fort directly into the shoreline. |
| Charleston harbor water | 4 | All three Sumter beats | The look shifts between a glossy dark plane and a blown-out reflection. There is little visible wave scale. | Use broad wave normals, shore foam and lower the reflection peak. |
| Charleston coastal battery pads | 4 | `sumter-intro`, `sumter-choice`, `sumter-abandoned` | The low banks read as flat rectangular strips. The distant guns are easy to miss. | Shape the shoreline and elevate the gun silhouettes against earthworks. |
| Bombardment shells, flashes and smoke | 5 | All three Sumter beats | Moving bright beads and smoke make the shelling obvious. Larger puffs look like floating stones and persist on the evacuation branch. | Scale and soften the puffs, and tie shots to the chosen route. |
| Miller’s Cornfield | 5 | `antietam-battle`, `antietam-lost` | The yellow stalks separate cleanly from the field. They form a rigid grid with a hard boundary. | Stagger planting density and show damage after the tactical choice. |
| Dunker Church | 4 | `antietam-battle`, `antietam-lost` | The whitewashed mass is visible, but a blank wall and roof read as a generic shed from the battle camera. | Add a simple entrance and windows and bring the church into the first battlefield sweep. |
| Sunken Road | 4 | `antietam-battle`, `antietam-lost` | The brown strip contrasts the grass but has no readable cut into the terrain. | Depress the road and give the banks a discernible edge. |
| Rail fences | 5 | Antietam and Gettysburg beats | Thin split rails give the eye a line to follow. The unbroken, repetitive fence profile makes it unclear where troops should cross. | Use gates and damaged sections to mark reachable gaps. |
| Antietam Creek | 4 | `antietam-battle`, `antietam-lost` | The blue strip has abrupt straight banks and uniform color. | Add uneven banks, shallows and a thin reflection line. |
| Battle infantry and muskets | 5 | All five battles during play | Blue and grey formations organize the first advance. Individual infantry silhouettes collapse together during the melee. | Lower the initial field camera and use stronger silhouettes and side cues after contact. |
| Battle skirmishers with rifles | 4 | All five battles during play | They blend into line infantry from the default view. | Differentiate stance and uniform silhouette and stage a separate firing line. |
| Mounted dragoons and horses | 5 | All five battles during play | The long silhouettes move visibly faster while the riders remain stiff. Sculpted detail is hard to see at the starting zoom. | Give the mount a visible gait and show the charge with a short low-angle cut. |
| Musket smoke, impact dust and projectile effects | 5 | All five battles during play | Puffs make the firing line clear at first. Numerous opaque balls then obscure army color and individual attacks. | Use softer, directional smoke and keep side markers visible through it. |
| Gettysburg stone wall and Angle | 5 | Gettysburg exploration and active-field views | The wall gives the left edge a recognizable shape. The block pattern and the Angle itself are hard to distinguish during combat. | Make the corner and breach visually legible in the default defense camera. |
| Gettysburg copse | 5 | Gettysburg exploration and choice views, Gettysburg battles | The ledge-side cluster anchors the near field. Repeated dark polygon crowns fill the foreground fast. | Vary crowns and keep the ridge route visible between the trees. |
| Gettysburg orchard and Seminary Ridge tree line | 4 | Gettysburg exploration, choices and battles | The distant row reads as evenly spaced floating polygons in several views. | Plant varied trunks and canopies along the crest, with irregular spacing and contact shadows. |
| Emmitsburg Road | 4 | Gettysburg exploration, choices and battles | It draws a useful diagonal but its straight tan cut looks pasted over the grass. | Scuff the surface and show troops crossing the road on the attack branch. |
| Lutheran Seminary cupola | 5 | Gettysburg exploration and choice views, Gettysburg battles | The small cupola identifies the building when you know where to look. The brick mass is lost behind the tree row from the default view. | Expose the cupola against the skyline and give it a short reconnaissance cut. |
| Gettysburg static field guns | 5 | Gettysburg exploration and battles | Spoked wheels and barrel silhouettes read at the edge of the field. The guns have little relationship to the tactical decision. | Aim them down the correct sightline and stage the firing line as a distinct landmark. |
| Low-poly cloud banks | 4 | `explore-gettysburg` hotspot close-ups | Rounded cloud lobes place a visible layer over the hills. The spheres have hard edges and a repeated silhouette. | Soften cloud edges and vary the lobe size and height. |
| Great Western locomotive | 5 | `explore-springfield` · Railroad card | The dark boiler, red cab and wheel cluster distinguish the engine at close inspection. Trees and the camera distance obscure its silhouette. | Open with an engine-side angle that reads the smokestack, wheels and cab. |
| Railway tracks and sleepers | 4 | `explore-springfield` · Railroad card | Thin dark lines cut across the field, with little separation from the dirt in the dusk. | Add ballast contrast, a worn rail highlight and a closer track-side view. |
| Great Western depot | 3 | `explore-springfield` · Railroad card | The low brick block merges with the surrounding rooflines. | Give it a long platform canopy and a legible station sign. |
| Round Tops and named battlefield hills | 4 | `explore-gettysburg` landmark views, `antietam-battle`, `antietam-lost` | A rounded cap fills the Round Top view. Battlefield knolls look smooth and regular, with abrupt joins at the ground. | Blend slopes into the surrounding terrain and add landmark rock and vegetation profiles. |
| Battle formation standards | 4 | Antietam and Gettysburg active-field views | Small blue and grey standards mark formation edges. The flags are difficult to pick out against the background. | Keep standards above the infantry silhouettes and make side colors distinct. |
| Steady the Line area indicator | 5 | Gettysburg attack and delayed active-field views | The expanding amber ring identifies the rallying force. It occupies much of the field and looks disconnected from the troops. | Keep the effect closer to the ranks and connect it to unit-level feedback. |
| Ulysses S. Grant | 4 | `fords-intro`, `fords-choice`, `grant-comes` | The navy coat with brass buttons and brimmed hat distinguish him. His scale and stiff raised fist clash with the crowd. | Scale the cast to the room and animate a deliberate acknowledgment or intervention. |
| Ford’s Theatre floor, walls and ceiling | 5 | `fords-intro`, `fords-choice`, `booth`, `grant-comes` | Warm red and amber give the room its own palette. Broad flat planes and hard shadows show the box-like shell. | Add wood grain, panel moulding and softer light bounce. |
| Stage platform and green scenery flat | 4 | `fords-intro`, `fords-choice`, `booth`, `grant-comes` | Footlights frame a clear stage edge. The blank green backdrop and empty stage do not look set for the play. | Use a painted period scenery flat and a few stage props. |
| Proscenium arch and pulled curtains | 5 | `fords-intro`, `fords-choice`, `booth`, `grant-comes` | The gold frame and red cloth read clearly, but curtains are flat rectangles without folds. | Add a shallow cloth profile, valance and trim. |
| Stage footlights | 5 | `fords-intro`, `fords-choice`, `booth`, `grant-comes` | Warm bulbs outline the stage. Each shows as an identical bare sphere. | Add small shadowed housings and vary the brightness along the row. |
| Presidential box and flag drapes | 4 | `fords-intro`, `fords-choice`, `booth`, `grant-comes` | The flag picks out the box. Its empty, overexposed floor and slab canopy dominate the assassination shot. | Add rail detail, furniture and a readable silhouette inside the box. |
| Portrait panel below the box | 3 | `booth` close-up | A small dark rectangular panel is visible beneath the flag. It does not read as a portrait. | Use a framed, readable period image sized for the camera. |
| Dress-circle platform and rail | 4 | `fords-intro`, `booth`, `grant-comes` | The dark platform gives the high shots depth. It is a wide slab that can cut across the foreground. | Add balusters and frame the camera above the railing. |
| Orchestra seats | 4 | `fords-intro`, `fords-choice`, `grant-comes` | Rows of red cuboids read as seats only in context. They look oversized next to the audience extras. | Use seat backs, aisle separation and consistent patron scale. |
| Gaslight chandelier | 5 | `fords-intro`, `fords-choice`, `booth`, `grant-comes` | Its bright ring is a strong practical light, but clips into the frame and blooms into faces. | Shape a period fixture and expose it to preserve lamp detail. |

## Top 10 fixes for this episode

1. **Teach the battle controls before the drums.** Explain morale and each order on mobile. Give artillery targeting a tap hint and a visible cancel control. Keep the mute button clear of the morale meters. `src/experience/ui/Overlay.tsx`, `src/experience/ui/timur.css`, `src/locales/en/components/experience.json`, `src/locales/uz/components/experience.json`, `src/locales/ko/components/experience.json`.
2. **Show what decided the battle.** Hold a result card with both morale values, the deciding action and Continue or Retry. Keep tactical prompts available long enough for a player to see the options. `src/experience/battle/BattleView.tsx`, `src/experience/battle/battleSim.ts`, `src/experience/ui/Overlay.tsx`, `src/experience/scripts/lincolnEra.ts`.
3. **Make hold, attack and delayed Emancipation change what the player sees.** Start the defense at the wall, show the attack corridor and expose the lost reinforcements. Carry the stance and delay into the post-battle timeline and the surrender date. `src/experience/scripts/lincolnEra.ts`, `src/experience/director/CameraDirector.tsx`, `src/experience/battle/battleSim.ts`, `src/locales/en/experience/lincoln-era.json`, `src/locales/uz/experience/lincoln-era.json`, `src/locales/ko/experience/lincoln-era.json`.
4. **Show the actions the narration describes.** Stage the signing, Sumter’s evacuation, and the action at the presidential box. Give each branch a distinct shot and clear the copse from the Gettysburg defeat camera. `src/experience/scripts/lincolnEra.ts`, `src/experience/world/civilwar.tsx`, `src/experience/director/CameraDirector.tsx`.
5. **Give cinematics and exploration clear forward actions.** Make Reveal or Next focusable, keep important captions available and use destination verbs on the exploration advance controls. Clamp projected names and hotspot labels to the safe area. `src/experience/ui/Overlay.tsx`, `src/experience/world/WorldScene.tsx`, `src/experience/world/HeroCharacter.tsx`, `src/experience/scripts/lincolnEra.ts`.
6. **Keep the game usable when graphics stall.** Give initialization a loading state and a path to continue the story while the world retries at a lower render cost. The software browser needed paced draws to complete the sweep. `src/pages/Experience3D.tsx`, `src/experience/world/WorldScene.tsx`, `src/experience/ui/Overlay.tsx`.
7. **Frame the battlefield at a playable scale.** Begin closer to the formations, mark the objective and active tactical landmark, and soften smoke so army colors stay visible during combat. `src/experience/director/CameraDirector.tsx`, `src/experience/battle/BattleView.tsx`, `src/experience/world/figures.ts`, `src/experience/world/civilwar.tsx`.
8. **Unify the character style and scale.** Make faces read at the same level of stylization as the bodies and replace repeated arm poses with articulated reactions. Match the Ford’s cast to its crowd and keep hats clear of the letterbox. `src/experience/world/HeroCharacter.tsx`, `src/experience/world/parts.tsx`, `src/experience/scripts/lincolnEra.ts`.
9. **Make every ending reviewable and replayable.** Keep the epilogue readable after it plays, summarize the deciding branch and put its nearest rewind beside it on mobile. Use a distinct closing image for each outcome. `src/experience/ui/Overlay.tsx`, `src/experience/ui/GameLayer.tsx`, `src/experience/ui/timur.css`, `src/experience/store.ts`, `src/experience/scripts/lincolnEra.ts`.
10. **Correct the visible Uzbek and Korean wording.** Rewrite the two Sumter sentences in natural Uzbek, preserve the existing apostrophe codepoints and fix the particle in the Korean Antietam retreat. `src/locales/uz/experience/lincoln-era.json`, `src/locales/ko/experience/lincoln-era.json`.

**Episode average 5.75/10 across 31 beats.** Clarity 6.81, 3D 4.45, motion 4.23, UI 5.74, text 7.55.

## Story transitions

The inventory comes from `src/experience/scripts/lincolnEra.ts`.

| Beat | Kind | Environment | Destinations |
| --- | --- | --- | --- |
| `intro` | cinematic | `springfield` | `explore-springfield` |
| `explore-springfield` | explore | `springfield` | `home` (optional), `telegraph` (optional), `capitol` (optional), `train` (optional), `decide` → `election-choice` |
| `election-choice` | choice | `springfield` | `hold-firm` → `inauguration`, `buyout-plan` → `buyout-choice` |
| `buyout-choice` | choice | `washington-1861` | `gradual` → `buyout-success`, `immediate` → `buyout-refused` |
| `buyout-success` | cinematic | `washington-1861` | `ending` |
| `buyout-refused` | cinematic | `washington-1861` | `sumter-intro` |
| `inauguration` | cinematic | `washington-1861` | `sumter-intro` |
| `sumter-intro` | cinematic | `charleston-harbor` | `sumter-choice` |
| `sumter-choice` | choice | `charleston-harbor` | `resupply` → `war-begins`, `let-go` → `sumter-abandoned` |
| `sumter-abandoned` | cinematic | `charleston-harbor` | `ending` |
| `war-begins` | cinematic | `washington-1861` | `antietam-battle` |
| `antietam-battle` | battle | `antietam` | Win → `emancipation-choice`, defeat → `antietam-lost` |
| `antietam-lost` | cinematic | `antietam` | `ending` |
| `emancipation-choice` | choice | `washington-1861` | `sign` → `proclamation`, `delay` → `delay-cinematic` |
| `proclamation` | cinematic | `washington-1861` | `explore-gettysburg` |
| `delay-cinematic` | cinematic | `washington-1861` | `explore-gettysburg-delayed` |
| `explore-gettysburg` | explore | `gettysburg` | `round-top` (optional), `copse` (optional), `seminary` (optional), `usct` (optional), `ridge` → `gettysburg-choice` |
| `explore-gettysburg-delayed` | explore | `gettysburg` | `round-top` (optional), `copse` (optional), `seminary` (optional), `london` (optional), `ridge` → `gettysburg-choice-delayed` |
| `gettysburg-choice` | choice | `gettysburg` | `hold-ridge` → `gettysburg-hold`, `attack-first` → `gettysburg-attack` |
| `gettysburg-choice-delayed` | choice | `gettysburg` | `hold-ridge` → `gettysburg-hold-delayed`, `attack-first` → `gettysburg-attack-delayed` |
| `gettysburg-hold` | battle | `gettysburg` | Win → `fords-intro`, defeat → `gettysburg-lost` |
| `gettysburg-attack` | battle | `gettysburg` | Win → `fords-intro`, defeat → `gettysburg-lost` |
| `gettysburg-hold-delayed` | battle | `gettysburg` | Win → `fords-intro`, defeat → `gettysburg-lost` |
| `gettysburg-attack-delayed` | battle | `gettysburg` | Win → `fords-intro`, defeat → `gettysburg-lost` |
| `gettysburg-lost` | cinematic | `gettysburg` | `ending` |
| `fords-intro` | cinematic | `fords-theatre` | `fords-choice` |
| `fords-choice` | choice | `fords-theatre` | `go` → `booth`, `grant-escort` → `grant-comes`, `stay` → `stayed-home` |
| `booth` | cinematic | `fords-theatre` | `ending` |
| `grant-comes` | cinematic | `fords-theatre` | `ending` |
| `stayed-home` | cinematic | `washington-1861` | `ending` |
| `ending` | ending | Previous scene | Resolves from route flags |

## Tactical choices

| Battle configuration | Trigger | Options |
| --- | --- | --- |
| `antietam-battle` | `cornfield` · 10 s | `artillery-corn`, `charge-corn` |
| `antietam-battle` | `reserve` · 32 s | `commit-reserve`, `hold-reserve` |
| `antietam-battle` | `ap-hill` · player morale below 50% | `burnside-bridge`, `rally-colours` |
| `gettysburg-hold` | `cannonade` · 8 s | `cease-fire`, `duel` |
| `gettysburg-hold` | `the-angle` · 30 s | `plug-gap`, `flank-fire` |
| `gettysburg-hold` | `line-wavers` · player morale below 50% | `hancock`, `reserves-up` |
| `gettysburg-attack` | `cannonade` · 8 s | `double-quick`, `counter-battery` |
| `gettysburg-attack` | `the-angle` · 30 s | `plug-gap`, `flank-fire` |
| `gettysburg-attack` | `line-wavers` · player morale below 50% | `hancock`, `reserves-up` |
| `gettysburg-hold-delayed` | `cannonade` · 8 s | `cease-fire`, `duel` |
| `gettysburg-hold-delayed` | `the-angle` · 30 s | `plug-gap`, `flank-fire` |
| `gettysburg-hold-delayed` | `line-wavers` · player morale below 50% | `hancock`, `reserves-up` |
| `gettysburg-attack-delayed` | `cannonade` · 8 s | `double-quick`, `counter-battery` |
| `gettysburg-attack-delayed` | `the-angle` · 30 s | `plug-gap`, `flank-fire` |
| `gettysburg-attack-delayed` | `line-wavers` · player morale below 50% | `hancock`, `reserves-up` |

## Ending variants

| Ending id | Title | Required route flags |
| --- | --- | --- |
| `lincoln-survives` | Lincoln Lives | `stayed-home` |
| `lincoln-survives-grant` | Lincoln Lives | `grant-escort` |
| `peaceful-abolition` | The Great Compromise | `gradual-buyout` |
| `confederacy-wins` | Southern Victory | `gettysburg:defeat` |
| `confederacy-antietam` | Southern Victory | `antietam:defeat` |
| `confederacy-peaceful` | Southern Victory | `let-sumter-go` |
| `union-delayed` | Union Without Freedom | `delayed`, `gettysburg:won` |
| `union-restored` | A New Birth of Freedom | `gettysburg:won` |

A query-string jump straight to `ending` loads the default `union-restored`. The route-verified totals above use outcomes reached through the game controls.
