# Journal

One entry per cycle, newest last. 3 to 8 lines each. Older entries are moved to
`.autodev/journal/YYYY-MM.md` when this file passes ~60 entries.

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

## Cycle 89 (build, XP-003 part 1)
- Train tab rebuilt as cards: ExerciseCard (muscle chips, sets-done ProgressRing, column header, ... button and long press opening an actions sheet: details, move up/down, remove; same as screen-reader custom actions).
- SetRow is a dense row: number badge, centred tabular weight/reps inputs (TextField labelHidden/numeric, accessible names "Set 1, Reps"), round done checkbox with spring pop, success haptic and announcement; swipe left to remove (ReanimatedSwipeable, action fades in so it never peeks through rounded corners), delete custom action on the badge.
- Shared moveExercise (clamped, no-op identity, 4 tests) + store.moveExercise; GestureHandlerRootView wraps the root layout (native: check the macOS CI job).
- 5.0 scan (live logging UX): XP-010 ghost values + progression hint (P1), XP-011 mark set done from Live Activity/notification (P1), XP-012 swap scope + pinned note, XP-013 live muscle heatmap.
- Checks green (shared 255, mobile 33, i18n 40; typecheck, lint). Playwright flow (start, add 2 exercises, log, complete, menu, move down) at 390/1440 in both themes, no page errors.
- Next: cycle 90 research (training loggers); then XP-003 part 2 (drag to reorder, undo toast) or XP-010.

## Cycle 90 (research, training loggers third pass)
- Resumed after the cycle 90 start commit (clean tree); no code this cycle. Three competitor-researcher agents in parallel: first-party pricing/API/watch, H2 2026 changelogs, Reddit/GitHub pain points (Reddit still blocked; GitHub issues and App Store version histories read directly).
- Verified pricing from App Store listings (Hevy, Strong, Fitbod, JEFIT); Strong free tier caps 3 routines. Hevy's MCP connector for ChatGPT/Claude is free with write tools (SP-003 rationale corrected); JEFIT shipped Claude and ChatGPT connectors.
- Trends: social added by Boostcamp, Liftosaur, Gravl; Gravl explains target weights and uses per-gym weight steps; Strong stores workout time zones and has a rest Live Activity; Boostcamp shipped a watch app.
- Pain points: unilateral/per-hand load, assisted sets breaking importers, warm-up defaults, superset plate math, drop/myo-rep blocks.
- Added TL-129..TL-145 (P1: TL-131 load model, TL-132 assisted/weighted bodyweight); COMPETITORS.md matrix, pricing and log updated; TL-128 done.
- Next: cycle 91 build (XP-003 part 2 or XP-010); cycle 93 research (nutrition).

## Cycle 91 (build, XP-003 part 2a)
- Shared insertSet (clamped index, idempotent, 3 tests); store removeSet now returns {set, index} and restoreSet undoes it (2 tests, both steps persisted).
- Toast store gains an optional action (act runs once, 8 s duration for action toasts); Toast renders separate Undo and dismiss buttons (no nested buttons); info mark now textMuted (was nearly invisible in light theme).
- SetRow shows "Set N removed / Undo" after a swipe removal; i18n workout.setRemoved now takes {{n}} in en, pt-BR, es.
- Playwright flow (tmp/undo-check.mjs, git-ignored; swipe starts on the set badge, not an input) at 390/1440 in both themes: 4 sets -> 3 -> undo -> 4, values intact, no page errors.
- 5.0 scan (post-workout): XP-014 undo everywhere + Recently deleted (P1), XP-015 per-muscle recovery estimate (P2), Hevy share cards reinforce T-008.
- Drag to reorder deferred (stays in XP-003). Next: cycle 92 build (XP-014 part 1 or XP-010/TL-131), cycle 93 research (nutrition).

## Cycle 92 (build, XP-014 part 1)
- Shared insertExercise (clamped, idempotent, refuses finished sessions; 3 tests). Store removeExercise returns {entry, index}; finish/discard return the prior session; restoreExercise/restoreSession undo them (3 tests; restoreSession refuses when a different session is running).
- ExerciseCard "Remove exercise" and the Train Finish/Discard buttons show action toasts with Undo (haptics: tap, success on finish, selection on undo). New i18n keys exerciseRemoved/workoutDiscarded/workoutFinished in en, pt-BR, es; stale "Logging is coming soon" Train copy replaced.
- Playwright flow (tmp/undo2-check.mjs) at 390/1440 in both themes: remove 2->1->undo 2, discard->undo restores reps, finish->undo resumes; no page errors.
- Screenshots showed the plain-text summary (XP-016, P1) and toasts overlapping bottom actions (UX-005). 5.0 scan (nutrition): NU-132 (P1), NU-133, Cronometer note on A-004.
- Next: cycle 93 research (nutrition), cycle 94 audit area 5 (i18n).

## Cycle 93 (research, nutrition third pass)
- No code. Three competitor-researcher agents in parallel (first-party pricing and H2 2026 changelogs; forum/GitHub pain points; GLP-1, CGM, cycle and protein trends plus open food data), plus one page read of the Open Food Facts data page.
- Verified pricing for Cronometer, YAZIO, FatSecret, Lifesum, Lose It, Carbon, MacroFactor and MyFitnessPal US from store listings; Carbon and MacroFactor have no free tier, FatSecret paywalls water.
- New ideas: Carbon weekly macro budget and serving-to-fill calculator, FatSecret flexible streaks, MFP pantry suggestions, Cronometer Reduce Transparency; pain points on wrong-day entries, partial days skewing TDEE, unit conversion, buried edits, cross-language search, diary import.
- Data: OFF API v3 recommended (1 call per real scan, bulk via exports, images CC-BY-SA); TBCA needs a paid licence; health-platform CGM data is ~3 h late and clipped.
- Added NU-134..NU-150 (P1: NU-134 day boundary + move, NU-135 partial-day status); COMPETITORS.md matrix, pricing and log updated.
- Next: cycle 94 audit area 5 (i18n); cycle 95 build (XP-016, UX-005, XP-010, TL-131 or drag to reorder).

## Cycle 94 (audit, area 5 i18n)
- i18n-reviewer: no hard-coded JSX/toast/alert text, 228/228 keys in every locale; issues were units, plurals, joins and dense layouts.
- packages/i18n gains dates.ts (formatDate/Time, weekdayName, formatDuration clock/units/long, formatRelativeTime, weekStart via getWeekInfo with a CLDR fallback table) plus formatList, formatTrainingVolume, massUnitLabel; plural parity test (found that pt/es need "many").
- Fixed: setsOf/setsProgress plurals, spoken "kilograms" for weight inputs, rest timer spoken as units and "+30 s" via Intl, summary count placeholder renamed to value, one volume format for Today and summary, duplicated m:ss code removed, pt-BR "Bola medicinal", headers and stat values shrink to fit.
- 5.0 scan (localisation): I18N-008 cross-locale exercise search, NU-151 food region separate from UI language, I18N-009 week-start preference. Remaining audit items: I18N-010..014.
- Next: cycle 95 build (XP-016, UX-005, XP-010, TL-131 or drag to reorder); cycle 96 research (health and wearables).

## Cycle 95 (build, XP-016 part 1)
- 5.0 scan (workout-finished screens): Strava effort-shaded muscle map, Hevy share templates, Alpha Progression comparison vs last session; added XP-017, XP-018, extended XP-016 remaining scope.
- packages/shared workoutHighlights.ts: best set per exercise by Epley e1RM (fallback weight, then reps), session top set, fractional muscle sets (primary 1, secondary 0.5, warm-ups excluded), countSets; 9 tests.
- Mobile: WorkoutSummary.tsx replaces the plain summary text: completion ring (store now keeps finishedPlannedSets), 4 animated stat tiles (one row on wide), top set card with estimate note, muscle bars with text values, exercise breakdown, empty state when no sets. Old "Duration: {{value}}" keys replaced by workout.summaryCard.* in en, pt-BR, es.
- Checks green (shared, i18n 66, mobile). Screenshots 390x844 and 1440x900, both themes, no page errors; toast still overlaps content (UX-005).
- Next: cycle 96 research (health and wearables); cycle 97 build.

## Cycle 96 (research, health and wearables fourth pass)
- No code. Three competitor-researcher agents in parallel: first-party pricing and H2 2026 launches; smartwatch strength UX and complaints; Brazilian user voice on scales/wearables plus BIA, readiness, cycle and GLP-1 evidence.
- Verified pricing: Oura, Polar Fitness Program, Withings+, Apple Fitness+, Strava Brazil; Whoop and Google Health still 403/404 (snippets only).
- Key findings: Withings paywalled Apple Health/Health Connect sync for new accounts (Oct 2026); Withings weigh-in result redesign; Apple Readiness needs Series 12; Whoop MotionTrace auto rep detection (Feb 2027); no logger uses watch Double Tap; Massiv logs offline with crown-by-plates. Brazil: Xiaomi/Huawei/Fitdays scales pass only weight and body fat %, unit bugs (701.5 kg).
- Evidence: readiness composite validity uncertain (2025 review), cycle-phase periodisation not supported, GLP-1 protein >1.2 g/kg plus resistance training.
- Added HW-120..HW-136 (P1: HW-120..124); COMPETITORS.md matrix, pricing and log updated; HW-119 partly done.
- Next: cycle 97 build (UX-005, XP-010, TL-131, XP-003 drag, T-008 or HW-121); cycle 99 research (Brazil/LatAm); cycle 100 audit area 6.

## Cycle 97 (build, HW-121; wrap-up done in cycle 98)
- Shipped pure bodyDataGuard.ts (b9c5ac0): unit/scaling guard and one-tap fixes for imported body data, tests green. Session ended before wrap-up; cycle 98 closed it.

## Cycle 98 (build, owner mission MX-001, MX-002, MX-009)
- Owner pasted a large mission (premium platform: training, nutrition, body, AI, gamification). Condensed into docs/product/OWNER_MISSION_2026-12-08.md and MX-001..016; research cadence reduced to N%9 so cycles build.
- MX-001: USDA SR Legacy (CC0, verified on fdc api-guide) imported by scripts/import-usda-foods.mjs: 7,283 foods, values unchanged, rows missing core nutrients skipped, raw/cooked/prepared from names. Shared foods.ts: decode, pt/es query synonyms (whole-word after translation), staple id boost, zod record schema and response parsers.
- Mobile: diaryStore (six meals, snapshots, edit/undo, copy from yesterday, water, bounded targets; 11 tests), NutritionScreen with kcal ring, macro MeterBars, water ring, compact meal cards; AddFoodSheet and FoodDetail with portions, live recalculation, source/date lines, "Not reported" for missing values. New tokens protein/carbs/fat/water with 3:1 test; ChoiceChip, MeterBar primitives.
- MX-002: apps/api/foods.py OFF proxy (stdlib urllib, no new dependency), cache, token buckets, validation; legacy search.pl gave 503 so search uses search.openfoodfacts.org. Live: Nutella barcode 539 kcal, granola search 19 items.
- MX-009: Today nutrition card + dailyInsights (6 tests). Browser-verified flows: targets validation, search, add, edit, delete+undo, reload persistence, barcode, packaged search; fixed a UTC date-off-by-one and portion chip default. Console clean.
- Next: MX-004 workout history persistence, MX-005 routine builder, MX-008 body log + charts; PERF-005 pack size.

## Cycle 99 (build, owner mission MX-004)
- Started by a coordinating session with MX-004 as the task; research pass and 5.0 scan skipped (both bounded/optional under the mission cadence).
- packages/shared workoutHistory.ts: per-entry defensive parsing (bad entries counted, not fatal), idempotent add by id, records compared with earlier workouts only (first workout is a baseline), exerciseProgress, lastPerformance, groupByMonth with tz offset, historyOverview; 15 tests. workoutDraft exports its session schema.
- Mobile: history store (diaryStore pattern, backup key for unreadable data) wired into workoutStore (save before the draft clears, remove on Undo of finish); 6 tests. Screens /history and /history/[id], ExerciseProgressCard, "Last time" in the logger, Train idle card, Today reads today's saved workout; StatTile primitive; en/pt-BR/es keys.
- Browser (Playwright MCP): logged two real workouts, reload persistence, records (34 kg beats 32 kg, e1RM +6.4%), delete + Undo, partial and corrupt storage error states, 390x844 and 1440x900 in both themes, 0 console errors. Fixed during the check: month title capitalisation ("Dezembro De"), min-max bar scaling that exaggerated a 6% change (now zero baseline), full-width delete button on desktop.
- Follow-ups: MX-004b edit saved workouts + CSV export, PERF-006 history table and save-failure warning, QA-020 first-set fill quirk.

