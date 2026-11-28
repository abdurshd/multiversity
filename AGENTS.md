# Multiversity — Agent Guide

## What this is
An interactive alternate-history explorer: a React SPA covering 15 historical events (1370 AD → 3000+ AD) with branching timelines and 3D campaign simulations. Educational platform with multilingual UI.

## Stack
- **React 19 + TypeScript + Vite**.
- 3D: Three.js + React Three Fiber + Drei + postprocessing (Bloom, Noise, Vignette, ChromaticAberration); @react-three/rapier (installed, lightly used).
- Styling: **Tailwind CSS v4** (`@tailwindcss/postcss`) + Framer Motion; custom CSS vars/animations in `src/styles/index.css`.
- Data viz: D3.js (timelines, comparison mode).
- **i18n: i18next** + browser-languagedetector — **EN + UZ + KO** (Korean added 2026-06). Detection order: localStorage → timezone (Asia/Tashkent|Samarkand→uz, Asia/Seoul→ko) → navigator → `en`.
- State: local hooks + `useSimulation` (Zustand installed but unused). Icons: Lucide React.

## Repo layout
- `src/pages/` — 13 pages (Landing, Chapters list/detail, SimulationHub, TimelineExplorer, ComparisonMode, 6 info pages, 404).
- `src/components/simulation/` — GenericCampaign3DView (~1017 lines base 3D engine), ScenarioRunner, 15 chapter 3D views, createChapter3DView factory.
- `src/components/common/` — NavigationHeader, Footer, AnimatedCharacter, Breadcrumb, LanguageSwitcher, ParticleSystem.
- `src/data/chapters/` — 15 chapter `.ts` data files.
- `src/simulation/` — createCampaignEngine, chapter3dConfigs (~1050 lines), campaignTypes, registry.
- `src/experience/` — cinematic Timur experience (localizeScript, director, world, battle, ui).
- `src/locales/{en,uz,ko}/` — namespaced JSON, 38 files each, full parity.
- `src/hooks/useSimulation.ts`, `src/types/index.ts`, `src/i18n.ts`.
- `public/` — `Hero.mp4`, `og-card.png`, `_redirects`, chapters/images/models.

## Commands
- `npm run dev` — Vite dev server.
- `npm run build` — `tsc && vite build`.
- `npm run preview`, `npm run lint` (eslint, `--max-warnings 0`).

## Deployment & infrastructure
- **Netlify** (host `multiversity.netlify.app`). `public/_redirects` provides the SPA fallback: `/*  /index.html  200` so deep links like `/chapters/:id` and `/simulation/:id` resolve when opened/shared directly.
- Repo: `https://github.com/abdurshd/multiversity.git` (default branch `main`).

## Key decisions & why
- **4-stat campaign system** (chaos/freedom/diplomacy/strength, 0-100): choices accumulate impacts on nodes/fronts/branches; softmax converts branch scores to a probability distribution; seeded randomness (`hashString`/`seededUnit`) keeps visuals deterministic.
- Data flow: chapter data → `useSimulation` → CampaignBuildInput → `createCampaignEngine` → CampaignState → GenericCampaign3DView.
- **Chapter translation-key contract** (previously caused silent fallbacks): keys MUST be the exact **hyphenated** `id` strings from `src/data/chapters/*.ts` (e.g. `emir-timur`), NOT underscored. Top-level scenario block key is literally `scenarios` (not `interactive_scenarios`). `figures.<id>` and `timelines.<id>` have no hyphen→underscore fallback, so a mis-keyed figure/timeline silently falls back to the `.ts` defaultValue.

## Gotchas
- **Untranslated components are the recurring bug.** When touching any UI, sweep all locales (`en`/`uz`/`ko`) — all three must stay at full parity. `i18n.ts` statically registers base namespaces for all 3 langs; chapters load dynamically via `import.meta.glob('./locales/*/chapters/*/chapter.json')`.
- Social-preview / URL-sharing: OG tags live in `index.html` (`og:image` → `/og-card.png`); the `_redirects` 200-rewrite is what makes shared deep links render instead of 404ing — don't remove it.
- Experience script is translated via `src/experience/localizeScript.ts` (`experience-${chapterId}` ns) and re-runs on `i18n.language` change.

## House rules (shared)

- Default branch is `main`. Production is hosted on Netlify (`multiversity.netlify.app`); check the deploy section before pushing. Never commit or push unless asked.
- Commits: short imperative subject, no emoji, no AI attribution or `Co-Authored-By` lines.
- Never commit `.env` files, agent scratch output (`.playwright-mcp/`, `tmp/`, `output(s)/`, `test-results/`), logs or screenshots; they are gitignored.
- TypeScript: no `any` (use `unknown` plus a type guard); tests live next to the source as `foo.test.ts`.
- Done means the gates pass and the change was exercised in the running app (browser or device); say which.
- Verify review and audit findings against real behaviour before fixing; fix only the confirmed ones.
- Plans and audits go in `docs/` as `<topic>-YYYY-MM-DD.md`; newer docs win; nothing new at the repo root.
- Every new user-facing string goes into every locale (en, ko, uz) in the same change, written idiomatically: no machine translation, no calques. Uzbek Latin uses `oʻ`/`gʻ` with U+02BB and `ʼ` (U+02BC) for the tutuq belgisi.

## Agent memories

This project has persistent agent memories beyond this file. Check them when you need deployment details, past decisions and their reasons, or prior audit findings — before re-deriving anything from scratch.

- **Claude memory**: `~/.claude/projects/-Users-ricky-dastur-multiversity/memory/MEMORY.md` (index; one file per topic in the same folder)
- **Codex memory**: `~/.codex/memories/memory_summary.md` (project section for this repo), `~/.codex/memories/MEMORY.md`, and per-session summaries in `~/.codex/memories/rollout_summaries/`
