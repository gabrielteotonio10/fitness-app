# Backlog

Format: `- [ ] [P0-P3] [area] ID: title. Acceptance: ... (source / rationale)`
P0 = broken or blocking, P1 = current phase essentials, P2 = important next, P3 = nice to have.
The bootstrap cycle expands this seed into the full backlog (80+ items). Research cycles keep
adding Parity, Leapfrog and Original-idea items. Never let open items drop below 20.

## Open

- [ ] [P1] [design] XP-001 (part 1 done cycle 86, 9e5b62e: features/today/TodayScreen with greeting/date, hero card with animated workout ring from shared trainingDay(), animated stat cards (sets, volume, time), 4 next-action PressableCards, width-aware layout; remaining: calorie/macro rings once the diary and targets persist, streak and weight-trend cards once history tables exist): Today tab as a lively card dashboard: hero card with animated calorie/macro rings and today's workout, stat cards (streak, weekly volume, weight trend), clear next actions; every number animated, reduce motion respected. Acceptance (owner): first-time user sees a card dashboard with animated rings and next actions, not a plain list. (owner note 2026-12-07)
- [ ] [P1] [design] XP-002 (part 1 done cycle 86, 9e5b62e: ProgressRing (react-native-svg + Reanimated animatedProps), AnimatedNumber (rAF count-up, final value for screen readers), PressableCard (spring scale + haptic), haptics helper (expo-haptics, no-op on web), pure motion.ts with tests, gallery entry; remaining: skeleton shimmer, multi-ring stack, apply PressableCard/haptics to existing ListRow and Train actions): Motion kit in `ui/`: animated number (count-up), progress ring (Skia or SVG), skeleton shimmer, spring press feedback, haptics helper; each with a reduce-motion path and gallery entry. Reveal (cycle 85) is the first piece. (owner note 2026-12-07)
- [ ] [P1] [design] XP-003 (part 1 done cycle 89, 75e812b: ExerciseCard with muscle chips, sets-done ring, column header, more button + long press opening an actions sheet (details, move up/down, remove) mirrored as screen-reader custom actions; dense SetRow with centred tabular inputs, round done checkbox with spring pop + success haptic + announcement, swipe left to remove a set (ReanimatedSwipeable, action fades in) with a delete custom action on the set badge; shared moveExercise; GestureHandlerRootView at the root; part 2a done cycle 91, a2cd499: undo toast after removing a set; remaining: drag to reorder (long-press drag handle; needs a draggable list working on web and native), last performance per exercise once history tables exist): Train tab polish: exercise cards with muscle chips and last performance, swipe-to-delete set, long-press menu (details, swap, remove), drag to reorder exercises, set-completion animation and haptic. (owner note 2026-12-07)
- [ ] [P1] [design] XP-004: Celebratory moments: PR card with calm confetti (off under reduce motion), screen-reader announcement and haptic, recap in the workout summary; extends L-003. (owner note 2026-12-07; Hevy live PR, Boostcamp recap, scan cycle 85)
- [ ] [P1] [design] XP-005: Interactive charts kit: scrub with tooltip, range switch (1M/3M/1Y/All), data-table alternative and spoken summary; first use on weight trend and exercise history. (owner note 2026-12-07)
- [ ] [P1] [design] XP-006: Illustrated empty states with a primary action per tab (original vector art in design tokens' colours, both themes); supersedes UX-003. (owner note 2026-12-07)
- [ ] [P1] [training] XP-010: Ghost values with a progression hint: each planned set shows last session's weight/reps plus a suggested increase as faint placeholders (from shared progression.ts), a one-line reason ("+2.5 kg: all reps hit last time"), tap the row to accept; 44 pt targets, VoiceOver reads the values, offline, free. Leapfrog: Alpha Progression charges for suggestions; Easy Reps whole-row tap. (5.0 scan cycle 89; apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)
- [ ] [P1] [training] XP-011: Mark the next set done from the iOS Live Activity and an Android ongoing notification (extends PC-114 rest timer): shows exercise, set "3: 80 kg x 8", Done and Undo; writes to the local draft/outbox so it works offline and with the app killed; accessible label. Parity: Hevy live widget. (5.0 scan cycle 89; help.hevyapp.com/hc/en-us/articles/35649846517399)
- [ ] [P2] [training] XP-012: Swap an exercise for this session only or for the routine, plus a pinned per-exercise note (setup cues) shown collapsed on the live card; swap suggestions from exerciseAlternatives ranked by available equipment; free (Hevy gates it to Pro trainers). Extends RV-007. (5.0 scan cycle 89; hevyapp.com/community-updates/july-26/)
- [ ] [P1] [training] XP-014 (Leapfrog) (part 1 done cycle 92, 1099b24 + 7f6e853: undo toasts for remove exercise, finish and discard; remaining: Recently deleted list of discarded/finished workouts kept 30 days via sync soft delete, persisted undo across app kill): Undo everywhere plus "Recently deleted": extend the action toast (cycle 91) to remove exercise, discard and finish; keep discarded/deleted workouts 30 days in a restorable list using the sync soft delete, offline, announced to screen readers. Rationale: Hevy support cannot restore deleted workouts, Moves loses data on Discard. (5.0 scan cycle 91; S help.hevyapp.com/hc/en-us/articles/35119576252951, V intercom.help/moves-app/en/articles/12482294)
- [ ] [P1] [design] XP-016: Workout summary as a celebration card: rings for sets and volume, duration, muscles trained on the mini map, PR badges (with XP-004), share button (T-008). Today it is a plain text list (screenshot cycle 92). (owner note 2026-12-07)
- [ ] [P2] [design] UX-005: Toasts must not cover primary actions: offset the toast stack above the bottom tab bar on phones and above the sticky bottom button area on desktop (cycle 92 screenshots: overlaps Start workout and the tab bar).
- [ ] [P1] [nutrition] NU-132 (Leapfrog): Time-of-day and post-workout "usual foods" suggestions with last-used serving, plus a multi-add plate; a repeat meal in 2 taps or fewer, ranked on device and offline, swipe to log. Extends N-003. (5.0 scan cycle 92; V macrofactor.com/new-food-logger; S calorie-trackers.com MyFitnessPal March 2026 3-tap claim)
- [ ] [P2] [nutrition] NU-133 (Leapfrog): Two-photo custom food (front + label) read on device, multilingual incl. BR "Informação nutricional"/%VD, review screen highlighting low-confidence fields, optional Open Food Facts submit (N-011); no photo stored. (5.0 scan cycle 92; V macrofactor.com/mm-july-2026)
- Note: Cronometer 4.51 photo logging picks only verified database foods (S cronometer.com/blog); reinforces A-004 (AI items must map to USDA/TACO entries with source badge X-018 and portion range).
- [ ] [P2] [training] XP-015 (Parity/Leapfrog): Per-muscle recovery estimate after a workout, user-adjustable with reset, shown on the muscle map in the summary and on Today, labelled as an estimate with the maths explained; feeds readiness (R-005). (5.0 scan cycle 91; V gravl.ai/help/en/articles/10226237)
- [ ] [P3] [training] XP-013: Live muscle heatmap that fills in as sets are completed during the workout (on the card and the summary), using our muscle map. Parity: Hevy Wear OS Dec 2025. (5.0 scan cycle 89; apkmirror Hevy Wear OS notes)
- [ ] [P2] [design] XP-007: Customisable Today: reorder (drag plus up/down buttons for screen readers), hide and reset cards; layout saved on device and synced; free for everyone. Parity: MacroFactor 4.0 dashboard customisation and Apple Fitness Summary edit mode; MyFitnessPal charges for it. (5.0 scan cycle 86; help.macrofactorapp.com/en/articles/254)
- [ ] [P2] [design] XP-008: Today hero with three domain rings (training done, calories/protein, sleep/steps from HealthKit/Health Connect) plus a time-of-day next action (morning plan, midday log a meal, evening wind-down); food logging and starting a workout always one tap away (MyFitnessPal April 2026 redesign buried the diary and lost rating). Leapfrog over Whoop 2025 / Oura Oct 2025 Today. (5.0 scan cycle 86; ouraring.com/blog/new-oura-app-experience)
- [ ] [P2] [ux] XP-009: Rest-aware streaks: planned rest days and illness/injury pauses do not break training or logging streaks; protected days shown; no shaming copy; screen reader announces state. Leapfrog on Gentler Streak (activity only). (5.0 scan cycle 86; bgr.com Gentler Streak watchOS 26 article)
- [ ] [P2] [privacy] SP-001: Sharing defaults to private: default visibility setting (private, followers, link), per-workout override on the save screen, body weight, photos and notes stripped from shared payloads unless enabled. Acceptance: a new account shares nothing; a test proves redacted fields never reach the share payload. (Parity; 5.0 scan cycle 88, Hevy help centre settings)
- [ ] [P2] [training] SP-002: Store IANA time zone and UTC offset on every workout, body and food entry; show local time as logged; exports include the zone. Acceptance: a workout logged in UTC-3 viewed in UTC+1 keeps day and time; streaks do not break. Helps TL-118 import. (Parity; 5.0 scan cycle 88, Strong App Store changelog)
- [ ] [P3] [api] SP-003: Free personal API tokens and MCP endpoint with scopes (training-read/write, health-read, nutrition-read), expiry, access log in the privacy dashboard and one-tap revoke. Acceptance: a training-read token gets 403 on health endpoints. Extends TL-127. (Leapfrog; Hevy raw API key is Pro-only (S) but Hevy's official MCP connector for ChatGPT/Claude is free with write tools (V hevyapp.com/?p=18000, cycle 90); see TL-129/TL-130)
- [ ] [P1] [training] T-007b: Exercise detail part 2: History tab (every session, free and offline), records cards (heaviest, e1RM labelled as estimate with formula, best set, session volume), best-weight-per-rep table, metric chart with range switch; How-to opens mid-workout without pausing. Swap button from the logging screen using findAlternatives. (Hevy exercise performance page, scan cycle 85)
- [ ] [P2] [training] T-007c: Exercise detail part 3: favourites, custom exercises, per-locale instructions, header back fallback when deep-linked (no history), equipment filter chips on alternatives, rank alternatives by the user's past swaps (Fitbod pattern, RV-007). (cycle 85)
- [ ] [P3] [code-health] CH-011: Evaluate the React Compiler lint rules in eslint-plugin-react-hooks 7 (recommended preset: purity, refs, set-state-in-effect, immutability...) and enable the ones that pass or are cheap to fix. (cycle 86)
- [ ] [P2] [ux] UX-001: Body form: label "Height (Feet)" casing and second field "Inches" lacks a Height context; inputs have no placeholders or units suffix; date of birth free text (see I18N-003). (audit cycle 75)
- [ ] [P2] [ux] UX-002: Desktop: side rail is 360 px wide and the 720 px content column is not centred in the remaining space (header band ends at content width); narrow rail to ~240 px or give it a collapsed icon mode. (audit cycle 75)
- [ ] [P2] [ux] UX-003: Empty states (Today, Train, Nutrition) have no primary action; add a call-to-action button per empty state once the features exist. Bottom tab label font size 10-11 px is small; check at large dynamic type. (audit cycle 75)
- [ ] [P3] [ux] UX-004: Selection lists (Sex, Activity level, Language) show only a check mark; add radio semantics visuals and a descriptive subtitle for activity levels. (audit cycle 75)
- [ ] [P2] [perf] PERF-002 (part 1 done cycle 83: shared Intl.Collator, deferred+memoised picker search; remaining: ExerciseCard memo, FlashList): Extract a memoised ExerciseCard on the Train tab (SetRow is memoised already); `useDeferredValue` + `useMemo` for picker search; Intl.Collator and empty-query fast path in `packages/shared/src/exercises/search.ts`; FlashList for picker and history. (audit cycle 81)
- [ ] [P2] [perf] PERF-003: Break down the 1.13 MB web `entry` chunk (source-map-explorer); check Reanimated/worklets on web. Delete stale `apps/mobile/dist`. (audit cycle 81)
- [ ] [P3] [perf] PERF-004: When sync outbox lands, batch set mutations instead of sending the full session per edit. (audit cycle 81)
- [x] [P1] [a11y] A11Y-001 (hook + Sheet done cycle 70; motion.spring gating remains when springs are used): Reduce motion: add `useReducedMotion` hook in `ui/`; Sheet uses animationType none/fade when on; gate `motion.spring` tokens. (audit cycle 69, WCAG 2.3.3)
- [x] [P1] [a11y] A11Y-002 (done cycle 71): Sheet focus management: move focus to title on open, restore to opener on close, Escape on web. (audit cycle 69, WCAG 2.4.3)
- [x] [P1] [a11y] A11Y-003 (done cycle 70 except Button large-text padding and 200% gallery check): NumericStepper: drop adjustsFontSizeToFit, add adjustable role, accessibilityValue and increment/decrement actions; cap large numerals at ~1.3 via maxFontSizeMultiplier; Button vertical padding for large text; test at 200% in gallery. (audit cycle 69)
- [x] [P2] [a11y] A11Y-004 (cycle 73): Toast: errors persist until dismissed (or >=10 s), pause timer on focus/hover, remove double live region/role alert. (audit cycle 69)
- [x] [P2] [a11y] A11Y-005 (done cycle 74; Toast glyph already hidden): TextField error announced once (not hint + live region + announce); add accessibilityErrorMessage, aria-describedby, autoComplete/inputMode. Hide decorative glyphs with accessibilityElementsHidden/aria-hidden too (Toast, ListRow). (audit cycle 69)
- [ ] [P2] [a11y] A11Y-006 (html lang/dir cycle 76; native RTL flag + SkeletonGroup busy label cycle 77; remaining): high-contrast mode; tab labels at 200%; haptics opt-out. (audit cycle 69)
- [ ] [P2] [a11y] A11Y-007: Requirements for upcoming UI: charts, muscle map and macro rings need text/table alternative and non-colour cues; rest timer needs live-region announcements and an extend control. (audit cycle 69)
- [ ] [P3] [a11y] A11Y-008: Note: auditor line numbers were off (files are shorter than cited); re-verify each item against code before fixing. Visual check by Playwright still pending (CH-003).
- [ ] [P2] [code-health] CH-001: Create `apps/mobile/src/features/<area>` folders (CLAUDE.md convention); screens in `app/` stay thin. `(tabs)/body.tsx` (141 lines) holds form state and logic: move to `features/body`. Shared modules consent, profile, exercises have no consumer in mobile yet; wire them as features land. (audit cycle 51)
- [ ] [P2] [code-health] CH-002: Seed `exercises.seed.json` (880 records) must not be bundled in the JS entry: load lazily or import into SQLite on first run; measure bundle impact before wiring. (audit cycle 51)
- [x] [P2] [qa] CH-003 (done cycle 75: scripts/visual-check.mjs, run `pnpm --filter @kinelo/mobile export:web` then `node scripts/visual-check.mjs`): Playwright visual check pending since cycle 5 (themes, gallery, body tab, side rail at 1440/390). Make a script `scripts/visual-check.mjs` that exports web, serves it and screenshots in one process so the sandbox restriction on background servers does not matter. (audit cycle 51)
- [ ] [P3] [code-health] CH-004: Add a repo-wide `knip`/unused-exports check to CI once more consumers exist; add a 300-line soft limit lint warning. (audit cycle 51)
- [x] [P1] [i18n] I18N-001 (done cycle 34: UnitPreference store on Profile, formatMass/Height/Volume/Energy via Intl, kJ option, body form converts input and output; follow-ups: persist in F-009, imperial gallery demo, ft-in input uses two fields): Unit preference (metric/imperial, kJ).
- [ ] [P2] [i18n] I18N-002: RTL readiness: call I18nManager.allowRTL/forceRTL on locale change, supportsRtl in app config, dir/lang on web, tab rail position by start side (_layout.tsx tabBarPosition). (audit 33)
- [ ] [P2] [i18n] I18N-003: Replace "Date of birth (YYYY-MM-DD)" free text with a native date picker or locale-aware placeholder. (audit 33)
- [ ] [P2] [i18n] I18N-004: Localised native strings (iOS InfoPlist permission prompts, display name, Android strings) via expo-localization plugin. (audit 33)
- [ ] [P2] [i18n] I18N-005: Add formatDate, formatDuration, formatRelativeTime, week-start helper; plural-category parity test; lint against `{{n}}` counts. (audit 33)
- [ ] [P2] [i18n] I18N-006: Text-expansion pass: Button, tab titles and ListRow with long pt-BR/es labels at large dynamic type (flexShrink/wrapping). Also gallery.rowValue hard-coded "80 kg" demo. (audit 33)
- [ ] [P3] [i18n] I18N-007: Sex field wording: gender-neutral option and pt-BR/es grammar plan; ar/fa digit normalisation before RTL locales; DB translation tables with en fallback; fr/de/it. (audit 33)
- [ ] [P1] [privacy] SEC-001 (part 1 done cycle 50: pure consent model in packages/shared: purposes, versioned append-only records, status/renewal, age gate; remaining: Supabase consent table + RLS, consent UI, policy doc, export/deletion): Consent and privacy foundation before any health data: versioned consent records (health, AI, analytics), privacy policy and data-flow doc naming processors (Anthropic, Sentry), age gate, export and deletion incl. storage objects, controller contact. (audit cycle 27)
- [ ] [P2] [security] SEC-003: CI check that no server-only variable carries an EXPO_PUBLIC_/NEXT_PUBLIC_ prefix; gitleaks custom rules for Supabase and Anthropic keys. (audit cycle 27)
- [ ] [P2] [security] SEC-004: ADR for client storage: expo-secure-store (chunked) for tokens on native, cookies/in-memory on web; never localStorage for tokens or health data. (audit cycle 27) Cycle 88 audit: the in-progress workout draft (workoutStore via localPrefs) sits in plain web localStorage and unencrypted native SQLite; move it to a dedicated store cleared on sign-out (IndexedDB on web, iOS file protection Complete on native).
- [ ] [P3] [security] SEC-005: When features land: iOS usage strings (camera, photos, health) translated, privacyManifests, deep-link param validation with zod, verified App/Universal Links, web security headers (CSP, HSTS) tested in CI, ESLint no-console plus redacting logger, CODEOWNERS. (audit cycle 27)
- [ ] [P2] [security] SEC-006: Later-phase checklist: private photo bucket with signed URLs, RLS tests per policy using (select auth.uid()), API rate limits and prompt-injection defences, AI consent before first call, store privacy labels matching behaviour. (audit cycle 27)
- [ ] [P2] [security] SEC-007: API abuse limits before any AI or write route: per-IP and per-user rate limiting (e.g. slowapi), request body size cap, timeouts. JWKS refetch cooldown already set (cycle 88). (audit cycle 88)
- [ ] [P2] [security] SEC-008: Supply-chain provenance: verify PyPI attestations / Trusted Publisher for the new dev dependency `httpx2` 2.18.0 (+ httpcore2, uploaded 2026-12-04) and record in THIRD_PARTY.md; pin `@playwright/mcp` to a version in `.mcp.json` instead of `@latest`; pin the `python:3.12-slim` base image by digest in apps/api/Dockerfile. (audit cycle 88)
- [ ] [P2] [security] SEC-009: CSV/formula injection on export: when workout/diary CSV export ships (F-008/T-011), prefix cells starting with = + - @ tab or CR with a single quote; test with imported names such as `=HYPERLINK(...)`. Import side bounded in cycle 88. (audit cycle 88)
- [ ] [P2] [perf] PF-001 (part done cycle 22: Button and ListRow wrapped in React.memo; a ThemeProvider is not needed because useTheme already returns a stable object): re-check memo effectiveness once the first long list exists.
- [x] [P2] [perf] PF-002 (done cycle 23): useT hook re-renders consumers on language change; used in tab layout, EmptyState, Toast. Gallery and profile still import t directly (root layout re-renders them).
- [x] [P2] [perf] PF-003 (done cycle 28: @shopify/flash-list 2.3 and ui/VirtualList wrapper, 1000-row gallery demo; Reanimated decision still open): Add @shopify/flash-list and build the first virtualised list; decide whether to keep Reanimated/worklets until first animation lands (audit #9).
- [ ] [P2] [perf] PF-004: Turbo task inputs/outputs, CI `--filter=...[origin/main]`, web bundle size check (audit #10, #11).
- [ ] [P3] [perf] PF-005: i18n lazy-load locales and reuse one i18next instance once keys pass ~500; split ToastHost so insets subscribe only when a toast shows (audit #6, #12).
- [ ] [P3] [deps] DEP-001: TypeScript 7.0 is out (repo on 6.0.3): evaluate in an ADR (typescript-eslint and Expo support first). Expo-managed packages (react 19.3.0, reanimated 4.7.1, gesture-handler 3.3.0, screens 4.30.1, worklets 0.13.0) stay pinned to the SDK 58 set; `expo install --check` is clean, so upgrade them only with the next SDK. (audit cycle 45)
### Phase 0: Foundation

- [x] [P1] [mobile] F-004 (done cycle 4; tabs use default icons, temporary string lookup until F-006/F-005): Expo SDK 58 app with Expo Router, strict TS, tabs (Today, Train, Nutrition, Body, Profile), web target. Acceptance: runs on web build and typechecks.
- [ ] [P1] [design] F-005 (part 1 done cycle 5: tokens package, dark/light themes, AA tests, mobile useTheme; part 2 done cycle 7: Button, Card, ListRow, TextField, NumericStepper, Skeleton + dev gallery; part 3 done cycle 20: Toast (store, ToastHost, gallery demo); part 4 done cycle 26: Sheet; remaining: Playwright visual check of both themes): Design tokens package, dark/light themes, base components (button, input, numeric stepper, card, list row, sheet, toast, skeleton) and gallery screen. Acceptance: both themes pass AA contrast tests.
- [ ] [P1] [i18n] F-006 (part 1 done cycle 5: @kinelo/i18n with en/pt-BR/es, key-parity tests, Intl number parsing, units, mobile wiring; part 2 done cycle 8: locale preference system/en/pt-BR/es with switcher on Profile; remaining: fr/de/it later): i18n package with en, pt-BR, es; locale detection, switcher, `Intl` helpers, units system, locale-aware number parsing (comma decimals), CI missing-key check. Acceptance: "1,5" parses to 1.5 in pt-BR/es. (MFP pt-BR review)
- [ ] [P1] [db] F-007: Supabase local setup (CLI 3.5.x), schema v1 (profiles, settings, consents, feature_flags), RLS + pgTAP, generated types. Acceptance: `supabase test db` green. Needs Docker.
- [ ] [P1] [auth] F-008: Auth (email OTP/magic link, Apple, Google), secure session storage, in-app account deletion.
- [ ] [P1] [arch] F-009 (part 1 done cycle 35: packages/shared/src/sync with SyncRow, LocalStore/RemoteAdapter/SyncEngine interfaces, mergeRow append-only and LWW, OutboxSyncEngine, in-memory adapters, 11 simulated-device tests; part 2 done cycle 37: apps/mobile/src/data SqliteLocalStore on the expo-sqlite sync API with versioned migrations, atomic write+outbox, 8 tests via node:sqlite; part 3 done cycle 38: preferences persisted via local_prefs table in the same DB; remaining: Supabase RPC RemoteAdapter needs F-007, background trigger, mobile wiring): Offline-first data layer skeleton per ADR-0003: SQLite schema, outbox, SyncEngine interface, simulated-device sync tests.
- [x] [P1] [api] F-010 (done cycle 46: apps/api FastAPI skeleton, PyJWT JWKS verification for ES256/RS256/EdDSA with required exp/sub/iss/aud, /health, /v1/me, Dockerfile, 10 tests; follow-up: deploy target and API-side rate limits): FastAPI skeleton (uv, ruff, pyright, pytest), Supabase JWT verification, health endpoint, Dockerfile, CI job.
- [ ] [P2] [web] F-011: Next.js 16 site skeleton with next-intl (en, pt-BR, es), landing placeholder, privacy and terms pages.
- [ ] [P2] [obs] F-012: Optional Sentry + privacy-friendly analytics via env vars.
- [ ] [P1] [config] F-013 (part 1 done: APP_NAME in packages/shared/src/brand.ts; remaining: central config + feature-flag client with remote config cache, needs F-007): `APP_NAME` brand constant and central config (ADR-0001), feature-flag client with remote config cache.
- [ ] [P1] [privacy] F-014: Consent model and LGPD/GDPR privacy ledger screen: per-category revocable consent, what is local vs synced, one-tap export and delete. (BR research, ANPD agenda)
- [ ] [P2] [infra] F-016: Verify CI is green on GitHub once `gh` is installed or owner reports; fix workflow issues (pnpm/action-setup version pin, gitleaks version). (cycle 3)
- [ ] [P2] [infra] F-015: Dependency policy: Renovate/Dependabot, pinned Next.js patch (security releases are frequent), `pnpm why react-native` duplicate check in CI.

- [x] [P2] [i18n] F-017 (done cycle 38: KeyValueStore with SQLite on native, localStorage on web, resilient memory fallback; language and units persist everywhere): Persist language preference in the local database (currently localStorage on web only, session-only on native). Depends on F-009.

### Phase 1: Training core

- [ ] [P1] [training] T-001 (part 2 done cycle 49: pure searchExercises index with diacritic-insensitive token-prefix search and muscle/equipment filters in shared; part 1 done cycle 47: zod seed schema with per-record source/licence, scripts/import-exercises.mjs, 880-record seed, CI-checked by tests; remaining: mobile load wiring + UI, per-locale names, muscle-map keys check): Exercise seed import from free-exercise-db (Unlicense), provenance field per record, nulls handled, text only. Acceptance: loads offline; every record has licence+source. (ADR-0005)
- [ ] [P1] [training] T-002: Interactive front/back muscle map, every muscle a labelled button plus text-list equivalent. Acceptance: screen-reader walkthrough works.
- [ ] [P1] [training] T-003: Routine builder (supersets, set types, targets reps/weight/RPE/RIR, rest timers, folders, drag reorder).
- [ ] [P1] [training] T-004 (part 1 done cycle 53: pure strength.ts in shared: Epley/Brzycki e1RM, volume load, per-exercise bests and PR detection with baseline and warm-up rules, 15 tests; part 2 done cycle 58: pure workoutSession.ts live-session transitions, rest countdown, finish and summary, 8 tests; part 3 done cycle 59: pure workoutDraft.ts versioned zod draft serialize/parse for crash-safe resume, 4 tests (store it in localPrefs under WORKOUT_DRAFT_KEY); part 4 done cycle 79: mobile live logging UI on the Train tab (workoutStore persisting the draft to localPrefs after every transition, SetRow, exercise picker over the seed, finish summary, en/pt-BR/es keys, 5 tests); part 5 done cycle 80: RestTimer on the Train tab (countdown derived from the session, +30 s extend, skip, labelled timer, en/pt-BR/es keys); remaining: workout tables + sync (needs F-007), previous performance inline (needs history from workout tables), rest-end haptic/notification (W-005), PR badges, seed names per locale and a smaller seed pack (PF: seed is a 950 KB chunk): Live workout logging, offline, previous performance inline, rest timer, PR detection, survives app kill. Acceptance: logging a set is one tap.
- [ ] [P1] [training] T-005: Live muscle-distribution heat map during a workout with text alternative. (Hevy)
- [ ] [P1] [training] T-006 (part 1 done cycle 49: collectExerciseCredits grouping by dataset+licence; remaining: Credits screen): Per-record licence/attribution model and Credits screen; CI fails on a record without licence. (ADR-0005)
- [ ] [P1] [training] T-007 (part 1 done cycle 85, 76a5b31: /exercise/[id] with tag chips, muscle chips, numbered instructions, ranked alternatives via shared findAlternatives, loading/not-found states; remaining in T-007b/T-007c): Exercise detail screen: instructions, muscles, equipment, alternatives, favourites, custom exercises.
- [ ] [P1] [training] T-008: Workout history, calendar, workout summary and shareable image card.
- [ ] [P2] [training] T-009: Per-muscle recovery estimate (0-100%) with manual override and plain-language explanation, no wearable required. (Fitbod/JEFIT; Leapfrog)
- [ ] [P2] [training] T-010 (part 1 done cycle 62: pure progression.ts in shared, double and linear rules, hold and deload, evidence and reason code per suggestion, 12 tests; remaining: UI with accept/ignore and why line): Rules-based auto-progression (linear and double progression) per exercise with accept/ignore. (Hevy Trainer, Alpha Progression)
- [ ] [P2] [training] T-011 (part 1 done cycle 65: pure csvImport.ts in shared: RFC4180 parser, Strong and Hevy detection, lb/kg and time-zone options, warnings with line numbers, duplicate-aware dry-run preview, 11 tests; remaining: file picker UI, commit to local store with exercise-name mapping, JEFIT/Fitbod per S-102): CSV import from Strong and Hevy with mapping preview and dry-run. (switcher pain)
- [ ] [P1] [training] T-012 (part 1 done cycle 61: pure plates.ts in shared: greedy plate loading from a per-user inventory, roundToStep, warm-up ramp, 13 tests; remaining: inventory UI/persistence, lb plates, wire into logging UI): Plate calculator and warm-up calculator using the user's plate inventory, offline.
- [ ] [P2] [training] T-013 (part 1 done cycle 64: pure trainingAnalytics.ts in shared: fractional sets per muscle weekly, e1RM trend, weekly consistency and streak, 7 tests; remaining: tonnage/PR board, charts UI): Analytics: volume/sets per muscle, e1RM trends, PR board, consistency, tonnage.
- [ ] [P2] [training] T-014: Programs: multi-week templates (full body, upper/lower, PPL, linear, deload weeks).
- [ ] [P2] [training] T-015: Muscle balance warnings (push/pull, quads/hamstrings) and weekly coverage audit with text equivalent. (original idea)
- [ ] [P2] [training] T-016: Recovery-aware swap suggestions before a routine starts. (original idea)
- [ ] [P2] [training] T-017: Cardio and intervals/HIIT timer, distance and pace.
- [ ] [P2] [training] T-018: Own exercise illustrations and muscle highlights (original artwork), replacing any third-party media. (ADR-0005)
- [ ] [P2] [training] T-019: wger multilingual names/instructions import with per-entry CC attribution. (ADR-0005)
- [ ] [P3] [training] T-020: Hybrid/HYROX exercise tags and templates. (Hevy)
- [ ] [P3] [training] T-021: Open JSON/CSV export of all workout data, re-importable; signed portable schema. (Leapfrog)

### Phase 2: Nutrition core

- [ ] [P1] [nutrition] N-001: Food database schema, serving sizes, translations, nutrient profile; USDA bulk import into offline pack. (ADR-0005)
- [ ] [P1] [nutrition] N-002: TACO import with household measures (colher de sopa, concha, fatia, pao frances) after NEPA confirmation; source shown in app. (BR research)
- [ ] [P1] [nutrition] N-003 (part 1 done cycle 67: pure nutritionDiary.ts in shared: scale per-100 g, sums, day/meal totals, copy meal/day, energy-consistency check; remaining: diary tables, search/recents, UI): Diary by configurable meals, search with recents/favourites/frequent, quick add, copy meal/day.
- [ ] [P1] [nutrition] N-004: Free barcode scanner: offline cache first, then API proxy to Open Food Facts within 15 req/min with custom User-Agent; "add custom food" fallback. (ADR-0005)
- [ ] [P1] [nutrition] N-005 (part 1 done cycle 55: pure nutritionTargets.ts in shared: calorieTarget with goal, loss-rate, sex floors, minor rule, warnings, macroSplit; remaining: per-day overrides, micronutrient targets, UI): Targets: calories and macros from goal and TDEE, safe floors and warnings, per-day overrides, micronutrient targets by age/sex.
- [ ] [P1] [nutrition] N-006 (part 1 done cycle 56: pure adaptiveTdee.ts in shared: energy-balance maintenance from intake and trend weight, confidence blend, held when sparse, per-update cap, 7 tests; remaining: needs food diary N-003 and weight log storage, weekly update job, UI showing the maths): Adaptive calorie target from trend weight and logged intake, weekly update, held when data is sparse, shows maths and confidence. (MacroFactor, Carbon)
- [ ] [P1] [nutrition] N-007 (part 1 done cycle 67: ringProgress with neutral over/near/under status; remaining: water, reports, UI): Macro rings, daily and weekly reports, water tracking.
- [ ] [P2] [nutrition] N-008: Micronutrient dashboard (20+ nutrients), fibre, sodium. (Cronometer)
- [ ] [P2] [nutrition] N-009: Recipe builder with per-serving nutrition; URL import later.
- [ ] [P2] [nutrition] N-010: Meal templates and diet plans with grocery list.
- [ ] [P2] [nutrition] N-011: Open Food Facts contribution flow for missing products.
- [ ] [P2] [nutrition] N-012: Regional food synonyms (poroto/frijol/feijao) and accent-insensitive search. (BR/LatAm)
- [ ] [P2] [nutrition] N-013: Prato brasileiro composer: marmita in 3 taps with TACO portions. (original idea)
- [ ] [P2] [nutrition] N-014: Training-aware calorie planning for cut/bulk blocks incl. deload weeks. (original idea)
- [ ] [P3] [nutrition] N-015: Optional fasting timer with health safeguards.
- [ ] [P3] [nutrition] N-016: Verified/duplicate cleanup tooling for the food database; es-LatAm food set. (BR research)

### Phase 3: Body and health

- [ ] [P1] [health] B-001 (part 1 done cycle 29: packages/shared body.ts with BMI + WHO category, Mifflin-St Jeor, Katch-McArdle, TDEE, LBM, FFMI, waist-to-height, 25 tests; part 2 done cycle 31: zod profile schema in shared with minimum-age and under-18 weight-loss rules; part 3 done cycle 32: bodySummary in shared + Body tab form with estimates and disclaimers, in-memory only; remaining: persistence via F-009, Playwright check): Profile and calculations (BMI with limits, BMR Mifflin-St Jeor/Katch-McArdle, TDEE, FFMI, waist-to-height) with cited formulas and exhaustive tests.
- [ ] [P1] [health] B-002 (part 1 done cycle 52: pure weightTrend in shared: time-aware EMA, band, weekly rate, insufficient-data rule; remaining: weight_logs table + sync, log UI with chart, hide-weight): Weight log with EMA trend and weekly rate; hide-weight option.
- [ ] [P1] [health] B-003: HealthAdapter interface over HealthKit and Health Connect, per-type permissions, mocked tests. (ADR-0004)
- [ ] [P1] [health] B-004: Body composition import and trends (weight, body fat, lean mass) with uncertainty ranges.
- [ ] [P1] [health] B-005: Body measurements with charts, custom sites.
- [ ] [P2] [health] B-006: Bioimpedance entry (fat mass, SMM, TBW, visceral, BMR, segmental) with caveats.
- [ ] [P2] [health] B-007: Progress photos: private encrypted storage, pose guide, slider compare.
- [ ] [P2] [health] B-008: Steps, sleep, resting HR, HRV display and transparent readiness indicator.
- [ ] [P2] [health] B-009: Strength-derived readiness from logged sets, on-device and explainable. (Whoop direction)
- [ ] [P2] [health] B-010: Health Connect history/background permissions opt-in with plain-language copy in all locales. (research)
- [ ] [P2] [health] B-011: Data-source transparency panel with per-metric source priority. (original idea)
- [ ] [P3] [health] B-012: Scale calibration against a DEXA/InBody reading, raw and corrected series exported. (original idea)
- [ ] [P3] [health] B-013: InBody-style report photo import with on-device OCR and user confirmation. (original idea)
- [ ] [P3] [health] B-014: Muscle-map body composition overlay. (original idea)
- [ ] [P3] [health] B-015: Import bioimpedance/plan data from gym-app exports (Smart Fit, Tecnofit) via CSV or manual. (BR research)

### Phase 4: AI

- [ ] [P1] [ai] A-001: API AI gateway: model config per ADR-0006, quotas, caching, kill switch, consent check, usage table.
- [ ] [P1] [ai] A-002: Coach chat with tool calls over user data, proposals the user accepts, safety rules and referral language.
- [ ] [P1] [ai] A-003: Program generator from goal, days, equipment, experience.
- [ ] [P1] [ai] A-004: Food photo and label recognition with editable ingredient list, confidence range, offline queue, photo not retained. (MacroFactor)
- [ ] [P2] [ai] A-005: Plausibility and hidden-fat checks on AI food results. (original idea; Healio study)
- [ ] [P2] [ai] A-006: Weekly insights job and notification.
- [ ] [P2] [ai] A-007: Eval suite in `apps/api/evals/` for coach and food recognition, run in CI on prompt/model change.
- [ ] [P2] [ai] A-008: Transparent expenditure model screen: data used, confidence band, export. (original idea)
- [ ] [P3] [ai] A-009: Voice/text meal logging. (Lose It, MacroFactor)

### Phase 5: Watch, widgets, notifications

- [ ] [P1] [watch] W-001: Apple Watch app (SwiftUI): today's workout, log sets with Digital Crown, rest timer haptics, WatchConnectivity sync. (ADR-0007)
- [ ] [P2] [watch] W-002: HealthKit workout session with HR zones and phone mirroring, graceful fallback on older watchOS. (WWDC26 notes, verify APIs)
- [ ] [P2] [widgets] W-003: iOS widgets (today, macros left, next workout) and rest-timer Live Activity; compare apple-targets vs expo-widgets.
- [ ] [P2] [widgets] W-004: Android home-screen widgets.
- [ ] [P2] [notifications] W-005: Rest timer, reminders, water, weekly insights with quiet hours.
- [ ] [P3] [watch] W-006: Wear OS app, Siri Shortcuts / App Intents, quick settings tile.

### Phase 6: Polish and launch readiness

- [ ] [P1] [onboarding] L-001: Onboarding under two minutes with skip everywhere (goals, units, language, integrations).
- [ ] [P1] [privacy] L-002: Full data export (CSV/JSON) and account deletion flows tested end to end.
- [ ] [P2] [engagement] L-003: Streaks with rest-day awareness, achievements, PR celebrations, monthly recap; no guilt copy.
- [ ] [P2] [web] L-004: Marketing site features, FAQ, changelog, data-deletion page, press kit in all locales.
- [ ] [P2] [release] L-005 (part 1 done cycle 63: eas.json, app.json privacy manifest and versions, store/metadata en,pt-BR,es with limit tests, docs/release/STORE_READINESS.md; remaining: icons, splash, screenshots, privacy URLs, labels, trademark check): EAS config, icons, splash, store metadata in all locales, privacy labels / data-safety form, formal trademark check.
- [ ] [P3] [coach] L-006: Share plans and logs with multiple professionals under per-professional revocable consent. (BR research)
- [ ] [P2] [a11y] L-007: Accessibility pass to WCAG 2.2 AA incl. dynamic type, reduce motion, colour-blind chart palette.
- [ ] [P2] [perf] L-008: Performance budget: cold start under 2 s, 60 fps lists, bundle size tracking.
- [ ] [P2] [qa] L-009: E2E suites: Maestro mobile, Playwright web, offline and sync-conflict scenarios.

### Phase infinity: Parity, leapfrog and research follow-ups

- [ ] [P2] [integrations] X-001: Strava and Apple Health / Health Connect workout export, opt-in. (Hevy)
- [ ] [P3] [social] X-002: Privacy-safe friends and challenges. (Smart Fit social tab)
- [ ] [P3] [social] X-003: Trainer/coach sharing via link.
- [ ] [P2] [research] X-004 (part 1 done cycle 6: MFP/MacroFactor pricing verified, rest unverified; remaining: Cronometer, Yazio, Lose It, FatSecret, Carbon, Tecnonutri pricing, Reddit and store reviews first-hand): First-party verification of competitor pricing and first-hand review/forum sentiment (Reddit, store reviews); cycle 6 focus.
- [ ] [P2] [research] X-005: Sync engine review: re-evaluate self-hosted PowerSync once data volume and conflicts are measured. (ADR-0003)
- [ ] [P3] [web] X-006: Web dashboard for planning and analytics.
- [ ] [P3] [i18n] X-007: Add fr, de, it locales and an RTL-readiness check.
- [ ] [P2] [data] X-008: Confirm licences in writing: TACO (NEPA), Open Food Facts caching, wger per-entry variants; update THIRD_PARTY.md.
- [ ] [P1] [arch] X-009: SDK 58 migration checklist: iOS 27 scene lifecycle (SceneDelegate) vs `@bacons/apple-targets`, R8 keep rules for health libs, RN 0.88 removed `InteractionManager`/Modal props, expo-router server-output default vs static web export, expo-localization no longer forces RTL, notifications shown in foreground by default. Acceptance: each item verified or ticketed. (platform research cycle 6, expo.dev/changelog/sdk-58)
- [ ] [P1] [arch] X-010: ADR addendum: expo-sqlite removed libSQL sync in SDK 58; confirm ADR-0003 (custom outbox) does not depend on it; adopt `interruptSync()` and web FTS (`configureWeb`) for food search. (platform research cycle 6)
- [ ] [P2] [mobile] X-011: Evaluate Expo Router stable NativeTabs (`expo-router/native-tabs`) for the five tabs (Liquid Glass, VoiceOver, Dynamic Type). (Leapfrog; expo.dev/blog/expo-router-sdk-58-even-more-native)
- [ ] [P2] [watch] X-012: Siri/Shortcuts via `expo-app-intents` (alpha) behind our own interface: log water, log weight, start workout, offline. (Parity with W-006, brought forward)
- [ ] [P2] [ai] X-013: On-device Apple Foundation Models for private workout feedback and weekly summaries, server Claude as fallback; needs a custom native module and eligibility check. (Leapfrog: privacy)
- [ ] [P3] [nutrition] X-014: Barcode scan from a gallery photo or screenshot, on-device (iOS Vision, Android ML Kit), no network. (Leapfrog)
- [ ] [P2] [health] X-015: Health Connect 1.1 history and background reads on first sync; import Exercise Routes. (Android; android-developers.googleblog.com 2025-11)
- [ ] [P2] [health] X-016: HealthKit workout zones (watchOS/iOS 27) for HR/power zones on watch and phone; test real-device HR sample bug reported on watchOS 27.0.1 (unverified). (W-002 input)
- [ ] [P1] [nutrition] X-017: Parity, free forever: intermittent fasting timer, net-carbs mode, macros in g or %, multi-day copy logging, food insights. All paywalled in MyFitnessPal Premium. (MFP premium page, verified)
- [ ] [P2] [nutrition] X-018: Food data trust badges: per-entry source (lab, brand label, user) and automatic outlier flags (e.g. banana at 27 kcal). Original idea. (mynetdiary scorecards, unverified)
- [ ] [P2] [nutrition] X-019: Training-aware targets: nudge calories/protein from logged volume and recovery. Original idea, unique to a combined app.
- [ ] [P3] [web] X-020: "Free forever" public page listing what will never be paywalled. (price-increase and paywall complaints)

### Health and wearables research follow-ups (cycle 12)

- [ ] [P1] [health] R-001: Source-aware import with de-duplication: store source app per sample, apply user source priority, upsert by record ID / client record ID, duplicate fixtures in tests. Acceptance: re-import of duplicated fixtures yields one record. (Parity; Health Connect docs, extends B-003/B-010)
- [ ] [P1] [health] R-002 (core logic done cycle 52 in weightTrend.ts; UI remaining): Trend weight with confidence band and weekly-rate readout; band widens with sparse logs; "not enough data" under 3 entries in 14 days. (Parity; extends B-002; weight-trend app behaviour unverified)
- [ ] [P1] [health] R-003: Body fat shown as a range with a method label (bioimpedance/manual) and a 7-reading trend headline, never a single number. Acceptance: no single-reading headline. (Leapfrog; JMIR 2021 smart scales vs DEXA, pubmed 33929337; extends B-004)
- [ ] [P1] [health] R-004: Eating-disorder-aware UX: hide weight, body fat, BMI and calories, no shaming copy, no red for weight change, gentle check-in with professional resources on extreme goals, floors and under-18 limits enforced in code. (Parity/responsible product; competitor behaviour unverified)
- [ ] [P1] [health] R-005 (core logic done cycle 68: pure recovery.ts in shared: 7d vs 60d robust-z baselines, SDNN/RMSSD kept separate, withheld under 14 baseline days; remaining: HealthAdapter data, UI cards): Baseline-aware HRV/RHR/sleep cards (7d vs 60d median and spread) with confidence band; no composite score until 14 nights of data; low-confidence and sensor-gap states. (Parity + Original; opaque unvalidated scores, gadgetsandwearables 2026-09-21; extends B-008)
- [ ] [P1] [health] R-006 (core logic done cycle 68: readiness() returns every input, weight, deviation and confidence; remaining: UI and hide toggle): Readiness "show your working": each input, weight and deviation listed, one-tap hide score. (Leapfrog; opacity is top complaint; extends B-008/B-009)
- [ ] [P2] [health] R-007 (logic done cycle 68: separate hrv_sdnn and hrv_rmssd metrics, never mixed; remaining: UI note): HealthKit SDNN vs Health Connect RMSSD kept as separate baselines with a plain-language "sources differ" note. (Parity; platform difference)
- [ ] [P2] [health] R-008: Context tags (sick, travel, alcohol, late meal) that exclude or explain outlier days in baselines; measurement-condition tags (morning/evening, fasted, post-workout) for weigh-ins. (Original/Leapfrog)
- [ ] [P2] [health] R-009: Combined readiness merging wearable signals, logged strength volume, per-muscle recovery and nutrition; explainable. (Original; no competitor sees training+food+recovery; extends B-009, X-019)
- [ ] [P2] [health] R-010: Import from Oura, Whoop and Garmin exports plus full CSV/JSON export of all health data. (Leapfrog; data lock-in complaints, TrainerRoad forum)
- [ ] [P2] [health] R-011: Per-metric data trust screen: source, last sync, measurement vs estimate, known error; BMI shown as context card with limits and waist-to-height alternative. (Original; extends B-011)
- [ ] [P3] [health] R-012: Progress-photo privacy: hide in app switcher, lock on open, on-device pose/lighting consistency hint. (Original; extends B-007)
- [ ] [P2] [web] R-013: Add Whoop/Oura/Garmin paywall comparison to the "free forever" page (X-020): recovery and sleep never paywalled. (Leapfrog; Garmin Connect+ backlash, techradar)

### UX audit follow-ups (cycle 15)

- [x] [P1] [design] U-001 (done cycle 16): Replace PlaceholderScreen tabs with real empty states (no duplicated title, one primary action).
- [ ] [P1] [design] U-002 (part done cycle 16: Language heading, list at top, placeholder removed; remaining: checkmark selected cue, focus-ring padding): Profile: "Language" section header, list at top, checkmark with selected state, padding inside focus ring (ListRow). Overlaps A-003/A-004.
- [ ] [P1] [design] U-003 (part done cycle 17: tab content capped at 720px and centred, background fills window; part 2 done cycle 25: tab bar becomes a left side rail from 1024px; remaining: Playwright check at 1440 and 390): Desktop layout: cap content width (~720px), side rail or top nav from 1024px.
- [x] [P2] [design] U-004 (done cycle 19): onDanger token (4.5:1) and disabledBg/disabledFg tokens, stop using opacity for disabled Button.
- [ ] [P2] [design] U-005: Button press feedback: Reanimated scale 0.98 and light haptic, respecting reduce motion.
- [ ] [P2] [design] U-006: Strengthen light-theme card/page separation (border or elevation).
- [ ] [P2] [design] U-007: Header shows greeting/date on Today instead of repeating the tab name; tab label size >= 11-12px and verify inactive icon contrast.
- [ ] [P3] [design] U-008: TextField shows errors after blur/submit only; Skeleton pulse with reduce motion; stepper unit label, long-press repeat, tap-to-edit (see A-006); gallery entries for skeleton/error/offline.
- [x] [P3] [design] U-009 (done cycle 15): secondary Button gets a 1px border to separate from cards.

### Brazil and LatAm research follow-ups (cycle 18)

- [ ] [P1] [nutrition] L-101: Locally named foods and household measures (pao frances, colher de sopa, concha) with grams, source and edition shown, offline. Extends N-002. (Parity; Yazio users request TACO, yazioen.featureupvote.com)
- [ ] [P1] [onboarding] L-102: "Honest pricing" screen: free tier visible, no lock-in, no trial traps, plain cancel path. (Leapfrog; renewal/cancel complaints, Reclame Aqui: Smart Fit, WebDiet)
- [ ] [P2] [data] L-103: Athlete keeps and can edit full history if a coach stops sharing. (Leapfrog; MFit access complaints, Reclame Aqui)
- [ ] [P2] [training] L-104: Share a workout sheet (ficha) as link or file, opens offline, no account. Complements L-006. (Parity; MFit trainer-to-student model)
- [ ] [P2] [nutrition] L-105: Share a day or plan as WhatsApp-ready text plus deep link. (Original; WhatsApp is the BR coaching channel, no competitor integrates it)
- [ ] [P2] [payments] L-106: If paid tiers ever exist: ADR on Pix via web checkout and a non-auto-renewing option. (Parity; Strava added Pix Feb 2026, canaltech.com.br)
- [ ] [P3] [nutrition] L-107: Regional LatAm food packs (MX, AR, CO, PE) and "restaurante por quilo" scale-weight mode. (Original; Fitia is incumbent, paid)
- [ ] [P3] [nutrition] L-108: Consultation-ready PDF diary report for a nutritionist (averages, weight trend, uncertainty labels). (Original; bridges to Dietbox/Nutrium professionals)
- Note: LGPD in-app panel is already covered by F-014. Pricing figures in this research are unverified (secondary sources).

### Brazil and LatAm research follow-ups, second pass (cycle 54)

Evidence is low confidence: both agents used search snippets only and read no pages in full. Verify each source before relying on it.

- [ ] [P1] [nutrition] L-109: Verify TACO (UNICAMP/NEPA, 4th ed.) licence and reuse terms before any import; record in docs/THIRD_PARTY.md with an ADR go/no-go. Acceptance: licence text linked. (Parity; agencia.fapesp.br/tabela-de-alimentos-brasileiros/2529, unverified)
- [ ] [P1] [nutrition] L-110: Food source licence register for es and pt-BR locales (TACO, BEDCA, ARGENFOODS, SMAE, ICBF TCAC, Chilean tables, AESAN open data): status per source, no unlicensed data shipped. BEDCA terms appear to need express authorisation for electronic use; AESAN open-data page may differ. (bedca.net/bdpub/UsoBD.pdf, aesan.gob.es/datos-abiertos, unverified)
- [ ] [P1] [health] L-111: Read the CFN/CRN 2025 enforcement guide on nutrition apps (section 5.2) and map it to AI coach and diet-plan features; short compliance checklist in docs/ and a pt-BR "no prescription" wording review. Dietary prescription is privative to nutritionists (Lei 8.234/1991, CFN Nota Tecnica 82/2023). (cfn.org.br guide PDF, unverified)
- [ ] [P1] [i18n] L-112: Spanish locale strategy ADR: ship `es` as es-419 (tuteo, neutral vocabulary), thin es-ES override layer (ordenador, zumo, patata), optional es-AR voseo later; store listings map es-419 to es-MX and es to es-ES. Decimals always via Intl. (multilingual.com/?p=123012, Apple forums 727207, unverified)
- [ ] [P2] [nutrition] L-113: Barcode lookup chain: local cache, then Open Food Facts (ODbL attribution, share-alike kept separate from curated data), then prefilled add-product flow. Evaluate Cosmos/Bluesoft and GS1 Brasil Hub de Dados terms in an ADR. (OFF API docs, GS1 BR, unverified)
- [ ] [P2] [nutrition] L-114: Regional portion and unit engine: taza, cucharada, tortilla, arepa, empanada, bolillo, colher de sopa, concha, fatia resolve to grams offline per country, with size variants and user calibration. (Original)
- [ ] [P2] [nutrition] L-115: Source and confidence badge on every food and nutrient (official table, barcode, user-made) with fallback chain country table, regional, global. (Leapfrog; Fitia user-generated entries confuse, encolombia.com, unverified)
- [ ] [P2] [privacy] L-116: Country-aware privacy notice and consent copy for BR, MX, AR, CO, CL, ES. Mexico new LFPDPPP (Mar 2025, authority changed from INAI); Chile Ley 21.719 reportedly postponed to 15 Oct 2027 by Ley 21.855 (single source, confirm on bcn.cl); Colombia reform bill pending. (garrigues.com, lexlatin.com, unverified)
- [ ] [P2] [mobile] L-117: Low-data mode and low-end Android budget: text-only sync, deferred photos, data-used meter, works on 2 GB devices. (Original)
- [ ] [P3] [growth] L-118: Share a workout or weekly summary to WhatsApp as a locally generated image; offline, only user-chosen data. Complements L-104/L-105. (Original)
- [ ] [P3] [training] L-119: Import a trainer's "ficha de treino" (pasted text or PDF) into a routine with user confirmation and manual fallback. Complements L-104. (Original)
- [ ] [P3] [nutrition] L-120: "Prato brasileiro" plate composer (rice, beans, protein, salad) with household measures and uncertainty range; local-dish composer (pozole, locro) saved as recipe with cooked-weight yield. (Original)
- [ ] [P3] [nutrition] L-121: Request written permission from AESAN/BEDCA and UNLu (ARGENFOODS); store replies in docs. Needs owner; add to NEEDS_HUMAN if pursued.
- [ ] [P3] [research] L-122: Third pass still needed: gym ecosystem (TotalPass/Wellhub, Bluefit, Smart Fit, Tecnofit), pt-BR store reviews, SMAE and TCAC and Chilean tables, Yuka in Brazil (reported launch, 700k products claim unchecked), Sportlife/Runtastic in LatAm. Use WebFetch-capable agents and read pages.

### Brazil and LatAm research follow-ups, third pass (cycle 78; gym ecosystem and food-table licences; V = page read, S = snippet only, verify before marketing claims)

- [ ] [P1] [nutrition] L-129: Licence register rows in docs/THIRD_PARTY.md for TACO, TCAC, SMAE and INTA tables: owner, terms URL, permission email, status; nothing is seeded unless status is "cleared". Extends L-109/L-110. TACO copy says reproduction allowed with citation (S, USP copy; NEPA pages 404); TCAC page is "all rights reserved" (V, icbf.gov.co); SMAE is a commercial book (S).
- [ ] [P1] [nutrition] L-130: Seed TACO with a "TACO 4ed, NEPA/Unicamp" source badge and citation screen, only after NEPA confirms by email (add to NEEDS_HUMAN). Depends on L-129. (Parity)
- [ ] [P2] [ai] L-131: AI coach guardrails for Resolucao CFN 856/2026 (S): never presents as a nutritionist or "consulta", no before/after imagery, pt-BR "tool, not a nutrition professional" copy. Extends L-111. (Leapfrog)
- [ ] [P2] [compliance] L-132: Regulatory watch: read the CFN fiscalization guide (24/11/2026, contents unread), the CFN AI/apps working group output (created 15/10/2026, V) and ANPD health-data guidance; record the effect on app copy.
- [ ] [P2] [training] L-133: Gym workout-sheet import wizard (paste text, CSV, or photo/OCR of a "ficha de treino") with pt-BR exercise aliases, preview before save, offline except OCR. Merges with L-119. (Leapfrog; Tecnofit-style gym apps keep loads inside the gym account, S)
- [ ] [P2] [data] L-134: Portable history export (CSV/JSON) plus a short guide for moving gym-app data in. Complements L-103 and TL-127. (Leapfrog)
- [ ] [P2] [onboarding] L-135: Position as a free complement to TotalPass/Wellhub: optional "my gym network" field and on-device gym check-in log, no partner API; benefit-aware copy without upsell nags. Extends L-102. (V: both are employer-benefit marketplaces, not trackers)
- [ ] [P2] [nutrition] L-136: On-device NOVA and Nutri-Score hint on barcode scans from Open Food Facts data, labelled as estimate, no brand rankings, ODbL attribution. Extends L-113. (Parity; Yuka launched in Brazil July 2026, S)
- [ ] [P2] [nutrition] L-137: Sanity warning when a food's kcal disagrees with its macros (4/4/9 with tolerance). (Original; Tecnonutri wrong default dishes, S)
- [ ] [P2] [health] L-138: Weight-entry timestamps are immutable across edit, import and sync, with a test. (Pain point; Tecnonutri rewrote history dates, S)
- [ ] [P2] [privacy] L-139: "No ad or attribution SDKs" proof screen listing every third-party SDK. (Leapfrog; Tecnonutri Android ships AppsFlyer/Facebook/AdMob per Exodus, S)
- [ ] [P3] [health] L-140: Manual body-composition entry templates for gym exam reports (Smart Body style) with source and uncertainty tags. Extends B-015. (V: smartfit.com.br)
- [ ] [P3] [nutrition] L-141: Portion-equivalents view by food group built from our own data, not copied from SMAE. (Original)
- [ ] [P3] [social] L-142: Account-free training-buddy sharing by QR. (Original)
- [ ] [P3] [research] L-143: Retry pages that failed in cycle 78 (Reclame Aqui 403, Tecnofit timeout, OFF 503, Yuka PDF, Minsal 403, store reviews) via Playwright or mirrors; also Strava, Runtastic and Sportlife in LatAm. Closes L-122 only partly.
- Cycle 78 facts (V): TotalPass 12 tiers R$0 to R$699.90, 40k+ gyms; Wellhub 11 plans R$0 to R$779.99; Smart Fit Fit R$99.90 and Black R$159.90 with 12-month commitment, Smart R$119.90 no commitment, one gym.

### Store reviews and forums research follow-ups (cycle 24)

Evidence is low to medium confidence: Reddit threads were not retrievable; sources are blogs and aggregators, many from competitors.

- [ ] [P1] [sync] S-101: Large-history scale test: 5000 workouts sync, render and survive with no deletions; visible sync status and one-tap full backup. (Strong reportedly deletes data on big accounts; macpowerusers forum)
- [ ] [P2] [training] S-102: Raise T-011 to include JEFIT and Fitbod CSV importers; 1000-workout file imports offline with preview and no duplicates. (switcher lock-in)
- [ ] [P2] [training] S-103: Explainable progression: each suggested weight shows its reason and can be overridden. (Fitbod "black box" complaints)
- [ ] [P2] [training] S-104: Rest timer reliability suite: survives backgrounding and locked screen on iOS and Android; Live Activity and watch. (Hevy timer complaints)
- [ ] [P1] [nutrition] S-105: Free unlimited barcode scanning, offline cache; per-entry trust badge (see X-018). (MyFitnessPal scanner paywall is the best-known complaint)
- [ ] [P1] [nutrition] S-106: Photo AI shows a range and confidence, portions adjustable before saving. (photo tools reportedly underestimate meals, unconfirmed ~33% figure)
- [ ] [P2] [nutrition] S-107: Merge duplicate foods, flag conflicting values for the same barcode, one-tap "report wrong data". (crowd-sourced DB complaints)
- [ ] [P2] [nutrition] S-108: Voice logging, recipe import, fasting timer and long report history free (Cronometer Gold-only). Covers X-017.
- [ ] [P2] [web] S-109: Extend X-020 into an in-app "free forever" promise and free-tier list; no feature moves behind a paywall after launch.
- [ ] [P1] [compliance] P-101: Per-feature AI data-sharing disclosure and opt-in before any food photo or coach text leaves the device; stored, revocable, tested; reflected in App Store privacy label and review notes. Extends SEC-001. (Apple guideline change Nov 2025, TechCrunch)
- [ ] [P1] [health] P-102: Health Connect 1.1 integration: background reads, opt-in history permission (weight and body-fat backfill, 30-day fallback), skin temperature, exercise routes; writes carry recording method and device type. (Android developers blog)
- [ ] [P1] [health] P-103: Android 16 / Wear OS granular sensor permissions (READ_HEART_RATE instead of BODY_SENSORS), manifest tested. Low confidence, verify first. (Android developers blog)
- [ ] [P2] [ai] P-104: On-device routine and exercise-swap generator via Apple Foundation Models (iPhone 15 Pro+), zod-validated output, server AI fallback, works in airplane mode. Leapfrog: free offline AI tier, server AI opt-in. (Apple newsroom)
- [ ] [P2] [watch] P-105: Heart-rate and power zones in the watch workout view (watchOS 27 HealthKit zones), text label plus colour, gated by OS version. (WWDC26)
- [ ] [P3] [watch] P-106: Templated on-watch post-workout summary, upgraded by Foundation Models on watchOS 27 when available (offline claim low confidence).
- [ ] [P3] [watch] P-107: Minimum watchOS policy ADR: watchOS 27 drops older watches; keep watchOS 26 target, gate new APIs.
- [ ] [P2] [widgets] P-108: Configurable widgets (user picks macros, streak, next workout) and rest-timer Live Activity with expo-widgets; mind Apple 4.5.3 Live Activity anti-spam rule. (Expo changelog, MacRumors)
- [ ] [P2] [mobile] P-109: Evaluate Expo UI (SwiftUI/Compose) for pickers, sheets and menus; ADR with perf and a11y comparison.
- [ ] [P3] [mobile] P-110: Check whether Expo Router's React-Navigation-free migration and the Hermes v1 reanimated/worklets memory regression apply to our SDK 58 setup (report named SDK 56/57 only; verify against the SDK 58 changelog, see X-009).
- [ ] [P2] [compliance] P-111: Play Health apps declaration and Health Connect permission-rationale checklist in docs, CI-checked against manifest permissions. (Google Play docs)

### Training loggers research follow-ups (cycle 36; sources thin and mostly secondary, verify before marketing claims)

- [ ] [P1] [training] TL-101: Crash and reinstall-safe active workout: every set written to local storage as entered, restore-draft prompt on next launch, visible per-workout sync state ("saved on device, synced HH:MM") and one-tap local backup file. Acceptance: kill the app mid-workout, the draft is restored. (Hevy help: unsaved workout not recoverable; Parity-plus, Leapfrog)
- [ ] [P1] [training] TL-102: Rest timer that survives background and app kill: absolute end time, local notification, Live Activity (iOS), haptics on watch. Acceptance: timer is correct after 10 min backgrounded. (MacRumors forum thread on AOD/background timers; secondary)
- [ ] [P2] [training] TL-103: Progression explainer: each suggested weight shows the last 3 sessions and the rule applied, with override. Acceptance: no suggestion without its evidence. Relates to T-010. (original idea; Fitbod opacity complaints, secondary)
- [ ] [P2] [training] TL-104: Hybrid exercise types (time, distance, reps in one exercise, HYROX-style stations) appear in history and stats. Relates to T-020. (Hevy 3.0.11 release notes)
- [ ] [P2] [training] TL-105: Typed-entry speed: last-session values prefilled, one-tap "same as last set", flexible duration text input (mm:ss). Acceptance: set logged in at most 2 taps. (Hevy 3.1.1 duration regression; Strong speed bar)
- [ ] [P2] [health] TL-106: Health-platform write queue in the outbox with backfill and a "re-send missed workouts" action plus visible sync status. (Hevy Apple Health troubleshooting; Fitbit community thread)
- [ ] [P2] [watch] TL-107: Watch/phone version handshake with clear sync state; watch logs standalone and reconciles later. Relates to P-105. (Hevy help, primary)
- [ ] [P3] [training] TL-108: Gym-noise mode: glove-friendly one-handed logging layout, optional offline voice entry ("100 for 8"). (original idea)
- [ ] [P3] [training] TL-109: Workout JSON/Markdown export for backup or for the user's own LLM; relates to T-021. (Hevy "send to AI" claim unverified)
- [ ] [P3] [health] TL-110: Optional Strava export, opt-in with disconnect. Note Strava added native strength tracking in May 2026 (9to5mac), so the category is getting crowded; do not build before core logging.
- [ ] [P3] [legal] TL-111: Liftosaur is AGPL-3.0: never copy its code; ideas only (record in THIRD_PARTY.md as "studied, not used").
- [ ] [P3] [research] TL-112: Follow-up research: free-tier limits per competitor, Wear OS support, Reddit threads (r/Hevy, r/weightlifting) and Play review pages; accessibility and unit-handling complaints were not found.
- [ ] [P1] [training] TL-113 (Parity): Free plate calculator and warm-up generator with per-user plate inventory and weight rounding. Rationale: Alpha Progression and Boostcamp paywall them (alphaprogression.com, first-party, verified). Overlaps T-012: raise T-012 to P1.
- [ ] [P1] [training] TL-114 (Parity): Rest timer that survives backgrounding and lock: scheduled local notification with a distinct sound/haptic, Live Activity, widget. Rationale: most-cited Hevy complaint (justuseapp Hevy reviews; aggregator, weak evidence).
- [ ] [P1] [watch] TL-115 (Parity): Watch rest timer must never block set logging or routine navigation. Rationale: Hevy Watch complaint (same source, weak evidence).
- [ ] [P1] [training] TL-116 (Leapfrog): Autosave after every set plus visible "saved on this device" indicator and crash/update recovery screen; builds on workoutDraft.ts. Rationale: lost-workout complaints about Strong (unverified, forum and competitor-marketing sources).
- [ ] [P1] [training] TL-117 (Leapfrog): Free auto-progression (double progression, RIR-based) with a visible "why this weight" line. Rationale: Alpha Progression charges $79.99/yr (verified). Overlaps T-010.
- [ ] [P2] [training] TL-118 (Parity): Free CSV/JSON export and import from Strong, Hevy and Alpha Progression with unit detection (kg/lb), explicit time-zone handling and preview before commit. Rationale: Hevy import bugs (units, date shifts) and Strong export paywall claims (unverified). Overlaps T-011, T-021.
- [ ] [P2] [product] TL-119 (Leapfrog): No limits on routines or history in the free tier; state "your data is never locked" in onboarding. Rationale: Strong free tier reportedly 3 routines, Hevy free history window inconsistent (unverified).
- [ ] [P2] [training] TL-120 (Leapfrog): Multiple gym profiles with equipment lists, free. Rationale: Pro-only at Alpha Progression (verified).
- [ ] [P2] [health] TL-121 (Original): Pause-aware health write-back: paused time excluded from HealthKit/Health Connect workout duration, editable afterwards. Rationale: Hevy counts paused minutes (unverified).
- [ ] [P2] [training] TL-122 (Original): Plain-language progression rules, editable like a spreadsheet and shareable, no code. Rationale: Liftosaur Liftoscript is powerful but code-based (liftosaur.com). Never copy AGPL code (TL-111).
- [ ] [P2] [nutrition] TL-123 (Original): Calorie and protein targets that adapt to logged training load and deload weeks (with the safe floors from nutritionTargets.ts). Rationale: no logger links training load to nutrition; first-party pages checked.
- [ ] [P2] [a11y] TL-124 (Original): Fully accessible, localised set logging: VoiceOver/TalkBack flow, large text, one-handed/voice entry, pt-BR and es exercise names. Rationale: no competitor review mentions it (absence of evidence only).
- [ ] [P2] [arch] TL-125 (Original): Sync ledger screen: per-set sync state in plain language and a keep-both conflict screen. Rationale: makes offline-first visible; no competitor does.
- [ ] [P3] [training] TL-126 (Original): Per-muscle weekly volume on the muscle map next to segmental lean mass from a smart scale. Rationale: no first-party page shows both. Depends on T-002, W-series.
- [ ] [P3] [api] TL-127 (Leapfrog): Read-only personal API token and webhook for the user's own data. Rationale: Hevy has a public API and ChatGPT/Claude plugins (access rules unverified).
- [x] [P3] [research] TL-128 (done cycle 90, see TL-129..TL-145): Third training-logger pass: Hevy, Fitbod and JEFIT first-party pricing (pages 403/404 in cycle 60), Hevy API access rules, Reddit, GitHub issues, Wear OS.
- [x] [P1] [qa] QA-101 (done cycle 40: PullResult.hasMore, engine pages and saves cursor per page, 3 tests): Sync pull has no pagination (`PullResult` lacks `hasMore`): engine pulls once per table and advances the cursor, so large backlogs are silently skipped. Add paging loop plus MemoryRemote page size test. Source: cycle 39 QA audit.
- [x] [P1] [qa] QA-102 (done cycle 41, ADR-0008: server clamps updatedAt to now+5min, mergeRow ceiling, same-device canonical adoption; F-007 RPC must mirror the clamp): Clock skew under last-writer-wins: a device with a far-future clock wins forever. Decide in an ADR (server-assigned time or clamping updatedAt) and pin with a test.
- [x] [P2] [qa] QA-103 (done cycle 43: parseSyncRow zod boundary, engine skips malformed pulled rows, commutative/idempotent/associative merge tests; earlier: unparseable timestamps lose): `mergeRow` with unparseable `updatedAt` (NaN) is order-dependent; validate updatedAt with zod at the sync boundary; add commutativity/idempotence property tests.
- [x] [P2] [qa] QA-104 (done cycle 44: corrupt JSON reads as missing and is skipped in the outbox, reopen-file test; cycle 43 fixed resilient KeyValueStore).
- [ ] [P2] [qa] QA-105: profile.ts age boundaries (13th/18th birthday, 29 Feb, UTC vs local date) and height/weight limits; minors with maintain/gain_muscle get no BMI category. Also `cmToFeetInches` for negative/NaN input.
- [ ] [P2] [qa] QA-106: Add Maestro E2E flows (under-18 goal block, language/unit persistence after restart, airplane-mode save then sync, delete-vs-edit conflict, account deletion wipes store and outbox) once workout UI exists.

### Nutrition research follow-ups (cycle 42; sources thin, mostly competitor blogs and secondary; verify before marketing claims)

- [ ] [P1] [nutrition] NU-101: Open Food Facts ODbL compliance: OFF rows live in a separate source-tagged table/pack (never merged into the curated pack), attribution on every screen showing OFF data, legal note in THIRD_PARTY.md and ADR-0005, record a legal review as a NEEDS_HUMAN item. Acceptance: source/licence/attribution columns on every food row. (Parity/risk; wiki.openfoodfacts.org/ODBL_License)
- [ ] [P1] [nutrition] NU-102: On-device nutrition-label OCR to custom food, offline, en/pt-BR/es, per-field edit, source "label scan". (Parity; macrofactor.com/mm-july-2026)
- [ ] [P2] [nutrition] NU-103: Food provenance chip (lab data, label scan, community, user-made) with date, region and confidence; doubles as attribution. Merge with S-105 when built. (Original; complaints on MFP crowd-sourced data)
- [ ] [P2] [nutrition] NU-104: Offline food-entry sanity checker: flags kcal vs 4P+4C+9F+7alcohol mismatch over 10%, per-100g vs per-serving conflicts, kJ/kcal mix-ups; pure function in packages/shared with tests. (Leapfrog, own idea)
- [ ] [P2] [nutrition] NU-105: Region-aware barcode ranking: prefer the user's country product, show source and date, warn on region mismatch. (Parity; nutrola.app barcode accuracy blog, vendor-biased)
- [ ] [P2] [nutrition] NU-106: Calm mode: hide calories and weight globally, plate view without numbers, no streak-shame mechanics, gentle check-in on sustained very low intake. (CLAUDE.md responsible product)
- [ ] [P2] [data] NU-107: Full diary export (CSV and JSON, documented schema, offline, re-imports without duplicates). (Lock-in fix, extends S-101/S-102)
- [ ] [P2] [nutrition] NU-108: Optional medication (GLP-1) mode: opt-in dose/day log, appetite and side-effect notes, protein and fibre emphasis, no restriction messaging, local and exportable, disclaimer. (Parity; MyFitnessPal Winter 2026 per secondary source, MyNetDiary)
- [ ] [P2] [nutrition] NU-109: Text and voice meal entry through the server AI returning structured candidates with confidence, user confirms, offline falls back to search, quota shown. Follow-up to S-108.
- [ ] [P2] [health] NU-110: Trend-weight engine with selectable smoothness and visible method, explains revisions to past points; pure function with synthetic-data tests. (Parity; macrofactor.com/mm-july-2026)
- [ ] [P2] [nutrition] NU-111: Personal photo-estimate calibration from weighed meals, on-device, shows bias with sample size, resettable. (Original; studies report ~33% photo-AI underestimation, healio.com)
- [ ] [P3] [nutrition] NU-112: Neutral intake-vs-trend plausibility check ("logs may be missing ~X kcal/day"), only with enough data, links to N-006 maths. (Original)
- [ ] [P3] [nutrition] NU-113: Recipe URL import via schema.org/Recipe JSON-LD, user edits before saving. (Parity; paywalled by competitors)
- [ ] [P3] [nutrition] NU-114: Serving translator: grams beside every household unit, user pins usual serving per food. (Original; low-confidence source)
- [ ] [P3] [nutrition] NU-115: Training-linked suggestions: meal repeat by time of day and training/rest day; with NU-108 on, protein floor and strength-trend flag with clinical disclaimer. (Original, medium-low confidence)
- [ ] [P3] [health] NU-116: Health-platform nutrition write (HealthKit, Health Connect) where allowed. (Parity)

### Health and wearables research follow-ups (cycle 48; sources thin, search snippets only, verify before marketing claims; check overlap with R-001..R-013 and X-items when picking)

- [ ] [P1] [health] W-101: Wellness-claims guardrail: lint/checklist blocking copy like "medical grade", "clinically accurate", "diagnose", "detect"; every estimate (HRV, readiness, body fat, photo calories) shows a range and an "estimate, not medical" label. (Leapfrog; FDA General Wellness guidance Jan 2026 bans clinical-accuracy claims; Whoop warning letter 2025)
- [ ] [P1] [privacy] W-102: Full-fidelity export in open formats: one-tap CSV and JSON of all data incl. raw health samples, documented schema, round-trip import test. (Leapfrog; Whoop reported weaker on export, blog source)
- [ ] [P1] [ai] W-103: Free, quota-limited AI coach where every claim cites the user's own logs with a confidence level. (Leapfrog; Google Health Premium $9.99/mo, Garmin Connect+ paywalls AI)
- [ ] [P2] [privacy] W-104: Plain-language health data ledger and privacy dashboard: each data type, where stored (device/server), who can access, per-type delete, per-metric on-device-only toggle. (Original; EFF July 2026 found vendors opaque)
- [ ] [P2] [privacy] W-105: ADR + prototype for optional end-to-end encrypted sync of sensitive health data, with trade-offs against server-side AI. (Leapfrog; EFF: only Apple encrypts end to end)
- [ ] [P2] [privacy] W-106: Transparency and government-request policy page on the website with a report template. (Leapfrog; EFF)
- [ ] [P2] [ai] W-107: "No data leaves device" AI mode using locally computed summaries, with a preview of exactly what is sent before each call. (Original; ties to P-items on Apple consent rules)
- [ ] [P2] [health] W-108: Explainable sleep score from HealthKit/Health Connect sleep data (duration, consistency, interruptions sub-scores, "how computed" sheet, estimate label). (Parity; watchOS 26 Sleep Score)
- [ ] [P2] [health] W-109: Read-only blood pressure from health platforms, trended, never diagnosing, refers to a professional. (Parity; Apple hypertension notifications, Whoop BP)
- [ ] [P2] [ai] W-110: Coach conversational logging by text, voice or photo with a confirm step. (Parity; Google Health Coach)
- [ ] [P2] [health] W-111: Device-agnostic readiness from any HealthKit/Health Connect source with component breakdown and missing-data statement (extends R-005/R-006/R-009). (Leapfrog; Whoop/Oura locked to own hardware)
- [ ] [P2] [a11y] W-112: Localized on-device audio workout cues (sets, rests, PRs) in en, pt-BR, es, no AI or headphones required. (Leapfrog; Apple Workout Buddy needs Apple Intelligence)
- [ ] [P2] [health] W-113: Training-aware health context: flag sleep/HRV dips coinciding with high per-muscle volume on the muscle map and suggest a targeted deload. (Original)
- [ ] [P3] [health] W-114: Read-only glucose/CGM import overlaid on meals and sleep. (Parity; Oura + Dexcom)
- [ ] [P3] [health] W-115: Import from Apple Health export.xml and Garmin/Strava exports with dedupe preview (overlaps R-010). (Parity)
- [ ] [P3] [web] W-116: "Core free forever, no paywalled history" pledge page; name rivals only where a first-party source verifies the claim (overlaps R-013, X-020).

### Data quality audit follow-ups (cycle 57)

- [ ] [P2] [data] DQ-001: 77 exercises have unknown equipment (many are obviously bodyweight: circles, stretches, burpees). Curate an override file reviewed by hand, never guessed at import; lower the budget in schema.test.ts.
- [ ] [P2] [data] DQ-002: 5 exercises have no instructions (iron-cross, one-arm-kettlebell-swings, push-press, side-bridge, side-jackknife) and 1 is very short (shoulder-stretch). Write original instructions (no copying) and lower the test budget.
- [ ] [P3] [data] DQ-003: 91 exercises have null mechanic and 34 null force (mostly stretches/cardio); decide if the UI needs them, else leave null.
- [ ] [P2] [data] DQ-004: Name-equipment mismatches to review (16, e.g. band-assisted-pull-up tagged other, push-up off a dumbbell tagged bodyweight); a record may need two equipment values.
- [ ] [P2] [data] DQ-005: Food database does not exist yet; when N-001 lands, add the same quality test (duplicates, kcal vs macros Atwater check, per-100g sanity ranges, units).
- [ ] [P2] [i18n] DQ-006: Exercise names and instructions are English only; add per-locale translation tables (pt-BR, es) and a coverage report script.

### Nutrition research follow-ups, second pass (cycle 66; first-party pages mostly unreachable, pain points from competitor blogs and press; verify before marketing claims)

- [ ] [P2] [nutrition] NU-117: Offline voice-first batch logging: on-device speech-to-text (en/pt-BR/es) turns a spoken list into editable rows matched against the local food pack; server AI optional (NU-109); user confirms each row. (Parity; voice is Gold/Premium at Cronometer and MyFitnessPal; cronometer.com/blog/cronometer-updates-whats-new-improved)
- [ ] [P2] [nutrition] NU-118: Hidden-calorie prompts after photo or text logs: one tap for oil, butter, sauce, dressing; editable defaults shown as ranges from an offline rules table. (Leapfrog; Cronometer photo logging, cronometer.com/blog/photo-logging)
- [ ] [P2] [nutrition] NU-119: Micronutrient depth, free: 40+ nutrients with RDA by age and sex, "limited data" flag where food data is incomplete, calcium/iron absorption note with citation. (Parity; Cronometer tracks up to 95 nutrients, Calcium Absorption Score on Gold)
- [ ] [P2] [nutrition] NU-120: Missing-barcode capture of front/back product photos with on-device OCR into a custom food, working for non-Latin labels in all locales. Extends NU-102. (Leapfrog; MacroFactor 5.8.8, macrofactor.com/version-5-8-8, only 3 UI languages)
- [ ] [P2] [nutrition] NU-121: Weekly meal planner from saved meals and recipes with daily macro totals and shared shopping list (text/CSV), offline, no store partner. (Parity; MyFitnessPal Premium+ with Instacart)
- [ ] [P3] [ai] NU-122: Privacy-scrubbed summary copy (targets, 14-day averages, no name or photos) with preview before copying, for use in any assistant. (Original; Cronometer ChatGPT plugin is Gold-only and sends data to a third party)
- [ ] [P2] [nutrition] NU-123: Transparent weekly target review: shows inputs (trend weight, adherence) and formula, accept/edit/ignore, manual mode, safe-floor check. Depends on NU-110. (Leapfrog; MacroFactor paywalls coached modes)
- [ ] [P2] [nutrition] NU-124: Free fasting timer (presets, custom windows, history) and water goal by units, opt-in, no streak shaming, warning on long fasts; Watch and widget later. (Leapfrog; fasting is paid on MyFitnessPal)
- [ ] [P2] [nutrition] NU-125: Photo-log range plus "weigh it to confirm" flow: kcal range with bias note, tap to add a weight and narrow it, low-calorie/keto meals widen uncertainty, evals measure bias. Merge with NU-111. (Original; NIH/ASN study via healio.com/news/primary-care/20260804, preliminary)
- [ ] [P2] [product] NU-126: "What is free" ledger page and in-app list; no trial or billing code path, enforced by a test. (Original; paywalls and billing traps are the top complaint, ~29% of 1-3 star reviews in a vendor analysis, nutrola.app, medium evidence)
- [ ] [P1] [nutrition] NU-127: Food-data trust tiers (lab, label, user) with "verified only" preference and offline error-flag queue synced later. Extends NU-103/NU-104. (Leapfrog; wrong crowdsourced data complaints)
- [ ] [P1] [health] NU-128: Optional non-diagnostic screening-aware check-in; patterns like repeated very low targets or rapid-loss goals offer calm mode (NU-106), habit tracking and professional resources; data stays on device. Add only what NU-106 lacks. (Original; Frontiers in Nutrition 2026 and BMJ Public Health 2026, causality unproven)
- [ ] [P2] [nutrition] NU-129: Regional food pack manager: choose country packs (TACO, CoFID, USDA), offline, licence shown, request missing foods. Check licences in THIRD_PARTY.md first. (Leapfrog; regional gaps)
- [ ] [P3] [nutrition] NU-130: Restaurant meals as generic dishes with ranges, option to hide menu calories. (Original; BMJ Public Health 2026 menu-label study, kcl.ac.uk)
- [ ] [P3] [ux] NU-131: One-time "what changed" card after major diary layout changes, with revert for one release. (Parity; redesign backlash, weak evidence)
- [ ] [P1] [health] HW-101: Health Connect changelog-token sync with quota-aware backoff (periodic and daily limits, stricter in background); resume after a rate-limit error without re-reading everything. Unit tests with a mocked quota. Parity. (developer.android.com/health-and-fitness/health-connect/rate-limiting)
- [ ] [P1] [health] HW-102: Health writes retry from the failed record, never delete-and-rewrite; always set clientRecordId and clientRecordVersion so a re-exported workout updates in place. Test: partial-failure fixture writes each record once. (d.android.com best-practices)
- [ ] [P1] [health] HW-103: Per-source sync status panel ("last synced", error reason, manual sync now) for HealthKit, Health Connect and scales; works offline. Parity. (Renpho and Samsung to Strava reviews, indirect)
- [ ] [P1] [privacy] HW-104: One-tap full free export (CSV and JSON: workouts, body, nutrition, readiness, raw samples with source names), documented format, "no paywall on your own data" copy. Leapfrog: Oura gates its API, Garmin/Whoop lock-in backlash. (support.ouraring.com article 4409086524819; techradar Garmin Connect+ coverage)
- [ ] [P1] [health] HW-105: Safe-mode wellness profile: under-18s or users who choose "hide numbers" see no calorie targets, weight-loss goals or weight, only a neutral summary. Precaution, not proven harm (evidence thin for teens). Extends NU-128. (pubmed 28214452, 28843591)
- [ ] [P2] [health] HW-106: After a Health Connect token expires, re-read the recent window and de-duplicate by record ID; detect background-read and history (30 d+) feature availability with a foreground-only fallback and plain explanation. (d.android.com best-practices)
- [ ] [P2] [health] HW-107: "Merge rule" sheet from any health metric: which source won, user's per-metric source priority, same metric from two sources side by side. Extends B-011. Original. (support.google.com/android/answer/13770384)
- [ ] [P2] [health] HW-108: Sync doctor: diagnostics for permissions, battery optimisation, background refresh and Health Connect availability with one-tap fixes; also shows quota usage per type, exportable. Original. (sync complaints, Samsung Health/Health Connect threads)
- [ ] [P2] [health] HW-109: Manual FIT/GPX/CSV workout import as fallback when vendor sync fails, de-duplicated against synced workouts. Parity. (Strava pt-BR help on Garmin delays)
- [ ] [P2] [health] HW-110: Local-only mode for scale and body data with no account; signing in later migrates the data. Parity. (Renpho guest-mode reviewer, indirect)
- [ ] [P2] [health] HW-111: Free local stress and recovery estimates from HRV and resting HR with listed inputs, estimate label and "not enough data" state; extends W-111 and R-005..007. Leapfrog: Oura paywalls stress. (Oura support page)
- [ ] [P2] [health] HW-112: Confidence labels ("estimate") on sleep stages and HRV; default to trends and baselines over single nights; help screen on limits (staging agrees with lab ~60-80%, indirect). (PMC12367097; sleepdocs Substack)
- [ ] [P2] [health] HW-113: Gentle-tracking prompts: if logging looks restrictive (very low intake streaks, compulsive weigh-ins) suggest hiding numbers and show professional-help resources, no shaming language. Extends NU-128. (pubmed 28214452, 28843591)
- [ ] [P2] [watch] HW-114: Rest timer shared between phone and watch with wrist taps at start and end and end-rest-early from the watch; state within 1 s after reconnect. Extends W-001. (App Store listings of Working Sets and Last Set Pro, secondary)
- [ ] [P2] [api] HW-115: Keep health access behind a thin adapter (app code imports only the adapter); add maintenance-risk note to ADR-0004: react-native-health-connect (MIT, single maintainer) and @kingstinct/react-native-healthkit (MIT, small team) are indirect-sourced, verify on GitHub before wiring.
- [ ] [P3] [health] HW-116: Metric-comparability notes: mark a trend break when device or scale changes and warn that absolute HRV and body-fat values do not compare across devices. Original. (sleepdocs Substack)
- [ ] [P3] [health] HW-117: Orthosomnia guard: optional calm mode showing weekly sleep summaries instead of nightly scores. Original. (indirect clinical references)
- [ ] [P3] [i18n] HW-118: pt-BR and es troubleshooting guides for Samsung Health, Health Connect, Strava and Garmin sync, top 5 failures. (Samsung pt-BR community threads)
- [ ] [P3] [research] HW-119: Follow-up research (this pass was shallow): verify Hevy and Strong Apple Watch UX and complaints; first-party pricing and 2026 cycle, GLP-1 and body-composition features for Whoop, Garmin Connect+, Fitbit/Google Health, Strava, Samsung, Polar, Withings, Apple; Reclame Aqui and Play Store pt-BR reviews. Whoop pricing is conflicting in secondary sources, unverified.

### Store review and forum follow-ups (cycle 84; V = page read, S = snippet only; sources are mostly affiliate or competitor blogs, so directional)

Reinforces existing items (no new rows): TL-102/TL-114/S-104 (rest alert while backgrounded: Hevy reviews), L-002 and TL-127 (free full export: unstar), S-107 (report wrong food entry), TL-106 (health write backfill: Hevy help), F-008 (in-app account deletion; one user still got emails 6 months after deleting, unstar).

- [ ] [P1] [pricing] RV-001: Policy and test: no history window, routine cap, chart or body-measurement paywall anywhere; document on the "free forever" page. (Leapfrog; Hevy/Strong free-tier limits, V justuseapp, jefit blog)
- [ ] [P1] [watch] RV-002: Watch-to-phone sync is append-only and never deletes logged sets; simulated test with phone out of range mid-workout and a visible sync status. Extends F-009. (Leapfrog; Strong watch sync deleted sets, S userjot)
- [ ] [P1] [training] RV-003: Set-entry keyboard flow: Next moves reps to weight to next set; optional per-side barbell load mode that stores total weight. (Parity; Hevy reviews, V)
- [ ] [P1] [nutrition] RV-004: AI photo log shows calorie range, per-item confidence, editable portions, never saves without confirmation, manual fallback always visible. Extends N photo items. (Leapfrog; wrong foods and 2x errors, V MyNetDiary scorecard)
- [ ] [P1] [nutrition] RV-005: Barcode miss path: free scanning, offline cache, and a two-tap route to search or custom food; trust labels (verified, branded, user-submitted) on entries. (Parity; MFP and Lose It paywalled scanner, V unstar)
- [ ] [P1] [privacy] RV-006: Deletion receipt listing what was erased, no post-deletion email, plus a cancel-anytime page linking to store subscription settings. (Leapfrog; Whoop cancellation complaints S, unstar V)
- [ ] [P2] [training] RV-007: Offer to save mid-workout exercise swaps back to the routine, and prefill notes from the previous session. (Parity; Hevy reviews V)
- [ ] [P2] [training] RV-008: Auto-progression suggestions and deload planner with a "why this weight" panel and undo; builds on progression.ts. (Parity/Original; V)
- [ ] [P2] [data] RV-009: Import wizard with dry-run diff for Strong/Hevy CSV, flagging unit and one-day date shifts before writing. Extends T-011, L-133. (Original; V)
- [ ] [P2] [nutrition] RV-010: "Why this number" panel for adaptive targets with revert to previous target and safe-floor cap. (Original; MacroFactor complaints V)
- [ ] [P2] [training] RV-011: Unlimited editable custom exercises, timed or rep-based, free. (Parity; Jefit caps 7, Fitbod not editable, V)
- [ ] [P2] [watch] RV-012: Sync health panel: last sync per device, unsent set counts, one-tap recover. (Original)
- [ ] [P2] [design] RV-013: Zero ads and no upsell popups in logging flows, asserted by a lint/test on route trees. (Leapfrog; Lose It ads V)
- [ ] [P3] [health] RV-014: Pause/resume of a workout also pauses the HealthKit session so duration equals active time. (Parity; Hevy review V)
- [ ] [P3] [health] RV-015: Sync-gap report per data type (HealthKit/Health Connect) and which features degrade. (Original)
- [ ] [P3] [nutrition] RV-016: On-device label OCR as offline fallback for missing barcodes. (Original)
- [ ] [P3] [nutrition] RV-017: Region-aware food search ranking (local brands first for pt-BR/es). Extends L-129 data work. (Leapfrog; unstar V)
- [ ] [P3] [research] RV-018: Reddit, Play Store and Alpha Progression/Boostcamp/Liftosaur reviews remained unreachable; retry with Playwright. Extends L-143.
- [ ] [P1] [ai] PC-101: ADR for tiered AI providers: on-device Apple Foundation Models, then Apple Private Cloud Compute server model (free, 32k context, daily per-user limit, also on watchOS 27; apps under 2M downloads must apply), then Claude via apps/api (Android, web, fallback). Acceptance: provider chosen per feature, quota-aware, PCC application noted in NEEDS_HUMAN; updates X-013/P-104. (Leapfrog; developer.apple.com/videos/play/wwdc2026/241, verified)
- [ ] [P2] [ai] PC-102: Visible AI privacy label on every AI answer ("on this device", "Apple Private Cloud", "our server") and a "never leave device" mode that degrades gracefully. (Original idea; nobody shows where AI ran; pairs with P-101)
- [ ] [P2] [nutrition] PC-103: Offline nutrition-label and meal-photo draft via the iOS 27 on-device model (image input, Vision OCR/barcode tools): airplane mode yields a draft entry marked as an estimate with confidence, user confirms, eval set covers it. (Leapfrog; developer.apple.com/wwdc26/guides/ios, verified)
- [ ] [P3] [ai] PC-104: Run apps/api/evals cases against the Apple model (fm CLI / Python SDK) and Claude; CI report compares accuracy per provider. (Original; WWDC26 Evaluations framework, verified)
- [ ] [P2] [mobile] PC-105: App Intents entity schemas + Spotlight semantic index + View Annotations: workouts, PRs, meals, body metrics; Siri answers "my last bench PR" offline; AppIntentsTesting coverage. Extends X-012. (Parity; Gentler Streak 5.13 Siri, 9to5mac 2026-09-14 unverified; Apple iOS 27 guide verified)
- [ ] [P1] [compliance] PC-106: Age-range gate: iOS Declared Age Range (AgeRangeService, iOS 26.2+, PermissionKit parental consent, RESCIND_CONSENT notification) and Google Play Age Signals API (live in Brazil), self-declaration fallback; minors get no deficit targets, no weight-loss framing, teen-safe coach prompt; only a minor flag stored; mocked tests per range. (Compliance; developer.apple.com/support/age-assurance, android-developers.googleblog.com 2026-07 age signals, verified)
- [ ] [P2] [compliance] PC-107: Store compliance checklist: App Store Connect medical-device disclosure (March 2026), disclaimers consistent across readiness, body-fat estimate and AI coach; link AI data-sharing consent (P-101). Re-read current App Review Guidelines first (AI disclosure reports conflict). (developer.apple.com/news/?id=nyqbfz1y, details unverified)
- [ ] [P3] [health] PC-108: Read HealthKit menopausal state (iOS/watchOS 27) with explicit opt-in so readiness and calorie context are not misread; never inferred. (Parity; developer.apple.com/wwdc26/guides/watchos, verified)
- [ ] [P2] [nutrition] PC-109: Photo-to-diary in one tap with macros, a processing-level tag and confidence label; beats Apple Visual Intelligence nutrition rating (no calories, no Health sync). (Leapfrog; macrumors iOS 27 Health guide, unverified)
- [ ] [P3] [health] PC-110: Import gym-equipment cardio (GymKit on iPhone without a watch, iOS 27; HC fitness-machine devices): source badge, no duplicate with HealthKit. Check a third-party GymKit API exists first. (Parity; macrumors, unverified)
- [ ] [P2] [health] PC-111: Write the next scheduled routine to Health Connect as a planned exercise session (Training Plans, HC Jetpack 1.1.0): edits and deletes propagate, opt-in. (Leapfrog; developer.android.com/blog/posts/health-connect-jetpack-v1-1-0-is-now-available, verified)
- [ ] [P3] [health] PC-112: Map Health Connect 1.2 device types (consumer medical device, hearables, fitness machine, glasses) in the source/priority model (R-001) and per-source sync panel; fixtures de-duplicate and label correctly. (Parity; HC 1.2.0-alpha02, verified)
- [ ] [P2] [health] PC-113: "Fix permissions" in the sync doctor (HW-108) opens Health Connect straight to our app page on Android 18+ (ACTION_SHOW_HEALTH_PERMISSIONS + EXTRA_PACKAGE_NAME), fallback to connected-apps list; mind Android 18 soft memory limits for background services. (Parity; Android 18 Beta 1 blog 2026-12-04, verified)
- [ ] [P1] [training] PC-114: Android rest timer and active-workout Live Update (Notification.ProgressStyle: segment per exercise, point per set, countdown status chip, mirrored to Wear OS 7 where supported); correct after 10 min locked; respects notification permission. Parity with the iOS Live Activity (P-108); whether promotion accepts fitness is unverified. (developer.android.com/about/versions/16/features/progress-centric-notifications, verified)
- [ ] [P3] [watch] PC-115: Spike: Wear OS 7 system Workout Tracker, Tiles 1.6 / Wear Widgets for "next workout"; ADR choosing native Wear app vs system tracker vs Health Connect plan route (W-006). (android-developers.googleblog.com 2026-05 Wear OS 7, verified; API details pending)
- [ ] [P1] [mobile] PC-116: SDK 58 release-build smoke test (adds to X-009): R8 on by default (keep rules for the Health Connect bridge), expo-notifications alarm delivery for an exact rest timer, no duplicate foreground notification, expo-sqlite configureWeb. (expo.dev/changelog/sdk-58, verified)
- [ ] [P3] [build] PC-117: Before adopting SDK 59 / RN 0.89, test the macOS CI job with Swift Package Manager as default (CocoaPods opt-out) against @bacons/apple-targets. (reactnative.dev/blog/2026/10/19/react-native-0.88, plan verified)
- [ ] [P3] [design] PC-118: Web shared-element transitions (exercise card to detail, food row to detail) with same-document View Transitions (Baseline Oct 2025); instant fallback without support or with reduce motion. (Leapfrog; web.dev, verified)
- [ ] [P3] [health] PC-119: Cross-app plan handoff: coach plans the week, writes planned sessions to Health Connect / HealthKit, user records on any watch, finished session read back and reconciled set by set against the plan. Needs PC-111 and R-001. (Original idea)
- [ ] [P3] [training] PC-120: Music-tempo set pacing with iOS 27 Music Understanding / NowPlaying frameworks: suggest or match tracks to set or cardio intensity, offline. Feasibility unverified. (Original idea; Apple iOS 27 guide)

### Training loggers research follow-ups, third pass (cycle 90; V = page read, S = snippet only; Reddit still blocked, GitHub issues and App Store version histories read directly)

Reinforces existing items (no new rows): RV-001 (Strong free tier caps 3 routines, V), TL-102/XP-011 (Strong 6.5 rest Live Activity, V), SP-002 (Strong 6.6 stores workout time zone, V), TL-125 (Strong warns on sign-out with unsynced changes, V), W-001/TL-107/RV-002 (Hevy and Strong log on the watch without the phone, V), XP-013 (Hevy Wear OS heatmap, S), TL-105 (JEFIT copy last set, V), XP-010/TL-103 (Gravl explains each target weight, V), T-016 (Boostcamp Smart Workouts, V), T-017/TL-104 (Liftosaur circuits/EMOM, V), T-012/TL-113 (plates and warm-ups), DQ-004 (assisted exercises).

- [ ] [P1] [training] TL-131 (Parity/Leapfrog): Load model per exercise: total, per hand/side, or left and right logged separately (reps and RPE each); set per exercise, overridable per set; volume, e1RM and PRs read it; test proves a 2x20 kg dumbbell set never counts as 20 kg. Rationale: frequent request, Hevy still "investigating" (V hevyapp.com/community-updates/july-26/); Liftosaur unilateral toggle bugs (V github.com/astashov/liftosaur/issues).
- [ ] [P1] [training] TL-132 (Parity): Assisted and weighted bodyweight sets: effective load = body weight minus assistance or plus added weight, from the nearest weight log; negative values survive sync, import and export; each imported workout saved in its own transaction so one bad set only skips itself with a warning. Rationale: one assisted pull-up broke a Liftosaur importer for days (V github.com/CodeWithCJ/SparkyFitness/issues/3779).
- [ ] [P2] [training] TL-133 (Parity): Warm-up preferences: global default on/off overridable per routine and exercise; warm-ups excluded from volume and PRs by default with a toggle that recalculates history offline. Rationale: Liftosaur #643 (V); Hevy setting (S help.hevyapp.com).
- [ ] [P2] [training] TL-134 (Parity): Native set blocks for drop sets, myo-reps and rest-pause logged as one block with sub-sets; sub-sets count in volume, only the top set counts for e1RM. Extends T-003. Rationale: Liftosaur #684 (V).
- [ ] [P2] [training] TL-135 (Parity): Superset and circuit rest: no timer between paired exercises, one rest after the round. Rationale: JEFIT 17.3.5 (V App Store).
- [ ] [P2] [training] TL-136 (Parity): Weight steps per equipment per gym profile (stack increments, smallest dumbbell jump, microplates); progression rounds to a loadable weight; a missed set holds or repeats the weight. Builds on progression.ts and TL-117/TL-120. Rationale: Gravl 1.52 (V App Store).
- [ ] [P2] [training] TL-137 (Leapfrog): Friend comparisons on relative progress only (percent e1RM gain, consistency), never absolute weights or body weight; opt-in, private link, no public feed. Rationale: Boostcamp 268, Liftosaur 126, Gravl 1.54 all added social in Jul-Nov 2026 (V); fits SP-001 private by default.
- [ ] [P2] [training] TL-138 (Original): "New chapter" PR baseline after injury, pregnancy or a long break: history kept, old marks labelled lifetime, conservative comeback targets shown as estimates, no shaming copy. Rationale: Boostcamp 262 reset is manual with no return logic (V).
- [ ] [P2] [api] TL-129 (Parity): Official remote MCP connector (OAuth sign-in approval, revoke, read history, write tools: create/update routine, add custom exercise), free for everyone, on SP-003 scopes. Rationale: Hevy ships this free (V hevyapp.com/?p=18000); JEFIT added Claude (17.4.0) and ChatGPT (17.4.2) connectors (V).
- [ ] [P2] [api] TL-130 (Leapfrog): Public OpenAPI spec for the personal API with documented rate limits, page size >= 100 and several webhooks per token. Rationale: Hevy API lists 10 per page, 1 webhook per key, no documented limits (S github chrisdoc/hevy-mcp README).
- [ ] [P2] [watch] TL-139 (Leapfrog): Watch rest timer keeps counting and alerts while the screen is dimmed or Always On; real-device test checklist. Rationale: Fitbod timer pauses when the screen dims (S help.fitbod.me 360006499194).
- [ ] [P3] [training] TL-140 (Original): Shared plate pool for supersets and circuits: plate calculator splits the real inventory across bars loaded at once, warns when it cannot be built. Extends T-012. Rationale: Liftosaur #666 (V).
- [ ] [P3] [data] TL-141 (Original): Import health report after every import: every coerced, skipped or reinterpreted row (units, zone, negative loads, unknown exercises) in plain language per locale, one-tap fixes, undo the whole import. Extends RV-009. Rationale: silent importer failure (SparkyFitness #3779, V), switcher lock-in (S forum.intervals.icu).
- [ ] [P3] [training] TL-142 (Original): On-device "Year in training" recap built offline: consistency, biggest e1RM gains, muscle-map coverage, top exercises; body weight and calories off by default; shareable accessible card in every locale. Rationale: JEFIT 17.4.3 server-side teaser (V).
- [ ] [P3] [training] TL-143 (Original): Opt-in focus set screen: current set only, large rest countdown, next action, screen kept awake; offers an iOS Focus Filter instead of blocking apps. Rationale: Gravl 1.53 Workout Focus blocks apps (V).
- [ ] [P3] [watch] TL-144 (Parity): Yearly PR card and complications on the watch. Rationale: Hevy 3.4.0 watch redesign (V App Store).
- [ ] [P3] [web] TL-145 (Original): "What others charge" line on the free-forever page with verified, dated figures only (e.g. Fitbod up to $95.99/yr, Strong free tier 3 routines), no logos. Rationale: listings read cycle 90 (V); re-verify before publishing.

## Done

- [x] [P1] [training] XP-014 part 1: undo toasts after removing an exercise (shared insertExercise, back in its slot with all sets), finishing and discarding a workout (store returns the prior session; Undo resumes it exactly and never overwrites a newer one); stale Train empty-state copy replaced. Done cycle 92, 1099b24 + 7f6e853.
- [x] [P1] [perf] PERF-001: Exercise seed (1.07 MB JSON, 952 KB web train chunk) is zod-parsed synchronously on first use. Generate a slim index (id, name, tokens, ~70 KB) at build time, lazy `import()` it, load full records (instructions) only on the detail screen, warm on Train mount. (audit cycle 81) Done cycle 82: slim `exercises.index.json` (136 KB, `scripts/build-exercise-index.mjs`, staleness test) replaces the full seed on the Train tab, warmed on mount. Full records for the detail screen still to wire.
(Move finished items here with the commit hash.)

- [x] [P1] [design] XP-003 part 2a: undo toast after removing a set (shared insertSet restores it in place, store removeSet/restoreSet, action toasts in the design system: 8 s, separate Undo and dismiss buttons, 44 pt targets). Done cycle 91, c460b59 + a2cd499. Share-card angle from the same scan reinforces T-008 (Hevy transparent overlay cards, V hevyapp.com/features/shareable/).
- [x] [P1] [design] XP-003 part 1 (item stays open for part 2): card-based live workout, actions sheet and custom actions, swipe-to-remove set, set completion pop + haptic + announcement, shared moveExercise. Done cycle 89, fe9f8a1 + 75e812b.

- [x] [P2] [security] SEC-002: Pin GitHub Actions to commit SHAs, verify gitleaks checksum, add `pnpm audit --prod --audit-level=high` to CI. (audit cycle 27) Done cycle 88, ceb72a3: all actions SHA-pinned at the latest patch of their current major (checkout/setup-node/action-setup v4.4.0, setup-uv v6.8.0, setup-cli v1.7.3; existing Dependabot keeps them current), gitleaks tarball checked with sha256sum, pnpm audit step in CI, `uv sync --locked`. minimatch override was done cycle 45.
- [x] [P1] [security] AUDIT-88: Security audit quick fixes. Done cycle 88: consent age gate fails closed on NaN/invalid ages and unknown newer policy versions are `needs_renewal` (bcc60e6); sync boundary schema bounds table names, ids and row size (bcc60e6) with ADR-0003 ownership amendment; API docs off unless API_DOCS_ENABLED, Supabase URL must be https (http only for localhost), 503 when auth unconfigured, JWKS lifespan + cooldown, uv image pinned, .dockerignore excludes .env, .env.example complete (57352f1); CSV import size/row/name/number limits, hex and exponent numbers rejected (3fa6d55).

- [x] [P1] [code-health] CH-010: Enable `eslint-plugin-react-hooks` (rules-of-hooks, exhaustive-deps) in the mobile ESLint config; cycle 83 shipped hooks after early returns in the Train tab and lint did not catch it (fixed cycle 85). (cycle 85) Done cycle 86, 1f5c6cd: eslint-plugin-react-hooks 7.1 in apps/mobile with rules-of-hooks and exhaustive-deps as errors; codebase already clean; probe file confirmed the rule fires.

- [x] [P1] [infra] F-001: Monorepo with pnpm workspaces + Turborepo, apps/ and packages/ layout, `.editorconfig`, root scripts, Node/pnpm pinned. Acceptance: `pnpm install` and `pnpm turbo run typecheck lint test` work on Windows. (ADR-0002) Done cycle 2 (TS ~6.0.3 because typescript-eslint supports <6.1; Vitest 5, ESLint 10, Turbo 2.11).

- [x] [P1] [infra] F-002: CI (Linux js/secrets/api/supabase jobs, api+supabase auto-enable when dirs exist; macOS iOS job path-filtered, enabled once apps/mobile exists). Done cycle 3. Not yet verified green: no `gh` here, check next cycle via owner/GitHub UI.
- [x] [P1] [infra] F-003: Secret hygiene: root `.env.example`, dependency-free `scripts/secret-scan.mjs` pre-commit hook (`.githooks`, wired via `prepare`), gitleaks in CI, tests. Seeded fake key verified blocked. Done cycle 3. Per-app `.env.example` come with each app.

### Accessibility audit follow-ups (cycle 9)

- [x] [P1] [a11y] A-001 (done cycle 10): Visible focus ring (2px, 3:1) for Button, ListRow, TextField on web/keyboard; add `focusRing` token. (WCAG 2.4.7/2.4.11)
- [x] [P1] [a11y] A-002 (done cycle 11, Ionicons outline/filled): Tab bar icons plus non-colour active indicator; verify labels update on locale change. (WCAG 1.4.1)
- [ ] [P2] [a11y] A-003: Profile language list: radiogroup + "Language" heading, per-row `lang`, announce on change.
- [ ] [P2] [a11y] A-004: Add `required` prop to TextField, web label association; replace the text check glyph in ListRow with an icon.
- [ ] [P2] [a11y] A-005: Skeleton loading container: busy state and "Loading" label; `useReducedMotion` helper before any shimmer; Stack header title colour in gallery.
- [ ] [P3] [a11y] A-006: Increased-contrast support, in-app theme override, press-and-hold repeat on NumericStepper, tab label font scaling check at largest size.
- [x] [P2] [a11y] A-007 (done cycle 13): Playwright visual check of both themes at 390x844 on /gallery: dark and light render correctly, error text has icon cue.
- [x] [P3] [design] A-008 (done cycle 14, value above two equal-width buttons): NumericStepper wraps unevenly at 390px (Diminuir / value / Aumentar stack in a staggered way); give it a stable layout (value centred between the buttons, wrap only at large font scale). Also check at 1440x900 and the tab screens.
