# Journal

One entry per cycle, newest last. 3 to 8 lines each. Older entries are moved to
`.autodev/journal/YYYY-MM.md` when this file passes ~60 entries.

## Cycle 0 (setup)

- Autodev kit added: CLAUDE.md, PROMPT.md, product spec, seed backlog, subagents, loop script.

## Cycle 1 (bootstrap, 2026-12-06)

- Moved autodev kit (shipped as a zip) to the repo root, pushed to main. COMO_USAR.md and the zip are git-ignored.
- Environment: git, node 22, pnpm 10, python 3.14, uv present; gh, Docker, supabase CLI missing; project MCP servers not loaded.
- Ran 4 competitor research agents and 1 stack-verification agent; findings in COMPETITORS.md and ADR-0001..0007.
- Key decisions: Expo SDK 58, expo-sqlite + custom outbox (not PowerSync), Kinelo working name, OFF kept as separate ODbL layer, no third-party exercise media.
- Backlog expanded to 99 open items. Phase 0 not started: next cycle begins with F-001.
