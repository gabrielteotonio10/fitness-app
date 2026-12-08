import { formatList, formatMass, formatNumber, type UnitSystem } from "@kinelo/i18n";
import type { RecordKind, SessionSet, WorkoutSession } from "@kinelo/shared";
import type { StringKey, t as translate } from "@/i18n";
import { exerciseName } from "../training/exerciseCatalog";

type T = typeof translate;

/** "60 kg × 8 reps", or "8 reps" for a bodyweight set. */
export function setText(t: T, set: Pick<SessionSet, "weightKg" | "reps">, system: UnitSystem, locale: string): string {
  return set.weightKg > 0
    ? t("workout.summaryCard.setLine", { count: set.reps, weight: formatMass(set.weightKg, system, locale) })
    : t("workout.summaryCard.repsOnly", { count: set.reps });
}

/** Distinct exercise names of a workout in order: the first `max`, then "+N more". */
export function workoutTitle(t: T, w: WorkoutSession, locale: string, max = 3): string {
  const names = [...new Set(w.exercises.map((e) => e.exerciseId))].map(exerciseName);
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return rest > 0
    ? `${formatList(shown, locale, "unit")} ${t("history.moreExercises", { count: rest, value: formatNumber(rest, locale) })}`
    : formatList(shown, locale);
}

export function shortDate(ms: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(ms);
}

export function monthTitle(year: number, month: number, locale: string): string {
  const text = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(year, month - 1, 15));
  // Only the first letter: pt and es month names are lower case, but "de" must stay lower case.
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

export function recordKindKey(kind: RecordKind): StringKey {
  return `history.recordKind.${kind}` as StringKey;
}

/** Minutes east of UTC for the device zone at `ms` (the convention of the shared history helpers). */
export function tzOffsetAt(ms: number): number {
  return -new Date(ms).getTimezoneOffset();
}

/** ISO week start (1 Monday, 6 Saturday, 7 Sunday) to the 0..6 convention of trainingAnalytics. */
export function analyticsWeekStart(iso: 1 | 6 | 7): number {
  return iso === 7 ? 0 : iso;
}
