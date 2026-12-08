/**
 * Finished-workout history. Pure functions, no clock and no I/O: the device store (and later the
 * Supabase sync of MX-003) persists the serialized form, and every screen derives records,
 * progression and stats from it, so nothing shown is invented.
 *
 * Records follow strength.ts: warm-ups never count, the e1RM is an Epley estimate and only sets up
 * to MAX_RELIABLE_REPS rank by it. A record is a set that beats the bests of *earlier* workouts;
 * the first workout with an exercise is its baseline and sets no record.
 */
import { z } from "zod";

import { estimateOneRepMax, EMPTY_BESTS, MAX_RELIABLE_REPS, updateBests, volumeLoad, type ExerciseBests, type RecordKind } from "./strength";
import { consistency, weekStartOf } from "./trainingAnalytics";
import { workoutSessionSchema } from "./workoutDraft";
import type { SessionSet, WorkoutSession } from "./workoutSession";

export const WORKOUT_HISTORY_VERSION = 1;
export const WORKOUT_HISTORY_KEY = "kinelo.workoutHistory.v1";

/** A finished session: it has an end time and only completed sets. */
export interface FinishedWorkout extends WorkoutSession {
  readonly endedAt: number;
}

export interface ParsedHistory {
  /** Valid workouts, newest first, one per id. */
  readonly workouts: readonly FinishedWorkout[];
  /** Stored entries that failed validation and were left out. */
  readonly dropped: number;
  /** True when something was stored but it could not be read at all. */
  readonly corrupt: boolean;
}

const EMPTY: ParsedHistory = { workouts: [], dropped: 0, corrupt: false };

const envelopeSchema = z.object({ version: z.literal(WORKOUT_HISTORY_VERSION), workouts: z.array(z.unknown()) });

const finishedSchema = workoutSessionSchema
  .extend({ endedAt: z.number().finite() })
  .refine((w) => w.endedAt >= w.startedAt, { message: "end before start" });

function newestFirst(a: FinishedWorkout, b: FinishedWorkout): number {
  return b.startedAt - a.startedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

/** Only completed sets count; a set without a completion time is dropped. */
function completedOnly(w: FinishedWorkout): FinishedWorkout {
  const exercises = w.exercises
    .map((e) => ({ ...e, sets: e.sets.filter((s) => s.completedAt !== undefined) }))
    .filter((e) => e.sets.length > 0);
  return { ...w, exercises };
}

/**
 * Reads the stored history defensively. Bad entries are skipped one by one (and counted) instead
 * of discarding the whole list, so one corrupt workout never hides the others.
 */
export function parseWorkoutHistory(raw: string | null): ParsedHistory {
  if (raw === null || raw === "") return EMPTY;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ...EMPTY, corrupt: true };
  }
  const envelope = envelopeSchema.safeParse(json);
  if (!envelope.success) return { ...EMPTY, corrupt: true };
  const seen = new Set<string>();
  const workouts: FinishedWorkout[] = [];
  let dropped = 0;
  for (const entry of envelope.data.workouts) {
    const parsed = finishedSchema.safeParse(entry);
    if (!parsed.success || seen.has(parsed.data.id)) {
      dropped += 1;
      continue;
    }
    seen.add(parsed.data.id);
    // Same cast as parseWorkoutDraft: zod's optional `T | undefined` vs exactOptionalPropertyTypes.
    const w = completedOnly(parsed.data as FinishedWorkout);
    if (w.exercises.length > 0) workouts.push(w);
    else dropped += 1;
  }
  return { workouts: workouts.sort(newestFirst), dropped, corrupt: false };
}

export function serializeWorkoutHistory(workouts: readonly FinishedWorkout[]): string {
  return JSON.stringify({ version: WORKOUT_HISTORY_VERSION, workouts });
}

/** The finished form of a session worth keeping (at least one completed set), or null. */
export function toFinishedWorkout(session: WorkoutSession): FinishedWorkout | null {
  if (session.endedAt === undefined || session.endedAt < session.startedAt) return null;
  const w = completedOnly({ ...session, endedAt: session.endedAt });
  return w.exercises.length > 0 ? w : null;
}

/**
 * Adds a finished session (replacing one with the same id, so a retried save is idempotent).
 * Sessions without completed sets are not history and leave the list unchanged.
 */
export function addWorkout(history: readonly FinishedWorkout[], session: WorkoutSession): readonly FinishedWorkout[] {
  const w = toFinishedWorkout(session);
  if (!w) return history;
  return [w, ...history.filter((x) => x.id !== w.id)].sort(newestFirst);
}

export function removeWorkout(history: readonly FinishedWorkout[], id: string): readonly FinishedWorkout[] {
  return history.some((w) => w.id === id) ? history.filter((w) => w.id !== id) : history;
}

function isWorkingSet(s: SessionSet): boolean {
  return s.type !== "warmup" && s.reps >= 1 && s.weightKg > 0;
}

function e1rmOf(s: SessionSet): number {
  return s.reps <= MAX_RELIABLE_REPS ? estimateOneRepMax(s.weightKg, s.reps) : 0;
}

/** Completed sets of one exercise in a workout, in order (an exercise may appear twice). */
export function setsFor(w: WorkoutSession, exerciseId: string): SessionSet[] {
  return w.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets.filter((s) => s.completedAt !== undefined));
}

export interface RecordHit {
  readonly exerciseId: string;
  /** Record kinds broken in this workout, in a stable order. */
  readonly kinds: readonly RecordKind[];
}

const KIND_ORDER: readonly RecordKind[] = ["weight", "e1rm", "reps_at_weight", "set_volume"];

/** Which record kinds a set beats, compared with bests from earlier workouts only. */
function beats(prior: ExerciseBests, s: SessionSet): RecordKind[] {
  if (!isWorkingSet(s) || prior.maxWeightKg <= 0) return [];
  const out: RecordKind[] = [];
  if (s.weightKg > prior.maxWeightKg) out.push("weight");
  const e1rm = e1rmOf(s);
  if (e1rm > 0 && e1rm > prior.maxE1rmKg) out.push("e1rm");
  const reps = prior.maxRepsAtWeight[String(s.weightKg)];
  if (reps !== undefined && s.reps > reps) out.push("reps_at_weight");
  if (s.weightKg * s.reps > prior.maxSetVolume) out.push("set_volume");
  return out;
}

/**
 * Personal records per workout id: every workout is compared, set by set, with the bests of all
 * workouts that started before it. Workouts without records have no entry.
 */
export function recordsByWorkout(history: readonly FinishedWorkout[]): ReadonlyMap<string, readonly RecordHit[]> {
  const out = new Map<string, RecordHit[]>();
  const bests = new Map<string, ExerciseBests>();
  const chronological = [...history].sort((a, b) => -newestFirst(a, b));
  for (const w of chronological) {
    const ids = [...new Set(w.exercises.map((e) => e.exerciseId))];
    const hits: RecordHit[] = [];
    for (const exerciseId of ids) {
      const sets = setsFor(w, exerciseId);
      const prior = bests.get(exerciseId) ?? EMPTY_BESTS;
      const kinds = new Set<RecordKind>();
      for (const s of sets) for (const k of beats(prior, s)) kinds.add(k);
      if (kinds.size > 0) hits.push({ exerciseId, kinds: KIND_ORDER.filter((k) => kinds.has(k)) });
      bests.set(exerciseId, updateBests(prior, sets));
    }
    if (hits.length > 0) out.set(w.id, hits);
  }
  return out;
}

export interface ExerciseSessionEntry {
  readonly workoutId: string;
  readonly startedAt: number;
  readonly sets: readonly SessionSet[];
  /** Best Epley estimate among working sets up to the reliable rep range; undefined when none. */
  readonly bestE1rmKg?: number;
  readonly volumeKg: number;
}

/** Every workout that included the exercise, newest first. */
export function exerciseHistory(history: readonly FinishedWorkout[], exerciseId: string): ExerciseSessionEntry[] {
  const out: ExerciseSessionEntry[] = [];
  for (const w of history) {
    const sets = setsFor(w, exerciseId);
    if (sets.length === 0) continue;
    let best = 0;
    for (const s of sets) if (isWorkingSet(s)) best = Math.max(best, e1rmOf(s));
    const entry: ExerciseSessionEntry = { workoutId: w.id, startedAt: w.startedAt, sets, volumeKg: volumeLoad(sets) };
    out.push(best > 0 ? { ...entry, bestE1rmKg: best } : entry);
  }
  return out.sort((a, b) => b.startedAt - a.startedAt);
}

export interface ExerciseProgress {
  readonly sessions: number;
  readonly bests: ExerciseBests;
  readonly lastPerformedAt?: number;
  /** Best e1RM per session, oldest first, at most `limit` points. */
  readonly e1rmPoints: readonly { at: number; e1rmKg: number }[];
  /** Change of the latest e1RM point against the first one shown, as a fraction; undefined below 2 points. */
  readonly e1rmChange?: number;
}

/** Records and progression of one exercise across the whole history. */
export function exerciseProgress(history: readonly FinishedWorkout[], exerciseId: string, limit = 12): ExerciseProgress {
  const entries = exerciseHistory(history, exerciseId);
  let bests = EMPTY_BESTS;
  for (const e of entries) bests = updateBests(bests, e.sets);
  const e1rmPoints = entries
    .filter((e): e is ExerciseSessionEntry & { bestE1rmKg: number } => e.bestE1rmKg !== undefined)
    .slice(0, Math.max(0, limit))
    .map((e) => ({ at: e.startedAt, e1rmKg: Math.round(e.bestE1rmKg * 10) / 10 }))
    .reverse();
  const first = e1rmPoints[0];
  const last = e1rmPoints[e1rmPoints.length - 1];
  const base: ExerciseProgress = { sessions: entries.length, bests, e1rmPoints };
  const withLast = entries[0] ? { ...base, lastPerformedAt: entries[0].startedAt } : base;
  return first && last && e1rmPoints.length >= 2 && first.e1rmKg > 0
    ? { ...withLast, e1rmChange: (last.e1rmKg - first.e1rmKg) / first.e1rmKg }
    : withLast;
}

/**
 * The most recent completed sets of an exercise, for "last time" in the logger. `excludeId`
 * skips the running workout when it is already in the list.
 */
export function lastPerformance(
  history: readonly FinishedWorkout[],
  exerciseId: string,
  excludeId?: string,
): { workoutId: string; startedAt: number; sets: readonly SessionSet[] } | null {
  for (const w of history) {
    if (w.id === excludeId) continue;
    const sets = setsFor(w, exerciseId);
    if (sets.length > 0) return { workoutId: w.id, startedAt: w.startedAt, sets };
  }
  return null;
}

export interface HistoryMonth {
  /** Calendar year and month (1-12) in the caller's time zone. */
  readonly year: number;
  readonly month: number;
  readonly workouts: readonly FinishedWorkout[];
}

/**
 * Groups a newest-first history into calendar months. `tzOffsetMinutes` is minutes east of UTC
 * (for example -180 for Brasília), i.e. `-new Date(t).getTimezoneOffset()`.
 */
export function groupByMonth(history: readonly FinishedWorkout[], tzOffsetMinutes = 0): HistoryMonth[] {
  const out: { year: number; month: number; workouts: FinishedWorkout[] }[] = [];
  for (const w of history) {
    const d = new Date(w.startedAt + tzOffsetMinutes * 60_000);
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1;
    const last = out[out.length - 1];
    if (last && last.year === year && last.month === month) last.workouts.push(w);
    else out.push({ year, month, workouts: [w] });
  }
  return out;
}

export interface HistoryOverview {
  readonly total: number;
  readonly thisWeek: number;
  /** Consecutive weeks with at least one workout (the running week never breaks it). */
  readonly streakWeeks: number;
  readonly totalSets: number;
  readonly totalVolumeKg: number;
}

/**
 * Headline numbers for the history screen. `weekStart` is 0 (Sunday) to 6 (Saturday) as in
 * trainingAnalytics; `tzOffsetMinutes` as in {@link groupByMonth}.
 */
export function historyOverview(history: readonly FinishedWorkout[], now: number, weekStart = 1, tzOffsetMinutes = 0): HistoryOverview {
  const week = weekStartOf(now, weekStart, tzOffsetMinutes);
  let thisWeek = 0;
  let totalSets = 0;
  let totalVolumeKg = 0;
  for (const w of history) {
    if (weekStartOf(w.startedAt, weekStart, tzOffsetMinutes) === week) thisWeek += 1;
    for (const e of w.exercises) {
      totalSets += e.sets.length;
      totalVolumeKg += volumeLoad(e.sets);
    }
  }
  const { streakWeeks } = consistency(history, now, 1, weekStart, tzOffsetMinutes);
  return { total: history.length, thisWeek, streakWeeks, totalSets, totalVolumeKg };
}
