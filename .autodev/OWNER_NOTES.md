# Owner Notes

Inbox from the project owner. The autonomous team reads this file at the start of every cycle.
Notes may be written in any language. For each note: act on it (or turn it into backlog items
with the right priority), then move it to "Handled" with the date and what was done.
Owner notes override the backlog order, but never the safety rules in PROMPT.md and CLAUDE.md.

## New

(write here)

## Handled


## Cycle 14 (build, 2026-12-06)

- A-008: NumericStepper layout made stable (value above two equal buttons). Checks green; visual re-check queued for cycle 15.

## Cycle 23 (build, 2026-12-06)
- PF-002 done: useT hook (re-renders on language change) used in tabs layout, EmptyState, Toast. Checks green. Next: U-003 side rail, F-005 Sheet, Playwright check.

## Cycle 35 (build, 2026-12-07)
- F-009 part 1: pure sync core in packages/shared/src/sync (outbox engine, append-only and last-writer-wins merge, tombstones, in-memory adapters) with 11 simulated-device tests.
- Checks green. Next: expo-sqlite LocalStore adapter; Playwright visual check still pending; cycle 39 audit area 6.

## Cycle 74 (build, a11y, 2026-12-07)
- A11Y-005: TextField errors announced once, describedby, inputMode/autoComplete; ListRow glyph hidden. Checks green.
