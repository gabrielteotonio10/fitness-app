import {
  addExercise, addSet, completeSet, finishSession, parseWorkoutDraft, removeExercise, removeSet,
  serializeWorkoutDraft, startSession, uncompleteSet, updateSet, WORKOUT_DRAFT_KEY,
  type SetType, type WorkoutSession,
} from "@kinelo/shared";
import type { KeyValueStore } from "../../data/keyValue";

export interface WorkoutState {
  /** The in-progress session, or null when none is running. */
  readonly active: WorkoutSession | null;
  /** The last finished session, kept for the summary until dismissed. */
  readonly finished: WorkoutSession | null;
}

export interface WorkoutStoreDeps {
  prefs: KeyValueStore;
  now: () => number;
  newId: () => string;
}

/**
 * External store for the live workout. Every transition is persisted to device-local storage
 * before listeners run, so a killed app resumes the session ("workouts must never be lost").
 * Invalid transitions (for example completing a set with 0 reps) leave the state unchanged.
 */
export function createWorkoutStore({ prefs, now, newId }: WorkoutStoreDeps) {
  let state: WorkoutState = { active: parseWorkoutDraft(prefs.get(WORKOUT_DRAFT_KEY)), finished: null };
  const listeners = new Set<() => void>();

  function commit(next: WorkoutState): void {
    state = next;
    if (next.active) prefs.set(WORKOUT_DRAFT_KEY, serializeWorkoutDraft(next.active));
    else prefs.set(WORKOUT_DRAFT_KEY, "");
    listeners.forEach((l) => l());
  }

  function change(fn: (s: WorkoutSession) => WorkoutSession): boolean {
    if (!state.active) return false;
    try {
      commit({ ...state, active: fn(state.active) });
      return true;
    } catch {
      return false;
    }
  }

  return {
    getState: (): WorkoutState => state,
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    start(): void {
      if (!state.active) commit({ active: startSession(newId(), now()), finished: null });
    },
    addExercise(exerciseId: string): string | null {
      const id = newId();
      return change((s) => addExercise(s, { id, exerciseId })) ? id : null;
    },
    removeExercise: (entryId: string) => change((s) => removeExercise(s, entryId)),
    addSet: (entryId: string) => change((s) => addSet(s, entryId, newId())),
    updateSet: (entryId: string, setId: string, patch: { weightKg?: number; reps?: number; type?: SetType }) =>
      change((s) => updateSet(s, entryId, setId, patch)),
    removeSet: (entryId: string, setId: string) => change((s) => removeSet(s, entryId, setId)),
    completeSet: (entryId: string, setId: string) => change((s) => completeSet(s, entryId, setId, now())),
    uncompleteSet: (entryId: string, setId: string) => change((s) => uncompleteSet(s, entryId, setId)),
    finish(): void {
      if (!state.active) return;
      commit({ active: null, finished: finishSession(state.active, now()) });
    },
    discard(): void {
      commit({ active: null, finished: null });
    },
    dismissSummary(): void {
      commit({ ...state, finished: null });
    },
  };
}
