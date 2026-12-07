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

## Cycle 2 (build, 2026-12-06)

- F-001 done: pnpm workspace + Turborepo, shared TS base config (strict + noUncheckedIndexedAccess), ESLint 10 flat config, Prettier, Vitest 5, .editorconfig, .nvmrc.
- F-013 part 1: `APP_NAME` brand constant in `@kinelo/shared` with tests; `pnpm turbo run typecheck lint test` green.
- Pinned TypeScript ~6.0.3: typescript-eslint 8.74 supports only <6.1 (TS 7 is out). Revisit when it catches up.
- Next: F-002 CI, F-003 secrets, F-004 Expo app shell.

## Cycle 3 (audit slot, built instead, 2026-12-06)

- Accessibility audit skipped: there is no UI yet; rotation pointer stays at area 1 for the next audit slot.
- F-002: `.github/workflows/ci.yml` (js, secrets, api, supabase jobs; last two self-enable when apps/api / supabase exist) and `ios.yml` (macOS, path-filtered, waits for apps/mobile).
- F-003: dependency-free `scripts/secret-scan.mjs` + `.githooks/pre-commit` (auto-enabled by `prepare`), gitleaks in CI, root `.env.example`. A seeded fake key was blocked locally.
- Workflows are untested on GitHub (no `gh`): F-016 added to verify. Next: F-004 Expo shell.

## Cycle 4 (build, 2026-12-06)

- F-004: `apps/mobile` Expo SDK 58 shell (Expo Router, 5 tabs, typed routes, strict TS, web target). Versions taken from `expo/bundledNativeModules.json` because the Expo version API was down.
- `expo export --platform web` succeeds; checked at 390x844 with Playwright (light only; dark theme comes with F-005).
- Temporary `src/i18n/strings.ts` key lookup avoids hard-coded UI text until F-006 replaces it.
- Next: F-005 design tokens, F-006 i18n, F-016 CI check.

## Cycle 5 (build, 2026-12-06)

- F-005 part 1: `@kinelo/design-tokens` (dark/light colours, spacing, radii, type, motion) with WCAG contrast helpers and AA tests for both themes; mobile `useTheme` and themed tabs.
- F-006 part 1: `@kinelo/i18n` (i18next, en/pt-BR/es, locale resolution, Intl-based number parsing so "1,5" works, unit conversions, key-parity and placeholder tests); mobile uses expo-localization; temporary strings lookup removed.
- Web export succeeds; visual check skipped (serve denied by sandbox), see STATE.
- Next: base components + gallery, locale switcher, F-016.

## Cycle 6 (research, 2026-12-06)

- Two competitor-researcher agents: nutrition pricing/reviews and new platform capabilities.
- MFP and MacroFactor pricing verified first-party; others only via competitor blogs (marked unverified). Reddit and store reviews unreachable.
- Added X-009..X-020 (SDK 58 migration risks, libSQL removal check, NativeTabs, App Intents, on-device AI, free-forever parity, trust badges, training-aware targets).
- No application code changed. Next: base components + gallery, locale switcher, X-009/X-010.

## Cycle 7 (build, 2026-12-06)

- F-005 part 2: Button, Card, ListRow, TextField, NumericStepper, Skeleton in `apps/mobile/src/ui`, all themed, 48pt targets, a11y roles/labels; dev-only gallery route reachable from Profile.
- Gallery strings added to en/pt-BR/es. Typecheck, lint, tests green; web export succeeds.
- Not done: Toast, Sheet, Playwright visual check, component unit tests (no RN test renderer yet).
- Next: locale switcher (F-006), F-016, X-009/X-010.

## Cycle 8 (build, 2026-12-06)

- F-006 part 2: `LocalePreference` (system or forced locale) in `@kinelo/i18n`, runtime switching in mobile via `useSyncExternalStore`, language picker on Profile, ListRow `selected` state.
- Tests added for preference logic and runtime switching; typecheck, lint, tests green.
- Not done: durable native persistence (F-017), Toast/Sheet, Playwright visual check.

## Cycle 9 (audit: accessibility, 2026-12-06)

- accessibility-auditor reviewed mobile UI and tokens (code only, web build not run).
- Fixed: `borderStrong` token (3:1) for inputs, light success/warning/danger darkened to pass 4.5:1 on raised surfaces (new tests); TextField error association, announcement and non-colour cue; NumericStepper no longer hides its buttons (wraps, caps font scale); Button min width and no duplicate label; radio role for single-select ListRow; PlaceholderScreen no longer collapses into one element.
- Backlogged A-001..A-007 (focus ring, tab icons, language radiogroup, etc.). Typecheck, lint, tests green.

## Cycle 10 (build, 2026-12-06)

- Found real Supabase secrets in the uncommitted `.env.example`: moved them to the git-ignored `.env`, restored placeholders in `.env.example`. Owner should consider rotating the keys, since they were pasted into a tracked file (never committed or pushed).
- A-001: `focusRing` token (3:1 on all surfaces, both themes, tested) and `useFocusRing` drawn on Button, ListRow, TextField.
- Typecheck, lint, tests green. Playwright visual check still pending.

## Cycle 11 (build, 2026-12-06)

- A-002: tab bar icons via `@expo/vector-icons` Ionicons; filled glyph for the active tab, outline otherwise (non-colour cue, WCAG 1.4.1). Documented in THIRD_PARTY.
- Typecheck, lint, tests green; web export succeeds. Playwright visual check still pending (A-007).
- Next: cycle 12 is research (health and wearables); then A-007, Toast/Sheet.

## Cycle 12 (research: health and wearables, 2026-12-06)

- Two competitor-researcher agents: wearables/readiness and body composition/scales. Whoop, Oura, Fitbit, Strava first-party pages were unreachable, so their pricing is flagged unverified.
- Findings: readiness scores are opaque and unvalidated, recovery is paywalled everywhere; smart-scale body fat is unreliable vs DEXA; Health Connect duplicates and SDNN vs RMSSD differences.
- Added R-001..R-013 to the backlog, matrix rows and research log in COMPETITORS.md. No code changed.
- Next: cycle 13 audit area 2 (UX, Playwright check A-007); next research focus Brazil and LatAm.

## Cycle 13 (build, 2026-12-06)

- Cycle table says N=13 is Build (the earlier note calling it an audit was wrong; audits are N%6==3: 15, 21...).
- A-007 done: web export served locally and checked with Playwright at 390x844, dark (emulated colour scheme) and light. Both themes look right. Tip: call browser_emulate_media BEFORE the screenshot; the default is light.
- Found a layout nit (stepper wraps unevenly), logged as A-008. Toast/Sheet (F-005) not started; cycle ended early on purpose.

## Cycle 14 (build, 2026-12-06)
- A-008 done: NumericStepper now shows the value on top and two equal-width buttons below, so layout is stable at 390px and large font scales.
- Typecheck, lint, tests green. Playwright check of the new layout not done; do it in cycle 15 (UX audit).
- Toast/Sheet (F-005) still open; cycle kept short on purpose.

## Cycle 15 (audit: UX and visual polish, 2026-12-06)
- ux-design-reviewer ran the web export in Playwright (390 and 1440, dark/light). Stepper layout verified OK at 390px.
- Main findings: placeholder tabs, desktop stretched layout, Profile language list lacks heading, disabled/danger button contrast. Logged as U-001..U-008.
- Fixed U-009 (secondary button border). Not covered: Train/Nutrition/Body screenshots, 1440 light, large text on web.
- Next: cycle 16 build; start with U-001/U-002 or F-005 Toast/Sheet. Next audit area: 3 (performance) at cycle 21.

## Cycle 16 (build, 2026-12-06)
- U-001 done: PlaceholderScreen replaced by EmptyState with per-tab title and body (`empty.*` keys in en, pt-BR, es); no heading duplicating the navigation header.
- U-002 partly: Profile now opens with a "Language" heading and the list at the top.
- Typecheck, lint, tests green. Playwright visual check of the new screens not done; do it with U-003.

## Cycle 17 (build, 2026-12-06)
- U-003 part: tab scenes capped at 720px and centred; Stack content background set to theme colour.
- Typecheck, lint, tests green. Playwright visual check not done (pending with U-001); side rail from 1024px still open.

## Cycle 18 (research, 2026-12-06)
- Brazil/LatAm research via competitor-researcher: MFit, Dietbox, Nutrium, Tecnonutri, Fitia, Smart Fit, Strava Pix.
- Added L-101..L-108 to the backlog and a research-log row in COMPETITORS.md. No code changed.
- Store reviews were unreadable and pricing is unverified. Next research focus: app store reviews and forums.
- Next: cycle 19 build (U-003 side rail, U-004 tokens, F-005 Toast/Sheet; Playwright check pending).

## Cycle 19 (build, 2026-12-06)
- U-004 done: onDanger, disabledBg, disabledFg tokens (both themes, contrast tests); Button no longer uses opacity for disabled.
- Typecheck, lint, tests green. Short cycle on purpose; next: U-003 side rail, F-005 Toast/Sheet, Playwright check.

## Cycle 20 (build, 2026-12-06)
- F-005 part 3: Toast (pure store with tests, ToastHost mounted in root layout, live region, mark + colour cue, auto-dismiss 4s, tap to dismiss) and gallery demo; i18n keys in en, pt-BR, es.
- Typecheck, lint, tests green. Playwright check of toast not done; Sheet still open.

## Cycle 21 (audit: performance, 2026-12-06)
- performance-auditor reviewed startup, theme, i18n, components, bundle, turbo. Startup path is lean.
- Fixed: Ionicons imported directly (avoids exporting 19 icon fonts on web), stable useTheme object, NumericStepper Intl.NumberFormat hoisted.
- Logged PF-001..PF-005. Not measured on device; web export sizes only.

## Cycle 22 (build, 2026-12-06)
- PF-001 part: Button and ListRow wrapped in React.memo; ThemeProvider judged unnecessary (useTheme is already stable).
- Typecheck, lint, tests green. Short cycle; next: U-003 side rail, F-005 Sheet, Playwright check.

## Cycle 24 (research, 2026-12-06)
- Store reviews and forums research via two competitor-researcher agents (training, nutrition).
- Reddit unreachable; evidence is blogs and aggregators, low to medium confidence. Cronometer Gold pricing verified first-party.
- Added S-101..S-109 to the backlog and a research-log row. No code changed.
- Next: cycle 25 build (U-003 side rail, F-005 Sheet, Playwright check); cycle 27 audit area 4 (security).

## Cycle 25 (build, 2026-12-07)
- U-003 part 2: tab bar switches to a left side rail from 1024px window width (tabBarPosition), content stays capped at 720px.
- Typecheck, lint and web export green. Playwright visual check still pending (all prior UI work).
- Next: F-005 Sheet, PF-003, Playwright check; cycle 27 audit area 4 (security).

## Cycle 26 (build, 2026-12-07)
- F-005 part 4: Sheet (Modal bottom sheet, scrim and close button, scrollable, modal a11y) and gallery demo; i18n in en, pt-BR, es.
- Typecheck, lint, tests green. Playwright visual check still pending; next: PF-003, then Playwright; cycle 27 audit area 4 (security).

## Cycle 27 (audit: security, 2026-12-07)
- security-privacy-reviewer: no secrets committed, no P0. Main gap: consent/privacy foundation (SEC-001).
- Fixed: ios.yml permissions+concurrency, app.json allowBackup=false, blocked unneeded Android permissions, no non-exempt encryption, fuller .env.example (new Supabase key names, Anthropic, Sentry), SECURITY.md, Dependabot config.
- Logged SEC-001..SEC-006. Next: PF-003, Playwright visual check; cycle 33 audit area 5 (i18n).

## Cycle 28 (build, 2026-12-07)
- PF-003: added @shopify/flash-list (v2, no size estimates) and ui/VirtualList wrapper; 1000-row demo in the gallery; i18n in en, pt-BR, es.
- Typecheck, lint, tests and web export green. Playwright visual check still pending (serve was denied earlier). Next: cycle 29 build, cycle 30 research (new platform capabilities).

## Cycle 29 (build, 2026-12-07)
- B-001 part 1: packages/shared body.ts (BMI and WHO category, Mifflin-St Jeor, Katch-McArdle, TDEE, LBM, FFMI, waist-to-height) with cited formulas and 25 tests.
- Typecheck, lint, tests green. Remaining B-001: profile zod schema and UI. Playwright visual check still pending. Next: cycle 30 research (new platform capabilities).

## Cycle 30 (research, 2026-12-07)
- New platform capabilities via competitor-researcher: Foundation Models, watchOS 27 zones, Health Connect 1.1, Expo UI/widgets, Apple AI-consent and Play health policies.
- Added P-101..P-111 to the backlog and a research-log row. Agent's SDK 56 claim conflicts with our SDK 58; logged as P-110 to verify. No code changed.
- Next: cycle 31 build (P-101 relates to SEC-001), cycle 33 audit area 5 (i18n); Playwright visual check still pending.

## Cycle 31 (build, 2026-12-07)
- B-001 part 2: added zod to packages/shared and profile.ts (profile schema, ageInYears, minimum age 13, no weight-loss goal under 18) with 10 tests.
- Typecheck, lint, tests green. Profile UI and Playwright visual check still pending. Next: cycle 32 build, cycle 33 audit area 5 (i18n).

## Cycle 32 (build, 2026-12-07)
- B-001 part 3: shared bodySummary (validated BMI, BMR, TDEE with 10% margin) with 4 tests; Body tab form (height, weight, birth date, sex, activity, goal) with errors, estimate disclaimers and no BMI category under 18; strings in en, pt-BR, es.
- Profile is in memory only (storage waits for F-009). Typecheck, lint, tests green. Playwright visual check still pending. Next: cycle 33 audit area 5 (i18n).

## Cycle 33 (audit area 5 i18n, 2026-12-07)
- i18n-reviewer audit: en/pt-BR/es key parity is complete. Fixed: BMI sentence now one key (no concatenation), margin percent formatted via Intl, NumericStepper uses the app locale and a translated a11y label, shared close/dismiss keys moved from gallery.* to common.*.
- Added I18N-001..007 to the backlog (units preference, RTL, date picker, native strings, date/duration formatters, text expansion). Checks green. Next audit: area 6 at cycle 39.

## Cycle 34 (build, 2026-12-07)
- I18N-001: i18n package gained UnitPreference, formatMass/Height/Volume/Energy (Intl unit style, kJ option) and input converters with tests; mobile unit store (web persistence only) and Units/Energy pickers on Profile.
- Body form now has unit-aware labels, feet and inches fields in imperial, and energy shown in kcal or kJ; keys added in en, pt-BR, es. Checks green. Next: cycle 35 build; Playwright visual check still pending; cycle 39 audit area 6.

- Cycle 35 (build): F-009 part 1, sync engine core in shared (ADR-0003), 11 tests. Follow-up: expo-sqlite adapter, Supabase RemoteAdapter after F-007.

## Cycle 36 (research, training loggers, 2026-12-07)
- Two competitor-researcher agents: changelogs and complaints. Sources were thin (no store or Reddit text); findings flagged as indicative.
- Added TL-101..TL-112 (crash-safe workout draft, durable rest timer, progression explainer, hybrid exercises, health write queue, Liftosaur AGPL note). Research-log row added.
- No code changed. Next: cycle 37 build (F-009 expo-sqlite adapter), cycle 39 audit area 6.

## Cycle 37 (build, 2026-12-07)
- F-009 part 2: SqliteLocalStore (expo-sqlite sync API, user_version migrations, row + outbox in one transaction) in apps/mobile/src/data, tested against node:sqlite incl. rollback and two-device sync through the engine.
- Added expo-sqlite ~58. Typecheck, lint, tests green. Next: wire into app startup and persist preferences (F-017); audit area 6 at cycle 39.

## Cycle 38 (build, 2026-12-07)
- F-017: KeyValueStore (SqliteKeyValue on native via sync expo-sqlite, localStorage on web, resilient memory fallback); language and unit preferences now persist on iOS/Android.
- SqliteDb param types loosened to mutable arrays to match expo-sqlite. Checks green. Next: cycle 39 audit area 6 (tests and reliability).

## Cycle 39 (audit area 6, tests and reliability, 2026-12-07)
- qa-test-engineer audit (read-only). Added tests: delete-vs-edit convergence both orders, tombstone clearing, partial push failure resume, unit/number-parsing edge cases. All pass.
- Backlog QA-101..106 (sync pull pagination is the notable production risk, clock skew needs an ADR).
- Next: cycle 40 build.

## Cycle 40 (build, 2026-12-07)
- QA-101: PullResult gained hasMore; OutboxSyncEngine pulls page by page and saves the cursor each page (resumable, guards against a stuck cursor); MemoryRemote has a page size. 3 new tests, all green.
- Next: QA-102 clock-skew ADR, F-007 RemoteAdapter; cycle 41 build.

## Cycle 41 (build, 2026-12-07)
- QA-102: ADR-0008 clock skew. clampUpdatedAt/clampRow, mergeRow ceiling and NaN-loses rule, MemoryRemote clamps on push, engine caps on pull; 7 new tests.
- Next: cycle 42 research (nutrition); F-007 RPC must mirror the clamp.

## Cycle 42 (research, nutrition, 2026-12-07)
- Two competitor-researcher agents: changelogs/features and complaints/data quality. Sources thin (competitor blogs, no store or Reddit text); prices unverified.
- Added NU-101..NU-116 (OFF ODbL separation, label OCR, calm mode, provenance chip, sanity checker, GLP-1 mode, photo calibration). Research-log row added.
- No code changed. Next: cycle 43 build (F-007 RemoteAdapter or QA-103/104); cycle 45 audit area 7.

## Cycle 43 (build, 2026-12-07)
- QA-103: zod `syncRowSchema`/`parseSyncRow`; engine skips malformed pulled rows; property-style merge tests (commutative, idempotent, associative).
- QA-104 part: `resilient` KeyValueStore now returns the session value after a failed durable write; regression test.
- Checks green. Remaining QA-104: corrupt-JSON and reopen tests for SqliteLocalStore. Next: F-007 RemoteAdapter; cycle 45 audit area 7.

## Cycle 44 (build, 2026-12-07)
- QA-104 finished: SqliteLocalStore treats corrupt or non-object JSON as a missing row and skips such outbox entries; new tests for this and for reopening a database file.
- Checks green. Next: F-007 RemoteAdapter (needs Docker for pgTAP); cycle 45 audit area 7 (dependencies).

## Cycle 45 (audit, dependencies, 2026-12-07)
- `pnpm outdated`: only Expo-managed packages (kept at SDK 58 set; `expo install --check` clean) and TypeScript 7 major (DEP-001, needs ADR).
- `pnpm audit --prod` reported 2 moderate minimatch advisories via @expo/fingerprint; added scoped override (>=11.0.8) in pnpm-workspace.yaml, verified fingerprint still runs, audit clean.
- Typecheck, lint, tests green. Next: F-007 RemoteAdapter; cycle 46 build; cycle 48 research (health and wearables); audit area 8 in cycle 51.

## Cycle 46 (build, 2026-12-07)
- F-010: apps/api FastAPI skeleton (uv, ruff, pyright strict, pytest): Supabase JWT verification via JWKS (PyJWT, algorithm allow-list, required claims), /health, /v1/me, Dockerfile.
- Used httpx2 for TestClient (httpx is deprecated in starlette). CI api job now activates automatically.
- Checks green locally (ruff, pyright, 10 tests). Docker image not built (no Docker). Next: F-007 or SEC-001.

## Cycle 47 (build, 2026-12-07)
- T-001 part 1: exercise seed schema (zod, canonical muscle/equipment keys, mandatory per-record source and licence), importer script, 880 free-exercise-db records (text only, images dropped), tests that fail on missing licence, duplicate ids or unknown muscles.
- Checks green (shared: typecheck, lint, 74 tests). Next: load seed into local SQLite with search (T-001 part 2), T-006 credits; cycle 48 research (health and wearables).

## Cycle 48 (research, health and wearables, 2026-12-07)
- Two competitor-researcher agents (changelogs; complaints/privacy/regulation). Both used search snippets only; findings flagged unverified.
- Added W-101..W-116 to the backlog (wellness-claims guardrail, open export, free cited AI coach, privacy ledger, E2E sync ADR, explainable sleep score, training-aware recovery). Research-log row added to COMPETITORS.md.
- No code changed. Next: cycle 49 build (T-001 part 2 or SEC-001).

## Cycle 49 (build, 2026-12-07)
- T-001 part 2 / T-006 part 1: pure exercise search (normalised, token-prefix, ranked, muscle/equipment filters) and credits grouping in packages/shared, 6 new tests.
- Checks green (shared: typecheck, lint, 80 tests). Next: mobile wiring and exercise list UI; SEC-001; cycle 51 audit area 8.

## Cycle 50 (build, 2026-12-07)
- SEC-001 part 1: pure consent model in packages/shared (5 purposes, versioned append-only records, latest-wins, renewal on policy bump, age gate blocking AI for minors), 10 tests.
- Checks green (shared: typecheck, lint, 90 tests). Next: consent table + RLS, consent UI; cycle 51 audit area 8.

## Cycle 51 (audit, code health, 2026-12-07)
- Checks green (12 turbo tasks). No TODO/FIXME, ts-ignore, eslint-disable or `any` in sources. Largest file 250 lines (a test).
- Findings: mobile has no features/ folders yet and body.tsx holds logic; shared modules consent/profile/exercises unused by mobile; 880-record seed must stay out of the JS bundle; visual checks pending since cycle 5.
- Added CH-001..CH-004 to the backlog; tidied STATE.md (stale per-cycle notes removed). No code changed.

## Cycle 52 (build, 2026-12-07)
- B-002 part 1 / R-002 core: pure weightTrend in packages/shared (time-aware EMA, uncertainty band with noise floor, weekly rate only with 7+ day span, insufficient_data under 3 entries in 14 days), 11 tests.
- Checks green (shared: typecheck, lint, 101 tests). Next: weight log storage + UI, SEC-001 consent table; cycle 54 research (Brazil and LatAm).

## Cycle 53 (build, 2026-12-07)
- T-004 part 1: pure strength.ts in packages/shared (Epley/Brzycki e1RM, volume load, ExerciseBests fold, PR detection: weight, e1RM, reps at weight, set volume; warm-ups and baseline sets never count; e1RM ignored above 12 reps), 15 tests.
- Checks green (shared: typecheck, lint, 116 tests). Next: cycle 54 research (Brazil and LatAm); then workout tables + logging UI.

## Cycle 54 (research, Brazil and LatAm second pass, 2026-12-07)
- Two competitor-researcher agents; both snippet-only (3 and 6 searches, no pages read), so everything is unverified.
- Added L-109..L-122: food-table licence verification and register (TACO, BEDCA, ARGENFOODS), CFN app compliance review, es-419/es-ES strategy, barcode chain, regional portion engine, source badges, per-country privacy copy, low-data mode, WhatsApp and ficha ideas.
- Research-log row added to COMPETITORS.md. No code changed. Next: cycle 55 build (workout tables + logging UI, or consent table).


## Cycle 55 (build, 2026-12-07)
- N-005 part 1: pure nutritionTargets.ts in packages/shared (calorieTarget: goal, weekly loss rate, sex floors 1200/1500, no loss target under 18, aggressive-deficit warnings; macroSplit), 10 tests.
- Checks green (shared: typecheck, lint, 126 tests). Next: workout tables + logging UI or consent table; cycle 57 audit area 9.

## Cycle 56 (build, 2026-12-07)
- N-006 part 1: pure adaptiveTdee.ts in packages/shared (maintenance = mean intake - trend rate * 7700, confidence blend with formula TDEE, held when under 10 logged days or 10-day weight span, 15% cap per update), 7 tests.
- Note: EMA trend lags a steady slope, so the estimate is conservative. Checks green (shared: typecheck, lint, 133 tests).
- Next: cycle 57 audit area 9 (data quality); workout tables + logging UI or consent table.

## Cycle 57 (audit, data quality, 2026-12-07)
- Scripted audit of the 880-exercise seed (no food DB exists yet). No duplicate names; found 9 records with a muscle both primary and secondary, 77 unknown equipment, 5 without instructions, 91 null mechanic.
- Fixed overlap in scripts/import-exercises.mjs and the seed; added data-quality and budget tests in schema.test.ts. Checks green (shared typecheck, lint, tests).
- Added DQ-001..006 to the backlog. Next: cycle 58 build (workout tables + logging UI or consent table).

## Cycle 58 (build, 2026-12-07)
- T-004 part 2: pure workoutSession.ts in packages/shared (immutable add/update/complete/remove set transitions, prefill from previous set, rest countdown, finish drops unfinished sets, summary), 8 tests.
- Checks green (shared: typecheck, lint, 143 tests). Next: workout tables + logging UI using it, or consent table.

## Cycle 59 (build, 2026-12-07)
- T-004 part 3: pure workoutDraft.ts in packages/shared (versioned zod serialize/parse, null on corrupt, wrong version or finished session), 4 tests.
- Checks green (shared: typecheck, lint, 147 tests). Next: cycle 60 research; then logging UI wiring drafts into localPrefs.

## Cycle 60 (research, training loggers second pass, 2026-12-07)
- Two competitor-researcher agents; one read first-party pages (Alpha Progression, Boostcamp, Strong, Liftosaur verified), one used review aggregators (weak evidence). Hevy/Fitbod/JEFIT pricing still unverified.
- Added TL-113..TL-128 (parity, leapfrog, 7 original ideas) and a COMPETITORS.md research-log row. No code changed.
- Raise T-012 (plate/warm-up) and T-010 (progression) in priority during build. Next: cycle 61 build (workout tables + logging UI wiring drafts into localPrefs, or consent table); cycle 63 audit area 10.

## Cycle 61 (build, 2026-12-07)
- T-012 part 1: pure plates.ts in packages/shared (calculatePlates greedy per-side loading from an inventory, never above target, roundToStep, warmupSets ramp), 13 tests.
- Checks green (shared: typecheck, lint, 160 tests). Next: workout tables + logging UI wiring drafts, T-010 progression; cycle 63 audit area 10.

## Cycle 62 (build, 2026-12-07)
- T-010 part 1: pure progression.ts in packages/shared (double and linear progression, hold after miss, deload after 3 misses, evidence of last 3 sessions and reason code per suggestion), 12 tests.
- Checks green (shared: typecheck, lint, 173 tests). Next: cycle 63 audit area 10; then workout tables + logging UI.

## Cycle 63 (audit, store readiness, 2026-12-07)
- Added eas.json, iOS privacy manifest and version fields in app.json, store listing text for en, pt-BR, es with a node test for App Store and Play length limits.
- Wrote docs/release/STORE_READINESS.md with remaining gaps (icons, splash, screenshots, policy URLs, labels); owner needs added to NEEDS_HUMAN.
- Node script tests green (9). Next: cycle 64 build.

## Cycle 64 (build, 2026-12-07)
- T-013 part 1: pure trainingAnalytics.ts in packages/shared (fractional sets per muscle by week, e1RM trend, weekly consistency with non-shaming in-progress week), 7 tests.
- Checks green (shared: typecheck, lint, 180 tests). Next: cycle 65 build (workout tables + logging UI); cycle 66 research (nutrition).

## Cycle 65 (build, 2026-12-07)
- T-011 part 1: pure csvImport.ts in packages/shared (CSV parser, Strong and Hevy parsers, lb/kg and UTC offset options, line-numbered warnings, duplicate-aware dry-run preview), 11 tests.
- Checks green (shared: typecheck, lint, 191 tests). Next: cycle 66 research (nutrition); then logging UI or import UI.

## Cycle 66 (research, nutrition second pass, 2026-12-07)
- Two competitor-researcher agents: first-party pages (MacroFactor, Cronometer, MyFitnessPal verified; others 403) and pain points (vendor blogs, press, studies).
- Added NU-117..NU-131 to the backlog and a COMPETITORS.md research-log row. No code changed.
- Priorities: NU-127 (data trust tiers) and NU-128 (screening-aware check-in) P1. Next: cycle 67 build.

## Cycle 67 (build, 2026-12-07)
- N-003/N-007 part 1: pure nutritionDiary.ts in packages/shared (scaling, sums, day and meal totals, ring progress with neutral status, copy meal/day, Atwater energy check), 14 tests.
- Checks green (shared: typecheck, lint, 207 tests). Next: cycle 68 build; cycle 69 audit area 1.

## Cycle 68 (build, 2026-12-07)
- R-005/R-006/R-007 core: pure recovery.ts in packages/shared (7d vs 60d robust-z baselines, readiness with every input, weight and deviation, withheld under 14 baseline days, SDNN and RMSSD separate), 14 tests.
- Checks green (shared: typecheck, lint, 221 tests). Next: cycle 69 audit area 1 (accessibility).

## Cycle 69 (audit, accessibility, 2026-12-07)
- accessibility-auditor reviewed tokens and ui primitives; contrast passes AA in both themes. Its cited line numbers were wrong, so claims were re-checked in code.
- Fixed: Sheet scrim no longer a second Close stop, Sheet exposed as dialog, secondary Button uses borderStrong. Typecheck and lint green (mobile).
- Added A11Y-001..008 to the backlog (reduce motion, focus management, stepper semantics are P1). Next: cycle 70 build.

## Cycle 70 (build, a11y, 2026-12-07)
- A11Y-001: useReducedMotion hook; Sheet animation none when reduce motion is on.
- A11Y-003: NumericStepper is one adjustable element with value and increment/decrement actions; removed adjustsFontSizeToFit, numerals capped at 1.3x.
- Mobile typecheck and lint green. Follow-ups: A11Y-002, Button large-text padding, gallery check at 200%.

## Cycle 71 (build, a11y, 2026-12-07)
- A11Y-002: Sheet moves focus to its title on open, restores the opener on close (web), Escape closes on web.
- Mobile typecheck and lint green; not verified on a device or in the browser (CH-003 still pending). Next: cycle 72 research (health and wearables).

## Cycle 72 (research, health and wearables third pass, 2026-12-07)
- Two competitor-researcher agents (first-party features, pain points). First agent was shallow (5 calls): only Oura paywall and Health Connect docs verified; Apple Watch UX and vendor pricing not reached (HW-119).
- Added HW-101..HW-119 to the backlog (quota-aware sync, write retry, sync status/doctor, free export, safe-mode profile) and a COMPETITORS.md log row. Many claims are indirect and flagged. No code changed.
- Next: cycle 73 build.

## Cycle 73 (build, a11y, 2026-12-07)
- A11Y-004: Toast errors stay 10 s (toastDuration, tested), timer pauses on hover/focus, role alert removed (host live region announces once), decorative mark hidden.
- Mobile typecheck, lint, tests green; not verified in browser (CH-003 pending). Next: cycle 74 build.

## Cycle 74 (build, a11y)
- A11Y-005: TextField error now announced once via live region (removed hint and announce call), aria-describedby, inputMode/autoComplete props, decorative glyphs hidden.
- Mobile typecheck and lint green; not verified in browser (CH-003). Next: cycle 75 audit area 2.

## Cycle 75 (audit, UX)
- Added scripts/visual-check.mjs (CH-003): serves the web export in-process and screenshots 6 routes x phone/desktop x dark/light; playwright added as root devDependency.
- Reviewed screenshots directly (no subagent): fixed clipped bottom tab labels and the saturated blue active rail item; UX-001..004 queued.
- Mobile typecheck, lint, tests green. Next: cycle 76 build.

## Cycle 76 (build, a11y)
- A11Y-006 part 1: useDocumentLocale sets html lang and dir from the active locale on web. Mobile typecheck, lint, tests green; not browser-verified.
- Next: cycle 77 build (workout tables/logging UI), cycle 78 research (Brazil/LatAm).

## Cycle 77 (build, a11y)
- A11Y-006 part 2: SkeletonGroup (busy, Loading label, 3 locales) and native RTL flag via I18nManager in useDocumentLocale.
- Mobile and i18n typecheck, lint, tests green; not device-verified. Next: cycle 78 research (Brazil/LatAm).

## Cycle 78 (research, Brazil and LatAm third pass)
- Two competitor-researcher agents: gym ecosystem (TotalPass, Wellhub, Smart Fit verified; Tecnofit, Yuka snippet-only) and food-table licences plus CFN 856 regulation. Reclame Aqui, OFF, Minsal blocked.
- Added L-129..L-143 to the backlog, COMPETITORS.md log row, and a NEEDS_HUMAN item (email NEPA for TACO). No code changed.
- Next: cycle 79 build.

## Cycle 79 (build, training)
- T-004 part 4: Train tab live logging UI: workoutStore (persist draft after every transition, resume after kill), SetRow with unit-aware weight and reps, exercise picker over the seed, finish summary.
- Added workout.* keys in en/pt-BR/es. Mobile typecheck, lint, tests and i18n tests green; web export builds (seed is a 950 KB lazy chunk, flagged for the performance audit). Not browser-checked.
- Follow-ups: rest timer UI, previous performance, PR badges, workout tables (needs Docker).

## Cycle 80 (build, training)
- T-004 part 5: RestTimer component on the Train tab (derived from session so it survives restart, +30 s extend, skip, timer role label; A11Y-007 extend control). Keys in en/pt-BR/es.
- Mobile typecheck, lint, tests and i18n tests green; not browser-checked. Previous performance inline deferred: needs workout history tables (Docker).
- Cycle 81 audit area 3 (performance).

## Cycle 81 (audit, performance)
- performance-auditor measured web bundle 3.3 MB (entry 1.13 MB, train chunk 952 KB = exercise seed) and found sync seed parse, per-keystroke draft writes, no memo on SetRow, rest timer ticking after end.
- Fixed: debounced draft persistence (400 ms, flush on every other transition and on app background, new test), memo SetRow, RestTimer interval stops when finished. Mobile typecheck, lint, tests green.
- Queued PERF-001..004. Next: cycle 82 build (PERF-001 is a good P1 pick), cycle 84 research (store reviews/forums).

## Cycle 82 (build, perf)
- PERF-001: generated slim exercise index (880 entries, 136 KB) via scripts/build-exercise-index.mjs; search made generic over ExerciseSummary; Train catalog loads slim index lazily and warms on mount; test guards staleness.
- Shared and mobile typecheck, lint, tests green. Follow-up: load full records on the exercise detail screen; PERF-002.
- Cycle 83 (build, perf): PERF-002 part 1: shared Intl.Collator in exercise search, useDeferredValue + useMemo for picker results. Shared/mobile typecheck, lint, tests green. Next: cycle 84 research (store reviews/forums); consent table needs Docker.
- Cycle 84 research (store reviews/forums, two agents, no code): RV-001..018 added; many findings overlapped existing TL-102/L-002/S-107. Reddit still unreachable. Cycle 85 build: consent table or PERF-002 part 2; cycle 87 audit area 4.

## Cycle 85 (build, training + experience bar)
- T-007 part 1: /exercise/[id] detail screen (hero card with chips, muscle chips, numbered steps, ranked alternatives, skeleton/not-found states), shared findAlternatives with 7 tests, exercise.* i18n in en/pt-BR/es, Chip and Reveal (reduce-motion aware) primitives.
- Fixed a Rules of Hooks bug from cycle 83 (picker hooks after early returns in train.tsx); CH-010 queues the react-hooks lint rule.
- Owner note mid-cycle (richer, more professional app) plus PROMPT/CLAUDE changes: XP-001..006 added as P1, T-007b/c from the 5.0 competitor scan (Hevy exercise performance, JEFIT/Fitbod body map, live PR).
- Checks green (shared, i18n, mobile); Playwright screenshots of the detail screen at 390/1440 in both themes look right. Next: cycle 86 build XP-002 + XP-001.

## Cycle 86 (build, design + experience bar)
- Resumed: the first cycle-86 session stopped after its start commit with a clean tree, so this session finished cycle 86 instead of starting 87.
- XP-002 part 1: motion kit in ui/ (ProgressRing via react-native-svg + Reanimated animatedProps, AnimatedNumber count-up with final value for screen readers, PressableCard spring + haptic, haptics helper, pure motion.ts with tests, gallery entry). Reduce motion is respected everywhere.
- XP-001 part 1: Today tab is a card dashboard (greeting/date, hero workout ring from shared trainingDay() with 15 tests, animated stat cards, 4 next-action cards, layout follows content width). today.* keys in en/pt-BR/es.
- CH-010: react-hooks rules-of-hooks and exhaustive-deps as lint errors (codebase was clean). CH-011 queued for the compiler rules.
- 5.0 scan (Today dashboards): XP-007 customisable cards, XP-008 three-domain rings with time-of-day action, XP-009 rest-aware streaks.
- Checks green (shared 245, mobile 32, i18n 40 tests; typecheck, lint); Playwright screenshots at 390/1440 in both themes look right. Next: cycle 87 research, cycle 88 security audit.

## Cycle 87 (research, new platform capabilities)
- Two competitor-researcher agents in parallel: Apple (iOS/watchOS 27, WWDC26, App Store policy) and Android/Expo/web (Android 16-18, Wear OS 7, Health Connect 1.1/1.2, SDK 58, RN 0.89, View Transitions).
- Biggest finds: Apple's free Private Cloud Compute model for developers (tiered AI ADR, PC-101), on-device image input for offline label/photo drafts (PC-103), age-assurance APIs on both stores with Brazil first on Play (PC-106, P1, backs the under-18 rule), Android Live Updates for the rest timer (PC-114, P1), SDK 58 R8 default needing a release smoke test (PC-116, P1).
- Original ideas: AI privacy label showing where each answer ran (PC-102), cross-app plan handoff via Health Connect/HealthKit (PC-119), music-tempo pacing (PC-120).
- COMPETITORS.md matrix and log updated; NEEDS_HUMAN gets the PCC application. Several claims unverified (medical-device disclosure details, GymKit on iPhone, Visual Intelligence nutrition rating).
- Next: cycle 88 security audit, cycle 89 build (XP-003 or XP-002 part 2).

## Cycle 88 (audit area 4: security and privacy)
- security-privacy-reviewer: no secrets in tree or history, `pnpm audit --prod` and pip-audit clean, no High findings; 13 Medium/Low items.
- Fixed: consent age gate failed open on NaN ages and accepted unknown newer policy versions (now fail closed, tests); sync boundary schema bounds table name, ids and 64 KB rows; ADR-0003 amendment: owner always from auth.uid(), never the payload.
- API: docs/openapi off unless API_DOCS_ENABLED, Supabase URL must be https (http for localhost), 503 when auth unconfigured, JWKS lifespan + refetch cooldown, uv image pinned, .dockerignore excludes .env, `uv sync --locked` in CI; .env.example lists every variable.
- SEC-002 done: actions SHA-pinned (latest patch of current majors), gitleaks checksum, pnpm audit in CI. CSV import limits (size, rows, name length, reps/weight/RPE bounds, no hex/exponents).
- Queued SEC-007..009, SEC-004 extended (web workout drafts in localStorage). 5.0 scan (training loggers, privacy UX): SP-001 private-by-default sharing, SP-002 time zone per entry, SP-003 scoped personal API/MCP.
- Checks green (shared 251 tests, api 17, full turbo 12/12). Next: cycle 89 build (XP-003 or XP-002 part 2).
