# Backlog

Format: `- [ ] [P0-P3] [area] ID: title. Acceptance: ... (source / rationale)`
P0 = broken or blocking, P1 = current phase essentials, P2 = important next, P3 = nice to have.
The bootstrap cycle expands this seed into the full backlog (80+ items). Research cycles keep
adding Parity, Leapfrog and Original-idea items. Never let open items drop below 20.

## Open

### Phase 0: Foundation

- [ ] [P1] [infra] F-001: Monorepo with pnpm workspaces + Turborepo, apps/ and packages/ layout,
  `.gitattributes`, `.editorconfig`, root scripts. Acceptance: `pnpm install` and
  `pnpm turbo run typecheck lint test` work on Windows.
- [ ] [P1] [infra] F-002: GitHub Actions CI on Linux (typecheck, lint, unit tests, API tests,
  Supabase tests) plus a path-filtered macOS job that runs `expo prebuild` and an unsigned
  `xcodebuild` for the simulator, including the watch target once it exists.
- [ ] [P1] [infra] F-003: Secret hygiene: `.env.example` files, gitleaks (pre-commit and CI),
  `.gitignore` reviewed.
- [ ] [P1] [mobile] F-004: Expo app (latest stable SDK) with Expo Router, TypeScript strict,
  bottom tabs (Today, Train, Nutrition, Body, Profile), web target working.
- [ ] [P1] [design] F-005: Design tokens package + dark/light themes + base components
  (button, input, numeric stepper, card, list row, sheet, toast, skeleton) + gallery screen.
- [ ] [P1] [i18n] F-006: i18n package with en, pt-BR, es; locale detection, language switcher,
  `Intl` formatting helpers, units system (metric/imperial), CI check for missing keys.
- [ ] [P1] [db] F-007: Supabase local setup, schema v1 (profiles, settings, consents,
  feature_flags), RLS + pgTAP tests, generated types into packages/shared.
- [ ] [P1] [auth] F-008: Auth flows (email OTP / magic link, Apple, Google) with secure session
  storage and in-app account deletion.
- [ ] [P1] [arch] F-009: ADR and skeleton for the offline-first data layer and sync.
- [ ] [P1] [api] F-010: FastAPI service skeleton (uv, ruff, pyright, pytest), Supabase JWT
  verification, health endpoint, Dockerfile, CI job.
- [ ] [P2] [web] F-011: Next.js website skeleton with next-intl (en, pt-BR, es), landing page
  placeholder, privacy and terms pages.
- [ ] [P2] [obs] F-012: Optional Sentry + privacy-friendly analytics wiring via env vars.

### Phase 1: Training core (to be expanded in the bootstrap cycle)

- [ ] [P1] [training] T-001: Exercise data import pipeline from openly licensed sources,
  with muscles, equipment, instructions and translations; licences recorded.
- [ ] [P1] [training] T-002: Interactive front/back muscle map component (accessible: every
  muscle is a labelled button).
- [ ] [P1] [training] T-003: Routine builder (supersets, set types, targets, rest timers).
- [ ] [P1] [training] T-004: Live workout logging, offline, with previous performance inline,
  rest timer and PR detection.

## Done

(Move finished items here with the commit hash.)
