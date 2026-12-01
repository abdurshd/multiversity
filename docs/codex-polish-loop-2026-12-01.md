# Codex polish loop (2026-12-01)

Goal: every episode, scene and 3D object scores about 9/10 from a first-time player's view.

Loop, run by Codex CLI on the maintainer's Mac:
1. Play every episode end to end in a real browser, every scene and branch (`?beat=<id>` jumps help reach each one).
2. Score each scene 1-10 on: clarity for a new player, 3D look (models, materials, lighting, camera), motion, UI polish, and correctness in en/uz/ko.
3. Rebuild anything under 9, then re-test and re-score.
4. Commit each round to this branch so the deploy preview updates.

Scores per round are recorded in `docs/codex-scores-2026-12-01.md`.
