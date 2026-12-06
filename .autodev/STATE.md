# Autodev State

Machine-readable enough for the next session; keep it short and current.

- **Cycle**: 0
- **Phase**: 0 (Foundation), not started
- **Current task**: none
- **Last cycle summary**: repository initialised with the autodev kit.

## Rotations

- **Next audit area** (1-10, see PROMPT.md 5.4): 1
- **Next research focus**: training loggers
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

- none yet

## Look at first next cycle

- Cycle 1 is the bootstrap cycle (PROMPT.md 5.1).
