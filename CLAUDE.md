# CLAUDE.md

Project memory for Claude Code. Loaded automatically in every session. Keep it accurate: when a
decision here changes, update this file in the same commit (and write an ADR).

## What we are building

A free, public, professional-grade fitness app that combines three things competitors usually
sell separately:

1. **Training**: exercise library with an interactive muscle map, routines and programs, fast
   live workout logging, progression, records and analytics.
2. **Health and body**: height, weight, body measurements, bioimpedance / body composition,
   progress photos, health-platform data (steps, sleep, heart rate), trends and readiness.
3. **Nutrition**: food diary with complete calories, macros and micronutrients, barcode scanner,
   AI photo recognition, recipes, diet plans, water and targets that adapt to real progress.

Plus an **AI coach** and **weekly AI insights**, an **Apple Watch** app, widgets and a
multilingual marketing website. Full product spec and roadmap: `docs/product/PRODUCT_SPEC.md`.

Positioning: premium quality, free, offline-first, privacy-first, accessible, multilingual,
honest about uncertainty (estimates are shown as estimates).

Working name: decided in ADR-0001 during the first cycle and stored in a single config constant.

## How work happens here

- Development is fully autonomous, driven by `.autodev/PROMPT.md`, one cycle per fresh session.
- Memory between sessions lives in files, never in the chat:
  - `.autodev/OWNER_NOTES.md`: instructions from the owner, read first in every cycle
  - `.autodev/STATE.md`: cycle number, phase, current task, rotations, known issues
  - `docs/product/BACKLOG.md`: prioritised work items (P0 to P3) and the Done log
  - `.autodev/JOURNAL.md`: short log of each cycle
  - `.autodev/NEEDS_HUMAN.md`: things only the owner can provide (accounts, keys)
  - `docs/product/COMPETITORS.md`: feature matrix and market research
  - `docs/adr/`: architecture decision records (`NNNN-title.md`)
  - `docs/THIRD_PARTY.md`: every external dataset, asset and API, with its licence
- Never ask the user questions. Decide, document, continue.
- Use subagents from `.claude/agents/` for research, audits and anything that reads a lot, so the
  main session stays small and never needs compaction.

## Language rules

- English for all code, comments, identifiers, commits, docs, logs and the website.
- No user-facing string is hard-coded. Everything goes through i18n keys.
- Locales: `en` (default and source), `pt-BR`, `es` from the start; then `fr`, `de`, `it`; keep
  the layout ready for right-to-left languages. Translation files live in `packages/i18n`.
- Food and exercise names are data, translated per locale in the database.
- Units: metric and imperial (kg/lb, cm/ft-in, kcal/kJ, ml/fl oz), chosen per user, defaulting by
  region. Format numbers, dates and units with `Intl`.

## Stack (verify current versions against official docs before using an API)

Monorepo with **pnpm workspaces + Turborepo** (or the layout Expo currently recommends for
monorepos; record it in an ADR).

| Path | What | Tech |
|---|---|---|
| `apps/mobile` | iOS, Android and web app | Expo (latest stable SDK), Expo Router, TypeScript strict, New Architecture, Reanimated, Gesture Handler, FlashList, Skia-based charts, expo-camera (barcodes), expo-notifications, react-hook-form + zod, i18next |
| `apps/mobile/targets/watch` | Apple Watch app | SwiftUI + HealthKit workout sessions, via `@bacons/apple-targets`; WatchConnectivity bridge to the phone |
| `apps/mobile/targets/widgets` | iOS widgets, Live Activities (rest timer) | WidgetKit/ActivityKit via `@bacons/apple-targets` |
| `apps/web` | Marketing site, legal pages, docs, optional web dashboard | Next.js (App Router), next-intl, SEO in every locale |
| `apps/api` | Server-side logic in Python | FastAPI, Python 3.12+, uv, Pydantic v2, ruff, pyright, pytest; verifies Supabase JWTs |
| `supabase/` | Database, auth, storage | Supabase (Postgres, RLS on every table, Auth, Storage, Realtime), migrations, seed, pgTAP tests, Edge Functions only for small webhooks |
| `packages/shared` | Domain logic and types | Pure TypeScript: calculations, zod schemas, generated DB types |
| `packages/i18n` | Translations | JSON resources shared by mobile and web |
| `packages/design-tokens` | Design system tokens | Colours, type scale, spacing, radii, motion; consumed by mobile and web |

Key product-level technical decisions:

- **Offline-first is mandatory** (gyms have bad signal). Local database on the device with
  background sync to Supabase. Evaluate PowerSync, Legend-State, WatermelonDB and a custom
  outbox; decide in an ADR. Workouts must never be lost.
- **Health platforms**: HealthKit on iOS and Health Connect on Android (read: steps, sleep,
  heart rate, HRV, weight, body fat, lean mass from smart scales; write: workouts, weight,
  nutrition where allowed). Use well-maintained libraries; record the choice in an ADR.
- **AI** runs only on the server (`apps/api`): the Anthropic API key never ships in the app.
  Model names come from configuration. Per-user quotas, caching, structured outputs, a kill
  switch via feature flags, and an evaluation set (`apps/api/evals/`) for coach answers and food
  recognition accuracy.
- **Feature flags / remote config** table in Supabase, read by the apps.
- **Observability**: Sentry (errors) and privacy-friendly analytics, both optional via env vars.

## Windows development machine

- The shell may be PowerShell or Git Bash. Write cross-platform scripts (Node or Python), not
  bash-only scripts. Use `.gitattributes` with `* text=auto eol=lf`.
- Local Supabase needs Docker Desktop (`supabase start`). If Docker is not running, note it in
  `NEEDS_HUMAN.md` and work on code that does not need the database.
- iOS and watchOS cannot be built locally. Keep a GitHub Actions job on `macos-latest`
  (path-filtered to mobile native changes) that runs `expo prebuild` and `xcodebuild` for the
  simulator with `CODE_SIGNING_ALLOWED=NO`, so Swift and native config are compiled on every
  relevant push. Check it with `gh run list` / `gh run view --log-failed`.
- Real device builds go through EAS Build once the owner provides the Expo and Apple accounts.
- Android can be tested locally if an emulator is installed; the web build can always be tested
  with the Playwright MCP.

## Quality gates (before every commit)

- `pnpm turbo run typecheck lint test --filter=...[HEAD]` (or the equivalent for touched
  packages); zero TypeScript errors, zero lint errors.
- Migrations changed: `supabase db lint` and pgTAP tests (`supabase test db`).
- API changed: `uv run ruff check`, `uv run pyright`, `uv run pytest`.
- UI changed: visual check of the web build with the Playwright MCP, both themes.
- CI on GitHub Actions runs the full suite; keep it green.

## Definition of done for a feature

Works online and offline; has loading, empty, error and success states; every string is
translated; accessible (labels, roles, focus, dynamic type, contrast, reduce motion); covered by
unit tests for its logic and RLS tests for its data; documented in the CHANGELOG; matches the
design system on phone, tablet and web; no new warnings.

## Code conventions

- TypeScript strict, no `any`, no non-null assertions without a comment explaining why.
- Feature-based folders (`features/workouts`, `features/nutrition`, ...), shared UI primitives
  in a `ui` folder; screens stay thin.
- Domain calculations (1RM, volume, TDEE, BMR, macros, trends) are pure functions in
  `packages/shared` with exhaustive unit tests and cited formulas.
- Database: snake_case, `id uuid`, `created_at`/`updated_at`, soft delete where sync needs it,
  RLS on every table, indexes for every foreign key and common filter.
- Commits are authored by the repository owner only: never add `Co-Authored-By: Claude` or
  "Generated with Claude Code" lines to commits or PRs (enforced by `.githooks/commit-msg`).
- Conventional Commits: `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `chore`, `ci`,
  `build`, with a scope (`training`, `nutrition`, `health`, `ai`, `watch`, `web`, `api`, `db`,
  `i18n`, `a11y`, `design`).
- Commit and push directly to `main`, only after the quality gates pass. Never force-push.

## Experience bar (owner requirement)

The app must feel better than every competitor in its niche (Hevy, Strong, Fitbod, MacroFactor,
MyFitnessPal, Cronometer, Apple Fitness, Whoop, Oura). That means card-based dashboards with
animated rings and numbers, interactive charts, spring and shared-element transitions, haptics,
swipe actions, long-press menus, drag to reorder, celebratory moments (PRs, streaks, goals),
illustrated empty states and consistent premium styling in both themes. Plain text lists are a
defect. Competitor research runs every cycle (PROMPT.md 5.0); copy ideas, never assets.

## Design language (summary; details in the spec)

Dark premium by default (light theme also fully supported): near-black layered surfaces, one
vivid signature accent plus semantic colours, large tabular numerals for weights and macros,
generous spacing on an 8-pt grid, smooth spring animations that respect reduce motion, haptics
on key actions, charts that are colour-blind safe. Inspired by the best apps in the category,
never a copy of any of them.

## Responsible health product

- Not medical advice: clear disclaimers; the AI coach refers users to professionals for pain,
  injury, medical conditions, pregnancy and eating concerns.
- Calorie targets never go below safe floors and warn on aggressive deficits; no shaming language;
  users can hide calories or body weight.
- Minimum age per store and local law; no weight-loss targets for users under 18.
- Estimates (body fat from bioimpedance, BMI, calories from photos) are shown with their
  uncertainty and limitations.
- Health data is sensitive personal data (LGPD art. 11, GDPR art. 9): explicit consent, purpose
  limitation, export and full account deletion in the app, encryption in transit and at rest,
  and HealthKit data is never used for advertising.
