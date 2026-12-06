# `french-revolution` — Liberty, Equality, or Death

Round r1 · December 2, 2026 KST · Local production build at `http://127.0.0.1:4310` · Chromium 159.0.8154.6 · 1280 × 800 desktop and 390 × 844 touch emulation

**Episode average — 5.75/10.** The story choices are readable and the branches resolve correctly. Reused sets make major outcomes look alike, and the phone framing obscures key people and battlefield landmarks.

## Coverage and browser behavior

| Coverage | Browser-verified |
| --- | --- |
| Title to ending | 1/1 complete path. Start → Paris dossiers → Parley → Bring Him Back with Honour → Valmy → Brunswick → The Old Regime Returns. The separate marker pass opened the fortress dossier from its in-world button. |
| Distinct beats | 26/26 with English desktop screenshots. |
| Story options | 12/12 clicked across all five decisions. |
| Paris dossiers | 4/4 opened. The three optional dossiers use the bottom buttons. The in-world Bastille button opens the fortress dossier and its Continue button. |
| Battles | 5/5 completed. 5/5 won, counting pyrrhic victories, and 5/5 lost. |
| Tactical prompts and options | 15/16 prompts opened and 30/32 options were selected. 15/15 opened prompts have an English phone screenshot. |
| Endings | 9/9 route variants across six named worlds. Titles and subtitles matched the correct variant and Chromium wrote each id to its discovered-world list. |
| Required phone widths | 11/11 English baseline screens. Five choices, five battle briefings and the ending beat. Active combat was also captured at 390 px for all five battles. |
| Ending variant captures | 9/9 desktop. 9/9 phone. |
| Localized copy | 26/26 Uzbek and 26/26 Korean beats. Cinematic paragraphs and choice and battle briefing strings were checked against the corresponding production dictionaries. |

Title playthrough, all choices and endings · Battle and tactical timing replays · Valmy abroad win replay · Late Valmy desktop replays · Late Valmy phone replays · Original title and Exile evidence

**Console.** The app logs contain 0 console errors or uncaught exceptions and 78 Chromium WebGL warnings about GPU stalls during `ReadPixels`, including suppression notices. The earlier attempt recorded WebSocket initialization, navigation and screenshot timeouts. The completion pass also had occasional screenshot timeouts. 6 additional localStorage exceptions came from the driver’s temporary blank page during replay resets. The recovered images show the 3D scenes, including the Bastille decision, across multiple browser passes. Desktop sweep and diagnostics · Earlier desktop retry

**Capture conditions.** The route served the production HTML and bundle from the local server. The default-renderer desktop probe captured the title after WebGL stalls. Subsequent desktop screenshots selected the app’s low quality tier, which the phone viewport selects automatically. The harness drew frames on demand, sped up text presentation, and advanced combat at bounded steps. Decisions, targeting and tactical options used the visible controls. The late Valmy replays repeated the same battle loads before firing orders to reproduce the battle’s starting random state. Motion scores reflect the staged changes between actual rendered frames. Real-time smoothness on hardware with a native GPU remains unverified. Default desktop title · All captures

**Localization.** The runtime copy matched the English, Uzbek and Korean episode dictionaries for the checked narration, decisions and battle briefings. Each locale has 281 episode strings and 100 chapter strings. Visible Uzbek used `oʻ` and `gʻ` (U+02BB) and `ʼ` (U+02BC), with no straight apostrophe or backtick in the checked Uzbek copy. The Bastille parley’s Uzbek description reverses who hands over the powder. The document language remained `en` in both localized views, which affects screen reader pronunciation. Uzbek DOM and layout · Korean DOM and layout · Original Korean Bastille capture

### Battle results and prompt coverage

A win includes the game’s `pyrrhic` result, which follows the victory branch. The durations below use the battle clock. The run logged orders, prompt choices, battle results and their next beats.

| Battle | Win | Defeat | Prompts | Options | Longest completed fight |
| --- | --- | --- | --- | --- | --- |
| `bastille-battle` | victory, pyrrhic | Reached | 3/3 | 6/6 | 35.0 s |
| `valmy-republic` | victory, pyrrhic | Reached | 3/3 | 6/6 | 35.0 s |
| `valmy-monarchy` | victory, pyrrhic | Reached | 3/3 | 6/6 | 35.0 s |
| `valmy-abroad` | pyrrhic | Reached | 3/3 | 6/6 | 150.8 s |
| `marengo-battle` | pyrrhic | Reached | 3/4 | 6/8 | 35.0 s |

The 44 s `kellermann` choice remained untriggered. Marengo ended by 35.0 s in the browser runs and 36.4 s in the additional offline sweep. The longest result includes replays that reached Desaix.
The options in that prompt remain unverified in play. Offline policy sweep

The Valmy abroad replay with Bayonets reached the 150 s points limit. The Dragoons replay from the same starting state triggered a victory branch at 38.0 s. Bayonets time-limit replay · Dragoons replay

The opening camera moved about 98 scene units from 6.90 to 7.05 seconds, jumping from the aerial view to street level as the authored middle glide starts. Camera coordinates and capture times · Cut sequence

## Scene scoring

Scores use the five dimensions equally and range from 1 to 10. Clarity and UI reflect the first-time path and the phone captures. The 3D and motion scores reflect the active field and cinematic frames. The ending score covers the shared ending screen across routes.

| Scene (beatId) | Clarity | 3D | Motion | UI | Text | Avg | Problems | Fix plan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `intro` · later frame | 6 | 5 | 4 | 6 | 8 | 5.8 | The aerial shot establishes the fortress, but Paris reads as isolated blocks in rolling grass. The dense opening paragraph types over the first camera move and the click target is an unlabelled panel. | Build a continuous street frontage and stage a street-level bread queue before the fortress reveal. Add a visible Next button and let the player reveal the line first. |
| `explore-paris` | 7 | 5 | 5 | 6 | 8 | 6.2 | The orange exit from exploration is easy to find and the four dossiers open. Markers float above largely generic ground and can go offscreen on a phone. The bottom Bastille button skips its dossier. | Keep marker labels inside the usable frame, give each dossier a recognizable prop, and route both approaches through the fortress panel. |
| `bastille-choice` · phone | 7 | 5 | 4 | 7 | 7 | 6.0 | Both options fit. Danton is visible on desktop but almost entirely out of the Korean mobile crop. The date and parts of the question cross bright paving. The Uzbek parley copy switches the powder handover to the player. | Frame Danton and the crowd inside the phone crop, separate the date from the paving, and explicitly ask the garrison to surrender its powder in Uzbek. |
| `bastille-battle` · combat · orbit · phone | 6 | 5 | 6 | 5 | 7 | 5.8 | A clear start button gives way to three orders with little onboarding. Formations meet on the plaza and soldiers appear through the fortress footprint. Orbiting can put buildings between the camera and the fight. The mobile sound control can cover the left army label. | Split the scene into walls and attackers with a contested drawbridge. Constrain camera occlusion, label morale and separate the sound control. |
| `bastille-falls` · later frame | 6 | 4 | 4 | 6 | 8 | 5.6 | The same intact gate and scattered pedestrians remain after surrender. The push-in fills the second frame with blank wall and the main change comes through narration. | Show the lowered bridge and defenders standing down. End the push-in at the entrance instead of the wall. |
| `bastille-massacre` · later frame | 6 | 4 | 4 | 6 | 8 | 5.6 | The early and late shots keep the same wall, flags, fires and scattered civilians. A red banner grows into the foreground as the caption describes the retreat. | Stage a retreat down a clear avenue and cut to an identifiable Swiss or royal formation taking the square. |
| `varennes-intro` · later frame | 6 | 5 | 5 | 6 | 8 | 6.0 | The night palette and torchlight mark the location change. The coach sits behind the royals and the houses read as the Paris asset set. The characters are hard to see in the opening wide shot. | Lead with the carriage by the archway, then light and frame the stopped royals at street scale. |
| `varennes-choice` · coach · phone | 7 | 5 | 4 | 6 | 8 | 6.0 | The three choices fit but occupy most of the lower phone viewport. Louis crowds the left edge. The prompt sets the scene inside a grocer’s shop while the royal family is standing outside. | Compose a phone two-shot with room for the coach and match the location in the image and prompt. |
| `valmy-republic` · combat · orbit · phone | 6 | 5 | 6 | 5 | 8 | 6.0 | The briefing explains the stakes. The wide view makes the spinning mill readable on desktop, but the phone crop loses it. Lines converge on level terrain and the two armies are hard to read at a glance. | Bring the windmill and ridge into the mobile safe area, color-code formations more clearly, and place morale underneath the exit and sound controls. |
| `valmy-monarchy` · combat · phone | 6 | 5 | 6 | 5 | 8 | 6.0 | The briefing explains why the king fights the invaders. The live field and tactical presentation look the same as the republican branch. | Add a royal-allegiance standard and a branch-specific opening shot. Put the army roles next to the morale bars. |
| `valmy-abroad` · combat · phone | 6 | 5 | 6 | 5 | 8 | 6.0 | The émigrés blend into the field of tiny units, and the player has little visual guidance for artillery and morale. One late bayonet run continued to the time limit. | Give the émigrés a recognizable standard, show valid artillery targets, and resolve inactive formations with clear feedback before the time limit. |
| `brunswick-paris` · later frame | 5 | 4 | 4 | 6 | 8 | 5.4 | The caption leads from Valmy to the Seine and a restored throne while the camera drifts across the same green field. The windmill and tents show the battle location without communicating its outcome. | Begin with the broken line at the ridge, then cut to Paris with a distinct occupying standard. |
| `constitution-cinematic` · later frame | 6 | 4 | 4 | 6 | 8 | 5.6 | Louis stands alone near the windmill. The second shot turns away as the narration describes the crowd and the settlement, leaving an empty hillside with flags. | Stage the return to Paris with soldiers and civilians. Hold Louis in the shot where the scene explains what changed. |
| `kings-trial` · phone | 7 | 5 | 4 | 6 | 8 | 6.0 | The candidates and options are clear, but the outdoor guillotine plaza is used to represent an assembly vote. Oversized character scaling dominates the crowd. | Build an Assembly interior and stage a roll call at human scale. Preserve all three key people inside the phone crop. |
| `girondin-cinematic` · later frame | 6 | 4 | 4 | 6 | 8 | 5.6 | The caption says the guillotine was dismantled while both captured views leave it upright in the center of the square. The king’s departure is solely in the text. | Show the square after dismantling and use a short port or departure shot to communicate Louis’s exile. |
| `terror-intro` · later frame | 6 | 5 | 4 | 6 | 8 | 5.8 | Robespierre gains prominence as the camera moves in, but he is dwarfed by the plaza at first and his role badge is easier to read than his gesture. | Open on Robespierre and pull back to disclose the scaffold, with a visible reaction from the crowd. |
| `terror-choice` · phone | 7 | 5 | 4 | 5 | 8 | 5.8 | The scaffold gives the decision a focal point on desktop. The phone crop cuts off both speakers while the long question and three cards cover most of the lower frame. | Use a narrower two-shot around the scaffold for phones and put a stable reading surface behind the decision question. |
| `eternal-terror` · later frame | 5 | 4 | 4 | 6 | 8 | 5.4 | The shot stays on Robespierre and then pushes into the empty scaffold during Danton’s final words. | The scene needs Danton and onlookers as subjects. Let the actual speaker lead the camera and show their reactions. |
| `clemency-cinematic` · later frame | 6 | 4 | 4 | 6 | 8 | 5.6 | Danton reads as the featured character, but the square still has the assembled guillotine when the story says the executions end. | Show a closed scaffold, an empty plinth or a dismantling crew to distinguish clemency from the other outcomes. |
| `thermidor-cinematic` · later frame | 6 | 4 | 4 | 6 | 8 | 5.6 | The familiar plaza carries the entire transition to the Directory. The camera movement and narration give the end of the regime more weight than the unchanged set. | Stage Robespierre’s arrest or the Assembly reaction, then give the Directory a distinct establishing shot. |
| `brumaire-choice` · phone | 7 | 5 | 4 | 6 | 8 | 6.0 | The choice fits at 390 px, but Napoleon is clipped at the left and the royal garden omits the deputies and grenadiers named in the prompt. | Place the choice in the Saint-Cloud orangery and compose Napoleon and the opposing deputies together on mobile. |
| `marengo-battle` · combat · orbit · phone | 6 | 5 | 6 | 5 | 7 | 5.8 | Blue and white uniforms distinguish the armies better than at Valmy. A giant Napoleon stands apart while the field action is tiny. The Bormida is a blue strip and later reinforcement prompts can arrive after a rout. | Reframe the river and crossing, label the orders and put Desaix and Kellermann on reachable battle cues. |
| `empire-cinematic` · later frame | 5 | 4 | 4 | 6 | 8 | 5.4 | Napoleon stands by a bare farmhouse. The camera leaves him for an Alpine panorama while the narration jumps to his coronation. | Cut from the victory dispatch to an authored Notre-Dame composition and let the coronation control the final shot. |
| `marengo-defeat` · later frame | 5 | 3 | 4 | 6 | 8 | 5.2 | An empty plain becomes a dry Alpine flyover. The withdrawal, late arrival and Bourbon return have no visible subject. | Stage a retreat column along the farm road and use the mountains as context for its destination. |
| `directory-cinematic` · later frame | 6 | 5 | 4 | 6 | 8 | 5.8 | Napoleon is readable in close-up, but his repeated hand pose carries a scene about the collapse of a coup. The open royal garden stands in for the orangery and its deputies. | Move the scene indoors, put the deputies and grenadiers in frame, and stage the failed appeal and Napoleon’s exit. |
| `ending` · phone | 7 | 3 | 4 | 6 | 8 | 5.6 | The world title and outcome subtitle are prominent. The same dark blur hides nearly all route 3D. Long checkpoint names are ellipsized. A 0% divergence reading can sit on an alternate ending. | Show the branch setting and label the decision-based divergence metric. Keep the epilogue readable and allow checkpoint names to wrap. |

## 3D objects

Repeated models share a row. Locations refer to the reviewed desktop and phone frames across each set. The ending uses blurred versions of several of these sets.

| Object | Score | Where | Problem | Fix plan |
| --- | --- | --- | --- | --- |
| Bastille towers and curtain wall | 5 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre` | The crenellated profile identifies a fortress, but the smooth cylinders stay intact in both outcomes. | Add stone courses, local wear and outcome-specific states. |
| Bastille gate and drawbridge | 4 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre` | The gate reads as a dark rectangle and the slab bridge barely separates from the paving. | Add timber, bands, chains and clear raised and lowered positions. |
| Bastille moat | 4 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre` | The blue-gray water is a sharp, flat rectangle. | Use a distinct bank edge, depth color and muted reflections. |
| Paris and Varennes houses | 4 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre`, `varennes-intro`, `varennes-choice`, `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic` | Repeated stone boxes with identical punched windows read as a toy grid at street level. | Build building families with varied rooflines, ground-floor entrances and street frontage. |
| Paris and Terror plaza paving | 5 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre`, `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic` | The tile grid gives scale but carries the same value and rhythm across wide frames. | Use material variation, ruts, curbs and lanes. |
| Barricade crates and barrels | 5 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre` | Recognizable timber silhouettes are spaced as small props, leaving no coherent barrier. | Connect the props into a defensible obstruction with a visible route through. |
| Paris and Varennes civilians | 4 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre`, `varennes-intro`, `varennes-choice`, `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic` | The period shapes help in close shots, but dispersed repeated figures rarely read as a crowd. | Stage groups around the story action and diversify silhouettes and gestures. |
| Georges Danton | 5 | `explore-paris`, `bastille-choice`, `kings-trial`, `terror-choice`, `clemency-cinematic` | The brick-red coat identifies him, while the flat portrait decal and oversized head make the close-up uncanny. | Build a styled face and add speech, eye-line and arm gestures at a scale consistent with the crowd. |
| Louis XVI | 5 | `varennes-intro`, `varennes-choice`, `constitution-cinematic`, `kings-trial` | The blue robe and crown are readable. A fixed hand pose and portrait mapped onto a rounded head flatten the performance. | Use a shaped profile, improve hands and author guarded and formal poses. |
| Marie Antoinette | 5 | `varennes-intro`, `varennes-choice` | The tall wig and pink trim distinguish her, but orange underlighting and the painted face feel pasted on. | Balance the torch with cool fill and model the face and hair as a coherent stylized character. |
| Maximilien Robespierre | 5 | `kings-trial`, `terror-intro`, `terror-choice`, `eternal-terror` | The green coat identifies him, while a near-identical gesture serves a trial, a speech and an execution. | Author scene-specific hand movement and eye lines and match his scale to the deputies. |
| Napoleon Bonaparte | 5 | `brumaire-choice`, `marengo-battle`, `empire-cinematic`, `directory-cinematic` | The bicorne, epaulettes and tricolor make him identifiable, but the scale jump beside his own army is conspicuous. | Use consistent scale and frame his portrait separately from formation views when needed. |
| Character selection rings | 4 | `explore-paris`, `bastille-choice`, `varennes-intro`, `varennes-choice`, `constitution-cinematic`, `kings-trial`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `brumaire-choice`, `marengo-battle`, `empire-cinematic`, `directory-cinematic` | High-saturation ground circles distinguish the cast but look like selectable targets during narration. | Reserve rings for selectable characters or reduce them to a quiet contact highlight. |
| Flags and poles | 5 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre`, `varennes-intro`, `varennes-choice`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `brunswick-paris`, `constitution-cinematic`, `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic`, `marengo-battle`, `empire-cinematic` | The strong color marks land well, but plain panels rarely distinguish allegiance and the red Bastille flag can obscure the gate. | Give each faction a legible standard at battle distance and keep flags out of narrative sightlines. |
| Street fires and logs | 5 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre`, `varennes-intro`, `varennes-choice` | Fire pools help anchor the night scene, especially near the coach, but the same open flames look arbitrarily placed in daylight Paris. | Use a mix of torches, braziers and actual burning props, keyed to each beat. |
| Paris exploration gems and light rings | 6 | `explore-paris` | The color and glow communicate interaction. Their floating positions can drift offscreen and separate from the associated location. | Clamp labels and pin each marker directly to a recognizable interaction prop. |
| Guillotine and scaffold | 5 | `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic` | It has a recognizable silhouette and blade. The same assembled prop survives the Exile and Clemency narration. | Build assembled, disused and dismantled versions and switch with the route. |
| Liberty statue and pedestal | 4 | `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic` | The red cap and pale plinth are visible, but the sculpture reads as an upright capsule with a stick. | Model a clear human pose and cap and strengthen the stone silhouette. |
| Twin colonnaded palaces | 5 | `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic` | The repeated columns anchor the square. Large solid spans and black slots give the front the look of a plain stage wall. | Add recessed arches, trim, roof silhouettes and material depth. |
| Tuileries garden trees | 5 | `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic` | Rounded low-poly crowns make a coherent row but repeat in size and shape. | Break up canopy profiles and plant spacing and retain the avenue rhythm. |
| Varennes royal coach | 5 | `varennes-intro`, `varennes-choice` | Gold wheels and lit windows suggest the berline, but the royal figures and dark grade obscure most of the silhouette. | Start with a clear side view and add body paneling, spokes and reins. |
| Varennes coach horses | 4 | `varennes-intro`, `varennes-choice` | Small dark silhouettes behind the royals blend into the carriage and street. | Stage a side view, model clearer heads and harness and use restrained movement. |
| Varennes tower and archway | 5 | `varennes-intro`, `varennes-choice` | The opening is recognizable, though the over-dark blockwork loses its profile beside the coach. | Shape the arch and light one edge to make the roadblock legible. |
| Varennes road and overturned cart | 4 | `varennes-intro`, `varennes-choice` | The track is a wide flat strip and the blockage reads as a dark block. | Give the road ruts and surface variation and add recognizable cart wheels and shafts. |
| Valmy windmill | 6 | `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `brunswick-paris`, `constitution-cinematic` | Four rotating sails provide the clearest landmark. The structure sits near the left edge on desktop and disappears from the phone battle crop. | Preserve it as a composition anchor and add working timber frames and canvas sails. |
| Valmy windmill mound | 4 | `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `brunswick-paris`, `constitution-cinematic` | The circular tiered base looks like a separate platform in an otherwise open field. | Blend it into a continuous ridge strong enough to communicate the reverse slope. |
| Prussian camp and tents | 5 | `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `brunswick-paris`, `constitution-cinematic` | The repeating pale tents identify the far camp, but from the wide camera they read as a cluster of little white blocks. | Use cloth ridges, a couple of distinct tent forms and camp paths. |
| Rail fences | 5 | `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `brunswick-paris`, `constitution-cinematic` | They give the outer field orientation but are thin and have little relationship to the battle lane. | Use the rails to frame paths and break up the edge with gate openings. |
| Background deciduous trees | 4 | `varennes-intro`, `varennes-choice`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `brunswick-paris`, `constitution-cinematic`, `brumaire-choice`, `directory-cinematic` | Identical faceted lollipops cast shadows but make the hills feel sparse and artificial. | Add a second canopy profile, band trees by slope and make foliage colors less uniform. |
| Bormida river | 4 | `marengo-battle`, `empire-cinematic`, `marengo-defeat` | The blue strip behind the poplars is thin and partly occluded by terrain. No crossing reads in the opening shot. | Build visible banks, water shading and a usable bridge. |
| Marengo poplar rows | 4 | `marengo-battle`, `empire-cinematic`, `marengo-defeat` | The plain green cones establish the field boundary but are conspicuously uniform. | Vary trunks and crowns and ground the tree rows in ditch and field geometry. |
| Alpine peaks and snow caps | 5 | `empire-cinematic`, `marengo-defeat` | The silhouette communicates the Alps, but similar cones and floating-looking snow caps read as repeated props. | Build an irregular connected mountain ridge with integrated snow. |
| Marengo farmhouse | 4 | `empire-cinematic` | The simple terracotta roof is recognizable, but the bare block provides little evidence of an inhabited village. | Add openings, walls and an approach linked to the nearby field. |
| Versailles palace wings and pavilion | 5 | `brumaire-choice`, `directory-cinematic` | The long symmetrical facade and wings establish a palace, but the frontage has little modeled depth and evokes the wrong setting. | Keep the palette and build a distinct Saint-Cloud exterior and orangery. |
| Versailles gate and railing | 5 | `brumaire-choice`, `directory-cinematic` | The black rails and gold arch read cleanly though they look like repeated sticks in close-up. | Add masonry and metalwork details, and frame the gate at the depth the story needs. |
| Versailles planted parterre | 5 | `brumaire-choice`, `directory-cinematic` | The hedge pattern and conical topiary give the forecourt structure, with uniform green surfaces and hard edges. | Vary hedge height and leaves and keep a clear approach to the focal characters. |
| Versailles forecourt, lawn and gravel path | 5 | `brumaire-choice`, `directory-cinematic` | The formal paths direct the eye, but the large planes have little wear, texture or elevation. | Break up the surfaces with gravel bands, edge trimming and localized wear. |
| Player and enemy musket infantry | 5 | `bastille-battle`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `marengo-battle` | The groups and coats read best from above. At default distance the dark Valmy armies blur together and some Bastille troops overlap the structure. | Add distinct faction silhouettes, period rank cues and terrain-aware positions. |
| Light infantry and riflemen | 4 | `bastille-battle`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `marengo-battle` | The lighter skirmishing figures are visible in wide shots but are hard to distinguish from the line infantry during combat. | Show a clear firearm profile and differently spaced skirmisher group. |
| Mounted dragoons and horses | 5 | `bastille-battle`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `marengo-battle` | The faster line and mounted silhouette read during movement, but individual riders have little separation at the default zoom. | Give riders and horses contrasting shapes and improve their formation spacing. |
| Musket smoke | 5 | `bastille-battle`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `marengo-battle` | Light bursts make firing visible. Large opaque-looking puffs rapidly cover formations. | Fade wisps faster and taper their size and opacity with distance. |
| Shot impacts and ground dust | 4 | `bastille-battle`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `marengo-battle` | Flat impact disks and puffs show where rounds land. Dense clusters cover the figures and read like stains. | Use short directional dust and ground-contact effects with a capped footprint. |
| Command rings and charge arrow | 5 | `bastille-battle`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `marengo-battle` | The bright rings give immediate feedback but cover much of the field and lack a legend. | Reduce opacity, show the affected unit edge, and label each effect the first time. |
| Terrain and rolling hills | 4 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre`, `varennes-intro`, `varennes-choice`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `brunswick-paris`, `constitution-cinematic`, `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic`, `brumaire-choice`, `marengo-battle`, `empire-cinematic`, `marengo-defeat`, `directory-cinematic` | Broad, smooth slopes recur across several settings and some locations look like buildings placed on a blank field. | Vary landform and material by setting and work roads and ridges into the terrain. |
| Gradient sky and horizon | 5 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre`, `varennes-intro`, `varennes-choice`, `valmy-republic`, `brunswick-paris`, `constitution-cinematic`, `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic`, `brumaire-choice`, `marengo-battle`, `empire-cinematic`, `marengo-defeat`, `directory-cinematic` | The quiet gradient sets mood, but the daylight horizon has little atmosphere. | Use layered haze and directionally coherent lighting across each environment. |
| Low-poly clouds | 4 | `intro`, `bastille-battle`, `valmy-republic`, `constitution-cinematic`, `marengo-battle` | Isolated faceted blobs stand out against the otherwise smooth gradient. | Use less geometric silhouettes and arrange layers at different distances. |
| Varennes stars and ember motes | 5 | `varennes-intro`, `varennes-choice` | The small points set a pleasant night tone. Some feel disconnected from the nearby firelight. | Distinguish distant sky points from local warm particles. |
| Ambient field and plaza particles | 4 | `intro`, `explore-paris`, `bastille-choice`, `bastille-battle`, `bastille-falls`, `bastille-massacre`, `valmy-republic`, `valmy-monarchy`, `valmy-abroad`, `brunswick-paris`, `constitution-cinematic`, `kings-trial`, `girondin-cinematic`, `terror-intro`, `terror-choice`, `eternal-terror`, `clemency-cinematic`, `thermidor-cinematic`, `marengo-battle`, `empire-cinematic`, `marengo-defeat` | Pale dots provide motion but stand in for more specific smoke, fog or dust. | Replace generic motes with atmosphere tied to time, surface and weather. |
| Field cannon and carriages | 5 | `valmy-republic`, `marengo-battle` | Spoked wheels and barrels are recognizable at the flank, where the camera sees the guns behind the line. | Give the battery a distinct position in the default composition and tie order feedback to the gun crews. |
| French camp tents at Marengo | 5 | `marengo-battle` | The camp is visible from the flank as pale tents behind the artillery. It is hard to orient to from the opening camera. | Show the tents at a readable distance and give the camp varied tent forms and clearer paths. |

## Top 10 fixes for this episode

1. **Give cinematics a visible Next control.** Let a tap reveal the current line, then advance on a labelled button. Preserve completed text long enough to read. `src/experience/ui/Overlay.tsx`, `src/locales/en/components/experience.json`, `src/locales/uz/components/experience.json`, `src/locales/ko/components/experience.json`.
2. **Make the framing part of each beat.** Clamp the siege orbit to keep the battle visible. On phones, keep Danton at the Bastille, both royals at Varennes, all three trial figures and both Terror speakers in view. Give the question and date a consistent readable surface. `src/experience/scripts/frenchRevolution.ts`, `src/experience/director/CameraDirector.tsx`, `src/experience/ui/Overlay.tsx`, `src/experience/ui/timur.css`.
3. **Teach and label combat.** Separate sound and morale, describe the three orders at phone width, and show who will be hit when aiming artillery. `src/experience/ui/Overlay.tsx`, `src/experience/ui/timur.css`, `src/experience/battle/BattleView.tsx`, `src/locales/en/components/experience.json`, `src/locales/uz/components/experience.json`, `src/locales/ko/components/experience.json`.
4. **Make tactical prompts reachable under normal battle timing.** Trigger the Prussian attack and Kellermann’s flank from a battlefield state or an earlier time. Ensure the game can service the prompt before it locks in a rout. `src/experience/scripts/frenchRevolution.ts`, `src/experience/battle/battleSim.ts`, `src/experience/battle/BattleView.tsx`.
5. **Separate siege victory and defeat on screen.** Put defenders on the Bastille walls, use a real drawbridge state, and show surrender or dispersal before leaving the plaza. `src/experience/scripts/frenchRevolution.ts`, `src/experience/world/revolution.tsx`, `src/experience/battle/BattleView.tsx`, `src/experience/battle/battleSim.ts`.
6. **Make camera cuts respect the authored shot order.** Resolve each spline and its offset from a single elapsed clock. Clamp interpolation at slow frame rates and coordinate cuts with the visible speaker and the moment described. `src/experience/director/CameraDirector.tsx`, `src/experience/scripts/frenchRevolution.ts`.
7. **Stage the historical decisions where they happen.** Give the trial its Assembly and the coup its Saint-Cloud orangery. Show the scaffold coming down in the Girondin and clemency routes. Give Marengo victory a coronation shot and bring the hero figures and crowds into the same scale. `src/experience/scripts/frenchRevolution.ts`, `src/experience/types.ts`, `src/experience/world/WorldScene.tsx`, `src/experience/world/revolution.tsx`, `src/experience/world/colonial.tsx`, `src/experience/world/HeroCharacter.tsx`.
8. **Keep all four Paris dossiers available on the intended path.** Route both Bastille approach controls to the same panel, keep the markers inside the mobile view, and give bread, colors and cannon identifiable props. `src/experience/ui/Overlay.tsx`, `src/experience/world/WorldScene.tsx`, `src/experience/world/revolution.tsx`.
9. **Make the ending easy to read and replay.** Keep completed epilogue paragraphs accessible, use a recognizable route backdrop and wrap long rewind checkpoints at 390 px. Label divergence as a decision metric so a 0% score reads correctly on an alternate ending. `src/experience/ui/Overlay.tsx`, `src/experience/ui/GameLayer.tsx`, `src/experience/ui/timur.css`, `src/pages/Experience3D.tsx`, `src/experience/store.ts`.
10. **Fix the localization defects.** Synchronize the HTML language with i18next and make the Uzbek parley state that the garrison hands over the powder. `src/i18n.ts`, `index.html`, `src/locales/uz/experience/french-revolution.json`.

## Story transitions

This is the episode inventory. The browser-verified coverage appears above. The inventory comes from `src/experience/scripts/frenchRevolution.ts`.

| Beat | Kind | Environment | Destinations |
| --- | --- | --- | --- |
| `intro` | cinematic | `paris-1789` | `explore-paris` |
| `explore-paris` | explore | `paris-1789` | `bakery` (optional), `cockade` (optional), `barricade` (optional), `bastille` → `bastille-choice` |
| `bastille-choice` | choice | `paris-1789` | `storm` → `bastille-battle`, `parley` → `varennes-intro` |
| `bastille-battle` | battle | `paris-1789` | Win → `bastille-falls`, defeat → `bastille-massacre` |
| `bastille-falls` | cinematic | `paris-1789` | `varennes-intro` |
| `bastille-massacre` | cinematic | `paris-1789` | `ending` |
| `varennes-intro` | cinematic | `varennes` | `varennes-choice` |
| `varennes-choice` | choice | `varennes` | `arrest` → `valmy-republic`, `restore` → `valmy-monarchy`, `let-pass` → `valmy-abroad` |
| `valmy-republic` | battle | `valmy` | Win → `kings-trial`, defeat → `brunswick-paris` |
| `valmy-monarchy` | battle | `valmy` | Win → `constitution-cinematic`, defeat → `brunswick-paris` |
| `valmy-abroad` | battle | `valmy` | Win → `terror-intro`, defeat → `brunswick-paris` |
| `brunswick-paris` | cinematic | `valmy` | `ending` |
| `constitution-cinematic` | cinematic | `valmy` | `ending` |
| `kings-trial` | choice | `paris-terror` | `execute` → `terror-intro`, `exile` → `girondin-cinematic` |
| `girondin-cinematic` | cinematic | `paris-terror` | `ending` |
| `terror-intro` | cinematic | `paris-terror` | `terror-choice` |
| `terror-choice` | choice | `paris-terror` | `purge` → `eternal-terror`, `danton` → `clemency-cinematic`, `thermidor` → `thermidor-cinematic` |
| `eternal-terror` | cinematic | `paris-terror` | `ending` |
| `clemency-cinematic` | cinematic | `paris-terror` | `ending` |
| `thermidor-cinematic` | cinematic | `paris-terror` | `brumaire-choice` |
| `brumaire-choice` | choice | `versailles` | `coup` → `marengo-battle`, `refuse` → `directory-cinematic` |
| `marengo-battle` | battle | `marengo` | Win → `empire-cinematic`, defeat → `marengo-defeat` |
| `empire-cinematic` | cinematic | `marengo` | `ending` |
| `marengo-defeat` | cinematic | `marengo` | `ending` |
| `directory-cinematic` | cinematic | `versailles` | `ending` |
| `ending` | ending | Previous scene | Resolves from route flags |

## Tactical choices

| Battle configuration | Trigger | Options |
| --- | --- | --- |
| `bastille-battle` | `drawbridge` · 10 s | `cut-chains`, `cannon` |
| `bastille-battle` | `white-flag` · 30 s | `accept-terms`, `no-quarter` |
| `bastille-battle` | `volley` · player morale below 50% | `hulin`, `take-cover` |
| `valmy-republic` | `cannonade` · 10 s | `answer-guns`, `reverse-slope` |
| `valmy-republic` | `brunswick-attack` · 34 s | `bayonets`, `dragoons` |
| `valmy-republic` | `vive-la-nation` · player morale below 55% | `hat-on-sword`, `close-ranks` |
| `valmy-monarchy` | `cannonade` · 10 s | `answer-guns`, `reverse-slope` |
| `valmy-monarchy` | `brunswick-attack` · 34 s | `bayonets`, `dragoons` |
| `valmy-monarchy` | `vive-la-nation` · player morale below 55% | `hat-on-sword`, `close-ranks` |
| `valmy-abroad` | `cannonade` · 10 s | `answer-guns`, `reverse-slope` |
| `valmy-abroad` | `brunswick-attack` · 34 s | `bayonets`, `dragoons` |
| `valmy-abroad` | `vive-la-nation` · player morale below 55% | `hat-on-sword`, `close-ranks` |
| `marengo-battle` | `surprise` · 8 s | `consular-guard`, `counterattack` |
| `marengo-battle` | `desaix` · 32 s | `desaix-attack`, `marmont-guns` |
| `marengo-battle` | `kellermann` · 44 s | `charge`, `pursue` |
| `marengo-battle` | `retreat` · player morale below 50% | `bonaparte-rides`, `rally-village` |

## Ending variants

| Ending id | Title | Required route flags | Captures |
| --- | --- | --- | --- |
| `constitutional-monarchy` | The King Who Learned to Share | `restored`, `valmy:won` | desktop · phone |
| `girondist-victory` | The Girondin Republic | `exiled` | desktop · phone |
| `girondist-victory-danton` | The Girondin Republic | `danton-path` | desktop · phone |
| `robespierre-eternal` | The Republic of Virtue | `purge` | desktop · phone |
| `napoleonic-empire` | The Eagle and the Crown | `marengo:won` | desktop · phone |
| `directory-republic` | The Stubborn Republic | `refused-coup` | desktop · phone |
| `old-regime` | The Old Regime Returns | `bastille:defeat` | desktop · phone |
| `old-regime-valmy` | The Old Regime Returns | `valmy:defeat` | desktop · phone |
| `old-regime-marengo` | The Old Regime Returns | `marengo:defeat` | desktop · phone |

A query-string jump straight to `ending` loads the default `napoleonic-empire` without the route flags. Confirm each ending through play.
