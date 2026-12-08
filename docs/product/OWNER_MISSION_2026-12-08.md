# Owner mission, 2026-12-08: premium health, training, nutrition and AI platform

Condensed, faithful English checklist of the owner's mission (original in Portuguese, pasted into
the cycle 98 session). It is standing direction for every cycle until each line is done. Backlog
items `MX-001..MX-016` track it; existing items are referenced where they already cover a line.

## Non-negotiable rules (owner)

1. Never delete the existing project; work on it, preserve what works.
2. No fake functionality: no buttons without a function, no false numbers, no charts with invented
   data, no simulated API integrations, no invented calories or nutrition values, no invented
   exercise images or videos.
3. No exposed API keys; keys live on the server (`apps/api`) and in env vars.
4. If an integration needs a key: build the whole structure, document the env var, list it in
   `NEEDS_HUMAN.md`, and say clearly what is missing. Never invent credentials.
5. If something cannot be done reliably, document the limitation; never pretend it works.
6. Never claim something works without testing it (unit tests plus a real browser check).
7. Build, do not stop at reports. Implement in phases and validate each before moving on.

## Phases and what each must deliver

1. **Audit**: map features, bugs, architecture (done cycle 98, see JOURNAL).
2. **Foundation**: database, auth (sign up, login, logout, password recovery, route protection,
   per-user data isolation), persistence of everything that matters (no frontend-only data).
3. **Interface**: full redesign of every screen with a consistent design system, responsive phone
   to desktop, animations (modals, page transitions, set completion, charts, skeletons, goals),
   illustrated empty states, success and error feedback. Not a generic template look.
4. **Training**: unlimited routines (create, edit, delete, duplicate, reorder, weekdays, goal,
   notes, estimated duration, multi-week programs); exercise library with licensed media,
   instructions, muscles, equipment, level, common mistakes, tips; custom exercises; live logging
   (weight, reps, rest, RPE, notes, warm-up, drop sets, supersets, to failure; auto rest timer;
   last-time values and comparison); full history with detail; progressive overload suggestions
   that are gradual and evidence-based (previous, best, % change, max reps, e1RM, volume);
   ready-made programs (beginner, hypertrophy, strength, conditioning, fat loss, home, dumbbells,
   gym) that can be customised after adding.
5. **Nutrition**: food search over an internal database plus external sources (Open Food Facts,
   USDA FoodData Central, TBCA/TACO when licensed), merged by a provider layer with fallback;
   raw, cooked, prepared and packaged kept separate; source and retrieval date always shown;
   values never invented (show "unavailable" or "estimate"); quantity recalculates everything;
   barcode scanner with correction and new-product flow; diary with six meals (breakfast,
   morning snack, lunch, afternoon snack, dinner, supper), edit, delete, copy previous days,
   favourite meals; targets for kcal, protein, carbs, fat, fibre, water with progress; recipes
   with per-serving nutrition; AI nutrition suggestions (no diagnosis).
6. **Body statistics**: weight, height, BMI, body fat, muscle mass, waist, abdomen, arm, chest,
   leg, hip, each dated with history; interactive charts (weight, BMI, body fat, measurements,
   muscle mass, calories, protein, training frequency, volume, loads, exercise performance) with
   ranges 7 d / 30 d / 3 m / 6 m / 1 y / all, tooltips, legends; private progress photos (front,
   side, back) with side-by-side comparison; weekly and monthly reports with PDF export.
7. **AI**: chat assistant that reads the user's real data before answering; AI workout generator
   (age, height, weight, goal, experience, frequency, time, equipment, preferences, restrictions,
   history) producing an editable plan with rationale; adaptive suggestions that never change an
   approved routine without consent; data-grounded progress reports; secure backend, key
   protection, conversation history, per-user context, cost control, quotas, error handling,
   structured outputs; no invented history, no medical diagnosis.
8. **Extras**: water (goal, history, reminders, chart), sleep and recovery log, fitness calendar,
   cardio logging (run, walk, bike, treadmill, stairs, elliptical with duration, distance, pace),
   calculators (BMI, BMR, TDEE, 1RM, volume, macros, unit converter) labelled as estimates,
   configurable non-spammy notifications, Health Connect / HealthKit / wearables, share images,
   goals (weight, frequency, loads, water, protein, calories, steps, consistency) and healthy
   gamification (achievements, medals, streaks, challenges, levels, points, weekly goals).
9. **Tests and finish**: the 22 owner test flows (sign up, login/logout, password recovery,
   routine creation, add/edit exercises, set logging, rest timer, finish workout, history, food
   search, nutrition API lookup, meal logging, calorie maths, weight logging, stats update, chart
   rendering, AI chat, AI workout generation, persistence after reload, data isolation between
   users, responsiveness), console and network clean, security review (auth, RLS, XSS, uploads,
   LGPD export and deletion), PWA installability, offline workout logging with safe sync.

## Final report the owner expects (when the mission is substantially done)

Features implemented, features improved, integrations and APIs used, visual and architecture
improvements, tests run, problems fixed, and what still depends on credentials or services.
