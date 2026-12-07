# Autodev State

Machine-readable enough for the next session; keep it short and current.

- **Cycle**: 84 (research, store reviews and forums)
- **Phase**: 0 (Foundation), in progress
- **Current task**: none (cycle 84 done)
- **Last cycle summary**: cycle 1 bootstrap: kit moved to root, environment checked, 5 research agents run, ADR-0001..0007 written, 99-item backlog, COMPETITORS.md and THIRD_PARTY.md filled. No application code yet.

## Rotations

- **Next audit area** (1-10): 4 (security and privacy; cycle 87)
- **Next research focus**: new platform capabilities (cycle 90; store reviews/forums done cycle 84, RV-001..018; Brazil/LatAm third pass done cycle 78, L-129..L-143, L-143 retries blocked pages; health and wearables third pass done cycle 72, HW-119 tracks a follow-up; nutrition second pass done cycle 66, NU-117..131; training loggers second pass done cycle 60, TL-128 tracks a third) (older note: training loggers (Brazil/LatAm second pass done cycle 54, snippet-only; L-122 tracks a third pass with page reads); earlier note: repeat from training loggers (platform capabilities done cycle 30; store reviews/forums done cycle 24 but Reddit was unreachable; first-party pricing for Whoop/Oura/Strava/Yazio/Lose It still unverified, see X-004)
  (order: training loggers -> nutrition -> health and wearables -> Brazil and LatAm ->
  app store reviews and forums -> new platform capabilities -> repeat)

## Environment notes

- Development machine: Windows. iOS/watchOS compiled only in the macOS CI job.
- Local Supabase requires Docker Desktop to be running.
- Checked 2026-12-06 (cycle 1), Windows 11 Pro, PowerShell 5.1 + Git Bash:
  - git 2.48.1, node 22.15.0, pnpm 10.20.0, corepack 0.32.0, npx 10.9.2, python 3.14.3, uv 0.13.10
  - gh: NOT installed (no CI inspection, PR or run-log access from here). Owner action needed.
  - docker: NOT installed, daemon not running: no local Supabase, no pgTAP. Owner action needed.
  - supabase CLI: not installed globally (use `npx supabase` / pnpm dev dependency instead).
  - MCP: project servers context7 and playwright are NOT loaded in the cycle-1 session
    (project .mcp.json servers need approval and a session restart). context7.com is reachable.
    Fallback: WebSearch/WebFetch against official docs; Playwright via `npx playwright`.
  - Sandbox note: custom agents in `.claude/agents/` are only picked up at session start; in the
    cycle that creates them, use `general-purpose` agents told to read the agent file.
  - Git remote: origin https://github.com/gabrielteotonio10/fitness-app.git, push to main works.
  - `COMO_USAR.md` (owner guide, Portuguese) is git-ignored on purpose; kit zip is ignored too.

## Known issues

- No `gh`, no Docker on this machine: CI status unreadable, F-007 pgTAP cannot run locally (see NEEDS_HUMAN).
- Custom agents in `.claude/agents/` were not loaded in cycle 1; next cycles should find them as normal agent types.

## Look at first next cycle

- Cycle 63 is audit area 10 (store readiness); cycle 62 shipped progression.ts; earlier note: cycle 61 was build: mobile logging UI saving drafts via localPrefs + WORKOUT_DRAFT_KEY (workout tables + logging UI wired to workoutSession.ts, or consent table); cycle 60 research; audit rotation next is area 10 (store readiness) in cycle 63. Cycle 57 audit area 9 done (see DQ-001..006). Earlier: cycle 56 shipped adaptiveTdee.ts; earlier note: cycle 55 shipped nutritionTargets.ts. Phase 0 leftovers: F-007 RemoteAdapter + SEC-001 consent table (both need Docker for pgTAP; build code, queue tests), mobile wiring of exercise search (T-001 part 3, new `features/training` folder, see CH-001), persistence via F-009 for profile/units.
- Playwright visual check of themes, gallery, body tab and side rail has been pending since cycle 5 (sandbox denied serving the export). Backlog CH-003 tracks it; try `npx playwright` with a static server started in the same command.
- Next audit: area 10 in cycle 63; next research: cycle 60.

- Cycle 64 should be build: workout tables + logging UI wiring drafts, or consent table. Cycle 66 research (nutrition).

- Cycle 64 shipped trainingAnalytics.ts (T-013 part 1). Cycle 65 build: workout tables + logging UI, or consent table. Cycle 66 research (nutrition).

- Cycle 65 shipped csvImport.ts (T-011 part 1). Cycle 66 research (nutrition). Cycle 67 build: workout tables + logging UI, or consent table (both need Docker for pgTAP; no supabase/ dir exists yet).

- Cycle 66 was research (nutrition second pass), no code. Cycle 67 build: workout tables + logging UI, or consent table. Cycle 69 audit area 1. Unverified: Lose It, YAZIO, FatSecret, Lifesum, Carbon pricing.

- Cycle 67 shipped nutritionDiary.ts (N-003/N-007 part 1). Cycle 68 build: workout tables + logging UI, consent table, or diary UI. Cycle 69 audit area 1 (accessibility).

- Cycle 68 shipped recovery.ts (R-005/R-006/R-007 core). Cycle 69 audit area 1 (accessibility). Cycle 70 build: workout tables + logging UI, consent table, or diary UI.

- Cycle 69 audit area 1 done: A11Y-001..008 in backlog (reduce motion and Sheet focus are P1). Cycle 70 build: A11Y-001/003 or workout tables/logging UI. Cycle 72 research (health and wearables).

- Cycle 70 shipped useReducedMotion + Sheet reduce motion and NumericStepper adjustable semantics (A11Y-001/003). Cycle 71 build: A11Y-002 Sheet focus, or workout tables/logging UI. Cycle 72 research (health and wearables).

- Cycle 71 shipped A11Y-002 (Sheet focus to title, restore on close, Escape on web). Cycle 72 research (health and wearables). Cycle 73 build: workout tables/logging UI or A11Y-004.

- Cycle 72 was research (health and wearables third pass, no code; HW-101..119). Cycle 73 build: workout tables/logging UI or A11Y-004. Cycle 75 audit area 2.

- Cycle 73 shipped A11Y-004 (Toast durations/pause/single announcement). Cycle 74 build: workout tables/logging UI or A11Y-005. Cycle 75 audit area 2.

- Cycle 74 shipped A11Y-005 (TextField error announced once, describedby, inputMode/autoComplete; ListRow glyph hidden). Cycle 75 audit area 2 (UX). Cycle 76 build: workout tables/logging UI or A11Y-006.

- Cycle 75 audit area 2 done (UX): visual-check script works (needs `npx playwright install chromium` once), tab bar label clipping and rail active colour fixed, UX-001..004 in backlog. Cycle 76 build: workout tables/logging UI or A11Y-006. Cycle 78 research (Brazil/LatAm).

- Cycle 76 shipped html lang/dir (A11Y-006 part 1). Cycle 77 build: workout tables/logging UI or rest of A11Y-006. Cycle 78 research (Brazil/LatAm).

- Cycle 77 shipped native RTL flag (I18nManager) and SkeletonGroup (A11Y-006 part 2; I18N-002 partly: tab rail by start side remains). Cycle 78 research (Brazil/LatAm). Cycle 79 build: workout tables/logging UI.

- Cycle 78 was research (Brazil/LatAm third pass, no code; L-129..L-143). Cycle 79 build: workout tables/logging UI. Cycle 81 audit area 3 (performance).

- Cycle 79 shipped the Train tab logging UI (features/training). Cycle 80 build: rest timer UI + previous performance inline, or consent table. Cycle 81 audit area 3 (performance; note the 950 KB exercise seed chunk).
- Cycle 80 shipped RestTimer (T-004 part 5). Cycle 81 audit area 3 (performance). Previous performance inline needs workout tables.
- Cycle 81 audit area 3 done (PERF-001..004; debounced draft writes shipped). Cycle 82 build: PERF-001 or consent table. Cycle 84 research.
- Cycle 82 shipped PERF-001 (slim exercise index). Cycle 83 audit? no: 83 is audit area 4 (security, N%6==3 -> cycle 87 per rotation note); build next: consent table or PERF-002. Cycle 84 research (store reviews/forums).
