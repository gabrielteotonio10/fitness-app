# Autodev State

Machine-readable enough for the next session; keep it short and current.

- **Cycle**: 37 (build, F-009 part 2)
- **Phase**: 0 (Foundation), in progress
- **Current task**: none (cycle 37 done: SqliteLocalStore adapter; next: open DB at app start and persist unit/language prefs (F-017), then Supabase RemoteAdapter after F-007; Playwright visual check still pending; cycle 39 audit area 6)
- **Last cycle summary**: cycle 1 bootstrap: kit moved to root, environment checked, 5 research agents run, ADR-0001..0007 written, 99-item backlog, COMPETITORS.md and THIRD_PARTY.md filled. No application code yet.

## Rotations

- **Next audit area** (1-10, see PROMPT.md 5.4): 6 (tests and reliability; cycle 39)
- **Next research focus**: nutrition (training loggers done cycle 36, thin sources); earlier note: repeat from training loggers (platform capabilities done cycle 30; store reviews/forums done cycle 24 but Reddit was unreachable; first-party pricing for Whoop/Oura/Strava/Yazio/Lose It still unverified, see X-004)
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

- Phase 0 remaining, in order: F-002 CI, F-003 secrets, F-004 app shell (Expo SDK 58, check Context7/docs), F-005 tokens, F-006 i18n. F-001 done; packages/shared exists with brand.ts. Cycle 3 is an Audit (area 1, accessibility) but there is little UI yet: audit what exists, then keep building.
- Cycle 2 is a Build cycle (N=2); cycle 3 is an Audit cycle (area 1).

- Cycle 5: Playwright visual check of the new themes NOT done (the sandbox denied serving the export in background). Do it next cycle: `expo export --platform web`, serve `dist`, screenshot dark and light at 390x844.

- Cycle 6: research done; read X-009 (SDK 58 migration checklist) and X-010 (libSQL removal vs ADR-0003) before touching native config or the data layer. Playwright visual check of themes still pending.

- Cycle 7: gallery at /gallery (reachable from Profile tab in __DEV__). Playwright visual check of themes + gallery STILL pending (serve was denied by sandbox in cycle 5; web export succeeds).

- Cycle 8: language switcher lives on Profile tab; preference persists only on web (localStorage) until F-009 data layer (see backlog F-017). Playwright visual check still pending.
