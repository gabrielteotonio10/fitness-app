/**
 * Rules-based auto-progression (T-010, TL-117, TL-103). Pure functions, metric units (kg).
 *
 * Two rules:
 * - Double progression: work inside a rep range at a fixed weight; once every working set
 *   reaches the top of the range, add weight and drop back to the bottom of the range.
 * - Linear progression: fixed rep target; add weight after each fully completed session.
 * Both hold after a missed session and propose a deload after repeated misses.
 *
 * Every suggestion carries its evidence (the sessions it looked at) and a machine-readable
 * reason code, so the UI can always show "why this weight" and let the user override it.
 */
import { roundToStep } from "./plates";
import type { LoggedSet } from "./strength";

export interface DoubleProgressionRule {
  readonly kind: "double";
  readonly repMin: number;
  readonly repMax: number;
  readonly targetSets: number;
  readonly incrementKg: number;
}

export interface LinearProgressionRule {
  readonly kind: "linear";
  readonly targetReps: number;
  readonly targetSets: number;
  readonly incrementKg: number;
}

export type ProgressionRule = DoubleProgressionRule | LinearProgressionRule;

/** One past session of one exercise. Sets of any type; warm-ups are ignored. */
export interface ExerciseSession {
  readonly date: string;
  readonly sets: readonly LoggedSet[];
}

export type ProgressionReason =
  | "no_history"
  | "increase_weight"
  | "add_reps"
  | "repeat_missed"
  | "deload_after_misses";

export interface ProgressionSuggestion {
  readonly weightKg: number;
  readonly targetReps: number;
  readonly targetSets: number;
  readonly reason: ProgressionReason;
  /** Sessions the rule looked at, most recent first, at most `EVIDENCE_SESSIONS`. */
  readonly evidence: readonly ExerciseSession[];
}

export const EVIDENCE_SESSIONS = 3;
/** Consecutive missed sessions at the same weight before a deload is proposed. */
export const DELOAD_AFTER_MISSES = 3;
export const DELOAD_FACTOR = 0.9;

function validate(rule: ProgressionRule): void {
  if (!Number.isFinite(rule.incrementKg) || rule.incrementKg <= 0) throw new RangeError("increment must be > 0");
  if (!Number.isInteger(rule.targetSets) || rule.targetSets < 1) throw new RangeError("targetSets must be >= 1");
  if (rule.kind === "double") {
    if (!Number.isInteger(rule.repMin) || rule.repMin < 1) throw new RangeError("repMin must be >= 1");
    if (!Number.isInteger(rule.repMax) || rule.repMax < rule.repMin) throw new RangeError("repMax must be >= repMin");
  } else if (!Number.isInteger(rule.targetReps) || rule.targetReps < 1) {
    throw new RangeError("targetReps must be >= 1");
  }
}

function working(session: ExerciseSession): LoggedSet[] {
  return session.sets.filter((s) => s.type !== "warmup" && s.reps >= 1);
}

/** Heaviest working weight of a session (the weight the rule is evaluated at). */
function topWeight(session: ExerciseSession): number {
  return working(session).reduce((m, s) => Math.max(m, s.weightKg), 0);
}

function atTop(session: ExerciseSession): LoggedSet[] {
  const w = topWeight(session);
  return working(session).filter((s) => s.weightKg === w);
}

function repsBar(rule: ProgressionRule): number {
  return rule.kind === "double" ? rule.repMax : rule.targetReps;
}

/** A session is "hit" when enough sets at its top weight reached the rep bar. */
function hit(session: ExerciseSession, rule: ProgressionRule): boolean {
  const sets = atTop(session);
  return sets.length >= rule.targetSets && sets.every((s) => s.reps >= repsBar(rule));
}

/**
 * Suggest the next session's weight and reps. `history` is most recent first.
 * Sessions without any working set are skipped.
 */
export function suggestNextSession(
  rule: ProgressionRule,
  history: readonly ExerciseSession[],
  roundingStepKg: number = rule.incrementKg,
): ProgressionSuggestion {
  validate(rule);
  const sessions = history.filter((s) => working(s).length > 0);
  const evidence = sessions.slice(0, EVIDENCE_SESSIONS);
  const bottom = rule.kind === "double" ? rule.repMin : rule.targetReps;
  const base = { targetSets: rule.targetSets, evidence };

  const last = sessions[0];
  if (!last) return { ...base, weightKg: 0, targetReps: bottom, reason: "no_history" };

  const weight = topWeight(last);
  if (hit(last, rule)) {
    return {
      ...base,
      weightKg: roundToStep(weight + rule.incrementKg, roundingStepKg),
      targetReps: bottom,
      reason: "increase_weight",
    };
  }

  // Count consecutive missed sessions at this same weight.
  let misses = 0;
  for (const s of sessions) {
    if (topWeight(s) !== weight || hit(s, rule)) break;
    misses++;
  }
  if (misses >= DELOAD_AFTER_MISSES) {
    return {
      ...base,
      weightKg: roundToStep(weight * DELOAD_FACTOR, roundingStepKg),
      targetReps: bottom,
      reason: "deload_after_misses",
    };
  }

  if (rule.kind === "double") {
    const minReps = Math.min(...atTop(last).map((s) => s.reps));
    if (minReps >= rule.repMin && minReps < rule.repMax) {
      return { ...base, weightKg: weight, targetReps: Math.min(minReps + 1, rule.repMax), reason: "add_reps" };
    }
  }
  return { ...base, weightKg: weight, targetReps: bottom, reason: "repeat_missed" };
}
