/**
 * Live workout session state. Pure, immutable transitions (no clock, no id generation):
 * callers pass ids and timestamps so the logic is deterministic, testable and sync-friendly.
 * Weights are kg. A set only counts once it is marked done.
 */
import { volumeLoad, type LoggedSet, type SetType } from "./strength";

export interface SessionSet {
  readonly id: string;
  readonly weightKg: number;
  readonly reps: number;
  readonly type: SetType;
  /** Epoch ms when the set was completed; undefined while still planned. */
  readonly completedAt?: number;
}

export interface SessionExercise {
  readonly id: string;
  readonly exerciseId: string;
  readonly restSeconds: number;
  readonly sets: readonly SessionSet[];
}

export interface WorkoutSession {
  readonly id: string;
  readonly startedAt: number;
  readonly endedAt?: number;
  readonly exercises: readonly SessionExercise[];
}

export const DEFAULT_REST_SECONDS = 90;

export function startSession(id: string, startedAt: number): WorkoutSession {
  return { id, startedAt, exercises: [] };
}

function assertOpen(s: WorkoutSession): void {
  if (s.endedAt !== undefined) throw new Error("session already finished");
}

function assertKnown(s: WorkoutSession, exerciseEntryId: string): void {
  if (!s.exercises.some((e) => e.id === exerciseEntryId)) {
    throw new Error(`unknown exercise ${exerciseEntryId}`);
  }
}

function mapExercise(
  s: WorkoutSession,
  exerciseEntryId: string,
  fn: (e: SessionExercise) => SessionExercise,
): WorkoutSession {
  assertOpen(s);
  assertKnown(s, exerciseEntryId);
  return { ...s, exercises: s.exercises.map((e) => (e.id === exerciseEntryId ? fn(e) : e)) };
}

export function addExercise(
  s: WorkoutSession,
  entry: { id: string; exerciseId: string; restSeconds?: number },
): WorkoutSession {
  assertOpen(s);
  if (s.exercises.some((e) => e.id === entry.id)) throw new Error(`duplicate exercise ${entry.id}`);
  const restSeconds = entry.restSeconds ?? DEFAULT_REST_SECONDS;
  if (!Number.isInteger(restSeconds) || restSeconds < 0) throw new RangeError("invalid rest");
  return {
    ...s,
    exercises: [...s.exercises, { id: entry.id, exerciseId: entry.exerciseId, restSeconds, sets: [] }],
  };
}

export function removeExercise(s: WorkoutSession, id: string): WorkoutSession {
  assertOpen(s);
  assertKnown(s, id);
  return { ...s, exercises: s.exercises.filter((e) => e.id !== id) };
}

/**
 * Puts a removed exercise entry back at `index` (clamped; non-finite appends). Used by Undo after
 * a removal. Idempotent: an entry whose id is already in the session leaves it unchanged.
 */
export function insertExercise(s: WorkoutSession, entry: SessionExercise, index: number): WorkoutSession {
  assertOpen(s);
  if (s.exercises.some((e) => e.id === entry.id)) return s;
  const n = s.exercises.length;
  const at = Math.max(0, Math.min(Number.isFinite(index) ? Math.trunc(index) : n, n));
  return { ...s, exercises: [...s.exercises.slice(0, at), entry, ...s.exercises.slice(at)] };
}

/**
 * Moves an exercise entry to `toIndex` (clamped to the list bounds), keeping the order of the
 * others. Used by drag to reorder and by the "move up / move down" actions for screen readers.
 */
export function moveExercise(s: WorkoutSession, id: string, toIndex: number): WorkoutSession {
  assertOpen(s);
  assertKnown(s, id);
  if (!Number.isInteger(toIndex)) throw new RangeError("invalid index");
  const from = s.exercises.findIndex((e) => e.id === id);
  const to = Math.min(Math.max(toIndex, 0), s.exercises.length - 1);
  if (from === to) return s;
  const rest = s.exercises.filter((e) => e.id !== id);
  const moved = s.exercises[from];
  if (!moved) return s;
  return { ...s, exercises: [...rest.slice(0, to), moved, ...rest.slice(to)] };
}

/** Adds a set prefilled from the last set of the exercise (or `previous`, or zeros). */
export function addSet(
  s: WorkoutSession,
  exerciseEntryId: string,
  setId: string,
  previous?: { weightKg: number; reps: number },
): WorkoutSession {
  return mapExercise(s, exerciseEntryId, (e) => {
    const last = e.sets[e.sets.length - 1];
    const base = last ?? previous ?? { weightKg: 0, reps: 0 };
    const type: SetType = last && last.type !== "warmup" ? last.type : "working";
    return {
      ...e,
      sets: [...e.sets, { id: setId, weightKg: base.weightKg, reps: base.reps, type }],
    };
  });
}

export function updateSet(
  s: WorkoutSession,
  exerciseEntryId: string,
  setId: string,
  patch: Partial<Pick<SessionSet, "weightKg" | "reps" | "type">>,
): WorkoutSession {
  if (patch.weightKg !== undefined && (!Number.isFinite(patch.weightKg) || patch.weightKg < 0)) {
    throw new RangeError("weight must be >= 0");
  }
  if (patch.reps !== undefined && (!Number.isInteger(patch.reps) || patch.reps < 0)) {
    throw new RangeError("reps must be an integer >= 0");
  }
  return mapExercise(s, exerciseEntryId, (e) => {
    if (!e.sets.some((x) => x.id === setId)) throw new Error(`unknown set ${setId}`);
    return { ...e, sets: e.sets.map((x) => (x.id === setId ? { ...x, ...patch } : x)) };
  });
}

export function removeSet(s: WorkoutSession, exerciseEntryId: string, setId: string): WorkoutSession {
  return mapExercise(s, exerciseEntryId, (e) => ({ ...e, sets: e.sets.filter((x) => x.id !== setId) }));
}

/**
 * Puts a set back at `index` (clamped), used to undo a removal. Re-inserting a set whose id is
 * already present returns the session unchanged, so a double undo cannot duplicate a set.
 */
export function insertSet(
  s: WorkoutSession,
  exerciseEntryId: string,
  set: SessionSet,
  index: number,
): WorkoutSession {
  assertOpen(s);
  assertKnown(s, exerciseEntryId);
  const entry = s.exercises.find((e) => e.id === exerciseEntryId);
  if (!entry || entry.sets.some((x) => x.id === set.id)) return s;
  return mapExercise(s, exerciseEntryId, (e) => {
    const at = Math.max(0, Math.min(Number.isFinite(index) ? Math.trunc(index) : e.sets.length, e.sets.length));
    return { ...e, sets: [...e.sets.slice(0, at), set, ...e.sets.slice(at)] };
  });
}

/** Marks a set done (needs reps >= 1) at `at`; completing again keeps the first timestamp. */
export function completeSet(
  s: WorkoutSession,
  exerciseEntryId: string,
  setId: string,
  at: number,
): WorkoutSession {
  return mapExercise(s, exerciseEntryId, (e) => {
    const target = e.sets.find((x) => x.id === setId);
    if (!target) throw new Error(`unknown set ${setId}`);
    if (target.reps < 1) throw new RangeError("a completed set needs at least 1 rep");
    return {
      ...e,
      sets: e.sets.map((x) => (x.id === setId ? { ...x, completedAt: x.completedAt ?? at } : x)),
    };
  });
}

export function uncompleteSet(s: WorkoutSession, exerciseEntryId: string, setId: string): WorkoutSession {
  return mapExercise(s, exerciseEntryId, (e) => ({
    ...e,
    sets: e.sets.map((x) => {
      if (x.id !== setId) return x;
      return { id: x.id, weightKg: x.weightKg, reps: x.reps, type: x.type };
    }),
  }));
}

/** Rest countdown after the most recent completed set; null when nothing is running. */
export function restRemainingSeconds(s: WorkoutSession, now: number): number | null {
  let lastAt: number | undefined;
  let rest = 0;
  for (const e of s.exercises) {
    for (const x of e.sets) {
      if (x.completedAt !== undefined && (lastAt === undefined || x.completedAt >= lastAt)) {
        lastAt = x.completedAt;
        rest = e.restSeconds;
      }
    }
  }
  if (lastAt === undefined || rest === 0) return null;
  const remaining = Math.ceil(rest - (now - lastAt) / 1000);
  return remaining > 0 ? remaining : null;
}

/** Finishes the session: unfinished sets and empty exercises are dropped. */
export function finishSession(s: WorkoutSession, endedAt: number): WorkoutSession {
  assertOpen(s);
  if (endedAt < s.startedAt) throw new RangeError("end before start");
  const exercises = s.exercises
    .map((e) => ({ ...e, sets: e.sets.filter((x) => x.completedAt !== undefined) }))
    .filter((e) => e.sets.length > 0);
  return { ...s, exercises, endedAt };
}

export interface SessionSummary {
  readonly durationSeconds: number;
  readonly exerciseCount: number;
  readonly completedSets: number;
  readonly volumeKg: number;
}

export function summarizeSession(s: WorkoutSession, now: number): SessionSummary {
  const end = s.endedAt ?? now;
  const done: LoggedSet[] = [];
  let exerciseCount = 0;
  for (const e of s.exercises) {
    const mine = e.sets.filter((x) => x.completedAt !== undefined);
    if (mine.length > 0) exerciseCount += 1;
    done.push(...mine);
  }
  return {
    durationSeconds: Math.max(0, Math.round((end - s.startedAt) / 1000)),
    exerciseCount,
    completedSets: done.length,
    volumeKg: volumeLoad(done),
  };
}
