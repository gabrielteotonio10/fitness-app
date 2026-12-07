# Competitors and Market

Refreshed by research cycles. Sources were gathered 2026-12-06; many are vendor, press or
aggregator pages, so claims marked (unverified) need a first-party check in a later cycle.
Prices are indicative only.

Status values for "Us": missing, partial, done, better. At cycle 1 nothing is built, so every row is `missing`.

## Feature matrix

| Feature | Who has it | Us |
|---|---|---|
| Live workout logging with previous performance | Hevy, Strong, Fitbod, JEFIT, Alpha Progression | missing (T-004) |
| Muscle heat map while logging | Hevy | missing (T-005) |
| Per-muscle recovery % with manual override | Fitbod, JEFIT | missing (T-009) |
| Auto-generated programs / auto-progression | Hevy Trainer (2026), Fitbod, Alpha Progression | missing (T-010, A-003) |
| Scriptable progression | Liftosaur (AGPL, open source) | missing (idea only) |
| CSV import from Strong/Hevy | Hevy, Strong | missing (T-011) |
| Strava / Health export of workouts | Hevy | missing (H-009) |
| Adaptive calorie target from weight trend | MacroFactor, Carbon | missing (N-006) |
| AI photo / text / voice food logging | MacroFactor, MyFitnessPal (paid), Cronometer (beta, paid), Yazio, Lose It, Lifesum | missing (A-004) |
| Barcode scanning | Free: FatSecret, Cronometer; paywalled: MyFitnessPal | missing (N-004) |
| 80+ micronutrients, verified data | Cronometer | missing (N-008) |
| Workouts + nutrition in one app | MacroFactor Workouts | missing (whole product) |
| Brazilian TACO foods | Standalone TACO lookup apps; no major global tracker | missing (N-002) |
| Nutritionist/coach linked patient app | Dietbox, Nutrium, MFit Personal | missing (L-006) |
| Gym-network social features | Smart Fit app | missing (X-003) |
| Body composition ingest from scales | Whoop (via Withings), Garmin, Google Health | missing (B-003) |
| AI health coach (paid) | Google Health Premium, Garmin Connect+ | missing (A-002) |
| Strength readiness from sets | Whoop (announced for 2027) | missing (B-009) |
| Watch workout HR zones + phone mirroring | Apple Fitness (new HealthKit APIs, 2026) | missing (W-002) |
| Fasting timer, net carbs, custom macro goals, voice log, multi-day logging | MyFitnessPal Premium (paywalled, first-party), Cronometer Gold | missing (X-017) |
| Siri/Shortcuts actions, Android widgets, on-device AI | Platform capabilities (Expo SDK 58, iOS 27) | missing (X-011..X-016) |
| Readiness/recovery score from HRV, RHR, sleep | Whoop (paid), Oura (membership ~$70/yr, unverified), Garmin Body Battery (free on device; Connect+ $6.99/mo), Apple (needs Watch) | missing (R-005, R-006; free and explainable) |
| Smart-scale body composition with honest uncertainty | None show ranges; scales vs DEXA unreliable for composition (JMIR 2021) | missing (R-003) |
| Free server AI with no key (Apple PCC), on-device photo/label reading | Platform (iOS 27 Foundation Models); no competitor adoption found yet | missing (PC-101, PC-103) |
| Age assurance (Declared Age Range, Play Age Signals) | Platform requirement in some regions, Brazil first on Play | missing (PC-106) |
| Android Live Updates rest timer, Health Connect training plans | Platform (Android 16, HC 1.1); Wear OS 7 mirrors Live Updates | missing (PC-111, PC-114) |
| Siri questions about workouts and body metrics | Gentler Streak 5.13 (unverified) | missing (PC-105) |
| Per-hand / left-right load model for unilateral lifts | Nobody (Hevy "investigating", July 2026); Liftosaur toggle buggy | missing (TL-131) |
| Free MCP connector for ChatGPT/Claude with write tools | Hevy (free, V), JEFIT 17.4 (Claude, ChatGPT) | missing (TL-129, SP-003) |
| Phone-free watch logging | Hevy, Strong, Boostcamp 270 (new); Fitbod companion only, timer pauses when dimmed | missing (W-001, TL-139) |
| Equipment weight steps per gym, explained targets | Gravl 1.52 | partial (progression.ts; TL-136, XP-010) |
| Friend comparisons / social | Boostcamp 268, Liftosaur 126, Gravl 1.54 (all Jul-Nov 2026) | missing (TL-137, relative and private) |
| Weekly calorie/macro budget shifted between days | Carbon Planner 2.0 (Nov 2026, paid only) | missing (NU-138, with per-day safe floor) |
| Custom day boundary and move entry between days | Nobody well; MFP/Fitbit wrong-day complaints for years; Lifesum lacks move | missing (NU-134) |
| Partial-day handling in adaptive TDEE | MacroFactor (user must clear or estimate days by hand) | missing (NU-135, asks and excludes) |
| GLP-1 companion (meds, side effects, protein-first) | MyFitnessPal GLP-1 Support (Apr 2026), Shotsy, GLPal and other single-purpose apps | missing (NU-108, NU-147 links training and lean mass) |
| Flexible logging streak goal | FatSecret 11.8 (1/3/7 days a week) | missing (NU-144, XP-009) |
| Pantry/fridge meal suggestions | MyFitnessPal 26.4x (Premium) | missing (NU-146) |
| Diary CSV import from other trackers | Nobody found | missing (NU-141) |
| Health-platform sync and export free for every account | Oura (free data download), Apple; Withings gated sync for new accounts behind Withings+ (Oct 2026, V) | missing (HW-120) |
| Weigh-in result card with per-metric status | Withings 26.40 (Oct 2026, V) | missing (HW-122, with uncertainty bands) |
| Plausibility/unit guard on imported scale data | Nobody; Samsung Health showed 70.15 kg as 701.5 kg (F) | missing (HW-121) |
| Double Tap to log a set on Apple Watch | Nobody found (API since watchOS 11) | missing (HW-123) |
| Crown steps by plates, previous set on wrist | Massiv (Oct 2026, press) | missing (HW-124) |
| Automatic strength exercise/rep detection | Garmin, Samsung (reps, often wrong, F), Whoop MotionTrace (Feb 2027, S) | missing (HW-129, confirm-first) |
| Intraday readiness with action labels | Apple Readiness (Sep 2026, Series 12/Ultra 4 only, S), Whoop, Oura | partial (recovery.ts; HW-133) |
| Brazil scale brands' composition fields in health platforms | Xiaomi/Huawei/Fitdays pass only weight and body fat % (V mi.com, F) | missing (HW-130 photo capture, HW-131 matrix) |

## Pricing snapshot (2026-12-06)

- MyFitnessPal Premium: R$31.90/mo or R$162.90/yr, 7-day trial; paywalls barcode/meal scan, voice log, custom macros, ad-free, fasting, net carbs (verified, myfitnesspal.com/premium).
- MacroFactor: $11.99/mo, $71.99/yr, 7-day trial, no free tier (App Store listing; verified). Workouts is a separate app.
- Nutrition apps, US App Store listings and joincarbon.com read 2026-12-07 (cycle 93, V; store lists do not map price to plan, likely list price given): Cronometer Gold $10.99/mo, $59.99/yr (free tier); YAZIO PRO ~$47.90/yr (free tier has diary, barcode, water, recipes, fasting; PRO adds meal plans, wearable sync, trends); FatSecret Premium ~$38.99-59.99/yr (generous free tier incl. barcode; Premium paywalls meal plans and even water); Lifesum $7.49/mo, $14.99/3 mo, $49.99/yr (meal plans and recipes paid); Lose It Premium ~$39.99/yr listed, $79.99/yr per a tracker from Nov 2026 (S); Carbon $11.99/mo, $59.99/6 mo, $99.99/yr, no free tier, trial only via web; MacroFactor unchanged ($11.99/mo, $71.99/yr) plus a $89.99 annual bundle; MyFitnessPal US $79.99/yr list. Tecnonutri not checked.

- Training loggers, US App Store in-app purchase lists read 2026-12-07 (cycle 90; the store does not map price to plan): Hevy Pro $2.99-3.99/mo, $23.99/yr, $74.99 lifetime; Strong PRO $4.99/mo, $23.99-29.99/yr, $79.99-99.99 forever, free tier 3 custom routines; Fitbod Elite $12.99-15.99/mo, $79.99-95.99/yr; JEFIT Elite $12.99/mo, $34.99-69.99/yr. Hevy raw API key is Pro-only (snippet) but its MCP connector is free.

## UX patterns worth learning from

- MacroFactor: photo plus text logging produces an editable "plate"; the user always adjusts quantities.
- Fitbod/JEFIT: tappable avatar of muscles with recovery %.
- Hevy: muscle heat map visible while logging, social feed optional.

## User pain points (from reviews and press; indirect sources flagged)

- Paywalled basics (barcode scan, ads, AI logging) in MyFitnessPal and others.
- Crowdsourced food entries are inaccurate; AI photo tools underestimate calories and fat by about 33% in a 2026 study on 102 meals (Healio, 2026-08).
- Google Health replaced the Fitbit app on 2026-05-26 with a cluttered layout, lost features and a paywalled coach (9to5Google, PhoneArena).
- Scale companion apps are weak (data locked in, poor advice) (Engadget, Tom's Guide).
- pt-BR: decimal comma parsed wrongly in some trackers; thin LatAm food coverage in Yazio and Cronometer (competitor blogs, unverified).
- Coach apps (MFit) restrict a student to one professional; old workouts cannot be edited (Reclame Aqui).
- Paywall upsell is about 29% of 1-3 star reviews of tracker apps (unstar.app, aggregator); crowdsourced entries wrong (banana at 27 kcal) and AI photo errors of hundreds of kcal (mynetdiary scorecards); MFP redesign backlash and forced logouts; unpredictable promo pricing (Lifesum, Lose It).
- No Reddit sentiment was reachable; first-hand reviews are a research gap.

## Opportunities (Leapfrog)

- Free, ad-free core: barcode, AI logging, recovery, adaptive targets, no paywall.
- Offline-first with open, re-importable export.
- Honest uncertainty: ranges for body fat and photo calories, visible model maths.
- Locale-correct input and regional food vocabulary (pt-BR, es-419).
- LGPD/GDPR "privacy ledger" screen with one-tap export and delete.
- Accessible muscle map with text equivalent and colour-blind safe scale.

## Original ideas (also in the backlog)

1. Plausibility check on AI photo results against the user's history.
2. Calorie planning tied to the training block (deload and volume weeks).
3. Prato brasileiro composer: a marmita in 3 taps with TACO portions.
4. Transparent expenditure model with confidence band and data used.
5. Muscle-map body composition overlay (segmental lean/fat next to weekly volume).
6. Scale calibration against a clinic reading (DEXA/InBody).
7. Multi-professional sharing with per-professional revocable consent.
8. Data-source transparency panel per health metric.
9. Visible AI privacy label: where each answer ran (device, Apple Private Cloud, our server) (PC-102).
10. Cross-app plan handoff: plan written to Health Connect/HealthKit, recorded on any watch, reconciled set by set (PC-119).
11. Music-tempo set pacing with on-device music frameworks (PC-120).

- Health and wearables, read 2026-12-07 (cycle 96; V = vendor page read, S = snippet): Oura $5.99/mo or $69.99/yr, Readiness/Sleep/Activity scores and data download stay free (V); Polar Fitness Program EUR 9.99/mo, Polar Flow free (V); Withings+ $9.95/mo or $99.50/yr, and since 2026-10-13 new accounts need it to sync to Apple Health/Health Connect (V); Apple Fitness+ $9.99/mo or $79.99/yr (V); Strava Brazil R$22.90/mo or R$149.90/yr (V), US $11.99/mo or $79.99/yr (S); Garmin Connect+ $6.99/mo or $69.99/yr (price S, features V: existing features stay free); Whoop One/Peak/Life $199/$239/$359 per year (S, whoop.com 403); Google Health Premium with Health Coach $9.99/mo (S); Samsung Health no paid tier found (S).

## Research log

| Date | Focus | Key findings | Backlog items added |
|---|---|---|---|
| 2026-12-06 | Bootstrap: training, nutrition, health, Brazil/LatAm | See sections above; exercise/food licence constraints in ADR-0005 | ~90 items, see BACKLOG.md |
| 2026-12-06 (cycle 6) | Nutrition pricing/reviews; new platform capabilities (Expo SDK 58, iOS/watchOS 27, Health Connect 1.1) | MFP and MacroFactor pricing verified; most others only via competitor blogs; SDK 58 breaking changes flagged | X-009..X-020 |
| 2026-12-06 (cycle 12) | Health and wearables; body composition and scales | Readiness scores are unvalidated, opaque and paywalled (Whoop, Oura, Garmin Connect+ backlash); smart-scale composition poor vs DEXA, weight accurate; Health Connect duplicates and SDNN vs RMSSD mismatch. Whoop/Oura/Fitbit/Strava first-party pages unreached (403), pricing unverified | R-001..R-013 |
| 2026-12-06 (cycle 18) | Brazil and LatAm: MFit, Dietbox, Nutrium, Tecnonutri/Vitat, Fitia, Smart Fit, Strava Pix | Complaints centre on auto-renewal/cancellation and trainer-controlled access; no global tracker integrates TACO; nobody markets in-app LGPD export/delete; Strava added Pix (Feb 2026). Store reviews unreadable, pricing from secondary sources (unverified) | L-101..L-108 |
| 2026-12-06 (cycle 24) | Store reviews and forums: training loggers, nutrition apps | Reddit unreachable; blog/aggregator evidence only. Paywalls on core features (Hevy limits, MFP scanner, Cronometer Gold AI/voice), Strong data loss on big accounts (forum), Fitbod opaque AI, photo AI underestimation. Cronometer Gold verified $10.99/mo, $59.99/yr; Yazio, Lose It, FatSecret, Carbon, MFP prices still unverified | S-101..S-109 |
| 2026-12-07 (cycle 30) | New platform capabilities: Foundation Models (iOS 26, watchOS 27), HealthKit zones, Health Connect 1.1, Expo UI/widgets, Apple and Play policy changes | On-device AI is a free-tier leapfrog; Apple now requires consent before sharing personal data with third-party AI; Health Connect 1.1 history permission needs a backfill flow. Agent saw SDK 56 as latest (we use 58), Android 17/WorkoutKit not covered, several WWDC26 claims from secondary sources | P-101..P-111 |
| 2026-12-07 (cycle 36) | Training loggers: changelogs and complaints | Hevy Trainer (Feb 2026), Hevy Strava sync, HYROX exercises; Strava native strength tracking (May 2026); Liftosaur is AGPL. Complaints: unrecoverable unsaved workouts, health-sync gaps without backfill, watch lag, timer in background, paywalls (mostly secondary sources, no Reddit/store text) | TL-101..TL-112 |
| 2026-12-07 (cycle 42) | Nutrition: changelogs and complaints/data quality | MacroFactor label scanner, photo logging and Weight Trend V2; MFP Meal Scan and GLP-1 tracking (secondary, unverified); photo AI underestimates ~33% (studies); OFF is ODbL share-alike, keep separate from curated pack. Sources mostly competitor blogs; prices conflicting and unverified; no eating-disorder safety research | NU-101..NU-116 |
| 2026-12-07 (cycle 48) | Health and wearables: 2026 changelogs, privacy and regulation | Google Health Coach (Gemini, $9.99/mo, May 2026), Apple watchOS 26 hypertension alerts and Sleep Score, Garmin Connect+ AI beta, Whoop MG BP/ECG; FDA Jan 2026 wellness guidance (no "clinical accuracy" claims); EFF July 2026: only Apple encrypts health data end to end. Agents used search snippets only; Samsung, Withings, Strava, Oura/Whoop first-party pages unverified; a Whoop ad-data class action claim was unsourced and omitted | W-101..W-116 |
| 2026-12-07 (cycle 54) | Brazil and LatAm second pass: food data licences, CFN rules, Spanish locale strategy, LatAm privacy law | Food-table licences (TACO, BEDCA, ARGENFOODS) are the main data risk; CFN reserves diet prescription to nutritionists; es-419 vs es-ES split; Chile data law reportedly delayed to Oct 2027. Both agents snippet-only, all unverified; gym ecosystem, store reviews, SMAE/TCAC not covered | L-109..L-122 |
| 2026-12-07 (cycle 60) | Training loggers second pass: first-party features/pricing and review-aggregator pain points | Verified: Alpha Progression Pro $12.99/mo or $79.99/yr (free tier has CSV export, rest timer, no ads; plate calc, progression, charts paywalled); Boostcamp Pro $14.99/mo or $59.99/yr; Liftosaur only logger with scripted progression (AGPL); Hevy has public API plus ChatGPT/Claude plugins. Unverified: Hevy, Fitbod, JEFIT pricing (403/404); complaints (background rest timer, Watch timer blocking, data loss, export paywall, import unit/date bugs) come from aggregators and competitor marketing. Reddit and GitHub unreachable; no localisation or accessibility evidence either way | TL-113..TL-128 |
| 2026-12-07 (cycle 66) | Nutrition second pass: first-party pricing/features and pain points | Verified: MacroFactor $11.99/mo, $71.99/yr, no free tier, 3 UI languages; Cronometer voice, photo hidden-extras prompts, Crono Coach all Gold; MyFitnessPal Brazil Premium R$31.90/mo paywalls scanner, voice, fasting. Lose It, YAZIO, FatSecret pricing unverified (403, vendor blogs). Pain: paywalls, bad crowdsourced data, photo AI under-count, ED harm studies (medium evidence) | NU-117..NU-131 |
| 2026-12-07 (cycle 72) | Health and wearables third pass: Health Connect quotas and best practices, Oura paywall, subscription backlash, sync and scale-app complaints, eating-disorder safety evidence, RN health library maintenance | Verified first-party: Oura free tier shows only 3 scores and loses API (US$5.99/mo), Health Connect has read/write quotas with stricter background limits and recommends changelog tokens, clientRecordId dedup. Indirect: Garmin Connect+ and Whoop 5.0 backlash, Renpho background-sync complaints, Samsung to Strava duplicate activities (pt-BR forums), sleep staging 60-80% vs lab. Apple Watch strength UX and other vendor pricing not reached | HW-101..HW-119 |
| 2026-12-07 (cycle 78) | Brazil and LatAm third pass: gym ecosystem (TotalPass, Wellhub, Smart Fit, Bluefit, Tecnofit, Yuka) and food-table licences (TACO, TCAC, SMAE, INTA), CFN 856 | Benefit apps are marketplaces, not trackers; gym apps strand workout data; TACO reuse is citation-only (unconfirmed), TCAC and SMAE reserved; CFN created an AI/apps working group. Many pages blocked (Reclame Aqui, Tecnofit, OFF, Minsal), so partly snippet-only | L-129..L-143 |
| 2026-12-07 (cycle 84) | App store reviews and forums: training and nutrition/health | Free-tier history and routine caps, rest timer silent in background, watch sync data loss (single anecdote), import unit/date shifts, MFP and Lose It paywalled scanners and ads, AI photo errors, Whoop cancellation friction. Sources mostly affiliate blogs (directional); Reddit unreachable. Added RV-001..018. |
| 2026-12-07 (cycle 86) | 5.0 scan: Today/home dashboards (Whoop, Oura, MacroFactor, Apple Fitness, Gentler Streak, MyFitnessPal) | Score dials with time-of-day guidance (Whoop 2025, Oura Oct 2025); user-editable dashboard cards (MacroFactor, Apple; MFP Premium only); rest-aware streaks (Gentler Streak); warning: MFP April 2026 Today redesign buried the diary. Hevy/Fitbod/Cronometer/Bevel not covered in depth | XP-007..009 |
| 2026-12-07 (cycle 87) | New platform capabilities: iOS 27/watchOS 27 (WWDC26), Android 16-18, Wear OS 7, Health Connect 1.1/1.2, Expo SDK 58, RN 0.89, web View Transitions | Verified first-party: Apple PCC server model free to developers (application under 2M downloads), on-device image input with Vision tools, App Intents entity schemas, Declared Age Range obligations, HealthKit menopausal state; HC Training Plans and new device types, Android 18 direct permission intent, Live Updates (Wear OS 7 mirrors), Play Age Signals (Brazil first), SDK 58 R8 default and alarm notifications. Unverified: medical-device disclosure details, GymKit on iPhone, Visual Intelligence nutrition rating, Gentler Streak Siri. No iOS 27 adoption news for Hevy/Strong/MacroFactor; SDK 59 notes not published | PC-101..PC-120 |
| 2026-12-07 (cycle 90) | Training loggers third pass: first-party pricing (App Store listings), Hevy API/MCP, watch apps, H2 2026 changelogs (Strong, Gravl, Boostcamp, Liftosaur, JEFIT, Alpha Progression), GitHub issues | Verified pricing for Hevy/Strong/Fitbod/JEFIT; Hevy MCP free with write tools; JEFIT Claude/ChatGPT connectors; social added by Boostcamp/Liftosaur/Gravl; Strong stores workout time zone; Fitbod watch timer pauses when dimmed (S). Pains: unilateral/per-hand load, assisted sets breaking importers, warm-up defaults, superset plate math, drop/myo blocks. Reddit still blocked. | TL-129..TL-145; TL-128 done; SP-003 source note corrected |
| 2026-12-07 (cycle 93) | Nutrition third pass: first-party pricing (App Store listings), H2 2026 changelogs (Carbon, MFP, Cronometer, FatSecret, MacroFactor), forum and GitHub pain points, GLP-1/CGM/cycle trends, open food data | Verified pricing for 8 nutrition apps; Carbon and MacroFactor have no free tier, FatSecret paywalls water. New: Carbon weekly macro budget and serving-to-fill calculator, FatSecret flexible streaks, MFP pantry suggestions and GLP-1 Support, Cronometer pt-BR and Reduce Transparency. Pain points: wrong-day entries, partial days skewing TDEE, unit conversion, buried edits, cross-language search, no diary import. OFF API v3 recommended; TBCA needs a paid licence; health-platform CGM data is 3 h delayed and clipped | NU-134..NU-150 |
| 2026-12-07 (cycle 96) | Health and wearables fourth pass: first-party pricing, H2 2026 launches, smartwatch strength UX and complaints, Brazilian scale/wearable voice, BIA/readiness/cycle/GLP-1 evidence | Verified Oura, Polar, Withings+, Apple Fitness+, Strava BR pricing; Withings paywalled health-platform sync for new accounts (Oct 2026) and redesigned weigh-in results; Apple Readiness (Series 12+), Whoop MotionTrace auto rep detection (Feb 2027), Oura Jet Lag/TTC; watch logging: Massiv offline and crown-by-plates, Double Tap unused by loggers. Brazil: dominant scale brands share only weight and body fat %, unit bugs (701.5 kg). Evidence: readiness validity uncertain (2025 review), no cycle-phase periodisation, GLP-1 protein >1.2 g/kg. Whoop/Google pricing 403, Reddit and pt-BR Play text unreachable | HW-120..HW-136 |
