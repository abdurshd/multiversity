# Episode quality audit — 2026-12-01

Scope: the 12 playable 3D episodes on `main` (7 battle episodes, 5 negotiation/civic episodes built later by a different agent), plus the build gates.

## How it was checked

- `pnpm lint`, `tsc --noEmit`, `pnpm build`.
- Locale parity script over every `en`/`uz`/`ko` JSON file (missing keys, extra keys, untranslated strings).
- Story-graph walker over every episode script: dangling `next` targets, unreachable beats, explore beats with no exit, unknown cast ids, missing face textures, bad `linkedTimelineId`s, and which endings each path reaches (choice flags and stat effects, battle victory/pyrrhic/defeat, tactical-event flags, the `:commanded` flag).
- Headless Chromium (software WebGL) against a production build: each episode opened at 960×600, plus phone (390×844) and Uzbek spot checks, with console errors and failed requests captured.

## Results that were already fine

- Type check and build passed. Locale parity is complete across all three languages.
- Every battle episode's story graph is sound: no dangling links, no unreachable beats, and every ending can be reached (Timur 5/5, US Independence 7/7, French Revolution 9/9, Lincoln 8/8, WWI 7/7, WWII 5/5, Korea 6/6). Russian Empire, Lenin and USSR reach all their endings too.
- No runtime errors or failed requests in any episode.

## Fixed in this pass

| Problem | Fix |
| --- | --- |
| `pnpm lint` failed on `main` (unused eslint directive in `greatwar.tsx`) | Removed |
| The landing page bundle carried every episode, three.js and all 36 episode translation files (3.75 MB) | Heavy routes are lazy; episode translations load when the episode opens (main bundle 800 KB) |
| Uzbek used ASCII `'` and U+2018 for oʻ/gʻ (about 3,800 places), against the house rule | Values now use U+02BB for oʻ/gʻ and U+02BC for the tutuq belgisi, including `russia/text.ts` and the language switcher |
| Explore prompt was `nowrap`, centred at the top, and ran under the Exit button and the stats bar below ~1400px | Wraps below the top row |
| Mobile HUD layout existed only for Timur | The shared rules now apply to all seven battle episodes |
| 3D landmark and character labels used drei's default z-index, so they floated above HUD panels; distance scaling made them giant up close and unreadable far away | Labels sit under the HUD at a fixed readable size; landmark labels are clickable |
| Long character roles ran off narrow screens | They wrap |
| Page behind most episodes could still scroll (the lock existed only for Timur and Russian Empire) | Locked for every episode |
| The "episode unavailable" page said Timur is the only playable chronicle | Copy updated in all three languages |
| COVID and AI episodes rendered a second `<main>` inside the app's `<main>` | Changed to `<div>` |
| 29 uncommitted translation fixes existed only in the local folder | Committed |

## Not fixed: design-level issues for a follow-up

1. **The five later episodes (Russian Empire, Lenin, USSR collapse, COVID, AI Revolution) play like worksheets, not games.** Each one is a small static diorama with a large text panel, a "read 3 reports, then pick" loop, and heavy disclaimer copy ("fictional teaching model", "not a forecast"). Russian Empire has 7 beats and a 3-click negotiation with 8 combinations and one route to the best ending. The battle episodes have 20–39 beats. These need a gameplay redesign rather than bug fixes.
2. **Two text systems.** Russian Empire keeps its strings in `russia/text.ts` (TS objects per language) instead of the locale JSON, and COVID, AI, Lenin and USSR each have their own overlay, CSS and WebGL-fallback code. `Experience3D.tsx` special-cases them with nested ternaries.
3. **Overlapping labels.** A character's name plate and the landmark label for the same person can overlap (for example "Archduke Franz Ferdinand" and "The Archduke"). Labels can also overlap each other when landmarks are close together.
4. **The shared start-screen tagline** ("Explore, decide, and command") is used for negotiation episodes where nothing is commanded.
5. **Still to build:** Hitler Rise and Future Earth episodes sit on unmerged branches. Cold War has no episode.
