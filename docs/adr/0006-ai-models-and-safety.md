# 0006. AI provider, models and safety envelope

- Status: accepted
- Date: 2026-12-06

## Context
Anthropic model IDs verified at https://platform.claude.com/docs/en/about-claude/models/overview on 2026-12-06: `claude-fable-5-2`, `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5` (dateless IDs, 1M context). Sonnet 5.5 rejects `thinking: {type: "disabled"}`.

## Decision
- AI runs only in `apps/api`; the key never ships in the app. Model IDs come from env config with routing: Haiku for classification and simple parsing, Sonnet for coach chat and food photo analysis, Opus for weekly insights and program generation; Fable only behind a flag for hard cases.
- Structured outputs validated by Pydantic; tool calls read user data with RLS-scoped access; coach changes are proposals the user accepts.
- Per-user daily quotas, response caching, a kill-switch feature flag, explicit consent before health data leaves the device, eval suite in `apps/api/evals/`.
- Photo logging always shows an editable result with a confidence range and a hidden-fat prompt (published studies show photo apps underestimate calories by about a third); photos are not retained by default.

## Consequences
Costs are bounded by quotas. Evals gate prompt and model changes in CI.
