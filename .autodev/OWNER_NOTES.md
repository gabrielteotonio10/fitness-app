# Owner Notes

Inbox from the project owner. The autonomous team reads this file at the start of every cycle.
Notes may be written in any language. For each note: act on it (or turn it into backlog items
with the right priority), then move it to "Handled" with the date and what was done.
Owner notes override the backlog order, but never the safety rules in PROMPT.md and CLAUDE.md.

## New

(write here)

## Handled

## Cycle 100 (build, 2026-12-08)

- Owner request (2026-12-08, Portuguese, paraphrased): in the Nutrition tab food names must be in the user's language; a search for "pão" showed English names. pt-BR and es users must see food names in their language. Also find an API or dataset with Brazilian products so a brand search such as "Nescau" (only an example) returns real calories and nutrients and the user can log how much they had. Turned into MX-017 (localised USDA names, P0) and MX-018 (Brazilian packaged products via Open Food Facts Brazil, P0); both built in cycle 100 (see JOURNAL and ADR-0009).

## Cycle 98 (build, 2026-12-08)

- Owner mission "Transformar este aplicativo fitness em uma plataforma premium" (2026-12-08, pasted in session, Portuguese): condensed into docs/product/OWNER_MISSION_2026-12-08.md (rules, 9 phases, 22 test flows, final report) and backlog items MX-001..MX-016 (P0: working Nutrition tab, food provider API, Supabase schema + auth). Standing direction: building beats research until the MX items are done; research cadence reduced (see STATE.md). Cycle 98 started MX-001/MX-002.

## Cycle 85 (build, 2026-12-07)

- Owner note "Make the app far richer and more professional" (2026-12-07): turned into P1 items XP-001..006 (Today card dashboard with animated rings, motion kit, Train polish, PR celebrations, interactive charts, illustrated empty states) plus T-007b. Started in cycle 85: exercise detail screen built card-based with chips, staggered reduce-motion-aware entrance (Reveal) and Playwright screenshots in both themes. PROMPT 5.0 competitor scan run this cycle. Original note:

> ### 2026-12-07: Make the app far richer and more professional (HIGH PRIORITY, owner)
>
> The current app feels too simple and plain. Raise the bar so it is clearly better than every
> app in this niche (Hevy, Strong, Fitbod, MacroFactor, MyFitnessPal, Cronometer, Apple Fitness,
> Whoop, Oura). Turn this into P1 backlog items and work on them before lower-priority features:
>
> 1. **More features**: keep adding the functionality competitors have (parity) and improve it.
>    Every cycle looks at what competitors ship and adds similar or better features.
> 2. **Rich UI**: card-based layouts (hero cards, stat cards, progress rings, streak and PR
>    cards, insight cards, carousels), charts with interaction (scrub, tooltips, range switch),
>    sections with real hierarchy, illustrations and empty states with personality.
> 3. **Animations and interactions**: spring transitions, shared-element transitions, animated
>    numbers and rings, skeleton shimmer, swipe actions, long-press menus, drag to reorder,
>    pull to refresh, haptics, confetti on PRs, set-completion feedback, celebratory moments.
>    Everything respects reduce motion.
> 4. **Polish**: consistent spacing, typography and iconography; dark and light themes that look
>    premium; no placeholder-looking screens. Verify with screenshots (Playwright) every UI cycle.
> 5. **Research constantly**: see PROMPT.md 5.0 (competitor scan every cycle).
>
> Acceptance: a first-time user opening the Today tab sees a lively, card-based dashboard with
> animated rings and clear next actions, not a plain list.


## Cycle 14 (build, 2026-12-06)

- A-008: NumericStepper layout made stable (value above two equal buttons). Checks green; visual re-check queued for cycle 15.

## Cycle 23 (build, 2026-12-06)
- PF-002 done: useT hook (re-renders on language change) used in tabs layout, EmptyState, Toast. Checks green. Next: U-003 side rail, F-005 Sheet, Playwright check.

## Cycle 35 (build, 2026-12-07)
- F-009 part 1: pure sync core in packages/shared/src/sync (outbox engine, append-only and last-writer-wins merge, tombstones, in-memory adapters) with 11 simulated-device tests.
- Checks green. Next: expo-sqlite LocalStore adapter; Playwright visual check still pending; cycle 39 audit area 6.

## Cycle 74 (build, a11y, 2026-12-07)
- A11Y-005: TextField errors announced once, describedby, inputMode/autoComplete; ListRow glyph hidden. Checks green.
