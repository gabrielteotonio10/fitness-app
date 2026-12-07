# 0008: Clock skew under last-writer-wins

- **Status**: accepted
- **Date**: 2026-12-07

## Context

Mutable rows resolve conflicts by `updatedAt`, written by the device clock (ADR-0003). A phone
with a wrong clock far in the future would win every conflict until real time caught up, and
an unparseable timestamp made the merge order dependent (QA-102, QA-103).

## Options considered

1. Server-assigned time only: correct, but offline edits then lose their real ordering.
2. Clamp writer timestamps against the server clock on push (and against the local clock on
   pull), keep device time otherwise.
3. Hybrid logical clocks: robust, but heavy for a single-user-per-account app.

## Decision

Option 2. The server clamps `updatedAt` to `serverNow + 5 min` (`MAX_CLOCK_SKEW_MS`); an
unparseable value becomes `serverNow`. Tombstones' `deletedAt` follows the clamped time.
`mergeRow` treats unparseable timestamps as oldest, accepts an optional ceiling, and when both
versions come from the same device it adopts the incoming (canonical, server-clamped) copy so a
skewed device converges. The Supabase RPC (F-007) must implement the same clamp using `now()`.

## Consequences

A far-future clock wins for at most about 5 minutes, then normal edits win. Edits made while a
device is more than 5 minutes ahead may lose ties they would otherwise win. Revisit with hybrid
logical clocks if multi-writer features (shared programs) arrive.
