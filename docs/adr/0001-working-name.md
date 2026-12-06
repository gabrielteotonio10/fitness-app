# 0001. Working name: Kinelo

- Status: accepted (working name, owner may rename)
- Date: 2026-12-06

## Context
The app needs an original name. It lives in one config constant (`packages/shared/src/brand.ts`, `APP_NAME`) so a rename is a one-line change plus store metadata.

## Decision
Use **Kinelo** (from "kinetic") as the working name. A web search on 2026-12-06 found no app or trademark filing named Kinelo; near matches (KEELO LIFT, ONEKEELO, KINETEX) are different marks. This is not a legal clearance.

## Consequences
- Never hard-code the name in strings: use the `APP_NAME` constant and i18n interpolation.
- Owner must run a formal trademark search (USPTO, EUIPO, INPI Brazil) before store submission (see NEEDS_HUMAN.md).
