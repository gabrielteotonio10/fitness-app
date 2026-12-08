import {
  addExercise, addSet, completeSet, countSets, finishSession, insertExercise, insertSet, moveExercise, parseWorkoutDraft, removeExercise, removeSet,
  serializeWorkoutDraft, startSession, uncompleteSet, updateSet, WORKOUT_DRAFT_KEY,
  type SessionExercise, type SessionSet, type SetType, type WorkoutSession,
} from "@kinelo/shared";
import type { KeyValueStore } from "../../data/keyValue";

/** Trailing delay for coalescing draft writes while the user types a weight or reps value. */
export const PERSIST_DEBOUNCE_MS = 400;

export interface WorkoutState {
  /** The in-progress session, or null when none is running. */
  readonly active: WorkoutSession | null;
  /** The last finished session, kept for the summary until dismissed. */
  readonly finished: WorkoutSession | null;
  /** Sets the finished session had before unfinished ones were dropped (0 when none). */
  readonly finishedPlannedSets: number;
}

/** Where finished workouts go (the history store); optional so the store works on its own in tests. */
export interface WorkoutHistorySink {
  /** Saves a finished session; called before the draft is cleared so a crash cannot lose it. */
  record(session: WorkoutSession): unknown;
  /** Removes a saved session again (Undo of finish). */
  remove(id: string): unknown;
}

export interface WorkoutStoreDeps {
  prefs: KeyValueStore;
  now: () => number;
  newId: () => string;
  history?: WorkoutHistorySink;
}

/**
 * External store for the live workout. Every transition is persisted to device-local storage
 * before listeners run, so a killed app resumes the session ("workouts must never be lost").
 * Invalid transitions (for example completing a set with 0 reps) leave the state unchanged.
 */
export function createWorkoutStore({ prefs, now, newId, history }: WorkoutStoreDeps) {
  let state: WorkoutState = { active: parseWorkoutDraft(prefs.get(WORKOUT_DRAFT_KEY)), finished: null, finishedPlannedSets: 0 };
  const listeners = new Set<() => void>();

  let pending: ReturnType<typeof setTimeout> | null = null;

  /** Write the current draft now and cancel any scheduled write. */
  function flush(): void {
    if (pending !== null) {
      clearTimeout(pending);
      pending = null;
    }
    prefs.set(WORKOUT_DRAFT_KEY, state.active ? serializeWorkoutDraft(state.active) : "");
  }

  /** Typing edits are coalesced; every other transition persists immediately. */
  function commit(next: WorkoutState, deferPersist = false): void {
    state = next;
    if (deferPersist && next.active) {
      if (pending === null) pending = setTimeout(flush, PERSIST_DEBOUNCE_MS);
    } else {
      flush();
    }
    listeners.forEach((l) => l());
  }

  function change(fn: (s: WorkoutSession) => WorkoutSession, deferPersist = false): boolean {
    if (!state.active) return false;
    try {
      commit({ ...state, active: fn(state.active) }, deferPersist);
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
      if (!state.active) commit({ active: startSession(newId(), now()), finished: null, finishedPlannedSets: 0 });
    },
    addExercise(exerciseId: string): string | null {
      const id = newId();
      return change((s) => addExercise(s, { id, exerciseId })) ? id : null;
    },
    /** Removes an exercise and returns what is needed to undo it, or null when nothing was removed. */
    removeExercise(entryId: string): { entry: SessionExercise; index: number } | null {
      const list = state.active?.exercises ?? [];
      const index = list.findIndex((e) => e.id === entryId);
      const entry = list[index];
      if (!entry || !change((s) => removeExercise(s, entryId))) return null;
      return { entry, index };
    },
    /** Undo for removeExercise; a no-op when the entry is already back or no session is running. */
    restoreExercise: (entry: SessionExercise, index: number) => change((s) => insertExercise(s, entry, index)),
    moveExercise: (entryId: string, toIndex: number) => change((s) => moveExercise(s, entryId, toIndex)),
    addSet: (entryId: string) => change((s) => addSet(s, entryId, newId())),
    updateSet: (entryId: string, setId: string, patch: { weightKg?: number; reps?: number; type?: SetType }) =>
      change((s) => updateSet(s, entryId, setId, patch), true),
    /** Persist any coalesced edit now (call when the app goes to the background). */
    flush,
    /** Removes a set and returns what is needed to undo it, or null when nothing was removed. */
    removeSet(entryId: string, setId: string): { set: SessionSet; index: number } | null {
      const sets = state.active?.exercises.find((e) => e.id === entryId)?.sets ?? [];
      const index = sets.findIndex((x) => x.id === setId);
      const set = sets[index];
      if (!set || !change((s) => removeSet(s, entryId, setId))) return null;
      return { set, index };
    },
    /** Undo for removeSet; a no-op when the exercise is gone or the set is already back. */
    restoreSet: (entryId: string, set: SessionSet, index: number) =>
      change((s) => insertSet(s, entryId, set, index)),
    completeSet: (entryId: string, setId: string) => change((s) => completeSet(s, entryId, setId, now())),
    uncompleteSet: (entryId: string, setId: string) => change((s) => uncompleteSet(s, entryId, setId)),
    /**
     * Ends the session and shows its summary. Returns the session as it was (planned sets
     * included) so Undo can resume it exactly, or null when nothing was running.
     */
    finish(): WorkoutSession | null {
      const before = state.active;
      if (!before) return null;
      let finished: WorkoutSession;
      try {
        finished = finishSession(before, now());
      } catch {
        return null;
      }
      // History first, then the draft is cleared: if the app dies in between, the draft resumes
      // and finishing again replaces the same history entry (saving is idempotent by id).
      history?.record(finished);
      commit({ active: null, finished, finishedPlannedSets: countSets(before) });
      return before;
    },
    /** Drops the running session; returns it so Undo can bring it back, or null when none ran. */
    discard(): WorkoutSession | null {
      const before = state.active;
      commit({ active: null, finished: null, finishedPlannedSets: 0 });
      return before;
    },
    /**
     * Undo for finish and discard: resumes `session` as the running workout and clears the
     * summary. Refused (false) when another session has started since, so nothing is overwritten.
     */
    restoreSession(session: WorkoutSession): boolean {
      if (state.active) return state.active.id === session.id;
      // Undo of finish: the session is running again, so it is no longer history.
      history?.remove(session.id);
      commit({ active: session, finished: null, finishedPlannedSets: 0 });
      return true;
    },
    dismissSummary(): void {
      commit({ ...state, finished: null, finishedPlannedSets: 0 });
    },
  };
}
