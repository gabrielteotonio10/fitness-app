# 0005. Open data sources and licence policy

- Status: accepted
- Date: 2026-12-06

## Context
Exercises: free-exercise-db is The Unlicense (public domain; image provenance unverified); wger data is Creative Commons per entry (code AGPL); exercemus/exercises aggregates with per-record licence fields; ExerciseDB and "Gym visual" GIFs have no redistributable licence. Food: USDA FoodData Central (US government data, bulk CSV, API 1,000 req/h/key); Open Food Facts is ODbL (share-alike on derived databases, 15 req/min product reads, custom User-Agent); TACO 4th ed. (NEPA/UNICAMP) allows reproduction with citation but has no formal open licence.

## Decision
- Seed exercises from free-exercise-db, **text only at first**; generate our own illustrations and muscle highlights. wger entries only with per-record author/licence stored and CC-BY-SA attribution surfaced; CI fails if a record lacks a licence.
- Never ship ExerciseDB or Gym visual media.
- Foods: bundle USDA (bulk) and TACO (after written confirmation from NEPA, tracked in NEEDS_HUMAN) as the core database; keep Open Food Facts as a **separate attributed layer** (no merge into our own tables) accessed through our API proxy with our own rate budget and an on-device cache of scanned items.
- Every dataset is listed in `docs/THIRD_PARTY.md` with licence, source URL, retrieval date.

## Consequences
Share-alike obligations stay confined to the OFF layer. Image assets are produced by us, which costs effort but removes IP risk.
