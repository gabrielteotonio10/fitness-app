/**
 * Training analytics. Pure functions over finished workouts, no clock and no I/O.
 *
 * Set counting uses the common "fractional sets" convention: a working set counts 1 for each
 * primary muscle and 0.5 for each secondary muscle. These are estimates, not measurements, and
 * the UI should say so.
 */
import type { Muscle } from "./exercises/schema";
import { estimateOneRepMax, MAX_RELIABLE_REPS, type SetType } from "./strength";

export const SECONDARY_SET_WEIGHT = 0.5;

export interface AnalyticsSet {
  readonly weightKg: number;
  readonly reps: number;
  readonly type: SetType;
}

export interface AnalyticsExercise {
  readonly exerciseId: string;
  readonly sets: readonly AnalyticsSet[];
}

export interface AnalyticsWorkout {
  /** Epoch ms of the workout start. */
  readonly startedAt: number;
  readonly exercises: readonly AnalyticsExercise[];
}

export interface MuscleMap {
  readonly primary: readonly Muscle[];
  readonly secondary: readonly Muscle[];
}

export type MuscleLookup = (exerciseId: string) => MuscleMap | undefined;

const DAY_MS = 86_400_000;

/** Start of the week containing `t`. weekStart: 0=Sunday..6=Saturday (default Monday). */
export function weekStartOf(t: number, weekStart = 1, tzOffsetMinutes = 0): number {
  const local = t + tzOffsetMinutes * 60_000;
  const day = Math.floor(local / DAY_MS);
  const dow = (((day + 4) % 7) + 7) % 7; // 1970-01-01 was a Thursday (4)
  const back = (dow - weekStart + 7) % 7;
  return (day - back) * DAY_MS - tzOffsetMinutes * 60_000;
}

function isWorking(s: AnalyticsSet): boolean {
  return s.type !== "warmup" && s.reps >= 1 && s.weightKg >= 0;
}

export type MuscleTotals = Partial<Record<Muscle, number>>;

/** Fractional working sets per muscle across the given workouts. Warm-ups never count. */
export function setsPerMuscle(workouts: readonly AnalyticsWorkout[], lookup: MuscleLookup): MuscleTotals {
  const out: Record<string, number> = {};
  for (const w of workouts) {
    for (const ex of w.exercises) {
      const map = lookup(ex.exerciseId);
      if (!map) continue;
      const n = ex.sets.filter(isWorking).length;
      if (n === 0) continue;
      for (const m of map.primary) out[m] = (out[m] ?? 0) + n;
      for (const m of map.secondary) {
        if (map.primary.includes(m)) continue;
        out[m] = (out[m] ?? 0) + n * SECONDARY_SET_WEIGHT;
      }
    }
  }
  return out as MuscleTotals;
}

export interface WeeklyMuscleSets {
  readonly weekStart: number;
  readonly sets: MuscleTotals;
}

function weekRange(keys: Iterable<number>, weekStart: number, tz: number): number[] {
  const all = [...keys];
  const first = Math.min(...all);
  const last = Math.max(...all);
  const out: number[] = [];
  let k = first;
  while (k <= last) {
    out.push(k);
    // Jump to mid-week of the next week, then snap back to its start (DST safe).
    k = weekStartOf(k + 10 * DAY_MS, weekStart, tz);
  }
  return out;
}

/** Sets per muscle bucketed by week, ascending. Empty weeks in between are included as {}. */
export function weeklySetsPerMuscle(
  workouts: readonly AnalyticsWorkout[],
  lookup: MuscleLookup,
  weekStart = 1,
  tzOffsetMinutes = 0,
): WeeklyMuscleSets[] {
  if (workouts.length === 0) return [];
  const buckets = new Map<number, AnalyticsWorkout[]>();
  for (const w of workouts) {
    const k = weekStartOf(w.startedAt, weekStart, tzOffsetMinutes);
    const list = buckets.get(k) ?? [];
    list.push(w);
    buckets.set(k, list);
  }
  return weekRange(buckets.keys(), weekStart, tzOffsetMinutes).map((key) => ({
    weekStart: key,
    sets: setsPerMuscle(buckets.get(key) ?? [], lookup),
  }));
}

export interface E1rmPoint {
  readonly at: number;
  readonly e1rmKg: number;
}

/** Best estimated 1RM per workout for one exercise (sets above the reliable rep range ignored). */
export function e1rmTrend(workouts: readonly AnalyticsWorkout[], exerciseId: string): E1rmPoint[] {
  const points: E1rmPoint[] = [];
  for (const w of workouts) {
    let best = 0;
    for (const ex of w.exercises) {
      if (ex.exerciseId !== exerciseId) continue;
      for (const s of ex.sets) {
        if (!isWorking(s) || s.reps > MAX_RELIABLE_REPS || s.weightKg <= 0) continue;
        best = Math.max(best, estimateOneRepMax(s.weightKg, s.reps));
      }
    }
    if (best > 0) points.push({ at: w.startedAt, e1rmKg: Math.round(best * 10) / 10 });
  }
  return points.sort((a, b) => a.at - b.at);
}

export interface Consistency {
  /** Workouts per week from the first to the last workout, ascending. */
  readonly perWeek: readonly { weekStart: number; workouts: number }[];
  /** Consecutive weeks meeting the goal, ending at the current week (or last week if still in progress). */
  readonly streakWeeks: number;
}

/**
 * Weekly consistency. The current week never breaks a streak while it is in progress: if it has
 * not met the goal yet, the streak is counted up to last week (no shaming on a Monday).
 */
export function consistency(
  workouts: readonly AnalyticsWorkout[],
  now: number,
  goalPerWeek: number,
  weekStart = 1,
  tzOffsetMinutes = 0,
): Consistency {
  if (!Number.isInteger(goalPerWeek) || goalPerWeek < 1) {
    throw new RangeError("goalPerWeek must be an integer >= 1");
  }
  const counts = new Map<number, number>();
  for (const w of workouts) {
    const k = weekStartOf(w.startedAt, weekStart, tzOffsetMinutes);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const perWeek =
    counts.size === 0
      ? []
      : weekRange(counts.keys(), weekStart, tzOffsetMinutes).map((k) => ({
          weekStart: k,
          workouts: counts.get(k) ?? 0,
        }));
  const prev = (k: number): number => weekStartOf(k - 3 * DAY_MS, weekStart, tzOffsetMinutes);
  let cursor = weekStartOf(now, weekStart, tzOffsetMinutes);
  if ((counts.get(cursor) ?? 0) < goalPerWeek) cursor = prev(cursor);
  let streak = 0;
  while ((counts.get(cursor) ?? 0) >= goalPerWeek) {
    streak += 1;
    cursor = prev(cursor);
  }
  return { perWeek, streakWeeks: streak };
}
