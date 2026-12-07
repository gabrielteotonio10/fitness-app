/**
 * Highlights for the post-workout summary: the best set of each exercise, the session's top set
 * and how many sets each muscle received. Pure and deterministic; the caller resolves muscles
 * from the exercise catalog so this module stays free of data loading.
 */
import { estimateOneRepMax, MAX_RELIABLE_REPS, volumeLoad, type LoggedSet } from "./strength";
import type { WorkoutSession } from "./workoutSession";

export interface ExerciseMuscles {
  readonly primaryMuscles: readonly string[];
  readonly secondaryMuscles: readonly string[];
}

export interface BestSet {
  readonly weightKg: number;
  readonly reps: number;
  /** Epley estimate; undefined for bodyweight-only sets or more than MAX_RELIABLE_REPS reps. */
  readonly e1rmKg?: number;
}

export interface ExerciseHighlight {
  readonly entryId: string;
  readonly exerciseId: string;
  /** Completed sets, warm-ups included (they were performed). */
  readonly completedSets: number;
  /** Volume load of non-warm-up sets, kg. */
  readonly volumeKg: number;
  /** Best non-warm-up set; undefined when only warm-ups were done. */
  readonly bestSet?: BestSet;
}

export interface MuscleLoad {
  readonly muscle: string;
  /** Fractional hard sets: 1 per set as a primary mover, 0.5 as a secondary mover. */
  readonly sets: number;
  /** sets / the largest muscle's sets, 0..1, for bars and rings. */
  readonly relative: number;
}

export interface WorkoutHighlights {
  readonly exercises: readonly ExerciseHighlight[];
  /** Sorted by sets (descending), then muscle id for a stable order. */
  readonly muscles: readonly MuscleLoad[];
  /** The best set of the whole session by the same ranking as `bestSet`. */
  readonly topSet?: BestSet & { readonly exerciseId: string };
}

/** Weight given to a set for a muscle that is only a secondary mover. */
export const SECONDARY_MUSCLE_WEIGHT = 0.5;

/**
 * Ranking of two sets, positive when `a` is better: estimated 1RM when both have a reliable one
 * (weight > 0, 1..12 reps), otherwise heavier weight, then more reps (bodyweight sets).
 */
export function compareSets(a: BestSet, b: BestSet): number {
  if (a.e1rmKg !== undefined && b.e1rmKg !== undefined && a.e1rmKg !== b.e1rmKg) return a.e1rmKg - b.e1rmKg;
  if (a.weightKg !== b.weightKg) return a.weightKg - b.weightKg;
  return a.reps - b.reps;
}

function toBest(set: LoggedSet): BestSet {
  const reliable = set.weightKg > 0 && set.reps >= 1 && set.reps <= MAX_RELIABLE_REPS;
  return reliable
    ? { weightKg: set.weightKg, reps: set.reps, e1rmKg: estimateOneRepMax(set.weightKg, set.reps) }
    : { weightKg: set.weightKg, reps: set.reps };
}

/**
 * Builds the summary highlights. Only completed sets count. Muscle sets use the fractional
 * counting common in hypertrophy research (direct sets 1, indirect sets 0.5; Pelland et al.,
 * "The resistance training dose-response", SportRxiv 2024), and exclude warm-ups.
 * Exercises unknown to `musclesOf` still get highlights but add no muscle sets.
 */
export function workoutHighlights(
  session: WorkoutSession,
  musclesOf: (exerciseId: string) => ExerciseMuscles | undefined,
): WorkoutHighlights {
  const exercises: ExerciseHighlight[] = [];
  const muscleSets = new Map<string, number>();
  let topSet: (BestSet & { exerciseId: string }) | undefined;

  for (const e of session.exercises) {
    const done = e.sets.filter((s) => s.completedAt !== undefined);
    if (done.length === 0) continue;
    const working = done.filter((s) => s.type !== "warmup" && s.reps >= 1);
    let best: BestSet | undefined;
    for (const s of working) {
      const candidate = toBest(s);
      if (!best || compareSets(candidate, best) > 0) best = candidate;
    }
    exercises.push({
      entryId: e.id,
      exerciseId: e.exerciseId,
      completedSets: done.length,
      volumeKg: volumeLoad(done),
      ...(best ? { bestSet: best } : {}),
    });
    if (best && (!topSet || compareSets(best, topSet) > 0)) topSet = { ...best, exerciseId: e.exerciseId };

    const muscles = musclesOf(e.exerciseId);
    if (!muscles || working.length === 0) continue;
    const primary = new Set(muscles.primaryMuscles);
    for (const m of primary) muscleSets.set(m, (muscleSets.get(m) ?? 0) + working.length);
    for (const m of new Set(muscles.secondaryMuscles)) {
      if (primary.has(m)) continue;
      muscleSets.set(m, (muscleSets.get(m) ?? 0) + working.length * SECONDARY_MUSCLE_WEIGHT);
    }
  }

  const max = Math.max(0, ...muscleSets.values());
  const muscles = [...muscleSets.entries()]
    .map(([muscle, sets]) => ({ muscle, sets, relative: max > 0 ? sets / max : 0 }))
    .sort((a, b) => b.sets - a.sets || (a.muscle < b.muscle ? -1 : a.muscle > b.muscle ? 1 : 0));

  return { exercises, muscles, ...(topSet ? { topSet } : {}) };
}

/** Number of sets in a session, done or still planned (used for the completion ring). */
export function countSets(session: WorkoutSession): number {
  let n = 0;
  for (const e of session.exercises) n += e.sets.length;
  return n;
}
