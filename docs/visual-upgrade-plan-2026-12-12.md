# Visual upgrade · 12 December

Source audit against the December reviews. Several earlier issues already have fixes here, including character sculpts, branching civic scenes and deployment presets.

Open `/experience/<chapter>?beat=<scene>`. The second scene in a row is a battle.

| Chapter | Initial issue | New detail | Scenes |
| --- | --- | --- | --- |
| `timur-legacy` | Large gaps between monuments, camera buttons do all travel. | Market awnings, carpets and court walk | `explore-city` · `wall-battle` |
| `us-independence` | Dense facades but no way to walk from bell to print shop. | Print shop, paper and crates | `explore-philadelphia` · `yorktown-allied` |
| `french-revolution` | Street landmarks are close enough for a foot approach. Ranks resemble colonial troops. | Bread tables and street barricades | `explore-paris` · `bastille-battle` |
| `lincoln-era` | Tricornes on Civil War infantry, distant overlooks need to stay accessible. | Station freight and Civil War caps | `explore-springfield` · `gettysburg-hold` |
| `world-war-1` | Sarajevo street and witnesses are seen from above. | Street lamps and bridge approach | `explore-sarajevo` · `marne-wheel` |
| `world-war-2` | Deck and interior shots need their own framing. London has room for street exploration. | London lamps and landing relief | `explore-london` · `omaha-go` |
| `korea-destiny` | Seoul gate and parallel are disconnected clicks. Incheon spans water. | Utility lines and river crossing | `explore-seoul` · `pusan-battle` |
| `cold-war` | Airfield and cabinet play the same despite very different scales. | Airlift supplies and runway walk | `explore-berlin` · `cuba-battle` |
| `russian-empire` | Guard standoff dominates, hard to follow the courier's destinations. | Courier tracks and larger regiments | `square` |
| `lenin-revolution` | Separate renderer, wet street lacks reflected light. | Pools of light on wet cobbles | `district` |
| `ussr-collapse` | Square and hall evidence tables look static from above. | Radio dial and telex in the hall | `square` |
| `hitler-rise` | Paper crisis props are mostly static. Preserve restrained treatment. | Loose banknotes around the cart | `explore-munich` · `odeon-battle` |
| `covid-pandemic` | Bed rows are hard to distinguish at a distance. | Bed markers and monitor traces | `explore-hospital` |
| `ai-revolution` | Status of the computing floor is hard to read while walking. | Rack bays and activity lights | `explore-datacenter` |
| `future-earth` | Mars needs more depth and atmospheric movement at ground level. | Mesas and blowing Martian dust | `explore-olympus` · `mars-battle` |

## Work order

- [x] Battle. Already 210–460 simulated pieces, but overlapping types, converging ranks, weak ground contact and little sense of momentum. Expand with inexpensive instanced ranks, clearer fronts, casualties, charges, volley cues and dust.
- [x] Table. Replace the tiny static deployment diagram with shaded relief, terrain-specific landmarks, sector borders, routes, moving fronts and live unit counts. Use schematic field coordinates, not invented national boundaries or historical headcounts.
- [x] World. Fix shared sky and fog, enrich surface grain, rim light, shadows, grading, costume detail and camera framing. Preserve low tier and reduced motion.
- [x] War episodes. Stage period details and playable street routes for the eight older campaigns. Keep distant, indoor and offshore subjects accessible through the original overview.
- [x] Other episodes. Add local motion and physical clues in all seven worlds. Keep custom civic controls and WebGL fallbacks.
- [x] Timelines and Compare. Unlabelled points, 40px controls and clustered years obscure progression. Improve chart interaction and date legibility.
- [x] Legacy campaign. Glowing spheres obscure settlements. Improve relief and movement. Keep default redirects. Expose the map via `?view=campaign` from timelines.
- [x] Check tap-to-walk routes, front markers and episode loading. The companion ranks follow simulated units and do not alter balance.
- [x] Verify build, lint, battle progression and UI locale parity. No narration changes.
- [ ] Review updated desktop and phone renders, touch targets, camera occlusion, voice playback and frame rates in a real browser. Round 2 used the supplied screenshots and CPU checks only.

## Review notes

Try `/timeline/timur-legacy/immortal-emir`, `/compare` and `/simulation/timur-legacy?view=campaign`. Strategy maps open wide with optional close-ups. The eight new walks default to street view with an overhead toggle.

CPU checks covered 69 sets, 113 walking destinations, 35 battles at two detail levels, 70 simulated outcomes and 76 campaign snapshots. Rendering checks used a stub renderer, canvas and asset loading. Two existing assertions also fail on HEAD. Lenin expects a text fallback key, and USSR expects mandatory reports although the UI allows skipping them.

## Round 2 · browser review

The screenshots show washed-out ground, tiny blocks, hidden surf and a campaign slab without geographic context. Some scenes override the shared camera. The decision panel also masks the near army.

- [x] Replace the distant view with a formation fit, battle lighting, terrain, separated ranks, persistent casualties and impact feedback.
- [x] Stage Omaha from shore to ridge, reinforce period details across the other fields.
- [x] Replace abstract campaign terrain with geographic theaters, moving armies, city names, fullscreen and a pre-battle fly-in.
- [x] Expand the deployment map and draw figures.
- [x] Improve the inhabited worlds and check framing, routes and builds.

Regional sheets show local routes only. Cold War replay uses the world sheet so both sides are present. The game has no historical headcounts for replay, so the numbers count miniature ranks scaled by each unit’s configured size. Fly-ins use starting game strengths. Fronts, offsets and pins are schematic. The 38° guide is a latitude, not a claim about a border. Map introductions advance after 5.2 seconds or on tap. Interacting with the chart suspends the timer. Reduced motion skips the flight. The original 3D detail remains available from a campaign scenario.

Checks include 150 server-rendered maps (15 campaigns and 35 battles in three languages) and 140 opening formation projections. At 1440 × 900 the projected infantry spans 5–94% horizontally at Gettysburg and 14–95% at Omaha, with all six beached craft centers in frame. A sampled terrain test caught and corrected a blocked sightline at Valmy. The Bastille walls and Omaha bluff still hide a few figures from some angles. Projection checks cannot catch buildings, trees or HUD overlap.

Round 2 also checked 70 deployment views against live counts, sampled instance matrices at five times on both detail tiers and reran all 70 battle simulations and 113 destinations. Formation spacing, speed variation and turns can affect balance. The extra ranks and background effects are visual. The World War II replay focuses on Europe. Incheon stays a scripted landing. The elephant escort appears only on the alternate western campaign.

## Extra review paths

- Use the chapter and scene pairs above for all 15 worlds. For elephants, the harbor and the snow pass try `/experience/timur-legacy?beat=gates-battle`, `/experience/korea-destiny?beat=landing` and `/experience/korea-destiny?beat=chosin-battle`.
- At `/experience/lincoln-era?beat=gettysburg-hold` or `/experience/world-war-2?beat=omaha-go` let the map descend, expand the deployment chart, begin and orbit. The field map can restore automatic tracking.
- Use `/simulation/timur-legacy?view=campaign`, `/simulation/world-war-2?view=campaign`, `/simulation/korea-destiny?view=campaign` or `/simulation/cold-war?view=campaign`. Expand with the top-right button. Escape closes the map.
