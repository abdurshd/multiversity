# Game design direction — 2026-12-01

Full version (shared with fver): https://claude.ai/artifact/GnP4ntPYgpBAdjmLSQtPaH

## Pillars

1. **Act, don't read.** Every scene gives the player a verb (move, persuade, command, allocate, intercept). Text arrives one line at a time.
2. **Always know the goal.** One objective line, a short mission card per scene, a visible clock when time matters.
3. **History is the ghost.** Each decision knows what really happened; the game shows when you break from history and how far your world drifted.
4. **The multiverse is the reward.** Endings are collected across plays, undiscovered ones show as locked worlds, and the player can rewind to any decision.

## Shared systems (step 1, this change)

- `src/experience/audio/sound.ts`: procedural Web Audio engine (no audio files). Ambience bed per environment (`ambienceFor`), a music pad per mood (calm / tense / battle / resolve / dark), UI cues, battle effects fed from `BattleState.fx` counters. Mute is remembered in `localStorage['mv:muted']`.
- Ghost of History: `ExperienceChoice.historical` and `EndingDef.historical` mark the real road. `store.choose` records a `Decision`; the overlay shows a banner and a Divergence gauge. Choices with no marked option (fictional decisions) do not count.
- Multiverse panel on the ending screen: worlds discovered (`localStorage['mv:worlds:<chapterId>']`, endings grouped by title), divergence bar, rewind buttons.
- Rewind: `store.gotoBeat` saves a `Checkpoint` on arrival at every choice or battle beat; `rewindTo(i)` restores it.

When adding a new episode, mark the historical option on every choice that has a real counterpart, and the ending closest to real history.

## Next steps

1. Rebuild Russian Empire as the flagship of the new style (Standoff on Senate Square).
2. Rebuild Lenin, USSR collapse, COVID and AI on the same pattern.
3. Walkable explore scenes and direct battle command for the battle episodes.
4. Cold War episode; finish and merge Hitler Rise and Future Earth.
5. War table campaign map.
