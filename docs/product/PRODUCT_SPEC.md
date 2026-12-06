# Product Spec and Roadmap

Living document. The autonomous team updates it as research and user value dictate (record big
changes in an ADR). Features below are the starting catalogue, not a ceiling: competitor
research cycles keep adding parity, leapfrog and original items to the backlog.

## 1. Vision

The one app a gym-goer needs: plan and log training in seconds, understand which muscles are
being worked and recovering, track body composition honestly, and eat to match the goal, with
an AI coach that knows the user's real data. Free, multilingual, offline-first, private and
beautiful.

## 2. Users

- **Beginner**: needs guidance, ready-made programs, clear exercise instructions, encouragement.
- **Intermediate lifter**: wants fast logging, progression, records, muscle volume balance.
- **Advanced / data-driven**: wants RPE/RIR, periodisation, e1RM trends, adaptive nutrition,
  export of all data.
- **Health-focused**: weight and body composition trends, steps, sleep, simple nutrition.
- Every user: may have a disability, a slow phone, poor signal at the gym, a language other than
  English, and privacy concerns.

## 3. Information architecture (starting point)

Bottom tabs: **Today** | **Train** | **Nutrition** | **Body** | **Profile**.
The AI coach is reachable from every tab (contextual entry points) and has its own screen.

- **Today**: daily summary (planned workout, calories and macros left, water, steps, sleep,
  readiness), quick actions (start workout, log meal, scan barcode, log weight), streaks.
- **Train**: routines and programs, exercise library with muscle map, workout history, stats.
- **Nutrition**: diary by meal, search / scan / photo / quick add, recipes, plans, targets.
- **Body**: weight trend, measurements, body composition, progress photos, health data.
- **Profile**: goals, units, language, theme, integrations, privacy, data export, account.

## 4. Feature catalogue

### 4.1 Training

- Exercise library (target 800+ exercises at maturity): primary and secondary muscles,
  equipment, mechanics, difficulty, step-by-step instructions, tips and common mistakes,
  illustrations or animations with a licence that allows it, alternatives / substitutions,
  search with filters, favourites, custom exercises.
- **Interactive muscle map** (front and back body): tap a muscle to see exercises; weekly heat
  map of sets/volume per muscle; recovery estimate per muscle group; balance warnings
  (push/pull, quads/hamstrings).
- Routines: folders, drag and drop ordering, supersets/circuits, warm-up / working / drop /
  failure sets, targets by reps, weight, RPE, RIR, tempo, time and distance; rest timer per
  exercise; notes.
- Programs: multi-week templates (full body, upper/lower, push/pull/legs, 5/3/1-style,
  linear progression for beginners), deload weeks, AI-generated programs.
- **Live workout**: previous performance shown inline, one-tap set completion, plate
  calculator, warm-up calculator, rest timer with notification and Live Activity / lock-screen
  timer, automatic PR detection with a celebration, e1RM, auto-progression suggestions,
  works fully offline, survives app kill, resume anywhere (phone or watch).
- Cardio and conditioning: steady state, intervals/HIIT timer, distance and pace.
- History and calendar; workout summary card that can be shared as an image.
- Analytics: volume and sets per muscle, strength curves, e1RM trends, PR board, consistency,
  duration, tonnage, best sets.
- Import from other apps (CSV from Strong, Hevy and similar), export everything (CSV/JSON).

### 4.2 Health and body

- Profile: birth date, sex for calculations, height, activity level, goal.
- Weight log with a smoothed trend line (exponential moving average) and weekly rate.
- Body measurements: neck, chest, waist, hips, arms, thighs, calves (custom too), with charts.
- **Bioimpedance / body composition**: body fat %, fat mass, lean / fat-free mass, skeletal
  muscle mass, total body water, visceral fat level, bone mass, BMR, metabolic age, phase angle
  and segmental analysis when available. Manual entry, import from HealthKit / Health Connect
  (smart scales sync there), and AI reading of a body-composition report photo (user confirms
  every value).
- Calculations with cited formulas and caveats: BMI (with its limits), BMR (Mifflin-St Jeor,
  Katch-McArdle when lean mass is known), TDEE, FFMI, waist-to-height ratio.
- Progress photos: private, encrypted storage, pose guide, side-by-side and slider comparison.
- Health platform data: steps, active energy, sleep, resting heart rate, HRV; a transparent
  readiness indicator with its inputs shown.
- Water tracking, reminders, optional sleep and habit check-ins.

### 4.3 Nutrition

- Food database: Brazilian TACO table, USDA FoodData Central, Open Food Facts (barcodes) and
  user-created foods; full macro and micronutrient profile; multiple serving sizes; translated
  names. Verify every licence and record it in `docs/THIRD_PARTY.md`.
- Diary by configurable meals; search with recents, favourites and frequent foods first;
  quick add calories/macros; copy a previous meal or day; meal templates.
- **Barcode scanner** with Open Food Facts lookup and a "contribute missing product" flow.
- **AI photo logging**: detects foods, estimates portions with confidence, maps them to database
  items; the user always reviews before saving. Nutrition label photo reading.
- Recipes with automatic per-serving nutrition; import from a URL later.
- Targets: calories and macros from the goal and TDEE, **adaptive targets** that recalculate
  from the weight trend and actual intake (MacroFactor-style), per-day overrides (training vs
  rest days), micronutrient targets by age and sex.
- Diet plans: build a plan with target macros per meal, generate a grocery list.
- Reports: daily and weekly macro rings, micronutrient report, nutrient density, fibre, sodium.
- Optional fasting timer (with health safeguards).

### 4.4 AI features (server-side only)

- **AI coach chat**: answers using the user's real data through tool/function calls (workouts,
  records, nutrition, body trends) instead of dumping everything into the prompt; can create or
  adjust routines and targets, always as a proposal the user accepts. Safety rules: no medical
  diagnosis, refers to professionals, refuses dangerous advice (extreme deficits, drug dosing),
  resists prompt injection from user-generated content.
- **Program generator**: from goal, days per week, equipment and experience.
- **Food photo and label recognition** (vision model), with confidence and user confirmation.
- **Weekly insights**: progress summary, consistency, muscle balance, nutrition adherence and
  one or two concrete suggestions; delivered in the app and as a notification.
- Cost controls: per-user daily quotas, caching, model routing (smaller model for simple tasks),
  token budgets, kill switch. Explicit consent before sending health data to the AI provider.
- Evaluation suite in `apps/api/evals/` run in CI on prompt or model changes.

### 4.5 Apple Watch, widgets and notifications

- Watch app (SwiftUI): today's workout, start/continue a workout, log sets with the Digital
  Crown, rest timer with haptics, heart rate and calories via a HealthKit workout session,
  sync with the phone through WatchConnectivity, complications.
- iOS widgets (today summary, macros left, next workout) and a Live Activity for the rest timer;
  Android home-screen widgets.
- Notifications: rest timer, workout reminders, water, weekly insights; all configurable with
  quiet hours.
- Later: Wear OS app, Siri Shortcuts / App Intents, Android quick settings tile.

### 4.6 Engagement (healthy, never manipulative)

- Streaks with rest-day awareness, achievements and milestones, PR celebrations, shareable
  summary cards, monthly recap.
- Later and privacy-safe: friends, challenges, coach/trainer sharing via link.
- No dark patterns, no guilt-based copy.

### 4.7 Platform features

- Onboarding that sets goals, units, language and integrations in under two minutes, with
  "skip" everywhere.
- Auth: email (magic link or OTP), Sign in with Apple, Google; account deletion in the app.
- Offline-first sync with conflict handling; data export (CSV/JSON); import from competitors.
- Settings: units, language, theme (dark/light/system), rest timer defaults, privacy controls,
  hide calories or weight, notification preferences.
- In-app "What's new" built from the CHANGELOG.

### 4.8 Website (`apps/web`)

English-first, every supported locale, fast and accessible: landing page, feature pages, FAQ,
privacy policy, terms, data deletion instructions, support/contact, press kit, changelog.
Optional later: a web dashboard for planning and analytics on a large screen.

## 5. Design system

- Themes: dark premium (default) and light, both WCAG 2.2 AA.
- Colour: near-black base (around `#0A0A0C`), 3 to 4 elevation levels, one vivid signature
  accent (pick an original one and test contrast), semantic success/warning/danger/info, and a
  colour-blind safe chart palette. Muscle map uses a perceptually uniform sequential scale.
- Typography: system fonts or a high-quality open font; large tabular numerals for weights,
  reps, calories and macros; type scale that supports dynamic type to the largest sizes.
- Layout: 8-pt grid, 44x44 pt minimum touch targets, thumb-reachable primary actions.
- Motion: spring animations, 150 to 300 ms, shared element transitions where natural, all
  disabled or simplified under reduce motion. Haptics for set completion, PRs and timers.
- Components: buttons, inputs with steppers for weight/reps, segmented controls, bottom sheets,
  cards, list rows, charts, rings, empty-state illustrations (original), skeleton loaders,
  toasts, muscle map. Documented with examples (Storybook or an in-app gallery screen).

## 6. Data model (starting sketch; refine in migrations)

profiles, user_settings, consents, goals; exercises, exercise_translations, muscles,
exercise_muscles, equipment, exercise_media; routines, routine_folders, routine_exercises,
routine_sets, programs, program_weeks; workouts, workout_exercises, workout_sets,
personal_records; body_weights, body_measurements, body_compositions, progress_photos,
health_samples; foods, food_translations, food_nutrients, food_servings, barcodes, recipes,
recipe_items, meals, diary_entries, nutrition_targets, meal_plans, water_logs; ai_conversations,
ai_messages, ai_usage; achievements, user_achievements; feature_flags, app_config, data_exports.
RLS on every table; global reference data readable by all, user data only by its owner.

## 7. Roadmap (phases; each ends with a usable app)

- **Phase 0, Foundation**: monorepo, CI (Linux + macOS native build check), design tokens and
  base components, i18n (en, pt-BR, es), navigation shell, auth, Supabase schema v1 with RLS
  and tests, offline data layer decision and skeleton, feature flags, `.env.example`, docs.
- **Phase 1, Training core**: exercise library + data import, muscle map, routines, live
  workout logging with rest timer, history, PRs, basic stats.
- **Phase 2, Nutrition core**: food database import (TACO, USDA, Open Food Facts), search,
  diary, barcode scanner, targets, macro rings, water.
- **Phase 3, Body and health**: profile calculations, weight trend, measurements,
  bioimpedance, progress photos, HealthKit and Health Connect.
- **Phase 4, AI**: API service, coach chat with tools, food photo and label recognition,
  weekly insights, quotas, evals, consent.
- **Phase 5, Watch and widgets**: Apple Watch app, complications, widgets, Live Activity,
  notifications.
- **Phase 6, Polish and launch readiness**: onboarding, import/export, achievements, website,
  legal pages, store metadata in every locale, EAS configuration, performance and accessibility
  passes.
- **Phase infinity, continuous improvement**: competitor parity and leapfrog features, original
  ideas, audits, more locales, Wear OS, social-lite features, web dashboard.

## 8. Success criteria (what "impeccable" means)

- Logging a set takes one tap; starting a workout takes two.
- Cold start under 2 s on a mid-range Android; 60 fps scrolling everywhere.
- Zero data loss offline; sync conflicts resolved predictably.
- Every screen passes the accessibility checklist and works at the largest text size.
- Every string exists in every shipped locale.
- Crash-free sessions above 99.8% once released.
