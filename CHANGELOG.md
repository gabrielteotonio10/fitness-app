# Changelog

User-facing changes in plain English, newest first. The in-app "What's new" screen is built
from this file.

## Unreleased

- Training: finished workouts are now saved on your device and kept after you close or reload the app. A new History screen (from the Train tab) shows how many workouts you did, this week's count, your streak of weeks with at least one workout and your total volume, then every workout grouped by month with its exercises, duration, sets, volume and a trophy when you set a personal record. Open a workout to see every set, the records you broke (heaviest weight, best estimated 1RM, most reps at a weight, best set volume, always compared with your earlier workouts), or delete it with Undo. Each exercise's details screen now shows your progress with it: heaviest weight, best estimated 1RM, how often and when you last did it, and a chart of your estimated 1RM per workout. While logging, each exercise shows what you did last time. If saved workouts ever cannot be read, the app says so and keeps a copy instead of losing them.

- Nutrition: the Nutrition tab is now a working food diary. Search more than 7,000 generic foods (in English, Portuguese or Spanish words such as "arroz cozido" or "pechuga de pollo"), pick a household portion or type grams, choose one of six meals and every value is recalculated as you type. Raw and cooked versions are separate foods, and every food shows where its values come from (USDA FoodData Central, public domain) and, for packaged products, the date they were looked up. Values a source does not report are shown as "Not reported", never as zero. Tap an entry to change the amount or remove it (with Undo), copy a meal from yesterday, browse previous days, set daily targets for calories, protein, carbs, fat, fibre and water, and track water with one tap. Everything works offline and is saved on your device.

- Nutrition: packaged products and barcodes come from Open Food Facts through the Kinelo service, which caches answers and stays within Open Food Facts' limits. Products without complete nutrition facts are not offered for logging. When the service is not configured, the app says so instead of failing silently.

- Today: a "Nutrition today" card shows calories against your target, protein and water, and a short list of highlights based only on what you logged (for example "Protein target reached today" or how much water is left), with no guessing when data is missing.

- Training: finishing a workout now shows a proper celebration instead of a few lines of text: a ring with how many of your planned sets you completed, big tiles for duration, exercises, sets and volume, your top set of the day with its estimated one-rep max (clearly marked as an estimate), bars showing how many sets each muscle got, and the best set of every exercise.

- Languages: set counts now read naturally ("1 of 1 set done", "2 de 4 séries feitas"), screen readers say "kilograms" or "pounds" instead of spelling out "k g", the rest timer is announced as "1 minute 30 seconds" instead of a clock time, workout volume is rounded the same way on Today and in the workout summary, "Medicine ball" is now "Bola medicinal" in Portuguese, and the set table headings shrink to fit instead of wrapping in longer languages.

- Training: Undo now works for more than sets. After removing an exercise, finishing a workout or discarding one, an "Undo" button appears for a few seconds and brings everything back exactly as it was, including sets you had planned but not done.

- Training: removed a set by mistake? An "Undo" button now appears for a few seconds and puts the set back exactly where it was, with its weight and reps.

- Training: a live workout is now a set of exercise cards. Each card shows the muscles it trains, a small ring that fills as you finish sets, and a tidy table of sets with weight and reps. Tick a set with the round button and it pops with a light haptic on phones. Swipe a set left to remove it. Use the ... button, or press and hold the exercise name, to see details, move the exercise up or down, or remove it. Screen readers get all of these as actions, and motion stays still when your device asks for reduced motion.

- Privacy and security: the privacy settings now stay off whenever an age or a policy version cannot be confirmed, workout file imports are checked for size and impossible values before anything is saved, and the server rejects unsafe configuration at startup.

- Today: the Today tab is now a dashboard. A greeting and the date, a training card with an animated progress ring that fills as you complete sets (and turns green when the workout is done), live stat cards for sets, volume and time, and quick action cards for training, meals, check-ins and settings. Numbers count up and cards spring when pressed, with a light haptic on phones; all of it stays still when your device asks for reduced motion.

- Training: each exercise now has a details screen with its main and secondary muscles, equipment, level, step-by-step instructions and a list of alternatives that train the same muscles. Open it from the Details button on an exercise during a workout.

- Fix: starting a workout no longer risks a crash in the exercise picker.

- Performance: the exercise picker now loads a small name index instead of the full exercise library, so the Train tab opens faster and uses less memory.

- Performance: typing weights and reps in a workout is smoother because saves are batched (and still flushed when you finish a set or leave the app), and the rest timer stops ticking when it ends.

- Training: the Train tab now lets you start a workout, add exercises, log weight and reps for each set and finish with a summary. Your workout is saved on the device after every change.

- Polish: bottom tab labels are no longer clipped on phones, and the selected item in the desktop side menu now uses the app colours instead of bright blue.

- Accessibility: screen readers no longer meet a duplicate "Close" stop behind bottom sheets, sheets are announced as dialogs, and secondary buttons have a clearer outline.
- Accessibility: bottom sheets skip their slide animation when the system asks for reduced motion, and number steppers are single adjustable controls for screen readers (swipe up or down to change the value).
- Accessibility: form field errors are now announced once by screen readers and linked to their field, and text fields hint the right keyboard and autofill.

- Behind the scenes: recovery maths is ready (your HRV, resting heart rate and sleep compared with your own 60-day baseline, and a readiness estimate that lists every input and is withheld until there is enough data); no screen yet.

- Behind the scenes: food diary maths is ready (portion scaling, meal and day totals, copy a meal or day, progress rings that describe going over a target neutrally, and a check that flags foods whose calories contradict their macros); no screen yet.

- Behind the scenes: importing your workout history from Strong and Hevy CSV exports is ready (handles kg or lb, time zones, and shows a preview with warnings and already-imported workouts before anything is saved); no screen yet.

- Behind the scenes: training analytics maths is ready (weekly sets per muscle, estimated 1RM trend, weekly consistency streak that never penalises a week still in progress); no screen yet.

- Behind the scenes: automatic weight suggestions are ready (double and linear progression, holds after a missed session, deload suggestion after repeated misses, always with the sessions behind the suggestion); no screen yet.

- Behind the scenes: plate calculator and warm-up maths are ready (which plates to load each side from your own plate set, plus a warm-up ramp); no screen yet.

- Behind the scenes: an in-progress workout can now be saved safely and restored if the app is closed, with protection against damaged data; no screen yet.

- Behind the scenes: live workout logic is ready (add sets prefilled from your last set, mark them done, rest countdown, finish and summary); no screen yet.

- Exercise library clean-up: a muscle is no longer listed as both main and supporting muscle in nine exercises, and automatic quality checks now guard the library.

- Behind the scenes: adaptive calorie maintenance maths is ready (learns from your logged food and weight trend, shows how confident it is, and holds the standard estimate when there is not enough data).

- Behind the scenes: calorie and macro targets are ready (goal-based, never below safe minimums, warnings for aggressive plans, no weight-loss targets for under-18s); no screen yet.

- Behind the scenes: strength maths is ready (estimated one-rep max, training volume, and personal-record detection that ignores warm-ups); no screen yet.

- Behind the scenes: the weight trend maths is ready (smoothed trend, a range instead of a single number, weekly change, and a clear "not enough data" state); no screen yet.

- Behind the scenes: the privacy consent rules are ready (separate opt-ins for health data, AI and analytics, revocable, with an age check); no screen yet.

- Behind the scenes: exercise search (accent-insensitive, by muscle and equipment) and the credits list for exercise data are ready; no screen yet.

- Behind the scenes: the exercise library data (880 exercises, text only, each with its licence recorded) is now in the project; nothing to try yet.

- Behind the scenes: the server API now exists with a health check and a secure sign-in token check; nothing to try yet.

- Behind the scenes: updated a build-tool dependency to close two low-risk security advisories.

- Behind the scenes: syncing now ignores malformed data from the server instead of stopping, and a failed save of a setting no longer brings back the old value.

- Planning: nutrition research refreshed the roadmap (label scanning, calm mode, food data provenance, medication mode); nothing to try yet.

- Behind the scenes: a phone with a wrong clock can no longer overwrite your newer data when syncing.

- Behind the scenes: syncing now handles large amounts of data in pages and can resume after a dropped connection.

- Your language, unit system and energy unit are now remembered between launches on iPhone and Android, not only on web.

- Behind the scenes: on-device storage for offline data is built and tested; a saved entry and its pending upload are written together so nothing is lost if the app closes (not connected to screens yet).

- Behind the scenes: the engine that will keep your data safe offline and sync it across devices is in place and tested (not connected to the app yet).

- You can now choose metric or imperial units and calories or kilojoules in Profile; the body profile form and its results follow your choice.

- Translation fixes: the BMI result reads naturally in every language, numbers in steppers follow the chosen language, and screen reader labels are translated.

- The Body tab now has a body profile form that estimates BMI, resting energy and daily energy use, always labelled as estimates (not saved yet).

- Profile checks: age must be at least 13, and weight-loss goals are not available to users under 18.

- Added the body calculation engine (BMI, resting energy, daily energy needs, lean mass, FFMI, waist-to-height) with cited formulas; shown later as estimates with their limits.

- Security hardening: app data is excluded from Android cloud backups, unneeded Android permissions are blocked, and a security reporting policy was added.

- Added bottom sheets for focused choices: dismiss by tapping outside, the close button or the back gesture.

- The app loads leaner: only the icon font it uses is bundled.

- Short confirmation messages (toasts) now appear at the bottom of the screen, are announced by screen readers and disappear on their own or when tapped.

- On wide screens such as desktop browsers, content is now centred with a comfortable maximum width.

- The Today, Train, Nutrition and Body tabs now show a clear empty state instead of a repeated title, and Profile starts with a Language section.

- Secondary buttons now have a subtle border so they stand out from cards.

- The number stepper now has a steadier layout: the value sits above two equal-width buttons, even on narrow screens and with large text.

- The tab bar now has icons, and the active tab uses a filled icon so it is clear without relying on colour.

- You can now choose the app language (English, Portuguese-Brazil, Spanish) or follow your device, from the Profile tab.

- Internal: first reusable interface building blocks (buttons, cards, list rows, text fields, steppers, loading placeholders) in both themes.

- The app now follows your phone language (English, Portuguese-Brazil, Spanish) and uses a dark premium theme with a matching light theme.

- Project planning complete: product research, architecture decisions and a prioritised roadmap. No user-facing features yet.

- App shell with Today, Train, Nutrition, Body and Profile tabs (placeholders) runs on web, iOS and Android.

- Accessibility: stronger input borders, clearer form errors, better screen-reader behaviour for steppers and the language list.
- Keyboard focus is now clearly visible on buttons, list rows and text fields.

- Disabled and danger buttons now have clearer, higher-contrast colours in both themes.

- On wide desktop windows the navigation moves from the bottom to a side rail on the left.

- Internal: stronger sync and unit-conversion test coverage (no user-facing change).

- Store release groundwork: build profiles, privacy manifest and draft store listings in English, Brazilian Portuguese and Spanish.

## Cycle 71
- Sheets now move keyboard and screen-reader focus to their title when opened, and Escape closes them on the web.

## Cycle 72
- Planning only: no user-facing changes. The roadmap gained items for reliable health-data sync, a sync status screen, free full data export and a safer mode for users who hide numbers.

- Toasts: error messages stay visible longer, pause while hovered or focused, and are announced once by screen readers.

- Web: the page language and text direction now follow the app language.

- Loading placeholders are now announced as "Loading" by screen readers, and right-to-left languages set the native layout direction.
- Workouts now show a rest countdown after each completed set, with +30 s and skip buttons.

- Exercise search in the workout picker stays responsive while typing.
