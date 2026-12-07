/**
 * Strength calculations. Pure functions, metric units (kg).
 *
 * Estimated 1RM (e1RM) formulas are estimates, accurate mainly for sets of up to about 10
 * reps; they are never shown as measured maxima.
 * - Epley (1985): 1RM = w * (1 + r / 30)
 * - Brzycki (1993): 1RM = w * 36 / (37 - r), defined for r < 37
 * Volume load ("tonnage") = sum of weight * reps over non-warm-up sets.
 */

export type SetType = "warmup" | "working" | "drop" | "failure";

export interface LoggedSet {
  readonly weightKg: number;
  readonly reps: number;
  readonly type: SetType;
}

export type OneRepMaxFormula = "epley" | "brzycki";

/** Above this many reps the estimate is too unreliable to use for ranking. */
export const MAX_RELIABLE_REPS = 12;

function assertSet(weightKg: number, reps: number): void {
  if (!Number.isFinite(weightKg) || weightKg < 0) throw new RangeError("weight must be >= 0");
  if (!Number.isInteger(reps) || reps < 1) throw new RangeError("reps must be an integer >= 1");
}

export function estimateOneRepMax(
  weightKg: number,
  reps: number,
  formula: OneRepMaxFormula = "epley",
): number {
  assertSet(weightKg, reps);
  if (reps === 1) return weightKg;
  if (formula === "brzycki") {
    if (reps >= 37) throw new RangeError("brzycki is undefined for 37 or more reps");
    return (weightKg * 36) / (37 - reps);
  }
  return weightKg * (1 + reps / 30);
}

/** Weight that should be liftable for `reps`, given an e1RM (inverse of Epley). */
export function weightForReps(oneRepMaxKg: number, reps: number): number {
  assertSet(oneRepMaxKg, reps);
  return reps === 1 ? oneRepMaxKg : oneRepMaxKg / (1 + reps / 30);
}

function counts(set: LoggedSet): boolean {
  return set.type !== "warmup" && set.reps >= 1 && set.weightKg >= 0;
}

/** Total volume load of non-warm-up sets. */
export function volumeLoad(sets: readonly LoggedSet[]): number {
  let total = 0;
  for (const s of sets) if (counts(s)) total += s.weightKg * s.reps;
  return total;
}

export type RecordKind = "weight" | "e1rm" | "reps_at_weight" | "set_volume";

export interface PersonalRecord {
  readonly kind: RecordKind;
  readonly value: number;
}

export interface ExerciseBests {
  /** Heaviest weight lifted for at least one rep. */
  readonly maxWeightKg: number;
  readonly maxE1rmKg: number;
  /** Best volume of a single set (weight * reps). */
  readonly maxSetVolume: number;
  /** Most reps done at each exact weight, keyed by kg as a string. */
  readonly maxRepsAtWeight: Readonly<Record<string, number>>;
}

export const EMPTY_BESTS: ExerciseBests = {
  maxWeightKg: 0,
  maxE1rmKg: 0,
  maxSetVolume: 0,
  maxRepsAtWeight: {},
};

function setE1rm(set: LoggedSet): number {
  return set.reps <= MAX_RELIABLE_REPS ? estimateOneRepMax(set.weightKg, set.reps) : 0;
}

/** Fold sets into running bests. Warm-up sets and zero-weight sets never set records. */
export function updateBests(bests: ExerciseBests, sets: readonly LoggedSet[]): ExerciseBests {
  let { maxWeightKg, maxE1rmKg, maxSetVolume } = bests;
  const reps: Record<string, number> = { ...bests.maxRepsAtWeight };
  for (const s of sets) {
    if (!counts(s) || s.weightKg === 0) continue;
    maxWeightKg = Math.max(maxWeightKg, s.weightKg);
    maxE1rmKg = Math.max(maxE1rmKg, setE1rm(s));
    maxSetVolume = Math.max(maxSetVolume, s.weightKg * s.reps);
    const key = String(s.weightKg);
    reps[key] = Math.max(reps[key] ?? 0, s.reps);
  }
  return { maxWeightKg, maxE1rmKg, maxSetVolume, maxRepsAtWeight: reps };
}

/**
 * Records broken by a newly logged set against previous bests. The very first working set of
 * an exercise has nothing to beat, so it returns no records (no celebration for a baseline).
 */
export function detectRecords(bests: ExerciseBests, set: LoggedSet): PersonalRecord[] {
  if (!counts(set) || set.weightKg === 0) return [];
  if (bests.maxWeightKg <= 0) return [];
  const out: PersonalRecord[] = [];
  if (set.weightKg > bests.maxWeightKg) out.push({ kind: "weight", value: set.weightKg });
  const e1rm = setE1rm(set);
  if (e1rm > bests.maxE1rmKg) out.push({ kind: "e1rm", value: e1rm });
  const prior = bests.maxRepsAtWeight[String(set.weightKg)];
  if (prior !== undefined && set.reps > prior) {
    out.push({ kind: "reps_at_weight", value: set.reps });
  }
  const vol = set.weightKg * set.reps;
  if (vol > bests.maxSetVolume) out.push({ kind: "set_volume", value: vol });
  return out;
}
